(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const l of n.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&s(l)}).observe(document,{childList:!0,subtree:!0});function i(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function s(a){if(a.ep)return;a.ep=!0;const n=i(a);fetch(a.href,n)}})();const G=7,ae=[0,16,24,48,56],ge=["Intro","Verse","Chorus","Bridge","Outro"],he=112,U=80;class Be{ctx=null;worklet=null;songZoneGain=null;zoneLevel=0;hasAutoStarted=!1;masterGain=null;masterAnalyser=null;analyserL=null;analyserR=null;pendingSong=null;loadedPads=new Map;standaloneBuffers=new Map;loadingStandalone=new Map;version=0;soundEnabled=!0;wasPlayingBeforeHide=!1;listeners=new Set;gestureAttached=!1;state={playing:!1,loading:!1,stopped:!1,autoplayBlocked:!1,beat:0,bpm:he,key:0,section:0,queued:null,levels:Array(G).fill(0),pads:Array(8).fill(0),mute:Array(G).fill(!1),solo:Array(G).fill(!1),error:null};masterLevel=.88;masterMuted=!1;constructor(){document.addEventListener("visibilitychange",()=>{document.hidden?(this.state.playing&&!this.state.stopped&&(this.wasPlayingBeforeHide=!0),this.ctx&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})):this.wasPlayingBeforeHide&&!this.state.stopped&&this.soundEnabled&&(this.wasPlayingBeforeHide=!1,this.ctx?.resume().catch(()=>{}))})}onChange(t){return this.listeners.add(t),t(this.snapshot()),()=>this.listeners.delete(t)}snapshot(){return{...this.state,levels:this.state.levels.slice(),pads:this.state.pads.slice(),mute:this.state.mute.slice(),solo:this.state.solo.slice()}}emit(){const t=this.snapshot();this.listeners.forEach(i=>i(t))}get isSoundEnabled(){return this.soundEnabled&&!this.masterMuted}get isSongPlaying(){return this.state.playing}get analyser(){return this.masterAnalyser}get context(){return this.ctx}getMasterGain(){return this.masterLevel}getMasterMuted(){return this.masterMuted}isAudible(t){const i=this.state.solo.some(Boolean);return!this.state.mute[t]&&(!i||this.state.solo[t])}ensureContext(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;this.ctx=new t({sampleRate:44100}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.soundEnabled&&!this.masterMuted?this.masterLevel:0,this.songZoneGain=this.ctx.createGain(),this.songZoneGain.gain.value=this.zoneLevel,this.songZoneGain.connect(this.masterGain);const i=this.ctx.createDynamicsCompressor();i.threshold.value=-2,i.knee.value=0,i.ratio.value=16,i.attack.value=.002,i.release.value=.12,this.masterAnalyser=this.ctx.createAnalyser(),this.masterAnalyser.fftSize=1024,this.masterAnalyser.smoothingTimeConstant=.78;const s=this.ctx.createChannelSplitter(2);this.analyserL=this.ctx.createAnalyser(),this.analyserR=this.ctx.createAnalyser(),this.analyserL.fftSize=512,this.analyserR.fftSize=512,this.masterGain.connect(i),i.connect(this.masterAnalyser),this.masterAnalyser.connect(s),s.connect(this.analyserL,0),s.connect(this.analyserR,1),this.masterAnalyser.connect(this.ctx.destination)}return this.ctx}applyMasterGain(){if(!this.ctx||!this.masterGain)return;const t=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;this.masterGain.gain.setTargetAtTime(t,this.ctx.currentTime,.02)}applyMix(){const t=Array.from({length:G},(i,s)=>this.isAudible(s)?1:0);this.worklet?.port.postMessage({mix:t,bpm:this.state.bpm,key:this.state.key})}async decodeMoon(t){const i=this.ensureContext(),s=await fetch(`/moon/${t}.mp3?grid=2`);if(!s.ok)throw new Error(`Audio ${s.status}`);const a=await i.decodeAudioData(await s.arrayBuffer()),n=a.getChannelData(0),l=a.numberOfChannels>1?a.getChannelData(1):n.slice();return[n,l]}preloadPad(t){if(!this.worklet)return Promise.resolve();if(!this.loadedPads.has(t)){const i=this.decodeMoon(t+7).then(s=>{this.worklet?.port.postMessage({index:t,sample:s},s.map(a=>a.buffer))}).catch(s=>{throw this.loadedPads.delete(t),s});this.loadedPads.set(t,i)}return this.loadedPads.get(t)}async loadWorkletSong(){const t=this.ensureContext(),[,i]=await Promise.all([t.audioWorklet.addModule("/moon/player.js?v=2"),Promise.all(Array.from({length:G},(a,n)=>this.decodeMoon(n)))]),s=new AudioWorkletNode(t,"moon-player",{outputChannelCount:[2]});s.port.onmessage=({data:a})=>{if(this.state.playing){this.state.beat=a.beat??0;let n=0;for(let l=ae.length-1;l>=0;l--)if(this.state.beat>=ae[l]){n=l;break}this.state.section=n,this.state.queued=a.jump==null?null:ae.indexOf(a.jump),a.levels&&typeof a.levels.length=="number"&&(this.state.levels=Array.from(a.levels).slice(0,G))}Array.isArray(a.pads)&&(this.state.pads=a.pads.slice(0,8)),this.emit()},s.connect(this.songZoneGain),this.worklet=s,s.port.postMessage({tracks:i},i.flat().map(a=>a.buffer));for(let a=0;a<8;a++)this.preloadPad(a).catch(()=>{})}async play(t=0,i=!1){const s=++this.version;this.state.stopped=!1,this.state.error=null,this.soundEnabled=!0,this.masterMuted=!1;try{const a=this.ensureContext();this.applyMasterGain();const n=a.resume().catch(()=>{});if(i&&a.state==="suspended"){if(await Promise.race([n,new Promise(l=>setTimeout(l,120))]),a.state==="suspended"){this.state.autoplayBlocked=!0,this.state.loading=!1,this.emit(),this.attachFirstGestureAutoplay();return}}else await n;if(s!==this.version||(this.state.autoplayBlocked=!1,this.state.loading=!0,this.emit(),await(this.pendingSong??=this.loadWorkletSong()),s!==this.version))return;this.applyMix(),this.worklet?.port.postMessage({start:t}),this.state.playing=!0,this.state.loading=!1,this.emit()}catch(a){if(s!==this.version)return;this.pendingSong=null,this.state.loading=!1,this.state.playing=!1,this.state.error=a instanceof Error?a.message:"Audio failed to load",this.emit()}}stop(){this.version++,this.state.stopped=!0,this.state.loading=!1,this.state.playing=!1,this.state.autoplayBlocked=!1,this.state.beat=0,this.state.section=0,this.state.queued=null,this.state.levels=Array(G).fill(0),this.state.pads=Array(8).fill(0),this.wasPlayingBeforeHide=!1,this.worklet?.port.postMessage({stop:!0}),this.emit()}toggleSong(){this.state.playing||this.state.loading?this.stop():(this.ctx&&this.songZoneGain?this.songZoneGain.gain.setTargetAtTime(Math.max(this.zoneLevel,1),this.ctx.currentTime,.08):this.zoneLevel=Math.max(this.zoneLevel,1),this.play(this.state.beat>0?this.state.beat:0,!1))}toggleSound(){return this.state.playing?(this.stop(),!1):(this.play(0,!1),!0)}seekBeat(t){const i=Math.max(0,Math.min(U-.1,t));this.state.playing&&this.worklet?this.worklet.port.postMessage({start:i}):this.play(i,!1)}cueSection(t){const i=ae[t];i!=null&&(this.state.playing&&this.worklet?this.worklet.port.postMessage({jump:i}):this.play(i,!1))}setBpm(t){this.state.bpm=Math.max(80,Math.min(148,Math.round(t))),this.applyMix(),this.emit()}setKey(t){this.state.key=Math.max(-7,Math.min(7,Math.round(t))),this.applyMix(),this.emit()}toggleMute(t){t<0||t>=G||(this.state.mute[t]=!this.state.mute[t],this.applyMix(),this.emit())}toggleSolo(t){t<0||t>=G||(this.state.solo[t]=!this.state.solo[t],this.applyMix(),this.emit())}resetMix(){this.state.bpm=he,this.state.key=0,this.state.mute.fill(!1),this.state.solo.fill(!1),this.applyMix(),this.emit()}async triggerLivePad(t){if(t<0||t>=8)return;const i=this.version;try{const s=this.ensureContext();this.applyMasterGain(),await s.resume(),!this.state.playing&&!this.state.stopped&&!this.state.loading?await this.play(0,!1):this.pendingSong||await(this.pendingSong=this.loadWorkletSong()),await this.preloadPad(t),(i===this.version||this.state.playing)&&this.worklet?.port.postMessage({pad:t})}catch{this.state.error="Pad failed to load",this.emit()}}setMasterGain(t){this.masterLevel=Math.max(0,Math.min(1.25,t)),this.applyMasterGain(),this.emit()}toggleMasterMute(){this.masterMuted=!this.masterMuted,this.applyMasterGain(),this.emit()}getStereoPeaks(){const t=i=>{if(!i)return 0;const s=new Float32Array(i.fftSize);i.getFloatTimeDomainData(s);let a=0;for(let n=0;n<s.length;n++){const l=Math.abs(s[n]);l>a&&(a=l)}return Math.min(1,a)};return{left:t(this.analyserL),right:t(this.analyserR)}}async loadSample(t){if(this.standaloneBuffers.has(t))return this.standaloneBuffers.get(t);if(this.loadingStandalone.has(t))return this.loadingStandalone.get(t);const i=(async()=>{try{const s=this.ensureContext(),n=document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"')?".ogg":".mp3";let l=await fetch(`${t}${n}`);if(l.ok||(l=await fetch(`${t}.mp3`)),!l.ok)return null;const d=await s.decodeAudioData(await l.arrayBuffer());return this.standaloneBuffers.set(t,d),d}catch{return null}finally{this.loadingStandalone.delete(t)}})();return this.loadingStandalone.set(t,i),i}async triggerSample(t,i=1,s=18e3,a=.85){this.soundEnabled=!0;const n=this.ensureContext();this.applyMasterGain(),n.state==="suspended"&&await n.resume().catch(()=>{});const l=await this.loadSample(t);if(!l||!this.masterGain)return;const d=n.createBufferSource();d.buffer=l,d.playbackRate.value=Math.max(.5,Math.min(2,i));const c=n.createBiquadFilter();c.type="lowpass",c.frequency.value=Math.max(220,Math.min(2e4,s)),c.Q.value=1.25;const o=n.createGain();o.gain.value=a,d.connect(c),c.connect(o),o.connect(this.masterGain),d.start()}playEasterEggChime(){if(!this.soundEnabled||this.masterMuted)return;const t=this.ensureContext();if(t.state==="suspended"&&t.resume().catch(()=>{}),!this.masterGain)return;const i=t.currentTime;[261.63,329.63,392,523.25,659.25].forEach((s,a)=>{const n=t.createOscillator(),l=t.createGain();n.type="triangle",n.frequency.setValueAtTime(s,i+a*.06),l.gain.setValueAtTime(1e-4,i+a*.06),l.gain.exponentialRampToValueAtTime(.11,i+a*.06+.02),l.gain.exponentialRampToValueAtTime(1e-4,i+a*.06+1),n.connect(l),l.connect(this.masterGain),n.start(i+a*.06),n.stop(i+a*.06+1.05)})}attachFirstGestureAutoplay(){if(this.gestureAttached)return;this.gestureAttached=!0;const t=s=>{if(this.state.stopped||this.state.playing||this.state.loading){i();return}if(s.target?.closest("[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope")){i();return}if(s instanceof KeyboardEvent&&(s.ctrlKey||s.metaKey||s.altKey||/^[1-8]$/.test(s.key)))return;if(this.ensureContext().resume().catch(()=>{}),this.zoneLevel>.08){i();const l=this.hasAutoStarted?this.state.beat:0;this.hasAutoStarted=!0,this.play(l,!1)}},i=()=>{document.removeEventListener("pointerdown",t,!0),document.removeEventListener("keydown",t,!0),this.gestureAttached=!1};document.addEventListener("pointerdown",t,!0),document.addEventListener("keydown",t,!0)}setSongZoneVisibility(t){const i=Math.max(0,Math.min(1,t));if(this.zoneLevel=i,this.ctx&&this.songZoneGain&&this.songZoneGain.gain.setTargetAtTime(i,this.ctx.currentTime,.16),i>.08&&!this.state.playing&&!this.state.stopped&&!this.state.loading&&this.soundEnabled){const s=this.hasAutoStarted?this.state.beat:0;this.hasAutoStarted=!0,this.play(s,!0)}}startAutoplay(){this.attachFirstGestureAutoplay()}}const I=new Be;function H(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function Ie(){const e=document.querySelectorAll(".reveal");if(H()){e.forEach(i=>i.classList.add("is-visible"));return}const t=new IntersectionObserver(i=>{for(const s of i)s.isIntersecting&&(s.target.classList.add("is-visible"),t.unobserve(s.target))},{threshold:.1,rootMargin:"0px 0px -40px 0px"});e.forEach(i=>t.observe(i))}function Re(){if(H()||!window.matchMedia("(pointer: fine)").matches)return;const e=document.createElement("div");e.className="evo-cursor",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);let t=-100,i=-100,s=-100,a=-100,n=0;const l=()=>{s+=(t-s)*.22,a+=(i-a)*.22,e.style.transform=`translate3d(${s}px, ${a}px, 0) translate(-50%, -50%)`,n=requestAnimationFrame(l)};window.addEventListener("pointermove",d=>{if(d.pointerType!=="mouse")return;t=d.clientX,i=d.clientY,e.classList.add("is-active");const c=d.target,o=!!c?.closest('[data-cursor="pad"]'),p=!!c?.closest('[data-cursor="slider"], input[type="range"]'),b=!!c?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');e.classList.toggle("is-pad",o),e.classList.toggle("is-slider",p&&!o),e.classList.toggle("is-hover",b&&!o&&!p)},{passive:!0}),document.addEventListener("pointerleave",()=>e.classList.remove("is-active")),n=requestAnimationFrame(l),window.addEventListener("beforeunload",()=>cancelAnimationFrame(n))}function Fe(){if(H()||!window.matchMedia("(pointer: fine)").matches)return;const e=i=>{i.dataset.magBound||(i.dataset.magBound="1",i.addEventListener("pointermove",s=>{if(s.pointerType!=="mouse")return;const a=i.getBoundingClientRect(),n=(s.clientX-(a.left+a.width/2))/(a.width/2),l=(s.clientY-(a.top+a.height/2))/(a.height/2),d=i.dataset.magneticStrength?Number(i.dataset.magneticStrength):9;i.style.transform=`translate3d(${(n*d).toFixed(2)}px, ${(l*d).toFixed(2)}px, 0)`}),i.addEventListener("pointerleave",()=>{i.style.transform=""}))};document.querySelectorAll("[data-magnetic]").forEach(e),new MutationObserver(()=>{document.querySelectorAll("[data-magnetic]").forEach(e)}).observe(document.body,{childList:!0,subtree:!0})}function qe(){if(H()||!window.matchMedia("(pointer: fine)").matches)return;const e=()=>document.querySelectorAll("[data-parallax]");window.addEventListener("pointermove",t=>{if(t.pointerType!=="mouse")return;const i=(t.clientX/window.innerWidth-.5)*2,s=(t.clientY/window.innerHeight-.5)*2;e().forEach(a=>{const n=Number(a.dataset.parallax||12);a.style.setProperty("--px",`${(i*n).toFixed(2)}px`),a.style.setProperty("--py",`${(s*n).toFixed(2)}px`)})},{passive:!0})}function De(){let e=0,t=0,i="";const s=()=>{I.playEasterEggChime();const a=document.getElementById("evo-easter-toast");a&&a.remove();const n=document.createElement("div");n.id="evo-easter-toast",n.className="easter-toast",n.setAttribute("role","status"),n.setAttribute("aria-live","polite"),n.innerHTML='<span class="easter-badge">EVO // ZERO-G</span><span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span><span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>',document.body.appendChild(n),H()||(document.body.classList.add("evo-zero-g"),setTimeout(()=>document.body.classList.remove("evo-zero-g"),2800)),setTimeout(()=>n.classList.add("is-leaving"),3600),setTimeout(()=>n.remove(),4200)};document.addEventListener("click",a=>{if(!a.target?.closest("[data-evo-logo]"))return;const l=Date.now();e=l-t<1500?e+1:1,t=l,e>=5&&(e=0,s())}),document.addEventListener("keydown",a=>{const n=a.target?.tagName;n==="INPUT"||n==="TEXTAREA"||n==="SELECT"||a.ctrlKey||a.metaKey||a.altKey||a.key.length===1&&(i=(i+a.key.toLowerCase()).slice(-3),i==="evo"&&(i="",s()))})}function J(e,t){const i=document.createElement("canvas");return i.className=`amb-canvas ${t}`,i.setAttribute("aria-hidden","true"),e.style.position=e.style.position||"relative",e.prepend(i),i}function ee(e,t,i){const s=t.getContext("2d");if(!s)return;let a=1,n=1;const l=()=>{const h=e.getBoundingClientRect();a=Math.max(1,Math.round(h.width)),n=Math.max(1,Math.round(h.height));const E=.5;t.width=Math.max(1,Math.floor(a*E)),t.height=Math.max(1,Math.floor(n*E)),s.setTransform(E,0,0,E,0,0)};l(),window.addEventListener("resize",l,{passive:!0});const d=new Uint8Array(32);let c=!1,o=0;const p=h=>{if(!c||document.hidden){o=0;return}let E=0;if(I.analyser&&I.isSongPlaying){I.analyser.getByteFrequencyData(d);for(let g=0;g<12;g++)E+=d[g];E/=3060}i(s,a,n,h*.001,E),o=requestAnimationFrame(p)};new IntersectionObserver(([h])=>{c=h.isIntersecting,c&&!o&&(o=requestAnimationFrame(p))},{rootMargin:"120px 0px",threshold:0}).observe(e)}function ve(e){const t=[.12,.3,.5,.7,.88],i=J(e,"amb-stage-beams");ee(e,i,(a,n,l,d,c)=>{a.clearRect(0,0,n,l);for(let o=0;o<t.length;o++){const p=n*t[o],b=0,h=Math.sin(d*(.42+o*.08)+o*1.4)*.24,g=(t[o]-.5)*-.55+h,P=l*1.25,A=240+o%2*70,T=p+Math.sin(g)*P,u=b+Math.cos(g)*P,y=Math.cos(g),L=-Math.sin(g),C=.55+.45*Math.sin(d*(1.2+o*.31)+o*2.3),x=o===1||o===3,S=(x?.14:.24)*C+c*.12,$=x?"235, 246, 255":o===2?"63, 200, 255":"45, 123, 255",F=a.createLinearGradient(p,b,T,u);F.addColorStop(0,`rgba(${$}, ${Math.min(.42,S*1.45).toFixed(3)})`),F.addColorStop(.45,`rgba(${$}, ${Math.min(.24,S*.72).toFixed(3)})`),F.addColorStop(1,"rgba(0, 0, 0, 0)"),a.beginPath(),a.moveTo(p-y*24,b),a.lineTo(p+y*24,b),a.lineTo(T+y*A,u+L*A),a.lineTo(T-y*A,u-L*A),a.closePath(),a.fillStyle=F,a.fill()}});const s=document.createElement("div");s.className="stage-truss-lamps",s.setAttribute("aria-hidden","true"),t.forEach((a,n)=>{const l=document.createElement("span");l.className=`truss-lamp ${n===1||n===3?"is-white":"is-blue"}`,l.style.left=`${a*100}%`,l.style.animationDelay=`${n*.55}s`,s.appendChild(l)}),e.prepend(s)}function ze(e){const t=J(e,"amb-soft"),i=Array.from({length:24},(s,a)=>({x:a/24*1.2-.1,y:.1+a*37%80/100,w:70+a*29%130,h:10+a%3*6,speed:.018+a%5*.006,cyan:a%2===0}));ee(e,t,(s,a,n,l)=>{s.clearRect(0,0,a,n);for(const d of i){const c=((d.x+l*d.speed)%1.25-.12)*a,o=d.y*n,p=s.createLinearGradient(c,o,c+d.w,o);d.cyan?(p.addColorStop(0,"rgba(63, 200, 255, 0)"),p.addColorStop(.5,"rgba(63, 200, 255, 0.24)"),p.addColorStop(1,"rgba(63, 200, 255, 0)")):(p.addColorStop(0,"rgba(116, 86, 255, 0)"),p.addColorStop(.5,"rgba(116, 86, 255, 0.22)"),p.addColorStop(1,"rgba(116, 86, 255, 0)")),s.fillStyle=p,s.beginPath(),s.roundRect(c,o,d.w,d.h,d.h/2),s.fill()}})}function Oe(e){const t=J(e,"amb-neural"),i=Array.from({length:28},(s,a)=>({bx:a*.371%1,by:a*.619%1,sp:.25+a%5*.11,ph:a*1.13,col:a%3===0?"146, 98, 255":a%3===1?"63, 200, 255":"64, 214, 155"}));ee(e,t,(s,a,n,l)=>{s.clearRect(0,0,a,n);const d=i.map(c=>({x:(c.bx+Math.sin(l*c.sp+c.ph)*.06)*a,y:(c.by+Math.cos(l*c.sp*.8+c.ph)*.08)*n,col:c.col}));s.lineWidth=1.2;for(let c=0;c<d.length;c++)for(let o=c+1;o<d.length;o++){const p=d[c].x-d[o].x,b=d[c].y-d[o].y,h=Math.hypot(p,b);h<220&&(s.strokeStyle=`rgba(110, 175, 255, ${((1-h/220)*.24).toFixed(3)})`,s.beginPath(),s.moveTo(d[c].x,d[c].y),s.lineTo(d[o].x,d[o].y),s.stroke())}for(const c of d){const o=s.createRadialGradient(c.x,c.y,0,c.x,c.y,18);o.addColorStop(0,`rgba(${c.col}, 0.55)`),o.addColorStop(1,`rgba(${c.col}, 0)`),s.fillStyle=o,s.beginPath(),s.arc(c.x,c.y,18,0,Math.PI*2),s.fill()}})}function Ve(e){const t=J(e,"amb-soft");ee(e,t,(i,s,a,n)=>{i.clearRect(0,0,s,a);for(let l=0;l<4;l++){i.beginPath(),i.strokeStyle=l%2===0?"rgba(255, 162, 74, 0.22)":"rgba(63, 200, 255, 0.24)",i.lineWidth=18;for(let d=0;d<=48;d++){const c=d/48,o=c*s,p=a*(.28+l*.16)+Math.sin(c*5+n*(.7+l*.18)+l*1.4)*44;d===0?i.moveTo(o,p):i.lineTo(o,p)}i.stroke()}})}function je(e){const t=J(e,"amb-soft");ee(e,t,(i,s,a,n)=>{i.clearRect(0,0,s,a);for(let l=0;l<5;l++){const d=a*(.2+l*.15),c=a*(.8-l*.12),o=Math.sin(n*.6+l*1.1)*55;i.beginPath(),i.strokeStyle=l%2===0?"rgba(45, 123, 255, 0.24)":"rgba(53, 198, 132, 0.18)",i.lineWidth=16,i.moveTo(-40,d),i.bezierCurveTo(s*.35,d+o,s*.65,c-o,s+40,c),i.stroke()}})}function He(){const e=document.createElement("div");e.id="scroll-progress",e.className="scroll-progress",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);const t=()=>{const c=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);e.style.transform=`scaleX(${Math.min(1,Math.max(0,window.scrollY/c)).toFixed(4)})`};if(window.addEventListener("scroll",t,{passive:!0}),t(),document.addEventListener("pointermove",c=>{const o=c.target?.closest(".platform-card, .rail-card, .fx-card, .feat-spotlight, .lyric-card");if(!o)return;const p=o.getBoundingClientRect();o.style.setProperty("--mx",`${(c.clientX-p.left)/p.width*100}%`),o.style.setProperty("--my",`${(c.clientY-p.top)/p.height*100}%`)},{passive:!0}),H())return;const i=document.getElementById("live-performance"),s=document.getElementById("console-stage"),a=document.getElementById("midi-deep"),n=document.getElementById("stems"),l=document.getElementById("evocorrector"),d=document.getElementById("mixer-routing");s&&ve(s),i&&ve(i),a&&ze(a),n&&Oe(n),l&&Ve(l),d&&je(d)}function r(e,t="span"){return`<${t} lang="en">${ne(e.en)}</${t}><${t} lang="id">${ne(e.id)}</${t}>`}function ne(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ne(e){e.innerHTML=`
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
          ${r({en:"Write. Mix. Perform. One unstoppable workstation by Evolution Digital Studio.",id:"Cipta. Mixing. Panggung. Satu workstation menyeluruh dari Evolution Digital Studio."})}
        </p>
        <div class="intro-actions">
          <a href="#studio-hero" class="btn-primary" data-magnetic>
            ${r({en:"Enter Studio",id:"Masuk ke Studio"})}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </a>
          <a href="#features" class="btn-ghost" data-magnetic data-magnetic-strength="5">
            ${r({en:"Skip to Features",id:"Langsung ke Fitur"})}
          </a>
        </div>
      </div>
      <div class="intro-scroll-hint" aria-hidden="true">
        <span class="intro-line"></span>
        <span>SCROLL</span>
      </div>
    </section>
  `;const t=e.querySelector("#intro-waves"),i=e.querySelector("#intro");if(!t||!i)return;const s=t.getContext("2d");if(!s)return;const a=()=>{const E=Math.min(window.devicePixelRatio||1,2),g=i.getBoundingClientRect();t.width=Math.max(1,Math.floor(g.width*E)),t.height=Math.max(1,Math.floor(g.height*E)),t.style.width=`${g.width}px`,t.style.height=`${g.height}px`,s.setTransform(E,0,0,E,0,0)};a(),window.addEventListener("resize",a,{passive:!0});const n=H(),l=e.querySelector(".intro-logo-wrap"),d=(E,g)=>{const P=i.clientWidth,A=i.clientHeight,T=P/2,u=A*.43;s.clearRect(0,0,P,A);const y=s.createRadialGradient(T,u,8,T,u,Math.min(P,A)*.46);y.addColorStop(0,`rgba(45, 123, 255, ${(.22*g).toFixed(3)})`),y.addColorStop(.5,`rgba(20, 146, 200, ${(.06*g).toFixed(3)})`),y.addColorStop(1,"rgba(0, 0, 0, 0)"),s.fillStyle=y,s.fillRect(0,0,P,A);const L=9,C=140;for(let S=0;S<L;S++){const $=(S-(L-1)/2)/((L-1)/2),F=(1-g*.72)*(A*.24)+18;s.beginPath();for(let v=0;v<=C;v++){const f=v/C,M=f*P,k=Math.abs(f-.5)*2,w=Math.sin(f*Math.PI),R=Math.sin(f*14+E*(1.5+S*.14)+$*2.1)*(16+Math.abs($)*14)+Math.cos(f*27-E*1.1+S)*6,B=1-Math.exp(-Math.pow(k*3.1,2)),D=u+$*F*(.28+.72*B)+R*w*(.35+.65*(1-g*.45));v===0?s.moveTo(M,D):s.lineTo(M,D)}const q=205+$*24,m=(.14+(1-Math.abs($))*.34)*(.35+.65*g);s.strokeStyle=`hsla(${q}, 95%, 64%, ${m.toFixed(3)})`,s.lineWidth=S===Math.floor(L/2)?2.1:1.1,s.stroke()}const x=3;for(let S=0;S<x;S++){const F=92+S*26+Math.sin(E*1.2+S*1.4)*5+(1-g)*190;s.beginPath();const q=E*(.35-S*.1)+S*1.9;s.arc(T,u,Math.max(10,F),q,q+Math.PI*(1.15-S*.14)),s.strokeStyle=`rgba(106, 174, 255, ${((.36-S*.09)*g).toFixed(3)})`,s.lineWidth=S===0?1.8:1.1,s.stroke()}};if(n){d(.8,1),l?.classList.add("is-assembled");return}let c=0,o=!0;const p=performance.now();new IntersectionObserver(([E])=>{o=E.isIntersecting,o&&!c&&(c=requestAnimationFrame(h))},{threshold:.01}).observe(i);const h=E=>{if(!o){c=0;return}const g=(E-p)/1e3,P=Math.min(1,g/1.65),A=1-Math.pow(1-P,3);d(g,A),A>.55&&l?.classList.add("is-assembled"),c=requestAnimationFrame(h)};c=requestAnimationFrame(h)}const Ge="modulepreload",Xe=function(e){return"/"+e},fe={},Ke=function(t,i,s){let a=Promise.resolve();if(i&&i.length>0){let l=function(o){return Promise.all(o.map(p=>Promise.resolve(p).then(b=>({status:"fulfilled",value:b}),b=>({status:"rejected",reason:b}))))};document.getElementsByTagName("link");const d=document.querySelector("meta[property=csp-nonce]"),c=d?.nonce||d?.getAttribute("nonce");a=l(i.map(o=>{if(o=Xe(o),o in fe)return;fe[o]=!0;const p=o.endsWith(".css"),b=p?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${o}"]${b}`))return;const h=document.createElement("link");if(h.rel=p?"stylesheet":Ge,p||(h.as="script"),h.crossOrigin="",h.href=o,c&&h.setAttribute("nonce",c),document.head.appendChild(h),p)return new Promise((E,g)=>{h.addEventListener("load",E),h.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${o}`)))})}))}function n(l){const d=new Event("vite:preloadError",{cancelable:!0});if(d.payload=l,window.dispatchEvent(d),!d.defaultPrevented)throw l}return a.then(l=>{for(const d of l||[])d.status==="rejected"&&n(d.reason);return t().catch(n)})},be="/evostudio-assets/captures/session-evo-blue.webp";function We(e){const t=window.innerWidth<900,i=H(),s=!t&&!i;if(e.innerHTML=`
    <section id="studio-hero" class="hero3d-section ${s?"is-3d":"is-static"}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${s?'<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>':""}

        <!-- Crisp 1:1 native Arrangement view that glides forward as you scroll -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${be}"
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
            <span class="eyebrow">${r({en:"Built for Studio & Stage",id:"Dibangun untuk Studio & Panggung"})}</span>
            <h2 id="hero3d-title" class="hero3d-title">
              ${r({en:"One engine. From first note to live spotlight.",id:"Satu mesin. Dari nada pertama sampai sorot panggung."})}
            </h2>
            <p class="hero3d-desc">
              ${r({en:"Craft mixes with surgical speed, split full songs into 7 stems offline, tune vocals effortlessly, and command the stage — all inside one unified workstation.",id:"Rancang aransemen dan mixing secepat ide mengalir — pisahkan lagu menjadi 7 stem offline, rapikan nada vokal dengan mulus, dan kendalikan panggung dari satu workstation."})}
            </p>
          </div>
          <a href="#live-console" class="btn-ghost hero-jump-btn" data-magnetic>
            ${r({en:"Try Interactive Console ↓",id:"Coba Konsol Interaktif ↓"})}
          </a>
        </div>
      </div>
    </section>
  `,!s)return;const a=e.querySelector("#studio-hero"),n=e.querySelector("#hero3d-canvas"),l=e.querySelector("#hero3d-popout");if(!a||!n||!l)return;const d=async()=>{const o=await Ke(()=>import("./vendor-three-g-KR8U18.js"),[]),p=new o.WebGLRenderer({canvas:n,antialias:!0,alpha:!0,powerPreference:"high-performance"});p.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),p.setSize(window.innerWidth,window.innerHeight),p.toneMapping=o.ACESFilmicToneMapping,p.toneMappingExposure=1.22;const b=new o.Scene;b.fog=new o.FogExp2(198159,.055);const h=new o.PerspectiveCamera(40,window.innerWidth/window.innerHeight,.1,60);h.position.set(0,.35,8.6),h.lookAt(0,.15,0),b.add(new o.HemisphereLight(8964351,330004,.7));const E=new o.DirectionalLight(12772607,1.5);E.position.set(4,5,6),b.add(E);const g=new o.PointLight(2980863,10,18);g.position.set(-4.8,1.8,2.2),b.add(g);const P=new o.PointLight(4180223,8,18);P.position.set(4.8,-1,2.6),b.add(P);const A=new o.Group;b.add(A);const T=4.9,u=2.74,y=.16,L=new o.Shape;L.moveTo(-T/2+y,-u/2),L.lineTo(T/2-y,-u/2),L.quadraticCurveTo(T/2,-u/2,T/2,-u/2+y),L.lineTo(T/2,u/2-y),L.quadraticCurveTo(T/2,u/2,T/2-y,u/2),L.lineTo(-T/2+y,u/2),L.quadraticCurveTo(-T/2,u/2,-T/2,u/2-y),L.lineTo(-T/2,-u/2+y),L.quadraticCurveTo(-T/2,-u/2,-T/2+y,-u/2);const C=new o.ExtrudeGeometry(L,{depth:.08,bevelEnabled:!0,bevelThickness:.045,bevelSize:.045,bevelSegments:5});C.center();const x=new o.Mesh(C,new o.MeshStandardMaterial({color:725536,metalness:.82,roughness:.22}));A.add(x);const S=new o.PlaneGeometry(5.8,3.6),$=new o.MeshBasicMaterial({color:2980863,transparent:!0,opacity:.09}),F=new o.Mesh(S,$);F.position.z=-.18,A.add(F);const m=new o.TextureLoader().load(be);m.colorSpace=o.SRGBColorSpace,m.anisotropy=Math.min(8,p.capabilities.getMaxAnisotropy());const v=new o.Mesh(new o.PlaneGeometry(4.66,2.55),new o.MeshBasicMaterial({map:m}));v.position.z=.09,A.add(v);const f=new o.Mesh(new o.TorusGeometry(3.45,.012,16,128),new o.MeshBasicMaterial({color:4180223,transparent:!0,opacity:.34}));f.rotation.set(Math.PI*.38,.22,.15),A.add(f);const M=new o.Mesh(new o.TorusGeometry(4.1,.008,12,128),new o.MeshBasicMaterial({color:6991615,transparent:!0,opacity:.2}));M.rotation.set(Math.PI*.56,-.32,.4),A.add(M);const k=140,w=new Float32Array(k*3);for(let V=0;V<k;V++)w[V*3]=(Math.random()-.5)*18,w[V*3+1]=(Math.random()-.5)*9,w[V*3+2]=(Math.random()-.5)*12-1;const R=new o.BufferGeometry;R.setAttribute("position",new o.BufferAttribute(w,3));const B=new o.Points(R,new o.PointsMaterial({color:10409215,size:.04,transparent:!0,opacity:.48}));b.add(B);let D=0,N=0;window.addEventListener("pointermove",V=>{D=(V.clientX/window.innerWidth-.5)*2,N=(V.clientY/window.innerHeight-.5)*2},{passive:!0});const X=()=>{h.aspect=window.innerWidth/window.innerHeight,h.updateProjectionMatrix(),p.setSize(window.innerWidth,window.innerHeight)};window.addEventListener("resize",X,{passive:!0});let K=!0,W=0;new IntersectionObserver(([V])=>{K=V.isIntersecting,K&&!W&&(W=requestAnimationFrame(oe))},{threshold:0}).observe(a);const oe=V=>{if(!K){W=0;return}const te=V*.001,$e=a.getBoundingClientRect(),Ce=Math.max(1,a.offsetHeight-window.innerHeight),re=Math.max(0,Math.min(1,-$e.top/Ce)),Te=re<.65?re/.65:1,Y=1-Math.pow(1-Te,3);A.position.y=Math.sin(te*.85)*.09*(1-Y*.7),A.rotation.y+=(D*.22*(1-Y)-A.rotation.y)*.06,A.rotation.x+=((-N*.12-.04)*(1-Y)-A.rotation.x)*.06,f.rotation.z=te*.12,M.rotation.z=-te*.08,B.rotation.y=te*.015,h.position.z+=(8.6-Y*5-h.position.z)*.1,h.position.y+=(.32-Y*.22-h.position.y)*.1,h.lookAt(0,.08,0),p.render(b,h);const pe=.56,me=Math.max(0,Math.min(1,(re-pe)/(1-pe))),le=1-Math.pow(1-me,3);l.style.opacity=le.toFixed(3),l.style.transform=`translate3d(0, ${((1-le)*28).toFixed(1)}px, 0) scale(${(.92+le*.08).toFixed(3)})`,n.style.opacity=(1-Math.max(0,(me-.45)/.55)).toFixed(3),W=requestAnimationFrame(oe)};W=requestAnimationFrame(oe)},c=new IntersectionObserver(([o])=>{o.isIntersecting&&(c.disconnect(),d().catch(()=>{a.classList.remove("is-3d"),a.classList.add("is-static")}))},{rootMargin:"400px 0px"});c.observe(a)}const ye=[{name:{en:"Vocals",id:"Vokal"},color:"#FF4F93"},{name:{en:"Backing",id:"Backing"},color:"#D44BE0"},{name:{en:"Drums",id:"Drum"},color:"#3B8CFF"},{name:{en:"Bass",id:"Bass"},color:"#2FB57C"},{name:{en:"Guitar",id:"Gitar"},color:"#FF7A2E"},{name:{en:"Piano",id:"Piano"},color:"#E6B422"},{name:{en:"Other",id:"Lainnya"},color:"#22C4C4"}],ke=["#2F6FD6","#7A4FD0","#C3C71F","#2F9A68","#B8479C"],Ue=[{key:"1",label:"Ambient",loop:!1},{key:"2",label:"Riser",loop:!1},{key:"3",label:"Crowd",loop:!1},{key:"4",label:"Impact",loop:!1},{key:"5",label:"Shaker",loop:!0},{key:"6",label:"Vocal Chop",loop:!1},{key:"7",label:"Clap",loop:!1},{key:"8",label:"Drop",loop:!1}],we=[14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39];function Qe(e){e.innerHTML=`
    <section id="live-console" class="section-block lc-section grid-bg" aria-labelledby="lc-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Interactive Stage Demo",id:"Demo Panggung Interaktif"})}</span>
          <h2 id="lc-title" class="section-title">
            <strong>Blue Moonlite</strong> — ${r({en:"Feel the control",id:"Rasakan kendalinya"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Solo any instrument, jump cleanly between Intro, Verse, Chorus, Bridge, and Outro on the beat, shift tempo or key on the fly, and fire 8 tempo-synced stage pads right here.",id:"Solo instrumen mana saja, lompat antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, ubah tempo atau kunci nada seketika, dan picu 8 pad panggung langsung di sini."})}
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
                <span id="lc-grid-label" class="lc-grid-label">${r({en:"Next bar",id:"Awal bar berikutnya"})}</span>
                <span class="lc-meta">4/4 · 7 STEMS · <span id="lc-bpm-head">112</span> BPM · LOOP ON</span>
              </div>
            </div>
            <div class="lc-pos" id="lc-pos" aria-live="off">1.1</div>
          </div>

          <!-- 5 Song Sections (quantized bar jump) -->
          <div class="lc-secs" role="group" aria-label="Song Sections">
            ${ge.map((u,y)=>`
              <button type="button" class="lc-sec-btn" data-sec="${y}" style="--sc:${ke[y]}">
                <span>${u}</span>
              </button>
            `).join("")}
          </div>

          <!-- Main Body: 7 Stems Mixer + Controls & 8 SFX Pads -->
          <div class="lc-grid">
            <div class="lc-mixer" role="group" aria-label="7-Stem Live Mixer">
              ${ye.map((u,y)=>`
                <div class="lc-strip" data-stem="${y}" style="--sc:${u.color}">
                  <span class="lc-strip-name">${r(u.name)}</span>
                  <div class="lc-meter" aria-hidden="true"><i id="lc-m-${y}"></i></div>
                  <div class="lc-ms">
                    <button type="button" class="lc-m" data-mute="${y}" aria-pressed="false" aria-label="Mute ${u.name.en}">M</button>
                    <button type="button" class="lc-s" data-solo="${y}" aria-pressed="false" aria-label="Solo ${u.name.en}">S</button>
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
                  ${Ue.map((u,y)=>`
                    <button type="button" class="lc-pad" data-live-pad="${y}" data-cursor="pad" aria-pressed="false">
                      <kbd>${u.key}</kbd>
                      <span>${u.label}</span>
                      ${u.loop?"<small>↻ LOOP</small>":""}
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
          </div>

          <div class="lc-footer">
            <span id="lc-status" class="lc-status" role="status" aria-live="polite">
              ${r({en:"Ready — press Play or tap anywhere to start looping Blue Moonlite",id:"Siap — tekan Play atau klik di mana saja untuk memutar Blue Moonlite"})}
            </span>
            <button type="button" class="lc-reset" id="lc-reset">
              ${r({en:"Reset mix",id:"Reset mix"})}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#lc-play"),i=e.querySelector("#lc-scope"),s=e.querySelector("#lc-pos"),a=e.querySelector("#lc-bpm"),n=e.querySelector("#lc-bpm-head"),l=e.querySelector("#lc-key"),d=e.querySelector("#lc-pulse"),c=e.querySelector("#lc-grid-label"),o=e.querySelector("#lc-status"),p=Array.from(e.querySelectorAll("[data-sec]")),b=Array.from(e.querySelectorAll("[data-live-pad]")),h=Array.from(e.querySelectorAll(".lc-strip")),E=ye.map((u,y)=>e.querySelector(`#lc-m-${y}`));t?.addEventListener("click",()=>I.toggleSong()),p.forEach((u,y)=>u.addEventListener("click",()=>I.cueSection(y))),b.forEach(u=>u.addEventListener("click",()=>I.triggerLivePad(Number(u.dataset.livePad)))),e.querySelectorAll("[data-bpm]").forEach(u=>u.addEventListener("click",()=>{const y=I.snapshot();I.setBpm(y.bpm+Number(u.dataset.bpm))})),e.querySelectorAll("[data-key]").forEach(u=>u.addEventListener("click",()=>{const y=I.snapshot();I.setKey(y.key+Number(u.dataset.key))})),e.querySelectorAll("[data-mute]").forEach(u=>u.addEventListener("click",()=>I.toggleMute(Number(u.dataset.mute)))),e.querySelectorAll("[data-solo]").forEach(u=>u.addEventListener("click",()=>I.toggleSolo(Number(u.dataset.solo)))),e.querySelector("#lc-reset")?.addEventListener("click",()=>I.resetMix()),i?.addEventListener("click",u=>{const y=i.getBoundingClientRect(),L=(u.clientX-y.left)/y.width;I.seekBeat(L*U)}),i?.addEventListener("keydown",u=>{const y=I.snapshot();u.key==="ArrowRight"?(u.preventDefault(),I.seekBeat(y.beat+4)):u.key==="ArrowLeft"&&(u.preventDefault(),I.seekBeat(y.beat-4))}),document.addEventListener("keydown",u=>{if(u.ctrlKey||u.metaKey||u.altKey||u.repeat)return;const y=u.target?.tagName;y==="INPUT"||y==="TEXTAREA"||y==="SELECT"||/^[1-8]$/.test(u.key)&&I.triggerLivePad(Number(u.key)-1)});const g=i?.getContext("2d"),P=(u,y)=>{if(!i||!g)return;const L=i.width,C=i.height;g.clearRect(0,0,L,C);const x=we.length,S=L/x,$=y?u%U/U:0,F=[0,16,24,48,56,80];for(let m=0;m<5;m++){const v=F[m]/U*L,f=F[m+1]/U*L;g.fillStyle=`${ke[m]}16`,g.fillRect(v,0,f-v,C)}for(let m=0;m<x;m++){const v=m/x,f=we[m]/76,M=Math.max(4,f*(C-14)),k=m*S,w=(C-M)/2;g.fillStyle=v<=$?"#3fc8ff":"rgba(163, 176, 198, 0.36)",g.fillRect(k,w,Math.max(2,S*.68),M)}const q=$*L;g.fillStyle="#fff",g.fillRect(Math.max(0,q-1.5),0,3,C)};let A=I.snapshot();I.onChange(u=>{A=u,t&&(t.setAttribute("aria-pressed",String(u.playing)),t.classList.toggle("is-playing",u.playing||u.loading)),a&&(a.textContent=String(u.bpm)),n&&(n.textContent=String(u.bpm)),l&&(l.textContent=`${u.key>0?"+":""}${u.key}`);const y=Math.floor(u.beat/4)+1,L=Math.floor(u.beat)%4;s&&(s.textContent=`${y}.${L+1}`),d&&d.querySelectorAll("i").forEach((x,S)=>x.classList.toggle("on",u.playing&&S===L)),c&&(u.queued!=null?(c.textContent=`${ge[u.queued]} · ${4-L}`,c.classList.add("waiting")):(c.innerHTML=r({en:"Next bar",id:"Awal bar berikutnya"}),c.classList.remove("waiting"))),p.forEach((C,x)=>{C.classList.toggle("is-now",u.playing&&u.section===x),C.classList.toggle("is-next",u.queued===x)}),h.forEach((C,x)=>{const S=I.isAudible(x);C.classList.toggle("is-off",!S),C.querySelector("[data-mute]")?.setAttribute("aria-pressed",String(u.mute[x])),C.querySelector("[data-solo]")?.setAttribute("aria-pressed",String(u.solo[x]));const $=E[x];if($){const F=u.playing&&S?Math.min(1,Math.sqrt((u.levels[x]||0)*1.65)):.025;$.style.transform=`scaleY(${F.toFixed(3)})`}}),b.forEach((C,x)=>{const S=u.pads[x]||0,$=!!(S&1),F=!!(S&2);C.classList.toggle("is-hit",$),C.classList.toggle("is-armed",F),C.setAttribute("aria-pressed",String($))}),o&&(u.error?o.textContent=u.error:u.loading?o.innerHTML=r({en:"Preparing multitrack stage session…",id:"Menyiapkan sesi multitrack…"}):u.playing?o.innerHTML=r({en:"Now playing — try muting stems, jumping sections, or triggering pads 1–8",id:"Sedang diputar — coba mute stem, lompat section, atau tekan pad 1–8"}):u.autoplayBlocked?o.innerHTML=r({en:"Tap Play or click anywhere to hear Blue Moonlite",id:"Tekan Play atau klik di mana saja untuk memutar Blue Moonlite"}):o.innerHTML=r({en:"Paused — press Play to continue",id:"Dijeda — tekan Play untuk melanjutkan"}))});const T=()=>{P(A.beat,A.playing),requestAnimationFrame(T)};T()}const _e=[{tag:"INTRO",color:"#2f6fd6",line:"[Intro: pads, plucks, light percussion]"},{tag:"VERSE",color:"#7a4fd0",line:"[Verse: drums and bass enter, muted guitar]  (mm, mm)"},{tag:"CHORUS",color:"#c3c71f",line:"[Chorus: full band, catchy synth hook, vocal chops]  (ooh, ooh-ooh) (oh-oh, ooh)"},{tag:"BRIDGE",color:"#2f9a68",line:"[Bridge: breakdown, piano and airy pads]  (aah)"},{tag:"CHORUS",color:"#c3c71f",line:"[Chorus: full band]  (ooh, ooh-ooh)"},{tag:"OUTRO",color:"#b8479c",line:"[Outro: same chords as intro, ends on the downbeat, no fade]"}];function Ye(e){e.innerHTML=`
    <section id="lyrics" class="section-block lyrics-section" aria-labelledby="lyrics-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Stage Lyrics & Live Visuals",id:"Lirik Panggung & Visual Live"})}</span>
          <h2 id="lyrics-title" class="section-title">
            <strong>Lyrics</strong> &amp; ${r({en:"Stage Visualizer",id:"Visualizer Panggung"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Built directly into Performance View: fetch time-synced lyrics from LRCLIB and energize any stage with reactive Aurora Bars, Quantum Orb, and Harmonic Ribbon visuals.",id:"Menyatu langsung di Performance View: tampilkan lirik tersinkron LRCLIB dan hidupkan suasana panggung dengan visual reaktif Aurora Bars, Quantum Orb, serta Harmonic Ribbon."})}
          </p>
        </div>

        <div class="lyrics-deck reveal">
          <div class="lyrics-topbar">
            <div class="lyrics-track-meta">
              <span class="lyrics-pill-dot" aria-hidden="true"></span>
              <strong>Blue Moonlite</strong>
              <span class="lyrics-meta-sub">112 BPM · 4/4 · Am</span>
            </div>
            <div class="lyrics-modes" role="tablist" aria-label="Performance view footage">
              <button type="button" role="tab" class="lyrics-mode-btn is-active" aria-selected="true" data-vid-tab="lyrics">
                ${r({en:"LRCLIB Synced Lyrics",id:"Lirik Tersinkron LRCLIB"})}
              </button>
              <button type="button" role="tab" class="lyrics-mode-btn" aria-selected="false" data-vid-tab="viz">
                ${r({en:"Stage Visualizers",id:"Visualizer Panggung"})}
              </button>
            </div>
          </div>

          <div class="lyrics-cinema capture-frame">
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
              ${r({en:"Pause",id:"Jeda"})}
            </button>
          </div>

          <div class="lyric-strip" id="lyric-strip" aria-label="Blue Moonlite lyric cues">
            ${_e.map(c=>`
              <div class="lyric-card" style="--lc:${c.color}">
                <span class="lyric-tag">${c.tag}</span>
                <span>${c.line}</span>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-vid-tab]")),i=e.querySelector("#perf-video-lyrics"),s=e.querySelector("#perf-video-viz"),a=e.querySelector("#cinema-toggle");let n="lyrics",l=!1;const d=()=>n==="lyrics"?i:s;t.forEach(c=>{c.addEventListener("click",()=>{n=c.dataset.vidTab==="viz"?"viz":"lyrics",t.forEach(o=>{const p=o===c;o.classList.toggle("is-active",p),o.setAttribute("aria-selected",String(p))}),i?.classList.toggle("is-active",n==="lyrics"),s?.classList.toggle("is-active",n==="viz"),l||d()?.play().catch(()=>{})})}),a?.addEventListener("click",()=>{l=!l,a.setAttribute("aria-pressed",String(!l)),a.innerHTML=r(l?{en:"Play",id:"Putar"}:{en:"Pause",id:"Jeda"}),l?(i?.pause(),s?.pause()):(i?.play().catch(()=>{}),s?.play().catch(()=>{}))})}const j=[{id:"drag-drop",cat:"arrange",title:{en:"Drag & Drop Workflow",id:"Alur Kerja Drag & Drop"},summary:{en:"Move from inspiration to sound in seconds — drag audio, folders, and plugins straight onto any track.",id:"Ubah ide menjadi suara dalam hitungan detik — seret audio, folder, dan plugin langsung ke track mana pun."},detail:{en:"Bring entire multitrack stems onto the timeline in one drop, place instruments where you need them, or drop effects straight onto a single clip as Event FX.",id:"Bawa seluruh stem multitrack ke timeline sekaligus, susun instrumen tanpa ribet, atau jatuhkan efek tepat ke satu klip sebagai Event FX."},img:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:89,y:18,label:{en:"Instruments, Effects, Files & Pool tabs",id:"Tab Instruments, Effects, Files & Pool"}},{x:46,y:45,label:{en:"Drop zone on timeline clips & lanes",id:"Area lepas di klip & lajur timeline"}}]},{id:"integrated-tracks",cat:"arrange",title:{en:"Chord Track, Arranger & Tempo System",id:"Chord Track, Arranger & Sistem Tempo"},summary:{en:"Chord Track harmony lanes, draggable Arranger blocks, Tempo ramps, Markers, and Signature changes locked together.",id:"Lajur harmoni Chord Track, blok Arranger yang bisa digeser, perubahan Tempo, Marker, dan Birama menyatu di atas timeline."},detail:{en:"Keep your entire song structure clear and adaptable: view chord progressions across the Chord Track, reorder full Intro/Verse/Chorus blocks on the Arranger Track (moving audio, MIDI, markers, and automation together), and shape effortless tempo transitions.",id:"Jaga struktur lagu tetap rapi dan fleksibel: pantau progresi akor di Chord Track, urutkan ulang blok Intro/Verse/Chorus langsung di Arranger Track (audio, MIDI, marker, dan otomasi ikut berpindah), serta bentuk transisi tempo dengan presisi."},img:"/evostudio-assets/captures/session-tempo-arranger.webp",callouts:[{x:38,y:19.5,label:{en:"Tempo & Signature Track",id:"Track Tempo & Birama"}},{x:56,y:15.5,label:{en:"Chord & Arranger Sections + Flag Markers",id:"Section Chord & Arranger + Marker Bendera"}}]},{id:"section-jumping",cat:"arrange",title:{en:"Section Jumping & Auto Next",id:"Section Jumping & Auto Next"},summary:{en:"Jump between Intro, Verse, Chorus, Bridge, and Outro cleanly on the beat, or chain songs automatically.",id:"Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan."},detail:{en:"Stay flexible during live worship, concerts, or rehearsals. Queue section jumps quantized to the bar and choose Ready, Continue, or Crossfade when each song finishes.",id:"Tetap fleksibel di panggung konser, ibadah, maupun latihan. Antrekan lompatan bagian tepat di awal bar dan pilih Ready, Continue, atau Crossfade di akhir lagu."},img:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:25,y:12,label:{en:"At End: Ready / Continue / Crossfade",id:"At End: Ready / Continue / Crossfade"}},{x:52,y:18,label:{en:"Arranger sections with Repeat / Skip",id:"Bagian Arranger dengan Repeat / Skip"}}]},{id:"audio-editing",cat:"arrange",title:{en:"Gain Envelope, Bend & Time Stretch",id:"Gain Envelope, Bend & Time Stretch"},summary:{en:"Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and high-fidelity time stretch.",id:"Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch berkualitas tinggi."},detail:{en:"Sculpt dynamic clip volume directly on the waveform, tighten transients non-destructively with Audio Bend, Alt-drag edges to stretch, and match the ideal stretch mode per track.",id:"Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi untuk time-stretch, dan pilih mode stretch paling pas untuk tiap track."},img:"/evostudio-assets/captures/session-bend.webp",callouts:[{x:42.5,y:4.5,label:{en:"Audio Bend & Stretch mode selector",id:"Pemilih mode Audio Bend & Stretch"}},{x:52,y:26,label:{en:"Clip Gain Envelope nodes",id:"Titik Gain Envelope klip"}}]},{id:"event-fx",cat:"arrange",title:{en:"Event FX & Audio Editor",id:"Event FX & Audio Editor"},summary:{en:"Dedicated per-clip effects with Tail, Render, and Restore — plus a full waveform Audio Editor.",id:"Efek khusus per klip lengkap dengan Tail, Render, dan Restore — ditambah editor waveform presisi."},detail:{en:"Process one vocal phrase, snare fill, or guitar swell independently without creating extra mixer tracks or duplicating audio files.",id:"Proses satu frasa vokal, fill snare, atau swell gitar secara terpisah tanpa memenuhi mixer atau menggandakan file audio."},img:"/evostudio-assets/captures/jendela-event-fx.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:50,y:40,label:{en:"Per-clip Event FX rack",id:"Rak Event FX per klip"}}]},{id:"automation-editor",cat:"arrange",title:{en:"Automation Editor & Lanes",id:"Editor & Lajur Otomasi"},summary:{en:"Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.",id:"Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin."},detail:{en:"Sculpt evolving mixes with curved Bezier ramps, expandable sub-lanes per track, and effortless MIDI Learn control.",id:"Bangun dinamika mix yang hidup dengan kurva Bezier halus, sub-lajur terpisah per track, dan kontrol MIDI Learn yang praktis."},img:"/evostudio-assets/captures/session-automation-lanes.webp",callouts:[{x:42,y:21,label:{en:"Curved Volume automation lane",id:"Lajur otomasi Volume melengkung"}},{x:20,y:25,label:{en:"Read / Touch / Latch / Write mode",id:"Mode Read / Touch / Latch / Write"}}]},{id:"midi-fades",cat:"arrange",title:{en:"MIDI Track Fade In / Fade Out",id:"Fade In / Fade Out Klip MIDI"},summary:{en:"Shape smooth velocity and gain fade curves right on any MIDI clip corner.",id:"Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI."},detail:{en:"Pick linear, equal-power, fast, slow, or S-curve fades right on the timeline — applied smoothly even across long held chords and pads.",id:"Pilih kurva linear, equal-power, cepat, lambat, atau S-curve langsung di timeline — bekerja mulus bahkan pada akor dan pad panjang."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:32,y:40.5,label:{en:"Fade In / Out curve on MIDI clip",id:"Kurva Fade In / Out di klip MIDI"}}]},{id:"piano-roll",cat:"midi",title:{en:"Piano Roll & MIDI Properties",id:"Piano Roll & Properti MIDI"},summary:{en:"Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada."},detail:{en:"Spot expressive edits instantly with crisp markers — triangles for Slide glides, arrows for Portamento transitions, and tabbed expression lanes right underneath.",id:"Kenali ekspresi tiap nada seketika: segitiga untuk luncuran Slide, panah untuk transisi Portamento, dan lajur ekspresi bertab tepat di bawahnya."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:48,y:63,label:{en:"Slide & Portamento note markers",id:"Penanda nada Slide & Portamento"}},{x:32,y:82.5,label:{en:"Per-note Pan expression lane",id:"Lajur ekspresi Pan per nada"}}]},{id:"portamento-action",cat:"midi",title:{en:"Slide & Portamento Automation",id:"Slide & Portamento Otomatis"},summary:{en:"One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.",id:"Slide Notes Automatically dan Portamento Automatically langsung di menu Action & Musical Functions."},detail:{en:"Turn static melodies into soaring, vocal-like synth leads in one click — paired with Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Ubah melodi biasa menjadi lead ekspresif dalam satu klik — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:24,y:80,label:{en:"Auto Slide & Auto Portamento",id:"Auto Slide & Auto Portamento"}}]},{id:"midi-arp",cat:"midi",title:{en:"Built-in MIDI Arpeggiator",id:"Arpeggiator MIDI Bawaan"},summary:{en:"Turn simple chords into rhythmic arpeggios and chopped patterns inside the Piano Roll.",id:"Ubah akor sederhana menjadi pola arpeggio dan chopper ritmis langsung di dalam Piano Roll."},detail:{en:"Preview creative variations live with Arpeggiator and Chopper before committing your favorite groove in a single step.",id:"Pratinjau variasi ritme secara langsung lewat Arpeggiator dan Chopper sebelum menerapkannya ke aransemen."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:74,y:82,label:{en:"Arpeggiator (Alt+A)",id:"Arpeggiator (Alt+A)"}}]},{id:"score-view",cat:"midi",title:{en:"Score View Notation",id:"Notasi Score View"},summary:{en:"Grand-staff sheet music with articulations, slurs, dynamics, pedal marks, and printable PDF export.",id:"Partitur notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, dan ekspor PDF siap cetak."},detail:{en:"Read, refine, and print the exact same MIDI performance as crisp sheet music without exporting to external notation software.",id:"Baca, rapikan, dan cetak permainan MIDI yang sama menjadi partitur rapi tanpa berpindah ke aplikasi lain."},img:"/evostudio-assets/captures/score-grand.webp",fallback:"/evostudio-assets/captures/piano-roll-evo-blue.webp",callouts:[{x:45,y:50,label:{en:"Live grand staff engraving",id:"Partitur notasi real-time"}}]},{id:"channel-rack",cat:"midi",title:{en:"Channel Rack (Pattern)",id:"Channel Rack (Pattern)"},summary:{en:"Fast step-sequenced pattern rows with Swing linked directly to the Piano Roll.",id:"Baris step sequencer cepat dengan Swing yang terhubung langsung ke Piano Roll."},detail:{en:"Sketch tight drum grooves and synth loops effortlessly in the floating Channel Rack, then dive into the Piano Roll for expressive finishing touches.",id:"Susun groove drum dan loop synth secepat kilat di Channel Rack, lalu lanjutkan sentuhan ekspresi di Piano Roll."},img:"/evostudio-assets/captures/midi-channel-rack.webp",fallback:"/evostudio-assets/captures/piano-roll-drum.webp",callouts:[{x:50,y:45,label:{en:"Pattern step rows & swing control",id:"Baris step pattern & kontrol swing"}}]},{id:"chord-audio-midi",cat:"midi",title:{en:"Chord Track & Audio-to-MIDI",id:"Chord Track & Audio-to-MIDI"},summary:{en:"Extract playable notes and drum patterns straight from audio, and follow harmonies on the Chord Track.",id:"Ekstrak not dan pola drum langsung dari audio, serta ikuti harmoni di Chord Track."},detail:{en:"Turn humming, bass lines, or live drum recordings into editable MIDI parts while keeping harmonic symbols crystal clear along the timeline.",id:"Ubah vokal, bass, atau rekaman drum menjadi part MIDI yang bisa diedit sambil menjaga simbol akor tetap jelas sepanjang lagu."},img:"/evostudio-assets/captures/dialog-extract-notes.webp",callouts:[{x:50,y:45,label:{en:"Range & pitch extraction options",id:"Opsi rentang nada ekstraksi"}}]},{id:"evocorrector",cat:"vocal",title:{en:"EvoCorrector Pitch Editor",id:"Editor Pitch EvoCorrector"},summary:{en:"Studio-grade vocal pitch editing built straight into your timeline.",id:"Koreksi nada vokal kelas studio langsung di dalam timeline."},detail:{en:"Shape pitch, drift, vibrato, and formant note by note or dial in musical Auto tuning in seconds — keeping every vocal performance natural and expressive.",id:"Bentuk pitch, drift, vibrato, dan formant nada demi nada atau gunakan mode Auto cepat dalam hitungan detik — menjaga karakter vokal tetap alami dan penuh emosi."},img:"/evostudio-assets/captures/corrector-after.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:48,y:60,label:{en:"Editable vocal pitch blobs",id:"Blok nada vokal yang bisa diedit"}}]},{id:"stem-separation",cat:"vocal",title:{en:"AI Stem Separation (7+1 Stems)",id:"AI Stem Separation (7+1 Stem)"},summary:{en:"Split any full mix offline into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.",id:"Pisahkan lagu utuh secara offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental."},detail:{en:"Turn any finished song into isolated stems for live backing tracks, remixes, or focused rehearsals — GPU-accelerated offline with Multitrack or single-track Consolidate options.",id:"Ubah lagu jadi menjadi lajur stem terpisah untuk backing track panggung, remix, maupun latihan band — cepat dan offline dengan akselerasi GPU, lengkap dengan mode Multitrack atau Consolidate."},img:"/evostudio-assets/captures/dialog-separate-stems.webp",callouts:[{x:50,y:38,label:{en:"7 Stems + Instrumental picker",id:"Pemilih 7 Stem + Instrumental"}},{x:46,y:79,label:{en:"Consolidate option",id:"Opsi Consolidate"}}]},{id:"stage-visualizer",cat:"live",title:{en:"Integrated Stage Visualizer",id:"Visualizer Panggung Terpadu"},summary:{en:"Dynamic Aurora Bars, Quantum Orb, Harmonic Ribbon, and Spectrum visuals built into Performance Mode.",id:"Visualizer dinamis Aurora Bars, Quantum Orb, Harmonic Ribbon, dan Spektrum langsung di Performance Mode."},detail:{en:"Give your live show visual energy that reacts to every beat, paired right alongside our dedicated LRCLIB Lyrics view below.",id:"Hadirkan energi visual panggung yang bereaksi di setiap ketukan, berdampingan mulus dengan tampilan lirik LRCLIB khusus."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:14,y:74,label:{en:"Live Stage Visualizer modes",id:"Mode Visualizer Panggung Live"}}]},{id:"evonotes-evodownload",cat:"browser",title:{en:"Built-in Browser, EvoNotes & EvoDownload",id:"Browser Bawaan, EvoNotes & EvoDownload"},summary:{en:"All-in-one asset browser, per-channel chord/lyrics notes, and integrated WAV audio downloader.",id:"Browser aset terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV terintegrasi."},detail:{en:"Keep Nashville chord charts and performance cues pinned to every song while importing reference tracks and dragging plugins without ever leaving Evo Studio.",id:"Simpan lembar chord angka dan catatan panggung di setiap lagu sambil mengimpor audio referensi dan menyeret plugin tanpa keluar dari Evo Studio."},img:"/evostudio-assets/captures/evonotes.webp",fallback:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:86,y:20,label:{en:"Instruments, Effects, Files, EvoNotes & EvoDownload",id:"Instruments, Effects, Files, EvoNotes & EvoDownload"}}]},{id:"launcher",cat:"live",title:{en:"Clip & Scene Launcher",id:"Launcher Klip & Scene"},summary:{en:"Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.",id:"Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene."},detail:{en:"Flip instantly between linear song arranging and spontaneous live jamming with quantized clips, loops, and automated Follow Actions.",id:"Berpindah instan antara penyusunan lagu linear dan jamming live dengan klip terkuantisasi, loop, dan Follow Actions otomatis."},img:"/evostudio-assets/captures/launcher.webp",fallback:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:50,y:45,label:{en:"Track × Scene clip matrix",id:"Matriks klip Track × Scene"}}]},{id:"show-performance",cat:"live",title:{en:"Live Mode, Show Page & Setlist Browser",id:"Live Mode, Show Page & Setlist Browser"},summary:{en:"Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.",id:"Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose."},detail:{en:"Built for stress-free stage execution: oversized Tap Tempo, smooth S-curve Tempo Glide, instant song transpose, Panic button, cue mix, and live mini-mixer.",id:"Dirancang tenang dan aman di atas panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose instan, tombol Panic, cue mix, dan mini-mixer live."},img:"/evostudio-assets/captures/show-controls.webp",callouts:[{x:14,y:20,label:{en:"Setlist Browser & Folder Import",id:"Setlist Browser & Impor Folder"}},{x:56,y:55,label:{en:"Live Controls & Performance deck",id:"Kontrol Live & dek Performance"}}]},{id:"sfx-pad",cat:"live",title:{en:"Tempo-Synced SFX Pad",id:"SFX Pad Selaras Tempo"},summary:{en:"4 banks × 8 pads inside Show Page & Performance View for instant drops, risers, and crowd hits.",id:"4 bank × 8 pad di Show Page & Performance View untuk drop, riser, dan efek panggung instan."},detail:{en:"Keep your signature stage cues locked to the beat across every song, complete with dedicated per-pad FX slots and live BPM sync.",id:"Jaga seluruh efek panggung andalanmu selalu tepat di ketukan di setiap lagu, lengkap dengan slot efek per pad dan sinkronisasi BPM otomatis."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:50,y:76,label:{en:"4-Bank SFX Pad (Banks A–D)",id:"SFX Pad 4 Bank (Bank A–D)"}},{x:86,y:36,label:{en:"Quantized Song Sections",id:"Section Lagu Terkuantisasi"}}]},{id:"mixer-routing-card",cat:"mixer",title:{en:"Advanced Mixer Routing",id:"Routing Mixer Lanjutan"},summary:{en:"Visual patch cables, Bus/FX/Aux/VCA routing, pre/post sends, dual pan, and clear sidechain paths.",id:"Kabel patch visual, routing Bus/FX/Aux/VCA, send pre/post, dual pan, dan jalur sidechain yang jernih."},detail:{en:"Instantly see how every track feeds buses, parallel FX chains, and dynamic sidechains — keeping even massive mixes organized and effortless to adjust.",id:"Lihat seketika bagaimana setiap track mengalir ke bus, rantai FX paralel, dan sidechain dinamis — membuat mix besar tetap rapi dan mudah dikendalikan."},img:"/evostudio-assets/captures/mixer-routing-bass.webp",fallback:"/evostudio-assets/captures/mixer-sends-evo-blue.webp",callouts:[{x:38,y:89,label:{en:"Visual OUT → IN routing cables",id:"Kabel routing visual OUT → IN"}}]},{id:"evofx-card",cat:"mixer",title:{en:"22 EvoFX Built-in Plugins",id:"22 Plugin Bawaan EvoFX"},summary:{en:"A complete mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb, and imaging.",id:"Suite mixing & mastering lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb, dan imaging."},detail:{en:"Sculpt polished, release-ready mixes out of the box with cohesive low-latency processors, preset banks, A/B comparison, and instant automation control.",id:"Hasilkan mix siap rilis langsung dari dalam Evo Studio dengan prosesor latensi rendah, bank preset, perbandingan A/B, dan kontrol otomasi instan."},img:"/evostudio-assets/captures/evofx-eq.webp",callouts:[{x:50,y:40,label:{en:"Real-time curve & analyzer display",id:"Kurva & analyzer real-time"}}]},{id:"evopad-evosample",cat:"mixer",title:{en:"EvoPad & EvoSample",id:"EvoPad & EvoSample"},summary:{en:"Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.",id:"Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode."},detail:{en:"Build custom kits in seconds with multi-layer velocity pads, ladder filters, envelopes, choke groups, and built-in FX sends.",id:"Bangun kit drum dan instrumen sampler kustom dalam hitungan detik lengkap dengan filter ladder, envelope, choke group, dan send FX bawaan."},img:"/evostudio-assets/captures/evopad-1.webp",callouts:[{x:28,y:66,label:{en:"8 Banks × 16 velocity pads",id:"8 Bank × 16 pad velocity"}},{x:76,y:40,label:{en:"LP24 Ladder Filter & ADSR",id:"Filter LP24 Ladder & ADSR"}}]},{id:"multi-export",cat:"mixer",title:{en:"Multi Export (Mixdown & Stems)",id:"Multi Export (Mixdown & Stem)"},summary:{en:"Deliver WAV, M4A, and MP3 simultaneously with loudness targeting, loop ranges, and clean reverb tails.",id:"Ekspor WAV, M4A, dan MP3 sekaligus lengkap dengan target loudness, rentang loop, dan ekor reverb yang utuh."},detail:{en:"Render streaming-ready masters and complete stem packages in a single pass, matching your live mix with precision dithering and consistent headroom.",id:"Render master siap rilis dan paket stem lengkap hanya dalam sekali klik, selaras persis dengan mix langsung lengkap dengan presisi dither dan headroom konsisten."},img:"/evostudio-assets/captures/dialog-export-mixdown.webp",callouts:[{x:24,y:42,label:{en:"Simultaneous WAV / M4A / MP3",id:"WAV / M4A / MP3 sekaligus"}},{x:78,y:54,label:{en:"Loudness (-14 LUFS) & true peak",id:"Loudness (-14 LUFS) & true peak"}}]}],Ze=[{id:"all",label:{en:"All Modules",id:"Semua Modul"}},{id:"arrange",label:{en:"Arrangement & Edit",id:"Aransemen & Edit"}},{id:"midi",label:{en:"MIDI & Score",id:"MIDI & Partitur"}},{id:"vocal",label:{en:"Vocal & AI",id:"Vokal & AI"}},{id:"browser",label:{en:"Browser & Notes",id:"Browser & Catatan"}},{id:"live",label:{en:"Live & Visuals",id:"Live & Visual"}},{id:"mixer",label:{en:"Mixer & Plugins",id:"Mixer & Plugin"}}];function Je(e){e.innerHTML=`
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Complete Studio Architecture",id:"Arsitektur Studio Lengkap"})}</span>
          <h2 id="features-title" class="section-title">
            ${r({en:"Every Tool.",id:"Semua Alat."})} <strong>${r({en:"One Unified Studio.",id:"Satu Studio Utuh."})}</strong>
          </h2>
          <p class="section-lead">
            ${r({en:"From arranging ideas and sculpting vocals to commanding live stages, every module moves together seamlessly. Explore the interactive deck below.",id:"Dari merangkai ide dan menyempurnakan vokal hingga mengendalikan panggung live, setiap modul bergerak selaras tanpa hambatan. Jelajahi dek interaktif di bawah ini."})}
          </p>
        </div>

        <div class="feature-filters reveal" role="tablist" aria-label="Filter features by category">
          ${Ze.map((k,w)=>`
            <button type="button" role="tab" class="filter-pill ${w===0?"is-active":""}" aria-selected="${w===0}" data-feat-cat="${k.id}">
              ${r(k.label)}
            </button>
          `).join("")}
        </div>

        <!-- Animated Interactive Spotlight Stage -->
        <div class="feat-spotlight reveal" id="feat-spotlight">
          <div class="feat-spot-visual capture-frame" id="feat-spot-visual">
            <img id="feat-spot-img" src="${j[0].img}" alt="${ne(j[0].title.en)}" />
            <div class="callout-layer" id="feat-spot-pins"></div>
            <button type="button" class="feat-spot-expand" id="feat-spot-expand" aria-label="Expand fullscreen">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>${r({en:"Fullscreen",id:"Layar Penuh"})}</span>
            </button>
          </div>
          <div class="feat-spot-copy">
            <div class="feat-spot-meta">
              <span class="eyebrow" id="feat-spot-cat">ARRANGE</span>
              <span class="feat-spot-count" id="feat-spot-count">01 / ${String(j.length).padStart(2,"0")}</span>
            </div>
            <h3 id="feat-spot-title">${r(j[0].title)}</h3>
            <p id="feat-spot-desc">${r(j[0].detail)}</p>
            <ul class="feat-callout-legend" id="feat-spot-legend"></ul>
            <div class="feat-spot-actions">
              <button type="button" class="btn-ghost" id="feat-spot-prev">← ${r({en:"Prev",id:"Sebelumnya"})}</button>
              <button type="button" class="btn-ghost" id="feat-spot-pins-btn" aria-pressed="false">${r({en:"Callouts",id:"Pin Info"})}</button>
              <button type="button" class="btn-primary" id="feat-spot-next">${r({en:"Next Module",id:"Modul Berikutnya"})} →</button>
            </div>
          </div>
        </div>

        <!-- Horizontal Animated Carousel Rail -->
        <div class="feat-rail-wrap reveal">
          <button type="button" class="rail-arrow left" id="rail-prev" aria-label="Scroll modules left">‹</button>
          <div class="feat-rail" id="feature-rail" role="listbox" aria-label="Studio modules">
            ${j.map((k,w)=>`
              <button
                type="button"
                role="option"
                class="rail-card ${w===0?"is-active":""}"
                aria-selected="${w===0}"
                data-feat-idx="${w}"
                data-cat="${k.cat}"
              >
                <div class="rail-thumb">
                  <img
                    src="${k.img}"
                    alt="${ne(k.title.en)}"
                    loading="lazy"
                    decoding="async"
                    ${k.fallback?`onerror="this.src='${k.fallback}'"`:""}
                  />
                  <span class="module-cat">${k.cat.toUpperCase()}</span>
                </div>
                <div class="rail-body">
                  <strong>${r(k.title)}</strong>
                  <span>${r(k.summary)}</span>
                </div>
              </button>
            `).join("")}
          </div>
          <button type="button" class="rail-arrow right" id="rail-next" aria-label="Scroll modules right">›</button>
        </div>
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
              <button type="button" class="btn-ghost" id="feat-toggle-pins" aria-pressed="true">
                ${r({en:"Callouts: ON",id:"Callout: ON"})}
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
            <button type="button" class="btn-ghost" id="feat-prev">← ${r({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="feat-counter" class="dialog-counter">1 / ${j.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${r({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=e.querySelector("#feature-rail"),i=Array.from(e.querySelectorAll(".rail-card")),s=Array.from(e.querySelectorAll("[data-feat-cat]")),a=e.querySelector("#feat-spotlight"),n=e.querySelector("#feat-spot-img"),l=e.querySelector("#feat-spot-pins"),d=e.querySelector("#feat-spot-cat"),c=e.querySelector("#feat-spot-count"),o=e.querySelector("#feat-spot-title"),p=e.querySelector("#feat-spot-desc"),b=e.querySelector("#feat-spot-legend"),h=e.querySelector("#feature-dialog"),E=e.querySelector("#feat-dlg-img"),g=e.querySelector("#feat-dlg-title"),P=e.querySelector("#feat-dlg-cat"),A=e.querySelector("#feat-dlg-desc"),T=e.querySelector("#feat-dlg-pins"),u=e.querySelector("#feat-dlg-legend"),y=e.querySelector("#feat-counter"),L=e.querySelector("#feat-toggle-pins");let C="all",x=j.map((k,w)=>w),S=0,$=!1;const F=(k,w)=>{k&&(k.innerHTML=w.map((R,B)=>`
        <div class="co-pin" style="left:${R.x}%; top:${R.y}%; animation-delay:${B*110}ms">
          <span class="co-num">${B+1}</span>
          <span class="co-tag">${r(R.label)}</span>
        </div>
      `).join(""),k.hidden=!$)},q=(k,w=!0)=>{if(!x.length)return;S=(k+x.length)%x.length;const R=x[S],B=j[R];a&&(a.classList.remove("is-switching"),a.offsetWidth,a.classList.add("is-switching")),n&&(n.onerror=B.fallback?()=>{n.src=B.fallback}:null,n.src=B.img,n.alt=B.title.en),d&&(d.textContent=B.cat.toUpperCase()),c&&(c.textContent=`${String(S+1).padStart(2,"0")} / ${String(x.length).padStart(2,"0")}`),o&&(o.innerHTML=r(B.title)),p&&(p.innerHTML=r(B.detail)),F(l,B.callouts),b&&(b.innerHTML=B.callouts.map((D,N)=>`<li><span class="leg-num">${N+1}</span>${r(D.label)}</li>`).join("")),i.forEach((D,N)=>{const X=N===R;D.classList.toggle("is-active",X),D.setAttribute("aria-selected",String(X)),X&&w&&D.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"})})},m=()=>{const k=x[S],w=j[k];E&&(E.onerror=w.fallback?()=>{E.src=w.fallback}:null,E.src=w.img,E.alt=w.title.en),g&&(g.innerHTML=r(w.title)),P&&(P.textContent=`MODULE // ${w.cat.toUpperCase()}`),A&&(A.innerHTML=r(w.detail)),y&&(y.textContent=`${S+1} / ${x.length}`),F(T,w.callouts),u&&(u.innerHTML=w.callouts.map((R,B)=>`<li><span class="leg-num">${B+1}</span>${r(R.label)}</li>`).join(""))};s.forEach(k=>{k.addEventListener("click",()=>{C=k.dataset.featCat||"all",s.forEach(w=>{const R=w===k;w.classList.toggle("is-active",R),w.setAttribute("aria-selected",String(R))}),x=[],i.forEach((w,R)=>{const B=C==="all"||w.dataset.cat===C;w.hidden=!B,B&&x.push(R)}),q(0,!0)})}),i.forEach((k,w)=>{k.addEventListener("click",()=>{const R=x.indexOf(w);R>=0&&q(R,!0)})}),e.querySelector("#feat-spot-prev")?.addEventListener("click",()=>q(S-1,!0)),e.querySelector("#feat-spot-next")?.addEventListener("click",()=>q(S+1,!0)),e.querySelector("#rail-prev")?.addEventListener("click",()=>t?.scrollBy({left:-340,behavior:"smooth"})),e.querySelector("#rail-next")?.addEventListener("click",()=>t?.scrollBy({left:340,behavior:"smooth"}));const v=()=>{m(),h&&!h.open&&h.showModal()};e.querySelector("#feat-spot-expand")?.addEventListener("click",v),n?.addEventListener("click",v);const f=e.querySelector("#feat-spot-pins-btn"),M=()=>{L?.setAttribute("aria-pressed",String($)),L&&(L.innerHTML=r($?{en:"Callouts: ON",id:"Callout: ON"}:{en:"Callouts: OFF",id:"Callout: OFF"})),f?.setAttribute("aria-pressed",String($)),f&&f.classList.toggle("is-active",$),T&&(T.hidden=!$),l&&(l.hidden=!$)};L?.addEventListener("click",()=>{$=!$,M()}),f?.addEventListener("click",()=>{$=!$,M()}),M(),e.querySelector("#feat-dlg-close")?.addEventListener("click",()=>h?.close()),e.querySelector("#feat-prev")?.addEventListener("click",()=>{q(S-1,!1),m()}),e.querySelector("#feat-next")?.addEventListener("click",()=>{q(S+1,!1),m()}),h?.addEventListener("click",k=>{k.target===h&&h.close()}),h?.addEventListener("keydown",k=>{k.key==="ArrowRight"?(q(S+1,!1),m()):k.key==="ArrowLeft"&&(q(S-1,!1),m())}),q(0,!1)}const Q=[{id:"overview",tab:{en:"Piano Roll & Pan Lane",id:"Piano Roll & Lajur Pan"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.",id:"Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline."},callouts:[{x:48,y:63,label:{en:"Slide triangle & Portamento arrow markers",id:"Penanda segitiga Slide & panah Portamento"}},{x:32,y:40.5,label:{en:"MIDI clip Fade In / Fade Out curve",id:"Kurva Fade In / Fade Out klip MIDI"}},{x:32,y:82.5,label:{en:"Per-note Pan lane (switchable tabs)",id:"Lajur Pan per nada (tab bisa diganti)"}}]},{id:"zoom-markers",tab:{en:"Velocity & Slide/Porta View",id:"Tampilan Velocity & Slide/Porta"},img:"/evostudio-assets/captures/piano-roll-evo-blue.webp",alt:"Crisp full-resolution Piano Roll showing varied velocity bars, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Switch effortlessly between Pan, Velocity, Release, Mod X/Y, and fine Pitch lanes — every modified note stays crystal clear with visual Slide and Portamento markers.",id:"Beralih mulus antara lajur Pan, Velocity, Release, Mod X/Y, dan Pitch halus — setiap nada yang diubah tampil tajam dengan penanda visual Slide dan Portamento."},callouts:[{x:48,y:63,label:{en:"Portamento & Slide note markers",id:"Penanda nada Portamento & Slide"}},{x:32,y:82.5,label:{en:"Per-note Velocity lane",id:"Lajur Velocity per nada"}}]},{id:"actions",tab:{en:"Action Menu & Auto Slide/Porta",id:"Menu Action & Auto Slide/Porta"},img:"/evostudio-assets/captures/menu-action.webp",alt:"Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).",id:"Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U)."},callouts:[{x:24,y:80,label:{en:"Slide & Portamento Automatically",id:"Slide & Portamento Automatically"}},{x:74,y:82,label:{en:"Arpeggiator (Alt+A) & Chopper",id:"Arpeggiator (Alt+A) & Chopper"}}]},{id:"drum",tab:{en:"Drum Mode Editor",id:"Editor Mode Drum"},img:"/evostudio-assets/captures/piano-roll-drum.webp",alt:"Evo Studio Piano Roll switched to Drum Mode",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.",id:"Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama."},callouts:[{x:28,y:52,label:{en:"Drum mode diamond hits & lanes",id:"Ketukan & lajur mode drum"}}]}];function et(e){e.innerHTML=`
    <section id="midi-deep" class="section-block midi-section" aria-labelledby="midi-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Expressive MIDI Editing",id:"Editing MIDI Ekspresif"})}</span>
          <h2 id="midi-title" class="section-title">
            <strong>Piano Roll</strong>, ${r({en:"Portamento & Note Properties",id:"Portamento & Properti Nada"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Turn programmed notes into living performances. Sculpt velocity, pan, release, fine pitch, slide, and portamento note by note — complete with one-click musical functions and built-in Arpeggiator.",id:"Ubah susunan not menjadi permainan yang hidup. Bentuk velocity, pan, release, pitch halus, slide, dan portamento per nada — lengkap dengan fungsi musikal satu klik dan Arpeggiator bawaan."})}
          </p>
        </div>

        <div class="midi-tabs reveal" role="tablist" aria-label="Piano Roll views">
          ${Q.map((d,c)=>`
            <button type="button" role="tab" class="midi-tab ${c===0?"is-active":""}" aria-selected="${c===0}" data-midi-tab="${c}">
              <span class="tab-num">0${c+1}</span>
              ${r(d.tab)}
            </button>
          `).join("")}
        </div>

        <div class="midi-stage capture-frame reveal">
          <div class="midi-viewport" id="midi-viewport">
            <img id="midi-img" src="${Q[0].img}" alt="${Q[0].alt}" loading="lazy" decoding="async" />
            <div class="callout-layer" id="midi-callouts"></div>
          </div>
        </div>
        <p class="stage-caption" id="midi-caption">${r(Q[0].caption)}</p>

        <!-- Note Properties, Musical Functions & Channel Rack -->
        <div class="midi-subgrid reveal" id="midi-subgrid">
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/piano-roll-properties.webp" alt="Evo Studio per-note MIDI properties and Pan lane" loading="lazy" />
            </div>
            <h3>${r({en:"Note Properties Panel",id:"Panel Note Properties"})}</h3>
            <p>${r({en:"Dial in Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration for every individual note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration secara presisi pada setiap nada."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/menu-note.webp" alt="Right-click note menu with Musical Functions" loading="lazy" />
            </div>
            <h3>${r({en:"Musical Functions Menu",id:"Menu Musical Functions"})}</h3>
            <p>${r({en:"Right-click any selection for instant Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Klik kanan nada untuk Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, dan Fill."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/midi-channel-rack.webp" alt="Evo Studio Channel Rack step sequencer" loading="lazy" />
            </div>
            <h3>${r({en:"Channel Rack & Arpeggiator",id:"Channel Rack & Arpeggiator"})}</h3>
            <p>${r({en:"Pattern step rows with Swing and live Piano Roll linking, plus built-in Arpeggiator (Alt+A) and Chopper (Alt+U) inside the Action menu.",id:"Baris step pattern dengan Swing terhubung ke Piano Roll, ditambah Arpeggiator (Alt+A) dan Chopper (Alt+U) di menu Action."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#midi-img"),i=e.querySelector("#midi-caption"),s=e.querySelector("#midi-callouts"),a=Array.from(e.querySelectorAll("[data-midi-tab]")),n=d=>{if(!s)return;const c=Q[d];s.innerHTML=c.callouts.map((o,p)=>`
        <div class="co-pin" style="left:${o.x}%; top:${o.y}%; animation-delay:${p*120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${r(o.label)}</span>
        </div>
      `).join("")},l=d=>{const c=Q[d];a.forEach((o,p)=>{o.classList.toggle("is-active",p===d),o.setAttribute("aria-selected",String(p===d))}),t&&(t.src=c.img,t.alt=c.alt,t.style.transform=c.zoom),i&&(i.innerHTML=r(c.caption)),n(d)};a.forEach((d,c)=>d.addEventListener("click",()=>l(c))),n(0)}function tt(e){e.innerHTML=`
    <section id="score-view" class="section-block score-section grid-bg" aria-labelledby="score-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Notation // Sheet Music",id:"Notasi // Partitur"})}</span>
          <h2 id="score-title" class="section-title">
            Piano Roll → <strong>Score View</strong>
          </h2>
          <p class="section-lead">
            ${r({en:"Move straight from beat-grid editing to printable grand-staff notation with articulations, slurs, dynamics, and pedal marks — always synchronized with your MIDI tracks.",id:"Pindah langsung dari grid Piano Roll ke partitur siap cetak lengkap dengan artikulasi, slur, dinamika, dan pedal — selalu sinkron dengan track MIDI yang sama."})}
          </p>
        </div>

        <div class="crossfade-controls reveal">
          <button type="button" class="btn-ghost is-active" id="score-show-pr">Piano Roll</button>
          <input type="range" id="score-slider" class="evo-range" min="0" max="100" value="50" data-cursor="slider" aria-label="Crossfade between Piano Roll and Score View" />
          <button type="button" class="btn-ghost" id="score-show-sc">Score View</button>
        </div>

        <div class="score-stage capture-frame reveal">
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
    </section>
  `;const t=e.querySelector("#score-slider"),i=e.querySelector("#score-overlay"),s=e.querySelector("#score-show-pr"),a=e.querySelector("#score-show-sc"),n=l=>{const d=Math.max(0,Math.min(100,l));i&&(i.style.opacity=(d/100).toFixed(3)),t&&(t.value=String(d)),s?.classList.toggle("is-active",d<50),a?.classList.toggle("is-active",d>=50)};t?.addEventListener("input",()=>n(Number(t.value))),s?.addEventListener("click",()=>n(0)),a?.addEventListener("click",()=>n(100))}function at(e){e.innerHTML=`
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Vocal Tuning // Studio Precision",id:"Koreksi Vokal // Presisi Studio"})}</span>
          <h2 id="corr-title" class="section-title">
            <strong>EvoCorrector</strong> — ${r({en:"Every note, effortlessly in tune",id:"Setiap nada, tepat pada tempatnya"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Shape pitch, vibrato, drift, and timing with natural warmth right inside your timeline. Keep the emotion of every vocal take while polishing every phrase to release-ready perfection.",id:"Bentuk pitch, vibrato, drift, dan timing dengan karakter suara yang tetap alami langsung di dalam timeline. Pertahankan emosi setiap take vokal sambil menyempurnakan tiap frasa hingga siap rilis."})}
          </p>
        </div>

        <div class="ba-wrapper reveal" id="corr-ba">
          <div class="ba-frame capture-frame" data-cursor="slider">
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
            <span class="corner-pill left">${r({en:"NOTE MODE",id:"MODE NOTE"})}</span>
            <span class="corner-pill right">${r({en:"AUTO MODE",id:"MODE AUTO"})}</span>
          </div>

          <div class="ba-legend">
            <div class="ba-point">
              <strong>01</strong>
              <span>${r({en:"Instant pitch detection built right into your editing workflow.",id:"Deteksi kontur vokal instan langsung di alur kerja editing."})}</span>
            </div>
            <div class="ba-point">
              <strong>02</strong>
              <span>${r({en:"Sculpt pitch, formant, sibilance, and drift note by note.",id:"Atur pitch, formant, sibilansi, dan drift secara halus per nada."})}</span>
            </div>
            <div class="ba-point">
              <strong>03</strong>
              <span>${r({en:"Automatic tuning tools when you need fast, musical results.",id:"Mode Auto cepat dan musikal saat kamu mengejar hasil instan."})}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector(".ba-frame"),i=e.querySelector("#corr-before"),s=e.querySelector("#corr-handle"),a=e.querySelector("#corr-knob");if(!t||!i||!s||!a)return;let n=50;const l=o=>{n=Math.max(0,Math.min(100,o)),i.style.clipPath=`inset(0 ${100-n}% 0 0)`,s.style.left=`${n}%`,a.setAttribute("aria-valuenow",String(Math.round(n)))};let d=!1;const c=o=>{const p=t.getBoundingClientRect();l((o-p.left)/p.width*100)};t.addEventListener("pointerdown",o=>{d=!0,t.setPointerCapture(o.pointerId),c(o.clientX)}),t.addEventListener("pointermove",o=>{d&&c(o.clientX)}),t.addEventListener("pointerup",()=>{d=!1}),a.addEventListener("keydown",o=>{o.key==="ArrowLeft"?(o.preventDefault(),l(n-5)):o.key==="ArrowRight"?(o.preventDefault(),l(n+5)):o.key==="Home"?(o.preventDefault(),l(0)):o.key==="End"&&(o.preventDefault(),l(100))})}const Z=[{id:"vocals",label:"Vocals / Lead",color:"#d0762f",top:22.86,height:8.84},{id:"backing",label:"Backing Vocals",color:"#b43f9c",top:31.7,height:8.84},{id:"drums",label:"Drums",color:"#35a374",top:40.54,height:8.84},{id:"bass",label:"Bass",color:"#2f6fd6",top:49.38,height:8.84},{id:"guitar",label:"Guitar",color:"#a9b21f",top:58.21,height:8.84},{id:"piano",label:"Piano",color:"#7a48d6",top:67.05,height:8.84},{id:"other",label:"Other",color:"#2a93c4",top:75.89,height:8.84},{id:"instrumental",label:"Instrumental (3–7)",color:"#3fc8ff",top:40.54,height:44.19}];function it(e){e.innerHTML=`
    <section id="stems" class="section-block stem-section grid-bg" aria-labelledby="stem-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"AI Source Separation",id:"Pemisahan Stem AI"})}</span>
          <h2 id="stem-title" class="section-title">
            <strong>7 Stems</strong> + Instrumental — ${r({en:"One click, ready offline",id:"Satu klik, siap offline"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Deconstruct any finished mix into isolated Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, and Instrumental. Ideal for live backing tracks, remixing, re-mixing old masters, and focused band rehearsals.",id:"Urai lagu utuh menjadi Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, dan Instrumental yang terpisah rapi. Sempurna untuk backing track panggung, remix, aransemen ulang, hingga latihan band."})}
          </p>
        </div>

        <div class="stem-layout reveal">
          <!-- Left: Real Separate Stems Dialog capture with dolly hover -->
          <div class="stem-dialog-col">
            <div class="stem-dialog-card capture-frame" data-parallax="8">
              <img
                src="/evostudio-assets/captures/dialog-separate-stems.webp"
                alt="Evo Studio Separate Stems dialog showing Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, Instrumental and Consolidate option"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <!-- Right: Interactive stem pills + separated tracks view -->
          <div class="stem-tracks-col">
            <div class="stem-pills" role="group" aria-label="Stem highlight selector">
              ${Z.map((s,a)=>`
                <button type="button" class="stem-pill ${a===0?"is-active":""}" data-stem-pill="${a}" style="--st-c:${s.color}">
                  <i aria-hidden="true"></i>
                  <span>${s.label}</span>
                </button>
              `).join("")}
            </div>

            <div class="stem-tracks-frame capture-frame" id="stem-tracks-frame">
              <img
                src="/evostudio-assets/captures/stems-tracks.webp"
                alt="Real 7-stem Blue Moonlite multitrack project inside Evo Studio showing Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, and Other"
                loading="lazy"
                decoding="async"
              />
              <div
                class="stem-highlight-band is-lit"
                id="stem-band"
                style="--st-c:${Z[0].color}; top:${Z[0].top}%; height:${Z[0].height}%;"
              ></div>
              <div class="stem-mode-badges">
                <span>Multitrack</span>
                <span>Consolidate</span>
                <span>Mixdown</span>
              </div>
            </div>
            <p class="stage-caption" id="stem-note">
              ${r({en:"Process everything privately offline with GPU acceleration — split into dedicated multitrack layers or consolidate selected stems straight into a fresh audio track.",id:"Bekerja sepenuhnya offline dengan akselerasi GPU — pisahkan menjadi lajur multitrack terpisah atau satukan stem pilihan langsung ke track baru."})}
            </p>
          </div>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-stem-pill]")),i=e.querySelector("#stem-band");t.forEach((s,a)=>{s.addEventListener("click",()=>{const n=Z[a];t.forEach((l,d)=>l.classList.toggle("is-active",d===a)),i&&(i.style.setProperty("--st-c",n.color),i.style.top=`${n.top}%`,i.style.height=`${n.height}%`,i.classList.add("is-lit"))})})}const ie=[{id:"default",label:{en:"Default Console",id:"Konsol Default"},img:"/evostudio-assets/captures/mixer-routing-default.webp",desc:{en:"A clean, ergonomic channel console built for clarity under pressure — input gain, high-pass filter, 48V, expandable Inserts & Sends, dual pan, and instant routing jacks on every strip.",id:"Konsol mixer yang bersih dan ergonomis untuk bekerja cepat — input gain, high-pass filter, 48V, rak Inserts & Sends fleksibel, dual pan, dan jack routing instan di setiap strip."},badges:["Inserts Rack","Sends (Pre/Post)","OUT / IN Jacks"]},{id:"bass",label:{en:"Bass Multi-Path",id:"Bass Multi-Jalur"},img:"/evostudio-assets/captures/mixer-routing-bass.webp",desc:{en:"Select the Bass channel to illuminate its full signal chain instantly — main output to Rhythm Bus (8), parallel send to FX Bus (9, -7.5 dB), and dynamic sidechain into Guitar (5, -9.5 dB).",id:"Pilih channel Bass untuk melihat seluruh rantai sinyalnya seketika — output utama ke Rhythm Bus (8), send paralel ke FX Bus (9, -7.5 dB), dan jalur sidechain dinamis ke Guitar (5, -9.5 dB)."},badges:["Bass → Rhythm Bus","Bass → FX Bus (-7.5 dB)","SC → Guitar (-9.5 dB)"]},{id:"multi",label:{en:"Multi-Channel Web",id:"Multi-Channel"},img:"/evostudio-assets/captures/mixer-routing-multi.webp",desc:{en:"Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.",id:"Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan."},badges:["Multi-Select","Parallel Sends","Sidechain Web"]},{id:"master",label:{en:"Master / Bus In",id:"Masuk ke Master / Bus"},img:"/evostudio-assets/captures/mixer-routing-master.webp",desc:{en:"Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.",id:"Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung."},badges:["Incoming Paths","Bus Summing","Zero-Loop Protection"]}];function st(e){e.innerHTML=`
    <section id="mixer-routing" class="section-block routing-section" aria-labelledby="routing-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Visual Console Routing",id:"Routing Konsol Visual"})}</span>
          <h2 id="routing-title" class="section-title">
            <strong>Visual Routing</strong> — ${r({en:"Every signal path at a glance",id:"Setiap jalur sinyal dalam satu pandangan"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Follow complex buses, parallel FX sends, and sidechain connections effortlessly. Click any routing state below to see how Evo Studio keeps even the densest mixes crystal clear.",id:"Pantau bus kompleks, send FX paralel, hingga koneksi sidechain dengan mudah. Klik mode di bawah untuk melihat bagaimana Evo Studio membuat mix paling padat tetap jernih dan terkendali."})}
          </p>
        </div>

        <div class="routing-toolbar reveal" role="tablist" aria-label="Mixer routing selection states">
          ${ie.map((l,d)=>`
            <button
              type="button"
              role="tab"
              class="routing-btn ${d===1?"is-active":""}"
              aria-selected="${d===1}"
              data-route-idx="${d}"
            >
              <span class="r-dot" aria-hidden="true"></span>
              ${r(l.label)}
            </button>
          `).join("")}
        </div>

        <div class="routing-stage capture-frame reveal">
          ${ie.map((l,d)=>`
            <img
              src="${l.img}"
              alt="Evo Studio mixer routing capture — ${l.label.en}"
              class="routing-img ${d===1?"is-active":""}"
              data-route-img="${d}"
              loading="lazy"
              decoding="async"
              onerror="this.dataset.fallback='1'; this.src='/evostudio-assets/captures/mixer-cables-base.webp';"
            />
          `).join("")}
          <div class="routing-badges" id="routing-badges"></div>
        </div>
        <p class="stage-caption" id="routing-desc">${r(ie[1].desc)}</p>

        <div class="routing-note reveal">
          <span class="legend-chip pre"><i></i>${r({en:"Yellow: Pre-fader send",id:"Kuning: Send pre-fader"})}</span>
          <span class="legend-chip post"><i></i>${r({en:"Blue: Post-fader / Output cable",id:"Biru: Kabel post-fader / Output"})}</span>
          <span class="legend-chip sc"><i></i>${r({en:"Green ring: Sidechain input",id:"Cincin hijau: Input sidechain"})}</span>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-route-idx]")),i=Array.from(e.querySelectorAll("[data-route-img]")),s=e.querySelector("#routing-desc"),a=e.querySelector("#routing-badges"),n=l=>{const d=ie[l];t.forEach((c,o)=>{c.classList.toggle("is-active",o===l),c.setAttribute("aria-selected",String(o===l))}),i.forEach((c,o)=>c.classList.toggle("is-active",o===l)),s&&(s.innerHTML=r(d.desc)),a&&(a.innerHTML=d.badges.map(c=>`<span class="r-badge">${c}</span>`).join(""))};t.forEach((l,d)=>l.addEventListener("click",()=>n(d))),n(1)}const O=[{id:"eq",name:"Evo-EQ",cat:"eq",desc:{en:"5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.",id:"EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time."}},{id:"filter",name:"Evo-Filter",cat:"eq",desc:{en:"Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.",id:"Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus."}},{id:"clarity",name:"Evo-Clarity",cat:"eq",desc:{en:"Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.",id:"Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master."}},{id:"lowair",name:"Evo-LowAir",cat:"eq",desc:{en:"Sub-harmonic and low-end weight generator for tight kick and bass foundation.",id:"Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass."}},{id:"comp",name:"Evo-Comp",cat:"dynamics",desc:{en:"Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.",id:"Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release."}},{id:"fet",name:"Evo-FET",cat:"dynamics",desc:{en:"Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.",id:"Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass."}},{id:"optowhite",name:"Evo-White",cat:"dynamics",desc:{en:"Classic optical leveling amplifier with smooth, program-dependent vocal compression.",id:"Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal."}},{id:"optoblack",name:"Evo-Black",cat:"dynamics",desc:{en:"Faster optical compressor character delivering thicker tone and controlled peaks.",id:"Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak."}},{id:"vca",name:"Evo-VCA",cat:"dynamics",desc:{en:"Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.",id:"Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo."}},{id:"gate",name:"Evo-Gate",cat:"dynamics",desc:{en:"Precision noise gate & expander to tighten bleed and sculpt percussive tails.",id:"Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi."}},{id:"deesser",name:"Evo-DeEsser",cat:"dynamics",desc:{en:"Targeted sibilance controller that tames harsh vocal ess-sounds naturally.",id:"Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami."}},{id:"multiband",name:"Evo-Dynamic",cat:"dynamics",desc:{en:"Multiband dynamics processor for surgical frequency-specific compression and expansion.",id:"Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi."}},{id:"limiter",name:"Evo-Limiter",cat:"dynamics",desc:{en:"Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.",id:"Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih."}},{id:"transient",name:"Evo-Transient",cat:"dynamics",desc:{en:"Independent attack and sustain shaper for drums, guitars, and rhythmic loops.",id:"Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis."}},{id:"saturator",name:"Evo-Saturn",cat:"color",desc:{en:"Harmonic tape and tube saturation with blend control for warmth and density.",id:"Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan."}},{id:"distortion",name:"Evo-Distort",cat:"color",desc:{en:"Multi-character drive & distortion engine ranging from subtle grit to full crunch.",id:"Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh."}},{id:"waveshaper",name:"Evo-Shaper",cat:"color",desc:{en:"Custom curve waveshaper for creative harmonic sculpting and soft clipping.",id:"Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping."}},{id:"vinyl",name:"Evo-Vinyl",cat:"color",desc:{en:"Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.",id:"Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat."}},{id:"delay",name:"Evo-Delay",cat:"space",desc:{en:"Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.",id:"Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi."}},{id:"reverb",name:"Evo-Reverb",cat:"space",desc:{en:"Lush algorithmic room, plate, and hall reverb with clean decay shaping.",id:"Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih."}},{id:"modulation",name:"Evo-Mod",cat:"space",desc:{en:"Stereo chorus, flanger, and phaser modulation suite for movement and depth.",id:"Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara."}},{id:"imager",name:"Evo-Image",cat:"space",desc:{en:"Stereo width and imaging processor with mono-compatibility and stereoize controls.",id:"Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize."}}],Se={eq:{en:"EQ & Tone",id:"EQ & Warna Nada"},dynamics:{en:"Dynamics",id:"Dinamika"},color:{en:"Saturation",id:"Saturasi & Karakter"},space:{en:"Space & Mod",id:"Ruang & Modulasi"}},nt=[{id:"all",label:{en:`All ${O.length} Plugins`,id:`Semua ${O.length} Plugin`}},{id:"eq",label:{en:`EQ & Tone (${O.filter(e=>e.cat==="eq").length})`,id:`EQ & Warna Nada (${O.filter(e=>e.cat==="eq").length})`}},{id:"dynamics",label:{en:`Dynamics (${O.filter(e=>e.cat==="dynamics").length})`,id:`Dinamika (${O.filter(e=>e.cat==="dynamics").length})`}},{id:"color",label:{en:`Saturation & Color (${O.filter(e=>e.cat==="color").length})`,id:`Saturasi & Karakter (${O.filter(e=>e.cat==="color").length})`}},{id:"space",label:{en:`Space & Mod (${O.filter(e=>e.cat==="space").length})`,id:`Ruang & Modulasi (${O.filter(e=>e.cat==="space").length})`}}];function ot(e){e.innerHTML=`
    <section id="plugins" class="section-block plugins-section grid-bg" aria-labelledby="plugins-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Built-in DSP Suite // 22 Processors",id:"Suite DSP Bawaan // 22 Prosesor"})}</span>
          <h2 id="plugins-title" class="section-title">
            <strong>EvoFX</strong> ${r({en:"Plugin Suite",id:"Plugin Suite"})}
          </h2>
          <p class="section-lead">
            ${r({en:"Everything you need from surgical EQ and analog-modeled compression to harmonic saturation and lush space — 22 cohesive, low-latency processors built straight into your mixer. Click any module to explore it up close.",id:"Semua yang kamu butuhkan dari EQ presisi dan kompresor bergaya analog hingga saturasi hangat dan ruang reverb yang luas — 22 prosesor latensi rendah siap pakai langsung di mixer. Klik modul mana saja untuk melihat lebih dekat."})}
          </p>
        </div>

        <div class="fx-filters reveal" role="tablist" aria-label="Filter EvoFX plugins">
          ${nt.map((g,P)=>`
            <button type="button" role="tab" class="filter-pill ${P===0?"is-active":""}" aria-selected="${P===0}" data-fx-cat="${g.id}">
              ${r(g.label)}
            </button>
          `).join("")}
        </div>

        <div class="fx-grid reveal" id="fx-grid">
          ${O.map(g=>`
            <button type="button" class="fx-card" data-fx-id="${g.id}" data-cat="${g.cat}" aria-label="Inspect ${g.name}">
              <div class="fx-thumb">
                <img
                  src="/evostudio-assets/captures/evofx-${g.id}.webp"
                  alt="${g.name} native plugin panel capture"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-missing')"
                />
                <span class="missing-badge">MISSING</span>
              </div>
              <div class="fx-meta">
                <strong>${g.name}</strong>
                <span>${r(Se[g.cat])}</span>
              </div>
            </button>
          `).join("")}
        </div>

        <!-- Secondary Hardware & Export Row -->
        <div class="extras-grid reveal">
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/mixer-evofx-inserts.webp" alt="Mixer with EvoFX plugins inserted" loading="lazy" onerror="this.src='/evostudio-assets/captures/mixer-sends-evo-blue.webp'" />
            <div class="extra-copy">
              <span class="extra-tag">MIXER INSERTS</span>
              <h3>${r({en:"EvoFX Live in the Console",id:"EvoFX Langsung di Konsol"})}</h3>
              <p>${r({en:"Drag any EvoFX or VST3 plugin straight into mixer insert slots or Event FX racks.",id:"Seret plugin EvoFX atau VST3 langsung ke slot insert mixer atau rak Event FX."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/evopad-1.webp" alt="EvoPad Drum and Sample Pad Instrument" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">INSTRUMENT</span>
              <h3>EvoPad &amp; EvoSample</h3>
              <p>${r({en:"16-pad multi-layer sampler with filter, ADSR, pitch & FX, plus full chromatic EvoSample keyboard mapping.",id:"Sampler multi-layer 16 pad dengan filter, ADSR, pitch & FX, serta pemetaan tuts kromatik EvoSample."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/dialog-export-mixdown.webp" alt="Export Mixdown dialog with multi-format WAV, M4A, MP3" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">MULTI EXPORT</span>
              <h3>${r({en:"Multi Mixdown & Stem Render",id:"Multi Mixdown & Render Stem"})}</h3>
              <p>${r({en:"Export WAV, M4A, and MP3 simultaneously with marker/loop ranges, loudness normalization (-14 LUFS), and tail.",id:"Ekspor WAV, M4A, dan MP3 sekaligus dengan rentang marker/loop, normalisasi loudness (-14 LUFS), dan tail."})}</p>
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
            <button type="button" class="btn-ghost" id="fx-prev">← ${r({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="fx-counter" class="dialog-counter">1 / 22</span>
            <button type="button" class="btn-ghost" id="fx-next">${r({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=Array.from(e.querySelectorAll(".fx-card")),i=Array.from(e.querySelectorAll("[data-fx-cat]")),s=e.querySelector("#fx-dialog"),a=e.querySelector("#fx-dialog-img"),n=e.querySelector("#fx-dialog-title"),l=e.querySelector("#fx-dialog-cat"),d=e.querySelector("#fx-dialog-desc"),c=e.querySelector("#fx-counter");let o="all",p=O.slice(),b=0;const h=g=>g==="all"?O.slice():O.filter(P=>P.cat===g);i.forEach(g=>{g.addEventListener("click",()=>{o=g.dataset.fxCat||"all",p=h(o),i.forEach(P=>{const A=P===g;P.classList.toggle("is-active",A),P.setAttribute("aria-selected",String(A))}),t.forEach(P=>{P.hidden=o!=="all"&&P.dataset.cat!==o})})});const E=g=>{if(!p.length)return;b=(g+p.length)%p.length;const P=p[b];a&&(a.src=`/evostudio-assets/captures/evofx-${P.id}.webp`,a.alt=`${P.name} native plugin panel capture`),n&&(n.textContent=P.name),l&&(l.innerHTML=`EVOFX // ${r(Se[P.cat])}`),d&&(d.innerHTML=r(P.desc)),c&&(c.textContent=`${b+1} / ${p.length}`),s&&!s.open&&s.showModal()};t.forEach(g=>{g.addEventListener("click",()=>{p=h(o);const P=g.dataset.fxId,A=p.findIndex(T=>T.id===P);E(A>=0?A:0)})}),e.querySelector("#fx-dialog-close")?.addEventListener("click",()=>s?.close()),e.querySelector("#fx-prev")?.addEventListener("click",()=>E(b-1)),e.querySelector("#fx-next")?.addEventListener("click",()=>E(b+1)),s?.addEventListener("click",g=>{g.target===s&&s.close()}),s?.addEventListener("keydown",g=>{g.key==="ArrowRight"?E(b+1):g.key==="ArrowLeft"&&E(b-1)})}const _=[{slug:"kick",name:"Kick",key:"Q",color:"#2f6fd6",desc:"Punchy drum kick"},{slug:"snare",name:"Snare",key:"W",color:"#22dcff",desc:"Crisp studio snare"},{slug:"clap",name:"Clap",key:"E",color:"#e9c23a",desc:"Layered hand clap"},{slug:"hat",name:"Hi-Hat",key:"R",color:"#35a374",desc:"Metallic hi-hat"},{slug:"perc",name:"Perc",key:"A",color:"#7a48d6",desc:"Groove percussion hit"},{slug:"perc-2",name:"Perc 2",key:"S",color:"#d63fc0",desc:"Secondary percussion accent"},{slug:"shaker",name:"Shaker",key:"D",color:"#ff7a2e",desc:"Tight shaker hit"},{slug:"crash",name:"Crash",key:"F",color:"#ff5c63",desc:"Bright crash cymbal"}],de=16,Ee=new Map([[0,[0,3,6,9,10,14]],[1,[4,12]],[2,[2,11,13]],[3,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],[4,[0,6,9,14]],[5,[1,4,7,10,13]],[6,[0,2,4,6,8,10,12,14]],[7,[0]]]),rt=new Map([[0,[0,3,6,10]],[1,[4,12]],[2,[12,15]],[3,[0,2,4,6,8,10,12,14]],[4,[7,9]],[5,[14]],[6,[1,5,9,13]],[7,[0,8]]]);function lt(e){const t=_.map(()=>Array(de).fill(!1));Ee.forEach((m,v)=>m.forEach(f=>t[v][f]=!0));const i=_.map(()=>({pitch:1,filter:16e3}));e.innerHTML=`
    <section id="pad-playground" class="section-block pg-section" aria-labelledby="pg-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Interactive Beat Lab",id:"Lab Beat Interaktif"})}</span>
          <h2 id="pg-title" class="section-title">
            <strong>Pad</strong> Playground
          </h2>
          <p class="section-lead">
            ${r({en:"Tap out grooves with keys Q–F, sculpt tone live by dragging any pad up/down for pitch and left/right for filter, build 16-step patterns on the fly, or explode the deck in 3D.",id:"Mainkan groove langsung lewat tombol Q–F, ubah pitch dengan seret vertikal dan filter lewat seret horizontal di tiap pad, susun pola 16-step seketika, atau pecah dek dalam 3D."})}
          </p>
        </div>

        <div class="pg-shell reveal">
          <div class="pg-topbar">
            <div class="pg-transport">
              <button type="button" class="btn-primary pg-play-btn" id="pg-play">
                ${r({en:"Play Pattern",id:"Putar Pola"})}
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
              <button type="button" class="btn-ghost" data-pg-preset="clear">${r({en:"Clear",id:"Bersihkan"})}</button>
              <button type="button" class="btn-ghost pg-explode-btn" id="pg-explode" data-magnetic>
                ${r({en:"Explode 3D",id:"Explode 3D"})}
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
              ${_.map((m,v)=>`
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${v}"
                  data-cursor="pad"
                  style="--pc:${m.color}"
                  aria-label="${m.name} pad (key ${m.key}). ${m.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${m.key}</span>
                  <strong>${m.name}</strong>
                  <small class="pg-readout" id="pg-read-${v}">1.00× · 16kHz</small>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${_.map((m,v)=>`
                <div class="pg-seq-row" style="--pc:${m.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${v}">${m.name}</button>
                  <div class="pg-steps">
                    ${Array.from({length:de},(f,M)=>{const k=t[v][M];return`<button type="button" class="pg-step ${M%4===0?"is-beat":""} ${k?"is-on":""}" data-row="${v}" data-step="${M}" aria-pressed="${k}" aria-label="${m.name} step ${M+1}"></button>`}).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <p class="sr-only">${r({en:"Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.",id:"Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah."})}</p>
        </div>
      </div>
    </section>
  `;const s=e.querySelector("#pg-pads"),a=Array.from(e.querySelectorAll("[data-pg-pad]")),n=e.querySelector("#pg-play"),l=e.querySelector("#pg-bpm"),d=e.querySelector("#pg-bpm-out"),c=e.querySelector("#pg-explode"),o=Array.from(e.querySelectorAll(".pg-step")),p=e.querySelector("#pg-wave"),b=e.querySelector("#pg-fft"),h=m=>{const v=_[m],f=i[m];I.triggerSample(`/evostudio-assets/audio/playground/${v.slug}`,f.pitch,f.filter,.85);const M=a[m];M&&(M.classList.add("is-hit"),setTimeout(()=>M.classList.remove("is-hit"),160))};a.forEach((m,v)=>{let f=!1,M=0,k=0,w=1,R=16e3;m.addEventListener("pointerdown",B=>{f=!0,M=B.clientX,k=B.clientY,w=i[v].pitch,R=i[v].filter,m.setPointerCapture(B.pointerId),h(v)}),m.addEventListener("pointermove",B=>{if(!f)return;const D=k-B.clientY,N=B.clientX-M;if(Math.abs(D)<4&&Math.abs(N)<4)return;const X=Math.max(.5,Math.min(2,w+D/140)),K=Math.max(300,Math.min(2e4,R+N*120));i[v]={pitch:X,filter:K};const W=e.querySelector(`#pg-read-${v}`);if(W){const ue=K>=1e3?`${(K/1e3).toFixed(1)}kHz`:`${Math.round(K)}Hz`;W.textContent=`${X.toFixed(2)}× · ${ue}`}}),m.addEventListener("pointerup",()=>{f=!1})});const E={q:0,w:1,e:2,r:3,a:4,s:5,d:6,f:7};document.addEventListener("keydown",m=>{if(m.ctrlKey||m.metaKey||m.altKey||m.repeat)return;const v=m.target?.tagName;if(v==="INPUT"||v==="TEXTAREA"||v==="SELECT")return;const f=E[m.key.toLowerCase()];f!=null&&h(f)});const g=()=>{o.forEach(m=>{const v=Number(m.dataset.row),f=Number(m.dataset.step),M=t[v][f];m.classList.toggle("is-on",M),m.setAttribute("aria-pressed",String(M))})};o.forEach(m=>{m.addEventListener("click",()=>{const v=Number(m.dataset.row),f=Number(m.dataset.step);t[v][f]=!t[v][f],g(),t[v][f]&&h(v)})}),e.querySelectorAll("[data-pg-audition]").forEach(m=>m.addEventListener("click",()=>h(Number(m.dataset.pgAudition)))),e.querySelectorAll("[data-pg-preset]").forEach(m=>{m.addEventListener("click",()=>{const v=m.dataset.pgPreset;t.forEach(f=>f.fill(!1)),v==="pulse"?Ee.forEach((f,M)=>f.forEach(k=>t[M][k]=!0)):v==="drop"&&rt.forEach((f,M)=>f.forEach(k=>t[M][k]=!0)),g()})});let P=0,A=-1,T=112,u=!1;const y=()=>{u=!1,window.clearInterval(P),A=-1,o.forEach(m=>m.classList.remove("is-now")),n&&(n.innerHTML=r({en:"Play Pattern",id:"Putar Pola"}))},L=()=>{u=!0;const m=60/T/4*1e3;window.clearInterval(P);const v=()=>{A=(A+1)%de,o.forEach(f=>f.classList.toggle("is-now",Number(f.dataset.step)===A)),_.forEach((f,M)=>{t[M][A]&&h(M)})};v(),P=window.setInterval(v,m),n&&(n.innerHTML=r({en:"Stop Pattern",id:"Hentikan Pola"}))};n?.addEventListener("click",()=>u?y():L()),l?.addEventListener("input",()=>{T=Number(l.value),d&&(d.textContent=String(T)),u&&L()});let C=!1;c?.addEventListener("click",()=>{C=!C,s?.classList.toggle("is-exploded",C),c&&(c.innerHTML=r(C?{en:"Reassemble",id:"Satukan Kembali"}:{en:"Explode 3D",id:"Explode 3D"})),H()||a.forEach((m,v)=>{if(!C)m.style.transform="";else{const f=(v%4-1.5)*34,M=(Math.floor(v/4)-.5)*44,k=60+v%3*45,w=(Math.floor(v/4)-.5)*-28,R=(v%4-1.5)*18;m.style.transform=`perspective(900px) translate3d(${f}px, ${M}px, ${k}px) rotateX(${w}deg) rotateY(${R}deg)`}})});const x=p?.getContext("2d"),S=b?.getContext("2d"),$=new Uint8Array(512),F=new Uint8Array(256),q=()=>{const m=I.analyser;if(x&&p){const v=p.width,f=p.height;if(x.clearRect(0,0,v,f),x.strokeStyle="#3fc8ff",x.lineWidth=2,x.beginPath(),m){m.getByteTimeDomainData($);for(let M=0;M<$.length;M++){const k=M/($.length-1)*v,w=$[M]/255*f;M===0?x.moveTo(k,w):x.lineTo(k,w)}}else x.moveTo(0,f/2),x.lineTo(v,f/2);x.stroke()}if(S&&b){const v=b.width,f=b.height;S.clearRect(0,0,v,f);const M=48,k=v/M-2;m&&m.getByteFrequencyData(F);for(let w=0;w<M;w++){const R=m?F[w*2]/255:.03,B=Math.max(3,R*f),D=S.createLinearGradient(0,f,0,0);D.addColorStop(0,"#1d5fd6"),D.addColorStop(.65,"#3fc8ff"),D.addColorStop(1,"#74e6ff"),S.fillStyle=D,S.fillRect(w*(k+2),f-B,k,B)}}H()||requestAnimationFrame(q)};q()}const se=[{id:"evo-blue",label:"Evo Blue",swatch:"#2d7bff",bg:"#10151e",desc:{en:"Signature electric blue studio look — balanced contrast for long mixing sessions.",id:"Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang."}},{id:"dark-neon",label:"Dark Neon",swatch:"#22dcff",bg:"#010304",desc:{en:"Deep OLED black with cyan/neon glow accents engineered for dim live stages.",id:"Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap."}},{id:"teal-orange",label:"Teal Orange",swatch:"#ffad56",bg:"#242424",desc:{en:"Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.",id:"Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning."}}],dt=[{id:"session",label:{en:"Session View",id:"Session View"}},{id:"mixer",label:{en:"Mixer Console",id:"Konsol Mixer"}},{id:"show",label:{en:"Show Page",id:"Show Page"}}];function ct(e){let t="evo-blue",i="session";e.innerHTML=`
    <section id="themes" class="section-block themes-section" aria-labelledby="themes-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Adaptive Workspaces",id:"Tampilan Adaptif"})}</span>
          <h2 id="themes-title" class="section-title">
            ${r({en:"Three Themes.",id:"Tiga Tema."})} <strong>${r({en:"Instant Switch.",id:"Ganti Instan."})}</strong>
          </h2>
          <p class="section-lead">
            ${r({en:"Match your environment without restarting. Go crisp and balanced with Evo Blue for mixing, ultra-dark OLED with Dark Neon for dim stages, or classic neutral warmth with Teal Orange.",id:"Sesuaikan suasana kerja tanpa perlu restart. Pilih Evo Blue yang seimbang untuk sesi mixing panjang, Dark Neon hitam pekat untuk panggung gelap, atau Teal Orange yang nyaman di mata."})}
          </p>
        </div>

        <div class="theme-controls reveal">
          <div class="theme-toggles" role="tablist" aria-label="Interface theme">
            ${se.map((p,b)=>`
              <button
                type="button"
                role="tab"
                class="theme-btn ${b===0?"is-active":""}"
                aria-selected="${b===0}"
                data-theme-id="${p.id}"
                style="--tc:${p.swatch}; --tb:${p.bg}"
              >
                <span class="t-swatch" aria-hidden="true"></span>
                <span>${p.label}</span>
              </button>
            `).join("")}
          </div>

          <div class="view-toggles" role="group" aria-label="Screen view">
            ${dt.map((p,b)=>`
              <button type="button" class="view-btn ${b===0?"is-active":""}" data-view-id="${p.id}">
                ${r(p.label)}
              </button>
            `).join("")}
          </div>
        </div>

        <div class="theme-stage capture-frame reveal" id="theme-stage">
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
        <p class="stage-caption" id="theme-desc">${r(se[0].desc)}</p>
      </div>
    </section>
  `;const s=e.querySelector("#theme-img-a"),a=e.querySelector("#theme-img-b"),n=e.querySelector("#theme-badge"),l=e.querySelector("#theme-desc"),d=e.querySelector("#theme-stage");let c=!0;const o=()=>{const p=se.find(g=>g.id===t)||se[0],b=`/evostudio-assets/captures/${i}-${t}.webp`,h=c?a:s,E=c?s:a;!h||!E||(h.src=b,h.alt=`Evo Studio ${i} in ${p.label} theme`,h.classList.add("is-morphing"),h.onload=()=>{h.classList.add("is-visible"),E.classList.remove("is-visible"),setTimeout(()=>h.classList.remove("is-morphing"),550)},h.complete&&(h.classList.add("is-visible"),E.classList.remove("is-visible"),setTimeout(()=>h.classList.remove("is-morphing"),550)),c=!c,n&&(n.textContent=`${p.label.toUpperCase()} // ${i.toUpperCase()}`),l&&(l.innerHTML=r(p.desc)),d&&(d.style.borderColor=`${p.swatch}77`))};e.querySelectorAll("[data-theme-id]").forEach(p=>{p.addEventListener("click",()=>{t=p.dataset.themeId||"evo-blue",e.querySelectorAll("[data-theme-id]").forEach(b=>{const h=b===p;b.classList.toggle("is-active",h),b.setAttribute("aria-selected",String(h))}),o()})}),e.querySelectorAll("[data-view-id]").forEach(p=>{p.addEventListener("click",()=>{i=p.dataset.viewId||"session",e.querySelectorAll("[data-view-id]").forEach(b=>b.classList.toggle("is-active",b===p)),o()})})}function ut(e){e.innerHTML=`
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${r({en:"Fluid Workflow",id:"Alur Kerja Responsif"})}</span>
          <h2 id="moments-title" class="section-title">
            ${r({en:"Built for",id:"Dirancang untuk"})} <strong>${r({en:"Momentum",id:"Kecepatan"})}</strong>
          </h2>
          <p class="section-lead">
            ${r({en:"From sweeping across dense multitrack arrangements to diving into an insert processor or leaping onto the live stage deck — every transition stays fast and focused.",id:"Mulai dari menyusuri aransemen multitrack padat, membuka prosesor insert dalam sekejap, hingga melompat ke dek panggung live — setiap transisi tetap cepat dan fokus."})}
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
            <h3>01 // ${r({en:"Timeline Clarity",id:"Kejelasan Timeline"})}</h3>
            <p>${r({en:"Track every arrangement block effortlessly as your mix flows smoothly across intro, chorus, and drop.",id:"Pantau setiap bagian aransemen dengan mudah saat lagu mengalir mulus dari intro hingga drop."})}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console insert rack" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-eq.webp" alt="Evo-EQ processor panel" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${r({en:"Open Plugin",id:"Buka Plugin"})}
              </button>
            </div>
            <h3>02 // ${r({en:"Instant Insert Access",id:"Akses Insert Instan"})}</h3>
            <p>${r({en:"Jump straight from any mixer insert slot into the full Evo-EQ panel without breaking creative flow.",id:"Lompat langsung dari slot insert mixer ke panel penuh Evo-EQ tanpa memutus alur kreatif."})}</p>
          </article>

          <!-- Moment 3: Live Stage Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${r({en:"Enter Stage Mode",id:"Masuk Mode Panggung"})}
              </button>
            </div>
            <h3>03 // ${r({en:"Studio to Stage",id:"Studio ke Panggung"})}</h3>
            <p>${r({en:"One click takes your entire studio session into a bold, distraction-free Performance View.",id:"Satu klik membawa seluruh sesi studio ke Performance View yang tegas dan siap panggung."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#moment-zoom"),i=e.querySelector("#mz-trigger");i?.addEventListener("click",()=>{const n=t?.classList.toggle("is-zoomed");i.innerHTML=r(n?{en:"Back to Mixer",id:"Kembali ke Mixer"}:{en:"Open Plugin",id:"Buka Plugin"})});const s=e.querySelector("#moment-glitch");e.querySelector("#mg-trigger")?.addEventListener("click",()=>{s&&(s.classList.remove("is-glitching"),s.offsetWidth,s.classList.add("is-glitching"),setTimeout(()=>s.classList.remove("is-glitching"),700))})}function pt(e){e.innerHTML=`
    <section id="download" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${r({en:"Download Evo Studio",id:"Unduh Evo Studio"})}</span>
        <h2 id="cta-title" class="section-title">
          ${r({en:"Ready to create in Evo Studio?",id:"Siap berkarya di Evo Studio?"})}
        </h2>
        <p class="section-lead cta-lead">
          ${r({en:"Studio production and live performance, united in one fast native DAW.",id:"Produksi studio dan performa panggung, menyatu dalam satu DAW native yang responsif."})}
        </p>

        <div class="cta-platforms">
          <a href="/dl/windows" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">Windows</span>
            <span class="platform-meta">${r({en:"Windows 10/11 (64-bit)",id:"Windows 10/11 (64-bit)"})}</span>
            <span class="platform-status is-ready">${r({en:"Download →",id:"Unduh →"})}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">macOS</span>
            <span class="platform-meta">${r({en:"Apple Silicon (M-series)",id:"Apple Silicon (seri M)"})}</span>
            <span class="platform-status is-ready">${r({en:"Download →",id:"Unduh →"})}</span>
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
          <a href="/">${r({en:"All Evo Apps",id:"Semua Aplikasi Evo"})}</a>
          <a href="#editing">${r({en:"Editing",id:"Editing"})}</a>
          <a href="#live-performance">${r({en:"Live Performance",id:"Live Performance"})}</a>
          <a href="#plugins">${r({en:"Plugins",id:"Plugins"})}</a>
          <a href="#about">${r({en:"Back to top",id:"Kembali ke atas"})}</a>
        </div>
      </footer>
    </section>
  `}function mt(e){e.innerHTML=`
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
      <span class="mb-status" id="mb-status">${r({en:"Looping",id:"Loop"})}</span>
    </aside>
  `;const t=e.querySelector("#mb-play"),i=e.querySelector("#mb-pos"),s=e.querySelector("#mb-prog"),a=e.querySelector("#mb-status");t?.addEventListener("click",()=>I.toggleSong()),I.onChange(n=>{t?.setAttribute("aria-pressed",String(n.playing)),t?.classList.toggle("is-playing",n.playing||n.loading);const l=Math.floor(n.beat/4)+1,d=Math.floor(n.beat)%4;i&&(i.textContent=`${l}.${d+1}`),s&&(s.style.width=`${n.beat%U/U*100}%`),a&&(a.innerHTML=n.playing?r({en:"Playing · Loop",id:"Putar · Loop"}):n.loading?r({en:"Loading…",id:"Memuat…"}):r({en:"Paused",id:"Berhenti"}))})}function z(e,t){const i=document.getElementById(e);i&&t(i)}z("mount-intro",Ne);z("mount-hero3d",We);z("mount-features",Je);z("mount-midi",et);z("mount-score",tt);z("mount-stems",it);z("mount-routing",st);z("mount-corrector",at);z("mount-console",Qe);z("mount-lyrics",Ye);z("mount-pads",lt);z("mount-moments",ut);z("mount-themes",ct);z("mount-plugins",ot);z("mount-cta",pt);z("mount-bottom-bar",mt);const Ae=document.getElementById("global-sound-btn"),Me=document.getElementById("global-sound-lbl");Ae?.addEventListener("click",()=>{I.toggleSound()});I.onChange(e=>{const t=e.playing&&!I.getMasterMuted();Ae?.setAttribute("aria-pressed",String(t)),Me&&(Me.textContent=t?"Sound On":e.loading?"Loading":"Sound Off")});const gt=["about","editing","records","live-performance","appearance","plugins","download"],xe=Array.from(document.querySelectorAll(".topbar-nav a[data-nav]"));if(xe.length){const e=i=>{xe.forEach(s=>s.classList.toggle("is-active",s.dataset.nav===i))},t=new IntersectionObserver(i=>{const s=i.filter(a=>a.isIntersecting).sort((a,n)=>n.intersectionRatio-a.intersectionRatio);s[0]?.target.id&&e(s[0].target.id)},{rootMargin:"-28% 0px -58% 0px",threshold:[0,.25,.6]});gt.forEach(i=>{const s=document.getElementById(i);s&&t.observe(s)}),e("about")}He();Ie();Re();Fe();qe();De();const ht=e=>{if(!e)return 0;const t=e.getBoundingClientRect(),i=window.innerHeight||1,s=Math.max(0,Math.min(t.bottom,i)-Math.max(t.top,0)),a=Math.max(1,Math.min(t.height,i)),n=s/a;return n<=.14?0:Math.min(1,(n-.14)/(.68-.14))};let ce=0;const Pe=()=>{ce=0;const e=ht(document.getElementById("live-console"));I.setSongZoneVisibility(e)},Le=()=>{ce||(ce=requestAnimationFrame(Pe))};window.addEventListener("scroll",Le,{passive:!0});window.addEventListener("resize",Le,{passive:!0});I.startAutoplay();Pe();
