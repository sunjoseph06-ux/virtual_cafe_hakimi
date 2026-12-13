import {axes,type Recipe} from './recipes.ts'
import {evaluate,format,type Result} from './flavour.ts'
import {button,header} from './views.ts'
import {icon} from './icons.ts'
import {art,img} from './tools.ts'
import {product} from './sponsor.ts'
import type {Session} from './session.ts'
import QRCode from 'qrcode'

const at=(i:number,r:number)=>[165+r*Math.sin(i*2*Math.PI/5),136-r*Math.cos(i*2*Math.PI/5)]
function radar(r:Recipe,f:Result){
  const points=(values:number[])=>values.map((v,i)=>at(i,v).join(',')).join(' ')
  const layer=(v:number[],ref:boolean)=>`<g stroke="${ref?'#643e2d':'#ef7829'}">
   <polygon points="${points(v)}" fill="${ref?'none':'#ff9c4040'}" stroke-width="${ref?2:3}" ${ref?'stroke-dasharray="5 4"':''}/>
   ${v.map((n,i)=>{const [x,y]=at(i,n);return `<circle cx="${x}" cy="${y}" r="${ref?6:4}" fill="${ref?'#fff7ea':'#ef7829'}" stroke-width="2"/>`}).join('')}</g>`
  return `<svg class="radar" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 267" role="img" aria-label="本次和推荐的风味对比">
    <g fill="none" stroke="#dfc9ad">${[20,40,60,80,100].map(n=>'<polygon points="'+points(axes.map(()=>n))+'"/>').join('')}
    ${axes.map((_,i)=>'<path d="M165 136 L'+at(i,100).join(' ')+'"/>').join('')}</g>
    ${layer(r.ref,true)}<g class="shape">${layer(f.values,false)}</g>
    ${axes.map((axis,i)=>{
      const [x,y]=at(i,125),[u,v]=at(i,f.values[i])
      return `<text x="${x}" y="${y+6}" font-size="14" font-weight="bold" text-anchor="middle" fill="${f.flags[i]?'#ac371c':'#513220'}">${axis}</text>`+
        (f.flags[i]?`<circle cx="${u}" cy="${v}" r="9" fill="#bc451f"/><text x="${u}" y="${v+5}" text-anchor="middle" font-weight="bold" fill="white">!</text>`:'')
    }).join('')}</svg>`
}
export function result(g:Session){
  const r=g.bean,f=evaluate(r,g.record,g.uneven)
  const item=product(r.id)
  const flags=f.flags.map((flag,i)=>flag?`${axes[i]}偏高（原始 ${+f.raw[i].toFixed(2)}，上限 ${r.ref[i]+f.tolerance[i]!}）`:'').filter(Boolean)
  const shop=item?`<div class="report shop"><h3></h3><canvas id="qr"></canvas><a class="primary" rel="sponsored noopener" target="_blank">查看商品</a><p class="note">推广合作 · 通过此链接购买，我们可能获得佣金</p></div>`:''
  return header(4)+`<article>
  <div class="finalArt">${img('finish')}<div><small>${r.name} · ${r.region}</small><h1>${f.title}</h1></div></div>
  <div class="report">
  <p class="comment">${f.comment}</p>
  <div class="scores"><div>风味匹配度<b>${Math.round(f.match)}</b></div><div>操作分<b>${Math.round(f.score)}</b></div></div>
  <h2>风味对比</h2>
  <div class="legend"><b>● 本次</b>　○ 推荐</div>
  <div class="analysis">${radar(r,f)}
   <div class="values">${axes.map((s,i)=>`<div>${s}<b>${Math.round(f.values[i])}</b> / ${r.ref[i]}</div>`).join('')}</div>
  </div>
  ${f.match===100?'<strong class="perfect">与推荐风味一致</strong>':''}
  ${flags.length?'<p class="warning">'+flags.join('<br>')+'</p>':''}
  <h2>制作记录</h2>
  <div class="history"><div><b>步骤</b><b>本次</b><b>推荐</b><b>判定</b></div>
  ${f.rows.map(row=>`<div><span>${row.name}</span><span>${format(row.x,row)}</span><span>${row.lo}–${row.hi}</span><b class="${row.diff?'warning':'perfect'}">${row.label}</b></div>`).join('')}</div>
  <p class="note">烘焙均匀度 ${Math.round((1-g.uneven)*100)}%　·　注水量按累计克数记录</p>
  <p class="note">本次风味为模拟结果，不代表实际商品风味。</p></div>
  ${shop}
  <div class="report endActions">${button('save',icon('save')+'保存品鉴卡')}${button('again','再做一杯','secondary')}<p role="status"></p></div>
  </article>`
}
export function attachShop(id:string){
  const item=product(id)
  if(!item)return
  const shop=document.querySelector('.shop')!
  shop.querySelector('h3')!.textContent=item.name
  shop.querySelector('a')!.href=item.url
  QRCode.toCanvas(shop.querySelector('canvas'),item.url,{width:160}).catch(()=>shop.querySelector('canvas')?.remove())
}
async function load(src:string){
  const image=new Image()
  image.src=src
  await image.decode()
  return image
}
export async function save(g:Session){
  const r=g.bean,f=evaluate(r,g.record,g.uneven)
  const c=document.createElement('canvas')
  c.width=1080;c.height=1690
  const ctx=c.getContext('2d')!
  const plot=radar(r,f)
  const [cup,chart]=await Promise.all([load(art('cup')),load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(plot))])
  ctx.fillStyle='#fff6e7';ctx.fillRect(0,0,c.width,c.height)
  ctx.strokeStyle='#ca8b50';ctx.lineWidth=4;ctx.strokeRect(32,32,1016,1626)
  function write(line:string,y:number,size=36,color='#4a2e20'){
    ctx.font='bold '+size+'px sans-serif'
    ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(line,540,y,960)
  }
  write('HAKIMI  ·  虚拟咖啡工坊   /   品鉴卡',108,34,'#a65428')
  write(f.title,204,74)
  ctx.drawImage(cup,370,221,340,340)
  write(r.name+' · '+r.region+' · '+r.process+'     '+r.notes.join(' / '),594,38)
  write('15 g   ·   V60   ·   93°C   ·   1 ∶ '+r.ratio+'   ·   '+[45,9*r.ratio,15*r.ratio].join(' / ')+' g',655,31)
  write('推荐烘焙 '+r.roast.join('–')+' 秒    ·    研磨 '+r.grind.join('–')+' 档',702,30)
  write('风味匹配度 '+Math.round(f.match)+'    ·    操作分 '+Math.round(f.score),778,42,'#b4471c')
  ctx.drawImage(chart,220,803,640,518)
  write('● 本次 / ○ 推荐     '+axes.map((a,i)=>a+' '+Math.round(f.values[i])+'/'+r.ref[i]).join('    '),1350,28)
  let line='',y=1437
  ctx.font='bold 32px sans-serif'
  for(const ch of f.comment){
    if(ctx.measureText(line+ch).width>920){write(line,y,32);line='';y+=45}
    line+=ch
  }
  write(line,y,32)
  write('仅供娱乐模拟  ·  不代表实际商品风味',1613,26,'#8f674d')
  const a=document.createElement('a')
  a.href=c.toDataURL('image/png')
  a.download='HAKIMI-'+r.name+'-'+f.title+'.png'
  a.click()
  return a.href
}
