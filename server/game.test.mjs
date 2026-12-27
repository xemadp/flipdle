import test from 'node:test'
import assert from 'node:assert/strict'
import {day,pair,pool,fresh,play,done,won} from '../docs/game.mjs'
import {normalize} from '../docs/words.mjs'
test('Tehran midnight and unique normalized answers',()=>{
  assert.equal(day(new Date('2026-12-27T20:30Z')),day(new Date('2026-12-27T20:29Z'))+1)
  assert.equal(new Set(pool.map(normalize)).size,pool.length)
  assert.ok(pool.every(w=>w.length===4))
  for(let n=20000;n<24000;n++) assert.equal(new Set(pair(n)).size,2)
})
test('independent win and loss, no edits after completion',()=>{
  const [a,b]=fresh().faces
  for(const c of 'كتاب') play(a,'کتاب',c)
  play(a,'کتاب','Enter')
  assert.ok(won(a,'کتاب'))
  assert.ok(play(b,'خانه','Enter'))
  for(let i=0;i<6;i++){
    for(const c of 'مداد') play(b,'خانه',c)
    play(b,'خانه','Enter')
  }
  assert.equal(b.guesses.length,5)
  assert.ok(done(b,'خانه')&&!won(b,'خانه'))
})
