import {day,daily,unlimited,limit,fresh,restore,rows,flip,reverse,summary,done,play,score} from './game.mjs'
const $ = s=>document.querySelector(s)
const fa = n=>n.toLocaleString('fa-IR')
const symbols={exact:'✓',present:'↔',absent:'×'}
const blocks={exact:'🟩',present:'🟨',absent:'⬜'}
const keys=new Map()
let today,answers,state
const stages=$('.boards')
stages.append(stages.firstElementChild.cloneNode(true))
const views=[...stages.children].map(createBoard)
function load(key){
  try {return JSON.parse(localStorage.getItem(key))} catch {return null}
}
function save(key,value){
  try {localStorage.setItem(key,JSON.stringify(value))} catch {}
}
const mode=load('flipdle-mode') || {free:false,double:false}
const slot=()=> 'flipdle-v3'+(mode.free?'-free':'')+(mode.double?'-double':'')
function reset(restart=false){
  reviewing=false
  $('#results').hidden=true
  today=day()
  const saved=load(slot())
  answers=mode.free
    ? restart || !saved ? unlimited(mode.double,saved?.answers) : saved.answers
    : daily(today,mode.double)
  const resume=!restart && saved?.puzzle===answers.join('|') && (mode.free || saved.today===today)
  state=resume?restore(saved.state,mode.double):fresh(mode.double)
  views.forEach((view,index)=>view.reset(state.boards[index]))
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
function draw({panels},index){
  const side=state.boards[index].side
  const finished=done(state,answers)
  const colors=panels.map((panel,face)=>{
    const current=face===side
    const id=2*index+face
    const guesses=rows(state,id)
    const answer=answers[id]
    panel.inert=!current
    const name=mode.double?'جدول '+fa(index+1):'صفحه'
    panel.querySelector('.side').textContent=(face?'پشت ':'روی ')+name+(guesses.includes(answer)?' ✓':'')
    panel.querySelector('.count').textContent=fa(guesses.length)+' از '+fa(limit(state))+' حدس'
    const button=panel.querySelector('.flip')
    button.querySelector('span').textContent=face?'برگرد به روی صفحه':'برو به پشت صفحه'
    button.setAttribute('aria-label','چرخاندن '+name)
    const grid=panel.querySelector('.grid')
    if(grid.childElementCount!==limit(state)*answer.length) grid.replaceChildren()
    return drawGrid(grid,guesses,current?state.draft:reverse(state.draft),answer,finished)
  })
  return colors[side]
}
function paintKeys(colors){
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
  for(let r=0;r<limit(state);r++){
    const word=guesses[r]
    const active=!finished && r===guesses.length
    const marks=word?score(answer,word).marks:[]
    for(let i=0;i<answer.length;i++){
      let cube=grid.children[r*answer.length+i]
      if(!cube){
        cube=document.createElement('div')
        cube.className='cube'
        cube.innerHTML='<i></i><span class="left"></span><span class="right"></span><span class="top"></span><span class="bottom"></span>'
        grid.append(cube)
      }
      const tile=cube.firstElementChild
      tile.className=''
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
      cube.dataset.mark=tile.className
    }
  }
  return colors
}
let reviewing=false
const timeInTehran=new Intl.DateTimeFormat('en-GB',{
  timeZone:'Asia/Tehran',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'
})
function tick(){
  if(mode.free) return
  if(day()!==today) return reset()
  if($('#results').hidden) return
  const [h,m,s]=timeInTehran.format(new Date()).split(':').map(Number)
  const left=86400-h*3600-m*60-s
  $('#timer').textContent=[Math.floor(left/3600),Math.floor(left/60)%60,left%60]
    .map(n=>fa(n).padStart(2,'۰')).join(':')
}
function showResults({faces,solved,used,maximum}){
  const card=$('#results')
  const opening=card.hidden
  card.hidden=false
  $('#resultMode').textContent=(mode.free?'نامحدود':'روزانه')+' · '+(mode.double?'دوتایی':'تکی')
  $('#outcome').textContent=solved===faces.length?'آفرین! همه را پیدا کردی':
    solved===0?'این بار واژه‌ها پنهان ماندند':
    solved===faces.length-1?'فقط یک واژه مانده بود!':'بازی تمام شد'
  $('#found').textContent=fa(solved)+' از '+fa(faces.length)
  $('#used').textContent=fa(used)+' از '+fa(maximum)
  $('#breakdown').replaceChildren(...faces.map(({answer,solvedAt},i)=>{
    const row=document.createElement('div')
    row.className=solvedAt?'hit':'miss'
    const label=document.createElement('span')
    label.textContent=(i%2?'پشت':'رو')+(mode.double?' · جدول '+fa(1+Math.floor(i/2)):'')
    const word=document.createElement('bdi')
    word.textContent=answer
    const result=document.createElement('span')
    result.textContent=solvedAt?'✓ حدس '+fa(solvedAt):'× پیدا نشد'
    row.append(label,word,result)
    return row
  }))
  $('#next').hidden=mode.free
  tick()
  stages.hidden=!reviewing
  $('#review').textContent=reviewing?'پنهان کردن جدول':'نمایش جدول'
  $('#review').setAttribute('aria-expanded',reviewing)
  if(opening) $('#outcome').focus({preventScroll:true})
}
$('#review').onclick=()=>{
  reviewing=!reviewing
  render()
  if(reviewing) stages.scrollIntoView({block:'nearest'})
}
$('#resultShare').onclick=()=>$('#share').click()
function render(message){
  document.body.classList.toggle('back',state.boards.every(board=>board.side===1))
  paintKeys(views.slice(0,state.boards.length).map(draw))
  const stats=summary(state,answers)
  const finished=done(state,answers)
  $('#keys').hidden=finished
  stages.hidden=false
  if(finished) showResults(stats)
  $('#status').textContent=message || (!finished && stats.solved?
    fa(stats.solved)+' از '+fa(answers.length)+' واژه پیدا شد':'')
  save(slot(),{today,puzzle:answers.join('|'),answers,state})
}
function input(key){
  if(!mode.free && day()!==today) return reset()
  if(!done(state,answers)) render(play(state,answers,key))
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
function createBoard(stage,index){
  const board=stage.querySelector('.board')
  board.append(board.firstElementChild.cloneNode(true))
  const panels=[...board.children]
  let angle=0,drag
  function rotate(degrees){
    board.style.transform='rotateY('+degrees+'deg)'
    if(drag){
      const visible=Math.abs(Math.round(degrees/180))%2
      panels.forEach((panel,face)=>panel.classList.toggle('away',face!==visible))
    }
  }
  function turn(direction){
    angle+=direction*180
    flip(state,index)
    rotate(angle)
    render()
  }
  for(const panel of panels){
    const button=panel.querySelector('.flip')
    button.onclick=()=>{button.blur();if(!drag) turn(state.boards[index].side?-1:1)}
  }
  stage.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || e.target.closest('button')) return
    stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,width:stage.offsetWidth}
    stage.classList.add('dragging')
    rotate(angle)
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
  return {panels,reset(model){
    drag=null
    stage.classList.remove('dragging')
    stage.hidden=!model
    angle=180*(model?.side||0)
    rotate(angle)
  }}
}
$('#help').onclick=()=>$('dialog').showModal()
$('#share').onclick=async()=>{
  const results=answers.map((answer,i)=>(i%2?'پشت':'رو')+(mode.double?' '+fa(1+Math.floor(i/2)):'')+'\n'+rows(state,i).map(g=>score(answer,g).marks.map(m=>blocks[m]).join('')).join('\n'))
  const text=['فلیپدل '+$('#date').textContent+(mode.double?' دوتایی':''),...results,location.href].join('\n')
  try {await navigator.clipboard.writeText(text);render('نتیجه کپی شد')}
  catch {prompt('نتیجه را کپی کن',text)}
}
reset()
setInterval(tick,1000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden) tick()})
