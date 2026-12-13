let ctx:AudioContext|undefined
export let muted=false
try{muted=localStorage.getItem('cafe-muted')==='yes'}catch{}
export function toggle(){
  muted=!muted
  try{localStorage.setItem('cafe-muted',muted?'yes':'no')}catch{}
  if(muted)void ctx?.suspend()
  else{initAudio();chime(660)}
}
export function initAudio(){
  if(muted||!window.AudioContext)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')void ctx.resume()
}
export function chime(hz=460,length=.12,delay=0){
  if(!ctx||muted)return
  const t=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator()
  o.type='sine'
  o.frequency.value=hz
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(.075,t+.009)
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t+length)
}
export function notify(){
  chime(783,.32)
  chime(1046,.46,.115)
}
export function texture(kind:'beans'|'water'|'crack'|'mill'){
  if(!ctx||muted)return
  const length={beans:.14,crack:.045,water:.29,mill:.16}[kind]
  const buffer=ctx.createBuffer(1,ctx.sampleRate*length,ctx.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length)*(kind==='water'?.065:.24)
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  f.type='bandpass'
  f.frequency.value={beans:3700,crack:2200,water:1600,mill:710}[kind]*(.8+Math.random()*.4)
  s.buffer=buffer
  s.connect(f).connect(ctx.destination)
  s.start()
}
