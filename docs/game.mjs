import {normalize,score} from './words.mjs'

import guesses from './data/guesses.mjs'
import frequencyWords from './data/frequency-words.mjs'

import dailyPool from './data/daily-words.mjs'
export {dailyPool}
// Unlimited keeps the broader Wikipedia pool.
export const pool = frequencyWords

export function day(date=new Date()){
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date)
  const {year,month,day} = Object.fromEntries(parts.map(p=>[p.type,p.value]))
  return Date.UTC(+year,month-1,+day)/86400000
}
export const limit=state=>state.boards.length===2?9:7

// The same deterministic Fisher-Yates shuffle runs in every browser.
function shuffle(source,seed){
  const words=source.slice()
  for(let i=words.length-1;i>0;i--){
    seed^=seed<<13
    seed^=seed>>>17
    seed^=seed<<5
    const j=Math.floor((seed>>>0)/4294967296*(i+1))
    ;[words[i],words[j]]=[words[j],words[i]]
  }
  return words
}
const launch=20817 // 2026-12-30 in Tehran
const perDay=6
const days=Math.floor(dailyPool.length/perDay)
const deck=shuffle(dailyPool,182454).slice(0,days*perDay)
const blockDays=29
function deal(date){
  // Preserve the published December 29 puzzles and their existing saves.
  if(date===launch-1) return ['باغچه','آویشن','بربار','قباله','مهبود','شهیار']
  const cycle=Math.floor((date-launch)/days)
  const offset=date-launch-cycle*days
  // Reshuffle within blocks each cycle so a late answer cannot recur early.
  const start=offset-offset%blockDays
  const block=deck.slice(start*perDay,(start+blockDays)*perDay)
  const shuffled=shuffle(block,0xa316c527^Math.imul(cycle,0x9e3779b9)^start)
  const index=(offset-start)*perDay
  return shuffled.slice(index,index+perDay)
}
export const pair=date=>deal(date).slice(0,2)
export const daily=(date,double)=>double?deal(date).slice(2):pair(date)
export function unlimited(double,previous=[]){
  const available=pool.filter(word=>!previous.includes(word))
  return Array.from({length:double?4:2},()=>available.splice(Math.floor(Math.random()*available.length),1)[0])
}
export function fresh(double=false){
  return {draft:'',boards:Array.from({length:double?2:1},()=>({side:0,front:[]}))}
}
export function restore(saved,double){
  if(saved.boards) return saved
  // Older Double games flipped together, so both front histories were identical.
  const state=fresh(double)
  state.draft=saved.draft
  for(const board of state.boards){
    board.side=saved.side
    board.front=[...saved.guesses]
  }
  return state
}
const reverse = word => [...word].reverse().join('')
export function rows(state,face){
  const {front}=state.boards[Math.floor(face/2)]
  return face%2 ? front.map(reverse) : front
}
export const won = (state,answers) => answers.every((answer,i)=>rows(state,i).includes(answer))
export const done = (state,answers) => state.boards[0].front.length>=limit(state) || won(state,answers)
export function summary(state,answers){
  const faces=answers.map((answer,i)=>({
    answer, solvedAt:rows(state,i).indexOf(answer)+1
  }))
  return {faces,solved:faces.filter(f=>f.solvedAt>0).length,
    used:state.boards[0].front.length,maximum:limit(state)}
}
export function flip(state,index=0){
  const board=state.boards[index]
  board.side=1-board.side
  if(state.boards.length===1) state.draft=reverse(state.draft)
}
export function play(state,answers,key){
  if(done(state,answers)) return
  const size=answers[0].length
  if(key==='Backspace') state.draft=state.draft.slice(0,-1)
  else if(key==='Enter'){
    if(state.draft.length!==size) return 'پنج حرف وارد کن'
    if(!guesses.has(state.draft)) return 'این واژه در واژه‌نامه نیست'
    for(const board of state.boards) board.front.push(board.side ? reverse(state.draft) : state.draft)
    state.draft=''
  } else {
    let c
    try { c=normalize(key) } catch {return 'با صفحه‌کلید فارسی بنویس'}
    if(c.length===1 && state.draft.length<size) state.draft+=c
  }
}
export {score,reverse}
