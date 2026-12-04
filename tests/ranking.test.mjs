import test from 'node:test';
import assert from 'node:assert/strict';
import { finalSelection, rankIsCurrent, rankingTotals, placeRank, completeRankOrder, reorderRanks } from '../dates/ranking.mjs';
const results={joe:['chill','boat','palm','miami'],molly:['chill','boat','palm','miami']};
const rank=order=>({joePicks:results.joe,mollyPicks:results.molly,order});
test('no mutual match stays in swiping; one shared match wins automatically',()=>{
 assert.equal(finalSelection({joe:['chill'],molly:['boat']}).stage,'no-matches');
 assert.deepEqual(finalSelection({joe:['chill','boat'],molly:['boat']}),{stage:'final',winner:'boat',reason:'only-match'});
});
test('both full valid rankings are required before a winner is shown',()=>{
 assert.equal(finalSelection(results,{joe:rank(['chill','boat','palm'])}).stage,'ranking');
 assert.equal(rankIsCurrent(rank(['chill','chill','boat']),results),false);
 assert.equal(rankIsCurrent(rank(['chill','boat']),results),false);
 assert.equal(rankIsCurrent(rank(['chill','boat','gummies']),results),false);
});
test('combines three, two, and one points and chooses the top shared date',()=>{
 const ranks={joe:rank(['chill','boat','palm']),molly:rank(['boat','palm','chill'])};
 const state=finalSelection(results,ranks);assert.equal(state.winner,'boat');assert.equal(state.reason,'points');
 assert.deepEqual(rankingTotals(results,ranks).map(row=>[row.id,row.total]),[['boat',5],['chill',4],['palm',3],['miami',0]]);
});
test('two mutual matches require exactly two ranked cards',()=>{
 const r={joe:['chill','boat'],molly:['chill','boat']};
 const ranks={joe:{joePicks:r.joe,mollyPicks:r.molly,order:['chill','boat']},molly:{joePicks:r.joe,mollyPicks:r.molly,order:['boat','chill']}};
 assert.equal(rankIsCurrent(ranks.joe,r),true);assert.equal(finalSelection(r,ranks).winner,'boat');
});
test('a changed swipe set invalidates previous rankings',()=>{
 const stale=rank(['chill','boat','palm']);assert.equal(rankIsCurrent(stale,{...results,molly:['boat','palm','miami']}),false);
 assert.equal(finalSelection({...results,molly:['boat','palm','miami']},{joe:stale,molly:stale}).stage,'ranking');
});
test('a points tie goes to Molly’s preferred tied date, with no extra vote',()=>{
 const ranks={joe:rank(['chill','boat','palm']),molly:rank(['boat','chill','palm'])};
 const state=finalSelection(results,ranks);assert.equal(state.stage,'final');assert.equal(state.winner,'boat');assert.equal(state.reason,'wife-tie');
 const threeWay={joe:rank(['chill','boat','palm']),molly:rank(['palm','boat','chill'])};assert.equal(finalSelection(results,threeWay).winner,'palm');
});
test('Molly’s preference breaks ties only among the highest-scoring dates',()=>{
 const ranks={joe:rank(['chill','boat','palm']),molly:rank(['miami','boat','chill'])};
 const state=finalSelection(results,ranks);assert.equal(state.winner,'boat');assert.equal(state.reason,'wife-tie');
 assert.equal(state.totals.find(r=>r.id==='miami').total,3);
});
test('the final date is identical on both pages and survives reload',()=>{
 const ranks={joe:rank(['chill','boat','palm']),molly:rank(['boat','chill','palm'])};
 for(let i=0;i<20;i++)assert.equal(finalSelection(JSON.parse(JSON.stringify(results)),JSON.parse(JSON.stringify(ranks))).winner,'boat');
});
test('dragging swaps ranked cards and replaces a slot without duplicates',()=>{
 assert.deepEqual(placeRank(['chill','boat','palm'],'palm',0),['palm','boat','chill']);
 assert.deepEqual(placeRank(['chill','boat','palm'],'miami',1),['chill','miami','palm']);
 assert.deepEqual(placeRank([null,'boat',null],'chill',0),['chill','boat',null]);
});

test('prefills every mutual match and preserves saved top-three order',()=>{
 assert.deepEqual(completeRankOrder([],['chill','boat','palm']),['chill','boat','palm']);
 assert.deepEqual(completeRankOrder(['boat',null,'boat','gummies'],['chill','boat','palm','miami']),['boat','chill','palm','miami']);
 assert.deepEqual(completeRankOrder(['palm','boat','chill'],['chill','boat','palm','miami']),['palm','boat','chill','miami']);
});
test('moving a match shifts the list and promotes an extra match into the scored top three',()=>{
 const matches=['chill','boat','palm','miami'];
 assert.deepEqual(reorderRanks(matches,'miami',0),['miami','chill','boat','palm']);
 assert.deepEqual(reorderRanks(matches,'chill',2),['boat','palm','chill','miami']);
 const all={joe:matches,molly:matches},order=reorderRanks(matches,'miami',0).slice(0,3);
 assert.equal(rankIsCurrent({joePicks:matches,mollyPicks:matches,order},all),true);
 assert.deepEqual(matches,['chill','boat','palm','miami']);
});

test('withdrawing either ranking immediately removes the selected date',()=>{
 const ranks={joe:rank(['chill','boat','palm']),molly:rank(['boat','chill','palm'])};
 assert.equal(finalSelection(results,ranks).stage,'final');
 for(const role of ['joe','molly']){const pending={...ranks,[role]:{...ranks[role],submitted:false,order:[]}};assert.equal(finalSelection(results,pending).stage,'ranking');assert.equal(finalSelection(results,pending).winner,undefined)}
 const pending={...ranks,joe:{...ranks.joe,submitted:false}};assert.equal(rankIsCurrent(pending.joe,results),false);
});
test('a new date appears only after the pending owner submits the new ranking',()=>{
 const ranks={joe:{...rank(['chill','boat','palm']),submitted:false,order:[]},molly:{...rank(['boat','chill','palm']),submitted:true}};
 assert.equal(finalSelection(results,ranks).stage,'ranking');
 ranks.joe={...rank(['boat','palm','chill']),submitted:true};
 assert.equal(finalSelection(results,ranks).winner,'boat');
});
