import {clamp,dripTime,roastTimes} from './recipes.ts'
import type {Session} from './session.ts'
type Brush=CanvasRenderingContext2D
declare global { interface Window { cafeArt?:Record<string,string> } }
export const art=(name:string)=>window.cafeArt?.[name]??'./art/'+name+'.webp'
export const img=(name:string,cls='')=>'<img draggable="false" alt="" class="'+cls+'" src="'+art(name)+'">'
export const toolView=(g:Session)=>{
  const canvas='<canvas width="840" height="720"></canvas>'
  if(['ready','roast','out'].includes(g.screen))return '<div class="apparatus pan" data-hold="shake">'+canvas+'</div>'
  if(['load','grind','drawer'].includes(g.screen))return '<div class="apparatus mill" data-hold="spin">'+img('mill')+canvas+'</div>'
  return '<div class="apparatus brew" data-hold="pour">'+img('cone')+canvas+img('kettle','kettle')+'<div class="scale"><small>H A K I M I</small><output>—</output> g</div></div>'
}
const random=(i:number)=>Math.abs(Math.sin(i*318.52+35.21)*18991)%1
const blend=(c:Brush,a:string,b:string,d:string,size:number)=>{
  const grad=c.createLinearGradient(-size,-size,size,size)
  grad.addColorStop(0,a);grad.addColorStop(.47,b);grad.addColorStop(1,d)
  return grad
}
function ellipse(c:Brush,x:number,y:number,w:number,h:number,color:string|CanvasGradient,stroke='',line=1){
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,2*Math.PI)
  c.fillStyle=color;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function rect(c:Brush,x:number,y:number,w:number,h:number,r:number,color:string|CanvasGradient,stroke='#482217',line=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function bean(c:Brush,x:number,y:number,angle:number,stage:number,scale=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  const base=['#a6ac68','#d7ad58','#c38039','#a2562b','#874123','#602912','#3c1c12','#231411'][stage]
  const light=['#eff9af','#fff2ab','#ffcc83','#eb9c55','#d88b41','#ba7042','#85482a','#6f5140'][stage]
  ellipse(c,1,2,10,7,'#280f0566')
  ellipse(c,0,0,10,7,blend(c,light,base,'#4d280f',7),'#462011',1)
  c.beginPath();c.moveTo(-9,0);c.bezierCurveTo(-2,4,0,-3,9,0);c.strokeStyle='#3b2017';c.lineWidth=1.6;c.stroke()
  c.beginPath();c.moveTo(-7,-2);c.quadraticCurveTo(-5,-5,-1,-5);c.strokeStyle=light;c.stroke()
  c.restore()
}
function ring(c:Brush,r:number){
  return blend(c,'#fffdd4','#dda065','#653626',r)
}
function roast(c:Brush,g:Session,x:number,roll:number,spots:boolean){
  const seconds=g.screen==='out'?g.record[0]:g.seconds
  const shade=g.screen==='ready'?0:roastTimes.findLastIndex(t=>t<=seconds)
  c.translate(210,157)
  ellipse(c,0,24,150,120,'#4118064d')
  ellipse(c,0,17,139,115,blend(c,'#fed797','#a75422','#4c2219',116),'#522718',4)
  ellipse(c,0,10,137,110,blend(c,'#94776a','#442d25','#271b16',98),'#efb57d',3)
  for(let i=0;i<8;i++){
    c.save();c.scale(1,.82);c.rotate(i*Math.PI/4)
    rect(c,-8,91,16,47,6,'#413230','#1e1511',2);c.restore()
  }
  if(g.screen==='roast'){
    ellipse(c,0,9,115,93,'#ffab32')
    for(let i=0;i<43;i++){
      const a=i/43*Math.PI*2
      ellipse(c,Math.cos(a)*113,Math.sin(a)*90+6,8,13+6*Math.sin(i+seconds*9),'#ff7c22','#ffd059',3)
    }
  }
  c.translate(x,-25)
  c.save();c.rotate(-.16)
  rect(c,-10,94,20,92,4,ring(c,20))
  rect(c,-18,140,36,84,13,blend(c,'#ffe5b3','#c57032','#64311c',112),'#462111',3)
  rect(c,-18,139,36,15,4,ring(c,150))
  ellipse(c,0,211,5,6,'#442215','#ecb169',2)
  c.restore()
  ellipse(c,0,0,137,111,ring(c,115),'#452315',3)
  ellipse(c,0,0,129,103,'#7d4a26','#ffe1a3',3)
  c.save();c.clip()
  c.strokeStyle='#c59e71';c.lineWidth=1.5
  for(let i=-135;i<=135;i+=7){
    c.beginPath();c.moveTo(i,-106);c.lineTo(i,106);c.moveTo(-132,i);c.lineTo(132,i);c.stroke()
  }
  for(let i=0;i<172;i++){
    const a=i*2.4+roll*.006,d=Math.sqrt(i/172)
    bean(c,118*d*Math.cos(a)+Math.sin(i+roll)*3,93*d*Math.sin(a)+Math.cos(i+roll)*3,i+roll*.11,spots&&i%5===0?7:shade,1.08+random(i)*.31)
  }
  c.restore()
  if(g.screen==='roast'&&seconds>=12){
    for(let i=0;i<16;i++){
      const f=(random(i)+g.time/1800)%1
      c.globalAlpha=1-f
      ellipse(c,Math.sin(i*461+f*.35)*135,20-f*148,3,1.8,'#ffefb3')
    }
  }
}
function powder(c:Brush,size:number,w:number,h:number,gear:number){
  ellipse(c,0,0,w,h,'#60351d')
  const granule=1+Math.floor((gear-1)/3)*.65
  for(let i=0;i<size/granule;i++){
    const a=random(i)*6.28,r=Math.sqrt(random(i+4452))
    c.fillStyle=['#945429','#382017','#7d401c','#c2814c','#4e2716'][i%5]
    c.fillRect(r*Math.cos(a)*w,Math.sin(a)*r*h,granule,granule)
  }
}
function mill(c:Brush,g:Session){
  c.translate(210,90)
  const inside=c.createRadialGradient(-14,79,4,0,50,66)
  inside.addColorStop(0,'#c27a38')
  inside.addColorStop(.55,'#824525')
  inside.addColorStop(1,'#38180b')
  ellipse(c,-1,43,57,37,inside,'#743719',2)
  rect(c,-10,-2,20,54,5,ring(c,35))
  ellipse(c,0,0,11,8,ring(c,12),'#683715',2)
  if(g.screen==='load')return
  for(let i=0;i<44*(1-g.turns/10);i++){
    const a=i*2.4+g.turns,r=Math.sqrt(i/44)
    bean(c,48*r*Math.cos(a),41+32*r*Math.sin(a),i+g.turns,4,.95)
  }
  c.save();c.scale(1,.78);c.rotate(g.turns*Math.PI*2)
  c.shadowColor='#41200566';c.shadowBlur=8;c.shadowOffsetY=10
  rect(c,-5,-11,119,22,9,ring(c,68))
  c.shadowColor='transparent'
  ellipse(c,0,0,18,18,ring(c,17),'#632e15',2)
  ellipse(c,0,0,10,10,ring(c,12),'#6c3c1a',1.5)
  c.translate(108,0);ellipse(c,0,0,23,24,blend(c,'#ffc480','#a05027','#4a180a',17),'#49200e',2)
  ellipse(c,-6,-10,7,4,'#fff2bc')
  c.restore()
  if(g.screen==='grind'){
    c.translate(0,40)
    c.beginPath();c.arc(0,0,127,-Math.PI/2,Math.PI*1.5)
    c.lineWidth=8;c.strokeStyle='#52261555';c.stroke()
    c.beginPath();c.arc(0,0,127,-Math.PI/2,Math.PI*(g.turns/5-.5))
    c.strokeStyle='#ffe78f';c.lineCap='round';c.stroke()
  }else{
    c.translate(69,182);c.rotate(-.42);c.scale(.94,.9)
    rect(c,-63,-37,126,96,6,'#78401d')
    rect(c,-63,-51,126,92,6,blend(c,'#ffe3a6','#bf7231','#713211',63))
    rect(c,-57,-44,114,79,3,'#492013')
    powder(c,1000,53,37,g.gear)
    rect(c,-62,39,125,32,4,blend(c,'#da914d','#9c4d22','#502418',80))
    ellipse(c,0,59,11,9,ring(c,11),'#572412',2)
  }
}
// The dry bed depends only on the setting. Cache the grain texture while pouring.
let bed:HTMLCanvasElement|undefined
let previousGear=0
function coffeeBed(c:Brush,gear:number){
  if(!bed||gear!==previousGear){
    previousGear=gear
    bed=document.createElement('canvas')
    bed.width=312;bed.height=272
    const b=bed.getContext('2d')!
    b.setTransform(2,0,0,2,156,136)
    powder(b,4400,71,61,gear)
  }
  c.drawImage(bed,-78,-68,156,136)
}
function brew(c:Brush,g:Session,point:number[]){
  if(g.screen==='paper')return
  c.translate(185,101)
  ellipse(c,0,0,86,78,blend(c,'#fffdeb','#f1cea0','#fff9e5',76),'#fff5d5',3)
  for(let i=0;i<38;i++){
    const a=i*2*Math.PI/38
    c.beginPath()
    c.moveTo(85*Math.cos(a),77*Math.sin(a))
    c.lineTo(30*Math.cos(a),27*Math.sin(a))
    c.strokeStyle=i%2?'#e7bb8770':'#fffae2aa'
    c.lineWidth=2.5;c.stroke()
  }
  if(g.screen==='grounds')return
  const wet=clamp(g.water/45,0,1)
  coffeeBed(c,g.gear)
  const remaining=g.step===7?clamp(1-g.seconds/dripTime(g.gear),0,1):1
  if(!wet)return
  c.globalAlpha=wet*(.55+.42*remaining)
  const level=Math.min(1,g.water/240)*remaining
  ellipse(c,0,0,70+level*10,61+level*10,blend(c,'#cd8645','#603019','#30170d',60),'#e8b465',1.8)
  for(let i=0;i<120;i++){
    const r=63*Math.sqrt(random(i+792)),a=random(i)*6.28+g.water*.003
    ellipse(c,r*Math.cos(a),r*.85*Math.sin(a),2+random(i)*3,2,'#b07235','#e8ac64',.8)
  }
  c.globalAlpha=1
  if(g.pouring){
    const [x,y]=point
    c.beginPath();c.moveTo(90,-36);c.quadraticCurveTo(x,-36,x,y)
    c.strokeStyle='#fffcdfbf';c.lineWidth=7;c.stroke()
    ellipse(c,x,y,11+Math.cos(g.time*.016)*5,8,'#fff4ce77','#fff1c9',1)
  }
  if(g.step===7&&remaining>0){
    const y=104+(g.time%750)/750*36
    ellipse(c,0,y,5,7,'#70290d','#ffcc80',1)
  }
}

export function draw(g:Session,x:number,roll:number,spots:boolean,point:number[]){
  const canvas=document.querySelector('canvas')
  const c=canvas?.getContext('2d')
  if(!c)return
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,420,360);c.save()
  if(canvas?.parentElement?.classList.contains('pan'))roast(c,g,x,roll,spots)
  else if(canvas?.parentElement?.classList.contains('mill'))mill(c,g)
  else brew(c,g,point)
  c.restore()
}
