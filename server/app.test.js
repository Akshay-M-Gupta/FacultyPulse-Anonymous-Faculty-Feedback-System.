import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp,memoryStore} from './app.js';
test('REST API: catalog, validations, persistence, duplicates, admin',async()=>{
 const store=memoryStore();const app=createApp({store,sessionSecret:'a-valid-test-secret-at-least-32-chars',adminToken:'test-admin'});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const root='http://127.0.0.1:'+server.address().port;
 const get=async p=>fetch(root+p);const send=(p,b,admin,method='POST')=>fetch(root+p,{method,headers:{'Content-Type':'application/json',...(admin?{'X-Admin-Token':admin}:{})},body:JSON.stringify(b)});
 try {
 assert.equal((await get('/api/health')).status,200);
 const catalog=await (await get('/api/subjects')).json();assert.ok(catalog.length);
 const initial=(await (await get('/api/feedback')).json()).length;
 const record={facultyId:'fac-1',subjectId:'sub-cs701',departmentId:'dept-cse',semester:7,className:'CSE-A',sessionId:'example-browser-token-1234',ratings:{subjectKnowledge:5,clarity:4,communication:4,engagement:5,punctuality:5,satisfaction:4},comment:'Demo test'};
 assert.equal((await send('/api/feedback',{...record,ratings:{}})).status,400);
 assert.equal((await send('/api/feedback',record)).status,201);
 assert.equal((await send('/api/feedback',record)).status,409);
 const rows=await (await get('/api/feedback')).json();assert.equal(rows.length,initial+1);assert.ok(!('sessionId'in rows[0]));assert.ok(!('anonymousSessionHash'in rows[0]));
 assert.equal((await send('/api/settings',{institutionName:'Demo'},null,'PATCH')).status,403);
 assert.equal((await send('/api/settings',{institutionName:'Demo'},'test-admin','PATCH')).status,200);
 assert.equal((await (await get('/api/settings')).json()).institutionName,'Demo');
 assert.equal((await send('/api/reset',{},'test-admin')).status,200);
 assert.equal((await (await get('/api/feedback')).json()).length,initial);
 }finally{await new Promise(r=>server.close(r))}
});
