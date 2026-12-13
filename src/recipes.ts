export interface Recipe {
  id:string
  name:string
  region:string
  process:string
  notes:string[]
  roast:[number,number]
  grind:[number,number]
  ratio:number
  ref:number[]
  limits?:(number|null)[]
}
export const recipes:Recipe[]=[
  {id:'et',name:'埃塞俄比亚',region:'耶加雪菲',process:'水洗',notes:['茉莉','柑橘','红茶'],roast:[24,32],grind:[4,6],ratio:17,ref:[85,65,20,35,90]},
  {id:'br',name:'巴西',region:'米纳斯吉拉斯',process:'日晒',notes:['坚果','巧克力','焦糖'],roast:[32,42],grind:[7,9],ratio:16,ref:[40,80,40,65,75]},
  {id:'id',name:'印度尼西亚',region:'苏门答腊',process:'湿刨',notes:['香料','草本','黑巧'],roast:[42,52],grind:[10,12],ratio:15,ref:[20,50,65,90,75]}
]
export const axes=['酸度','甜感','苦度','醇厚度','香气']
export const stages=['选豆','烘焙','研磨','冲泡','品鉴']
export const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v))
export const dripTime=(gear:number)=>[22,18,15,12,10][Math.floor((gear-1)/3)]
export const roastTimes=[0,8,16,24,32,42,52,57]
export const roastNames=['生豆','转黄','褐变','浅烘','中烘','中深烘','深烘','焦化']
export type Rule=ReturnType<typeof rule>
function rule(name:string,unit:string,[lo,hi]:number[],max:number,a:number,b:number,left:number,right=left){
  return {name,unit,lo,hi,max,a,b,left,right}
}
export function rules(r:Recipe,gear:number){
  const total=r.ratio*15, first=total*.6, drip=dripTime(gear)
  return [
    rule('烘焙','秒',r.roast,60,5,5,15),
    rule('研磨','档',r.grind,15,2,2,5),
    rule('闷蒸注水','g',[40,50],90,10,15,30),
    rule('闷蒸等待','秒',[8,12],20,3,4,8),
    rule('第一次注水','g',[first-10,first+10],first+50,20,20,50),
    rule('注水间隔','秒',[4,7],15,2,3,4,6),
    rule('第二次注水','g',[total-10,total+10],320,25,25,50),
    rule('移除滤杯','秒',[drip-2,drip+3],drip+9,4,5,8,10)
  ]
}
