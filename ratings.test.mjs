import assert from 'node:assert/strict';
import {build} from 'esbuild';

const {outputFiles} = await build({
  stdin: {contents: `export * as E from './engines'; export {rateMove,grades} from './ratings'; export {drills} from './content'; export {drillCoach,practiceCoach} from './coach';`, resolveDir: process.cwd()},
  bundle: true, write: false, format:'esm', platform:'node',
});
const {E,rateMove,grades,drills,drillCoach,practiceCoach} = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
let rated=0;
function check(g,b,i,ctx={}) {
  const rating=rateMove(g,b,i,ctx);
  assert(grades.includes(rating.grade));
  assert(rating.basis&&rating.reason&&rating.move&&!rating.move.includes('NaN'));
  rated++;
  return rating;
}

for (const [g,lessons] of Object.entries(drills)) for (const d of lessons) {
  const ctx={p:d.p,mode:d.mode,sizes:d.fleet?E.remaining(d.fleet,d.b):[]};
  const board=d.b.slice(),hint=drillCoach(g,d);
  const moves=g==='nim'?E.rankNim(board).map(({i,left})=>({index:i,left})):
    g==='fleet'?board.flatMap((mark,index)=>mark?[]:[{index}]):
      ({ttt:E.moves3,four:E.moves4,rev:E.movesRev})[g](board,d.p);
  for (const {index,left} of moves) check(g,board,index,{...ctx,left});
  assert.equal(check(g,board,hint.move,{...ctx,left:hint.take===undefined?undefined:board[hint.move]-hint.take}).grade,'Best',`${g}: ${d.title}`);
  assert.deepEqual(board,d.b,'Grading changed the input position');
}
assert.equal(check('four',drills.four[1].b,38).grade,'Blunder');
assert.equal(check('four',drills.four[1].b,16).grade,'Best');
assert.equal(check('ttt',drills.ttt[1].b,2,{p:2}).grade,'Blunder');
assert.equal(check('nim',[1,2,3],0,{left:0}).grade,'Best');
assert.equal(check('nim',[1,2,4],0,{left:0}).grade,'Blunder');
assert.equal(check('rev',E.empty(64),-1).basis,'Exact rule');

// Grade every legal move in every reachable nonterminal Tic-Tac-Toe position.
const seen=new Set();
function ttt(b,p){
  const key=b.join('');
  if(seen.has(key)||E.winner(b,E.win3)||!b.includes(0))return;
  seen.add(key);
  const rank=E.rank3(b,p);
  for(const m of rank){
    const {grade}=check('ttt',b,m.index,{p});
    assert.equal(['Best','Excellent'].includes(grade),m.score===rank[0].score);
    if(grade==='Blunder')assert(m.score===-1&&rank[0].score>-1);
    ttt(m.next,E.other(p));
  }
}
ttt(E.empty(9),1);
assert.equal(seen.size,4520);

// Verify immediate Connect Four wins and avoidable immediate losses on varied legal boards.
let seed=22;
const rng=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n;
let sampled=0;
for(let run=0;run<65;run++){
 let b=E.empty(42),p=1;
 for(let step=0;step<32&&!E.winner(b,E.win4);step++){
  const moves=E.moves4(b,p);if(!moves.length)break;
  if(step%5===0){
   const rival=E.other(p);
   const safe=moves.some(m=>E.winner(m.next,E.win4)===p||!E.threats4(m.next,rival).length);
   for(const m of moves){const r=check('four',b,m.index,{p});
    if(E.winner(m.next,E.win4)===p)assert.equal(r.grade,'Best');
    else if(E.threats4(m.next,rival).length)assert.equal(r.grade,safe?'Blunder':'Best');
   }
   sampled++;
  }
  b=moves[rng(moves.length)].next;p=E.other(p);
 }
}

// The two layouts turn the same shot into a hit and a miss without changing its grade.
const water=E.freshMarks(), shot=44, sizes=E.standardFleet;
const a=drills.fleet[2].fleet,b=drills.fleet[2].fleet.map(ship=>ship.map(i=>99-i));
assert.notEqual(E.shoot(a,water,shot).hit,E.shoot(b,water,shot).hit);
assert.deepEqual(check('fleet',water,shot,{sizes:E.remaining(a,water)}),check('fleet',water,shot,{sizes:E.remaining(b,water)}));
const after=E.shoot(a,water,shot).next;
const suggestion=practiceCoach('fleet',after,1,sizes,shot).move;
assert.equal(check('fleet',after,suggestion,{sizes,recentHit:shot}).grade,'Best');
assert.match(check('fleet',after,0,{sizes,recentHit:shot}).reason,/different ship/);
console.log(`${rated} ratings checked across ${seen.size} Tic-Tac-Toe positions, ${sampled} sampled Connect Four positions, and all 16 drills.`);
