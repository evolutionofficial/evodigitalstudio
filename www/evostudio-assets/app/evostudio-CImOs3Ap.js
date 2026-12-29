(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function a(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(s){if(s.ep)return;s.ep=!0;const o=a(s);fetch(s.href,o)}})();const G=7,oe=[0,16,24,48,56],be=["Intro","Verse","Chorus","Bridge","Outro"],ye=112,H=80;class Oe{ctx=null;worklet=null;songZoneGain=null;zoneLevel=0;masterGain=null;masterAnalyser=null;analyserL=null;analyserR=null;pendingSong=null;loadedPads=new Map;standaloneBuffers=new Map;loadingStandalone=new Map;version=0;soundEnabled=!0;wasPlayingBeforeHide=!1;listeners=new Set;gestureAttached=!1;state={playing:!1,loading:!1,stopped:!1,autoplayBlocked:!1,beat:0,bpm:ye,key:0,section:0,queued:null,levels:Array(G).fill(0),pads:Array(8).fill(0),mute:Array(G).fill(!1),solo:Array(G).fill(!1),error:null};masterLevel=.88;masterMuted=!1;constructor(){document.addEventListener("visibilitychange",()=>{document.hidden?(this.state.playing&&!this.state.stopped&&(this.wasPlayingBeforeHide=!0),this.ctx&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})):this.wasPlayingBeforeHide&&!this.state.stopped&&this.soundEnabled&&(this.wasPlayingBeforeHide=!1,this.ctx?.resume().catch(()=>{}))})}onChange(t){return this.listeners.add(t),t(this.snapshot()),()=>this.listeners.delete(t)}snapshot(){return{...this.state,levels:this.state.levels.slice(),pads:this.state.pads.slice(),mute:this.state.mute.slice(),solo:this.state.solo.slice()}}emit(){const t=this.snapshot();this.listeners.forEach(a=>a(t))}get isSoundEnabled(){return this.soundEnabled&&!this.masterMuted}get isSongPlaying(){return this.state.playing}get analyser(){return this.masterAnalyser}get context(){return this.ctx}getMasterGain(){return this.masterLevel}getMasterMuted(){return this.masterMuted}isAudible(t){const a=this.state.solo.some(Boolean);return!this.state.mute[t]&&(!a||this.state.solo[t])}ensureContext(){if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;this.ctx=new t({sampleRate:44100}),this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.soundEnabled&&!this.masterMuted?this.masterLevel:0,this.songZoneGain=this.ctx.createGain(),this.songZoneGain.gain.value=this.zoneLevel,this.songZoneGain.connect(this.masterGain);const a=this.ctx.createDynamicsCompressor();a.threshold.value=-2,a.knee.value=0,a.ratio.value=16,a.attack.value=.002,a.release.value=.12,this.masterAnalyser=this.ctx.createAnalyser(),this.masterAnalyser.fftSize=1024,this.masterAnalyser.smoothingTimeConstant=.78;const i=this.ctx.createChannelSplitter(2);this.analyserL=this.ctx.createAnalyser(),this.analyserR=this.ctx.createAnalyser(),this.analyserL.fftSize=512,this.analyserR.fftSize=512,this.masterGain.connect(a),a.connect(this.masterAnalyser),this.masterAnalyser.connect(i),i.connect(this.analyserL,0),i.connect(this.analyserR,1),this.masterAnalyser.connect(this.ctx.destination)}return this.ctx}applyMasterGain(){if(!this.ctx||!this.masterGain)return;const t=this.soundEnabled&&!this.masterMuted?this.masterLevel:0;this.masterGain.gain.setTargetAtTime(t,this.ctx.currentTime,.02)}applyMix(){const t=Array.from({length:G},(a,i)=>this.isAudible(i)?1:0);this.worklet?.port.postMessage({mix:t,bpm:this.state.bpm,key:this.state.key})}async decodeMoon(t){const a=this.ensureContext(),i=await fetch(`/moon/${t}.mp3?grid=2`);if(!i.ok)throw new Error(`Audio ${i.status}`);const s=await a.decodeAudioData(await i.arrayBuffer()),o=s.getChannelData(0),r=s.numberOfChannels>1?s.getChannelData(1):o.slice();return[o,r]}preloadPad(t){if(!this.worklet)return Promise.resolve();if(!this.loadedPads.has(t)){const a=this.decodeMoon(t+7).then(i=>{this.worklet?.port.postMessage({index:t,sample:i},i.map(s=>s.buffer))}).catch(i=>{throw this.loadedPads.delete(t),i});this.loadedPads.set(t,a)}return this.loadedPads.get(t)}async loadWorkletSong(){const t=this.ensureContext(),[,a]=await Promise.all([t.audioWorklet.addModule("/moon/player.js?v=2"),Promise.all(Array.from({length:G},(s,o)=>this.decodeMoon(o)))]),i=new AudioWorkletNode(t,"moon-player",{outputChannelCount:[2]});i.port.onmessage=({data:s})=>{if(this.state.playing){this.state.beat=s.beat??0;let o=0;for(let r=oe.length-1;r>=0;r--)if(this.state.beat>=oe[r]){o=r;break}this.state.section=o,this.state.queued=s.jump==null?null:oe.indexOf(s.jump),s.levels&&typeof s.levels.length=="number"&&(this.state.levels=Array.from(s.levels).slice(0,G))}Array.isArray(s.pads)&&(this.state.pads=s.pads.slice(0,8)),this.emit()},i.connect(this.songZoneGain),this.worklet=i,i.port.postMessage({tracks:a},a.flat().map(s=>s.buffer));for(let s=0;s<8;s++)this.preloadPad(s).catch(()=>{})}async play(t=0,a=!1){const i=++this.version;this.state.stopped=!1,this.state.error=null,this.soundEnabled=!0,this.masterMuted=!1;try{const s=this.ensureContext();this.applyMasterGain();const o=s.resume().catch(()=>{});if(a&&s.state==="suspended"){if(await Promise.race([o,new Promise(r=>setTimeout(r,120))]),s.state==="suspended"){this.state.autoplayBlocked=!0,this.state.loading=!1,this.emit(),this.attachFirstGestureAutoplay();return}}else await o;if(i!==this.version||(this.state.autoplayBlocked=!1,this.state.loading=!0,this.emit(),await(this.pendingSong??=this.loadWorkletSong()),i!==this.version))return;this.applyMix(),this.worklet?.port.postMessage({start:t}),this.state.playing=!0,this.state.loading=!1,this.emit()}catch(s){if(i!==this.version)return;this.pendingSong=null,this.state.loading=!1,this.state.playing=!1,this.state.error=s instanceof Error?s.message:"Audio failed to load",this.emit()}}stop(){this.version++,this.state.stopped=!0,this.state.loading=!1,this.state.playing=!1,this.state.autoplayBlocked=!1,this.state.beat=0,this.state.section=0,this.state.queued=null,this.state.levels=Array(G).fill(0),this.state.pads=Array(8).fill(0),this.wasPlayingBeforeHide=!1,this.worklet?.port.postMessage({stop:!0}),this.emit()}toggleSong(){this.state.playing||this.state.loading?this.stop():(this.ctx&&this.songZoneGain?this.songZoneGain.gain.setTargetAtTime(Math.max(this.zoneLevel,1),this.ctx.currentTime,.08):this.zoneLevel=Math.max(this.zoneLevel,1),this.play(this.state.beat>0?this.state.beat:0,!1))}toggleSound(){return this.state.playing?(this.stop(),!1):(this.play(0,!1),!0)}seekBeat(t){const a=Math.max(0,Math.min(H-.1,t));this.state.playing&&this.worklet?this.worklet.port.postMessage({start:a}):this.play(a,!1)}cueSection(t){const a=oe[t];a!=null&&(this.state.playing&&this.worklet?this.worklet.port.postMessage({jump:a}):this.play(a,!1))}setBpm(t){this.state.bpm=Math.max(80,Math.min(148,Math.round(t))),this.applyMix(),this.emit()}setKey(t){this.state.key=Math.max(-7,Math.min(7,Math.round(t))),this.applyMix(),this.emit()}toggleMute(t){t<0||t>=G||(this.state.mute[t]=!this.state.mute[t],this.applyMix(),this.emit())}toggleSolo(t){t<0||t>=G||(this.state.solo[t]=!this.state.solo[t],this.applyMix(),this.emit())}resetMix(){this.state.bpm=ye,this.state.key=0,this.state.mute.fill(!1),this.state.solo.fill(!1),this.applyMix(),this.emit()}async triggerLivePad(t){if(t<0||t>=8)return;const a=this.version;try{const i=this.ensureContext();this.applyMasterGain(),await i.resume(),!this.state.playing&&!this.state.stopped&&!this.state.loading?await this.play(0,!1):this.pendingSong||await(this.pendingSong=this.loadWorkletSong()),await this.preloadPad(t),(a===this.version||this.state.playing)&&this.worklet?.port.postMessage({pad:t})}catch{this.state.error="Pad failed to load",this.emit()}}setMasterGain(t){this.masterLevel=Math.max(0,Math.min(1.25,t)),this.applyMasterGain(),this.emit()}toggleMasterMute(){this.masterMuted=!this.masterMuted,this.applyMasterGain(),this.emit()}getStereoPeaks(){const t=a=>{if(!a)return 0;const i=new Float32Array(a.fftSize);a.getFloatTimeDomainData(i);let s=0;for(let o=0;o<i.length;o++){const r=Math.abs(i[o]);r>s&&(s=r)}return Math.min(1,s)};return{left:t(this.analyserL),right:t(this.analyserR)}}async loadSample(t){if(this.standaloneBuffers.has(t))return this.standaloneBuffers.get(t);if(this.loadingStandalone.has(t))return this.loadingStandalone.get(t);const a=(async()=>{try{const i=this.ensureContext(),o=document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"')?".ogg":".mp3";let r=await fetch(`${t}${o}`);if(r.ok||(r=await fetch(`${t}.mp3`)),!r.ok)return null;const p=await i.decodeAudioData(await r.arrayBuffer());return this.standaloneBuffers.set(t,p),p}catch{return null}finally{this.loadingStandalone.delete(t)}})();return this.loadingStandalone.set(t,a),a}async triggerSample(t,a=1,i=18e3,s=.85){this.soundEnabled=!0;const o=this.ensureContext();this.applyMasterGain(),o.state==="suspended"&&await o.resume().catch(()=>{});const r=await this.loadSample(t);if(!r||!this.masterGain)return;const p=o.createBufferSource();p.buffer=r,p.playbackRate.value=Math.max(.5,Math.min(2,a));const f=o.createBiquadFilter();f.type="lowpass",f.frequency.value=Math.max(220,Math.min(2e4,i)),f.Q.value=1.25;const g=o.createGain();g.gain.value=s,p.connect(f),f.connect(g),g.connect(this.masterGain),p.start()}playEasterEggChime(){if(!this.soundEnabled||this.masterMuted)return;const t=this.ensureContext();if(t.state==="suspended"&&t.resume().catch(()=>{}),!this.masterGain)return;const a=t.currentTime;[261.63,329.63,392,523.25,659.25].forEach((i,s)=>{const o=t.createOscillator(),r=t.createGain();o.type="triangle",o.frequency.setValueAtTime(i,a+s*.06),r.gain.setValueAtTime(1e-4,a+s*.06),r.gain.exponentialRampToValueAtTime(.11,a+s*.06+.02),r.gain.exponentialRampToValueAtTime(1e-4,a+s*.06+1),o.connect(r),r.connect(this.masterGain),o.start(a+s*.06),o.stop(a+s*.06+1.05)})}attachFirstGestureAutoplay(){if(this.gestureAttached)return;this.gestureAttached=!0;const t=i=>{if(this.state.stopped||this.state.playing||this.state.loading){a();return}if(i.target?.closest("[data-console-play], [data-stop-audio], .sound-btn, .lc-secs, .lc-pads, #lc-scope")){a();return}if(i instanceof KeyboardEvent&&(i.ctrlKey||i.metaKey||i.altKey||/^[1-8]$/.test(i.key)))return;this.ensureContext().resume().catch(()=>{}),this.zoneLevel>.05&&(a(),this.play(this.state.beat>0?this.state.beat:0,!1))},a=()=>{document.removeEventListener("pointerdown",t,!0),document.removeEventListener("keydown",t,!0),this.gestureAttached=!1};document.addEventListener("pointerdown",t,!0),document.addEventListener("keydown",t,!0)}setSongZoneVisibility(t){const a=Math.max(0,Math.min(1,t));this.zoneLevel=a,this.ctx&&this.songZoneGain&&this.songZoneGain.gain.setTargetAtTime(a,this.ctx.currentTime,.16),a>.08&&!this.state.playing&&!this.state.stopped&&!this.state.loading&&this.soundEnabled&&this.play(this.state.beat>0?this.state.beat:0,!0)}startAutoplay(){this.attachFirstGestureAutoplay()}}const $=new Oe;function j(){return window.matchMedia("(prefers-reduced-motion: reduce)").matches}function Ve(){const e=document.querySelectorAll(".reveal");if(j()){e.forEach(a=>a.classList.add("is-visible"));return}const t=new IntersectionObserver(a=>{for(const i of a)i.isIntersecting&&(i.target.classList.add("is-visible"),t.unobserve(i.target))},{threshold:.1,rootMargin:"0px 0px -40px 0px"});e.forEach(a=>t.observe(a))}function je(){if(j()||!window.matchMedia("(pointer: fine)").matches)return;const e=document.createElement("div");e.className="evo-cursor",e.setAttribute("aria-hidden","true"),document.body.appendChild(e);let t=-100,a=-100,i=-100,s=-100,o=0;const r=()=>{i+=(t-i)*.22,s+=(a-s)*.22,e.style.transform=`translate3d(${i}px, ${s}px, 0) translate(-50%, -50%)`,o=requestAnimationFrame(r)};window.addEventListener("pointermove",p=>{if(p.pointerType!=="mouse")return;t=p.clientX,a=p.clientY,e.classList.add("is-active");const f=p.target,g=!!f?.closest('[data-cursor="pad"]'),u=!!f?.closest('[data-cursor="slider"], input[type="range"]'),w=!!f?.closest('a, button, [role="button"], [role="slider"], .module-card, .fx-card');e.classList.toggle("is-pad",g),e.classList.toggle("is-slider",u&&!g),e.classList.toggle("is-hover",w&&!g&&!u)},{passive:!0}),document.addEventListener("pointerleave",()=>e.classList.remove("is-active")),o=requestAnimationFrame(r),window.addEventListener("beforeunload",()=>cancelAnimationFrame(o))}function Ne(){if(j()||!window.matchMedia("(pointer: fine)").matches)return;const e=a=>{a.dataset.magBound||(a.dataset.magBound="1",a.addEventListener("pointermove",i=>{if(i.pointerType!=="mouse")return;const s=a.getBoundingClientRect(),o=(i.clientX-(s.left+s.width/2))/(s.width/2),r=(i.clientY-(s.top+s.height/2))/(s.height/2),p=a.dataset.magneticStrength?Number(a.dataset.magneticStrength):9;a.style.transform=`translate3d(${(o*p).toFixed(2)}px, ${(r*p).toFixed(2)}px, 0)`}),a.addEventListener("pointerleave",()=>{a.style.transform=""}))};document.querySelectorAll("[data-magnetic]").forEach(e),new MutationObserver(()=>{document.querySelectorAll("[data-magnetic]").forEach(e)}).observe(document.body,{childList:!0,subtree:!0})}function Ge(){if(j()||!window.matchMedia("(pointer: fine)").matches)return;const e=()=>document.querySelectorAll("[data-parallax]");window.addEventListener("pointermove",t=>{if(t.pointerType!=="mouse")return;const a=(t.clientX/window.innerWidth-.5)*2,i=(t.clientY/window.innerHeight-.5)*2;e().forEach(s=>{const o=Number(s.dataset.parallax||12);s.style.setProperty("--px",`${(a*o).toFixed(2)}px`),s.style.setProperty("--py",`${(i*o).toFixed(2)}px`)})},{passive:!0})}function He(){let e=0,t=0,a="";const i=()=>{$.playEasterEggChime();const s=document.getElementById("evo-easter-toast");s&&s.remove();const o=document.createElement("div");o.id="evo-easter-toast",o.className="easter-toast",o.setAttribute("role","status"),o.setAttribute("aria-live","polite"),o.innerHTML='<span class="easter-badge">EVO // ZERO-G</span><span lang="en">Zero-gravity studio resonance unlocked. Welcome behind the console.</span><span lang="id">Resonansi studio nol-gravitasi terbuka. Selamat datang di balik konsol.</span>',document.body.appendChild(o),j()||(document.body.classList.add("evo-zero-g"),setTimeout(()=>document.body.classList.remove("evo-zero-g"),2800)),setTimeout(()=>o.classList.add("is-leaving"),3600),setTimeout(()=>o.remove(),4200)};document.addEventListener("click",s=>{if(!s.target?.closest("[data-evo-logo]"))return;const r=Date.now();e=r-t<1500?e+1:1,t=r,e>=5&&(e=0,i())}),document.addEventListener("keydown",s=>{const o=s.target?.tagName;o==="INPUT"||o==="TEXTAREA"||o==="SELECT"||s.ctrlKey||s.metaKey||s.altKey||s.key.length===1&&(a=(a+s.key.toLowerCase()).slice(-3),a==="evo"&&(a="",i()))})}const Xe=[{originX:.12,baseAngle:.28,sweepAmp:.24,sweepSpeed:.28,phase:0,width:.19,hue:"blue",intensity:.22},{originX:.28,baseAngle:.14,sweepAmp:.22,sweepSpeed:.22,phase:1.7,width:.14,hue:"cyan",intensity:.14},{originX:.5,baseAngle:0,sweepAmp:.26,sweepSpeed:.19,phase:3.1,width:.22,hue:"blue",intensity:.18},{originX:.72,baseAngle:-.14,sweepAmp:.22,sweepSpeed:.24,phase:.9,width:.14,hue:"white",intensity:.09},{originX:.88,baseAngle:-.28,sweepAmp:.24,sweepSpeed:.26,phase:2.4,width:.19,hue:"blue",intensity:.22}];function Ue(){if(j()||document.getElementById("stage-lights-canvas"))return;const e=document.createElement("canvas");e.id="stage-lights-canvas",e.className="stage-lights-canvas",e.setAttribute("aria-hidden","true"),document.body.prepend(e);const t=e.getContext("2d");if(!t)return;let a=0,i=0;const s=()=>{const u=Math.min(window.devicePixelRatio||1,1.5);a=window.innerWidth,i=window.innerHeight,e.width=Math.max(1,Math.floor(a*u)),e.height=Math.max(1,Math.floor(i*u)),e.style.width=`${a}px`,e.style.height=`${i}px`,t.setTransform(u,0,0,u,0,0)};s(),window.addEventListener("resize",s,{passive:!0});const o=new Uint8Array(64),r=[];let p=performance.now()+900,f=0;const g=u=>{if(document.hidden){f=0;return}const w=u*.001;let b=0;if($.analyser&&$.isSongPlaying){$.analyser.getByteFrequencyData(o);let c=0;for(let m=0;m<16;m++)c+=o[m];b=c/4080}t.clearRect(0,0,a,i);const d=t.createRadialGradient(a*.5,-i*.08,20,a*.5,0,a*.65);d.addColorStop(0,`rgba(45, 123, 255, ${(.12+b*.08).toFixed(3)})`),d.addColorStop(.55,`rgba(22, 74, 175, ${(.045+b*.03).toFixed(3)})`),d.addColorStop(1,"rgba(0, 0, 0, 0)"),t.fillStyle=d,t.fillRect(0,0,a,i);for(const c of Xe){const m=a*c.originX,E=-40,P=c.baseAngle+Math.sin(w*c.sweepSpeed+c.phase)*c.sweepAmp,l=Math.max(a,i)*1.18,S=l*c.width*.5,L=.62+.38*Math.sin(w*(.9+c.sweepSpeed)+c.phase*1.7),A=(c.intensity*L+b*.08)*(c.hue==="white"?.72:1),k=m+Math.sin(P)*l,x=E+Math.cos(P)*l,C=Math.cos(P),I=-Math.sin(P),R=c.hue==="white"?"235, 246, 255":c.hue==="cyan"?"63, 200, 255":"45, 123, 255",h=t.createLinearGradient(m,E,k,x);h.addColorStop(0,`rgba(${R}, ${Math.min(.28,A).toFixed(3)})`),h.addColorStop(.5,`rgba(${R}, ${(Math.min(.28,A)*.35).toFixed(3)})`),h.addColorStop(1,"rgba(0, 0, 0, 0)"),t.beginPath(),t.moveTo(m-C*16,E-I*16),t.lineTo(m+C*16,E+I*16),t.lineTo(k+C*S,x+I*S),t.lineTo(k-C*S,x-I*S),t.closePath(),t.fillStyle=h,t.fill()}u>=p&&(r.push({x:a*(.08+Math.random()*.84),y:i*(.04+Math.random()*.45),r:90+Math.random()*190,life:0,maxLife:.45+Math.random()*.55,white:Math.random()>.48}),p=u+(b>.35?360+Math.random()*520:950+Math.random()*1600));for(let c=r.length-1;c>=0;c--){const m=r[c];if(m.life+=.016,m.life>=m.maxLife){r.splice(c,1);continue}const E=m.life/m.maxLife,P=Math.sin(E*Math.PI),l=m.white?.13:.17,S=P*(l+b*.05),L=t.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r*(.7+.4*E));L.addColorStop(0,m.white?`rgba(255, 255, 255, ${S.toFixed(3)})`:`rgba(88, 178, 255, ${S.toFixed(3)})`),L.addColorStop(1,"rgba(0, 0, 0, 0)"),t.fillStyle=L,t.beginPath(),t.arc(m.x,m.y,m.r*(.7+.4*E),0,Math.PI*2),t.fill()}f=requestAnimationFrame(g)};document.addEventListener("visibilitychange",()=>{!document.hidden&&!f&&(f=requestAnimationFrame(g))}),f=requestAnimationFrame(g)}function n(e,t="span"){return`<${t} lang="en">${ce(e.en)}</${t}><${t} lang="id">${ce(e.id)}</${t}>`}function ce(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function We(e){e.innerHTML=`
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
  `;const t=e.querySelector("#intro-waves"),a=e.querySelector("#intro");if(!t||!a)return;const i=t.getContext("2d");if(!i)return;const s=()=>{const d=Math.min(window.devicePixelRatio||1,2),c=a.getBoundingClientRect();t.width=Math.max(1,Math.floor(c.width*d)),t.height=Math.max(1,Math.floor(c.height*d)),t.style.width=`${c.width}px`,t.style.height=`${c.height}px`,i.setTransform(d,0,0,d,0,0)};s(),window.addEventListener("resize",s,{passive:!0});const o=j(),r=e.querySelector(".intro-logo-wrap"),p=(d,c)=>{const m=a.clientWidth,E=a.clientHeight,P=m/2,l=E*.43;i.clearRect(0,0,m,E);const S=i.createRadialGradient(P,l,8,P,l,Math.min(m,E)*.46);S.addColorStop(0,`rgba(45, 123, 255, ${(.22*c).toFixed(3)})`),S.addColorStop(.5,`rgba(20, 146, 200, ${(.06*c).toFixed(3)})`),S.addColorStop(1,"rgba(0, 0, 0, 0)"),i.fillStyle=S,i.fillRect(0,0,m,E);const L=9,A=140;for(let x=0;x<L;x++){const C=(x-(L-1)/2)/((L-1)/2),I=(1-c*.72)*(E*.24)+18;i.beginPath();for(let M=0;M<=A;M++){const v=M/A,y=v*m,B=Math.abs(v-.5)*2,T=Math.sin(v*Math.PI),F=Math.sin(v*14+d*(1.5+x*.14)+C*2.1)*(16+Math.abs(C)*14)+Math.cos(v*27-d*1.1+x)*6,q=1-Math.exp(-Math.pow(B*3.1,2)),D=l+C*I*(.28+.72*q)+F*T*(.35+.65*(1-c*.45));M===0?i.moveTo(y,D):i.lineTo(y,D)}const R=205+C*24,h=(.14+(1-Math.abs(C))*.34)*(.35+.65*c);i.strokeStyle=`hsla(${R}, 95%, 64%, ${h.toFixed(3)})`,i.lineWidth=x===Math.floor(L/2)?2.1:1.1,i.stroke()}const k=3;for(let x=0;x<k;x++){const I=92+x*26+Math.sin(d*1.2+x*1.4)*5+(1-c)*190;i.beginPath();const R=d*(.35-x*.1)+x*1.9;i.arc(P,l,Math.max(10,I),R,R+Math.PI*(1.15-x*.14)),i.strokeStyle=`rgba(106, 174, 255, ${((.36-x*.09)*c).toFixed(3)})`,i.lineWidth=x===0?1.8:1.1,i.stroke()}};if(o){p(.8,1),r?.classList.add("is-assembled");return}let f=0,g=!0;const u=performance.now();new IntersectionObserver(([d])=>{g=d.isIntersecting,g&&!f&&(f=requestAnimationFrame(b))},{threshold:.01}).observe(a);const b=d=>{if(!g){f=0;return}const c=(d-u)/1e3,m=Math.min(1,c/1.65),E=1-Math.pow(1-m,3);p(c,E),E>.55&&r?.classList.add("is-assembled"),f=requestAnimationFrame(b)};f=requestAnimationFrame(b)}const Ke="modulepreload",Qe=function(e){return"/"+e},ke={},_e=function(t,a,i){let s=Promise.resolve();if(a&&a.length>0){let r=function(g){return Promise.all(g.map(u=>Promise.resolve(u).then(w=>({status:"fulfilled",value:w}),w=>({status:"rejected",reason:w}))))};document.getElementsByTagName("link");const p=document.querySelector("meta[property=csp-nonce]"),f=p?.nonce||p?.getAttribute("nonce");s=r(a.map(g=>{if(g=Qe(g),g in ke)return;ke[g]=!0;const u=g.endsWith(".css"),w=u?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${g}"]${w}`))return;const b=document.createElement("link");if(b.rel=u?"stylesheet":Ke,u||(b.as="script"),b.crossOrigin="",b.href=g,f&&b.setAttribute("nonce",f),document.head.appendChild(b),u)return new Promise((d,c)=>{b.addEventListener("load",d),b.addEventListener("error",()=>c(new Error(`Unable to preload CSS for ${g}`)))})}))}function o(r){const p=new Event("vite:preloadError",{cancelable:!0});if(p.payload=r,window.dispatchEvent(p),!p.defaultPrevented)throw r}return s.then(r=>{for(const p of r||[])p.status==="rejected"&&o(p.reason);return t().catch(o)})},we="/evostudio-assets/captures/session-evo-blue.webp";function Ye(e){const t=window.innerWidth<900,a=j(),i=!t&&!a;e.innerHTML=`
    <section id="studio-hero" class="hero3d-section ${i?"is-3d":"is-static"}" aria-labelledby="hero3d-title">
      <div class="hero3d-sticky">
        <div class="hero3d-backdrop" aria-hidden="true"></div>
        ${i?'<canvas id="hero3d-canvas" class="hero3d-canvas" aria-hidden="true"></canvas>':""}

        <!-- Real unaltered Arrangement capture that pops out as the camera dollies in -->
        <div class="hero3d-popout" id="hero3d-popout">
          <div class="hero3d-popout-inner capture-frame">
            <img
              src="${we}"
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
  `;const s=e.querySelector("#hero-play-btn"),o=e.querySelector("#hero-mini-wave"),r=o?.getContext("2d"),p=()=>{const d=$.isSongPlaying&&$.isSoundEnabled;s?.setAttribute("aria-pressed",String(d)),s?.classList.toggle("is-playing",d)};if($.onChange(p),s?.addEventListener("click",()=>{$.toggleSong()}),r&&o){const d=new Uint8Array(64),c=()=>{const m=o.width,E=o.height;r.clearRect(0,0,m,E);const P=$.analyser,l=$.isSongPlaying&&$.isSoundEnabled,S=28,L=4,A=(m-S*L)/(S-1);P&&l&&P.getByteFrequencyData(d);for(let k=0;k<S;k++){const x=P&&l?d[k%d.length]/255:.08+(k%3===0?.06:.02),C=Math.max(4,x*E*.92),I=k*(L+A),R=(E-C)/2;r.fillStyle=l?`rgba(63, 200, 255, ${(.45+x*.55).toFixed(2)})`:"rgba(106, 174, 255, 0.28)",r.beginPath(),r.roundRect(I,R,L,C,2),r.fill()}a||requestAnimationFrame(c)};c()}if(!i)return;const f=e.querySelector("#studio-hero"),g=e.querySelector("#hero3d-canvas"),u=e.querySelector("#hero3d-popout");if(!f||!g||!u)return;const w=async()=>{const d=await _e(()=>import("./vendor-three-g-KR8U18.js"),[]),c=new d.WebGLRenderer({canvas:g,antialias:!0,alpha:!0,powerPreference:"high-performance"});c.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),c.setSize(window.innerWidth,window.innerHeight),c.toneMapping=d.ACESFilmicToneMapping,c.toneMappingExposure=1.15;const m=new d.Scene;m.fog=new d.FogExp2(198157,.06);const E=new d.PerspectiveCamera(42,window.innerWidth/window.innerHeight,.1,60);E.position.set(0,2.2,8.2),E.lookAt(0,1.35,0);const P=new d.HemisphereLight(6991615,329743,.55);m.add(P);const l=new d.DirectionalLight(8965375,1.4);l.position.set(4,6,5),m.add(l);const S=new d.PointLight(2980863,6,14);S.position.set(-4.5,2.5,1.2),m.add(S);const L=new d.PointLight(2284799,4.5,14);L.position.set(4.5,2.2,1.5),m.add(L);const A=new d.GridHelper(32,32,1985946,923949);A.position.y=0,m.add(A);const k=new d.MeshStandardMaterial({color:725017,roughness:.35,metalness:.4}),x=new d.Mesh(new d.BoxGeometry(8.6,.18,3.2),k);x.position.set(0,.9,0),m.add(x);const C=new d.MeshBasicMaterial({color:2980863}),I=new d.Mesh(new d.BoxGeometry(8.5,.025,.04),C);I.position.set(0,.84,1.61),m.add(I);const R=new d.BoxGeometry(.16,.9,2.6);[-3.8,3.8].forEach(z=>{const K=new d.Mesh(R,k);K.position.set(z,.45,0),m.add(K)});const h=new d.MeshStandardMaterial({color:1317672,roughness:.5,metalness:.25}),M=new d.MeshStandardMaterial({color:2980863,roughness:.3,metalness:.6,emissive:732262,emissiveIntensity:.5});[-3.25,3.25].forEach((z,K)=>{const Q=new d.Group,te=new d.Mesh(new d.BoxGeometry(.68,1.05,.72),h),ae=new d.Mesh(new d.CylinderGeometry(.2,.14,.08,24),M);ae.rotation.x=Math.PI/2,ae.position.set(0,-.14,.36);const X=new d.Mesh(new d.SphereGeometry(.08,16,16),new d.MeshBasicMaterial({color:4180223}));X.position.set(0,.26,.35),Q.add(te,ae,X),Q.position.set(z,1.52,-.18),Q.rotation.y=K===0?.32:-.32,m.add(Q)});const v=new d.Mesh(new d.BoxGeometry(.28,.75,.16),new d.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));v.position.set(0,1.32,-.42),m.add(v);const y=new d.Mesh(new d.BoxGeometry(1.5,.06,.75),new d.MeshStandardMaterial({color:1778740,metalness:.7,roughness:.3}));y.position.set(0,1.01,-.3),m.add(y);const B=new d.Mesh(new d.BoxGeometry(4.65,2.68,.12),new d.MeshStandardMaterial({color:593172,metalness:.65,roughness:.25}));B.position.set(0,2.38,-.2),m.add(B);const F=new d.TextureLoader().load(we);F.colorSpace=d.SRGBColorSpace,F.anisotropy=Math.min(8,c.capabilities.getMaxAnisotropy());const q=new d.MeshBasicMaterial({map:F}),D=new d.Mesh(new d.PlaneGeometry(4.48,2.52),q);D.position.set(0,2.38,-.135),m.add(D);const Z=120,U=new Float32Array(Z*3);for(let z=0;z<Z;z++)U[z*3]=(Math.random()-.5)*16,U[z*3+1]=.6+Math.random()*6,U[z*3+2]=(Math.random()-.5)*12;const W=new d.BufferGeometry;W.setAttribute("position",new d.BufferAttribute(U,3));const J=new d.Points(W,new d.PointsMaterial({color:6991615,size:.045,transparent:!0,opacity:.55}));m.add(J);let se=0,he=0;window.addEventListener("pointermove",z=>{se=(z.clientX/window.innerWidth-.5)*2,he=(z.clientY/window.innerHeight-.5)*2},{passive:!0});const Ie=()=>{E.aspect=window.innerWidth/window.innerHeight,E.updateProjectionMatrix(),c.setSize(window.innerWidth,window.innerHeight)};window.addEventListener("resize",Ie,{passive:!0});let ue=!0,ee=0;new IntersectionObserver(([z])=>{ue=z.isIntersecting,ue&&!ee&&(ee=requestAnimationFrame(pe))},{threshold:0}).observe(f);const pe=z=>{if(!ue){ee=0;return}const K=f.getBoundingClientRect(),Q=Math.max(1,f.offsetHeight-window.innerHeight),te=Math.max(0,Math.min(1,-K.top/Q)),ae=te<.65?te/.65:1,X=1-Math.pow(1-ae,3),Re=8.4-X*5.65,Fe=2+X*.38;E.position.x+=(se*(1-X)*.7-E.position.x)*.08,E.position.y+=(Fe-he*(1-X)*.25-E.position.y)*.08,E.position.z+=(Re-E.position.z)*.1,E.lookAt(0,2.22+X*.16,-.15),J.rotation.y=z*4e-5,c.render(m,E);const ve=.56,fe=Math.max(0,Math.min(1,(te-ve)/(1-ve))),ne=1-Math.pow(1-fe,3);u.style.opacity=ne.toFixed(3);const qe=.76+ne*.24,De=(1-ne)*14,ze=(1-ne)*32;u.style.transform=`translate3d(0, ${ze.toFixed(1)}px, 0) perspective(1400px) rotateX(${De.toFixed(2)}deg) scale(${qe.toFixed(3)})`,g.style.opacity=(1-Math.max(0,(fe-.55)/.45)).toFixed(3),ee=requestAnimationFrame(pe)};ee=requestAnimationFrame(pe)},b=new IntersectionObserver(([d])=>{d.isIntersecting&&(b.disconnect(),w().catch(()=>{f.classList.remove("is-3d"),f.classList.add("is-static")}))},{rootMargin:"400px 0px"});b.observe(f)}const Se=[{name:{en:"Vocals",id:"Vokal"},color:"#FF4F93"},{name:{en:"Backing",id:"Backing"},color:"#D44BE0"},{name:{en:"Drums",id:"Drum"},color:"#3B8CFF"},{name:{en:"Bass",id:"Bass"},color:"#2FB57C"},{name:{en:"Guitar",id:"Gitar"},color:"#FF7A2E"},{name:{en:"Piano",id:"Piano"},color:"#E6B422"},{name:{en:"Other",id:"Lainnya"},color:"#22C4C4"}],xe=["#2F6FD6","#7A4FD0","#C3C71F","#2F9A68","#B8479C"],Ze=[{key:"1",label:"Ambient",loop:!1},{key:"2",label:"Riser",loop:!1},{key:"3",label:"Crowd",loop:!1},{key:"4",label:"Impact",loop:!1},{key:"5",label:"Shaker",loop:!0},{key:"6",label:"Vocal Chop",loop:!1},{key:"7",label:"Clap",loop:!1},{key:"8",label:"Drop",loop:!1}],Me=[14,12,10,18,10,16,15,52,45,33,21,31,25,37,24,52,36,20,41,42,31,27,45,43,38,28,24,25,20,20,60,30,16,50,39,31,27,40,40,30,21,42,24,20,16,54,35,27,19,18,22,18,48,45,26,14,56,37,38,23,57,38,23,26,25,19,18,50,52,29,27,34,29,39,28,48,36,34,53,45,31,30,34,40,28,28,40,35,28,30,50,34,19,49,55,43,32,26,31,31,37,37,30,33,30,44,34,30,27,29,33,26,36,38,41,35,63,49,37,41,59,20,24,33,32,32,37,58,58,57,46,36,32,45,43,72,24,28,25,25,30,34,36,29,35,34,60,54,54,50,63,32,54,47,48,40,39,61,49,39];function Je(e){e.innerHTML=`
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
            ${be.map((l,S)=>`
              <button type="button" class="lc-sec-btn" data-sec="${S}" style="--sc:${xe[S]}">
                <span>${l}</span>
              </button>
            `).join("")}
          </div>

          <!-- Main Body: 7 Stems Mixer + Controls & 8 SFX Pads -->
          <div class="lc-grid">
            <div class="lc-mixer" role="group" aria-label="7-Stem Live Mixer">
              ${Se.map((l,S)=>`
                <div class="lc-strip" data-stem="${S}" style="--sc:${l.color}">
                  <span class="lc-strip-name">${n(l.name)}</span>
                  <div class="lc-meter" aria-hidden="true"><i id="lc-m-${S}"></i></div>
                  <div class="lc-ms">
                    <button type="button" class="lc-m" data-mute="${S}" aria-pressed="false" aria-label="Mute ${l.name.en}">M</button>
                    <button type="button" class="lc-s" data-solo="${S}" aria-pressed="false" aria-label="Solo ${l.name.en}">S</button>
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
                  ${Ze.map((l,S)=>`
                    <button type="button" class="lc-pad" data-live-pad="${S}" data-cursor="pad" aria-pressed="false">
                      <kbd>${l.key}</kbd>
                      <span>${l.label}</span>
                      ${l.loop?"<small>↻ LOOP</small>":""}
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
  `;const t=e.querySelector("#lc-play"),a=e.querySelector("#lc-scope"),i=e.querySelector("#lc-pos"),s=e.querySelector("#lc-bpm"),o=e.querySelector("#lc-bpm-head"),r=e.querySelector("#lc-key"),p=e.querySelector("#lc-pulse"),f=e.querySelector("#lc-grid-label"),g=e.querySelector("#lc-status"),u=Array.from(e.querySelectorAll("[data-sec]")),w=Array.from(e.querySelectorAll("[data-live-pad]")),b=Array.from(e.querySelectorAll(".lc-strip")),d=Se.map((l,S)=>e.querySelector(`#lc-m-${S}`));t?.addEventListener("click",()=>$.toggleSong()),u.forEach((l,S)=>l.addEventListener("click",()=>$.cueSection(S))),w.forEach(l=>l.addEventListener("click",()=>$.triggerLivePad(Number(l.dataset.livePad)))),e.querySelectorAll("[data-bpm]").forEach(l=>l.addEventListener("click",()=>{const S=$.snapshot();$.setBpm(S.bpm+Number(l.dataset.bpm))})),e.querySelectorAll("[data-key]").forEach(l=>l.addEventListener("click",()=>{const S=$.snapshot();$.setKey(S.key+Number(l.dataset.key))})),e.querySelectorAll("[data-mute]").forEach(l=>l.addEventListener("click",()=>$.toggleMute(Number(l.dataset.mute)))),e.querySelectorAll("[data-solo]").forEach(l=>l.addEventListener("click",()=>$.toggleSolo(Number(l.dataset.solo)))),e.querySelector("#lc-reset")?.addEventListener("click",()=>$.resetMix()),a?.addEventListener("click",l=>{const S=a.getBoundingClientRect(),L=(l.clientX-S.left)/S.width;$.seekBeat(L*H)}),a?.addEventListener("keydown",l=>{const S=$.snapshot();l.key==="ArrowRight"?(l.preventDefault(),$.seekBeat(S.beat+4)):l.key==="ArrowLeft"&&(l.preventDefault(),$.seekBeat(S.beat-4))}),document.addEventListener("keydown",l=>{if(l.ctrlKey||l.metaKey||l.altKey||l.repeat)return;const S=l.target?.tagName;S==="INPUT"||S==="TEXTAREA"||S==="SELECT"||/^[1-8]$/.test(l.key)&&$.triggerLivePad(Number(l.key)-1)});const c=a?.getContext("2d"),m=(l,S)=>{if(!a||!c)return;const L=a.width,A=a.height;c.clearRect(0,0,L,A);const k=Me.length,x=L/k,C=S?l%H/H:0,I=[0,16,24,48,56,80];for(let h=0;h<5;h++){const M=I[h]/H*L,v=I[h+1]/H*L;c.fillStyle=`${xe[h]}16`,c.fillRect(M,0,v-M,A)}for(let h=0;h<k;h++){const M=h/k,v=Me[h]/76,y=Math.max(4,v*(A-14)),B=h*x,T=(A-y)/2;c.fillStyle=M<=C?"#3fc8ff":"rgba(163, 176, 198, 0.36)",c.fillRect(B,T,Math.max(2,x*.68),y)}const R=C*L;c.fillStyle="#fff",c.fillRect(Math.max(0,R-1.5),0,3,A)};let E=$.snapshot();$.onChange(l=>{E=l,t&&(t.setAttribute("aria-pressed",String(l.playing)),t.classList.toggle("is-playing",l.playing||l.loading)),s&&(s.textContent=String(l.bpm)),o&&(o.textContent=String(l.bpm)),r&&(r.textContent=`${l.key>0?"+":""}${l.key}`);const S=Math.floor(l.beat/4)+1,L=Math.floor(l.beat)%4;i&&(i.textContent=`${S}.${L+1}`),p&&p.querySelectorAll("i").forEach((k,x)=>k.classList.toggle("on",l.playing&&x===L)),f&&(l.queued!=null?(f.textContent=`${be[l.queued]} · ${4-L}`,f.classList.add("waiting")):(f.innerHTML=n({en:"Next bar",id:"Awal bar berikutnya"}),f.classList.remove("waiting"))),u.forEach((A,k)=>{A.classList.toggle("is-now",l.playing&&l.section===k),A.classList.toggle("is-next",l.queued===k)}),b.forEach((A,k)=>{const x=$.isAudible(k);A.classList.toggle("is-off",!x),A.querySelector("[data-mute]")?.setAttribute("aria-pressed",String(l.mute[k])),A.querySelector("[data-solo]")?.setAttribute("aria-pressed",String(l.solo[k]));const C=d[k];if(C){const I=l.playing&&x?Math.min(1,Math.sqrt((l.levels[k]||0)*1.65)):.025;C.style.transform=`scaleY(${I.toFixed(3)})`}}),w.forEach((A,k)=>{const x=l.pads[k]||0,C=!!(x&1),I=!!(x&2);A.classList.toggle("is-hit",C),A.classList.toggle("is-armed",I),A.setAttribute("aria-pressed",String(C))}),g&&(l.error?g.textContent=l.error:l.loading?g.innerHTML=n({en:"Preparing multitrack stage session…",id:"Menyiapkan sesi multitrack…"}):l.playing?g.innerHTML=n({en:"Now playing — try muting stems, jumping sections, or triggering pads 1–8",id:"Sedang diputar — coba mute stem, lompat section, atau tekan pad 1–8"}):l.autoplayBlocked?g.innerHTML=n({en:"Tap Play or click anywhere to hear Blue Moonlite",id:"Tekan Play atau klik di mana saja untuk memutar Blue Moonlite"}):g.innerHTML=n({en:"Paused — press Play to continue",id:"Dijeda — tekan Play untuk melanjutkan"}))});const P=()=>{m(E.beat,E.playing),requestAnimationFrame(P)};P()}const re=[{startBeat:0,endBeat:16,tag:"INTRO",color:"#2f6fd6",lines:["[Intro: pads, plucks, light percussion]"]},{startBeat:16,endBeat:24,tag:"VERSE",color:"#7a4fd0",lines:["[Verse: drums and bass enter, muted guitar]","(mm, mm)"]},{startBeat:24,endBeat:48,tag:"CHORUS",color:"#c3c71f",lines:["[Chorus: full band, catchy synth hook, vocal chops]","(ooh, ooh-ooh)","(oh-oh, ooh)"]},{startBeat:48,endBeat:56,tag:"BRIDGE",color:"#2f9a68",lines:["[Bridge: breakdown, piano and airy pads]","(aah)"]},{startBeat:56,endBeat:64,tag:"CHORUS",color:"#c3c71f",lines:["[Chorus: full band]","(ooh, ooh-ooh)"]},{startBeat:64,endBeat:80,tag:"OUTRO",color:"#b8479c",lines:["[Outro: same chords as intro, ends on the downbeat, no fade]"]}],et=[{id:"lyrics",label:"LRCLIB Lyrics"},{id:"aurora",label:"Aurora Bars"},{id:"orb",label:"Quantum Orb"},{id:"ribbon",label:"Harmonic Ribbon"}];function tt(e){let t="lyrics";e.innerHTML=`
    <section id="lyrics" class="section-block lyrics-section" aria-labelledby="lyrics-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"LRCLIB Synced Lyrics & Stage Visuals",id:"Lirik Tersinkron LRCLIB & Visualizer Panggung"})}</span>
          <h2 id="lyrics-title" class="section-title">
            <strong>Lyrics</strong> &amp; ${n({en:"Stage Visualizer",id:"Visualizer Panggung"})}
          </h2>
          <p class="section-lead">
            ${n({en:"Pull time-synced lyrics straight from LRCLIB for effortless stage cues, or flip the performance deck into hypnotic live visualizers that breathe with every beat.",id:"Tarik lirik tersinkron langsung dari LRCLIB untuk panduan vokal di atas panggung, atau alihkan panel performa ke visualizer responsif yang bergerak mengikuti setiap ketukan."})}
          </p>
        </div>

        <div class="lyrics-deck reveal">
          <div class="lyrics-topbar">
            <div class="lyrics-track-meta">
              <span class="lyrics-pill-dot" aria-hidden="true"></span>
              <strong>Blue Moonlite</strong>
              <span class="lyrics-meta-sub">112 BPM · 4/4 · Am</span>
            </div>
            <div class="lyrics-modes" role="tablist" aria-label="Lyrics and visualizer mode">
              ${et.map((u,w)=>`
                <button type="button" role="tab" class="lyrics-mode-btn ${w===0?"is-active":""}" aria-selected="${w===0}" data-lmode="${u.id}">
                  ${u.label}
                </button>
              `).join("")}
            </div>
          </div>

          <div class="lyrics-stage">
            <!-- View 1: Synced LRCLIB Lyrics Teleprompter -->
            <div class="lyrics-view" id="lyrics-view-text" role="region" aria-label="Blue Moonlite synced lyrics">
              ${re.map((u,w)=>`
                <button
                  type="button"
                  class="lyric-cue ${w===0?"is-now":""}"
                  data-lyric-idx="${w}"
                  data-beat="${u.startBeat}"
                  style="--lc:${u.color}"
                >
                  <span class="lyric-tag">${u.tag}</span>
                  <span class="lyric-lines">
                    ${u.lines.map(b=>`<span class="lyric-line ${b.startsWith("[")?"is-dir":"is-vox"}">${b}</span>`).join("")}
                  </span>
                </button>
              `).join("")}
            </div>

            <!-- View 2–4: Live Stage Visualizer Canvas -->
            <canvas id="lyrics-viz-canvas" class="lyrics-viz-canvas" width="960" height="360" hidden aria-hidden="true"></canvas>
          </div>

          <div class="lyrics-footer">
            <span>${n({en:"Click any section line to jump straight there during playback, or switch to a live stage visualizer above.",id:"Klik baris bagian mana saja untuk melompat ke bagian tersebut saat diputar, atau beralih ke mode visualizer di atas."})}</span>
            <span class="lyrics-badge">LRCLIB SYNC</span>
          </div>
        </div>
      </div>
    </section>
  `;const a=Array.from(e.querySelectorAll("[data-lmode]")),i=e.querySelector("#lyrics-view-text"),s=e.querySelector("#lyrics-viz-canvas"),o=Array.from(e.querySelectorAll("[data-lyric-idx]"));a.forEach(u=>{u.addEventListener("click",()=>{t=u.dataset.lmode||"lyrics",a.forEach(w=>{const b=w===u;w.classList.toggle("is-active",b),w.setAttribute("aria-selected",String(b))}),i&&(i.hidden=t!=="lyrics"),s&&(s.hidden=t==="lyrics")})}),o.forEach(u=>{u.addEventListener("click",()=>{const w=Number(u.dataset.beat||0);$.seekBeat(w),$.isSongPlaying||$.toggleSong()})}),$.onChange(u=>{const w=u.beat%H;let b=0;for(let d=0;d<re.length;d++)if(w>=re[d].startBeat&&w<re[d].endBeat){b=d;break}o.forEach((d,c)=>{d.classList.toggle("is-now",c===b),d.classList.toggle("is-past",c<b&&u.playing)})});const r=s?.getContext("2d"),p=new Uint8Array(128),f=new Uint8Array(256),g=u=>{if(r&&s&&t!=="lyrics"){const w=s.width,b=s.height,d=u*.001,c=$.analyser,m=!!(c&&$.isSongPlaying);if(m&&(c.getByteFrequencyData(p),c.getByteTimeDomainData(f)),r.clearRect(0,0,w,b),t==="aurora"){const P=w/56;for(let l=0;l<56;l++){const S=m?p[l%p.length]/255:.14+.1*Math.sin(d*2.2+l*.25),L=Math.max(12,S*(b*.84)),A=l*P+2,k=b-L,x=r.createLinearGradient(0,b,0,k);x.addColorStop(0,"rgba(45, 123, 255, 0.35)"),x.addColorStop(.55,"rgba(63, 200, 255, 0.85)"),x.addColorStop(1,"rgba(235, 248, 255, 0.95)"),r.fillStyle=x,r.beginPath(),r.roundRect(A,k,Math.max(3,P-5),L,4),r.fill()}}else if(t==="orb"){let E=0;if(m){for(let k=0;k<24;k++)E+=p[k];E/=6120}else E=.22+.08*Math.sin(d*1.6);const P=w/2,l=b/2,S=64+E*48,L=r.createRadialGradient(P,l,S*.2,P,l,S*2.4);L.addColorStop(0,`rgba(110, 210, 255, ${(.45+E*.35).toFixed(2)})`),L.addColorStop(.5,"rgba(45, 123, 255, 0.18)"),L.addColorStop(1,"rgba(0, 0, 0, 0)"),r.fillStyle=L,r.beginPath(),r.arc(P,l,S*2.4,0,Math.PI*2),r.fill(),r.beginPath();const A=96;for(let k=0;k<=A;k++){const x=k/A*Math.PI*2,C=Math.floor(k/A*64)%64,I=m?p[C]/255*44:Math.sin(x*6+d*2.4)*10,R=S+I,h=P+Math.cos(x)*R,M=l+Math.sin(x)*R;k===0?r.moveTo(h,M):r.lineTo(h,M)}r.closePath(),r.strokeStyle="#70d8ff",r.lineWidth=3,r.stroke(),r.beginPath(),r.arc(P,l,S*.62,0,Math.PI*2),r.strokeStyle="rgba(255, 255, 255, 0.45)",r.lineWidth=1.5,r.stroke()}else if(t==="ribbon")for(let P=0;P<5;P++){r.beginPath();const l=195+P*10,S=.25+P/5*.6;r.strokeStyle=`hsla(${l}, 96%, ${62+P*6}%, ${S.toFixed(2)})`,r.lineWidth=P===4?2.6:1.5;for(let L=0;L<=140;L++){const A=L/140,k=A*w,x=Math.sin(A*Math.PI),C=m?(f[Math.floor(A*(f.length-1))]-128)/128*110:Math.sin(A*10+d*(1.8+P*.35)+P)*(24+P*8),I=b/2+C*x+Math.sin(A*4+d+P*.8)*18;L===0?r.moveTo(k,I):r.lineTo(k,I)}r.stroke()}}j()||requestAnimationFrame(g)};requestAnimationFrame(g)}const N=[{id:"drag-drop",cat:"arrange",title:{en:"Drag & Drop Workflow",id:"Alur Kerja Drag & Drop"},summary:{en:"Move from inspiration to sound in seconds — drag audio, folders, and plugins straight onto any track.",id:"Ubah ide menjadi suara dalam hitungan detik — seret audio, folder, dan plugin langsung ke track mana pun."},detail:{en:"Bring entire multitrack stems onto the timeline in one drop, place instruments where you need them, or drop effects straight onto a single clip as Event FX.",id:"Bawa seluruh stem multitrack ke timeline sekaligus, susun instrumen tanpa ribet, atau jatuhkan efek tepat ke satu klip sebagai Event FX."},img:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:89,y:18,label:{en:"Instruments, Effects, Files & Pool tabs",id:"Tab Instruments, Effects, Files & Pool"}},{x:46,y:45,label:{en:"Drop zone on timeline clips & lanes",id:"Area lepas di klip & lajur timeline"}}]},{id:"integrated-tracks",cat:"arrange",title:{en:"Chord Track, Arranger & Tempo System",id:"Chord Track, Arranger & Sistem Tempo"},summary:{en:"Chord Track harmony lanes, draggable Arranger blocks, Tempo ramps, Markers, and Signature changes locked together.",id:"Lajur harmoni Chord Track, blok Arranger yang bisa digeser, perubahan Tempo, Marker, dan Birama menyatu di atas timeline."},detail:{en:"Keep your entire song structure clear and adaptable: view chord progressions across the Chord Track, reorder full Intro/Verse/Chorus blocks on the Arranger Track (moving audio, MIDI, markers, and automation together), and shape effortless tempo transitions.",id:"Jaga struktur lagu tetap rapi dan fleksibel: pantau progresi akor di Chord Track, urutkan ulang blok Intro/Verse/Chorus langsung di Arranger Track (audio, MIDI, marker, dan otomasi ikut berpindah), serta bentuk transisi tempo dengan presisi."},img:"/evostudio-assets/captures/session-tempo-arranger.webp",callouts:[{x:38,y:19.5,label:{en:"Tempo & Signature Track",id:"Track Tempo & Birama"}},{x:56,y:15.5,label:{en:"Chord & Arranger Sections + Flag Markers",id:"Section Chord & Arranger + Marker Bendera"}}]},{id:"section-jumping",cat:"arrange",title:{en:"Section Jumping & Auto Next",id:"Section Jumping & Auto Next"},summary:{en:"Jump between Intro, Verse, Chorus, Bridge, and Outro cleanly on the beat, or chain songs automatically.",id:"Berpindah antar Intro, Verse, Chorus, Bridge, dan Outro tepat di ketukan, atau lanjutkan lagu sesuai urutan."},detail:{en:"Stay flexible during live worship, concerts, or rehearsals. Queue section jumps quantized to the bar and choose Ready, Continue, or Crossfade when each song finishes.",id:"Tetap fleksibel di panggung konser, ibadah, maupun latihan. Antrekan lompatan bagian tepat di awal bar dan pilih Ready, Continue, atau Crossfade di akhir lagu."},img:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:25,y:12,label:{en:"At End: Ready / Continue / Crossfade",id:"At End: Ready / Continue / Crossfade"}},{x:52,y:18,label:{en:"Arranger sections with Repeat / Skip",id:"Bagian Arranger dengan Repeat / Skip"}}]},{id:"audio-editing",cat:"arrange",title:{en:"Gain Envelope, Bend & Time Stretch",id:"Gain Envelope, Bend & Time Stretch"},summary:{en:"Clip gain envelopes, Audio Bend transients, time wrapping, real-time transpose, and high-fidelity time stretch.",id:"Envelope gain klip, transien Audio Bend, time wrapping, transpose real-time, dan time stretch berkualitas tinggi."},detail:{en:"Sculpt dynamic clip volume directly on the waveform, tighten transients non-destructively with Audio Bend, Alt-drag edges to stretch, and match the ideal stretch mode per track.",id:"Bentuk volume klip langsung di atas gelombang, rapikan transien non-destruktif dengan Audio Bend, Alt+seret tepi untuk time-stretch, dan pilih mode stretch paling pas untuk tiap track."},img:"/evostudio-assets/captures/session-bend.webp",callouts:[{x:42.5,y:4.5,label:{en:"Audio Bend & Stretch mode selector",id:"Pemilih mode Audio Bend & Stretch"}},{x:52,y:26,label:{en:"Clip Gain Envelope nodes",id:"Titik Gain Envelope klip"}}]},{id:"event-fx",cat:"arrange",title:{en:"Event FX & Audio Editor",id:"Event FX & Audio Editor"},summary:{en:"Dedicated per-clip effects with Tail, Render, and Restore — plus a full waveform Audio Editor.",id:"Efek khusus per klip lengkap dengan Tail, Render, dan Restore — ditambah editor waveform presisi."},detail:{en:"Process one vocal phrase, snare fill, or guitar swell independently without creating extra mixer tracks or duplicating audio files.",id:"Proses satu frasa vokal, fill snare, atau swell gitar secara terpisah tanpa memenuhi mixer atau menggandakan file audio."},img:"/evostudio-assets/captures/jendela-event-fx.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:50,y:40,label:{en:"Per-clip Event FX rack",id:"Rak Event FX per klip"}}]},{id:"automation-editor",cat:"arrange",title:{en:"Automation Editor & Lanes",id:"Editor & Lajur Otomasi"},summary:{en:"Read, Touch, Latch, and Write automation lanes for volume, pan, mute, sends, and plugin parameters.",id:"Lajur otomasi Read, Touch, Latch, dan Write untuk volume, pan, mute, send, dan parameter plugin."},detail:{en:"Sculpt evolving mixes with curved Bezier ramps, expandable sub-lanes per track, and effortless MIDI Learn control.",id:"Bangun dinamika mix yang hidup dengan kurva Bezier halus, sub-lajur terpisah per track, dan kontrol MIDI Learn yang praktis."},img:"/evostudio-assets/captures/session-automation-lanes.webp",callouts:[{x:42,y:21,label:{en:"Curved Volume automation lane",id:"Lajur otomasi Volume melengkung"}},{x:20,y:25,label:{en:"Read / Touch / Latch / Write mode",id:"Mode Read / Touch / Latch / Write"}}]},{id:"midi-fades",cat:"arrange",title:{en:"MIDI Track Fade In / Fade Out",id:"Fade In / Fade Out Klip MIDI"},summary:{en:"Shape smooth velocity and gain fade curves right on any MIDI clip corner.",id:"Bentuk kurva fade-in dan fade-out halus langsung dari sudut klip MIDI."},detail:{en:"Pick linear, equal-power, fast, slow, or S-curve fades right on the timeline — applied smoothly even across long held chords and pads.",id:"Pilih kurva linear, equal-power, cepat, lambat, atau S-curve langsung di timeline — bekerja mulus bahkan pada akor dan pad panjang."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:32,y:40.5,label:{en:"Fade In / Out curve on MIDI clip",id:"Kurva Fade In / Out di klip MIDI"}}]},{id:"piano-roll",cat:"midi",title:{en:"Piano Roll & MIDI Properties",id:"Piano Roll & Properti MIDI"},summary:{en:"Edit Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, and Duration per note.",id:"Atur Pan, Velocity, Release, Mod X/Y, Pitch, Slide, Portamento, Color, Start, dan Duration per nada."},detail:{en:"Spot expressive edits instantly with crisp markers — triangles for Slide glides, arrows for Portamento transitions, and tabbed expression lanes right underneath.",id:"Kenali ekspresi tiap nada seketika: segitiga untuk luncuran Slide, panah untuk transisi Portamento, dan lajur ekspresi bertab tepat di bawahnya."},img:"/evostudio-assets/captures/piano-roll-properties.webp",callouts:[{x:48,y:63,label:{en:"Slide & Portamento note markers",id:"Penanda nada Slide & Portamento"}},{x:32,y:82.5,label:{en:"Per-note Pan expression lane",id:"Lajur ekspresi Pan per nada"}}]},{id:"portamento-action",cat:"midi",title:{en:"Slide & Portamento Automation",id:"Slide & Portamento Otomatis"},summary:{en:"One-click Slide Notes Automatically and Portamento Automatically in Action & Musical Functions menus.",id:"Slide Notes Automatically dan Portamento Automatically langsung di menu Action & Musical Functions."},detail:{en:"Turn static melodies into soaring, vocal-like synth leads in one click — paired with Quantize, Humanize, Stretch, Mirror, and Fill.",id:"Ubah melodi biasa menjadi lead ekspresif dalam satu klik — lengkap dengan Quantize, Humanize, Stretch, Mirror, dan Fill."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:24,y:80,label:{en:"Auto Slide & Auto Portamento",id:"Auto Slide & Auto Portamento"}}]},{id:"midi-arp",cat:"midi",title:{en:"Built-in MIDI Arpeggiator",id:"Arpeggiator MIDI Bawaan"},summary:{en:"Turn simple chords into rhythmic arpeggios and chopped patterns inside the Piano Roll.",id:"Ubah akor sederhana menjadi pola arpeggio dan chopper ritmis langsung di dalam Piano Roll."},detail:{en:"Preview creative variations live with Arpeggiator and Chopper before committing your favorite groove in a single step.",id:"Pratinjau variasi ritme secara langsung lewat Arpeggiator dan Chopper sebelum menerapkannya ke aransemen."},img:"/evostudio-assets/captures/menu-action.webp",callouts:[{x:74,y:82,label:{en:"Arpeggiator (Alt+A)",id:"Arpeggiator (Alt+A)"}}]},{id:"score-view",cat:"midi",title:{en:"Score View Notation",id:"Notasi Score View"},summary:{en:"Grand-staff sheet music with articulations, slurs, dynamics, pedal marks, and printable PDF export.",id:"Partitur notasi balok lengkap dengan artikulasi, slur, dinamika, pedal, dan ekspor PDF siap cetak."},detail:{en:"Read, refine, and print the exact same MIDI performance as crisp sheet music without exporting to external notation software.",id:"Baca, rapikan, dan cetak permainan MIDI yang sama menjadi partitur rapi tanpa berpindah ke aplikasi lain."},img:"/evostudio-assets/captures/score-grand.webp",fallback:"/evostudio-assets/captures/piano-roll-evo-blue.webp",callouts:[{x:45,y:50,label:{en:"Live grand staff engraving",id:"Partitur notasi real-time"}}]},{id:"channel-rack",cat:"midi",title:{en:"Channel Rack (Pattern)",id:"Channel Rack (Pattern)"},summary:{en:"Fast step-sequenced pattern rows with Swing linked directly to the Piano Roll.",id:"Baris step sequencer cepat dengan Swing yang terhubung langsung ke Piano Roll."},detail:{en:"Sketch tight drum grooves and synth loops effortlessly in the floating Channel Rack, then dive into the Piano Roll for expressive finishing touches.",id:"Susun groove drum dan loop synth secepat kilat di Channel Rack, lalu lanjutkan sentuhan ekspresi di Piano Roll."},img:"/evostudio-assets/captures/midi-channel-rack.webp",fallback:"/evostudio-assets/captures/piano-roll-drum.webp",callouts:[{x:50,y:45,label:{en:"Pattern step rows & swing control",id:"Baris step pattern & kontrol swing"}}]},{id:"chord-audio-midi",cat:"midi",title:{en:"Chord Track & Audio-to-MIDI",id:"Chord Track & Audio-to-MIDI"},summary:{en:"Extract playable notes and drum patterns straight from audio, and follow harmonies on the Chord Track.",id:"Ekstrak not dan pola drum langsung dari audio, serta ikuti harmoni di Chord Track."},detail:{en:"Turn humming, bass lines, or live drum recordings into editable MIDI parts while keeping harmonic symbols crystal clear along the timeline.",id:"Ubah vokal, bass, atau rekaman drum menjadi part MIDI yang bisa diedit sambil menjaga simbol akor tetap jelas sepanjang lagu."},img:"/evostudio-assets/captures/dialog-extract-notes.webp",callouts:[{x:50,y:45,label:{en:"Range & pitch extraction options",id:"Opsi rentang nada ekstraksi"}}]},{id:"evocorrector",cat:"vocal",title:{en:"EvoCorrector Pitch Editor",id:"Editor Pitch EvoCorrector"},summary:{en:"Studio-grade vocal pitch editing built straight into your timeline.",id:"Koreksi nada vokal kelas studio langsung di dalam timeline."},detail:{en:"Shape pitch, drift, vibrato, and formant note by note or dial in musical Auto tuning in seconds — keeping every vocal performance natural and expressive.",id:"Bentuk pitch, drift, vibrato, dan formant nada demi nada atau gunakan mode Auto cepat dalam hitungan detik — menjaga karakter vokal tetap alami dan penuh emosi."},img:"/evostudio-assets/captures/corrector-after.webp",fallback:"/evostudio-assets/captures/session-audio-editor.webp",callouts:[{x:48,y:60,label:{en:"Editable vocal pitch blobs",id:"Blok nada vokal yang bisa diedit"}}]},{id:"stem-separation",cat:"vocal",title:{en:"AI Stem Separation (7+1 Stems)",id:"AI Stem Separation (7+1 Stem)"},summary:{en:"Split any full mix offline into Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, and Instrumental.",id:"Pisahkan lagu utuh secara offline menjadi Vocals, Backing Vocals, Bass, Drums, Guitar, Piano, Other, dan Instrumental."},detail:{en:"Turn any finished song into isolated stems for live backing tracks, remixes, or focused rehearsals — GPU-accelerated offline with Multitrack or single-track Consolidate options.",id:"Ubah lagu jadi menjadi lajur stem terpisah untuk backing track panggung, remix, maupun latihan band — cepat dan offline dengan akselerasi GPU, lengkap dengan mode Multitrack atau Consolidate."},img:"/evostudio-assets/captures/dialog-separate-stems.webp",callouts:[{x:50,y:38,label:{en:"7 Stems + Instrumental picker",id:"Pemilih 7 Stem + Instrumental"}},{x:46,y:79,label:{en:"Consolidate option",id:"Opsi Consolidate"}}]},{id:"stage-visualizer",cat:"live",title:{en:"Integrated Stage Visualizer",id:"Visualizer Panggung Terpadu"},summary:{en:"Dynamic Aurora Bars, Quantum Orb, Harmonic Ribbon, and Spectrum visuals built into Performance Mode.",id:"Visualizer dinamis Aurora Bars, Quantum Orb, Harmonic Ribbon, dan Spektrum langsung di Performance Mode."},detail:{en:"Give your live show visual energy that reacts to every beat, paired right alongside our dedicated LRCLIB Lyrics view below.",id:"Hadirkan energi visual panggung yang bereaksi di setiap ketukan, berdampingan mulus dengan tampilan lirik LRCLIB khusus."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:14,y:74,label:{en:"Live Stage Visualizer modes",id:"Mode Visualizer Panggung Live"}}]},{id:"evonotes-evodownload",cat:"browser",title:{en:"Built-in Browser, EvoNotes & EvoDownload",id:"Browser Bawaan, EvoNotes & EvoDownload"},summary:{en:"All-in-one asset browser, per-channel chord/lyrics notes, and integrated WAV audio downloader.",id:"Browser aset terpadu, catatan chord/lirik per channel, dan pengunduh audio WAV terintegrasi."},detail:{en:"Keep Nashville chord charts and performance cues pinned to every song while importing reference tracks and dragging plugins without ever leaving Evo Studio.",id:"Simpan lembar chord angka dan catatan panggung di setiap lagu sambil mengimpor audio referensi dan menyeret plugin tanpa keluar dari Evo Studio."},img:"/evostudio-assets/captures/evonotes.webp",fallback:"/evostudio-assets/captures/browser-evo-blue.webp",callouts:[{x:86,y:20,label:{en:"Instruments, Effects, Files, EvoNotes & EvoDownload",id:"Instruments, Effects, Files, EvoNotes & EvoDownload"}}]},{id:"launcher",cat:"live",title:{en:"Clip & Scene Launcher",id:"Launcher Klip & Scene"},summary:{en:"Matrix-style scene triggering with quantization, Follow Actions, and Capture Scene.",id:"Pemicu klip & scene gaya matriks dengan kuantisasi, Follow Actions, dan Capture Scene."},detail:{en:"Flip instantly between linear song arranging and spontaneous live jamming with quantized clips, loops, and automated Follow Actions.",id:"Berpindah instan antara penyusunan lagu linear dan jamming live dengan klip terkuantisasi, loop, dan Follow Actions otomatis."},img:"/evostudio-assets/captures/launcher.webp",fallback:"/evostudio-assets/captures/show-evo-blue.webp",callouts:[{x:50,y:45,label:{en:"Track × Scene clip matrix",id:"Matriks klip Track × Scene"}}]},{id:"show-performance",cat:"live",title:{en:"Live Mode, Show Page & Setlist Browser",id:"Live Mode, Show Page & Setlist Browser"},summary:{en:"Import Setlist by Folder, custom song ordering, Auto Next by Order, live tempo glide, and transpose.",id:"Import Setlist by Folder, urutan lagu kustom, Auto Next by Order, glide tempo, dan transpose."},detail:{en:"Built for stress-free stage execution: oversized Tap Tempo, smooth S-curve Tempo Glide, instant song transpose, Panic button, cue mix, and live mini-mixer.",id:"Dirancang tenang dan aman di atas panggung: Tap Tempo besar, Tempo Glide kurva S halus, transpose instan, tombol Panic, cue mix, dan mini-mixer live."},img:"/evostudio-assets/captures/show-controls.webp",callouts:[{x:14,y:20,label:{en:"Setlist Browser & Folder Import",id:"Setlist Browser & Impor Folder"}},{x:56,y:55,label:{en:"Live Controls & Performance deck",id:"Kontrol Live & dek Performance"}}]},{id:"sfx-pad",cat:"live",title:{en:"Tempo-Synced SFX Pad",id:"SFX Pad Selaras Tempo"},summary:{en:"4 banks × 8 pads inside Show Page & Performance View for instant drops, risers, and crowd hits.",id:"4 bank × 8 pad di Show Page & Performance View untuk drop, riser, dan efek panggung instan."},detail:{en:"Keep your signature stage cues locked to the beat across every song, complete with dedicated per-pad FX slots and live BPM sync.",id:"Jaga seluruh efek panggung andalanmu selalu tepat di ketukan di setiap lagu, lengkap dengan slot efek per pad dan sinkronisasi BPM otomatis."},img:"/evostudio-assets/captures/performance-evo-blue.webp",callouts:[{x:50,y:76,label:{en:"4-Bank SFX Pad (Banks A–D)",id:"SFX Pad 4 Bank (Bank A–D)"}},{x:86,y:36,label:{en:"Quantized Song Sections",id:"Section Lagu Terkuantisasi"}}]},{id:"mixer-routing-card",cat:"mixer",title:{en:"Advanced Mixer Routing",id:"Routing Mixer Lanjutan"},summary:{en:"Visual patch cables, Bus/FX/Aux/VCA routing, pre/post sends, dual pan, and clear sidechain paths.",id:"Kabel patch visual, routing Bus/FX/Aux/VCA, send pre/post, dual pan, dan jalur sidechain yang jernih."},detail:{en:"Instantly see how every track feeds buses, parallel FX chains, and dynamic sidechains — keeping even massive mixes organized and effortless to adjust.",id:"Lihat seketika bagaimana setiap track mengalir ke bus, rantai FX paralel, dan sidechain dinamis — membuat mix besar tetap rapi dan mudah dikendalikan."},img:"/evostudio-assets/captures/mixer-routing-bass.webp",fallback:"/evostudio-assets/captures/mixer-sends-evo-blue.webp",callouts:[{x:38,y:89,label:{en:"Visual OUT → IN routing cables",id:"Kabel routing visual OUT → IN"}}]},{id:"evofx-card",cat:"mixer",title:{en:"22 EvoFX Built-in Plugins",id:"22 Plugin Bawaan EvoFX"},summary:{en:"A complete mixing & mastering suite covering EQ, 8 compressors/dynamics, saturation, delay, reverb, and imaging.",id:"Suite mixing & mastering lengkap: EQ, 8 kompresor/dinamika, saturasi, delay, reverb, dan imaging."},detail:{en:"Sculpt polished, release-ready mixes out of the box with cohesive low-latency processors, preset banks, A/B comparison, and instant automation control.",id:"Hasilkan mix siap rilis langsung dari dalam Evo Studio dengan prosesor latensi rendah, bank preset, perbandingan A/B, dan kontrol otomasi instan."},img:"/evostudio-assets/captures/evofx-eq.webp",callouts:[{x:50,y:40,label:{en:"Real-time curve & analyzer display",id:"Kurva & analyzer real-time"}}]},{id:"evopad-evosample",cat:"mixer",title:{en:"EvoPad & EvoSample",id:"EvoPad & EvoSample"},summary:{en:"Integrated 16-pad drum/sample machine and chromatic multi-mode sampler instrument.",id:"Mesin drum/sampel 16-pad terintegrasi dan instrumen sampler kromatik multi-mode."},detail:{en:"Build custom kits in seconds with multi-layer velocity pads, ladder filters, envelopes, choke groups, and built-in FX sends.",id:"Bangun kit drum dan instrumen sampler kustom dalam hitungan detik lengkap dengan filter ladder, envelope, choke group, dan send FX bawaan."},img:"/evostudio-assets/captures/evopad-1.webp",callouts:[{x:28,y:66,label:{en:"8 Banks × 16 velocity pads",id:"8 Bank × 16 pad velocity"}},{x:76,y:40,label:{en:"LP24 Ladder Filter & ADSR",id:"Filter LP24 Ladder & ADSR"}}]},{id:"multi-export",cat:"mixer",title:{en:"Multi Export (Mixdown & Stems)",id:"Multi Export (Mixdown & Stem)"},summary:{en:"Deliver WAV, M4A, and MP3 simultaneously with loudness targeting, loop ranges, and clean reverb tails.",id:"Ekspor WAV, M4A, dan MP3 sekaligus lengkap dengan target loudness, rentang loop, dan ekor reverb yang utuh."},detail:{en:"Render streaming-ready masters and complete stem packages in a single pass, matching your live mix with precision dithering and consistent headroom.",id:"Render master siap rilis dan paket stem lengkap hanya dalam sekali klik, selaras persis dengan mix langsung lengkap dengan presisi dither dan headroom konsisten."},img:"/evostudio-assets/captures/dialog-export-mixdown.webp",callouts:[{x:24,y:42,label:{en:"Simultaneous WAV / M4A / MP3",id:"WAV / M4A / MP3 sekaligus"}},{x:78,y:54,label:{en:"Loudness (-14 LUFS) & true peak",id:"Loudness (-14 LUFS) & true peak"}}]}],at=[{id:"all",label:{en:"All Modules",id:"Semua Modul"}},{id:"arrange",label:{en:"Arrangement & Edit",id:"Aransemen & Edit"}},{id:"midi",label:{en:"MIDI & Score",id:"MIDI & Partitur"}},{id:"vocal",label:{en:"Vocal & AI",id:"Vokal & AI"}},{id:"browser",label:{en:"Browser & Notes",id:"Browser & Catatan"}},{id:"live",label:{en:"Live & Visuals",id:"Live & Visual"}},{id:"mixer",label:{en:"Mixer & Plugins",id:"Mixer & Plugin"}}];function it(e){e.innerHTML=`
    <section id="features" class="section-block features-section" aria-labelledby="features-title">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">${n({en:"Complete Studio Architecture",id:"Arsitektur Studio Lengkap"})}</span>
          <h2 id="features-title" class="section-title">
            ${n({en:"Every Tool.",id:"Semua Alat."})} <strong>${n({en:"One Unified Studio.",id:"Satu Studio Utuh."})}</strong>
          </h2>
          <p class="section-lead">
            ${n({en:"From arranging ideas and sculpting vocals to commanding live stages, every module moves together seamlessly. Explore the interactive deck below.",id:"Dari merangkai ide dan menyempurnakan vokal hingga mengendalikan panggung live, setiap modul bergerak selaras tanpa hambatan. Jelajahi dek interaktif di bawah ini."})}
          </p>
        </div>

        <div class="feature-filters reveal" role="tablist" aria-label="Filter features by category">
          ${at.map((v,y)=>`
            <button type="button" role="tab" class="filter-pill ${y===0?"is-active":""}" aria-selected="${y===0}" data-feat-cat="${v.id}">
              ${n(v.label)}
            </button>
          `).join("")}
        </div>

        <!-- Animated Interactive Spotlight Stage -->
        <div class="feat-spotlight reveal" id="feat-spotlight">
          <div class="feat-spot-visual capture-frame" id="feat-spot-visual">
            <img id="feat-spot-img" src="${N[0].img}" alt="${ce(N[0].title.en)}" />
            <div class="callout-layer" id="feat-spot-pins"></div>
            <button type="button" class="feat-spot-expand" id="feat-spot-expand" aria-label="Expand fullscreen">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              <span>${n({en:"Fullscreen",id:"Layar Penuh"})}</span>
            </button>
          </div>
          <div class="feat-spot-copy">
            <div class="feat-spot-meta">
              <span class="eyebrow" id="feat-spot-cat">ARRANGE</span>
              <span class="feat-spot-count" id="feat-spot-count">01 / ${String(N.length).padStart(2,"0")}</span>
            </div>
            <h3 id="feat-spot-title">${n(N[0].title)}</h3>
            <p id="feat-spot-desc">${n(N[0].detail)}</p>
            <ul class="feat-callout-legend" id="feat-spot-legend"></ul>
            <div class="feat-spot-actions">
              <button type="button" class="btn-ghost" id="feat-spot-prev">← ${n({en:"Prev",id:"Sebelumnya"})}</button>
              <button type="button" class="btn-primary" id="feat-spot-next">${n({en:"Next Module",id:"Modul Berikutnya"})} →</button>
            </div>
          </div>
        </div>

        <!-- Horizontal Animated Carousel Rail -->
        <div class="feat-rail-wrap reveal">
          <button type="button" class="rail-arrow left" id="rail-prev" aria-label="Scroll modules left">‹</button>
          <div class="feat-rail" id="feature-rail" role="listbox" aria-label="Studio modules">
            ${N.map((v,y)=>`
              <button
                type="button"
                role="option"
                class="rail-card ${y===0?"is-active":""}"
                aria-selected="${y===0}"
                data-feat-idx="${y}"
                data-cat="${v.cat}"
              >
                <div class="rail-thumb">
                  <img
                    src="${v.img}"
                    alt="${ce(v.title.en)}"
                    loading="lazy"
                    decoding="async"
                    ${v.fallback?`onerror="this.src='${v.fallback}'"`:""}
                  />
                  <span class="module-cat">${v.cat.toUpperCase()}</span>
                </div>
                <div class="rail-body">
                  <strong>${n(v.title)}</strong>
                  <span>${n(v.summary)}</span>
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
                ${n({en:"Callouts: ON",id:"Callout: ON"})}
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
            <button type="button" class="btn-ghost" id="feat-prev">← ${n({en:"Previous",id:"Sebelumnya"})}</button>
            <span id="feat-counter" class="dialog-counter">1 / ${N.length}</span>
            <button type="button" class="btn-ghost" id="feat-next">${n({en:"Next",id:"Berikutnya"})} →</button>
          </div>
        </div>
      </dialog>
    </section>
  `;const t=e.querySelector("#feature-rail"),a=Array.from(e.querySelectorAll(".rail-card")),i=Array.from(e.querySelectorAll("[data-feat-cat]")),s=e.querySelector("#feat-spotlight"),o=e.querySelector("#feat-spot-img"),r=e.querySelector("#feat-spot-pins"),p=e.querySelector("#feat-spot-cat"),f=e.querySelector("#feat-spot-count"),g=e.querySelector("#feat-spot-title"),u=e.querySelector("#feat-spot-desc"),w=e.querySelector("#feat-spot-legend"),b=e.querySelector("#feature-dialog"),d=e.querySelector("#feat-dlg-img"),c=e.querySelector("#feat-dlg-title"),m=e.querySelector("#feat-dlg-cat"),E=e.querySelector("#feat-dlg-desc"),P=e.querySelector("#feat-dlg-pins"),l=e.querySelector("#feat-dlg-legend"),S=e.querySelector("#feat-counter"),L=e.querySelector("#feat-toggle-pins");let A="all",k=N.map((v,y)=>y),x=0,C=!0;const I=(v,y)=>{v&&(v.innerHTML=y.map((B,T)=>`
        <div class="co-pin" style="left:${B.x}%; top:${B.y}%; animation-delay:${T*110}ms">
          <span class="co-num">${T+1}</span>
          <span class="co-tag">${n(B.label)}</span>
        </div>
      `).join(""),v.hidden=!C)},R=(v,y=!0)=>{if(!k.length)return;x=(v+k.length)%k.length;const B=k[x],T=N[B];s&&(s.classList.remove("is-switching"),s.offsetWidth,s.classList.add("is-switching")),o&&(o.onerror=T.fallback?()=>{o.src=T.fallback}:null,o.src=T.img,o.alt=T.title.en),p&&(p.textContent=T.cat.toUpperCase()),f&&(f.textContent=`${String(x+1).padStart(2,"0")} / ${String(k.length).padStart(2,"0")}`),g&&(g.innerHTML=n(T.title)),u&&(u.innerHTML=n(T.detail)),I(r,T.callouts),w&&(w.innerHTML=T.callouts.map((F,q)=>`<li><span class="leg-num">${q+1}</span>${n(F.label)}</li>`).join("")),a.forEach((F,q)=>{const D=q===B;F.classList.toggle("is-active",D),F.setAttribute("aria-selected",String(D)),D&&y&&F.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"})})},h=()=>{const v=k[x],y=N[v];d&&(d.onerror=y.fallback?()=>{d.src=y.fallback}:null,d.src=y.img,d.alt=y.title.en),c&&(c.innerHTML=n(y.title)),m&&(m.textContent=`MODULE // ${y.cat.toUpperCase()}`),E&&(E.innerHTML=n(y.detail)),S&&(S.textContent=`${x+1} / ${k.length}`),I(P,y.callouts),l&&(l.innerHTML=y.callouts.map((B,T)=>`<li><span class="leg-num">${T+1}</span>${n(B.label)}</li>`).join(""))};i.forEach(v=>{v.addEventListener("click",()=>{A=v.dataset.featCat||"all",i.forEach(y=>{const B=y===v;y.classList.toggle("is-active",B),y.setAttribute("aria-selected",String(B))}),k=[],a.forEach((y,B)=>{const T=A==="all"||y.dataset.cat===A;y.hidden=!T,T&&k.push(B)}),R(0,!0)})}),a.forEach((v,y)=>{v.addEventListener("click",()=>{const B=k.indexOf(y);B>=0&&R(B,!0)})}),e.querySelector("#feat-spot-prev")?.addEventListener("click",()=>R(x-1,!0)),e.querySelector("#feat-spot-next")?.addEventListener("click",()=>R(x+1,!0)),e.querySelector("#rail-prev")?.addEventListener("click",()=>t?.scrollBy({left:-340,behavior:"smooth"})),e.querySelector("#rail-next")?.addEventListener("click",()=>t?.scrollBy({left:340,behavior:"smooth"}));const M=()=>{h(),b&&!b.open&&b.showModal()};e.querySelector("#feat-spot-expand")?.addEventListener("click",M),o?.addEventListener("click",M),L?.addEventListener("click",()=>{C=!C,L.setAttribute("aria-pressed",String(C)),L.innerHTML=n(C?{en:"Callouts: ON",id:"Callout: ON"}:{en:"Callouts: OFF",id:"Callout: OFF"}),P&&(P.hidden=!C),r&&(r.hidden=!C)}),e.querySelector("#feat-dlg-close")?.addEventListener("click",()=>b?.close()),e.querySelector("#feat-prev")?.addEventListener("click",()=>{R(x-1,!1),h()}),e.querySelector("#feat-next")?.addEventListener("click",()=>{R(x+1,!1),h()}),b?.addEventListener("click",v=>{v.target===b&&b.close()}),b?.addEventListener("keydown",v=>{v.key==="ArrowRight"?(R(x+1,!1),h()):v.key==="ArrowLeft"&&(R(x-1,!1),h())}),R(0,!1)}const _=[{id:"overview",tab:{en:"Piano Roll & Pan Lane",id:"Piano Roll & Lajur Pan"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Evo Studio Piano Roll with per-note Pan lane, MIDI clip fade curve, slide triangles, and portamento arrows",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Single-row toolbar, scale lock, per-note Pan / Velocity / Release / Mod X / Mod Y / Pitch lanes, and live MIDI clip Fade In / Fade Out curves directly on the timeline.",id:"Toolbar satu baris, scale lock, lajur Pan / Velocity / Release / Mod X / Mod Y / Pitch per nada, serta kurva Fade In / Fade Out klip MIDI langsung di timeline."},callouts:[{x:48,y:63,label:{en:"Slide triangle & Portamento arrow markers",id:"Penanda segitiga Slide & panah Portamento"}},{x:32,y:40.5,label:{en:"MIDI clip Fade In / Fade Out curve",id:"Kurva Fade In / Fade Out klip MIDI"}},{x:32,y:82.5,label:{en:"Per-note Pan lane (switchable tabs)",id:"Lajur Pan per nada (tab bisa diganti)"}}]},{id:"zoom-markers",tab:{en:"Slide & Portamento Zoom",id:"Zoom Slide & Portamento"},img:"/evostudio-assets/captures/piano-roll-properties.webp",alt:"Zoomed Piano Roll notes showing slide triangle and portamento arrow markers",zoom:"scale(2.15) translate(-4%, -22%)",caption:{en:"Double-click any note to open Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Modified notes display crisp visual markers right on the note block.",id:"Klik ganda nada untuk membuka Note Properties (Pan, Velocity, Release, Mod X, Mod Y, Pitch, Slide, Portamento, Color, Start, Duration). Nada yang diubah menampilkan penanda visual tepat di blok nadanya."},callouts:[{x:48,y:62,label:{en:"Portamento arrow (smooth transition)",id:"Panah Portamento (transisi halus)"}},{x:64,y:54,label:{en:"Slide triangle (pitch glide)",id:"Segitiga Slide (luncuran nada)"}}]},{id:"actions",tab:{en:"Action Menu & Auto Slide/Porta",id:"Menu Action & Auto Slide/Porta"},img:"/evostudio-assets/captures/menu-action.webp",alt:"Evo Studio Piano Roll Action menu showing Slide Notes Automatically, Portamento Automatically, Arpeggiator, and Chopper",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Both the Action menu and right-click Musical Functions menu include Slide Notes Automatically and Portamento Automatically — plus built-in Arpeggiator (Alt+A), Chopper (Alt+U), and Quick Chop (Ctrl+U).",id:"Menu Action dan klik kanan Musical Functions memuat Slide Notes Automatically dan Portamento Automatically — ditambah Arpeggiator (Alt+A), Chopper (Alt+U), dan Quick Chop (Ctrl+U)."},callouts:[{x:24,y:80,label:{en:"Slide & Portamento Automatically",id:"Slide & Portamento Automatically"}},{x:74,y:82,label:{en:"Arpeggiator (Alt+A) & Chopper",id:"Arpeggiator (Alt+A) & Chopper"}}]},{id:"drum",tab:{en:"Drum Mode Editor",id:"Editor Mode Drum"},img:"/evostudio-assets/captures/piano-roll-drum.webp",alt:"Evo Studio Piano Roll switched to Drum Mode",zoom:"scale(1) translate(0%, 0%)",caption:{en:"Toggle seamlessly between melodic Piano Roll, Drum Editor, and notation Score View inside the same docked editor panel.",id:"Beralih mulus antara Piano Roll melodis, Drum Editor, dan notasi Score View di dalam panel editor yang sama."},callouts:[{x:28,y:52,label:{en:"Drum mode diamond hits & lanes",id:"Ketukan & lajur mode drum"}}]}];function st(e){e.innerHTML=`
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
          ${_.map((p,f)=>`
            <button type="button" role="tab" class="midi-tab ${f===0?"is-active":""}" aria-selected="${f===0}" data-midi-tab="${f}">
              <span class="tab-num">0${f+1}</span>
              ${n(p.tab)}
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
  `;const t=e.querySelector("#midi-img"),a=e.querySelector("#midi-caption"),i=e.querySelector("#midi-callouts"),s=Array.from(e.querySelectorAll("[data-midi-tab]")),o=p=>{if(!i)return;const f=_[p];i.innerHTML=f.callouts.map((g,u)=>`
        <div class="co-pin" style="left:${g.x}%; top:${g.y}%; animation-delay:${u*120}ms">
          <span class="co-dot"></span>
          <span class="co-tag">${n(g.label)}</span>
        </div>
      `).join("")},r=p=>{const f=_[p];s.forEach((g,u)=>{g.classList.toggle("is-active",u===p),g.setAttribute("aria-selected",String(u===p))}),t&&(t.src=f.img,t.alt=f.alt,t.style.transform=f.zoom),a&&(a.innerHTML=n(f.caption)),o(p)};s.forEach((p,f)=>p.addEventListener("click",()=>r(f))),o(0)}function nt(e){e.innerHTML=`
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
  `;const t=e.querySelector("#score-slider"),a=e.querySelector("#score-overlay"),i=e.querySelector("#score-show-pr"),s=e.querySelector("#score-show-sc"),o=r=>{const p=Math.max(0,Math.min(100,r));a&&(a.style.opacity=(p/100).toFixed(3)),t&&(t.value=String(p)),i?.classList.toggle("is-active",p<50),s?.classList.toggle("is-active",p>=50)};t?.addEventListener("input",()=>o(Number(t.value))),i?.addEventListener("click",()=>o(0)),s?.addEventListener("click",()=>o(100))}function ot(e){e.innerHTML=`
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
  `;const t=e.querySelector(".ba-frame"),a=e.querySelector("#corr-before"),i=e.querySelector("#corr-handle"),s=e.querySelector("#corr-knob");if(!t||!a||!i||!s)return;let o=50;const r=g=>{o=Math.max(0,Math.min(100,g)),a.style.clipPath=`inset(0 ${100-o}% 0 0)`,i.style.left=`${o}%`,s.setAttribute("aria-valuenow",String(Math.round(o)))};let p=!1;const f=g=>{const u=t.getBoundingClientRect();r((g-u.left)/u.width*100)};t.addEventListener("pointerdown",g=>{p=!0,t.setPointerCapture(g.pointerId),f(g.clientX)}),t.addEventListener("pointermove",g=>{p&&f(g.clientX)}),t.addEventListener("pointerup",()=>{p=!1}),s.addEventListener("keydown",g=>{g.key==="ArrowLeft"?(g.preventDefault(),r(o-5)):g.key==="ArrowRight"?(g.preventDefault(),r(o+5)):g.key==="Home"?(g.preventDefault(),r(0)):g.key==="End"&&(g.preventDefault(),r(100))})}const ie=[{id:"vocals",label:"Vocals / Lead",color:"#d0762f",top:22.86,height:8.84},{id:"backing",label:"Backing Vocals",color:"#b43f9c",top:31.7,height:8.84},{id:"drums",label:"Drums",color:"#35a374",top:40.54,height:8.84},{id:"bass",label:"Bass",color:"#2f6fd6",top:49.38,height:8.84},{id:"guitar",label:"Guitar",color:"#a9b21f",top:58.21,height:8.84},{id:"piano",label:"Piano",color:"#7a48d6",top:67.05,height:8.84},{id:"other",label:"Other",color:"#2a93c4",top:75.89,height:8.84},{id:"instrumental",label:"Instrumental (3–7)",color:"#3fc8ff",top:40.54,height:44.19}];function rt(e){e.innerHTML=`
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
              ${ie.map((i,s)=>`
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
  `;const t=Array.from(e.querySelectorAll("[data-stem-pill]")),a=e.querySelector("#stem-band");t.forEach((i,s)=>{i.addEventListener("click",()=>{const o=ie[s];t.forEach((r,p)=>r.classList.toggle("is-active",p===s)),a&&(a.style.setProperty("--st-c",o.color),a.style.top=`${o.top}%`,a.style.height=`${o.height}%`,a.classList.add("is-lit"))})})}const le=[{id:"default",label:{en:"Default Console",id:"Konsol Default"},img:"/evostudio-assets/captures/mixer-routing-default.webp",desc:{en:"A clean, ergonomic channel console built for clarity under pressure — input gain, high-pass filter, 48V, expandable Inserts & Sends, dual pan, and instant routing jacks on every strip.",id:"Konsol mixer yang bersih dan ergonomis untuk bekerja cepat — input gain, high-pass filter, 48V, rak Inserts & Sends fleksibel, dual pan, dan jack routing instan di setiap strip."},badges:["Inserts Rack","Sends (Pre/Post)","OUT / IN Jacks"]},{id:"bass",label:{en:"Bass Multi-Path",id:"Bass Multi-Jalur"},img:"/evostudio-assets/captures/mixer-routing-bass.webp",desc:{en:"Select the Bass channel to illuminate its full signal chain instantly — main output to Rhythm Bus (8), parallel send to FX Bus (9, -7.5 dB), and dynamic sidechain into Guitar (5, -9.5 dB).",id:"Pilih channel Bass untuk melihat seluruh rantai sinyalnya seketika — output utama ke Rhythm Bus (8), send paralel ke FX Bus (9, -7.5 dB), dan jalur sidechain dinamis ke Guitar (5, -9.5 dB)."},badges:["Bass → Rhythm Bus","Bass → FX Bus (-7.5 dB)","SC → Guitar (-9.5 dB)"]},{id:"multi",label:{en:"Multi-Channel Web",id:"Multi-Channel"},img:"/evostudio-assets/captures/mixer-routing-multi.webp",desc:{en:"Hold Ctrl or Shift to select multiple mixer strips at once and inspect every active signal path simultaneously across buses, FX channels, and sidechain targets.",id:"Tahan Ctrl atau Shift untuk memilih beberapa strip mixer sekaligus dan melihat seluruh jalur sinyal aktif ke bus, channel FX, dan sidechain secara bersamaan."},badges:["Multi-Select","Parallel Sends","Sidechain Web"]},{id:"master",label:{en:"Master / Bus In",id:"Masuk ke Master / Bus"},img:"/evostudio-assets/captures/mixer-routing-master.webp",desc:{en:"Select any Bus or the Master channel to highlight every incoming routing cable feeding it — zero guesswork in dense live or studio mixes.",id:"Pilih Bus atau Master untuk menyorot seluruh kabel masuk yang mengarah ke sana — tanpa menebak di mix studio maupun panggung."},badges:["Incoming Paths","Bus Summing","Zero-Loop Protection"]}];function lt(e){e.innerHTML=`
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
          ${le.map((r,p)=>`
            <button
              type="button"
              role="tab"
              class="routing-btn ${p===1?"is-active":""}"
              aria-selected="${p===1}"
              data-route-idx="${p}"
            >
              <span class="r-dot" aria-hidden="true"></span>
              ${n(r.label)}
            </button>
          `).join("")}
        </div>

        <div class="routing-stage capture-frame reveal">
          ${le.map((r,p)=>`
            <img
              src="${r.img}"
              alt="Evo Studio mixer routing capture — ${r.label.en}"
              class="routing-img ${p===1?"is-active":""}"
              data-route-img="${p}"
              loading="lazy"
              decoding="async"
              onerror="this.dataset.fallback='1'; this.src='/evostudio-assets/captures/mixer-cables-base.webp';"
            />
          `).join("")}
          <div class="routing-badges" id="routing-badges"></div>
        </div>
        <p class="stage-caption" id="routing-desc">${n(le[1].desc)}</p>

        <div class="routing-note reveal">
          <span class="legend-chip pre"><i></i>${n({en:"Yellow: Pre-fader send",id:"Kuning: Send pre-fader"})}</span>
          <span class="legend-chip post"><i></i>${n({en:"Blue: Post-fader / Output cable",id:"Biru: Kabel post-fader / Output"})}</span>
          <span class="legend-chip sc"><i></i>${n({en:"Green ring: Sidechain input",id:"Cincin hijau: Input sidechain"})}</span>
        </div>
      </div>
    </section>
  `;const t=Array.from(e.querySelectorAll("[data-route-idx]")),a=Array.from(e.querySelectorAll("[data-route-img]")),i=e.querySelector("#routing-desc"),s=e.querySelector("#routing-badges"),o=r=>{const p=le[r];t.forEach((f,g)=>{f.classList.toggle("is-active",g===r),f.setAttribute("aria-selected",String(g===r))}),a.forEach((f,g)=>f.classList.toggle("is-active",g===r)),i&&(i.innerHTML=n(p.desc)),s&&(s.innerHTML=p.badges.map(f=>`<span class="r-badge">${f}</span>`).join(""))};t.forEach((r,p)=>r.addEventListener("click",()=>o(p))),o(1)}const V=[{id:"eq",name:"Evo-EQ",cat:"eq",desc:{en:"5-band parametric EQ + high-pass filter with Pro, Analog & Gentle modes and real-time analyzer.",id:"EQ parametrik 5-band + high-pass filter dengan mode Pro, Analog & Gentle serta analyzer real-time."}},{id:"filter",name:"Evo-Filter",cat:"eq",desc:{en:"Resonant multi-mode filter with interactive curve display and smooth modulation sweeps.",id:"Filter multi-mode resonan dengan tampilan kurva interaktif dan sapuan modulasi halus."}},{id:"clarity",name:"Evo-Clarity",cat:"eq",desc:{en:"Dynamic presence and tonal clarity enhancer for vocals, guitars, and master buses.",id:"Peningkat kejernihan dan presensi dinamis untuk vokal, gitar, dan bus master."}},{id:"lowair",name:"Evo-LowAir",cat:"eq",desc:{en:"Sub-harmonic and low-end weight generator for tight kick and bass foundation.",id:"Pembangkit bobot sub-harmonik dan low-end untuk fondasi kick dan bass."}},{id:"comp",name:"Evo-Comp",cat:"dynamics",desc:{en:"Dual-style console & transparent compressor with sidechain HPF, mix knob, and Auto Release.",id:"Kompresor gaya konsol & transparan dengan sidechain HPF, tombol mix, dan Auto Release."}},{id:"fet",name:"Evo-FET",cat:"dynamics",desc:{en:"Fast FET-style peak compressor ideal for aggressive vocals, drums, and bass punch.",id:"Kompresor puncak gaya FET cepat untuk vokal tegas, drum, dan punch bass."}},{id:"optowhite",name:"Evo-White",cat:"dynamics",desc:{en:"Classic optical leveling amplifier with smooth, program-dependent vocal compression.",id:"Optical leveling amplifier klasik dengan kompresi vokal yang halus dan musikal."}},{id:"optoblack",name:"Evo-Black",cat:"dynamics",desc:{en:"Faster optical compressor character delivering thicker tone and controlled peaks.",id:"Kompresor optikal karakter lebih cepat untuk warna lebih tebal dan kontrol puncak."}},{id:"vca",name:"Evo-VCA",cat:"dynamics",desc:{en:"Punchy VCA bus compressor engineered for drum glue and stereo mix cohesion.",id:"Kompresor bus VCA bertenaga untuk menyatukan drum dan kohesi mix stereo."}},{id:"gate",name:"Evo-Gate",cat:"dynamics",desc:{en:"Precision noise gate & expander to tighten bleed and sculpt percussive tails.",id:"Noise gate & expander presisi untuk merapikan bleed dan membentuk ekor perkusi."}},{id:"deesser",name:"Evo-DeEsser",cat:"dynamics",desc:{en:"Targeted sibilance controller that tames harsh vocal ess-sounds naturally.",id:"Pengontrol sibilansi terfokus yang meredam suara desis vokal secara alami."}},{id:"multiband",name:"Evo-Dynamic",cat:"dynamics",desc:{en:"Multiband dynamics processor for surgical frequency-specific compression and expansion.",id:"Prosesor dinamika multiband untuk kompresi dan ekspansi presisi per frekuensi."}},{id:"limiter",name:"Evo-Limiter",cat:"dynamics",desc:{en:"Transparent brickwall limiter built for loud, clean mix bus and mastering peaks.",id:"Brickwall limiter transparan untuk menjaga puncak mix bus dan mastering tetap bersih."}},{id:"transient",name:"Evo-Transient",cat:"dynamics",desc:{en:"Independent attack and sustain shaper for drums, guitars, and rhythmic loops.",id:"Pembentuk attack dan sustain independen untuk drum, gitar, dan loop ritmis."}},{id:"saturator",name:"Evo-Saturn",cat:"color",desc:{en:"Harmonic tape and tube saturation with blend control for warmth and density.",id:"Saturasi harmonik tape dan tabung dengan kontrol blend untuk kehangatan dan kepadatan."}},{id:"distortion",name:"Evo-Distort",cat:"color",desc:{en:"Multi-character drive & distortion engine ranging from subtle grit to full crunch.",id:"Mesin drive & distorsi multi-karakter dari grit halus hingga crunch penuh."}},{id:"waveshaper",name:"Evo-Shaper",cat:"color",desc:{en:"Custom curve waveshaper for creative harmonic sculpting and soft clipping.",id:"Waveshaper kurva kustom untuk pembentukan harmonik kreatif dan soft clipping."}},{id:"vinyl",name:"Evo-Vinyl",cat:"color",desc:{en:"Analog turntable texture simulator with 33⅓ RPM wear, crackle, and warm tone.",id:"Simulator tekstur piringan hitam analog 33⅓ RPM lengkap dengan crackle dan nada hangat."}},{id:"delay",name:"Evo-Delay",cat:"space",desc:{en:"Tempo-synced stereo & ping-pong delay with modulation, ducking, analog color, and LoFi.",id:"Delay stereo & ping-pong selaras tempo dengan modulasi, ducking, warna analog, dan LoFi."}},{id:"reverb",name:"Evo-Reverb",cat:"space",desc:{en:"Lush algorithmic room, plate, and hall reverb with clean decay shaping.",id:"Reverb algoritmik room, plate, dan hall dengan pembentukan decay yang bersih."}},{id:"modulation",name:"Evo-Mod",cat:"space",desc:{en:"Stereo chorus, flanger, and phaser modulation suite for movement and depth.",id:"Suite modulasi chorus, flanger, dan phaser stereo untuk dimensi dan gerak suara."}},{id:"imager",name:"Evo-Image",cat:"space",desc:{en:"Stereo width and imaging processor with mono-compatibility and stereoize controls.",id:"Prosesor lebar stereo dan imaging dengan kontrol kompatibilitas mono dan stereoize."}}],Ee={eq:{en:"EQ & Tone",id:"EQ & Warna Nada"},dynamics:{en:"Dynamics",id:"Dinamika"},color:{en:"Saturation",id:"Saturasi & Karakter"},space:{en:"Space & Mod",id:"Ruang & Modulasi"}},dt=[{id:"all",label:{en:`All ${V.length} Plugins`,id:`Semua ${V.length} Plugin`}},{id:"eq",label:{en:`EQ & Tone (${V.filter(e=>e.cat==="eq").length})`,id:`EQ & Warna Nada (${V.filter(e=>e.cat==="eq").length})`}},{id:"dynamics",label:{en:`Dynamics (${V.filter(e=>e.cat==="dynamics").length})`,id:`Dinamika (${V.filter(e=>e.cat==="dynamics").length})`}},{id:"color",label:{en:`Saturation & Color (${V.filter(e=>e.cat==="color").length})`,id:`Saturasi & Karakter (${V.filter(e=>e.cat==="color").length})`}},{id:"space",label:{en:`Space & Mod (${V.filter(e=>e.cat==="space").length})`,id:`Ruang & Modulasi (${V.filter(e=>e.cat==="space").length})`}}];function ct(e){e.innerHTML=`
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
          ${dt.map((c,m)=>`
            <button type="button" role="tab" class="filter-pill ${m===0?"is-active":""}" aria-selected="${m===0}" data-fx-cat="${c.id}">
              ${n(c.label)}
            </button>
          `).join("")}
        </div>

        <div class="fx-grid reveal" id="fx-grid">
          ${V.map(c=>`
            <button type="button" class="fx-card" data-fx-id="${c.id}" data-cat="${c.cat}" aria-label="Inspect ${c.name}">
              <div class="fx-thumb">
                <img
                  src="/evostudio-assets/captures/evofx-${c.id}.webp"
                  alt="${c.name} native plugin panel capture"
                  loading="lazy"
                  decoding="async"
                  onerror="this.parentElement.classList.add('is-missing')"
                />
                <span class="missing-badge">MISSING</span>
              </div>
              <div class="fx-meta">
                <strong>${c.name}</strong>
                <span>${n(Ee[c.cat])}</span>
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
  `;const t=Array.from(e.querySelectorAll(".fx-card")),a=Array.from(e.querySelectorAll("[data-fx-cat]")),i=e.querySelector("#fx-dialog"),s=e.querySelector("#fx-dialog-img"),o=e.querySelector("#fx-dialog-title"),r=e.querySelector("#fx-dialog-cat"),p=e.querySelector("#fx-dialog-desc"),f=e.querySelector("#fx-counter");let g="all",u=V.slice(),w=0;const b=c=>c==="all"?V.slice():V.filter(m=>m.cat===c);a.forEach(c=>{c.addEventListener("click",()=>{g=c.dataset.fxCat||"all",u=b(g),a.forEach(m=>{const E=m===c;m.classList.toggle("is-active",E),m.setAttribute("aria-selected",String(E))}),t.forEach(m=>{m.hidden=g!=="all"&&m.dataset.cat!==g})})});const d=c=>{if(!u.length)return;w=(c+u.length)%u.length;const m=u[w];s&&(s.src=`/evostudio-assets/captures/evofx-${m.id}.webp`,s.alt=`${m.name} native plugin panel capture`),o&&(o.textContent=m.name),r&&(r.innerHTML=`EVOFX // ${n(Ee[m.cat])}`),p&&(p.innerHTML=n(m.desc)),f&&(f.textContent=`${w+1} / ${u.length}`),i&&!i.open&&i.showModal()};t.forEach(c=>{c.addEventListener("click",()=>{u=b(g);const m=c.dataset.fxId,E=u.findIndex(P=>P.id===m);d(E>=0?E:0)})}),e.querySelector("#fx-dialog-close")?.addEventListener("click",()=>i?.close()),e.querySelector("#fx-prev")?.addEventListener("click",()=>d(w-1)),e.querySelector("#fx-next")?.addEventListener("click",()=>d(w+1)),i?.addEventListener("click",c=>{c.target===i&&i.close()}),i?.addEventListener("keydown",c=>{c.key==="ArrowRight"?d(w+1):c.key==="ArrowLeft"&&d(w-1)})}const Y=[{slug:"kick",name:"Kick",key:"Q",color:"#2f6fd6",desc:"Punchy drum kick"},{slug:"snare",name:"Snare",key:"W",color:"#22dcff",desc:"Crisp studio snare"},{slug:"clap",name:"Clap",key:"E",color:"#e9c23a",desc:"Layered hand clap"},{slug:"hat",name:"Hi-Hat",key:"R",color:"#35a374",desc:"Metallic hi-hat"},{slug:"perc",name:"Perc",key:"A",color:"#7a48d6",desc:"Groove percussion hit"},{slug:"perc-2",name:"Perc 2",key:"S",color:"#d63fc0",desc:"Secondary percussion accent"},{slug:"shaker",name:"Shaker",key:"D",color:"#ff7a2e",desc:"Tight shaker hit"},{slug:"crash",name:"Crash",key:"F",color:"#ff5c63",desc:"Bright crash cymbal"}],ge=16,Ae=new Map([[0,[0,3,6,9,10,14]],[1,[4,12]],[2,[2,11,13]],[3,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]],[4,[0,6,9,14]],[5,[1,4,7,10,13]],[6,[0,2,4,6,8,10,12,14]],[7,[0]]]),ut=new Map([[0,[0,3,6,10]],[1,[4,12]],[2,[12,15]],[3,[0,2,4,6,8,10,12,14]],[4,[7,9]],[5,[14]],[6,[1,5,9,13]],[7,[0,8]]]);function pt(e){const t=Y.map(()=>Array(ge).fill(!1));Ae.forEach((h,M)=>h.forEach(v=>t[M][v]=!0));const a=Y.map(()=>({pitch:1,filter:16e3}));e.innerHTML=`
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
              ${Y.map((h,M)=>`
                <button
                  type="button"
                  class="pg-pad"
                  data-pg-pad="${M}"
                  data-cursor="pad"
                  style="--pc:${h.color}"
                  aria-label="${h.name} pad (key ${h.key}). ${h.desc}. Drag up/down for pitch, left/right for filter."
                >
                  <span class="pg-key">${h.key}</span>
                  <strong>${h.name}</strong>
                  <small class="pg-readout" id="pg-read-${M}">1.00× · 16kHz</small>
                </button>
              `).join("")}
            </div>
          </div>

          <!-- 16-Step Sequencer Grid -->
          <div class="pg-seq-wrap" role="region" aria-label="16-step drum and percussion sequencer">
            <div class="pg-seq" id="pg-seq">
              ${Y.map((h,M)=>`
                <div class="pg-seq-row" style="--pc:${h.color}">
                  <button type="button" class="pg-row-lbl" data-pg-audition="${M}">${h.name}</button>
                  <div class="pg-steps">
                    ${Array.from({length:ge},(v,y)=>{const B=t[M][y];return`<button type="button" class="pg-step ${y%4===0?"is-beat":""} ${B?"is-on":""}" data-row="${M}" data-step="${y}" aria-pressed="${B}" aria-label="${h.name} step ${y+1}"></button>`}).join("")}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          <p class="sr-only">${n({en:"Audio playground containing 8 custom Drum and Percussion samples (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) triggered by keys Q, W, E, R, A, S, D, and F, plus a 16-step sequencer grid.",id:"Arena audio interaktif berisi 8 sampel Drum dan Perkusi kustom (Kick, Snare, Clap, Hi-Hat, Perc, Perc 2, Shaker, Crash) yang bisa dipicu dengan tombol Q, W, E, R, A, S, D, dan F, serta sequencer 16 langkah."})}</p>
        </div>
      </div>
    </section>
  `;const i=e.querySelector("#pg-pads"),s=Array.from(e.querySelectorAll("[data-pg-pad]")),o=e.querySelector("#pg-play"),r=e.querySelector("#pg-bpm"),p=e.querySelector("#pg-bpm-out"),f=e.querySelector("#pg-explode"),g=Array.from(e.querySelectorAll(".pg-step")),u=e.querySelector("#pg-wave"),w=e.querySelector("#pg-fft"),b=h=>{const M=Y[h],v=a[h];$.triggerSample(`/evostudio-assets/audio/playground/${M.slug}`,v.pitch,v.filter,.85);const y=s[h];y&&(y.classList.add("is-hit"),setTimeout(()=>y.classList.remove("is-hit"),160))};s.forEach((h,M)=>{let v=!1,y=0,B=0,T=1,F=16e3;h.addEventListener("pointerdown",q=>{v=!0,y=q.clientX,B=q.clientY,T=a[M].pitch,F=a[M].filter,h.setPointerCapture(q.pointerId),b(M)}),h.addEventListener("pointermove",q=>{if(!v)return;const D=B-q.clientY,Z=q.clientX-y;if(Math.abs(D)<4&&Math.abs(Z)<4)return;const U=Math.max(.5,Math.min(2,T+D/140)),W=Math.max(300,Math.min(2e4,F+Z*120));a[M]={pitch:U,filter:W};const J=e.querySelector(`#pg-read-${M}`);if(J){const se=W>=1e3?`${(W/1e3).toFixed(1)}kHz`:`${Math.round(W)}Hz`;J.textContent=`${U.toFixed(2)}× · ${se}`}}),h.addEventListener("pointerup",()=>{v=!1})});const d={q:0,w:1,e:2,r:3,a:4,s:5,d:6,f:7};document.addEventListener("keydown",h=>{if(h.ctrlKey||h.metaKey||h.altKey||h.repeat)return;const M=h.target?.tagName;if(M==="INPUT"||M==="TEXTAREA"||M==="SELECT")return;const v=d[h.key.toLowerCase()];v!=null&&b(v)});const c=()=>{g.forEach(h=>{const M=Number(h.dataset.row),v=Number(h.dataset.step),y=t[M][v];h.classList.toggle("is-on",y),h.setAttribute("aria-pressed",String(y))})};g.forEach(h=>{h.addEventListener("click",()=>{const M=Number(h.dataset.row),v=Number(h.dataset.step);t[M][v]=!t[M][v],c(),t[M][v]&&b(M)})}),e.querySelectorAll("[data-pg-audition]").forEach(h=>h.addEventListener("click",()=>b(Number(h.dataset.pgAudition)))),e.querySelectorAll("[data-pg-preset]").forEach(h=>{h.addEventListener("click",()=>{const M=h.dataset.pgPreset;t.forEach(v=>v.fill(!1)),M==="pulse"?Ae.forEach((v,y)=>v.forEach(B=>t[y][B]=!0)):M==="drop"&&ut.forEach((v,y)=>v.forEach(B=>t[y][B]=!0)),c()})});let m=0,E=-1,P=112,l=!1;const S=()=>{l=!1,window.clearInterval(m),E=-1,g.forEach(h=>h.classList.remove("is-now")),o&&(o.innerHTML=n({en:"Play Pattern",id:"Putar Pola"}))},L=()=>{l=!0;const h=60/P/4*1e3;window.clearInterval(m);const M=()=>{E=(E+1)%ge,g.forEach(v=>v.classList.toggle("is-now",Number(v.dataset.step)===E)),Y.forEach((v,y)=>{t[y][E]&&b(y)})};M(),m=window.setInterval(M,h),o&&(o.innerHTML=n({en:"Stop Pattern",id:"Hentikan Pola"}))};o?.addEventListener("click",()=>l?S():L()),r?.addEventListener("input",()=>{P=Number(r.value),p&&(p.textContent=String(P)),l&&L()});let A=!1;f?.addEventListener("click",()=>{A=!A,i?.classList.toggle("is-exploded",A),f&&(f.innerHTML=n(A?{en:"Reassemble",id:"Satukan Kembali"}:{en:"Explode 3D",id:"Explode 3D"})),j()||s.forEach((h,M)=>{if(!A)h.style.transform="";else{const v=(M%4-1.5)*34,y=(Math.floor(M/4)-.5)*44,B=60+M%3*45,T=(Math.floor(M/4)-.5)*-28,F=(M%4-1.5)*18;h.style.transform=`perspective(900px) translate3d(${v}px, ${y}px, ${B}px) rotateX(${T}deg) rotateY(${F}deg)`}})});const k=u?.getContext("2d"),x=w?.getContext("2d"),C=new Uint8Array(512),I=new Uint8Array(256),R=()=>{const h=$.analyser;if(k&&u){const M=u.width,v=u.height;if(k.clearRect(0,0,M,v),k.strokeStyle="#3fc8ff",k.lineWidth=2,k.beginPath(),h){h.getByteTimeDomainData(C);for(let y=0;y<C.length;y++){const B=y/(C.length-1)*M,T=C[y]/255*v;y===0?k.moveTo(B,T):k.lineTo(B,T)}}else k.moveTo(0,v/2),k.lineTo(M,v/2);k.stroke()}if(x&&w){const M=w.width,v=w.height;x.clearRect(0,0,M,v);const y=48,B=M/y-2;h&&h.getByteFrequencyData(I);for(let T=0;T<y;T++){const F=h?I[T*2]/255:.03,q=Math.max(3,F*v),D=x.createLinearGradient(0,v,0,0);D.addColorStop(0,"#1d5fd6"),D.addColorStop(.65,"#3fc8ff"),D.addColorStop(1,"#74e6ff"),x.fillStyle=D,x.fillRect(T*(B+2),v-q,B,q)}}j()||requestAnimationFrame(R)};R()}const de=[{id:"evo-blue",label:"Evo Blue",swatch:"#2d7bff",bg:"#10151e",desc:{en:"Signature electric blue studio look — balanced contrast for long mixing sessions.",id:"Tampilan biru elektrik khas Evo Studio — kontras seimbang untuk sesi mixing panjang."}},{id:"dark-neon",label:"Dark Neon",swatch:"#22dcff",bg:"#010304",desc:{en:"Deep OLED black with cyan/neon glow accents engineered for dim live stages.",id:"Hitam pekat OLED dengan aksen pendar cyan/neon untuk panggung gelap."}},{id:"teal-orange",label:"Teal Orange",swatch:"#ffad56",bg:"#242424",desc:{en:"Flat neutral grey with teal selections, orange toggles, and green-to-yellow meters.",id:"Abu-abu netral rata dengan pilihan teal, tombol oranye, dan meter hijau-kuning."}}],gt=[{id:"session",label:{en:"Session View",id:"Session View"}},{id:"mixer",label:{en:"Mixer Console",id:"Konsol Mixer"}},{id:"show",label:{en:"Show Page",id:"Show Page"}}];function mt(e){let t="evo-blue",a="session";e.innerHTML=`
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
            ${de.map((u,w)=>`
              <button
                type="button"
                role="tab"
                class="theme-btn ${w===0?"is-active":""}"
                aria-selected="${w===0}"
                data-theme-id="${u.id}"
                style="--tc:${u.swatch}; --tb:${u.bg}"
              >
                <span class="t-swatch" aria-hidden="true"></span>
                <span>${u.label}</span>
              </button>
            `).join("")}
          </div>

          <div class="view-toggles" role="group" aria-label="Screen view">
            ${gt.map((u,w)=>`
              <button type="button" class="view-btn ${w===0?"is-active":""}" data-view-id="${u.id}">
                ${n(u.label)}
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
        <p class="stage-caption" id="theme-desc">${n(de[0].desc)}</p>
      </div>
    </section>
  `;const i=e.querySelector("#theme-img-a"),s=e.querySelector("#theme-img-b"),o=e.querySelector("#theme-badge"),r=e.querySelector("#theme-desc"),p=e.querySelector("#theme-stage");let f=!0;const g=()=>{const u=de.find(c=>c.id===t)||de[0],w=`/evostudio-assets/captures/${a}-${t}.webp`,b=f?s:i,d=f?i:s;!b||!d||(b.src=w,b.alt=`Evo Studio ${a} in ${u.label} theme`,b.classList.add("is-morphing"),b.onload=()=>{b.classList.add("is-visible"),d.classList.remove("is-visible"),setTimeout(()=>b.classList.remove("is-morphing"),550)},b.complete&&(b.classList.add("is-visible"),d.classList.remove("is-visible"),setTimeout(()=>b.classList.remove("is-morphing"),550)),f=!f,o&&(o.textContent=`${u.label.toUpperCase()} // ${a.toUpperCase()}`),r&&(r.innerHTML=n(u.desc)),p&&(p.style.borderColor=`${u.swatch}77`))};e.querySelectorAll("[data-theme-id]").forEach(u=>{u.addEventListener("click",()=>{t=u.dataset.themeId||"evo-blue",e.querySelectorAll("[data-theme-id]").forEach(w=>{const b=w===u;w.classList.toggle("is-active",b),w.setAttribute("aria-selected",String(b))}),g()})}),e.querySelectorAll("[data-view-id]").forEach(u=>{u.addEventListener("click",()=>{a=u.dataset.viewId||"session",e.querySelectorAll("[data-view-id]").forEach(w=>w.classList.toggle("is-active",w===u)),g()})})}function ht(e){e.innerHTML=`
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
  `;const t=e.querySelector("#moment-zoom"),a=e.querySelector("#mz-trigger");a?.addEventListener("click",()=>{const o=t?.classList.toggle("is-zoomed");a.innerHTML=n(o?{en:"Back to Mixer",id:"Kembali ke Mixer"}:{en:"Open Plugin",id:"Buka Plugin"})});const i=e.querySelector("#moment-glitch");e.querySelector("#mg-trigger")?.addEventListener("click",()=>{i&&(i.classList.remove("is-glitching"),i.offsetWidth,i.classList.add("is-glitching"),setTimeout(()=>i.classList.remove("is-glitching"),700))})}function vt(e){e.innerHTML=`
    <section id="download" class="section-block cta-section" aria-labelledby="cta-title">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="container cta-inner reveal">
        <div class="cta-logo-wrap" data-evo-logo>
          <img src="/evostudio-assets/brand/app-icon.png" alt="Evo Studio logo" width="84" height="84" loading="lazy" />
        </div>
        <span class="eyebrow">${n({en:"Download Evo Studio",id:"Unduh Evo Studio"})}</span>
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
          <a href="#editing">${n({en:"Editing",id:"Editing"})}</a>
          <a href="#live-performance">${n({en:"Live Performance",id:"Live Performance"})}</a>
          <a href="#plugins">${n({en:"Plugins",id:"Plugins"})}</a>
          <a href="#about">${n({en:"Back to top",id:"Kembali ke atas"})}</a>
        </div>
      </footer>
    </section>
  `}function ft(e){e.innerHTML=`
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
      <span class="mb-status" id="mb-status">${n({en:"Looping",id:"Loop"})}</span>
    </aside>
  `;const t=e.querySelector("#mb-play"),a=e.querySelector("#mb-pos"),i=e.querySelector("#mb-prog"),s=e.querySelector("#mb-status");t?.addEventListener("click",()=>$.toggleSong()),$.onChange(o=>{t?.setAttribute("aria-pressed",String(o.playing)),t?.classList.toggle("is-playing",o.playing||o.loading);const r=Math.floor(o.beat/4)+1,p=Math.floor(o.beat)%4;a&&(a.textContent=`${r}.${p+1}`),i&&(i.style.width=`${o.beat%H/H*100}%`),s&&(s.innerHTML=o.playing?n({en:"Playing · Loop",id:"Putar · Loop"}):o.loading?n({en:"Loading…",id:"Memuat…"}):n({en:"Paused",id:"Berhenti"}))})}function O(e,t){const a=document.getElementById(e);a&&t(a)}O("mount-intro",We);O("mount-hero3d",Ye);O("mount-features",it);O("mount-midi",st);O("mount-score",nt);O("mount-stems",rt);O("mount-routing",lt);O("mount-corrector",ot);O("mount-console",Je);O("mount-lyrics",tt);O("mount-pads",pt);O("mount-moments",ht);O("mount-themes",mt);O("mount-plugins",ct);O("mount-cta",vt);O("mount-bottom-bar",ft);const Ce=document.getElementById("global-sound-btn"),Pe=document.getElementById("global-sound-lbl");Ce?.addEventListener("click",()=>{$.toggleSound()});$.onChange(e=>{const t=e.playing&&!$.getMasterMuted();Ce?.setAttribute("aria-pressed",String(t)),Pe&&(Pe.textContent=t?"Sound On":e.loading?"Loading":"Sound Off")});const bt=["about","editing","records","live-performance","appearance","plugins","download"],Le=Array.from(document.querySelectorAll(".topbar-nav a[data-nav]"));if(Le.length){const e=a=>{Le.forEach(i=>i.classList.toggle("is-active",i.dataset.nav===a))},t=new IntersectionObserver(a=>{const i=a.filter(s=>s.isIntersecting).sort((s,o)=>o.intersectionRatio-s.intersectionRatio);i[0]?.target.id&&e(i[0].target.id)},{rootMargin:"-28% 0px -58% 0px",threshold:[0,.25,.6]});bt.forEach(a=>{const i=document.getElementById(a);i&&t.observe(i)}),e("about")}Ue();Ve();je();Ne();Ge();He();const $e=e=>{if(!e)return 0;const t=e.getBoundingClientRect(),a=window.innerHeight||1,i=Math.max(0,Math.min(t.bottom,a)-Math.max(t.top,0)),s=Math.max(1,Math.min(t.height,a)),o=i/s;return o<=.12?0:Math.min(1,(o-.12)/(.65-.12))};let me=0;const Be=()=>{me=0;const e=$e(document.getElementById("studio-hero")),t=$e(document.getElementById("live-console"));$.setSongZoneVisibility(Math.max(e,t))},Te=()=>{me||(me=requestAnimationFrame(Be))};window.addEventListener("scroll",Te,{passive:!0});window.addEventListener("resize",Te,{passive:!0});$.startAutoplay();Be();
