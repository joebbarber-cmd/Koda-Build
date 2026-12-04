import test from 'node:test';
import assert from 'node:assert/strict';
import { createFirestoreClient } from '../dates/firestore-http.mjs';
const client=options=>createFirestoreClient({projectId:'test-project',getToken:async()=> 'test-id-token',...options});
test('decodes empty pick lists and preserves boolean submission state',async()=>{
 const db=client({fetchImpl:async()=>Response.json({fields:{picks:{arrayValue:{}},submitted:{booleanValue:false}}})});
 assert.deepEqual(await db.get('rounds/a/votes/joe'),{picks:[],submitted:false});
});
test('commits votes and their matching role timestamp atomically',async()=>{
 let sent;const db=client({fetchImpl:async(url,options)=>{sent={url,options};return Response.json({commitTime:'saved'})}});
 await db.commit([db.write('rounds/a/votes/joe',{picks:['boat'],submitted:true}),db.write('rounds/a',{joeSubmitted:true},{mask:['joeSubmitted'],timestamps:['joeUpdatedAt']})]);
 const writes=JSON.parse(sent.options.body).writes;assert.equal(writes.length,2);assert.deepEqual(writes[1].updateMask.fieldPaths,['joeSubmitted']);assert.deepEqual(writes[1].updateTransforms,[{fieldPath:'joeUpdatedAt',setToServerValue:'REQUEST_TIME'}]);assert.equal(sent.options.headers.Authorization,'Bearer test-id-token');
});
test('a stalled request fails promptly instead of waiting for a transport timeout',async()=>{
 const db=client({timeoutMs:25,fetchImpl:async(_url,{signal})=>new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError'))))});
 const start=Date.now();await assert.rejects(db.get('rounds/a'),error=>error.code==='deadline-exceeded');assert.ok(Date.now()-start<500);
});
test('renews an expired identity token once',async()=>{
 const renewals=[];let calls=0;const db=client({getToken:async refresh=>{renewals.push(refresh);return refresh?'renewed':'expired'},fetchImpl:async()=>++calls===1?Response.json({error:{status:'UNAUTHENTICATED'}},{status:401}):Response.json({fields:{submitted:{booleanValue:true}}})});
 assert.deepEqual(await db.get('rounds/a'),{submitted:true});assert.deepEqual(renewals,[false,true]);assert.equal(calls,2);
});

// Exercise the submission boundary: confirmed saves must not depend on result reads.
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const appSource=await readFile(new URL('../dates/app.js',import.meta.url),'utf8');
const roundCallSource=appSource.slice(appSource.indexOf('async function roundCall('),appSource.indexOf('const PHOTOS='));
function roundCallWith(httpDb){return vm.runInNewContext(roundCallSource+';roundCall',{roundMember:async()=>({role:'joe'}),pairId:'test-pair',roundId:'2026-12-04',dates:[{id:'boat'}],httpDb})}
test('announces a confirmed write before follow-up match reads can fail',async()=>{
 const events=[];const call=roundCallWith({write:()=>({}),commit:async()=>events.push('saved'),get:async()=>{events.push('read');throw Error('Result read unavailable')}});
 await assert.rejects(call('POST',{picks:['boat'],onSaved:()=>events.push('confirmed')}),/Result read unavailable/);
 assert.deepEqual(events,['saved','confirmed','read']);
});
test('uses the confirmed own picks and fetches the partner only once',async()=>{
 const reads=[];const call=roundCallWith({write:()=>({}),commit:async()=>{},get:async path=>{reads.push(path);return path.endsWith('/votes/molly')?{picks:['boat'],submitted:true}:{joeSubmitted:true,mollySubmitted:true}}});
 const result=await call('POST',{picks:['boat']});assert.deepEqual(Array.from(result.matches),['boat']);assert.deepEqual(reads,['datePairs/test-pair/rounds/2026-12-04','datePairs/test-pair/rounds/2026-12-04/votes/molly']);
});
