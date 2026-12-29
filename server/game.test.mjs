import guesses from "../docs/data/guesses.mjs"
import test from 'node:test'
import assert from 'node:assert/strict'
import {day,pair,daily,dailyPool,unlimited,pool,fresh,restore,summary,play,rows,flip,done,won} from '../docs/game.mjs'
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
  assert.equal(rows(state,0).length,2)
})
test('seven shared attempts, including flips',()=>{
  const state=fresh()
  for(let i=0;i<8;i++){
    submit(state,'ستاره')
    flip(state)
  }
  assert.equal(rows(state,0).length,7)
  assert.ok(done(state,answers)&&!won(state,answers))
})

test('dictionary covers answers and accepts only normalized five-letter entries',()=>{
  assert.ok(pool.every(word=>guesses.has(word)))
  for(const word of guesses) assert.ok(word.length===5 && normalize(word)===word)
})
test('only the entered direction must be a word',()=>{
  const state=fresh()
  assert.ok(submit(state,'نامسآ'))
  assert.equal(rows(state,0).length,0)
  assert.equal(state.draft,'نامسآ')
  flip(state)
  assert.equal(play(state,answers,'Enter'),undefined)
  assert.deepEqual(rows(state,0),['نامسآ'])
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
  const state=fresh(true)
  const four=[...answers,'ستاره','پرنده']
  for(const [index,word] of four.entries()){
    assert.equal(done(state,four),false)
    for(const c of word) play(state,four,c)
    play(state,four,'Enter')
    assert.equal(won(state,four),index===3)
    flip(state,Math.floor(index/2))
  }
  assert.equal(rows(state,0).length,4)
})
test('Double records each guess against the faces visible at submission',()=>{
  const state=fresh(true)
  const four=['باران','داماد','پرنده','ستاره']
  function enter(word){
    for(const c of word) play(state,four,c)
    play(state,four,'Enter')
  }
  enter('باران')
  flip(state,0)
  enter('داماد')
  assert.deepEqual(rows(state,1),['ناراب','داماد'])
  assert.deepEqual(rows(state,0),['باران','داماد'])
  assert.deepEqual(rows(state,2),['باران','داماد'])
  enter('پرنده')
  assert.equal(rows(state,0)[2],'هدنرپ')
  assert.equal(rows(state,2)[2],'پرنده')
  flip(state,1)
  enter('ستاره')
  assert.ok(won(state,four))
})
test('legacy saves migrate without linking the boards',()=>{
  const state=restore({guesses:['باران'],draft:'دا',side:1},true)
  flip(state,0)
  assert.equal(state.draft,'دا')
  assert.deepEqual(state.boards.map(b=>b.side),[0,1])
  assert.deepEqual(rows(state,3),['ناراب'])
  assert.notEqual(rows(state,0),rows(state,2))
})
test('Double grants nine shared guesses and rejects a tenth',()=>{
  const state=fresh(true)
  const four=[...answers,'پرنده','داماد']
  for(let n=0;n<10;n++){
    assert.equal(done(state,four),n>=9)
    flip(state,n%2)
    for(const c of 'ستاره') play(state,four,c)
    play(state,four,'Enter')
  }
  for(let face=0;face<4;face++) assert.equal(rows(state,face).length,9)
})
test('results cover every Single and Double outcome and keep first solve numbers',()=>{
  for(const double of [false,true]){
    const words=double?[...answers,'پرنده','ستاره']:answers
    for(let count=0;count<=words.length;count++){
      const state=fresh(double)
      const enter=word=>{
        for(const letter of word) play(state,words,letter)
        play(state,words,'Enter')
      }
      for(let i=0;i<count;i++){
        if(i%2) flip(state,Math.floor(i/2))
        enter(words[i])
      }
      for(let i=0;i<9;i++) enter(count?words[count-1]:'داماد')
      const result=summary(state,words)
      assert.ok(done(state,words))
      assert.equal(result.solved,count)
      assert.equal(result.used,count===words.length?count:double?9:7)
      assert.deepEqual(result.faces.map(f=>f.solvedAt),words.map((_,i)=>i<count?i+1:0))
    }
  }
})

test('daily deck covers every accepted answer and protects cycle boundaries',()=>{
  const launch=day(new Date('2026-12-29T20:30Z'))
  assert.ok(dailyPool.length>2000)
  assert.equal(dailyPool.length%6,0)
  assert.equal(new Set(dailyPool).size,dailyPool.length)
  assert.ok(dailyPool.every(w=>w.length===5 && guesses.has(w)))
  const days=dailyPool.length/6
  const last=new Map()
  for(let cycle=0;cycle<4;cycle++){
    const seen=new Set()
    for(let i=0;i<days;i++){
      const n=launch+cycle*days+i
      const words=[...pair(n),...daily(n,true)]
      assert.equal(words.length,6)
      for(const w of words){
        assert.ok(!seen.has(w))
        if(last.has(w)) assert.ok(n-last.get(w)>=days-28)
        last.set(w,n)
        seen.add(w)
      }
    }
    assert.deepEqual(seen,new Set(dailyPool))
  }
})
