import {day,pair,fresh,won,done,play,score} from './game.mjs'
const $ = s=>document.querySelector(s)
const fa = n=>n.toLocaleString('fa-IR')
const symbols={exact:'✓',present:'↔',absent:'×'}
const blocks={exact:'🟩',present:'🟨',absent:'⬜'}
const keys=new Map()
let today,answers,state
function reset(){
  today=day()
  answers=pair(today)
  state=fresh()
  try {
    const saved=JSON.parse(localStorage.getItem('flipdle-v2'))
    if(saved?.today===today) state=saved.state
  } catch {}
  $('#date').textContent=new Date().toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Tehran'})
  render()
}
function render(message){
  const {side,faces}=state
  const face=faces[side], answer=answers[side]
  const finished=done(face,answer)
  document.body.classList.toggle('back',!!side)
  $('#side').textContent=side?'پشت صفحه':'روی صفحه'
  $('#count').textContent=fa(face.guesses.length)+' از ۵ حدس'
  $('#flip span').textContent=side?'برگرد به روی صفحه':'برو به پشت صفحه'
  const grid=$('#grid')
  grid.replaceChildren()
  const rank=['','absent','present','exact']
  for(const btn of keys.values()) btn.className=''
  for(let r=0;r<5;r++){
    const word=face.guesses[r]
    const active=!finished && r===face.guesses.length
    const marks=word?score(answer,word).marks:[]
    for(let i=0;i<answer.length;i++){
      const tile=document.createElement('i')
      tile.textContent=word?.[i] || (active?face.draft[i]||'':'')
      if(active && i===face.draft.length) tile.className='active'
      if(word){
        const mark=marks[i]
        tile.className=mark
        const badge=document.createElement('small')
        badge.textContent=symbols[mark]
        tile.append(badge)
        const key=keys.get(word[i])
        if(rank.indexOf(key.className)<rank.indexOf(mark)) key.className=mark
      }
      grid.append(tile)
    }
  }
  const both=faces.every((f,i)=>won(f,answers[i]))
  $('#status').textContent=message || (both?'آفرین! هر دو واژه را پیدا کردی':won(face,answer)?'درست بود! طرف دیگر را ببین':finished?'واژهٔ این طرف «'+answer+'» بود':'')
  try {localStorage.setItem('flipdle-v2',JSON.stringify({today,state}))} catch {}
}
function input(key){
  if(day()!==today) return reset()
  render(play(state.faces[state.side],answers[state.side],key))
}
for(const row of ['ضصثقفغعهخحجچ','شسیبلاتنمکگ','ظطزرذدپوژآ','Backspace Enter']){
  const line=document.createElement('div')
  for(const key of row.includes(' ')?row.split(' '):[...row]){
    const button=document.createElement('button')
    button.textContent=({Enter:'ثبت',Backspace:'حذف'})[key]||key
    if(key.length>1) button.className='wide'
    else keys.set(key,button)
    button.onclick=()=>{button.blur();input(key)}
    line.append(button)
  }
  $('#keys').append(line)
}
document.addEventListener('keydown',e=>{
  if($('dialog').open||e.altKey||e.ctrlKey||e.metaKey) return
  if(e.key==='Enter' && e.target.matches('button')) return
  if(['Enter','Backspace'].includes(e.key)||e.key.length===1 && e.key!==' '){
    e.preventDefault()
    input(e.key)
  }
})
$('#flip').onclick=()=>{
  $('#flip').blur()
  state.side=1-state.side
  render()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('section').animate([{transform:'perspective(700px) rotateY(80deg)'},{transform:'none'}],230)
}
$('#help').onclick=()=>$('dialog').showModal()
$('#share').onclick=async()=>{
  const results=state.faces.map((f,i)=>(i?'پشت':'رو')+'\n'+f.guesses.map(g=>score(answers[i],g).marks.map(m=>blocks[m]).join('')).join('\n'))
  const text=['فلیپدل '+$('#date').textContent,...results,location.href].join('\n')
  try {await navigator.clipboard.writeText(text);render('نتیجه کپی شد')}
  catch {prompt('نتیجه را کپی کن',text)}
}
reset()
setInterval(()=>{if(day()!==today) reset()},10000)
