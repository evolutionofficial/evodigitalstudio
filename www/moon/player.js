// One clock and one overlap window for all seven stereo tracks.
// Source position follows tempo. Within each grain, interpolation follows pitch.
class MoonPlayer extends AudioWorkletProcessor {
  constructor() {
    super()
    this.hop = Math.round(sampleRate * .038)
    this.levels = new Float32Array(7)
    this.gains = new Float32Array(7).fill(1)
    this.port.onmessage = ({data}) => {
      if (data.tracks) this.tracks = data.tracks
      if (data.mix) this.mix = data.mix
      if (data.bpm) this.rate = data.bpm / 112
      if (data.key != null) this.pitch = 2 ** (data.key / 12)
      if (data.stop) this.running = false
      if (data.start != null) {
        this.pos = this.read = this.prev = data.start * sampleRate
        this.phase = 0
        this.running = true
      }
    }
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
    if (!this.running) return true
    const length = this.tracks[0][0].length
    for (let n = 0; n < out[0].length; n++) {
      if (this.pos >= length) {
        this.running = false
        this.port.postMessage({end:true})
        break
      }
      if (this.phase === this.hop) {
        this.prev = this.read
        this.read = this.align()
        this.phase = 0
        this.port.postMessage({seconds:this.pos/sampleRate, levels:this.levels})
        this.levels.fill(0)
      }
      const f = this.phase++ / this.hop
      const a = Math.floor(this.prev), b = Math.floor(this.read)
      const u = this.prev-a, v = this.read-b
      for (let i=0; i<7; i++) {
        this.gains[i] += (this.mix[i]-this.gains[i]) * .01
        for (let c=0; c<2; c++) {
          const x = this.tracks[i][c]
          const left = a+1<length ? x[a]*(1-u)+x[a+1]*u : 0
          const right = b+1<length ? x[b]*(1-v)+x[b+1]*v : 0
          const y = (left+(right-left)*f)*this.gains[i]
          this.levels[i] = Math.max(this.levels[i],Math.abs(y))
          out[c][n] += y
        }
      }
      this.pos += this.rate
      this.prev += this.pitch
      this.read += this.pitch
    }
    return true
  }
}
registerProcessor('moon-player', MoonPlayer)
