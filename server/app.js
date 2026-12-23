import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {createHmac,randomUUID,timingSafeEqual} from 'node:crypto';
import {resolve} from 'node:path';
import * as seed from '../src/services/seedData.js';
const ratingsKeys=['subjectKnowledge','clarity','communication','engagement','punctuality','satisfaction'];
const catalog={departments:seed.INITIAL_DEPARTMENTS,faculty:seed.INITIAL_FACULTY,subjects:seed.INITIAL_SUBJECTS,classes:seed.INITIAL_CLASSES};
const clone=x=>structuredClone(x);
const initial=()=>({settings:clone(seed.INITIAL_SETTINGS),feedback:clone(seed.INITIAL_FEEDBACK),keys:[]});
const cleanFeedback=rows=>rows.map(({anonymousSessionHash, ...row})=>row);
export function memoryStore(){
 let state=initial();
 return {async counts(){return state.feedback.length},async read(){return clone(state)},async submit(key,row){if(state.keys.includes(key)) return false;if(state.feedback.length>=5000)throw Error('Demo record limit reached');state.keys.push(key);state.feedback.unshift(row);return true},async settings(value){state.settings={...state.settings,...value};return clone(state.settings)},async reset(){state=initial()}};
}
export async function mongoStore(db){
 const coll=db.collection('facultypulse_demo');
 await coll.updateOne({_id:'demo'},{$setOnInsert:initial()},{upsert:true});
 return {
 async read(){return await coll.findOne({_id:'demo'},{projection:{_id:0}})},
 async submit(key,row){
  const r=await coll.updateOne({_id:'demo',keys:{$ne:key},'feedback.4999':{$exists:false}},{$push:{feedback:{$each:[row],$position:0}},$addToSet:{keys:key}});
  if(r.modifiedCount===1)return true;
  const found=await coll.findOne({_id:'demo',keys:key},{projection:{_id:1}});
  if(found)return false;throw Error('Demo record limit reached');
 },
 async settings(value){const updates=Object.fromEntries(Object.entries(value).map(([k,v])=>['settings.'+k,v]));await coll.updateOne({_id:'demo'},{$set:updates});return (await this.read()).settings},
 async reset(){await coll.replaceOne({_id:'demo'},{_id:'demo',...initial()})}
 };
}
function fail(res,code,error){return res.status(code).json({error})}
function equalSecret(a,b){if(typeof a!=='string'||typeof b!=='string'||!b)return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
function pickSubmission(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('A JSON object is required.');
 const {facultyId,subjectId,departmentId,className,semester,ratings,comment='',sessionId}=body;
 const s=catalog.subjects.find(s=>s.id===subjectId),f=catalog.faculty.find(f=>f.id===facultyId);
 if(!s||!f?.active||s.departmentId!==departmentId||!s.facultyIds.includes(facultyId)||f.departmentId!==departmentId||s.semester!==Number(semester)||!catalog.classes[departmentId]?.includes(className))throw Error('Select a valid department, semester, subject, class and faculty.');
 if(typeof sessionId!=='string'||!/^[a-zA-Z0-9_-]{16,128}$/.test(sessionId))throw Error('A valid anonymous browser token is required.');
 if(!ratings||ratingsKeys.some(k=>!Number.isInteger(ratings[k])||ratings[k]<1||ratings[k]>5))throw Error('Each rating must be an integer from 1 to 5.');
 if(typeof comment!=='string'||comment.length>500)throw Error('Comment must be at most 500 characters.');
 return {sessionId,row:{id:'fb-'+randomUUID(),facultyId,subjectId,departmentId,className,semester:Number(semester),ratings:Object.fromEntries(ratingsKeys.map(k=>[k,ratings[k]])),comment:comment.trim(),createdAt:new Date().toISOString()}};
}
function validSettings(x){
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Settings must be a JSON object.');
 const out={};const allowed=['institutionName','minFeedbackThreshold','topThreshold','strongThreshold','opportunityThreshold','theme'];
 for(const k of Object.keys(x)){if(!allowed.includes(k))throw Error('Unknown settings field: '+k);out[k]=x[k]}
 if('institutionName'in out&&(typeof out.institutionName!=='string'||!out.institutionName.trim()||out.institutionName.length>120))throw Error('Invalid institution name.');
 if('minFeedbackThreshold'in out&&(!Number.isInteger(out.minFeedbackThreshold)||out.minFeedbackThreshold<1||out.minFeedbackThreshold>50))throw Error('Invalid minimum threshold.');
 for(const k of ['topThreshold','strongThreshold','opportunityThreshold'])if(k in out&&(typeof out[k]!=='number'||!Number.isFinite(out[k])||out[k]<1||out[k]>5))throw Error('Invalid rating threshold.');
 if('theme'in out&&!['light','dark','system'].includes(out.theme))throw Error('Invalid theme.');return out;
}
export function createApp({store,sessionSecret,adminToken='',serveFrontend=false,trustProxy=false}){
 if(typeof sessionSecret!=='string'||sessionSecret.length<32)throw Error('SESSION_SECRET must be at least 32 characters.');
 const app=express();if(trustProxy)app.set('trust proxy',1);
 app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],imgSrc:["'self'","data:","https://images.unsplash.com"],styleSrc:["'self'","'unsafe-inline'","https://fonts.googleapis.com"],fontSrc:["'self'","https://fonts.gstatic.com"]}},crossOriginEmbedderPolicy:false}));app.use(express.json({limit:'16kb'}));
 app.use('/api',(_req,res,next)=>{res.set('Cache-Control','no-store');next()});
 app.get('/api/health',async(_req,res)=>{await store.read();res.json({status:'ok',mode:'demonstration'})});
 for(const [key,val] of Object.entries(catalog))app.get('/api/'+key,(_req,res)=>res.json(val));
 app.get('/api/feedback',async(_req,res)=>res.json(cleanFeedback((await store.read()).feedback)));
 app.get('/api/settings',async(_req,res)=>res.json((await store.read()).settings));
 app.post('/api/feedback',rateLimit({windowMs:60000,limit:20,standardHeaders:true,legacyHeaders:false}),async(req,res)=>{
  if(!req.is('application/json'))return fail(res,415,'Send JSON.');
  let parsed;try{parsed=pickSubmission(req.body)}catch(e){return fail(res,400,e.message)}
  const {sessionId,row}=parsed;
  const key=createHmac('sha256',sessionSecret).update([sessionId,row.facultyId,row.subjectId,row.semester].join(':')).digest('hex');
  if(!await store.submit(key,row))return fail(res,409,'You have already submitted feedback for this faculty and subject.');
  res.status(201).json(row);
 });
 const admin=(req,res,next)=>equalSecret(req.get('X-Admin-Token'),adminToken)?next():fail(res,403,'Demo admin token required.');
 app.patch('/api/settings',admin,async(req,res)=>{let fields;try{fields=validSettings(req.body);const merged={...(await store.read()).settings,...fields};if(!(merged.topThreshold>=merged.strongThreshold&&merged.strongThreshold>=merged.opportunityThreshold))throw Error('Thresholds must be descending.')}catch(e){return fail(res,400,e.message)}res.json(await store.settings(fields));});
 app.post('/api/reset',admin,async(_req,res)=>{await store.reset();res.json({ok:true})});
 app.use('/api',(_req,res)=>fail(res,404,'Unknown API endpoint.'));
 if(serveFrontend){const dist=resolve('dist');app.use(express.static(dist));app.get('/{*rest}',(_req,res)=>res.sendFile(resolve(dist,'index.html')));}
 app.use((err,_req,res,_next)=>{if(err.status===413)return fail(res,413,'Request too large.');if(err.status===400)return fail(res,400,'Malformed request.');console.error(err.message);return fail(res,500,'Service unavailable.');});
 return app;
}
