(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))s(t);new MutationObserver(t=>{for(const n of t)if(n.type==="childList")for(const l of n.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&s(l)}).observe(document,{childList:!0,subtree:!0});function i(t){const n={};return t.integrity&&(n.integrity=t.integrity),t.referrerPolicy&&(n.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?n.credentials="include":t.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(t){if(t.ep)return;t.ep=!0;const n=i(t);fetch(t.href,n)}})();const te=7,ge=[0,16,24,48,56],Ee=["Intro","Verse","Chorus","Bridge","Outro"],xe=112,ie=80;class je{ctx=null;worklet=null;songZoneGain=null;zoneLevel=0;hasAutoStarted=!1;masterGain=null;masterAnalyser=null;analyserL=null;analyserR=null;pendingSong=null;loadedPads=new Map;standaloneBuffers=new Map;loadingStandalone=new Map;version=0;soundEnabled=!0;wasPlayingBeforeHide=!1;listeners=new Set;gestureAttached=!1;state={playing:!1,loading:!1,stopped:!1,autoplayBlocked:!1,beat:0,bpm:xe,key:0,section:0,queued:null,levels:Array(te).fill(0),pads:Array(8).fill(0),mute:Array(te).fill(!1),solo:Array(te).fill(!1),error:null};masterLevel=.88;masterMuted=!1;constructor(){document.addEventListener("visibilitychange",()=>{document.hidden?(this.state.playing&&!this.state.stopped&&(this.wasPlayingBeforeHide=!0),this.ctx&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})):this.wasPlayingBeforeHide&&!this.state.stopped&&this.soundEnabled&&(this.wasPlayingBeforeHide=!1,this.ctx?.resume().catch(()=>{}))})}onChange(a){return this.listeners.add(a),a(this.snapshot()),()=>this.listeners.delete(a)}snapshot(){return{...this.state,levels:this.state.levels.slice(),pads:this.state.pads.slice(),mute:this.state.mute.slice(),solo:this.state.solo.slice()}}emit(){const a=this.snapshot();this.listeners.forEach(i=>i(a))}get isSoundEnabled(){return this.soundEnabled&&!this.masterMuted}get isSongPlaying(){return this.state.playing}get analyser(){return this.masterAnalyser}get context(){return this.ctx}getMasterGain(){return this.masterLevel}getMasterMuted(){return this.masterMuted}isAudible(a){const i=this.state.solo.some(Boolean);return!this.state.mute[a]&&(!i||this.state.solo[a])}ensureContext(){if(!this.ctx){const a=window.AudioContext||window.webkitAudioContext;this.ctx=new a({sampleRate:44100}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.soundEnabled&&!this.masterMuted?this.masterLevel:0,this.songZoneGain=this.ctx.createGain(),this.songZoneGain.gain.value=this.zoneLevel,this.songZoneGain.connect(this.masterGain);const i=this.ctx.createDynamicsCompressor();i.threshold.value=-2,i.knee.value=0,i.ratio.value=16,i.attack.value=.002,i.release.value=.12,this.masterAnalyser=this.ctx.createAnalyser(),this.masterAnalyser.fftSize=1024,this.masterAnalyser.smoothingTimeConstant=.78;const s=this.ctx.createChannelSplitter(2);this.analyserL=this.ctx.createAnalyser(),this.analyserR=this.ctx.createAnalyser(),this.analyserL.fftSize=512,this.analyserR.fftSize=512,this.masterGain.connect(i),i.connect(this.masterAnalyser),this.masterAnalyser.connect(s),s.connect(this.analyserL,0),s.connect(this.analyserR,1),this.masterAnalyser.connect(this.ctx.destination)}return this.ctx}applyMasterGain(){if(!this.ctx||!this.masterGain)return;const a=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;this.masterGain.gain.setTargetAtTime(a,this.ctx.currentTime,.02)}applyMix(){const a=Array.from({length:te},(i,s)=>this.isAudible(s)?1:0);this.worklet?.port.postMessage({mix:a,bpm:this.state.bpm,key:this.state.key})}async decodeMoon(a){const i=this.ensureContext(),s=await fetch(`/moon/${a}.mp3?grid=2`);if(!s.ok)throw new Error(`Audio ${s.status}`);const t=await i.decodeAudioData(await s.arrayBuffer()),n=t.getChannelData(0),l=t.numberOfChannels>1?t.getChannelData(1):n.slice();return[n,l]}preloadPad(a){if(!this.worklet)return Promise.resolve();if(!this.loadedPads.has(a)){const i=this.decodeMoon(a+7).then(s=>{this.worklet?.port.postMessage({index:a,sample:s},s.map(t=>t.buffer))}).catch(s=>{throw this.loadedPads.delete(a),s});this.loadedPads.set(a,i)}return this.loadedPads.get(a)}async loadWorkletSong(){const a=this.ensureContext(),[,i]=await Promise.all([a.audioWorklet.addModule("/moon/player.js?v=2"),Promise.all(Array.from({length:te},(t,n)=>this.decodeMoon(n)))]),s=new AudioWorkletNode(a,"moon-player",{outputChannelCount:[2]});s.port.onmessage=({data:t})=>{if(this.state.playing){this.state.beat=t.beat??0;let n=0;for(let l=ge.length-1;l>=0;l--)if(this.state.beat>=ge[l]){n=l;break}this.state.section=n,this.state.queued=t.jump==null?null:ge.indexOf(t.jump),t.levels&&typeof t.levels.length=="number"&&(this.state.levels=Array.from(t.levels).slice(0,te))}Array.isArray(t.pads)&&(this.state.pads=t.pads.slice(0,8)),this.emit()},s.connect(this.songZoneGain),this.worklet=s,s.port.postMessage({tracks:i},i.flat().map(t=>t.buffer));for(let t=0;t<8;t++)this.preloadPad(t).catch(()=>{})}async play(a=0,i=!1){const s=++this.version;this.state.stopped=!1,this.state.error=null,this.soundEnabled=!0,this.masterMuted=!1;try{const t=this.ensureContext();this.applyMasterGain();const n=t.resume().catch(()=>{});if(i&&t.state==="suspended"){if(await Promise.race([n,new Promise(l=>setTimeout(l,120))]),t.state==="suspended"){this.state.autoplayBlocked=!0,this.state.loading=!1,this.emit(),this.attachFirstGestureAutoplay();return}}else await n;if(s!==this.version||(this.state.autoplayBlocked=!1,this.state.loading=!0,this.emit(),await(this.pendingSong??=this.loadWorkletSong()),s!==this.version))return;this.applyMix(),this.worklet?.port.postMessage({start:a}),this.state.playing=!0,this.state.loading=!1,this.emit()}catch(t){if(s!==this.version)return;this.pendingSong=null,this.state.loading=!1,this.state.playing=!1,this.state.error=t instanceof Error?t.message:"Audio failed to load",this.emit()}}stop(){this.version++,this.state.stopped=!0,this.state.loading=!1,this.state.playing=!1,this.state.autoplayBlocked=!1,this.state.beat=0,this.state.section=0,this.state.queued=null,this.state.levels=Array(te).fill(0),this.state.pads=Array(8).fill(0),this.wasPlayingBeforeHide=!1,this.worklet?.port.postMessage({stop:!0}),this.emit()}toggleSong(){this.state.playing||this.state.loading?this.stop():(this.ctx&&this.songZoneGain?this.songZoneGain.gain.setTargetAtTime(Math.max(this.zoneLevel,1),this.ctx.currentTime,.08):this.zoneLevel=Math.max(this.zoneLevel,1),this.play(this.state.beat>0?this.state.beat:0,!1))}toggleSound(){return this.state.playing?(this.stop(),!1):(this.play(0,!1),!0)}seekBeat(a){const i=Math.max(0,Math.min(ie-.1,a));this.state.playing&&this.worklet?this.worklet.port.postMessage({start:i}):this.play(i,!1)}cueSection(a){const i=ge[a];i!=null&&(this.state.playing&&this.worklet?this.worklet.port.postMessage({jump:i}):this.play(i,!1))}setBpm(a){this.state.bpm=Math.max(80,Math.min(148,Math.round(a))),this.applyMix(),this.emit()}setKey(a){this.state.key=Math.max(-7,Math.min(7,Math.round(a))),this.applyMix(),this.emit()}toggleMute(a){a<0||a>=te||(this.state.mute[a]=!this.state.mute[a],this.applyMix(),this.emit())}toggleSolo(a){a<0||a>=te||(this.state.solo[a]=!this.state.solo[a],this.applyMix(),this.emit())}resetMix(){this.state.bpm=xe,this.state.key=0,this.state.mute.fill(!1),this.state.solo.fill(!1),this.applyMix(),this.emit()}async triggerLivePad(a){if(a<0||a>=8)return;const i=this.version;try{const s=this.ensureContext();this.applyMasterGain(),await s.resume(),!this.state.playing&&!this.state.stopped&&!this.state.loading?await this.play(0,!1):this.pendingSong||await(this.pendingSong=this.loadWorkletSong()),await this.preloadPad(a),(i===this.version||this.state.playing)&&this.worklet?.port.postMessage({pad:a})}catch{this.state.error="Pad failed to load",this.emit()}}setMasterGain(a){this.masterLevel=Math.max(0,Math.min(1.25,a)),this.applyMasterGain(),this.emit()}toggleMasterMute(){this.masterMuted=!this.masterMuted,this.applyMasterGain(),this.emit()}getStereoPeaks(){const a=i=>{if(!i)return 0;const s=new Float32Array(i.fftSize);i.getFloatTimeDomainData(s);let t=0;for(let n=0;n<s.length;n++){const l=Math.abs(s[n]);l>t&&(t=l)}return Math.min(1,t)};return{left:a(this.analyserL),right:a(this.analyserR)}}async loadSample(a){if(this.standaloneBuffers.has(a))return this.standaloneBuffers.get(a);if(this.loadingStandalone.has(a))return this.loadingStandalone.get(a);const i=(async()=>{try{const s=this.ensureContext(),n=document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"')?".ogg":".mp3";let l=await fetch(`${a}${n}`);if(l.ok||(l=await fetch(`${a}.mp3`)),!l.ok)return null;const c=await s.decodeAudioData(await l.arrayBuffer());return this.standaloneBuffers.set(a,c),c}catch{return null}finally{this.loadingStandalone.delete(a)}})();return this.loadingStandalone.set(a,i),i}async triggerSample(a,i=1,s=18e3,t=.85){this.soundEnabled=!0;const n=this.ensureContext();this.applyMasterGain(),n.state==="suspended"&&await n.resume().catch(()=>{});const l=await this.loadSample(a);if(!l||!this.masterGain)return;const c=n.createBufferSource();c.buffer=l,c.playbackRate.value=Math.max(.5,Math.min(2,i));const r=n.createBiquadFilter();r.type="lowpass",r.frequency.value=Math.max(220,Math.min(2e4,s)),r.Q.value=1.25;const o=n.createGain();o.gain.value=t,c.connect(r),r.connect(o),o.connect(this.masterGain),c.start()}playEasterEggChime(){if(!this.soundEnabled||this.masterMuted)return;const a=this.ensureContext();if(a.state==="suspended"&&a.resume().catch(()=>{}),!this.masterGain)return;const i=a.currentTime;[261.63,329.63,392,523.25,659.25].forEach((s,t)=>{const n=a.createOscillator(),l=a.createGain();n.type="triangle",n.frequency.setValueAtTime(s,i+t*.06),l.gain.setValueAtTime(1e-4,i+t*.06),l.gain.exponentialRampToValueAtTime(.11,i+t*.06+.02),l.gain.exponentialRampToValueAtTime(1e-4,i+t*.06+1),n.connect(l),l.connect(this.masterGain),n.start(i+t*.06),n.stop(i+t*.06+1.05)})}attachFirstGestureAutoplay(){if(this.gestureAttached)return;this.gestureAttached=!0;const a=s=>{if(this.state.stopped||this.state.playing||this.state.loading){i();return}if(s.target?.closest("[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope")){i();return}if(s instanceof KeyboardEvent&&(s.ctrlKey||s.metaKey||s.altKey||/^[1-8]$/.test(s.key)))return;if(this.ensureContext().resume().catch(()=>{}),this.zoneLevel>.08){i();const l=this.hasAutoStarted?this.state.beat:0;this.hasAutoStarted=!0,this.play(l,!1)}},i=()=>{document.removeEventListener("pointerdown",a,!0),document.removeEventListener("keydown",a,!0),this.gestureAttached=!1};document.addEventListener("pointerdown",a,!0),document.addEventListener("keydown",a,!0)}setSongZoneVisibility(a){const i=Math.max(0,Math.min(1,a));if(this.zoneLevel=i,this.ctx&&this.songZoneGain&&this.songZoneGain.gain.setTargetAtTime(i,this.ctx.currentTime,.16),i>.08&&!this.state.playing&&!this.state.stopped&&!this.state.loading&&this.soundEnabled){const s=this.hasAutoStarted?this.state.beat:0;this.hasAutoStarted=!0,this.play(s,!0)}}startAutoplay(){this.attachFirstGestureAutoplay()}}const F=new je;function _(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function Ne(){const e=document.querySelectorAll(".reveal");if(_()){e.forEach(i=>i.classList.add("is-visible"));return}const a=new IntersectionObserver(i=>{for(const s of i)s.isIntersecting&&(s.target.classList.add("is-visible"),a.unobserve(s.target))},{threshold:.1,rootMargin:"0px 0px -40px 0px"});e.forEach(i=>a.observe(i))}function Xe(){if(_()||!window.matchMedia("(pointer: fine)").matches)return;const e=document.createElement("div");e.className="evo-cursor",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);let a=-100,i=-100,s=-100,t=-100,n=0;const l=()=>{s+=(a-s)*.22,t+=(i-t)*.22,e.style.transform=`translate3d(${s}px, ${t}px, 0) translate(-50%, -50%)`,n=requestAnimationFrame(l)};window.addEventListener("pointermove",c=>{if(c.pointerType!=="mouse")return;a=c.clientX,i=c.clientY,e.classList.add("is-active");const r=c.target,o=!!r?.closest('[data-cursor="pad"]'),u=!!r?.closest('[data-cursor="slider"], input[type="range"]'),h=!!r?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');e.classList.toggle("is-pad",o),e.classList.toggle("is-slider",u&&!o),e.classList.toggle("is-hover",h&&!o&&!u)},{passive:!0}),document.addEventListener("pointerleave",()=>e.classList.remove("is-active")),n=requestAnimationFrame(l),window.addEventListener("beforeunload",()=>cancelAnimationFrame(n))}function We(){if(_()||!window.matchMedia("(pointer: fine)").matches)return;const e=i=>{i.dataset.magBound||(i.dataset.magBound="1",i.addEventListener("pointermove",s=>{if(s.pointerType!=="mouse")return;const t=i.getBoundingClientRect(),n=(s.clientX-(t.left+t.width/2))/(t.width/2),l=(s.clientY-(t.top+t.height/2))/(t.height/2),c=i.dataset.magneticStrength?Number(i.dataset.magneticStrength):9;i.style.transform=`translate3d(${(n*c).toFixed(2)}px, ${(l*c).toFixed(2)}px, 0)`}),i.addEventListener("pointerleave",()=>{i.style.transform=""}))};document.querySelectorAll("[data-magnetic]").forEach(e),new MutationObserver(()=>{document.querySelectorAll("[data-magnetic]").forEach(e)}).observe(document.body,{childList:!0,subtree:!0})}function Ue(){if(_()||!window.matchMedia("(pointer: fine)").matches)return;const e=()=>document.querySelectorAll("[data-parallax]");window.addEventListener("pointermove",a=>{if(a.pointerType!=="mouse")return;const i=(a.clientX/window.innerWidth-.5)*2,s=(a.clientY/window.innerHeight-.5)*2;e().forEach(t=>{const n=Number(t.dataset.parallax||12);t.style.setProperty("--px",`${(i*n).toFixed(2)}px`),t.style.setProperty("--py",`${(s*n).toFixed(2)}px`)})},{passive:!0})}function Ke(){let e=0,a=0,i="";const s=()=>{F.playEasterEggChime();const t=document.getElementById("evo-easter-toast");t&&t.remove();const n=document.createElement("div");n.id="evo-easter-toast",n.className="easter-toast",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),n.innerHTML='<span class="easter-badge">EVO // ZERO-G</span><span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span><span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>',document.body.appendChild(n),_()||(document.body.classList.add("evo-zero-g"),setTimeout(()=>document.body.classList.remove("evo-zero-g"),2800)),setTimeout(()=>n.classList.add("is-leaving"),3600),setTimeout(()=>n.remove(),4200)};document.addEventListener("click",t=>{if(!t.target?.closest("[data-evo-logo]"))return;const l=Date.now();e=l-a<1500?e+1:1,a=l,e>=5&&(e=0,s())}),document.addEventListener("keydown",t=>{const n=t.target?.tagName;n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||t.ctrlKey||t.metaKey||t.altKey||t.key.length===1&&(i=(i+t.key.toLowerCase()).slice(-3),i==="evo"&&(i="",s()))})}function Y(e,a){const i=document.createElement("canvas");return i.className=`amb-canvas ${a}`,i.setAttribute("aria-hidden","true"),getComputedStyle(e).position==="static"&&(e.style.position="relative"),e.style.overflow="hidden",e.prepend(i),i}function Z(e,a,i,s=.5){const t=a.getContext("2d");if(!t)return;let n=1,l=1;const c=()=>{const M=e.getBoundingClientRect();n=Math.max(1,Math.round(M.width)),l=Math.max(1,Math.round(M.height)),a.width=Math.max(1,Math.floor(n*s)),a.height=Math.max(1,Math.floor(l*s)),t.setTransform(s,0,0,s,0,0)};c(),window.addEventListener("resize",c,{passive:!0}),new ResizeObserver(c).observe(e);const o=new Uint8Array(32);let u=!1,h=0;const v=M=>{if(!u||document.hidden){h=0;return}let C=0;if(F.analyser&&F.isSongPlaying){F.analyser.getByteFrequencyData(o);for(let S=0;S<12;S++)C+=o[S];C/=3060}i(t,n,l,M*.001,C),h=requestAnimationFrame(v)};new IntersectionObserver(([M])=>{u=M.isIntersecting,u&&!h&&(h=requestAnimationFrame(v))},{rootMargin:"180px 0px",threshold:0}).observe(e)}function Ae(e){const a=[.1,.28,.5,.72,.9],i=Y(e,"amb-stage-beams");Z(e,i,(t,n,l,c,r)=>{t.clearRect(0,0,n,l);for(let o=0;o<a.length;o++){const u=n*a[o],h=0,v=Math.sin(c*(.42+o*.08)+o*1.4)*.25,M=(a[o]-.5)*-.52+v,C=l*1.3,S=250+o%2*80,T=u+Math.sin(M)*C,p=h+Math.cos(M)*C,b=Math.cos(M),P=-Math.sin(M),k=.58+.42*Math.sin(c*(1.15+o*.31)+o*2.3),E=o===1||o===3,A=(E?.22:.34)*k+r*.14,B=E?"235, 246, 255":o===2?"63, 200, 255":"45, 123, 255",O=t.createLinearGradient(u,h,T,p);O.addColorStop(0,`rgba(${B}, ${Math.min(.46,A*1.35).toFixed(3)})`),O.addColorStop(.5,`rgba(${B}, ${Math.min(.28,A*.72).toFixed(3)})`),O.addColorStop(1,"rgba(0, 0, 0, 0)"),t.beginPath(),t.moveTo(u-b*28,h),t.lineTo(u+b*28,h),t.lineTo(T+b*S,p+P*S),t.lineTo(T-b*S,p-P*S),t.closePath(),t.fillStyle=O,t.fill()}});const s=document.createElement("div");s.className="stage-truss-lamps",s.setAttribute("aria-hidden","true"),a.forEach((t,n)=>{const l=document.createElement("span");l.className=`truss-lamp ${n===1||n===3?"is-white":"is-blue"}`,l.style.left=`${t*100}%`,l.style.animationDelay=`${n*.55}s`,s.appendChild(l)}),e.prepend(s)}function Qe(e){const a=Y(e,"amb-prism"),i=[{col:"45, 123, 255",y:.22,amp:58,freq:2.2,speed:.36,thick:90},{col:"132, 92, 255",y:.52,amp:72,freq:1.8,speed:-.28,thick:110},{col:"42, 206, 255",y:.78,amp:52,freq:2.5,speed:.42,thick:84}];Z(e,a,(s,t,n,l)=>{s.clearRect(0,0,t,n);for(let c=0;c<i.length;c++){const r=i[c];s.beginPath(),s.lineWidth=r.thick,s.lineCap="round";const o=s.createLinearGradient(0,0,t,0);o.addColorStop(0,`rgba(${r.col}, 0.06)`),o.addColorStop(.5,`rgba(${r.col}, 0.36)`),o.addColorStop(1,`rgba(${r.col}, 0.06)`),s.strokeStyle=o;for(let u=0;u<=32;u++){const h=u/32,v=h*(t+160)-80,$=n*r.y+Math.sin(h*Math.PI*r.freq+l*r.speed+c*2.1)*r.amp;u===0?s.moveTo(v,$):s.lineTo(v,$)}s.stroke()}})}function Pe(e,a=!1){const i=Y(e,"amb-soft"),s=Array.from({length:24},(t,n)=>({x:n/24*1.25-.12,y:.08+n*37%84/100,w:84+n*29%150,h:12+n%3*8,speed:.02+n%5*.006,mode:n%3}));Z(e,i,(t,n,l,c)=>{if(t.clearRect(0,0,n,l),a){t.strokeStyle="rgba(130, 190, 255, 0.14)",t.lineWidth=4;for(let r=0;r<5;r++){const o=l*(.28+r*.11)+Math.sin(c*.4+r*.4)*14;t.beginPath(),t.moveTo(0,o),t.bezierCurveTo(n*.35,o-22,n*.65,o+22,n,o),t.stroke()}}for(const r of s){const o=((r.x+c*r.speed)%1.25-.12)*n,u=r.y*l,h=t.createLinearGradient(o,u,o+r.w,u),v=r.mode===0?"63, 200, 255":r.mode===1?"116, 86, 255":"45, 123, 255";h.addColorStop(0,`rgba(${v}, 0)`),h.addColorStop(.5,`rgba(${v}, 0.36)`),h.addColorStop(1,`rgba(${v}, 0)`),t.fillStyle=h,t.beginPath(),t.roundRect(o,u,r.w,r.h,r.h/2),t.fill()}})}function _e(e){const a=Y(e,"amb-neural"),i=Array.from({length:30},(s,t)=>({bx:t*.371%1,by:t*.619%1,sp:.25+t%5*.11,ph:t*1.13,col:t%3===0?"146, 98, 255":t%3===1?"63, 200, 255":"64, 214, 155"}));Z(e,a,(s,t,n,l)=>{s.clearRect(0,0,t,n);const c=i.map(r=>({x:(r.bx+Math.sin(l*r.sp+r.ph)*.065)*t,y:(r.by+Math.cos(l*r.sp*.8+r.ph)*.085)*n,col:r.col}));s.lineWidth=1.4;for(let r=0;r<c.length;r++)for(let o=r+1;o<c.length;o++){const u=Math.hypot(c[r].x-c[o].x,c[r].y-c[o].y);u<240&&(s.strokeStyle=`rgba(110, 175, 255, ${((1-u/240)*.32).toFixed(3)})`,s.beginPath(),s.moveTo(c[r].x,c[r].y),s.lineTo(c[o].x,c[o].y),s.stroke())}for(const r of c){const o=s.createRadialGradient(r.x,r.y,0,r.x,r.y,24);o.addColorStop(0,`rgba(${r.col}, 0.65)`),o.addColorStop(1,`rgba(${r.col}, 0)`),s.fillStyle=o,s.beginPath(),s.arc(r.x,r.y,24,0,Math.PI*2),s.fill()}})}function Ye(e){const a=Y(e,"amb-soft");Z(e,a,(i,s,t,n)=>{i.clearRect(0,0,s,t);for(let l=0;l<4;l++){i.beginPath(),i.strokeStyle=l%2===0?"rgba(255, 162, 74, 0.34)":"rgba(63, 200, 255, 0.36)",i.lineWidth=28,i.lineCap="round";for(let c=0;c<=40;c++){const r=c/40,o=r*s,u=t*(.24+l*.18)+Math.sin(r*5.2+n*(.72+l*.18)+l*1.4)*50;c===0?i.moveTo(o,u):i.lineTo(o,u)}i.stroke()}})}function Ze(e){const a=Y(e,"amb-soft");Z(e,a,(i,s,t,n)=>{i.clearRect(0,0,s,t);for(let l=0;l<6;l++){const c=t*(.14+l*.145),r=t*(.86-l*.125),o=Math.sin(n*.65+l*1.1)*72;i.beginPath(),i.strokeStyle=l%3===0?"rgba(45, 123, 255, 0.34)":l%3===1?"rgba(53, 198, 132, 0.28)":"rgba(233, 194, 58, 0.24)",i.lineWidth=24,i.moveTo(-40,c),i.bezierCurveTo(s*.35,c+o,s*.65,r-o,s+40,r),i.stroke()}})}function Je(e){const a=Y(e,"amb-rhythm"),i=[{x:.2,y:.3,col:"45, 123, 255",ph:0},{x:.8,y:.25,col:"146, 98, 255",ph:1.5},{x:.5,y:.78,col:"63, 200, 255",ph:3.1}];Z(e,a,(s,t,n,l,c)=>{s.clearRect(0,0,t,n);for(const r of i)for(let o=0;o<2;o++){const u=(l*.28+r.ph*.25+o*.5)%1,h=(90+u*Math.max(t,n)*.42)*(1+c*.2),v=(1-u)*(.34+c*.12);s.strokeStyle=`rgba(${r.col}, ${v.toFixed(3)})`,s.lineWidth=34*(1-u*.5),s.beginPath(),s.arc(r.x*t,r.y*n,h,0,Math.PI*2),s.stroke()}})}function et(e){const a=Y(e,"amb-soft");Z(e,a,(i,s,t,n)=>{i.clearRect(0,0,s,t);for(let l=0;l<4;l++){const r=((n*.18+l*.25)%1.4-.2)*s,o=i.createLinearGradient(r-180,0,r+180,t),u=l%2===0?"63, 200, 255":"116, 86, 255";o.addColorStop(0,`rgba(${u}, 0)`),o.addColorStop(.5,`rgba(${u}, 0.30)`),o.addColorStop(1,`rgba(${u}, 0)`),i.fillStyle=o,i.beginPath(),i.moveTo(r-120,-20),i.lineTo(r+120,-20),i.lineTo(r-100,t+20),i.lineTo(r-340,t+20),i.closePath(),i.fill()}})}function tt(e){const a=Y(e,"amb-themes"),i={"evo-blue":{a:[45,123,255],b:[63,200,255]},"dark-neon":{a:[34,220,255],b:[110,82,255]},"teal-orange":{a:[255,173,86],b:[42,168,168]}};let s=i["evo-blue"];const t=[...s.a],n=[...s.b];document.addEventListener("click",l=>{const c=l.target?.closest("[data-theme-id]");if(!c)return;const r=c.dataset.themeId||"evo-blue";i[r]&&(s=i[r])}),Z(e,a,(l,c,r,o)=>{for(let S=0;S<3;S++)t[S]+=(s.a[S]-t[S])*.045,n[S]+=(s.b[S]-n[S])*.045;l.clearRect(0,0,c,r);const u=c*(.3+Math.sin(o*.35)*.14),h=r*(.45+Math.cos(o*.28)*.12),v=l.createRadialGradient(u,h,0,u,h,Math.max(c,r)*.52);v.addColorStop(0,`rgba(${t.map(Math.round).join(",")}, 0.38)`),v.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=v,l.fillRect(0,0,c,r);const $=c*(.72+Math.cos(o*.3)*.12),M=r*(.55+Math.sin(o*.38)*.14),C=l.createRadialGradient($,M,0,$,M,Math.max(c,r)*.48);C.addColorStop(0,`rgba(${n.map(Math.round).join(",")}, 0.34)`),C.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=C,l.fillRect(0,0,c,r)})}function at(e){const a=Y(e,"amb-plugins"),i=[{bx:.18,by:.28,r:.36,col:"255, 166, 78",sp:.25},{bx:.82,by:.34,r:.4,col:"45, 123, 255",sp:-.22},{bx:.5,by:.72,r:.38,col:"63, 200, 255",sp:.19}];Z(e,a,(s,t,n,l)=>{s.clearRect(0,0,t,n);for(let c=0;c<i.length;c++){const r=i[c],o=(r.bx+Math.sin(l*r.sp+c*2.1)*.12)*t,u=(r.by+Math.cos(l*r.sp*.8+c*1.4)*.1)*n,h=Math.max(t,n)*r.r,v=s.createRadialGradient(o,u,0,o,u,h);v.addColorStop(0,`rgba(${r.col}, 0.32)`),v.addColorStop(.55,`rgba(${r.col}, 0.12)`),v.addColorStop(1,"rgba(0,0,0,0)"),s.fillStyle=v,s.beginPath(),s.arc(o,u,h,0,Math.PI*2),s.fill()}})}function it(e){const a=Y(e,"amb-space"),i=Array.from({length:42},(s,t)=>({x:t*.293%1,y:t*.617%1,r:1.5+t%4*1.1,sp:.015+t%6*.008,ph:t*1.7,col:t%3===0?"255, 255, 255":t%3===1?"63, 200, 255":"110, 170, 255"}));Z(e,a,(s,t,n,l)=>{s.clearRect(0,0,t,n);const c=s.createRadialGradient(t*.5,n*1.05,t*.05,t*.5,n*1.05,t*.65);c.addColorStop(0,"rgba(63, 200, 255, 0.36)"),c.addColorStop(.35,"rgba(45, 123, 255, 0.22)"),c.addColorStop(1,"rgba(0, 0, 0, 0)"),s.fillStyle=c,s.fillRect(0,0,t,n);for(const r of i){const o=((r.y-l*r.sp)%1+1)%1,u=r.x+Math.sin(l*.5+r.ph)*.018,h=.4+.6*Math.sin(l*1.8+r.ph);s.fillStyle=`rgba(${r.col}, ${(h*.72).toFixed(3)})`,s.beginPath(),s.arc(u*t,o*n,r.r,0,Math.PI*2),s.fill()}},.75)}function st(){const e=Array.from(document.querySelectorAll("[data-slide]"));if(_()){e.forEach(i=>i.classList.add("is-in"));return}const a=new IntersectionObserver(i=>{i.forEach(s=>{s.isIntersecting&&(s.target.classList.add("is-in"),a.unobserve(s.target))})},{threshold:.08,rootMargin:"0px 0px -30px 0px"});e.forEach(i=>a.observe(i)),window.matchMedia("(pointer: fine)").matches&&document.querySelectorAll(".tilt-3d").forEach(i=>{i.addEventListener("pointermove",s=>{if(s.buttons!==0)return;const t=i.getBoundingClientRect();if(!t.width||!t.height)return;const n=(s.clientX-t.left)/t.width-.5,l=(s.clientY-t.top)/t.height-.5;i.style.setProperty("--ry",`${(n*8.5).toFixed(2)}deg`),i.style.setProperty("--rx",`${(-l*6.5).toFixed(2)}deg`),i.classList.add("is-tilting")}),i.addEventListener("pointerleave",()=>{i.style.setProperty("--ry","0deg"),i.style.setProperty("--rx","0deg"),i.classList.remove("is-tilting")})})}function nt(){const e=document.createElement("div");e.id="scroll-progress",e.className="scroll-progress",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);const a=()=>{const C=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);e.style.transform=`scaleX(${Math.min(1,Math.max(0,window.scrollY/C)).toFixed(4)})`};if(window.addEventListener("scroll",a,{passive:!0}),a(),document.addEventListener("pointermove",C=>{const S=C.target?.closest(".platform-card, .rail-card, .fx-card, .cf-card, .fx-cf-card, .feat-spotlight, .lyric-card, .split-panel-card");if(!S)return;const T=S.getBoundingClientRect();S.style.setProperty("--mx",`${(C.clientX-T.left)/T.width*100}%`),S.style.setProperty("--my",`${(C.clientY-T.top)/T.height*100}%`)},{passive:!0}),st(),_())return;const i=document.getElementById("live-console"),s=document.getElementById("features"),t=document.getElementById("midi-deep"),n=document.getElementById("score-view"),l=document.getElementById("stems"),c=document.getElementById("mixer-routing"),r=document.getElementById("evocorrector"),o=document.getElementById("lyrics"),u=document.getElementById("pad-playground"),h=document.getElementById("moments"),v=document.getElementById("themes"),$=document.getElementById("plugins"),M=document.getElementById("download");i&&Ae(i),s&&Qe(s),t&&Pe(t,!1),n&&Pe(n,!0),l&&_e(l),c&&Ze(c),r&&Ye(r),o&&Ae(o),u&&Je(u),h&&et(h),v&&tt(v),$&&at($),M&&it(M)}function d(e,a="span"){return`<${a} lang="en">${ve(e.en)}</${a}><${a} lang="id">${ve(e.id)}</${a}>`}function ve(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ot(e){e.innerHTML=`
    <section id="intro" class="intro-stage" aria-label="Evo Studio Intro">
      <canvas id="intro-waves" class="intro-canvas" aria-hidden="true"></canvas>
      <div class="intro-orbit" aria-hidden="true"></div>
      <div class="intro-center">
        <div class="intro-logo-wrap" data-evo-logo data-parallax="18" title="Evo Studio">
          <img
            src="/evostudio-assets/brand/app-icon.png"
            alt="Evo Studio official logo"
            class="intro-logo-img"
            width="160"
            height="160"
          />
          <div class="intro-logo-glow" aria-hidden="true"></div>
        </div>
        <h1 class="intro-wordmark">
          <span class="wm-evo">Evo</span><span class="wm-studio">Studio</span>
        </h1>
        <p class="intro-sub">
          ${d({en:"Write. Mix. Perform. One unstoppable workstation by Evolution Digital Studio.",id:"Cipta. Mixing. Panggung. Satu workstation menyeluruh dari Evolution Digital Studio."})}
        </p>
        <div class="intro-actions">
          <a href="#studio-hero" class="btn-primary" data-magnetic>
            ${d({en:"Enter Studio",id:"Masuk ke Studio"})}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </a>
          <a href="#features" class="btn-ghost" data-magnetic data-magnetic-strength="5">
            ${d({en:"Skip to Features",id:"Langsung ke Fitur"})}
          </a>
        </div>
        <div class="cta-platforms is-intro">
          <div class="dl-holo-wrap is-win">
            <a href="/dl/windows" class="platform-card is-live" data-dl-os="windows" data-magnetic data-magnetic-strength="8" aria-label="Download Evo Studio for Windows">
              <span class="platform-os">
                <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8.4v8.4H3V3zm9.6 0H21v8.4h-8.4V3zM3 12.6h8.4V21H3v-8.4zm9.6 0H21V21h-8.4v-8.4z"/></svg>
                <span>Windows</span>
              </span>
              <span class="platform-meta">${d({en:"Windows 10/11 (64-bit)",id:"Windows 10/11 (64-bit)"})}</span>
              <span class="platform-status is-ready">${d({en:"Download →",id:"Unduh →"})}</span>
            </a>
            <div class="dl-hologram is-left" aria-hidden="true">
              <div class="holo-head">
                <span class="holo-dot"></span>
                <span>MIN. REQUIREMENTS // WINDOWS</span>
              </div>
              <dl class="holo-grid">
                <dt>OS</dt><dd>Windows 10 (version 1809) or Windows 11, 64-bit</dd>
                <dt>CPU</dt><dd>Intel Core Gen 4 or AMD Ryzen, with AVX2</dd>
                <dt>RAM</dt><dd>8 GB</dd>
                <dt>SSD</dt><dd>20 GB free space</dd>
                <dt>GPU</dt><dd>NVIDIA GeForce GTX 10 series</dd>
                <dt>VRAM</dt><dd>4 GB</dd>
              </dl>
            </div>
          </div>

          <div class="dl-holo-wrap is-mac">
            <a href="/dl/mac" class="platform-card is-live" data-dl-os="mac" data-magnetic data-magnetic-strength="8" aria-label="Download Evo Studio for macOS">
              <span class="platform-os">
                <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
                <span>macOS</span>
              </span>
              <span class="platform-meta">${d({en:"Apple Silicon (M-series)",id:"Apple Silicon (seri M)"})}</span>
              <span class="platform-status is-ready">${d({en:"Download →",id:"Unduh →"})}</span>
            </a>
            <div class="dl-hologram is-right" aria-hidden="true">
              <div class="holo-head">
                <span class="holo-dot"></span>
                <span>MIN. REQUIREMENTS // macOS</span>
              </div>
              <dl class="holo-grid">
                <dt>OS</dt><dd>macOS 11 Big Sur<br>(macOS 26 for stem separation)</dd>
                <dt>CPU</dt><dd>Apple Silicon, M1 (Intel Macs are not supported)</dd>
                <dt>RAM</dt><dd>8 GB</dd>
                <dt>SSD</dt><dd>15 GB free space</dd>
                <dt>GPU</dt><dd>Built into the Apple chip</dd>
                <dt>VRAM</dt><dd>Shared with RAM</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
      <div class="intro-scroll-hint" aria-hidden="true">
        <span class="intro-line"></span>
        <span>SCROLL</span>
      </div>
    </section>
  `;const a=e.querySelector("#intro-waves"),i=e.querySelector("#intro");if(!a||!i)return;const s=a.getContext("2d");if(!s)return;const t=()=>{const $=Math.min(window.devicePixelRatio||1,2),M=i.getBoundingClientRect();a.width=Math.max(1,Math.floor(M.width*$)),a.height=Math.max(1,Math.floor(M.height*$)),a.style.width=`${M.width}px`,a.style.height=`${M.height}px`,s.setTransform($,0,0,$,0,0)};t(),window.addEventListener("resize",t,{passive:!0});const n=_(),l=e.querySelector(".intro-logo-wrap"),c=($,M)=>{const C=i.clientWidth,S=i.clientHeight,T=C/2,p=S*.43;s.clearRect(0,0,C,S);const b=s.createRadialGradient(T,p,8,T,p,Math.min(C,S)*.46);b.addColorStop(0,`rgba(45, 123, 255, ${(.22*M).toFixed(3)})`),b.addColorStop(.5,`rgba(20, 146, 200, ${(.06*M).toFixed(3)})`),b.addColorStop(1,"rgba(0, 0, 0, 0)"),s.fillStyle=b,s.fillRect(0,0,C,S);const P=9,k=140;for(let A=0;A<P;A++){const B=(A-(P-1)/2)/((P-1)/2),O=(1-M*.72)*(S*.24)+18;s.beginPath();for(let y=0;y<=k;y++){const w=y/k,L=w*C,I=Math.abs(w-.5)*2,z=Math.sin(w*Math.PI),f=Math.sin(w*14+$*(1.5+A*.14)+B*2.1)*(16+Math.abs(B)*14)+Math.cos(w*27-$*1.1+A)*6,x=1-Math.exp(-Math.pow(I*3.1,2)),D=p+B*O*(.28+.72*x)+f*z*(.35+.65*(1-M*.45));y===0?s.moveTo(L,D):s.lineTo(L,D)}const V=205+B*24,g=(.14+(1-Math.abs(B))*.34)*(.35+.65*M);s.strokeStyle=`hsla(${V}, 95%, 64%, ${g.toFixed(3)})`,s.lineWidth=A===Math.floor(P/2)?2.1:1.1,s.stroke()}const E=3;for(let A=0;A<E;A++){const O=92+A*26+Math.sin($*1.2+A*1.4)*5+(1-M)*190;s.beginPath();const V=$*(.35-A*.1)+A*1.9;s.arc(T,p,Math.max(10,O),V,V+Math.PI*(1.15-A*.14)),s.strokeStyle=`rgba(106, 174, 255, ${((.36-A*.09)*M).toFixed(3)})`,s.lineWidth=A===0?1.8:1.1,s.stroke()}};if(n){c(.8,1),l?.classList.add("is-assembled");return}let r=0,o=!0;const u=performance.now();new IntersectionObserver(([$])=>{o=$.isIntersecting,o&&!r&&(r=requestAnimationFrame(v))},{threshold:.01}).observe(i);const v=$=>{if(!o){r=0;return}const M=($-u)/1e3,C=Math.min(1,M/1.65),S=1-Math.pow(1-C,3);c(M,S),S>.55&&l?.classList.add("is-assembled"),r=requestAnimationFrame(v)};r=requestAnimationFrame(v)}const rt="modulepreload",lt=function(e){return"/"+e},Le={},dt=function(a,i,s){let t=Promise.resolve();if(i&&i.length>0){let l=function(o){return Promise.all(o.map(u=>Promise.resolve(u).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};document.getElementsByTagName("link");const c=document.querySelector("meta[property=csp-nonce]"),r=c?.nonce||c?.getAttribute("nonce");t=l(i.map(o=>{if(o=lt(o),o in Le)return;Le[o]=!0;const u=o.endsWith(".css"),h=u?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${o}"]${h}`))return;const v=document.createElement("link");if(v.rel=u?"stylesheet":rt,u||(v.as="script"),v.crossOrigin="",v.href=o,r&&v.setAttribute("nonce",r),document.head.appendChild(v),u)return new Promise(($,M)=>{v.addEventListener("load",$),v.addEventListener("error",()=>M(new Error(`Unable to preload CSS for ${o}`)))})}))}function n(l){const c=new Event("vite:preloadError",{cancelable:!0});if(c.payload=l,window.dispatchEvent(c),!c.defaultPrevented)throw l}return t.then(l=>{for(const c of l||[])c.status==="rejected"&&n(c.reason);return a().catch(n)})},$e="/evostudio-assets/captures/session-evo-blue.webp";function ct(e){const a=window.innerWidth<900,i=_(),s=!a&&!i;if(e.innerHTML=`
    <section id="studio-hero" class="hero3d-section ${s?"is-3d":"is-static"}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${s?'<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>':""}

        <!-- Crisp 1:1 native Arrangement view that glides forward as you scroll -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${$e}"
              alt="Evo Studio Arrangement workspace in Evo Blue"
              width="1904"
              height="1041"
              decoding="async"
            />
            <div class="hero3d-screen-badge" aria-hidden="true">
              <span class="dot"></span>
              <span>EVO STUDIO // ARRANGEMENT</span>
            </div>
          </div>
        </div>

        <div class="hero3d-hud container">
          <div class="hero3d-copy">
            <span class="eyebrow">${d({en:"Built for Studio & Stage",id:"Dibangun untuk Studio & Panggung"})}</span>
            <h2 id="hero3d-title" class="hero3d-title">
              ${d({en:"One engine. From first note to live spotlight.",id:"Satu mesin. Dari nada pertama sampai sorot panggung."})}
            </h2>
            <p class="hero3d-desc">
              ${d({en:"Craft mixes with surgical speed, split full songs into 7 stems offline, tune vocals effortlessly, and command the stage — all inside one unified workstation.",id:"Rancang aransemen dan mixing secepat ide mengalir — pisahkan lagu menjadi 7 stem offline, rapikan nada vokal dengan mulus, dan kendalikan panggung dari satu workstation."})}
            </p>
          </div>
          <a href="#live-console" class="btn-ghost hero-jump-btn" data-magnetic>
            ${d({en:"Try Interactive Console ↓",id:"Coba Konsol Interaktif ↓"})}
          </a>
        </div>
      </div>
    </section>
  `,!s)return;const t=e.querySelector("#studio-hero"),n=e.querySelector("#hero3d-canvas"),l=e.querySelector("#hero3d-popout");if(!t||!n||!l)return;const c=async()=>{const o=await dt(()=>import("./vendor-three-g-KR8U18.js"),[]),u=new o.WebGLRenderer({canvas:n,antialias:!0,alpha:!0,powerPreference:"high-performance"});u.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),u.setSize(window.innerWidth,window.innerHeight),u.toneMapping=o.ACESFilmicToneMapping,u.toneMappingExposure=1.22;const h=new o.Scene;h.fog=new o.FogExp2(198159,.055);const v=new o.PerspectiveCamera(40,window.innerWidth/window.innerHeight,.1,60);v.position.set(0,.35,8.6),v.lookAt(0,.15,0),h.add(new o.HemisphereLight(8964351,330004,.7));const $=new o.DirectionalLight(12772607,1.5);$.position.set(4,5,6),h.add($);const M=new o.PointLight(2980863,10,18);M.position.set(-4.8,1.8,2.2),h.add(M);const C=new o.PointLight(4180223,8,18);C.position.set(4.8,-1,2.6),h.add(C);const S=new o.Group;h.add(S);const T=4.9,p=2.74,b=.16,P=new o.Shape;P.moveTo(-T/2+b,-p/2),P.lineTo(T/2-b,-p/2),P.quadraticCurveTo(T/2,-p/2,T/2,-p/2+b),P.lineTo(T/2,p/2-b),P.quadraticCurveTo(T/2,p/2,T/2-b,p/2),P.lineTo(-T/2+b,p/2),P.quadraticCurveTo(-T/2,p/2,-T/2,p/2-b),P.lineTo(-T/2,-p/2+b),P.quadraticCurveTo(-T/2,-p/2,-T/2+b,-p/2);const k=new o.ExtrudeGeometry(P,{depth:.08,bevelEnabled:!0,bevelThickness:.045,bevelSize:.045,bevelSegments:5});k.center();const E=new o.Mesh(k,new o.MeshStandardMaterial({color:725536,metalness:.82,roughness:.22}));S.add(E);const A=new o.PlaneGeometry(5.8,3.6),B=new o.MeshBasicMaterial({color:2980863,transparent:!0,opacity:.09}),O=new o.Mesh(A,B);O.position.z=-.18,S.add(O);const g=new o.TextureLoader().load($e);g.colorSpace=o.SRGBColorSpace,g.anisotropy=Math.min(8,u.capabilities.getMaxAnisotropy());const y=new o.Mesh(new o.PlaneGeometry(4.66,2.55),new o.MeshBasicMaterial({map:g}));y.position.z=.09,S.add(y);const w=new o.Mesh(new o.TorusGeometry(3.45,.012,16,128),new o.MeshBasicMaterial({color:4180223,transparent:!0,opacity:.34}));w.rotation.set(Math.PI*.38,.22,.15),S.add(w);const L=new o.Mesh(new o.TorusGeometry(4.1,.008,12,128),new o.MeshBasicMaterial({color:6991615,transparent:!0,opacity:.2}));L.rotation.set(Math.PI*.56,-.32,.4),S.add(L);const I=new o.Group;I.position.y=-2.15;const z=new o.Mesh(new o.TorusGeometry(3.6,.018,16,128),new o.MeshBasicMaterial({color:2980863,transparent:!0,opacity:.4}));z.rotation.x=Math.PI/2,I.add(z);const f=new o.Mesh(new o.RingGeometry(1.7,3.6,96),new o.MeshBasicMaterial({color:1790648,transparent:!0,opacity:.09,side:o.DoubleSide}));f.rotation.x=Math.PI/2,I.add(f),h.add(I);const x=new o.Group,D=new o.SphereGeometry(.068,14,14),U=[],m=16;for(let G=0;G<m;G++){const K=G/m*Math.PI*2,de=3.5+G%2*.55,ce=new o.MeshBasicMaterial({color:G%3===0?4180223:G%3===1?6991615:11853055,transparent:!0,opacity:.85}),se=new o.Mesh(D,ce);se.position.set(Math.cos(K)*de,Math.sin(K*2)*.65,Math.sin(K)*1.45),x.add(se),U.push(se)}S.add(x);const R=140,q=new Float32Array(R*3);for(let G=0;G<R;G++)q[G*3]=(Math.random()-.5)*18,q[G*3+1]=(Math.random()-.5)*9,q[G*3+2]=(Math.random()-.5)*12-1;const j=new o.BufferGeometry;j.setAttribute("position",new o.BufferAttribute(q,3));const H=new o.Points(j,new o.PointsMaterial({color:10409215,size:.04,transparent:!0,opacity:.48}));h.add(H);let ne=0,W=0;window.addEventListener("pointermove",G=>{ne=(G.clientX/window.innerWidth-.5)*2,W=(G.clientY/window.innerHeight-.5)*2},{passive:!0});const J=()=>{v.aspect=window.innerWidth/window.innerHeight,v.updateProjectionMatrix(),u.setSize(window.innerWidth,window.innerHeight)};window.addEventListener("resize",J,{passive:!0});let Q=!0,ee=0;new IntersectionObserver(([G])=>{Q=G.isIntersecting,Q&&!ee&&(ee=requestAnimationFrame(le))},{threshold:0}).observe(t);const le=G=>{if(!Q){ee=0;return}const K=G*.001,de=t.getBoundingClientRect(),ce=Math.max(1,t.offsetHeight-window.innerHeight),se=Math.max(0,Math.min(1,-de.top/ce)),Oe=se<.65?se/.65:1,ue=1-Math.pow(1-Oe,3);S.position.y=Math.sin(K*.85)*.09*(1-ue*.7),S.rotation.y+=(ne*.22*(1-ue)-S.rotation.y)*.06,S.rotation.x+=((-W*.12-.04)*(1-ue)-S.rotation.x)*.06,w.rotation.z=K*.12,L.rotation.z=-K*.08,I.rotation.y=K*.09,x.rotation.y=K*.18,U.forEach((Ve,Ge)=>{const He=.72+.58*Math.abs(Math.sin(K*2.1+Ge*.55));Ve.scale.setScalar(He)}),H.rotation.y=K*.015,v.position.z+=(8.6-ue*5-v.position.z)*.1,v.position.y+=(.32-ue*.22-v.position.y)*.1,v.lookAt(0,.08,0),u.render(h,v);const Se=.56,Me=Math.max(0,Math.min(1,(se-Se)/(1-Se))),ye=1-Math.pow(1-Me,3);l.style.opacity=ye.toFixed(3),l.style.transform=`translate3d(0, ${((1-ye)*28).toFixed(1)}px, 0) scale(${(.92+ye*.08).toFixed(3)})`,n.style.opacity=(1-Math.max(0,(Me-.45)/.55)).toFixed(3),ee=requestAnimationFrame(le)};ee=requestAnimationFrame(le)},r=new IntersectionObserver(([o])=>{o.isIntersecting&&(r.disconnect(),c().catch(()=>{t.classList.remove("is-3d"),t.classList.add("is-static")}))},{rootMargin:"400px 0px"});r.observe(t)}const Ce=[{name:{en:"Vocals",id:"Vokal"},color:"#FF4F93"},{name:{en:"Backing",id:"Backing"},color:"#D44BE0"},{name:{en:"Drums",id:"Drum"},color:"#3B8CFF"},{name:{en:"Bass",id:"Bass"},color:"#2FB57C"},{name:{en:"Guitar",id:"Gitar"},color:"#FF7A2E"},{name:{en:"Piano",id:"Piano"},color:"#E6B422"},{name:{en:"Other",id:"Lainnya"},color:"#22C4C4"}],Te=["#2F6FD6","#7A4FD0","#C3C71F","#2F9A68","#B8479C"],ut=[{key:"1",label:"Ambient",loop:!1},{key:"2",label:"Riser",loop:!1},{key:"3",label:"Crowd",loop:!1},{key:"4",label:"Impact",loop:!1},{key:"5",label:"Shaker",loop:!0},{key:"6",label:"Vocal Chop",loop:!1},{key:"7",label:"Clap",loop:!1},{key:"8",label:"Drop",loop:!1}],Be=[14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39];function pt(e){e.innerHTML=`
    <section id="live-console" class="section-block lc-section grid-bg" aria-labelledby="lc-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${d({en:"Interactive Stage Demo",id:"Demo Panggung Interaktif"})}</span>
          <h2 id="lc-title" class="section-title">
            <strong>Blue Moonlite</strong> — ${d({en:"Feel the control",id:"Rasakan kendalinya"})}
          </h2>
          <p class="section-lead">
            ${d({en:"Solo any instrument, jump cleanly between Intro, Verse, Chorus, Bridge, and Outro on the beat, shift tempo or key on the fly, and fire 8 tempo-synced stage pads right here.",id:"Solo instrumen mana saja, lompat antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, ubah tempo atau kunci nada seketika, dan picu 8 pad panggung langsung di sini."})}
          </p>
        </div>

        <div class="lc-desk reveal" role="region" aria-label="Blue Moonlite Interactive Console">
          <!-- Transport & Scope -->
          <div class="lc-lcd">
            <button type="button" class="lc-play-btn" id="lc-play" data-console-play data-magnetic aria-label="Play / Stop Blue Moonlite" aria-pressed="false">
              <svg class="ic-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>
              <svg class="ic-stop" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>
            </button>
            <div class="lc-scope-wrap">
              <canvas id="lc-scope" class="lc-scope" width="840" height="72" role="slider" tabindex="0" aria-label="Blue Moonlite playback position"></canvas>
              <div class="lc-sync-bar">
                <div class="lc-pulse" id="lc-pulse" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <span id="lc-grid-label" class="lc-grid-label">${d({en:"Next bar",id:"Awal bar berikutnya"})}</span>
                <span class="lc-meta">4/4 · 7 STEMS · <span id="lc-bpm-head">112</span> BPM · LOOP ON</span>
              </div>
            </div>
            <div class="lc-pos" id="lc-pos" aria-live="off">1.1</div>
          </div>

          <!-- 5 Song Sections (quantized bar jump) -->
          <div class="lc-secs" role="group" aria-label="Song Sections">
            ${Ee.map((p,b)=>`
              <button type="button" class="lc-sec-btn" data-sec="${b}" style="--sc:${Te[b]}">
                <span>${p}</span>
              </button>
            `).join("")}
          </div>

          <!-- Main Body: 7 Stems Mixer + Controls & 8 SFX Pads -->
          <div class="lc-grid">
            <div class="lc-mixer" role="group" aria-label="7-Stem Live Mixer">
              ${Ce.map((p,b)=>`
                <div class="lc-strip" data-stem="${b}" style="--sc:${p.color}">
                  <span class="lc-strip-name">${d(p.name)}</span>
                  <div class="lc-meter" aria-hidden="true"><i id="lc-m-${b}"></i></div>
                  <div class="lc-ms">
                    <button type="button" class="lc-m" data-mute="${b}" aria-pressed="false" aria-label="Mute ${p.name.en}">M</button>
                    <button type="button" class="lc-s" data-solo="${b}" aria-pressed="false" aria-label="Solo ${p.name.en}">S</button>
                  </div>
                </div>
              `).join("")}
            </div>

            <div class="lc-side">
              <div class="lc-nums">
                <div class="lc-num">
                  <span class="lc-num-label">TEMPO</span>
                  <div class="lc-stepper">
                    <button type="button" data-bpm="-4" aria-label="Tempo -4">−</button>
                    <output id="lc-bpm">112</output>
                    <button type="button" data-bpm="4" aria-label="Tempo +4">+</button>
                  </div>
                </div>
                <div class="lc-num">
                  <span class="lc-num-label">TRANSPOSE</span>
                  <div class="lc-stepper">
                    <button type="button" data-key="-1" aria-label="Transpose -1">−</button>
                    <output id="lc-key">0</output>
                    <button type="button" data-key="1" aria-label="Transpose +1">+</button>
                  </div>
                </div>
              </div>

              <div class="lc-pads-box" role="group" aria-label="Live SFX Pads (Keys 1 to 8)">
                <div class="lc-pads-head">
                  <strong>SFX Pad</strong>
                  <span>SYNC · 1 BEAT · KEYS 1–8</span>
                </div>
                <div class="lc-pads">
                  ${ut.map((p,b)=>`
                    <button type="button" class="lc-pad" data-live-pad="${b}" data-cursor="pad" aria-pressed="false">
                      <kbd>${p.key}</kbd>
                      <span>${p.label}</span>
                      ${p.loop?"<small>↻ LOOP</small>":""}
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
          </div>

          <div class="lc-footer">
            <span id="lc-status" class="lc-status" role="status" aria-live="polite">
              ${d({en:"Ready — press Play or tap anywhere to start looping Blue Moonlite",id:"Siap — tekan Play atau klik di mana saja untuk memutar Blue Moonlite"})}
            </span>
            <button type="button" class="lc-reset" id="lc-reset">
              ${d({en:"Reset mix",id:"Reset mix"})}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;const a=e.querySelector("#lc-play"),i=e.querySelector("#lc-scope"),s=e.querySelector("#lc-pos"),t=e.querySelector("#lc-bpm"),n=e.querySelector("#lc-bpm-head"),l=e.querySelector("#lc-key"),c=e.querySelector("#lc-pulse"),r=e.querySelector("#lc-grid-label"),o=e.querySelector("#lc-status"),u=Array.from(e.querySelectorAll("[data-sec]")),h=Array.from(e.querySelectorAll("[data-live-pad]")),v=Array.from(e.querySelectorAll(".lc-strip")),$=Ce.map((p,b)=>e.querySelector(`#lc-m-${b}`));a?.addEventListener("click",()=>F.toggleSong()),u.forEach((p,b)=>p.addEventListener("click",()=>F.cueSection(b))),h.forEach(p=>p.addEventListener("click",()=>F.triggerLivePad(Number(p.dataset.livePad)))),e.querySelectorAll("[data-bpm]").forEach(p=>p.addEventListener("click",()=>{const b=F.snapshot();F.setBpm(b.bpm+Number(p.dataset.bpm))})),e.querySelectorAll("[data-key]").forEach(p=>p.addEventListener("click",()=>{const b=F.snapshot();F.setKey(b.key+Number(p.dataset.key))})),e.querySelectorAll("[data-mute]").forEach(p=>p.addEventListener("click",()=>F.toggleMute(Number(p.dataset.mute)))),e.querySelectorAll("[data-solo]").forEach(p=>p.addEventListener("click",()=>F.toggleSolo(Number(p.dataset.solo)))),e.querySelector("#lc-reset")?.addEventListener("click",()=>F.resetMix()),i?.addEventListener("click",p=>{const b=i.getBoundingClientRect(),P=(p.clientX-b.left)/b.width;F.seekBeat(P*ie)}),i?.addEventListener("keydown",p=>{const b=F.snapshot();p.key==="ArrowRight"?(p.preventDefault(),F.seekBeat(b.beat+4)):p.key==="ArrowLeft"&&(p.preventDefault(),F.seekBeat(b.beat-4))}),document.addEventListener("keydown",p=>{if(p.ctrlKey||p.metaKey||p.altKey||p.repeat)return;const b=p.target?.tagName;b==="INPUT"||b==="TEXTAREA"||b==="SELECT"||/^[1-8]$/.test(p.key)&&F.triggerLivePad(Number(p.key)-1)});const M=i?.getContext("2d"),C=(p,b)=>{if(!i||!M)return;const P=i.width,k=i.height;M.clearRect(0,0,P,k);const E=Be.length,A=P/E,B=b?p%ie/ie:0,O=[0,16,24,48,56,80];for(let g=0;g<5;g++){const y=O[g]/ie*P,w=O[g+1]/ie*P;M.fillStyle=`${Te[g]}16`,M.fillRect(y,0,w-y,k)}for(let g=0;g<E;g++){const y=g/E,w=Be[g]/76,L=Math.max(4,w*(k-14)),I=g*A,z=(k-L)/2;M.fillStyle=y<=B?"#3fc8ff":"rgba(163, 176, 198, 0.36)",M.fillRect(I,z,Math.max(2,A*.68),L)}const V=B*P;M.fillStyle="#fff",M.fillRect(Math.max(0,V-1.5),0,3,k)};let S=F.snapshot();F.onChange(p=>{S=p,a&&(a.setAttribute("aria-pressed",String(p.playing)),a.classList.toggle("is-playing",p.playing||p.loading)),t&&(t.textContent=String(p.bpm)),n&&(n.textContent=String(p.bpm)),l&&(l.textContent=`${p.key>0?"+":""}${p.key}`);const b=Math.floor(p.beat/4)+1,P=Math.floor(p.beat)%4;s&&(s.textContent=`${b}.${P+1}`),c&&c.querySelectorAll("i").forEach((E,A)=>E.classList.toggle("on",p.playing&&A===P)),r&&(p.queued!=null?(r.textContent=`${Ee[p.queued]} · ${4-P}`,r.classList.add("waiting")):(r.innerHTML=d({en:"Next bar",id:"Awal bar berikutnya"}),r.classList.remove("waiting"))),u.forEach((k,E)=>{k.classList.toggle("is-now",p.playing&&p.section===E),k.classList.toggle("is-next",p.queued===E)}),v.forEach((k,E)=>{const A=F.isAudible(E);k.classList.toggle("is-off",!A),k.querySelector("[data-mute]")?.setAttribute("aria-pressed",String(p.mute[E])),k.querySelector("[data-solo]")?.setAttribute("aria-pressed",String(p.solo[E]));const B=$[E];if(B){const O=p.playing&&A?Math.min(1,Math.sqrt((p.levels[E]||0)*1.65)):.025;B.style.transform=`scaleY(${O.toFixed(3)})`}}),h.forEach((k,E)=>{const A=p.pads[E]||0,B=!!(A&1),O=!!(A&2);k.classList.toggle("is-hit",B),k.classList.toggle("is-armed",O),k.setAttribute("aria-pressed",String(B))}),o&&(p.error?o.textContent=p.error:p.loading?o.innerHTML=d({en:"Preparing multitrack stage session…",id:"Menyiapkan sesi multitrack…"}):p.playing?o.innerHTML=d({en:"Now playing — try muting stems, jumping sections, or triggering pads 1–8",id:"Sedang diputar — coba mute stem, lompat section, atau tekan pad 1–8"}):p.autoplayBlocked?o.innerHTML=d({en:"Tap Play or click anywhere to hear Blue Moonlite",id:"Tekan Play atau klik di mana saja untuk memutar Blue Moonlite"}):o.innerHTML=d({en:"Paused — press Play to continue",id:"Dijeda — tekan Play untuk melanjutkan"}))});const T=()=>{C(S.beat,S.playing),requestAnimationFrame(T)};T()}const gt=[{tag:"INTRO",color:"#2f6fd6",line:"[Intro: pads, plucks, light percussion]"},{tag:"VERSE",color:"#7a4fd0",line:"[Verse: drums and bass enter, muted guitar]  (mm, mm)"},{tag:"CHORUS",color:"#c3c71f",line:"[Chorus: full band, catchy synth hook, vocal chops]  (ooh, ooh-ooh) (oh-oh, ooh)"},{tag:"BRIDGE",color:"#2f9a68",line:"[Bridge: breakdown, piano and airy pads]  (aah)"},{tag:"CHORUS",color:"#c3c71f",line:"[Chorus: full band]  (ooh, ooh-ooh)"},{tag:"OUTRO",color:"#b8479c",line:"[Outro: same chords as intro, ends on the downbeat, no fade]"}];function mt(e){e.innerHTML=`
    <section id="lyrics" class="section-block lyrics-section" aria-labelledby="lyrics-title">
      <div class="container">
        <div class="split-layout split-right">
          <div class="split-visual" data-slide="left">
            <div class="lyrics-cinema capture-frame tilt-3d">
              <video
                id="perf-video-lyrics"
                class="perf-video is-active"
                src="/evostudio-assets/video/perf-lyrics.mp4"
                autoplay
                muted
                loop
                playsinline
                preload="metadata"
                aria-label="Evo Studio Performance View playing Blue Moonlite with synced LRCLIB lyrics"
              ></video>
              <video
                id="perf-video-viz"
                class="perf-video"
                src="/evostudio-assets/video/perf-visualizer.mp4"
                autoplay
                muted
                loop
                playsinline
                preload="metadata"
                aria-label="Evo Studio Performance View cycling Aurora Bars, Quantum Orb, and Harmonic Ribbon visualizers"
              ></video>
              <button type="button" class="cinema-toggle" id="cinema-toggle" aria-pressed="true">
                ${d({en:"Pause",id:"Jeda"})}
              </button>
            </div>
          </div>

          <div class="split-copy" data-slide="right">
            <div class="section-head">
              <span class="eyebrow">${d({en:"Stage Lyrics & Live Visuals",id:"Lirik Panggung & Visual Live"})}</span>
              <h2 id="lyrics-title" class="section-title">
                <strong>Lyrics</strong> &amp; ${d({en:"Stage Visualizer",id:"Visualizer Panggung"})}
              </h2>
              <p class="section-lead">
                ${d({en:"Built directly into Performance View: fetch time-synced lyrics from LRCLIB and energize any stage with reactive Aurora Bars, Quantum Orb, and Harmonic Ribbon visuals.",id:"Menyatu langsung di Performance View: tampilkan lirik tersinkron LRCLIB dan hidupkan suasana panggung dengan visual reaktif Aurora Bars, Quantum Orb, serta Harmonic Ribbon."})}
              </p>
            </div>

            <div class="lyrics-deck is-compact">
              <div class="lyrics-topbar">
                <div class="lyrics-track-meta">
                  <span class="lyrics-pill-dot" aria-hidden="true"></span>
                  <strong>Blue Moonlite</strong>
                  <span class="lyrics-meta-sub">112 BPM · 4/4 · Am</span>
                </div>
                <div class="lyrics-modes" role="tablist" aria-label="Performance view footage">
                  <button type="button" role="tab" class="lyrics-mode-btn is-active" aria-selected="true" data-vid-tab="lyrics">
                    ${d({en:"LRCLIB Synced Lyrics",id:"Lirik Tersinkron LRCLIB"})}
                  </button>
                  <button type="button" role="tab" class="lyrics-mode-btn" aria-selected="false" data-vid-tab="viz">
                    ${d({en:"Stage Visualizers",id:"Visualizer Panggung"})}
                  </button>
                </div>
              </div>

              <div class="lyric-strip is-compact" id="lyric-strip" aria-label="Blue Moonlite lyric cues">
                ${gt.map(r=>`
                  <div class="lyric-card" style="--lc:${r.color}">
                    <span class="lyric-tag">${r.tag}</span>
                    <span>${r.line}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const a=Array.from(e.querySelectorAll("[data-vid-tab]")),i=e.querySelector("#perf-video-lyrics"),s=e.querySelector("#perf-video-viz"),t=e.querySelector("#cinema-toggle");let n="lyrics",l=!1;const c=()=>n==="lyrics"?i:s;a.forEach(r=>{r.addEventListener("click",()=>{n=r.dataset.vidTab==="viz"?"viz":"lyrics",a.forEach(o=>{const u=o===r;o.classList.toggle("is-active",u),o.setAttribute("aria-selected",String(u))}),i?.classList.toggle("is-active",n==="lyrics"),s?.classList.toggle("is-active",n==="viz"),l||c()?.play().catch(()=>{})})}),t?.addEventListener("click",()=>{l=!l,t.setAttribute("aria-pressed",String(!l)),t.innerHTML=d(l?{en:"Play",id:"Putar"}:{en:"Pause",id:"Jeda"}),l?(i?.pause(),s?.pause()):(i?.play().catch(()=>{}),s?.play().catch(()=>{}))})}const ae=[{id:"drag-drop",cat:"arrange",title:{en:"Drag & Drop Workflow",id:"Alur Kerja Drag & Drop"},summary:{en:"Move from inspiration to sound in seconds — drag audio, folders, and plugins straight onto any track.",id:"Ubah ide menjadi suara dalam hitungan detik — seret audio, folder, dan plugin langsung ke track mana pun."},detail:{en:"Bring entire multitrack stems onto the timeline in one drop, place instruments where you need them, or drop effects straight onto a single clip as Event FX.",id:"Bawa seluruh stem multitrack ke timeline sekaligus, susun instrumen tanpa ribet, atau jatuhkan efek tepat ke satu klip sebagai Event FX."},img:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:89,y:18,label:{en:"Instruments, Effects, Files & Pool tabs",id:"Tab Instruments, Effects, Files & Pool"}},{x:46,y:45,label:{en:"Drop zone on timeline clips & lanes",id:"Area lepas di klip & lajur timeline"}}]},{id:"integrated-tracks",cat:"arrange",title:{en:"Chord Track, Arranger & Tempo System",id:"Chord Track, Arranger & Sistem Tempo"},summary:{en:"Chord Track harmony lanes, draggable Arranger blocks, Tempo ramps, Markers, and Signature changes locked together.",id:"Lajur harmoni Chord Track, blok Arranger yang bisa digeser, perubahan Tempo, Marker, dan Birama menyatu di atas timeline."},detail:{en:"Keep your entire song structure clear and adaptable: view chord progressions across the Chord Track, reorder full Intro/Verse/Chorus blocks on the Arranger Track (moving audio, MIDI, markers, and automation together), and shape effortless tempo transitions.",id:"Jaga struktur lagu tetap rapi dan fleksibel: pantau progresi akor di Chord Track, urutkan ulang blok Intro/Verse/Chorus langsung di Arranger Track (audio, MIDI, marker, dan otomasi ikut berpindah), serta bentuk transisi tempo dengan presisi."},img:"/evostudio-assets/captures/session-tempo-arranger.webp",callouts:[{x:38,y:19.5,label:{en:"Tempo & Signature Track",id:"Track Tempo & Birama"}},{x:56,y:15.5,label:{en:"Chord & Arranger Sections + Flag Markers",id:"Section Chord & Arranger + Marker Bendera"}}]},{id:"section-jumping",cat:"arrange",title:{en:"Section Jumping & Auto Next",id:"Section Jumping & Auto Next"},summary:{en:"Jump between Intro, Verse, Chorus, Bridge, and Outro cleanly on the beat, or chain songs automatically.",id:"Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan."},detail:{en:"Stay flexible during live worship, concerts, or rehearsals. Queue section jumps quantized to the bar and choose Ready, Continue, or Crossfade when each song finishes.",id:"Tetap fleksibel di panggung konser, ibadah, maupun latihan. Antrekan lompatan bagian tepat di awal bar dan pilih Ready, Continue, atau Crossfade di akhir lagu."},img:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:25,y:12,label:{en:"At End: Ready / Continue / Crossfade",id:"At End: Ready / Continue / Crossfade"}},{x:52,y:18,label:{en:"Arranger sections with Repeat / Skip",id:"Bagian Arranger dengan Repeat / Skip"}}]},{id:"audio-editing",cat:"arrange",title:{en:"Gain Envelope, Bend & Time Stretch",id:"Gain Envelope, Bend & Time Stretch"},summary:{en:"Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and high-fidelity time stretch.",id:"Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch berkualitas tinggi."},detail:{en:"Sculpt dynamic clip volume directly on the waveform, tighten transients non-destructively with Audio Bend, Alt-drag edges to stretch, and match the ideal stretch mode per track.",id:"Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi untuk time-stretch, dan pilih mode stretch paling pas untuk tiap track."},img:"/evostudio-assets/captures/session-bend.webp",callouts:[{x:42.5,y:4.5,label:{en:"Audio Bend & Stretch mode selector",id:"Pemilih mode Audio Bend & Stretch"}},{x:52,y:26,label:{en:"Clip Gain Envelope nodes",id:"Titik Gain Envelope klip"}}]},{id:"event-fx",cat:"arrange",title:{en:"Event FX & Audio Editor",id:"Event FX & Audio Editor"},summary:{en:"Dedicated per-clip effects with Tail, Render, and Restore — plus a full waveform Audio Editor.",id:"Efek khusus per klip lengkap dengan Tail, Render, dan Restore — ditambah editor waveform presisi."},detail:{en:"Process one vocal phrase, snare fill, or guitar swell independently without creating extra mixer tracks or duplicating audio files.",id:"Proses satu frasa vokal, fill snare, atau swell gitar secara terpisah tanpa memenuhi mixer atau menggandakan file audio."},img:"/evostudio-assets/captures/jendela-event-fx.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:50,y:40,label:{en:"Per-clip Event FX rack",id:"Rak Event FX per klip"}}]},{id:"automation-editor",cat:"arrange",title:{en:"Automation Editor & Lanes",id:"Editor & Lajur Otomasi"},summary:{en:"Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.",id:"Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin."},detail:{en:"Sculpt evolving mixes with curved Bezier ramps, expandable sub-lanes per track, and effortless MIDI Learn control.",id:"Bangun dinamika mix yang hidup dengan kurva Bezier halus, sub-lajur terpisah per track, dan kontrol MIDI Learn yang praktis."},img:"/evostudio-assets/captures/session-automation-lanes.webp",callouts:[{x:42,y:21,label:{en:"Curved Volume automation lane",id:"Lajur otomasi Volume melengkung"}},{x:20,y:25,label:{en:"Read / Touch / Latch / Write mode",id:"Mode Read / Touch / Latch / Write"}}]},{id:"midi-fades",cat:"arrange",title:{en:"MIDI Track Fade In / Fade Out",id:"Fade In / Fade Out Klip MIDI"},summary:{en:"Shape smooth velocity and gain fade curves right on any MIDI clip corner.",id:"Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI."},detail:{en:"Pick linear, equal-power, fast, slow, or S-curve fades right on the timeline — applied smoothly even across long held chords and pads.",id:"Pilih kurva linear, equal-power, cepat, lambat, atau S-curve langsung di timeline — bekerja mulus bahkan pada akor dan pad panjang."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:32,y:40.5,label:{en:"Fade In / Out curve on MIDI clip",id:"Kurva Fade In / Out di klip MIDI"}}]},{id:"piano-roll",cat:"midi",title:{en:"Piano Roll & MIDI Properties",id:"Piano Roll & Properti MIDI"},summary:{en:"Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada."},detail:{en:"Spot expressive edits instantly with crisp markers — triangles for Slide glides, arrows for Portamento transitions, and tabbed expression lanes right underneath.",id:"Kenali ekspresi tiap nada seketika: segitiga untuk luncuran Slide, panah untuk transisi Portamento, dan lajur ekspresi bertab tepat di bawahnya."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:48,y:63,label:{en:"Slide & Portamento note markers",id:"Penanda nada Slide & Portamento"}},{x:32,y:82.5,label:{en:"Per-note Pan expression lane",id:"Lajur ekspresi Pan per nada"}}]},{id:"portamento-action",cat:"midi",title:{en:"Slide & Portamento Automation",id:"Slide & Portamento Otomatis"},summary:{en:"One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.",id:"Slide Notes Automatically dan Portamento Automatically langsung di menu Action & Musical Functions."},detail:{en:"Turn static melodies into soaring, vocal-like synth leads in one click — paired with Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Ubah melodi biasa menjadi lead ekspresif dalam satu klik — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:24,y:80,label:{en:"Auto Slide & Auto Portamento",id:"Auto Slide & Auto Portamento"}}]},{id:"midi-arp",cat:"midi",title:{en:"Built-in MIDI Arpeggiator",id:"Arpeggiator MIDI Bawaan"},summary:{en:"Turn simple chords into rhythmic arpeggios and chopped patterns inside the Piano Roll.",id:"Ubah akor sederhana menjadi pola arpeggio dan chopper ritmis langsung di dalam Piano Roll."},detail:{en:"Preview creative variations live with Arpeggiator and Chopper before committing your favorite groove in a single step.",id:"Pratinjau variasi ritme secara langsung lewat Arpeggiator dan Chopper sebelum menerapkannya ke aransemen."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:74,y:82,label:{en:"Arpeggiator (Alt+A)",id:"Arpeggiator (Alt+A)"}}]},{id:"score-view",cat:"midi",title:{en:"Score View Notation",id:"Notasi Score View"},summary:{en:"Grand-staff sheet music with articulations, slurs, dynamics, pedal marks, and printable PDF export.",id:"Partitur notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, dan ekspor PDF siap cetak."},detail:{en:"Read, refine, and print the exact same MIDI performance as crisp sheet music without exporting to external notation software.",id:"Baca, rapikan, dan cetak permainan MIDI yang sama menjadi partitur rapi tanpa berpindah ke aplikasi lain."},img:"/evostudio-assets/captures/score-grand.webp",fallback:"/evostudio-assets/captures/piano-roll-evo-blue.webp",callouts:[{x:45,y:50,label:{en:"Live grand staff engraving",id:"Partitur notasi real-time"}}]},{id:"channel-rack",cat:"midi",title:{en:"Channel Rack (Pattern)",id:"Channel Rack (Pattern)"},summary:{en:"Fast step-sequenced pattern rows with Swing linked directly to the Piano Roll.",id:"Baris step sequencer cepat dengan Swing yang terhubung langsung ke Piano Roll."},detail:{en:"Sketch tight drum grooves and synth loops effortlessly in the floating Channel Rack, then dive into the Piano Roll for expressive finishing touches.",id:"Susun groove drum dan loop synth secepat kilat di Channel Rack, lalu lanjutkan sentuhan ekspresi di Piano Roll."},img:"/evostudio-assets/captures/midi-channel-rack.webp",fallback:"/evostudio-assets/captures/piano-roll-drum.webp",callouts:[{x:50,y:45,label:{en:"Pattern step rows & swing control",id:"Baris step pattern & kontrol swing"}}]},{id:"chord-audio-midi",cat:"midi",title:{en:"Chord Track & Audio-to-MIDI",id:"Chord Track & Audio-to-MIDI"},summary:{en:"Extract playable notes and drum patterns straight from audio, and follow harmonies on the Chord Track.",id:"Ekstrak not dan pola drum langsung dari audio, serta ikuti harmoni di Chord Track."},detail:{en:"Turn humming, bass lines, or live drum recordings into editable MIDI parts while keeping harmonic symbols crystal clear along the timeline.",id:"Ubah vokal, bass, atau rekaman drum menjadi part MIDI yang bisa diedit sambil menjaga simbol akor tetap jelas sepanjang lagu."},img:"/evostudio-assets/captures/dialog-extract-notes.webp",callouts:[{x:50,y:45,label:{en:"Range & pitch extraction options",id:"Opsi rentang nada ekstraksi"}}]},{id:"evocorrector",cat:"vocal",title:{en:"EvoCorrector Pitch Editor",id:"Editor Pitch EvoCorrector"},summary:{en:"Studio-grade vocal pitch editing built straight into your timeline.",id:"Koreksi nada vokal kelas studio langsung di dalam timeline."},detail:{en:"Shape pitch, drift, vibrato, and formant note by note or dial in musical Auto tuning in seconds — keeping every vocal performance natural and expressive.",id:"Bentuk pitch, drift, vibrato, dan formant nada demi nada atau gunakan mode Auto cepat dalam hitungan detik — menjaga karakter vokal tetap alami dan penuh emosi."},img:"/evostudio-assets/captures/corrector-after.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:48,y:60,label:{en:"Editable vocal pitch blobs",id:"Blok nada vokal yang bisa diedit"}}]},{id:"stem-separation",cat:"vocal",title:{en:"AI Stem Separation (7+1 Stems)",id:"AI Stem Separation (7+1 Stem)"},summary:{en:"Split any full mix offline into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.",id:"Pisahkan lagu utuh secara offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental."},detail:{en:"Turn any finished song into isolated stems for live backing tracks, remixes, or focused rehearsals — GPU-accelerated offline with Multitrack or single-track Consolidate options.",id:"Ubah lagu jadi menjadi lajur stem terpisah untuk backing track panggung, remix, maupun latihan band — cepat dan offline dengan akselerasi GPU, lengkap dengan mode Multitrack atau Consolidate."},img:"/evostudio-assets/captures/dialog-separate-stems.webp",callouts:[{x:50,y:38,label:{en:"7 Stems + Instrumental picker",id:"Pemilih 7 Stem + Instrumental"}},{x:46,y:79,label:{en:"Consolidate option",id:"Opsi Consolidate"}}]},{id:"stage-visualizer",cat:"live",title:{en:"Integrated Stage Visualizer",id:"Visualizer Panggung Terpadu"},summary:{en:"Dynamic Aurora Bars, Quantum Orb, Harmonic Ribbon, and Spectrum visuals built into Performance Mode.",id:"Visualizer dinamis Aurora Bars, Quantum Orb, Harmonic Ribbon, dan Spektrum langsung di Performance Mode."},detail:{en:"Give your live show visual energy that reacts to every beat, paired right alongside our dedicated LRCLIB Lyrics view below.",id:"Hadirkan energi visual panggung yang bereaksi di setiap ketukan, berdampingan mulus dengan tampilan lirik LRCLIB khusus."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:14,y:74,label:{en:"Live Stage Visualizer modes",id:"Mode Visualizer Panggung Live"}}]},{id:"evonotes-evodownload",cat:"browser",title:{en:"Built-in Browser, EvoNotes & EvoDownload",id:"Browser Bawaan, EvoNotes & EvoDownload"},summary:{en:"All-in-one asset browser, per-channel chord/lyrics notes, and integrated WAV audio downloader.",id:"Browser aset terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV terintegrasi."},detail:{en:"Keep Nashville chord charts and performance cues pinned to every song while importing reference tracks and dragging plugins without ever leaving Evo Studio.",id:"Simpan lembar chord angka dan catatan panggung di setiap lagu sambil mengimpor audio referensi dan menyeret plugin tanpa keluar dari Evo Studio."},img:"/evostudio-assets/captures/evonotes.webp",fallback:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:86,y:20,label:{en:"Instruments, Effects, Files, EvoNotes & EvoDownload",id:"Instruments, Effects, Files, EvoNotes & EvoDownload"}}]},{id:"launcher",cat:"live",title:{en:"Clip & Scene Launcher",id:"Launcher Klip & Scene"},summary:{en:"Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.",id:"Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene."},detail:{en:"Flip instantly between linear song arranging and spontaneous live jamming with quantized clips, loops, and automated Follow Actions.",id:"Berpindah instan antara penyusunan lagu linear dan jamming live dengan klip terkuantisasi, loop, dan Follow Actions otomatis."},img:"/evostudio-assets/captures/launcher.webp",fallback:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:50,y:45,label:{en:"Track × Scene clip matrix",id:"Matriks klip Track × Scene"}}]},{id:"show-performance",cat:"live",title:{en:"Live Mode, Show Page & Setlist Browser",id:"Live Mode, Show Page & Setlist Browser"},summary:{en:"Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.",id:"Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose."},detail:{en:"Built for stress-free stage execution: oversized Tap Tempo, smooth S-curve Tempo Glide, instant song transpose, Panic button, cue mix, and live mini-mixer.",id:"Dirancang tenang dan aman di atas panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose instan, tombol Panic, cue mix, dan mini-mixer live."},img:"/evostudio-assets/captures/show-controls.webp",callouts:[{x:14,y:20,label:{en:"Setlist Browser & Folder Import",id:"Setlist Browser & Impor Folder"}},{x:56,y:55,label:{en:"Live Controls & Performance deck",id:"Kontrol Live & dek Performance"}}]},{id:"sfx-pad",cat:"live",title:{en:"Tempo-Synced SFX Pad",id:"SFX Pad Selaras Tempo"},summary:{en:"4 banks × 8 pads inside Show Page & Performance View for instant drops, risers, and crowd hits.",id:"4 bank × 8 pad di Show Page & Performance View untuk drop, riser, dan efek panggung instan."},detail:{en:"Keep your signature stage cues locked to the beat across every song, complete with dedicated per-pad FX slots and live BPM sync.",id:"Jaga seluruh efek panggung andalanmu selalu tepat di ketukan di setiap lagu, lengkap dengan slot efek per pad dan sinkronisasi BPM otomatis."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:50,y:76,label:{en:"4-Bank SFX Pad (Banks A–D)",id:"SFX Pad 4 Bank (Bank A–D)"}},{x:86,y:36,label:{en:"Quantized Song Sections",id:"Section Lagu Terkuantisasi"}}]},{id:"mixer-routing-card",cat:"mixer",title:{en:"Advanced Mixer Routing",id:"Routing Mixer Lanjutan"},summary:{en:"Visual patch cables, Bus/FX/Aux/VCA routing, pre/post sends, dual pan, and clear sidechain paths.",id:"Kabel patch visual, routing Bus/FX/Aux/VCA, send pre/post, dual pan, dan jalur sidechain yang jernih."},detail:{en:"Instantly see how every track feeds buses, parallel FX chains, and dynamic sidechains — keeping even massive mixes organized and effortless to adjust.",id:"Lihat seketika bagaimana setiap track mengalir ke bus, rantai FX paralel, dan sidechain dinamis — membuat mix besar tetap rapi dan mudah dikendalikan."},img:"/evostudio-assets/captures/mixer-routing-bass.webp",fallback:"/evostudio-assets/captures/mixer-sends-evo-blue.webp",callouts:[{x:38,y:89,label:{en:"Visual OUT → IN routing cables",id:"Kabel routing visual OUT → IN"}}]},{id:"evofx-card",cat:"mixer",title:{en:"22 EvoFX Built-in Plugins",id:"22 Plugin Bawaan EvoFX"},summary:{en:"A complete mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb, and imaging.",id:"Suite mixing & mastering lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb, dan imaging."},detail:{en:"Sculpt polished, release-ready mixes out of the box with cohesive low-latency processors, preset banks, A/B comparison, and instant automation control.",id:"Hasilkan mix siap rilis langsung dari dalam Evo Studio dengan prosesor latensi rendah, bank preset, perbandingan A/B, dan kontrol otomasi instan."},img:"/evostudio-assets/captures/evofx-eq.webp",callouts:[{x:50,y:40,label:{en:"Real-time curve & analyzer display",id:"Kurva & analyzer real-time"}}]},{id:"evopad-evosample",cat:"mixer",title:{en:"EvoPad & EvoSample",id:"EvoPad & EvoSample"},summary:{en:"Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.",id:"Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode."},detail:{en:"Build custom kits in seconds with multi-layer velocity pads, ladder filters, envelopes, choke groups, and built-in FX sends.",id:"Bangun kit drum dan instrumen sampler kustom dalam hitungan detik lengkap dengan filter ladder, envelope, choke group, dan send FX bawaan."},img:"/evostudio-assets/captures/evopad-1.webp",callouts:[{x:28,y:66,label:{en:"8 Banks × 16 velocity pads",id:"8 Bank × 16 pad velocity"}},{x:76,y:40,label:{en:"LP24 Ladder Filter & ADSR",id:"Filter LP24 Ladder & ADSR"}}]},{id:"multi-export",cat:"mixer",title:{en:"Multi Export (Mixdown & Stems)",id:"Multi Export (Mixdown & Stem)"},summary:{en:"Deliver WAV, M4A, and MP3 simultaneously with loudness targeting, loop ranges, and clean reverb tails.",id:"Ekspor WAV, M4A, dan MP3 sekaligus lengkap dengan target loudness, rentang loop, dan ekor reverb yang utuh."},detail:{en:"Render streaming-ready masters and complete stem packages in a single pass, matching your live mix with precision dithering and consistent headroom.",id:"Render master siap rilis dan paket stem lengkap hanya dalam sekali klik, selaras persis dengan mix langsung lengkap dengan presisi dither dan headroom konsisten."},img:"/evostudio-assets/captures/dialog-export-mixdown.webp",callouts:[{x:24,y:42,label:{en:"Simultaneous WAV / M4A / MP3",id:"WAV / M4A / MP3 sekaligus"}},{x:78,y:54,label:{en:"Loudness (-14 LUFS) & true peak",id:"Loudness (-14 LUFS) & true peak"}}]}],ht=[{id:"all",label:{en:"All Modules",id:"Semua Modul"}},{id:"arrange",label:{en:"Arrangement & Edit",id:"Aransemen & Edit"}},{id:"midi",label:{en:"MIDI & Score",id:"MIDI & Partitur"}},{id:"vocal",label:{en:"Vocal & AI",id:"Vokal & AI"}},{id:"browser",label:{en:"Browser & Notes",id:"Browser & Catatan"}},{id:"live",label:{en:"Live & Visuals",id:"Live & Visual"}},{id:"mixer",label:{en:"Mixer & Plugins",id:"Mixer & Plugin"}}];function ft(e){const a=m=>m==="all"?ae.length:ae.filter(R=>R.cat===m).length;e.innerHTML=`
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head is-centered" data-slide="center">
          <span class="eyebrow">${d({en:"Complete Studio Architecture",id:"Arsitektur Studio Lengkap"})}</span>
          <h2 id="features-title" class="section-title">
            ${d({en:"Every Tool.",id:"Semua Alat."})} <strong>${d({en:"One Unified Studio.",id:"Satu Studio Utuh."})}</strong>
          </h2>
          <p class="section-lead">
            ${d({en:"Slide left or right through the 3D studio deck — from arranging ideas and sculpting vocals to commanding live stages, every module moves together seamlessly.",id:"Geser kiri atau kanan dek 3D di bawah ini — dari merangkai ide dan menyempurnakan vokal hingga mengendalikan panggung live, setiap modul bergerak selaras."})}
          </p>
        </div>

        <div class="feature-filters is-centered" role="tablist" aria-label="Filter features by category">
          ${ht.map((m,R)=>`
            <button type="button" role="tab" class="filter-pill ${R===0?"is-active":""}" aria-selected="${R===0}" data-feat-cat="${m.id}">
              ${d(m.label)} <span class="pill-count">(${a(m.id)})</span>
            </button>
          `).join("")}
        </div>

        <!-- True 3D Perspective Coverflow Stage -->
        <div class="cf-stage-wrap" data-slide="center">
          <button type="button" class="cf-nav prev" id="cf-prev" aria-label="Previous module">‹</button>
          <div class="cf-viewport" id="cf-viewport" tabindex="0" aria-roledescription="carousel" aria-label="Evo Studio modules 3D coverflow">
            <div class="cf-track" id="cf-track"></div>
          </div>
          <button type="button" class="cf-nav next" id="cf-next" aria-label="Next module">›</button>
        </div>

        <!-- Active Module Info Bar underneath Coverflow -->
        <div class="cf-info-bar feat-spotlight" id="feat-spotlight" data-slide="center">
          <div class="cf-info-main">
            <div class="feat-spot-meta">
              <span class="eyebrow" id="feat-spot-cat">ARRANGE</span>
              <span class="feat-spot-count" id="feat-spot-count">01 / ${String(ae.length).padStart(2,"0")}</span>
            </div>
            <h3 id="feat-spot-title">${d(ae[0].title)}</h3>
            <p id="feat-spot-desc">${d(ae[0].detail)}</p>
            <ul class="feat-callout-legend" id="feat-spot-legend"></ul>
          </div>
          <div class="cf-info-actions">
            <button type="button" class="btn-ghost" id="feat-spot-pins-btn" aria-pressed="false">${d({en:"Callouts",id:"Pin Info"})}</button>
            <button type="button" class="btn-primary" id="feat-spot-expand">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>${d({en:"Fullscreen",id:"Layar Penuh"})}</span>
            </button>
          </div>
        </div>
        <p class="cf-hint">${d({en:"Drag or swipe left/right · Click side panels · Use arrow keys",id:"Seret atau geser kiri/kanan · Klik panel samping · Gunakan tombol panah"})}</p>
      </div>

      <!-- Accessible Fullscreen Lightbox Modal -->
      <dialog id="feature-dialog" class="evo-dialog feat-dialog" aria-labelledby="feat-dlg-title">
        <div class="dialog-panel">
          <div class="dialog-head">
            <div>
              <span class="eyebrow" id="feat-dlg-cat">MODULE</span>
              <h3 id="feat-dlg-title"></h3>
            </div>
            <div class="dialog-head-actions">
              <button type="button" class="btn-ghost" id="feat-toggle-pins" aria-pressed="false">
                ${d({en:"Callouts: OFF",id:"Callout: OFF"})}
              </button>
              <button type="button" class="dialog-close" id="feat-dlg-close" aria-label="Close">✕</button>
            </div>
          </div>

          <div class="feat-dlg-stage capture-frame">
            <img id="feat-dlg-img" src="" alt="" />
            <div class="callout-layer" id="feat-dlg-pins"></div>
          </div>

          <p class="dialog-desc" id="feat-dlg-desc"></p>
          <ul class="feat-callout-legend" id="feat-dlg-legend"></ul>

          <div class="dialog-nav">
            <button type="button" class="btn-ghost" id="feat-prev">← ${d({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="feat-counter" class="dialog-counter">1 / ${ae.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${d({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const i=e.querySelector("#cf-track"),s=e.querySelector("#cf-viewport"),t=Array.from(e.querySelectorAll("[data-feat-cat]")),n=e.querySelector("#feat-spot-cat"),l=e.querySelector("#feat-spot-count"),c=e.querySelector("#feat-spot-title"),r=e.querySelector("#feat-spot-desc"),o=e.querySelector("#feat-spot-legend"),u=e.querySelector("#feature-dialog"),h=e.querySelector("#feat-dlg-img"),v=e.querySelector("#feat-dlg-title"),$=e.querySelector("#feat-dlg-cat"),M=e.querySelector("#feat-dlg-desc"),C=e.querySelector("#feat-dlg-pins"),S=e.querySelector("#feat-dlg-legend"),T=e.querySelector("#feat-counter"),p=e.querySelector("#feat-toggle-pins"),b=e.querySelector("#feat-spot-pins-btn");let P="all",k=ae.slice(),E=0,A=!1,B=[];const O=(m,R)=>{m&&(m.innerHTML=R.map((q,j)=>`
        <div class="co-pin" style="left:${q.x}%; top:${q.y}%; animation-delay:${j*100}ms">
          <span class="co-num">${j+1}</span>
          <span class="co-tag">${d(q.label)}</span>
        </div>
      `).join(""),m.hidden=!A)},V=(m=0)=>{const R=B.length;if(!R)return;const j=(s?.clientWidth||1e3)<680?52:56;B.forEach((H,ne)=>{let W=ne-E;R>2&&(W>R/2&&(W-=R),W<-R/2&&(W+=R));const J=Math.abs(W),Q=W===0,ee=H.querySelector(".callout-layer");if(ee&&(ee.hidden=!(Q&&A)),J>2){H.style.opacity="0",H.style.pointerEvents="none",H.style.zIndex="0",H.style.transform=`translate3d(${W>0?110:-110}%, -50%, -320px) rotateY(${W>0?-42:42}deg) scale(0.58)`,H.classList.remove("is-active");return}const we=m*.22,le=W*j+we*.14,G=Q?0:J===1?-130:-250,K=Math.max(-42,Math.min(42,-W*25+m*.04)),de=Q?1:J===1?.82:.66,ce=Q?1:J===1?.66:.34;H.style.opacity=String(ce),H.style.pointerEvents="auto",H.style.zIndex=String(10-J),H.style.transform=`translate3d(calc(-50% + ${le}%), -50%, ${G}px) rotateY(${K}deg) scale(${de})`,H.classList.toggle("is-active",Q),H.setAttribute("aria-hidden",String(J>2))})},g=()=>{const m=k[E];m&&(n&&(n.textContent=m.cat.toUpperCase()),l&&(l.textContent=`${String(E+1).padStart(2,"0")} / ${String(k.length).padStart(2,"0")}`),c&&(c.innerHTML=d(m.title)),r&&(r.innerHTML=d(m.detail)),o&&(o.innerHTML=m.callouts.map((R,q)=>`<li><span class="leg-num">${q+1}</span>${d(R.label)}</li>`).join("")))},y=m=>{k.length&&(E=(m+k.length)%k.length,V(0),g())},w=()=>{i&&(k=P==="all"?ae.slice():ae.filter(m=>m.cat===P),E=0,i.innerHTML=k.map((m,R)=>`
        <article class="cf-card" data-cf-idx="${R}" role="group" aria-label="${ve(m.title.en)}">
          <div class="cf-card-media capture-frame">
            <img
              src="${m.img}"
              alt="${ve(m.title.en)}"
              loading="lazy"
              decoding="async"
              draggable="false"
              ${m.fallback?`onerror="this.src='${m.fallback}'"`:""}
            />
            <span class="module-cat">${m.cat.toUpperCase()}</span>
            <div class="callout-layer" ${A?"":"hidden"}>
              ${m.callouts.map((q,j)=>`
                  <div class="co-pin" style="left:${q.x}%; top:${q.y}%">
                    <span class="co-num">${j+1}</span>
                    <span class="co-tag">${d(q.label)}</span>
                  </div>
                `).join("")}
            </div>
          </div>
          <div class="cf-card-caption">
            <strong>${d(m.title)}</strong>
          </div>
        </article>
      `).join(""),B=Array.from(i.querySelectorAll(".cf-card")),B.forEach((m,R)=>{m.addEventListener("click",()=>{f||(R===E?I():y(R))})}),V(0),g())},L=()=>{const m=k[E];m&&(h&&(h.onerror=m.fallback?()=>{h.src=m.fallback}:null,h.src=m.img,h.alt=m.title.en),v&&(v.innerHTML=d(m.title)),$&&($.textContent=`MODULE // ${m.cat.toUpperCase()}`),M&&(M.innerHTML=d(m.detail)),T&&(T.textContent=`${E+1} / ${k.length}`),O(C,m.callouts),S&&(S.innerHTML=m.callouts.map((R,q)=>`<li><span class="leg-num">${q+1}</span>${d(R.label)}</li>`).join("")))},I=()=>{L(),u&&!u.open&&u.showModal()};let z=!1,f=!1,x=0,D=0;s?.addEventListener("pointerdown",m=>{z=!0,f=!1,x=m.clientX,D=0,i?.classList.add("is-dragging")}),window.addEventListener("pointermove",m=>{z&&(D=m.clientX-x,Math.abs(D)>10&&(f=!0),V(D))}),window.addEventListener("pointerup",()=>{z&&(z=!1,i?.classList.remove("is-dragging"),D<-55?y(E+1):D>55?y(E-1):V(0),setTimeout(()=>{f=!1},60))}),s?.addEventListener("keydown",m=>{m.key==="ArrowRight"?(m.preventDefault(),y(E+1)):m.key==="ArrowLeft"?(m.preventDefault(),y(E-1)):(m.key==="Enter"||m.key===" ")&&(m.preventDefault(),I())}),window.addEventListener("resize",()=>V(0),{passive:!0}),t.forEach(m=>{m.addEventListener("click",()=>{P=m.dataset.featCat||"all",t.forEach(R=>{const q=R===m;R.classList.toggle("is-active",q),R.setAttribute("aria-selected",String(q))}),w()})}),e.querySelector("#cf-prev")?.addEventListener("click",()=>y(E-1)),e.querySelector("#cf-next")?.addEventListener("click",()=>y(E+1)),e.querySelector("#feat-spot-expand")?.addEventListener("click",I);const U=()=>{p?.setAttribute("aria-pressed",String(A)),p&&(p.innerHTML=d(A?{en:"Callouts: ON",id:"Callout: ON"}:{en:"Callouts: OFF",id:"Callout: OFF"})),b?.setAttribute("aria-pressed",String(A)),b&&b.classList.toggle("is-active",A),C&&(C.hidden=!A),V(0)};p?.addEventListener("click",()=>{A=!A,U()}),b?.addEventListener("click",()=>{A=!A,U()}),e.querySelector("#feat-dlg-close")?.addEventListener("click",()=>u?.close()),e.querySelector("#feat-prev")?.addEventListener("click",()=>{y(E-1),L()}),e.querySelector("#feat-next")?.addEventListener("click",()=>{y(E+1),L()}),u?.addEventListener("click",m=>{m.target===u&&u.close()}),u?.addEventListener("keydown",m=>{m.key==="ArrowRight"?(y(E+1),L()):m.key==="ArrowLeft"&&(y(E-1),L())}),w(),U()}const oe=[{id:"overview",tab:{en:"Piano Roll & Pan Lane",id:"Piano Roll & Lajur Pan"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.",id:"Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline."},callouts:[{x:48,y:63,label:{en:"Slide triangle & Portamento arrow markers",id:"Penanda segitiga Slide & panah Portamento"}},{x:32,y:40.5,label:{en:"MIDI clip Fade In / Fade Out curve",id:"Kurva Fade In / Fade Out klip MIDI"}},{x:32,y:82.5,label:{en:"Per-note Pan lane (switchable tabs)",id:"Lajur Pan per nada (tab bisa diganti)"}}]},{id:"zoom-markers",tab:{en:"Velocity & Slide/Porta View",id:"Tampilan Velocity & Slide/Porta"},img:"/evostudio-assets/captures/piano-roll-evo-blue.webp",alt:"Crisp full-resolution Piano Roll showing varied velocity bars, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Switch effortlessly between Pan, Velocity, Release, Mod X/Y, and fine Pitch lanes — every modified note stays crystal clear with visual Slide and Portamento markers.",id:"Beralih mulus antara lajur Pan, Velocity, Release, Mod X/Y, dan Pitch halus — setiap nada yang diubah tampil tajam dengan penanda visual Slide dan Portamento."},callouts:[{x:48,y:63,label:{en:"Portamento & Slide note markers",id:"Penanda nada Portamento & Slide"}},{x:32,y:82.5,label:{en:"Per-note Velocity lane",id:"Lajur Velocity per nada"}}]},{id:"actions",tab:{en:"Action Menu & Auto Slide/Porta",id:"Menu Action & Auto Slide/Porta"},img:"/evostudio-assets/captures/menu-action.webp",alt:"Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).",id:"Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U)."},callouts:[{x:24,y:80,label:{en:"Slide & Portamento Automatically",id:"Slide & Portamento Automatically"}},{x:74,y:82,label:{en:"Arpeggiator (Alt+A) & Chopper",id:"Arpeggiator (Alt+A) & Chopper"}}]},{id:"drum",tab:{en:"Drum Mode Editor",id:"Editor Mode Drum"},img:"/evostudio-assets/captures/piano-roll-drum.webp",alt:"Evo Studio Piano Roll switched to Drum Mode",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.",id:"Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama."},callouts:[{x:28,y:52,label:{en:"Drum mode diamond hits & lanes",id:"Ketukan & lajur mode drum"}}]}];function vt(e){e.innerHTML=`
    <section id="midi-deep" class="section-block midi-section" aria-labelledby="midi-title">
      <div class="container">
        <div class="split-layout split-left">
          <div class="split-copy" data-slide="left">
            <div class="section-head">
              <span class="eyebrow">${d({en:"Expressive MIDI Editing",id:"Editing MIDI Ekspresif"})}</span>
              <h2 id="midi-title" class="section-title">
                <strong>Piano Roll</strong>, ${d({en:"Portamento & Note Properties",id:"Portamento & Properti Nada"})}
              </h2>
              <p class="section-lead">
                ${d({en:"Turn programmed notes into living performances. Sculpt velocity, pan, release, fine pitch, slide, and portamento note by note — complete with one-click musical functions and built-in Arpeggiator.",id:"Ubah susunan not menjadi permainan yang hidup. Bentuk velocity, pan, release, pitch halus, slide, dan portamento per nada — lengkap dengan fungsi musikal satu klik dan Arpeggiator bawaan."})}
              </p>
            </div>

            <div class="midi-tabs is-vertical" role="tablist" aria-label="Piano Roll views">
              ${oe.map((c,r)=>`
                <button type="button" role="tab" class="midi-tab ${r===0?"is-active":""}" aria-selected="${r===0}" data-midi-tab="${r}">
                  <span class="tab-num">0${r+1}</span>
                  <span>${d(c.tab)}</span>
                </button>
              `).join("")}
            </div>

            <p class="stage-caption split-caption" id="midi-caption">${d(oe[0].caption)}</p>
          </div>

          <div class="split-visual" data-slide="right">
            <div class="midi-stage capture-frame tilt-3d">
              <div class="midi-viewport" id="midi-viewport">
                <img id="midi-img" src="${oe[0].img}" alt="${oe[0].alt}" loading="lazy" decoding="async" />
                <div class="callout-layer" id="midi-callouts"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Note Properties, Musical Functions & Channel Rack -->
        <div class="midi-subgrid" data-slide="center" id="midi-subgrid">
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/piano-roll-properties.webp" alt="Evo Studio per-note MIDI properties and Pan lane" loading="lazy" />
            </div>
            <h3>${d({en:"Note Properties Panel",id:"Panel Note Properties"})}</h3>
            <p>${d({en:"Dial in Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration for every individual note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration secara presisi pada setiap nada."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/menu-note.webp" alt="Right-click note menu with Musical Functions" loading="lazy" />
            </div>
            <h3>${d({en:"Musical Functions Menu",id:"Menu Musical Functions"})}</h3>
            <p>${d({en:"Right-click any selection for instant Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Klik kanan nada untuk Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, dan Fill."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/midi-channel-rack.webp" alt="Evo Studio Channel Rack step sequencer" loading="lazy" />
            </div>
            <h3>${d({en:"Channel Rack & Arpeggiator",id:"Channel Rack & Arpeggiator"})}</h3>
            <p>${d({en:"Pattern step rows with Swing and live Piano Roll linking, plus built-in Arpeggiator (Alt+A) and Chopper (Alt+U) inside the Action menu.",id:"Baris step pattern dengan Swing terhubung ke Piano Roll, ditambah Arpeggiator (Alt+A) dan Chopper (Alt+U) di menu Action."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const a=e.querySelector("#midi-img"),i=e.querySelector("#midi-caption"),s=e.querySelector("#midi-callouts"),t=Array.from(e.querySelectorAll("[data-midi-tab]")),n=c=>{if(!s)return;const r=oe[c];s.innerHTML=r.callouts.map((o,u)=>`
        <div class="co-pin" style="left:${o.x}%; top:${o.y}%; animation-delay:${u*120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${d(o.label)}</span>
        </div>
      `).join("")},l=c=>{const r=oe[c];t.forEach((o,u)=>{o.classList.toggle("is-active",u===c),o.setAttribute("aria-selected",String(u===c))}),a&&(a.src=r.img,a.alt=r.alt,a.style.transform=r.zoom),i&&(i.innerHTML=d(r.caption)),n(c)};t.forEach((c,r)=>c.addEventListener("click",()=>l(r))),n(0)}function yt(e){e.innerHTML=`
    <section id="score-view" class="section-block score-section" aria-labelledby="score-title">
      <div class="container">
        <div class="split-layout split-right">
          <div class="split-visual" data-slide="left">
            <div class="score-stage capture-frame tilt-3d">
              <img
                src="/evostudio-assets/captures/piano-roll-evo-blue.webp"
                alt="Evo Studio Piano Roll view"
                class="score-layer-base"
                loading="lazy"
                decoding="async"
              />
              <img
                id="score-overlay"
                src="/evostudio-assets/captures/score-grand.webp"
                alt="Evo Studio Score View grand staff notation"
                class="score-layer-top"
                style="opacity:0.5"
                loading="lazy"
                decoding="async"
              />
              <span class="corner-pill left">PIANO ROLL</span>
              <span class="corner-pill right">SCORE VIEW</span>
            </div>
          </div>

          <div class="split-copy" data-slide="right">
            <div class="section-head">
              <span class="eyebrow">${d({en:"Notation // Sheet Music",id:"Notasi // Partitur"})}</span>
              <h2 id="score-title" class="section-title">
                Piano Roll → <strong>Score View</strong>
              </h2>
              <p class="section-lead">
                ${d({en:"Move straight from beat-grid editing to printable grand-staff notation with articulations, slurs, dynamics, and pedal marks — always synchronized with your MIDI tracks.",id:"Pindah langsung dari grid Piano Roll ke partitur siap cetak lengkap dengan artikulasi, slur, dinamika, dan pedal — selalu sinkron dengan track MIDI yang sama."})}
              </p>
            </div>

            <div class="crossfade-controls">
              <button type="button" class="btn-ghost is-active" id="score-show-pr">Piano Roll</button>
              <input type="range" id="score-slider" class="evo-range" min="0" max="100" value="50" data-cursor="slider" aria-label="Crossfade between Piano Roll and Score View" />
              <button type="button" class="btn-ghost" id="score-show-sc">Score View</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const a=e.querySelector("#score-slider"),i=e.querySelector("#score-overlay"),s=e.querySelector("#score-show-pr"),t=e.querySelector("#score-show-sc"),n=l=>{const c=Math.max(0,Math.min(100,l));i&&(i.style.opacity=(c/100).toFixed(3)),a&&(a.value=String(c)),s?.classList.toggle("is-active",c<50),t?.classList.toggle("is-active",c>=50)};a?.addEventListener("input",()=>n(Number(a.value))),s?.addEventListener("click",()=>n(0)),t?.addEventListener("click",()=>n(100))}function bt(e){e.innerHTML=`
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="split-layout split-right">
          <div class="split-visual" id="corr-ba" data-slide="left">
            <div class="ba-frame capture-frame tilt-3d" data-cursor="slider">
              <!-- After (full background) -->
              <img
                src="/evostudio-assets/captures/corrector-after.webp"
                alt="EvoCorrector after vocal pitch correction"
                class="ba-img"
                loading="lazy"
                decoding="async"
              />
              <!-- Before (clipped top layer) -->
              <div class="ba-before" id="corr-before" style="clip-path: inset(0 50% 0 0)">
                <img
                  src="/evostudio-assets/captures/corrector-before.webp"
                  alt="EvoCorrector before vocal pitch correction"
                  class="ba-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <!-- Handle -->
              <div class="ba-handle" id="corr-handle" style="left: 50%">
                <button
                  type="button"
                  class="ba-knob"
                  id="corr-knob"
                  role="slider"
                  aria-label="Compare EvoCorrector before and after"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="50"
                >
                  <span aria-hidden="true">⇄</span>
                </button>
              </div>
              <span class="corner-pill left">${d({en:"NOTE MODE",id:"MODE NOTE"})}</span>
              <span class="corner-pill right">${d({en:"AUTO MODE",id:"MODE AUTO"})}</span>
            </div>
          </div>

          <div class="split-copy" data-slide="right">
            <div class="section-head">
              <span class="eyebrow">${d({en:"Vocal Tuning // Studio Precision",id:"Koreksi Vokal // Presisi Studio"})}</span>
              <h2 id="corr-title" class="section-title">
                <strong>EvoCorrector</strong> — ${d({en:"Every note, effortlessly in tune",id:"Setiap nada, tepat pada tempatnya"})}
              </h2>
              <p class="section-lead">
                ${d({en:"Shape pitch, vibrato, drift, and timing with natural warmth right inside your timeline. Keep the emotion of every vocal take while polishing every phrase to release-ready perfection.",id:"Bentuk pitch, vibrato, drift, dan timing dengan karakter suara yang tetap alami langsung di dalam timeline. Pertahankan emosi setiap take vokal sambil menyempurnakan tiap frasa hingga siap rilis."})}
              </p>
            </div>

            <div class="ba-legend is-stacked">
              <div class="ba-point split-panel-card">
                <strong>01</strong>
                <span>${d({en:"Instant pitch detection built right into your editing workflow.",id:"Deteksi kontur vokal instan langsung di alur kerja editing."})}</span>
              </div>
              <div class="ba-point split-panel-card">
                <strong>02</strong>
                <span>${d({en:"Sculpt pitch, formant, sibilance, and drift note by note.",id:"Atur pitch, formant, sibilansi, dan drift secara halus per nada."})}</span>
              </div>
              <div class="ba-point split-panel-card">
                <strong>03</strong>
                <span>${d({en:"Automatic tuning tools when you need fast, musical results.",id:"Mode Auto cepat dan musikal saat kamu mengejar hasil instan."})}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const a=e.querySelector(".ba-frame"),i=e.querySelector("#corr-before"),s=e.querySelector("#corr-handle"),t=e.querySelector("#corr-knob");if(!a||!i||!s||!t)return;let n=50;const l=o=>{n=Math.max(0,Math.min(100,o)),i.style.clipPath=`inset(0 ${100-n}% 0 0)`,s.style.left=`${n}%`,t.setAttribute("aria-valuenow",String(Math.round(n)))};let c=!1;const r=o=>{const u=a.getBoundingClientRect();l((o-u.left)/u.width*100)};a.addEventListener("pointerdown",o=>{c=!0,a.setPointerCapture(o.pointerId),r(o.clientX)}),a.addEventListener("pointermove",o=>{c&&r(o.clientX)}),a.addEventListener("pointerup",()=>{c=!1}),t.addEventListener("keydown",o=>{o.key==="ArrowLeft"?(o.preventDefault(),l(n-5)):o.key==="ArrowRight"?(o.preventDefault(),l(n+5)):o.key==="Home"?(o.preventDefault(),l(0)):o.key==="End"&&(o.preventDefault(),l(100))})}const pe=[{id:"vocals",label:"Vocals / Lead",color:"#d0762f",top:22.86,height:8.84},{id:"backing",label:"Backing Vocals",color:"#b43f9c",top:31.7,height:8.84},{id:"drums",label:"Drums",color:"#35a374",top:40.54,height:8.84},{id:"bass",label:"Bass",color:"#2f6fd6",top:49.38,height:8.84},{id:"guitar",label:"Guitar",color:"#a9b21f",top:58.21,height:8.84},{id:"piano",label:"Piano",color:"#7a48d6",top:67.05,height:8.84},{id:"other",label:"Other",color:"#2a93c4",top:75.89,height:8.84},{id:"instrumental",label:"Instrumental (3–7)",color:"#3fc8ff",top:40.54,height:44.19}];function kt(e){e.innerHTML=`
    <section id="stems" class="section-block stem-section grid-bg" aria-labelledby="stem-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${d({en:"AI Source Separation",id:"Pemisahan Stem AI"})}</span>
          <h2 id="stem-title" class="section-title">
            <strong>7 Stems</strong> + Instrumental — ${d({en:"One click, ready offline",id:"Satu klik, siap offline"})}
          </h2>
          <p class="section-lead">
            ${d({en:"Deconstruct any finished mix into isolated Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, and Instrumental. Ideal for live backing tracks, remixing, re-mixing old masters, and focused band rehearsals.",id:"Urai lagu utuh menjadi Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, dan Instrumental yang terpisah rapi. Sempurna untuk backing track panggung, remix, aransemen ulang, hingga latihan band."})}
          </p>
        </div>

        <div class="stem-layout">
          <!-- Left: Real Separate Stems Dialog capture with dolly hover -->
          <div class="stem-dialog-col" data-slide="left">
            <div class="stem-dialog-card capture-frame tilt-3d" data-parallax="8">
              <img
                src="/evostudio-assets/captures/dialog-separate-stems.webp"
                alt="Evo Studio Separate Stems dialog showing Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, Instrumental and Consolidate option"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <!-- Right: Interactive stem pills + separated tracks view -->
          <div class="stem-tracks-col" data-slide="right">
            <div class="stem-pills" role="group" aria-label="Stem highlight selector">
              ${pe.map((s,t)=>`
                <button type="button" class="stem-pill ${t===0?"is-active":""}" data-stem-pill="${t}" style="--st-c:${s.color}">
                  <i aria-hidden="true"></i>
                  <span>${s.label}</span>
                </button>
              `).join("")}
            </div>

            <div class="stem-tracks-frame capture-frame tilt-3d" id="stem-tracks-frame">
              <img
                src="/evostudio-assets/captures/stems-tracks.webp"
                alt="Real 7-stem Blue Moonlite multitrack project inside Evo Studio showing Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, and Other"
                loading="lazy"
                decoding="async"
              />
              <div
                class="stem-highlight-band is-lit"
                id="stem-band"
                style="--st-c:${pe[0].color}; top:${pe[0].top}%; height:${pe[0].height}%;"
              ></div>
              <div class="stem-mode-badges">
                <span>Multitrack</span>
                <span>Consolidate</span>
                <span>Mixdown</span>
              </div>
            </div>
            <p class="stage-caption" id="stem-note">
              ${d({en:"Process everything privately offline with GPU acceleration — split into dedicated multitrack layers or consolidate selected stems straight into a fresh audio track.",id:"Bekerja sepenuhnya offline dengan akselerasi GPU — pisahkan menjadi lajur multitrack terpisah atau satukan stem pilihan langsung ke track baru."})}
            </p>
          </div>
        </div>
      </div>
    </section>
  `;const a=Array.from(e.querySelectorAll("[data-stem-pill]")),i=e.querySelector("#stem-band");a.forEach((s,t)=>{s.addEventListener("click",()=>{const n=pe[t];a.forEach((l,c)=>l.classList.toggle("is-active",c===t)),i&&(i.style.setProperty("--st-c",n.color),i.style.top=`${n.top}%`,i.style.height=`${n.height}%`,i.classList.add("is-lit"))})})}const me=[{id:"default",label:{en:"Default Console",id:"Konsol Default"},img:"/evostudio-assets/captures/mixer-routing-default.webp",desc:{en:"A clean, ergonomic channel console built for clarity under pressure — input gain, high-pass filter, 48V, expandable Inserts & Sends, dual pan, and instant routing jacks on every strip.",id:"Konsol mixer yang bersih dan ergonomis untuk bekerja cepat — input gain, high-pass filter, 48V, rak Inserts & Sends fleksibel, dual pan, dan jack routing instan di setiap strip."},badges:["Inserts Rack","Sends (Pre/Post)","OUT / IN Jacks"]},{id:"bass",label:{en:"Bass Multi-Path",id:"Bass Multi-Jalur"},img:"/evostudio-assets/captures/mixer-routing-bass.webp",desc:{en:"Select the Bass channel to illuminate its full signal chain instantly — main output to Rhythm Bus (8), parallel send to FX Bus (9, -7.5 dB), and dynamic sidechain into Guitar (5, -9.5 dB).",id:"Pilih channel Bass untuk melihat seluruh rantai sinyalnya seketika — output utama ke Rhythm Bus (8), send paralel ke FX Bus (9, -7.5 dB), dan jalur sidechain dinamis ke Guitar (5, -9.5 dB)."},badges:["Bass → Rhythm Bus","Bass → FX Bus (-7.5 dB)","SC → Guitar (-9.5 dB)"]},{id:"multi",label:{en:"Multi-Channel Web",id:"Multi-Channel"},img:"/evostudio-assets/captures/mixer-routing-multi.webp",desc:{en:"Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.",id:"Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan."},badges:["Multi-Select","Parallel Sends","Sidechain Web"]},{id:"master",label:{en:"Master / Bus In",id:"Masuk ke Master / Bus"},img:"/evostudio-assets/captures/mixer-routing-master.webp",desc:{en:"Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.",id:"Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung."},badges:["Incoming Paths","Bus Summing","Zero-Loop Protection"]}];function wt(e){e.innerHTML=`
    <section id="mixer-routing" class="section-block routing-section" aria-labelledby="routing-title">
      <div class="container">
        <div class="split-layout split-left">
          <div class="split-copy" data-slide="left">
            <div class="section-head">
              <span class="eyebrow">${d({en:"Visual Console Routing",id:"Routing Konsol Visual"})}</span>
              <h2 id="routing-title" class="section-title">
                <strong>Visual Routing</strong> — ${d({en:"Every signal path at a glance",id:"Setiap jalur sinyal dalam satu pandangan"})}
              </h2>
              <p class="section-lead">
                ${d({en:"Follow complex buses, parallel FX sends, and sidechain connections effortlessly. Click any routing state below to see how Evo Studio keeps even the densest mixes crystal clear.",id:"Pantau bus kompleks, send FX paralel, hingga koneksi sidechain dengan mudah. Klik mode di bawah untuk melihat bagaimana Evo Studio membuat mix paling padat tetap jernih dan terkendali."})}
              </p>
            </div>

            <div class="routing-toolbar is-vertical" role="tablist" aria-label="Mixer routing selection states">
              ${me.map((l,c)=>`
                <button
                  type="button"
                  role="tab"
                  class="routing-btn ${c===1?"is-active":""}"
                  aria-selected="${c===1}"
                  data-route-idx="${c}"
                >
                  <span class="r-dot" aria-hidden="true"></span>
                  <span>${d(l.label)}</span>
                </button>
              `).join("")}
            </div>

            <p class="stage-caption split-caption" id="routing-desc">${d(me[1].desc)}</p>

            <div class="routing-note">
              <span class="legend-chip pre"><i></i>${d({en:"Yellow: Pre-fader send",id:"Kuning: Send pre-fader"})}</span>
              <span class="legend-chip post"><i></i>${d({en:"Blue: Post-fader / Output cable",id:"Biru: Kabel post-fader / Output"})}</span>
              <span class="legend-chip sc"><i></i>${d({en:"Green ring: Sidechain input",id:"Cincin hijau: Input sidechain"})}</span>
            </div>
          </div>

          <div class="split-visual" data-slide="right">
            <div class="routing-stage capture-frame tilt-3d">
              ${me.map((l,c)=>`
                <img
                  src="${l.img}"
                  alt="Evo Studio mixer routing capture — ${l.label.en}"
                  class="routing-img ${c===1?"is-active":""}"
                  data-route-img="${c}"
                  loading="lazy"
                  decoding="async"
                  onerror="this.dataset.fallback='1'; this.src='/evostudio-assets/captures/mixer-cables-base.webp';"
                />
              `).join("")}
              <div class="routing-badges" id="routing-badges"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const a=Array.from(e.querySelectorAll("[data-route-idx]")),i=Array.from(e.querySelectorAll("[data-route-img]")),s=e.querySelector("#routing-desc"),t=e.querySelector("#routing-badges"),n=l=>{const c=me[l];a.forEach((r,o)=>{r.classList.toggle("is-active",o===l),r.setAttribute("aria-selected",String(o===l))}),i.forEach((r,o)=>r.classList.toggle("is-active",o===l)),s&&(s.innerHTML=d(c.desc)),t&&(t.innerHTML=c.badges.map(r=>`<span class="r-badge">${r}</span>`).join(""))};a.forEach((l,c)=>l.addEventListener("click",()=>n(c))),n(1)}const N=[{id:"eq",name:"Evo-EQ",cat:"eq",desc:{en:"5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.",id:"EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time."}},{id:"filter",name:"Evo-Filter",cat:"eq",desc:{en:"Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.",id:"Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus."}},{id:"clarity",name:"Evo-Clarity",cat:"eq",desc:{en:"Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.",id:"Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master."}},{id:"lowair",name:"Evo-LowAir",cat:"eq",desc:{en:"Sub-harmonic and low-end weight generator for tight kick and bass foundation.",id:"Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass."}},{id:"comp",name:"Evo-Comp",cat:"dynamics",desc:{en:"Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.",id:"Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release."}},{id:"fet",name:"Evo-FET",cat:"dynamics",desc:{en:"Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.",id:"Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass."}},{id:"optowhite",name:"Evo-White",cat:"dynamics",desc:{en:"Classic optical leveling amplifier with smooth, program-dependent vocal compression.",id:"Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal."}},{id:"optoblack",name:"Evo-Black",cat:"dynamics",desc:{en:"Faster optical compressor character delivering thicker tone and controlled peaks.",id:"Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak."}},{id:"vca",name:"Evo-VCA",cat:"dynamics",desc:{en:"Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.",id:"Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo."}},{id:"gate",name:"Evo-Gate",cat:"dynamics",desc:{en:"Precision noise gate & expander to tighten bleed and sculpt percussive tails.",id:"Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi."}},{id:"deesser",name:"Evo-DeEsser",cat:"dynamics",desc:{en:"Targeted sibilance controller that tames harsh vocal ess-sounds naturally.",id:"Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami."}},{id:"multiband",name:"Evo-Dynamic",cat:"dynamics",desc:{en:"Multiband dynamics processor for surgical frequency-specific compression and expansion.",id:"Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi."}},{id:"limiter",name:"Evo-Limiter",cat:"dynamics",desc:{en:"Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.",id:"Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih."}},{id:"transient",name:"Evo-Transient",cat:"dynamics",desc:{en:"Independent attack and sustain shaper for drums, guitars, and rhythmic loops.",id:"Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis."}},{id:"saturator",name:"Evo-Saturn",cat:"color",desc:{en:"Harmonic tape and tube saturation with blend control for warmth and density.",id:"Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan."}},{id:"distortion",name:"Evo-Distort",cat:"color",desc:{en:"Multi-character drive & distortion engine ranging from subtle grit to full crunch.",id:"Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh."}},{id:"waveshaper",name:"Evo-Shaper",cat:"color",desc:{en:"Custom curve waveshaper for creative harmonic sculpting and soft clipping.",id:"Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping."}},{id:"vinyl",name:"Evo-Vinyl",cat:"color",desc:{en:"Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.",id:"Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat."}},{id:"delay",name:"Evo-Delay",cat:"space",desc:{en:"Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.",id:"Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi."}},{id:"reverb",name:"Evo-Reverb",cat:"space",desc:{en:"Lush algorithmic room, plate, and hall reverb with clean decay shaping.",id:"Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih."}},{id:"modulation",name:"Evo-Mod",cat:"space",desc:{en:"Stereo chorus, flanger, and phaser modulation suite for movement and depth.",id:"Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara."}},{id:"imager",name:"Evo-Image",cat:"space",desc:{en:"Stereo width and imaging processor with mono-compatibility and stereoize controls.",id:"Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize."}}],he={eq:{en:"EQ & Tone",id:"EQ & Warna Nada"},dynamics:{en:"Dynamics",id:"Dinamika"},color:{en:"Saturation",id:"Saturasi & Karakter"},space:{en:"Space & Mod",id:"Ruang & Modulasi"}},St=[{id:"all",label:{en:`All ${N.length} Plugins`,id:`Semua ${N.length} Plugin`}},{id:"eq",label:{en:`EQ & Tone (${N.filter(e=>e.cat==="eq").length})`,id:`EQ & Warna Nada (${N.filter(e=>e.cat==="eq").length})`}},{id:"dynamics",label:{en:`Dynamics (${N.filter(e=>e.cat==="dynamics").length})`,id:`Dinamika (${N.filter(e=>e.cat==="dynamics").length})`}},{id:"color",label:{en:`Saturation & Color (${N.filter(e=>e.cat==="color").length})`,id:`Saturasi & Karakter (${N.filter(e=>e.cat==="color").length})`}},{id:"space",label:{en:`Space & Mod (${N.filter(e=>e.cat==="space").length})`,id:`Ruang & Modulasi (${N.filter(e=>e.cat==="space").length})`}}];function Mt(e){const a=window.innerWidth>=720;e.innerHTML=`
    <section id="plugins" class="section-block plugins-section" aria-labelledby="plugins-title">
      <div class="container">
        <div class="section-head is-centered" data-slide="center">
          <span class="eyebrow">${d({en:"Built-in DSP Suite // 22 Processors",id:"Suite DSP Bawaan // 22 Prosesor"})}</span>
          <h2 id="plugins-title" class="section-title">
            <strong>EvoFX</strong> ${d({en:"Plugin Suite",id:"Plugin Suite"})}
          </h2>
          <p class="section-lead">
            ${d({en:"Everything you need from surgical EQ and analog-modeled compression to harmonic saturation and lush space — 22 cohesive, low-latency processors. Slide in 3D or browse the full rack grid.",id:"Semua yang kamu butuhkan dari EQ presisi dan kompresor bergaya analog hingga saturasi hangat dan ruang reverb yang luas — 22 prosesor latensi rendah. Geser dalam 3D atau buka tampilan grid."})}
          </p>
        </div>

        <div class="fx-toolbar" data-slide="center">
          <div class="fx-filters" role="tablist" aria-label="Filter EvoFX plugins">
            ${St.map((f,x)=>`
              <button type="button" role="tab" class="filter-pill ${x===0?"is-active":""}" aria-selected="${x===0}" data-fx-cat="${f.id}">
                ${d(f.label)}
              </button>
            `).join("")}
          </div>
          <div class="fx-view-switch" role="group" aria-label="Plugin view mode">
            <button type="button" class="view-mode-btn ${a?"is-active":""}" data-fx-view="slide">3D Slide</button>
            <button type="button" class="view-mode-btn ${a?"":"is-active"}" data-fx-view="grid">Grid</button>
          </div>
        </div>

        <!-- 3D Perspective Coverflow Slider for 22 EvoFX Hardware Panels -->
        <div class="fx-coverflow-wrap" id="fx-cf-wrap" ${a?"":"hidden"} data-slide="center">
          <div class="cf-stage-wrap is-plugins">
            <button type="button" class="cf-nav prev" id="fx-cf-prev" aria-label="Previous plugin">‹</button>
            <div class="cf-viewport is-plugins" id="fx-cf-viewport" tabindex="0" aria-roledescription="carousel" aria-label="EvoFX plugins 3D coverflow">
              <div class="cf-track" id="fx-cf-track"></div>
            </div>
            <button type="button" class="cf-nav next" id="fx-cf-next" aria-label="Next plugin">›</button>
          </div>
          <div class="cf-info-bar is-compact" id="fx-cf-info">
            <div class="cf-info-main">
              <div class="feat-spot-meta">
                <span class="eyebrow" id="fx-cf-cat">EQ &amp; Tone</span>
                <span class="feat-spot-count" id="fx-cf-count">01 / ${N.length}</span>
              </div>
              <h3 id="fx-cf-name">${N[0].name}</h3>
              <p id="fx-cf-desc">${d(N[0].desc)}</p>
            </div>
            <div class="cf-info-actions">
              <button type="button" class="btn-primary" id="fx-cf-inspect">${d({en:"Inspect Full Panel",id:"Lihat Panel Penuh"})}</button>
            </div>
          </div>
        </div>

        <div class="fx-grid" id="fx-grid" ${a?"hidden":""}>
          ${N.map(f=>`
            <button type="button" class="fx-card" data-fx-id="${f.id}" data-cat="${f.cat}" aria-label="Inspect ${f.name}">
              <div class="fx-thumb">
                <img
                  src="/evostudio-assets/captures/evofx-${f.id}.webp"
                  alt="${f.name} native plugin panel capture"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-missing')"
                />
                <span class="missing-badge">MISSING</span>
              </div>
              <div class="fx-meta">
                <strong>${f.name}</strong>
                <span>${d(he[f.cat])}</span>
              </div>
            </button>
          `).join("")}
        </div>

        <!-- Secondary Hardware & Export Row -->
        <div class="extras-grid" data-slide="center">
          <article class="extra-card capture-frame tilt-3d">
            <img src="/evostudio-assets/captures/mixer-evofx-inserts.webp" alt="Mixer with EvoFX plugins inserted" loading="lazy" onerror="this.src='/evostudio-assets/captures/mixer-sends-evo-blue.webp'" />
            <div class="extra-copy">
              <span class="extra-tag">MIXER INSERTS</span>
              <h3>${d({en:"EvoFX Live in the Console",id:"EvoFX Langsung di Konsol"})}</h3>
              <p>${d({en:"Drag any EvoFX or VST3 plugin straight into mixer insert slots or Event FX racks.",id:"Seret plugin EvoFX atau VST3 langsung ke slot insert mixer atau rak Event FX."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame tilt-3d">
            <img src="/evostudio-assets/captures/evopad-1.webp" alt="EvoPad Drum and Sample Pad Instrument" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">INSTRUMENT</span>
              <h3>EvoPad &amp; EvoSample</h3>
              <p>${d({en:"16-pad multi-layer sampler with filter, ADSR, pitch & FX, plus full chromatic EvoSample keyboard mapping.",id:"Sampler multi-layer 16 pad dengan filter, ADSR, pitch & FX, serta pemetaan tuts kromatik EvoSample."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame tilt-3d">
            <img src="/evostudio-assets/captures/dialog-export-mixdown.webp" alt="Export Mixdown dialog with multi-format WAV, M4A, MP3" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">MULTI EXPORT</span>
              <h3>${d({en:"Multi Mixdown & Stem Render",id:"Multi Mixdown & Render Stem"})}</h3>
              <p>${d({en:"Export WAV, M4A, and MP3 simultaneously with marker/loop ranges, loudness normalization (-14 LUFS), and tail.",id:"Ekspor WAV, M4A, dan MP3 sekaligus dengan rentang marker/loop, normalisasi loudness (-14 LUFS), dan tail."})}</p>
            </div>
          </article>
        </div>
      </div>

      <!-- Full-size EvoFX Lightbox Dialog -->
      <dialog id="fx-dialog" class="evo-dialog" aria-labelledby="fx-dialog-title">
        <div class="dialog-panel">
          <div class="dialog-head">
            <div>
              <span class="eyebrow" id="fx-dialog-cat">EVOFX</span>
              <h3 id="fx-dialog-title">Evo-EQ</h3>
            </div>
            <button type="button" class="dialog-close" id="fx-dialog-close" aria-label="Close plugin view">✕</button>
          </div>
          <div class="dialog-img-wrap">
            <img id="fx-dialog-img" src="" alt="" />
          </div>
          <p class="dialog-desc" id="fx-dialog-desc"></p>
          <div class="dialog-nav">
            <button type="button" class="btn-ghost" id="fx-prev">← ${d({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="fx-counter" class="dialog-counter">1 / 22</span>
            <button type="button" class="btn-ghost" id="fx-next">${d({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const i=Array.from(e.querySelectorAll(".fx-card")),s=Array.from(e.querySelectorAll("[data-fx-cat]")),t=Array.from(e.querySelectorAll("[data-fx-view]")),n=e.querySelector("#fx-cf-wrap"),l=e.querySelector("#fx-grid"),c=e.querySelector("#fx-cf-track"),r=e.querySelector("#fx-cf-viewport"),o=e.querySelector("#fx-cf-cat"),u=e.querySelector("#fx-cf-count"),h=e.querySelector("#fx-cf-name"),v=e.querySelector("#fx-cf-desc"),$=e.querySelector("#fx-dialog"),M=e.querySelector("#fx-dialog-img"),C=e.querySelector("#fx-dialog-title"),S=e.querySelector("#fx-dialog-cat"),T=e.querySelector("#fx-dialog-desc"),p=e.querySelector("#fx-counter");let b="all",P=N.slice(),k=0,E=[];const A=f=>f==="all"?N.slice():N.filter(x=>x.cat===f),B=(f=0)=>{const x=E.length;if(!x)return;const U=(r?.clientWidth||1e3)<680?54:62;E.forEach((m,R)=>{let q=R-k;x>2&&(q>x/2&&(q-=x),q<-x/2&&(q+=x));const j=Math.abs(q),H=q===0;if(j>2){m.style.opacity="0",m.style.pointerEvents="none",m.style.zIndex="0",m.style.transform=`translate3d(${q>0?120:-120}%, -50%, -320px) rotateY(${q>0?-42:42}deg) scale(0.55)`,m.classList.remove("is-active");return}const ne=q*U+f*.032,W=H?0:j===1?-140:-260,J=Math.max(-42,Math.min(42,-q*28+f*.04)),Q=H?1:j===1?.8:.64,ee=H?1:j===1?.66:.34;m.style.opacity=String(ee),m.style.pointerEvents="auto",m.style.zIndex=String(10-j),m.style.transform=`translate3d(calc(-50% + ${ne}%), -50%, ${W}px) rotateY(${J}deg) scale(${Q})`,m.classList.toggle("is-active",H)})},O=()=>{const f=P[k];f&&(o&&(o.innerHTML=d(he[f.cat])),u&&(u.textContent=`${String(k+1).padStart(2,"0")} / ${String(P.length).padStart(2,"0")}`),h&&(h.textContent=f.name),v&&(v.innerHTML=d(f.desc)))},V=f=>{P.length&&(k=(f+P.length)%P.length,B(0),O())},g=f=>{if(!P.length)return;k=(f+P.length)%P.length;const x=P[k];M&&(M.src=`/evostudio-assets/captures/evofx-${x.id}.webp`,M.alt=`${x.name} native plugin panel capture`),C&&(C.textContent=x.name),S&&(S.innerHTML=`EVOFX // ${d(he[x.cat])}`),T&&(T.innerHTML=d(x.desc)),p&&(p.textContent=`${k+1} / ${P.length}`),$&&!$.open&&$.showModal(),B(0),O()};let y=!1,w=!1,L=0,I=0;const z=()=>{c&&(k=0,c.innerHTML=P.map((f,x)=>`
        <article class="fx-cf-card" data-fxcf-idx="${x}" role="group" aria-label="${f.name}">
          <div class="fx-cf-media capture-frame">
            <img
              src="/evostudio-assets/captures/evofx-${f.id}.webp"
              alt="${f.name} native plugin panel capture"
              loading="lazy"
              decoding="async"
              draggable="false"
            />
          </div>
          <div class="fx-cf-pill"><strong>${f.name}</strong><span>${d(he[f.cat])}</span></div>
        </article>
      `).join(""),E=Array.from(c.querySelectorAll(".fx-cf-card")),E.forEach((f,x)=>{f.addEventListener("click",()=>{w||(x===k?g(x):V(x))})}),B(0),O())};r?.addEventListener("pointerdown",f=>{y=!0,w=!1,L=f.clientX,I=0,c?.classList.add("is-dragging")}),window.addEventListener("pointermove",f=>{y&&(I=f.clientX-L,Math.abs(I)>10&&(w=!0),B(I))}),window.addEventListener("pointerup",()=>{y&&(y=!1,c?.classList.remove("is-dragging"),I<-50?V(k+1):I>50?V(k-1):B(0),setTimeout(()=>{w=!1},60))}),r?.addEventListener("keydown",f=>{f.key==="ArrowRight"?(f.preventDefault(),V(k+1)):f.key==="ArrowLeft"?(f.preventDefault(),V(k-1)):(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),g(k))}),window.addEventListener("resize",()=>B(0),{passive:!0}),t.forEach(f=>{f.addEventListener("click",()=>{const x=f.dataset.fxView;t.forEach(D=>D.classList.toggle("is-active",D===f)),n&&(n.hidden=x!=="slide"),l&&(l.hidden=x!=="grid"),x==="slide"&&B(0)})}),s.forEach(f=>{f.addEventListener("click",()=>{b=f.dataset.fxCat||"all",P=A(b),s.forEach(x=>{const D=x===f;x.classList.toggle("is-active",D),x.setAttribute("aria-selected",String(D))}),i.forEach(x=>{x.hidden=b!=="all"&&x.dataset.cat!==b}),z()})}),e.querySelector("#fx-cf-prev")?.addEventListener("click",()=>V(k-1)),e.querySelector("#fx-cf-next")?.addEventListener("click",()=>V(k+1)),e.querySelector("#fx-cf-inspect")?.addEventListener("click",()=>g(k)),i.forEach(f=>{f.addEventListener("click",()=>{P=A(b);const x=f.dataset.fxId,D=P.findIndex(U=>U.id===x);g(D>=0?D:0)})}),e.querySelector("#fx-dialog-close")?.addEventListener("click",()=>$?.close()),e.querySelector("#fx-prev")?.addEventListener("click",()=>g(k-1)),e.querySelector("#fx-next")?.addEventListener("click",()=>g(k+1)),$?.addEventListener("click",f=>{f.target===$&&$.close()}),$?.addEventListener("keydown",f=>{f.key==="ArrowRight"?g(k+1):f.key==="ArrowLeft"&&g(k-1)}),z()}const re=[{slug:"kick",name:"Kick",key:"Q",color:"#2f6fd6",desc:"Punchy drum kick"},{slug:"snare",name:"Snare",key:"W",color:"#22dcff",desc:"Crisp studio snare"},{slug:"clap",name:"Clap",key:"E",color:"#e9c23a",desc:"Layered hand clap"},{slug:"hat",name:"Hi-Hat",key:"R",color:"#35a374",desc:"Metallic hi-hat"},{slug:"perc",name:"Perc",key:"A",color:"#7a48d6",desc:"Groove percussion hit"},{slug:"perc-2",name:"Perc 2",key:"S",color:"#d63fc0",desc:"Secondary percussion accent"},{slug:"shaker",name:"Shaker",key:"D",color:"#ff7a2e",desc:"Tight shaker hit"},{slug:"crash",name:"Crash",key:"F",color:"#ff5c63",desc:"Bright crash cymbal"}],be=16,Ie=new Map([[0,[0,3,6,9,10,14]],[1,[4,12]],[2,[2,11,13]],[3,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],[4,[0,6,9,14]],[5,[1,4,7,10,13]],[6,[0,2,4,6,8,10,12,14]],[7,[0]]]),Et=new Map([[0,[0,3,6,10]],[1,[4,12]],[2,[12,15]],[3,[0,2,4,6,8,10,12,14]],[4,[7,9]],[5,[14]],[6,[1,5,9,13]],[7,[0,8]]]);function xt(e){const a=re.map(()=>Array(be).fill(!1));Ie.forEach((g,y)=>g.forEach(w=>a[y][w]=!0));const i=re.map(()=>({pitch:1,filter:16e3}));e.innerHTML=`
    <section id="pad-playground" class="section-block pg-section" aria-labelledby="pg-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${d({en:"Interactive Beat Lab",id:"Lab Beat Interaktif"})}</span>
          <h2 id="pg-title" class="section-title">
            <strong>Pad</strong> Playground
          </h2>
          <p class="section-lead">
            ${d({en:"Tap out grooves with keys Q–F, sculpt tone live by dragging any pad up/down for pitch and left/right for filter, build 16-step patterns on the fly, or explode the deck in 3D.",id:"Mainkan groove langsung lewat tombol Q–F, ubah pitch dengan seret vertikal dan filter lewat seret horizontal di tiap pad, susun pola 16-step seketika, atau pecah dek dalam 3D."})}
          </p>
        </div>

        <div class="pg-shell reveal">
          <div class="pg-topbar">
            <div class="pg-transport">
              <button type="button" class="btn-primary pg-play-btn" id="pg-play">
                ${d({en:"Play Pattern",id:"Putar Pola"})}
              </button>
              <label class="pg-bpm-label">
                <span>BPM</span>
                <input type="range" id="pg-bpm" min="70" max="160" value="112" data-cursor="slider" />
                <output id="pg-bpm-out">112</output>
              </label>
            </div>
            <div class="pg-presets">
              <button type="button" class="btn-ghost" data-pg-preset="pulse">Evo Pulse</button>
              <button type="button" class="btn-ghost" data-pg-preset="drop">Stage Drop</button>
              <button type="button" class="btn-ghost" data-pg-preset="clear">${d({en:"Clear",id:"Bersihkan"})}</button>
              <button type="button" class="btn-ghost pg-explode-btn" id="pg-explode" data-magnetic>
                ${d({en:"Explode 3D",id:"Explode 3D"})}
              </button>
            </div>
          </div>

          <!-- Live Waveform & FFT Spectrum -->
          <div class="pg-scopes">
            <div class="pg-scope-card">
              <span class="scope-lbl">WAVEFORM</span>
              <canvas id="pg-wave" width="560" height="90" aria-hidden="true"></canvas>
            </div>
            <div class="pg-scope-card">
              <span class="scope-lbl">FFT SPECTRUM</span>
              <canvas id="pg-fft" width="560" height="90" aria-hidden="true"></canvas>
            </div>
          </div>

          <!-- 8 Draggable Pads (with 3D Explode transform) -->
          <div class="pg-pads-wrap">
            <div class="pg-pads" id="pg-pads" role="group" aria-label="8 draggable Drum and Percussion pads">
              ${re.map((g,y)=>`
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${y}"
                  data-cursor="pad"
                  style="--pc:${g.color}"
                  aria-label="${g.name} pad (key ${g.key}). ${g.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${g.key}</span>
                  <strong>${g.name}</strong>
                  <small class="pg-readout" id="pg-read-${y}">1.00× · 16kHz</small>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${re.map((g,y)=>`
                <div class="pg-seq-row" style="--pc:${g.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${y}">${g.name}</button>
                  <div class="pg-steps">
                    ${Array.from({length:be},(w,L)=>{const I=a[y][L];return`<button type="button" class="pg-step ${L%4===0?"is-beat":""} ${I?"is-on":""}" data-row="${y}" data-step="${L}" aria-pressed="${I}" aria-label="${g.name} step ${L+1}"></button>`}).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <p class="sr-only">${d({en:"Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.",id:"Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah."})}</p>
        </div>
      </div>
    </section>
  `;const s=e.querySelector("#pg-pads"),t=Array.from(e.querySelectorAll("[data-pg-pad]")),n=e.querySelector("#pg-play"),l=e.querySelector("#pg-bpm"),c=e.querySelector("#pg-bpm-out"),r=e.querySelector("#pg-explode"),o=Array.from(e.querySelectorAll(".pg-step")),u=e.querySelector("#pg-wave"),h=e.querySelector("#pg-fft"),v=g=>{const y=re[g],w=i[g];F.triggerSample(`/evostudio-assets/audio/playground/${y.slug}`,w.pitch,w.filter,.85);const L=t[g];L&&(L.classList.add("is-hit"),setTimeout(()=>L.classList.remove("is-hit"),160))};t.forEach((g,y)=>{let w=!1,L=0,I=0,z=1,f=16e3;g.addEventListener("pointerdown",x=>{w=!0,L=x.clientX,I=x.clientY,z=i[y].pitch,f=i[y].filter,g.setPointerCapture(x.pointerId),v(y)}),g.addEventListener("pointermove",x=>{if(!w)return;const D=I-x.clientY,U=x.clientX-L;if(Math.abs(D)<4&&Math.abs(U)<4)return;const m=Math.max(.5,Math.min(2,z+D/140)),R=Math.max(300,Math.min(2e4,f+U*120));i[y]={pitch:m,filter:R};const q=e.querySelector(`#pg-read-${y}`);if(q){const j=R>=1e3?`${(R/1e3).toFixed(1)}kHz`:`${Math.round(R)}Hz`;q.textContent=`${m.toFixed(2)}× · ${j}`}}),g.addEventListener("pointerup",()=>{w=!1})});const $={q:0,w:1,e:2,r:3,a:4,s:5,d:6,f:7};document.addEventListener("keydown",g=>{if(g.ctrlKey||g.metaKey||g.altKey||g.repeat)return;const y=g.target?.tagName;if(y==="INPUT"||y==="TEXTAREA"||y==="SELECT")return;const w=$[g.key.toLowerCase()];w!=null&&v(w)});const M=()=>{o.forEach(g=>{const y=Number(g.dataset.row),w=Number(g.dataset.step),L=a[y][w];g.classList.toggle("is-on",L),g.setAttribute("aria-pressed",String(L))})};o.forEach(g=>{g.addEventListener("click",()=>{const y=Number(g.dataset.row),w=Number(g.dataset.step);a[y][w]=!a[y][w],M(),a[y][w]&&v(y)})}),e.querySelectorAll("[data-pg-audition]").forEach(g=>g.addEventListener("click",()=>v(Number(g.dataset.pgAudition)))),e.querySelectorAll("[data-pg-preset]").forEach(g=>{g.addEventListener("click",()=>{const y=g.dataset.pgPreset;a.forEach(w=>w.fill(!1)),y==="pulse"?Ie.forEach((w,L)=>w.forEach(I=>a[L][I]=!0)):y==="drop"&&Et.forEach((w,L)=>w.forEach(I=>a[L][I]=!0)),M()})});let C=0,S=-1,T=112,p=!1;const b=()=>{p=!1,window.clearInterval(C),S=-1,o.forEach(g=>g.classList.remove("is-now")),n&&(n.innerHTML=d({en:"Play Pattern",id:"Putar Pola"}))},P=()=>{p=!0;const g=60/T/4*1e3;window.clearInterval(C);const y=()=>{S=(S+1)%be,o.forEach(w=>w.classList.toggle("is-now",Number(w.dataset.step)===S)),re.forEach((w,L)=>{a[L][S]&&v(L)})};y(),C=window.setInterval(y,g),n&&(n.innerHTML=d({en:"Stop Pattern",id:"Hentikan Pola"}))};n?.addEventListener("click",()=>p?b():P()),l?.addEventListener("input",()=>{T=Number(l.value),c&&(c.textContent=String(T)),p&&P()});let k=!1;r?.addEventListener("click",()=>{k=!k,s?.classList.toggle("is-exploded",k),r&&(r.innerHTML=d(k?{en:"Reassemble",id:"Satukan Kembali"}:{en:"Explode 3D",id:"Explode 3D"})),_()||t.forEach((g,y)=>{if(!k)g.style.transform="";else{const w=(y%4-1.5)*34,L=(Math.floor(y/4)-.5)*44,I=60+y%3*45,z=(Math.floor(y/4)-.5)*-28,f=(y%4-1.5)*18;g.style.transform=`perspective(900px) translate3d(${w}px, ${L}px, ${I}px) rotateX(${z}deg) rotateY(${f}deg)`}})});const E=u?.getContext("2d"),A=h?.getContext("2d"),B=new Uint8Array(512),O=new Uint8Array(256),V=()=>{const g=F.analyser;if(E&&u){const y=u.width,w=u.height;if(E.clearRect(0,0,y,w),E.strokeStyle="#3fc8ff",E.lineWidth=2,E.beginPath(),g){g.getByteTimeDomainData(B);for(let L=0;L<B.length;L++){const I=L/(B.length-1)*y,z=B[L]/255*w;L===0?E.moveTo(I,z):E.lineTo(I,z)}}else E.moveTo(0,w/2),E.lineTo(y,w/2);E.stroke()}if(A&&h){const y=h.width,w=h.height;A.clearRect(0,0,y,w);const L=48,I=y/L-2;g&&g.getByteFrequencyData(O);for(let z=0;z<L;z++){const f=g?O[z*2]/255:.03,x=Math.max(3,f*w),D=A.createLinearGradient(0,w,0,0);D.addColorStop(0,"#1d5fd6"),D.addColorStop(.65,"#3fc8ff"),D.addColorStop(1,"#74e6ff"),A.fillStyle=D,A.fillRect(z*(I+2),w-x,I,x)}}_()||requestAnimationFrame(V)};V()}const fe=[{id:"evo-blue",label:"Evo Blue",swatch:"#2d7bff",bg:"#10151e",desc:{en:"Signature electric blue studio look — balanced contrast for long mixing sessions.",id:"Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang."}},{id:"dark-neon",label:"Dark Neon",swatch:"#22dcff",bg:"#010304",desc:{en:"Deep OLED black with cyan/neon glow accents engineered for dim live stages.",id:"Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap."}},{id:"teal-orange",label:"Teal Orange",swatch:"#ffad56",bg:"#242424",desc:{en:"Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.",id:"Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning."}}],At=[{id:"session",label:{en:"Session View",id:"Session View"}},{id:"mixer",label:{en:"Mixer Console",id:"Konsol Mixer"}},{id:"show",label:{en:"Show Page",id:"Show Page"}}];function Pt(e){let a="evo-blue",i="session";e.innerHTML=`
    <section id="themes" class="section-block themes-section" aria-labelledby="themes-title">
      <div class="container">
        <div class="split-layout split-left">
          <div class="split-copy" data-slide="left">
            <div class="section-head">
              <span class="eyebrow">${d({en:"Adaptive Workspaces",id:"Tampilan Adaptif"})}</span>
              <h2 id="themes-title" class="section-title">
                ${d({en:"Three Themes.",id:"Tiga Tema."})} <strong>${d({en:"Instant Switch.",id:"Ganti Instan."})}</strong>
              </h2>
              <p class="section-lead">
                ${d({en:"Match your environment without restarting. Go crisp and balanced with Evo Blue for mixing, ultra-dark OLED with Dark Neon for dim stages, or classic neutral warmth with Teal Orange.",id:"Sesuaikan suasana kerja tanpa perlu restart. Pilih Evo Blue yang seimbang untuk sesi mixing panjang, Dark Neon hitam pekat untuk panggung gelap, atau Teal Orange yang nyaman di mata."})}
              </p>
            </div>

            <div class="theme-controls is-vertical">
              <div class="theme-toggles" role="tablist" aria-label="Interface theme">
                ${fe.map((u,h)=>`
                  <button
                    type="button"
                    role="tab"
                    class="theme-btn ${h===0?"is-active":""}"
                    aria-selected="${h===0}"
                    data-theme-id="${u.id}"
                    style="--tc:${u.swatch}; --tb:${u.bg}"
                  >
                    <span class="t-swatch" aria-hidden="true"></span>
                    <span>${u.label}</span>
                  </button>
                `).join("")}
              </div>

              <div class="view-toggles" role="group" aria-label="Screen view">
                ${At.map((u,h)=>`
                  <button type="button" class="view-btn ${h===0?"is-active":""}" data-view-id="${u.id}">
                    ${d(u.label)}
                  </button>
                `).join("")}
              </div>
            </div>

            <p class="stage-caption split-caption" id="theme-desc">${d(fe[0].desc)}</p>
          </div>

          <div class="split-visual" data-slide="right">
            <div class="theme-stage capture-frame tilt-3d" id="theme-stage">
              <img
                id="theme-img-a"
                src="/evostudio-assets/captures/session-evo-blue.webp"
                alt="Evo Studio Session View in Evo Blue theme"
                class="theme-img is-visible"
                loading="lazy"
                decoding="async"
              />
              <img
                id="theme-img-b"
                src="/evostudio-assets/captures/session-dark-neon.webp"
                alt=""
                class="theme-img"
                loading="lazy"
                decoding="async"
              />
              <span class="theme-badge" id="theme-badge">EVO BLUE // SESSION</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const s=e.querySelector("#theme-img-a"),t=e.querySelector("#theme-img-b"),n=e.querySelector("#theme-badge"),l=e.querySelector("#theme-desc"),c=e.querySelector("#theme-stage");let r=!0;const o=()=>{const u=fe.find(M=>M.id===a)||fe[0],h=`/evostudio-assets/captures/${i}-${a}.webp`,v=r?t:s,$=r?s:t;!v||!$||(v.src=h,v.alt=`Evo Studio ${i} in ${u.label} theme`,v.classList.add("is-morphing"),v.onload=()=>{v.classList.add("is-visible"),$.classList.remove("is-visible"),setTimeout(()=>v.classList.remove("is-morphing"),550)},v.complete&&(v.classList.add("is-visible"),$.classList.remove("is-visible"),setTimeout(()=>v.classList.remove("is-morphing"),550)),r=!r,n&&(n.textContent=`${u.label.toUpperCase()} // ${i.toUpperCase()}`),l&&(l.innerHTML=d(u.desc)),c&&(c.style.borderColor=`${u.swatch}77`))};e.querySelectorAll("[data-theme-id]").forEach(u=>{u.addEventListener("click",()=>{a=u.dataset.themeId||"evo-blue",e.querySelectorAll("[data-theme-id]").forEach(h=>{const v=h===u;h.classList.toggle("is-active",v),h.setAttribute("aria-selected",String(v))}),o()})}),e.querySelectorAll("[data-view-id]").forEach(u=>{u.addEventListener("click",()=>{i=u.dataset.viewId||"session",e.querySelectorAll("[data-view-id]").forEach(h=>h.classList.toggle("is-active",h===u)),o()})})}function Lt(e){e.innerHTML=`
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${d({en:"Fluid Workflow",id:"Alur Kerja Responsif"})}</span>
          <h2 id="moments-title" class="section-title">
            ${d({en:"Built for",id:"Dirancang untuk"})} <strong>${d({en:"Momentum",id:"Kecepatan"})}</strong>
          </h2>
          <p class="section-lead">
            ${d({en:"From sweeping across dense multitrack arrangements to diving into an insert processor or leaping onto the live stage deck — every transition stays fast and focused.",id:"Mulai dari menyusuri aransemen multitrack padat, membuka prosesor insert dalam sekejap, hingga melompat ke dek panggung live — setiap transisi tetap cepat dan fokus."})}
          </p>
        </div>

        <div class="moments-grid reveal">
          <!-- Moment 1: Playhead Sweep over Arrangement -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-playhead">
              <img src="/evostudio-assets/captures/session-evo-blue.webp" alt="Evo Studio Arrangement playhead sweep demo" loading="lazy" />
              <div class="sweep-line" aria-hidden="true"></div>
              <div class="sweep-clip c1" aria-hidden="true"></div>
              <div class="sweep-clip c2" aria-hidden="true"></div>
              <div class="sweep-clip c3" aria-hidden="true"></div>
            </div>
            <h3>01 // ${d({en:"Timeline Clarity",id:"Kejelasan Timeline"})}</h3>
            <p>${d({en:"Track every arrangement block effortlessly as your mix flows smoothly across intro, chorus, and drop.",id:"Pantau setiap bagian aransemen dengan mudah saat lagu mengalir mulus dari intro hingga drop."})}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console insert rack" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-eq.webp" alt="Evo-EQ processor panel" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${d({en:"Open Plugin",id:"Buka Plugin"})}
              </button>
            </div>
            <h3>02 // ${d({en:"Instant Insert Access",id:"Akses Insert Instan"})}</h3>
            <p>${d({en:"Jump straight from any mixer insert slot into the full Evo-EQ panel without breaking creative flow.",id:"Lompat langsung dari slot insert mixer ke panel penuh Evo-EQ tanpa memutus alur kreatif."})}</p>
          </article>

          <!-- Moment 3: Live Stage Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${d({en:"Enter Stage Mode",id:"Masuk Mode Panggung"})}
              </button>
            </div>
            <h3>03 // ${d({en:"Studio to Stage",id:"Studio ke Panggung"})}</h3>
            <p>${d({en:"One click takes your entire studio session into a bold, distraction-free Performance View.",id:"Satu klik membawa seluruh sesi studio ke Performance View yang tegas dan siap panggung."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const a=e.querySelector("#moment-zoom"),i=e.querySelector("#mz-trigger");i?.addEventListener("click",()=>{const n=a?.classList.toggle("is-zoomed");i.innerHTML=d(n?{en:"Back to Mixer",id:"Kembali ke Mixer"}:{en:"Open Plugin",id:"Buka Plugin"})});const s=e.querySelector("#moment-glitch");e.querySelector("#mg-trigger")?.addEventListener("click",()=>{s&&(s.classList.remove("is-glitching"),s.offsetWidth,s.classList.add("is-glitching"),setTimeout(()=>s.classList.remove("is-glitching"),700))})}function $t(e){if(e.innerHTML=`
    <section id="download" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${d({en:"Download Evo Studio",id:"Unduh Evo Studio"})}</span>
        <h2 id="cta-title" class="section-title">
          ${d({en:"Ready to create in Evo Studio?",id:"Siap berkarya di Evo Studio?"})}
        </h2>
        <p class="section-lead cta-lead">
          ${d({en:"Studio production and live performance, united in one fast native DAW.",id:"Produksi studio dan performa panggung, menyatu dalam satu DAW native yang responsif."})}
        </p>

        <div class="cta-platforms">
          <a href="/dl/windows" class="platform-card is-live" data-dl-os="windows" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">
              <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h8.4v8.4H3V3zm9.6 0H21v8.4h-8.4V3zM3 12.6h8.4V21H3v-8.4zm9.6 0H21V21h-8.4v-8.4z"/></svg>
              <span>Windows</span>
            </span>
            <span class="platform-meta">${d({en:"Windows 10/11 (64-bit)",id:"Windows 10/11 (64-bit)"})}</span>
            <span class="platform-status is-ready">${d({en:"Download →",id:"Unduh →"})}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-dl-os="mac" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">
              <svg class="os-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>
              <span>macOS</span>
            </span>
            <span class="platform-meta">${d({en:"Apple Silicon (M-series)",id:"Apple Silicon (seri M)"})}</span>
            <span class="platform-status is-ready">${d({en:"Download →",id:"Unduh →"})}</span>
          </a>
        </div>
      </div>

      <footer class="site-footer container">
        <div class="footer-brand">
          <span class="footer-logo-ring">
            <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio" width="32" height="32" loading="lazy" />
          </span>
          <span>© 2026 Evolution Digital Studio</span>
        </div>
        <div class="footer-links">
          <a href="/">${d({en:"All Evo Apps",id:"Semua Aplikasi Evo"})}</a>
          <a href="#editing">${d({en:"Editing",id:"Editing"})}</a>
          <a href="#live-performance">${d({en:"Live Performance",id:"Live Performance"})}</a>
          <a href="#plugins">${d({en:"Plugins",id:"Plugins"})}</a>
          <a href="#about">${d({en:"Back to top",id:"Kembali ke atas"})}</a>
        </div>
      </footer>
    </section>
  `,!document.getElementById("dl-agreement-dialog")){const a=document.createElement("dialog");a.id="dl-agreement-dialog",a.className="evo-dialog dl-agree-dialog",a.setAttribute("aria-labelledby","dl-agree-title"),a.innerHTML=`
      <div class="dialog-panel dl-agree-panel">
        <div class="dialog-head">
          <div>
            <span class="eyebrow dl-agree-eyebrow">PERINGATAN // PERSETUJUAN</span>
            <h3 id="dl-agree-title">Evo Studio — <span id="dl-agree-os">Windows</span></h3>
          </div>
          <button type="button" class="dialog-close" id="dl-agree-close" aria-label="Tutup">✕</button>
        </div>
        <div class="dl-agree-box">
          <p>PERINGATAN: Perangkat lunak ini bersifat privat dan hanya diperuntukkan bagi penggunaan pribadi. Dilarang memperjualbelikan, menyebarluaskan, atau membagikannya kepada pihak lain tanpa izin pengembang.</p>
        </div>
        <div class="dl-agree-actions">
          <button type="button" class="btn-ghost" id="dl-agree-no">Tidak</button>
          <button type="button" class="btn-primary" id="dl-agree-yes">Setuju &amp; Download</button>
        </div>
      </div>
    `,document.body.appendChild(a);const i=a.querySelector("#dl-agree-os");let s="";const t=()=>{s="",a.open&&a.close()};a.querySelector("#dl-agree-close")?.addEventListener("click",t),a.querySelector("#dl-agree-no")?.addEventListener("click",t),a.querySelector("#dl-agree-yes")?.addEventListener("click",()=>{const n=s;t(),n&&window.location.assign(n)}),a.addEventListener("click",n=>{n.target===a&&t()}),document.addEventListener("click",n=>{const l=n.target?.closest("a[data-dl-os]");l&&(n.preventDefault(),s=l.getAttribute("href")||"",i&&(i.textContent=l.dataset.dlOs==="mac"?"macOS":"Windows"),a.open||a.showModal())})}}function Ct(e){e.innerHTML=`
    <aside class="mini-bar" aria-label="Global transport bar">
      <button type="button" class="mb-play" id="mb-play" data-console-play aria-label="Play / Stop Blue Moonlite" aria-pressed="false">
        <svg class="ic-play" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>
        <svg class="ic-stop" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>
      </button>
      <div class="mb-track">
        <strong>Blue Moonlite</strong>
        <span id="mb-pos">1.1</span>
      </div>
      <div class="mb-progress" aria-hidden="true"><i id="mb-prog"></i></div>
      <nav class="mb-nav" aria-label="Quick section jump">
        <a href="#about">About</a>
        <a href="#editing">Editing</a>
        <a href="#records">Records</a>
        <a href="#live-performance">Live</a>
        <a href="#appearance">Appearance</a>
        <a href="#plugins">Plugins</a>
        <a href="#download">Download</a>
      </nav>
      <span class="mb-status" id="mb-status">${d({en:"Looping",id:"Loop"})}</span>
    </aside>
  `;const a=e.querySelector("#mb-play"),i=e.querySelector("#mb-pos"),s=e.querySelector("#mb-prog"),t=e.querySelector("#mb-status");a?.addEventListener("click",()=>F.toggleSong()),F.onChange(n=>{a?.setAttribute("aria-pressed",String(n.playing)),a?.classList.toggle("is-playing",n.playing||n.loading);const l=Math.floor(n.beat/4)+1,c=Math.floor(n.beat)%4;i&&(i.textContent=`${l}.${c+1}`),s&&(s.style.width=`${n.beat%ie/ie*100}%`),t&&(t.innerHTML=n.playing?d({en:"Playing · Loop",id:"Putar · Loop"}):n.loading?d({en:"Loading…",id:"Memuat…"}):d({en:"Paused",id:"Berhenti"}))})}function X(e,a){const i=document.getElementById(e);i&&a(i)}X("mount-intro",ot);X("mount-hero3d",ct);X("mount-features",ft);X("mount-midi",vt);X("mount-score",yt);X("mount-stems",kt);X("mount-routing",wt);X("mount-corrector",bt);X("mount-console",pt);X("mount-lyrics",mt);X("mount-pads",xt);X("mount-moments",Lt);X("mount-themes",Pt);X("mount-plugins",Mt);X("mount-cta",$t);X("mount-bottom-bar",Ct);const Fe=document.getElementById("global-sound-btn"),Re=document.getElementById("global-sound-lbl");Fe?.addEventListener("click",()=>{F.toggleSound()});F.onChange(e=>{const a=e.playing&&!F.getMasterMuted();Fe?.setAttribute("aria-pressed",String(a)),Re&&(Re.textContent=a?"Sound On":e.loading?"Loading":"Sound Off")});const Tt=["about","editing","records","live-performance","appearance","plugins","download"],qe=Array.from(document.querySelectorAll(".topbar-nav a[data-nav]"));if(qe.length){const e=i=>{qe.forEach(s=>s.classList.toggle("is-active",s.dataset.nav===i))},a=new IntersectionObserver(i=>{const s=i.filter(t=>t.isIntersecting).sort((t,n)=>n.intersectionRatio-t.intersectionRatio);s[0]?.target.id&&e(s[0].target.id)},{rootMargin:"-28% 0px -58% 0px",threshold:[0,.25,.6]});Tt.forEach(i=>{const s=document.getElementById(i);s&&a.observe(s)}),e("about")}nt();Ne();Xe();We();Ue();Ke();const Bt=e=>{if(!e)return 0;const a=e.getBoundingClientRect(),i=window.innerHeight||1,s=Math.max(0,Math.min(a.bottom,i)-Math.max(a.top,0)),t=Math.max(1,Math.min(a.height,i)),n=s/t;return n<=.14?0:Math.min(1,(n-.14)/(.68-.14))};let ke=0;const De=()=>{ke=0;const e=Bt(document.getElementById("live-console"));F.setSongZoneVisibility(e)},ze=()=>{ke||(ke=requestAnimationFrame(De))};window.addEventListener("scroll",ze,{passive:!0});window.addEventListener("resize",ze,{passive:!0});F.startAutoplay();De();
