import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlanningUI} from '../dates/planning-ui.mjs';
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.style={};this.className='';this.classList={add:()=>{},remove:()=>{},contains:c=>this.className.split(' ').includes(c)}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 get textContent(){return this.text??this.children.map(c=>c.textContent||'').join('')}
 set textContent(t){this.text=t;this.children=[]}
 get firstChild(){return this.children[0]}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 all(){return this.children.flatMap(c=>[c,...(c.all?.()||[])])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 querySelectorAll(s){const [parent,child]=s.split(' ');const match=(n,x)=>x.startsWith('#')?n.id===x.slice(1):x.startsWith('.')?n.className.split(' ').includes(x.slice(1)):n.tag===x;return this.all().filter(n=>match(n,parent)).flatMap(n=>child?n.all().filter(c=>match(c,child)):[n])}
}
test('planning dialog keeps drafts until Share and preserves them after a failed submission',async()=>{
 const oldDoc=globalThis.document,oldStorage=globalThis.localStorage;
 globalThis.document={createElement:tag=>new Element(tag)};
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 try{
  const root=new Element('section'),writes=[];let fail=true;
  const ui=createPlanningUI({element:root,subscribe:()=>()=>{},db:{get:async()=>null,write:(path,data)=>({path,data}),commit:async batch=>{if(fail)throw Error('offline');writes.push(batch)}}});
  ui.update({pair:'test',day:'2026-12-04',choice:'chill',who:'joe',title:'Dinner'});
  await new Promise(r=>setImmediate(r));
  const button=text=>root.all().find(n=>n.tag==='button'&&n.textContent===text);
  button('Set the mood ↗').onclick();
  button('Something sexy').onclick();
  const input=root.querySelector('#planning-answer-wear');input.value='Favorite outfit';input.oninput();
  assert.equal(root.querySelectorAll('textarea').length,5);assert.equal(root.querySelector('dialog').open,true);
  assert.equal(writes.length,0);assert.equal(storage.size,1);
  button('Share my vision ↗').onclick();await new Promise(r=>setImmediate(r));
  assert.equal(writes.length,0);assert.equal(storage.size,1);assert.match(root.textContent,/Not shared yet/);
  fail=false;button('Share my vision ↗').onclick();await new Promise(r=>setImmediate(r));
  assert.equal(writes.length,1);assert.equal(storage.size,0);
  assert.match(writes[0][0].data.answers,/Favorite outfit/);assert.equal(root.querySelector('dialog').open,false);assert.match(root.textContent,/Your vision is shared/);
  button('Edit my vision ↗').onclick();button('Casual & cute').onclick();
  assert.equal(writes.length,1);ui.clear();assert.equal(storage.size,1);
 }finally{globalThis.document=oldDoc;globalThis.localStorage=oldStorage}
});
