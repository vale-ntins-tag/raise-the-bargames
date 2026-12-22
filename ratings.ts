import * as E from './engines';
import type {GameId} from './content';

export const grades=['Best','Excellent','Good','Inaccuracy','Mistake','Blunder'] as const;
export type Grade=typeof grades[number];
export type Rating={grade:Grade;basis:string;move:string;reason:string};

function rateThree(b:E.Position,p:E.Piece,i:number,rate:MakeRating){
 const rank=E.rank3(b,p),best=rank[0],chosen=rank.find(m=>m.index===i)!;
 const basis='Exact game tree';
 if(E.winner(chosen.next,E.win3)===p)return rate('Best',basis,'This makes three in a row and wins before the opponent can reply.');
 if(best.score>chosen.score){
  if(chosen.score<0)return rate('Blunder',basis,`There was a ${best.score>0?'forced win':'way to draw'}, but this gives the opponent a forced win.`);
  return rate('Mistake',basis,'A forced win was available. After this move the opponent can hold a draw.');
 }
 if(chosen.score===1){
  if(E.winner(best.next,E.win3)===p)return rate('Excellent',basis,'You can still force a win, but another move would win immediately.');
  return rate('Best',basis,'This keeps a forced win against every legal reply.');
 }
 return chosen.score===0?rate('Best',basis,'This guarantees at least a draw against best play.'):
  rate('Best',basis,'No move avoids a forced loss against best play. This ties the best outcome available.');
}

type MakeRating=(grade:Grade,basis:string,reason:string)=>Rating;
const column=(i:number)=>`column ${i%7+1}`;
function rateFour(b:E.Position,p:E.Piece,i:number,rate:MakeRating,mode?:string){
 const rank=E.rank4(b,p),rival=E.other(p);
 const options=rank.map(m=>{const win=E.winner(m.next,E.win4)===p;return {...m,win,reply:win?[]:E.threats4(m.next,rival),fork:!win&&E.threats4(m.next,p).length>=2};});
 const pick=options.find(m=>m.index===i)!, basis='Exact tactic';
 if(mode==='coverage'){
  const n=E.cover4(i),top=Math.max(...options.map(m=>E.cover4(m.index)));
  const grade=top===n?'Best':top-n===1?'Excellent':top-n===2?'Good':'Inaccuracy';
  return rate(grade,'Opening line count',`This square touches ${n} possible lines of four. The most here is ${top}. Line count is not a win prediction.`);
 }
 if(pick.win)return rate('Best',basis,'Four in a row now. The opponent never gets a reply.');
 const safe=options.filter(m=>!m.reply.length);
 if(pick.reply.length){
  const reply=pick.reply.map(column).join(' or ');
  return safe.length?rate('Blunder',basis,`This lets the opponent win immediately in ${reply}. A legal alternative prevents that reply.`):
   rate('Best',basis,`Every legal drop gives the opponent an immediate win. After this one, they can win in ${reply}.`);
 }
 if(options.some(m=>m.win)){
  if(pick.fork||pick.score>=100000)return rate('Excellent',pick.fork?basis:'4-move search','This can still force a win, but another drop wins immediately.');
  return rate('Mistake',basis,'An immediate win was available. This drop gives the opponent another turn.');
 }
 if(pick.fork)return rate('Best',basis,'This gives you two winning drops. The opponent cannot win first or block both.');
 if(safe.some(m=>m.fork)){
  if(pick.score>=100000)return rate('Best','4-move search','The short search proves a win against every reply here, too. Another drop creates a direct fork.');
  return rate('Mistake',basis,'A safe double threat was available. This move misses that chance to force a win on your next turn.');
 }
 if(safe.length===1)return rate('Best',basis,options.length===1?'This is the only legal drop, and it leaves no immediate winning reply.':'Only this drop prevents an immediate winning reply.');
 if(pick.score>=100000)return rate('Best','4-move search','The search reaches a win against every legal reply within four moves.');
 if(pick.score<=-100000){
  return safe.some(m=>m.score>-100000)?rate('Blunder','4-move search','The search proves a forced loss within four moves here, while another drop avoids that short loss.'):
   rate('Best','4-move search','The opponent has a forced win within four moves after every drop. There is no better outcome in that window.');
 }
 if(safe[0].score>=100000)return rate('Mistake','4-move search','Another drop proves a forced win within four moves; this drop does not. The longer outcome is unknown.');
 const gap=safe[0].score-pick.score;
 const grade=gap===0?'Best':gap<=10?'Excellent':gap<=25?'Good':gap<=55?'Inaccuracy':'Mistake';
 return rate(grade,'4-move estimate',`${gap===0?'Tied for the top':`This scores ${gap} ${gap===1?'point':'points'} below the top`} in the short search, which weighs open lines and center control. This is not a solved outcome.`);
}

function rateFleet(b:E.Marks,i:number,rate:MakeRating,sizes:number[],recentHit?:number,mode?:string){
 if(mode==='line'){
  return i===42?rate('Best','Conditional tactic','E3 is the only open end if the hits at E4 and E5 belong to the same ship.'):
   rate('Mistake','Conditional tactic','This does not test E3, the only open end if the two hits belong to the same ship.');
 }
 const hits=b.flatMap((v,j)=>v===2?[j]:[]);
 const focus=recentHit!==undefined&&b[recentHit]===2?recentHit:hits[hits.length-1];
 const model=E.placementModel(b,sizes,focus);
 const top=Math.max(...model.scores), score=model.scores[i];
 if(!top)return rate('Good','Placement model','There is no useful comparison from the current model. The shot result does not affect this grade.');
 const ratio=score/top;
 const grade=ratio===1?'Best':ratio>=.9?'Excellent':ratio>=.72?'Good':ratio>=.45?'Inaccuracy':'Mistake';
 if(focus!==undefined){
  return rate(grade,'Placement heuristic',score===0?`No legal placement through the hit at ${E.sea(focus)} covers this square. It can still hit a different ship.`:
   `This scores ${score} of ${top} possible model points for targeting ${E.sea(focus)}. Placements matching more known hits count more. This is not hit odds.`);
 }
 return rate(grade,'Placement model',`${score} compatible placements cover this square; the most for one square is ${top}. Those are counts, not hit odds.`);
}

function rateRev(b:E.Position,p:E.Piece,i:number,rate:MakeRating,mode?:string){
 const rank=E.rankRev(b,p),rival=E.other(p);
 if(i<0)return rate('Best','Exact rule','Passing is required. There is no legal placement.');
 const pick=rank.find(m=>m.index===i)!;
 const details=rank.map(m=>{const replies=E.movesRev(m.next,rival);return {...m,replies:replies.length,corners:replies.filter(r=>E.corners.includes(r.index)).length};});
 const selected=details.find(m=>m.index===i)!;
 if(mode==='corner')return E.corners.includes(i)?rate('Best','Drill goal','You took a corner. A corner disk cannot be flipped.'):
  rate('Mistake','Drill goal','You passed up a legal corner. A corner disk is permanently safe from being flipped.');
 if(mode==='gift')return selected.corners===0?rate('Best','Drill goal','The opponent has no legal corner on the next turn.'):
  rate('Mistake','Drill goal',`This opens ${selected.corners===1?'a corner':`${selected.corners} corners`} for the opponent. Another move leaves none.`);
 if(mode==='mob'){
  const min=Math.min(...details.map(m=>m.replies)),gap=selected.replies-min;
  return rate(gap===0?'Best':gap===1?'Excellent':gap===2?'Good':gap===3?'Inaccuracy':'Mistake','Drill goal',`You leave ${selected.replies} legal replies. The fewest available is ${min}.`);
 }
 const gap=rank[0].score-pick.score;
 const grade=gap===0?'Best':gap<=5?'Excellent':gap<=14?'Good':gap<=30?'Inaccuracy':'Mistake';
 if(!selected.replies&&!E.movesRev(pick.next,p).length){
  const mine=pick.next.filter(v=>v===p).length, theirs=pick.next.filter(v=>v===rival).length;
  return rate(grade,'Position heuristic',`This ends the game at ${mine}–${theirs}. The comparison with other moves uses the coach’s position score.`);
 }
 const flips=pick.flips!.length;
 return rate(grade,'Position heuristic',`${E.corners.includes(i)?'You secure a stable corner.':`You flip ${flips} ${flips===1?'disk':'disks'}.`} This leaves ${selected.replies} ${selected.replies===1?'reply':'replies'}${selected.corners?`, including ${selected.corners===1?'one corner':`${selected.corners} corners`}`:''}. The score weighs corners and mobility.`);
}

// Only the visible position and legal alternatives enter the rating. Do not pass shot outcomes or bot replies here.
export function rateMove(g:GameId,b:number[],i:number,{p=1,left,sizes=[],recentHit,mode}:{p?:E.Piece;left?:number;sizes?:number[];recentHit?:number;mode?:string}={}):Rating{
 const label=g==='four'?`Column ${i%7+1}`:g==='fleet'?E.sea(i):g==='nim'?`Pile ${i+1} · take ${b[i]-left!}`:i<0?'Pass':E.rc(i,g==='rev'?8:3);
 const rate:MakeRating=(grade,basis,reason)=>({grade,basis,move:label,reason});
 if(g==='ttt')return rateThree(b as E.Position,p,i,rate);
 if(g==='four')return rateFour(b as E.Position,p,i,rate,mode);
 if(g==='fleet')return rateFleet(b,i,rate,sizes,recentHit,mode);
 if(g==='rev')return rateRev(b as E.Position,p,i,rate,mode);
 const before=E.nimXor(b),after=before^b[i]^left!;
 if(!before)return rate('Best','Exact XOR analysis','The starting XOR was zero. Every legal take gives a perfect opponent a winning position, so none is worse by outcome.');
 return after===0?rate('Best','Exact XOR analysis','You leave zero XOR, which forces a win if you restore zero on each turn.'):
  rate('Blunder','Exact XOR analysis',`You leave XOR ${after}. A take to zero was available, but now a perfect opponent can force a win.`);
}
