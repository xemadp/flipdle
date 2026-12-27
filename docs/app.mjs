import {day,daily,unlimited,limit,fresh,rows,flip,reverse,won,done,play,score} from './game.mjs'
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
function load(key){
  try {return JSON.parse(localStorage.getItem(key))} catch {return null}
}
function save(key,value){
  try {localStorage.setItem(key,JSON.stringify(value))} catch {}
}
const mode=load('flipdle-mode') || {free:false,double:false}
const slot=()=> 'flipdle-v3'+(mode.free?'-free':'')+(mode.double?'-double':'')
function reset(restart=false){
  today=day()
  const saved=load(slot())
  answers=mode.free
    ? restart || !saved ? unlimited(mode.double,saved?.answers) : saved.answers
    : daily(today,mode.double)
  const resume=!restart && saved?.puzzle===answers.join('|') && (mode.free || saved.today===today)
  state=resume?saved.state:fresh()
  angle=180*state.side
  rotate(angle)
  document.body.classList.toggle('double',mode.double)
  $('#double').setAttribute('aria-checked',mode.double)
  $('#daily').setAttribute('aria-pressed',!mode.free)
  $('#unlimited').setAttribute('aria-pressed',mode.free)
  $('#new').hidden=!mode.free
  $('#date').textContent=mode.free?'نامحدود':new Date().toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Tehran'})
  save('flipdle-mode',mode)
  render()
}
for(const button of document.querySelectorAll('nav button,#new')){
  button.onclick=()=>{
    button.blur()
    if(button.id==='double') mode.double=!mode.double
    else if(button.id!=='new') mode.free=button.id==='unlimited'
    reset(button.id==='new')
  }
}
function draw(panel,side){
  const current=side===state.side
  const guesses=rows(state,side)
  const draft=current?state.draft:reverse(state.draft)
  const finished=done(state,answers)
  panel.inert=!current
  panel.querySelector('.side').textContent=(side?'پشت صفحه':'روی صفحه')+(!mode.double && guesses.includes(answers[side])?' ✓':'')
  panel.querySelector('.count').textContent=fa(guesses.length)+' از '+fa(limit)+' حدس'
  panel.querySelector('.flip span').textContent=side?'برگرد به روی صفحه':'برو به پشت صفحه'
  const colors=[]
  for(const [index,grid] of panel.querySelectorAll('.grid').entries()){
    grid.replaceChildren()
    const answer=answers[side+2*index]
    if(!answer) continue
    grid.previousElementSibling.textContent='جدول '+fa(index+1)+(guesses.includes(answer)?' ✓':'')
    colors.push(drawGrid(grid,guesses,draft,answer,finished))
  }
  if(!current) return
  const palette={exact:'#148066',present:'#ffcb60',absent:'#68687d'}
  for(const [letter,btn] of keys){
    const [right,left]=colors.map(map=>map.get(letter))
    btn.className=right||''
    btn.style.background=''
    btn.style.color=''
    if(mode.double && right!==left){
      btn.style.background='linear-gradient(to left,'+palette[right]+' 50%,'+palette[left]+' 50%)'
      btn.style.color='white'
      btn.className='split'
    }
  }
}
function drawGrid(grid,guesses,draft,answer,finished){
  const colors=new Map()
  const rank=['','absent','present','exact']
  for(let r=0;r<limit;r++){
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
        const best=colors.get(word[i])||''
        if(rank.indexOf(best)<rank.indexOf(mark)) colors.set(word[i],mark)
      }
      grid.append(tile)
    }
  }
  return colors
}
function render(message){
  document.body.classList.toggle('back',!!state.side)
  panels.forEach(draw)
  const solved=answers.filter((answer,i)=>rows(state,i%2).includes(answer)).length
  const reveal=side=>answers.filter((_,i)=>i%2===side).join('، ')
  $('#status').textContent=message || (won(state,answers)?'آفرین! همهٔ واژه‌ها را پیدا کردی':
    done(state,answers)?'رو: '+reveal(0)+' · پشت: '+reveal(1):
    solved?fa(solved)+' از '+fa(answers.length)+' واژه پیدا شد':'')
  save(slot(),{today,puzzle:answers.join('|'),answers,state})
}
function input(key){
  if(!mode.free && day()!==today) return reset()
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
  const results=answers.map((answer,i)=>(i%2?'پشت':'رو')+(mode.double?' '+fa(1+Math.floor(i/2)):'')+'\n'+rows(state,i%2).map(g=>score(answer,g).marks.map(m=>blocks[m]).join('')).join('\n'))
  const text=['فلیپدل '+$('#date').textContent+(mode.double?' دوتایی':''),...results,location.href].join('\n')
  try {await navigator.clipboard.writeText(text);render('نتیجه کپی شد')}
  catch {prompt('نتیجه را کپی کن',text)}
}
reset()
setInterval(()=>{if(!mode.free && day()!==today) reset()},10000)
