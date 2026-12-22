import {m as msg,combine,local,lower,useText,LanguageContext,readLanguage,rememberLanguage,type Language,type Text} from './i18n';
import React,{useEffect,useId,useMemo,useState} from 'react';
import {Link,NavLink,Route,Routes} from 'react-router-dom';
function TextLink({href,children}:{href:string;children:React.ReactNode}) {return <a className="rt-rule-source" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;}
import * as E from './engines';
import {courses,drills,type Course,type Drill,type GameId} from './content';
import {drillCoach,practiceCoach,type Guidance} from './coach';
import {intros,monopoly} from './tutorials';
import {FourTutorial,FourPreview} from './four-visuals';
import {grades,rateMove,type Rating} from './ratings';

type Tone='good'|'bad'|'info';
type Frame={b:number[];heading:Text;body:Text;tone:Tone;last?:number;hot?:number[];who?:E.Piece;tags?:Text[];rating?:Rating};
const turnName=(g:GameId,p:E.Piece)=>g==='ttt'?(p===1?'X':'O'):g==='four'?(p===1?'Gold':msg("Coral")):(p===1?'Mint':msg("Pearl"));
const loc=(g:GameId,i:number)=>g==='four'?msg("column {0}", i%7+1):E.rc(i,g==='rev'?8:3);
const res3=(n:number)=>n>0?msg("Forced win"):n<0?msg("Forced loss"):msg("Draw with best play");
const theStart=(d:Drill):Frame=>({b:d.b,heading:msg("Your move"),body:d.ask,tone:'info',who:d.p});
const bin=(x:number)=>x.toString(2).padStart(3,'0');
function Logo(){return <span className="rt-logo"><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#d9fc88"/><path fill="none" stroke="#11182a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="M8 25h6v-6h6v-6h7m-5-4 5 4-5 4"/></svg><span>Raise the <strong>BarGames</strong></span></span>}
function Art({game,big=false}:{game:GameId|'home'|'monopoly';big?:boolean}){
 const c=game==='ttt'?'#d9fc88':game==='four'?'#ffca70':game==='fleet'?'#91d9ff':game==='nim'?'#cfb1ff':game==='monopoly'?'#ffb7a4':'#82f3cf';
 const home=game==='home';const grids=Array.from({length:7},(_,i)=><path key={i} d={`M${i*64} 0v280 M0 ${i*48}h420`} stroke={c} opacity=".11"/>);
 return <svg className={big?'rt-art rt-art-big':'rt-art'} viewBox="0 0 420 260" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 <defs><radialGradient id={`rt-grad-${game}`}><stop stopColor={c} stopOpacity=".23"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient></defs>
 <ellipse cx="230" cy="120" rx="220" ry="145" fill={`url(#rt-grad-${game})`}/><g transform="translate(3,7)">{grids}</g>
 {home?<g transform="translate(198 121)">
  <circle r="102" fill="none" stroke="#83aaba" strokeDasharray="2 7" opacity=".55"/><circle r="84" fill="none" stroke="#83aaba" opacity=".4"/><path d="M-150 0h300M0-117v234" stroke="#83aaba" opacity=".26"/>
  <g transform="rotate(-13)"><rect x="-63" y="-65" width="126" height="126" rx="17" fill="#18273d" stroke="#67939c" strokeWidth="1.8"/><path d="M-21-58V54M21-58V54M-56-23H56M-56 19H56" stroke="#598293" opacity=".8"/><path d="M-49-51l13 13m0-13-13 13 M-7-10l13 13m0-13L-7 3 M35 32l13 13m0-13-13 13" stroke="#d9fc88" strokeWidth="5" strokeLinecap="round"/><circle cx="0" cy="-44" r="9" stroke="#83f4cf" strokeWidth="3" fill="none"/><circle cx="-42" cy="38" r="9" stroke="#83f4cf" strokeWidth="3" fill="none"/><path d="M-51-52 50 46" stroke="#d9fc88" strokeWidth="1" opacity=".5" strokeDasharray="3 5"/></g>
  <g transform="translate(105 49) rotate(16)"><rect x="-30" y="-22" width="60" height="44" rx="9" fill="#222642" stroke="#c4a3ff"/><circle cx="-14" r="6" fill="#bb9aff"/><circle r="6" fill="#d9fc88"/><circle cx="14" r="6" fill="#bb9aff"/></g>
  <g transform="translate(-111 -39)"><circle r="21" fill="#213742" stroke="#83f4cf"/><path d="M-10 4h7v-7h7v-7h7" stroke="#83f4cf" strokeWidth="2" fill="none" strokeLinecap="round"/></g>
  <circle cx="-92" cy="65" r="4" fill="#ffca70"/><circle cx="89" cy="-72" r="4" fill="#d9fc88"/>
 </g>:<g transform="translate(210 128)" stroke={c} strokeWidth="3" fill="none" strokeLinecap="round">
 {game==='ttt'?<g transform="rotate(-12)"><rect x="-58" y="-58" width="116" height="116" rx="16" fill="#1e2f37"/><path d="M-20-52V52M20-52V52M-52-20H52M-52 20H52" opacity=".6"/><path d="M-44-44l12 12m0-12-12 12 M-6-6L6 6m0-12L-6 6 M32 32l12 12m0-12L32 44" strokeWidth="5"/><circle cy="-39" r="9"/><circle cx="-39" cy="39" r="9"/></g>:game==='four'?<g transform="rotate(-9)"><rect x="-90" y="-54" width="180" height="110" rx="18" fill="#39322f"/>{Array.from({length:18},(_,i)=><circle key={i} cx={-65+i%6*26} cy={-30+Math.floor(i/6)*30} r="9" fill={[12,13,14,15,8].includes(i)?c:'#1b2539'} strokeOpacity={[12,13,14,15,8].includes(i)?1:.28}/>)}</g>:game==='fleet'?<g><circle r="67"/><circle r="45" opacity=".6"/><circle r="22" opacity=".52"/><path d="M-87 0H87M0-87V87" opacity=".45"/><path d="M0 0l44-48a65 65 0 0 1 21 48z" fill={c} opacity=".2"/><circle cx="29" cy="-26" r="6" fill={c}/><circle cx="-37" cy="19" r="5" fill="#d9fc88" stroke="none"/></g>:game==='rev'?<g transform="rotate(-12)"><rect x="-73" y="-57" width="146" height="114" rx="16" fill="#183635"/><path d="M-38-56V56M0-56V56M38-56V56M-72-20H72M-72 20H72" opacity=".4"/>{[[ -56,-39],[18,0],[-19,0],[18,38],[-19,38],[56,0]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="12" fill={i%2?c:'#f4f3f0'} stroke="none"/>)}</g>:game==='monopoly'?<g><g transform="translate(-67 8) rotate(-13)"><rect x="-30" y="-31" width="60" height="62" rx="12" fill="#392d42"/><path d="M-15-15h.1M0 0h.1M15 15h.1" strokeWidth="9"/></g><g transform="translate(55 -8) rotate(14)"><rect x="-37" y="-24" width="74" height="51" rx="7" fill="#392d42"/><path d="M-36-10h72M-21 13V3L-8-7l13 10v10h-26M14 4h11m-11 9h11" strokeWidth="2.5"/></g></g>:<g>{[3,5,2].map((n,y)=>Array.from({length:n},(_,i)=><rect key={`${y}/${i}`} x={-67+i*28} y={-41+y*34} width="22" height="23" rx="5" fill={y===1?c:'#292541'}/>))}</g>}
 </g>}
 </svg>
}
function Home(){const t=useText();return <><section className="rt-hero"><div className="rt-hero-copy"><span className="rt-eyebrow"><i/>{t(msg(" THE BOARD GAME LAB"))}</span><h1>{t(msg("Make your"))}<br/>{t(msg(" next move "))}<em>{t(msg("count."))}</em></h1><p>{t(msg("Pick a move, watch what happens, then rewind and try another. Learn the patterns you can take back to the table."))}</p><Link className="rt-btn rt-primary" to="/ttt">{t(msg("Start training "))}<span aria-hidden="true">↗</span></Link></div><div className="rt-hero-art"><Art game="home" big/><span className="rt-art-label">{t(msg("FIG. 01 / THINK ONE MOVE AHEAD"))}</span></div></section>
 <section className="rt-library" aria-labelledby="course-heading"><div className="rt-section-head"><div><span className="rt-eyebrow">{t(msg("THE TRAINING FLOOR"))}</span><h2 id="course-heading">{t(msg("Pick a game"))}</h2></div><span className="rt-count">{courses.length}{t(msg(" playable games · 1 tactics lab"))}</span></div><div className="rt-catalog">
 {courses.map((g,i)=><Link key={g.id} to={`/${g.id}`} className={`rt-course rt-${g.id}`}><div className="rt-cover"><Art game={g.id}/><span className="rt-cover-no">0{i+1}</span></div><div className="rt-card-copy"><span className="rt-eyebrow">{t(g.tag)}</span><h3>{t(g.title)}</h3><p>{t(g.desc)}</p><span className="rt-card-go">{drills[g.id].length}{t(msg(" drills + practice "))}<span aria-hidden="true">↗</span></span></div></Link>)}
 <Link to="/monopoly" className="rt-course rt-monopoly"><div className="rt-cover rt-monopoly-cover"><Art game="monopoly"/><span className="rt-cover-no">06</span></div><div className="rt-card-copy"><span className="rt-eyebrow">{t(msg("TRADE-OFFS & DICE"))}</span><h3>Monopoly</h3><p>{t(msg("Compare trades, cash reserves and the odds of one roll."))}</p><span className="rt-card-go">{t(msg("3 tactics scenarios "))}<span aria-hidden="true">↗</span></span></div></Link>
 </div></section></>}
function LessonFrames(g:GameId,d:Drill,i:number,fleet:E.Fleet):Frame[]{
 const start=theStart(d);const p=d.p||1;const rival=E.other(p);const b=d.b as E.Position;
 if(g==='fleet'){
  const before=E.heat(d.b,E.remaining(fleet,d.b));const s=E.shoot(fleet,d.b,i);const sq=E.sea(i); const result=s.sunk?msg("Sunk"):s.hit?msg("Hit"):msg("Miss");
  const good=d.mode==='hunt'?before[i]>=Math.ceil(Math.max(...before)*.8):d.mode==='line'?i===42:[43,45].includes(i);
  const wet=msg("{0}: {1}.",sq,lower(result));
  const body=d.mode==='hunt'?msg("This square belongs to {0} individual ship placements in the empty-grid model. A corner belongs to {1}. {2} That result comes from this fixed layout.", before[i], before[0], wet):d.mode==='adjacent'?combine([wet,good?msg("This tests the only untried axis through E5."):msg("This does not test an open orthogonal neighbour of E5. A diagonal cannot be part of the same ship.")]," "):combine([wet,good?msg("You tested the only open end of the hit pair."):msg("If E4 and E5 belong to one ship, it cannot turn a corner. E3 tests the only open end.")]," ");
  return [start,{b:s.next,heading:good?msg("{0} · Useful shot", result):msg("{0} · Try another line", result),body,tone:good?'good':'bad',last:i,tags:[sq,msg("{0} ships left", E.remaining(fleet,s.next).length)]}];
 }
 if(g==='ttt'){
  const m=E.rank3(b,p).find(x=>x.index===i)!;const best=E.rank3(b,p)[0].score;
  const better=m.score===best;const a:Frame[]=[start,{b:m.next,heading:res3(m.score),body:m.score>0?msg("From here there is a win even against the best reply. Step forward to see it."):m.score<0?msg("The opponent can force a win after this move. Watch the reply."):msg("Your opponent can hold a draw from here, even if you play perfectly."),tone:better?'good':'bad',last:i,hot:E.wins(m.next,E.win3).flat(),tags:[msg("{0} plays {1}", turnName(g,p), loc(g,i)),better?msg("Best outcome available"):msg("Passed up a better outcome")]}];
  let next=m.next,t=rival;
  while(!E.winner(next,E.win3)&&next.includes(0)){
   const move=E.rank3(next,t)[0];const victory=!!E.winner(move.next,E.win3);const draw=!victory&&!move.next.includes(0);
   const th=E.moves3(move.next,t).filter(x=>E.winner(x.next,E.win3)===t).map(x=>x.index);
   a.push({b:move.next,heading:victory?msg("{0} wins", turnName(g,t)):draw?msg("Draw"):t===p?msg("Your best continuation"):msg("Opponent’s best reply"),body:victory?msg("Three in a row closes the game. Rewind to compare another opening."):draw?msg("Neither side can make a line. Try another initial move to compare."):th.length>1?msg("A fork: {0} both win next turn if left open.", combine(th.map(x=>loc(g,x)), msg(" and "))):msg("{0} plays {1}. This is one optimal continuation, not the only possible reply.", turnName(g,t), loc(g,move.index)),tone:victory&&t!==p?'bad':'info',last:move.index,hot:victory?E.wins(move.next,E.win3).flat():th});next=move.next;t=E.other(t);
  }
  return a;
 }
 if(g==='four'){
  const m=E.rank4(b,p).find(x=>x.index===i)!;const won=!!E.winner(m.next,E.win4);const t=won?[]:E.threats4(m.next,p),risk=won?[]:E.threats4(m.next,rival);
  const coverage=E.cover4(i);
  const good=d.mode==='coverage'?coverage>=7:d.mode==='fork'?t.length>=2&&!risk.length:d.mode==='win'?won:!risk.length;
  const heading=d.mode==='coverage'?msg("{0} possible lines", coverage):won?msg("You win immediately"):risk.length?msg("You left a winning reply"):t.length>=2?msg("Two winning drops"):d.mode==='block'?msg("Immediate loss blocked"):msg("Compare the continuation");
  const body=d.mode==='coverage'?msg("The disc in {0} touches {1} four-cell lines on an empty board. Try column 4 on the bottom row, then compare it with either edge.", loc(g,i), coverage):won?msg("This drop makes four in a row. Your opponent never gets a reply."):risk.length?msg("Coral can win in {0}. Play the reply to see it.", combine(risk.map(x=>loc(g,x)), msg(" or "))):t.length>=2?msg("{0} are both open for an immediate win. Coral can cover only one.", combine(t.map(x=>loc(g,x)), msg(" and "))):d.mode==='block'?msg("Coral has no immediate winning drop now. You bought the turn you needed."):msg("Step through one five-drop search line, or rewind to compare another drop.");
  const a:Frame[]=[start,{b:m.next,heading,body,tone:good?'good':'bad',last:i,hot:won?E.wins(m.next,E.win4).flat():risk.length?risk:t,tags:[msg("{0} plays {1}", turnName(g,p), loc(g,i))]}];
  if(d.mode!=='coverage')E.line4(p,m).slice(1).forEach((move,k)=>{
   const side=k%2?p:rival,who=turnName(g,side),wins=E.wins(move.next,E.win4).flat();
   const draw=!wins.length&&!move.next.includes(0), threats=wins.length?[]:E.threats4(move.next,side);
   a.push({b:move.next,heading:wins.length?msg("{0} wins", who):draw?msg("Draw"):msg("{0} plays {1}", who, loc(g,move.index)),body:wins.length?msg("The drop in {0} makes four.", loc(g,move.index)):draw?msg("The board is full and neither side has four in a row."):threats.length?msg("{0} now threatens {1}. This is one continuation.", who, combine(threats.map(j=>loc(g,j)), msg(" and "))):msg("One top-ranked continuation from the five-drop search."),tone:wins.length?(side===p?'good':'bad'):'info',last:move.index,hot:wins.length?wins:threats});
  });
  return a;
 }
 const m=E.movesRev(b,p).find(x=>x.index===i)!;const replies=E.movesRev(m.next,rival);const cornerReply=replies.find(x=>E.corners.includes(x.index));const corner=E.corners.includes(i);const min=Math.min(...E.movesRev(b,p).map(x=>E.movesRev(x.next,rival).length));
 const good=d.mode==='corner'?corner:d.mode==='gift'?!cornerReply:replies.length===min;
 const heading=d.mode==='corner'?(corner?msg("Corner secured"):msg("You skipped the stable corner")):d.mode==='gift'?(cornerReply?msg("You gave away a corner"):msg("No immediate corner given")):msg("{0} legal replies", replies.length);
 const a:Frame[]=[start,{b:m.next,heading,body:msg("{0} flips {1} and leaves Pearl {2} legal {3}.{4}", loc(g,i), m.flips!.length, replies.length, replies.length===1?msg("reply"):msg("replies"), cornerReply?msg(" Their corner at {0} is now legal.", loc(g,cornerReply.index)):d.mode==='mob'?msg(" {0} is the fewest you can leave here.", min):''),tone:good?'good':'bad',last:i,hot:replies.map(x=>x.index),tags:[msg("Mint plays {0}", loc(g,i))]}];
 const r=cornerReply||E.rankRev(m.next,rival)[0];if(r)a.push({b:r.next,heading:cornerReply?msg("Pearl takes the corner"):msg("Pearl’s reply"),body:msg("Pearl plays {0} and flips {1}. {2}", loc(g,r.index), r.flips!.length, cornerReply?msg("Once in the corner, that disk cannot flip."):msg("That is one legal continuation; try another initial move to compare.")),tone:cornerReply?'bad':'info',last:r.index,hot:r.flips});
 return a;
}
function Board({g,f,onMove,allowed,over=false,marksHelp=false,fleet=[],hint=[]}:{g:GameId;f:Frame;onMove:(i:number)=>void;allowed:number[];over?:boolean;marksHelp?:boolean;fleet?:E.Fleet;hint?:number[]}){const t=useText();
 const {b,hot=[],last}=f;const allowedSet=new Set(allowed);const max=fleet.length&&marksHelp?E.heat(b,E.remaining(fleet,b)):[];const scale=Math.max(1,...max);
 function btn(i:number,label:Text,child:React.ReactNode,styles?:React.CSSProperties){const active=!over&&allowedSet.has(i),warm=hot.includes(i)||hint.includes(i);return <button type="button" key={i} aria-label={t(label)} disabled={!active} onClick={()=>onMove(i)} className={`rt-cell ${active?'rt-legal':''} ${warm?'rt-hot':''} ${i===last?'rt-last':''} rt-v${b[i]}`} style={styles}>{child}</button>}
 if(g==='ttt')return <div className="rt-board rt-grid3" aria-label={t(msg("Tic-Tac-Toe board"))}>{b.map((p,i)=>btn(i,msg("{0}: {1}",loc(g,i),p?turnName(g,p as E.Piece):msg("empty")),p===1?<span className="rt-cross"/>:p===2?<span className="rt-circle"/>:<span className="rt-coord">{t(loc(g,i))}</span>))}</div>;
 if(g==='four')return <div className="rt-board rt-four-board" aria-label={t(msg("Connect Four board"))}><div className="rt-colbuttons">{Array.from({length:7},(_,c)=>{const i=E.target4(b as E.Position,c);return <button type="button" key={c} aria-label={t(msg("Drop in column {0}", c+1))} disabled={over||!allowedSet.has(i)} onClick={()=>onMove(i)} className={hint.includes(i)?'rt-hot':''}>{c+1}<span aria-hidden="true">⌄</span></button>})}</div><div className="rt-grid7">{b.map((p,i)=><div key={i} className={`rt-hole rt-v${p} ${i===last?'rt-last':''} ${hot.includes(i)||hint.includes(i)?'rt-hot':''}`} title={t(msg("{0}, row {1}: {2}", loc(g,i), Math.floor(i/7)+1, p?turnName(g,p as E.Piece):msg("empty")))}>{p?<span/>:hot.includes(i)?'•':''}</div>)}</div><p className="rt-sr">{b.map((p,i)=>p?msg("{0} at row {1}, column {2}. ", turnName(g,p as E.Piece), Math.floor(i/7)+1, i%7+1):'').map(t).join('')}</p></div>;
 if(g==='rev')return <div className="rt-board rt-rev-board" aria-label={t(msg("Reversi board"))}><div className="rt-rulers rt-ruler8">{'ABCDEFGH'.split('').map(n=><span key={n}>{n}</span>)}</div><div className="rt-rwrap"><div className="rt-rulers rt-side8">{Array.from({length:8},(_,i)=><span key={i}>{i+1}</span>)}</div><div className="rt-grid8">{b.map((p,i)=>btn(i,msg("{0}: {1}",loc(g,i),p?turnName(g,p as E.Piece):allowedSet.has(i)?msg("legal move"):msg("empty")),p?<span className="rt-disc"/>:<span className="rt-point"/>))}</div></div></div>;
 return <div className="rt-board rt-sea-board" aria-label={t(msg("Battleship target board"))}><div className="rt-rulers rt-ruler10">{Array.from({length:10},(_,i)=><span key={i}>{i+1}</span>)}</div><div className="rt-rwrap"><div className="rt-rulers rt-side10">{'ABCDEFGHIJ'.split('').map(n=><span key={n}>{n}</span>)}</div><div className="rt-grid10">{b.map((p,i)=>btn(i,msg("{0}: {1}",E.sea(i),p===1?msg("miss"):p===2?msg("hit"):p===3?msg("sunk"):marksHelp?msg("unshot, placement score {0}",max[i]):msg("unshot")),p===1?'·':p===2?'×':p===3?'×':marksHelp&&max[i]>0?max[i]:null,marksHelp&&!p?{'--rt-heat':`${.50*(max[i]/scale)}`, '--rt-checker':(i%10+Math.floor(i/10))%2===0?'.08':'0'} as React.CSSProperties:undefined))}</div></div></div>;
}
function NimBoard({b,active,onMove,highlight=-1,reveal}:{b:number[];active:boolean;onMove:(pile:number,left:number)=>void;highlight?:number;reveal?:Guidance|null}){const t=useText();
 return <div className="rt-board rt-nim-board" aria-label={t(msg("Nim piles"))}>{b.map((n,i)=><div key={i} className={`rt-pile ${highlight===i?'rt-selected-pile':''}`}><div className="rt-pile-head"><strong>{t(msg("Pile "))}{i+1}</strong><span>{n}{t(msg(" left"))}</span></div><div className="rt-pieces" aria-hidden="true">{Array.from({length:n},(_,j)=><i key={j}/>)}</div>{active&&n>0&&<div className="rt-pile-actions" aria-label={t(msg("Remove from pile {0}", i+1))}>{Array.from({length:n},(_,j)=><button type="button" key={j} aria-label={t(msg("Take {0} from pile {1}", j+1, i+1))} className={reveal?.move===i&&reveal.take===j+1?'rt-hot':undefined} onClick={()=>onMove(i,n-j-1)}>{j===0?'−1':`−${j+1}`}</button>)}</div>}</div>)}<div className="rt-xor"><span>{t(msg("Binary XOR"))}</span><code>{b.map(bin).join(' ⊕ ')} = <strong>{bin(E.nimXor(b))}</strong></code></div></div>;
}
type HintLevel=0|1|2;
function CoachCard({guidance,level,setLevel,action='move',compact=false}:{guidance:Guidance;level:HintLevel;setLevel:(v:HintLevel)=>void;action?:string;compact?:boolean}){const t=useText();
 const {kind,title,stats,tip,reveal}=guidance,responseId=useId();
 return <section className={`rt-coach rt-coach-card ${compact?'rt-coach-compact':''}`} aria-label={t(msg("Move coach"))}>
 <div className="rt-coach-head"><span className="rt-eyebrow"><i/> {t(compact?msg("DRILL COACH"):msg("MOVE COACH"))}</span><span className="rt-method">{t(kind)}</span></div>
 <div aria-live="polite" aria-atomic="true"><h2>{t(compact?msg("Want a nudge?"):title)}</h2>{!compact&&stats?.length?<div className="rt-coach-stats">{stats.map(text=><span key={local(text)}>{t(text)}</span>)}</div>:null}</div>
 <div id={responseId} className="rt-coach-response" aria-live="polite">{level>0&&<p>{t(tip)}</p>}{level===2&&<p className="rt-revealed">{t(reveal)}</p>}</div>
 <div className="rt-coach-actions"><button type="button" className={`rt-btn ${level<2?'rt-primary':''}`} aria-controls={responseId} aria-expanded={level>0} onClick={()=>setLevel(level===0?1:level===1?2:0)}>{t(level===0?msg("Show hint"):level===1?msg(action==='shot'?"Reveal shot":action==='takeaway'?"Reveal takeaway":"Reveal move"):msg("Hide hint"))} {level<2&&<span aria-hidden="true">{level===0?'+':'→'}</span>}</button>{level===1&&<button type="button" className="rt-btn" onClick={()=>setLevel(0)}>{t(msg("Hide hint"))}</button>}</div>
 </section>;
}
function MoveRating({rating,noun='move'}:{rating?:Rating|null;noun?:string}){const t=useText();
 const n=rating?grades.indexOf(rating.grade):0;
 return <div className="rt-rating-slot" role="status" aria-atomic="true">{rating&&<div className="rt-rating" data-grade={n}>
  <div className="rt-rating-meta"><span className="rt-eyebrow">{t(msg(noun==='shot'?"Shot rating":noun==='choice'?"Choice rating":"Move rating"))}</span><span className="rt-rating-basis">{t(rating.copy?.basis??rating.basis)}</span></div>
  <div className="rt-rating-title"><strong>{t(msg(rating.grade))}</strong><span>{t(rating.copy?.move??rating.move)}</span></div>
  <div className="rt-rating-scale" aria-hidden="true">{grades.map((grade,i)=><i key={grade} data-current={n===i||undefined}/>)}</div>
  <p>{t(rating.copy?.reason??rating.reason)}</p>
 </div>}</div>;
}
function DrillRoom({course,d,onNext}:{course:Course;d:Drill;onNext?:()=>void}){const t=useText();
 const g=course.id;const [frames,setFrames]=useState<Frame[]>([theStart(d)]);const [cursor,setCursor]=useState(0);const [level,setLevel]=useState<HintLevel>(0);const [map,setMap]=useState(false);const [line,setLine]=useState(-1);
 const guidance=useMemo(()=>drillCoach(g,d),[g,d]);
 const f=frames[cursor];const allowed=cursor===0?(g==='ttt'?E.moves3(f.b as E.Position,d.p!).map(x=>x.index):g==='four'?E.moves4(f.b as E.Position,d.p!).map(x=>x.index):g==='rev'?E.movesRev(f.b as E.Position,d.p!).map(x=>x.index):g==='fleet'?f.b.flatMap((v,i)=>v?[]:[i]):[]):[];
 const picked=(i:number)=>{const rating=rateMove(g,d.b,i,{p:d.p,mode:d.mode,sizes:g==='fleet'?E.remaining(d.fleet!,d.b):[]});const rated=LessonFrames(g,d,i,d.fleet??[]);rated[1].rating=rating;setFrames(rated);setCursor(1);setLine(-1);setLevel(0);};
 const nim=(i:number,left:number)=>{const rating=rateMove(g,d.b,i,{left});const b=d.b.map((v,k)=>i===k?left:v);const score=E.nimXor(b);const a:Frame[]=[theStart(d),{b,heading:score?msg("XOR is nonzero"):msg("Balanced columns"),body:score?msg("You left the opponent a way to return the XOR to zero. Compare another take or watch the reply."):b.some(Boolean)?msg("Every legal opponent move now breaks the balance. If you restore it on each turn, you can force the last take."):msg("You took the last piece."),tone:score?'bad':'good',last:i,tags:[msg("Pile {0}: {1} → {2}", i+1, d.b[i], left),`XOR ${bin(score)}`],rating}];const r=E.rankNim(b)[0];if(r)a.push({b:r.next,heading:r.next.some(Boolean)?msg("Opponent’s reply"):msg("Opponent takes the last piece"),body:msg("They take {0} from pile {1}. The XOR is now {2}.", b[r.i]-r.left, r.i+1, bin(E.nimXor(r.next))),tone:'info',last:r.i});setFrames(a);setCursor(1);setLevel(0);};
 const rewind=()=>{setCursor(0);setLine(-1);};
 const linesShown=g==='four'&&d.mode==='coverage'&&cursor===1&&f.last!==undefined?E.win4.filter(l=>l.includes(f.last!)):[];
 const shown=line>=0&&linesShown.length?{...f,hot:linesShown[line%linesShown.length]}:f;
 return <div className="rt-room"><div className="rt-work"><div className="rt-prompt"><span className="rt-eyebrow"><i/>{t(msg(" SCENARIO"))}</span><p>{t(d.ask)}</p></div><div className={`rt-stage rt-stage-${g}`}>
 <div className="rt-stage-top"><span className="rt-eyebrow">{t(g==='fleet'?msg("TARGET BOARD"):g==='nim'?msg("THE THREE PILES"):msg("LIVE BOARD"))}</span><span className="rt-state">{t(cursor===0?(d.p?msg("{0} to move", turnName(g,d.p)):g==='fleet'?msg("Select a cell"):msg("Choose a take")):msg("Replay {0}/{1}", cursor, frames.length-1))}</span></div>
 {g==='nim'?<NimBoard b={f.b} active={cursor===0} onMove={nim} highlight={f.last} reveal={cursor===0&&level===2?guidance:undefined}/>:<Board g={g} f={shown} allowed={allowed} marksHelp={map} fleet={d.fleet} onMove={picked} hint={level===2&&cursor===0&&guidance?.move!==undefined?[guidance.move]:[]}/>}
 <div className="rt-stage-bottom">{g==='fleet'?<button type="button" className="rt-btn" aria-pressed={map} onClick={()=>setMap(v=>!v)}>{t(map?msg("Hide placement map"):msg("Show placement map"))}</button>:linesShown.length>0?<button type="button" className="rt-btn" onClick={()=>setLine(v=>(v+1)%linesShown.length)}>{t(line<0?msg("Trace a winning line"):msg("Line {0}/{1} · next", line+1, linesShown.length))}</button>:<span className="rt-small">{t(cursor>0?msg("Rewind to try a different move."):g==='rev'?msg("Dots mark legal moves."):g==='four'?msg("Use the numbered columns."):g==='nim'?msg("Choose how many to take."):msg("Pick an empty square."))}</span>}
 {g==='fleet'&&<span className="rt-small">{t(msg("· Miss   × Hit"))}</span>}</div></div>
 <MoveRating rating={cursor>0?frames[1].rating:null} noun={g==='fleet'?'shot':'move'}/>
 {cursor>0&&<div className={`rt-glance rt-${f.tone}`}><span>{t(f.heading)}</span><span>{t(msg("STEP "))}{cursor} / {frames.length-1}</span></div>}
 <div className="rt-playback" aria-label={t(msg("Replay controls"))}><button type="button" className="rt-btn" onClick={rewind} disabled={cursor===0}>{t(msg("↶ Rewind"))}</button><button type="button" className="rt-btn rt-mini" aria-label={t(msg("Previous replay step"))} disabled={cursor===0} onClick={()=>{setCursor(v=>v-1);setLine(-1)}}>‹</button><button type="button" className="rt-btn" disabled={cursor>=frames.length-1} onClick={()=>{setCursor(v=>v+1);setLine(-1)}}>{t(cursor===1&&frames.length>2?msg("See reply"):msg("Forward"))} ›</button></div>
 {cursor===0&&guidance&&<CoachCard guidance={guidance} level={level} setLevel={setLevel} action={g==='fleet'?'shot':'move'} compact/>}</div>
 <aside className="rt-analysis"><div className={`rt-verdict rt-${f.tone}`} aria-live="polite"><span className="rt-eyebrow">{t(cursor===0?msg("MOVE LAB"):f.tone==='good'?msg("STRONG MOVE"):f.tone==='bad'?msg("COUNTEREXAMPLE"):msg("PLAY IT OUT"))}</span><h2>{t(cursor===0?msg("What would you do?"):f.heading)}</h2><p>{t(cursor===0?msg("Try a move on the board. Then rewind to compare a different choice."):f.body)}</p>{f.tags&&<div className="rt-tags">{f.tags.map(text=><span key={local(text)}>{t(text)}</span>)}</div>}</div>
 {cursor>0&&<div className="rt-proof"><span className="rt-eyebrow">{t(msg("WHY IT WORKS"))}</span><p>{t(d.proof)}</p></div>}
 {cursor>0&&onNext&&<button type="button" className="rt-btn rt-primary" onClick={onNext}>{t(msg("Next drill →"))}</button>}
 </aside></div>;
}
const startPractice=(g:GameId,second=false,roll?:number[],rate:E.BotLevel4=100):Frame=>{
 if(g==='fleet')return {b:E.freshMarks(),heading:msg("Find the hidden fleet"),body:msg("Sink all five ships in as few shots as possible. Add the placement map whenever you want help."),tone:'info'};
 if(g==='nim'){const b=roll??[3,4,5];return {b,heading:msg("Your turn"),body:msg("Take from one pile. The bot plays optimally. Try to hand it a zero XOR."),tone:'info'};}
 if(g==='rev')return {b:E.startRev(),heading:msg("You play Mint"),body:msg("Capture disks, but watch the corners. The bot plays Pearl."),tone:'info'};
 if(g==='four'){
  const b=E.empty(42), opening=second?E.botMove4(b,1,rate):undefined;
  return {b:opening?.next??b,last:opening?.index,heading:second?msg("You play Coral"):msg("You play Gold"),body:opening?msg("Gold opened in {0}. You play second, in Coral.", loc(g,opening.index)):msg("You play first, in Gold. The bot answers in Coral."),tone:'info'};
 }
 const b=E.empty(9);const m=second?E.rank3(b,1)[0]:null;return {b:m?.next??b,last:m?.index,heading:second?msg("You play O"):msg("You play X"),body:second?msg("X opened in the centre. Find a reply that keeps the draw."):msg("Try to hold at least a draw against a bot that checks the entire game tree."),tone:'info'};
};
function PracticeRoom({c}:{c:Course}){const t=useText();
 const g=c.id;const [second,setSecond]=useState(false);const [fleet,setFleet]=useState<E.Fleet>(()=>g==='fleet'?E.randomFleet():[]);const [show,setShow]=useState(false);const [level,setLevel]=useState<HintLevel>(0);const [init,setInit]=useState<Frame>(()=>startPractice(g));const [rounds,setRounds]=useState<Frame[]>([]);const f=rounds[rounds.length-1]??init;
 const [botRate,setBotRate]=useState<E.BotLevel4>(100);
 const player=second&&(g==='ttt'||g==='four')?2:1, rival=E.other(player);
 const won=g==='ttt'?E.winner(f.b as E.Position,E.win3):g==='four'?E.winner(f.b as E.Position,E.win4):0;
 const me=g==='rev'?E.movesRev(f.b as E.Position,1):[];const them=g==='rev'?E.movesRev(f.b as E.Position,2):[];
 const over=g==='fleet'?E.remaining(fleet,f.b).length===0:g==='rev'?!me.length&&!them.length:g==='nim'?!f.b.some(Boolean):!!won||!f.b.includes(0);
 const allowed=over?[]:g==='ttt'?E.moves3(f.b as E.Position,player).map(m=>m.index):g==='four'?E.moves4(f.b as E.Position,player).map(m=>m.index):g==='rev'?me.map(m=>m.index):g==='fleet'?f.b.flatMap((v,i)=>v?[]:[i]):[];
 function reset(side=second,n=false){setRounds([]);setSecond(side);setLevel(0);if(g==='fleet'&&n)setFleet(E.randomFleet());setInit(startPractice(g,side,g==='nim'&&n?Array.from({length:3},()=>1+Math.floor(Math.random()*7)):undefined,botRate));}
 const add=(x:Frame)=>{setRounds(v=>[...v,x]);setLevel(0);};
 const recentHit=g==='fleet'?rounds.slice().reverse().find(r=>r.last!==undefined&&f.b[r.last]===2)?.last:undefined;
 const sizes=g==='fleet'?E.remaining(fleet,f.b):[];
 function pick(i:number){
  if(g==='fleet'){const rating=rateMove(g,f.b,i,{sizes,recentHit});const s=E.shoot(fleet,f.b,i);const count=E.remaining(fleet,s.next).length;add({b:s.next,last:i,rating,heading:count===0?msg("Fleet cleared"):s.sunk?msg("Ship sunk"):s.hit?msg("Hit"):msg("Miss"),body:count===0?msg("You sank all five ships in {0} shots.", rounds.length+1):msg("{0} · {1} {2} left. {3}", E.sea(i), count, count===1?msg("ship"):msg("ships"), s.hit&&!s.sunk?msg("Look for unshot neighbors of the hit."):s.sunk?msg("Start hunting again, or pursue another open hit."):msg("Use the miss to rule out placements.")),tone:s.hit?'good':'info'});return;}
  if(g==='rev'){reversi(i);return;}
  const rating=rateMove(g,f.b,i,{p:player});
  const lines=g==='ttt'?E.win3:E.win4;const current=f.b as E.Position;let b=E.place(current,i,player);const myWin=E.winner(b,lines);
  const proof=g==='ttt'?res3(E.rank3(current,player).find(x=>x.index===i)!.score):undefined;
  if(myWin||!b.includes(0)){add({b,rating,heading:myWin?msg("You win"):msg("Draw"),body:myWin?msg("You closed the line before the bot could answer."):msg("No empty squares are left and neither player made a line."),tone:myWin?'good':'info',last:i,hot:E.wins(b,lines).flat()});return;}
  const r=g==='ttt'?E.rank3(b,rival)[0]:E.botMove4(b,rival,botRate)!;b=r.next;const botWin=E.winner(b,lines);const h=E.wins(b,lines).flat();
  add({b,rating,heading:botWin?msg("The bot wins"):b.includes(0)?msg("Your turn"):msg("Draw"),body:msg("You played {0}. {1} replied in {2}.{3}", loc(g,i), turnName(g,rival), loc(g,r.index), proof?msg(" Your move’s exact verdict: {0}.", lower(proof)):botWin?msg(" That reply completed four in a row."):''),tone:botWin?'bad':'info',last:r.index,hot:h.length?h:[i],tags:proof?[proof]:undefined});
 }
 function reversi(i:number){const rating=rateMove(g,f.b,i);const p=f.b as E.Position;const m=i>=0?me.find(x=>x.index===i):undefined;let b=m?.next??p;let log=m?msg("Mint plays {0} and flips {1}.", loc(g,i), m.flips!.length):msg("Mint has to pass.");const r=E.rankRev(b,2)[0];if(r){b=r.next;log=combine([log,msg(" Pearl replies at {0} and flips {1}.", loc(g,r.index), r.flips!.length)]);}else log=combine([log,msg(" Pearl has no legal reply.")]);
  const done=!E.movesRev(b,1).length&&!E.movesRev(b,2).length;const n=b.filter(x=>x===1).length,q=b.filter(x=>x===2).length;
  if(done)log=combine([log,msg(" Final disks: Mint {0}, Pearl {1}.", n, q)]);add({b,rating,heading:done?n===q?msg("Draw"):n>q?msg("You win"):msg("The bot wins"):msg("Your turn"),body:log,tone:done?n>q?'good':n<q?'bad':'info':'info',last:r?.index??i,hot:r?.flips??[]});
 }
 function playNim(i:number,left:number){const rating=rateMove(g,f.b,i,{left});const b=f.b.map((v,j)=>i===j?left:v);if(!b.some(Boolean)){add({b,rating,heading:msg("You take the last piece"),body:msg("You win. Try a new set of piles."),tone:'good',last:i});return;}const reply=E.rankNim(b)[0];const done=!reply.next.some(Boolean);add({b:reply.next,rating,heading:done?msg("The bot takes the last piece"):msg("Your turn"),body:msg("You took {0} from pile {1} (XOR {2}). The bot took {3} from pile {4} (XOR {5}).", f.b[i]-left, i+1, bin(E.nimXor(b)), b[reply.i]-reply.left, reply.i+1, bin(E.nimXor(reply.next))),tone:done?'bad':'info',last:reply.i});}
 const guidance=useMemo(()=>{
  if(over)return null;
  return practiceCoach(g,f.b,player,g==='fleet'?E.remaining(fleet,f.b):[],recentHit);
 },[over,g,f.b,player,fleet,recentHit]);
 const clues=level===2&&g!=='nim'&&guidance?.move!==undefined?[guidance.move]:[];
 return <div className="rt-room"><div className="rt-work"><div className="rt-prompt"><span className="rt-eyebrow"><i/>{t(msg(" FREE PLAY"))}</span><p>{t(g==='fleet'?msg("Experiment with shot placement against a random fleet."):msg("Try a full game. Rewind a turn if you want to compare a different move."))}</p></div>
 {g==='four'&&<div className="rt-four-setup"><div className="rt-four-settings"><fieldset><legend>{t(msg("You play (changing sides starts a new game)"))}</legend><div><button type="button" className="rt-btn" aria-pressed={!second} onClick={()=>{if(second)reset(false)}}>{t(msg("First · Gold"))}</button><button type="button" className="rt-btn" aria-pressed={second} onClick={()=>{if(!second)reset(true)}}>{t(msg("Second · Coral"))}</button></div></fieldset>
 <fieldset><legend>{t(msg("Bot level"))}</legend><div>{E.botLevels4.map(({name,best})=><button type="button" className="rt-btn" key={best} aria-pressed={botRate===best} onClick={()=>setBotRate(best)}>{t(msg("{0} · {1}%",msg(name),best))}</button>)}</div></fieldset></div>
 <details className="rt-four-rates"><summary>{t(msg("What do the percentages mean?"))}</summary><p>{t(msg("On a turn with a close, lower-ranked option, the bot plays a top-ranked drop "))}{botRate}{t(msg("% of the time. Otherwise it plays a top-ranked drop, including when a loss is unavoidable in the search. Steady only varies among near-ties; Relaxed allows a slightly larger drop in score. Neither deliberately gives up a win it finds or picks a known losing line over a better one. The bot can miss tactics beyond five drops. These are move-choice rates, not chances of winning."))}</p></details></div>}
 <div className={`rt-stage rt-stage-${g}`}>
 <div className="rt-stage-top"><span className="rt-eyebrow">{t(g==='fleet'?msg("TARGET BOARD"):msg("LIVE BOARD"))}</span><span className="rt-state">{t(g==='fleet'?msg("{0} {1}",rounds.length,rounds.length===1?msg("shot"):msg("shots")):over?msg("Game over"):msg("Turn {0}", rounds.length+1))}</span></div>
 {g==='nim'?<NimBoard b={f.b} active={!over} onMove={playNim} highlight={f.last} reveal={level===2?guidance:undefined}/>:<Board g={g} f={f} allowed={allowed} onMove={pick} over={over} fleet={fleet} marksHelp={show} hint={clues}/>}
 <div className="rt-stage-bottom">{g==='fleet'?<button type="button" className="rt-btn" aria-pressed={show} onClick={()=>setShow(v=>!v)}>{t(show?msg("Hide placement map"):msg("Show placement map"))}</button>:g==='rev'&&!over&&!me.length?<button type="button" className="rt-btn rt-primary" onClick={()=>reversi(-1)}>{t(msg("Pass"))}</button>:<span className="rt-small">{t(over?msg("Start a new game or undo a turn."):msg("Use the Move Coach for a nudge."))}</span>}{g==='fleet'&&<span className="rt-small">{t(msg("· Miss   × Hit"))}</span>}</div></div>
 <MoveRating rating={f.rating} noun={g==='fleet'?'shot':'move'}/>
 {f.rating?.line4&&<FourPreview key={rounds.length} before={(rounds[rounds.length-2]?.b??init.b) as E.Position} line={f.rating.line4}/>}
 <div className="rt-playback"><button type="button" className="rt-btn" disabled={!rounds.length} onClick={()=>{setRounds(v=>v.slice(0,-1));setLevel(0)}}>↶ {t(g==='fleet'?msg("Undo shot"):msg("Undo turn"))}</button><button type="button" className="rt-btn" onClick={()=>reset(second,g==='fleet'||g==='nim')}>{t(g==='fleet'?msg("New fleet"):g==='nim'?msg("New piles"):msg("New game"))}</button>{g==='ttt'&&<button type="button" className="rt-btn" onClick={()=>reset(!second)}>{t(msg("Play as "))}{second?'X':'O'}</button>}</div>
 <div className="rt-recent" aria-live="polite">{rounds.length>0&&<p><strong>{t(f.heading)}.</strong> {t(f.body)}</p>}</div>
 {guidance&&<CoachCard guidance={guidance} level={level} setLevel={setLevel} action={g==='fleet'?'shot':'move'}/>}</div>
 <aside className="rt-analysis"><div className={`rt-verdict rt-${f.tone} ${rounds.length?'rt-desktop-log':''}`} aria-live="polite"><span className="rt-eyebrow">{t(g==='fleet'?msg("CAPTAIN’S LOG"):msg("PRACTICE LOG"))}</span><h2>{t(f.heading)}</h2><p>{t(f.body)}</p></div><div className="rt-proof"><span className="rt-eyebrow">{t(msg("TRAINER NOTES"))}</span><p>{t(c.note)}</p></div></aside></div>;
}
function CoursePage({c}:{c:Course}){const t=useText();
 const [practice,setPractice]=useState(false);const [idx,setIndex]=useState(0);const ds=drills[c.id],intro=intros[c.id];
 return <div className={`rt-course-page rt-${c.id}`}><header className="rt-course-head"><div className="rt-crumb"><Link to="/">{t(msg("All games"))}</Link><span aria-hidden="true">/</span><span>{t(c.title)}</span></div><div className="rt-course-title"><div><span className="rt-eyebrow">{t(c.tag)}</span><h1>{t(c.title)}</h1></div><div className="rt-switch" aria-label={t(msg("Training mode"))}><button type="button" aria-pressed={!practice} onClick={()=>setPractice(false)}>{t(msg("Drills"))}</button><button type="button" aria-pressed={practice} onClick={()=>setPractice(true)}>{t(msg("Practice"))}</button></div></div></header>
 {c.id==='four'?<FourTutorial/>:intro&&<QuickIntro intro={intro}/>}
 {!practice?<><div className="rt-drillnav" aria-label={t(msg("Choose a drill"))}>{ds.map((d,i)=><button type="button" key={local(d.title)} aria-pressed={i===idx} onClick={()=>setIndex(i)}><span>0{i+1}</span>{t(d.title)}</button>)}</div><DrillRoom key={idx} course={c} d={ds[idx]} onNext={idx<ds.length-1?()=>setIndex(idx+1):undefined}/></>:<PracticeRoom c={c}/>}
 <details className="rt-details"><summary>{t(msg("Rules & how the trainer works"))}</summary><p>{t(c.rule)}</p><p>{t(c.note)}</p>{c.source&&<TextLink href={c.source}>{t(msg("Read the official rules"))}</TextLink>}</details></div>;
}
function QuickIntro({intro}:{intro:NonNullable<(typeof intros)[GameId]>}){const t=useText();
 return <details className="rt-details rt-intro"><summary><span>{t(msg("Start here "))}<small>{t(msg("QUICK TUTORIAL"))}</small></span></summary><div className="rt-intro-content"><ol>{intro.steps.map(([head,body])=><li key={local(head)}><strong>{t(head)}</strong><span>{t(body)}</span></li>)}</ol><div className="rt-intro-links">{intro.links.map(([title,url])=><TextLink key={url} href={url}>{t(title)} ↗</TextLink>)}</div></div></details>;
}
function MonopolyLab(){const t=useText();
 const [idx,setIndex]=useState(0);
 return <div className="rt-course-page rt-monopoly"><header className="rt-course-head"><div className="rt-crumb"><Link to="/">{t(msg("All games"))}</Link><span aria-hidden="true">/</span><span>Monopoly</span></div><div className="rt-course-title"><div><span className="rt-eyebrow">{t(msg("TRADE-OFFS & DICE"))}</span><h1>Monopoly</h1></div><span className="rt-method">{t(msg("Tactics lab"))}</span></div></header>
 <div className="rt-prompt"><span className="rt-eyebrow"><i/>{t(msg(" START HERE"))}</span><p>{t(msg("Think in three steps: what can this deal unlock, can you afford a bad roll afterward, and what does it give your opponent? These are short scenarios, not a full game or a best-move solver."))}</p></div>
 <div className="rt-drillnav rt-monopoly-nav" aria-label={t(msg("Choose a tactics scenario"))}>{monopoly.map((m,i)=><button key={local(m.title)} type="button" aria-pressed={idx===i} onClick={()=>setIndex(i)}><span>0{i+1}</span>{t(m.title)}</button>)}</div>
 <MonopolyScenario key={idx} m={monopoly[idx]}/>
 <details className="rt-details"><summary>{t(msg("Rules & further reading"))}</summary><p>{t(msg("These examples assume classic Monopoly with two fair dice and no house rules. The one-roll example ends at the initial landing square: it does not include doubles rerolls, card movement, jail, or long-run landing frequencies."))}</p><div className="rt-intro-links"><TextLink href="https://www.hasbro.com/common/instruct/00009.pdf">{t(msg("Hasbro rulebook ↗"))}</TextLink><TextLink href="https://www.mathscareers.org.uk/monopoly/">{t(msg("Maths Careers: dice and board position ↗"))}</TextLink></div></details></div>;
}
function MonopolyScenario({m}:{m:(typeof monopoly)[number]}){const t=useText();
 const [pick,setPick]=useState<number|null>(null),[level,setLevel]=useState<HintLevel>(0);
 return <div className="rt-room"><div className="rt-work"><section className="rt-stage rt-tactics"><span className="rt-eyebrow">{t(msg("SCENARIO"))}</span><h2>{t(m.title)}</h2><p>{t(m.setup)}</p>
 {m.dice&&<div className="rt-rolls" aria-label={t(msg("Two-dice totals"))}>{E.dice.map(({sum,ways})=><span key={sum} title={t(msg("{0} of 36 outcomes", ways))}><i style={{height:ways*5}}/>{sum}</span>)}</div>}
 <div className="rt-tactic-picks">{m.choices.map((o,i)=><button type="button" key={local(o.label)} className="rt-btn" aria-pressed={pick===i} onClick={()=>{setPick(i);setLevel(0)}}>{t(o.label)}</button>)}</div>
 <MoveRating noun="choice" rating={pick===null?null:{grade:m.choices[pick].grade,basis:local(m.ratingBasis),move:local(m.choices[pick].label),reason:local(m.choices[pick].feedback),copy:{basis:m.ratingBasis,move:m.choices[pick].label,reason:m.choices[pick].feedback}}}/></section>
 <CoachCard guidance={m.guide} level={level} setLevel={setLevel} action="takeaway"/></div><aside className="rt-analysis"><div className="rt-proof"><span className="rt-eyebrow">{t(msg("WHAT TO WATCH"))}</span><p>{t(m.note)}</p></div></aside></div>;
}
export function App(){
 const [language,setLanguage]=useState<Language>(readLanguage);
 useEffect(()=>{document.documentElement.lang=language;
  document.querySelector('meta[name="description"]')?.setAttribute('content',local(msg("Practice board-game tactics through move-by-move drills in Tic-Tac-Toe, Connect Four, Battleship, Reversi and Nim, plus Monopoly tactics."),language));},[language]);
 function choose(next:Language){rememberLanguage(next);setLanguage(next);}
 return <LanguageContext.Provider value={language}><SiteShell language={language} choose={choose}/></LanguageContext.Provider>;
}
function SiteShell({language,choose}:{language:Language;choose:(lang:Language)=>void}){const t=useText();return <div className="rt-shell"><div className="rt-bar"><Link to="/" aria-label={t(msg("Raise the BarGames home"))}><Logo/></Link><div className="rt-bar-actions"><NavLink to="/" end className="rt-library-link"><span className="rt-nav-long">{t(msg("Game library"))}</span><span className="rt-nav-short">{t(msg("Games"))}</span><span aria-hidden="true">↗</span></NavLink><div className="rt-language" role="group" aria-label={t(msg("Site language"))}>
 <button type="button" lang="en" aria-pressed={language==='en'} onClick={()=>choose('en')}>English</button>
 <button type="button" lang="de" aria-pressed={language==='de'} onClick={()=>choose('de')}>Deutsch</button>
 </div></div></div><main className="rt-main"><Routes><Route path="/" element={<Home/>}/>{courses.map(c=><Route key={c.id} path={`/${c.id}`} element={<CoursePage key={c.id} c={c}/>}/>)}<Route path="/monopoly" element={<MonopolyLab/>}/><Route path="*" element={<Home/>}/></Routes></main><footer><span>RAISE THE BARGAMES</span><span>{t(msg("Practice the decision, not just the rules."))}</span></footer></div>}
