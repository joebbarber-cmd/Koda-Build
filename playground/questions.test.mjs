import test from 'node:test';
import assert from 'node:assert/strict';
import { questionsFor } from './questions.mjs';
test('all seven dates have five distinct prompts and a shared outfit question',()=>{
 for(const id of ['chill','palm','boat','nest','miami','gummies','club-firepit']){const questions=questionsFor(id);assert.equal(questions.length,5);assert.equal(new Set(questions.map(q=>q.id)).size,5);assert.equal(questions[0].title,'What do you want your partner to wear?')}
});
test('hotel questions include room service and the morning; dinner out does not',()=>{
 assert.ok(questionsFor('palm').some(q=>q.title==='Room service or go out?'));
 assert.ok(questionsFor('palm').some(q=>q.id==='morning'));
 assert.ok(!questionsFor('chill').some(q=>q.title.includes('Room service')||q.id==='morning'));
});
test('boat, cozy night, and club date ask questions specific to their plans',()=>{
 assert.ok(questionsFor('boat').some(q=>q.title.includes('aboard')));
 assert.ok(questionsFor('gummies').some(q=>q.id==='snacks'));
 assert.ok(questionsFor('club-firepit').some(q=>q.id==='takeout'));
 assert.ok(questionsFor('miami').some(q=>q.id==='shopping'));
});
test('question IDs let an answer reopen even though the catalog creates fresh objects',()=>{
 const question=questionsFor('palm')[2];assert.equal(questionsFor('palm').findIndex(item=>item.id===question.id),2);
 assert.notEqual(questionsFor('palm','joe')[0].placeholder,questionsFor('palm','molly')[0].placeholder);
});
