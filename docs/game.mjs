import {normalize,score} from './words.mjs'

import guesses from './data/guesses.mjs'

// Curated daily answers are a subset of the broader guess dictionary.
export const pool = `آسمان باران پنجره ستاره خوراک ایران لبخند زنبور گلدان دیوار کبوتر پرنده چمدان میدان ماشین روباه باغچه پاییز انجیر گلابی زیتون گرداب برادر خواهر ناهار بشقاب چراغک صابون مدرسه دندان داماد پیمان پرواز بیمار پزشکی بیدار آرامش نوشتن دیدار شنیدن ابرها جنگجو مرداد خرداد اسفند آفتاب بستنی شکلات شلوار روسری زنجیر کارگر شناگر تاریک برفاب آبیار تابلو رادیو فرشته آژانس نارنج بادام چنگال آواره کاغذی باریک آتشین طوفان تپیدن ستایش پلکان پارچه نعناع پرگار ماهور گنجشک جزیره شنزار آویشن نارون سرخوش آبشار فولاد معمار نواری چشمان فرهنگ یاقوت`.split(' ')

export function day(date=new Date()){
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date)
  const {year,month,day} = Object.fromEntries(parts.map(p=>[p.type,p.value]))
  return Date.UTC(+year,month-1,+day)/86400000
}
export function pair(n){
  // One shared random redraw for 2026-12-27 in Tehran.
  if(n===20814) return ["باغچه","آویشن"]
  const i = n*37 % pool.length
  return [pool[i],pool[(i+1+Math.floor(n/pool.length)%(pool.length-1))%pool.length]]
}
export const limit=state=>state.boards.length===2?9:7
// Adjacent entries are front/back pairs. Double has its own daily draw.
function draw(count,excluded,random){
  const available=pool.filter(word=>!excluded.includes(word))
  return Array.from({length:count},()=>available.splice(Math.floor(random()*available.length),1)[0])
}
export function daily(date,double){
  const single=pair(date)
  if(!double) return single
  let seed=date
  return draw(4,single,()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  })
}
export const unlimited=(double,previous=[])=>draw(double?4:2,previous,Math.random)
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
