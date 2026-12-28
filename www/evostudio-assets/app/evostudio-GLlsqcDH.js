(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&i(l)}).observe(document,{childList:!0,subtree:!0});function a(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(s){if(s.ep)return;s.ep=!0;const o=a(s);fetch(s.href,o)}})();const z=7,oe=[0,16,24,48,56],be=["Intro","Verse","Chorus","Bridge","Outro"],ye=112,G=80;class Te{ctx=null;worklet=null;masterGain=null;masterAnalyser=null;analyserL=null;analyserR=null;pendingSong=null;loadedPads=new Map;standaloneBuffers=new Map;loadingStandalone=new Map;version=0;soundEnabled=!0;wasPlayingBeforeHide=!1;listeners=new Set;gestureAttached=!1;state={playing:!1,loading:!1,stopped:!1,autoplayBlocked:!1,beat:0,bpm:ye,key:0,section:0,queued:null,levels:Array(z).fill(0),pads:Array(8).fill(0),mute:Array(z).fill(!1),solo:Array(z).fill(!1),error:null};masterLevel=.88;masterMuted=!1;constructor(){document.addEventListener("visibilitychange",()=>{document.hidden?(this.state.playing&&!this.state.stopped&&(this.wasPlayingBeforeHide=!0),this.ctx&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})):this.wasPlayingBeforeHide&&!this.state.stopped&&this.soundEnabled&&(this.wasPlayingBeforeHide=!1,this.ctx?.resume().catch(()=>{}))})}onChange(t){return this.listeners.add(t),t(this.snapshot()),()=>this.listeners.delete(t)}snapshot(){return{...this.state,levels:this.state.levels.slice(),pads:this.state.pads.slice(),mute:this.state.mute.slice(),solo:this.state.solo.slice()}}emit(){const t=this.snapshot();this.listeners.forEach(a=>a(t))}get isSoundEnabled(){return this.soundEnabled&&!this.masterMuted}get isSongPlaying(){return this.state.playing}get analyser(){return this.masterAnalyser}get context(){return this.ctx}getMasterGain(){return this.masterLevel}getMasterMuted(){return this.masterMuted}isAudible(t){const a=this.state.solo.some(Boolean);return!this.state.mute[t]&&(!a||this.state.solo[t])}ensureContext(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;this.ctx=new t({sampleRate:44100}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;const a=this.ctx.createDynamicsCompressor();a.threshold.value=-2,a.knee.value=0,a.ratio.value=16,a.attack.value=.002,a.release.value=.12,this.masterAnalyser=this.ctx.createAnalyser(),this.masterAnalyser.fftSize=1024,this.masterAnalyser.smoothingTimeConstant=.78;const i=this.ctx.createChannelSplitter(2);this.analyserL=this.ctx.createAnalyser(),this.analyserR=this.ctx.createAnalyser(),this.analyserL.fftSize=512,this.analyserR.fftSize=512,this.masterGain.connect(a),a.connect(this.masterAnalyser),this.masterAnalyser.connect(i),i.connect(this.analyserL,0),i.connect(this.analyserR,1),this.masterAnalyser.connect(this.ctx.destination)}return this.ctx}applyMasterGain(){if(!this.ctx||!this.masterGain)return;const t=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;this.masterGain.gain.setTargetAtTime(t,this.ctx.currentTime,.02)}applyMix(){const t=Array.from({length:z},(a,i)=>this.isAudible(i)?1:0);this.worklet?.port.postMessage({mix:t,bpm:this.state.bpm,key:this.state.key})}async decodeMoon(t){const a=this.ensureContext(),i=await fetch(`/moon/${t}.mp3?grid=2`);if(!i.ok)throw new Error(`Audio ${i.status}`);const s=await a.decodeAudioData(await i.arrayBuffer()),o=s.getChannelData(0),l=s.numberOfChannels>1?s.getChannelData(1):o.slice();return[o,l]}preloadPad(t){if(!this.worklet)return Promise.resolve();if(!this.loadedPads.has(t)){const a=this.decodeMoon(t+7).then(i=>{this.worklet?.port.postMessage({index:t,sample:i},i.map(s=>s.buffer))}).catch(i=>{throw this.loadedPads.delete(t),i});this.loadedPads.set(t,a)}return this.loadedPads.get(t)}async loadWorkletSong(){const t=this.ensureContext(),[,a]=await Promise.all([t.audioWorklet.addModule("/moon/player.js?v=2"),Promise.all(Array.from({length:z},(s,o)=>this.decodeMoon(o)))]),i=new AudioWorkletNode(t,"moon-player",{outputChannelCount:[2]});i.port.onmessage=({data:s})=>{if(this.state.playing){this.state.beat=s.beat??0;let o=0;for(let l=oe.length-1;l>=0;l--)if(this.state.beat>=oe[l]){o=l;break}this.state.section=o,this.state.queued=s.jump==null?null:oe.indexOf(s.jump),s.levels&&typeof s.levels.length=="number"&&(this.state.levels=Array.from(s.levels).slice(0,z))}Array.isArray(s.pads)&&(this.state.pads=s.pads.slice(0,8)),this.emit()},i.connect(this.masterGain),this.worklet=i,i.port.postMessage({tracks:a},a.flat().map(s=>s.buffer));for(let s=0;s<8;s++)this.preloadPad(s).catch(()=>{})}async play(t=0,a=!1){const i=++this.version;this.state.stopped=!1,this.state.error=null,this.soundEnabled=!0,this.masterMuted=!1;try{const s=this.ensureContext();this.applyMasterGain();const o=s.resume().catch(()=>{});if(a&&s.state==="suspended"){if(await Promise.race([o,new Promise(l=>setTimeout(l,120))]),s.state==="suspended"){this.state.autoplayBlocked=!0,this.state.loading=!1,this.emit(),this.attachFirstGestureAutoplay();return}}else await o;if(i!==this.version||(this.state.autoplayBlocked=!1,this.state.loading=!0,this.emit(),await(this.pendingSong??=this.loadWorkletSong()),i!==this.version))return;this.applyMix(),this.worklet?.port.postMessage({start:t}),this.state.playing=!0,this.state.loading=!1,this.emit()}catch(s){if(i!==this.version)return;this.pendingSong=null,this.state.loading=!1,this.state.playing=!1,this.state.error=s instanceof Error?s.message:"Audio failed to load",this.emit()}}stop(){this.version++,this.state.stopped=!0,this.state.loading=!1,this.state.playing=!1,this.state.autoplayBlocked=!1,this.state.beat=0,this.state.section=0,this.state.queued=null,this.state.levels=Array(z).fill(0),this.state.pads=Array(8).fill(0),this.wasPlayingBeforeHide=!1,this.worklet?.port.postMessage({stop:!0}),this.emit()}toggleSong(){this.state.playing||this.state.loading?this.stop():this.play(this.state.beat>0?this.state.beat:0,!1)}toggleSound(){return this.state.playing?(this.stop(),!1):(this.play(0,!1),!0)}seekBeat(t){const a=Math.max(0,Math.min(G-.1,t));this.state.playing&&this.worklet?this.worklet.port.postMessage({start:a}):this.play(a,!1)}cueSection(t){const a=oe[t];a!=null&&(this.state.playing&&this.worklet?this.worklet.port.postMessage({jump:a}):this.play(a,!1))}setBpm(t){this.state.bpm=Math.max(80,Math.min(148,Math.round(t))),this.applyMix(),this.emit()}setKey(t){this.state.key=Math.max(-7,Math.min(7,Math.round(t))),this.applyMix(),this.emit()}toggleMute(t){t<0||t>=z||(this.state.mute[t]=!this.state.mute[t],this.applyMix(),this.emit())}toggleSolo(t){t<0||t>=z||(this.state.solo[t]=!this.state.solo[t],this.applyMix(),this.emit())}resetMix(){this.state.bpm=ye,this.state.key=0,this.state.mute.fill(!1),this.state.solo.fill(!1),this.applyMix(),this.emit()}async triggerLivePad(t){if(t<0||t>=8)return;const a=this.version;try{const i=this.ensureContext();this.applyMasterGain(),await i.resume(),!this.state.playing&&!this.state.stopped&&!this.state.loading?await this.play(0,!1):this.pendingSong||await(this.pendingSong=this.loadWorkletSong()),await this.preloadPad(t),(a===this.version||this.state.playing)&&this.worklet?.port.postMessage({pad:t})}catch{this.state.error="Pad failed to load",this.emit()}}setMasterGain(t){this.masterLevel=Math.max(0,Math.min(1.25,t)),this.applyMasterGain(),this.emit()}toggleMasterMute(){this.masterMuted=!this.masterMuted,this.applyMasterGain(),this.emit()}getStereoPeaks(){const t=a=>{if(!a)return 0;const i=new Float32Array(a.fftSize);a.getFloatTimeDomainData(i);let s=0;for(let o=0;o<i.length;o++){const l=Math.abs(i[o]);l>s&&(s=l)}return Math.min(1,s)};return{left:t(this.analyserL),right:t(this.analyserR)}}async loadSample(t){if(this.standaloneBuffers.has(t))return this.standaloneBuffers.get(t);if(this.loadingStandalone.has(t))return this.loadingStandalone.get(t);const a=(async()=>{try{const i=this.ensureContext(),o=document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"')?".ogg":".mp3";let l=await fetch(`${t}${o}`);if(l.ok||(l=await fetch(`${t}.mp3`)),!l.ok)return null;const p=await i.decodeAudioData(await l.arrayBuffer());return this.standaloneBuffers.set(t,p),p}catch{return null}finally{this.loadingStandalone.delete(t)}})();return this.loadingStandalone.set(t,a),a}async triggerSample(t,a=1,i=18e3,s=.85){this.soundEnabled=!0;const o=this.ensureContext();this.applyMasterGain(),o.state==="suspended"&&await o.resume().catch(()=>{});const l=await this.loadSample(t);if(!l||!this.masterGain)return;const p=o.createBufferSource();p.buffer=l,p.playbackRate.value=Math.max(.5,Math.min(2,a));const d=o.createBiquadFilter();d.type="lowpass",d.frequency.value=Math.max(220,Math.min(2e4,i)),d.Q.value=1.25;const u=o.createGain();u.gain.value=s,p.connect(d),d.connect(u),u.connect(this.masterGain),p.start()}playEasterEggChime(){if(!this.soundEnabled||this.masterMuted)return;const t=this.ensureContext();if(t.state==="suspended"&&t.resume().catch(()=>{}),!this.masterGain)return;const a=t.currentTime;[261.63,329.63,392,523.25,659.25].forEach((i,s)=>{const o=t.createOscillator(),l=t.createGain();o.type="triangle",o.frequency.setValueAtTime(i,a+s*.06),l.gain.setValueAtTime(1e-4,a+s*.06),l.gain.exponentialRampToValueAtTime(.11,a+s*.06+.02),l.gain.exponentialRampToValueAtTime(1e-4,a+s*.06+1),o.connect(l),l.connect(this.masterGain),o.start(a+s*.06),o.stop(a+s*.06+1.05)})}attachFirstGestureAutoplay(){if(this.gestureAttached)return;this.gestureAttached=!0;const t=i=>{if(this.state.stopped||this.state.playing||this.state.loading){a();return}if(i.target?.closest("[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope")){a();return}i instanceof KeyboardEvent&&(i.ctrlKey||i.metaKey||i.altKey||/^[1-8]$/.test(i.key))||(a(),this.play(0,!1))},a=()=>{document.removeEventListener("pointerdown",t,!0),document.removeEventListener("keydown",t,!0),this.gestureAttached=!1};document.addEventListener("pointerdown",t,!0),document.addEventListener("keydown",t,!0)}startAutoplay(){this.play(0,!0)}}const M=new Te;function N(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function Ie(){const e=document.querySelectorAll(".reveal");if(N()){e.forEach(a=>a.classList.add("is-visible"));return}const t=new IntersectionObserver(a=>{for(const i of a)i.isIntersecting&&(i.target.classList.add("is-visible"),t.unobserve(i.target))},{threshold:.1,rootMargin:"0px 0px -40px 0px"});e.forEach(a=>t.observe(a))}function Re(){if(N()||!window.matchMedia("(pointer: fine)").matches)return;const e=document.createElement("div");e.className="evo-cursor",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);let t=-100,a=-100,i=-100,s=-100,o=0;const l=()=>{i+=(t-i)*.22,s+=(a-s)*.22,e.style.transform=`translate3d(${i}px, ${s}px, 0) translate(-50%, -50%)`,o=requestAnimationFrame(l)};window.addEventListener("pointermove",p=>{if(p.pointerType!=="mouse")return;t=p.clientX,a=p.clientY,e.classList.add("is-active");const d=p.target,u=!!d?.closest('[data-cursor="pad"]'),g=!!d?.closest('[data-cursor="slider"], input[type="range"]'),h=!!d?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');e.classList.toggle("is-pad",u),e.classList.toggle("is-slider",g&&!u),e.classList.toggle("is-hover",h&&!u&&!g)},{passive:!0}),document.addEventListener("pointerleave",()=>e.classList.remove("is-active")),o=requestAnimationFrame(l),window.addEventListener("beforeunload",()=>cancelAnimationFrame(o))}function De(){if(N()||!window.matchMedia("(pointer: fine)").matches)return;const e=a=>{a.dataset.magBound||(a.dataset.magBound="1",a.addEventListener("pointermove",i=>{if(i.pointerType!=="mouse")return;const s=a.getBoundingClientRect(),o=(i.clientX-(s.left+s.width/2))/(s.width/2),l=(i.clientY-(s.top+s.height/2))/(s.height/2),p=a.dataset.magneticStrength?Number(a.dataset.magneticStrength):9;a.style.transform=`translate3d(${(o*p).toFixed(2)}px, ${(l*p).toFixed(2)}px, 0)`}),a.addEventListener("pointerleave",()=>{a.style.transform=""}))};document.querySelectorAll("[data-magnetic]").forEach(e),new MutationObserver(()=>{document.querySelectorAll("[data-magnetic]").forEach(e)}).observe(document.body,{childList:!0,subtree:!0})}function qe(){if(N()||!window.matchMedia("(pointer: fine)").matches)return;const e=()=>document.querySelectorAll("[data-parallax]");window.addEventListener("pointermove",t=>{if(t.pointerType!=="mouse")return;const a=(t.clientX/window.innerWidth-.5)*2,i=(t.clientY/window.innerHeight-.5)*2;e().forEach(s=>{const o=Number(s.dataset.parallax||12);s.style.setProperty("--px",`${(a*o).toFixed(2)}px`),s.style.setProperty("--py",`${(i*o).toFixed(2)}px`)})},{passive:!0})}function Oe(){let e=0,t=0,a="";const i=()=>{M.playEasterEggChime();const s=document.getElementById("evo-easter-toast");s&&s.remove();const o=document.createElement("div");o.id="evo-easter-toast",o.className="easter-toast",o.setAttribute("role","status"),o.setAttribute("aria-live","polite"),o.innerHTML='<span class="easter-badge">EVO // ZERO-G</span><span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span><span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>',document.body.appendChild(o),N()||(document.body.classList.add("evo-zero-g"),setTimeout(()=>document.body.classList.remove("evo-zero-g"),2800)),setTimeout(()=>o.classList.add("is-leaving"),3600),setTimeout(()=>o.remove(),4200)};document.addEventListener("click",s=>{if(!s.target?.closest("[data-evo-logo]"))return;const l=Date.now();e=l-t<1500?e+1:1,t=l,e>=5&&(e=0,i())}),document.addEventListener("keydown",s=>{const o=s.target?.tagName;o==="INPUT"||o==="TEXTAREA"||o==="SELECT"||s.ctrlKey||s.metaKey||s.altKey||s.key.length===1&&(a=(a+s.key.toLowerCase()).slice(-3),a==="evo"&&(a="",i()))})}function n(e,t="span"){return`<${t} lang="en">${de(e.en)}</${t}><${t} lang="id">${de(e.id)}</${t}>`}function de(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ve(e){e.innerHTML=`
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
          ${n({en:"Professional Digital Audio Workstation & Live Show Engine by Evolution Digital Studio",id:"Digital Audio Workstation Profesional & Mesin Pertunjukan Live oleh Evolution Digital Studio"})}
        </p>
        <div class="intro-actions">
          <a href="#studio-hero" class="btn-primary" data-magnetic>
            ${n({en:"Enter Studio",id:"Masuk ke Studio"})}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </a>
          <a href="#features" class="btn-ghost" data-magnetic data-magnetic-strength="5">
            ${n({en:"Skip to Features",id:"Langsung ke Fitur"})}
          </a>
        </div>
      </div>
      <div class="intro-scroll-hint" aria-hidden="true">
        <span class="intro-line"></span>
        <span>SCROLL</span>
      </div>
    </section>
  `;const t=e.querySelector("#intro-waves"),a=e.querySelector("#intro");if(!t||!a)return;const i=t.getContext("2d");if(!i)return;const s=()=>{const c=Math.min(window.devicePixelRatio||1,2),k=a.getBoundingClientRect();t.width=Math.max(1,Math.floor(k.width*c)),t.height=Math.max(1,Math.floor(k.height*c)),t.style.width=`${k.width}px`,t.style.height=`${k.height}px`,i.setTransform(c,0,0,c,0,0)};s(),window.addEventListener("resize",s,{passive:!0});const o=N(),l=e.querySelector(".intro-logo-wrap"),p=(c,k)=>{const b=a.clientWidth,y=a.clientHeight,E=b/2,r=y*.43;i.clearRect(0,0,b,y);const w=i.createRadialGradient(E,r,8,E,r,Math.min(b,y)*.46);w.addColorStop(0,`rgba(45, 123, 255, ${(.22*k).toFixed(3)})`),w.addColorStop(.5,`rgba(20, 146, 200, ${(.06*k).toFixed(3)})`),w.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=w,i.fillRect(0,0,b,y);const $=9,L=140;for(let x=0;x<$;x++){const C=(x-($-1)/2)/(($-1)/2),F=(1-k*.72)*(y*.24)+18;i.beginPath();for(let f=0;f<=L;f++){const S=f/L,A=S*b,B=Math.abs(S-.5)*2,T=Math.sin(S*Math.PI),V=Math.sin(S*14+c*(1.5+x*.14)+C*2.1)*(16+Math.abs(C)*14)+Math.cos(S*27-c*1.1+x)*6,q=1-Math.exp(-Math.pow(B*3.1,2)),O=r+C*F*(.28+.72*q)+V*T*(.35+.65*(1-k*.45));f===0?i.moveTo(A,O):i.lineTo(A,O)}const D=205+C*24,m=(.14+(1-Math.abs(C))*.34)*(.35+.65*k);i.strokeStyle=`hsla(${D}, 95%, 64%, ${m.toFixed(3)})`,i.lineWidth=x===Math.floor($/2)?2.1:1.1,i.stroke()}const P=3;for(let x=0;x<P;x++){const F=92+x*26+Math.sin(c*1.2+x*1.4)*5+(1-k)*190;i.beginPath();const D=c*(.35-x*.1)+x*1.9;i.arc(E,r,Math.max(10,F),D,D+Math.PI*(1.15-x*.14)),i.strokeStyle=`rgba(106, 174, 255, ${((.36-x*.09)*k).toFixed(3)})`,i.lineWidth=x===0?1.8:1.1,i.stroke()}};if(o){p(.8,1),l?.classList.add("is-assembled");return}let d=0,u=!0;const g=performance.now();new IntersectionObserver(([c])=>{u=c.isIntersecting,u&&!d&&(d=requestAnimationFrame(v))},{threshold:.01}).observe(a);const v=c=>{if(!u){d=0;return}const k=(c-g)/1e3,b=Math.min(1,k/1.65),y=1-Math.pow(1-b,3);p(k,y),y>.55&&l?.classList.add("is-assembled"),d=requestAnimationFrame(v)};d=requestAnimationFrame(v)}const ze="modulepreload",Ne=function(e){return"/"+e},fe={},He=function(t,a,i){let s=Promise.resolve();if(a&&a.length>0){let l=function(u){return Promise.all(u.map(g=>Promise.resolve(g).then(h=>({status:"fulfilled",value:h}),h=>({status:"rejected",reason:h}))))};document.getElementsByTagName("link");const p=document.querySelector("meta[property=csp-nonce]"),d=p?.nonce||p?.getAttribute("nonce");s=l(a.map(u=>{if(u=Ne(u),u in fe)return;fe[u]=!0;const g=u.endsWith(".css"),h=g?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${u}"]${h}`))return;const v=document.createElement("link");if(v.rel=g?"stylesheet":ze,g||(v.as="script"),v.crossOrigin="",v.href=u,d&&v.setAttribute("nonce",d),document.head.appendChild(v),g)return new Promise((c,k)=>{v.addEventListener("load",c),v.addEventListener("error",()=>k(new Error(`Unable to preload CSS for ${u}`)))})}))}function o(l){const p=new Event("vite:preloadError",{cancelable:!0});if(p.payload=l,window.dispatchEvent(p),!p.defaultPrevented)throw l}return s.then(l=>{for(const p of l||[])p.status==="rejected"&&o(p.reason);return t().catch(o)})},ke="/evostudio-assets/captures/session-evo-blue.webp";function Ge(e){const t=window.innerWidth<900,a=N(),i=!t&&!a;e.innerHTML=`
    <section id="studio-hero" class="hero3d-section ${i?"is-3d":"is-static"}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${i?'<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>':""}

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
            <span class="eyebrow">${n({en:"Built for Studio & Stage",id:"Dibangun untuk Studio & Panggung"})}</span>
            <h2 id="hero3d-title" class="hero3d-title">
              ${n({en:"One engine. From first note to live spotlight.",id:"Satu mesin. Dari nada pertama sampai sorot panggung."})}
            </h2>
            <p class="hero3d-desc">
              ${n({en:"Native JUCE/C++ audio engine with real-time time-stretch, 22 EvoFX processors, AI stem separation, EvoCorrector pitch editing, and a stage-ready Performance View.",id:"Mesin audio JUCE/C++ native dengan time-stretch real-time, 22 prosesor EvoFX, pemisah stem AI, koreksi nada EvoCorrector, dan Performance View siap panggung."})}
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
                <small>${n({en:"Official demo track (tap to play)",id:"Lagu demo resmi (klik untuk putar)"})}</small>
              </span>
            </button>
            <canvas id="hero-mini-wave" class="hero-mini-wave" width="180" height="40" aria-hidden="true"></canvas>
          </div>
        </div>
      </div>
    </section>
  `;const s=e.querySelector("#hero-play-btn"),o=e.querySelector("#hero-mini-wave"),l=o?.getContext("2d"),p=()=>{const c=M.isSongPlaying&&M.isSoundEnabled;s?.setAttribute("aria-pressed",String(c)),s?.classList.toggle("is-playing",c)};if(M.onChange(p),s?.addEventListener("click",()=>{M.toggleSong()}),l&&o){const c=new Uint8Array(64),k=()=>{const b=o.width,y=o.height;l.clearRect(0,0,b,y);const E=M.analyser,r=M.isSongPlaying&&M.isSoundEnabled,w=28,$=4,L=(b-w*$)/(w-1);E&&r&&E.getByteFrequencyData(c);for(let P=0;P<w;P++){const x=E&&r?c[P%c.length]/255:.08+(P%3===0?.06:.02),C=Math.max(4,x*y*.92),F=P*($+L),D=(y-C)/2;l.fillStyle=r?`rgba(63, 200, 255, ${(.45+x*.55).toFixed(2)})`:"rgba(106, 174, 255, 0.28)",l.beginPath(),l.roundRect(F,D,$,C,2),l.fill()}a||requestAnimationFrame(k)};k()}if(!i)return;const d=e.querySelector("#studio-hero"),u=e.querySelector("#hero3d-canvas"),g=e.querySelector("#hero3d-popout");if(!d||!u||!g)return;const h=async()=>{const c=await He(()=>import("./vendor-three-g-KR8U18.js"),[]),k=new c.WebGLRenderer({canvas:u,antialias:!0,alpha:!0,powerPreference:"high-performance"});k.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),k.setSize(window.innerWidth,window.innerHeight),k.toneMapping=c.ACESFilmicToneMapping,k.toneMappingExposure=1.15;const b=new c.Scene;b.fog=new c.FogExp2(198157,.06);const y=new c.PerspectiveCamera(42,window.innerWidth/window.innerHeight,.1,60);y.position.set(0,2.2,8.2),y.lookAt(0,1.35,0);const E=new c.HemisphereLight(6991615,329743,.55);b.add(E);const r=new c.DirectionalLight(8965375,1.4);r.position.set(4,6,5),b.add(r);const w=new c.PointLight(2980863,6,14);w.position.set(-4.5,2.5,1.2),b.add(w);const $=new c.PointLight(2284799,4.5,14);$.position.set(4.5,2.2,1.5),b.add($);const L=new c.GridHelper(32,32,1985946,923949);L.position.y=0,b.add(L);const P=new c.MeshStandardMaterial({color:725017,roughness:.35,metalness:.4}),x=new c.Mesh(new c.BoxGeometry(8.6,.18,3.2),P);x.position.set(0,.9,0),b.add(x);const C=new c.MeshBasicMaterial({color:2980863}),F=new c.Mesh(new c.BoxGeometry(8.5,.025,.04),C);F.position.set(0,.84,1.61),b.add(F);const D=new c.BoxGeometry(.16,.9,2.6);[-3.8,3.8].forEach(I=>{const U=new c.Mesh(D,P);U.position.set(I,.45,0),b.add(U)});const m=new c.MeshStandardMaterial({color:1317672,roughness:.5,metalness:.25}),f=new c.MeshStandardMaterial({color:2980863,roughness:.3,metalness:.6,emissive:732262,emissiveIntensity:.5});[-3.25,3.25].forEach((I,U)=>{const K=new c.Group,ee=new c.Mesh(new c.BoxGeometry(.68,1.05,.72),m),te=new c.Mesh(new c.CylinderGeometry(.2,.14,.08,24),f);te.rotation.x=Math.PI/2,te.position.set(0,-.14,.36);const H=new c.Mesh(new c.SphereGeometry(.08,16,16),new c.MeshBasicMaterial({color:4180223}));H.position.set(0,.26,.35),K.add(ee,te,H),K.position.set(I,1.52,-.18),K.rotation.y=U===0?.32:-.32,b.add(K)});const S=new c.Mesh(new c.BoxGeometry(.28,.75,.16),new c.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));S.position.set(0,1.32,-.42),b.add(S);const A=new c.Mesh(new c.BoxGeometry(1.5,.06,.75),new c.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));A.position.set(0,1.01,-.3),b.add(A);const B=new c.Mesh(new c.BoxGeometry(4.65,2.68,.12),new c.MeshStandardMaterial({color:593172,metalness:.65,roughness:.25}));B.position.set(0,2.38,-.2),b.add(B);const V=new c.TextureLoader().load(ke);V.colorSpace=c.SRGBColorSpace,V.anisotropy=Math.min(8,k.capabilities.getMaxAnisotropy());const q=new c.MeshBasicMaterial({map:V}),O=new c.Mesh(new c.PlaneGeometry(4.48,2.52),q);O.position.set(0,2.38,-.135),b.add(O);const _=120,j=new Float32Array(_*3);for(let I=0;I<_;I++)j[I*3]=(Math.random()-.5)*16,j[I*3+1]=.6+Math.random()*6,j[I*3+2]=(Math.random()-.5)*12;const X=new c.BufferGeometry;X.setAttribute("position",new c.BufferAttribute(j,3));const Z=new c.Points(X,new c.PointsMaterial({color:6991615,size:.045,transparent:!0,opacity:.55}));b.add(Z);let se=0,ge=0;window.addEventListener("pointermove",I=>{se=(I.clientX/window.innerWidth-.5)*2,ge=(I.clientY/window.innerHeight-.5)*2},{passive:!0});const Ae=()=>{y.aspect=window.innerWidth/window.innerHeight,y.updateProjectionMatrix(),k.setSize(window.innerWidth,window.innerHeight)};window.addEventListener("resize",Ae,{passive:!0});let ce=!0,J=0;new IntersectionObserver(([I])=>{ce=I.isIntersecting,ce&&!J&&(J=requestAnimationFrame(ue))},{threshold:0}).observe(d);const ue=I=>{if(!ce){J=0;return}const U=d.getBoundingClientRect(),K=Math.max(1,d.offsetHeight-window.innerHeight),ee=Math.max(0,Math.min(1,-U.top/K)),te=ee<.65?ee/.65:1,H=1-Math.pow(1-te,3),Le=8.4-H*5.65,$e=2+H*.38;y.position.x+=(se*(1-H)*.7-y.position.x)*.08,y.position.y+=($e-ge*(1-H)*.25-y.position.y)*.08,y.position.z+=(Le-y.position.z)*.1,y.lookAt(0,2.22+H*.16,-.15),Z.rotation.y=I*4e-5,k.render(b,y);const he=.56,ve=Math.max(0,Math.min(1,(ee-he)/(1-he))),ne=1-Math.pow(1-ve,3);g.style.opacity=ne.toFixed(3);const Ce=.76+ne*.24,Be=(1-ne)*14,Fe=(1-ne)*32;g.style.transform=`translate3d(0, ${Fe.toFixed(1)}px, 0) perspective(1400px) rotateX(${Be.toFixed(2)}deg) scale(${Ce.toFixed(3)})`,u.style.opacity=(1-Math.max(0,(ve-.55)/.45)).toFixed(3),J=requestAnimationFrame(ue)};J=requestAnimationFrame(ue)},v=new IntersectionObserver(([c])=>{c.isIntersecting&&(v.disconnect(),h().catch(()=>{d.classList.remove("is-3d"),d.classList.add("is-static")}))},{rootMargin:"400px 0px"});v.observe(d)}const Se=[{name:{en:"Vocals",id:"Vokal"},color:"#FF4F93"},{name:{en:"Backing",id:"Backing"},color:"#D44BE0"},{name:{en:"Drums",id:"Drum"},color:"#3B8CFF"},{name:{en:"Bass",id:"Bass"},color:"#2FB57C"},{name:{en:"Guitar",id:"Gitar"},color:"#FF7A2E"},{name:{en:"Piano",id:"Piano"},color:"#E6B422"},{name:{en:"Other",id:"Lainnya"},color:"#22C4C4"}],we=["#2F6FD6","#7A4FD0","#C3C71F","#2F9A68","#B8479C"],je=[{key:"1",label:"Ambient",loop:!1},{key:"2",label:"Riser",loop:!1},{key:"3",label:"Crowd",loop:!1},{key:"4",label:"Impact",loop:!1},{key:"5",label:"Shaker",loop:!0},{key:"6",label:"Vocal Chop",loop:!1},{key:"7",label:"Clap",loop:!1},{key:"8",label:"Drop",loop:!1}],Ee=[14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39];function Xe(e){e.innerHTML=`
    <section id="live-console" class="section-block lc-section grid-bg" aria-labelledby="lc-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Interactive Sample Console",id:"Konsol Sampel Interaktif"})}</span>
          <h2 id="lc-title" class="section-title">
            <strong>Blue Moonlite</strong> — ${n({en:"Live in your browser",id:"Hidup langsung di browser"})}
          </h2>
          <p class="section-lead">
            ${n({en:"7 real stems, bar-synced section jumping, live tempo & transpose, and the 8 SFX pads from the Show Page & Performance View — powered by an AudioWorklet engine. Loops continuously until you press Stop.",id:"7 stem asli, lompat section selaras bar, tempo & transpose real-time, serta 8 SFX pad dari Show Page & Performance View — ditenagai mesin AudioWorklet. Berputar terus sampai kamu tekan Stop."})}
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
                <span id="lc-grid-label" class="lc-grid-label">${n({en:"Next bar",id:"Awal bar berikutnya"})}</span>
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
                  <span class="lc-strip-name">${n(r.name)}</span>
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
                  ${je.map((r,w)=>`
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
              ${n({en:"Ready — press Play or tap anywhere to start looping Blue Moonlite",id:"Siap — tekan Play atau klik di mana saja untuk memutar Blue Moonlite"})}
            </span>
            <button type="button" class="lc-reset" id="lc-reset">
              ${n({en:"Reset mix",id:"Reset mix"})}
            </button>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#lc-play"),a=e.querySelector("#lc-scope"),i=e.querySelector("#lc-pos"),s=e.querySelector("#lc-bpm"),o=e.querySelector("#lc-bpm-head"),l=e.querySelector("#lc-key"),p=e.querySelector("#lc-pulse"),d=e.querySelector("#lc-grid-label"),u=e.querySelector("#lc-status"),g=Array.from(e.querySelectorAll("[data-sec]")),h=Array.from(e.querySelectorAll("[data-live-pad]")),v=Array.from(e.querySelectorAll(".lc-strip")),c=Se.map((r,w)=>e.querySelector(`#lc-m-${w}`));t?.addEventListener("click",()=>M.toggleSong()),g.forEach((r,w)=>r.addEventListener("click",()=>M.cueSection(w))),h.forEach(r=>r.addEventListener("click",()=>M.triggerLivePad(Number(r.dataset.livePad)))),e.querySelectorAll("[data-bpm]").forEach(r=>r.addEventListener("click",()=>{const w=M.snapshot();M.setBpm(w.bpm+Number(r.dataset.bpm))})),e.querySelectorAll("[data-key]").forEach(r=>r.addEventListener("click",()=>{const w=M.snapshot();M.setKey(w.key+Number(r.dataset.key))})),e.querySelectorAll("[data-mute]").forEach(r=>r.addEventListener("click",()=>M.toggleMute(Number(r.dataset.mute)))),e.querySelectorAll("[data-solo]").forEach(r=>r.addEventListener("click",()=>M.toggleSolo(Number(r.dataset.solo)))),e.querySelector("#lc-reset")?.addEventListener("click",()=>M.resetMix()),a?.addEventListener("click",r=>{const w=a.getBoundingClientRect(),$=(r.clientX-w.left)/w.width;M.seekBeat($*G)}),a?.addEventListener("keydown",r=>{const w=M.snapshot();r.key==="ArrowRight"?(r.preventDefault(),M.seekBeat(w.beat+4)):r.key==="ArrowLeft"&&(r.preventDefault(),M.seekBeat(w.beat-4))}),document.addEventListener("keydown",r=>{if(r.ctrlKey||r.metaKey||r.altKey||r.repeat)return;const w=r.target?.tagName;w==="INPUT"||w==="TEXTAREA"||w==="SELECT"||/^[1-8]$/.test(r.key)&&M.triggerLivePad(Number(r.key)-1)});const k=a?.getContext("2d"),b=(r,w)=>{if(!a||!k)return;const $=a.width,L=a.height;k.clearRect(0,0,$,L);const P=Ee.length,x=$/P,C=w?r%G/G:0,F=[0,16,24,48,56,80];for(let m=0;m<5;m++){const f=F[m]/G*$,S=F[m+1]/G*$;k.fillStyle=`${we[m]}16`,k.fillRect(f,0,S-f,L)}for(let m=0;m<P;m++){const f=m/P,S=Ee[m]/76,A=Math.max(4,S*(L-14)),B=m*x,T=(L-A)/2;k.fillStyle=f<=C?"#3fc8ff":"rgba(163, 176, 198, 0.36)",k.fillRect(B,T,Math.max(2,x*.68),A)}const D=C*$;k.fillStyle="#fff",k.fillRect(Math.max(0,D-1.5),0,3,L)};let y=M.snapshot();M.onChange(r=>{y=r,t&&(t.setAttribute("aria-pressed",String(r.playing)),t.classList.toggle("is-playing",r.playing||r.loading)),s&&(s.textContent=String(r.bpm)),o&&(o.textContent=String(r.bpm)),l&&(l.textContent=`${r.key>0?"+":""}${r.key}`);const w=Math.floor(r.beat/4)+1,$=Math.floor(r.beat)%4;i&&(i.textContent=`${w}.${$+1}`),p&&p.querySelectorAll("i").forEach((P,x)=>P.classList.toggle("on",r.playing&&x===$)),d&&(r.queued!=null?(d.textContent=`${be[r.queued]} · ${4-$}`,d.classList.add("waiting")):(d.innerHTML=n({en:"Next bar",id:"Awal bar berikutnya"}),d.classList.remove("waiting"))),g.forEach((L,P)=>{L.classList.toggle("is-now",r.playing&&r.section===P),L.classList.toggle("is-next",r.queued===P)}),v.forEach((L,P)=>{const x=M.isAudible(P);L.classList.toggle("is-off",!x),L.querySelector("[data-mute]")?.setAttribute("aria-pressed",String(r.mute[P])),L.querySelector("[data-solo]")?.setAttribute("aria-pressed",String(r.solo[P]));const C=c[P];if(C){const F=r.playing&&x?Math.min(1,Math.sqrt((r.levels[P]||0)*1.65)):.025;C.style.transform=`scaleY(${F.toFixed(3)})`}}),h.forEach((L,P)=>{const x=r.pads[P]||0,C=!!(x&1),F=!!(x&2);L.classList.toggle("is-hit",C),L.classList.toggle("is-armed",F),L.setAttribute("aria-pressed",String(C))}),u&&(r.error?u.textContent=r.error:r.loading?u.innerHTML=n({en:"Loading 7 stems & AudioWorklet…",id:"Memuat 7 stem & AudioWorklet…"}):r.playing?u.innerHTML=n({en:"Playing & looping continuously — press Stop anytime to pause",id:"Sedang diputar & looping terus — tekan Stop kapan saja untuk berhenti"}):r.autoplayBlocked?u.innerHTML=n({en:"Browser paused autoplay — click anywhere or press Play to start Blue Moonlite",id:"Browser menahan autoplay — klik di mana saja atau tekan Play untuk memutar Blue Moonlite"}):u.innerHTML=n({en:"Stopped — press Play to resume Blue Moonlite",id:"Berhenti — tekan Play untuk melanjutkan Blue Moonlite"}))});const E=()=>{b(y.beat,y.playing),requestAnimationFrame(E)};E()}const W=[{id:"drag-drop",cat:"arrange",title:{en:"Drag & Drop Workflow",id:"Alur Kerja Drag & Drop"},summary:{en:"Drop audio files, folders, instruments, and EvoFX/VST3 plugins straight into tracks or mixer strips.",id:"Seret file audio, folder, instrumen, dan plugin EvoFX/VST3 langsung ke track atau strip mixer."},detail:{en:"Drop multiple audio files or an entire folder onto the timeline to create aligned tracks in one undo step. Drag effects from the Browser onto mixer strips, insert racks, or directly onto clips as Event FX.",id:"Lepas banyak berkas audio atau satu folder ke timeline untuk membuat track sejajar dalam satu langkah Undo. Seret efek dari Browser ke strip mixer, rak insert, atau langsung ke klip sebagai Event FX."},img:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:89,y:18,label:{en:"Instruments, Effects, Files & Pool tabs",id:"Tab Instruments, Effects, Files & Pool"}},{x:46,y:45,label:{en:"Drop zone on timeline clips & lanes",id:"Area lepas di klip & lajur timeline"}}]},{id:"integrated-tracks",cat:"arrange",title:{en:"Integrated Track System",id:"Sistem Track Terpadu"},summary:{en:"Tempo, Arrangement, Marker, Chord, and Lyrics tracks locked to one timeline.",id:"Track Tempo, Arrangement, Marker, Chord, dan Lyrics terpadu dalam satu timeline."},detail:{en:"Manage gradual tempo ramps, time signature changes, arranger song sections, flag markers, detected chords, and synced lyrics lanes together above your audio and MIDI clips.",id:"Kelola perubahan tempo bertahap, birama, bagian lagu arranger, marker bendera, chord, dan lajur lirik tersinkron tepat di atas klip audio dan MIDI."},img:"/evostudio-assets/captures/session-tempo-arranger.webp",callouts:[{x:38,y:19.5,label:{en:"Tempo & Signature Track",id:"Track Tempo & Birama"}},{x:56,y:15.5,label:{en:"Arranger Sections & Flag Markers",id:"Section Arranger & Marker Bendera"}}]},{id:"section-jumping",cat:"arrange",title:{en:"Section Jumping & Auto Next",id:"Section Jumping & Auto Next"},summary:{en:"Switch between Intro, Verse, Chorus, Bridge, and Outro smoothly on the beat, or chain songs by order.",id:"Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan."},detail:{en:"Drag arranger sections to reorder entire song blocks (clips, automation, markers, and tempo move together). On stage, trigger queued section jumps or set At End to Ready, Continue, or Crossfade.",id:"Seret bagian arranger untuk memindahkan seluruh blok lagu (klip, otomasi, marker, dan tempo ikut). Di panggung, antrekan lompatan bagian atau atur At End ke Ready, Continue, atau Crossfade."},img:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:25,y:12,label:{en:"At End: Ready / Continue / Crossfade",id:"At End: Ready / Continue / Crossfade"}},{x:52,y:18,label:{en:"Arranger sections with Repeat / Skip",id:"Bagian Arranger dengan Repeat / Skip"}}]},{id:"audio-editing",cat:"arrange",title:{en:"Gain Envelope, Bend & Time Stretch",id:"Gain Envelope, Bend & Time Stretch"},summary:{en:"Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and R3/R2 time stretch.",id:"Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch R3/R2."},detail:{en:"Sculpt dynamic clip volume directly on the waveform, snap transients non-destructively with Audio Bend, Alt-drag clip edges to time-stretch, and pick Sound, Drums, Solo, or Tape stretch engines per track.",id:"Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi klip untuk time-stretch, serta pilih mode Sound, Drums, Solo, atau Tape."},img:"/evostudio-assets/captures/session-bend.webp",callouts:[{x:42.5,y:4.5,label:{en:"Audio Bend & Stretch mode selector",id:"Pemilih mode Audio Bend & Stretch"}},{x:52,y:26,label:{en:"Clip Gain Envelope nodes",id:"Titik Gain Envelope klip"}}]},{id:"event-fx",cat:"arrange",title:{en:"Event FX & Audio Editor",id:"Event FX & Audio Editor"},summary:{en:"Insert dedicated effects per clip with Tail, Render, and Restore — plus docked waveform editing.",id:"Pasang efek khusus per klip lengkap dengan Tail, Render, dan Restore — plus editor waveform."},detail:{en:"Alt+drop any effect onto a clip or press Alt+F to open Event FX. Process a single slice independently without burning extra mixer tracks or duplicating files.",id:"Alt+lepas efek apa saja ke klip atau tekan Alt+F untuk membuka Event FX. Proses satu potongan audio secara terpisah tanpa menambah track mixer."},img:"/evostudio-assets/captures/jendela-event-fx.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:50,y:40,label:{en:"Per-clip Event FX rack",id:"Rak Event FX per klip"}}]},{id:"automation-editor",cat:"arrange",title:{en:"Automation Editor & Lanes",id:"Editor & Lajur Otomasi"},summary:{en:"Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.",id:"Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin."},detail:{en:"Sample-accurate automation lanes with curved Bezier ramps, expandable sub-lanes per track, and MIDI Learn mapping so every hardware move writes clean thinned curves.",id:"Lajur otomasi presisi sampel dengan kurva Bezier, sub-lajur per track, dan MIDI Learn sehingga tiap gerakan controller terekam rapi."},img:"/evostudio-assets/captures/session-automation-lanes.webp",callouts:[{x:42,y:21,label:{en:"Curved Volume automation lane",id:"Lajur otomasi Volume melengkung"}},{x:20,y:25,label:{en:"Read / Touch / Latch / Write mode",id:"Mode Read / Touch / Latch / Write"}}]},{id:"midi-fades",cat:"arrange",title:{en:"MIDI Track Fade In / Fade Out",id:"Fade In / Fade Out Klip MIDI"},summary:{en:"Shape smooth velocity/gain fade-in and fade-out curves right on MIDI clip corners.",id:"Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI."},detail:{en:"Drag the upper corner handles of any MIDI clip on the timeline and right-click to pick linear, equal-power, fast, slow, or S-curve fade shapes — applied smoothly even to held notes.",id:"Seret sudut atas klip MIDI di timeline dan klik kanan untuk memilih kurva linear, equal-power, cepat, lambat, atau S-curve — bekerja mulus bahkan pada nada panjang."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:32,y:40.5,label:{en:"Fade In / Out curve on MIDI clip",id:"Kurva Fade In / Out di klip MIDI"}}]},{id:"piano-roll",cat:"midi",title:{en:"Piano Roll & MIDI Properties",id:"Piano Roll & Properti MIDI"},summary:{en:"Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada."},detail:{en:"See modified note properties at a glance: dots mark edited properties, triangles mark Slide notes, and arrows mark Portamento transitions, paired with tabbed per-note expression lanes.",id:"Lihat properti nada secara instan: titik menandai properti yang diubah, segitiga untuk Slide, dan panah untuk Portamento, lengkap dengan lajur ekspresi bertab."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:48,y:63,label:{en:"Slide & Portamento note markers",id:"Penanda nada Slide & Portamento"}},{x:32,y:82.5,label:{en:"Per-note Pan expression lane",id:"Lajur ekspresi Pan per nada"}}]},{id:"portamento-action",cat:"midi",title:{en:"Slide & Portamento Automation",id:"Slide & Portamento Otomatis"},summary:{en:"One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.",id:"Slide Notes Automatically dan Portamento Automatically di menu Action & Musical Functions."},detail:{en:"Transform static melodies into gliding lead lines instantly via the Action menu or right-click Musical Functions — alongside Quantize, Humanize, Stretch, Mirror, and Fill tools.",id:"Ubah melodi statis menjadi lead meluncur instan lewat menu Action atau klik kanan Musical Functions — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:24,y:80,label:{en:"Auto Slide & Auto Portamento",id:"Auto Slide & Auto Portamento"}}]},{id:"midi-arp",cat:"midi",title:{en:"Built-in MIDI Arpeggiator",id:"Arpeggiator MIDI Bawaan"},summary:{en:"Turn chords into rhythmic arpeggios and chopped patterns right inside the Piano Roll.",id:"Ubah akor menjadi pola arpeggio dan ritme chopper langsung di dalam Piano Roll."},detail:{en:"Open Arpeggiator (Alt+A) or Chopper (Alt+U) to preview patterns live before committing them in a single Undo step.",id:"Buka Arpeggiator (Alt+A) atau Chopper (Alt+U) untuk pratinjau pola langsung sebelum diterapkan dalam satu langkah Undo."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:74,y:82,label:{en:"Arpeggiator (Alt+A)",id:"Arpeggiator (Alt+A)"}}]},{id:"score-view",cat:"midi",title:{en:"Score View Notation",id:"Notasi Score View"},summary:{en:"Full staff notation with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export.",id:"Notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF."},detail:{en:"View and edit the exact same MIDI clips as grand-staff sheet music. Drag noteheads, insert ornaments from the symbol palette, or export printable Full Score PDFs.",id:"Lihat dan edit klip MIDI yang sama dalam bentuk partitur. Seret not, tambahkan simbol artikulasi, atau ekspor PDF Full Score siap cetak."},img:"/evostudio-assets/captures/score-grand.webp",fallback:"/evostudio-assets/captures/piano-roll-evo-blue.webp",callouts:[{x:45,y:50,label:{en:"Live grand staff engraving",id:"Partitur notasi real-time"}}]},{id:"channel-rack",cat:"midi",title:{en:"Channel Rack (Pattern)",id:"Channel Rack (Pattern)"},summary:{en:"Step-sequenced instrument and sample rows with swing and pattern length linked to the Piano Roll.",id:"Baris instrumen dan sampel berbasis langkah dengan swing dan panjang pola terhubung ke Piano Roll."},detail:{en:"Sketch drum grooves and synth loops fast in the floating Channel Rack panel, then drop straight into the Piano Roll for fine per-note velocity, pitch, and pan editing.",id:"Susun groove drum dan loop synth cepat di panel Channel Rack, lalu buka langsung di Piano Roll untuk penyuntingan velocity, pitch, dan pan halus."},img:"/evostudio-assets/captures/midi-channel-rack.webp",fallback:"/evostudio-assets/captures/piano-roll-drum.webp",callouts:[{x:50,y:45,label:{en:"Pattern step rows & swing control",id:"Baris step pattern & kontrol swing"}}]},{id:"chord-audio-midi",cat:"midi",title:{en:"Chord Track & Audio-to-MIDI",id:"Chord Track & Audio-to-MIDI"},summary:{en:"Extract Notes and Extract Drums straight from audio clips, and follow harmonies on the Chord Track.",id:"Ekstrak nada & drum langsung dari klip audio, serta ikuti harmoni di Chord Track."},detail:{en:"Convert vocal or bass audio into editable MIDI notes using Evo MIDI (Extract Notes), detect percussive kits (Extract Drums), and display harmonic symbols across the timeline.",id:"Ubah audio vokal atau bass menjadi not MIDI yang bisa diedit lewat Evo MIDI (Extract Notes), deteksi drum (Extract Drums), dan tampilkan simbol akor di timeline."},img:"/evostudio-assets/captures/dialog-extract-notes.webp",callouts:[{x:50,y:45,label:{en:"Range & pitch extraction options",id:"Opsi rentang nada ekstraksi"}}]},{id:"evocorrector",cat:"vocal",title:{en:"EvoCorrector Pitch Editor",id:"Editor Pitch EvoCorrector"},summary:{en:"Integrated vocal pitch correction docked in the lower editor (Ctrl+M).",id:"Koreksi nada vokal terintegrasi di panel editor bawah (Ctrl+M)."},detail:{en:"Inspect detected pitch blobs on a musical grid, pull off-key notes smoothly to target pitch with Shift fine-drag, and persist every edit non-destructively with Undo/Redo.",id:"Lihat kontur pitch sebagai blok nada di grid musikal, tarik nada meleset secara presisi dengan Shift fine-drag, dan simpan tiap perubahan non-destruktif."},img:"/evostudio-assets/captures/corrector-after.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:48,y:60,label:{en:"Editable vocal pitch blobs",id:"Blok nada vokal yang bisa diedit"}}]},{id:"stem-separation",cat:"vocal",title:{en:"AI Stem Separation (7+1 Stems)",id:"AI Stem Separation (7+1 Stem)"},summary:{en:"Offline separation into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.",id:"Pemisahan offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental."},detail:{en:"Runs completely offline using bundled Demucs & audio-separator models with GPU acceleration (CPU fallback). Choose separate Multitrack layers or Consolidate into one track.",id:"Berjalan sepenuhnya offline memakai model Demucs & audio-separator bawaan dengan akselerasi GPU (cadangan CPU). Pilih Multitrack atau Consolidate jadi satu track."},img:"/evostudio-assets/captures/dialog-separate-stems.webp",callouts:[{x:50,y:38,label:{en:"7 Stems + Instrumental picker",id:"Pemilih 7 Stem + Instrumental"}},{x:46,y:79,label:{en:"Consolidate option",id:"Opsi Consolidate"}}]},{id:"lyrics-visualizer",cat:"browser",title:{en:"LRCLIB Lyrics & Stage Visualizer",id:"Lirik LRCLIB & Visualizer Panggung"},summary:{en:"Fetch synced lyrics straight from LRCLIB and display them alongside live visualizers in Performance Mode.",id:"Cari lirik tersinkron dari LRCLIB dan tampilkan bersama visualizer live di Performance Mode."},detail:{en:"Switch between Lyrics view, Aurora Bars, Quantum Orb, Harmonic Ribbon, and spectrum visuals right inside the lower-left stage panel during live shows.",id:"Ganti tampilan antara Lirik, Aurora Bars, Quantum Orb, Harmonic Ribbon, dan spektrum tepat di panel panggung kiri bawah saat tampil live."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:14,y:74,label:{en:"Synced Lyrics & Visualizer modes",id:"Mode Lirik Tersinkron & Visualizer"}}]},{id:"evonotes-evodownload",cat:"browser",title:{en:"Built-in Browser, EvoNotes & EvoDownload",id:"Browser Bawaan, EvoNotes & EvoDownload"},summary:{en:"Integrated file/plugin browser, per-channel chord/lyrics notepad, and WAV audio downloader.",id:"Browser berkas/plugin terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV."},detail:{en:"Keep formatted notes and Nashville-style chord sheets pinned per channel (auto-saved in the project), search YouTube audio inside EvoDownload to import straight as WAV tracks, and drag plugins from the Browser.",id:"Simpan catatan berformat dan lembar chord angka per channel (otomatis tersimpan), cari audio di EvoDownload untuk diimpor langsung sebagai WAV, dan seret plugin dari Browser."},img:"/evostudio-assets/captures/evonotes.webp",fallback:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:86,y:20,label:{en:"Home, Instruments, Effects, Files, EvoNotes & EvoDownload",id:"Home, Instruments, Effects, Files, EvoNotes & EvoDownload"}}]},{id:"launcher",cat:"live",title:{en:"Clip & Scene Launcher",id:"Launcher Klip & Scene"},summary:{en:"Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.",id:"Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene."},detail:{en:"Press Tab to toggle between the linear Timeline and the Launcher matrix. Set Trigger, Gate, Toggle, Repeat, Legato, Loop, and Follow Actions per slot.",id:"Tekan Tab untuk beralih antara Timeline linear dan matriks Launcher. Atur Trigger, Gate, Toggle, Repeat, Legato, Loop, dan Follow Actions per slot."},img:"/evostudio-assets/captures/launcher.webp",fallback:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:50,y:45,label:{en:"Track × Scene clip matrix",id:"Matriks klip Track × Scene"}}]},{id:"show-performance",cat:"live",title:{en:"Live Mode, Show Page & Setlist Browser",id:"Live Mode, Show Page & Setlist Browser"},summary:{en:"Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.",id:"Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose."},detail:{en:"Designed for zero-panic live playback: big Tap Tempo, smooth S-curve Tempo Glide (Off to 2 Bars), per-song transpose, panic button, cue mix, MIDI/keyboard learn, and live mini-mixer.",id:"Dirancang aman untuk panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose per lagu, tombol Panic, cue mix, MIDI/keyboard learn, dan mini-mixer live."},img:"/evostudio-assets/captures/show-controls.webp",callouts:[{x:14,y:20,label:{en:"Setlist Browser & Folder Import",id:"Setlist Browser & Impor Folder"}},{x:56,y:55,label:{en:"Live Controls & Performance deck",id:"Kontrol Live & dek Performance"}}]},{id:"sfx-pad",cat:"live",title:{en:"Tempo-Synced SFX Pad",id:"SFX Pad Selaras Tempo"},summary:{en:"4 banks × 8 pads right inside Show Page & Performance View for instant stage drops, risers, and loops.",id:"4 bank × 8 pad langsung di Show Page & Performance View untuk drop, riser, dan loop panggung."},detail:{en:"Load your own stage hits (like Ambient, Clap, Crowd, Drop, Impact, Riser, Shaker, Vocal Chop) and trigger them on the beat with dedicated per-pad insert racks and live BPM syncing.",id:"Muat sampel panggungmu sendiri (Ambient, Clap, Crowd, Drop, Impact, Riser, Shaker, Vocal Chop) dan picu tepat di ketukan dengan rak insert per pad serta sinkronisasi BPM."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:50,y:76,label:{en:"4-Bank SFX Pad (Banks A–D)",id:"SFX Pad 4 Bank (Bank A–D)"}},{x:86,y:36,label:{en:"Quantized Song Sections",id:"Section Lagu Terkuantisasi"}}]},{id:"mixer-routing-card",cat:"mixer",title:{en:"Advanced Mixer Routing",id:"Routing Mixer Lanjutan"},summary:{en:"Visual patch cables, Bus/FX/Aux/VCA channels, pre/post sends, dual pan, and sidechain rings.",id:"Kabel patch visual, channel Bus/FX/Aux/VCA, send pre/post, dual pan, dan cincin sidechain."},detail:{en:"Click any strip (or Ctrl+click multiple) to illuminate live routing cables connecting track outputs, buses, FX sends, and sidechains — with zero-loop protection and smooth ducked live rewiring.",id:"Klik strip (atau Ctrl+klik beberapa) untuk melihat kabel routing aktif yang menghubungkan output track, bus, FX send, dan sidechain dengan proteksi anti-loop."},img:"/evostudio-assets/captures/mixer-routing-bass.webp",fallback:"/evostudio-assets/captures/mixer-sends-evo-blue.webp",callouts:[{x:38,y:89,label:{en:"Live OUT → IN routing cables (Bass multi-path)",id:"Kabel routing OUT → IN aktif (Bass multi-jalur)"}}]},{id:"evofx-card",cat:"mixer",title:{en:"22 EvoFX Built-in Plugins",id:"22 Plugin Bawaan EvoFX"},summary:{en:"Complete native mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb & imaging.",id:"Suite mixing & mastering native lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb & imaging."},detail:{en:"Every EvoFX processor runs natively in Evo Studio’s low-latency audio graph with custom metallic hardware UI, preset bank, A/B comparison, and right-click Automation / MIDI Learn.",id:"Setiap prosesor EvoFX berjalan native di graph audio latensi rendah dengan antarmuka logam kustom, bank preset, perbandingan A/B, serta klik kanan Automation / MIDI Learn."},img:"/evostudio-assets/captures/evofx-eq.webp",callouts:[{x:50,y:40,label:{en:"Real-time curve & analyzer display",id:"Kurva & analyzer real-time"}}]},{id:"evopad-evosample",cat:"mixer",title:{en:"EvoPad & EvoSample",id:"EvoPad & EvoSample"},summary:{en:"Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.",id:"Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode."},detail:{en:"Drag audio straight from the Browser onto any EvoPad cell or across the EvoSample waveform. Shape Amp/Pitch/Filter/LFO envelopes, velocity curves, choke groups, and built-in EvoFX sends.",id:"Seret audio langsung dari Browser ke pad EvoPad atau ke gelombang EvoSample. Bentuk envelope Amp/Pitch/Filter/LFO, kurva velocity, choke group, dan send EvoFX bawaan."},img:"/evostudio-assets/captures/evopad-1.webp",callouts:[{x:28,y:66,label:{en:"8 Banks × 16 velocity pads",id:"8 Bank × 16 pad velocity"}},{x:76,y:40,label:{en:"LP24 Ladder Filter & ADSR",id:"Filter LP24 Ladder & ADSR"}}]},{id:"multi-export",cat:"mixer",title:{en:"Multi Export (Mixdown & Stems)",id:"Multi Export (Mixdown & Stem)"},summary:{en:"Simultaneous WAV, M4A, and MP3 export with loudness target, marker/loop ranges, and tail control.",id:"Ekspor WAV, M4A, dan MP3 sekaligus dengan target loudness, rentang marker/loop, dan kontrol tail."},detail:{en:"Render offline using the exact same audio graph, routing, automation, and stretch engines as real-time playback — with TPDF dither for 16-bit, 24-bit, or 32-bit float masters.",id:"Render offline memakai graph audio, routing, otomasi, dan mesin stretch yang sama persis dengan pemutaran langsung — dengan dither TPDF untuk 16-bit, 24-bit, atau 32-bit float."},img:"/evostudio-assets/captures/dialog-export-mixdown.webp",callouts:[{x:24,y:42,label:{en:"Simultaneous WAV / M4A / MP3",id:"WAV / M4A / MP3 sekaligus"}},{x:78,y:54,label:{en:"Loudness (-14 LUFS) & true peak",id:"Loudness (-14 LUFS) & true peak"}}]}],Ue=[{id:"all",label:{en:"All Features",id:"Semua Fitur"}},{id:"arrange",label:{en:"Arrangement & Edit",id:"Aransemen & Edit"}},{id:"midi",label:{en:"MIDI & Score",id:"MIDI & Partitur"}},{id:"vocal",label:{en:"Vocal & AI",id:"Vokal & AI"}},{id:"browser",label:{en:"Lyrics & Browser",id:"Lirik & Browser"}},{id:"live",label:{en:"Live & Show",id:"Live & Panggung"}},{id:"mixer",label:{en:"Mixer & Plugins",id:"Mixer & Plugin"}}];function Ke(e){e.innerHTML=`
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Complete Feature Architecture",id:"Arsitektur Fitur Lengkap"})}</span>
          <h2 id="features-title" class="section-title">
            ${n({en:"Every Module.",id:"Setiap Modul."})} <strong>${n({en:"Real Captures.",id:"Tangkapan Asli."})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Click any floating module card to expand its full explanation, unaltered running-app capture, and interactive callout pins pointing at the real UI controls.",id:"Klik kartu modul mana saja untuk membuka penjelasan lengkap, tangkapan asli aplikasi yang berjalan, dan pin callout interaktif ke kontrol UI sesungguhnya."})}
          </p>
        </div>

        <div class="feature-filters reveal" role="tablist" aria-label="Filter features by category">
          ${Ue.map((b,y)=>`
            <button type="button" role="tab" class="filter-pill ${y===0?"is-active":""}" aria-selected="${y===0}" data-feat-cat="${b.id}">
              ${n(b.label)}
            </button>
          `).join("")}
        </div>

        <div class="feature-grid reveal" id="feature-grid">
          ${W.map((b,y)=>`
            <button type="button" class="module-card" data-feat-idx="${y}" data-cat="${b.cat}" aria-label="${de(b.title.en)}">
              <div class="module-thumb">
                <img
                  src="${b.img}"
                  alt="${de(b.title.en)} capture"
                  loading="lazy"
                  decoding="async"
                  ${b.fallback?`onerror="this.src='${b.fallback}'"`:""}
                />
                <span class="module-cat">${b.cat.toUpperCase()}</span>
              </div>
              <div class="module-body">
                <h3>${n(b.title)}</h3>
                <p>${n(b.summary)}</p>
                <span class="module-cta">${n({en:"Inspect module →",id:"Lihat modul →"})}</span>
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
                ${n({en:"Callouts: ON",id:"Callout: ON"})}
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
            <button type="button" class="btn-ghost" id="feat-prev">← ${n({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="feat-counter" class="dialog-counter">1 / ${W.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${n({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=Array.from(e.querySelectorAll(".module-card")),a=Array.from(e.querySelectorAll("[data-feat-cat]")),i=e.querySelector("#feature-dialog"),s=e.querySelector("#feat-dlg-img"),o=e.querySelector("#feat-dlg-title"),l=e.querySelector("#feat-dlg-cat"),p=e.querySelector("#feat-dlg-desc"),d=e.querySelector("#feat-dlg-pins"),u=e.querySelector("#feat-dlg-legend"),g=e.querySelector("#feat-counter"),h=e.querySelector("#feat-toggle-pins");let v=0,c=!0;a.forEach(b=>{b.addEventListener("click",()=>{const y=b.dataset.featCat||"all";a.forEach(E=>{const r=E===b;E.classList.toggle("is-active",r),E.setAttribute("aria-selected",String(r))}),t.forEach(E=>{E.hidden=y!=="all"&&E.dataset.cat!==y})})});const k=b=>{v=(b+W.length)%W.length;const y=W[v];s&&(s.onerror=y.fallback?()=>{s.src=y.fallback}:null,s.src=y.img,s.alt=`${y.title.en} real capture`),o&&(o.innerHTML=n(y.title)),l&&(l.textContent=`MODULE // ${y.cat.toUpperCase()}`),p&&(p.innerHTML=n(y.detail)),g&&(g.textContent=`${v+1} / ${W.length}`),d&&(d.innerHTML=y.callouts.map((E,r)=>`
          <div class="co-pin" style="left:${E.x}%; top:${E.y}%; animation-delay:${r*120}ms">
            <span class="co-num">${r+1}</span>
            <span class="co-tag">${n(E.label)}</span>
          </div>
        `).join(""),d.hidden=!c),u&&(u.innerHTML=y.callouts.map((E,r)=>`<li><span class="leg-num">${r+1}</span>${n(E.label)}</li>`).join("")),i&&!i.open&&i.showModal()};h?.addEventListener("click",()=>{c=!c,h.setAttribute("aria-pressed",String(c)),h.innerHTML=n(c?{en:"Callouts: ON",id:"Callout: ON"}:{en:"Callouts: OFF",id:"Callout: OFF"}),d&&(d.hidden=!c)}),t.forEach((b,y)=>b.addEventListener("click",()=>k(y))),e.querySelector("#feat-dlg-close")?.addEventListener("click",()=>i?.close()),e.querySelector("#feat-prev")?.addEventListener("click",()=>k(v-1)),e.querySelector("#feat-next")?.addEventListener("click",()=>k(v+1)),i?.addEventListener("click",b=>{b.target===i&&i.close()}),i?.addEventListener("keydown",b=>{b.key==="ArrowRight"?k(v+1):b.key==="ArrowLeft"&&k(v-1)})}const Y=[{id:"overview",tab:{en:"Piano Roll & Pan Lane",id:"Piano Roll & Lajur Pan"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.",id:"Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline."},callouts:[{x:48,y:63,label:{en:"Slide triangle & Portamento arrow markers",id:"Penanda segitiga Slide & panah Portamento"}},{x:32,y:40.5,label:{en:"MIDI clip Fade In / Fade Out curve",id:"Kurva Fade In / Fade Out klip MIDI"}},{x:32,y:82.5,label:{en:"Per-note Pan lane (switchable tabs)",id:"Lajur Pan per nada (tab bisa diganti)"}}]},{id:"zoom-markers",tab:{en:"Slide & Portamento Zoom",id:"Zoom Slide & Portamento"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Zoomed real capture of Piano Roll notes showing slide triangle and portamento arrow markers",zoom:"scale(2.15) translate(-4%, -22%)",caption:{en:"Double-click any note to open Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Modified notes display crisp visual markers right on the note block.",id:"Klik ganda nada untuk membuka Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Nada yang diubah menampilkan penanda visual tepat di blok nadanya."},callouts:[{x:48,y:62,label:{en:"Portamento arrow (smooth transition)",id:"Panah Portamento (transisi halus)"}},{x:64,y:54,label:{en:"Slide triangle (pitch glide)",id:"Segitiga Slide (luncuran nada)"}}]},{id:"actions",tab:{en:"Action Menu & Auto Slide/Porta",id:"Menu Action & Auto Slide/Porta"},img:"/evostudio-assets/captures/menu-action.webp",alt:"Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).",id:"Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U)."},callouts:[{x:24,y:80,label:{en:"Slide & Portamento Automatically",id:"Slide & Portamento Automatically"}},{x:74,y:82,label:{en:"Arpeggiator (Alt+A) & Chopper",id:"Arpeggiator (Alt+A) & Chopper"}}]},{id:"drum",tab:{en:"Drum Mode Editor",id:"Editor Mode Drum"},img:"/evostudio-assets/captures/piano-roll-drum.webp",alt:"Evo Studio Piano Roll switched to Drum Mode",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.",id:"Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama."},callouts:[{x:28,y:52,label:{en:"Drum mode diamond hits & lanes",id:"Ketukan & lajur mode drum"}}]}];function We(e){e.innerHTML=`
    <section id="midi-deep" class="section-block midi-section" aria-labelledby="midi-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Deep-Dive // MIDI Expression",id:"Mendalam // Ekspresi MIDI"})}</span>
          <h2 id="midi-title" class="section-title">
            <strong>Piano Roll</strong>, ${n({en:"Portamento & Note Properties",id:"Portamento & Properti Nada"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Shape every note with per-note Pan, Velocity, Release, Mod X/Y, fine Pitch, Slide, and Portamento — with real-time visual markers, automatic slide/portamento musical functions, and built-in Arpeggiator.",id:"Bentuk tiap nada dengan Pan, Velocity, Release, Mod X/Y, Pitch halus, Slide, dan Portamento — lengkap dengan penanda visual, fungsi otomatis Slide/Portamento, dan Arpeggiator bawaan."})}
          </p>
        </div>

        <div class="midi-tabs reveal" role="tablist" aria-label="Piano Roll views">
          ${Y.map((p,d)=>`
            <button type="button" role="tab" class="midi-tab ${d===0?"is-active":""}" aria-selected="${d===0}" data-midi-tab="${d}">
              <span class="tab-num">0${d+1}</span>
              ${n(p.tab)}
            </button>
          `).join("")}
        </div>

        <div class="midi-stage capture-frame reveal">
          <div class="midi-viewport" id="midi-viewport">
            <img id="midi-img" src="${Y[0].img}" alt="${Y[0].alt}" loading="lazy" decoding="async" />
            <div class="callout-layer" id="midi-callouts"></div>
          </div>
        </div>
        <p class="stage-caption" id="midi-caption">${n(Y[0].caption)}</p>

        <!-- Note Properties & Arpeggiator / Channel Rack extras -->
        <div class="midi-subgrid reveal" id="midi-subgrid">
          <article class="mini-feature-card is-missing">
            <div class="mini-cap">
              <span class="missing-badge">MISSING — NOTE PROPERTIES DIALOG</span>
            </div>
            <h3>${n({en:"Note Properties Panel",id:"Panel Note Properties"})}</h3>
            <p>${n({en:"Per-note Pan, Velocity, Release, Mod X, Mod Y, Pitch (cents), Slide, Portamento, Color group, Start, and Duration (double-click any note in Piano Roll).",id:"Pan, Velocity, Release, Mod X, Mod Y, Pitch (sen), Slide, Portamento, grup Color, Start, dan Duration per nada (klik ganda nada di Piano Roll)."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/menu-note.webp" alt="Right-click note menu with Musical Functions" loading="lazy" />
            </div>
            <h3>${n({en:"Musical Functions Menu",id:"Menu Musical Functions"})}</h3>
            <p>${n({en:"Right-click any selection for instant Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Klik kanan nada untuk Slide/Portamento Automatically, Quantize, Humanize, Stretch, Mirror, dan Fill."})}</p>
          </article>
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/midi-channel-rack.webp" alt="Evo Studio Channel Rack step sequencer" loading="lazy" />
            </div>
            <h3>${n({en:"Channel Rack & Arpeggiator",id:"Channel Rack & Arpeggiator"})}</h3>
            <p>${n({en:"Pattern step rows with Swing and live Piano Roll linking, plus built-in Arpeggiator (Alt+A) and Chopper (Alt+U) inside the Action menu.",id:"Baris step pattern dengan Swing terhubung ke Piano Roll, ditambah Arpeggiator (Alt+A) dan Chopper (Alt+U) di menu Action."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#midi-img"),a=e.querySelector("#midi-caption"),i=e.querySelector("#midi-callouts"),s=Array.from(e.querySelectorAll("[data-midi-tab]")),o=p=>{if(!i)return;const d=Y[p];i.innerHTML=d.callouts.map((u,g)=>`
        <div class="co-pin" style="left:${u.x}%; top:${u.y}%; animation-delay:${g*120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${n(u.label)}</span>
        </div>
      `).join("")},l=p=>{const d=Y[p];s.forEach((u,g)=>{u.classList.toggle("is-active",g===p),u.setAttribute("aria-selected",String(g===p))}),t&&(t.src=d.img,t.alt=d.alt,t.style.transform=d.zoom),a&&(a.innerHTML=n(d.caption)),o(p)};s.forEach((p,d)=>p.addEventListener("click",()=>l(d))),o(0)}function Ye(e){e.innerHTML=`
    <section id="score-view" class="section-block score-section grid-bg" aria-labelledby="score-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Notation // Crossfade",id:"Notasi // Crossfade"})}</span>
          <h2 id="score-title" class="section-title">
            Piano Roll → <strong>Score View</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Switch seamlessly from Piano Roll editing to full engraving Score View with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export — all reading the exact same MIDI part.",id:"Beralih mulus dari Piano Roll ke notasi Score View lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF — semuanya dari part MIDI yang sama."})}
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
  `;const t=e.querySelector("#score-slider"),a=e.querySelector("#score-overlay"),i=e.querySelector("#score-show-pr"),s=e.querySelector("#score-show-sc"),o=l=>{const p=Math.max(0,Math.min(100,l));a&&(a.style.opacity=(p/100).toFixed(3)),t&&(t.value=String(p)),i?.classList.toggle("is-active",p<50),s?.classList.toggle("is-active",p>=50)};t?.addEventListener("input",()=>o(Number(t.value))),i?.addEventListener("click",()=>o(0)),s?.addEventListener("click",()=>o(100))}function Qe(e){e.innerHTML=`
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Vocal & AI // Pitch Correction",id:"Vokal & AI // Koreksi Nada"})}</span>
          <h2 id="corr-title" class="section-title">
            <strong>EvoCorrector</strong> — ${n({en:"Integrated vocal tuning",id:"Koreksi vokal terintegrasi"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Open any vocal clip right in the docked lower editor (Ctrl+M). EvoCorrector detects pitch contours as editable blobs on a musical note grid — drag to snap pitches, tighten drift, and keep original audio intact with full Undo.",id:"Buka klip vokal langsung di editor bawah (Ctrl+M). EvoCorrector mendeteksi kontur nada sebagai blok not di grid nada — geser untuk merapikan pitch, kendalikan drift, dan audio asli tetap aman dengan Undo penuh."})}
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
            <span class="corner-pill left">${n({en:"BEFORE // ORIGINAL",id:"SEBELUM // ASLI"})}</span>
            <span class="corner-pill right">${n({en:"AFTER // CORRECTED",id:"SESUDAH // DIKOREKSI"})}</span>
          </div>

          <div class="ba-legend">
            <div class="ba-point">
              <strong>01</strong>
              <span>${n({en:"Non-destructive detection directly from the audio clip (Ctrl+M).",id:"Deteksi non-destruktif langsung dari klip audio (Ctrl+M)."})}</span>
            </div>
            <div class="ba-point">
              <strong>02</strong>
              <span>${n({en:"Drag pitch blobs across semitones with Shift fine-drag precision.",id:"Seret blok nada antar-semiton dengan presisi Shift fine-drag."})}</span>
            </div>
            <div class="ba-point">
              <strong>03</strong>
              <span>${n({en:"Full Undo/Redo and project save persistence.",id:"Undo/Redo penuh dan tersimpan otomatis di proyek."})}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector(".ba-frame"),a=e.querySelector("#corr-before"),i=e.querySelector("#corr-handle"),s=e.querySelector("#corr-knob");if(!t||!a||!i||!s)return;let o=50;const l=u=>{o=Math.max(0,Math.min(100,u)),a.style.clipPath=`inset(0 ${100-o}% 0 0)`,i.style.left=`${o}%`,s.setAttribute("aria-valuenow",String(Math.round(o)))};let p=!1;const d=u=>{const g=t.getBoundingClientRect();l((u-g.left)/g.width*100)};t.addEventListener("pointerdown",u=>{p=!0,t.setPointerCapture(u.pointerId),d(u.clientX)}),t.addEventListener("pointermove",u=>{p&&d(u.clientX)}),t.addEventListener("pointerup",()=>{p=!1}),s.addEventListener("keydown",u=>{u.key==="ArrowLeft"?(u.preventDefault(),l(o-5)):u.key==="ArrowRight"?(u.preventDefault(),l(o+5)):u.key==="Home"?(u.preventDefault(),l(0)):u.key==="End"&&(u.preventDefault(),l(100))})}const ae=[{id:"vocals",label:"Vocals / Lead",color:"#d0762f",top:22.86,height:8.84},{id:"backing",label:"Backing Vocals",color:"#b43f9c",top:31.7,height:8.84},{id:"drums",label:"Drums",color:"#35a374",top:40.54,height:8.84},{id:"bass",label:"Bass",color:"#2f6fd6",top:49.38,height:8.84},{id:"guitar",label:"Guitar",color:"#a9b21f",top:58.21,height:8.84},{id:"piano",label:"Piano",color:"#7a48d6",top:67.05,height:8.84},{id:"other",label:"Other",color:"#2a93c4",top:75.89,height:8.84},{id:"instrumental",label:"Instrumental (3–7)",color:"#3fc8ff",top:40.54,height:44.19}];function _e(e){e.innerHTML=`
    <section id="stems" class="section-block stem-section grid-bg" aria-labelledby="stem-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Vocal & AI // Source Separation",id:"Vokal & AI // Pemisah Stem"})}</span>
          <h2 id="stem-title" class="section-title">
            <strong>7 Stems</strong> + Instrumental — ${n({en:"One click offline",id:"Satu klik offline"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Separate any mixed track into Lead Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, and Instrumental. Choose Multitrack tracks or Consolidate into one bounced track directly inside Evo Studio.",id:"Pisahkan lagu campuran menjadi Lead Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, dan Instrumental. Pilih mode Multitrack atau Consolidate menjadi satu track langsung di Evo Studio."})}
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
              ${ae.map((i,s)=>`
                <button type="button" class="stem-pill ${s===0?"is-active":""}" data-stem-pill="${s}" style="--st-c:${i.color}">
                  <i aria-hidden="true"></i>
                  <span>${i.label}</span>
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
                style="--st-c:${ae[0].color}; top:${ae[0].top}%; height:${ae[0].height}%;"
              ></div>
              <div class="stem-mode-badges">
                <span>Multitrack</span>
                <span>Consolidate</span>
                <span>Mixdown</span>
              </div>
            </div>
            <p class="stage-caption" id="stem-note">
              ${n({en:"Real 7-stem separation of Blue Moonlite (112 BPM, 4/4) loaded directly in Evo Studio. Runs offline on GPU (with CPU fallback) using bundled Demucs & audio-separator models — zero internet required after install.",id:"Pemisahan 7 stem asli lagu Blue Moonlite (112 BPM, 4/4) yang dimuat langsung di Evo Studio. Berjalan offline di GPU (dengan cadangan CPU) memakai model Demucs & audio-separator bawaan — tanpa internet."})}
            </p>
          </div>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-stem-pill]")),a=e.querySelector("#stem-band");t.forEach((i,s)=>{i.addEventListener("click",()=>{const o=ae[s];t.forEach((l,p)=>l.classList.toggle("is-active",p===s)),a&&(a.style.setProperty("--st-c",o.color),a.style.top=`${o.top}%`,a.style.height=`${o.height}%`,a.classList.add("is-lit"))})})}const re=[{id:"default",label:{en:"Default Console",id:"Konsol Default"},img:"/evostudio-assets/captures/mixer-routing-default.webp",desc:{en:"Clean channel strip console with input gain, low cut, 48V indicator, expandable Inserts & Sends racks, dual pan, and OUT/IN jacks at the base of every strip.",id:"Konsol strip channel bersih dengan input gain, low cut, indikator 48V, rak Inserts & Sends yang bisa diperluas, dual pan, serta jack OUT/IN di dasar tiap strip."},badges:["Inserts Rack","Sends (Pre/Post)","OUT / IN Jacks"]},{id:"bass",label:{en:"Bass Multi-Path",id:"Bass Multi-Jalur"},img:"/evostudio-assets/captures/mixer-routing-bass.webp",desc:{en:"Blue Moonlite Bass channel (Track 4) selected: follow 3 simultaneous real routing cables — main output routed to Rhythm Bus (8), FX Send to FX Bus (9, -7.5 dB), and Sidechain feed to Guitar (5, -9.5 dB).",id:"Channel Bass Blue Moonlite (Track 4) dipilih: ikuti 3 kabel routing asli sekaligus — output utama ke Rhythm Bus (8), FX Send ke FX Bus (9, -7.5 dB), dan Sidechain ke Guitar (5, -9.5 dB)."},badges:["Bass → Rhythm Bus","Bass → FX Bus (-7.5 dB)","SC → Guitar (-9.5 dB)"]},{id:"multi",label:{en:"Multi-Channel Web",id:"Multi-Channel"},img:"/evostudio-assets/captures/mixer-routing-multi.webp",desc:{en:"Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.",id:"Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan."},badges:["Multi-Select","Parallel Sends","Sidechain Web"]},{id:"master",label:{en:"Master / Bus In",id:"Masuk ke Master / Bus"},img:"/evostudio-assets/captures/mixer-routing-master.webp",desc:{en:"Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.",id:"Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung."},badges:["Incoming Paths","Bus Summing","Zero-Loop Protection"]}];function Ze(e){e.innerHTML=`
    <section id="mixer-routing" class="section-block routing-section" aria-labelledby="routing-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Mixer // Visual Signal Flow",id:"Mixer // Alur Sinyal Visual"})}</span>
          <h2 id="routing-title" class="section-title">
            <strong>Interactive Routing</strong> — ${n({en:"Real cables, zero mockups",id:"Kabel asli, tanpa rekayasa"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Click channels below to crossfade directly between real captured cable states of Evo Studio’s mixer — including the Bass channel feeding multiple paths (Bus output, FX send, and sidechain).",id:"Klik channel di bawah untuk beralih langsung antar tangkapan asli kondisi kabel routing mixer Evo Studio — termasuk channel Bass yang mengirim ke banyak jalur sekaligus (Bus, FX send, dan sidechain)."})}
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
              ${n(l.label)}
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
        <p class="stage-caption" id="routing-desc">${n(re[1].desc)}</p>

        <div class="routing-note reveal">
          <span class="legend-chip pre"><i></i>${n({en:"Yellow: Pre-fader send",id:"Kuning: Send pre-fader"})}</span>
          <span class="legend-chip post"><i></i>${n({en:"Blue: Post-fader / Output cable",id:"Biru: Kabel post-fader / Output"})}</span>
          <span class="legend-chip sc"><i></i>${n({en:"Green ring: Sidechain input",id:"Cincin hijau: Input sidechain"})}</span>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-route-idx]")),a=Array.from(e.querySelectorAll("[data-route-img]")),i=e.querySelector("#routing-desc"),s=e.querySelector("#routing-badges"),o=l=>{const p=re[l];t.forEach((d,u)=>{d.classList.toggle("is-active",u===l),d.setAttribute("aria-selected",String(u===l))}),a.forEach((d,u)=>d.classList.toggle("is-active",u===l)),i&&(i.innerHTML=n(p.desc)),s&&(s.innerHTML=p.badges.map(d=>`<span class="r-badge">${d}</span>`).join(""))};t.forEach((l,p)=>l.addEventListener("click",()=>o(p))),o(1)}const ie=[{id:"eq",name:"Evo-EQ",cat:"eq",desc:{en:"5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.",id:"EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time."}},{id:"filter",name:"Evo-Filter",cat:"eq",desc:{en:"Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.",id:"Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus."}},{id:"clarity",name:"Evo-Clarity",cat:"eq",desc:{en:"Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.",id:"Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master."}},{id:"lowair",name:"Evo-LowAir",cat:"eq",desc:{en:"Sub-harmonic and low-end weight generator for tight kick and bass foundation.",id:"Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass."}},{id:"comp",name:"Evo-Comp",cat:"dynamics",desc:{en:"Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.",id:"Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release."}},{id:"fet",name:"Evo-FET",cat:"dynamics",desc:{en:"Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.",id:"Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass."}},{id:"optowhite",name:"Evo-White",cat:"dynamics",desc:{en:"Classic optical leveling amplifier with smooth, program-dependent vocal compression.",id:"Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal."}},{id:"optoblack",name:"Evo-Black",cat:"dynamics",desc:{en:"Faster optical compressor character delivering thicker tone and controlled peaks.",id:"Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak."}},{id:"vca",name:"Evo-VCA",cat:"dynamics",desc:{en:"Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.",id:"Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo."}},{id:"gate",name:"Evo-Gate",cat:"dynamics",desc:{en:"Precision noise gate & expander to tighten bleed and sculpt percussive tails.",id:"Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi."}},{id:"deesser",name:"Evo-DeEsser",cat:"dynamics",desc:{en:"Targeted sibilance controller that tames harsh vocal ess-sounds naturally.",id:"Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami."}},{id:"multiband",name:"Evo-Dynamic",cat:"dynamics",desc:{en:"Multiband dynamics processor for surgical frequency-specific compression and expansion.",id:"Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi."}},{id:"limiter",name:"Evo-Limiter",cat:"dynamics",desc:{en:"Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.",id:"Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih."}},{id:"transient",name:"Evo-Transient",cat:"dynamics",desc:{en:"Independent attack and sustain shaper for drums, guitars, and rhythmic loops.",id:"Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis."}},{id:"saturator",name:"Evo-Saturn",cat:"color",desc:{en:"Harmonic tape and tube saturation with blend control for warmth and density.",id:"Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan."}},{id:"distortion",name:"Evo-Distort",cat:"color",desc:{en:"Multi-character drive & distortion engine ranging from subtle grit to full crunch.",id:"Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh."}},{id:"waveshaper",name:"Evo-Shaper",cat:"color",desc:{en:"Custom curve waveshaper for creative harmonic sculpting and soft clipping.",id:"Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping."}},{id:"vinyl",name:"Evo-Vinyl",cat:"color",desc:{en:"Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.",id:"Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat."}},{id:"delay",name:"Evo-Delay",cat:"space",desc:{en:"Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.",id:"Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi."}},{id:"reverb",name:"Evo-Reverb",cat:"space",desc:{en:"Lush algorithmic room, plate, and hall reverb with clean decay shaping.",id:"Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih."}},{id:"modulation",name:"Evo-Mod",cat:"space",desc:{en:"Stereo chorus, flanger, and phaser modulation suite for movement and depth.",id:"Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara."}},{id:"imager",name:"Evo-Image",cat:"space",desc:{en:"Stereo width and imaging processor with mono-compatibility and stereoize controls.",id:"Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize."}}],Je=[{id:"all",label:{en:"All 22 Plugins",id:"Semua 22 Plugin"}},{id:"eq",label:{en:"EQ & Tone",id:"EQ & Warna Nada"}},{id:"dynamics",label:{en:"Dynamics",id:"Dinamika"}},{id:"color",label:{en:"Saturation & Color",id:"Saturasi & Karakter"}},{id:"space",label:{en:"Space & Mod",id:"Ruang & Modulasi"}}];function et(e){e.innerHTML=`
    <section id="plugins" class="section-block plugins-section grid-bg" aria-labelledby="plugins-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Built-in DSP Suite // 22 Processors",id:"Suite DSP Bawaan // 22 Prosesor"})}</span>
          <h2 id="plugins-title" class="section-title">
            <strong>EvoFX</strong> ${n({en:"Plugin Suite",id:"Plugin Suite"})}
          </h2>
          <p class="section-lead">
            ${n({en:"22 native processors built directly into Evo Studio’s mixer and Event FX racks — every single card below is an unaltered capture of the real plugin panel. Click any plugin to inspect at full resolution.",id:"22 prosesor native yang terpasang langsung di rak mixer dan Event FX Evo Studio — setiap kartu di bawah adalah tangkapan asli tanpa edit. Klik plugin mana saja untuk melihat ukuran penuh."})}
          </p>
        </div>

        <div class="fx-filters reveal" role="tablist" aria-label="Filter EvoFX plugins">
          ${Je.map((h,v)=>`
            <button type="button" role="tab" class="filter-pill ${v===0?"is-active":""}" aria-selected="${v===0}" data-fx-cat="${h.id}">
              ${n(h.label)}
            </button>
          `).join("")}
        </div>

        <div class="fx-grid reveal" id="fx-grid">
          ${ie.map(h=>`
            <button type="button" class="fx-card" data-fx-id="${h.id}" data-cat="${h.cat}" aria-label="Inspect ${h.name}">
              <div class="fx-thumb">
                <img
                  src="/evostudio-assets/captures/evofx-${h.id}.webp"
                  alt="${h.name} native plugin panel capture"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-missing')"
                />
                <span class="missing-badge">MISSING</span>
              </div>
              <div class="fx-meta">
                <strong>${h.name}</strong>
                <span>${h.cat.toUpperCase()}</span>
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
              <h3>${n({en:"EvoFX Live in the Console",id:"EvoFX Langsung di Konsol"})}</h3>
              <p>${n({en:"Drag any EvoFX or VST3 plugin straight into mixer insert slots or Event FX racks.",id:"Seret plugin EvoFX atau VST3 langsung ke slot insert mixer atau rak Event FX."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/evopad-1.webp" alt="EvoPad Drum and Sample Pad Instrument" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">INSTRUMENT</span>
              <h3>EvoPad &amp; EvoSample</h3>
              <p>${n({en:"16-pad multi-layer sampler with filter, ADSR, pitch & FX, plus full chromatic EvoSample keyboard mapping.",id:"Sampler multi-layer 16 pad dengan filter, ADSR, pitch & FX, serta pemetaan tuts kromatik EvoSample."})}</p>
            </div>
          </article>
          <article class="extra-card capture-frame">
            <img src="/evostudio-assets/captures/dialog-export-mixdown.webp" alt="Export Mixdown dialog with multi-format WAV, M4A, MP3" loading="lazy" />
            <div class="extra-copy">
              <span class="extra-tag">MULTI EXPORT</span>
              <h3>${n({en:"Multi Mixdown & Stem Render",id:"Multi Mixdown & Render Stem"})}</h3>
              <p>${n({en:"Export WAV, M4A, and MP3 simultaneously with marker/loop ranges, loudness normalization (-14 LUFS), and tail.",id:"Ekspor WAV, M4A, dan MP3 sekaligus dengan rentang marker/loop, normalisasi loudness (-14 LUFS), dan tail."})}</p>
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
            <button type="button" class="btn-ghost" id="fx-prev">← ${n({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="fx-counter" class="dialog-counter">1 / 22</span>
            <button type="button" class="btn-ghost" id="fx-next">${n({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=Array.from(e.querySelectorAll(".fx-card")),a=Array.from(e.querySelectorAll("[data-fx-cat]")),i=e.querySelector("#fx-dialog"),s=e.querySelector("#fx-dialog-img"),o=e.querySelector("#fx-dialog-title"),l=e.querySelector("#fx-dialog-cat"),p=e.querySelector("#fx-dialog-desc"),d=e.querySelector("#fx-counter");let u=0;a.forEach(h=>{h.addEventListener("click",()=>{const v=h.dataset.fxCat||"all";a.forEach(c=>{const k=c===h;c.classList.toggle("is-active",k),c.setAttribute("aria-selected",String(k))}),t.forEach(c=>{c.hidden=v!=="all"&&c.dataset.cat!==v})})});const g=h=>{u=(h+ie.length)%ie.length;const v=ie[u];s&&(s.src=`/evostudio-assets/captures/evofx-${v.id}.webp`,s.alt=`${v.name} native plugin panel capture`),o&&(o.textContent=v.name),l&&(l.textContent=`EVOFX // ${v.cat.toUpperCase()}`),p&&(p.innerHTML=n(v.desc)),d&&(d.textContent=`${u+1} / ${ie.length}`),i&&!i.open&&i.showModal()};t.forEach((h,v)=>h.addEventListener("click",()=>g(v))),e.querySelector("#fx-dialog-close")?.addEventListener("click",()=>i?.close()),e.querySelector("#fx-prev")?.addEventListener("click",()=>g(u-1)),e.querySelector("#fx-next")?.addEventListener("click",()=>g(u+1)),i?.addEventListener("click",h=>{h.target===i&&i.close()}),i?.addEventListener("keydown",h=>{h.key==="ArrowRight"?g(u+1):h.key==="ArrowLeft"&&g(u-1)})}const Q=[{slug:"kick",name:"Kick",key:"Q",color:"#2f6fd6",desc:"Punchy drum kick"},{slug:"snare",name:"Snare",key:"W",color:"#22dcff",desc:"Crisp studio snare"},{slug:"clap",name:"Clap",key:"E",color:"#e9c23a",desc:"Layered hand clap"},{slug:"hat",name:"Hi-Hat",key:"R",color:"#35a374",desc:"Metallic hi-hat"},{slug:"perc",name:"Perc",key:"A",color:"#7a48d6",desc:"Groove percussion hit"},{slug:"perc-2",name:"Perc 2",key:"S",color:"#d63fc0",desc:"Secondary percussion accent"},{slug:"shaker",name:"Shaker",key:"D",color:"#ff7a2e",desc:"Tight shaker hit"},{slug:"crash",name:"Crash",key:"F",color:"#ff5c63",desc:"Bright crash cymbal"}],pe=16,Me=new Map([[0,[0,4,8,12]],[1,[4,12]],[2,[4,12]],[3,[2,6,10,14]],[4,[3,11]],[5,[7,15]],[6,[0,2,4,6,8,10,12,14]],[7,[0]]]),tt=new Map([[0,[0,3,6,10]],[1,[4,12]],[2,[12,15]],[3,[0,2,4,6,8,10,12,14]],[4,[7,9]],[5,[14]],[6,[1,5,9,13]],[7,[0,8]]]);function at(e){const t=Q.map(()=>Array(pe).fill(!1));Me.forEach((m,f)=>m.forEach(S=>t[f][S]=!0));const a=Q.map(()=>({pitch:1,filter:16e3}));e.innerHTML=`
    <section id="pad-playground" class="section-block pg-section" aria-labelledby="pg-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Interactive Lab // 16-Step Sequencer",id:"Lab Interaktif // Sequencer 16-Step"})}</span>
          <h2 id="pg-title" class="section-title">
            <strong>Pad</strong> Playground
          </h2>
          <p class="section-lead">
            ${n({en:"Play the custom 8-pad Drum & Percussion kit (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) with keys Q W E R / A S D F. Drag vertically on a pad to shift pitch, horizontally to sweep the low-pass filter, build a 16-step beat, or hit Explode.",id:"Mainkan 8 sampel Drum & Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) dengan tombol Q W E R / A S D F. Seret vertikal di pad untuk ubah pitch, horizontal untuk filter low-pass, susun pola 16-step, atau tekan Explode."})}
          </p>
        </div>

        <div class="pg-shell reveal">
          <div class="pg-topbar">
            <div class="pg-transport">
              <button type="button" class="btn-primary pg-play-btn" id="pg-play">
                ${n({en:"Play Pattern",id:"Putar Pola"})}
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
              <button type="button" class="btn-ghost" data-pg-preset="clear">${n({en:"Clear",id:"Bersihkan"})}</button>
              <button type="button" class="btn-ghost pg-explode-btn" id="pg-explode" data-magnetic>
                ${n({en:"Explode 3D",id:"Explode 3D"})}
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
              ${Q.map((m,f)=>`
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${f}"
                  data-cursor="pad"
                  style="--pc:${m.color}"
                  aria-label="${m.name} pad (key ${m.key}). ${m.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${m.key}</span>
                  <strong>${m.name}</strong>
                  <small class="pg-readout" id="pg-read-${f}">1.00× · 16kHz</small>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${Q.map((m,f)=>`
                <div class="pg-seq-row" style="--pc:${m.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${f}">${m.name}</button>
                  <div class="pg-steps">
                    ${Array.from({length:pe},(S,A)=>{const B=t[f][A];return`<button type="button" class="pg-step ${A%4===0?"is-beat":""} ${B?"is-on":""}" data-row="${f}" data-step="${A}" aria-pressed="${B}" aria-label="${m.name} step ${A+1}"></button>`}).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <p class="sr-only">${n({en:"Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.",id:"Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah."})}</p>
        </div>
      </div>
    </section>
  `;const i=e.querySelector("#pg-pads"),s=Array.from(e.querySelectorAll("[data-pg-pad]")),o=e.querySelector("#pg-play"),l=e.querySelector("#pg-bpm"),p=e.querySelector("#pg-bpm-out"),d=e.querySelector("#pg-explode"),u=Array.from(e.querySelectorAll(".pg-step")),g=e.querySelector("#pg-wave"),h=e.querySelector("#pg-fft"),v=m=>{const f=Q[m],S=a[m];M.triggerSample(`/evostudio-assets/audio/playground/${f.slug}`,S.pitch,S.filter,.85);const A=s[m];A&&(A.classList.add("is-hit"),setTimeout(()=>A.classList.remove("is-hit"),160))};s.forEach((m,f)=>{let S=!1,A=0,B=0,T=1,V=16e3;m.addEventListener("pointerdown",q=>{S=!0,A=q.clientX,B=q.clientY,T=a[f].pitch,V=a[f].filter,m.setPointerCapture(q.pointerId),v(f)}),m.addEventListener("pointermove",q=>{if(!S)return;const O=B-q.clientY,_=q.clientX-A;if(Math.abs(O)<4&&Math.abs(_)<4)return;const j=Math.max(.5,Math.min(2,T+O/140)),X=Math.max(300,Math.min(2e4,V+_*120));a[f]={pitch:j,filter:X};const Z=e.querySelector(`#pg-read-${f}`);if(Z){const se=X>=1e3?`${(X/1e3).toFixed(1)}kHz`:`${Math.round(X)}Hz`;Z.textContent=`${j.toFixed(2)}× · ${se}`}}),m.addEventListener("pointerup",()=>{S=!1})});const c={q:0,w:1,e:2,r:3,a:4,s:5,d:6,f:7};document.addEventListener("keydown",m=>{if(m.ctrlKey||m.metaKey||m.altKey||m.repeat)return;const f=m.target?.tagName;if(f==="INPUT"||f==="TEXTAREA"||f==="SELECT")return;const S=c[m.key.toLowerCase()];S!=null&&v(S)});const k=()=>{u.forEach(m=>{const f=Number(m.dataset.row),S=Number(m.dataset.step),A=t[f][S];m.classList.toggle("is-on",A),m.setAttribute("aria-pressed",String(A))})};u.forEach(m=>{m.addEventListener("click",()=>{const f=Number(m.dataset.row),S=Number(m.dataset.step);t[f][S]=!t[f][S],k(),t[f][S]&&v(f)})}),e.querySelectorAll("[data-pg-audition]").forEach(m=>m.addEventListener("click",()=>v(Number(m.dataset.pgAudition)))),e.querySelectorAll("[data-pg-preset]").forEach(m=>{m.addEventListener("click",()=>{const f=m.dataset.pgPreset;t.forEach(S=>S.fill(!1)),f==="pulse"?Me.forEach((S,A)=>S.forEach(B=>t[A][B]=!0)):f==="drop"&&tt.forEach((S,A)=>S.forEach(B=>t[A][B]=!0)),k()})});let b=0,y=-1,E=112,r=!1;const w=()=>{r=!1,window.clearInterval(b),y=-1,u.forEach(m=>m.classList.remove("is-now")),o&&(o.innerHTML=n({en:"Play Pattern",id:"Putar Pola"}))},$=()=>{r=!0;const m=60/E/4*1e3;window.clearInterval(b);const f=()=>{y=(y+1)%pe,u.forEach(S=>S.classList.toggle("is-now",Number(S.dataset.step)===y)),Q.forEach((S,A)=>{t[A][y]&&v(A)})};f(),b=window.setInterval(f,m),o&&(o.innerHTML=n({en:"Stop Pattern",id:"Hentikan Pola"}))};o?.addEventListener("click",()=>r?w():$()),l?.addEventListener("input",()=>{E=Number(l.value),p&&(p.textContent=String(E)),r&&$()});let L=!1;d?.addEventListener("click",()=>{L=!L,i?.classList.toggle("is-exploded",L),d&&(d.innerHTML=n(L?{en:"Reassemble",id:"Satukan Kembali"}:{en:"Explode 3D",id:"Explode 3D"})),N()||s.forEach((m,f)=>{if(!L)m.style.transform="";else{const S=(f%4-1.5)*34,A=(Math.floor(f/4)-.5)*44,B=60+f%3*45,T=(Math.floor(f/4)-.5)*-28,V=(f%4-1.5)*18;m.style.transform=`perspective(900px) translate3d(${S}px, ${A}px, ${B}px) rotateX(${T}deg) rotateY(${V}deg)`}})});const P=g?.getContext("2d"),x=h?.getContext("2d"),C=new Uint8Array(512),F=new Uint8Array(256),D=()=>{const m=M.analyser;if(P&&g){const f=g.width,S=g.height;if(P.clearRect(0,0,f,S),P.strokeStyle="#3fc8ff",P.lineWidth=2,P.beginPath(),m){m.getByteTimeDomainData(C);for(let A=0;A<C.length;A++){const B=A/(C.length-1)*f,T=C[A]/255*S;A===0?P.moveTo(B,T):P.lineTo(B,T)}}else P.moveTo(0,S/2),P.lineTo(f,S/2);P.stroke()}if(x&&h){const f=h.width,S=h.height;x.clearRect(0,0,f,S);const A=48,B=f/A-2;m&&m.getByteFrequencyData(F);for(let T=0;T<A;T++){const V=m?F[T*2]/255:.03,q=Math.max(3,V*S),O=x.createLinearGradient(0,S,0,0);O.addColorStop(0,"#1d5fd6"),O.addColorStop(.65,"#3fc8ff"),O.addColorStop(1,"#74e6ff"),x.fillStyle=O,x.fillRect(T*(B+2),S-q,B,q)}}N()||requestAnimationFrame(D)};D()}const me=[{name:"Vocals",color:"#FF4F93"},{name:"Backing",color:"#D44BE0"},{name:"Drums",color:"#3B8CFF"},{name:"Bass",color:"#2FB57C"},{name:"Guitar",color:"#FF7A2E"},{name:"Piano",color:"#E6B422"},{name:"Other",color:"#22C4C4"}];function it(e){const t=Array(me.length).fill(0);let a=0,i=0;e.innerHTML=`
    <section id="metering" class="section-block meter-section grid-bg" aria-labelledby="meter-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Real-Time Telemetry // Zero Fake Data",id:"Telemetri Real-Time // Tanpa Data Palsu"})}</span>
          <h2 id="meter-title" class="section-title">
            ${n({en:"Live Console",id:"Konsol"})} <strong>Metering</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Every LED meter bar and peak-hold line below reads real-time audio levels straight from Blue Moonlite’s 7 stems and stereo AnalyserNode — zero random animation.",id:"Setiap bar meter LED dan garis peak-hold di bawah membaca level audio asli langsung dari 7 stem Blue Moonlite dan AnalyserNode stereo — nol animasi acak."})}
          </p>
        </div>

        <div class="meter-console reveal">
          <div class="meter-head">
            <button type="button" class="btn-primary" id="meter-play">
              ${n({en:"Play / Stop Blue Moonlite",id:"Putar / Hentikan Blue Moonlite"})}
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
          <p class="sr-only">${n({en:"Real-time stereo and 7-stem peak meters driven directly by Blue Moonlite audio playback.",id:"Meter puncak stereo dan 7-stem real-time yang digerakkan langsung oleh audio Blue Moonlite."})}</p>
        </div>
      </div>
    </section>
  `,e.querySelector("#meter-play")?.addEventListener("click",()=>M.toggleSong()),e.querySelectorAll("[data-mc-mute]").forEach(d=>d.addEventListener("click",()=>M.toggleMute(Number(d.dataset.mcMute)))),e.querySelectorAll("[data-mc-solo]").forEach(d=>d.addEventListener("click",()=>M.toggleSolo(Number(d.dataset.mcSolo)))),e.querySelector("#mc-master-mute")?.addEventListener("click",()=>M.toggleMasterMute());const s=e.querySelector("#meter-master-fader"),o=e.querySelector("#meter-master-db");s?.addEventListener("input",()=>{const d=Number(s.value)/100;M.setMasterGain(d),o&&(o.textContent=d<=.005?"-∞ dB":`${(20*Math.log10(d)).toFixed(1)} dB`)});const l=d=>d<.002?"-∞":`${(20*Math.log10(d)).toFixed(1)}`,p=()=>{const d=M.snapshot(),u=M.getStereoPeaks();for(let E=0;E<me.length;E++){const r=M.isAudible(E),w=d.playing&&r?Math.min(1,d.levels[E]||0):0,$=Math.pow(w,.55);t[E]=$>=t[E]?$:Math.max(0,t[E]-.008);const L=e.querySelector(`#mc-bar-${E}`),P=e.querySelector(`#mc-hold-${E}`),x=e.querySelector(`#mc-db-${E}`);L&&(L.style.transform=`scaleY(${Math.max(.015,$).toFixed(3)})`),P&&(P.style.bottom=`${(t[E]*100).toFixed(1)}%`),x&&(x.textContent=d.playing&&r?l(w):"-∞");const C=e.querySelector(`[data-mc-mute="${E}"]`),F=e.querySelector(`[data-mc-solo="${E}"]`);C?.setAttribute("aria-pressed",String(d.mute[E])),F?.setAttribute("aria-pressed",String(d.solo[E]))}const g=Math.pow(u.left,.55),h=Math.pow(u.right,.55);a=g>=a?g:Math.max(0,a-.008),i=h>=i?h:Math.max(0,i-.008);const v=e.querySelector("#mc-bar-l"),c=e.querySelector("#mc-bar-r"),k=e.querySelector("#mc-hold-l"),b=e.querySelector("#mc-hold-r"),y=e.querySelector("#mc-db-master");v&&(v.style.transform=`scaleY(${Math.max(.015,g).toFixed(3)})`),c&&(c.style.transform=`scaleY(${Math.max(.015,h).toFixed(3)})`),k&&(k.style.bottom=`${(a*100).toFixed(1)}%`),b&&(b.style.bottom=`${(i*100).toFixed(1)}%`),y&&(y.textContent=l(Math.max(u.left,u.right))),e.querySelector("#mc-master-mute")?.setAttribute("aria-pressed",String(M.getMasterMuted())),requestAnimationFrame(p)};p()}const le=[{id:"evo-blue",label:"Evo Blue",swatch:"#2d7bff",bg:"#10151e",desc:{en:"Signature electric blue studio look — balanced contrast for long mixing sessions.",id:"Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang."}},{id:"dark-neon",label:"Dark Neon",swatch:"#22dcff",bg:"#010304",desc:{en:"Deep OLED black with cyan/neon glow accents engineered for dim live stages.",id:"Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap."}},{id:"teal-orange",label:"Teal Orange",swatch:"#ffad56",bg:"#242424",desc:{en:"Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.",id:"Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning."}}],st=[{id:"session",label:{en:"Session View",id:"Session View"}},{id:"mixer",label:{en:"Mixer Console",id:"Konsol Mixer"}},{id:"show",label:{en:"Show Page",id:"Show Page"}}];function nt(e){let t="evo-blue",a="session";e.innerHTML=`
    <section id="themes" class="section-block themes-section" aria-labelledby="themes-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Visual Identity // Instant Switch",id:"Identitas Visual // Ganti Instan"})}</span>
          <h2 id="themes-title" class="section-title">
            ${n({en:"Three Themes.",id:"Tiga Tema."})} <strong>${n({en:"Same Engine.",id:"Mesin Sama."})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Switch Evo Studio live without restarting: Evo Blue, Dark Neon, and Teal Orange. Every image below is the exact same screen captured in all three native themes.",id:"Ganti tema Evo Studio langsung tanpa restart: Evo Blue, Dark Neon, dan Teal Orange. Setiap gambar di bawah adalah layar yang persis sama dalam ketiga tema asli."})}
          </p>
        </div>

        <div class="theme-controls reveal">
          <div class="theme-toggles" role="tablist" aria-label="Interface theme">
            ${le.map((g,h)=>`
              <button
                type="button"
                role="tab"
                class="theme-btn ${h===0?"is-active":""}"
                aria-selected="${h===0}"
                data-theme-id="${g.id}"
                style="--tc:${g.swatch}; --tb:${g.bg}"
              >
                <span class="t-swatch" aria-hidden="true"></span>
                <span>${g.label}</span>
              </button>
            `).join("")}
          </div>

          <div class="view-toggles" role="group" aria-label="Screen view">
            ${st.map((g,h)=>`
              <button type="button" class="view-btn ${h===0?"is-active":""}" data-view-id="${g.id}">
                ${n(g.label)}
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
        <p class="stage-caption" id="theme-desc">${n(le[0].desc)}</p>
      </div>
    </section>
  `;const i=e.querySelector("#theme-img-a"),s=e.querySelector("#theme-img-b"),o=e.querySelector("#theme-badge"),l=e.querySelector("#theme-desc"),p=e.querySelector("#theme-stage");let d=!0;const u=()=>{const g=le.find(k=>k.id===t)||le[0],h=`/evostudio-assets/captures/${a}-${t}.webp`,v=d?s:i,c=d?i:s;!v||!c||(v.src=h,v.alt=`Evo Studio ${a} in ${g.label} theme`,v.classList.add("is-morphing"),v.onload=()=>{v.classList.add("is-visible"),c.classList.remove("is-visible"),setTimeout(()=>v.classList.remove("is-morphing"),550)},v.complete&&(v.classList.add("is-visible"),c.classList.remove("is-visible"),setTimeout(()=>v.classList.remove("is-morphing"),550)),d=!d,o&&(o.textContent=`${g.label.toUpperCase()} // ${a.toUpperCase()}`),l&&(l.innerHTML=n(g.desc)),p&&(p.style.borderColor=`${g.swatch}77`))};e.querySelectorAll("[data-theme-id]").forEach(g=>{g.addEventListener("click",()=>{t=g.dataset.themeId||"evo-blue",e.querySelectorAll("[data-theme-id]").forEach(h=>{const v=h===g;h.classList.toggle("is-active",v),h.setAttribute("aria-selected",String(v))}),u()})}),e.querySelectorAll("[data-view-id]").forEach(g=>{g.addEventListener("click",()=>{a=g.dataset.viewId||"session",e.querySelectorAll("[data-view-id]").forEach(h=>h.classList.toggle("is-active",h===g)),u()})})}function ot(e){e.innerHTML=`
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Motion Showcase // 3 Moments",id:"Momen Gerak // 3 Adegan"})}</span>
          <h2 id="moments-title" class="section-title">
            ${n({en:"Precision in",id:"Presisi dalam"})} <strong>${n({en:"Motion",id:"Gerak"})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Three curated cinematic interactions built strictly with CSS/SVG transforms over real Evo Studio captures — zero re-rendered UI.",id:"Tiga interaksi sinematik pilihan yang dibuat murni dengan transformasi CSS/SVG di atas tangkapan asli Evo Studio — nol UI palsu."})}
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
            <h3>01 // ${n({en:"Playhead Sweep",id:"Sapuan Playhead"})}</h3>
            <p>${n({en:"Watch the timeline playhead glide smoothly across real clips as each lane illuminates in sequence.",id:"Lihat playhead menyapu mulus melintasi klip asli sementara tiap lajur menyala berurutan."})}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console zoom into plugin" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-eq.webp" alt="Evo-EQ full plugin reveal" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${n({en:"Zoom to Plugin",id:"Zoom ke Plugin"})}
              </button>
            </div>
            <h3>02 // ${n({en:"Insert → Plugin Reveal",id:"Insert → Panel Plugin"})}</h3>
            <p>${n({en:"Click to dolly straight into the mixer insert rack and reveal the full-size Evo-EQ processor panel.",id:"Klik untuk zoom masuk ke rak insert mixer dan menampilkan panel penuh Evo-EQ."})}</p>
          </article>

          <!-- Moment 3: Live Stage Glitch Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View glitch transition" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${n({en:"Enter Stage Mode",id:"Masuk Mode Panggung"})}
              </button>
            </div>
            <h3>03 // ${n({en:"Stage Cue Glitch",id:"Transisi Glitch Panggung"})}</h3>
            <p>${n({en:"Crisp chromatic-shift cue transition when leaping from studio arrangement into Performance View.",id:"Transisi kilat kromatik saat berpindah dari aransemen studio ke Performance View."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#moment-zoom"),a=e.querySelector("#mz-trigger");a?.addEventListener("click",()=>{const o=t?.classList.toggle("is-zoomed");a.innerHTML=n(o?{en:"Back to Mixer",id:"Kembali ke Mixer"}:{en:"Zoom to Plugin",id:"Zoom ke Plugin"})});const i=e.querySelector("#moment-glitch");e.querySelector("#mg-trigger")?.addEventListener("click",()=>{i&&(i.classList.remove("is-glitching"),i.offsetWidth,i.classList.add("is-glitching"),setTimeout(()=>i.classList.remove("is-glitching"),700))})}function rt(e){e.innerHTML=`
    <section id="cta" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${n({en:"Release Distribution",id:"Distribusi Rilis"})}</span>
        <h2 id="cta-title" class="section-title">
          ${n({en:"Ready to enter Evo Studio?",id:"Siap masuk ke Evo Studio?"})}
        </h2>
        <p class="section-lead cta-lead">
          ${n({en:"Official Windows and Apple Silicon macOS installers are being finalized for public distribution. Public download links will be enabled once Evolution Digital Studio confirms the release package.",id:"Installer resmi Windows dan macOS Apple Silicon sedang difinalisasi untuk distribusi publik. Tautan unduhan akan diaktifkan setelah Evolution Digital Studio mengonfirmasi paket rilisnya."})}
        </p>

        <div class="cta-platforms">
          <article class="platform-card" aria-disabled="true">
            <span class="platform-os">Windows</span>
            <span class="platform-meta">${n({en:"Windows 10/11 (64-bit)",id:"Windows 10/11 (64-bit)"})}</span>
            <span class="platform-status">${n({en:"Distribution pending confirmation",id:"Menunggu konfirmasi distribusi"})}</span>
          </article>
          <article class="platform-card" aria-disabled="true">
            <span class="platform-os">macOS</span>
            <span class="platform-meta">${n({en:"Apple Silicon (M-series)",id:"Apple Silicon (seri M)"})}</span>
            <span class="platform-status">${n({en:"Distribution pending confirmation",id:"Menunggu konfirmasi distribusi"})}</span>
          </article>
        </div>

        <button type="button" class="btn-primary cta-magnetic" id="cta-notify-btn" data-magnetic data-magnetic-strength="12">
          ${n({en:"Download Links — Coming Soon",id:"Tautan Download — Segera Hadir"})}
        </button>
        <p class="cta-note" id="cta-note" role="status" aria-live="polite"></p>
      </div>

      <footer class="site-footer container">
        <div class="footer-brand">
          <img src="/logo-disc.webp" alt="Evolution Digital Studio" width="32" height="32" loading="lazy" />
          <span>© 2026 Evolution Digital Studio</span>
        </div>
        <div class="footer-links">
          <a href="/">${n({en:"All Evo Apps",id:"Semua Aplikasi Evo"})}</a>
          <a href="#features">${n({en:"Features",id:"Fitur"})}</a>
          <a href="#plugins">${n({en:"EvoFX Suite",id:"Suite EvoFX"})}</a>
          <a href="#intro">${n({en:"Back to top",id:"Kembali ke atas"})}</a>
        </div>
      </footer>
    </section>
  `;const t=e.querySelector("#cta-notify-btn"),a=e.querySelector("#cta-note");t?.addEventListener("click",()=>{a&&(a.innerHTML=n({en:"No active download links are attached yet — awaiting distribution confirmation from Evolution Digital Studio.",id:"Belum ada tautan unduhan aktif — menunggu konfirmasi distribusi dari Evolution Digital Studio."}))})}function lt(e){e.innerHTML=`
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
        <a href="#live-console">${n({en:"Console",id:"Konsol"})}</a>
        <a href="#features">${n({en:"Features",id:"Fitur"})}</a>
        <a href="#midi-deep">MIDI</a>
        <a href="#evocorrector">Corrector</a>
        <a href="#mixer-routing">Routing</a>
        <a href="#plugins">EvoFX</a>
        <a href="#themes">${n({en:"Themes",id:"Tema"})}</a>
      </nav>
      <span class="mb-status" id="mb-status">${n({en:"Looping",id:"Loop"})}</span>
    </aside>
  `;const t=e.querySelector("#mb-play"),a=e.querySelector("#mb-pos"),i=e.querySelector("#mb-prog"),s=e.querySelector("#mb-status");t?.addEventListener("click",()=>M.toggleSong()),M.onChange(o=>{t?.setAttribute("aria-pressed",String(o.playing)),t?.classList.toggle("is-playing",o.playing||o.loading);const l=Math.floor(o.beat/4)+1,p=Math.floor(o.beat)%4;a&&(a.textContent=`${l}.${p+1}`),i&&(i.style.width=`${o.beat%G/G*100}%`),s&&(s.innerHTML=o.playing?n({en:"Playing · Loop",id:"Putar · Loop"}):o.loading?n({en:"Loading…",id:"Memuat…"}):n({en:"Paused",id:"Berhenti"}))})}function R(e,t){const a=document.getElementById(e);a&&t(a)}R("mount-intro",Ve);R("mount-hero3d",Ge);R("mount-console",Xe);R("mount-features",Ke);R("mount-midi",We);R("mount-score",Ye);R("mount-corrector",Qe);R("mount-stems",_e);R("mount-routing",Ze);R("mount-plugins",et);R("mount-pads",at);R("mount-metering",it);R("mount-themes",nt);R("mount-moments",ot);R("mount-cta",rt);R("mount-bottom-bar",lt);const Pe=document.getElementById("global-sound-btn"),xe=document.getElementById("global-sound-lbl");Pe?.addEventListener("click",()=>{M.toggleSound()});M.onChange(e=>{const t=e.playing&&!M.getMasterMuted();Pe?.setAttribute("aria-pressed",String(t)),xe&&(xe.textContent=t?"Sound On":e.loading?"Loading":"Sound Off")});Ie();Re();De();qe();Oe();M.startAutoplay();
