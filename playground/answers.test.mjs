import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedChoices,hasAnswer,toggleChoice} from './answers.mjs';
test('multiple choices can be added and individually removed',()=>{
 const first={choices:toggleChoice({},'Red wine')};
 const second={choices:toggleChoice(first,'Champagne')};
 assert.deepEqual(second.choices,['Red wine','Champagne']);
 assert.deepEqual(toggleChoice(second,'Red wine'),['Champagne']);
 assert.deepEqual(first.choices,['Red wine']);
});
test('existing single-choice answers remain readable and editable',()=>{
 const legacy={choice:'Dress up a little'};
 assert.deepEqual(selectedChoices(legacy),['Dress up a little']);
 assert.deepEqual(toggleChoice(legacy,'Something sexy'),['Dress up a little','Something sexy']);
 assert.equal(hasAnswer({...legacy,choices:[]}),false);
});
test('Surprise me and optional details work without requiring specifics',()=>{
 assert.equal(hasAnswer({choices:['Surprise me']}),true);
 assert.equal(hasAnswer({choices:[],detail:'A favorite bottle.'}),true);
 assert.equal(hasAnswer({choices:[],detail:' '}),false);
 assert.deepEqual(selectedChoices({choices:['Champagne','Champagne',null]}),['Champagne']);
});
