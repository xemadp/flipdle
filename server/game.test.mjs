import guesses from "../docs/data/guesses.mjs"
import test from 'node:test'
import assert from 'node:assert/strict'
import {day,pair,pool,fresh,play,rows,flip,done,won} from '../docs/game.mjs'
import {normalize} from '../docs/words.mjs'
test('Tehran midnight and unique normalized answers',()=>{
  assert.equal(day(new Date('2026-12-27T20:30Z')),day(new Date('2026-12-27T20:29Z'))+1)
  assert.equal(new Set(pool.map(normalize)).size,pool.length)
  assert.ok(pool.every(w=>w.length===5))
  for(let n=20000;n<24000;n++) assert.equal(new Set(pair(n)).size,2)
})
const answers=['باران','آسمان']
function submit(state,word){
  for(const c of word) play(state,answers,c)
  return play(state,answers,'Enter')
}
test('both directions share rows and a solved face stays solved',()=>{
  const state=fresh()
  assert.ok(submit(state,'بارا'))
  flip(state)
  assert.equal(state.draft,'اراب')
  flip(state)
  submit(state,'نک')
  assert.deepEqual(rows(state,1),['ناراب'])
  assert.ok(!done(state,answers))
  flip(state)
  submit(state,'آسمان')
  assert.deepEqual(rows(state,0),['باران','نامسآ'])
  assert.ok(won(state,answers))
  submit(state,'ستاره')
  assert.equal(state.guesses.length,2)
})
test('five shared attempts, including flips',()=>{
  const state=fresh()
  for(let i=0;i<6;i++){
    submit(state,'ستاره')
    flip(state)
  }
  assert.equal(state.guesses.length,5)
  assert.ok(done(state,answers)&&!won(state,answers))
})

test('dictionary covers answers and accepts only normalized five-letter entries',()=>{
  assert.ok(pool.every(word=>guesses.has(word)))
  for(const word of guesses) assert.ok(word.length===5 && normalize(word)===word)
})
test('only the entered direction must be a word',()=>{
  const state=fresh()
  assert.ok(submit(state,'نامسآ'))
  assert.equal(state.guesses.length,0)
  assert.equal(state.draft,'نامسآ')
  flip(state)
  assert.equal(play(state,answers,'Enter'),undefined)
  assert.deepEqual(state.guesses,['نامسآ'])
  assert.deepEqual(rows(state,1),['آسمان'])
})
