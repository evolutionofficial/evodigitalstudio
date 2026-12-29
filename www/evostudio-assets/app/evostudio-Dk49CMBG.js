(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const l of o.addedNodes)l.tagName==="LINK"&&l.rel==="modulepreload"&&s(l)}).observe(document,{childList:!0,subtree:!0});function a(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(i){if(i.ep)return;i.ep=!0;const o=a(i);fetch(i.href,o)}})();const N=7,oe=[0,16,24,48,56],ve=["Intro","Verse","Chorus","Bridge","Outro"],be=112,G=80;class Fe{ctx=null;worklet=null;masterGain=null;masterAnalyser=null;analyserL=null;analyserR=null;pendingSong=null;loadedPads=new Map;standaloneBuffers=new Map;loadingStandalone=new Map;version=0;soundEnabled=!0;wasPlayingBeforeHide=!1;listeners=new Set;gestureAttached=!1;state={playing:!1,loading:!1,stopped:!1,autoplayBlocked:!1,beat:0,bpm:be,key:0,section:0,queued:null,levels:Array(N).fill(0),pads:Array(8).fill(0),mute:Array(N).fill(!1),solo:Array(N).fill(!1),error:null};masterLevel=.88;masterMuted=!1;constructor(){document.addEventListener("visibilitychange",()=>{document.hidden?(this.state.playing&&!this.state.stopped&&(this.wasPlayingBeforeHide=!0),this.ctx&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})):this.wasPlayingBeforeHide&&!this.state.stopped&&this.soundEnabled&&(this.wasPlayingBeforeHide=!1,this.ctx?.resume().catch(()=>{}))})}onChange(t){return this.listeners.add(t),t(this.snapshot()),()=>this.listeners.delete(t)}snapshot(){return{...this.state,levels:this.state.levels.slice(),pads:this.state.pads.slice(),mute:this.state.mute.slice(),solo:this.state.solo.slice()}}emit(){const t=this.snapshot();this.listeners.forEach(a=>a(t))}get isSoundEnabled(){return this.soundEnabled&&!this.masterMuted}get isSongPlaying(){return this.state.playing}get analyser(){return this.masterAnalyser}get context(){return this.ctx}getMasterGain(){return this.masterLevel}getMasterMuted(){return this.masterMuted}isAudible(t){const a=this.state.solo.some(Boolean);return!this.state.mute[t]&&(!a||this.state.solo[t])}ensureContext(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;this.ctx=new t({sampleRate:44100}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;const a=this.ctx.createDynamicsCompressor();a.threshold.value=-2,a.knee.value=0,a.ratio.value=16,a.attack.value=.002,a.release.value=.12,this.masterAnalyser=this.ctx.createAnalyser(),this.masterAnalyser.fftSize=1024,this.masterAnalyser.smoothingTimeConstant=.78;const s=this.ctx.createChannelSplitter(2);this.analyserL=this.ctx.createAnalyser(),this.analyserR=this.ctx.createAnalyser(),this.analyserL.fftSize=512,this.analyserR.fftSize=512,this.masterGain.connect(a),a.connect(this.masterAnalyser),this.masterAnalyser.connect(s),s.connect(this.analyserL,0),s.connect(this.analyserR,1),this.masterAnalyser.connect(this.ctx.destination)}return this.ctx}applyMasterGain(){if(!this.ctx||!this.masterGain)return;const t=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;this.masterGain.gain.setTargetAtTime(t,this.ctx.currentTime,.02)}applyMix(){const t=Array.from({length:N},(a,s)=>this.isAudible(s)?1:0);this.worklet?.port.postMessage({mix:t,bpm:this.state.bpm,key:this.state.key})}async decodeMoon(t){const a=this.ensureContext(),s=await fetch(`/moon/${t}.mp3?grid=2`);if(!s.ok)throw new Error(`Audio ${s.status}`);const i=await a.decodeAudioData(await s.arrayBuffer()),o=i.getChannelData(0),l=i.numberOfChannels>1?i.getChannelData(1):o.slice();return[o,l]}preloadPad(t){if(!this.worklet)return Promise.resolve();if(!this.loadedPads.has(t)){const a=this.decodeMoon(t+7).then(s=>{this.worklet?.port.postMessage({index:t,sample:s},s.map(i=>i.buffer))}).catch(s=>{throw this.loadedPads.delete(t),s});this.loadedPads.set(t,a)}return this.loadedPads.get(t)}async loadWorkletSong(){const t=this.ensureContext(),[,a]=await Promise.all([t.audioWorklet.addModule("/moon/player.js?v=2"),Promise.all(Array.from({length:N},(i,o)=>this.decodeMoon(o)))]),s=new AudioWorkletNode(t,"moon-player",{outputChannelCount:[2]});s.port.onmessage=({data:i})=>{if(this.state.playing){this.state.beat=i.beat??0;let o=0;for(let l=oe.length-1;l>=0;l--)if(this.state.beat>=oe[l]){o=l;break}this.state.section=o,this.state.queued=i.jump==null?null:oe.indexOf(i.jump),i.levels&&typeof i.levels.length=="number"&&(this.state.levels=Array.from(i.levels).slice(0,N))}Array.isArray(i.pads)&&(this.state.pads=i.pads.slice(0,8)),this.emit()},s.connect(this.masterGain),this.worklet=s,s.port.postMessage({tracks:a},a.flat().map(i=>i.buffer));for(let i=0;i<8;i++)this.preloadPad(i).catch(()=>{})}async play(t=0,a=!1){const s=++this.version;this.state.stopped=!1,this.state.error=null,this.soundEnabled=!0,this.masterMuted=!1;try{const i=this.ensureContext();this.applyMasterGain();const o=i.resume().catch(()=>{});if(a&&i.state==="suspended"){if(await Promise.race([o,new Promise(l=>setTimeout(l,120))]),i.state==="suspended"){this.state.autoplayBlocked=!0,this.state.loading=!1,this.emit(),this.attachFirstGestureAutoplay();return}}else await o;if(s!==this.version||(this.state.autoplayBlocked=!1,this.state.loading=!0,this.emit(),await(this.pendingSong??=this.loadWorkletSong()),s!==this.version))return;this.applyMix(),this.worklet?.port.postMessage({start:t}),this.state.playing=!0,this.state.loading=!1,this.emit()}catch(i){if(s!==this.version)return;this.pendingSong=null,this.state.loading=!1,this.state.playing=!1,this.state.error=i instanceof Error?i.message:"Audio failed to load",this.emit()}}stop(){this.version++,this.state.stopped=!0,this.state.loading=!1,this.state.playing=!1,this.state.autoplayBlocked=!1,this.state.beat=0,this.state.section=0,this.state.queued=null,this.state.levels=Array(N).fill(0),this.state.pads=Array(8).fill(0),this.wasPlayingBeforeHide=!1,this.worklet?.port.postMessage({stop:!0}),this.emit()}toggleSong(){this.state.playing||this.state.loading?this.stop():this.play(this.state.beat>0?this.state.beat:0,!1)}toggleSound(){return this.state.playing?(this.stop(),!1):(this.play(0,!1),!0)}seekBeat(t){const a=Math.max(0,Math.min(G-.1,t));this.state.playing&&this.worklet?this.worklet.port.postMessage({start:a}):this.play(a,!1)}cueSection(t){const a=oe[t];a!=null&&(this.state.playing&&this.worklet?this.worklet.port.postMessage({jump:a}):this.play(a,!1))}setBpm(t){this.state.bpm=Math.max(80,Math.min(148,Math.round(t))),this.applyMix(),this.emit()}setKey(t){this.state.key=Math.max(-7,Math.min(7,Math.round(t))),this.applyMix(),this.emit()}toggleMute(t){t<0||t>=N||(this.state.mute[t]=!this.state.mute[t],this.applyMix(),this.emit())}toggleSolo(t){t<0||t>=N||(this.state.solo[t]=!this.state.solo[t],this.applyMix(),this.emit())}resetMix(){this.state.bpm=be,this.state.key=0,this.state.mute.fill(!1),this.state.solo.fill(!1),this.applyMix(),this.emit()}async triggerLivePad(t){if(t<0||t>=8)return;const a=this.version;try{const s=this.ensureContext();this.applyMasterGain(),await s.resume(),!this.state.playing&&!this.state.stopped&&!this.state.loading?await this.play(0,!1):this.pendingSong||await(this.pendingSong=this.loadWorkletSong()),await this.preloadPad(t),(a===this.version||this.state.playing)&&this.worklet?.port.postMessage({pad:t})}catch{this.state.error="Pad failed to load",this.emit()}}setMasterGain(t){this.masterLevel=Math.max(0,Math.min(1.25,t)),this.applyMasterGain(),this.emit()}toggleMasterMute(){this.masterMuted=!this.masterMuted,this.applyMasterGain(),this.emit()}getStereoPeaks(){const t=a=>{if(!a)return 0;const s=new Float32Array(a.fftSize);a.getFloatTimeDomainData(s);let i=0;for(let o=0;o<s.length;o++){const l=Math.abs(s[o]);l>i&&(i=l)}return Math.min(1,i)};return{left:t(this.analyserL),right:t(this.analyserR)}}async loadSample(t){if(this.standaloneBuffers.has(t))return this.standaloneBuffers.get(t);if(this.loadingStandalone.has(t))return this.loadingStandalone.get(t);const a=(async()=>{try{const s=this.ensureContext(),o=document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"')?".ogg":".mp3";let l=await fetch(`${t}${o}`);if(l.ok||(l=await fetch(`${t}.mp3`)),!l.ok)return null;const c=await s.decodeAudioData(await l.arrayBuffer());return this.standaloneBuffers.set(t,c),c}catch{return null}finally{this.loadingStandalone.delete(t)}})();return this.loadingStandalone.set(t,a),a}async triggerSample(t,a=1,s=18e3,i=.85){this.soundEnabled=!0;const o=this.ensureContext();this.applyMasterGain(),o.state==="suspended"&&await o.resume().catch(()=>{});const l=await this.loadSample(t);if(!l||!this.masterGain)return;const c=o.createBufferSource();c.buffer=l,c.playbackRate.value=Math.max(.5,Math.min(2,a));const g=o.createBiquadFilter();g.type="lowpass",g.frequency.value=Math.max(220,Math.min(2e4,s)),g.Q.value=1.25;const u=o.createGain();u.gain.value=i,c.connect(g),g.connect(u),u.connect(this.masterGain),c.start()}playEasterEggChime(){if(!this.soundEnabled||this.masterMuted)return;const t=this.ensureContext();if(t.state==="suspended"&&t.resume().catch(()=>{}),!this.masterGain)return;const a=t.currentTime;[261.63,329.63,392,523.25,659.25].forEach((s,i)=>{const o=t.createOscillator(),l=t.createGain();o.type="triangle",o.frequency.setValueAtTime(s,a+i*.06),l.gain.setValueAtTime(1e-4,a+i*.06),l.gain.exponentialRampToValueAtTime(.11,a+i*.06+.02),l.gain.exponentialRampToValueAtTime(1e-4,a+i*.06+1),o.connect(l),l.connect(this.masterGain),o.start(a+i*.06),o.stop(a+i*.06+1.05)})}attachFirstGestureAutoplay(){if(this.gestureAttached)return;this.gestureAttached=!0;const t=s=>{if(this.state.stopped||this.state.playing||this.state.loading){a();return}if(s.target?.closest("[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope")){a();return}s instanceof KeyboardEvent&&(s.ctrlKey||s.metaKey||s.altKey||/^[1-8]$/.test(s.key))||(a(),this.play(0,!1))},a=()=>{document.removeEventListener("pointerdown",t,!0),document.removeEventListener("keydown",t,!0),this.gestureAttached=!1};document.addEventListener("pointerdown",t,!0),document.addEventListener("keydown",t,!0)}startAutoplay(){this.play(0,!0)}}const A=new Fe;function V(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function Ie(){const e=document.querySelectorAll(".reveal");if(V()){e.forEach(a=>a.classList.add("is-visible"));return}const t=new IntersectionObserver(a=>{for(const s of a)s.isIntersecting&&(s.target.classList.add("is-visible"),t.unobserve(s.target))},{threshold:.1,rootMargin:"0px 0px -40px 0px"});e.forEach(a=>t.observe(a))}function De(){if(V()||!window.matchMedia("(pointer: fine)").matches)return;const e=document.createElement("div");e.className="evo-cursor",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);let t=-100,a=-100,s=-100,i=-100,o=0;const l=()=>{s+=(t-s)*.22,i+=(a-i)*.22,e.style.transform=`translate3d(${s}px, ${i}px, 0) translate(-50%, -50%)`,o=requestAnimationFrame(l)};window.addEventListener("pointermove",c=>{if(c.pointerType!=="mouse")return;t=c.clientX,a=c.clientY,e.classList.add("is-active");const g=c.target,u=!!g?.closest('[data-cursor="pad"]'),v=!!g?.closest('[data-cursor="slider"], input[type="range"]'),S=!!g?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');e.classList.toggle("is-pad",u),e.classList.toggle("is-slider",v&&!u),e.classList.toggle("is-hover",S&&!u&&!v)},{passive:!0}),document.addEventListener("pointerleave",()=>e.classList.remove("is-active")),o=requestAnimationFrame(l),window.addEventListener("beforeunload",()=>cancelAnimationFrame(o))}function Re(){if(V()||!window.matchMedia("(pointer: fine)").matches)return;const e=a=>{a.dataset.magBound||(a.dataset.magBound="1",a.addEventListener("pointermove",s=>{if(s.pointerType!=="mouse")return;const i=a.getBoundingClientRect(),o=(s.clientX-(i.left+i.width/2))/(i.width/2),l=(s.clientY-(i.top+i.height/2))/(i.height/2),c=a.dataset.magneticStrength?Number(a.dataset.magneticStrength):9;a.style.transform=`translate3d(${(o*c).toFixed(2)}px, ${(l*c).toFixed(2)}px, 0)`}),a.addEventListener("pointerleave",()=>{a.style.transform=""}))};document.querySelectorAll("[data-magnetic]").forEach(e),new MutationObserver(()=>{document.querySelectorAll("[data-magnetic]").forEach(e)}).observe(document.body,{childList:!0,subtree:!0})}function qe(){if(V()||!window.matchMedia("(pointer: fine)").matches)return;const e=()=>document.querySelectorAll("[data-parallax]");window.addEventListener("pointermove",t=>{if(t.pointerType!=="mouse")return;const a=(t.clientX/window.innerWidth-.5)*2,s=(t.clientY/window.innerHeight-.5)*2;e().forEach(i=>{const o=Number(i.dataset.parallax||12);i.style.setProperty("--px",`${(a*o).toFixed(2)}px`),i.style.setProperty("--py",`${(s*o).toFixed(2)}px`)})},{passive:!0})}function Oe(){let e=0,t=0,a="";const s=()=>{A.playEasterEggChime();const i=document.getElementById("evo-easter-toast");i&&i.remove();const o=document.createElement("div");o.id="evo-easter-toast",o.className="easter-toast",o.setAttribute("role","status"),o.setAttribute("aria-live","polite"),o.innerHTML='<span class="easter-badge">EVO // ZERO-G</span><span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span><span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>',document.body.appendChild(o),V()||(document.body.classList.add("evo-zero-g"),setTimeout(()=>document.body.classList.remove("evo-zero-g"),2800)),setTimeout(()=>o.classList.add("is-leaving"),3600),setTimeout(()=>o.remove(),4200)};document.addEventListener("click",i=>{if(!i.target?.closest("[data-evo-logo]"))return;const l=Date.now();e=l-t<1500?e+1:1,t=l,e>=5&&(e=0,s())}),document.addEventListener("keydown",i=>{const o=i.target?.tagName;o==="INPUT"||o==="TEXTAREA"||o==="SELECT"||i.ctrlKey||i.metaKey||i.altKey||i.key.length===1&&(a=(a+i.key.toLowerCase()).slice(-3),a==="evo"&&(a="",s()))})}function n(e,t="span"){return`<${t} lang="en">${de(e.en)}</${t}><${t} lang="id">${de(e.id)}</${t}>`}function de(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ze(e){e.innerHTML=`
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
          ${n({en:"Write. Mix. Perform. One unstoppable workstation by Evolution Digital Studio.",id:"Cipta. Mixing. Panggung. Satu workstation menyeluruh dari Evolution Digital Studio."})}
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
  `;const t=e.querySelector("#intro-waves"),a=e.querySelector("#intro");if(!t||!a)return;const s=t.getContext("2d");if(!s)return;const i=()=>{const d=Math.min(window.devicePixelRatio||1,2),m=a.getBoundingClientRect();t.width=Math.max(1,Math.floor(m.width*d)),t.height=Math.max(1,Math.floor(m.height*d)),t.style.width=`${m.width}px`,t.style.height=`${m.height}px`,s.setTransform(d,0,0,d,0,0)};i(),window.addEventListener("resize",i,{passive:!0});const o=V(),l=e.querySelector(".intro-logo-wrap"),c=(d,m)=>{const p=a.clientWidth,b=a.clientHeight,P=p/2,r=b*.43;s.clearRect(0,0,p,b);const w=s.createRadialGradient(P,r,8,P,r,Math.min(p,b)*.46);w.addColorStop(0,`rgba(45, 123, 255, ${(.22*m).toFixed(3)})`),w.addColorStop(.5,`rgba(20, 146, 200, ${(.06*m).toFixed(3)})`),w.addColorStop(1,"rgba(0, 0, 0, 0)"),s.fillStyle=w,s.fillRect(0,0,p,b);const $=9,L=140;for(let M=0;M<$;M++){const C=(M-($-1)/2)/(($-1)/2),T=(1-m*.72)*(b*.24)+18;s.beginPath();for(let f=0;f<=L;f++){const y=f/L,E=y*p,B=Math.abs(y-.5)*2,F=Math.sin(y*Math.PI),j=Math.sin(y*14+d*(1.5+M*.14)+C*2.1)*(16+Math.abs(C)*14)+Math.cos(y*27-d*1.1+M)*6,O=1-Math.exp(-Math.pow(B*3.1,2)),z=r+C*T*(.28+.72*O)+j*F*(.35+.65*(1-m*.45));f===0?s.moveTo(E,z):s.lineTo(E,z)}const q=205+C*24,h=(.14+(1-Math.abs(C))*.34)*(.35+.65*m);s.strokeStyle=`hsla(${q}, 95%, 64%, ${h.toFixed(3)})`,s.lineWidth=M===Math.floor($/2)?2.1:1.1,s.stroke()}const x=3;for(let M=0;M<x;M++){const T=92+M*26+Math.sin(d*1.2+M*1.4)*5+(1-m)*190;s.beginPath();const q=d*(.35-M*.1)+M*1.9;s.arc(P,r,Math.max(10,T),q,q+Math.PI*(1.15-M*.14)),s.strokeStyle=`rgba(106, 174, 255, ${((.36-M*.09)*m).toFixed(3)})`,s.lineWidth=M===0?1.8:1.1,s.stroke()}};if(o){c(.8,1),l?.classList.add("is-assembled");return}let g=0,u=!0;const v=performance.now();new IntersectionObserver(([d])=>{u=d.isIntersecting,u&&!g&&(g=requestAnimationFrame(k))},{threshold:.01}).observe(a);const k=d=>{if(!u){g=0;return}const m=(d-v)/1e3,p=Math.min(1,m/1.65),b=1-Math.pow(1-p,3);c(m,b),b>.55&&l?.classList.add("is-assembled"),g=requestAnimationFrame(k)};g=requestAnimationFrame(k)}const je="modulepreload",Ne=function(e){return"/"+e},fe={},Ve=function(t,a,s){let i=Promise.resolve();if(a&&a.length>0){let l=function(u){return Promise.all(u.map(v=>Promise.resolve(v).then(S=>({status:"fulfilled",value:S}),S=>({status:"rejected",reason:S}))))};document.getElementsByTagName("link");const c=document.querySelector("meta[property=csp-nonce]"),g=c?.nonce||c?.getAttribute("nonce");i=l(a.map(u=>{if(u=Ne(u),u in fe)return;fe[u]=!0;const v=u.endsWith(".css"),S=v?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${u}"]${S}`))return;const k=document.createElement("link");if(k.rel=v?"stylesheet":je,v||(k.as="script"),k.crossOrigin="",k.href=u,g&&k.setAttribute("nonce",g),document.head.appendChild(k),v)return new Promise((d,m)=>{k.addEventListener("load",d),k.addEventListener("error",()=>m(new Error(`Unable to preload CSS for ${u}`)))})}))}function o(l){const c=new Event("vite:preloadError",{cancelable:!0});if(c.payload=l,window.dispatchEvent(c),!c.defaultPrevented)throw l}return i.then(l=>{for(const c of l||[])c.status==="rejected"&&o(c.reason);return t().catch(o)})},ye="/evostudio-assets/captures/session-evo-blue.webp";function He(e){const t=window.innerWidth<900,a=V(),s=!t&&!a;e.innerHTML=`
    <section id="studio-hero" class="hero3d-section ${s?"is-3d":"is-static"}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${s?'<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>':""}

        <!-- Real unaltered Arrangement capture that pops out as the camera dollies in -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${ye}"
              alt="Evo Studio Arrangement workspace in Evo Blue"
              width="1920"
              height="1080"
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
            <span class="eyebrow">${n({en:"Built for Studio & Stage",id:"Dibangun untuk Studio & Panggung"})}</span>
            <h2 id="hero3d-title" class="hero3d-title">
              ${n({en:"One engine. From first note to live spotlight.",id:"Satu mesin. Dari nada pertama sampai sorot panggung."})}
            </h2>
            <p class="hero3d-desc">
              ${n({en:"Craft mixes with surgical speed, split full songs into 7 stems offline, tune vocals effortlessly, and command the stage — all inside one unified workstation.",id:"Rancang aransemen dan mixing secepat ide mengalir — pisahkan lagu menjadi 7 stem offline, rapikan nada vokal dengan mulus, dan kendalikan panggung dari satu workstation."})}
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
  `;const i=e.querySelector("#hero-play-btn"),o=e.querySelector("#hero-mini-wave"),l=o?.getContext("2d"),c=()=>{const d=A.isSongPlaying&&A.isSoundEnabled;i?.setAttribute("aria-pressed",String(d)),i?.classList.toggle("is-playing",d)};if(A.onChange(c),i?.addEventListener("click",()=>{A.toggleSong()}),l&&o){const d=new Uint8Array(64),m=()=>{const p=o.width,b=o.height;l.clearRect(0,0,p,b);const P=A.analyser,r=A.isSongPlaying&&A.isSoundEnabled,w=28,$=4,L=(p-w*$)/(w-1);P&&r&&P.getByteFrequencyData(d);for(let x=0;x<w;x++){const M=P&&r?d[x%d.length]/255:.08+(x%3===0?.06:.02),C=Math.max(4,M*b*.92),T=x*($+L),q=(b-C)/2;l.fillStyle=r?`rgba(63, 200, 255, ${(.45+M*.55).toFixed(2)})`:"rgba(106, 174, 255, 0.28)",l.beginPath(),l.roundRect(T,q,$,C,2),l.fill()}a||requestAnimationFrame(m)};m()}if(!s)return;const g=e.querySelector("#studio-hero"),u=e.querySelector("#hero3d-canvas"),v=e.querySelector("#hero3d-popout");if(!g||!u||!v)return;const S=async()=>{const d=await Ve(()=>import("./vendor-three-g-KR8U18.js"),[]),m=new d.WebGLRenderer({canvas:u,antialias:!0,alpha:!0,powerPreference:"high-performance"});m.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),m.setSize(window.innerWidth,window.innerHeight),m.toneMapping=d.ACESFilmicToneMapping,m.toneMappingExposure=1.15;const p=new d.Scene;p.fog=new d.FogExp2(198157,.06);const b=new d.PerspectiveCamera(42,window.innerWidth/window.innerHeight,.1,60);b.position.set(0,2.2,8.2),b.lookAt(0,1.35,0);const P=new d.HemisphereLight(6991615,329743,.55);p.add(P);const r=new d.DirectionalLight(8965375,1.4);r.position.set(4,6,5),p.add(r);const w=new d.PointLight(2980863,6,14);w.position.set(-4.5,2.5,1.2),p.add(w);const $=new d.PointLight(2284799,4.5,14);$.position.set(4.5,2.2,1.5),p.add($);const L=new d.GridHelper(32,32,1985946,923949);L.position.y=0,p.add(L);const x=new d.MeshStandardMaterial({color:725017,roughness:.35,metalness:.4}),M=new d.Mesh(new d.BoxGeometry(8.6,.18,3.2),x);M.position.set(0,.9,0),p.add(M);const C=new d.MeshBasicMaterial({color:2980863}),T=new d.Mesh(new d.BoxGeometry(8.5,.025,.04),C);T.position.set(0,.84,1.61),p.add(T);const q=new d.BoxGeometry(.16,.9,2.6);[-3.8,3.8].forEach(I=>{const W=new d.Mesh(q,x);W.position.set(I,.45,0),p.add(W)});const h=new d.MeshStandardMaterial({color:1317672,roughness:.5,metalness:.25}),f=new d.MeshStandardMaterial({color:2980863,roughness:.3,metalness:.6,emissive:732262,emissiveIntensity:.5});[-3.25,3.25].forEach((I,W)=>{const U=new d.Group,te=new d.Mesh(new d.BoxGeometry(.68,1.05,.72),h),ae=new d.Mesh(new d.CylinderGeometry(.2,.14,.08,24),f);ae.rotation.x=Math.PI/2,ae.position.set(0,-.14,.36);const H=new d.Mesh(new d.SphereGeometry(.08,16,16),new d.MeshBasicMaterial({color:4180223}));H.position.set(0,.26,.35),U.add(te,ae,H),U.position.set(I,1.52,-.18),U.rotation.y=W===0?.32:-.32,p.add(U)});const y=new d.Mesh(new d.BoxGeometry(.28,.75,.16),new d.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));y.position.set(0,1.32,-.42),p.add(y);const E=new d.Mesh(new d.BoxGeometry(1.5,.06,.75),new d.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));E.position.set(0,1.01,-.3),p.add(E);const B=new d.Mesh(new d.BoxGeometry(4.65,2.68,.12),new d.MeshStandardMaterial({color:593172,metalness:.65,roughness:.25}));B.position.set(0,2.38,-.2),p.add(B);const j=new d.TextureLoader().load(ye);j.colorSpace=d.SRGBColorSpace,j.anisotropy=Math.min(8,m.capabilities.getMaxAnisotropy());const O=new d.MeshBasicMaterial({map:j}),z=new d.Mesh(new d.PlaneGeometry(4.48,2.52),O);z.position.set(0,2.38,-.135),p.add(z);const Z=120,X=new Float32Array(Z*3);for(let I=0;I<Z;I++)X[I*3]=(Math.random()-.5)*16,X[I*3+1]=.6+Math.random()*6,X[I*3+2]=(Math.random()-.5)*12;const K=new d.BufferGeometry;K.setAttribute("position",new d.BufferAttribute(X,3));const J=new d.Points(K,new d.PointsMaterial({color:6991615,size:.045,transparent:!0,opacity:.55}));p.add(J);let se=0,me=0;window.addEventListener("pointermove",I=>{se=(I.clientX/window.innerWidth-.5)*2,me=(I.clientY/window.innerHeight-.5)*2},{passive:!0});const Pe=()=>{b.aspect=window.innerWidth/window.innerHeight,b.updateProjectionMatrix(),m.setSize(window.innerWidth,window.innerHeight)};window.addEventListener("resize",Pe,{passive:!0});let ce=!0,ee=0;new IntersectionObserver(([I])=>{ce=I.isIntersecting,ce&&!ee&&(ee=requestAnimationFrame(ue))},{threshold:0}).observe(g);const ue=I=>{if(!ce){ee=0;return}const W=g.getBoundingClientRect(),U=Math.max(1,g.offsetHeight-window.innerHeight),te=Math.max(0,Math.min(1,-W.top/U)),ae=te<.65?te/.65:1,H=1-Math.pow(1-ae,3),Le=8.4-H*5.65,$e=2+H*.38;b.position.x+=(se*(1-H)*.7-b.position.x)*.08,b.position.y+=($e-me*(1-H)*.25-b.position.y)*.08,b.position.z+=(Le-b.position.z)*.1,b.lookAt(0,2.22+H*.16,-.15),J.rotation.y=I*4e-5,m.render(p,b);const ge=.56,he=Math.max(0,Math.min(1,(te-ge)/(1-ge))),ne=1-Math.pow(1-he,3);v.style.opacity=ne.toFixed(3);const Ce=.76+ne*.24,Be=(1-ne)*14,Te=(1-ne)*32;v.style.transform=`translate3d(0, ${Te.toFixed(1)}px, 0) perspective(1400px) rotateX(${Be.toFixed(2)}deg) scale(${Ce.toFixed(3)})`,u.style.opacity=(1-Math.max(0,(he-.55)/.45)).toFixed(3),ee=requestAnimationFrame(ue)};ee=requestAnimationFrame(ue)},k=new IntersectionObserver(([d])=>{d.isIntersecting&&(k.disconnect(),S().catch(()=>{g.classList.remove("is-3d"),g.classList.add("is-static")}))},{rootMargin:"400px 0px"});k.observe(g)}const ke=[{name:{en:"Vocals",id:"Vokal"},color:"#FF4F93"},{name:{en:"Backing",id:"Backing"},color:"#D44BE0"},{name:{en:"Drums",id:"Drum"},color:"#3B8CFF"},{name:{en:"Bass",id:"Bass"},color:"#2FB57C"},{name:{en:"Guitar",id:"Gitar"},color:"#FF7A2E"},{name:{en:"Piano",id:"Piano"},color:"#E6B422"},{name:{en:"Other",id:"Lainnya"},color:"#22C4C4"}],we=["#2F6FD6","#7A4FD0","#C3C71F","#2F9A68","#B8479C"],Ge=[{key:"1",label:"Ambient",loop:!1},{key:"2",label:"Riser",loop:!1},{key:"3",label:"Crowd",loop:!1},{key:"4",label:"Impact",loop:!1},{key:"5",label:"Shaker",loop:!0},{key:"6",label:"Vocal Chop",loop:!1},{key:"7",label:"Clap",loop:!1},{key:"8",label:"Drop",loop:!1}],Se=[14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39];function Xe(e){e.innerHTML=`
    <section id="live-console" class="section-block lc-section grid-bg" aria-labelledby="lc-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Interactive Stage Demo",id:"Demo Panggung Interaktif"})}</span>
          <h2 id="lc-title" class="section-title">
            <strong>Blue Moonlite</strong> — ${n({en:"Feel the control",id:"Rasakan kendalinya"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Solo any instrument, jump cleanly between Intro, Verse, Chorus, Bridge, and Outro on the beat, shift tempo or key on the fly, and fire 8 tempo-synced stage pads right here.",id:"Solo instrumen mana saja, lompat antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, ubah tempo atau kunci nada seketika, dan picu 8 pad panggung langsung di sini."})}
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
            ${ve.map((r,w)=>`
              <button type="button" class="lc-sec-btn" data-sec="${w}" style="--sc:${we[w]}">
                <span>${r}</span>
              </button>
            `).join("")}
          </div>

          <!-- Main Body: 7 Stems Mixer + Controls & 8 SFX Pads -->
          <div class="lc-grid">
            <div class="lc-mixer" role="group" aria-label="7-Stem Live Mixer">
              ${ke.map((r,w)=>`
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
                  ${Ge.map((r,w)=>`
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
  `;const t=e.querySelector("#lc-play"),a=e.querySelector("#lc-scope"),s=e.querySelector("#lc-pos"),i=e.querySelector("#lc-bpm"),o=e.querySelector("#lc-bpm-head"),l=e.querySelector("#lc-key"),c=e.querySelector("#lc-pulse"),g=e.querySelector("#lc-grid-label"),u=e.querySelector("#lc-status"),v=Array.from(e.querySelectorAll("[data-sec]")),S=Array.from(e.querySelectorAll("[data-live-pad]")),k=Array.from(e.querySelectorAll(".lc-strip")),d=ke.map((r,w)=>e.querySelector(`#lc-m-${w}`));t?.addEventListener("click",()=>A.toggleSong()),v.forEach((r,w)=>r.addEventListener("click",()=>A.cueSection(w))),S.forEach(r=>r.addEventListener("click",()=>A.triggerLivePad(Number(r.dataset.livePad)))),e.querySelectorAll("[data-bpm]").forEach(r=>r.addEventListener("click",()=>{const w=A.snapshot();A.setBpm(w.bpm+Number(r.dataset.bpm))})),e.querySelectorAll("[data-key]").forEach(r=>r.addEventListener("click",()=>{const w=A.snapshot();A.setKey(w.key+Number(r.dataset.key))})),e.querySelectorAll("[data-mute]").forEach(r=>r.addEventListener("click",()=>A.toggleMute(Number(r.dataset.mute)))),e.querySelectorAll("[data-solo]").forEach(r=>r.addEventListener("click",()=>A.toggleSolo(Number(r.dataset.solo)))),e.querySelector("#lc-reset")?.addEventListener("click",()=>A.resetMix()),a?.addEventListener("click",r=>{const w=a.getBoundingClientRect(),$=(r.clientX-w.left)/w.width;A.seekBeat($*G)}),a?.addEventListener("keydown",r=>{const w=A.snapshot();r.key==="ArrowRight"?(r.preventDefault(),A.seekBeat(w.beat+4)):r.key==="ArrowLeft"&&(r.preventDefault(),A.seekBeat(w.beat-4))}),document.addEventListener("keydown",r=>{if(r.ctrlKey||r.metaKey||r.altKey||r.repeat)return;const w=r.target?.tagName;w==="INPUT"||w==="TEXTAREA"||w==="SELECT"||/^[1-8]$/.test(r.key)&&A.triggerLivePad(Number(r.key)-1)});const m=a?.getContext("2d"),p=(r,w)=>{if(!a||!m)return;const $=a.width,L=a.height;m.clearRect(0,0,$,L);const x=Se.length,M=$/x,C=w?r%G/G:0,T=[0,16,24,48,56,80];for(let h=0;h<5;h++){const f=T[h]/G*$,y=T[h+1]/G*$;m.fillStyle=`${we[h]}16`,m.fillRect(f,0,y-f,L)}for(let h=0;h<x;h++){const f=h/x,y=Se[h]/76,E=Math.max(4,y*(L-14)),B=h*M,F=(L-E)/2;m.fillStyle=f<=C?"#3fc8ff":"rgba(163, 176, 198, 0.36)",m.fillRect(B,F,Math.max(2,M*.68),E)}const q=C*$;m.fillStyle="#fff",m.fillRect(Math.max(0,q-1.5),0,3,L)};let b=A.snapshot();A.onChange(r=>{b=r,t&&(t.setAttribute("aria-pressed",String(r.playing)),t.classList.toggle("is-playing",r.playing||r.loading)),i&&(i.textContent=String(r.bpm)),o&&(o.textContent=String(r.bpm)),l&&(l.textContent=`${r.key>0?"+":""}${r.key}`);const w=Math.floor(r.beat/4)+1,$=Math.floor(r.beat)%4;s&&(s.textContent=`${w}.${$+1}`),c&&c.querySelectorAll("i").forEach((x,M)=>x.classList.toggle("on",r.playing&&M===$)),g&&(r.queued!=null?(g.textContent=`${ve[r.queued]} · ${4-$}`,g.classList.add("waiting")):(g.innerHTML=n({en:"Next bar",id:"Awal bar berikutnya"}),g.classList.remove("waiting"))),v.forEach((L,x)=>{L.classList.toggle("is-now",r.playing&&r.section===x),L.classList.toggle("is-next",r.queued===x)}),k.forEach((L,x)=>{const M=A.isAudible(x);L.classList.toggle("is-off",!M),L.querySelector("[data-mute]")?.setAttribute("aria-pressed",String(r.mute[x])),L.querySelector("[data-solo]")?.setAttribute("aria-pressed",String(r.solo[x]));const C=d[x];if(C){const T=r.playing&&M?Math.min(1,Math.sqrt((r.levels[x]||0)*1.65)):.025;C.style.transform=`scaleY(${T.toFixed(3)})`}}),S.forEach((L,x)=>{const M=r.pads[x]||0,C=!!(M&1),T=!!(M&2);L.classList.toggle("is-hit",C),L.classList.toggle("is-armed",T),L.setAttribute("aria-pressed",String(C))}),u&&(r.error?u.textContent=r.error:r.loading?u.innerHTML=n({en:"Preparing multitrack stage session…",id:"Menyiapkan sesi multitrack…"}):r.playing?u.innerHTML=n({en:"Now playing — try muting stems, jumping sections, or triggering pads 1–8",id:"Sedang diputar — coba mute stem, lompat section, atau tekan pad 1–8"}):r.autoplayBlocked?u.innerHTML=n({en:"Tap Play or click anywhere to hear Blue Moonlite",id:"Tekan Play atau klik di mana saja untuk memutar Blue Moonlite"}):u.innerHTML=n({en:"Paused — press Play to continue",id:"Dijeda — tekan Play untuk melanjutkan"}))});const P=()=>{p(b.beat,b.playing),requestAnimationFrame(P)};P()}const Q=[{id:"drag-drop",cat:"arrange",title:{en:"Drag & Drop Workflow",id:"Alur Kerja Drag & Drop"},summary:{en:"Move from inspiration to sound in seconds — drag audio, folders, and plugins straight onto any track.",id:"Ubah ide menjadi suara dalam hitungan detik — seret audio, folder, dan plugin langsung ke track mana pun."},detail:{en:"Bring entire multitrack stems onto the timeline in one drop, place instruments where you need them, or drop effects straight onto a single clip as Event FX.",id:"Bawa seluruh stem multitrack ke timeline sekaligus, susun instrumen tanpa ribet, atau jatuhkan efek tepat ke satu klip sebagai Event FX."},img:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:89,y:18,label:{en:"Instruments, Effects, Files & Pool tabs",id:"Tab Instruments, Effects, Files & Pool"}},{x:46,y:45,label:{en:"Drop zone on timeline clips & lanes",id:"Area lepas di klip & lajur timeline"}}]},{id:"integrated-tracks",cat:"arrange",title:{en:"Integrated Track System",id:"Sistem Track Terpadu"},summary:{en:"Tempo, Arrangement, Marker, Chord, and Lyrics tracks locked to one timeline.",id:"Track Tempo, Arrangement, Marker, Chord, dan Lyrics terpadu dalam satu timeline."},detail:{en:"Manage gradual tempo ramps, time signature changes, arranger song sections, flag markers, detected chords, and synced lyrics lanes together above your audio and MIDI clips.",id:"Kelola perubahan tempo bertahap, birama, bagian lagu arranger, marker bendera, chord, dan lajur lirik tersinkron tepat di atas klip audio dan MIDI."},img:"/evostudio-assets/captures/session-tempo-arranger.webp",callouts:[{x:38,y:19.5,label:{en:"Tempo & Signature Track",id:"Track Tempo & Birama"}},{x:56,y:15.5,label:{en:"Arranger Sections & Flag Markers",id:"Section Arranger & Marker Bendera"}}]},{id:"section-jumping",cat:"arrange",title:{en:"Section Jumping & Auto Next",id:"Section Jumping & Auto Next"},summary:{en:"Switch between Intro, Verse, Chorus, Bridge, and Outro smoothly on the beat, or chain songs by order.",id:"Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan."},detail:{en:"Drag arranger sections to reorder entire song blocks (clips, automation, markers, and tempo move together). On stage, trigger queued section jumps or set At End to Ready, Continue, or Crossfade.",id:"Seret bagian arranger untuk memindahkan seluruh blok lagu (klip, otomasi, marker, dan tempo ikut). Di panggung, antrekan lompatan bagian atau atur At End ke Ready, Continue, atau Crossfade."},img:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:25,y:12,label:{en:"At End: Ready / Continue / Crossfade",id:"At End: Ready / Continue / Crossfade"}},{x:52,y:18,label:{en:"Arranger sections with Repeat / Skip",id:"Bagian Arranger dengan Repeat / Skip"}}]},{id:"audio-editing",cat:"arrange",title:{en:"Gain Envelope, Bend & Time Stretch",id:"Gain Envelope, Bend & Time Stretch"},summary:{en:"Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and R3/R2 time stretch.",id:"Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch R3/R2."},detail:{en:"Sculpt dynamic clip volume directly on the waveform, snap transients non-destructively with Audio Bend, Alt-drag clip edges to time-stretch, and pick Sound, Drums, Solo, or Tape stretch engines per track.",id:"Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi klip untuk time-stretch, serta pilih mode Sound, Drums, Solo, atau Tape."},img:"/evostudio-assets/captures/session-bend.webp",callouts:[{x:42.5,y:4.5,label:{en:"Audio Bend & Stretch mode selector",id:"Pemilih mode Audio Bend & Stretch"}},{x:52,y:26,label:{en:"Clip Gain Envelope nodes",id:"Titik Gain Envelope klip"}}]},{id:"event-fx",cat:"arrange",title:{en:"Event FX & Audio Editor",id:"Event FX & Audio Editor"},summary:{en:"Insert dedicated effects per clip with Tail, Render, and Restore — plus docked waveform editing.",id:"Pasang efek khusus per klip lengkap dengan Tail, Render, dan Restore — plus editor waveform."},detail:{en:"Alt+drop any effect onto a clip or press Alt+F to open Event FX. Process a single slice independently without burning extra mixer tracks or duplicating files.",id:"Alt+lepas efek apa saja ke klip atau tekan Alt+F untuk membuka Event FX. Proses satu potongan audio secara terpisah tanpa menambah track mixer."},img:"/evostudio-assets/captures/jendela-event-fx.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:50,y:40,label:{en:"Per-clip Event FX rack",id:"Rak Event FX per klip"}}]},{id:"automation-editor",cat:"arrange",title:{en:"Automation Editor & Lanes",id:"Editor & Lajur Otomasi"},summary:{en:"Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.",id:"Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin."},detail:{en:"Sample-accurate automation lanes with curved Bezier ramps, expandable sub-lanes per track, and MIDI Learn mapping so every hardware move writes clean thinned curves.",id:"Lajur otomasi presisi sampel dengan kurva Bezier, sub-lajur per track, dan MIDI Learn sehingga tiap gerakan controller terekam rapi."},img:"/evostudio-assets/captures/session-automation-lanes.webp",callouts:[{x:42,y:21,label:{en:"Curved Volume automation lane",id:"Lajur otomasi Volume melengkung"}},{x:20,y:25,label:{en:"Read / Touch / Latch / Write mode",id:"Mode Read / Touch / Latch / Write"}}]},{id:"midi-fades",cat:"arrange",title:{en:"MIDI Track Fade In / Fade Out",id:"Fade In / Fade Out Klip MIDI"},summary:{en:"Shape smooth velocity/gain fade-in and fade-out curves right on MIDI clip corners.",id:"Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI."},detail:{en:"Drag the upper corner handles of any MIDI clip on the timeline and right-click to pick linear, equal-power, fast, slow, or S-curve fade shapes — applied smoothly even to held notes.",id:"Seret sudut atas klip MIDI di timeline dan klik kanan untuk memilih kurva linear, equal-power, cepat, lambat, atau S-curve — bekerja mulus bahkan pada nada panjang."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:32,y:40.5,label:{en:"Fade In / Out curve on MIDI clip",id:"Kurva Fade In / Out di klip MIDI"}}]},{id:"piano-roll",cat:"midi",title:{en:"Piano Roll & MIDI Properties",id:"Piano Roll & Properti MIDI"},summary:{en:"Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada."},detail:{en:"See modified note properties at a glance: dots mark edited properties, triangles mark Slide notes, and arrows mark Portamento transitions, paired with tabbed per-note expression lanes.",id:"Lihat properti nada secara instan: titik menandai properti yang diubah, segitiga untuk Slide, dan panah untuk Portamento, lengkap dengan lajur ekspresi bertab."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:48,y:63,label:{en:"Slide & Portamento note markers",id:"Penanda nada Slide & Portamento"}},{x:32,y:82.5,label:{en:"Per-note Pan expression lane",id:"Lajur ekspresi Pan per nada"}}]},{id:"portamento-action",cat:"midi",title:{en:"Slide & Portamento Automation",id:"Slide & Portamento Otomatis"},summary:{en:"One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.",id:"Slide Notes Automatically dan Portamento Automatically di menu Action & Musical Functions."},detail:{en:"Transform static melodies into gliding lead lines instantly via the Action menu or right-click Musical Functions — alongside Quantize, Humanize, Stretch, Mirror, and Fill tools.",id:"Ubah melodi statis menjadi lead meluncur instan lewat menu Action atau klik kanan Musical Functions — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:24,y:80,label:{en:"Auto Slide & Auto Portamento",id:"Auto Slide & Auto Portamento"}}]},{id:"midi-arp",cat:"midi",title:{en:"Built-in MIDI Arpeggiator",id:"Arpeggiator MIDI Bawaan"},summary:{en:"Turn chords into rhythmic arpeggios and chopped patterns right inside the Piano Roll.",id:"Ubah akor menjadi pola arpeggio dan ritme chopper langsung di dalam Piano Roll."},detail:{en:"Open Arpeggiator (Alt+A) or Chopper (Alt+U) to preview patterns live before committing them in a single Undo step.",id:"Buka Arpeggiator (Alt+A) atau Chopper (Alt+U) untuk pratinjau pola langsung sebelum diterapkan dalam satu langkah Undo."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:74,y:82,label:{en:"Arpeggiator (Alt+A)",id:"Arpeggiator (Alt+A)"}}]},{id:"score-view",cat:"midi",title:{en:"Score View Notation",id:"Notasi Score View"},summary:{en:"Full staff notation with articulations, slurs, dynamics, pedal marks, Step Record, and PDF export.",id:"Notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, Step Record, dan ekspor PDF."},detail:{en:"View and edit the exact same MIDI clips as grand-staff sheet music. Drag noteheads, insert ornaments from the symbol palette, or export printable Full Score PDFs.",id:"Lihat dan edit klip MIDI yang sama dalam bentuk partitur. Seret not, tambahkan simbol artikulasi, atau ekspor PDF Full Score siap cetak."},img:"/evostudio-assets/captures/score-grand.webp",fallback:"/evostudio-assets/captures/piano-roll-evo-blue.webp",callouts:[{x:45,y:50,label:{en:"Live grand staff engraving",id:"Partitur notasi real-time"}}]},{id:"channel-rack",cat:"midi",title:{en:"Channel Rack (Pattern)",id:"Channel Rack (Pattern)"},summary:{en:"Step-sequenced instrument and sample rows with swing and pattern length linked to the Piano Roll.",id:"Baris instrumen dan sampel berbasis langkah dengan swing dan panjang pola terhubung ke Piano Roll."},detail:{en:"Sketch drum grooves and synth loops fast in the floating Channel Rack panel, then drop straight into the Piano Roll for fine per-note velocity, pitch, and pan editing.",id:"Susun groove drum dan loop synth cepat di panel Channel Rack, lalu buka langsung di Piano Roll untuk penyuntingan velocity, pitch, dan pan halus."},img:"/evostudio-assets/captures/midi-channel-rack.webp",fallback:"/evostudio-assets/captures/piano-roll-drum.webp",callouts:[{x:50,y:45,label:{en:"Pattern step rows & swing control",id:"Baris step pattern & kontrol swing"}}]},{id:"chord-audio-midi",cat:"midi",title:{en:"Chord Track & Audio-to-MIDI",id:"Chord Track & Audio-to-MIDI"},summary:{en:"Extract Notes and Extract Drums straight from audio clips, and follow harmonies on the Chord Track.",id:"Ekstrak nada & drum langsung dari klip audio, serta ikuti harmoni di Chord Track."},detail:{en:"Convert vocal or bass audio into editable MIDI notes using Evo MIDI (Extract Notes), detect percussive kits (Extract Drums), and display harmonic symbols across the timeline.",id:"Ubah audio vokal atau bass menjadi not MIDI yang bisa diedit lewat Evo MIDI (Extract Notes), deteksi drum (Extract Drums), dan tampilkan simbol akor di timeline."},img:"/evostudio-assets/captures/dialog-extract-notes.webp",callouts:[{x:50,y:45,label:{en:"Range & pitch extraction options",id:"Opsi rentang nada ekstraksi"}}]},{id:"evocorrector",cat:"vocal",title:{en:"EvoCorrector Pitch Editor",id:"Editor Pitch EvoCorrector"},summary:{en:"Studio-grade vocal pitch editing built straight into your timeline.",id:"Koreksi nada vokal kelas studio langsung di dalam timeline."},detail:{en:"Shape pitch, drift, vibrato, and formant note by note or dial in musical Auto tuning in seconds — keeping every vocal performance natural and expressive.",id:"Bentuk pitch, drift, vibrato, dan formant nada demi nada atau gunakan mode Auto cepat dalam hitungan detik — menjaga karakter vokal tetap alami dan penuh emosi."},img:"/evostudio-assets/captures/corrector-after.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:48,y:60,label:{en:"Editable vocal pitch blobs",id:"Blok nada vokal yang bisa diedit"}}]},{id:"stem-separation",cat:"vocal",title:{en:"AI Stem Separation (7+1 Stems)",id:"AI Stem Separation (7+1 Stem)"},summary:{en:"Split any full mix offline into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.",id:"Pisahkan lagu utuh secara offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental."},detail:{en:"Turn any finished song into isolated stems for live backing tracks, remixes, or focused rehearsals — GPU-accelerated offline with Multitrack or single-track Consolidate options.",id:"Ubah lagu jadi menjadi lajur stem terpisah untuk backing track panggung, remix, maupun latihan band — cepat dan offline dengan akselerasi GPU, lengkap dengan mode Multitrack atau Consolidate."},img:"/evostudio-assets/captures/dialog-separate-stems.webp",callouts:[{x:50,y:38,label:{en:"7 Stems + Instrumental picker",id:"Pemilih 7 Stem + Instrumental"}},{x:46,y:79,label:{en:"Consolidate option",id:"Opsi Consolidate"}}]},{id:"lyrics-visualizer",cat:"browser",title:{en:"LRCLIB Lyrics & Stage Visualizer",id:"Lirik LRCLIB & Visualizer Panggung"},summary:{en:"Fetch synced lyrics straight from LRCLIB and display them alongside live visualizers in Performance Mode.",id:"Cari lirik tersinkron dari LRCLIB dan tampilkan bersama visualizer live di Performance Mode."},detail:{en:"Switch between Lyrics view, Aurora Bars, Quantum Orb, Harmonic Ribbon, and spectrum visuals right inside the lower-left stage panel during live shows.",id:"Ganti tampilan antara Lirik, Aurora Bars, Quantum Orb, Harmonic Ribbon, dan spektrum tepat di panel panggung kiri bawah saat tampil live."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:14,y:74,label:{en:"Synced Lyrics & Visualizer modes",id:"Mode Lirik Tersinkron & Visualizer"}}]},{id:"evonotes-evodownload",cat:"browser",title:{en:"Built-in Browser, EvoNotes & EvoDownload",id:"Browser Bawaan, EvoNotes & EvoDownload"},summary:{en:"Integrated file/plugin browser, per-channel chord/lyrics notepad, and WAV audio downloader.",id:"Browser berkas/plugin terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV."},detail:{en:"Keep formatted notes and Nashville-style chord sheets pinned per channel (auto-saved in the project), search YouTube audio inside EvoDownload to import straight as WAV tracks, and drag plugins from the Browser.",id:"Simpan catatan berformat dan lembar chord angka per channel (otomatis tersimpan), cari audio di EvoDownload untuk diimpor langsung sebagai WAV, dan seret plugin dari Browser."},img:"/evostudio-assets/captures/evonotes.webp",fallback:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:86,y:20,label:{en:"Home, Instruments, Effects, Files, EvoNotes & EvoDownload",id:"Home, Instruments, Effects, Files, EvoNotes & EvoDownload"}}]},{id:"launcher",cat:"live",title:{en:"Clip & Scene Launcher",id:"Launcher Klip & Scene"},summary:{en:"Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.",id:"Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene."},detail:{en:"Press Tab to toggle between the linear Timeline and the Launcher matrix. Set Trigger, Gate, Toggle, Repeat, Legato, Loop, and Follow Actions per slot.",id:"Tekan Tab untuk beralih antara Timeline linear dan matriks Launcher. Atur Trigger, Gate, Toggle, Repeat, Legato, Loop, dan Follow Actions per slot."},img:"/evostudio-assets/captures/launcher.webp",fallback:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:50,y:45,label:{en:"Track × Scene clip matrix",id:"Matriks klip Track × Scene"}}]},{id:"show-performance",cat:"live",title:{en:"Live Mode, Show Page & Setlist Browser",id:"Live Mode, Show Page & Setlist Browser"},summary:{en:"Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.",id:"Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose."},detail:{en:"Designed for zero-panic live playback: big Tap Tempo, smooth S-curve Tempo Glide (Off to 2 Bars), per-song transpose, panic button, cue mix, MIDI/keyboard learn, and live mini-mixer.",id:"Dirancang aman untuk panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose per lagu, tombol Panic, cue mix, MIDI/keyboard learn, dan mini-mixer live."},img:"/evostudio-assets/captures/show-controls.webp",callouts:[{x:14,y:20,label:{en:"Setlist Browser & Folder Import",id:"Setlist Browser & Impor Folder"}},{x:56,y:55,label:{en:"Live Controls & Performance deck",id:"Kontrol Live & dek Performance"}}]},{id:"sfx-pad",cat:"live",title:{en:"Tempo-Synced SFX Pad",id:"SFX Pad Selaras Tempo"},summary:{en:"4 banks × 8 pads inside Show Page & Performance View for instant drops, risers, and crowd hits.",id:"4 bank × 8 pad di Show Page & Performance View untuk drop, riser, dan efek panggung instan."},detail:{en:"Keep your signature stage cues locked to the beat across every song, complete with dedicated per-pad FX slots and live BPM sync.",id:"Jaga seluruh efek panggung andalanmu selalu tepat di ketukan di setiap lagu, lengkap dengan slot efek per pad dan sinkronisasi BPM otomatis."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:50,y:76,label:{en:"4-Bank SFX Pad (Banks A–D)",id:"SFX Pad 4 Bank (Bank A–D)"}},{x:86,y:36,label:{en:"Quantized Song Sections",id:"Section Lagu Terkuantisasi"}}]},{id:"mixer-routing-card",cat:"mixer",title:{en:"Advanced Mixer Routing",id:"Routing Mixer Lanjutan"},summary:{en:"Visual patch cables, Bus/FX/Aux/VCA routing, pre/post sends, dual pan, and clear sidechain paths.",id:"Kabel patch visual, routing Bus/FX/Aux/VCA, send pre/post, dual pan, dan jalur sidechain yang jernih."},detail:{en:"Instantly see how every track feeds buses, parallel FX chains, and dynamic sidechains — keeping even massive mixes organized and effortless to adjust.",id:"Lihat seketika bagaimana setiap track mengalir ke bus, rantai FX paralel, dan sidechain dinamis — membuat mix besar tetap rapi dan mudah dikendalikan."},img:"/evostudio-assets/captures/mixer-routing-bass.webp",fallback:"/evostudio-assets/captures/mixer-sends-evo-blue.webp",callouts:[{x:38,y:89,label:{en:"Live OUT → IN routing cables (Bass multi-path)",id:"Kabel routing OUT → IN aktif (Bass multi-jalur)"}}]},{id:"evofx-card",cat:"mixer",title:{en:"22 EvoFX Built-in Plugins",id:"22 Plugin Bawaan EvoFX"},summary:{en:"A complete mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb, and imaging.",id:"Suite mixing & mastering lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb, dan imaging."},detail:{en:"Sculpt polished, release-ready mixes out of the box with cohesive low-latency processors, preset banks, A/B comparison, and instant automation control.",id:"Hasilkan mix siap rilis langsung dari dalam Evo Studio dengan prosesor latensi rendah, bank preset, perbandingan A/B, dan kontrol otomasi instan."},img:"/evostudio-assets/captures/evofx-eq.webp",callouts:[{x:50,y:40,label:{en:"Real-time curve & analyzer display",id:"Kurva & analyzer real-time"}}]},{id:"evopad-evosample",cat:"mixer",title:{en:"EvoPad & EvoSample",id:"EvoPad & EvoSample"},summary:{en:"Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.",id:"Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode."},detail:{en:"Drag audio straight from the Browser onto any EvoPad cell or across the EvoSample waveform. Shape Amp/Pitch/Filter/LFO envelopes, velocity curves, choke groups, and built-in EvoFX sends.",id:"Seret audio langsung dari Browser ke pad EvoPad atau ke gelombang EvoSample. Bentuk envelope Amp/Pitch/Filter/LFO, kurva velocity, choke group, dan send EvoFX bawaan."},img:"/evostudio-assets/captures/evopad-1.webp",callouts:[{x:28,y:66,label:{en:"8 Banks × 16 velocity pads",id:"8 Bank × 16 pad velocity"}},{x:76,y:40,label:{en:"LP24 Ladder Filter & ADSR",id:"Filter LP24 Ladder & ADSR"}}]},{id:"multi-export",cat:"mixer",title:{en:"Multi Export (Mixdown & Stems)",id:"Multi Export (Mixdown & Stem)"},summary:{en:"Deliver WAV, M4A, and MP3 simultaneously with loudness targeting, loop ranges, and clean reverb tails.",id:"Ekspor WAV, M4A, dan MP3 sekaligus lengkap dengan target loudness, rentang loop, dan ekor reverb yang utuh."},detail:{en:"Render streaming-ready masters and complete stem packages in a single pass, matching your live mix with precision dithering and consistent headroom.",id:"Render master siap rilis dan paket stem lengkap hanya dalam sekali klik, selaras persis dengan mix langsung lengkap dengan presisi dither dan headroom konsisten."},img:"/evostudio-assets/captures/dialog-export-mixdown.webp",callouts:[{x:24,y:42,label:{en:"Simultaneous WAV / M4A / MP3",id:"WAV / M4A / MP3 sekaligus"}},{x:78,y:54,label:{en:"Loudness (-14 LUFS) & true peak",id:"Loudness (-14 LUFS) & true peak"}}]}],Ke=[{id:"all",label:{en:"All Features",id:"Semua Fitur"}},{id:"arrange",label:{en:"Arrangement & Edit",id:"Aransemen & Edit"}},{id:"midi",label:{en:"MIDI & Score",id:"MIDI & Partitur"}},{id:"vocal",label:{en:"Vocal & AI",id:"Vokal & AI"}},{id:"browser",label:{en:"Lyrics & Browser",id:"Lirik & Browser"}},{id:"live",label:{en:"Live & Show",id:"Live & Panggung"}},{id:"mixer",label:{en:"Mixer & Plugins",id:"Mixer & Plugin"}}];function We(e){e.innerHTML=`
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Complete Studio Architecture",id:"Arsitektur Studio Lengkap"})}</span>
          <h2 id="features-title" class="section-title">
            ${n({en:"Every Tool.",id:"Semua Alat."})} <strong>${n({en:"One Unified Studio.",id:"Satu Studio Utuh."})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"From arranging ideas and sculpting vocals to commanding live stages, every module is built to work together effortlessly. Click any card to explore it in detail.",id:"Dari merangkai ide dan menyempurnakan vokal hingga mengendalikan panggung live, setiap modul dirancang saling terhubung tanpa hambatan. Klik kartu mana saja untuk melihat lebih dekat."})}
          </p>
        </div>

        <div class="feature-filters reveal" role="tablist" aria-label="Filter features by category">
          ${Ke.map((p,b)=>`
            <button type="button" role="tab" class="filter-pill ${b===0?"is-active":""}" aria-selected="${b===0}" data-feat-cat="${p.id}">
              ${n(p.label)}
            </button>
          `).join("")}
        </div>

        <div class="feature-grid reveal" id="feature-grid">
          ${Q.map((p,b)=>`
            <button type="button" class="module-card" data-feat-idx="${b}" data-cat="${p.cat}" aria-label="${de(p.title.en)}">
              <div class="module-thumb">
                <img
                  src="${p.img}"
                  alt="${de(p.title.en)} capture"
                  loading="lazy"
                  decoding="async"
                  ${p.fallback?`onerror="this.src='${p.fallback}'"`:""}
                />
                <span class="module-cat">${p.cat.toUpperCase()}</span>
              </div>
              <div class="module-body">
                <h3>${n(p.title)}</h3>
                <p>${n(p.summary)}</p>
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
            <span id="feat-counter" class="dialog-counter">1 / ${Q.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${n({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=Array.from(e.querySelectorAll(".module-card")),a=Array.from(e.querySelectorAll("[data-feat-cat]")),s=e.querySelector("#feature-dialog"),i=e.querySelector("#feat-dlg-img"),o=e.querySelector("#feat-dlg-title"),l=e.querySelector("#feat-dlg-cat"),c=e.querySelector("#feat-dlg-desc"),g=e.querySelector("#feat-dlg-pins"),u=e.querySelector("#feat-dlg-legend"),v=e.querySelector("#feat-counter"),S=e.querySelector("#feat-toggle-pins");let k=0,d=!0;a.forEach(p=>{p.addEventListener("click",()=>{const b=p.dataset.featCat||"all";a.forEach(P=>{const r=P===p;P.classList.toggle("is-active",r),P.setAttribute("aria-selected",String(r))}),t.forEach(P=>{P.hidden=b!=="all"&&P.dataset.cat!==b})})});const m=p=>{k=(p+Q.length)%Q.length;const b=Q[k];i&&(i.onerror=b.fallback?()=>{i.src=b.fallback}:null,i.src=b.img,i.alt=`${b.title.en} in Evo Studio`),o&&(o.innerHTML=n(b.title)),l&&(l.textContent=`MODULE // ${b.cat.toUpperCase()}`),c&&(c.innerHTML=n(b.detail)),v&&(v.textContent=`${k+1} / ${Q.length}`),g&&(g.innerHTML=b.callouts.map((P,r)=>`
          <div class="co-pin" style="left:${P.x}%; top:${P.y}%; animation-delay:${r*120}ms">
            <span class="co-num">${r+1}</span>
            <span class="co-tag">${n(P.label)}</span>
          </div>
        `).join(""),g.hidden=!d),u&&(u.innerHTML=b.callouts.map((P,r)=>`<li><span class="leg-num">${r+1}</span>${n(P.label)}</li>`).join("")),s&&!s.open&&s.showModal()};S?.addEventListener("click",()=>{d=!d,S.setAttribute("aria-pressed",String(d)),S.innerHTML=n(d?{en:"Callouts: ON",id:"Callout: ON"}:{en:"Callouts: OFF",id:"Callout: OFF"}),g&&(g.hidden=!d)}),t.forEach((p,b)=>p.addEventListener("click",()=>m(b))),e.querySelector("#feat-dlg-close")?.addEventListener("click",()=>s?.close()),e.querySelector("#feat-prev")?.addEventListener("click",()=>m(k-1)),e.querySelector("#feat-next")?.addEventListener("click",()=>m(k+1)),s?.addEventListener("click",p=>{p.target===s&&s.close()}),s?.addEventListener("keydown",p=>{p.key==="ArrowRight"?m(k+1):p.key==="ArrowLeft"&&m(k-1)})}const _=[{id:"overview",tab:{en:"Piano Roll & Pan Lane",id:"Piano Roll & Lajur Pan"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.",id:"Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline."},callouts:[{x:48,y:63,label:{en:"Slide triangle & Portamento arrow markers",id:"Penanda segitiga Slide & panah Portamento"}},{x:32,y:40.5,label:{en:"MIDI clip Fade In / Fade Out curve",id:"Kurva Fade In / Fade Out klip MIDI"}},{x:32,y:82.5,label:{en:"Per-note Pan lane (switchable tabs)",id:"Lajur Pan per nada (tab bisa diganti)"}}]},{id:"zoom-markers",tab:{en:"Slide & Portamento Zoom",id:"Zoom Slide & Portamento"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Zoomed Piano Roll notes showing slide triangle and portamento arrow markers",zoom:"scale(2.15) translate(-4%, -22%)",caption:{en:"Double-click any note to open Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Modified notes display crisp visual markers right on the note block.",id:"Klik ganda nada untuk membuka Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Nada yang diubah menampilkan penanda visual tepat di blok nadanya."},callouts:[{x:48,y:62,label:{en:"Portamento arrow (smooth transition)",id:"Panah Portamento (transisi halus)"}},{x:64,y:54,label:{en:"Slide triangle (pitch glide)",id:"Segitiga Slide (luncuran nada)"}}]},{id:"actions",tab:{en:"Action Menu & Auto Slide/Porta",id:"Menu Action & Auto Slide/Porta"},img:"/evostudio-assets/captures/menu-action.webp",alt:"Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).",id:"Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U)."},callouts:[{x:24,y:80,label:{en:"Slide & Portamento Automatically",id:"Slide & Portamento Automatically"}},{x:74,y:82,label:{en:"Arpeggiator (Alt+A) & Chopper",id:"Arpeggiator (Alt+A) & Chopper"}}]},{id:"drum",tab:{en:"Drum Mode Editor",id:"Editor Mode Drum"},img:"/evostudio-assets/captures/piano-roll-drum.webp",alt:"Evo Studio Piano Roll switched to Drum Mode",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.",id:"Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama."},callouts:[{x:28,y:52,label:{en:"Drum mode diamond hits & lanes",id:"Ketukan & lajur mode drum"}}]}];function Ue(e){e.innerHTML=`
    <section id="midi-deep" class="section-block midi-section" aria-labelledby="midi-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Expressive MIDI Editing",id:"Editing MIDI Ekspresif"})}</span>
          <h2 id="midi-title" class="section-title">
            <strong>Piano Roll</strong>, ${n({en:"Portamento & Note Properties",id:"Portamento & Properti Nada"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Turn programmed notes into living performances. Sculpt velocity, pan, release, fine pitch, slide, and portamento note by note — complete with one-click musical functions and built-in Arpeggiator.",id:"Ubah susunan not menjadi permainan yang hidup. Bentuk velocity, pan, release, pitch halus, slide, dan portamento per nada — lengkap dengan fungsi musikal satu klik dan Arpeggiator bawaan."})}
          </p>
        </div>

        <div class="midi-tabs reveal" role="tablist" aria-label="Piano Roll views">
          ${_.map((c,g)=>`
            <button type="button" role="tab" class="midi-tab ${g===0?"is-active":""}" aria-selected="${g===0}" data-midi-tab="${g}">
              <span class="tab-num">0${g+1}</span>
              ${n(c.tab)}
            </button>
          `).join("")}
        </div>

        <div class="midi-stage capture-frame reveal">
          <div class="midi-viewport" id="midi-viewport">
            <img id="midi-img" src="${_[0].img}" alt="${_[0].alt}" loading="lazy" decoding="async" />
            <div class="callout-layer" id="midi-callouts"></div>
          </div>
        </div>
        <p class="stage-caption" id="midi-caption">${n(_[0].caption)}</p>

        <!-- Note Properties, Musical Functions & Channel Rack -->
        <div class="midi-subgrid reveal" id="midi-subgrid">
          <article class="mini-feature-card">
            <div class="mini-cap">
              <img src="/evostudio-assets/captures/piano-roll-properties.webp" alt="Evo Studio per-note MIDI properties and Pan lane" loading="lazy" />
            </div>
            <h3>${n({en:"Note Properties Panel",id:"Panel Note Properties"})}</h3>
            <p>${n({en:"Dial in Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration for every individual note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration secara presisi pada setiap nada."})}</p>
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
  `;const t=e.querySelector("#midi-img"),a=e.querySelector("#midi-caption"),s=e.querySelector("#midi-callouts"),i=Array.from(e.querySelectorAll("[data-midi-tab]")),o=c=>{if(!s)return;const g=_[c];s.innerHTML=g.callouts.map((u,v)=>`
        <div class="co-pin" style="left:${u.x}%; top:${u.y}%; animation-delay:${v*120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${n(u.label)}</span>
        </div>
      `).join("")},l=c=>{const g=_[c];i.forEach((u,v)=>{u.classList.toggle("is-active",v===c),u.setAttribute("aria-selected",String(v===c))}),t&&(t.src=g.img,t.alt=g.alt,t.style.transform=g.zoom),a&&(a.innerHTML=n(g.caption)),o(c)};i.forEach((c,g)=>c.addEventListener("click",()=>l(g))),o(0)}function Qe(e){e.innerHTML=`
    <section id="score-view" class="section-block score-section grid-bg" aria-labelledby="score-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Notation // Sheet Music",id:"Notasi // Partitur"})}</span>
          <h2 id="score-title" class="section-title">
            Piano Roll → <strong>Score View</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Move straight from beat-grid editing to printable grand-staff notation with articulations, slurs, dynamics, and pedal marks — always synchronized with your MIDI tracks.",id:"Pindah langsung dari grid Piano Roll ke partitur siap cetak lengkap dengan artikulasi, slur, dinamika, dan pedal — selalu sinkron dengan track MIDI yang sama."})}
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
  `;const t=e.querySelector("#score-slider"),a=e.querySelector("#score-overlay"),s=e.querySelector("#score-show-pr"),i=e.querySelector("#score-show-sc"),o=l=>{const c=Math.max(0,Math.min(100,l));a&&(a.style.opacity=(c/100).toFixed(3)),t&&(t.value=String(c)),s?.classList.toggle("is-active",c<50),i?.classList.toggle("is-active",c>=50)};t?.addEventListener("input",()=>o(Number(t.value))),s?.addEventListener("click",()=>o(0)),i?.addEventListener("click",()=>o(100))}function _e(e){e.innerHTML=`
    <section id="evocorrector" class="section-block corrector-section" aria-labelledby="corr-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Vocal Tuning // Studio Precision",id:"Koreksi Vokal // Presisi Studio"})}</span>
          <h2 id="corr-title" class="section-title">
            <strong>EvoCorrector</strong> — ${n({en:"Every note, effortlessly in tune",id:"Setiap nada, tepat pada tempatnya"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Shape pitch, vibrato, drift, and timing with natural warmth right inside your timeline. Keep the emotion of every vocal take while polishing every phrase to release-ready perfection.",id:"Bentuk pitch, vibrato, drift, dan timing dengan karakter suara yang tetap alami langsung di dalam timeline. Pertahankan emosi setiap take vokal sambil menyempurnakan tiap frasa hingga siap rilis."})}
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
            <span class="corner-pill left">${n({en:"NOTE MODE",id:"MODE NOTE"})}</span>
            <span class="corner-pill right">${n({en:"AUTO MODE",id:"MODE AUTO"})}</span>
          </div>

          <div class="ba-legend">
            <div class="ba-point">
              <strong>01</strong>
              <span>${n({en:"Instant pitch detection built right into your editing workflow.",id:"Deteksi kontur vokal instan langsung di alur kerja editing."})}</span>
            </div>
            <div class="ba-point">
              <strong>02</strong>
              <span>${n({en:"Sculpt pitch, formant, sibilance, and drift note by note.",id:"Atur pitch, formant, sibilansi, dan drift secara halus per nada."})}</span>
            </div>
            <div class="ba-point">
              <strong>03</strong>
              <span>${n({en:"Automatic tuning tools when you need fast, musical results.",id:"Mode Auto cepat dan musikal saat kamu mengejar hasil instan."})}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;const t=e.querySelector(".ba-frame"),a=e.querySelector("#corr-before"),s=e.querySelector("#corr-handle"),i=e.querySelector("#corr-knob");if(!t||!a||!s||!i)return;let o=50;const l=u=>{o=Math.max(0,Math.min(100,u)),a.style.clipPath=`inset(0 ${100-o}% 0 0)`,s.style.left=`${o}%`,i.setAttribute("aria-valuenow",String(Math.round(o)))};let c=!1;const g=u=>{const v=t.getBoundingClientRect();l((u-v.left)/v.width*100)};t.addEventListener("pointerdown",u=>{c=!0,t.setPointerCapture(u.pointerId),g(u.clientX)}),t.addEventListener("pointermove",u=>{c&&g(u.clientX)}),t.addEventListener("pointerup",()=>{c=!1}),i.addEventListener("keydown",u=>{u.key==="ArrowLeft"?(u.preventDefault(),l(o-5)):u.key==="ArrowRight"?(u.preventDefault(),l(o+5)):u.key==="Home"?(u.preventDefault(),l(0)):u.key==="End"&&(u.preventDefault(),l(100))})}const ie=[{id:"vocals",label:"Vocals / Lead",color:"#d0762f",top:22.86,height:8.84},{id:"backing",label:"Backing Vocals",color:"#b43f9c",top:31.7,height:8.84},{id:"drums",label:"Drums",color:"#35a374",top:40.54,height:8.84},{id:"bass",label:"Bass",color:"#2f6fd6",top:49.38,height:8.84},{id:"guitar",label:"Guitar",color:"#a9b21f",top:58.21,height:8.84},{id:"piano",label:"Piano",color:"#7a48d6",top:67.05,height:8.84},{id:"other",label:"Other",color:"#2a93c4",top:75.89,height:8.84},{id:"instrumental",label:"Instrumental (3–7)",color:"#3fc8ff",top:40.54,height:44.19}];function Ye(e){e.innerHTML=`
    <section id="stems" class="section-block stem-section grid-bg" aria-labelledby="stem-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"AI Source Separation",id:"Pemisahan Stem AI"})}</span>
          <h2 id="stem-title" class="section-title">
            <strong>7 Stems</strong> + Instrumental — ${n({en:"One click, ready offline",id:"Satu klik, siap offline"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Deconstruct any finished mix into isolated Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, and Instrumental. Ideal for live backing tracks, remixing, re-mixing old masters, and focused band rehearsals.",id:"Urai lagu utuh menjadi Vocals, Backing Vocals, Drums, Bass, Guitar, Piano, Other, dan Instrumental yang terpisah rapi. Sempurna untuk backing track panggung, remix, aransemen ulang, hingga latihan band."})}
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
              ${ie.map((s,i)=>`
                <button type="button" class="stem-pill ${i===0?"is-active":""}" data-stem-pill="${i}" style="--st-c:${s.color}">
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
              ${n({en:"Process everything privately offline with GPU acceleration — split into dedicated multitrack layers or consolidate selected stems straight into a fresh audio track.",id:"Bekerja sepenuhnya offline dengan akselerasi GPU — pisahkan menjadi lajur multitrack terpisah atau satukan stem pilihan langsung ke track baru."})}
            </p>
          </div>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-stem-pill]")),a=e.querySelector("#stem-band");t.forEach((s,i)=>{s.addEventListener("click",()=>{const o=ie[i];t.forEach((l,c)=>l.classList.toggle("is-active",c===i)),a&&(a.style.setProperty("--st-c",o.color),a.style.top=`${o.top}%`,a.style.height=`${o.height}%`,a.classList.add("is-lit"))})})}const re=[{id:"default",label:{en:"Default Console",id:"Konsol Default"},img:"/evostudio-assets/captures/mixer-routing-default.webp",desc:{en:"A clean, ergonomic channel console built for clarity under pressure — input gain, high-pass filter, 48V, expandable Inserts & Sends, dual pan, and instant routing jacks on every strip.",id:"Konsol mixer yang bersih dan ergonomis untuk bekerja cepat — input gain, high-pass filter, 48V, rak Inserts & Sends fleksibel, dual pan, dan jack routing instan di setiap strip."},badges:["Inserts Rack","Sends (Pre/Post)","OUT / IN Jacks"]},{id:"bass",label:{en:"Bass Multi-Path",id:"Bass Multi-Jalur"},img:"/evostudio-assets/captures/mixer-routing-bass.webp",desc:{en:"Select the Bass channel to illuminate its full signal chain instantly — main output to Rhythm Bus (8), parallel send to FX Bus (9, -7.5 dB), and dynamic sidechain into Guitar (5, -9.5 dB).",id:"Pilih channel Bass untuk melihat seluruh rantai sinyalnya seketika — output utama ke Rhythm Bus (8), send paralel ke FX Bus (9, -7.5 dB), dan jalur sidechain dinamis ke Guitar (5, -9.5 dB)."},badges:["Bass → Rhythm Bus","Bass → FX Bus (-7.5 dB)","SC → Guitar (-9.5 dB)"]},{id:"multi",label:{en:"Multi-Channel Web",id:"Multi-Channel"},img:"/evostudio-assets/captures/mixer-routing-multi.webp",desc:{en:"Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.",id:"Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan."},badges:["Multi-Select","Parallel Sends","Sidechain Web"]},{id:"master",label:{en:"Master / Bus In",id:"Masuk ke Master / Bus"},img:"/evostudio-assets/captures/mixer-routing-master.webp",desc:{en:"Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.",id:"Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung."},badges:["Incoming Paths","Bus Summing","Zero-Loop Protection"]}];function Ze(e){e.innerHTML=`
    <section id="mixer-routing" class="section-block routing-section" aria-labelledby="routing-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Visual Console Routing",id:"Routing Konsol Visual"})}</span>
          <h2 id="routing-title" class="section-title">
            <strong>Visual Routing</strong> — ${n({en:"Every signal path at a glance",id:"Setiap jalur sinyal dalam satu pandangan"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Follow complex buses, parallel FX sends, and sidechain connections effortlessly. Click any routing state below to see how Evo Studio keeps even the densest mixes crystal clear.",id:"Pantau bus kompleks, send FX paralel, hingga koneksi sidechain dengan mudah. Klik mode di bawah untuk melihat bagaimana Evo Studio membuat mix paling padat tetap jernih dan terkendali."})}
          </p>
        </div>

        <div class="routing-toolbar reveal" role="tablist" aria-label="Mixer routing selection states">
          ${re.map((l,c)=>`
            <button
              type="button"
              role="tab"
              class="routing-btn ${c===1?"is-active":""}"
              aria-selected="${c===1}"
              data-route-idx="${c}"
            >
              <span class="r-dot" aria-hidden="true"></span>
              ${n(l.label)}
            </button>
          `).join("")}
        </div>

        <div class="routing-stage capture-frame reveal">
          ${re.map((l,c)=>`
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
        <p class="stage-caption" id="routing-desc">${n(re[1].desc)}</p>

        <div class="routing-note reveal">
          <span class="legend-chip pre"><i></i>${n({en:"Yellow: Pre-fader send",id:"Kuning: Send pre-fader"})}</span>
          <span class="legend-chip post"><i></i>${n({en:"Blue: Post-fader / Output cable",id:"Biru: Kabel post-fader / Output"})}</span>
          <span class="legend-chip sc"><i></i>${n({en:"Green ring: Sidechain input",id:"Cincin hijau: Input sidechain"})}</span>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-route-idx]")),a=Array.from(e.querySelectorAll("[data-route-img]")),s=e.querySelector("#routing-desc"),i=e.querySelector("#routing-badges"),o=l=>{const c=re[l];t.forEach((g,u)=>{g.classList.toggle("is-active",u===l),g.setAttribute("aria-selected",String(u===l))}),a.forEach((g,u)=>g.classList.toggle("is-active",u===l)),s&&(s.innerHTML=n(c.desc)),i&&(i.innerHTML=c.badges.map(g=>`<span class="r-badge">${g}</span>`).join(""))};t.forEach((l,c)=>l.addEventListener("click",()=>o(c))),o(1)}const R=[{id:"eq",name:"Evo-EQ",cat:"eq",desc:{en:"5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.",id:"EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time."}},{id:"filter",name:"Evo-Filter",cat:"eq",desc:{en:"Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.",id:"Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus."}},{id:"clarity",name:"Evo-Clarity",cat:"eq",desc:{en:"Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.",id:"Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master."}},{id:"lowair",name:"Evo-LowAir",cat:"eq",desc:{en:"Sub-harmonic and low-end weight generator for tight kick and bass foundation.",id:"Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass."}},{id:"comp",name:"Evo-Comp",cat:"dynamics",desc:{en:"Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.",id:"Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release."}},{id:"fet",name:"Evo-FET",cat:"dynamics",desc:{en:"Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.",id:"Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass."}},{id:"optowhite",name:"Evo-White",cat:"dynamics",desc:{en:"Classic optical leveling amplifier with smooth, program-dependent vocal compression.",id:"Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal."}},{id:"optoblack",name:"Evo-Black",cat:"dynamics",desc:{en:"Faster optical compressor character delivering thicker tone and controlled peaks.",id:"Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak."}},{id:"vca",name:"Evo-VCA",cat:"dynamics",desc:{en:"Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.",id:"Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo."}},{id:"gate",name:"Evo-Gate",cat:"dynamics",desc:{en:"Precision noise gate & expander to tighten bleed and sculpt percussive tails.",id:"Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi."}},{id:"deesser",name:"Evo-DeEsser",cat:"dynamics",desc:{en:"Targeted sibilance controller that tames harsh vocal ess-sounds naturally.",id:"Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami."}},{id:"multiband",name:"Evo-Dynamic",cat:"dynamics",desc:{en:"Multiband dynamics processor for surgical frequency-specific compression and expansion.",id:"Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi."}},{id:"limiter",name:"Evo-Limiter",cat:"dynamics",desc:{en:"Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.",id:"Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih."}},{id:"transient",name:"Evo-Transient",cat:"dynamics",desc:{en:"Independent attack and sustain shaper for drums, guitars, and rhythmic loops.",id:"Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis."}},{id:"saturator",name:"Evo-Saturn",cat:"color",desc:{en:"Harmonic tape and tube saturation with blend control for warmth and density.",id:"Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan."}},{id:"distortion",name:"Evo-Distort",cat:"color",desc:{en:"Multi-character drive & distortion engine ranging from subtle grit to full crunch.",id:"Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh."}},{id:"waveshaper",name:"Evo-Shaper",cat:"color",desc:{en:"Custom curve waveshaper for creative harmonic sculpting and soft clipping.",id:"Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping."}},{id:"vinyl",name:"Evo-Vinyl",cat:"color",desc:{en:"Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.",id:"Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat."}},{id:"delay",name:"Evo-Delay",cat:"space",desc:{en:"Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.",id:"Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi."}},{id:"reverb",name:"Evo-Reverb",cat:"space",desc:{en:"Lush algorithmic room, plate, and hall reverb with clean decay shaping.",id:"Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih."}},{id:"modulation",name:"Evo-Mod",cat:"space",desc:{en:"Stereo chorus, flanger, and phaser modulation suite for movement and depth.",id:"Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara."}},{id:"imager",name:"Evo-Image",cat:"space",desc:{en:"Stereo width and imaging processor with mono-compatibility and stereoize controls.",id:"Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize."}}],Ee={eq:{en:"EQ & Tone",id:"EQ & Warna Nada"},dynamics:{en:"Dynamics",id:"Dinamika"},color:{en:"Saturation",id:"Saturasi & Karakter"},space:{en:"Space & Mod",id:"Ruang & Modulasi"}},Je=[{id:"all",label:{en:`All ${R.length} Plugins`,id:`Semua ${R.length} Plugin`}},{id:"eq",label:{en:`EQ & Tone (${R.filter(e=>e.cat==="eq").length})`,id:`EQ & Warna Nada (${R.filter(e=>e.cat==="eq").length})`}},{id:"dynamics",label:{en:`Dynamics (${R.filter(e=>e.cat==="dynamics").length})`,id:`Dinamika (${R.filter(e=>e.cat==="dynamics").length})`}},{id:"color",label:{en:`Saturation & Color (${R.filter(e=>e.cat==="color").length})`,id:`Saturasi & Karakter (${R.filter(e=>e.cat==="color").length})`}},{id:"space",label:{en:`Space & Mod (${R.filter(e=>e.cat==="space").length})`,id:`Ruang & Modulasi (${R.filter(e=>e.cat==="space").length})`}}];function et(e){e.innerHTML=`
    <section id="plugins" class="section-block plugins-section grid-bg" aria-labelledby="plugins-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Built-in DSP Suite // 22 Processors",id:"Suite DSP Bawaan // 22 Prosesor"})}</span>
          <h2 id="plugins-title" class="section-title">
            <strong>EvoFX</strong> ${n({en:"Plugin Suite",id:"Plugin Suite"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Everything you need from surgical EQ and analog-modeled compression to harmonic saturation and lush space — 22 cohesive, low-latency processors built straight into your mixer. Click any module to explore it up close.",id:"Semua yang kamu butuhkan dari EQ presisi dan kompresor bergaya analog hingga saturasi hangat dan ruang reverb yang luas — 22 prosesor latensi rendah siap pakai langsung di mixer. Klik modul mana saja untuk melihat lebih dekat."})}
          </p>
        </div>

        <div class="fx-filters reveal" role="tablist" aria-label="Filter EvoFX plugins">
          ${Je.map((m,p)=>`
            <button type="button" role="tab" class="filter-pill ${p===0?"is-active":""}" aria-selected="${p===0}" data-fx-cat="${m.id}">
              ${n(m.label)}
            </button>
          `).join("")}
        </div>

        <div class="fx-grid reveal" id="fx-grid">
          ${R.map(m=>`
            <button type="button" class="fx-card" data-fx-id="${m.id}" data-cat="${m.cat}" aria-label="Inspect ${m.name}">
              <div class="fx-thumb">
                <img
                  src="/evostudio-assets/captures/evofx-${m.id}.webp"
                  alt="${m.name} native plugin panel capture"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-missing')"
                />
                <span class="missing-badge">MISSING</span>
              </div>
              <div class="fx-meta">
                <strong>${m.name}</strong>
                <span>${n(Ee[m.cat])}</span>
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
  `;const t=Array.from(e.querySelectorAll(".fx-card")),a=Array.from(e.querySelectorAll("[data-fx-cat]")),s=e.querySelector("#fx-dialog"),i=e.querySelector("#fx-dialog-img"),o=e.querySelector("#fx-dialog-title"),l=e.querySelector("#fx-dialog-cat"),c=e.querySelector("#fx-dialog-desc"),g=e.querySelector("#fx-counter");let u="all",v=R.slice(),S=0;const k=m=>m==="all"?R.slice():R.filter(p=>p.cat===m);a.forEach(m=>{m.addEventListener("click",()=>{u=m.dataset.fxCat||"all",v=k(u),a.forEach(p=>{const b=p===m;p.classList.toggle("is-active",b),p.setAttribute("aria-selected",String(b))}),t.forEach(p=>{p.hidden=u!=="all"&&p.dataset.cat!==u})})});const d=m=>{if(!v.length)return;S=(m+v.length)%v.length;const p=v[S];i&&(i.src=`/evostudio-assets/captures/evofx-${p.id}.webp`,i.alt=`${p.name} native plugin panel capture`),o&&(o.textContent=p.name),l&&(l.innerHTML=`EVOFX // ${n(Ee[p.cat])}`),c&&(c.innerHTML=n(p.desc)),g&&(g.textContent=`${S+1} / ${v.length}`),s&&!s.open&&s.showModal()};t.forEach(m=>{m.addEventListener("click",()=>{v=k(u);const p=m.dataset.fxId,b=v.findIndex(P=>P.id===p);d(b>=0?b:0)})}),e.querySelector("#fx-dialog-close")?.addEventListener("click",()=>s?.close()),e.querySelector("#fx-prev")?.addEventListener("click",()=>d(S-1)),e.querySelector("#fx-next")?.addEventListener("click",()=>d(S+1)),s?.addEventListener("click",m=>{m.target===s&&s.close()}),s?.addEventListener("keydown",m=>{m.key==="ArrowRight"?d(S+1):m.key==="ArrowLeft"&&d(S-1)})}const Y=[{slug:"kick",name:"Kick",key:"Q",color:"#2f6fd6",desc:"Punchy drum kick"},{slug:"snare",name:"Snare",key:"W",color:"#22dcff",desc:"Crisp studio snare"},{slug:"clap",name:"Clap",key:"E",color:"#e9c23a",desc:"Layered hand clap"},{slug:"hat",name:"Hi-Hat",key:"R",color:"#35a374",desc:"Metallic hi-hat"},{slug:"perc",name:"Perc",key:"A",color:"#7a48d6",desc:"Groove percussion hit"},{slug:"perc-2",name:"Perc 2",key:"S",color:"#d63fc0",desc:"Secondary percussion accent"},{slug:"shaker",name:"Shaker",key:"D",color:"#ff7a2e",desc:"Tight shaker hit"},{slug:"crash",name:"Crash",key:"F",color:"#ff5c63",desc:"Bright crash cymbal"}],pe=16,Me=new Map([[0,[0,3,6,9,10,14]],[1,[4,12]],[2,[2,11,13]],[3,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],[4,[0,6,9,14]],[5,[1,4,7,10,13]],[6,[0,2,4,6,8,10,12,14]],[7,[0]]]),tt=new Map([[0,[0,3,6,10]],[1,[4,12]],[2,[12,15]],[3,[0,2,4,6,8,10,12,14]],[4,[7,9]],[5,[14]],[6,[1,5,9,13]],[7,[0,8]]]);function at(e){const t=Y.map(()=>Array(pe).fill(!1));Me.forEach((h,f)=>h.forEach(y=>t[f][y]=!0));const a=Y.map(()=>({pitch:1,filter:16e3}));e.innerHTML=`
    <section id="pad-playground" class="section-block pg-section" aria-labelledby="pg-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Interactive Beat Lab",id:"Lab Beat Interaktif"})}</span>
          <h2 id="pg-title" class="section-title">
            <strong>Pad</strong> Playground
          </h2>
          <p class="section-lead">
            ${n({en:"Tap out grooves with keys Q–F, sculpt tone live by dragging any pad up/down for pitch and left/right for filter, build 16-step patterns on the fly, or explode the deck in 3D.",id:"Mainkan groove langsung lewat tombol Q–F, ubah pitch dengan seret vertikal dan filter lewat seret horizontal di tiap pad, susun pola 16-step seketika, atau pecah dek dalam 3D."})}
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
              ${Y.map((h,f)=>`
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${f}"
                  data-cursor="pad"
                  style="--pc:${h.color}"
                  aria-label="${h.name} pad (key ${h.key}). ${h.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${h.key}</span>
                  <strong>${h.name}</strong>
                  <small class="pg-readout" id="pg-read-${f}">1.00× · 16kHz</small>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${Y.map((h,f)=>`
                <div class="pg-seq-row" style="--pc:${h.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${f}">${h.name}</button>
                  <div class="pg-steps">
                    ${Array.from({length:pe},(y,E)=>{const B=t[f][E];return`<button type="button" class="pg-step ${E%4===0?"is-beat":""} ${B?"is-on":""}" data-row="${f}" data-step="${E}" aria-pressed="${B}" aria-label="${h.name} step ${E+1}"></button>`}).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <p class="sr-only">${n({en:"Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.",id:"Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah."})}</p>
        </div>
      </div>
    </section>
  `;const s=e.querySelector("#pg-pads"),i=Array.from(e.querySelectorAll("[data-pg-pad]")),o=e.querySelector("#pg-play"),l=e.querySelector("#pg-bpm"),c=e.querySelector("#pg-bpm-out"),g=e.querySelector("#pg-explode"),u=Array.from(e.querySelectorAll(".pg-step")),v=e.querySelector("#pg-wave"),S=e.querySelector("#pg-fft"),k=h=>{const f=Y[h],y=a[h];A.triggerSample(`/evostudio-assets/audio/playground/${f.slug}`,y.pitch,y.filter,.85);const E=i[h];E&&(E.classList.add("is-hit"),setTimeout(()=>E.classList.remove("is-hit"),160))};i.forEach((h,f)=>{let y=!1,E=0,B=0,F=1,j=16e3;h.addEventListener("pointerdown",O=>{y=!0,E=O.clientX,B=O.clientY,F=a[f].pitch,j=a[f].filter,h.setPointerCapture(O.pointerId),k(f)}),h.addEventListener("pointermove",O=>{if(!y)return;const z=B-O.clientY,Z=O.clientX-E;if(Math.abs(z)<4&&Math.abs(Z)<4)return;const X=Math.max(.5,Math.min(2,F+z/140)),K=Math.max(300,Math.min(2e4,j+Z*120));a[f]={pitch:X,filter:K};const J=e.querySelector(`#pg-read-${f}`);if(J){const se=K>=1e3?`${(K/1e3).toFixed(1)}kHz`:`${Math.round(K)}Hz`;J.textContent=`${X.toFixed(2)}× · ${se}`}}),h.addEventListener("pointerup",()=>{y=!1})});const d={q:0,w:1,e:2,r:3,a:4,s:5,d:6,f:7};document.addEventListener("keydown",h=>{if(h.ctrlKey||h.metaKey||h.altKey||h.repeat)return;const f=h.target?.tagName;if(f==="INPUT"||f==="TEXTAREA"||f==="SELECT")return;const y=d[h.key.toLowerCase()];y!=null&&k(y)});const m=()=>{u.forEach(h=>{const f=Number(h.dataset.row),y=Number(h.dataset.step),E=t[f][y];h.classList.toggle("is-on",E),h.setAttribute("aria-pressed",String(E))})};u.forEach(h=>{h.addEventListener("click",()=>{const f=Number(h.dataset.row),y=Number(h.dataset.step);t[f][y]=!t[f][y],m(),t[f][y]&&k(f)})}),e.querySelectorAll("[data-pg-audition]").forEach(h=>h.addEventListener("click",()=>k(Number(h.dataset.pgAudition)))),e.querySelectorAll("[data-pg-preset]").forEach(h=>{h.addEventListener("click",()=>{const f=h.dataset.pgPreset;t.forEach(y=>y.fill(!1)),f==="pulse"?Me.forEach((y,E)=>y.forEach(B=>t[E][B]=!0)):f==="drop"&&tt.forEach((y,E)=>y.forEach(B=>t[E][B]=!0)),m()})});let p=0,b=-1,P=112,r=!1;const w=()=>{r=!1,window.clearInterval(p),b=-1,u.forEach(h=>h.classList.remove("is-now")),o&&(o.innerHTML=n({en:"Play Pattern",id:"Putar Pola"}))},$=()=>{r=!0;const h=60/P/4*1e3;window.clearInterval(p);const f=()=>{b=(b+1)%pe,u.forEach(y=>y.classList.toggle("is-now",Number(y.dataset.step)===b)),Y.forEach((y,E)=>{t[E][b]&&k(E)})};f(),p=window.setInterval(f,h),o&&(o.innerHTML=n({en:"Stop Pattern",id:"Hentikan Pola"}))};o?.addEventListener("click",()=>r?w():$()),l?.addEventListener("input",()=>{P=Number(l.value),c&&(c.textContent=String(P)),r&&$()});let L=!1;g?.addEventListener("click",()=>{L=!L,s?.classList.toggle("is-exploded",L),g&&(g.innerHTML=n(L?{en:"Reassemble",id:"Satukan Kembali"}:{en:"Explode 3D",id:"Explode 3D"})),V()||i.forEach((h,f)=>{if(!L)h.style.transform="";else{const y=(f%4-1.5)*34,E=(Math.floor(f/4)-.5)*44,B=60+f%3*45,F=(Math.floor(f/4)-.5)*-28,j=(f%4-1.5)*18;h.style.transform=`perspective(900px) translate3d(${y}px, ${E}px, ${B}px) rotateX(${F}deg) rotateY(${j}deg)`}})});const x=v?.getContext("2d"),M=S?.getContext("2d"),C=new Uint8Array(512),T=new Uint8Array(256),q=()=>{const h=A.analyser;if(x&&v){const f=v.width,y=v.height;if(x.clearRect(0,0,f,y),x.strokeStyle="#3fc8ff",x.lineWidth=2,x.beginPath(),h){h.getByteTimeDomainData(C);for(let E=0;E<C.length;E++){const B=E/(C.length-1)*f,F=C[E]/255*y;E===0?x.moveTo(B,F):x.lineTo(B,F)}}else x.moveTo(0,y/2),x.lineTo(f,y/2);x.stroke()}if(M&&S){const f=S.width,y=S.height;M.clearRect(0,0,f,y);const E=48,B=f/E-2;h&&h.getByteFrequencyData(T);for(let F=0;F<E;F++){const j=h?T[F*2]/255:.03,O=Math.max(3,j*y),z=M.createLinearGradient(0,y,0,0);z.addColorStop(0,"#1d5fd6"),z.addColorStop(.65,"#3fc8ff"),z.addColorStop(1,"#74e6ff"),M.fillStyle=z,M.fillRect(F*(B+2),y-O,B,O)}}V()||requestAnimationFrame(q)};q()}const le=[{id:"evo-blue",label:"Evo Blue",swatch:"#2d7bff",bg:"#10151e",desc:{en:"Signature electric blue studio look — balanced contrast for long mixing sessions.",id:"Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang."}},{id:"dark-neon",label:"Dark Neon",swatch:"#22dcff",bg:"#010304",desc:{en:"Deep OLED black with cyan/neon glow accents engineered for dim live stages.",id:"Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap."}},{id:"teal-orange",label:"Teal Orange",swatch:"#ffad56",bg:"#242424",desc:{en:"Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.",id:"Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning."}}],it=[{id:"session",label:{en:"Session View",id:"Session View"}},{id:"mixer",label:{en:"Mixer Console",id:"Konsol Mixer"}},{id:"show",label:{en:"Show Page",id:"Show Page"}}];function st(e){let t="evo-blue",a="session";e.innerHTML=`
    <section id="themes" class="section-block themes-section" aria-labelledby="themes-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Adaptive Workspaces",id:"Tampilan Adaptif"})}</span>
          <h2 id="themes-title" class="section-title">
            ${n({en:"Three Themes.",id:"Tiga Tema."})} <strong>${n({en:"Instant Switch.",id:"Ganti Instan."})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"Match your environment without restarting. Go crisp and balanced with Evo Blue for mixing, ultra-dark OLED with Dark Neon for dim stages, or classic neutral warmth with Teal Orange.",id:"Sesuaikan suasana kerja tanpa perlu restart. Pilih Evo Blue yang seimbang untuk sesi mixing panjang, Dark Neon hitam pekat untuk panggung gelap, atau Teal Orange yang nyaman di mata."})}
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
            ${it.map((v,S)=>`
              <button type="button" class="view-btn ${S===0?"is-active":""}" data-view-id="${v.id}">
                ${n(v.label)}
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
  `;const s=e.querySelector("#theme-img-a"),i=e.querySelector("#theme-img-b"),o=e.querySelector("#theme-badge"),l=e.querySelector("#theme-desc"),c=e.querySelector("#theme-stage");let g=!0;const u=()=>{const v=le.find(m=>m.id===t)||le[0],S=`/evostudio-assets/captures/${a}-${t}.webp`,k=g?i:s,d=g?s:i;!k||!d||(k.src=S,k.alt=`Evo Studio ${a} in ${v.label} theme`,k.classList.add("is-morphing"),k.onload=()=>{k.classList.add("is-visible"),d.classList.remove("is-visible"),setTimeout(()=>k.classList.remove("is-morphing"),550)},k.complete&&(k.classList.add("is-visible"),d.classList.remove("is-visible"),setTimeout(()=>k.classList.remove("is-morphing"),550)),g=!g,o&&(o.textContent=`${v.label.toUpperCase()} // ${a.toUpperCase()}`),l&&(l.innerHTML=n(v.desc)),c&&(c.style.borderColor=`${v.swatch}77`))};e.querySelectorAll("[data-theme-id]").forEach(v=>{v.addEventListener("click",()=>{t=v.dataset.themeId||"evo-blue",e.querySelectorAll("[data-theme-id]").forEach(S=>{const k=S===v;S.classList.toggle("is-active",k),S.setAttribute("aria-selected",String(k))}),u()})}),e.querySelectorAll("[data-view-id]").forEach(v=>{v.addEventListener("click",()=>{a=v.dataset.viewId||"session",e.querySelectorAll("[data-view-id]").forEach(S=>S.classList.toggle("is-active",S===v)),u()})})}function nt(e){e.innerHTML=`
    <section id="moments" class="section-block moments-section grid-bg" aria-labelledby="moments-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Fluid Workflow",id:"Alur Kerja Responsif"})}</span>
          <h2 id="moments-title" class="section-title">
            ${n({en:"Built for",id:"Dirancang untuk"})} <strong>${n({en:"Momentum",id:"Kecepatan"})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"From sweeping across dense multitrack arrangements to diving into an insert processor or leaping onto the live stage deck — every transition stays fast and focused.",id:"Mulai dari menyusuri aransemen multitrack padat, membuka prosesor insert dalam sekejap, hingga melompat ke dek panggung live — setiap transisi tetap cepat dan fokus."})}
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
            <h3>01 // ${n({en:"Timeline Clarity",id:"Kejelasan Timeline"})}</h3>
            <p>${n({en:"Track every arrangement block effortlessly as your mix flows smoothly across intro, chorus, and drop.",id:"Pantau setiap bagian aransemen dengan mudah saat lagu mengalir mulus dari intro hingga drop."})}</p>
          </article>

          <!-- Moment 2: Knob-to-Plugin Zoom Reveal -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-zoom" id="moment-zoom">
              <img class="mz-base" src="/evostudio-assets/captures/mixer-sends-evo-blue.webp" alt="Mixer console insert rack" loading="lazy" />
              <img class="mz-plugin" src="/evostudio-assets/captures/evofx-eq.webp" alt="Evo-EQ processor panel" loading="lazy" />
              <button type="button" class="mz-trigger" id="mz-trigger">
                ${n({en:"Open Plugin",id:"Buka Plugin"})}
              </button>
            </div>
            <h3>02 // ${n({en:"Instant Insert Access",id:"Akses Insert Instan"})}</h3>
            <p>${n({en:"Jump straight from any mixer insert slot into the full Evo-EQ panel without breaking creative flow.",id:"Lompat langsung dari slot insert mixer ke panel penuh Evo-EQ tanpa memutus alur kreatif."})}</p>
          </article>

          <!-- Moment 3: Live Stage Transition -->
          <article class="moment-card">
            <div class="moment-stage capture-frame moment-glitch" id="moment-glitch">
              <img src="/evostudio-assets/captures/performance-evo-blue.webp" alt="Evo Studio Performance View" loading="lazy" />
              <button type="button" class="mz-trigger" id="mg-trigger">
                ${n({en:"Enter Stage Mode",id:"Masuk Mode Panggung"})}
              </button>
            </div>
            <h3>03 // ${n({en:"Studio to Stage",id:"Studio ke Panggung"})}</h3>
            <p>${n({en:"One click takes your entire studio session into a bold, distraction-free Performance View.",id:"Satu klik membawa seluruh sesi studio ke Performance View yang tegas dan siap panggung."})}</p>
          </article>
        </div>
      </div>
    </section>
  `;const t=e.querySelector("#moment-zoom"),a=e.querySelector("#mz-trigger");a?.addEventListener("click",()=>{const o=t?.classList.toggle("is-zoomed");a.innerHTML=n(o?{en:"Back to Mixer",id:"Kembali ke Mixer"}:{en:"Open Plugin",id:"Buka Plugin"})});const s=e.querySelector("#moment-glitch");e.querySelector("#mg-trigger")?.addEventListener("click",()=>{s&&(s.classList.remove("is-glitching"),s.offsetWidth,s.classList.add("is-glitching"),setTimeout(()=>s.classList.remove("is-glitching"),700))})}function ot(e){e.innerHTML=`
    <section id="cta" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${n({en:"Get Evo Studio",id:"Dapatkan Evo Studio"})}</span>
        <h2 id="cta-title" class="section-title">
          ${n({en:"Ready to create in Evo Studio?",id:"Siap berkarya di Evo Studio?"})}
        </h2>
        <p class="section-lead cta-lead">
          ${n({en:"Studio production and live performance, united in one fast native DAW.",id:"Produksi studio dan performa panggung, menyatu dalam satu DAW native yang responsif."})}
        </p>

        <div class="cta-platforms">
          <a href="/dl/windows" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for Windows">
            <span class="platform-os">Windows</span>
            <span class="platform-meta">${n({en:"Windows 10/11 (64-bit)",id:"Windows 10/11 (64-bit)"})}</span>
            <span class="platform-status is-ready">${n({en:"Download →",id:"Unduh →"})}</span>
          </a>
          <a href="/dl/mac" class="platform-card is-live" data-magnetic data-magnetic-strength="10" aria-label="Download Evo Studio for macOS">
            <span class="platform-os">macOS</span>
            <span class="platform-meta">${n({en:"Apple Silicon (M-series)",id:"Apple Silicon (seri M)"})}</span>
            <span class="platform-status is-ready">${n({en:"Download →",id:"Unduh →"})}</span>
          </a>
        </div>

        <div class="cta-download-row">
          <a href="/dl/windows" class="btn-primary cta-magnetic" data-magnetic data-magnetic-strength="12">
            ${n({en:"Download for Windows",id:"Unduh untuk Windows"})}
          </a>
          <a href="/dl/mac" class="btn-ghost cta-magnetic" data-magnetic data-magnetic-strength="12">
            ${n({en:"Download for macOS",id:"Unduh untuk macOS"})}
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
          <a href="/">${n({en:"All Evo Apps",id:"Semua Aplikasi Evo"})}</a>
          <a href="#features">${n({en:"Features",id:"Fitur"})}</a>
          <a href="#plugins">${n({en:"EvoFX Suite",id:"Suite EvoFX"})}</a>
          <a href="#intro">${n({en:"Back to top",id:"Kembali ke atas"})}</a>
        </div>
      </footer>
    </section>
  `}function rt(e){e.innerHTML=`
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
  `;const t=e.querySelector("#mb-play"),a=e.querySelector("#mb-pos"),s=e.querySelector("#mb-prog"),i=e.querySelector("#mb-status");t?.addEventListener("click",()=>A.toggleSong()),A.onChange(o=>{t?.setAttribute("aria-pressed",String(o.playing)),t?.classList.toggle("is-playing",o.playing||o.loading);const l=Math.floor(o.beat/4)+1,c=Math.floor(o.beat)%4;a&&(a.textContent=`${l}.${c+1}`),s&&(s.style.width=`${o.beat%G/G*100}%`),i&&(i.innerHTML=o.playing?n({en:"Playing · Loop",id:"Putar · Loop"}):o.loading?n({en:"Loading…",id:"Memuat…"}):n({en:"Paused",id:"Berhenti"}))})}function D(e,t){const a=document.getElementById(e);a&&t(a)}D("mount-intro",ze);D("mount-hero3d",He);D("mount-console",Xe);D("mount-features",We);D("mount-midi",Ue);D("mount-score",Qe);D("mount-corrector",_e);D("mount-stems",Ye);D("mount-routing",Ze);D("mount-plugins",et);D("mount-pads",at);D("mount-themes",st);D("mount-moments",nt);D("mount-cta",ot);D("mount-bottom-bar",rt);const Ae=document.getElementById("global-sound-btn"),xe=document.getElementById("global-sound-lbl");Ae?.addEventListener("click",()=>{A.toggleSound()});A.onChange(e=>{const t=e.playing&&!A.getMasterMuted();Ae?.setAttribute("aria-pressed",String(t)),xe&&(xe.textContent=t?"Sound On":e.loading?"Loading":"Sound Off")});Ie();De();Re();qe();Oe();A.startAutoplay();
