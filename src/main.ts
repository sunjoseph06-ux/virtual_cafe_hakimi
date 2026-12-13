import './style.css'
import {Session,rotation} from './session.ts'
import {clamp,recipes,roastNames,roastTimes,dripTime} from './recipes.ts'
import {format,judge} from './flavour.ts'
import {home,selection,bench,button,audioButton,popup,recipe,help} from './views.ts'
import {result,save,attachShop} from './card.ts'
import {chime,initAudio,notify,texture,toggle} from './sound.ts'
import {art,draw} from './tools.ts'
import {icon} from './icons.ts'

const el=<T extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<T>(q)!
const app=el('#app'),modal=el<HTMLDialogElement>('#modal')
let g=new Session(),hiddenTip=false
let hand=0,roll=0,spots=false,point=[0,0]
let hold='',pointer:number|null=null,startX=0,anchor=0,previous:number[]|null=null
let lastDraw=-1,lastFx=0,lastCrack=0,notified=false,over=false,prevStep='',lastStatus=''
let lastConfirmation=-Infinity
let text0=''
function updateText(selector:string,text:string){
  const node=el(selector)
  if(node&&node.textContent!==text)node.textContent=text
}
function release(){
  hold='';pointer=null;previous=null
  hand=0;g.release()
  el('.apparatus')?.classList.remove('moving')
  document.querySelectorAll('.holding').forEach(n=>n.classList.remove('holding'))
}
function render(){
  const k=g.screen
  const key=k+g.step
  if(key!==prevStep){
    hiddenTip=false
    notified=false;over=false;lastStatus=''
    prevStep=key
  }
  app.className=k==='home'?'':k==='result'?'results':'work'
  app.innerHTML=k==='home'?home():k==='select'?selection(g):k==='result'?result(g):bench(g,hiddenTip)
  if(k==='result'){attachShop(g.bean.id);notify()}
  text0=el('.hint span')?.textContent??''
  window.scrollTo(0,0)
  refresh(true)
}
function refresh(force=false){
  const k=g.screen
  if(k==='home'||k==='select'||k==='result')return
  let value=0,hint='',sub='',face=0
  const index=k==='brew'?g.step:k==='grind'?1:0
  const q=g.targets[index]
  if(k==='roast'){
    value=g.seconds
    sub=roastNames[roastTimes.findLastIndex(n=>n<=value)]
    if(g.idle>8){spots=true;hint='出现焦斑了！左右拖动手网，让豆子翻滚。'}
    else if(g.idle>5)hint='受热不均了，记得左右摇动手网。'
    else if(g.idle>3)hint='轻轻左右拖一下手网吧。'
    if(hint)face=3
    if(value>23&&value-lastCrack>2.3){texture('crack');lastCrack=value}
  }else if(k==='ready')sub='生豆'
  else if(k==='grind'){
    value=g.gear
    sub=g.locked?(g.turns.toFixed(1)+' / 10 圈'):'细 → 粗'
    for(const action of ['minus','plus']){
      el<HTMLButtonElement>('[data-action="'+action+'"]').disabled=g.locked||g.gear===(action==='minus'?1:15)
    }
    if(g.locked){hint='已锁定 '+g.gear+' 档。顺时针摇柄，或长按辅助研磨。';face=1}
  }else if(k==='brew'){
    const water=q.unit==='g'
    value=water?g.weight:g.seconds
    sub=water?'累计水量':g.step===7?'滴滤中':'等待中'
    const confirm=el<HTMLButtonElement>('[data-action=confirm]')
    if(water&&confirm)confirm.disabled=!g.canConfirm||g.pouring
    const pour=el<HTMLButtonElement>('[data-action=pour]')
    if(pour)pour.disabled=g.water>=320
    if(g.water>=320&&water)hint='已到 320 g 上限，停止注水。可以直接确认。'
    else if(g.step===7&&value>dripTime(g.gear)+3)hint='已滴滤完成，晚取只影响操作分。'
    else if(water&&g.step>2&&g.canConfirm&&!g.added)hint='累计水量已经达到目标，无需再注水。'
    face=1
    el('.brew').classList.toggle('pouring',g.pouring)
    updateText('output',String(g.weight))
  }else if(k==='tare')updateText('output','15')
  if(el('#reading')){
    const verdict=judge(q,value)
    const ideal=!verdict.diff
    const active=k!=='ready'
    if(ideal&&active){
      if(!notified){notify();notified=true}
      if(k!=='grind'&&!hint){
        face=2
        hint=k==='roast'?'豆色正好，趁现在出豆！':g.step===7?'现在可以移除滤杯了！':g.step%2?'现在可以开始下一注了！':'水量刚刚好，松手后确认吧！'
      }
    }
    if(verdict.diff>0&&k!=='grind'){
      if(!over){chime(244,.24);over=true}
      face=3
      hint||=q.unit==='g'?'水量超过推荐值了，松手后仍可确认。':k==='roast'?'已经超过推荐时间了，随时可以出豆。':'等待时间偏长，仍然可以继续。'
    }
    const min=k==='grind'?1:0
    updateText('#sub',sub)
    updateText('#reading',format(value,q))
    el('#needle').style.left=clamp((value-min)/(q.max-min)*100,0,100)+'%'
    const status=!active?'待开始':ideal?'✓ 理想':verdict.label
    if(lastStatus!==status||force){
      updateText('#status',status)
      el('#status').className=!active?'':ideal?'perfect':verdict.factor===.7?'near':'warning'
      lastStatus=status
    }
    const avatar=el<HTMLImageElement>('.portrait img')
    if(avatar&&avatar.getAttribute('src')!==art('face'+face))avatar.src=art('face'+face)
    updateText('.hint span',hint||text0)
  }
  const now=performance.now()
  const animated=k==='roast'||g.pouring||g.assisting||hold==='spin'||(k==='brew'&&g.step===7)
  if(force||(animated&&now-lastDraw>=16)){
    draw(g,hand,roll,spots,point)
    lastDraw=now
  }
  if((g.pouring||g.assisting)&&now-lastFx>220){texture(g.pouring?'water':'mill');lastFx=now}
}
function sync(){
  const old=g.screen
  g.tick(performance.now())
  if(old!==g.screen){
    release()
    render()
    return true
  }
  return false
}
function frame(){
  if(!g.paused&&['roast','grind','brew'].includes(g.screen)&&!sync())refresh()
  requestAnimationFrame(frame)
}
function show(title:string,body:string,foot=''){
  sync();release();g.paused=true
  refresh(true)
  modal.innerHTML=popup(title,body,foot)
  modal.showModal()
}
function close(){
  modal.close()
  g.tick(performance.now())
  g.paused=false
}
function pause(){
  show('制作已暂停','<p>计时已暂停，回来后可以接着做。</p>',button('close','继续制作')+button('home','返回首页','plain'))
}
function reset(start=false){
  g=new Session()
  if(start)g.go('select')
  release();roll=0;spots=false;point=[0,0];lastCrack=0
  prevStep=''
  render()
}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!g.paused&&!['home','select','result'].includes(g.screen))pause()
})
document.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement&&e.target.closest('.portrait'))e.target.closest('.portrait')!.remove()
},true)

document.addEventListener('click',async e=>{
  const target=(e.target as HTMLElement).closest<HTMLElement>('[data-action]')
  const id=target?.dataset.action
  if(!id||!target||target.dataset.hold||pointer!==null||(!modal.contains(target)&&g.paused))return
  if(sync())return
  initAudio()
  if(id==='audio'){toggle();target.outerHTML=audioButton();return}
  chime(494)
  if(id==='close'){close();return}
  if(id==='help'){show('玩法说明',help,button('close','知道了'));return}
  if(id==='recipe'){show('本杯配方',recipe(g.bean),button('close','收起配方'));return}
  if(id==='pause'){pause();return}
  if(id==='home'){
    if(modal.open)close()
    reset();return
  }
  if(id==='again'||id==='start'){reset(true);return}
  if(id==='dismiss'){hiddenTip=true;render();return}
  if(id==='save'){
    const msg=el('.endActions p')
    try{
      const src=await save(g)
      if(!msg.isConnected)return
      show('品鉴卡','<img class="download" alt="本杯品鉴卡" src="'+src+'"><p class="note">如未自动下载，可长按图片保存或截图。</p>')
    }catch{msg.textContent='未能导出图片，请截图保存这份品鉴记录。'}
    return
  }
  if(id.startsWith('bean')){
    g.bean=structuredClone(recipes[Number(id.at(-1))])
    render();el('[data-action="'+id+'"]').focus({preventScroll:true});return
  }
  switch(id){
    case 'choose':g.go('ready');render();show('本杯配方',recipe(g.bean),button('close','前往烘焙'));return
    case 'heat':g.go('roast');break
    case 'out':g.finishRoast();break
    case 'next':g.go('load');break
    case 'load':texture('beans');g.go('grind');break
    case 'minus':case 'plus':g.adjust(id==='plus'?1:-1);refresh(true);return
    case 'drawer':g.go('paper');break
    case 'paper':g.go('grounds');break
    case 'grounds':texture('beans');g.go('tare');break
    case 'tare':g.go('brew');break
    case 'continue':g.beginPour();g.release();break
    case 'confirm':
      if(performance.now()-lastConfirmation<260)return
      lastConfirmation=performance.now()
      g.confirm();break
    default:return
  }
  render()
})
function coords(e:PointerEvent){
  const box=el('canvas').getBoundingClientRect()
  return [(e.clientX-box.left)/box.width*420,(e.clientY-box.top)/box.height*360]
}
function move(e:PointerEvent){
  if(e.pointerId!==pointer||!hold||sync())return
  if(!e.buttons&&e.type==='pointermove'&&e.pointerType==='mouse'){release();refresh(true);return}
  const [x,y]=coords(e)
  const now=performance.now()
  if(hold==='shake'){
    hand=clamp(x-startX,-62,62)
    if(Math.abs(x-anchor)>=274*.08){
      anchor=x;g.shake();roll+=1
      if(now-lastFx>95){texture('beans');lastFx=now}
    }
  }else if(hold==='spin'){
    const next=[(x-210)/108,(y-90)/84]
    if(Math.hypot(...next)<.2)previous=null
    else{
      if(previous){
        const change=rotation(previous,next)
        if(change&&now-lastFx>150){texture('mill');lastFx=now}
        g.rotate(change)
        if(g.screen==='drawer'){release();render();return}
      }
      previous=next
    }
  }else if(hold==='pour'){
    const dx=x-185,dy=y-101,d=Math.max(1,Math.hypot(dx,dy)/52)
    point=[dx/d,dy/d]
  }
  refresh()
}
app.addEventListener('pointerdown',e=>{
  const target=(e.target as HTMLElement).closest<HTMLElement>('[data-hold]')
  const action=target?.dataset.hold
  if(!action||!target||pointer!==null||e.button!==0||g.paused||!e.isPrimary||sync())return
  if(action==='shake'&&g.screen!=='roast'||(action==='spin'||action==='assist')&&g.screen!=='grind'||action==='pour'&&(g.screen!=='brew'||g.step===7||g.water>=320))return
  e.preventDefault()
  initAudio()
  app.setPointerCapture(e.pointerId)
  pointer=e.pointerId;hold=action
  if(action==='shake')startX=anchor=coords(e)[0]
  if(action==='assist'){g.assisting=g.locked=true}
  if(action==='pour'){
    const step=g.step
    g.beginPour()
    if(step!==g.step)render()
    point=[0,0]
  }
  el('.apparatus').classList.add('moving')
  el('[data-action="'+action+'"]')?.classList.add('holding')
  if(action==='spin'||target.classList.contains('apparatus'))move(e)
  refresh(true)
})
app.addEventListener('pointermove',move)
function up(e:PointerEvent){
  if(e.pointerId!==pointer||sync())return
  release();refresh(true)
}
for(const event of ['pointerup','pointercancel','lostpointercapture'] as const)window.addEventListener(event,up)
window.addEventListener('blur',()=>{if(pointer!==null){sync();release();refresh(true)}})
render()
requestAnimationFrame(frame)
