// Run with node tests/moon-grid.cjs. Use silent stems and a constant pad
// to measure the first audible sample independently of browser/UI latency.
const assert = require('node:assert/strict')
let Player
global.sampleRate=44100
global.registerProcessor=(_,ctor)=>{Player=ctor}
global.AudioWorkletProcessor=class {port={postMessage(){}}}
require('../www/moon/player.js')
const silence=new Float32Array(1890000)
const shaker=new Float32Array(105840).fill(.8)
for(const bpm of [112,80,116,148]){
  const p=new Player(), send=data=>p.port.onmessage({data})
  send({tracks:Array(7).fill([silence,silence]),mix:Array(7).fill(1),bpm,key:0,start:0})
  send({sample:[shaker,shaker],index:4})
  send({pad:4})
  send({jump:24})
  const beatFrames=44100*60/bpm
  let start=-1,jump=-1,loops=0,prev=0,frames=0
  const out=[new Float32Array(128),new Float32Array(128)]
  while(frames<beatFrames*144){
    out[0].fill(0);out[1].fill(0)
    p.process([], [out])
    const idx=out[0].findIndex(v=>v>.1)
    if(start===-1 && idx>=0)start=frames+idx
    frames+=128
    if(jump<0 && p.pos>10*23625)jump=frames-(p.pos-24*23625)*112/bpm
    if(p.pos<prev)loops++
    prev=p.pos
    if(frames>beatFrames*4.1){
      const err=p.pads[4].age-(frames/beatFrames-1)%4
      assert(Math.min(Math.abs(err),Math.abs(Math.abs(err)-4))<.0001)
    }
  }
  assert(Math.abs(start-beatFrames)<=1.0001)
  assert(Math.abs(jump-4*beatFrames)<.001)
  assert.equal(loops,2)
  send({stop:true})
  assert(!p.running&&!p.pads[4].active)
  console.log(bpm+' BPM passed')
}
