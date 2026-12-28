(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const o of n)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&s(l)}).observe(document,{childList:!0,subtree:!0});function a(n){const o={};return n.integrity&&(o.integrity=n.integrity),n.referrerPolicy&&(o.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?o.credentials="include":n.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(n){if(n.ep)return;n.ep=!0;const o=a(n);fetch(n.href,o)}})();const N=7,oe=[0,16,24,48,56],be=["Intro","Verse","Chorus","Bridge","Outro"],ye=112,j=80;class Ie{ctx=null;worklet=null;masterGain=null;masterAnalyser=null;analyserL=null;analyserR=null;pendingSong=null;loadedPads=new Map;standaloneBuffers=new Map;loadingStandalone=new Map;version=0;soundEnabled=!0;wasPlayingBeforeHide=!1;listeners=new Set;gestureAttached=!1;state={playing:!1,loading:!1,stopped:!1,autoplayBlocked:!1,beat:0,bpm:ye,key:0,section:0,queued:null,levels:Array(N).fill(0),pads:Array(8).fill(0),mute:Array(N).fill(!1),solo:Array(N).fill(!1),error:null};masterLevel=.88;masterMuted=!1;constructor(){document.addEventListener("visibilitychange",()=>{document.hidden?(this.state.playing&&!this.state.stopped&&(this.wasPlayingBeforeHide=!0),this.ctx&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})):this.wasPlayingBeforeHide&&!this.state.stopped&&this.soundEnabled&&(this.wasPlayingBeforeHide=!1,this.ctx?.resume().catch(()=>{}))})}onChange(t){return this.listeners.add(t),t(this.snapshot()),()=>this.listeners.delete(t)}snapshot(){return{...this.state,levels:this.state.levels.slice(),pads:this.state.pads.slice(),mute:this.state.mute.slice(),solo:this.state.solo.slice()}}emit(){const t=this.snapshot();this.listeners.forEach(a=>a(t))}get isSoundEnabled(){return this.soundEnabled&&!this.masterMuted}get isSongPlaying(){return this.state.playing}get analyser(){return this.masterAnalyser}get context(){return this.ctx}getMasterGain(){return this.masterLevel}getMasterMuted(){return this.masterMuted}isAudible(t){const a=this.state.solo.some(Boolean);return!this.state.mute[t]&&(!a||this.state.solo[t])}ensureContext(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;this.ctx=new t({sampleRate:44100}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;const a=this.ctx.createDynamicsCompressor();a.threshold.value=-2,a.knee.value=0,a.ratio.value=16,a.attack.value=.002,a.release.value=.12,this.masterAnalyser=this.ctx.createAnalyser(),this.masterAnalyser.fftSize=1024,this.masterAnalyser.smoothingTimeConstant=.78;const s=this.ctx.createChannelSplitter(2);this.analyserL=this.ctx.createAnalyser(),this.analyserR=this.ctx.createAnalyser(),this.analyserL.fftSize=512,this.analyserR.fftSize=512,this.masterGain.connect(a),a.connect(this.masterAnalyser),this.masterAnalyser.connect(s),s.connect(this.analyserL,0),s.connect(this.analyserR,1),this.masterAnalyser.connect(this.ctx.destination)}return this.ctx}applyMasterGain(){if(!this.ctx||!this.masterGain)return;const t=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;this.masterGain.gain.setTargetAtTime(t,this.ctx.currentTime,.02)}applyMix(){const t=Array.from({length:N},(a,s)=>this.isAudible(s)?1:0);this.worklet?.port.postMessage({mix:t,bpm:this.state.bpm,key:this.state.key})}async decodeMoon(t){const a=this.ensureContext(),s=await fetch(`/moon/${t}.mp3?grid=2`);if(!s.ok)throw new Error(`Audio ${s.status}`);const n=await a.decodeAudioData(await s.arrayBuffer()),o=n.getChannelData(0),l=n.numberOfChannels>1?n.getChannelData(1):o.slice();return[o,l]}preloadPad(t){if(!this.worklet)return Promise.resolve();if(!this.loadedPads.has(t)){const a=this.decodeMoon(t+7).then(s=>{this.worklet?.port.postMessage({index:t,sample:s},s.map(n=>n.buffer))}).catch(s=>{throw this.loadedPads.delete(t),s});this.loadedPads.set(t,a)}return this.loadedPads.get(t)}async loadWorkletSong(){const t=this.ensureContext(),[,a]=await Promise.all([t.audioWorklet.addModule("/moon/player.js?v=2"),Promise.all(Array.from({length:N},(n,o)=>this.decodeMoon(o)))]),s=new AudioWorkletNode(t,"moon-player",{outputChannelCount:[2]});s.port.onmessage=({data:n})=>{if(this.state.playing){this.state.beat=n.beat??0;let o=0;for(let l=oe.length-1;l>=0;l--)if(this.state.beat>=oe[l]){o=l;break}this.state.section=o,this.state.queued=n.jump==null?null:oe.indexOf(n.jump),n.levels&&typeof n.levels.length=="number"&&(this.state.levels=Array.from(n.levels).slice(0,N))}Array.isArray(n.pads)&&(this.state.pads=n.pads.slice(0,8)),this.emit()},s.connect(this.masterGain),this.worklet=s,s.port.postMessage({tracks:a},a.flat().map(n=>n.buffer));for(let n=0;n<8;n++)this.preloadPad(n).catch(()=>{})}async play(t=0,a=!1){const s=++this.version;this.state.stopped=!1,this.state.error=null,this.soundEnabled=!0,this.masterMuted=!1;try{const n=this.ensureContext();this.applyMasterGain();const o=n.resume().catch(()=>{});if(a&&n.state==="suspended"){if(await Promise.race([o,new Promise(l=>setTimeout(l,120))]),n.state==="suspended"){this.state.autoplayBlocked=!0,this.state.loading=!1,this.emit(),this.attachFirstGestureAutoplay();return}}else await o;if(s!==this.version||(this.state.autoplayBlocked=!1,this.state.loading=!0,this.emit(),await(this.pendingSong??=this.loadWorkletSong()),s!==this.version))return;this.applyMix(),this.worklet?.port.postMessage({start:t}),this.state.playing=!0,this.state.loading=!1,this.emit()}catch(n){if(s!==this.version)return;this.pendingSong=null,this.state.loading=!1,this.state.playing=!1,this.state.error=n instanceof Error?n.message:"Audio failed to load",this.emit()}}stop(){this.version++,this.state.stopped=!0,this.state.loading=!1,this.state.playing=!1,this.state.autoplayBlocked=!1,this.state.beat=0,this.state.section=0,this.state.queued=null,this.state.levels=Array(N).fill(0),this.state.pads=Array(8).fill(0),this.wasPlayingBeforeHide=!1,this.worklet?.port.postMessage({stop:!0}),this.emit()}toggleSong(){this.state.playing||this.state.loading?this.stop():this.play(this.state.beat>0?this.state.beat:0,!1)}toggleSound(){return this.state.playing?(this.stop(),!1):(this.play(0,!1),!0)}seekBeat(t){const a=Math.max(0,Math.min(j-.1,t));this.state.playing&&this.worklet?this.worklet.port.postMessage({start:a}):this.play(a,!1)}cueSection(t){const a=oe[t];a!=null&&(this.state.playing&&this.worklet?this.worklet.port.postMessage({jump:a}):this.play(a,!1))}setBpm(t){this.state.bpm=Math.max(80,Math.min(148,Math.round(t))),this.applyMix(),this.emit()}setKey(t){this.state.key=Math.max(-7,Math.min(7,Math.round(t))),this.applyMix(),this.emit()}toggleMute(t){t<0||t>=N||(this.state.mute[t]=!this.state.mute[t],this.applyMix(),this.emit())}toggleSolo(t){t<0||t>=N||(this.state.solo[t]=!this.state.solo[t],this.applyMix(),this.emit())}resetMix(){this.state.bpm=ye,this.state.key=0,this.state.mute.fill(!1),this.state.solo.fill(!1),this.applyMix(),this.emit()}async triggerLivePad(t){if(t<0||t>=8)return;const a=this.version;try{const s=this.ensureContext();this.applyMasterGain(),await s.resume(),!this.state.playing&&!this.state.stopped&&!this.state.loading?await this.play(0,!1):this.pendingSong||await(this.pendingSong=this.loadWorkletSong()),await this.preloadPad(t),(a===this.version||this.state.playing)&&this.worklet?.port.postMessage({pad:t})}catch{this.state.error="Pad failed to load",this.emit()}}setMasterGain(t){this.masterLevel=Math.max(0,Math.min(1.25,t)),this.applyMasterGain(),this.emit()}toggleMasterMute(){this.masterMuted=!this.masterMuted,this.applyMasterGain(),this.emit()}getStereoPeaks(){const t=a=>{if(!a)return 0;const s=new Float32Array(a.fftSize);a.getFloatTimeDomainData(s);let n=0;for(let o=0;o<s.length;o++){const l=Math.abs(s[o]);l>n&&(n=l)}return Math.min(1,n)};return{left:t(this.analyserL),right:t(this.analyserR)}}async loadSample(t){if(this.standaloneBuffers.has(t))return this.standaloneBuffers.get(t);if(this.loadingStandalone.has(t))return this.loadingStandalone.get(t);const a=(async()=>{try{const s=this.ensureContext(),o=document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"')?".ogg":".mp3";let l=await fetch(`${t}${o}`);if(l.ok||(l=await fetch(`${t}.mp3`)),!l.ok)return null;const p=await s.decodeAudioData(await l.arrayBuffer());return this.standaloneBuffers.set(t,p),p}catch{return null}finally{this.loadingStandalone.delete(t)}})();return this.loadingStandalone.set(t,a),a}async triggerSample(t,a=1,s=18e3,n=.85){this.soundEnabled=!0;const o=this.ensureContext();this.applyMasterGain(),o.state==="suspended"&&await o.resume().catch(()=>{});const l=await this.loadSample(t);if(!l||!this.masterGain)return;const p=o.createBufferSource();p.buffer=l,p.playbackRate.value=Math.max(.5,Math.min(2,a));const d=o.createBiquadFilter();d.type="lowpass",d.frequency.value=Math.max(220,Math.min(2e4,s)),d.Q.value=1.25;const u=o.createGain();u.gain.value=n,p.connect(d),d.connect(u),u.connect(this.masterGain),p.start()}playEasterEggChime(){if(!this.soundEnabled||this.masterMuted)return;const t=this.ensureContext();if(t.state==="suspended"&&t.resume().catch(()=>{}),!this.masterGain)return;const a=t.currentTime;[261.63,329.63,392,523.25,659.25].forEach((s,n)=>{const o=t.createOscillator(),l=t.createGain();o.type="triangle",o.frequency.setValueAtTime(s,a+n*.06),l.gain.setValueAtTime(1e-4,a+n*.06),l.gain.exponentialRampToValueAtTime(.11,a+n*.06+.02),l.gain.exponentialRampToValueAtTime(1e-4,a+n*.06+1),o.connect(l),l.connect(this.masterGain),o.start(a+n*.06),o.stop(a+n*.06+1.05)})}attachFirstGestureAutoplay(){if(this.gestureAttached)return;this.gestureAttached=!0;const t=s=>{if(this.state.stopped||this.state.playing||this.state.loading){a();return}if(s.target?.closest("[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope")){a();return}s instanceof KeyboardEvent&&(s.ctrlKey||s.metaKey||s.altKey||/^[1-8]$/.test(s.key))||(a(),this.play(0,!1))},a=()=>{document.removeEventListener("pointerdown",t,!0),document.removeEventListener("keydown",t,!0),this.gestureAttached=!1};document.addEventListener("pointerdown",t,!0),document.addEventListener("keydown",t,!0)}startAutoplay(){this.play(0,!0)}}const M=new Ie;function H(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function Re(){const e=document.querySelectorAll(".reveal");if(H()){e.forEach(a=>a.classList.add("is-visible"));return}const t=new IntersectionObserver(a=>{for(const s of a)s.isIntersecting&&(s.target.classList.add("is-visible"),t.unobserve(s.target))},{threshold:.1,rootMargin:"0px 0px -40px 0px"});e.forEach(a=>t.observe(a))}function De(){if(H()||!window.matchMedia("(pointer: fine)").matches)return;const e=document.createElement("div");e.className="evo-cursor",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);let t=-100,a=-100,s=-100,n=-100,o=0;const l=()=>{s+=(t-s)*.22,n+=(a-n)*.22,e.style.transform=`translate3d(${s}px, ${n}px, 0) translate(-50%, -50%)`,o=requestAnimationFrame(l)};window.addEventListener("pointermove",p=>{if(p.pointerType!=="mouse")return;t=p.clientX,a=p.clientY,e.classList.add("is-active");const d=p.target,u=!!d?.closest('[data-cursor="pad"]'),v=!!d?.closest('[data-cursor="slider"], input[type="range"]'),S=!!d?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');e.classList.toggle("is-pad",u),e.classList.toggle("is-slider",v&&!u),e.classList.toggle("is-hover",S&&!u&&!v)},{passive:!0}),document.addEventListener("pointerleave",()=>e.classList.remove("is-active")),o=requestAnimationFrame(l),window.addEventListener("beforeunload",()=>cancelAnimationFrame(o))}function qe(){if(H()||!window.matchMedia("(pointer: fine)").matches)return;const e=a=>{a.dataset.magBound||(a.dataset.magBound="1",a.addEventListener("pointermove",s=>{if(s.pointerType!=="mouse")return;const n=a.getBoundingClientRect(),o=(s.clientX-(n.left+n.width/2))/(n.width/2),l=(s.clientY-(n.top+n.height/2))/(n.height/2),p=a.dataset.magneticStrength?Number(a.dataset.magneticStrength):9;a.style.transform=`translate3d(${(o*p).toFixed(2)}px, ${(l*p).toFixed(2)}px, 0)`}),a.addEventListener("pointerleave",()=>{a.style.transform=""}))};document.querySelectorAll("[data-magnetic]").forEach(e),new MutationObserver(()=>{document.querySelectorAll("[data-magnetic]").forEach(e)}).observe(document.body,{childList:!0,subtree:!0})}function Oe(){if(H()||!window.matchMedia("(pointer: fine)").matches)return;const e=()=>document.querySelectorAll("[data-parallax]");window.addEventListener("pointermove",t=>{if(t.pointerType!=="mouse")return;const a=(t.clientX/window.innerWidth-.5)*2,s=(t.clientY/window.innerHeight-.5)*2;e().forEach(n=>{const o=Number(n.dataset.parallax||12);n.style.setProperty("--px",`${(a*o).toFixed(2)}px`),n.style.setProperty("--py",`${(s*o).toFixed(2)}px`)})},{passive:!0})}function Ve(){let e=0,t=0,a="";const s=()=>{M.playEasterEggChime();const n=document.getElementById("evo-easter-toast");n&&n.remove();const o=document.createElement("div");o.id="evo-easter-toast",o.className="easter-toast",o.setAttribute("role","status"),o.setAttribute("aria-live","polite"),o.innerHTML='<span class="easter-badge">EVO // ZERO-G</span><span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span><span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>',document.body.appendChild(o),H()||(document.body.classList.add("evo-zero-g"),setTimeout(()=>document.body.classList.remove("evo-zero-g"),2800)),setTimeout(()=>o.classList.add("is-leaving"),3600),setTimeout(()=>o.remove(),4200)};document.addEventListener("click",n=>{if(!n.target?.closest("[data-evo-logo]"))return;const l=Date.now();e=l-t<1500?e+1:1,t=l,e>=5&&(e=0,s())}),document.addEventListener("keydown",n=>{const o=n.target?.tagName;o==="INPUT"||o==="TEXTAREA"||o==="SELECT"||n.ctrlKey||n.metaKey||n.altKey||n.key.length===1&&(a=(a+n.key.toLowerCase()).slice(-3),a==="evo"&&(a="",s()))})}function i(e,t="span"){return`<${t} lang="en">${de(e.en)}</${t}><${t} lang="id">${de(e.id)}</${t}>`}function de(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ze(e){e.innerHTML=`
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
          ${i({en:"Professional Digital Audio Workstation & Live Show Engine by Evolution Digital Studio",id:"Digital Audio Workstation Profesional & Mesin Pertunjukan Live oleh Evolution Digital Studio"})}
        </p>
        <div class="intro-actions">
          <a href="#studio-hero" class="btn-primary" data-magnetic>
            ${i({en:"Enter Studio",id:"Masuk ke Studio"})}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </a>
          <a href="#features" class="btn-ghost" data-magnetic data-magnetic-strength="5">
            ${i({en:"Skip to Features",id:"Langsung ke Fitur"})}
          </a>
        </div>
      </div>
      <div class="intro-scroll-hint" aria-hidden="true">
        <span class="intro-line"></span>
        <span>SCROLL</span>
      </div>
    </section>
  `;const t=e.querySelector("#intro-waves"),a=e.querySelector("#intro");if(!t||!a)return;const s=t.getContext("2d");if(!s)return;const n=()=>{const c=Math.min(window.devicePixelRatio||1,2),g=a.getBoundingClientRect();t.width=Math.max(1,Math.floor(g.width*c)),t.height=Math.max(1,Math.floor(g.height*c)),t.style.width=`${g.width}px`,t.style.height=`${g.height}px`,s.setTransform(c,0,0,c,0,0)};n(),window.addEventListener("resize",n,{passive:!0});const o=H(),l=e.querySelector(".intro-logo-wrap"),p=(c,g)=>{const m=a.clientWidth,b=a.clientHeight,E=m/2,r=b*.43;s.clearRect(0,0,m,b);const w=s.createRadialGradient(E,r,8,E,r,Math.min(m,b)*.46);w.addColorStop(0,`rgba(45, 123, 255, ${(.22*g).toFixed(3)})`),w.addColorStop(.5,`rgba(20, 146, 200, ${(.06*g).toFixed(3)})`),w.addColorStop(1,"rgba(0, 0, 0, 0)"),s.fillStyle=w,s.fillRect(0,0,m,b);const $=9,L=140;for(let x=0;x<$;x++){const C=(x-($-1)/2)/(($-1)/2),F=(1-g*.72)*(b*.24)+18;s.beginPath();for(let y=0;y<=L;y++){const f=y/L,A=f*m,B=Math.abs(f-.5)*2,T=Math.sin(f*Math.PI),z=Math.sin(f*14+c*(1.5+x*.14)+C*2.1)*(16+Math.abs(C)*14)+Math.cos(f*27-c*1.1+x)*6,O=1-Math.exp(-Math.pow(B*3.1,2)),V=r+C*F*(.28+.72*O)+z*T*(.35+.65*(1-g*.45));y===0?s.moveTo(A,V):s.lineTo(A,V)}const q=205+C*24,h=(.14+(1-Math.abs(C))*.34)*(.35+.65*g);s.strokeStyle=`hsla(${q}, 95%, 64%, ${h.toFixed(3)})`,s.lineWidth=x===Math.floor($/2)?2.1:1.1,s.stroke()}const P=3;for(let x=0;x<P;x++){const F=92+x*26+Math.sin(c*1.2+x*1.4)*5+(1-g)*190;s.beginPath();const q=c*(.35-x*.1)+x*1.9;s.arc(E,r,Math.max(10,F),q,q+Math.PI*(1.15-x*.14)),s.strokeStyle=`rgba(106, 174, 255, ${((.36-x*.09)*g).toFixed(3)})`,s.lineWidth=x===0?1.8:1.1,s.stroke()}};if(o){p(.8,1),l?.classList.add("is-assembled");return}let d=0,u=!0;const v=performance.now();new IntersectionObserver(([c])=>{u=c.isIntersecting,u&&!d&&(d=requestAnimationFrame(k))},{threshold:.01}).observe(a);const k=c=>{if(!u){d=0;return}const g=(c-v)/1e3,m=Math.min(1,g/1.65),b=1-Math.pow(1-m,3);p(g,b),b>.55&&l?.classList.add("is-assembled"),d=requestAnimationFrame(k)};d=requestAnimationFrame(k)}const Ne="modulepreload",He=function(e){return"/"+e},fe={},Ge=function(t,a,s){let n=Promise.resolve();if(a&&a.length>0){let l=function(u){return Promise.all(u.map(v=>Promise.resolve(v).then(S=>({status:"fulfilled",value:S}),S=>({status:"rejected",reason:S}))))};document.getElementsByTagName("link");const p=document.querySelector("meta[property=csp-nonce]"),d=p?.nonce||p?.getAttribute("nonce");n=l(a.map(u=>{if(u=He(u),u in fe)return;fe[u]=!0;const v=u.endsWith(".css"),S=v?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${u}"]${S}`))return;const k=document.createElement("link");if(k.rel=v?"stylesheet":Ne,v||(k.as="script"),k.crossOrigin="",k.href=u,d&&k.setAttribute("nonce",d),document.head.appendChild(k),v)return new Promise((c,g)=>{k.addEventListener("load",c),k.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${u}`)))})}))}function o(l){const p=new Event("vite:preloadError",{cancelable:!0});if(p.payload=l,window.dispatchEvent(p),!p.defaultPrevented)throw l}return n.then(l=>{for(const p of l||[])p.status==="rejected"&&o(p.reason);return t().catch(o)})},ke="/evostudio-assets/captures/session-evo-blue.webp";function je(e){const t=window.innerWidth<900,a=H(),s=!t&&!a;e.innerHTML=`
    <section id="studio-hero" class="hero3d-section ${s?"is-3d":"is-static"}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${s?'<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>':""}

        <!-- Real unaltered Arrangement capture that pops out as the camera dollies in -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${ke}"
              alt="Evo Studio Arrangement view — fresh unaltered capture in Evo Blue theme"
              width="1920"
              height="1080"
              decoding="async"
            />
            <div class="hero3d-screen-badge" aria-hidden="true">
              <span class="dot"></span>
              <span>LIVE CAPTURE // 1920×1080 // EVO BLUE</span>
            </div>
          </div>
        </div>

        <div class="hero3d-hud container">
          <div class="hero3d-copy">
            <span class="eyebrow">${i({en:"Built for Studio & Stage",id:"Dibangun untuk Studio & Panggung"})}</span>
            <h2 id="hero3d-title" class="hero3d-title">
              ${i({en:"One engine. From first note to live spotlight.",id:"Satu mesin. Dari nada pertama sampai sorot panggung."})}
            </h2>
            <p class="hero3d-desc">
              ${i({en:"Native JUCE/C++ audio engine with real-time time-stretch, 22 EvoFX processors, AI stem separation, EvoCorrector pitch editing, and a stage-ready Performance View.",id:"Mesin audio JUCE/C++ native dengan time-stretch real-time, 22 prosesor EvoFX, pemisah stem AI, koreksi nada EvoCorrector, dan Performance View siap panggung."})}
            </p>
          </div>
          <div class="hero3d-player" role="region" aria-label="Blue Moonlite Demo Player">
            <button type="button" class="hero-play-btn" id="hero-play-btn" data-magnetic aria-pressed="false">
              <span class="hero-play-icon" aria-hidden="true">
                <svg class="ic-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                <svg class="ic-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
              </span>
              <span class="hero-play-text">
                <strong>Blue Moonlite</strong>
                <small>${i({en:"Official demo track (tap to play)",id:"Lagu demo resmi (klik untuk putar)"})}</small>
              </span>
            </button>
            <canvas id="hero-mini-wave" class="hero-mini-wave" width="180" height="40" aria-hidden="true"></canvas>
          </div>
        </div>
      </div>
    </section>
  `;const n=e.querySelector("#hero-play-btn"),o=e.querySelector("#hero-mini-wave"),l=o?.getContext("2d"),p=()=>{const c=M.isSongPlaying&&M.isSoundEnabled;n?.setAttribute("aria-pressed",String(c)),n?.classList.toggle("is-playing",c)};if(M.onChange(p),n?.addEventListener("click",()=>{M.toggleSong()}),l&&o){const c=new Uint8Array(64),g=()=>{const m=o.width,b=o.height;l.clearRect(0,0,m,b);const E=M.analyser,r=M.isSongPlaying&&M.isSoundEnabled,w=28,$=4,L=(m-w*$)/(w-1);E&&r&&E.getByteFrequencyData(c);for(let P=0;P<w;P++){const x=E&&r?c[P%c.length]/255:.08+(P%3===0?.06:.02),C=Math.max(4,x*b*.92),F=P*($+L),q=(b-C)/2;l.fillStyle=r?`rgba(63, 200, 255, ${(.45+x*.55).toFixed(2)})`:"rgba(106, 174, 255, 0.28)",l.beginPath(),l.roundRect(F,q,$,C,2),l.fill()}a||requestAnimationFrame(g)};g()}if(!s)return;const d=e.querySelector("#studio-hero"),u=e.querySelector("#hero3d-canvas"),v=e.querySelector("#hero3d-popout");if(!d||!u||!v)return;const S=async()=>{const c=await Ge(()=>import("./vendor-three-g-KR8U18.js"),[]),g=new c.WebGLRenderer({canvas:u,antialias:!0,alpha:!0,powerPreference:"high-performance"});g.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),g.setSize(window.innerWidth,window.innerHeight),g.toneMapping=c.ACESFilmicToneMapping,g.toneMappingExposure=1.15;const m=new c.Scene;m.fog=new c.FogExp2(198157,.06);const b=new c.PerspectiveCamera(42,window.innerWidth/window.innerHeight,.1,60);b.position.set(0,2.2,8.2),b.lookAt(0,1.35,0);const E=new c.HemisphereLight(6991615,329743,.55);m.add(E);const r=new c.DirectionalLight(8965375,1.4);r.position.set(4,6,5),m.add(r);const w=new c.PointLight(2980863,6,14);w.position.set(-4.5,2.5,1.2),m.add(w);const $=new c.PointLight(2284799,4.5,14);$.position.set(4.5,2.2,1.5),m.add($);const L=new c.GridHelper(32,32,1985946,923949);L.position.y=0,m.add(L);const P=new c.MeshStandardMaterial({color:725017,roughness:.35,metalness:.4}),x=new c.Mesh(new c.BoxGeometry(8.6,.18,3.2),P);x.position.set(0,.9,0),m.add(x);const C=new c.MeshBasicMaterial({color:2980863}),F=new c.Mesh(new c.BoxGeometry(8.5,.025,.04),C);F.position.set(0,.84,1.61),m.add(F);const q=new c.BoxGeometry(.16,.9,2.6);[-3.8,3.8].forEach(I=>{const W=new c.Mesh(q,P);W.position.set(I,.45,0),m.add(W)});const h=new c.MeshStandardMaterial({color:1317672,roughness:.5,metalness:.25}),y=new c.MeshStandardMaterial({color:2980863,roughness:.3,metalness:.6,emissive:732262,emissiveIntensity:.5});[-3.25,3.25].forEach((I,W)=>{const K=new c.Group,te=new c.Mesh(new c.BoxGeometry(.68,1.05,.72),h),ae=new c.Mesh(new c.CylinderGeometry(.2,.14,.08,24),y);ae.rotation.x=Math.PI/2,ae.position.set(0,-.14,.36);const G=new c.Mesh(new c.SphereGeometry(.08,16,16),new c.MeshBasicMaterial({color:4180223}));G.position.set(0,.26,.35),K.add(te,ae,G),K.position.set(I,1.52,-.18),K.rotation.y=W===0?.32:-.32,m.add(K)});const f=new c.Mesh(new c.BoxGeometry(.28,.75,.16),new c.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));f.position.set(0,1.32,-.42),m.add(f);const A=new c.Mesh(new c.BoxGeometry(1.5,.06,.75),new c.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));A.position.set(0,1.01,-.3),m.add(A);const B=new c.Mesh(new c.BoxGeometry(4.65,2.68,.12),new c.MeshStandardMaterial({color:593172,metalness:.65,roughness:.25}));B.position.set(0,2.38,-.2),m.add(B);const z=new c.TextureLoader().load(ke);z.colorSpace=c.SRGBColorSpace,z.anisotropy=Math.min(8,g.capabilities.getMaxAnisotropy());const O=new c.MeshBasicMaterial({map:z}),V=new c.Mesh(new c.PlaneGeometry(4.48,2.52),O);V.position.set(0,2.38,-.135),m.add(V);const Z=120,X=new Float32Array(Z*3);for(let I=0;I<Z;I++)X[I*3]=(Math.random()-.5)*16,X[I*3+1]=.6+Math.random()*6,X[I*3+2]=(Math.random()-.5)*12;const U=new c.BufferGeometry;U.setAttribute("position",new c.BufferAttribute(X,3));const J=new c.Points(U,new c.PointsMaterial({color:6991615,size:.045,transparent:!0,opacity:.55}));m.add(J);let se=0,ge=0;window.addEventListener("pointermove",I=>{se=(I.clientX/window.innerWidth-.5)*2,ge=(I.clientY/window.innerHeight-.5)*2},{passive:!0});const Le=()=>{b.aspect=window.innerWidth/window.innerHeight,b.updateProjectionMatrix(),g.setSize(window.innerWidth,window.innerHeight)};window.addEventListener("resize",Le,{passive:!0});let ce=!0,ee=0;new IntersectionObserver(([I])=>{ce=I.isIntersecting,ce&&!ee&&(ee=requestAnimationFrame(ue))},{threshold:0}).observe(d);const ue=I=>{if(!ce){ee=0;return}const W=d.getBoundingClientRect(),K=Math.max(1,d.offsetHeight-window.innerHeight),te=Math.max(0,Math.min(1,-W.top/K)),ae=te<.65?te/.65:1,G=1-Math.pow(1-ae,3),$e=8.4-G*5.65,Ce=2+G*.38;b.position.x+=(se*(1-G)*.7-b.position.x)*.08,b.position.y+=(Ce-ge*(1-G)*.25-b.position.y)*.08,b.position.z+=($e-b.position.z)*.1,b.lookAt(0,2.22+G*.16,-.15),J.rotation.y=I*4e-5,g.render(m,b);const he=.56,ve=Math.max(0,Math.min(1,(te-he)/(1-he))),ne=1-Math.pow(1-ve,3);v.style.opacity=ne.toFixed(3);const Be=.76+ne*.24,Fe=(1-ne)*14,Te=(1-ne)*32;v.style.transform=`translate3d(0, ${Te.toFixed(1)}px, 0) perspective(1400px) rotateX(${Fe.toFixed(2)}deg) scale(${Be.toFixed(3)})`,u.style.opacity=(1-Math.max(0,(ve-.55)/.45)).toFixed(3),ee=requestAnimationFrame(ue)};ee=requestAnimationFrame(ue)},k=new IntersectionObserver(([c])=>{c.isIntersecting&&(k.disconnect(),S().catch(()=>{d.classList.remove("is-3d"),d.classList.add("is-static")}))},{rootMargin:"400px 0px"});k.observe(d)}const Se=[{name:{en:"Vocals",id:"Vokal"},color:"#FF4F93"},{name:{en:"Backing",id:"Backing"},color:"#D44BE0"},{name:{en:"Drums",id:"Drum"},color:"#3B8CFF"},{name:{en:"Bass",id:"Bass"},color:"#2FB57C"},{name:{en:"Guitar",id:"Gitar"},color:"#FF7A2E"},{name:{en:"Piano",id:"Piano"},color:"#E6B422"},{name:{en:"Other",id:"Lainnya"},color:"#22C4C4"}],we=["#2F6FD6","#7A4FD0","#C3C71F","#2F9A68","#B8479C"],Xe=[{key:"1",label:"Ambient",loop:!1},{key:"2",label:"Riser",loop:!1},{key:"3",label:"Crowd",loop:!1},{key:"4",label:"Impact",loop:!1},{key:"5",label:"Shaker",loop:!0},{key:"6",label:"Vocal Chop",loop:!1},{key:"7",label:"Clap",loop:!1},{key:"8",label:"Drop",loop:!1}],Ee=[14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39];function Ue(e){e.innerHTML=`
    <section id="live-console" class="section-block lc-section grid-bg" aria-labelledby="lc-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Interactive Sample Console",id:"Konsol Sampel Interaktif"})}</span>
          <h2 id="lc-title" class="section-title">
            <strong>Blue Moonlite</strong> — ${i({en:"Live in your browser",id:"Hidup langsung di browser"})}
          </h2>
          <p class="section-lead">
            ${i({en:"7 real stems, bar-synced section jumping, live tempo & transpose, and the 8 SFX pads from the Show Page & Performance View — powered by an AudioWorklet engine. Loops continuously until you press Stop.",id:"7 stem asli, lompat section selaras bar, tempo & transpose real-time, serta 8 SFX pad dari Show Page & Performance View — ditenagai mesin AudioWorklet. Berputar terus sampai kamu tekan Stop."})}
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
                <span id="lc-grid-label" class="lc-grid-label">${i({en:"Next bar",id:"Awal bar berikutnya"})}</span>
                <span class="lc-meta">4/4 · 7 STEMS · <span id="lc-bpm-head">112</span> BPM · LOOP ON</span>
              </div>
            </div>
            <div class="lc-pos" id="lc-pos" aria-live="off">1.1</div>
          </div>

          <!-- 5 Song Sections (quantized bar jump) -->
          <div class="lc-secs" role="group" aria-label="Song Sections">
            ${be.map((r,w)=>`
              <button type="button" class="lc-sec-btn" data-sec="${w}" style="--sc:${we[w]}">
                <span>${r}</span>
              </button>
            `).join("")}
          </div>

          <!-- Main Body: 7 Stems Mixer + Controls & 8 SFX Pads -->
          <div class="lc-grid">
            <div class="lc-mixer" role="group" aria-label="7-Stem Live Mixer">
              ${Se.map((r,w)=>`
                <div class="lc-strip" data-stem="${w}" style="--sc:${r.color}">
                  <span class="lc-strip-name">${i(r.name)}</span>
                  <div class="lc-meter" aria-hidden="true"><i id="lc-m-${w}"></i></div>
                  <div class="lc-ms">
                    <button type="button" class="lc-m" data-mute="${w}" aria-pressed="false" aria-label="Mute ${r.name.en}">M</button>
                    <button type="button" class="lc-s" data-solo="${w}" aria-pressed="false" aria-label="Solo ${r.name.en}">S</button>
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
                  ${Xe.map((r,w)=>`
                    <button type="button" class="lc-pad" data-live-pad="${w}" data-cursor="pad" aria-pressed="false">
                      <kbd>${r.key}</kbd>
                      <span>${r.label}</span>
                      ${r.loop?"<small>↻ LOOP</small>":""}
                    </button>
                  `).join("")}
                </div>
              </div>
            </div>
          </div>

          <div class="lc-footer">
            <span id="lc-status" class="lc-status" role="status" aria-live="polite">
              ${i({en:"Ready — press Play or tap anywhere to start looping Blue Moonlite",id:"Siap — tekan Play atau klik di mana saja untuk memutar Blue Moonlite"})}
            </span>
            <button type="button" class="lc-reset" id="lc-reset">
              ${i({en:"Reset mix",id:"Reset mix"})}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#lc-play"),a=e.querySelector("#lc-scope"),s=e.querySelector("#lc-pos"),n=e.querySelector("#lc-bpm"),o=e.querySelector("#lc-bpm-head"),l=e.querySelector("#lc-key"),p=e.querySelector("#lc-pulse"),d=e.querySelector("#lc-grid-label"),u=e.querySelector("#lc-status"),v=Array.from(e.querySelectorAll("[data-sec]")),S=Array.from(e.querySelectorAll("[data-live-pad]")),k=Array.from(e.querySelectorAll(".lc-strip")),c=Se.map((r,w)=>e.querySelector(`#lc-m-${w}`));t?.addEventListener("click",()=>M.toggleSong()),v.forEach((r,w)=>r.addEventListener("click",()=>M.cueSection(w))),S.forEach(r=>r.addEventListener("click",()=>M.triggerLivePad(Number(r.dataset.livePad)))),e.querySelectorAll("[data-bpm]").forEach(r=>r.addEventListener("click",()=>{const w=M.snapshot();M.setBpm(w.bpm+Number(r.dataset.bpm))})),e.querySelectorAll("[data-key]").forEach(r=>r.addEventListener("click",()=>{const w=M.snapshot();M.setKey(w.key+Number(r.dataset.key))})),e.querySelectorAll("[data-mute]").forEach(r=>r.addEventListener("click",()=>M.toggleMute(Number(r.dataset.mute)))),e.querySelectorAll("[data-solo]").forEach(r=>r.addEventListener("click",()=>M.toggleSolo(Number(r.dataset.solo)))),e.querySelector("#lc-reset")?.addEventListener("click",()=>M.resetMix()),a?.addEventListener("click",r=>{const w=a.getBoundingClientRect(),$=(r.clientX-w.left)/w.width;M.seekBeat($*j)}),a?.addEventListener("keydown",r=>{const w=M.snapshot();r.key==="ArrowRight"?(r.preventDefault(),M.seekBeat(w.beat+4)):r.key==="ArrowLeft"&&(r.preventDefault(),M.seekBeat(w.beat-4))}),document.addEventListener("keydown",r=>{if(r.ctrlKey||r.metaKey||r.altKey||r.repeat)return;const w=r.target?.tagName;w==="INPUT"||w==="TEXTAREA"||w==="SELECT"||/^[1-8]$/.test(r.key)&&M.triggerLivePad(Number(r.key)-1)});const g=a?.getContext("2d"),m=(r,w)=>{if(!a||!g)return;const $=a.width,L=a.height;g.clearRect(0,0,$,L);const P=Ee.length,x=$/P,C=w?r%j/j:0,F=[0,16,24,48,56,80];for(let h=0;h<5;h++){const y=F[h]/j*$,f=F[h+1]/j*$;g.fillStyle=`${we[h]}16`,g.fillRect(y,0,f-y,L)}for(let h=0;h<P;h++){const y=h/P,f=Ee[h]/76,A=Math.max(4,f*(L-14)),B=h*x,T=(L-A)/2;g.fillStyle=y<=C?"#3fc8ff":"rgba(163, 176, 198, 0.36)",g.fillRect(B,T,Math.max(2,x*.68),A)}const q=C*$;g.fillStyle="#fff",g.fillRect(Math.max(0,q-1.5),0,3,L)};let b=M.snapshot();M.onChange(r=>{b=r,t&&(t.setAttribute("aria-pressed",String(r.playing)),t.classList.toggle("is-playing",r.playing||r.loading)),n&&(n.textContent=String(r.bpm)),o&&(o.textContent=String(r.bpm)),l&&(l.textContent=`${r.key>0?"+":""}${r.key}`);const w=Math.floor(r.beat/4)+1,$=Math.floor(r.beat)%4;s&&(s.textContent=`${w}.${$+1}`),p&&p.querySelectorAll("i").forEach((P,x)=>P.classList.toggle("on",r.playing&&x===$)),d&&(r.queued!=null?(d.textContent=`${be[r.queued]} · ${4-$}`,d.classList.add("waiting")):(d.innerHTML=i({en:"Next bar",id:"Awal bar berikutnya"}),d.classList.remove("waiting"))),v.forEach((L,P)=>{L.classList.toggle("is-now",r.playing&&r.section===P),L.classList.toggle("is-next",r.queued===P)}),k.forEach((L,P)=>{const x=M.isAudible(P);L.classList.toggle("is-off",!x),L.querySelector("[data-mute]")?.setAttribute("aria-pressed",String(r.mute[P])),L.querySelector("[data-solo]")?.setAttribute("aria-pressed",String(r.solo[P]));const C=c[P];if(C){const F=r.playing&&x?Math.min(1,Math.sqrt((r.levels[P]||0)*1.65)):.025;C.style.transform=`scaleY(${F.toFixed(3)})`}}),S.forEach((L,P)=>{const x=r.pads[P]||0,C=!!(x&1),F=!!(x&2);L.classList.toggle("is-hit",C),L.classList.toggle("is-armed",F),L.setAttribute("aria-pressed",String(C))}),u&&(r.error?u.textContent=r.error:r.loading?u.innerHTML=i({en:"Loading 7 stems & AudioWorklet…",id:"Memuat 7 stem & AudioWorklet…"}):r.playing?u.innerHTML=i({en:"Playing & looping continuously — press Stop anytime to pause",id:"Sedang diputar & looping terus — tekan Stop kapan saja untuk berhenti"}):r.autoplayBlocked?u.innerHTML=i({en:"Browser paused autoplay — click anywhere or press Play to start Blue Moonlite",id:"Browser menahan autoplay — klik di mana saja atau tekan Play untuk memutar Blue Moonlite"}):u.innerHTML=i({en:"Stopped — press Play to resume Blue Moonlite",id:"Berhenti — tekan Play untuk melanjutkan Blue Moonlite"}))});const E=()=>{m(b.beat,b.playing),requestAnimationFrame(E)};E()}const Q=[{id:"drag-drop",cat:"arrange",title:{en:"Drag & Drop Workflow",id:"Alur Kerja Drag & Drop"},summary:{en:"Drop audio files, folders, instruments, and EvoFX/VST3 plugins straight into tracks or mixer strips.",id:"Seret file audio, folder, instrumen, dan plugin EvoFX/VST3 langsung ke track atau strip mixer."},detail:{en:"Drop multiple audio files or an entire folder onto the timeline to create aligned tracks in one undo step. Drag effects from the Browser onto mixer strips, insert racks, or directly onto clips as Event FX.",id:"Lepas banyak berkas audio atau satu folder ke timeline untuk membuat track sejajar dalam satu langkah Undo. Seret efek dari Browser ke strip mixer, rak insert, atau langsung ke klip sebagai Event FX."},img:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:89,y:18,label:{en:"Instruments, Effects, Files & Pool tabs",id:"Tab Instruments, Effects, Files & Pool"}},{x:46,y:45,label:{en:"Drop zone on timeline clips & lanes",id:"Area lepas di klip & lajur timeline"}}]},{id:"integrated-tracks",cat:"arrange",title:{en:"Integrated Track System",id:"Sistem Track Terpadu"},summary:{en:"Tempo, Arrangement, Marker, Chord, and Lyrics tracks locked to one timeline.",id:"Track Tempo, Arrangement, Marker, Chord, dan Lyrics terpadu dalam satu timeline."},detail:{en:"Manage gradual tempo ramps, time signature changes, arranger song sections, flag markers, detected chords, and synced lyrics lanes together above your audio and MIDI clips.",id:"Kelola perubahan tempo bertahap, birama, bagian lagu arranger, marker bendera, chord, dan lajur lirik tersinkron tepat di atas klip audio dan MIDI."},img:"/evostudio-assets/captures/session-tempo-arranger.webp",callouts:[{x:38,y:19.5,label:{en:"Tempo & Signature Track",id:"Track Tempo & Birama"}},{x:56,y:15.5,label:{en:"Arranger Sections & Flag Markers",id:"Section Arranger & Marker Bendera"}}]},{id:"section-jumping",cat:"arrange",title:{en:"Section Jumping & Auto Next",id:"Section Jumping & Auto Next"},summary:{en:"Switch between Intro, Verse, Chorus, Bridge, and Outro smoothly on the beat, or chain songs by order.",id:"Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan."},detail:{en:"Drag arranger sections to reorder entire song blocks (clips, automation, markers, and tempo move together). On stage, trigger queued section jumps or set At End to Ready, Continue, or Crossfade.",id:"Seret bagian arranger untuk memindahkan seluruh blok lagu (klip, otomasi, marker, dan tempo ikut). Di panggung, antrekan lompatan bagian atau atur At End ke Ready, Continue, atau Crossfade."},img:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:25,y:12,label:{en:"At End: Ready / Continue / Crossfade",id:"At End: Ready / Continue / Crossfade"}},{x:52,y:18,label:{en:"Arranger sections with Repeat / Skip",id:"Bagian Arranger dengan Repeat / Skip"}}]},{id:"audio-editing",cat:"arrange",title:{en:"Gain Envelope, Bend & Time Stretch",id:"Gain Envelope, Bend & Time Stretch"},summary:{en:"Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and R3/R2 time stretch.",id:"Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch R3/R2."},detail:{en:"Sculpt dynamic clip volume directly on the waveform, snap transients non-destructively with Audio Bend, Alt-drag clip edges to time-stretch, and pick Sound, Drums, Solo, or Tape stretch engines per track.",id:"Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi klip untuk time-stretch, serta pilih mode Sound, Drums, Solo, atau Tape."},img:"/evostudio-assets/captures/session-bend.webp",callouts:[{x:42.5,y:4.5,label:{en:"Audio Bend & Stretch mode selector",id:"Pemilih mode Audio Bend & Stretch"}},{x:52,y:26,label:{en:"Clip Gain Envelope nodes",id:"Titik Gain Envelope klip"}}]},{id:"event-fx",cat:"arrange",title:{en:"Event FX & Audio Editor",id:"Event FX & Audio Editor"},summary:{en:"Insert dedicated effects per clip with Tail, Render, and Restore — plus docked waveform editing.",id:"Pasang efek khusus per klip lengkap dengan Tail, Render, dan Restore — plus editor waveform."},detail:{en:"Alt+drop any effect onto a clip or press Alt+F to open Event FX. Process a single slice independently without burning extra mixer tracks or duplicating files.",id:"Alt+lepas efek apa saja ke klip atau tekan Alt+F untuk membuka Event FX. Proses satu potongan audio secara terpisah tanpa menambah track mixer."},img:"/evostudio-assets/captures/jendela-event-fx.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:50,y:40,label:{en:"Per-clip Event FX rack",id:"Rak Event FX per klip"}}]},{id:"automation-editor",cat:"arrange",title:{en:"Automation Editor & Lanes",id:"Editor & Lajur Otomasi"},summary:{en:"Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.",id:"Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin."},detail:{en:"Sample-accurate automation lanes with curved Bezier ramps, expandable sub-lanes per track, and MIDI Learn mapping so every hardware move writes clean thinned curves.",id:"Lajur otomasi presisi sampel dengan kurva Bezier, sub-lajur per track, dan MIDI Learn sehingga tiap gerakan controller terekam rapi."},img:"/evostudio-assets/captures/session-automation-lanes.webp",callouts:[{x:42,y:21,label:{en:"Curved Volume automation lane",id:"Lajur otomasi Volume melengkung"}},{x:20,y:25,label:{en:"Read / Touch / Latch / Write mode",id:"Mode Read / Touch / Latch / Write"}}]},{id:"midi-fades",cat:"arrange",title:{en:"MIDI Track Fade In / Fade Out",id:"Fade In / Fade Out Klip MIDI"},summary:{en:"Shape smooth velocity/gain fade-in and fade-out curves right on MIDI clip corners.",id:"Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI."},detail:{en:"Drag the upper corner handles of any MIDI clip on the timeline and right-click to pick linear, equal-power, fast, slow, or S-curve fade shapes — applied smoothly even to held notes.",id:"Seret sudut atas klip MIDI di timeline dan klik kanan untuk memilih kurva linear, equal-power, cepat, lambat, atau S-curve — bekerja mulus bahkan pada nada panjang."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:32,y:40.5,label:{en:"Fade In / Out curve on MIDI clip",id:"Kurva Fade In / Out di klip MIDI"}}]},{id:"piano-roll",cat:"midi",title:{en:"Piano Roll & MIDI Properties",id:"Piano Roll & Properti MIDI"},summary:{en:"Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada."},detail:{en:"See modified note properties at a glance: dots mark edited properties, triangles mark Slide notes, and arrows mark Portamento transitions, paired with tabbed per-note expression lanes.",id:"Lihat properti nada secara instan: titik menandai properti yang diubah, segitiga untuk Slide, dan panah untuk Portamento, lengkap dengan lajur ekspresi bertab."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:48,y:63,label:{en:"Slide & Portamento note markers",id:"Penanda nada Slide & Portamento"}},{x:32,y:82.5,label:{en:"Per-note Pan expression lane",id:"Lajur ekspresi Pan per nada"}}]},{id:"portamento-action",cat:"midi",title:{en:"Slide & Portamento Automation",id:"Slide & Portamento Otomatis"},summary:{en:"One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.",id:"Slide Notes Automatically dan Portamento Automatically di menu Action & Musical Functions."},detail:{en:"Transform static melodies into gliding lead lines instantly via the Action menu or right-click Musical Functions — alongside Quantize, Humanize, Stretch, Mirror, and Fill tools.",id:"Ubah melodi statis menjadi lead meluncur instan lewat menu Action atau klik kanan Musical Functions — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:24,y:80,label:{en:"Auto Slide & Auto Portamento",id:"Auto Slide & Auto Portamento"}}]},{id:"midi-arp",cat:"midi",title:{en:"Built-in MIDI Arpeggiator",id:"Arpeggiator MIDI Bawaan"},summary:{en:"Turn chords into rhythmic arpeggios and chopped patterns right inside the Piano Roll.",id:"Ubah akor menjadi pola arpeggio dan ritme chopper langsung di dalam Piano Roll."},detail:{en:"Open Arpeggiator (Alt+A) or Chopper (Alt+U) to preview patterns live before committing them in a single Undo step.",id:"Buka Arpeggiator (Alt+A) atau Chopper (Alt+U) untuk pratinjau pola langsung sebelum diterapkan dalam satu langkah Undo."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:74,y:82,label:{en:"Arpeggiator (Alt+A)",id:"Arpeggiator (Alt+A)"}}]},{id:"score-view",cat:"midi",title:{en:"Score View Notation",id:"Notasi Score View"},summary:{en:"Full staff notation with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export.",id:"Notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF."},detail:{en:"View and edit the exact same MIDI clips as grand-staff sheet music. Drag noteheads, insert ornaments from the symbol palette, or export printable Full Score PDFs.",id:"Lihat dan edit klip MIDI yang sama dalam bentuk partitur. Seret not, tambahkan simbol artikulasi, atau ekspor PDF Full Score siap cetak."},img:"/evostudio-assets/captures/score-grand.webp",fallback:"/evostudio-assets/captures/piano-roll-evo-blue.webp",callouts:[{x:45,y:50,label:{en:"Live grand staff engraving",id:"Partitur notasi real-time"}}]},{id:"channel-rack",cat:"midi",title:{en:"Channel Rack (Pattern)",id:"Channel Rack (Pattern)"},summary:{en:"Step-sequenced instrument and sample rows with swing and pattern length linked to the Piano Roll.",id:"Baris instrumen dan sampel berbasis langkah dengan swing dan panjang pola terhubung ke Piano Roll."},detail:{en:"Sketch drum grooves and synth loops fast in the floating Channel Rack panel, then drop straight into the Piano Roll for fine per-note velocity, pitch, and pan editing.",id:"Susun groove drum dan loop synth cepat di panel Channel Rack, lalu buka langsung di Piano Roll untuk penyuntingan velocity, pitch, dan pan halus."},img:"/evostudio-assets/captures/midi-channel-rack.webp",fallback:"/evostudio-assets/captures/piano-roll-drum.webp",callouts:[{x:50,y:45,label:{en:"Pattern step rows & swing control",id:"Baris step pattern & kontrol swing"}}]},{id:"chord-audio-midi",cat:"midi",title:{en:"Chord Track & Audio-to-MIDI",id:"Chord Track & Audio-to-MIDI"},summary:{en:"Extract Notes and Extract Drums straight from audio clips, and follow harmonies on the Chord Track.",id:"Ekstrak nada & drum langsung dari klip audio, serta ikuti harmoni di Chord Track."},detail:{en:"Convert vocal or bass audio into editable MIDI notes using Evo MIDI (Extract Notes), detect percussive kits (Extract Drums), and display harmonic symbols across the timeline.",id:"Ubah audio vokal atau bass menjadi not MIDI yang bisa diedit lewat Evo MIDI (Extract Notes), deteksi drum (Extract Drums), dan tampilkan simbol akor di timeline."},img:"/evostudio-assets/captures/dialog-extract-notes.webp",callouts:[{x:50,y:45,label:{en:"Range & pitch extraction options",id:"Opsi rentang nada ekstraksi"}}]},{id:"evocorrector",cat:"vocal",title:{en:"EvoCorrector Pitch Editor",id:"Editor Pitch EvoCorrector"},summary:{en:"Integrated vocal pitch correction docked in the lower editor (Ctrl+M).",id:"Koreksi nada vokal terintegrasi di panel editor bawah (Ctrl+M)."},detail:{en:"Inspect detected pitch blobs on a musical grid, pull off-key notes smoothly to target pitch with Shift fine-drag, and persist every edit non-destructively with Undo/Redo.",id:"Lihat kontur pitch sebagai blok nada di grid musikal, tarik nada meleset secara presisi dengan Shift fine-drag, dan simpan tiap perubahan non-destruktif."},img:"/evostudio-assets/captures/corrector-after.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:48,y:60,label:{en:"Editable vocal pitch blobs",id:"Blok nada vokal yang bisa diedit"}}]},{id:"stem-separation",cat:"vocal",title:{en:"AI Stem Separation (7+1 Stems)",id:"AI Stem Separation (7+1 Stem)"},summary:{en:"Offline separation into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.",id:"Pemisahan offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental."},detail:{en:"Runs completely offline using bundled Demucs & audio-separator models with GPU acceleration (CPU fallback). Choose separate Multitrack layers or Consolidate into one track.",id:"Berjalan sepenuhnya offline memakai model Demucs & audio-separator bawaan dengan akselerasi GPU (cadangan CPU). Pilih Multitrack atau Consolidate jadi satu track."},img:"/evostudio-assets/captures/dialog-separate-stems.webp",callouts:[{x:50,y:38,label:{en:"7 Stems + Instrumental picker",id:"Pemilih 7 Stem + Instrumental"}},{x:46,y:79,label:{en:"Consolidate option",id:"Opsi Consolidate"}}]},{id:"lyrics-visualizer",cat:"browser",title:{en:"LRCLIB Lyrics & Stage Visualizer",id:"Lirik LRCLIB & Visualizer Panggung"},summary:{en:"Fetch synced lyrics straight from LRCLIB and display them alongside live visualizers in Performance Mode.",id:"Cari lirik tersinkron dari LRCLIB dan tampilkan bersama visualizer live di Performance Mode."},detail:{en:"Switch between Lyrics view, Aurora Bars, Quantum Orb, Harmonic Ribbon, and spectrum visuals right inside the lower-left stage panel during live shows.",id:"Ganti tampilan antara Lirik, Aurora Bars, Quantum Orb, Harmonic Ribbon, dan spektrum tepat di panel panggung kiri bawah saat tampil live."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:14,y:74,label:{en:"Synced Lyrics & Visualizer modes",id:"Mode Lirik Tersinkron & Visualizer"}}]},{id:"evonotes-evodownload",cat:"browser",title:{en:"Built-in Browser, EvoNotes & EvoDownload",id:"Browser Bawaan, EvoNotes & EvoDownload"},summary:{en:"Integrated file/plugin browser, per-channel chord/lyrics notepad, and WAV audio downloader.",id:"Browser berkas/plugin terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV."},detail:{en:"Keep formatted notes and Nashville-style chord sheets pinned per channel (auto-saved in the project), search YouTube audio inside EvoDownload to import straight as WAV tracks, and drag plugins from the Browser.",id:"Simpan catatan berformat dan lembar chord angka per channel (otomatis tersimpan), cari audio di EvoDownload untuk diimpor langsung sebagai WAV, dan seret plugin dari Browser."},img:"/evostudio-assets/captures/evonotes.webp",fallback:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:86,y:20,label:{en:"Home, Instruments, Effects, Files, EvoNotes & EvoDownload",id:"Home, Instruments, Effects, Files, EvoNotes & EvoDownload"}}]},{id:"launcher",cat:"live",title:{en:"Clip & Scene Launcher",id:"Launcher Klip & Scene"},summary:{en:"Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.",id:"Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene."},detail:{en:"Press Tab to toggle between the linear Timeline and the Launcher matrix. Set Trigger, Gate, Toggle, Repeat, Legato, Loop, and Follow Actions per slot.",id:"Tekan Tab untuk beralih antara Timeline linear dan matriks Launcher. Atur Trigger, Gate, Toggle, Repeat, Legato, Loop, dan Follow Actions per slot."},img:"/evostudio-assets/captures/launcher.webp",fallback:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:50,y:45,label:{en:"Track × Scene clip matrix",id:"Matriks klip Track × Scene"}}]},{id:"show-performance",cat:"live",title:{en:"Live Mode, Show Page & Setlist Browser",id:"Live Mode, Show Page & Setlist Browser"},summary:{en:"Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.",id:"Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose."},detail:{en:"Designed for zero-panic live playback: big Tap Tempo, smooth S-curve Tempo Glide (Off to 2 Bars), per-song transpose, panic button, cue mix, MIDI/keyboard learn, and live mini-mixer.",id:"Dirancang aman untuk panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose per lagu, tombol Panic, cue mix, MIDI/keyboard learn, dan mini-mixer live."},img:"/evostudio-assets/captures/show-controls.webp",callouts:[{x:14,y:20,label:{en:"Setlist Browser & Folder Import",id:"Setlist Browser & Impor Folder"}},{x:56,y:55,label:{en:"Live Controls & Performance deck",id:"Kontrol Live & dek Performance"}}]},{id:"sfx-pad",cat:"live",title:{en:"Tempo-Synced SFX Pad",id:"SFX Pad Selaras Tempo"},summary:{en:"4 banks × 8 pads right inside Show Page & Performance View for instant stage drops, risers, and loops.",id:"4 bank × 8 pad langsung di Show Page & Performance View untuk drop, riser, dan loop panggung."},detail:{en:"Load your own stage hits (like Ambient, Clap, Crowd, Drop, Impact, Riser, Shaker, Vocal Chop) and trigger them on the beat with dedicated per-pad insert racks and live BPM syncing.",id:"Muat sampel panggungmu sendiri (Ambient, Clap, Crowd, Drop, Impact, Riser, Shaker, Vocal Chop) dan picu tepat di ketukan dengan rak insert per pad serta sinkronisasi BPM."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:50,y:76,label:{en:"4-Bank SFX Pad (Banks A–D)",id:"SFX Pad 4 Bank (Bank A–D)"}},{x:86,y:36,label:{en:"Quantized Song Sections",id:"Section Lagu Terkuantisasi"}}]},{id:"mixer-routing-card",cat:"mixer",title:{en:"Advanced Mixer Routing",id:"Routing Mixer Lanjutan"},summary:{en:"Visual patch cables, Bus/FX/Aux/VCA channels, pre/post sends, dual pan, and sidechain rings.",id:"Kabel patch visual, channel Bus/FX/Aux/VCA, send pre/post, dual pan, dan cincin sidechain."},detail:{en:"Click any strip (or Ctrl+click multiple) to illuminate live routing cables connecting track outputs, buses, FX sends, and sidechains — with zero-loop protection and smooth ducked live rewiring.",id:"Klik strip (atau Ctrl+klik beberapa) untuk melihat kabel routing aktif yang menghubungkan output track, bus, FX send, dan sidechain dengan proteksi anti-loop."},img:"/evostudio-assets/captures/mixer-routing-bass.webp",fallback:"/evostudio-assets/captures/mixer-sends-evo-blue.webp",callouts:[{x:38,y:89,label:{en:"Live OUT → IN routing cables (Bass multi-path)",id:"Kabel routing OUT → IN aktif (Bass multi-jalur)"}}]},{id:"evofx-card",cat:"mixer",title:{en:"22 EvoFX Built-in Plugins",id:"22 Plugin Bawaan EvoFX"},summary:{en:"Complete native mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb & imaging.",id:"Suite mixing & mastering native lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb & imaging."},detail:{en:"Every EvoFX processor runs natively in Evo Studio’s low-latency audio graph with custom metallic hardware UI, preset bank, A/B comparison, and right-click Automation / MIDI Learn.",id:"Setiap prosesor EvoFX berjalan native di graph audio latensi rendah dengan antarmuka logam kustom, bank preset, perbandingan A/B, serta klik kanan Automation / MIDI Learn."},img:"/evostudio-assets/captures/evofx-eq.webp",callouts:[{x:50,y:40,label:{en:"Real-time curve & analyzer display",id:"Kurva & analyzer real-time"}}]},{id:"evopad-evosample",cat:"mixer",title:{en:"EvoPad & EvoSample",id:"EvoPad & EvoSample"},summary:{en:"Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.",id:"Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode."},detail:{en:"Drag audio straight from the Browser onto any EvoPad cell or across the EvoSample waveform. Shape Amp/Pitch/Filter/LFO envelopes, velocity curves, choke groups, and built-in EvoFX sends.",id:"Seret audio langsung dari Browser ke pad EvoPad atau ke gelombang EvoSample. Bentuk envelope Amp/Pitch/Filter/LFO, kurva velocity, choke group, dan send EvoFX bawaan."},img:"/evostudio-assets/captures/evopad-1.webp",callouts:[{x:28,y:66,label:{en:"8 Banks × 16 velocity pads",id:"8 Bank × 16 pad velocity"}},{x:76,y:40,label:{en:"LP24 Ladder Filter & ADSR",id:"Filter LP24 Ladder & ADSR"}}]},{id:"multi-export",cat:"mixer",title:{en:"Multi Export (Mixdown & Stems)",id:"Multi Export (Mixdown & Stem)"},summary:{en:"Simultaneous WAV, M4A, and MP3 export with loudness target, marker/loop ranges, and tail control.",id:"Ekspor WAV, M4A, dan MP3 sekaligus dengan target loudness, rentang marker/loop, dan kontrol tail."},detail:{en:"Render offline using the exact same audio graph, routing, automation, and stretch engines as real-time playback — with TPDF dither for 16-bit, 24-bit, or 32-bit float masters.",id:"Render offline memakai graph audio, routing, otomasi, dan mesin stretch yang sama persis dengan pemutaran langsung — dengan dither TPDF untuk 16-bit, 24-bit, atau 32-bit float."},img:"/evostudio-assets/captures/dialog-export-mixdown.webp",callouts:[{x:24,y:42,label:{en:"Simultaneous WAV / M4A / MP3",id:"WAV / M4A / MP3 sekaligus"}},{x:78,y:54,label:{en:"Loudness (-14 LUFS) & true peak",id:"Loudness (-14 LUFS) & true peak"}}]}],We=[{id:"all",label:{en:"All Features",id:"Semua Fitur"}},{id:"arrange",label:{en:"Arrangement & Edit",id:"Aransemen & Edit"}},{id:"midi",label:{en:"MIDI & Score",id:"MIDI & Partitur"}},{id:"vocal",label:{en:"Vocal & AI",id:"Vokal & AI"}},{id:"browser",label:{en:"Lyrics & Browser",id:"Lirik & Browser"}},{id:"live",label:{en:"Live & Show",id:"Live & Panggung"}},{id:"mixer",label:{en:"Mixer & Plugins",id:"Mixer & Plugin"}}];function Ke(e){e.innerHTML=`
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Complete Feature Architecture",id:"Arsitektur Fitur Lengkap"})}</span>
          <h2 id="features-title" class="section-title">
            ${i({en:"Every Module.",id:"Setiap Modul."})} <strong>${i({en:"Real Captures.",id:"Tangkapan Asli."})}</strong>
          </h2>
          <p class="section-lead">
            ${i({en:"Click any floating module card to expand its full explanation, unaltered running-app capture, and interactive callout pins pointing at the real UI controls.",id:"Klik kartu modul mana saja untuk membuka penjelasan lengkap, tangkapan asli aplikasi yang berjalan, dan pin callout interaktif ke kontrol UI sesungguhnya."})}
          </p>
        </div>

        <div class="feature-filters reveal" role="tablist" aria-label="Filter features by category">
          ${We.map((m,b)=>`
            <button type="button" role="tab" class="filter-pill ${b===0?"is-active":""}" aria-selected="${b===0}" data-feat-cat="${m.id}">
              ${i(m.label)}
            </button>
          `).join("")}
        </div>

        <div class="feature-grid reveal" id="feature-grid">
          ${Q.map((m,b)=>`
            <button type="button" class="module-card" data-feat-idx="${b}" data-cat="${m.cat}" aria-label="${de(m.title.en)}">
              <div class="module-thumb">
                <img
                  src="${m.img}"
                  alt="${de(m.title.en)} capture"
                  loading="lazy"
                  decoding="async"
                  ${m.fallback?`onerror="this.src='${m.fallback}'"`:""}
                />
                <span class="module-cat">${m.cat.toUpperCase()}</span>
              </div>
              <div class="module-body">
                <h3>${i(m.title)}</h3>
                <p>${i(m.summary)}</p>
                <span class="module-cta">${i({en:"Inspect module →",id:"Lihat modul →"})}</span>
              </div>
            </button>
          `).join("")}
        </div>
      </div>

      <!-- Accessible Expanded Feature Modal with Animated Callouts -->
      <dialog id="feature-dialog" class="evo-dialog feat-dialog" aria-labelledby="feat-dlg-title">
        <div class="dialog-panel">
          <div class="dialog-head">
            <div>
              <span class="eyebrow" id="feat-dlg-cat">FEATURE</span>
              <h3 id="feat-dlg-title"></h3>
            </div>
            <div class="dialog-head-actions">
              <button type="button" class="btn-ghost" id="feat-toggle-pins" aria-pressed="true">
                ${i({en:"Callouts: ON",id:"Callout: ON"})}
              </button>
              <button type="button" class="dialog-close" id="feat-dlg-close" aria-label="Close feature dialog">✕</button>
            </div>
          </div>

          <div class="feat-dlg-stage capture-frame">
            <img id="feat-dlg-img" src="" alt="" />
            <div class="callout-layer" id="feat-dlg-pins"></div>
          </div>

          <p class="dialog-desc" id="feat-dlg-desc"></p>
          <ul class="feat-callout-legend" id="feat-dlg-legend"></ul>

          <div class="dialog-nav">
            <button type="button" class="btn-ghost" id="feat-prev">← ${i({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="feat-counter" class="dialog-counter">1 / ${Q.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${i({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=Array.from(e.querySelectorAll(".module-card")),a=Array.from(e.querySelectorAll("[data-feat-cat]")),s=e.querySelector("#feature-dialog"),n=e.querySelector("#feat-dlg-img"),o=e.querySelector("#feat-dlg-title"),l=e.querySelector("#feat-dlg-cat"),p=e.querySelector("#feat-dlg-desc"),d=e.querySelector("#feat-dlg-pins"),u=e.querySelector("#feat-dlg-legend"),v=e.querySelector("#feat-counter"),S=e.querySelector("#feat-toggle-pins");let k=0,c=!0;a.forEach(m=>{m.addEventListener("click",()=>{const b=m.dataset.featCat||"all";a.forEach(E=>{const r=E===m;E.classList.toggle("is-active",r),E.setAttribute("aria-selected",String(r))}),t.forEach(E=>{E.hidden=b!=="all"&&E.dataset.cat!==b})})});const g=m=>{k=(m+Q.length)%Q.length;const b=Q[k];n&&(n.onerror=b.fallback?()=>{n.src=b.fallback}:null,n.src=b.img,n.alt=`${b.title.en} real capture`),o&&(o.innerHTML=i(b.title)),l&&(l.textContent=`MODULE // ${b.cat.toUpperCase()}`),p&&(p.innerHTML=i(b.detail)),v&&(v.textContent=`${k+1} / ${Q.length}`),d&&(d.innerHTML=b.callouts.map((E,r)=>`
          <div class="co-pin" style="left:${E.x}%; top:${E.y}%; animation-delay:${r*120}ms">
            <span class="co-num">${r+1}</span>
            <span class="co-tag">${i(E.label)}</span>
          </div>
        `).join(""),d.hidden=!c),u&&(u.innerHTML=b.callouts.map((E,r)=>`<li><span class="leg-num">${r+1}</span>${i(E.label)}</li>`).join("")),s&&!s.open&&s.showModal()};S?.addEventListener("click",()=>{c=!c,S.setAttribute("aria-pressed",String(c)),S.innerHTML=i(c?{en:"Callouts: ON",id:"Callout: ON"}:{en:"Callouts: OFF",id:"Callout: OFF"}),d&&(d.hidden=!c)}),t.forEach((m,b)=>m.addEventListener("click",()=>g(b))),e.querySelector("#feat-dlg-close")?.addEventListener("click",()=>s?.close()),e.querySelector("#feat-prev")?.addEventListener("click",()=>g(k-1)),e.querySelector("#feat-next")?.addEventListener("click",()=>g(k+1)),s?.addEventListener("click",m=>{m.target===s&&s.close()}),s?.addEventListener("keydown",m=>{m.key==="ArrowRight"?g(k+1):m.key==="ArrowLeft"&&g(k-1)})}const Y=[{id:"overview",tab:{en:"Piano Roll & Pan Lane",id:"Piano Roll & Lajur Pan"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.",id:"Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline."},callouts:[{x:48,y:63,label:{en:"Slide triangle & Portamento arrow markers",id:"Penanda segitiga Slide & panah Portamento"}},{x:32,y:40.5,label:{en:"MIDI clip Fade In / Fade Out curve",id:"Kurva Fade In / Fade Out klip MIDI"}},{x:32,y:82.5,label:{en:"Per-note Pan lane (switchable tabs)",id:"Lajur Pan per nada (tab bisa diganti)"}}]},{id:"zoom-markers",tab:{en:"Slide & Portamento Zoom",id:"Zoom Slide & Portamento"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Zoomed real capture of Piano Roll notes showing slide triangle and portamento arrow markers",zoom:"scale(2.15) translate(-4%, -22%)",caption:{en:"Double-click any note to open Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Modified notes display crisp visual markers right on the note block.",id:"Klik ganda nada untuk membuka Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Nada yang diubah menampilkan penanda visual tepat di blok nadanya."},callouts:[{x:48,y:62,label:{en:"Portamento arrow (smooth transition)",id:"Panah Portamento (transisi halus)"}},{x:64,y:54,label:{en:"Slide triangle (pitch glide)",id:"Segitiga Slide (luncuran nada)"}}]},{id:"actions",tab:{en:"Action Menu & Auto Slide/Porta",id:"Menu Action & Auto Slide/Porta"},img:"/evostudio-assets/captures/menu-action.webp",alt:"Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).",id:"Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U)."},callouts:[{x:24,y:80,label:{en:"Slide & Portamento Automatically",id:"Slide & Portamento Automatically"}},{x:74,y:82,label:{en:"Arpeggiator (Alt+A) & Chopper",id:"Arpeggiator (Alt+A) & Chopper"}}]},{id:"drum",tab:{en:"Drum Mode Editor",id:"Editor Mode Drum"},img:"/evostudio-assets/captures/piano-roll-drum.webp",alt:"Evo Studio Piano Roll switched to Drum Mode",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.",id:"Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama."},callouts:[{x:28,y:52,label:{en:"Drum mode diamond hits & lanes",id:"Ketukan & lajur mode drum"}}]}];function Qe(e){e.innerHTML=`
    <section id="midi-deep" class="section-block midi-section" aria-labelledby="midi-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Deep-Dive // MIDI Expression",id:"Mendalam // Ekspresi MIDI"})}</span>
          <h2 id="midi-title" class="section-title">
            <strong>Piano Roll</strong>, ${i({en:"Portamento & Note Properties",id:"Portamento & Properti Nada"})}
          </h2>
          <p class="section-lead">
            ${i({en:"Shape every note with per-note Pan, Velocity, Release, Mod X/Y, fine Pitch, Slide, and Portamento — with real-time visual markers, automatic slide/portamento musical functions, and built-in Arpeggiator.",id:"Bentuk tiap nada dengan Pan, Velocity, Release, Mod X/Y, Pitch halus, Slide, dan Portamento — lengkap dengan penanda visual, fungsi otomatis Slide/Portamento, dan Arpeggiator bawaan."})}
          </p>
        </div>

        <div class="midi-tabs reveal" role="tablist" aria-label="Piano Roll views">
          ${Y.map((p,d)=>`
            <button type="button" role="tab" class="midi-tab ${d===0?"is-active":""}" aria-selected="${d===0}" data-midi-tab="${d}">
              <span class="tab-num">0${d+1}</span>
              ${i(p.tab)}
            </button>
          `).join("")}
        </div>

        <div class="midi-stage capture-frame reveal">
          <div class="midi-viewport" id="midi-viewport">
            <img id="midi-img" src="${Y[0].img}" alt="${Y[0].alt}" loading="lazy" decoding="async" />
            <div class="callout-layer" id="midi-callouts"></div>
          </div>
        </div>
        <p class="stage-caption" id="midi-caption">${i(Y[0].caption)}</p>

        <!-- Note Properties & Arpeggiator / Channel Rack extras -->
        <div class="midi-subgrid reveal" id="midi-subgrid">
          <article class="mini-feature-card is-missing">
            <div class="mini-cap">
              <span class="missing-badge">MISSING — NOTE PROPERTIES DIALOG</span>
            </div>
            <h3>${i({en:"Note Properties Panel",id:"Panel Note Properties"})}</h3>
            <p>${i({en:"Per-note Pan, Velocity, Release, Mod X, Mod Y, Pitch (cents), Slide, Portamento, Color group, Start, and Duration (double-click any note in Piano Roll).",id:"Pan, Velocity, Release, Mod X, Mod Y, Pitch (sen), Slide, Portamento, grup Color, Start, dan Duration per nada (klik ganda nada di Piano Roll)."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/menu-note.webp" alt="Right-click note menu with Musical Functions" loading="lazy" />
            </div>
            <h3>${i({en:"Musical Functions Menu",id:"Menu Musical Functions"})}</h3>
            <p>${i({en:"Right-click any selection for instant Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Klik kanan nada untuk Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, dan Fill."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/midi-channel-rack.webp" alt="Evo Studio Channel Rack step sequencer" loading="lazy" />
            </div>
            <h3>${i({en:"Channel Rack & Arpeggiator",id:"Channel Rack & Arpeggiator"})}</h3>
            <p>${i({en:"Pattern step rows with Swing and live Piano Roll linking, plus built-in Arpeggiator (Alt+A) and Chopper (Alt+U) inside the Action menu.",id:"Baris step pattern dengan Swing terhubung ke Piano Roll, ditambah Arpeggiator (Alt+A) dan Chopper (Alt+U) di menu Action."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#midi-img"),a=e.querySelector("#midi-caption"),s=e.querySelector("#midi-callouts"),n=Array.from(e.querySelectorAll("[data-midi-tab]")),o=p=>{if(!s)return;const d=Y[p];s.innerHTML=d.callouts.map((u,v)=>`
        <div class="co-pin" style="left:${u.x}%; top:${u.y}%; animation-delay:${v*120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${i(u.label)}</span>
        </div>
      `).join("")},l=p=>{const d=Y[p];n.forEach((u,v)=>{u.classList.toggle("is-active",v===p),u.setAttribute("aria-selected",String(v===p))}),t&&(t.src=d.img,t.alt=d.alt,t.style.transform=d.zoom),a&&(a.innerHTML=i(d.caption)),o(p)};n.forEach((p,d)=>p.addEventListener("click",()=>l(d))),o(0)}function Ye(e){e.innerHTML=`
    <section id="score-view" class="section-block score-section grid-bg" aria-labelledby="score-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Notation // Crossfade",id:"Notasi // Crossfade"})}</span>
          <h2 id="score-title" class="section-title">
            Piano Roll → <strong>Score View</strong>
          </h2>
          <p class="section-lead">
            ${i({en:"Switch seamlessly from Piano Roll editing to full engraving Score View with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export — all reading the exact same MIDI part.",id:"Beralih mulus dari Piano Roll ke notasi Score View lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF — semuanya dari part MIDI yang sama."})}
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
  `;const t=e.querySelector("#score-slider"),a=e.querySelector("#score-overlay"),s=e.querySelector("#score-show-pr"),n=e.querySelector("#score-show-sc"),o=l=>{const p=Math.max(0,Math.min(100,l));a&&(a.style.opacity=(p/100).toFixed(3)),t&&(t.value=String(p)),s?.classList.toggle("is-active",p<50),n?.classList.toggle("is-active",p>=50)};t?.addEventListener("input",()=>o(Number(t.value))),s?.addEventListener("click",()=>o(0)),n?.addEventListener("click",()=>o(100))}function _e(e){e.innerHTML=`
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Vocal & AI // Pitch Correction",id:"Vokal & AI // Koreksi Nada"})}</span>
          <h2 id="corr-title" class="section-title">
            <strong>EvoCorrector</strong> — ${i({en:"Integrated vocal tuning",id:"Koreksi vokal terintegrasi"})}
          </h2>
          <p class="section-lead">
            ${i({en:"Open any vocal clip right in the docked lower editor (Ctrl+M). EvoCorrector detects pitch contours as editable blobs on a musical note grid — drag to snap pitches, tighten drift, and keep original audio intact with full Undo.",id:"Buka klip vokal langsung di editor bawah (Ctrl+M). EvoCorrector mendeteksi kontur nada sebagai blok not di grid nada — geser untuk merapikan pitch, kendalikan drift, dan audio asli tetap aman dengan Undo penuh."})}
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
            <span class="corner-pill left">${i({en:"BEFORE // ORIGINAL",id:"SEBELUM // ASLI"})}</span>
            <span class="corner-pill right">${i({en:"AFTER // CORRECTED",id:"SESUDAH // DIKOREKSI"})}</span>
          </div>

          <div class="ba-legend">
            <div class="ba-point">
              <strong>01</strong>
              <span>${i({en:"Non-destructive detection directly from the audio clip (Ctrl+M).",id:"Deteksi non-destruktif langsung dari klip audio (Ctrl+M)."})}</span>
            </div>
            <div class="ba-point">
              <strong>02</strong>
              <span>${i({en:"Drag pitch blobs across semitones with Shift fine-drag precision.",id:"Seret blok nada antar-semiton dengan presisi Shift fine-drag."})}</span>
            </div>
            <div class="ba-point">
              <strong>03</strong>
              <span>${i({en:"Full Undo/Redo and project save persistence.",id:"Undo/Redo penuh dan tersimpan otomatis di proyek."})}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector(".ba-frame"),a=e.querySelector("#corr-before"),s=e.querySelector("#corr-handle"),n=e.querySelector("#corr-knob");if(!t||!a||!s||!n)return;let o=50;const l=u=>{o=Math.max(0,Math.min(100,u)),a.style.clipPath=`inset(0 ${100-o}% 0 0)`,s.style.left=`${o}%`,n.setAttribute("aria-valuenow",String(Math.round(o)))};let p=!1;const d=u=>{const v=t.getBoundingClientRect();l((u-v.left)/v.width*100)};t.addEventListener("pointerdown",u=>{p=!0,t.setPointerCapture(u.pointerId),d(u.clientX)}),t.addEventListener("pointermove",u=>{p&&d(u.clientX)}),t.addEventListener("pointerup",()=>{p=!1}),n.addEventListener("keydown",u=>{u.key==="ArrowLeft"?(u.preventDefault(),l(o-5)):u.key==="ArrowRight"?(u.preventDefault(),l(o+5)):u.key==="Home"?(u.preventDefault(),l(0)):u.key==="End"&&(u.preventDefault(),l(100))})}const ie=[{id:"vocals",label:"Vocals / Lead",color:"#d0762f",top:22.86,height:8.84},{id:"backing",label:"Backing Vocals",color:"#b43f9c",top:31.7,height:8.84},{id:"drums",label:"Drums",color:"#35a374",top:40.54,height:8.84},{id:"bass",label:"Bass",color:"#2f6fd6",top:49.38,height:8.84},{id:"guitar",label:"Guitar",color:"#a9b21f",top:58.21,height:8.84},{id:"piano",label:"Piano",color:"#7a48d6",top:67.05,height:8.84},{id:"other",label:"Other",color:"#2a93c4",top:75.89,height:8.84},{id:"instrumental",label:"Instrumental (3–7)",color:"#3fc8ff",top:40.54,height:44.19}];function Ze(e){e.innerHTML=`
    <section id="stems" class="section-block stem-section grid-bg" aria-labelledby="stem-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Vocal & AI // Source Separation",id:"Vokal & AI // Pemisah Stem"})}</span>
          <h2 id="stem-title" class="section-title">
            <strong>7 Stems</strong> + Instrumental — ${i({en:"One click offline",id:"Satu klik offline"})}
          </h2>
          <p class="section-lead">
            ${i({en:"Separate any mixed track into Lead Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, and Instrumental. Choose Multitrack tracks or Consolidate into one bounced track directly inside Evo Studio.",id:"Pisahkan lagu campuran menjadi Lead Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, dan Instrumental. Pilih mode Multitrack atau Consolidate menjadi satu track langsung di Evo Studio."})}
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
              ${ie.map((s,n)=>`
                <button type="button" class="stem-pill ${n===0?"is-active":""}" data-stem-pill="${n}" style="--st-c:${s.color}">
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
                style="--st-c:${ie[0].color}; top:${ie[0].top}%; height:${ie[0].height}%;"
              ></div>
              <div class="stem-mode-badges">
                <span>Multitrack</span>
                <span>Consolidate</span>
                <span>Mixdown</span>
              </div>
            </div>
            <p class="stage-caption" id="stem-note">
              ${i({en:"Real 7-stem separation of Blue Moonlite (112 BPM, 4/4) loaded directly in Evo Studio. Runs offline on GPU (with CPU fallback) using bundled Demucs & audio-separator models — zero internet required after install.",id:"Pemisahan 7 stem asli lagu Blue Moonlite (112 BPM, 4/4) yang dimuat langsung di Evo Studio. Berjalan offline di GPU (dengan cadangan CPU) memakai model Demucs & audio-separator bawaan — tanpa internet."})}
            </p>
          </div>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-stem-pill]")),a=e.querySelector("#stem-band");t.forEach((s,n)=>{s.addEventListener("click",()=>{const o=ie[n];t.forEach((l,p)=>l.classList.toggle("is-active",p===n)),a&&(a.style.setProperty("--st-c",o.color),a.style.top=`${o.top}%`,a.style.height=`${o.height}%`,a.classList.add("is-lit"))})})}const re=[{id:"default",label:{en:"Default Console",id:"Konsol Default"},img:"/evostudio-assets/captures/mixer-routing-default.webp",desc:{en:"Clean channel strip console with input gain, low cut, 48V indicator, expandable Inserts & Sends racks, dual pan, and OUT/IN jacks at the base of every strip.",id:"Konsol strip channel bersih dengan input gain, low cut, indikator 48V, rak Inserts & Sends yang bisa diperluas, dual pan, serta jack OUT/IN di dasar tiap strip."},badges:["Inserts Rack","Sends (Pre/Post)","OUT / IN Jacks"]},{id:"bass",label:{en:"Bass Multi-Path",id:"Bass Multi-Jalur"},img:"/evostudio-assets/captures/mixer-routing-bass.webp",desc:{en:"Blue Moonlite Bass channel (Track 4) selected: follow 3 simultaneous real routing cables — main output routed to Rhythm Bus (8), FX Send to FX Bus (9, -7.5 dB), and Sidechain feed to Guitar (5, -9.5 dB).",id:"Channel Bass Blue Moonlite (Track 4) dipilih: ikuti 3 kabel routing asli sekaligus — output utama ke Rhythm Bus (8), FX Send ke FX Bus (9, -7.5 dB), dan Sidechain ke Guitar (5, -9.5 dB)."},badges:["Bass → Rhythm Bus","Bass → FX Bus (-7.5 dB)","SC → Guitar (-9.5 dB)"]},{id:"multi",label:{en:"Multi-Channel Web",id:"Multi-Channel"},img:"/evostudio-assets/captures/mixer-routing-multi.webp",desc:{en:"Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.",id:"Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan."},badges:["Multi-Select","Parallel Sends","Sidechain Web"]},{id:"master",label:{en:"Master / Bus In",id:"Masuk ke Master / Bus"},img:"/evostudio-assets/captures/mixer-routing-master.webp",desc:{en:"Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.",id:"Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung."},badges:["Incoming Paths","Bus Summing","Zero-Loop Protection"]}];function Je(e){e.innerHTML=`
    <section id="mixer-routing" class="section-block routing-section" aria-labelledby="routing-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Mixer // Visual Signal Flow",id:"Mixer // Alur Sinyal Visual"})}</span>
          <h2 id="routing-title" class="section-title">
            <strong>Interactive Routing</strong> — ${i({en:"Real cables, zero mockups",id:"Kabel asli, tanpa rekayasa"})}
          </h2>
          <p class="section-lead">
            ${i({en:"Click channels below to crossfade directly between real captured cable states of Evo Studio’s mixer — including the Bass channel feeding multiple paths (Bus output, FX send, and sidechain).",id:"Klik channel di bawah untuk beralih langsung antar tangkapan asli kondisi kabel routing mixer Evo Studio — termasuk channel Bass yang mengirim ke banyak jalur sekaligus (Bus, FX send, dan sidechain)."})}
          </p>
        </div>

        <div class="routing-toolbar reveal" role="tablist" aria-label="Mixer routing selection states">
          ${re.map((l,p)=>`
            <button
              type="button"
              role="tab"
              class="routing-btn ${p===1?"is-active":""}"
              aria-selected="${p===1}"
              data-route-idx="${p}"
            >
              <span class="r-dot" aria-hidden="true"></span>
              ${i(l.label)}
            </button>
          `).join("")}
        </div>

        <div class="routing-stage capture-frame reveal">
          ${re.map((l,p)=>`
            <img
              src="${l.img}"
              alt="Evo Studio mixer routing capture — ${l.label.en}"
              class="routing-img ${p===1?"is-active":""}"
              data-route-img="${p}"
              loading="lazy"
              decoding="async"
              onerror="this.dataset.fallback='1'; this.src='/evostudio-assets/captures/mixer-cables-base.webp';"
            />
          `).join("")}
          <div class="routing-badges" id="routing-badges"></div>
        </div>
        <p class="stage-caption" id="routing-desc">${i(re[1].desc)}</p>

        <div class="routing-note reveal">
          <span class="legend-chip pre"><i></i>${i({en:"Yellow: Pre-fader send",id:"Kuning: Send pre-fader"})}</span>
          <span class="legend-chip post"><i></i>${i({en:"Blue: Post-fader / Output cable",id:"Biru: Kabel post-fader / Output"})}</span>
          <span class="legend-chip sc"><i></i>${i({en:"Green ring: Sidechain input",id:"Cincin hijau: Input sidechain"})}</span>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-route-idx]")),a=Array.from(e.querySelectorAll("[data-route-img]")),s=e.querySelector("#routing-desc"),n=e.querySelector("#routing-badges"),o=l=>{const p=re[l];t.forEach((d,u)=>{d.classList.toggle("is-active",u===l),d.setAttribute("aria-selected",String(u===l))}),a.forEach((d,u)=>d.classList.toggle("is-active",u===l)),s&&(s.innerHTML=i(p.desc)),n&&(n.innerHTML=p.badges.map(d=>`<span class="r-badge">${d}</span>`).join(""))};t.forEach((l,p)=>l.addEventListener("click",()=>o(p))),o(1)}const D=[{id:"eq",name:"Evo-EQ",cat:"eq",desc:{en:"5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.",id:"EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time."}},{id:"filter",name:"Evo-Filter",cat:"eq",desc:{en:"Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.",id:"Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus."}},{id:"clarity",name:"Evo-Clarity",cat:"eq",desc:{en:"Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.",id:"Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master."}},{id:"lowair",name:"Evo-LowAir",cat:"eq",desc:{en:"Sub-harmonic and low-end weight generator for tight kick and bass foundation.",id:"Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass."}},{id:"comp",name:"Evo-Comp",cat:"dynamics",desc:{en:"Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.",id:"Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release."}},{id:"fet",name:"Evo-FET",cat:"dynamics",desc:{en:"Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.",id:"Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass."}},{id:"optowhite",name:"Evo-White",cat:"dynamics",desc:{en:"Classic optical leveling amplifier with smooth, program-dependent vocal compression.",id:"Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal."}},{id:"optoblack",name:"Evo-Black",cat:"dynamics",desc:{en:"Faster optical compressor character delivering thicker tone and controlled peaks.",id:"Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak."}},{id:"vca",name:"Evo-VCA",cat:"dynamics",desc:{en:"Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.",id:"Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo."}},{id:"gate",name:"Evo-Gate",cat:"dynamics",desc:{en:"Precision noise gate & expander to tighten bleed and sculpt percussive tails.",id:"Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi."}},{id:"deesser",name:"Evo-DeEsser",cat:"dynamics",desc:{en:"Targeted sibilance controller that tames harsh vocal ess-sounds naturally.",id:"Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami."}},{id:"multiband",name:"Evo-Dynamic",cat:"dynamics",desc:{en:"Multiband dynamics processor for surgical frequency-specific compression and expansion.",id:"Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi."}},{id:"limiter",name:"Evo-Limiter",cat:"dynamics",desc:{en:"Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.",id:"Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih."}},{id:"transient",name:"Evo-Transient",cat:"dynamics",desc:{en:"Independent attack and sustain shaper for drums, guitars, and rhythmic loops.",id:"Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis."}},{id:"saturator",name:"Evo-Saturn",cat:"color",desc:{en:"Harmonic tape and tube saturation with blend control for warmth and density.",id:"Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan."}},{id:"distortion",name:"Evo-Distort",cat:"color",desc:{en:"Multi-character drive & distortion engine ranging from subtle grit to full crunch.",id:"Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh."}},{id:"waveshaper",name:"Evo-Shaper",cat:"color",desc:{en:"Custom curve waveshaper for creative harmonic sculpting and soft clipping.",id:"Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping."}},{id:"vinyl",name:"Evo-Vinyl",cat:"color",desc:{en:"Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.",id:"Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat."}},{id:"delay",name:"Evo-Delay",cat:"space",desc:{en:"Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.",id:"Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi."}},{id:"reverb",name:"Evo-Reverb",cat:"space",desc:{en:"Lush algorithmic room, plate, and hall reverb with clean decay shaping.",id:"Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih."}},{id:"modulation",name:"Evo-Mod",cat:"space",desc:{en:"Stereo chorus, flanger, and phaser modulation suite for movement and depth.",id:"Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara."}},{id:"imager",name:"Evo-Image",cat:"space",desc:{en:"Stereo width and imaging processor with mono-compatibility and stereoize controls.",id:"Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize."}}],Me={eq:{en:"EQ & Tone",id:"EQ & Warna Nada"},dynamics:{en:"Dynamics",id:"Dinamika"},color:{en:"Saturation",id:"Saturasi & Karakter"},space:{en:"Space & Mod",id:"Ruang & Modulasi"}},et=[{id:"all",label:{en:`All ${D.length} Plugins`,id:`Semua ${D.length} Plugin`}},{id:"eq",label:{en:`EQ & Tone (${D.filter(e=>e.cat==="eq").length})`,id:`EQ & Warna Nada (${D.filter(e=>e.cat==="eq").length})`}},{id:"dynamics",label:{en:`Dynamics (${D.filter(e=>e.cat==="dynamics").length})`,id:`Dinamika (${D.filter(e=>e.cat==="dynamics").length})`}},{id:"color",label:{en:`Saturation & Color (${D.filter(e=>e.cat==="color").length})`,id:`Saturasi & Karakter (${D.filter(e=>e.cat==="color").length})`}},{id:"space",label:{en:`Space & Mod (${D.filter(e=>e.cat==="space").length})`,id:`Ruang & Modulasi (${D.filter(e=>e.cat==="space").length})`}}];function tt(e){e.innerHTML=`
    <section id="plugins" class="section-block plugins-section grid-bg" aria-labelledby="plugins-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Built-in DSP Suite // 22 Processors",id:"Suite DSP Bawaan // 22 Prosesor"})}</span>
          <h2 id="plugins-title" class="section-title">
            <strong>EvoFX</strong> ${i({en:"Plugin Suite",id:"Plugin Suite"})}
          </h2>
          <p class="section-lead">
            ${i({en:"22 native processors built directly into Evo Studio’s mixer and Event FX racks — every single card below is an unaltered capture of the real plugin panel. Click any plugin to inspect at full resolution.",id:"22 prosesor native yang terpasang langsung di rak mixer dan Event FX Evo Studio — setiap kartu di bawah adalah tangkapan asli tanpa edit. Klik plugin mana saja untuk melihat ukuran penuh."})}
          </p>
        </div>

        <div class="fx-filters reveal" role="tablist" aria-label="Filter EvoFX plugins">
          ${et.map((g,m)=>`
            <button type="button" role="tab" class="filter-pill ${m===0?"is-active":""}" aria-selected="${m===0}" data-fx-cat="${g.id}">
              ${i(g.label)}
            </button>
          `).join("")}
        </div>

        <div class="fx-grid reveal" id="fx-grid">
          ${D.map(g=>`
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
                <span>${i(Me[g.cat])}</span>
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
              <h3>${i({en:"EvoFX Live in the Console",id:"EvoFX Langsung di Konsol"})}</h3>
              <p>${i({en:"Drag any EvoFX or VST3 plugin straight into mixer insert slots or Event FX racks.",id:"Seret plugin EvoFX atau VST3 langsung ke slot insert mixer atau rak Event FX."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/evopad-1.webp" alt="EvoPad Drum and Sample Pad Instrument" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">INSTRUMENT</span>
              <h3>EvoPad &amp; EvoSample</h3>
              <p>${i({en:"16-pad multi-layer sampler with filter, ADSR, pitch & FX, plus full chromatic EvoSample keyboard mapping.",id:"Sampler multi-layer 16 pad dengan filter, ADSR, pitch & FX, serta pemetaan tuts kromatik EvoSample."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/dialog-export-mixdown.webp" alt="Export Mixdown dialog with multi-format WAV, M4A, MP3" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">MULTI EXPORT</span>
              <h3>${i({en:"Multi Mixdown & Stem Render",id:"Multi Mixdown & Render Stem"})}</h3>
              <p>${i({en:"Export WAV, M4A, and MP3 simultaneously with marker/loop ranges, loudness normalization (-14 LUFS), and tail.",id:"Ekspor WAV, M4A, dan MP3 sekaligus dengan rentang marker/loop, normalisasi loudness (-14 LUFS), dan tail."})}</p>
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
            <button type="button" class="btn-ghost" id="fx-prev">← ${i({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="fx-counter" class="dialog-counter">1 / 22</span>
            <button type="button" class="btn-ghost" id="fx-next">${i({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=Array.from(e.querySelectorAll(".fx-card")),a=Array.from(e.querySelectorAll("[data-fx-cat]")),s=e.querySelector("#fx-dialog"),n=e.querySelector("#fx-dialog-img"),o=e.querySelector("#fx-dialog-title"),l=e.querySelector("#fx-dialog-cat"),p=e.querySelector("#fx-dialog-desc"),d=e.querySelector("#fx-counter");let u="all",v=D.slice(),S=0;const k=g=>g==="all"?D.slice():D.filter(m=>m.cat===g);a.forEach(g=>{g.addEventListener("click",()=>{u=g.dataset.fxCat||"all",v=k(u),a.forEach(m=>{const b=m===g;m.classList.toggle("is-active",b),m.setAttribute("aria-selected",String(b))}),t.forEach(m=>{m.hidden=u!=="all"&&m.dataset.cat!==u})})});const c=g=>{if(!v.length)return;S=(g+v.length)%v.length;const m=v[S];n&&(n.src=`/evostudio-assets/captures/evofx-${m.id}.webp`,n.alt=`${m.name} native plugin panel capture`),o&&(o.textContent=m.name),l&&(l.innerHTML=`EVOFX // ${i(Me[m.cat])}`),p&&(p.innerHTML=i(m.desc)),d&&(d.textContent=`${S+1} / ${v.length}`),s&&!s.open&&s.showModal()};t.forEach(g=>{g.addEventListener("click",()=>{v=k(u);const m=g.dataset.fxId,b=v.findIndex(E=>E.id===m);c(b>=0?b:0)})}),e.querySelector("#fx-dialog-close")?.addEventListener("click",()=>s?.close()),e.querySelector("#fx-prev")?.addEventListener("click",()=>c(S-1)),e.querySelector("#fx-next")?.addEventListener("click",()=>c(S+1)),s?.addEventListener("click",g=>{g.target===s&&s.close()}),s?.addEventListener("keydown",g=>{g.key==="ArrowRight"?c(S+1):g.key==="ArrowLeft"&&c(S-1)})}const _=[{slug:"kick",name:"Kick",key:"Q",color:"#2f6fd6",desc:"Punchy drum kick"},{slug:"snare",name:"Snare",key:"W",color:"#22dcff",desc:"Crisp studio snare"},{slug:"clap",name:"Clap",key:"E",color:"#e9c23a",desc:"Layered hand clap"},{slug:"hat",name:"Hi-Hat",key:"R",color:"#35a374",desc:"Metallic hi-hat"},{slug:"perc",name:"Perc",key:"A",color:"#7a48d6",desc:"Groove percussion hit"},{slug:"perc-2",name:"Perc 2",key:"S",color:"#d63fc0",desc:"Secondary percussion accent"},{slug:"shaker",name:"Shaker",key:"D",color:"#ff7a2e",desc:"Tight shaker hit"},{slug:"crash",name:"Crash",key:"F",color:"#ff5c63",desc:"Bright crash cymbal"}],pe=16,xe=new Map([[0,[0,3,6,9,10,14]],[1,[4,12]],[2,[2,11,13]],[3,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],[4,[0,6,9,14]],[5,[1,4,7,10,13]],[6,[0,2,4,6,8,10,12,14]],[7,[0]]]),at=new Map([[0,[0,3,6,10]],[1,[4,12]],[2,[12,15]],[3,[0,2,4,6,8,10,12,14]],[4,[7,9]],[5,[14]],[6,[1,5,9,13]],[7,[0,8]]]);function it(e){const t=_.map(()=>Array(pe).fill(!1));xe.forEach((h,y)=>h.forEach(f=>t[y][f]=!0));const a=_.map(()=>({pitch:1,filter:16e3}));e.innerHTML=`
    <section id="pad-playground" class="section-block pg-section" aria-labelledby="pg-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Interactive Lab // 16-Step Sequencer",id:"Lab Interaktif // Sequencer 16-Step"})}</span>
          <h2 id="pg-title" class="section-title">
            <strong>Pad</strong> Playground
          </h2>
          <p class="section-lead">
            ${i({en:"Play the custom 8-pad Drum & Percussion kit (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) with keys Q W E R / A S D F. Drag vertically on a pad to shift pitch, horizontally to sweep the low-pass filter, build a 16-step beat, or hit Explode.",id:"Mainkan 8 sampel Drum & Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) dengan tombol Q W E R / A S D F. Seret vertikal di pad untuk ubah pitch, horizontal untuk filter low-pass, susun pola 16-step, atau tekan Explode."})}
          </p>
        </div>

        <div class="pg-shell reveal">
          <div class="pg-topbar">
            <div class="pg-transport">
              <button type="button" class="btn-primary pg-play-btn" id="pg-play">
                ${i({en:"Play Pattern",id:"Putar Pola"})}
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
              <button type="button" class="btn-ghost" data-pg-preset="clear">${i({en:"Clear",id:"Bersihkan"})}</button>
              <button type="button" class="btn-ghost pg-explode-btn" id="pg-explode" data-magnetic>
                ${i({en:"Explode 3D",id:"Explode 3D"})}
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
              ${_.map((h,y)=>`
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${y}"
                  data-cursor="pad"
                  style="--pc:${h.color}"
                  aria-label="${h.name} pad (key ${h.key}). ${h.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${h.key}</span>
                  <strong>${h.name}</strong>
                  <small class="pg-readout" id="pg-read-${y}">1.00× · 16kHz</small>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${_.map((h,y)=>`
                <div class="pg-seq-row" style="--pc:${h.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${y}">${h.name}</button>
                  <div class="pg-steps">
                    ${Array.from({length:pe},(f,A)=>{const B=t[y][A];return`<button type="button" class="pg-step ${A%4===0?"is-beat":""} ${B?"is-on":""}" data-row="${y}" data-step="${A}" aria-pressed="${B}" aria-label="${h.name} step ${A+1}"></button>`}).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <p class="sr-only">${i({en:"Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.",id:"Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah."})}</p>
        </div>
      </div>
    </section>
  `;const s=e.querySelector("#pg-pads"),n=Array.from(e.querySelectorAll("[data-pg-pad]")),o=e.querySelector("#pg-play"),l=e.querySelector("#pg-bpm"),p=e.querySelector("#pg-bpm-out"),d=e.querySelector("#pg-explode"),u=Array.from(e.querySelectorAll(".pg-step")),v=e.querySelector("#pg-wave"),S=e.querySelector("#pg-fft"),k=h=>{const y=_[h],f=a[h];M.triggerSample(`/evostudio-assets/audio/playground/${y.slug}`,f.pitch,f.filter,.85);const A=n[h];A&&(A.classList.add("is-hit"),setTimeout(()=>A.classList.remove("is-hit"),160))};n.forEach((h,y)=>{let f=!1,A=0,B=0,T=1,z=16e3;h.addEventListener("pointerdown",O=>{f=!0,A=O.clientX,B=O.clientY,T=a[y].pitch,z=a[y].filter,h.setPointerCapture(O.pointerId),k(y)}),h.addEventListener("pointermove",O=>{if(!f)return;const V=B-O.clientY,Z=O.clientX-A;if(Math.abs(V)<4&&Math.abs(Z)<4)return;const X=Math.max(.5,Math.min(2,T+V/140)),U=Math.max(300,Math.min(2e4,z+Z*120));a[y]={pitch:X,filter:U};const J=e.querySelector(`#pg-read-${y}`);if(J){const se=U>=1e3?`${(U/1e3).toFixed(1)}kHz`:`${Math.round(U)}Hz`;J.textContent=`${X.toFixed(2)}× · ${se}`}}),h.addEventListener("pointerup",()=>{f=!1})});const c={q:0,w:1,e:2,r:3,a:4,s:5,d:6,f:7};document.addEventListener("keydown",h=>{if(h.ctrlKey||h.metaKey||h.altKey||h.repeat)return;const y=h.target?.tagName;if(y==="INPUT"||y==="TEXTAREA"||y==="SELECT")return;const f=c[h.key.toLowerCase()];f!=null&&k(f)});const g=()=>{u.forEach(h=>{const y=Number(h.dataset.row),f=Number(h.dataset.step),A=t[y][f];h.classList.toggle("is-on",A),h.setAttribute("aria-pressed",String(A))})};u.forEach(h=>{h.addEventListener("click",()=>{const y=Number(h.dataset.row),f=Number(h.dataset.step);t[y][f]=!t[y][f],g(),t[y][f]&&k(y)})}),e.querySelectorAll("[data-pg-audition]").forEach(h=>h.addEventListener("click",()=>k(Number(h.dataset.pgAudition)))),e.querySelectorAll("[data-pg-preset]").forEach(h=>{h.addEventListener("click",()=>{const y=h.dataset.pgPreset;t.forEach(f=>f.fill(!1)),y==="pulse"?xe.forEach((f,A)=>f.forEach(B=>t[A][B]=!0)):y==="drop"&&at.forEach((f,A)=>f.forEach(B=>t[A][B]=!0)),g()})});let m=0,b=-1,E=112,r=!1;const w=()=>{r=!1,window.clearInterval(m),b=-1,u.forEach(h=>h.classList.remove("is-now")),o&&(o.innerHTML=i({en:"Play Pattern",id:"Putar Pola"}))},$=()=>{r=!0;const h=60/E/4*1e3;window.clearInterval(m);const y=()=>{b=(b+1)%pe,u.forEach(f=>f.classList.toggle("is-now",Number(f.dataset.step)===b)),_.forEach((f,A)=>{t[A][b]&&k(A)})};y(),m=window.setInterval(y,h),o&&(o.innerHTML=i({en:"Stop Pattern",id:"Hentikan Pola"}))};o?.addEventListener("click",()=>r?w():$()),l?.addEventListener("input",()=>{E=Number(l.value),p&&(p.textContent=String(E)),r&&$()});let L=!1;d?.addEventListener("click",()=>{L=!L,s?.classList.toggle("is-exploded",L),d&&(d.innerHTML=i(L?{en:"Reassemble",id:"Satukan Kembali"}:{en:"Explode 3D",id:"Explode 3D"})),H()||n.forEach((h,y)=>{if(!L)h.style.transform="";else{const f=(y%4-1.5)*34,A=(Math.floor(y/4)-.5)*44,B=60+y%3*45,T=(Math.floor(y/4)-.5)*-28,z=(y%4-1.5)*18;h.style.transform=`perspective(900px) translate3d(${f}px, ${A}px, ${B}px) rotateX(${T}deg) rotateY(${z}deg)`}})});const P=v?.getContext("2d"),x=S?.getContext("2d"),C=new Uint8Array(512),F=new Uint8Array(256),q=()=>{const h=M.analyser;if(P&&v){const y=v.width,f=v.height;if(P.clearRect(0,0,y,f),P.strokeStyle="#3fc8ff",P.lineWidth=2,P.beginPath(),h){h.getByteTimeDomainData(C);for(let A=0;A<C.length;A++){const B=A/(C.length-1)*y,T=C[A]/255*f;A===0?P.moveTo(B,T):P.lineTo(B,T)}}else P.moveTo(0,f/2),P.lineTo(y,f/2);P.stroke()}if(x&&S){const y=S.width,f=S.height;x.clearRect(0,0,y,f);const A=48,B=y/A-2;h&&h.getByteFrequencyData(F);for(let T=0;T<A;T++){const z=h?F[T*2]/255:.03,O=Math.max(3,z*f),V=x.createLinearGradient(0,f,0,0);V.addColorStop(0,"#1d5fd6"),V.addColorStop(.65,"#3fc8ff"),V.addColorStop(1,"#74e6ff"),x.fillStyle=V,x.fillRect(T*(B+2),f-O,B,O)}}H()||requestAnimationFrame(q)};q()}const me=[{name:"Vocals",color:"#FF4F93"},{name:"Backing",color:"#D44BE0"},{name:"Drums",color:"#3B8CFF"},{name:"Bass",color:"#2FB57C"},{name:"Guitar",color:"#FF7A2E"},{name:"Piano",color:"#E6B422"},{name:"Other",color:"#22C4C4"}];function st(e){const t=Array(me.length).fill(0);let a=0,s=0;e.innerHTML=`
    <section id="metering" class="section-block meter-section grid-bg" aria-labelledby="meter-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Real-Time Telemetry // Zero Fake Data",id:"Telemetri Real-Time // Tanpa Data Palsu"})}</span>
          <h2 id="meter-title" class="section-title">
            ${i({en:"Live Console",id:"Konsol"})} <strong>Metering</strong>
          </h2>
          <p class="section-lead">
            ${i({en:"Every LED meter bar and peak-hold line below reads real-time audio levels straight from Blue Moonlite’s 7 stems and stereo AnalyserNode — zero random animation.",id:"Setiap bar meter LED dan garis peak-hold di bawah membaca level audio asli langsung dari 7 stem Blue Moonlite dan AnalyserNode stereo — nol animasi acak."})}
          </p>
        </div>

        <div class="meter-console reveal">
          <div class="meter-head">
            <button type="button" class="btn-primary" id="meter-play">
              ${i({en:"Play / Stop Blue Moonlite",id:"Putar / Hentikan Blue Moonlite"})}
            </button>
            <div class="meter-master-gain">
              <label for="meter-master-fader">MASTER</label>
              <input type="range" id="meter-master-fader" min="0" max="125" value="88" data-cursor="slider" />
              <output id="meter-master-db">0.0 dB</output>
            </div>
          </div>

          <div class="meter-strips">
            ${me.map((d,u)=>`
              <div class="mc-strip" style="--mc:${d.color}">
                <div class="mc-meter-well" aria-hidden="true">
                  <div class="mc-led-bar" id="mc-bar-${u}"></div>
                  <div class="mc-peak-hold" id="mc-hold-${u}"></div>
                </div>
                <div class="mc-readout" id="mc-db-${u}">-∞</div>
                <div class="mc-name">${d.name}</div>
                <div class="mc-btns">
                  <button type="button" data-mc-mute="${u}" aria-pressed="false">M</button>
                  <button type="button" data-mc-solo="${u}" aria-pressed="false">S</button>
                </div>
              </div>
            `).join("")}

            <div class="mc-strip is-master">
              <div class="mc-meter-stereo" aria-hidden="true">
                <div class="mc-meter-well">
                  <div class="mc-led-bar" id="mc-bar-l"></div>
                  <div class="mc-peak-hold" id="mc-hold-l"></div>
                </div>
                <div class="mc-meter-well">
                  <div class="mc-led-bar" id="mc-bar-r"></div>
                  <div class="mc-peak-hold" id="mc-hold-r"></div>
                </div>
              </div>
              <div class="mc-readout" id="mc-db-master">-∞</div>
              <div class="mc-name">MAIN L/R</div>
              <div class="mc-btns">
                <button type="button" id="mc-master-mute" aria-pressed="false">M</button>
              </div>
            </div>
          </div>
          <p class="sr-only">${i({en:"Real-time stereo and 7-stem peak meters driven directly by Blue Moonlite audio playback.",id:"Meter puncak stereo dan 7-stem real-time yang digerakkan langsung oleh audio Blue Moonlite."})}</p>
        </div>
      </div>
    </section>
  `,e.querySelector("#meter-play")?.addEventListener("click",()=>M.toggleSong()),e.querySelectorAll("[data-mc-mute]").forEach(d=>d.addEventListener("click",()=>M.toggleMute(Number(d.dataset.mcMute)))),e.querySelectorAll("[data-mc-solo]").forEach(d=>d.addEventListener("click",()=>M.toggleSolo(Number(d.dataset.mcSolo)))),e.querySelector("#mc-master-mute")?.addEventListener("click",()=>M.toggleMasterMute());const n=e.querySelector("#meter-master-fader"),o=e.querySelector("#meter-master-db");n?.addEventListener("input",()=>{const d=Number(n.value)/100;M.setMasterGain(d),o&&(o.textContent=d<=.005?"-∞ dB":`${(20*Math.log10(d)).toFixed(1)} dB`)});const l=d=>d<.002?"-∞":`${(20*Math.log10(d)).toFixed(1)}`,p=()=>{const d=M.snapshot(),u=M.getStereoPeaks();for(let E=0;E<me.length;E++){const r=M.isAudible(E),w=d.playing&&r?Math.min(1,d.levels[E]||0):0,$=Math.pow(w,.55);t[E]=$>=t[E]?$:Math.max(0,t[E]-.008);const L=e.querySelector(`#mc-bar-${E}`),P=e.querySelector(`#mc-hold-${E}`),x=e.querySelector(`#mc-db-${E}`);L&&(L.style.transform=`scaleY(${Math.max(.015,$).toFixed(3)})`),P&&(P.style.bottom=`${(t[E]*100).toFixed(1)}%`),x&&(x.textContent=d.playing&&r?l(w):"-∞");const C=e.querySelector(`[data-mc-mute="${E}"]`),F=e.querySelector(`[data-mc-solo="${E}"]`);C?.setAttribute("aria-pressed",String(d.mute[E])),F?.setAttribute("aria-pressed",String(d.solo[E]))}const v=Math.pow(u.left,.55),S=Math.pow(u.right,.55);a=v>=a?v:Math.max(0,a-.008),s=S>=s?S:Math.max(0,s-.008);const k=e.querySelector("#mc-bar-l"),c=e.querySelector("#mc-bar-r"),g=e.querySelector("#mc-hold-l"),m=e.querySelector("#mc-hold-r"),b=e.querySelector("#mc-db-master");k&&(k.style.transform=`scaleY(${Math.max(.015,v).toFixed(3)})`),c&&(c.style.transform=`scaleY(${Math.max(.015,S).toFixed(3)})`),g&&(g.style.bottom=`${(a*100).toFixed(1)}%`),m&&(m.style.bottom=`${(s*100).toFixed(1)}%`),b&&(b.textContent=l(Math.max(u.left,u.right))),e.querySelector("#mc-master-mute")?.setAttribute("aria-pressed",String(M.getMasterMuted())),requestAnimationFrame(p)};p()}const le=[{id:"evo-blue",label:"Evo Blue",swatch:"#2d7bff",bg:"#10151e",desc:{en:"Signature electric blue studio look — balanced contrast for long mixing sessions.",id:"Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang."}},{id:"dark-neon",label:"Dark Neon",swatch:"#22dcff",bg:"#010304",desc:{en:"Deep OLED black with cyan/neon glow accents engineered for dim live stages.",id:"Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap."}},{id:"teal-orange",label:"Teal Orange",swatch:"#ffad56",bg:"#242424",desc:{en:"Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.",id:"Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning."}}],nt=[{id:"session",label:{en:"Session View",id:"Session View"}},{id:"mixer",label:{en:"Mixer Console",id:"Konsol Mixer"}},{id:"show",label:{en:"Show Page",id:"Show Page"}}];function ot(e){let t="evo-blue",a="session";e.innerHTML=`
    <section id="themes" class="section-block themes-section" aria-labelledby="themes-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Visual Identity // Instant Switch",id:"Identitas Visual // Ganti Instan"})}</span>
          <h2 id="themes-title" class="section-title">
            ${i({en:"Three Themes.",id:"Tiga Tema."})} <strong>${i({en:"Same Engine.",id:"Mesin Sama."})}</strong>
          </h2>
          <p class="section-lead">
            ${i({en:"Switch Evo Studio live without restarting: Evo Blue, Dark Neon, and Teal Orange. Every image below is the exact same screen captured in all three native themes.",id:"Ganti tema Evo Studio langsung tanpa restart: Evo Blue, Dark Neon, dan Teal Orange. Setiap gambar di bawah adalah layar yang persis sama dalam ketiga tema asli."})}
          </p>
        </div>

        <div class="theme-controls reveal">
          <div class="theme-toggles" role="tablist" aria-label="Interface theme">
            ${le.map((v,S)=>`
              <button
                type="button"
                role="tab"
                class="theme-btn ${S===0?"is-active":""}"
                aria-selected="${S===0}"
                data-theme-id="${v.id}"
                style="--tc:${v.swatch}; --tb:${v.bg}"
              >
                <span class="t-swatch" aria-hidden="true"></span>
                <span>${v.label}</span>
              </button>
            `).join("")}
          </div>

          <div class="view-toggles" role="group" aria-label="Screen view">
            ${nt.map((v,S)=>`
              <button type="button" class="view-btn ${S===0?"is-active":""}" data-view-id="${v.id}">
                ${i(v.label)}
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
        <p class="stage-caption" id="theme-desc">${i(le[0].desc)}</p>
      </div>
    </section>
  `;const s=e.querySelector("#theme-img-a"),n=e.querySelector("#theme-img-b"),o=e.querySelector("#theme-badge"),l=e.querySelector("#theme-desc"),p=e.querySelector("#theme-stage");let d=!0;const u=()=>{const v=le.find(g=>g.id===t)||le[0],S=`/evostudio-assets/captures/${a}-${t}.webp`,k=d?n:s,c=d?s:n;!k||!c||(k.src=S,k.alt=`Evo Studio ${a} in ${v.label} theme`,k.classList.add("is-morphing"),k.onload=()=>{k.classList.add("is-visible"),c.classList.remove("is-visible"),setTimeout(()=>k.classList.remove("is-morphing"),550)},k.complete&&(k.classList.add("is-visible"),c.classList.remove("is-visible"),setTimeout(()=>k.classList.remove("is-morphing"),550)),d=!d,o&&(o.textContent=`${v.label.toUpperCase()} // ${a.toUpperCase()}`),l&&(l.innerHTML=i(v.desc)),p&&(p.style.borderColor=`${v.swatch}77`))};e.querySelectorAll("[data-theme-id]").forEach(v=>{v.addEventListener("click",()=>{t=v.dataset.themeId||"evo-blue",e.querySelectorAll("[data-theme-id]").forEach(S=>{const k=S===v;S.classList.toggle("is-active",k),S.setAttribute("aria-selected",String(k))}),u()})}),e.querySelectorAll("[data-view-id]").forEach(v=>{v.addEventListener("click",()=>{a=v.dataset.viewId||"session",e.querySelectorAll("[data-view-id]").forEach(S=>S.classList.toggle("is-active",S===v)),u()})})}function rt(e){e.innerHTML=`
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${i({en:"Motion Showcase // 3 Moments",id:"Momen Gerak // 3 Adegan"})}</span>
          <h2 id="moments-title" class="section-title">
            ${i({en:"Precision in",id:"Presisi dalam"})} <strong>${i({en:"Motion",id:"Gerak"})}</strong>
          </h2>
          <p class="section-lead">
            ${i({en:"Three curated cinematic interactions built strictly with CSS/SVG transforms over real Evo Studio captures — zero re-rendered UI.",id:"Tiga interaksi sinematik pilihan yang dibuat murni dengan transformasi CSS/SVG di atas tangkapan asli Evo Studio — nol UI palsu."})}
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
            <h3>01 // ${i({en:"Playhead Sweep",id:"Sapuan Playhead"})}</h3>
            <p>${i({en:"Watch the timeline playhead glide smoothly across real clips as each lane illuminates in sequence.",id:"Lihat playhead menyapu mulus melintasi klip asli sementara tiap lajur menyala berurutan."})}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console zoom into plugin" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-eq.webp" alt="Evo-EQ full plugin reveal" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${i({en:"Zoom to Plugin",id:"Zoom ke Plugin"})}
              </button>
            </div>
            <h3>02 // ${i({en:"Insert → Plugin Reveal",id:"Insert → Panel Plugin"})}</h3>
            <p>${i({en:"Click to dolly straight into the mixer insert rack and reveal the full-size Evo-EQ processor panel.",id:"Klik untuk zoom masuk ke rak insert mixer dan menampilkan panel penuh Evo-EQ."})}</p>
          </article>

          <!-- Moment 3: Live Stage Glitch Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View glitch transition" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${i({en:"Enter Stage Mode",id:"Masuk Mode Panggung"})}
              </button>
            </div>
            <h3>03 // ${i({en:"Stage Cue Glitch",id:"Transisi Glitch Panggung"})}</h3>
            <p>${i({en:"Crisp chromatic-shift cue transition when leaping from studio arrangement into Performance View.",id:"Transisi kilat kromatik saat berpindah dari aransemen studio ke Performance View."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#moment-zoom"),a=e.querySelector("#mz-trigger");a?.addEventListener("click",()=>{const o=t?.classList.toggle("is-zoomed");a.innerHTML=i(o?{en:"Back to Mixer",id:"Kembali ke Mixer"}:{en:"Zoom to Plugin",id:"Zoom ke Plugin"})});const s=e.querySelector("#moment-glitch");e.querySelector("#mg-trigger")?.addEventListener("click",()=>{s&&(s.classList.remove("is-glitching"),s.offsetWidth,s.classList.add("is-glitching"),setTimeout(()=>s.classList.remove("is-glitching"),700))})}function lt(e){e.innerHTML=`
    <section id="cta" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${i({en:"Release Distribution",id:"Distribusi Rilis"})}</span>
        <h2 id="cta-title" class="section-title">
          ${i({en:"Ready to enter Evo Studio?",id:"Siap masuk ke Evo Studio?"})}
        </h2>
        <p class="section-lead cta-lead">
          ${i({en:"Download Evo Studio v.1 directly for Windows 10/11 (64-bit) or macOS Apple Silicon (M-series) — streamed straight from our server with zero intermediate scan pages.",id:"Unduh langsung Evo Studio v.1 untuk Windows 10/11 (64-bit) atau macOS Apple Silicon (seri M) — dialirkan langsung dari server kami tanpa halaman perantara."})}
        </p>

        <div class="cta-platforms">
          <a href="/dl/windows" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">Windows</span>
            <span class="platform-meta">${i({en:"Windows 10/11 (64-bit) · .zip",id:"Windows 10/11 (64-bit) · .zip"})}</span>
            <span class="platform-status is-ready">${i({en:"Direct Download →",id:"Unduh Langsung →"})}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">macOS</span>
            <span class="platform-meta">${i({en:"Apple Silicon (M-series) · .dmg",id:"Apple Silicon (seri M) · .dmg"})}</span>
            <span class="platform-status is-ready">${i({en:"Direct Download →",id:"Unduh Langsung →"})}</span>
          </a>
        </div>

        <div class="cta-download-row">
          <a href="/dl/windows" class="btn-primary cta-magnetic" data-magnetic data-magnetic-strength="12">
            ${i({en:"Download for Windows",id:"Unduh untuk Windows"})}
          </a>
          <a href="/dl/mac" class="btn-ghost cta-magnetic" data-magnetic data-magnetic-strength="12">
            ${i({en:"Download for macOS",id:"Unduh untuk macOS"})}
          </a>
        </div>
        <p class="cta-note" id="cta-note" role="status" aria-live="polite">
          ${i({en:"Downloads stream directly via /dl/windows and /dl/mac.",id:"Unduhan dialirkan langsung melalui /dl/windows dan /dl/mac."})}
        </p>
      </div>

      <footer class="site-footer container">
        <div class="footer-brand">
          <img src="/logo-disc.webp" alt="Evolution Digital Studio" width="32" height="32" loading="lazy" />
          <span>© 2026 Evolution Digital Studio</span>
        </div>
        <div class="footer-links">
          <a href="/">${i({en:"All Evo Apps",id:"Semua Aplikasi Evo"})}</a>
          <a href="#features">${i({en:"Features",id:"Fitur"})}</a>
          <a href="#plugins">${i({en:"EvoFX Suite",id:"Suite EvoFX"})}</a>
          <a href="#intro">${i({en:"Back to top",id:"Kembali ke atas"})}</a>
        </div>
      </footer>
    </section>
  `}function dt(e){e.innerHTML=`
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
        <a href="#live-console">${i({en:"Console",id:"Konsol"})}</a>
        <a href="#features">${i({en:"Features",id:"Fitur"})}</a>
        <a href="#midi-deep">MIDI</a>
        <a href="#evocorrector">Corrector</a>
        <a href="#mixer-routing">Routing</a>
        <a href="#plugins">EvoFX</a>
        <a href="#themes">${i({en:"Themes",id:"Tema"})}</a>
      </nav>
      <span class="mb-status" id="mb-status">${i({en:"Looping",id:"Loop"})}</span>
    </aside>
  `;const t=e.querySelector("#mb-play"),a=e.querySelector("#mb-pos"),s=e.querySelector("#mb-prog"),n=e.querySelector("#mb-status");t?.addEventListener("click",()=>M.toggleSong()),M.onChange(o=>{t?.setAttribute("aria-pressed",String(o.playing)),t?.classList.toggle("is-playing",o.playing||o.loading);const l=Math.floor(o.beat/4)+1,p=Math.floor(o.beat)%4;a&&(a.textContent=`${l}.${p+1}`),s&&(s.style.width=`${o.beat%j/j*100}%`),n&&(n.innerHTML=o.playing?i({en:"Playing · Loop",id:"Putar · Loop"}):o.loading?i({en:"Loading…",id:"Memuat…"}):i({en:"Paused",id:"Berhenti"}))})}function R(e,t){const a=document.getElementById(e);a&&t(a)}R("mount-intro",ze);R("mount-hero3d",je);R("mount-console",Ue);R("mount-features",Ke);R("mount-midi",Qe);R("mount-score",Ye);R("mount-corrector",_e);R("mount-stems",Ze);R("mount-routing",Je);R("mount-plugins",tt);R("mount-pads",it);R("mount-metering",st);R("mount-themes",ot);R("mount-moments",rt);R("mount-cta",lt);R("mount-bottom-bar",dt);const Ae=document.getElementById("global-sound-btn"),Pe=document.getElementById("global-sound-lbl");Ae?.addEventListener("click",()=>{M.toggleSound()});M.onChange(e=>{const t=e.playing&&!M.getMasterMuted();Ae?.setAttribute("aria-pressed",String(t)),Pe&&(Pe.textContent=t?"Sound On":e.loading?"Loading":"Sound Off")});Re();De();qe();Oe();Ve();M.startAutoplay();
