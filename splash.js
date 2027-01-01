/* ================= 模块 1：男鬼风互动开屏 (splash.js) ================= */
(function(){
  const _TS = (window.EB_TEXTS && window.EB_TEXTS.splash) || {};
  let spAttempts = 0, spRound = 1, spNoLoveCount = 0, spPickedLoad = false, spBetrayDelCount = 0;
  let spR2Red = false;
  let spDeleted = { a:false, b:false };
  let spR2Clicks = { a:0, b:0 };
  let spRestoreClicks = 0, spForgiven = false;
  let spSnapAudio = null, spGlitchTick = null, spSliceTick = null;
  let spCrushZ = 520;
  let spXTriggered = false, spTypeTimer = null, spTypeFadeT = null, spTypeGlitchTick = null;
  let spSnapCtx = null, spSnapBuf = null, spSnapLoading = false;
  let spSnapTimers = [], spBlackFxRaf = null, spSnowLevel = 0, spSnowBurstUntil = 0;
  let spLastJoltIdx = -1, spPopTimers = [], spGhostZ = 42, spFleeCleanup = null;

  const SP_JOLT_DIRS = [
    [-28, -24], [28, -24], [-28, 24], [30, 24],
    [-36, 4], [36, -4], [-6, -30], [6, 30]
  ];

  function spPlayBgm(round){
    if(localStorage.getItem('eb_bgm') === '0') return;
    try{
      const a = document.getElementById('bgm'); if(!a) return;
      const r = round || spRound;
      const src = r >= 2 ? 'audio/bgm_splash_2.mp3' : 'audio/bgm_splash_1.mp3';
      a.loop = true;
      if(typeof ebSetAudioVol === 'function') ebSetAudioVol(a, typeof BGM_VOL !== 'undefined' ? BGM_VOL : 0.3);
      if(a._spSrc !== src || a.paused){
        if(a._spSrc !== src){
          a._spSrc = src;
          a.src = src;
          a.currentTime = 0;
        }
        const p = a.play();
        if(p && p.catch) p.catch(()=>{});
      }
    }catch(e){}
  }

  function spStopBgm(){
    try{
      const a = document.getElementById('bgm');
      if(a){ a.pause(); a._spSrc = ''; }
    }catch(e){}
  }

  function spLoadSnapBuf(){
    if(spSnapBuf || spSnapLoading) return;
    spSnapLoading = true;
    fetch('audio/sfx_snap.mp3')
      .then(r=>r.arrayBuffer())
      .then(ab=>{
        const AC = window.AudioContext || window.webkitAudioContext;
        if(!AC) return;
        if(!spSnapCtx) spSnapCtx = new AC();
        return spSnapCtx.decodeAudioData(ab.slice(0));
      })
      .then(buf=>{ if(buf) spSnapBuf = buf; spSnapLoading = false; })
      .catch(()=>{ spSnapLoading = false; });
  }

  function spPrimeSnap(){
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(AC){
        if(!spSnapCtx) spSnapCtx = new AC();
        if(spSnapCtx.state === 'suspended') spSnapCtx.resume().catch(()=>{});
        const b = spSnapCtx.createBuffer(1, 1, 22050);
        const s = spSnapCtx.createBufferSource();
        s.buffer = b; s.connect(spSnapCtx.destination);
        if(s.start) s.start(0);
      }
      spLoadSnapBuf();
    }catch(e){}
  }

  function spPlaySnap(){
    try{
      const bgmA = document.getElementById('bgm');
      if(bgmA && !bgmA.paused && typeof ebSetAudioVol === 'function'){
        const prevV = bgmA.volume;
        ebSetAudioVol(bgmA, Math.max(0.04, prevV * 0.25));
        setTimeout(()=>{ if(bgmA && !bgmA.paused) ebSetAudioVol(bgmA, BGM_VOL); }, 480);
      }
      if(spSnapCtx && spSnapBuf){
        if(spSnapCtx.state === 'suspended') spSnapCtx.resume().catch(()=>{});
        const src = spSnapCtx.createBufferSource();
        const gain = spSnapCtx.createGain();
        src.buffer = spSnapBuf;
        gain.gain.value = 0.96;
        src.connect(gain);
        gain.connect(spSnapCtx.destination);
        src.start(0);
        return;
      }
      if(!spSnapAudio) spSnapAudio = new Audio('audio/sfx_snap.mp3');
      spSnapAudio.muted = false;
      spSnapAudio.volume = 0.92;
      spSnapAudio.currentTime = 0;
      spSnapAudio.play().catch(()=>{});
    }catch(e){}
  }

  function spStopFxLoops(){
    clearInterval(spGlitchTick); spGlitchTick = null;
    clearInterval(spSliceTick); spSliceTick = null;
  }

  function spTriggerRgbSnap(){
    const sp = document.getElementById('ebSplash'); if(!sp) return;
    sp.classList.remove('spRgbHit'); void sp.offsetWidth;
    sp.classList.add('spRgbHit');
    setTimeout(()=>sp.classList.remove('spRgbHit'), 240);
  }

  function spSetLoadImg(src){
    const ic = document.getElementById('spImgC');
    if(ic) ic.src = src;
  }

  function spSetLit(k){
    const sp = document.getElementById('ebSplash'); if(!sp) return;
    const spA = sp.querySelector('.spA'), spB = sp.querySelector('.spB'), spC = sp.querySelector('.spC');
    if(spA) spA.classList.remove('lit');
    if(spB) spB.classList.remove('lit');
    if(spC) spC.classList.remove('dim');
    if(k === 'a'){
      if(spA) spA.classList.add('lit');
      if(spC){ spC.classList.remove('purpleDeep','purpleCalm'); spC.classList.add('dim'); }
    }else if(k === 'b'){
      if(spB) spB.classList.add('lit');
      if(spC){ spC.classList.remove('purpleDeep','purpleCalm'); spC.classList.add('dim'); }
    }
  }

  function spWinHtml(title, msgHtml, btnsHtml){
    return '<div class="spWinBar"><div class="wt">' + title + '</div><span class="spWinX" title="无法关闭">×</span></div>'
      + '<div class="spWinBody"><div class="wm">' + msgHtml + '</div>'
      + (btnsHtml ? ('<div class="wb">' + btnsHtml + '</div>') : '')
      + '</div>';
  }

  function spClearTypeFlood(){
    clearTimeout(spTypeTimer); spTypeTimer = null;
    clearTimeout(spTypeFadeT); spTypeFadeT = null;
    clearInterval(spTypeGlitchTick); spTypeGlitchTick = null;
    const tf = document.getElementById('spTypeFlood');
    const inner = document.getElementById('spTfInner');
    if(tf) tf.classList.remove('on','fadeOut');
    if(inner) inner.innerHTML = '';
  }

  function spTriggerXFlood(){
    const sp = document.getElementById('ebSplash');
    const tf = document.getElementById('spTypeFlood');
    const inner = document.getElementById('spTfInner');
    if(!sp || !tf || !inner) return;
    spClearTypeFlood();
    spTriggerRgbSnap();
    tf.classList.remove('fadeOut');
    tf.classList.add('on');
    const phrase = _TS.xFloodPhrase || '不要离开我';
    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    const charPx = Math.max(16, Math.min(22, vw * 0.044));
    const cols = Math.max(14, Math.ceil((vw + 24) / charPx));
    const rows = Math.max(18, Math.ceil((vh + 32) / (charPx * 1.42)));
    const totalChars = Math.min(920, cols * rows);
    const glitchPool = '█▓▒░#@%';
    const glitchSpans = [];
    let idx = 0;

    spTypeGlitchTick = setInterval(()=>{
      if(!glitchSpans.length) return;
      const n = Math.min(glitchSpans.length, 3 + Math.floor(Math.random() * 5));
      for(let k = 0; k < n; k++){
        const el = glitchSpans[Math.floor(Math.random() * glitchSpans.length)];
        el.textContent = (Math.random() < 0.48)
          ? glitchPool[Math.floor(Math.random() * glitchPool.length)]
          : (el.dataset.orig || '不');
      }
    }, 115);

    function appendChunk(count){
      const frag = document.createDocumentFragment();
      let plainBuf = '';
      const flushPlain = ()=>{
        if(plainBuf){ frag.appendChild(document.createTextNode(plainBuf)); plainBuf = ''; }
      };
      for(let c = 0; c < count && idx < totalChars; c++){
        const ch = phrase[idx % phrase.length];
        idx++;
        if(Math.random() < 0.14){
          flushPlain();
          const span = document.createElement('span');
          span.className = 'spTfG';
          span.dataset.orig = ch;
          span.textContent = (Math.random() < 0.25) ? glitchPool[Math.floor(Math.random() * glitchPool.length)] : ch;
          const rOff = ()=>(Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 4));
          const rSk = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.floor(Math.random() * 8));
          span.style.cssText = '--gx1:'+rOff()+'px;--gy1:'+rOff()+'px;--gx2:'+rOff()+'px;--gy2:'+rOff()+'px;--gs:'+rSk+'deg;'
            + '--gd:'+(0.22 + Math.random()*0.38).toFixed(2)+'s;--gl:'+(Math.random()*0.42).toFixed(2)+'s;';
          frag.appendChild(span);
          glitchSpans.push(span);
        }else{
          plainBuf += ch;
        }
      }
      flushPlain();
      inner.appendChild(frag);
    }

    function step(){
      if(!sp.classList.contains('on')){ spClearTypeFlood(); return; }
      let chunk = 1, delay = 220;
      if(idx < 5){ chunk = 1; delay = 220; }
      else if(idx < 15){ chunk = 1; delay = 130; }
      else if(idx < 38){ chunk = 1; delay = 56; }
      else if(idx < 95){ chunk = 1; delay = 24; }
      else if(idx < 245){ chunk = 3; delay = 18; }
      else { chunk = 12; delay = 16; }

      appendChunk(chunk);
      if(idx === 5) delay = 300;
      if(idx >= totalChars){
        const isRed = sp.classList.contains('r2RedMode') || spRound >= 2;
        let curLv = 1;
        for(let lv = 5; lv >= 1; lv--){ if(sp.classList.contains('g' + lv)){ curLv = lv; break; } }
        const nextLv = Math.min(5, curLv + 1);
        sp.classList.remove('g1','g2','g3','g4','g5');
        sp.classList.add('g' + nextLv);
        if(spRound >= 2 && !sp.classList.contains('sev5')){
          sp.classList.add('sev' + Math.min(5, Math.max(3, nextLv)));
        }
        spFillGlitch(nextLv, isRed);
        const gl = document.getElementById('spGlitchLayer');
        if(gl) spSpawnGlitchClusters(gl, 8, isRed, 15);
        spSetLoadImg('sprites/c_glitch4.webp');

        spTypeFadeT = setTimeout(()=>{
          tf.classList.add('fadeOut');
          spTypeFadeT = setTimeout(()=>{ spClearTypeFlood(); }, 1250);
        }, 480);
        return;
      }
      spTypeTimer = setTimeout(step, delay);
    }
    step();
  }

  function spBindUnclosableX(box){
    if(!box) return;
    const x = box.querySelector('.spWinX');
    if(x){
      x.onclick = e=>{
        e.stopPropagation();
        if(!spXTriggered){
          spXTriggered = true;
          spTriggerXFlood();
          return;
        }
        box.classList.remove('spShakeOnce'); void box.offsetWidth; box.classList.add('spShakeOnce');
      };
    }
  }

  function spMakeGlitchSvg(w, h, isRedMix){
    const pal = isRedMix
      ? ['#7f1d1d','#881337','#9f1239','#581c87','#4c1d95','#6b21a8']
      : ['#3b1d7a','#4c1d95','#312e81','#1e3a8a','#5b21b6','#334155'];
    const rows = Math.max(6, Math.floor(h / 2.6));
    let rects = '';
    for(let r=0; r<rows; r++){
      const y = (r * (h / rows)).toFixed(1);
      const rh = (1.0 + Math.random()*2.4).toFixed(1);
      const segs = 1 + Math.floor(Math.random()*4);
      for(let s=0; s<segs; s++){
        const centerBias = 1 - Math.abs((r / rows) - 0.5) * 1.45;
        const maxSpan = w * Math.max(0.20, centerBias + 0.36);
        const rw = Math.max(3, Math.round(3 + Math.random() * maxSpan * 0.64));
        const rx = Math.max(0, Math.min(w - rw, Math.round((w - maxSpan)/2 + Math.random() * Math.max(4, maxSpan - rw))));
        const col = pal[Math.floor(Math.random()*pal.length)];
        const op = (0.24 + Math.random()*0.42).toFixed(2);
        rects += '<rect x="'+rx+'" y="'+y+'" width="'+rw+'" height="'+rh+'" fill="'+col+'" fill-opacity="'+op+'"/>';
      }
      if(Math.random() < 0.58){
        const px = Math.round(Math.random()*Math.max(4, w - 4));
        const pw = Math.round(2 + Math.random()*6);
        const col2 = pal[Math.floor(Math.random()*pal.length)];
        rects += '<rect x="'+px+'" y="'+y+'" width="'+pw+'" height="1.5" fill="'+col2+'" fill-opacity="0.62"/>';
      }
    }
    return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">' + rects + '</svg>';
  }

  function spProtectLoadFace(){
    const wl = document.getElementById('spWarnLayer');
    if(!wl) return true;
    if(wl.querySelector('#spLoveMsg')) return true;
    return !wl.querySelector('.spWarnBox');
  }

  function spHitsLoadFacePx(x, y, w, h, vw, vh){
    const fx1 = vw * 0.32, fx2 = vw * 0.68;
    const fy1 = vh * 0.13, fy2 = vh * 0.36;
    return (x < fx2) && ((x + w) > fx1) && (y < fy2) && ((y + h) > fy1);
  }

  function spSpawnGlitchClusters(container, count, isRedMix, zBase){
    if(!container) return;
    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    const guardFace = spProtectLoadFace();
    for(let i=0; i<count; i++){
      const el = document.createElement('div');
      el.className = 'spGlitchCluster';
      const kind = Math.random();
      let cw, ch;
      if(kind < 0.28){ cw = Math.round(38 + Math.random()*48); ch = Math.round(10 + Math.random()*18); }
      else if(kind < 0.60){ cw = Math.round(105 + Math.random()*165); ch = Math.round(10 + Math.random()*20); }
      else if(kind < 0.85){ cw = Math.round(72 + Math.random()*82); ch = Math.round(28 + Math.random()*36); }
      else { cw = Math.round(150 + Math.random()*130); ch = Math.round(34 + Math.random()*42); }
      let lx = 0, ty = 0;
      for(let t = 0; t < 26; t++){
        lx = Math.round(-cw * 0.52 + Math.random() * (vw + cw * 0.06));
        ty = Math.round(-ch * 0.35 + Math.random() * (vh - ch * 0.15));
        if(!guardFace || !spHitsLoadFacePx(lx, ty, cw, ch, vw, vh)) break;
      }
      const cdur = (0.65 + Math.random()*1.25).toFixed(2) + 's';
      const cdel = (Math.random()*0.95).toFixed(2) + 's';
      const rShift = ()=>(Math.random()<0.5?-1:1)*Math.round(3 + Math.random()*9);
      el.style.cssText = 'left:'+lx+'px;top:'+ty+'px;width:'+cw+'px;height:'+ch+'px;z-index:'+(zBase || 14)+';'
        + '--cdur:'+cdur+';--cdel:'+cdel+';--cop:'+(0.58+Math.random()*0.30).toFixed(2)+';'
        + '--cx1:'+rShift()+'px;--cy1:'+(Math.random()<0.5?-1:1)+'px;--cx2:'+rShift()+'px;--cy2:'+(Math.random()<0.5?1:-1)+'px;--cx3:'+rShift()+'px;'
        + '--cglow:'+(isRedMix ? 'rgba(155,18,44,.38)' : 'rgba(88,42,168,.34)')+';';
      el.innerHTML = spMakeGlitchSvg(cw, ch, isRedMix);
      container.appendChild(el);
    }
  }

  function spFillGlitch(level, isRedMix, mildMode, appendMode){
    const gl = document.getElementById('spGlitchLayer'); if(!gl) return;
    if(!appendMode){
      spStopFxLoops();
      gl.innerHTML = '';
    }
    if(level <= 0) return;
    const toksPur = ['0x4C4F4144','ERR::LOVE_LOCK', ebHerName() || '只看着我','为什么不选我','CHAPTER_01','MEMORY_LEAK','ACCESS_DENIED','不要走','我爱你','NULL_PTR','[OVERRIDE]'];
    const toksRed = ['ERR::DELETE_DATA','为什么不选我','不要离开我','爱我吧','FATAL_OVERRIDE','PURGE_ENTITY','求求你','NULL_ENTITY','只看着我','[ERASED]','我爱你','选我'];
    const cntMap = mildMode ? [0, 5, 9, 13, 18, 22] : [0, 9, 16, 24, 34, 46];
    const cnt = appendMode ? (mildMode ? 4 : 12) : (cntMap[Math.min(5, level)] || (mildMode ? 12 : 24));
    const nodes = [];
    for(let i=0; i<cnt; i++){
      const s = document.createElement('div');
      const isRedTok = isRedMix && (i % 2 === 0);
      const pool = isRedTok ? toksRed : toksPur;
      const orig = pool[Math.floor(Math.random()*pool.length)];
      s.className = 'spGlitchTxt ' + (isRedTok ? 'redTok' : 'purTok');
      s.textContent = orig;
      s.dataset.orig = orig;
      const fsz = Math.round(10 + Math.random()*(level >= 4 ? 12 : 8));
      const guardFace = spProtectLoadFace();
      const vw0 = window.innerWidth || 390, vh0 = window.innerHeight || 844;
      const estW = Math.min(vw0 * 0.42, orig.length * fsz * 0.78);
      let lx = 4, ty = 74;
      const zone = i % 4;
      for(let tries = 0; tries < 22; tries++){
        if(zone === 0){ lx = Math.round(1 + Math.random()*22); ty = Math.round(6 + Math.random()*84); }
        else if(zone === 1){ lx = Math.round(66 + Math.random()*26); ty = Math.round(6 + Math.random()*84); }
        else if(zone === 2){ lx = Math.round(6 + Math.random()*74); ty = Math.round(2 + Math.random()*10); }
        else { lx = Math.round(6 + Math.random()*74); ty = Math.round(40 + Math.random()*50); }
        if(!guardFace || !spHitsLoadFacePx(vw0 * lx / 100, vh0 * ty / 100, estW, fsz * 1.4, vw0, vh0)) break;
      }
      s.style.left = lx + '%';
      s.style.top = ty + '%';
      s.style.fontSize = fsz + 'px';
      s.style.animationDelay = (Math.random()*1.4).toFixed(2) + 's';
      gl.appendChild(s);
      nodes.push(s);
    }
    const blocks = '█▓▒░';
    if(!appendMode) spGlitchTick = setInterval(()=>{
      if(!nodes.length) return;
      const pickN = Math.min(nodes.length, Math.max(2, level + 1));
      for(let k=0; k<pickN; k++){
        const el = nodes[Math.floor(Math.random()*nodes.length)];
        const orig = el.dataset.orig || '';
        if(!orig) continue;
        if(Math.random() < 0.55){
          const pos = Math.floor(Math.random()*orig.length);
          el.textContent = orig.slice(0, pos) + blocks[Math.floor(Math.random()*blocks.length)] + orig.slice(pos + 1);
        }else{
          el.textContent = orig;
        }
      }
    }, Math.max(120, 320 - level * 35));

    if(mildMode){
      spSpawnGlitchClusters(gl, appendMode ? 3 : Math.max(2, level * 2), isRedMix, 14);
    }else if(appendMode){
      spSpawnGlitchClusters(gl, 8, isRedMix, 14);
    }else if(spRound >= 2){
      spSpawnGlitchClusters(gl, isRedMix ? Math.min(28, 12 + level * 3) : 13, isRedMix, 14);
    }else if(level >= 2){
      spSpawnGlitchClusters(gl, level * 3, false, 14);
    }

    if(isRedMix && (!appendMode || !spSliceTick)){
      spSliceTick = setInterval(()=>{
        const sp = document.getElementById('ebSplash');
        if(!sp || !sp.classList.contains('on')) return;
        const pieces = Math.min(3, Math.max(1, Math.floor(level / 2)));
        for(let p=0; p<pieces; p++){
          const sl = document.createElement('div');
          sl.className = 'spSlice';
          const w = Math.round(64 + Math.random()*110);
          const h = Math.round(10 + Math.random()*14);
          const svw = window.innerWidth || 390, svh = window.innerHeight || 844;
          const guardFaceSl = spProtectLoadFace();
          let slx = 4, sly = 72;
          for(let t = 0; t < 18; t++){
            slx = Math.round(-w * 0.35 + Math.random() * (svw - w * 0.3));
            sly = Math.round(16 + Math.random() * Math.max(40, svh - h - 72));
            if(!guardFaceSl || !spHitsLoadFacePx(slx, sly, w, h, svw, svh)) break;
          }
          sl.style.width = w + 'px';
          sl.style.height = h + 'px';
          sl.style.left = slx + 'px';
          sl.style.top = sly + 'px';
          sl.style.setProperty('--sx', ((Math.random()<0.5?-1:1)*Math.round(5+Math.random()*12)) + 'px');
          sl.innerHTML = spMakeGlitchSvg(w, h, true);
          gl.appendChild(sl);
          setTimeout(()=>sl.remove(), 150);
        }
      }, Math.max(200, 520 - level * 55));
    }
  }

  function spSetModalTop(box, onTop){
    if(!box) return;
    box.classList.toggle('onTop', !!onTop);
    box.classList.toggle('underCover', !onTop);
  }

  function spTriggerModalJolt(box){
    if(!box) return;
    let idx = Math.floor(Math.random() * SP_JOLT_DIRS.length);
    if(idx === spLastJoltIdx) idx = (idx + 1 + Math.floor(Math.random() * (SP_JOLT_DIRS.length - 1))) % SP_JOLT_DIRS.length;
    spLastJoltIdx = idx;
    const [dx, dy] = SP_JOLT_DIRS[idx];
    box.style.setProperty('--jx', dx + 'px');
    box.style.setProperty('--jy', dy + 'px');
    box.style.setProperty('--jx2', Math.round(dx * 0.35) + 'px');
    box.style.setProperty('--jy2', Math.round(dy * 0.35) + 'px');
    box.classList.remove('spGlitchJolt');
    void box.offsetWidth;
    box.classList.add('spGlitchJolt');
  }

  function spClearLoadFaceGlitch(){
    const gl = document.getElementById('spGlitchLayer');
    if(!gl) return;
    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    Array.from(gl.children).forEach(el=>{
      const r = el.getBoundingClientRect();
      if(r.width > 0 && r.height > 0 && spHitsLoadFacePx(r.left, r.top, r.width, r.height, vw, vh)){
        el.remove();
      }
    });
  }

  function spClearPopTimers(){
    spPopTimers.forEach(t=>clearTimeout(t));
    spPopTimers = [];
  }

  function openSplash(force, roundNum){
    const el = document.getElementById('ebSplash'); if(!el) return;
    if(!force && sessionStorage.getItem('eb_splash_done') === '1') return;
    spRound = roundNum || 1;
    spR2Red = false;
    spAttempts = 0;
    spNoLoveCount = 0;
    spPickedLoad = false;
    spBetrayDelCount = 0;
    spDeleted = { a:false, b:false };
    spR2Clicks = { a:0, b:0 };
    spRestoreClicks = 0;
    spForgiven = false;
    spCrushZ = 520;
    spXTriggered = false;
    spClearTypeFlood();
    if(spFleeCleanup){ spFleeCleanup(); spFleeCleanup = null; }
    spClearPopTimers();
    spStopFxLoops();
    const wl = document.getElementById('spWarnLayer'); if(wl) wl.innerHTML = '';
    el.querySelectorAll('.spLoveColOverlay').forEach(o=>o.remove());
    const ia = document.getElementById('spImgA'), ic = document.getElementById('spImgC'), ib = document.getElementById('spImgB');
    if(ia) ia.src = 'sprites/a_normal.webp';
    spSetLoadImg(spRound >= 2 ? 'sprites/c_closed.webp' : 'sprites/c_normal.webp');
    if(ib) ib.src = 'sprites/b_normal.webp';
    el.classList.remove('g1','g2','g3','g4','g5','r2','r2RedMode','glitch','sev2','sev3','sev4','sev5','spRgbHit','spShakeMild');
    el.querySelectorAll('.spChar').forEach(c=>c.classList.remove('lit','dim','cold','purpleDeep','purpleCalm','spDeleting','spGone','spRestoring'));
    el.querySelectorAll('.spBtn').forEach(b=>b.classList.remove('spGone'));
    const sub = document.getElementById('spSub');
    if(spRound >= 2){
      el.classList.add('r2','g2','sev2');
      const spC = el.querySelector('.spC'); if(spC) spC.classList.add('purpleDeep');
      if(sub) sub.textContent = ebTpl(_TS.subR2 || '');
      spFillGlitch(2, false);
    }else{
      if(sub) sub.textContent = _TS.subR1 || '';
      spFillGlitch(0, false);
    }
    el.classList.add('on');
    spPlayBgm(spRound);
  }

  function finishSplash(k){
    sessionStorage.setItem('eb_splash_done', '1');
    if(spFleeCleanup){ spFleeCleanup(); spFleeCleanup = null; }
    spClearTypeFlood();
    spStopFxLoops();
    spStopBgm();
    const el = document.getElementById('ebSplash');
    if(el){
      el.querySelectorAll('.spLoveColOverlay').forEach(o=>o.remove());
      el.classList.remove('on','g1','g2','g3','g4','g5','r2','r2RedMode','sev2','sev3','sev4','sev5','spRgbHit','spShakeMild');
    }
    document.body.classList.remove('soloHome');
    const ci = CHARS.findIndex(c=>c.key===k);
    if(ci >= 0){
      S.cur = ci;
      applyTheme(); applyBg(); updHud(); render(); save();
    }
    if(typeof updateLocPill === 'function') updateLocPill();
    if(typeof bgmKick === 'function'){ bgmArmed = false; bgmKick(); }
    if(typeof checkAutoReturnReact === 'function') setTimeout(checkAutoReturnReact, 800);
  }

  function spStopBlackFx(){
    if(spBlackFxRaf){ cancelAnimationFrame(spBlackFxRaf); spBlackFxRaf = null; }
    spSnowLevel = 0;
    spSnowBurstUntil = 0;
    ['sbRainCanvas','sbSnowCanvas'].forEach(id=>{
      const cv = document.getElementById(id);
      if(cv){ const ctx = cv.getContext('2d'); if(ctx) ctx.clearRect(0, 0, cv.width, cv.height); }
    });
  }

  function spClearSnapTimers(){
    spSnapTimers.forEach(t=>clearTimeout(t));
    spSnapTimers = [];
    spStopBlackFx();
  }

  function spStartBlackFx(){
    spStopBlackFx();
    const rainCv = document.getElementById('sbRainCanvas');
    const snowCv = document.getElementById('sbSnowCanvas');
    if(!rainCv || !snowCv) return;

    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    rainCv.width = vw; rainCv.height = vh;
    const sw = Math.max(160, Math.round(vw / 2)), sh = Math.max(240, Math.round(vh / 2));
    snowCv.width = sw; snowCv.height = sh;

    const rCtx = rainCv.getContext('2d');
    const sCtx = snowCv.getContext('2d');
    const fontSize = 13, colStep = 11;
    const cols = Math.max(24, Math.ceil(vw / colStep));
    const drops = Array.from({length: cols}, ()=> Math.floor(Math.random() * (vh / fontSize)));
    const rainChars = '01011001アイウエオカキクケコサシスセソタチツテト█▓▒░#@%$?!:;+=-';
    rCtx.clearRect(0, 0, vw, vh);

    function drawSnowPatch(cx, cy, pw, ph, density, redBias){
      const rows = Math.max(2, Math.floor(ph / 2));
      for(let ry = 0; ry < rows; ry++){
        const y = Math.floor(cy - ph / 2 + ry * 2);
        if(y < 0 || y >= sh) continue;
        const rowSpan = pw * (0.42 + Math.random() * 0.72);
        const xStart = Math.floor(cx - rowSpan / 2 + (Math.random() - 0.5) * (pw * 0.28));
        const xEnd = Math.min(sw, Math.floor(xStart + rowSpan));
        for(let x = Math.max(0, xStart); x < xEnd; x += 2){
          if(Math.random() > density) continue;
          const r = Math.random();
          if(r < redBias){
            const rr = 95 + Math.floor(Math.random() * 90);
            sCtx.fillStyle = 'rgba(' + rr + ',10,22,' + (0.34 + Math.random() * 0.42).toFixed(2) + ')';
          }else if(r < redBias + 0.50){
            const g = 55 + Math.floor(Math.random() * 88);
            sCtx.fillStyle = 'rgba(' + g + ',' + Math.floor(g*0.86) + ',' + Math.floor(g*0.88) + ',' + (0.28 + Math.random() * 0.36).toFixed(2) + ')';
          }else{
            sCtx.fillStyle = 'rgba(0,0,0,' + (0.62 + Math.random() * 0.32).toFixed(2) + ')';
          }
          sCtx.fillRect(x, y, 2, 2);
        }
      }
    }

    let lastRainTs = 0, lastSnowTs = 0;
    function loop(ts){
      const blk = document.getElementById('spBlackout');
      if(!blk || !blk.classList.contains('on')){ spStopBlackFx(); return; }

      if(ts - lastRainTs > 44){
        lastRainTs = ts;
        rCtx.globalCompositeOperation = 'destination-out';
        rCtx.fillStyle = 'rgba(0,0,0,0.085)';
        rCtx.fillRect(0, 0, vw, vh);
        rCtx.globalCompositeOperation = 'source-over';
        rCtx.font = '600 ' + fontSize + 'px ui-monospace,"SF Mono",Menlo,monospace';
        for(let i = 0; i < cols; i++){
          const ch = rainChars[Math.floor(Math.random() * rainChars.length)];
          const x = i * colStep, y = drops[i] * fontSize;
          if(drops[i] > 1){
            const prevCh = rainChars[Math.floor(Math.random() * rainChars.length)];
            rCtx.fillStyle = Math.random() < 0.5 ? 'rgba(155,16,32,0.58)' : 'rgba(118,10,24,0.48)';
            rCtx.fillText(prevCh, x, (drops[i] - 1) * fontSize);
          }
          rCtx.fillStyle = Math.random() < 0.35 ? 'rgba(232,42,64,0.82)' : 'rgba(198,26,46,0.72)';
          rCtx.fillText(ch, x, y);
          if(Math.random() < 0.18){
            const ry = Math.floor(Math.random() * (vh / fontSize)) * fontSize;
            rCtx.fillStyle = 'rgba(176,22,40,0.46)';
            rCtx.fillText(rainChars[Math.floor(Math.random() * rainChars.length)], x, ry);
          }
          if(y > vh && Math.random() > 0.955) drops[i] = 0;
          else drops[i]++;
        }
      }

      if(ts - lastSnowTs > 48){
        lastSnowTs = ts;
        sCtx.clearRect(0, 0, sw, sh);
        const isBurst = ts < spSnowBurstUntil, lv = spSnowLevel;
        const scatterCnt = lv === 0 ? 4 : (lv === 1 ? 6 : (lv === 2 ? 12 : (lv === 3 ? 19 : (isBurst ? 34 : 24))));
        const scatterDensity = lv === 0 ? 0.24 : (lv === 1 ? 0.34 : (lv === 2 ? 0.46 : (lv === 3 ? 0.58 : (isBurst ? 0.78 : 0.64))));
        for(let i = 0; i < scatterCnt; i++){
          drawSnowPatch(Math.random() * sw, Math.random() * sh, (lv >= 3 ? 18 : 10) + Math.random() * (lv * 14 + 14), (lv >= 3 ? 6 : 4) + Math.random() * (lv * 5 + 6), scatterDensity, 0.36);
        }
        if(lv >= 1){
          const cEl = document.getElementById('sbCenterLine');
          const rect = cEl ? cEl.getBoundingClientRect() : null;
          const tcx = sw / 2, tcy = sh / 2;
          const tw = rect && rect.width > 10 ? Math.min(sw * 0.86, rect.width / 2) : sw * 0.62;
          const th = rect && rect.height > 10 ? Math.min(sh * 0.26, rect.height / 2) : sh * 0.12;
          const textPatches = lv === 1 ? 3 : (lv === 2 ? 6 : (lv === 3 ? 11 : (isBurst ? 18 : 13)));
          const textDens = lv === 1 ? 0.42 : (lv === 2 ? 0.54 : (lv === 3 ? 0.66 : (isBurst ? 0.84 : 0.68)));
          for(let j = 0; j < textPatches; j++){
            const spreadX = (Math.random() - 0.5) * tw * (lv === 1 ? 0.92 : 0.82);
            const spreadY = lv === 1
              ? (Math.random() < 0.5 ? -1 : 1) * (th * 0.44 + Math.random() * 4)
              : (Math.random() - 0.5) * th * 0.96;
            drawSnowPatch(tcx + spreadX, tcy + spreadY, 10 + Math.random() * (lv * 10 + 8), 4 + Math.random() * (lv * 3.2 + 3), textDens, 0.42);
          }
        }
        if(lv >= 3 || isBurst){
          const bands = isBurst ? 3 : (lv === 4 ? 2 : (Math.random() < 0.65 ? 1 : 0));
          for(let b = 0; b < bands; b++){
            drawSnowPatch(sw * Math.random(), Math.random() * sh, sw * (0.45 + Math.random() * 0.55), 3 + Math.random() * 4, isBurst ? 0.72 : 0.52, 0.34);
          }
        }
      }
      spBlackFxRaf = requestAnimationFrame(loop);
    }
    spBlackFxRaf = requestAnimationFrame(loop);
  }

  function spTriggerSnapReset(){
    spClearSnapTimers();
    spPrimeSnap();
    const blk = document.getElementById('spBlackout');
    const wall = document.getElementById('sbWallLayer');
    const center = document.getElementById('sbCenterLine');
    if(!blk || !wall) return;

    blk.classList.remove('on','slamHit');
    wall.innerHTML = '';
    wall.className = 'sbWallLayer';
    if(center){ center.textContent = ''; center.className = 'sbCenterLine'; }

    blk.classList.add('on');
    spSnowLevel = 0;
    spStartBlackFx();

    const phrases = _TS.snapWallPhrases || ['我爱你'];
    const bigWords = new Set(['我爱你','别离开我我会死','为什么这么对我…','不应该只有我吗？','你是我的','你只能爱我','不要…..']);

    const rows = 46, cols = 13, slots = [];
    for(let r = 0; r < rows; r++){
      for(let c = 0; c < cols; c++){
        slots.push({
          x: -22 + (c / (cols - 1)) * 110 + (Math.random() - 0.5) * 10,
          y: -5 + (r / (rows - 1)) * 104 + (Math.random() - 0.5) * 3.0
        });
      }
    }
    for(let i = slots.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = slots[i]; slots[i] = slots[j]; slots[j] = tmp;
    }

    let zIdx = 1;
    function stampOne(slot, forcedText){
      const text = forcedText || phrases[Math.floor(Math.random() * phrases.length)];
      const el = document.createElement('div');
      const lvRoll = Math.random();
      const lvCls = lvRoll < 0.30 ? 'lv1' : (lvRoll < 0.68 ? 'lv2' : 'lv3');
      el.className = 'sbStackWord ' + lvCls;
      el.textContent = text;
      const isBig = bigWords.has(text) && Math.random() < 0.62;
      const fsz = isBig ? Math.round(40 + Math.random() * 26) : Math.round(20 + Math.random() * 18);
      const wop = lvCls === 'lv1' ? (0.62 + Math.random() * 0.24).toFixed(2) : (0.86 + Math.random() * 0.13).toFixed(2);
      zIdx++;
      el.style.cssText = 'left:' + slot.x.toFixed(1) + '%;top:' + slot.y.toFixed(1) + '%;font-size:' + fsz + 'px;z-index:' + zIdx + ';--wop:' + wop + ';';
      wall.appendChild(el);
    }

    let tAcc = 30, iSlot = 0;
    while(iSlot < slots.length){
      if(iSlot < 5){ const s0 = slots[iSlot++]; tAcc += 160; spSnapTimers.push(setTimeout(()=>stampOne(s0), tAcc)); }
      else if(iSlot < 18){ const s0 = slots[iSlot++]; tAcc += 42; spSnapTimers.push(setTimeout(()=>stampOne(s0), tAcc)); }
      else if(iSlot < 56){ const batch = slots.slice(iSlot, iSlot + 3); iSlot += 3; tAcc += 20; spSnapTimers.push(setTimeout(()=>batch.forEach(s=>stampOne(s)), tAcc)); }
      else { const batch = slots.slice(iSlot, iSlot + 12); iSlot += 12; tAcc += 15; spSnapTimers.push(setTimeout(()=>batch.forEach(s=>stampOne(s)), tAcc)); }
    }

    const cSeq = (_TS.snapCenterSeq && _TS.snapCenterSeq.length >= 4)
      ? _TS.snapCenterSeq
      : ['那我呢？', '我也快碎掉了。', '你看不见吗？', '我不许。'];
    const seq = [
      { t: 3120, text: cSeq[0], lv: 1, cls: 'lv1In' },
      { t: 3720, text: cSeq[1], lv: 2, cls: 'lv2In' },
      { t: 4380, text: cSeq[2], lv: 3, cls: 'lv3In' }
    ];
    seq.forEach(item=>{
      spSnapTimers.push(setTimeout(()=>{
        wall.classList.add('dim');
        spSnowLevel = item.lv;
        spSnowBurstUntil = performance.now() + 90;
        for(let k = 0; k < 5; k++){
          stampOne({ x: -14 + Math.random() * 96, y: 1 + Math.random() * 92 }, k === 0 ? '我爱你我爱你我爱你…' : '我爱你');
        }
        if(center){
          center.className = 'sbCenterLine';
          void center.offsetWidth;
          center.textContent = item.text;
          center.classList.add(item.cls);
        }
      }, item.t));
    });

    spSnapTimers.push(setTimeout(()=>{
      spPlaySnap();
      wall.classList.remove('dim');
      wall.classList.add('deepDim');
      spSnowLevel = 4;
      spSnowBurstUntil = performance.now() + 150;
      if(center){
        center.className = 'sbCenterLine';
        void center.offsetWidth;
        center.textContent = cSeq[3];
        center.classList.add('slam');
      }
      blk.classList.remove('slamHit'); void blk.offsetWidth;
      blk.classList.add('slamHit');
    }, 5080));

    spSnapTimers.push(setTimeout(()=>{
      spStopBlackFx();
      blk.classList.remove('on','slamHit');
      wall.innerHTML = '';
      wall.className = 'sbWallLayer';
      if(center){ center.textContent = ''; center.className = 'sbCenterLine'; }
      openSplash(true, 2);
    }, 6300));
  }

  function showLoadConfirmModal(){
    const sp = document.getElementById('ebSplash'), wl = document.getElementById('spWarnLayer');
    if(!sp || !wl) return;
    spClearPopTimers();
    spNoLoveCount = 0;
    spPickedLoad = true;

    let prevLv = 0;
    for(let lv = 5; lv >= 1; lv--){ if(sp.classList.contains('g' + lv)){ prevLv = lv; break; } }
    const gl = document.getElementById('spGlitchLayer');
    const hasExistingGlitch = !!(gl && gl.children.length > 0);
    const hadOther = (spRound >= 2) || (spAttempts > 0) || (prevLv > 0) || (spBetrayDelCount > 0) || hasExistingGlitch;
    const keepRed = (spBetrayDelCount > 0) || ((spRound >= 2) && (spR2Red || sp.classList.contains('r2RedMode')));
    let curLoadLv = hadOther ? Math.max(1, prevLv || 2) : 0;

    spSetLit('c');
    sp.classList.remove('g1','g2','g3','g4','g5','r2','r2RedMode','glitch','sev2','sev3','sev4','sev5','spShakeMild');
    const ic = document.getElementById('spImgC'), spC = sp.querySelector('.spC');
    if(spC){ spC.classList.remove('cold','purpleDeep','dim'); spC.classList.add('purpleCalm'); }
    spSetLoadImg('sprites/c_blush_smile.webp');
    wl.innerHTML = '';

    const initMsg = spForgiven ? ebTpl(_TS.loadConfirmForgiven || '……你没有选他们？真的留下来陪我了，{her}？') : '我爱你。';
    const yesText = spForgiven ? (_TS.loadConfirmForgivenBtn || '只选你') : '我也爱你';

    const box = document.createElement('div');
    box.className = 'spWarnBox spMainModal onTop';
    box.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%)';
    box.innerHTML = spWinHtml(
      'LOAD · ADMIN',
      '<span id="spLoveMsg" style="font-size:15.5px">' + initMsg + '</span>',
      '<button type="button" class="force" id="spNoLove">我不爱你</button><button type="button" class="pri" id="spYesLove">' + yesText + '</button>'
    );
    wl.appendChild(box);
    spBindUnclosableX(box);
    if(hadOther) spTriggerModalJolt(box);

    let loadGlitchInit = hasExistingGlitch;
    function applyLoadGlitch(lv, isAppend){
      sp.classList.remove('g1','g2','g3','g4','g5','r2','r2RedMode','spShakeMild');
      if(lv <= 0){ loadGlitchInit = false; spFillGlitch(0, false, true, false); return; }
      const clamped = Math.min(4, lv);
      if(spRound >= 2 || keepRed) sp.classList.add('r2');
      if(keepRed) sp.classList.add('r2RedMode');
      sp.classList.add('g' + clamped, 'spShakeMild');
      if(!isAppend && hasExistingGlitch){ spClearLoadFaceGlitch(); loadGlitchInit = true; return; }
      const doAppend = !!(isAppend && loadGlitchInit);
      loadGlitchInit = true;
      spFillGlitch(clamped, keepRed, true, doAppend);
      spClearLoadFaceGlitch();
    }
    applyLoadGlitch(curLoadLv, false);

    function spShowLoveColumnHijack(){
      if(spFleeCleanup){ spFleeCleanup(); spFleeCleanup = null; }
      const isRed = sp.classList.contains('r2RedMode');
      // Whole-screen glitch cut first, then snap the dead-still column in
      sp.classList.remove('glitch'); void sp.offsetWidth;
      sp.classList.add('glitch');
      spTriggerRgbSnap();
      const gl = document.getElementById('spGlitchLayer');
      if(gl) spSpawnGlitchClusters(gl, 10, isRed, 15);
      sp.querySelectorAll('.spLoveColOverlay').forEach(o=>o.remove());

      const overlay = document.createElement('div');
      overlay.className = 'spLoveColOverlay';

      // 1. Snow / static noise canvas matched to purple or red mode
      const snowCv = document.createElement('canvas');
      snowCv.className = 'spLoveColSnow';
      overlay.appendChild(snowCv);

      // 2. Glitch clusters & flickering text tokens around the screen
      const fxLayer = document.createElement('div');
      fxLayer.className = 'spLoveColGlitch';
      overlay.appendChild(fxLayer);

      const labels = (_TS.loveColumnBtns && _TS.loveColumnBtns.length) ? _TS.loveColumnBtns : Array(12).fill('我也爱你');
      labels.forEach(lbl=>{
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'spLoveColBtn';
        b.textContent = lbl;
        b.onclick = ()=>finishSplash('c');
        overlay.appendChild(b);
      });

      function startColFx(){
        const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
        const sw = Math.max(160, Math.round(vw / 2)), sh = Math.max(240, Math.round(vh / 2));
        snowCv.width = sw; snowCv.height = sh;
        const sCtx = snowCv.getContext('2d');

        // Spawn color-matched SVG glitch clusters
        spSpawnGlitchClusters(fxLayer, 16, isRed, 1);

        // Spawn subtle flickering glitch tokens
        const toks = isRed
          ? ['ERR::LOVE_LOCK','我爱你','只看着我','[OVERRIDE]','不要离开我','0x4C4F4144','你是我的','爱我吧']
          : ['0x4C4F4144','ERR::LOVE_LOCK','我爱你','只看着我','[OVERRIDE]','NULL_PTR','你是我的','CHAPTER_01'];
        for(let i = 0; i < 14; i++){
          const t = document.createElement('div');
          t.className = 'spGlitchTxt ' + (isRed ? 'redTok' : 'purTok');
          t.textContent = toks[i % toks.length];
          const side = i % 2 === 0 ? (2 + Math.random() * 20) : (72 + Math.random() * 22);
          t.style.left = side.toFixed(1) + '%';
          t.style.top = (4 + Math.random() * 90).toFixed(1) + '%';
          t.style.fontSize = Math.round(10 + Math.random() * 6) + 'px';
          t.style.animationDelay = (Math.random() * 1.4).toFixed(2) + 's';
          fxLayer.appendChild(t);
        }

        function drawPatch(cx, cy, pw, ph, density){
          const rows = Math.max(2, Math.floor(ph / 2));
          for(let ry = 0; ry < rows; ry++){
            const y = Math.floor(cy - ph / 2 + ry * 2);
            if(y < 0 || y >= sh) continue;
            const rowSpan = pw * (0.45 + Math.random() * 0.7);
            const xStart = Math.floor(cx - rowSpan / 2 + (Math.random() - 0.5) * (pw * 0.25));
            const xEnd = Math.min(sw, Math.floor(xStart + rowSpan));
            for(let x = Math.max(0, xStart); x < xEnd; x += 2){
              if(Math.random() > density) continue;
              const r = Math.random();
              if(r < 0.52){
                if(isRed){
                  const rr = 140 + Math.floor(Math.random() * 95);
                  sCtx.fillStyle = 'rgba(' + rr + ',18,44,' + (0.28 + Math.random() * 0.42).toFixed(2) + ')';
                }else{
                  const rb = 145 + Math.floor(Math.random() * 95);
                  sCtx.fillStyle = 'rgba(' + Math.floor(rb * 0.62) + ',' + Math.floor(rb * 0.34) + ',' + rb + ',' + (0.26 + Math.random() * 0.40).toFixed(2) + ')';
                }
              }else if(r < 0.82){
                const g = 70 + Math.floor(Math.random() * 85);
                sCtx.fillStyle = isRed
                  ? 'rgba(' + g + ',' + Math.floor(g * 0.62) + ',' + Math.floor(g * 0.68) + ',' + (0.18 + Math.random() * 0.26).toFixed(2) + ')'
                  : 'rgba(' + Math.floor(g * 0.82) + ',' + Math.floor(g * 0.72) + ',' + g + ',' + (0.18 + Math.random() * 0.26).toFixed(2) + ')';
              }else{
                sCtx.fillStyle = 'rgba(0,0,0,' + (0.45 + Math.random() * 0.35).toFixed(2) + ')';
              }
              sCtx.fillRect(x, y, 2, 2);
            }
          }
        }

        let lastTs = 0;
        function loop(ts){
          if(!overlay.isConnected || !sp.classList.contains('on')) return;
          if(ts - lastTs > 55){
            lastTs = ts;
            sCtx.clearRect(0, 0, sw, sh);
            // Scattered snow patches across whole screen
            for(let i = 0; i < 16; i++){
              drawPatch(Math.random() * sw, Math.random() * sh, 14 + Math.random() * 34, 4 + Math.random() * 12, 0.42);
            }
            // Occasional horizontal static scanline band
            if(Math.random() < 0.55){
              drawPatch(sw * Math.random(), Math.random() * sh, sw * (0.45 + Math.random() * 0.55), 3 + Math.random() * 4, 0.48);
            }
          }
          requestAnimationFrame(loop);
        }
        requestAnimationFrame(loop);
      }

      setTimeout(()=>{
        if(!sp.classList.contains('on')) return;
        sp.appendChild(overlay);
        sp.classList.remove('glitch');
        startColFx();
      }, 160);
    }

    function spEnableFleeBtn(btn){
      if(!btn || btn._fleeReady) return;
      if(spFleeCleanup){ spFleeCleanup(); spFleeCleanup = null; }
      btn._fleeReady = true;
      btn._fled = false;
      btn._justNudgedAt = 0;
      btn.classList.add('spBtnFlee');
      const txt = btn.textContent || '我不爱你';
      btn.innerHTML = Array.from(txt).map(ch => '<span class="spFleeChar">' + ch + '</span>').join('');
      const spans = Array.from(btn.querySelectorAll('.spFleeChar'));

      // Record each char's resting offset relative to button's top-left once (no transition drift!)
      const btnRect0 = btn.getBoundingClientRect();
      const relBases = spans.map(s=>{
        const r = s.getBoundingClientRect();
        return { rx: r.left + r.width / 2 - btnRect0.left, ry: r.top + r.height / 2 - btnRect0.top };
      });
      const state = spans.map(()=>({ x: 0, y: 0, vx: 0, vy: 0 }));

      let pointer = null; // { x, y }
      let rafId = null;

      function tick(){
        rafId = null;
        const br = btn.getBoundingClientRect();
        const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
        const radius = 30;
        let moving = false;
        let farCount = 0;

        spans.forEach((s, i)=>{
          const bx = br.left + relBases[i].rx;
          const by = br.top + relBases[i].ry;
          const st = state[i];

          if(pointer){
            const cx = bx + st.x, cy = by + st.y;
            let dx = cx - pointer.x, dy = cy - pointer.y;
            const dist = Math.hypot(dx, dy);
            if(dist < radius){
              if(dist < 0.5){
                const ang = (i - 1.5) * 0.75;
                dx = Math.cos(ang); dy = Math.sin(ang);
              }else{
                dx /= dist; dy /= dist;
              }
              const overlap = radius - dist;
              st.vx += dx * overlap * 0.28;
              st.vy += dy * overlap * 0.28;
              btn._justNudgedAt = Date.now();
            }
          }

          st.x += st.vx;
          st.y += st.vy;
          st.vx *= 0.72;
          st.vy *= 0.72;

          // Keep gently within viewport
          const minX = 16 - bx, maxX = vw - 16 - bx;
          const minY = 20 - by, maxY = vh - 20 - by;
          st.x = Math.max(minX, Math.min(maxX, st.x));
          st.y = Math.max(minY, Math.min(maxY, st.y));

          s.style.transform = 'translate3d(' + st.x.toFixed(1) + 'px,' + st.y.toFixed(1) + 'px,0)';
          if(Math.abs(st.vx) > 0.08 || Math.abs(st.vy) > 0.08) moving = true;
          if(Math.hypot(st.x, st.y) > 20) farCount++;
        });

        if(farCount >= 3) btn._fled = true;
        if(moving || pointer) rafId = requestAnimationFrame(tick);
      }

      function kick(){
        if(!rafId) rafId = requestAnimationFrame(tick);
      }

      const onTouchStart = e=>{
        const t = e.touches && e.touches[0];
        if(t){ pointer = { x: t.clientX, y: t.clientY }; kick(); }
      };
      const onTouchMove = e=>{
        const t = e.touches && e.touches[0];
        if(t){ pointer = { x: t.clientX, y: t.clientY }; kick(); }
      };
      const onTouchEnd = ()=>{ pointer = null; };
      const onMouseMove = e=>{ pointer = { x: e.clientX, y: e.clientY }; kick(); };
      const onMouseLeave = ()=>{ pointer = null; };

      sp.addEventListener('touchstart', onTouchStart, { passive: true });
      sp.addEventListener('touchmove', onTouchMove, { passive: true });
      sp.addEventListener('touchend', onTouchEnd, { passive: true });
      sp.addEventListener('touchcancel', onTouchEnd, { passive: true });
      sp.addEventListener('mousemove', onMouseMove);
      sp.addEventListener('mouseleave', onMouseLeave);
      spFleeCleanup = ()=>{
        if(rafId){ cancelAnimationFrame(rafId); rafId = null; }
        pointer = null;
        sp.removeEventListener('touchstart', onTouchStart);
        sp.removeEventListener('touchmove', onTouchMove);
        sp.removeEventListener('touchend', onTouchEnd);
        sp.removeEventListener('touchcancel', onTouchEnd);
        sp.removeEventListener('mousemove', onMouseMove);
        sp.removeEventListener('mouseleave', onMouseLeave);
      };
    }

    box.querySelector('#spYesLove').onclick = ()=>finishSplash('c');
    const noBtn = box.querySelector('#spNoLove');
    const msgEl = box.querySelector('#spLoveMsg');
    const lines = (_TS.loadConfirmNoLines || []).map(s => ebTpl(s));
    noBtn.onclick = e=>{
      if(spNoLoveCount === 2 && noBtn._fleeReady){
        if(!noBtn._fled){
          return;
        }
        if(Date.now() - (noBtn._justNudgedAt || 0) < 320) return;
      }
      spNoLoveCount++;
      if(hadOther) spTriggerModalJolt(box);
      else { box.classList.remove('spShakeOnce'); void box.offsetWidth; box.classList.add('spShakeOnce'); }
      if(msgEl) msgEl.textContent = lines[Math.min(spNoLoveCount - 1, lines.length - 1)];
      curLoadLv = Math.min(4, curLoadLv + 1);
      applyLoadGlitch(curLoadLv, true);
      if(spNoLoveCount === 1){
        spSetLoadImg('sprites/c_glitch1.webp');
      }else if(spNoLoveCount === 2){
        spSetLoadImg('sprites/c_glitch4.webp');
        spEnableFleeBtn(noBtn);
      }else if(spNoLoveCount >= 3){
        spSetLoadImg('sprites/c_glitch4.webp');
        noBtn.remove();
        spShowLoveColumnHijack();
      }
    };
  }

  function spAppendEndCrushCards(wl, btnRect, count){
    const sp = document.getElementById('ebSplash'); if(!sp || !wl) return;
    const crushTags = ['系统警告','[ERR::0x4C]','系统警告','[LOVE_OVERFLOW]','[NO_LEAVE]','系统警告'];
    const crushLines = (_TS.endCrushLines || []).map(s => ebTpl(s));
    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    for(let i=0; i<count; i++){
      const tmr = setTimeout(()=>{
        if(!sp.classList.contains('on')) return;
        const card = document.createElement('div');
        card.className = 'spWarnBox endCrushCard';
        const cw = Math.min(Math.round(vw * 0.58), Math.round(162 + Math.random()*74));
        const chEst = 78;
        let px = 10, py = 40;
        for(let tries=0; tries<28; tries++){
          if(i < 5 && btnRect){
            const side = i % 3;
            if(side === 0){ px = Math.round(Math.max(6, Math.min(vw - cw - 6, btnRect.left - 34 + Math.random()*130))); py = Math.round(Math.max(24, btnRect.top - 142 - Math.random()*46)); }
            else if(side === 1){ px = Math.round(Math.max(6, Math.min(vw - cw - 6, btnRect.left - 28 + Math.random()*120))); py = Math.round(Math.min(vh - chEst - 84, btnRect.bottom + 16 + Math.random()*64)); }
            else { px = (i%2===0) ? Math.round(4 + Math.random()*18) : Math.round(vw - cw - 4 - Math.random()*18); py = Math.round(Math.max(40, btnRect.top - 72 + Math.random()*100)); }
          }else{
            px = Math.round(-cw * 0.42 + Math.random() * (vw - cw * 0.16));
            py = Math.round(-16 + Math.random() * Math.max(60, vh - chEst - 44));
          }
          if(btnRect){
            const hitX = px < (btnRect.right + 8) && (px + cw) > (btnRect.left - 8);
            const hitY = py < (btnRect.bottom + 10) && (py + chEst) > (btnRect.top - 10);
            if(hitX && hitY) continue;
          }
          break;
        }
        spCrushZ++;
        const rPx = ()=>(Math.random()<0.5?-1:1)*Math.round(2 + Math.random()*5);
        card.style.cssText = 'left:'+px+'px;top:'+py+'px;width:'+cw+'px;z-index:'+spCrushZ+';'
          + '--jx1:'+rPx()+'px;--jy1:'+rPx()+'px;--jx2:'+rPx()+'px;--jy2:'+rPx()+'px;--jx3:'+rPx()+'px;--jy3:'+rPx()+'px;'
          + '--jdur:'+(0.42 + Math.random()*0.55).toFixed(2)+'s;--jdel:'+(Math.random()*0.4).toFixed(2)+'s;';
        const tag = crushTags[Math.floor(Math.random()*crushTags.length)];
        const line = crushLines[Math.floor(Math.random()*crushLines.length)];
        let edgeGlitch = '';
        if(Math.random() < 0.72){
          const gw = Math.round(cw * (0.55 + Math.random()*0.45)), gh = Math.round(10 + Math.random()*12);
          const gx = Math.round((Math.random()-0.2) * (cw - gw + 24));
          const gy = Math.random() < 0.5 ? (-Math.round(gh*0.5)) : (chEst - Math.round(gh*0.4));
          edgeGlitch = '<div class="spCardGlitch" style="left:'+gx+'px;top:'+gy+'px;width:'+gw+'px;height:'+gh+'px;--cdur:'+(0.5+Math.random()*0.6).toFixed(2)+'s;--cdel:'+(Math.random()*0.5).toFixed(2)+'s">'
            + spMakeGlitchSvg(gw, gh, true) + '</div>';
        }
        card.innerHTML = spWinHtml(tag, line, '') + edgeGlitch;
        wl.appendChild(card);
        const allCrush = wl.querySelectorAll('.endCrushCard');
        if(allCrush.length > 48) allCrush[0].remove();
      }, i * 52);
      spPopTimers.push(tmr);
    }
  }

  function showOtherConfirmModal(k, fromBtn){
    const sp = document.getElementById('ebSplash'), wl = document.getElementById('spWarnLayer');
    if(!sp || !wl) return;
    spTriggerRgbSnap();
    const isA = k === 'a';
    let box = wl.querySelector('.spEndBox');
    const isFirst = !box;
    if(!box){
      spClearPopTimers();
      wl.innerHTML = '';
      spCrushZ = 520;
      box = document.createElement('div');
      box.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%)';
      wl.appendChild(box);
    }
    box.className = 'spWarnBox spEndBox ' + (isA ? 'spEndA' : 'spEndB');
    spSetModalTop(box, true);
    box.innerHTML = spWinHtml(
      isA ? 'SAKEN · 左见' : 'RINSO · 林创',
      isA ? ((_TS.otherConfirm && _TS.otherConfirm.a) || '') : ((_TS.otherConfirm && _TS.otherConfirm.b) || ''),
      '<button type="button" class="pri" id="spGoOther">' + (isA ? '握住他的手' : '走向他') + '</button>'
    );
    const endX = box.querySelector('.spWinX');
    if(endX){
      endX.title = '关闭';
      endX.onclick = e=>{
        e.stopPropagation();
        spClearPopTimers();
        wl.innerHTML = '';
        spSetLit('c');
      };
    }
    spTriggerModalJolt(box);
    box.querySelector('#spGoOther').onclick = ()=>finishSplash(k);

    requestAnimationFrame(()=>{
      const btnEl = box.querySelector('#spGoOther');
      const btnRect = btnEl ? btnEl.getBoundingClientRect() : null;
      spAppendEndCrushCards(wl, btnRect, isFirst ? 12 : 7);
      const gl = document.getElementById('spGlitchLayer');
      if(gl) spSpawnGlitchClusters(gl, isFirst ? 6 : 4, true, 15);
    });
  }

  function spRandomGhostPos(wl, cardW){
    const vw = window.innerWidth || 390, vh = window.innerHeight || 844, estH = 82;
    const wbEl = wl.querySelector('.spMainModal .wb');
    const wbRect = wbEl ? wbEl.getBoundingClientRect() : null;
    for(let tries=0; tries<22; tries++){
      const px = Math.round(-cardW * 0.42 + Math.random() * (vw - cardW * 0.16));
      const py = Math.round(-18 + Math.random() * Math.max(60, vh - estH - 36));
      if(wbRect && wbRect.width > 0){
        const ox = Math.max(0, Math.min(px + cardW, wbRect.right) - Math.max(px, wbRect.left));
        const oy = Math.max(0, Math.min(py + estH, wbRect.bottom + 4) - Math.max(py, wbRect.top - 4));
        if(ox * oy > wbRect.width * wbRect.height * 0.12) continue;
      }
      return [px, py];
    }
    return [
      Math.round(8 + Math.random() * Math.max(10, vw - cardW - 16)),
      Math.round(16 + Math.random() * Math.max(40, vh * 0.32))
    ];
  }

  function spSpawnGhostBurst(wl, tags, texts, count, stepMs, isR2, crazyPool, jitterAmp){
    const normPool = texts.slice().sort(()=>Math.random()-0.5);
    const crazies = (crazyPool || []).slice().sort(()=>Math.random()-0.5);
    const amp = jitterAmp || 1;
    for(let i=0; i<count; i++){
      const tmr = setTimeout(()=>{
        const sp = document.getElementById('ebSplash');
        if(!sp || !sp.classList.contains('on')) return;
        const d = document.createElement('div');
        const useCrazy = isR2 && crazies.length && (Math.random() < 0.78);
        d.className = 'spWarnBox ghostCard' + (isR2 ? ' r2Red' : '');
        const vw = window.innerWidth || 390;
        const cardW = Math.min(Math.round(vw * 0.60), Math.round(172 + Math.random()*78));
        const [px, py] = spRandomGhostPos(wl, cardW);
        const tag = tags[Math.floor(Math.random()*tags.length)];
        const txt = useCrazy ? crazies[i % crazies.length] : normPool[i % normPool.length];
        spGhostZ++;
        let extraVars = '';
        if(isR2){
          const rPx = ()=>(Math.random()<0.5?-1:1)*Math.round((2 + Math.random()*5) * amp);
          extraVars = '--jx1:'+rPx()+'px;--jy1:'+rPx()+'px;--jx2:'+rPx()+'px;--jy2:'+rPx()+'px;--jx3:'+rPx()+'px;--jy3:'+rPx()+'px;'
            + '--jdur:'+Math.max(0.38, (1.45 / amp) * (0.65 + Math.random()*0.7)).toFixed(2)+'s;--jdel:'+(Math.random()*0.9).toFixed(2)+'s;'
            + '--tdur:'+Math.max(0.45, (1.5 / amp) * (0.65 + Math.random()*0.7)).toFixed(2)+'s;--tdel:'+(Math.random()*0.8).toFixed(2)+'s;'
            + '--tx1:'+(Math.random()<0.5?-2:2)*amp+'px;--tx2:'+(Math.random()<0.5?2:-2)*amp+'px;';
        }
        d.style.cssText = 'left:'+px+'px;top:'+py+'px;width:'+cardW+'px;z-index:'+spGhostZ+';' + extraVars;
        d.innerHTML = spWinHtml(tag, txt, '');
        wl.appendChild(d);
        const allGhosts = wl.querySelectorAll('.ghostCard');
        if(allGhosts.length > 46) allGhosts[0].remove();
      }, i * stepMs);
      spPopTimers.push(tmr);
    }
  }

  function spDeleteCharacter(targetKey){
    const sp = document.getElementById('ebSplash'), wl = document.getElementById('spWarnLayer');
    if(!sp || !wl) return;
    spDeleted[targetKey] = true;
    spPlaySnap();
    spTriggerRgbSnap();
    const charEl = sp.querySelector(targetKey==='a' ? '.spA' : '.spB');
    const btnEl = sp.querySelector('.spBtn[data-k="'+targetKey+'"]');
    if(charEl){
      charEl.classList.add('spDeleting');
      setTimeout(()=>{ charEl.classList.remove('spDeleting'); charEl.classList.add('spGone'); }, 660);
    }
    if(btnEl) btnEl.classList.add('spGone');

    const otherKey = targetKey === 'a' ? 'b' : 'a';
    const tName = targetKey === 'a' ? '左见' : '林创';

    let main = wl.querySelector('.spMainModal');
    if(!main){
      main = document.createElement('div');
      main.className = 'spWarnBox spMainModal';
      main.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%)';
      wl.appendChild(main);
    }
    spSetModalTop(main, true);

    spSetLit('c');
    spSetLoadImg('sprites/c_glitch3.webp');
    const erasedTpl = (_TS.erasedMsgByKey && _TS.erasedMsgByKey[targetKey]) || _TS.erasedMsg || '';
    if(!spDeleted[otherKey]){
      main.innerHTML = spWinHtml(
        'ENTITY ERASED · ' + (targetKey==='a'?'SAKEN':'RINSO'),
        ebTpl(erasedTpl, { name: tName }),
        '<button type="button" class="pri" id="swLoadOnly">选择 Load</button>'
      );
      spBindUnclosableX(main);
      spTriggerModalJolt(main);
      main.querySelector('#swLoadOnly').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
    }else{
      spShowOnlyLoadModal();
    }
  }

  function spShowOnlyLoadModal(){
    const sp = document.getElementById('ebSplash'), wl = document.getElementById('spWarnLayer');
    if(!sp || !wl) return;
    spRestoreClicks = 0;
    let main = wl.querySelector('.spMainModal');
    if(!main){
      main = document.createElement('div');
      main.className = 'spWarnBox spMainModal';
      main.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%)';
      wl.appendChild(main);
    }
    spSetModalTop(main, true);
    const sub = document.getElementById('spSub');
    if(sub) sub.textContent = _TS.subOnlyLoad || '';

    function renderRestoreBox(){
      const btnLabels = (_TS.restoreBtns && _TS.restoreBtns.length) ? _TS.restoreBtns : ['还回来', '还给我', '你能不能别再这样了..', '我走了'];
      const loadLines = (_TS.restoreLoadLines || []).map(s => ebTpl(s));
      if(spRestoreClicks === 0) spSetLoadImg('sprites/c_sp_dark.webp');
      else if(spRestoreClicks === 1) spSetLoadImg('sprites/c_sp_smile.webp');
      else spSetLoadImg('sprites/c_sp_shock.webp');
      main.innerHTML = spWinHtml(
        'WORLD_CLEAN · ONLY LOAD',
        loadLines[Math.min(spRestoreClicks, loadLines.length - 1)],
        '<button type="button" class="force" id="swGiveBack">' + btnLabels[Math.min(spRestoreClicks, btnLabels.length - 1)] + '</button>'
        + '<button type="button" class="pri" id="swLoadFinal">选择 Load</button>'
      );
      spBindUnclosableX(main);
      spSetModalTop(main, true);
      spTriggerModalJolt(main);
      main.querySelector('#swLoadFinal').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
      main.querySelector('#swGiveBack').onclick = ()=>{
        spRestoreClicks++;
        spTriggerRgbSnap();
        main.classList.remove('spShakeOnce'); void main.offsetWidth; main.classList.add('spShakeOnce');
        if(spRestoreClicks >= 4) spTriggerRestoreAll();
        else renderRestoreBox();
      };
    }
    renderRestoreBox();
  }

  function spTriggerRestoreAll(){
    const sp = document.getElementById('ebSplash'), wl = document.getElementById('spWarnLayer');
    if(!sp || !wl) return;
    spClearPopTimers();
    spForgiven = true;
    spR2Red = true;
    spDeleted = { a:false, b:false };
    spCrushZ = 520;
    sp.classList.remove('g1','g2','g3','g4','sev2','sev3');
    sp.classList.add('r2','r2RedMode','g5','sev4');
    wl.innerHTML = '';
    spFillGlitch(5, true);

    const ic = document.getElementById('spImgC'), spC = sp.querySelector('.spC');
    if(spC){ spC.classList.remove('cold','purpleCalm'); spC.classList.add('purpleDeep'); }
    spSetLoadImg('sprites/c_glitch1.webp');

    ['a','b'].forEach(k=>{
      const ce = sp.querySelector(k==='a' ? '.spA' : '.spB');
      const be = sp.querySelector('.spBtn[data-k="'+k+'"]');
      if(ce){ ce.classList.remove('spGone','spDeleting'); ce.classList.add('spRestoring'); }
      if(be) be.classList.remove('spGone');
    });
    const sub = document.getElementById('spSub');
    if(sub) sub.textContent = _TS.subRestored || '';
  }

  function spawnSplashWarn(targetKey, level, bringTop){
    const wl = document.getElementById('spWarnLayer'), sp = document.getElementById('ebSplash');
    if(!wl || !sp) return;
    const tName = targetKey === 'a' ? '左见' : '林创';
    const isR2 = spRound >= 2;

    const R1_TAGS = ['系统警告','[OVERRIDE]','[MEMORY_01]','系统警告','[0x4C · LOVE]','[ACCESS_DENIED]'];
    const R2_TAGS = ['系统警告','[CHAPTER_DEL]','[ERR::RELOAD]','系统警告','[FATAL_01]','[LOVE_LOCK]'];
    const R1_FLOOD  = (_TS.r1Flood  || []).map(s => ebTpl(s));
    const R2_CRAZY  = (_TS.r2Crazy  || []).map(s => ebTpl(s));
    const R2_NORMAL = (_TS.r2Normal || []).map(s => ebTpl(s));

    let main = wl.querySelector('.spMainModal');
    if(!main){
      spGhostZ = 42;
      main = document.createElement('div');
      main.className = 'spWarnBox spMainModal';
      main.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%)';
      wl.appendChild(main);
    }
    spSetModalTop(main, !!bringTop);
    spTriggerModalJolt(main);

    if(!isR2){
      sp.classList.remove('glitch','g1','g2','g3'); void sp.offsetWidth;
      sp.classList.add('glitch', level===1?'g1':(level===2?'g2':'g3'));
      spFillGlitch(level, false);
      const ic = document.getElementById('spImgC'), spC = sp.querySelector('.spC');
      if(spC) spC.classList.add('purpleDeep');
      spSetLoadImg(level === 1 ? 'sprites/c_flat.webp' : (level === 2 ? 'sprites/c_glitch1.webp' : 'sprites/c_glitch2.webp'));

      if(level === 1){
        main.innerHTML = spWinHtml(
          '系统警告 · 01',
          ebTpl((_TS.r1Msgs && _TS.r1Msgs[0]) || ''),
          '<button type="button" class="force" id="swCont">我就要选'+tName+'</button><button type="button" class="pri" id="swLoad">选择 Load</button>'
        );
        spBindUnclosableX(main);
        main.querySelector('#swLoad').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
        main.querySelector('#swCont').onclick = ()=>spawnSplashWarn(targetKey, 2, true);
        spSpawnGhostBurst(wl, R1_TAGS, R1_FLOOD, 5, 100, false, null, 1);
      }else if(level === 2){
        main.innerHTML = spWinHtml(
          '系统警告 · 02',
          ebTpl((_TS.r1Msgs && _TS.r1Msgs[1]) || ''),
          '<button type="button" class="force" id="swCont2">强行无视</button><button type="button" class="pri" id="swLoad2">选择 Load</button>'
        );
        spBindUnclosableX(main);
        main.querySelector('#swLoad2').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
        main.querySelector('#swCont2').onclick = ()=>spawnSplashWarn(targetKey, 3, true);
        spSpawnGhostBurst(wl, R1_TAGS, R1_FLOOD, 11, 80, false, null, 1);
      }else{
        main.innerHTML = spWinHtml(
          'SYSTEM OVERLOAD',
          ebTpl((_TS.r1Msgs && _TS.r1Msgs[2]) || ''),
          '<button type="button" class="force" id="swBreak">强行突破</button><button type="button" class="pri" id="swLoad3">选择 Load</button>'
        );
        spBindUnclosableX(main);
        main.querySelector('#swLoad3').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
        main.querySelector('#swBreak').onclick = ()=>{ spClearPopTimers(); spTriggerSnapReset(); };
        spSpawnGhostBurst(wl, R1_TAGS, R1_FLOOD, 18, 68, false, null, 1);
      }
      return;
    }

    spR2Red = true;
    spTriggerRgbSnap();
    const step = Math.max(1, Math.min(5, level));
    const totalPress = spR2Clicks.a + spR2Clicks.b;
    const sev = Math.min(5, Math.max(2, Math.ceil(totalPress / 2) + 1));
    sp.classList.remove('glitch','g1','g2','g3','g4','g5','sev2','sev3','sev4','sev5');
    void sp.offsetWidth;
    sp.classList.add('glitch', 'r2RedMode', 'g' + sev, 'sev' + sev);
    spFillGlitch(sev, true);
    const ic = document.getElementById('spImgC'), spC = sp.querySelector('.spC');
    if(spC && !spC.classList.contains('dim')) spC.classList.add('purpleDeep');
    spSetLoadImg(step >= 3 ? 'sprites/c_glitch3.webp' : 'sprites/c_glitch2.webp');

    const otherKey = targetKey === 'a' ? 'b' : 'a';
    const otherErased = !!spDeleted[otherKey];
    const erasedName = otherKey === 'a' ? '左见' : '林创';
    const r2Src = (otherErased && _TS.r2MsgsAfterOne && _TS.r2MsgsAfterOne.length) ? _TS.r2MsgsAfterOne : (_TS.r2Msgs || []);
    const r2Msgs = r2Src.map(s => ebTpl(s, { name: tName, erasedName: erasedName }));
    const r2Btns = (_TS.r2Btns || ['还是选{name}','继续无视','强行靠近{name}','不许删他','硬闯过去']).map(s => ebTpl(s, { name: tName }));
    const burstCnt = 5 + step * 3;
    const amp = 1 + (sev - 2) * 0.45;
    spSpawnGhostBurst(wl, R2_TAGS, R2_NORMAL, burstCnt, Math.max(42, 85 - step*9), true, R2_CRAZY, amp);

    main.innerHTML = spWinHtml(
      '系统警告 · 0' + step + '/05',
      r2Msgs[step - 1],
      '<button type="button" class="force" id="swR2Next">' + r2Btns[step - 1] + '</button><button type="button" class="pri" id="swR2Load">选择 Load</button>'
    );
    spBindUnclosableX(main);
    main.querySelector('#swR2Load').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
    main.querySelector('#swR2Next').onclick = ()=>{
      spR2Clicks[targetKey]++;
      if(spR2Clicks[targetKey] >= 5) spDeleteCharacter(targetKey);
      else spawnSplashWarn(targetKey, spR2Clicks[targetKey], true);
    };
  }

  function spBetrayDelete(targetKey){
    const sp = document.getElementById('ebSplash'), wl = document.getElementById('spWarnLayer');
    if(!sp || !wl || spDeleted[targetKey]) return;
    spBetrayDelCount++;
    spDeleted[targetKey] = true;
    spR2Red = true;
    spPlaySnap();
    spTriggerRgbSnap();

    const gl = document.getElementById('spGlitchLayer');
    const hasExisting = !!(gl && gl.children.length > 0);
    const lv = spBetrayDelCount >= 2 ? 5 : 4;
    sp.classList.remove('glitch','g1','g2','g3','g4','g5','sev2','sev3','sev4','sev5','spShakeMild');
    void sp.offsetWidth;
    sp.classList.add('glitch','r2','r2RedMode','g' + lv,'sev' + lv);
    spFillGlitch(lv, true, false, hasExisting);

    spSetLit('c');
    const ic = document.getElementById('spImgC'), spC = sp.querySelector('.spC');
    if(spC){ spC.classList.remove('cold','purpleCalm','dim'); spC.classList.add('purpleDeep'); }
    spSetLoadImg('sprites/c_glitch4.webp');

    const charEl = sp.querySelector(targetKey==='a' ? '.spA' : '.spB');
    const btnEl = sp.querySelector('.spBtn[data-k="'+targetKey+'"]');
    if(charEl){
      charEl.classList.add('spDeleting');
      setTimeout(()=>{ charEl.classList.remove('spDeleting'); charEl.classList.add('spGone'); }, 660);
    }
    if(btnEl) btnEl.classList.add('spGone');

    let main = wl.querySelector('.spMainModal');
    if(!main){
      main = document.createElement('div');
      main.className = 'spWarnBox spMainModal';
      main.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%)';
      wl.appendChild(main);
    }
    spSetModalTop(main, true);

    const B_TAGS = ['系统警告','[BETRAYAL]','[ERR::0x4C]','[PURGE_ENTITY]','[ONLY_LOAD]'];
    const B_LINES = (_TS.betrayLines && _TS.betrayLines.length) ? _TS.betrayLines : ['你只能有我你只能有我…'];
    const tName = targetKey === 'a' ? '左见' : '林创';
    spSpawnGhostBurst(wl, B_TAGS, B_LINES, spBetrayDelCount >= 2 ? 10 : 6, 55, true, B_LINES, spBetrayDelCount >= 2 ? 1.8 : 1.3);

    if(spBetrayDelCount === 1){
      main.innerHTML = spWinHtml(
        'ENTITY ERASED · ' + (targetKey==='a'?'SAKEN':'RINSO'),
        ebTpl(_TS.betrayMsg1 || '刚刚不是已经选我了吗？当着我的面去点别人……{name}不需要存在了。', { name: tName }),
        '<button type="button" class="pri" id="swBetrayLoad">选择 Load</button>'
      );
    }else{
      const sub = document.getElementById('spSub');
      if(sub) sub.textContent = _TS.subBetrayLock || '';
      main.innerHTML = spWinHtml(
        'WORLD_LOCKED · ONLY LOAD',
        ebTpl(_TS.betrayMsg2 || '你后悔了？为什么为什么为什么……现在这里彻底只剩我和你了。'),
        '<button type="button" class="pri" id="swBetrayLoad">选择 Load</button>'
      );
    }
    spBindUnclosableX(main);
    spTriggerModalJolt(main);
    main.querySelector('#swBetrayLoad').onclick = ()=>{ spClearPopTimers(); showLoadConfirmModal(); };
  }

  function pickSplashChar(k, source){
    const sp = document.getElementById('ebSplash'); if(!sp) return;
    const fromBtn = (source === 'btn');
    spPlayBgm(spRound);
    if(k === 'c'){
      const wl = document.getElementById('spWarnLayer');
      const existingLove = wl && wl.querySelector('#spLoveMsg');
      if(existingLove){
        const box = existingLove.closest('.spWarnBox');
        if(box){ box.classList.remove('spShakeOnce'); void box.offsetWidth; box.classList.add('spShakeOnce'); }
        return;
      }
      showLoadConfirmModal();
      return;
    }
    if(spDeleted[k]) return;
    if(spPickedLoad){ spBetrayDelete(k); return; }
    spSetLit(k);
    if(spForgiven){ showOtherConfirmModal(k, fromBtn); return; }
    const targetImg = document.getElementById(k==='a'?'spImgA':'spImgB');
    if(targetImg) targetImg.src = k==='a' ? 'sprites/a_laugh.webp' : 'sprites/b_smile.webp';
    if(spRound < 2){
      spAttempts++;
      spawnSplashWarn(k, Math.min(3, spAttempts), fromBtn);
    }else{
      spR2Clicks[k] = Math.max(1, spR2Clicks[k] + 1);
      if(spR2Clicks[k] >= 5) spDeleteCharacter(k);
      else spawnSplashWarn(k, spR2Clicks[k], fromBtn);
    }
  }

  const sp = document.getElementById('ebSplash');
  if(sp){
    sp.querySelectorAll('.spChar').forEach(el=>{ el.onclick = ()=>pickSplashChar(el.dataset.k, 'char'); });
    sp.querySelectorAll('.spBtn').forEach(el=>{ el.onclick = ()=>pickSplashChar(el.dataset.k, 'btn'); });
  }
  const rsb = document.getElementById('replaySplashBtn');
  if(rsb) rsb.onclick = ()=>openSplash(true);

  window.openSplash = openSplash;
  window.finishSplash = finishSplash;
  window.spPlayBgm = () => spPlayBgm(spRound);
  window.spStopBgm = spStopBgm;
})();