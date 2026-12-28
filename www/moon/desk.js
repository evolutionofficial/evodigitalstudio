let playing=false, beat=0, bpm=112, key=0, sec=0, queued=null, kick=0, flash=0, flashCol='111,178,255', last=0;
let padStop=0, ctx, master, player, pending, generation=0, level=Array(7).fill(0);
const starts=[0,16,24,48,56], mute=Array(7).fill(false), solo=Array(7).fill(false);
const audible=i=>!mute[i]&&(!solo.some(Boolean)||solo[i]);
const statusText=(id,en)=>$('#state').textContent=document.documentElement.lang==='en'?en:id;
const sounds=new Map(), pads=new Map();
function context(){
  if(!ctx){
    ctx=new AudioContext({sampleRate:44100});
    master=ctx.createGain();
    master.gain.value=.84;
    const limiter=ctx.createDynamicsCompressor(); limiter.threshold.value=-2; limiter.knee.value=0; limiter.ratio.value=16; limiter.attack.value=.002; limiter.release.value=.12; master.connect(limiter).connect(ctx.destination);
  }
  return ctx.resume();
}
async function decode(i){
  const res=await fetch('/moon/'+i+'.mp3');
  if(!res.ok)throw Error('Audio '+res.status);
  return ctx.decodeAudioData(await res.arrayBuffer());
}
async function loadSong(){
  await ctx.audioWorklet.addModule('/moon/player.js');
  const tracks=await Promise.all(Array.from({length:7}).map(async(_,i)=>{
    const buf=await decode(i);
    return [buf.getChannelData(0),buf.getChannelData(1)];
  }));
  player=new AudioWorkletNode(ctx,'moon-player',{outputChannelCount:[2]});
  player.connect(master);
  player.port.postMessage({tracks},tracks.flat().map(x=>x.buffer));
  player.port.onmessage=({data})=>{
    if(!playing)return;
    if(data.end){stop();return}
    beat=data.seconds*112/60;
    sec=starts.findLastIndex(v=>beat>=v);
    level=data.levels;
    kick=Math.min(.85,level[2]*1.5);
  };
}
function apply(){
  const mix=$$('.strip').map((el,i)=>{
    el.classList.toggle('off',!audible(i));
    return audible(i)?1:0;
  });
  player?.port.postMessage({mix,bpm,key});
}
function stop(){
  padStop++;generation++;playing=false;beat=sec=0;queued=null;
  player?.port.postMessage({stop:true});
  pads.forEach(source=>source.stop());
  document.body.classList.remove('playing');
  statusText('Siap','Ready');
}
async function play(from=0){
  const token=++generation;
  playing=true;
  document.body.classList.add('playing');
  statusText('Memuat audio…','Loading audio…');
  try{
    await context();
    await (pending??=loadSong());
    if(token!==generation)return;
    apply();
    player.port.postMessage({start:from*60/112});
    statusText('Diputar','Playing');
  }catch(err){
    pending=null;stop();statusText('Audio gagal dimuat. Coba lagi.','Audio failed to load. Retry.');
    console.error(err);
  }
}
function toggle(){if(playing)stop();else play()}
const COL=['255,79,147','47,123,246','212,75,224','227,194,41','47,181,124','255,122,46','34,196,196','255,255,255'];
async function pad(n){
  const button=$$('.pads button')[n];
  if(pads.has(n)){pads.get(n).stop();return}
  if(button.disabled)return;
  button.disabled=true;
  const token=padStop;
  try{
    await context();
    if(!sounds.has(n))sounds.set(n,await decode(7+n));
    if(token!==padStop)return;
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=sounds.get(n); gain.gain.value=.42;
    src.connect(gain).connect(master);
    pads.set(n,src);
    src.onended=()=>{pads.delete(n);button.classList.remove('hit')};
    src.start(ctx.currentTime+(playing?((1-beat%1)%1)*60/bpm:0));
    flash=.55;flashCol=COL[n];button.classList.add('hit');
  }catch{statusText('Pad gagal dimuat','Pad failed to load')}
  finally{button.disabled=false}
}
function meterLevel(i){return playing&&audible(i)?Math.min(1,Math.sqrt(level[i]*1.6)):.02}
$$('[data-play]').forEach(b=>b.onclick=()=>{
  if(b.matches('.go'))$('#play').scrollIntoView({behavior:calm?'instant':'smooth'});
  toggle();
});
$$('.secs button').forEach(b=>b.onclick=()=>play(starts[+b.dataset.s]));
$('#scope').onclick=e=>play(80.03*e.offsetX/e.currentTarget.clientWidth);
$$('.strip').forEach((el,i)=>{
  for(const [selector,values] of [['.m',mute],['.s',solo]]){
    el.querySelector(selector).onclick=e=>{
      values[i]=!values[i];e.currentTarget.setAttribute('aria-pressed',values[i]);apply();
    };
  }
});
$$('.pads button').forEach(b=>b.onclick=()=>pad(+b.dataset.p));
function update(){
  $('#bpm').textContent=bpm;
  $('#key').textContent=(key>0?'+':'')+key;
  apply();
}
$$('[data-t]').forEach(b=>b.onclick=()=>{bpm=Math.min(148,Math.max(80,bpm+ +b.dataset.t));update()});
$$('[data-k]').forEach(b=>b.onclick=()=>{key=Math.min(7,Math.max(-7,key+ +b.dataset.k));update()});
$('#resetMix').onclick=()=>{
  bpm=112;key=0;mute.fill(false);solo.fill(false);
  $$('.ms button').forEach(b=>b.setAttribute('aria-pressed','false'));update();
};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]')||e.repeat)return;
  if(/^[1-8]$/.test(e.key))pad(+e.key-1);
  else if(e.code==='Space'&&e.target===document.body){
    const r=$('#play').getBoundingClientRect();
    if(playing||(r.top<innerHeight/2&&r.bottom>innerHeight/2)){e.preventDefault();toggle()}
  }
});


