import {axes,clamp,rules,type Recipe,type Rule} from './recipes.ts'
export function judge(q:Rule,x:number){
  const diff=x<q.lo?x-q.lo:x>q.hi?x-q.hi:0
  const slight=diff>=-q.a && diff<=q.b
  const factor=diff===0?1:slight?.7:.3
  const deviation=clamp(diff/(diff<0?q.left:q.right),-1,1)
  const label=diff===0?'理想':(slight?'略':'明显偏')+(diff<0?'低':'高')
  return {diff,deviation,label,factor}
}
export function taste(r:Recipe,raw:number[]){
  const values=raw.map(v=>clamp(v,0,100))
  const tolerance=r.limits??[20,null,25,25,null]
  const flags=raw.map((v,i)=>tolerance[i]!=null && v>r.ref[i]+tolerance[i]!)
  const errors=axes.filter((_,i)=>flags[i])
  const match=100-values.reduce((sum,v,i)=>sum+Math.abs(v-r.ref[i]),0)/5
  const [a,s,b,m,f]=values
  const title=errors.length>1?'多项风味偏高':errors.length?errors[0]+'偏高':
    match>=95?'工坊招牌':a>=75 && f>=75?'花果晨曦':s>=75 && b<=45?'焦糖午后':
    m>=80 && b>=65?'午夜浓醇':m<=35 && f>=65?'清风浅饮':'我的特调'
  return {raw,values,match,title,flags,errors,tolerance}
}
export function evaluate(r:Recipe,record:number[],uneven:number){
  const rows=rules(r,record[1]).map((q,i)=>({...q,x:record[i],...judge(q,record[i])}))
  const [R,G,W,T,P,I,water,Dr]=rows.map(v=>v.deviation)
  const E=clamp(-.45*G+.1*W+.1*T+.05*P+.1*I+.2*Math.min(Dr,0),-1,1)
  const C=-water
  const offsets=[
    [20,-30,-15,-20,-30],[-35,-25,45,15,-40],[0,-20,25,-5,-30],
    [30,-35,-15,-25,-20],[-20,-30,40,5,-20]
  ]
  const weights=[Math.max(-R,0),Math.max(R,0),uneven,Math.max(-E,0),Math.max(E,0)]
  const raw=r.ref.map((v,i)=>weights.reduce((sum,w,j)=>sum+w*offsets[j][i],v)*(1+C*[.25,.20,.30,.45,.15][i]))
  const summary=taste(r,raw)
  const score=rows.reduce((sum,q,i)=>sum+q.factor*[25,15,5,7.5,7.5,5,15,10][i],10*(1-uneven))
  const misses=rows.filter(q=>q.diff!==0).sort((a,b)=>Math.abs(b.deviation)-Math.abs(a.deviation))
  const main=misses[0]
  const intro=summary.errors.length?'这杯的'+summary.errors.join('、')+'超出了推荐范围。':''
  let detail='烘焙 '+format(rows[0].x,rows[0])+'，注水 '+record[6]+' g，每一步都落在绿区，'+r.notes[0]+'的香气刚刚好！'
  if(record[6]<r.ratio*7.5){
    detail='这杯只注入了 '+record[6]+' g 水，远低于推荐的 '+r.ratio*15+' g。下一杯可以多注些水，让口感更平衡。'
  }else if(uneven>Math.abs(main?.deviation??0)){
    detail='烘焙时有些豆子受热不均，下次试试每隔两秒轻轻摇一次手网。'
  }else if(main){
    const high=main.diff>0
    const tips=['下次可以'+(high?'早点出豆，减少焦苦味。':'再烘一会儿，提升甜感。'),
      '下次试试调'+(high?'细一点，增加萃取。':'粗一点，减少萃取。'),
      '闷蒸时试着把注水量控制在 45 g 左右。','下一杯可以等到第 10 秒再注水。',
      '下次第一注留意秤上的累计水量。','两次注水之间间隔 5 秒左右就好。',
      high?'水多会冲淡口感，试试少加些水。':'水少会让口感更浓，试试多加些水。',
      high?'晚取只影响操作分，风味不受影响。':'让水再多滴一会儿，风味会更充分。']
    const actions=['这次烘了','研磨选了','闷蒸注入','闷蒸等了','第一注累计','两注间隔','最终注水','移杯时已滴滤']
    detail=actions[rows.indexOf(main)]+' '+format(main.x,main)+'，'+tips[rows.indexOf(main)]
    if(G && Dr<0 && Math.abs(E)<.001)detail+='这次研磨与提前移杯的影响恰好抵消了。'
  }
  return {...summary,score,rows,uneven,E,C,comment:intro+detail}
}
export function format(x:number,q:Rule){
  // Keep the visible side of a boundary consistent with the millisecond verdict.
  let n=Number(x.toFixed(1))
  if(q.unit==='秒' && judge(q,x).label!==judge(q,n).label)n=Math.round(x*1000)/1000
  return n+' '+q.unit
}
export type Result=ReturnType<typeof evaluate>
