// One-shot reads/writes use ordinary HTTPS rather than the realtime stream.
// The same Firebase ID token and Firestore security rules apply.
export function createFirestoreClient({projectId,getToken,fetchImpl=globalThis.fetch,timeoutMs=8000}){
 const documentRoot=`projects/${projectId}/databases/(default)/documents`,base=`https://firestore.googleapis.com/v1/${documentRoot}`;
 const encode=value=>value===null?{nullValue:null}:typeof value==='boolean'?{booleanValue:value}:typeof value==='number'?{doubleValue:value}:typeof value==='string'?{stringValue:value}:Array.isArray(value)?{arrayValue:{values:value.map(encode)}}:{mapValue:{fields:Object.fromEntries(Object.entries(value).map(([key,v])=>[key,encode(v)]))}};
 const decode=value=>'stringValue'in value?value.stringValue:'booleanValue'in value?value.booleanValue:'integerValue'in value?Number(value.integerValue):'doubleValue'in value?value.doubleValue:'timestampValue'in value?value.timestampValue:'arrayValue'in value?(value.arrayValue.values||[]).map(decode):'mapValue'in value?fields(value.mapValue.fields):null;
 const fields=value=>Object.fromEntries(Object.entries(value||{}).map(([key,v])=>[key,decode(v)]));
 async function request(path,{body,missing=false,refreshToken=false}={}){const token=await getToken(refreshToken),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);try{const response=await fetchImpl(base+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),cache:'no-store',signal:controller.signal});if(response.status===404&&missing)return null;const data=await response.json();if(response.status===401&&!refreshToken)return request(path,{body,missing,refreshToken:true});if(!response.ok){const error=new Error(data.error?.message||'Could not connect. Please try again.');error.code=(data.error?.status||'unknown').toLowerCase().replaceAll('_','-');throw error}return data}catch(error){if(controller.signal.aborted){const timeout=new Error('The connection took too long. Please try again.');timeout.code='deadline-exceeded';throw timeout}throw error}finally{clearTimeout(timer)}}
 return{
  async get(path){const data=await request('/'+path,{missing:true});return data?fields(data.fields):null},
  async commit(writes){return request(':commit',{body:{writes}})},
  write(path,data,{mask,timestamps=[],exists}={}){return{update:{name:documentRoot+'/'+path,fields:Object.fromEntries(Object.entries(data).map(([key,value])=>[key,encode(value)]))},...(mask?{updateMask:{fieldPaths:mask}}:{}),...(timestamps.length?{updateTransforms:timestamps.map(fieldPath=>({fieldPath,setToServerValue:'REQUEST_TIME'}))}:{}),...(exists!==undefined?{currentDocument:{exists}}:{})}}
 };
}
