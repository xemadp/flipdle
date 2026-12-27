import {day,pair,fresh,rows,flip,reverse,won,done,play,score} from './game.mjs'
const $ = s=>document.querySelector(s)
const fa = n=>n.toLocaleString('fa-IR')
const symbols={exact:'✓',present:'↔',absent:'×'}
const blocks={exact:'🟩',present:'🟨',absent:'⬜'}
const keys=new Map()
const board=$('#board'), stage=$('#stage')
board.append(board.firstElementChild.cloneNode(true))
const panels=[...board.children]
let today,answers,state,angle=0,drag
const rotate = degrees => {board.style.transform='rotateY('+degrees+'deg)'}
function reset(){
  today=day()
  answers=pair(today)
  state=fresh()
  try {
    const saved=JSON.parse(localStorage.getItem('flipdle-v3'))
    if(saved?.today===today && saved.puzzle===answers.join('|')) state=saved.state
  } catch {}
  angle=180*state.side
  rotate(angle)
  $('#date').textContent=new Date().toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Tehran'})
  render()
}
function draw(panel,side){
  const current=side===state.side
  const answer=answers[side], guesses=rows(state,side)
  const draft=current?state.draft:reverse(state.draft)
  const finished=done(state,answers)
  panel.inert=!current
  panel.querySelector('.side').textContent=(side?'پشت صفحه':'روی صفحه')+(guesses.includes(answer)?' ✓':'')
  panel.querySelector('.count').textContent=fa(guesses.length)+' از ۵ حدس'
  panel.querySelector('.flip span').textContent=side?'برگرد به روی صفحه':'برو به پشت صفحه'
  const grid=panel.querySelector('.grid')
  grid.replaceChildren()
  const rank=['','absent','present','exact']
  for(let r=0;r<5;r++){
    const word=guesses[r]
    const active=!finished && r===guesses.length
    const marks=word?score(answer,word).marks:[]
    for(let i=0;i<answer.length;i++){
      const tile=document.createElement('i')
      tile.textContent=word?.[i] || (active?draft[i]||'':'')
      if(active && i===draft.length) tile.className='active'
      if(word){
        const mark=marks[i]
        tile.className=mark
        const badge=document.createElement('small')
        badge.textContent=symbols[mark]
        tile.append(badge)
        const key=keys.get(word[i])
        if(current && rank.indexOf(key.className)<rank.indexOf(mark)) key.className=mark
      }
      grid.append(tile)
    }
  }
}
function render(message){
  document.body.classList.toggle('back',!!state.side)
  for(const btn of keys.values()) btn.className=''
  panels.forEach(draw)
  const solved=answers.map((answer,i)=>rows(state,i).includes(answer))
  $('#status').textContent=message || (won(state,answers)?'آفرین! هر دو واژه را پیدا کردی':
    done(state,answers)?'رو: '+answers[0]+' · پشت: '+answers[1]:
    solved[state.side]?'درست بود! طرف دیگر را ببین':
    solved[1-state.side]?'واژهٔ طرف دیگر پیدا شد!':'')
  try {localStorage.setItem('flipdle-v3',JSON.stringify({today,puzzle:answers.join('|'),state}))} catch {}
}
function input(key){
  if(day()!==today) return reset()
  render(play(state,answers,key))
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
function turn(direction){
  angle+=direction*180
  flip(state)
  rotate(angle)
  render()
}
for(const panel of panels){
  const button=panel.querySelector('.flip')
  button.onclick=()=>{button.blur();if(!drag) turn(state.side?-1:1)}
}
stage.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || e.target.closest('button')) return
  stage.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,width:stage.offsetWidth}
  stage.classList.add('dragging')
}
function progress(e){
  return Math.max(-1,Math.min(1,(e.clientX-drag.x)/(drag.width*.7)))
}
stage.onpointermove=e=>{
  if(drag?.id===e.pointerId) rotate(angle+180*progress(e))
}
function release(e){
  if(drag?.id!==e.pointerId) return
  const distance=e.type==='pointerup'?progress(e):0
  drag=null
  stage.classList.remove('dragging')
  if(Math.abs(distance)>=.5) turn(Math.sign(distance))
  else rotate(angle)
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
$('#help').onclick=()=>$('dialog').showModal()
$('#share').onclick=async()=>{
  const results=answers.map((answer,i)=>(i?'پشت':'رو')+'\n'+rows(state,i).map(g=>score(answer,g).marks.map(m=>blocks[m]).join('')).join('\n'))
  const text=['فلیپدل '+$('#date').textContent,...results,location.href].join('\n')
  try {await navigator.clipboard.writeText(text);render('نتیجه کپی شد')}
  catch {prompt('نتیجه را کپی کن',text)}
}
reset()
setInterval(()=>{if(day()!==today) reset()},10000)
