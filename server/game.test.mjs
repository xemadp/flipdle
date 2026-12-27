import guesses from "../docs/data/guesses.mjs"
import test from 'node:test'
import assert from 'node:assert/strict'
import {day,pair,daily,unlimited,pool,fresh,play,rows,flip,done,won} from '../docs/game.mjs'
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
test('seven shared attempts, including flips',()=>{
  const state=fresh()
  for(let i=0;i<8;i++){
    submit(state,'ستاره')
    flip(state)
  }
  assert.equal(state.guesses.length,7)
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
test('daily double is stable and unlimited redraws exclude previous answers',()=>{
  for(const double of [false,true]){
    const words=daily(20814,double)
    assert.deepEqual(words,daily(20814,double))
    assert.equal(new Set(words).size,double?4:2)
    const next=unlimited(double,words)
    assert.equal(new Set([...words,...next]).size,words.length*2)
  }
  assert.deepEqual(daily(20814,false),pair(20814))
})
test('Double needs all four solutions, with shared rows on each face',()=>{
  const state=fresh()
  const four=[...answers,'ستاره','پرنده']
  for(const [index,word] of four.entries()){
    assert.equal(done(state,four),false)
    for(const c of word) play(state,four,c)
    play(state,four,'Enter')
    assert.equal(won(state,four),index===3)
    flip(state)
  }
  assert.equal(state.guesses.length,4)
})
