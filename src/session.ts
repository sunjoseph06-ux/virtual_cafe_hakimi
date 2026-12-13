import {clamp,dripTime,recipes,rules,type Recipe} from './recipes.ts'
export type Screen='home'|'select'|'ready'|'roast'|'out'|'load'|'grind'|'drawer'|'paper'|'grounds'|'tare'|'brew'|'result'
export const excess=(seconds:number)=>Math.max(seconds-3,0)
export function rotation(a:number[],b:number[]){
  const [x,y]=a,[u,v]=b
  const dx=u-x,dy=v-y
  const t=clamp(-(x*dx+y*dy)/(dx*dx+dy*dy||1),0,1)
  if(Math.hypot(x+t*dx,y+t*dy)<.2)return 0
  return Math.atan2(x*v-y*u,x*u+y*v)/(2*Math.PI)
}
export class Session {
  screen:Screen='home'
  bean:Recipe=structuredClone(recipes[0])
  record:number[]=[]
  time=0
  lastShake=0
  still=0
  gear=8
  locked=false
  turns=0
  assisting=false
  pouring=false
  water=0
  step=2
  added=false
  paused=false
  private last=0
  private flowStart=0
  private baseWater=0
  get targets(){return rules(this.bean,this.gear)}
  get rule(){return this.targets[this.step]}
  get weight(){return Math.round(this.water)}
  get canConfirm(){return this.step===2?this.weight>=1:this.added||this.weight>=(this.rule.lo+this.rule.hi)/2}
  get uneven(){return this.record[0]?clamp(this.still/this.record[0],0,1):0}
  get seconds(){return Math.floor(this.time)/1000}
  get idle(){return this.seconds-this.lastShake}
  go(screen:Screen){
    this.screen=screen
    this.time=0
    this.pouring=this.assisting=false
  }
  tick(now:number){
    const ms=Math.max(0,now-this.last)
    this.last=now
    if(this.paused)return
    this.time+=ms
    if(this.screen==='roast'&&this.time>=60000)this.finishRoast()
    if(this.screen==='grind'&&this.assisting)this.rotate(ms/1500)
    if(this.screen!=='brew')return
    if(this.step===7&&this.seconds>=dripTime(this.gear)+9)this.confirm()
    if(this.pouring){
      this.added ||= ms>0
      this.water=Math.min(320,this.baseWater+(now-this.flowStart)*(this.step===2?6:10)/1000)
      if(this.water>=320)this.pouring=false
    }
  }
  shake(){
    this.still+=excess(this.idle)
    this.lastShake=this.seconds
  }
  finishRoast(){
    if(this.screen!=='roast')return
    this.time=Math.min(60000,this.time)
    this.shake()
    this.record[0]=this.seconds
    this.go('out')
  }
  adjust(by:number){
    if(!this.locked)this.gear=clamp(this.gear+by,1,15)
  }
  rotate(by:number){
    if(!by||this.screen!=='grind')return
    this.locked=true
    this.turns=clamp(this.turns+by,0,10)
    if(this.turns>=10-1e-9){
      this.turns=10
      this.record[1]=this.gear
      this.go('drawer')
    }
  }
  release(){
    this.assisting=this.pouring=false
  }
  beginPour(){
    if(this.screen!=='brew'||this.step===7||this.paused)return
    if(this.step%2){
      this.record[this.step++]=this.seconds
      this.time=0
    }
    this.flowStart=this.last
    this.baseWater=this.water
    this.pouring=this.water<320
  }
  confirm(){
    if(this.screen!=='brew')return
    if(this.step===7){
      this.record[7]=Math.min(this.seconds,dripTime(this.gear)+9)
      this.go('result')
    }else if(this.step%2===0&&this.canConfirm){
      this.record[this.step++]=this.weight
      this.pouring=this.added=false
      this.time=0
    }
  }
}
