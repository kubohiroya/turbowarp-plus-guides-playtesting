import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {parse,train,evaluate} from '../docs/pose/model.mjs';
const data=parse(readFileSync('docs/pose/poses.csv','utf8'));
assert.equal(new Set(data.map(r=>r.id)).size,24);
assert.equal(new Set(data.map(r=>r.arm)).size,24);
assert.equal(train(data,true).rows.length,8);
assert.deepEqual(train(data,false).stand,{arm:20,bg:50});
assert.deepEqual(train(data,true).kime,{arm:80,bg:100});
assert.deepEqual(train(data.slice(0,8),false),train(data,false));
for(const [mode,expected,flipped,final] of [
  ['biased',[3,3,2,2],[3,3,2,2],[2,1,1,2]],
  ['balanced',[4,2,1,3],[4,2,1,3],[2,1,0,3]],
  ['rule',[6,0,2,2],[6,0,2,2],[3,0,2,1]]
]){
  const normal=evaluate(data,mode), other=evaluate(data,mode,true);
  assert.deepEqual(normal.counts,expected);
  assert.deepEqual(other.counts,flipped);
  assert.equal(normal.rows.filter((r,i)=>r.pred!==other.rows[i].pred).length,mode==='biased'?10:0);
  assert.deepEqual(evaluate(data,mode,false,'final').counts,final);
}
