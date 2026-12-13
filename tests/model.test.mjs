import test from 'node:test'
import assert from 'node:assert/strict'
import {judge,evaluate,taste} from '../src/flavour.ts'
import {Session,rotation} from '../src/session.ts'
import {recipes,dripTime,rules} from '../src/recipes.ts'
import {product} from '../src/sponsor.ts'
const [,br,id]=recipes
const ideal=[37,8,45,10,144,5,240,15]
test('FL-01 · 三产地理想配方',()=>{
  for(const r of recipes){
    const gear=r.grind[0], total=r.ratio*15
    const result=evaluate(r,[r.roast[0],gear,45,10,total*.6,5,total,dripTime(gear)],0)
    assert.equal(result.score,100)
    assert.equal(result.match,100)
    assert.deepEqual(result.raw,r.ref)
    assert.deepEqual(result.errors,[])
  }
})
test('RO-01 · 静止尾段、端点、自动出豆',()=>{
  const q=rules(br,8)[0]
  for(const t of [32,42])assert.equal(judge(q,t).factor,1)
  for(const t of [27,31.999,42.001,47])assert.equal(judge(q,t).factor,.7)
  const g=new Session()
  g.go('roast')
  for(const n of [8,14,17,20,23,26,29,32,35,38]){g.tick(1000*n);g.shake()}
  g.tick(40000);g.finishRoast()
  assert.equal(g.uneven,.2)
  const f=new Session()
  f.go('roast');f.tick(61000);f.finishRoast()
  assert.equal(f.record[0],60)
})
test('GR-01 · 锁档、中心与反转、长按辅助',()=>{
  assert.equal(rotation([1,0],[-1,0]),0)
  assert.equal(rotation([1,0],[0,1]),.25)
  const g=new Session()
  g.go('grind');g.rotate(-.5);g.adjust(1)
  assert.equal(g.gear,8)
  assert.equal(g.turns,0)
  g.assisting=true;g.tick(7500);g.release();g.tick(12000)
  assert.equal(g.turns,5)
  g.assisting=true;g.tick(19500)
  assert.equal(g.screen,'drawer')
})
test('BR-01/02 · 累计量、暂停及超量后的零追加',()=>{
  assert.deepEqual(evaluate(br,[37,8,60,10,144,5,240,15],0).rows.map(q=>q.factor),[1,1,.7,1,1,1,1,1])
  const g=new Session()
  g.go('brew');g.confirm();assert.equal(g.step,2)
  g.beginPour();g.tick(5000);g.release();g.paused=true;g.tick(15000);g.paused=false;g.tick(16000)
  assert.equal(g.weight,30)
  g.beginPour();g.tick(80000)
  assert.equal(g.weight,320)
  for(const i of [3,5,7]){
    g.confirm();assert.equal(g.step,i)
    if(i<7){g.confirm();assert.equal(g.step,i);g.beginPour()}
  }
  g.tick(105000);assert.equal(g.record[7],24)
  assert.equal(g.screen,'result')
})
test('BR-03 · 滴滤从实际档位计算',()=>{
  assert.deepEqual([4,8,10].map(dripTime),[18,15,12])
  for(const t of [13,18])assert.equal(judge(rules(br,8)[7],t).factor,1)
  assert.equal(evaluate(br,[...ideal.slice(0,7),24],0).E,0)
})
test('FL-02/03 · 越界优先于称号，先判定再封顶',()=>{
  const result=evaluate(br,[51,...ideal.slice(1)],0)
  assert.deepEqual(result.values.map(Math.round),[19,65,67,74,51])
  assert.equal(result.title,'苦度偏高')
  const bitter=taste(br,[40,80,66,65,75])
  assert.equal(bitter.match,94.8);assert.equal(bitter.title,'苦度偏高')
  assert.equal(taste(br,[40,80,65,65,75]).errors.length,0)
  for(const n of [115,116])assert.equal(taste(id,[20,50,65,n,75]).flags[3],n===116)
  assert.equal(taste(id,[45,50,100,120,75]).errors.length,3)
})
test('FL-04 · 风味抵消保留操作扣分',()=>{
  const result=evaluate(br,[37,6,45,10,144,5,240,12.4],0)
  assert.ok(Math.abs(result.E)<1e-9);assert.ok(result.score<100)
})
test('LINK-01 · 拒绝错配、无效和下架商品',()=>{
  const p={id:'br',name:'test',url:'https://example.com/coffee?code=42',inStock:true}
  const get=item=>product('br',{br:item},['example.com'])
  assert.equal(get(p).url,p.url)
  for(const change of [{id:'et'},{url:'http://example.com'},{url:''},{url:'https://example.com.abc'},{inStock:false}]) assert.equal(get({...p,...change}),undefined)
  assert.equal(product('br'),undefined)
})
test('TIME-01 · 30 和 60 FPS 注水一致',()=>{
  for(const fps of [30,60]){
    const g=new Session();g.go('brew');g.beginPour()
    for(let i=0;i<=fps*8;i++)g.tick(i*1000/fps)
    assert.equal(g.weight,48)
  }
})
for (const r of recipes) test('FLOW-01 · '+r.name+' 完整操作与风味',()=>{
  const g=new Session()
  g.go('select')
  g.bean=structuredClone(r)
  let now=0
  const advance=ms=>{now+=ms;g.tick(now)}
  g.go('ready');g.go('roast')
  for(let i=0;i<r.roast[0]/2;i++){
    advance(2000);g.shake()
  }
  g.finishRoast()
  assert.equal(g.uneven,0)
  assert.equal(g.screen,'out')
  g.go('load');g.go('grind')
  g.adjust(r.grind[0]-8)
  for(let i=0;i<40;i++)g.rotate(rotation([1,0],[0,1]))
  assert.equal(g.screen,'drawer')
  for(const screen of ['paper','grounds','tare','brew'])g.go(screen)
  g.beginPour();advance(5000);g.release()
  g.paused=true;advance(27000);g.paused=false
  g.beginPour();advance(2500);g.release();g.confirm()
  advance(10000)
  g.beginPour();advance((9*r.ratio-45)*100);g.release();g.confirm()
  advance(5000)
  g.beginPour();advance(6*r.ratio*100);g.release();g.confirm()
  advance(dripTime(g.gear)*1000);g.confirm()
  assert.equal(g.screen,'result')
  assert.deepEqual(g.record,[r.roast[0],r.grind[0],45,10,r.ratio*9,5,r.ratio*15,dripTime(g.gear)])
  const result=evaluate(g.bean,g.record,g.uneven)
  assert.equal(result.score,100);assert.equal(result.title,'工坊招牌')
})
test('BR-02 · 每段可提前确认，过量可零追加',()=>{
  const g=new Session()
  g.bean=structuredClone(br)
  g.go('brew');g.beginPour();g.tick(24000);g.release();g.confirm()
  g.tick(33000);g.beginPour();g.release();g.confirm()
  assert.equal(g.record[4],144)
  g.beginPour();g.release();g.confirm()
  assert.equal(g.step,6)
  g.beginPour();g.tick(33050);g.release();g.confirm()
  assert.equal(g.record[6],145)
})
test('所有绿区和轻微边界包含端点',()=>{
  for(const r of recipes)for(const q of rules(r,8)){
    for(const x of [q.lo,q.hi])assert.equal(judge(q,x).factor,1)
    for(const x of [q.lo-q.a,q.hi+q.b])assert.equal(judge(q,x).factor,.7)
    for(const x of [q.lo-q.a-.001,q.hi+q.b+.001])assert.equal(judge(q,x).factor,.3)
  }
})
