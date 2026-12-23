import {MongoClient} from 'mongodb';
import {createApp,mongoStore} from './app.js';
const {MONGO_URI,SESSION_SECRET,ADMIN_TOKEN='',PORT=8000,MONGO_DB='facultypulse_demo'}=process.env;
if(!MONGO_URI)throw Error('MONGO_URI must be configured. See README.');
const client=new MongoClient(MONGO_URI);
await client.connect();
const store=await mongoStore(client.db(MONGO_DB));
const app=createApp({store,sessionSecret:SESSION_SECRET,adminToken:ADMIN_TOKEN,serveFrontend:true,trustProxy:process.env.TRUST_PROXY==='1'});
const server=app.listen(Number(PORT),()=>console.log('FacultyPulse ready on port '+PORT));
function shutdown(){server.close(async()=>{await client.close();process.exit(0)})}
process.once('SIGINT',shutdown);process.once('SIGTERM',shutdown);
