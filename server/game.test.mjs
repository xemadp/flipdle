import test from 'node:test'
import assert from 'node:assert/strict'
import {day,pair,pool,fresh,play,done,won} from '../docs/game.mjs'
import {normalize} from '../docs/words.mjs'
test('Tehran midnight and unique normalized answers',()=>{
  assert.equal(day(new Date('2026-12-27T20:30Z')),day(new Date('2026-12-27T20:29Z'))+1)
  assert.equal(new Set(pool.map(normalize)).size,pool.length)
  assert.ok(pool.every(w=>w.length===5))
  for(let n=20000;n<24000;n++) assert.equal(new Set(pair(n)).size,2)
})
test('independent win and loss, no edits after completion',()=>{
  const [a,b]=fresh().faces
  for(const c of 'بارا') play(a,'باران',c)
  assert.ok(play(a,'باران','Enter'))
  for(const c of 'نک') play(a,'باران',c)
  play(a,'باران','Enter')
  assert.ok(won(a,'باران'))
  assert.ok(play(b,'آسمان','Enter'))
  for(let i=0;i<6;i++){
    for(const c of 'ستاره') play(b,'آسمان',c)
    play(b,'آسمان','Enter')
  }
  assert.equal(b.guesses.length,5)
  assert.ok(done(b,'آسمان')&&!won(b,'آسمان'))
})
