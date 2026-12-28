const zoom=$('dialog');
const visibleFilms=new Set();
function runFilm(video){
  if(!video.src)video.src=video.dataset.src;
  video.muted=true;
  video.play().catch(()=>{});
}
function syncFilms(){
  visibleFilms.forEach(v=>{
    if(document.hidden||zoom.open||calm)v.pause();
    else runFilm(v);
  });
}
const observeFilms=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const v=entry.target;
    if(entry.isIntersecting)visibleFilms.add(v);
    else {visibleFilms.delete(v);v.pause()}
  }
  syncFilms();
},{threshold:.05});
$$('video').forEach(v=>observeFilms.observe(v));
document.addEventListener('visibilitychange',syncFilms);
$$('.zoom').forEach(button=>button.onclick=()=>{
  const original=button.firstElementChild;
  const media=original.cloneNode(false);
  media.removeAttribute('loading');
  zoom.replaceChildren(media);
  zoom.showModal();
  syncFilms();
  if(media.tagName==='VIDEO'){
    media.controls=true;
    runFilm(media);
  }
});
zoom.onclick=e=>{if(e.target.tagName!=='VIDEO'||e.offsetY<e.target.clientHeight-50)zoom.close()};
zoom.onclose=()=>{
  zoom.querySelector('video')?.pause();
  zoom.replaceChildren();
  syncFilms();
};
if(!calm){
  document.body.classList.add('anim');
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('visible');
      reveal.unobserve(entry.target);
    }
  },{rootMargin:'70px 0px'});
  $$('.reveal').forEach(el=>reveal.observe(el));
}
const maplinks=$$('.map a'), parts=maplinks.map(a=>$(a.hash));
function updatePage(){
  const active=parts.findLastIndex(p=>p.getBoundingClientRect().top<=innerHeight*.4);
  maplinks.forEach((m,i)=>m.classList.toggle('now',i===active));
  if(!calm)$('.floor').style.setProperty('--angle',Math.max(0,9-scrollY/40)+'deg');
}
addEventListener('scroll',updatePage,{passive:true});
addEventListener('resize',updatePage);
updatePage();

// Two luminous families of curves move independently around the product.
const silk=$('#beams'), silkCtx=silk.getContext('2d');
let lastDraw=-100;
function beams(time){
  if(time-lastDraw<32)return;
  lastDraw=time;
  const w=silk.clientWidth,h=silk.clientHeight,k=Math.min(1.45,devicePixelRatio,2100/w);
  if(silk.width!==Math.round(w*k)||silk.height!==Math.round(h*k)){
    silk.width=Math.round(w*k);silk.height=Math.round(h*k);
  }
  const g=silkCtx,t=time*.00052;
  g.setTransform(k,0,0,k,0,0);
  g.clearRect(0,0,w,h);
  g.globalCompositeOperation='lighter';
  const y0=$('.floor').offsetTop;
  for(let side=0;side<2;side++){
    g.save();
    if(side){g.translate(w,0);g.scale(-1,1)}
    const glow=g.createRadialGradient(w*.13,y0-45,0,w*.13,y0-45,w*.43);
    glow.addColorStop(0,side?'#4b32b451':'#1254bb66');glow.addColorStop(1,'#040d2400');
    g.fillStyle=glow;g.fillRect(0,0,w,h);
    const line=g.createLinearGradient(0,0,w*.8,0);
    line.addColorStop(0,side?'#664ce6':'#2b66cb');
    line.addColorStop(.21,side?'#a499ff':'#65d6ff');
    line.addColorStop(.6,'#476cef5c');line.addColorStop(1,'#12186500');
    g.strokeStyle=line;
    const amp=Math.min(w*.3,420);
    for(let i=0;i<74;i++){
      const q=i/73,phase=t+side*2+q*1.5, z=Math.sin(phase);
      g.lineWidth=(i%17===0?1.3:.7);
      g.globalAlpha=(.13+.13*Math.sin(q*5+t)+.06*kick)*.7+.028;
      g.beginPath();
      g.moveTo(-w*.14,y0+amp*(.15-q*.95));
      g.bezierCurveTo(w*.16,y0-amp*(1.4-q*.72+.25*z),w*(.13+.16*q),y0+amp*(.6*z+.35),w*.45,y0+amp*(.28-q*.14));
      g.bezierCurveTo(w*.59,y0-amp*.24,w*.69,y0-amp*(.68+z*.4),w*.94,y0);
      g.stroke();
    }
    g.restore();
  }
  for(let n=1;n<=125;n++){
    const x=(Math.sin(n*93.7)*.5+.5)*w,y=((n*63.41+time*.006)%h);
    g.fillStyle='rgba(172,215,255,'+(.26+.24*Math.sin(n+t))+')';
    g.fillRect(x,y,n%5===0?2:1,1);
  }
}
if(calm)beams(2000);
const steps={
 pitch:[[0,'Pilih nada','Select note'],[12,'Geser pitch','Move pitch'],[42,'Koreksi nada','Tune note'],[62,'Ratakan drift','Reduce drift']],
 arp:[[0,'Akor','Chords'],[15,'Arpeggiator','Arpeggiator'],[34,'Percepat pola','Double speed'],[52,'Ubah arah','Alternate'],[75,'Terapkan','Apply']],
 jump:[[0,'Chorus','Chorus'],[6,'Berikutnya · Outro','Cue · Outro'],[30,'Outro','Outro'],[47,'Berikutnya · Verse','Cue · Verse'],[62,'Verse','Verse']],
 graph:[[0,'Note pitch','Note pitch'],[20,'Velocity','Velocity'],[40,'Fine pitch','Fine pitch'],[60,'Panning','Panning']],
 tempo:[[0,'112 BPM','112 BPM'],[14,'+2 semiton','+2 semitones'],[38,'120 BPM','120 BPM'],[72,'112 BPM','112 BPM']]
};
for(const [id,sequence] of Object.entries(steps)){
  const box=$('.movie.'+id),video=box.querySelector('video');
  const detail=document.createElement('span');
  detail.className='cue';
  box.querySelector('figcaption').append(detail);
  const marker=document.createElement('span');
  marker.className='focusMark';
  if(['pitch','jump'].includes(id))box.querySelector('.zoom').append(marker);
  function annotate(){
    const frame=video.currentTime*16;
    const n=sequence.findLastIndex(s=>s[0]<=frame);
    const [,idLabel,enLabel]=sequence[n];
    const next=lang(idLabel,enLabel);
    if(detail.textContent!==next)detail.textContent=next;
    if(id==='jump'){
      marker.style.left=n===1?'76%':'31%';
      marker.style.opacity=n===1||n===3?1:0;
    }
    if(id==='pitch'){
      const ease=(b,len)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(frame-b)/len)));
      marker.style.top=(49-8.4*ease(12,18)+9*ease(42,20))+'%';
      marker.style.opacity=frame>8&&frame<78?1:0;
    }
  }
  video.addEventListener('timeupdate',annotate);
  video.addEventListener('playing',annotate);
}
