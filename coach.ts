import * as E from './engines';
import type {Drill,GameId} from './content';

export type Guidance={kind:string;title:string;tip:string;reveal:string;move?:number;stats?:string[];take?:number};
const count=(n:number,one:string,many=`${one}s`)=>`${n} ${n===1?one:many}`;
const column=(i:number)=>`column ${i%7+1}`;

export function connectCoach(b:E.Position,p:E.Piece):Guidance|null{
 if(E.winner(b,E.win4))return null;
 const r=E.other(p),moves=E.moves4(b,p);if(!moves.length)return null;
 const win=moves.find(m=>E.winner(m.next,E.win4)===p);
 const danger=E.threats4(b,r);
 const safe=moves.filter(m=>!E.threats4(m.next,r).length);
 const forks=safe.filter(m=>E.threats4(m.next,p).length>=2);
 if(win)return {kind:'Exact tactic',title:'You can win now',tip:'Trace the open end of a three. The empty square has to be where a disc would actually land.',move:win.index,reveal:`Drop in ${column(win.index)} to make four before the other side can answer.`,stats:[count(E.threats4(b,p).length,'winning drop')]};
 if(!safe.length){const best=E.rank4(b,p)[0];return {kind:'Exact tactic',title:'No drop stops the next win',tip:'Check the square the other side could fill after each legal drop. Every drop leaves them an immediate win.',move:best.index,reveal:`Try ${column(best.index)} to see one example. The opponent can then win in ${E.threats4(best.next,r).map(column).join(' or ')}.`,stats:[count(moves.length,'legal drop'),'0 safe drops']};}
 if(forks.length){const m=forks[0];return {kind:'Exact tactic',title:'Two threats beat one block',tip:'Look for one drop that gives you two playable wins without letting the other side win first.',move:m.index,reveal:`Drop in ${column(m.index)}. Your next winning drops are ${E.threats4(m.next,p).map(column).join(' and ')}. One reply can cover only one.`,stats:[count(forks.length,'double-threat drop')]};}
 if(danger.length&&safe.length===1){const m=safe[0];return {kind:'Exact tactic',title:'You have to block',tip:'Look for a winning landing square the other side could use right now. Stop it before building your own line.',move:m.index,reveal:`Drop in ${column(m.index)}. It is the only move that takes away the opponent’s immediate win.`,stats:[count(danger.length,'immediate threat'),'1 safe drop']};}
 const rank=E.rank4(b,p),best=rank.find(m=>safe.some(s=>s.index===m.index))!;
 const blank=b.every(v=>!v),threats=E.threats4(best.next,p).length;
 return {kind:'4-move estimate',title:blank?'Open toward the center':danger.length?'Block first, then compare':'Build without giving away a win',tip:blank?'A central landing square touches more four-cell lines than a corner. Count the horizontal, vertical and diagonal options.':'Picture the opponent’s next landing square. Among safe drops, favor open lines and threats that force a reply.',move:best.index,reveal:blank?`Try ${column(best.index)}. Its bottom square touches ${E.cover4(best.index)} four-cell lines, versus ${E.cover4(35)} at the edge.`:`Try ${column(best.index)}. It ranks highest among the safe moves in the short search.${threats?' It creates a playable winning threat.':''} This is not a solved result or a win percentage.`,stats:[`${safe.length} of ${moves.length} drops avoid an immediate loss`]};
}

export function fleetCoach(b:E.Marks,sizes:number[],recent?:number):Guidance|null{
 const cells=b.flatMap((v,i)=>v===0?[i]:[]);if(!sizes.length||!cells.length)return null;
 const hits=b.flatMap((v,i)=>v===2?[i]:[]);
 const focus=recent!==undefined&&b[recent]===2?recent:hits[hits.length-1];
 const candidate=E.placementModel(b,sizes,focus);
 if(!candidate.total)return null;
 const viable=cells.filter(i=>candidate.scores[i]>0);
 // Prefer supported placements; break ties with the broader overlay score.
 const scores=E.heat(b,sizes);
 const local=viable.length?viable:cells;
 const best=[...local].sort((a,c)=>candidate.scores[c]-candidate.scores[a]||scores[c]-scores[a])[0];
 const grouped=candidate.examples.filter(s=>s.coords.includes(best));
 const model=grouped[0];
 const cases=model?[...new Map(candidate.examples.filter(s=>s.length===model.length).map(s=>[s.coords.join(','),s])).values()]:[];
 const favorable=cases.filter(s=>s.coords.includes(best)).length;
 const countCases=cases.length;
 const fraction=countCases?`${favorable}/${countCases} (${new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:1}).format(favorable/countCases)})`:'';
 const modelText=focus===undefined?`If one remaining length-${model?.length} ship were equally likely to be in any of its compatible placements, ${fraction} would cover this square.`:`If the hit at ${E.sea(focus)} belongs to a length-${model?.length} ship and all its compatible placements are equally likely, ${fraction} would cover this square.`;
 const hasLine=focus!==undefined&&hits.some(i=>i!==focus&&(Math.abs(i-focus)===10||(Math.floor(i/10)===Math.floor(focus/10)&&Math.abs(i-focus)===1)));
 return {kind:'Placement model',title:focus===undefined?'Hunt in open water':hasLine?'Check the ends of the hit line':'Track the open hit',tip:focus===undefined?'Scan one checkerboard color at a time. Look for open stretches that can still fit the remaining ships.':hasLine?'Test an open end if the hits could be on one ship. Keep the other axis in mind: ships can touch.':'Test an unshot neighbor that touches a hit along an edge, not a diagonal. A miss rules out every placement crossing it.',move:best,reveal:`Try ${E.sea(best)}. ${countCases?`Conditional odds: ${modelText} That is for one ship under a model, not the chance of hitting any ship in the full fleet.`:'This is a placement-score suggestion, not a whole-fleet hit probability.'}`,stats:[count(candidate.total,'compatible placement'),count(viable.length,'candidate square')]};
}

export function practiceCoach(g:GameId,b:number[],p:E.Piece,sizes:number[]=[],latestHit?:number):Guidance|null{
 const pos=b as E.Position;
 if(g==='fleet')return fleetCoach(b,sizes,latestHit);
 if(g==='four')return connectCoach(pos,p);
 if(g==='ttt'){
  const best=E.rank3(pos,p)[0];if(!best)return null;
  const win=E.winner(best.next,E.win3)===p;
  return {kind:'Exact analysis',title:win?'End the game now':best.score>0?'A forced win is available':best.score===0?'A draw is within reach':'The opponent can force a win',tip:win?'Finish your own line before blocking theirs.':'Check wins, blocks, then moves that make two threats at once.',move:best.index,reveal:`Try ${E.rc(best.index,3)}. ${best.score>0?'It forces a win with best play.':best.score===0?'It holds at least a draw against best play.':'No move avoids a forced loss. This is one legal example.'}`};
 }
 if(g==='rev'){
  const best=E.rankRev(pos,p)[0];if(!best)return {kind:'Exact rule',title:'No legal move',tip:'Look for a straight line of opposing disks with one of yours at the other end. If there isn’t one, you must pass.',reveal:'Pass. There is no legal square.'};
  const reply=E.movesRev(best.next,E.other(p));const corners=reply.filter(m=>E.corners.includes(m.index)).length;
  return {kind:'Position heuristic',title:E.corners.includes(best.index)?'A safe corner is open':'Think beyond flip count',tip:'Check corners first, then compare how many replies each move gives your opponent.',move:best.index,reveal:`Try ${E.rc(best.index,8)}. It leaves ${count(reply.length,'legal reply','legal replies')}${corners?`, including ${count(corners,'corner')}`:' and gives away no immediate corner'}. This is a position rating, not a proof of a win.`};
 }
 const best=E.rankNim(b)[0];if(!best)return null;
 return {kind:'Exact analysis',title:best.score?'Look for zero XOR':'No take keeps XOR at zero',tip:best.score?'Reduce just one pile so that each binary column has an even number of ones.':'Every legal move breaks the balance. Leave a position you can read if the opponent slips.',move:best.i,take:b[best.i]-best.left,reveal:`Take ${b[best.i]-best.left} from pile ${best.i+1}. ${best.score?'This leaves zero XOR and forces a win with perfect play.':'This is one legal example; no move can force a win from here.'}`};
}

export function drillCoach(g:GameId,d:Drill):Guidance|null{
 const b=d.b as E.Position,p=d.p??1;
 if(g==='four')return connectCoach(b,p);
 if(g==='ttt')return practiceCoach(g,b,p);
 if(g==='nim')return practiceCoach(g,b,p);
 if(g==='fleet')return fleetCoach(b,E.remaining(d.fleet!,b),d.mode==='line'?44:undefined);
 const moves=E.movesRev(b,p);if(!moves.length)return null;
 const counts=moves.map(m=>E.movesRev(m.next,E.other(p)));
 const found=d.mode==='corner'?moves.find(m=>E.corners.includes(m.index)):d.mode==='gift'?moves.find((_,i)=>!counts[i].some(m=>E.corners.includes(m.index))):moves[counts.findIndex(x=>x.length===Math.min(...counts.map(y=>y.length)))];
 if(!found)return practiceCoach(g,b,p);
 return {kind:'Exact board check',title:'Read the replies',tip:d.mode==='corner'?'Scan the four corners before counting flips. Disks in the corner can never be bracketed.':d.mode==='gift'?'Look one move ahead: the wrong diagonal near an empty corner can let the opponent claim it.':'Count the opponent’s legal replies after each candidate move, not the disks you flip.',move:found.index,reveal:`Try ${E.rc(found.index,8)}. ${d.mode==='corner'?'It takes the stable corner.':d.mode==='gift'?'It leaves no immediate corner for the opponent.':`It leaves the fewest replies: ${counts[moves.indexOf(found)].length}.`}`};
}
