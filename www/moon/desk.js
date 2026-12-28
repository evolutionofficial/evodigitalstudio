let lastLabel;
let playing=false, beat=0, bpm=112, key=0, sec=0, queued=null, kick=0, flash=0, flashCol='111,178,255';
let ctx, player, pending, loading=false, stopped=false, version=0, level=Array(7).fill(0);
const starts=[0,16,24,48,56], mute=Array(7).fill(false), solo=Array(7).fill(false);
const audible=i=>!mute[i]&&(!solo.some(Boolean)||solo[i]);
const padButtons=$$('[data-p]'), sections=$$('.secs button');
const lang=(id,en)=>document.documentElement.lang==='en'?en:id;
const statusText=(id,en)=>$('#state').textContent=lang(id,en);
function showState(){
  document.body.classList.toggle('playing',playing||loading);
  document.body.classList.toggle('loading',loading);
  document.body.classList.toggle('locked',!playing&&!loading&&!stopped);
  const name=loading?lang('Memuat…','Loading…'):playing?lang('Berhenti','Stop'):lang('Putar','Play');
  $$('[data-play]').forEach(b=>b.setAttribute('aria-label',name+' Blue Moonlite'));
  $('#transportText').textContent=name;
  if(loading)statusText('Memuat audio…','Loading audio…');
  else if(playing)statusText('Sedang diputar','Playing');
  else statusText('Tekan Play untuk mulai','Press Play to start');
}
async function decode(i){
  const res=await fetch('/moon/'+i+'.mp3?grid=2');
  if(!res.ok)throw Error('Audio '+res.status);
  const buf=await ctx.decodeAudioData(await res.arrayBuffer());
  const left=buf.getChannelData(0);
  return [left,buf.numberOfChannels>1?buf.getChannelData(1):left.slice()];
}
const samples=new Map();
function preloadPad(i){
  if(!samples.has(i))samples.set(i,decode(i+7).then(sample=>{
    player.port.postMessage({index:i,sample},sample.map(x=>x.buffer));
  }).catch(err=>{samples.delete(i);throw err}));
  return samples.get(i);
}
function receive({data}){
  if(playing){
    beat=data.beat;
    $('.bar').style.setProperty('--progress',beat/80*100+'%');
    sec=starts.findLastIndex(v=>beat>=v);
    queued=data.jump===null?null:starts.indexOf(data.jump);
    level=data.levels;
    kick=Math.min(.85,level[2]*1.5);
  }
  data.pads.forEach((state,i)=>{
    const b=padButtons[i];
    if((state&1)&&!b.classList.contains('hit')){
      flash=.32;flashCol=COL[i];
    }
    b.classList.toggle('hit',!!(state&1));
    b.classList.toggle('armed',!!(state&2));
    b.setAttribute('aria-pressed',String(!!(state&1)));
  });
}
async function loadSong(){
  const [,tracks]=await Promise.all([
    ctx.audioWorklet.addModule('/moon/player.js?v=2'),
    Promise.all(Array.from({length:7},(_,i)=>decode(i)))
  ]);
  player=new AudioWorkletNode(ctx,'moon-player',{outputChannelCount:[2]});
  const master=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
  master.gain.value=.84;
  limiter.threshold.value=-2;limiter.knee.value=0;limiter.ratio.value=16;
  limiter.attack.value=.002;limiter.release.value=.12;
  player.connect(master).connect(limiter).connect(ctx.destination);
  player.port.onmessage=receive;
  player.port.postMessage({tracks},tracks.flat().map(x=>x.buffer));
  padButtons.forEach((_,i)=>preloadPad(i).catch(()=>{}));
}
function apply(){
  const mix=$$('.strip').map((el,i)=>{
    el.classList.toggle('off',!audible(i));
    return audible(i)?1:0;
  });
  player?.port.postMessage({mix,bpm,key});
  $('#tempoRead').textContent=bpm;
}
function stop(){
  $('.bar').style.setProperty('--progress','0%');
  stopped=true;version++;loading=playing=false;beat=sec=0;queued=null;
  player?.port.postMessage({stop:true});
  showState();
}
function unlock(){
  ctx??=new AudioContext({sampleRate:44100});
  return ctx.resume();
}
async function play(from=0,auto=false){
  const token=++version;
  stopped=false;
  try{
    const ready=unlock();
    if(!auto||ctx.state==='running'){loading=true;showState()}
    await ready;
    if(token!==version)return;
    loading=true;showState();
    await (pending??=loadSong());
    if(token!==version)return;
    apply();
    player.port.postMessage({start:from});
    playing=true;loading=false;showState();
  }catch(err){
    if(token!==version)return;
    pending=null;stop();statusText('Audio gagal dimuat. Coba lagi.','Audio failed to load. Retry.');
    console.error(err);
  }
}
function toggle(){if(playing||loading)stop();else play()}
const COL=['255,79,147','47,123,246','212,75,224','227,194,41','47,181,124','255,122,46','34,196,196','255,255,255'];
async function pad(n){
  const b=padButtons[n];
  if(b.disabled)return;
  b.disabled=true;
  try{
    if(!playing&&!stopped&&!loading)play();
    const token=version;
    await unlock();
    await (pending??=loadSong());
    await preloadPad(n);
    if(token===version)player.port.postMessage({pad:n});
  }catch{statusText('Pad gagal dimuat','Pad failed to load')}
  finally{b.disabled=false}
}
function meterLevel(i){return playing&&audible(i)?Math.min(1,Math.sqrt(level[i]*1.6)):.02}
$$('[data-play]').forEach(b=>b.onclick=toggle);
$('.go').onclick=()=>{
  $('#play').scrollIntoView({behavior:calm?'instant':'smooth'});
  if(!playing&&!loading)play();
};
sections.forEach((b,i)=>b.onclick=()=>{
  if(playing)player.port.postMessage({jump:starts[i]});
  else play(starts[i]);
});
$('#scope').onclick=e=>play(80*e.offsetX/e.currentTarget.clientWidth);
function gridDisplay(){
  const tick=Math.floor(beat)%4;
  const label=[playing,tick,queued,document.documentElement.lang,Math.floor(beat/4)].join('/');
  if(label===lastLabel)return;
  lastLabel=label;
  $('#pulse').dataset.tick=playing?tick:'';
  $('#gridLabel').textContent=queued===null?lang('Awal bar berikutnya','Next bar'):
    sections[queued].textContent+' · '+(4-tick);
  $('#gridLabel').classList.toggle('waiting',queued!==null);

  $('#barPosition').textContent=(Math.floor(beat/4)+1)+'.'+(tick+1);
}
$$('.strip').forEach((el,i)=>{
  for(const [selector,values] of [['.m',mute],['.s',solo]]){
    el.querySelector(selector).onclick=e=>{
      values[i]=!values[i];e.currentTarget.setAttribute('aria-pressed',values[i]);apply();
    };
  }
});
padButtons.forEach(b=>b.onclick=()=>pad(+b.dataset.p));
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



function resumeOnInput(e){
  if(stopped||loading||playing||e.target.closest?.('[data-play],.go,.secs,.pads,#scope'))return;
  if(e.type==='keydown' && (/^[1-8]$/.test(e.key)||e.code==='Space'||e.ctrlKey||e.metaKey||e.altKey))return;
  play();
}
for(const event of ['click','keydown'])document.addEventListener(event,resumeOnInput,true);
document.querySelectorAll('[data-set-lang]').forEach(b=>b.addEventListener('click',()=>setTimeout(showState)));
showState();
play(0,true);
