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
export const fresh = () => ({side:0,draft:'',guesses:[]})
const reverse = word => [...word].reverse().join('')
// Keep submitted rows in front order. The draft follows the active keyboard.
export const rows = (state,side) => side ? state.guesses.map(reverse) : state.guesses
export const won = (state,answers) => answers.every((answer,i)=>rows(state,i).includes(answer))
export const done = (state,answers) => state.guesses.length>=5 || won(state,answers)
export function flip(state){
  state.side=1-state.side
  state.draft=reverse(state.draft)
}
export function play(state,answers,key){
  if(done(state,answers)) return
  const size=answers[state.side].length
  if(key==='Backspace') state.draft=state.draft.slice(0,-1)
  else if(key==='Enter'){
    if(state.draft.length!==size) return 'پنج حرف وارد کن'
    if(!guesses.has(state.draft)) return 'این واژه در واژه‌نامه نیست'
    state.guesses.push(state.side ? reverse(state.draft) : state.draft)
    state.draft=''
  } else {
    let c
    try { c=normalize(key) } catch {return 'با صفحه‌کلید فارسی بنویس'}
    if(c.length===1 && state.draft.length<size) state.draft+=c
  }
}
export {score,reverse}
