// Creates isolated test data; never reads or changes Joe and Molly's real round.
import assert from 'node:assert/strict';
import { createFirestoreClient } from '../dates/firestore-http.mjs';
import { finalSelection } from '../dates/ranking.mjs';
const project='date-night-swipe-f4424',apiKey='AIzaSyDDLo3Lrx8ai0YpshrMNsQaLqBgUeRjwUI';
async function identity(){const response=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true}),signal:AbortSignal.timeout(10000)});assert.ok(response.ok,'Test identity creation failed');const data=await response.json();return{uid:data.localId,db:createFirestoreClient({projectId:project,getToken:async()=>data.idToken})}}
const joe=await identity(),molly=await identity(),stranger=await identity(),token=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const fixture={id:token(),joe:token(),molly:token()},root='datePairs/'+fixture.id,day='2026-12-04',base=root+'/rounds/'+day;
const fresh=day=>joe.db.write(root+'/rounds/'+day,{date:day,joeSubmitted:false,mollySubmitted:false},{timestamps:['joeUpdatedAt','mollyUpdatedAt']});
await joe.db.commit([joe.db.write(root,{creator:joe.uid}),joe.db.write('datePairLinks/'+fixture.joe,{pair:fixture.id,role:'joe'}),joe.db.write('datePairLinks/'+fixture.molly,{pair:fixture.id,role:'molly'}),fresh(day)]);
await joe.db.commit([joe.db.write(root+'/members/joe_'+joe.uid,{token:fixture.joe,role:'joe'})]);
await molly.db.commit([molly.db.write(root+'/members/molly_'+molly.uid,{token:fixture.molly,role:'molly'})]);
const picks=['chill','boat','palm','miami'],results={joe:picks,molly:picks};
async function vote(person,role,picks,selected=base,submitted=true){await person.db.commit([person.db.write(selected+'/votes/'+role,{picks,submitted}),person.db.write(selected,{[role+'Submitted']:submitted},{mask:[role+'Submitted'],timestamps:[role+'UpdatedAt']})])}
await vote(molly,'molly',picks);await vote(joe,'joe',picks);
const rank=order=>({joePicks:picks,mollyPicks:picks,order});
async function save(person,role,collection,data){await person.db.commit([person.db.write(base+'/'+collection+'/'+role,data),person.db.write(base,{[role+'Submitted']:true},{mask:[role+'Submitted'],timestamps:[role+'UpdatedAt']})])}
const denied=action=>assert.rejects(action,error=>error.code==='permission-denied');
await denied(()=>save(joe,'joe','rankings',rank(['chill','chill','boat'])));
await denied(()=>save(joe,'joe','rankings',rank(['chill','boat'])));
await denied(()=>save(joe,'joe','rankings',rank(['chill','boat','gummies'])));
let ranks={joe:rank(['chill','boat','palm']),molly:rank(['boat','palm','chill'])};
await save(joe,'joe','rankings',ranks.joe);await denied(()=>molly.db.get(base+'/rankings/joe'));await denied(()=>save(molly,'joe','rankings',ranks.molly));await denied(()=>stranger.db.get(base+'/rankings/joe'));
assert.deepEqual(await joe.db.get(base+'/rankings/joe'),ranks.joe);
await save(molly,'molly','rankings',ranks.molly);assert.deepEqual(await joe.db.get(base+'/rankings/molly'),ranks.molly);assert.deepEqual(await molly.db.get(base+'/rankings/joe'),ranks.joe);assert.equal(finalSelection(results,ranks).winner,'boat');
// A re-ranking is a server-side withdrawal, not just a local edit.
const pendingJoe={joePicks:picks,mollyPicks:picks,order:[],submitted:false};
await save(joe,'joe','rankings',pendingJoe);
assert.equal((await joe.db.get(base+'/rankings/joe')).submitted,false);
assert.equal(finalSelection(results,{joe:pendingJoe,molly:ranks.molly}).winner,undefined);
await denied(()=>molly.db.get(base+'/rankings/joe'));
await save(molly,'molly','rankings',{...ranks.molly,submitted:true});
assert.equal(finalSelection(results,{joe:pendingJoe,molly:ranks.molly}).stage,'ranking');
await save(joe,'joe','rankings',{...ranks.joe,submitted:true});
assert.equal(finalSelection(results,{joe:await molly.db.get(base+'/rankings/joe'),molly:await joe.db.get(base+'/rankings/molly')}).winner,'boat');
const notePath=base+'/plans/boat/notes/joe',answerText=JSON.stringify({drinks:{choices:['Red wine','Champagne'],detail:'A favorite bottle.'}});
await joe.db.commit([joe.db.write(notePath,{answers:answerText},{timestamps:['updatedAt']})]);
assert.equal((await molly.db.get(notePath)).answers,answerText);
await denied(()=>molly.db.commit([molly.db.write(notePath,{answers:'{}'},{timestamps:['updatedAt']})]));
await denied(()=>stranger.db.get(notePath));
await denied(()=>joe.db.commit([joe.db.write(base+'/plans/gummies/notes/joe',{answers:'{}'},{timestamps:['updatedAt']})]));
await denied(()=>joe.db.commit([joe.db.write(notePath,{answers:'x'.repeat(6001)},{timestamps:['updatedAt']})]));
ranks.molly=rank(['boat','chill','palm']);await save(molly,'molly','rankings',ranks.molly);assert.equal(finalSelection(results,ranks).winner,'boat');assert.equal(finalSelection(results,ranks).reason,'wife-tie');
await vote(joe,'joe',['boat','palm','miami']);await denied(()=>molly.db.get(base+'/rankings/joe'));
assert.equal(finalSelection({...results,joe:['boat','palm','miami']},ranks).stage,'ranking');
await vote(joe,'joe',picks);
// A fresh day is left for browser drag-and-drop tests; the old day has a final result.
const nextDay='2026-12-05';await joe.db.commit([fresh(nextDay)]);await vote(molly,'molly',picks,root+'/rounds/'+nextDay);await vote(joe,'joe',picks,root+'/rounds/'+nextDay);
console.log('PASS: server-authoritative re-ranking, shared-date withdrawal, cross-person planning notes, ownership, date-specific questions, and ranking privacy.');
if(process.argv.includes('--emit-fixture'))console.log(JSON.stringify(fixture));
