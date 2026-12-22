import {m as msg,useText,type Text} from './i18n';
import React,{useId,useState} from 'react';
import * as E from './engines';

const col=(i:number)=>i%7+1;
const x=(i:number)=>24+(i%7)*40;
const y=(i:number)=>45+Math.floor(i/7)*36;
const color=(piece:E.Piece)=>piece===1?'Gold':msg("Coral");
export function FourDiagram({board,focus=[],lines=[],caption}:{board:E.Position;focus?:number[];lines?:number[][];caption:string}){
 const id=useId();
 return <svg className="rt-four-diagram" viewBox="0 0 288 248" role="img" aria-labelledby={id}>
  <title id={id}>{caption}</title>
  <rect x="3" y="26" width="282" height="216" rx="12" fill="#243651" stroke="#51627c"/>
  {Array.from({length:7},(_,i)=><text key={i} x={x(i)} y="17" className="rt-four-num" textAnchor="middle">{i+1}</text>)}
  {board.map((piece,i)=><circle key={i} cx={x(i)} cy={y(i)} r="13.5" fill={piece===1?'#ffc45d':piece===2?'#ff8b89':'#101a2b'} stroke={piece?'#11192b':'#364963'}/>)}
  {lines.map(l=><line key={l[0]+'/'+l[3]} x1={x(l[0])} y1={y(l[0])} x2={x(l[3])} y2={y(l[3])} stroke="#f9f3cf" opacity=".9" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 5"/>)}
  {focus.map(i=><g key={i}><circle cx={x(i)} cy={y(i)} r="15.2" fill="none" stroke="#f9f3cf" strokeWidth="2.2"/>{!board[i]&&<path d={`M ${x(i)-4} ${y(i)} h8 m-4 -4 v8`} stroke="#f9f3cf" strokeWidth="2" strokeLinecap="round"/>}</g>)}
 </svg>;
}

const topics=[msg("Why the center?"),msg("Block before building"),msg("Win on either end")];
const block=E.create4([2,3,7,3,6,3]);
const fork=E.create4([4,1,3,1,5]);
export function FourTutorial(){
 const t=useText();
 const [topic,setTopic]=useState(0),[step,setStep]=useState(0),[choice,setChoice]=useState(4),[trace,setTrace]=useState(0);
 const select=(i:number)=>{setTopic(i);setStep(0);setTrace(0);setChoice(i===1?3:i===2?2:4);};
 let board:E.Position, focus:number[], lines:number[][]=[], heading:Text, text:Text;
 if(topic===0){
  const target=34+choice;board=E.place(E.empty(42),target,1);focus=[target];
  const matching=E.win4.filter(l=>l.includes(target));
  lines=trace?[matching[trace-1]]:matching;
  heading=msg("Column {0}: {1} possible lines", choice, matching.length);
  text=trace?msg("Tracing line {0} of {1} through the gold disc. A line is a possibility, not a win.", trace, matching.length):msg("Compare the center with the edge. The center opens more ways to make four, unless a win or block takes priority.");
 }else if(topic===1){
  const drop=E.target4(block,choice-1), threat=E.target4(block,2);board=step?E.place(block,drop,1):block;
  if(step===2)board=E.place(board,threat,2);
  focus=step===2?[threat]:step?[drop, ...(choice===3?[]:[threat])]:[threat];
  if(step===2)lines=E.wins(board,E.win4);
  heading=step===2?msg("Coral wins in column 3"):step?(choice===3?msg("Gold stops the win"):msg("The center leaves the threat")):msg("Coral has three in column 3");
  text=step===2?msg("The fourth coral disc lands on top of the stack. Gold never gets a turn to use its center disc."):step?(choice===3?msg("The gold disc lands right on top of the stack. Coral cannot fill that winning square now."):msg("The highlighted square above Coral’s stack is still empty and playable.")):msg("Try the block in column 3 or see what happens if Gold plays the center instead.");
 }else{
  const stopped=E.target4(fork,choice-1), open=E.target4(fork,choice===2?5:1);
  board=step?E.place(fork,stopped,2):fork;if(step===2)board=E.place(board,open,1);
  focus=step===2?[open]:step?[stopped,open]:[36,40];if(step===2)lines=E.wins(board,E.win4);
  heading=step===2?msg("Gold wins in column {0}", col(open)):step?msg("Coral blocks column {0}", choice):msg("Gold has two ways to win");
  text=step===2?msg("One block could not cover both ends. Try the other defense to see the same idea from the other side."):step?msg("Column {0} is still open. Gold can win there on the next drop.", col(open)):msg("Gold’s last drop in column 5 opened both ends of the bottom row. Pick either defense.");
 }
 const button=(n:number,label:Text)=><button type="button" className="rt-btn" aria-pressed={choice===n&&(topic===0||step>0)} onClick={()=>{setChoice(n);setTrace(0);setStep(1)}}>{t(label)}</button>;
 return <details className="rt-details rt-intro"><summary><span>{t(msg("Start here "))}<small>{t(msg("INTERACTIVE TUTORIAL"))}</small></span></summary>
  <div className="rt-four-lesson"><div className="rt-drillnav" aria-label={t(msg("Connect Four tutorial topics"))}>{topics.map((label,i)=><button key={i} type="button" aria-pressed={topic===i} onClick={()=>select(i)}><span>0{i+1}</span>{t(label)}</button>)}</div>
   <div className="rt-four-lesson-body">
    <FourDiagram board={board} focus={focus} lines={lines} caption={t(msg('{0}. {1}',heading,text))}/>
    <div className="rt-four-lesson-copy"><div aria-live="polite"><h2>{t(heading)}</h2><p>{t(text)}</p></div>
     <div className="rt-playback">{topic===0?<>{button(4,msg("Center"))}{button(1,msg("Edge"))}<button type="button" className="rt-btn" onClick={()=>setTrace(v=>(v+1)%(E.cover4(34+choice)+1))}>{t(trace===0?msg("Trace a line"):trace===E.cover4(34+choice)?msg("Show all lines"):msg("Trace next line"))}</button></>:topic===1?<>{button(3,msg("Block in 3"))}{button(4,msg("Play center"))}{step===1&&choice===4&&<button type="button" className="rt-btn rt-primary" onClick={()=>setStep(2)}>{t(msg("See Coral’s reply"))}</button>}</>:<>{button(2,msg("Block column 2"))}{button(6,msg("Block column 6"))}{step===1&&<button type="button" className="rt-btn rt-primary" onClick={()=>setStep(2)}>{t(msg("See Gold’s win"))}</button>}</>}
     {topic!==0&&step>0&&<button type="button" className="rt-btn" onClick={()=>setStep(0)}>{t(msg("Reset diagram"))}</button>}</div>
    </div>
   </div>
  </div>
 </details>;
}

export function FourPreview({before,line}:{before:E.Position;line:{index:number;player:E.Piece}[]}){
 const t=useText();
 const [step,setStep]=useState(1);
 const board=line.slice(0,step).reduce((b,m)=>E.place(b,m.index,m.player),before);
 const last=line[step-1], lines=E.wins(board,E.win4);
 const heading=msg("{0} drops in column {1}{2}.", color(last.player), col(last.index), lines.length?msg(" and wins"):!board.includes(0)?msg("; the board is full"):'');
 return <details className="rt-details rt-four-preview"><summary>{t(msg("Replay the search line "))}<small>{line.length} {t(line.length===1?msg("drop"):msg("drops"))}</small></summary>
  <div className="rt-four-lesson-body"><FourDiagram board={board} focus={[last.index]} lines={lines} caption={t(heading)}/>
   <div className="rt-four-lesson-copy"><span className="rt-eyebrow">{t(msg("DROP "))}{step} / {line.length}</span><p aria-live="polite">{t(heading)}</p><p>{t(msg("This follows one top-ranked continuation, not necessarily the reply the practice bot played."))}</p>
    <div className="rt-playback"><button type="button" className="rt-btn" disabled={step===1} onClick={()=>setStep(v=>v-1)}>{t(msg("‹ Previous drop"))}</button><button type="button" className="rt-btn" disabled={step===line.length} onClick={()=>setStep(v=>v+1)}>{t(msg("Next drop ›"))}</button></div>
   </div>
  </div>
 </details>;
}
