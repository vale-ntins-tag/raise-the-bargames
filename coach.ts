import {m as msg,combine,type Text} from './i18n';
import * as E from './engines';
import type {Drill,GameId} from './content';

export type Guidance={kind:Text;title:Text;tip:Text;reveal:Text;move?:number;stats?:Text[];take?:number};
const count=(n:number,one:Text,many:Text)=>msg("{0} {1}",n,n===1?one:many);
const column=(i:number)=>msg("column {0}", i%7+1);

export function connectCoach(b:E.Position,p:E.Piece):Guidance|null{
 if(E.winner(b,E.win4))return null;
 const r=E.other(p),moves=E.moves4(b,p);if(!moves.length)return null;
 const win=moves.find(m=>E.winner(m.next,E.win4)===p);
 const danger=E.threats4(b,r);
 const safe=moves.filter(m=>!E.threats4(m.next,r).length);
 const forks=safe.filter(m=>E.threats4(m.next,p).length>=2);
 if(win)return {kind:msg("Exact tactic"),title:msg("You can win now"),tip:msg("Trace the open end of a three. The empty square has to be where a disc would actually land."),move:win.index,reveal:msg("Drop in {0} to make four before the other side can answer.", column(win.index)),stats:[count(E.threats4(b,p).length,msg("winning drop"),msg("winning drops"))]};
 if(!safe.length){const best=E.rank4(b,p)[0];return {kind:msg("Exact tactic"),title:msg("No drop stops the next win"),tip:msg("Check the square the other side could fill after each legal drop. Every drop leaves them an immediate win."),move:best.index,reveal:msg("Try {0} to see one example. The opponent can then win in {1}.", column(best.index), combine(E.threats4(best.next,r).map(column), msg(" or "))),stats:[count(moves.length,msg("legal drop"),msg("legal drops")),msg("0 safe drops")]};}
 if(forks.length){const m=forks[0];return {kind:msg("Exact tactic"),title:msg("Two threats beat one block"),tip:msg("Look for one drop that gives you two playable wins without letting the other side win first."),move:m.index,reveal:msg("Drop in {0}. Your next winning drops are {1}. One reply can cover only one.", column(m.index), combine(E.threats4(m.next,p).map(column), msg(" and "))),stats:[count(forks.length,msg("double-threat drop"),msg("double-threat drops"))]};}
 if(danger.length&&safe.length===1){const m=safe[0];return {kind:msg("Exact tactic"),title:msg("You have to block"),tip:msg("Look for a winning landing square the other side could use right now. Stop it before building your own line."),move:m.index,reveal:msg("Drop in {0}. It is the only move that takes away the opponent’s immediate win.", column(m.index)),stats:[count(danger.length,msg("immediate threat"),msg("immediate threats")),msg("1 safe drop")]};}
 const rank=E.rank4(b,p),best=rank.find(m=>safe.some(s=>s.index===m.index))!;
 const blank=b.every(v=>!v),threats=E.threats4(best.next,p).length;
 return {kind:msg("5-drop estimate"),title:blank?msg("Open toward the center"):danger.length?msg("Block first, then compare"):msg("Build without giving away a win"),tip:blank?msg("A central landing square touches more four-cell lines than a corner. Count the horizontal, vertical and diagonal options."):msg("Picture the opponent’s next landing square. Among safe drops, favor open lines and threats that force a reply."),move:best.index,reveal:blank?msg("Try {0}. Its bottom square touches {1} four-cell lines, versus {2} at the edge.", column(best.index), E.cover4(best.index), E.cover4(35)):msg("Try {0}. It ranks highest among the safe moves in the short search.{1} This is not a solved result or a win percentage.", column(best.index), threats?msg(" It creates a playable winning threat."):''),stats:[msg("{0} of {1} drops avoid an immediate loss", safe.length, moves.length)]};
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
 const odds=(lang:string)=>`${favorable}/${countCases} (${new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:1}).format(favorable/countCases)})`;
 const fraction=countCases?{en:odds('en'),de:odds('de')}:'';
 const modelText=focus===undefined?msg("If one remaining length-{0} ship were equally likely to be in any of its compatible placements, {1} would cover this square.", model?.length, fraction):msg("If the hit at {0} belongs to a length-{1} ship and all its compatible placements are equally likely, {2} would cover this square.", E.sea(focus), model?.length, fraction);
 const hasLine=focus!==undefined&&hits.some(i=>i!==focus&&(Math.abs(i-focus)===10||(Math.floor(i/10)===Math.floor(focus/10)&&Math.abs(i-focus)===1)));
 return {kind:msg("Placement model"),title:focus===undefined?msg("Hunt in open water"):hasLine?msg("Check the ends of the hit line"):msg("Track the open hit"),tip:focus===undefined?msg("Scan one checkerboard color at a time. Look for open stretches that can still fit the remaining ships."):hasLine?msg("Test an open end if the hits could be on one ship. Keep the other axis in mind: ships can touch."):msg("Test an unshot neighbor that touches a hit along an edge, not a diagonal. A miss rules out every placement crossing it."),move:best,reveal:msg("Try {0}. {1}", E.sea(best), countCases?msg("Conditional odds: {0} That is for one ship under a model, not the chance of hitting any ship in the full fleet.", modelText):msg("This is a placement-score suggestion, not a whole-fleet hit probability.")),stats:[count(candidate.total,msg("compatible placement"),msg("compatible placements")),count(viable.length,msg("candidate square"),msg("candidate squares"))]};
}

export function practiceCoach(g:GameId,b:number[],p:E.Piece,sizes:number[]=[],latestHit?:number):Guidance|null{
 const pos=b as E.Position;
 if(g==='fleet')return fleetCoach(b,sizes,latestHit);
 if(g==='four')return connectCoach(pos,p);
 if(g==='ttt'){
  const best=E.rank3(pos,p)[0];if(!best)return null;
  const win=E.winner(best.next,E.win3)===p;
  return {kind:msg("Exact analysis"),title:win?msg("End the game now"):best.score>0?msg("A forced win is available"):best.score===0?msg("A draw is within reach"):msg("The opponent can force a win"),tip:win?msg("Finish your own line before blocking theirs."):msg("Check wins, blocks, then moves that make two threats at once."),move:best.index,reveal:msg("Try {0}. {1}", E.rc(best.index,3), best.score>0?msg("It forces a win with best play."):best.score===0?msg("It holds at least a draw against best play."):msg("No move avoids a forced loss. This is one legal example."))};
 }
 if(g==='rev'){
  const best=E.rankRev(pos,p)[0];if(!best)return {kind:msg("Exact rule"),title:msg("No legal move"),tip:msg("Look for a straight line of opposing disks with one of yours at the other end. If there isn’t one, you must pass."),reveal:msg("Pass. There is no legal square.")};
  const reply=E.movesRev(best.next,E.other(p));const corners=reply.filter(m=>E.corners.includes(m.index)).length;
  return {kind:msg("Position heuristic"),title:E.corners.includes(best.index)?msg("A safe corner is open"):msg("Think beyond flip count"),tip:msg("Check corners first, then compare how many replies each move gives your opponent."),move:best.index,reveal:msg("Try {0}. It leaves {1}{2}. This is a position rating, not a proof of a win.", E.rc(best.index,8), count(reply.length,msg("legal reply"),msg("legal replies")), corners?msg(", including {0}", count(corners,msg("corner"),msg("corners"))):msg(" and gives away no immediate corner"))};
 }
 const best=E.rankNim(b)[0];if(!best)return null;
 return {kind:msg("Exact analysis"),title:best.score?msg("Look for zero XOR"):msg("No take keeps XOR at zero"),tip:best.score?msg("Reduce just one pile so that each binary column has an even number of ones."):msg("Every legal move breaks the balance. Leave a position you can read if the opponent slips."),move:best.i,take:b[best.i]-best.left,reveal:msg("Take {0} from pile {1}. {2}", b[best.i]-best.left, best.i+1, best.score?msg("This leaves zero XOR and forces a win with perfect play."):msg("This is one legal example; no move can force a win from here."))};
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
 return {kind:msg("Exact board check"),title:msg("Read the replies"),tip:d.mode==='corner'?msg("Scan the four corners before counting flips. Disks in the corner can never be bracketed."):d.mode==='gift'?msg("Look one move ahead: the wrong diagonal near an empty corner can let the opponent claim it."):msg("Count the opponent’s legal replies after each candidate move, not the disks you flip."),move:found.index,reveal:msg("Try {0}. {1}", E.rc(found.index,8), d.mode==='corner'?msg("It takes the stable corner."):d.mode==='gift'?msg("It leaves no immediate corner for the opponent."):msg("It leaves the fewest replies: {0}.", counts[moves.indexOf(found)].length))};
}
