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
test('dinner-out follow-ups add to the date instead of replacing dinner',()=>{
 const dinner=questionsFor('chill'),after=dinner.find(q=>q.id==='after_dinner');
 assert.equal(after.title,'After dinner, what sounds good?');
 assert.deepEqual(after.choices,['Drinks by the fire','A skinny dip','Movie time','A little of everything','Surprise me']);
 for(const id of ['chill','nest']){const choices=questionsFor(id).flatMap(q=>q.choices);assert.ok(!choices.some(choice=>/slow night in|takeout at home|room service|stay in instead/i.test(choice)))}
});
test('each follow-up preserves the selected date’s core activity',()=>{
 const miami=questionsFor('miami').find(q=>q.id==='start');assert.ok(miami.choices.every(choice=>choice==='Surprise me'||/ride/i.test(choice)));
 const cozy=questionsFor('gummies').find(q=>q.id==='snacks');assert.ok(cozy.choices.includes('Pizza delivery'));assert.ok(!cozy.choices.includes('Takeout'));
 const firepit=questionsFor('club-firepit').find(q=>q.id==='firepit');assert.ok(firepit.choices.includes('A skinny dip afterward'));
});
test('every question allows Surprise me, with no alcohol-free suggestion',()=>{
 for(const id of ['chill','palm','boat','nest','miami','gummies','club-firepit'])for(const question of questionsFor(id)){assert.ok(question.choices.includes('Surprise me'),id+': '+question.id);assert.equal(new Set(question.choices).size,question.choices.length);assert.ok(!question.choices.some(choice=>/alcohol.free/i.test(choice)))}
 for(const id of ['chill','palm','nest','club-firepit'])assert.ok(questionsFor(id).find(q=>q.id==='drinks').choices.some(choice=>/champagne/i.test(choice)));
});
