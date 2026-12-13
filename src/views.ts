import {recipes,stages,type Recipe,type Rule} from './recipes.ts'
import {format,judge} from './flavour.ts'
import type {Session} from './session.ts'
import {icon} from './icons.ts'
import {img,art,toolView} from './tools.ts'
import {muted} from './sound.ts'
export const button=(id:string,text:string,cls='primary',attrs='')=>'<button class="'+cls+'" data-action="'+id+'" '+attrs+'>'+text+'</button>'
const round=(name:string,label:string,id=name)=>button(id,icon(name),'round','aria-label="'+label+'" title="'+label+'"')
export const audioButton=()=>round(muted?'mute':'sound',muted?'开启音效':'关闭音效','audio')
export function home(){
  const rays=Array.from({length:16},(_,i)=>'<i style="left:'+((i*41)%90+5)+'%;top:'+((i*79)%85+12)+'%;animation-delay:-'+i*.63+'s"></i>').join('')
  return `<section class="welcome" style="--portrait:url('${art('mobile')}')">
    <picture><source media="(max-aspect-ratio: 1/1)" srcset="${art('mobile')}"><img src="${art('hero')}" alt="" fetchpriority="high" draggable="false"></picture>
    <div class="motes">${rays}</div>
    <nav>${audioButton()}${round('help','玩法说明')}</nav>
    <div class="intro">
      <h1><img src="${art('logo')}" alt="HAKIMI 虚拟咖啡工坊" draggable="false"></h1>
      <div class="start">
        ${button('start',icon('paw')+'开始制作','primary startBtn')}
        <div class="duration">${icon('clock')}约 3–5 分钟</div>
      </div>
    </div>
  </section>`
}
export function header(step:number){
  return `<header>
    <div class="headLeft">${step===0?round('home','返回首页'):step===4?round('home','返回首页'):round('pause','暂停')}</div>
    <div class="path">${stages.map((s,i)=>`<span class="${i===step?'active':i<step?'done':''}" ${i===step?'aria-current="step"':''}><b>${i<step?icon('check'):i+1}</b>${s}</span>`).join('')}</div>
    <nav>${audioButton()}${step?round('book','查看配方','recipe'):round('help','玩法说明')}</nav>
    </header>`
}
export function tip(message:string,face=0){
  return `<aside class="hint"><div class="portrait">${img('face'+face)}</div><span>${message}</span>${button('dismiss',icon('close'),'dismiss','aria-label="隐藏提示"')}</aside>`
}
export function selection(g:Session){
  return header(0)+`<section class="selection">
   <h1>选择咖啡豆</h1>
   <div class="bags" role="group" aria-label="选择产地">${recipes.map((r,i)=>`
    <button data-action="bean${i}" aria-pressed="${g.bean.id===r.id}" class="bag">
      <div class="package">${img(r.id)}<b>${icon('check')}</b></div>
      <div class="tag"><strong>${r.name}</strong><small>${r.region} · ${r.process}</small><span>${r.notes.join(' · ')}</span></div>
    </button>`).join('')}</div>
    <div class="choice"><strong>${g.bean.name}</strong>　${g.bean.region} · ${g.bean.process}<br>${g.bean.notes.join(' · ')}</div>
    ${button('choose',icon('bean')+'确认选豆')}
   </section>`
}
export function recipe(r:Recipe){
  return `<div class="recipeTop">${img(r.id)}<div><h3>${r.name}</h3>${r.region} · ${r.process}<br>${r.notes.join(' · ')}</div></div>
  <div class="spec">15 g 咖啡粉　 ·　93°C　 ·　V60</div>
  <dl class="list">${[
    ['烘焙时间',r.roast.join('–')+' 秒'],['研磨刻度',r.grind.join('–')+' 档'],['粉水比','1 ∶ '+r.ratio],
    ['闷蒸','45 g　·　等 8–12 秒'],['一注累计',r.ratio*9+' g　·　等 4–7 秒'],['二注累计',r.ratio*15+' g']
  ].map(row=>'<div><dt>'+row[0]+'</dt><dd>'+row[1]+'</dd></div>').join('')}</dl>`
}
export const help=`<div class="guide">${[
  '挑一袋喜欢的生豆，记下它的推荐配方。',
  '左右拖动手网，计时进入绿色区就出豆。',
  '调好粗细，顺时针摇 10 圈，也可以长按辅助。',
  '按住注水，松手暂停。每次确认后，等指针进入绿区再继续。',
  '对照推荐风味，保存你的专属品鉴卡。'
].map((s,i)=>'<div><b>'+stages[i]+'</b><span>'+s+'</span></div>').join('')}</div>
<p class="note">每杯都能完成，错过绿区也没关系。咖啡参数仅用于娱乐模拟。</p>`
export function popup(name:string,content:string,footer=''){
  return `<div class="sheet"><div class="sheetHead"><h2 id="modalTitle">${name}</h2>${round('close','关闭')}</div>${content}${footer}</div>`
}
export function meter(q:Rule,min=0){
  const pct=(v:number)=>100*(v-min)/(q.max-min)+'%'
  const lo=pct(q.lo),hi=pct(q.hi)
  return `<div class="read"><b id="sub"></b><strong id="reading"></strong><span id="status"></span></div>
  <div class="meter">
   <div class="rail" style="background:linear-gradient(to right,#bcb5ae ${pct(q.lo-q.a)},#ffd166 0 ${lo},#8dbf88 0 ${hi},#ffd166 0 ${pct(q.hi+q.b)},#cd6844 0)">
   <span style="left:${lo};width:${pct(q.hi-q.lo+min)}">${icon('check')}</span></div>
   <i id="needle"></i><small>${min}</small><b style="left:${lo}">${q.lo}</b><b style="left:${hi}">${q.hi}</b><small>${q.max}</small>
  </div>`
}
export function bench(g:Session,hide:boolean){
  const k=g.screen,targets=g.targets
  let step=3,controls='',hint='',face=0,title=''
  const range=(i:number)=>targets[i].lo+'–'+targets[i].hi
  switch(k){
    case 'ready':case 'roast':case 'out':{
      step=1;title='手网烘焙'
      const q=targets[0]
      hint='左右摇网，'+range(0)+' 秒出豆。'
      if(k==='out'){
        const outcome=judge(q,g.record[0])
        face=outcome.factor===1?2:3
        hint=g.uneven>0?'有些豆子受热不均。下次记得多摇几次哦！':outcome.factor===1?'烘得刚刚好！准备把豆子磨成粉吧。':'记下这次豆色，下一步我们来研磨。'
        controls='<h3>出豆 '+format(g.record[0],q)+' · '+outcome.label+'</h3>'+button('next','准备研磨')
      }else controls=meter(q)+button(k==='ready'?'heat':'out',k==='ready'?'开始烘焙':'出豆')
      break
    }
    case 'load':case 'grind':case 'drawer':{
      step=2;title='手摇研磨'
      hint='先装入烘好的咖啡豆，再调节粗细。'
      controls='<h3>咖啡豆 · 15 g</h3>'+button('load','装入咖啡豆')
      if(k==='grind'){
        hint='调到 '+range(1)+' 档，再顺时针摇柄。开始后锁档哦！'
        controls=meter(targets[1],1)+'<div class="buttons">'+round('minus','调细')+button('assist','长按辅助研磨','primary','data-hold="assist"')+round('plus','调粗')+'</div>'
      }else if(k==='drawer'){
        hint='磨好啦，拉开抽屉取出咖啡粉吧！';face=2
        controls='<h3>'+g.gear+' 档 · '+judge(targets[1],g.gear).label+'　10 / 10 圈</h3>'+button('drawer','拉开抽屉')
      }
      break
    }
    case 'brew':{
      title=g.rule.name
      controls=meter(g.rule)
      const wait=g.step===3||g.step===5
      if(g.step===7){
        hint='让咖啡慢慢滴滤，绿区内移除滤杯。'
        controls+=button('confirm','移除滤杯')
      }else{
        face=1
        hint=wait?'等到绿区就开始下一注，水量会继续累计。':'按住注水，松手即停。拖动可改变落点。'
        const full=g.water>=320
        const enough=wait&&g.weight>=g.bean.ratio*(g.step===3?9:15)
        controls+='<div class="buttons">'+(enough?button('continue','继续'):button('pour',wait?'按住开始下一注':'按住注水','primary','data-hold="pour"'+(full?' disabled':'')))+
        (wait?'':button('confirm','确认','secondary',g.canConfirm?'':'disabled'))+'</div>'
      }
      break
    }
    case 'paper':case 'grounds':case 'tare':{
      title='准备手冲'
      const [text,label,action]={
        paper:['先在滤杯里铺一张滤纸。','放入滤纸','paper'],
        grounds:['把刚磨好的咖啡粉倒进滤杯。','倒入咖啡粉','grounds'],
        tare:['将电子秤归零，准备分三段注水。','电子秤归零','tare']
      }[k]!
      hint=text
      controls='<h3>V60　·　15 g　·　93°C</h3>'+button(action,label)
    }
  }
  return header(step)+`<section class="bench"><div class="guideSpace">${hide?'<h2>'+title+'</h2>':tip(hint,face)}</div>
    <div class="toolSpace">${toolView(g)}</div>
    <div class="panel"><div class="tabTitle">${title}</div>${controls}</div></section>`
}
