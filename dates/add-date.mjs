// Maintainer helper: add a date night in the backend without touching older rounds.
import { readFile } from 'node:fs/promises';
const day=process.argv[2];
if(!/^20\d{2}-\d{2}-\d{2}$/.test(day||'')||isNaN(Date.parse(day+'T12:00:00Z'))||new Date(day+'T12:00:00Z').toISOString().slice(0,10)!==day)throw Error('Usage: node dates/add-date.mjs YYYY-MM-DD (2000–2099)');
const source=await readFile(new URL('./app.js',import.meta.url),'utf8');
const pair=source.match(/const SHARED_PAIR=\{id:'([^']+)',joe:'([^']+)'/);
const apiKey=source.match(/apiKey:'([^']+)'/)[1],project=source.match(/projectId:'([^']+)'/)[1];
const base=`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
async function checked(response){const data=await response.json();if(!response.ok)throw Error(`${response.status}: ${data.error?.message||'Request failed'}`);return data}
const user=await checked(await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({returnSecureToken:true})}));
const headers={Authorization:'Bearer '+user.idToken,'Content-Type':'application/json'};
const name=path=>`projects/${project}/databases/(default)/documents/${path}`;
const member=`datePairs/${pair[1]}/members/joe_${user.localId}`;
await checked(await fetch(base+':commit',{method:'POST',headers,body:JSON.stringify({writes:[{update:{name:name(member),fields:{token:{stringValue:pair[2]},role:{stringValue:'joe'}}}}]})}));
const path=`datePairs/${pair[1]}/rounds/${day}`;
const existing=await fetch(base+'/'+path,{headers});
if(existing.ok){console.log(`${day} already exists; its picks were left unchanged.`);process.exit(0)}
if(existing.status!==404)await checked(existing);
await checked(await fetch(base+':commit',{method:'POST',headers,body:JSON.stringify({writes:[{update:{name:name(path),fields:{date:{stringValue:day},joeSubmitted:{booleanValue:false},mollySubmitted:{booleanValue:false}}},currentDocument:{exists:false},updateTransforms:['joeUpdatedAt','mollyUpdatedAt'].map(fieldPath=>({fieldPath,setToServerValue:'REQUEST_TIME'}))}]})}));
console.log(`Added ${day}. Both permanent pages will display it automatically if it is the latest date.`);
