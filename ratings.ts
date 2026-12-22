import {m as msg,combine,local,type Text} from './i18n';
import * as E from './engines';
import type {GameId} from './content';

export const grades=['Best','Excellent','Good','Inaccuracy','Mistake','Blunder'] as const;
export type Grade=typeof grades[number];
export type Rating={grade:Grade;basis:string;move:string;reason:string;copy:{basis:Text;move:Text;reason:Text};line4?:{index:number;player:E.Piece}[]};

function rateThree(b:E.Position,p:E.Piece,i:number,rate:MakeRating){
 const rank=E.rank3(b,p),best=rank[0],chosen=rank.find(m=>m.index===i)!;
 const basis=msg("Exact game tree");
 if(E.winner(chosen.next,E.win3)===p)return rate('Best',basis,msg("This makes three in a row and wins before the opponent can reply."));
 if(best.score>chosen.score){
  if(chosen.score<0)return rate('Blunder',basis,msg("There was a {0}, but this gives the opponent a forced win.", best.score>0?msg("forced win"):msg("way to draw")));
  return rate('Mistake',basis,msg("A forced win was available. After this move the opponent can hold a draw."));
 }
 if(chosen.score===1){
  if(E.winner(best.next,E.win3)===p)return rate('Excellent',basis,msg("You can still force a win, but another move would win immediately."));
  return rate('Best',basis,msg("This keeps a forced win against every legal reply."));
 }
 return chosen.score===0?rate('Best',basis,msg("This guarantees at least a draw against best play.")):
  rate('Best',basis,msg("No move avoids a forced loss against best play. This ties the best outcome available."));
}

type MakeRating=(grade:Grade,basis:Text,reason:Text)=>Rating;
const column=(i:number)=>msg("column {0}", i%7+1);
function rateFour(b:E.Position,p:E.Piece,i:number,rate:MakeRating,mode?:string):Rating{
 const rank=E.rank4(b,p),rival=E.other(p);
 const options=rank.map(m=>{
  const win=E.winner(m.next,E.win4)===p;
  return {...m,win,reply:win?[]:E.threats4(m.next,rival),threats:win?[]:E.threats4(m.next,p)};
 });
 const pick=options.find(m=>m.index===i)!, best=options[0],exact=msg("Exact tactic"), search=msg("5-drop search");
 const columns=(cells:number[])=>combine(cells.map(column), msg(" and "));
 const row=6-Math.floor(i/7),square=msg("{0}, row {1} from the bottom", column(i), row);
 if(mode==='coverage'){
  const n=E.cover4(i),top=Math.max(...options.map(m=>E.cover4(m.index)));
  const grade=top===n?'Best':top-n===1?'Excellent':top-n===2?'Good':'Inaccuracy';
  return rate(grade,msg("Opening line count"),msg("The landing square at {0} belongs to {1} possible lines of four. {2} This counts geometry, not wins.", square, n, top===n?msg("That is the most available."):msg("Column 4 belongs to {0}.", top)));
 }
 const rated=(grade:Grade,basis:Text,reason:Text):Rating=>({
  ...rate(grade,basis,reason),line4:E.line4(p,pick).map(({index},k)=>({index,player:k%2?rival:p})),
 });
 if(pick.win){
  const line=E.wins(pick.next,E.win4).find(l=>l.includes(i))!;
  const direction=line[1]-line[0]===1?msg("horizontal"):line[1]-line[0]===7?msg("vertical"):msg("diagonal");
  return rated('Best',exact,msg("The drop at {0} completes a {1} four. There is no reply.", square, direction));
 }
 const safe=options.filter(m=>!m.reply.length);
 const danger=E.threats4(b,rival);
 if(pick.reply.length){
  const reply=combine(pick.reply.map(column), msg(" or "));
  const opened=pick.reply.filter(j=>!danger.includes(j));
  const detail=opened.some(j=>j+7===i)?msg(" Your disc is the support their winning square needed."):'';
  return safe.length?rated('Blunder',exact,msg("The opponent can win in {0}.{1} {2} avoids an immediate loss.", reply, detail, column(safe[0].index))):
   rated('Best',exact,msg("Every legal drop gives the opponent an immediate win. After this one, they can win in {0}.{1}", reply, detail));
 }
 const win=options.find(m=>m.win);
 if(win){
  if(pick.score>=E.mate4)return rated('Excellent',search,msg("This still forces a win in the search, but {0} wins immediately.", column(win.index)));
  return rated('Mistake',exact,msg("You could end the game in {0}. {1} gives the opponent a reply instead.", column(win.index), column(i)));
 }
 if(pick.threats.length>=2)return rated('Best',exact,msg("You can win next in {0}. The opponent has no winning drop and can block only one.", columns(pick.threats)));
 const fork=safe.find(m=>m.threats.length>=2);
 if(fork&&pick.score<E.mate4)return rated('Mistake',exact,msg("{0} would set up wins in {1}. {2} misses that double threat.{3}", column(fork.index), columns(fork.threats), column(i), pick.threats.length?msg(" It threatens only {0}.", column(pick.threats[0])):''));
 if(options.length===1||safe.length===1){
  const why=options.length===1?msg("{0} is the only legal drop.", column(i)):msg("Only {0} leaves no immediate winning reply.{1}", column(i), danger.length?msg(" Before this drop, the opponent threatened {0}.", columns(danger)):'');
  return rated('Best',exact,combine([why,pick.threats.length?msg(" It also threatens a win in {0}.", column(pick.threats[0])):'']));
 }
 if(pick.score>=E.mate4){
  const drops=E.depth4-(pick.score-E.mate4);
  return rated('Best',search,msg("{0} forces a win within {1} alternating drops against every reply. The sample line shows one defense.", column(i), drops));
 }
 if(pick.score<=-E.mate4){
  const drops=E.depth4-(-pick.score-E.mate4);
  return best.score>-E.mate4?rated('Blunder',search,msg("The opponent can force a win within {0} drops after {1}. {2} avoids that loss inside the five-drop window.", drops, column(i), column(best.index))):
   rated('Best',search,msg("The opponent can force a win within five drops after every legal move; after this one it takes at most {0}.", drops));
 }
 if(best.score>=E.mate4)return rated('Mistake',search,msg("{0} forces a win within five drops; {1} doesn't show that win. The longer result is unknown.", column(best.index), column(i)));
 const gap=best.score-pick.score;
 const grade=gap===0?'Best':gap<=10?'Excellent':gap<=25?'Good':gap<=55?'Inaccuracy':'Mistake';
 const lines=E.openLines4(pick.next,i,p),pairs=lines.filter(l=>l.discs>=2).length;
 const bestPairs=E.openLines4(best.next,best.index,p).filter(l=>l.discs>=2).length;
 const impact=pick.threats.length?msg("This threatens a winning drop in {0}.", column(pick.threats[0])):
  pairs?msg("Your new disc joins another disc of your color in {0} still-open {1} of four.", pairs, pairs===1?msg("line"):msg("lines")):
  lines.length?msg("This disc is part of {0} unblocked {1} of four but doesn't join another disc of yours in any of them yet.", lines.length, lines.length===1?msg("line"):msg("lines")):
  msg("Every four-cell line through {0} is already blocked by the opponent.", square);
 const reply=E.rank4(pick.next,rival,E.depth4-1)[0];
 const follow=reply?msg(" One strong reply is {0}.", column(reply.index)):'';
 const comparison=gap?msg(" {0} rates higher{1}.", column(best.index), bestPairs>pairs?msg(" and links up {0} potential {1} instead", bestPairs, bestPairs===1?msg("line"):msg("lines")):(best.index%7===3&&i%7!==3)?msg(" and takes the center column"):''):msg(" This matches the top estimate.");
 return rated(grade,msg("5-drop estimate"),combine([impact,comparison,follow]));
}

function rateFleet(b:E.Marks,i:number,rate:MakeRating,sizes:number[],recentHit?:number,mode?:string){
 if(mode==='line'){
  return i===42?rate('Best',msg("Conditional tactic"),msg("E3 is the only open end if the hits at E4 and E5 belong to the same ship.")):
   rate('Mistake',msg("Conditional tactic"),msg("This does not test E3, the only open end if the two hits belong to the same ship."));
 }
 const hits=b.flatMap((v,j)=>v===2?[j]:[]);
 const focus=recentHit!==undefined&&b[recentHit]===2?recentHit:hits[hits.length-1];
 const model=E.placementModel(b,sizes,focus);
 const top=Math.max(...model.scores), score=model.scores[i];
 if(!top)return rate('Good',msg("Placement model"),msg("There is no useful comparison from the current model. The shot result does not affect this grade."));
 const ratio=score/top;
 const grade=ratio===1?'Best':ratio>=.9?'Excellent':ratio>=.72?'Good':ratio>=.45?'Inaccuracy':'Mistake';
 if(focus!==undefined){
  return rate(grade,msg("Placement heuristic"),score===0?msg("No legal placement through the hit at {0} covers this square. It can still hit a different ship.", E.sea(focus)):
   msg("This scores {0} of {1} possible model points for targeting {2}. Placements matching more known hits count more. This is not hit odds.", score, top, E.sea(focus)));
 }
 return rate(grade,msg("Placement model"),msg("{0} compatible placements cover this square; the most for one square is {1}. Those are counts, not hit odds.", score, top));
}

function rateRev(b:E.Position,p:E.Piece,i:number,rate:MakeRating,mode?:string){
 const rank=E.rankRev(b,p),rival=E.other(p);
 if(i<0)return rate('Best',msg("Exact rule"),msg("Passing is required. There is no legal placement."));
 const pick=rank.find(m=>m.index===i)!;
 const details=rank.map(m=>{const replies=E.movesRev(m.next,rival);return {...m,replies:replies.length,corners:replies.filter(r=>E.corners.includes(r.index)).length};});
 const selected=details.find(m=>m.index===i)!;
 if(mode==='corner')return E.corners.includes(i)?rate('Best',msg("Drill goal"),msg("You took a corner. A corner disk cannot be flipped.")):
  rate('Mistake',msg("Drill goal"),msg("You passed up a legal corner. A corner disk is permanently safe from being flipped."));
 if(mode==='gift')return selected.corners===0?rate('Best',msg("Drill goal"),msg("The opponent has no legal corner on the next turn.")):
  rate('Mistake',msg("Drill goal"),msg("This opens {0} for the opponent. Another move leaves none.", selected.corners===1?msg("a corner"):msg("{0} corners", selected.corners)));
 if(mode==='mob'){
  const min=Math.min(...details.map(m=>m.replies)),gap=selected.replies-min;
  return rate(gap===0?'Best':gap===1?'Excellent':gap===2?'Good':gap===3?'Inaccuracy':'Mistake',msg("Drill goal"),msg("You leave {0} legal replies. The fewest available is {1}.", selected.replies, min));
 }
 const gap=rank[0].score-pick.score;
 const grade=gap===0?'Best':gap<=5?'Excellent':gap<=14?'Good':gap<=30?'Inaccuracy':'Mistake';
 if(!selected.replies&&!E.movesRev(pick.next,p).length){
  const mine=pick.next.filter(v=>v===p).length, theirs=pick.next.filter(v=>v===rival).length;
  return rate(grade,msg("Position heuristic"),msg("This ends the game at {0}–{1}. The comparison with other moves uses the coach’s position score.", mine, theirs));
 }
 const flips=pick.flips!.length;
 return rate(grade,msg("Position heuristic"),msg("{0} This leaves {1} {2}{3}. The score weighs corners and mobility.", E.corners.includes(i)?msg("You secure a stable corner."):msg("You flip {0} {1}.", flips, flips===1?msg("disk"):msg("disks")), selected.replies, selected.replies===1?msg("reply"):msg("replies"), selected.corners?msg(", including {0}", selected.corners===1?msg("one corner"):msg("{0} corners", selected.corners)):''));
}

// Only the visible position and legal alternatives enter the rating. Do not pass shot outcomes or bot replies here.
export function rateMove(g:GameId,b:number[],i:number,{p=1,left,sizes=[],recentHit,mode}:{p?:E.Piece;left?:number;sizes?:number[];recentHit?:number;mode?:string}={}):Rating{
 const label=g==='four'?msg("Column {0}", i%7+1):g==='fleet'?E.sea(i):g==='nim'?msg("Pile {0} · take {1}", i+1, b[i]-left!):i<0?msg("Pass"):E.rc(i,g==='rev'?8:3);
 const rate:MakeRating=(grade,basis,reason)=>({grade,basis:local(basis),move:local(label),reason:local(reason),copy:{basis,move:label,reason}});
 if(g==='ttt')return rateThree(b as E.Position,p,i,rate);
 if(g==='four')return rateFour(b as E.Position,p,i,rate,mode);
 if(g==='fleet')return rateFleet(b,i,rate,sizes,recentHit,mode);
 if(g==='rev')return rateRev(b as E.Position,p,i,rate,mode);
 const before=E.nimXor(b),after=before^b[i]^left!;
 if(!before)return rate('Best',msg("Exact XOR analysis"),msg("The starting XOR was zero. Every legal take gives a perfect opponent a winning position, so none is worse by outcome."));
 return after===0?rate('Best',msg("Exact XOR analysis"),msg("You leave zero XOR, which forces a win if you restore zero on each turn.")):
  rate('Blunder',msg("Exact XOR analysis"),msg("You leave XOR {0}. A take to zero was available, but now a perfect opponent can force a win.", after));
}
