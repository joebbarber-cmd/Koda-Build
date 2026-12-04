export const sameList=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((value,index)=>value===b[index]);
export const mutualMatches=results=>results.joe.filter(id=>results.molly.includes(id));
export const rankCount=matches=>Math.min(3,matches.length);
export const points=(order,id)=>{const index=order.indexOf(id);return index<0?0:3-index};
export function rankIsCurrent(rank,results){const matches=mutualMatches(results);return matches.length>1&&!!rank&&rank.submitted!==false&&sameList(rank.joePicks,results.joe)&&sameList(rank.mollyPicks,results.molly)&&Array.isArray(rank.order)&&rank.order.length===rankCount(matches)&&new Set(rank.order).size===rank.order.length&&rank.order.every(id=>matches.includes(id))}
export function rankingTotals(results,ranks){return mutualMatches(results).map(id=>({id,joe:points(ranks.joe.order,id),molly:points(ranks.molly.order,id),total:points(ranks.joe.order,id)+points(ranks.molly.order,id)})).sort((a,b)=>b.total-a.total||a.id.localeCompare(b.id))}
export function tiedLeaders(results,ranks){const totals=rankingTotals(results,ranks);return totals.filter(row=>row.total===totals[0]?.total).map(row=>row.id)}
export function finalSelection(results,ranks={}){
 const matches=mutualMatches(results);if(!matches.length)return{stage:'no-matches'};if(matches.length===1)return{stage:'final',winner:matches[0],reason:'only-match'};
 if(!rankIsCurrent(ranks.joe,results)||!rankIsCurrent(ranks.molly,results))return{stage:'ranking'};
 const totals=rankingTotals(results,ranks),leaders=tiedLeaders(results,ranks);if(leaders.length===1)return{stage:'final',winner:leaders[0],reason:'points',totals};
 const wifePreference=id=>{const index=ranks.molly.order.indexOf(id);return index<0?Infinity:index};
 const winner=[...leaders].sort((a,b)=>wifePreference(a)-wifePreference(b)||a.localeCompare(b))[0];
 return{stage:'final',winner,reason:'wife-tie',totals};
}
export function placeRank(order,id,index){const next=[...order],before=next.indexOf(id),displaced=next[index];if(before===index)return next;if(before>=0)next[before]=displaced||null;next[index]=id;return next}

export function completeRankOrder(order,matches){const eligible=new Set(matches),seen=new Set(),result=[];for(const id of [...(Array.isArray(order)?order:[]),...matches])if(eligible.has(id)&&!seen.has(id)){seen.add(id);result.push(id)}return result}
export function reorderRanks(order,id,index){const from=order.indexOf(id);if(from<0||index<0||index>=order.length)return [...order];const next=[...order];next.splice(from,1);next.splice(index,0,id);return next}
