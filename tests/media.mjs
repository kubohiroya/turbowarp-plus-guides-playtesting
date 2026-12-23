import assert from 'node:assert/strict'
import {towers,transform,project,pixels,resolution,summary} from '../docs/media/model.mjs'
assert.deepEqual(transform(40,0,1,90,20,0).map(Math.round),[20,40])
for (const depth of [true,false]) {
  const heights=towers.map(({x,h,z})=>project(x,-40,z,depth)[1]-project(x,h-40,z,depth)[1])
  assert.deepEqual(heights,depth?[80,60,80]:[80,120,100])
}
assert.throws(()=>project(1,1,0,true))
assert.equal(pixels(960),16*pixels(240))
assert.equal(resolution(18,false),240)
assert.equal(resolution(1,true),240)
assert.equal(resolution(1,false),960)
assert.equal(summary([{choice:'B',seconds:2},{choice:'A',seconds:4}]),'1 / 2 正解　平均 3.0 秒')
