import {normalize,score} from './words.mjs'

// Handwritten starter pool. Any four supported letters are allowed as a guess.
export const pool = `کتاب خانه مداد انار دریا بهار بازی خورش درخت زمین زمان امید شبنم پارک برفک جنگل سبزی لیمو سیبک گردو چادر شانه جاده کلاه آواز برگه نرگس گلاب سنگر نامه پنیر قایق بارش چراغ خنده خواب خروس گربه سایه ماهی چشمه ترنج ریشه نگاه کوچه مادر گلیم پرتو کلید ساعت شادی ساحل آبان آرام گوجه سیاه سفید دانش کاغذ کباب شیشه رمان کمان کاسه جارو لباس گلشن مرمر بستر فندق کویر آینه روزی کندو کوهی روشن دنیا کلاغ پلنگ دفتر خمیر قاشق بلند مردم آرزو`.split(' ')

export function day(date=new Date()){
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date)
  const {year,month,day} = Object.fromEntries(parts.map(p=>[p.type,p.value]))
  return Date.UTC(+year,month-1,+day)/86400000
}
export function pair(n){
  const i = n*37 % pool.length
  return [pool[i],pool[(i+1+Math.floor(n/pool.length)%(pool.length-1))%pool.length]]
}
export const fresh = () => ({side:0,faces:[0,1].map(()=>({draft:'',guesses:[]}))})
export const won = (face,answer) => face.guesses.includes(answer)
export const done = (face,answer) => won(face,answer)||face.guesses.length>=5
export function play(face,answer,key){
  if(done(face,answer)) return
  if(key==='Backspace') face.draft=face.draft.slice(0,-1)
  else if(key==='Enter'){
    if(face.draft.length!==4) return 'چهار حرف وارد کن'
    face.guesses.push(face.draft)
    face.draft=''
  } else {
    let c
    try { c=normalize(key) } catch {return 'با صفحه‌کلید فارسی بنویس'}
    if(c.length===1 && face.draft.length<4) face.draft+=c
  }
}
export {score}
