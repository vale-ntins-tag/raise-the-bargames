export type Piece=0|1|2;
export type Position=Piece[];
export type Move={index:number;next:Position;flips?:number[]};
export const other=(p:Piece):Piece=>p===1?2:1;
export const empty=(n:number):Position=>Array(n).fill(0);
export const win3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export const win4=Array.from({length:42},(_,i)=>[1,7,8,6].filter((d)=>{const x=i%7,y=Math.floor(i/7);return d===1?x<4:d===7?y<3:d===8?y<3&&x<4:y<3&&x>=3}).map(d=>[0,1,2,3].map(k=>i+d*k))).flat();
export const wins=(b:Position,lines:number[][])=>lines.filter(l=>!!b[l[0]]&&l.every(i=>b[i]===b[l[0]]));
export const winner=(b:Position,lines:number[][])=>{const l=wins(b,lines)[0];return l?b[l[0]]:0};
export const place=(b:Position,i:number,p:Piece):Position=>b.map((v,j)=>j===i?p:v);
export const moves3=(b:Position,p:Piece):Move[]=>[4,0,2,6,8,1,3,5,7].filter(i=>!b[i]).map(i=>({index:i,next:place(b,i,p)}));
const memo=new Map<string,number>();
function neg3(b:Position,p:Piece):number{const w=winner(b,win3);if(w)return w===p?1:-1;if(!b.includes(0))return 0;const key=p+b.join('');let n=memo.get(key);if(n!==undefined)return n;n=Math.max(...moves3(b,p).map(m=>-neg3(m.next,other(p))));memo.set(key,n);return n;}
export const rank3=(b:Position,p:Piece)=>moves3(b,p).map(m=>({...m,score:-neg3(m.next,other(p))})).sort((a,b)=>b.score-a.score||Number(winner(b.next,win3)===p)-Number(winner(a.next,win3)===p));
export const cols4=[3,2,4,1,5,0,6];
export const target4=(b:Position,c:number)=>[35,28,21,14,7,0].map(i=>i+c).find(i=>!b[i])??-1;
export const moves4=(b:Position,p:Piece):Move[]=>cols4.map(c=>target4(b,c)).filter(i=>i>=0).map(i=>({index:i,next:place(b,i,p)}));
export const create4=(seq:number[]):Position=>seq.reduce((b,c,i)=>{const j=target4(b,c-1);if(j<0||winner(b,win4))throw Error('Bad Connect Four sequence');return place(b,j,i%2===0?1:2)},empty(42));
const linesAt4=Array.from({length:42},(_,i)=>win4.filter(l=>l.includes(i)));
export const cover4=(i:number)=>linesAt4[i].length;
const wonAt4=(b:Position,i:number,p:Piece)=>linesAt4[i].some(l=>l.every(j=>b[j]===p));
export const threats4=(b:Position,p:Piece)=>cols4.map(c=>target4(b,c)).filter(i=>i>=0&&linesAt4[i].some(l=>l.every(j=>j===i||b[j]===p)));
export const depth4=5;
export const mate4=100000;
export type Ranked4=Move & {score:number};
const rankCache4=new WeakMap<Position,Map<Piece,Ranked4[]>>();
function eval4(b:Position,p:Piece){let v=0;const weights=[0,2,9,45,5000];for(const l of win4){let a=0,c=0;for(const i of l)if(b[i]===p)a++;else if(b[i])c++;
 if(!c)v+=weights[a];else if(!a)v-=weights[c];}for(let i=3;i<42;i+=7){if(b[i]===p)v+=4;else if(b[i])v-=4;}return v;}
function neg4(b:Position,p:Piece,depth:number,alpha:number,beta:number,last:number):number{
 const r=other(p);
 if(wonAt4(b,last,r))return -mate4-depth;
 if(!b.includes(0))return 0;
 if(!depth)return eval4(b,p);
 let best=-Infinity;
 for(const c of cols4){const i=target4(b,c);if(i<0)continue;
  b[i]=p;const v=-neg4(b,r,depth-1,-beta,-alpha,i);b[i]=0;
  best=Math.max(best,v);alpha=Math.max(alpha,v);if(alpha>=beta)break;
 }
 return best;
}
export function rank4(b:Position,p:Piece,depth=depth4):Ranked4[]{
 if(winner(b,win4))return [];
 const cached=depth===depth4?rankCache4.get(b)?.get(p):undefined;if(cached)return cached;
 const rank=moves4(b,p).map(m=>({...m,score:-neg4(m.next,other(p),depth-1,-Infinity,Infinity,m.index)})).sort((a,b)=>b.score-a.score);
 if(depth===depth4){const bySide=rankCache4.get(b)??new Map<Piece,Ranked4[]>();bySide.set(p,rank);rankCache4.set(b,bySide);}
 return rank;
}
export function line4(p:Piece,first:Ranked4):Ranked4[]{
 const line=[first];let next=first.next,turn=other(p);
 for(let remaining=depth4-1;remaining>0;remaining--){const move=rank4(next,turn,remaining)[0];if(!move)break;line.push(move);next=move.next;turn=other(turn);}
 return line;
}
export const botLevels4=[{name:'Sharp',best:100,gap:0},{name:'Steady',best:95,gap:10},{name:'Relaxed',best:80,gap:25}] as const;
export type BotLevel4=typeof botLevels4[number]['best'];
export function botChoices4(b:Position,p:Piece,rate:BotLevel4){
 const rank=rank4(b,p),best=rank[0],gap=botLevels4.find(level=>level.best===rate)!.gap;
 // Never give up a known win, trade into a known loss or play a large positional downgrade.
 const alternatives=best&&Math.abs(best.score)<mate4?rank.filter(m=>m.score<best.score&&m.score>-mate4&&best.score-m.score<=gap&&!threats4(m.next,other(p)).length):[];
 return {best,alternatives};
}
export function botMove4(b:Position,p:Piece,rate:BotLevel4=100,random=Math.random):Ranked4|undefined{
 const {best,alternatives}=botChoices4(b,p,rate);
 if(rate===100||!alternatives.length||random()<rate/100)return best;
 return alternatives[Math.floor(random()*alternatives.length)];
}
// Lines that could still become four and include the newly played disc.
export function openLines4(b:Position,i:number,p:Piece){
 return linesAt4[i].filter(l=>l.every(j=>b[j]!==other(p))).map(cells=>({cells,discs:cells.filter(j=>b[j]===p).length}));
}
export const startRev=()=>place(place(place(place(empty(64),27,2),28,1),35,1),36,2);
export const rc=(i:number,w:number)=>`${'ABCDEFGH'[i%w]}${1+Math.floor(i/w)}`;
export function flipsRev(b:Position,i:number,p:Piece){if(b[i])return [];const x0=i%8,y0=Math.floor(i/8),flips:number[]=[];
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;let x=x0+dx,y=y0+dy;const run:number[]=[];while(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===other(p)){run.push(y*8+x);x+=dx;y+=dy;}if(x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===p)flips.push(...run);}return flips;}
export const movesRev=(b:Position,p:Piece):Move[]=>b.flatMap((_,index)=>{const flips=flipsRev(b,index,p);return flips.length?[{index,flips,next:place(b,index,p).map((v,i)=>flips.includes(i)?p:v)}]:[]});
export const corners=[0,7,56,63];
const adjacent=[[1,8,9],[6,14,15],[48,49,57],[54,55,62]];
export function rankRev(b:Position,p:Piece){return movesRev(b,p).map(m=>{const a=movesRev(m.next,other(p)),mine=movesRev(m.next,p);const count=m.next.filter(v=>v===p).length-m.next.filter(v=>v===other(p)).length;
 const score=corners.includes(m.index)?120:0;const risk=adjacent.some((l,i)=>!m.next[corners[i]]&&l.includes(m.index))?28:0;
 return {...m,score:(!a.length&&!mine.length)?count*100:score-risk-a.filter(x=>corners.includes(x.index)).length*75+2*(mine.length-a.length)+(b.filter(v=>!v).length<16?count*.8:0)};
 }).sort((a,b)=>b.score-a.score);}
export const nimXor=(b:number[])=>b.reduce((x,n)=>x^n,0);
export function rankNim(b:number[]){return b.flatMap((n,i)=>Array.from({length:n},(_,k)=>{const next=b.map((v,j)=>i===j?k:v);return {i,left:k,next,score:nimXor(next)===0?1:0}})).sort((a,b)=>b.score-a.score);}
export const dice=Array.from({length:11},(_,i)=>({sum:i+2,ways:6-Math.abs(5-i)}));
export type Fleet=number[][];
export type Marks=number[];
export const standardFleet=[5,4,3,3,2];
const allShips=(n:number)=>Array.from({length:100},(_,i)=>[
 ...(i%10+n<=10?[Array.from({length:n},(_,k)=>i+k)]:[]),
 ...(Math.floor(i/10)+n<=10?[Array.from({length:n},(_,k)=>i+k*10)]:[]),
]).flat();
export const randomFleet=():Fleet=>{const fleet:Fleet=[];for(const n of standardFleet){const ships=allShips(n).filter(s=>s.every(i=>!fleet.some(f=>f.includes(i))));fleet.push(ships[Math.floor(Math.random()*ships.length)]);}return fleet;};
export const freshMarks=():Marks=>Array(100).fill(0);
export function shoot(fleet:Fleet,marks:Marks,index:number){const ship=fleet.find(s=>s.includes(index));const next=marks.slice();next[index]=ship?2:1;const sunk=!!ship&&ship.every(i=>next[i]===2);if(sunk)ship!.forEach(i=>{next[i]=3});return {next,sunk,hit:!!ship};}
export const remaining=(fleet:Fleet,m:Marks)=>fleet.filter(s=>!s.every(i=>m[i]===3)).map(s=>s.length);
export function heat(m:Marks,sizes:number[]){const hits=m.flatMap((x,i)=>x===2?[i]:[]);const total=Array(100).fill(0) as number[];
 for(const n of sizes)for(const ship of allShips(n)){if(ship.some(i=>m[i]===1||m[i]===3))continue;const touched=ship.filter(i=>m[i]===2).length;if(hits.length&&!touched)continue;for(const i of ship)if(!m[i])total[i]+=hits.length?touched*touched:1;}
 return total;
}
export function sea(i:number){return `${'ABCDEFGHIJ'[Math.floor(i/10)]}${i%10+1}`;}

// Single-ship placement enumeration. Duplicate lengths contribute once per remaining ship to the score.
export function placementModel(m:Marks,sizes:number[],focus?:number){
 const scores=Array(100).fill(0) as number[];
 const examples:{length:number;coords:number[]}[]=[];
 for(const length of sizes) for(const coords of allShips(length)){
  if(coords.some(i=>m[i]===1||m[i]===3)||!coords.some(i=>m[i]===0)||(focus!==undefined&&!coords.includes(focus)))continue;
  const touches=coords.filter(i=>m[i]===2).length;
  for(const i of coords)if(m[i]===0)scores[i]+=focus===undefined?1:touches*touches;
  examples.push({length,coords});
 }
 return {scores,examples,total:examples.length};
}
