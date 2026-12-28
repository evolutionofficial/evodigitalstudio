// All launch decisions are made on the audio thread, including while the tab is hidden.
// The seven stems share a beat-aligned, 20-bar source at 112 BPM.
const framesPerBeat = sampleRate * 60 / 112
const loopFrames = 80 * framesPerBeat
const beatsPerPad = [32, 8, 36, 0, 4, 4, 0, 12]
class MoonPlayer extends AudioWorkletProcessor {
  constructor() {
    super()
    this.hop = Math.round(sampleRate * .024)
    this.levels = new Float32Array(7)
    this.gains = new Float32Array(7).fill(1)
    this.rate = this.pitch = 1
    this.pos = 0
    this.running = false
    this.jump = null
    this.fade = 1
    this.pads = Array.from({length:8},()=>({active:false, armed:false, age:0}))
    this.port.onmessage = ({data}) => {
      if (data.tracks) this.tracks = data.tracks
      if (data.mix) this.mix = data.mix
      if (data.bpm) this.rate = data.bpm / 112
      if (data.key != null) this.pitch = 2 ** (data.key / 12)
      if (data.stop) {
        this.running = false
        this.jump = null
        this.pads.forEach(p=>{p.active=p.armed=false})
        this.report()
      }
      if (data.start != null) {
        this.seek(data.start * framesPerBeat)
        this.running = true
        this.pads.forEach(p=>{if(p.active)p.age=0})
        this.report()
      }
      if (data.jump != null && this.running) {
        this.jump = this.jump === data.jump ? null : data.jump
        this.report()
      }
      if (data.sample) this.pads[data.index].sample = data.sample
      if (data.pad != null) {
        const p = this.pads[data.pad]
        if (!p.sample) return
        if (this.running) p.armed = !p.armed
        else this.trigger(p)
        this.report()
      }
    }
  }

  trigger(p) {
    p.armed=false
    p.active=!p.active
    p.age=0
  }

  report() {
    this.port.postMessage({
      beat:this.pos/framesPerBeat, levels:this.levels, jump:this.jump,
      pads:this.pads.map(p=>(p.active?1:0)+(p.armed?2:0))
    })
    this.levels.fill(0)
  }

  seek(frame) {
    this.pos = this.read = this.prev = frame
    this.phase = 0
    this.jump = null
    this.fade = 0
  }
  // Align the overlap to a nearby matching waveform to reduce phasing.
  align() {
    const base = Math.floor(this.pos), old = Math.floor(this.prev)
    if (this.rate === this.pitch || base < 500 || base + 1800 >= this.tracks[0][0].length)
      return this.pos
    let best = Infinity, offset = 0
    const ref = this.tracks[this.pos < sampleRate * 12 ? 4 : 0][0]
    for (let d = -480; d <= 480; d += 4) {
      let cost = Math.abs(d) * 1e-7
      for (let j = 0; j < 1100; j += 23) {
        const delta = ref[old+j] - ref[base+d+j]
        cost += delta * delta
        if (cost >= best) break
      }
      if (cost < best) { best = cost; offset = d }
    }
    return this.pos + offset
  }


  process(_, [out]) {
    if (!this.running && !this.pads.some(p=>p.active)) return true
    const length = this.tracks?.[0][0].length || 0
    const step = this.rate / framesPerBeat
    for (let n=0; n<out[0].length; n++) {
      if (this.running) {
        const remaining = 4 * framesPerBeat - this.pos % (4 * framesPerBeat)
        const ramp = this.jump == null ? 1 : Math.min(1,remaining / (this.rate*160))
        this.fade = Math.min(1,this.fade + 1/120)
        const volume = ramp * this.fade
        if (this.phase === this.hop) {
          this.prev = this.read
          this.read = this.align()
          this.phase = 0
          this.report()
        }
        const f = this.phase++ / this.hop
        const a = Math.floor(this.prev), b = Math.floor(this.read)
        const u = this.prev-a, v = this.read-b
        for (let i=0; i<7; i++) {
          this.gains[i] += (this.mix[i]-this.gains[i]) * .01
          if(this.gains[i]<1e-7)this.gains[i]=0
          for (let c=0; c<2; c++) {
            const x = this.tracks[i][c]
            const left = a+1<length ? x[a]*(1-u)+x[a+1]*u : 0
            const right = b+1<length ? x[b]*(1-v)+x[b+1]*v : 0
            // Keep drum attacks on the same clock as the percussion pads.
            const index = Math.min(length-1,Math.floor(this.pos))
            const value = i===2 ? x[index]+((x[index+1]??x[0])-x[index])*(this.pos-index) : left+(right-left)*f
            const y = value*this.gains[i]*volume
            this.levels[i] = Math.max(this.levels[i],Math.abs(y))
            out[c][n] += y
          }
        }
        this.prev += this.pitch
        this.read += this.pitch
      }

      for(let i=0;i<8;i++){
        const pad=this.pads[i]
        if(!pad.active)continue
        const size=pad.sample[0].length, beats=beatsPerPad[i]
        const idx=beats ? pad.age*size/beats : pad.age
        const a=Math.floor(idx), w=idx-a
        for(let c=0;c<2;c++){
          const x=pad.sample[c]
          out[c][n]+=(x[a]*(1-w)+x[(a+1)%size]*w)*(i===4?.68:.42)
        }
        pad.age+=beats ? step : 1
        if(pad.age+1e-10 >= (beats || size)){
          if(i===4)pad.age=Math.max(0,pad.age-beats)
          else { pad.active=false; this.report() }
        }
      }
      if (!this.running) continue
      const previousBeat=Math.floor(this.pos/framesPerBeat)
      this.pos+=this.rate
      const nextBeat=Math.floor(this.pos/framesPerBeat)
      if (nextBeat!==previousBeat) {
        if(nextBeat%4===0 && (this.jump!=null || this.pos>=loopFrames)){
          const overshoot=this.pos-nextBeat*framesPerBeat
          this.seek((this.jump??0)*framesPerBeat+overshoot)
        }
        for(const p of this.pads)if(p.armed)this.trigger(p)
        this.report()
      }
    }
    return true
  }
}
registerProcessor('moon-player', MoonPlayer)
