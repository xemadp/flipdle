import {normalize,score} from './words.mjs'

// Handwritten starter pool. Any five supported letters are allowed as a guess.
export const pool = `آسمان باران پنجره ستاره خوراک ایران لبخند زنبور گلدان دیوار کبوتر پرنده چمدان میدان ماشین روباه باغچه پاییز انجیر گلابی زیتون گرداب برادر خواهر ناهار بشقاب چراغک صابون مدرسه دندان داماد پیمان پرواز بیمار پزشکی بیدار آرامش نوشتن دیدار شنیدن ابرها جنگجو مرداد خرداد اسفند آفتاب بستنی شکلات شلوار روسری زنجیر کارگر شناگر تاریک برفاب آبیار تابلو رادیو فرشته آژانس نارنج بادام چنگال آواره کاغذی باریک آتشین طوفان تپیدن ستایش پلکان پارچه نعناع پرگار ماهور گنجشک جزیره شنزار آویشن نارون سرخوش آبشار فولاد معمار نواری چشمان فرهنگ یاقوت`.split(' ')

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
    if(face.draft.length!==answer.length) return 'پنج حرف وارد کن'
    face.guesses.push(face.draft)
    face.draft=''
  } else {
    let c
    try { c=normalize(key) } catch {return 'با صفحه‌کلید فارسی بنویس'}
    if(c.length===1 && face.draft.length<answer.length) face.draft+=c
  }
}
export {score}
