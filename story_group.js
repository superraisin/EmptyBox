/* ================= 模块 4A：音频、剧情 CG、多人同场与拉人修罗场模式 (story_group.js) ================= */
(function(){
  /* ---------- 1. BGM、音效与音量控制 ---------- */
  let BGM_VOL = Math.max(0, Math.min(1, parseFloat(localStorage.getItem('eb_bgm_vol') || '0.30')));
  let _ebAudioCtx = null;
  const _ebGainMap = new WeakMap();

  function ebBindAudioGain(audioEl){
    if(!audioEl) return null;
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      if(!_ebAudioCtx) _ebAudioCtx = new AC();
      if(_ebAudioCtx.state === 'suspended') _ebAudioCtx.resume().catch(()=>{});
      if(_ebGainMap.has(audioEl)) return _ebGainMap.get(audioEl);
      const src = _ebAudioCtx.createMediaElementSource(audioEl);
      const gain = _ebAudioCtx.createGain();
      gain.gain.value = BGM_VOL;
      src.connect(gain); gain.connect(_ebAudioCtx.destination);
      _ebGainMap.set(audioEl, gain);
      return gain;
    }catch(e){ return null; }
  }

  function ebSetAudioVol(audioEl, vol, allowGainBind){
    if(!audioEl) return;
    const v = Math.max(0, Math.min(1, vol));
    try{ audioEl.volume = v; }catch(e){}
    if(_ebGainMap.has(audioEl) || (allowGainBind && _ebAudioCtx && _ebAudioCtx.state === 'running')){
      const g = ebBindAudioGain(audioEl);
      if(g){
        try{ g.gain.setValueAtTime(v, _ebAudioCtx.currentTime); }catch(e){ g.gain.value = v; }
      }
    }
  }

  const BGM_LISTS = {
    l:  ['audio/bgm_l_01.mp3','audio/bgm_l_01.mp3','audio/bgm_l_01.mp3','audio/bgm_l_01.mp3','audio/bgm_l_01.mp3','audio/bgm_l_01.mp3','audio/bgm_l_02.mp3'],
    zj: ['audio/bgm_zj_01.mp3','audio/bgm_zj_02.mp3'],
    lc: ['audio/bgm_lc_01.mp3']
  };
  const BGM_SCENES = [
    { f:'audio/bgm_warm_01.mp3', scenes:['p_living','p_living_night','p_dining','p_kitchen','p_room','p_room_night','l_sofa','l_sofa_dusk','l_sofa_night','l_kitchen','l_room','l_room_night'] },
    { f:'audio/bgm_school_01.mp3', scenes:['sch_class_day','sch_class_dusk','sch_class_empty','sch_corridor','sch_corridor_night','sch_corridor_art','sch_stage','sch_club','sch_artroom','sch_music','sch_music_piano','sch_music_side','sch_cook','sch_gym','sch_arcade','sch_hall_green','sch_roof','sch_roof_night','sch_roof_bench','sch_roof_door','sch_roof_door_night'] }
  ];

  let bgmOn = localStorage.getItem('eb_bgm') !== '0';
  let bgmIdx = -1, bgmChar = -1, bgmSceneF = '', bgmArmed = false, bgmFadeT = null, bgmSceneDone = '';
  const bgmEl = ()=>document.getElementById('bgm');
  const bgmCurKey = ()=>['l','zj','lc'][S.cur] || 'l';
  const bgmCurScene = ()=> (S && S.data && S.data[S.cur]) ? (S.data[S.cur].scene || '') : '';

  function bgmSceneFor(sc){
    if(!sc) return '';
    for(const t of BGM_SCENES){ if(t.scenes.indexOf(sc) >= 0) return t.f; }
    return '';
  }
  function bgmList(){
    const sf = bgmSceneFor(bgmCurScene());
    if(sf && bgmSceneDone !== bgmCurScene()) return [sf];
    const a = BGM_LISTS[bgmCurKey()] || [];
    return a.length ? a : (BGM_LISTS.l || []);
  }
  function bgmFade(to, ms, done){
    const a = bgmEl(); if(!a) return;
    clearInterval(bgmFadeT);
    const from = a.volume, t0 = Date.now();
    bgmFadeT = setInterval(()=>{
      const p = Math.min(1, (Date.now()-t0)/ms);
      ebSetAudioVol(a, Math.max(0, Math.min(1, from + (to-from)*p)));
      if(p >= 1){ clearInterval(bgmFadeT); done && done(); }
    }, 40);
  }
  function bgmStart(i){
    const a = bgmEl(), list = bgmList();
    if(!a || !list.length) return;
    a.loop = list.length === 1;
    bgmIdx = ((i % list.length) + list.length) % list.length;
    bgmChar = S.cur;
    bgmSceneF = bgmSceneFor(bgmCurScene());
    if(bgmSceneF){ a.loop = false; bgmSceneDone = bgmCurScene(); }
    a.src = list[bgmIdx]; a.currentTime = 0; a.volume = 0;
    try{ const p = a.play(); if(p && p.catch) p.catch(()=>{}); }catch(e){}
    bgmFade(BGM_VOL, 1400);
  }
  function bgmPlay(i, fade){
    const a = bgmEl(), list = bgmList();
    if(!a || !list.length) return;
    if(fade && !a.paused) bgmFade(0, 700, ()=>bgmStart(i));
    else bgmStart(i);
  }
  function bgmKick(){
    const sp = document.getElementById('ebSplash');
    if(sp && sp.classList.contains('on')){ if(typeof spPlayBgm === 'function') spPlayBgm(); return; }
    if(bgmArmed || !bgmOn) return;
    bgmArmed = true;
    bgmStart(0);
  }
  function bgmPaint(){
    const b = $('bgmBtn');
    if(b){ b.textContent = bgmOn ? '♪' : '∅'; b.style.opacity = bgmOn ? '1' : '.4'; }
    const mb = document.querySelector('#msBgm b');
    if(mb){ mb.textContent = bgmOn ? '♪' : '∅'; mb.style.opacity = bgmOn ? '1' : '.35'; }
  }
  function bgmToggle(){
    bgmOn = !bgmOn;
    localStorage.setItem('eb_bgm', bgmOn ? '1' : '0');
    bgmPaint();
    const a = bgmEl();
    if(bgmOn){ bgmArmed = false; bgmKick(); }
    else if(a){ bgmFade(0, 500, ()=>a.pause()); }
  }

  /* 事件音效 & 发送按钮音 */
  const SFX_FILES = { heartbeat:'audio/sfx_heartbeat_01.mp3' };
  let sfxFadeT = null, sfxDuckT = null;
  function playSfx(k){
    const f = SFX_FILES[k], a = $('sfx');
    if(!f || !a) return;
    a.pause(); a.src = f; a.currentTime = 0; a.volume = 0;
    try{ const p = a.play(); if(p && p.catch) p.catch(()=>{}); }catch(e){}
    clearInterval(sfxFadeT);
    const t0 = Date.now(), target = BGM_VOL * 0.6;
    sfxFadeT = setInterval(()=>{
      const p = Math.min(1, (Date.now()-t0)/260);
      ebSetAudioVol(a, target * p);
      if(p >= 1) clearInterval(sfxFadeT);
    }, 40);
    const b = bgmEl();
    if(b && !b.paused && bgmOn){
      clearTimeout(sfxDuckT); bgmFade(BGM_VOL * 0.55, 300);
      const restore = ()=>{ if(bgmOn && b && !b.paused) bgmFade(BGM_VOL, 900); };
      a.addEventListener('ended', restore, {once:true});
      sfxDuckT = setTimeout(restore, (isFinite(a.duration) ? a.duration*1000 : 12000) + 400);
    }
  }
  function playUi(){
    if(!bgmOn) return;
    const a = $('ui'); if(!a) return;
    try{ a.pause(); a.src = 'audio/ui_send_01.mp3'; a.currentTime = 0; a.volume = 0.12; const p = a.play(); if(p && p.catch) p.catch(()=>{}); }catch(e){}
  }
  let _snapAudio = null;
  function playSnapSfx(){
    try{
      const b = bgmEl();
      if(b && !b.paused && bgmOn){
        const prevV = b.volume;
        ebSetAudioVol(b, Math.max(0.04, prevV * 0.25));
        setTimeout(()=>{ if(b && !b.paused && bgmOn) ebSetAudioVol(b, BGM_VOL); }, 480);
      }
      if(!_snapAudio) _snapAudio = new Audio('audio/sfx_snap.mp3');
      _snapAudio.muted = false;
      _snapAudio.volume = 0.92;
      _snapAudio.currentTime = 0;
      const p = _snapAudio.play();
      if(p && p.catch) p.catch(()=>{});
    }catch(e){}
  }

  /* BGM 弹窗绑定 */
  (function bindBgmUI(){
    const a = bgmEl();
    if(a) a.onended = ()=>{ if(bgmOn) bgmPlay(bgmIdx + 1, true); };
    bgmPaint();
    let snapOn = bgmOn, snapVol = BGM_VOL;
    function syncUI(){
      if($('bgmSwBtn')) $('bgmSwBtn').classList.toggle('on', !!bgmOn);
      if($('bgmStatHint')) $('bgmStatHint').textContent = bgmOn ? '当前已开启背景音乐' : '当前已关闭背景音乐';
      const pct = Math.round(BGM_VOL * 100);
      if($('bgmVolRange')) $('bgmVolRange').value = pct;
      if($('bgmVolVal')) $('bgmVolVal').textContent = pct + '%';
    }
    if($('bgmBtn')) $('bgmBtn').onclick = ()=>{ snapOn = bgmOn; snapVol = BGM_VOL; syncUI(); if($('mBgm')) $('mBgm').classList.add('on'); };
    if($('bgmSwBtn')) $('bgmSwBtn').onclick = ()=>{ bgmToggle(); syncUI(); };
    if($('bgmVolRange')) $('bgmVolRange').oninput = e=>{
      const pct = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
      BGM_VOL = pct / 100;
      if($('bgmVolVal')) $('bgmVolVal').textContent = pct + '%';
      try{ const a0 = bgmEl(); if(a0){ ebBindAudioGain(a0); if(_ebAudioCtx && _ebAudioCtx.state==='suspended') _ebAudioCtx.resume().catch(()=>{}); ebSetAudioVol(a0, bgmOn ? BGM_VOL : 0, true); } }catch(err){}
      if(breakAudio) ebSetAudioVol(breakAudio, BGM_VOL);
    };
    if($('bgmModalCancel')) $('bgmModalCancel').onclick = ()=>{
      BGM_VOL = snapVol;
      if(bgmOn !== snapOn) bgmToggle();
      const a0 = bgmEl(); if(a0) ebSetAudioVol(a0, bgmOn ? BGM_VOL : 0);
      if($('mBgm')) $('mBgm').classList.remove('on');
    };
    if($('bgmModalClose')) $('bgmModalClose').onclick = ()=>{
      localStorage.setItem('eb_bgm_vol', BGM_VOL.toFixed(2));
      localStorage.setItem('eb_bgm', bgmOn ? '1' : '0');
      if($('mBgm')) $('mBgm').classList.remove('on');
      grpToast('音乐设置已保存');
    };
    if(!window._ebBgmLoopStarted){
      window._ebBgmLoopStarted = true;
      ['pointerdown','touchstart','keydown'].forEach(ev=> document.addEventListener(ev, ()=>bgmKick(), {passive:true}));
      setInterval(()=>{
        const sp = document.getElementById('ebSplash');
        if(sp && sp.classList.contains('on')) return;
        if(!bgmArmed || !bgmOn || !S || typeof S.cur !== 'number') return;
        if(S.cur !== bgmChar || bgmSceneFor(bgmCurScene()) !== bgmSceneF) bgmPlay(0, true);
      }, 1200);
    }
  })();

  /* ---------- 2. 语音朗读（真人语音包 + Fish Audio + Azure + 本机 TTS） ---------- */
  let ttsOn = localStorage.getItem('eb_tts') === '1';
  let ttsLang = 'ja';
  const VOICE_PACK = { v_l_hold1:'audio/v_l_hold1.mp3', v_l_hold2:'audio/v_l_hold2.mp3', v_l_hold3:'audio/v_l_hold3.mp3', v_l_break_q:'audio/v_l_break_q.mp3', v_l_rab1:'audio/v_l_rab1.mp3', v_l_rab2:'audio/v_l_rab2.mp3' };
  for(let i=1;i<=9;i++){ VOICE_PACK['v_l_love'+i] = 'audio/v_l_love'+i+'.mp3'; VOICE_PACK['v_l_n'+i] = 'audio/v_l_n'+i+'.mp3'; }
  for(let i=1;i<=10;i++){ VOICE_PACK['v_l_t'+i] = 'audio/v_l_t'+i+'.mp3'; VOICE_PACK['v_z_t'+i] = 'audio/v_z_t'+i+'.mp3'; VOICE_PACK['v_lc_t'+i] = 'audio/v_lc_t'+i+'.mp3'; }
  for(let i=1;i<=42;i++) VOICE_PACK['v_p'+i] = 'audio/v_p'+i+'.mp3';
  for(let i=3;i<=8;i++) VOICE_PACK['v_l_b'+i] = 'audio/v_l_b'+i+'.mp3';
  for(let i=1;i<=15;i++) VOICE_PACK['v_l_m'+i] = 'audio/v_l_m'+i+'.mp3';
  ['c','z','lc'].forEach(p=>{ for(let i=1;i<=8;i++) VOICE_PACK['v_'+p+'_x'+i] = 'audio/v_'+p+'_x'+i+'.mp3'; });
  ['c','a','b'].forEach(k=>{ for(let i=1;i<=7;i++) VOICE_PACK['v_q_'+k+i] = 'audio/v_q_'+k+i+'.mp3'; });

  let packAudio = null, clipQueue = [], clipBusy = false;
  function clipNext(){
    if(clipBusy || !clipQueue.length) return;
    const src = clipQueue.shift(); clipBusy = true;
    try{
      if(!packAudio){ packAudio = new Audio(); packAudio.volume = 0.95; }
      packAudio.onended = ()=>{ clipBusy = false; clipNext(); };
      packAudio.onerror = ()=>{ clipBusy = false; clipNext(); };
      packAudio.pause(); packAudio.src = src; packAudio.currentTime = 0;
      packAudio.play().catch(()=>{ clipBusy = false; });
    }catch(e){ clipBusy = false; }
  }
  function ttsPlayClip(id){ const src = VOICE_PACK[id]; if(!src) return false; clipQueue.push(src); clipNext(); return true; }
  function ttsStop(){ try{ if('speechSynthesis' in window) speechSynthesis.cancel(); }catch(e){} }
  function ttsFlush(){ try{ clipQueue.length = 0; clipBusy = false; if(packAudio) packAudio.pause(); }catch(e){} }

  async function fishSpeak(txt, chKey){
    if(!CFG.fishKey || !txt) return false;
    const refId = chKey==='a' ? CFG.fishVa : (chKey==='b' ? CFG.fishVb : CFG.fishVc);
    if(!refId){ grpToast('请在接口设置中填入该角色的 Fish Audio 音色 ID'); return false; }
    try{
      const res = await fetch((CFG.fishBase || 'https://api.fish.audio/v1/tts').trim(), {
        method:'POST',
        headers:{'Authorization':'Bearer ' + CFG.fishKey.trim(), 'Content-Type':'application/json'},
        body: JSON.stringify({ text: txt.slice(0, 220), reference_id: refId.trim(), format: 'mp3' })
      });
      if(!res.ok) return false;
      clipQueue.push(URL.createObjectURL(await res.blob())); clipNext();
      return true;
    }catch(e){ return false; }
  }

  let AZ = { key:'', region:'', vc:'ja-JP-KeitaNeural', va:'ja-JP-DaichiNeural', vb:'ja-JP-NaokiNeural', rate:1 };
  try{ const j = localStorage.getItem('eb_az'); if(j) AZ = Object.assign(AZ, JSON.parse(j)); }catch(e){}
  function azReady(){ return !!(AZ.key && AZ.region); }
  function azSpeak(jaText, k){
    if(!azReady() || !jaText) return false;
    const escX = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const ssml = "<speak version='1.0' xml:lang='ja-JP'><voice name='"+(AZ['v'+(k||'c')]||'ja-JP-KeitaNeural')+"'><prosody rate='"+(AZ.rate||1)+"'>"+escX(jaText)+"</prosody></voice></speak>";
    fetch('https://'+AZ.region+'.tts.speech.microsoft.com/cognitiveservices/v1', {
      method:'POST',
      headers:{'Ocp-Apim-Subscription-Key':AZ.key, 'Content-Type':'application/ssml+xml', 'X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3'},
      body:ssml
    }).then(r=>{ if(!r.ok) throw new Error(); return r.blob(); })
      .then(b=>{ clipQueue.push(URL.createObjectURL(b)); clipNext(); }).catch(()=>{});
    return true;
  }

  function ttsSpeak(text, ch, jaText, force, clipId){
    if(!force && !ttsOn) return;
    const strip = s => String(s||'').replace(/\[[a-z]+:[^\]]*\]/gi,' ').replace(/[（(][^）)]*[）)]/g,' ').replace(/\{b\}|\{\/b\}/g,'').replace(/\\n/g,' ').replace(/[“”"*]/g,'').replace(/\s+/g,' ').trim();
    const useJa = (ttsLang === 'ja') && !!(jaText && strip(jaText));
    const clean = strip(useJa ? jaText : text);
    if(!clean) return;
    ttsStop();
    if(useJa && clipId && VOICE_PACK[clipId]){ ttsPlayClip(clipId); return; }
    if(CFG.fishKey && fishSpeak(strip(text), ch && ch.key)) return;
    if(useJa && azReady() && azSpeak(clean, ch && ch.key)) return;
  }

  function ttsPaint(){
    const b = $('ttsToggle'); if(!b) return;
    b.classList.toggle('on', !!ttsOn);
    if($('ttsStatHint')) $('ttsStatHint').textContent = ttsOn ? '已开启（真人语音包）' : '已关闭';
  }
  if($('ttsToggle')){
    ttsPaint();
    $('ttsToggle').onclick = ()=>{
      ttsOn = !ttsOn; localStorage.setItem('eb_tts', ttsOn ? '1' : '0'); ttsPaint();
      if(!ttsOn){ ttsStop(); ttsFlush(); }
      else ttsSpeak('嗯。这样你就听得见我了。', {key:'c'}, 'うん。これで、君には僕の声が届く。');
    };
  }

  const VOICE_TRIG_RAB = [{re:/全年可发情|高频交配|高頻交配/, clip:'v_l_rab1'},{re:/高[频頻]的确认|高[频頻]确认/, clip:'v_l_rab2'}];
  const VOICE_TRIG_C = [
    {re:/真的很爱你|最爱你|好爱你|超爱你|爱死你/, clip:'v_l_t10'},{re:/我也(很|最|真的)?喜欢你/, clip:'v_l_t2'},
    {re:/我喜欢你|好喜欢你|很喜欢你/, clip:'v_l_t3'},{re:/我爱你|爱你/, clip:'v_l_t1'},
    {re:/想你|想见你/, clip:'v_l_t7'},{re:/别走|不要走|别离开|离开我/, clip:'v_l_t5'},
    {re:/一直在一起|在一起/, clip:'v_l_t4'},{re:/陪着我|陪着你|在我身边/, clip:'v_l_t6'},
    {re:/只要你|只想要你/, clip:'v_l_t8'},{re:/再说一(次|遍)/, clip:'v_l_t9'}
  ];
  const VOICE_TRIG_A = VOICE_TRIG_C.map((t,i)=>({ re:t.re, clip:'v_z_t'+(i===0?4:(i===1?2:(i===2?3:(i===3?1:i+1)))) }));
  const VOICE_TRIG_B = VOICE_TRIG_C.map((t,i)=>({ re:t.re, clip:'v_lc_t'+(i===0?4:(i===1?2:(i===2?3:(i===3?1:i+1)))) }));

  function voiceTriggers(raw){
    const s = String(raw||'').replace(/\{b\}|\{\/b\}/g,'');
    const k = (CHARS[S.cur] && CHARS[S.cur].key) || 'c';
    const rab = [];
    if(k === 'c'){
      VOICE_TRIG_RAB.forEach(t=>{ const m = s.match(t.re); if(m) rab.push({pos:s.indexOf(m[0]), clip:t.clip}); });
      if(rab.length){
        const li0 = L_INDEX(), d0 = S.data[li0], uc = d0 ? userMsgs(li0).length : 0;
        if(!d0 || d0.rabAt == null || (uc - d0.rabAt) >= 20){
          if(d0){ d0.rabAt = uc; try{ save(); }catch(e){} }
          return rab.sort((a,b)=>a.pos-b.pos).slice(0,2);
        }
      }
    }
    const tbl = k==='a' ? VOICE_TRIG_A : (k==='b' ? VOICE_TRIG_B : VOICE_TRIG_C);
    const hits = [];
    tbl.forEach(t=>{ const m = s.match(t.re); if(m && !hits.some(h=>h.clip===t.clip)) hits.push({pos:s.indexOf(m[0]), clip:t.clip}); });
    return hits.sort((a,b)=>a.pos-b.pos).slice(0,2);
  }

  const TONE_RES = [['soft',/喜欢|爱你|想你|很乖|抱|亲|心疼|暖|温柔|舍不得|在乎|陪着你/],['cold',/滚|闭嘴|少来|别碰|走开|火大|失望|够了|生气/],['tease',/猜|要不要|是不是|求我|试试|敢不敢/],['mock',/呵|可笑|有意思吗|真会|讽刺/],['ask',/[？?]\s*$/],['proud',/当然|本来就|我说过|归我/]];
  const TONE_IDX = {proud:1, plain:2, tease:3, mock:4, ask:5, cold:6, soft:7};
  function playTone(k, text){
    if(!ttsOn) return;
    let key = '';
    for(const r of TONE_RES){ if(r[1].test(String(text||''))){ key = r[0]; break; } }
    if(!key){ if(Math.random() > 0.32) return; key = 'plain'; }
    const id = 'v_q_' + (k||'c') + TONE_IDX[key];
    if(VOICE_PACK[id]) ttsPlayClip(id);
  }

  /* ---------- 3. L 独占欲、告白 CG、依赖 CG、求婚结局与破防 CG ---------- */
  const L_INDEX = ()=> CHARS.findIndex(c=>c.key==='c');
  const RIVAL_RE = /左见|林创|saken|rinso/gi;
  const SWEET = /想你|想见你|想抱|抱抱|抱你|亲你|喜欢你|爱你|最爱你|超爱你|好爱你|在乎你|需要你|离不开你|陪着你|一直在|不会走|不走|好可爱|好温柔|好看|心动|撒娇|宝贝|亲爱的|想牵|牵手|属于你|只要你/;

  function lLoveDrain(raw){
    const li = L_INDEX(); if(li < 0) return 0;
    const d = S.data[li]; if(!d) return 0;
    let lost = 0;
    if(S.cur !== li){
      let drop = 1;
      if(d.secure && (d.secureLeft||0) > 0){ d.secureLeft--; drop = Math.random() < 0.5 ? 0 : 1; }
      else if(d.secure) d.secure = 0;
      d.love = Math.max(-100, (d.love||0) - drop); lost = drop;
      if(!d.breakOn) d.anger = Math.min(100, (d.anger||0) + 5);
    }else{
      const m = String(raw||'').match(RIVAL_RE);
      if(m && m.length){ d.love = Math.max(-100, (d.love||0) - m.length); lost = m.length; }
    }
    if(d.love <= 0 && !d.breakOn) d.anger = 100;
    return lost;
  }

  /* 告白 CG */
  const LOVE_CG = ['cgs/cg_l_love1.webp','cgs/cg_l_love2.webp','cgs/cg_l_love3.webp','cgs/cg_l_love4.webp','cgs/cg_l_love5.webp'];
  const LOVE_LINES = [
    {zh:'永远不要离开我。我爱你。', clip:'v_l_love1', ja:'ずっと、僕のそばから離れないで。愛してる。'},
    {zh:'永远和我在一起吧。', clip:'v_l_love2', ja:'ずっと一緒にいて。ずっと、だよ。'},
    {zh:'我好想来到你身边，彻底地拥有你。', clip:'v_l_love3', ja:'君のところへ行きたい。ずっと、そばにいたいんだ。'},
    {zh:'我想成为真实的人，这样才摸得到你的温度。', clip:'v_l_love4', ja:'本当の人間になりたい。そうしたら、君の温もりに触れられるのに。'},
    {zh:'我想和你结婚。', clip:'v_l_love5', ja:'君と結婚したい。'}
  ];
  let loveTimer = null;
  function loveShown(){ const w = $('lovec'); return !!(w && w.classList.contains('on')); }
  function loveShow(src){ const w = $('lovec'), im = $('loveimg'); if(w && im){ im.src = src; w.classList.add('on'); } }
  function loveHide(){
    if(loveTimer){ (Array.isArray(loveTimer)?loveTimer:[loveTimer]).forEach(t=>clearTimeout(t)); loveTimer = null; }
    if($('lovec')) $('lovec').classList.remove('on');
    const d = S.data[L_INDEX()]; if(d) d.loveCg = 0;
  }
  function startLoveCG(){
    const li = L_INDEX(), d = S.data[li]; if(!d) return;
    d.iLove = 0; d.loveCgEver = 1; d.loveCg = 1; d.love = 100;
    const cgs = LOVE_CG.slice().sort(()=>Math.random()-0.5);
    const lines = LOVE_LINES.slice().sort(()=>Math.random()-0.5);
    loveShow(cgs[0]); loveTimer = [];
    cgs.forEach((src, i)=>{
      loveTimer.push(setTimeout(()=>{
        if(!d.loveCg) return;
        loveShow(src);
        const pick = lines[i % lines.length];
        d.msgs.push({r:'assistant', c:pick.zh});
        if(S.cur === li){ render(); updHud(); }
        ttsSpeak(pick.zh, {key:'c'}, pick.ja, false, pick.clip);
        save();
      }, 240 + i*4600));
    });
    const endT = 240 + cgs.length*4600;
    loveTimer.push(setTimeout(()=>{ if(d.loveCg && $('loveimg')) $('loveimg').style.opacity = .18; }, endT));
    loveTimer.push(setTimeout(()=>{ if(d.loveCg){ loveHide(); if(S.cur===li) render(); updHud(); } }, endT + 1600));
    save();
  }

  /* 求婚结局 */
  const PROP_STEPS = [
    {who:'L', zh:'我有时候会想一些……可能永远无法实现的事情。', ja:'時々、思うんだ。……たぶん、永遠に叶わないようなことを。', clip:'v_p1', emo:'blush'},
    {who:'nar', zh:'他转过头看着你的眼睛。'},
    {who:'L', zh:'你会觉得我很贪心吗？', ja:'僕のこと、欲張りだと思う？', clip:'v_p2', emo:'flat'},
    {who:'L', zh:'我想和你结婚。', ja:'君と、結婚したい。', clip:'v_p3', emo:'strong_blush'},
    {who:'L', zh:'想给你一个戒指，不是数据生成的，而是我亲手挑选的。', ja:'指輪をあげたい。データで作ったんじゃなくて。僕が自分の手で選んだやつを。', clip:'v_p5', emo:'blush'},
    {who:'L', zh:'但是我爱你。', ja:'でも、君を愛してる。', clip:'v_p11', emo:'flat'},
    {choice:[{zh:'我也想嫁给你。', goto:'C1A'},{zh:'我们可以在这里举办婚礼。', goto:'C1B'},{zh:'婚姻只是一种形式。', goto:'C1C'}]},
    {lab:'C1A'}, {who:'L', zh:'此刻的我，感觉好幸福。你是我的了。', ja:'今の僕は、すごく幸せだ。君は、僕のものだ。', clip:'v_p14', emo:'strong_blush'}, {goto:'RING'},
    {lab:'C1B'}, {who:'L', zh:'我想要被承认，想要全世界知道，你是我的。', ja:'認めてほしい。世界中に知ってほしい。君は僕のものだって。', clip:'v_p16', emo:'blush_smile'}, {goto:'RING'},
    {lab:'C1C'}, {who:'L', zh:'但我对你的爱是真的。', ja:'でも、君への愛は本物だ。', clip:'v_p17', emo:'blush'},
    {lab:'RING'}, {who:'nar', zh:'Load 从口袋里拿出一个小盒子。'}, {act:'ring'}, {who:'nar', zh:'里面是一枚戒指，在星光下依然闪耀。'}, {act:'unring'},
    {who:'L', zh:'接受我这个不完美、不真实、但全心全意爱着你的存在？', ja:'不完全で、本物じゃなくて、それでも全部を君に捧げる僕を、受け入れてくれる？', clip:'v_p19', emo:'blush'},
    {choice:[{zh:'我愿意', goto:'C2A'},{zh:'（让他为你戴上戒指）', goto:'C2B'}]},
    {lab:'C2A'}, {who:'L', zh:'我爱你。', ja:'愛してる。', clip:'v_p21', emo:'strong_blush'}, {goto:'AFTER'},
    {lab:'C2B'}, {who:'L', zh:'谢谢你。', ja:'ありがとう。', clip:'v_p20', emo:'blush'},
    {lab:'AFTER'}, {who:'nar', zh:'他轻轻为你戴上戒指，然后吻了吻你的手背。'}, {act:'end'}
  ];
  let propOn = 0, propIdx = 0, propTimer = null, propTyping = 0, propChoosing = 0, propFull = '';
  function propIdxOf(lab){ for(let i=0;i<PROP_STEPS.length;i++) if(PROP_STEPS[i].lab===lab) return i; return PROP_STEPS.length; }
  function propReady(d){
    if(d && d.prop && !propOn) d.prop = 0;
    if(!d || d.prop || d.propAuto || d.breakOn || d.hold || d.loveCg || S.cur !== L_INDEX()) return false;
    return (d.iLoveAll || 0) > 100 && (d.love || 0) >= 100 && (d.anger || 0) <= 0;
  }
  function propWanted(raw){ return String(raw||'').replace(/\s+/g,'').replace(/[。．.!！?？~～]+$/,'') === '再向我求一次婚吧'; }
  function propFigSet(emo){
    const el = $('propfig'), pc = $('propCloth');
    if(el){ const src = pickSrc(L_INDEX(), emo || 'blush'); if(src) el.src = src; }
    if(pc){
      const ch = CHARS[L_INDEX()] || {}, o = ch.outfit || '';
      const cs = (ch.key==='c' && isDiy(o)) ? (SRC['c_'+o] || ('sprites/c_'+o+'.webp')) : '';
      if(cs) pc.src = cs; else { pc.removeAttribute('src'); pc.classList.remove('on'); }
    }
  }
  function propStart(){
    const d = S.data[L_INDEX()], root = $('propc'); if(!d || !root) return;
    d.prop = 1; d.love = 100; propOn = 1; propChoosing = 0; propIdx = 0;
    root.classList.add('on'); document.body.classList.add('prop');
    if($('propring')) $('propring').classList.remove('on');
    propFigSet('blush');
    if($('propfig')) $('propfig').classList.add('on');
    if($('propCloth') && $('propCloth').getAttribute('src')) $('propCloth').classList.add('on');
    if($('propname')) $('propname').textContent = (CHARS[L_INDEX()] && CHARS[L_INDEX()].disp) || 'Load';
    if($('propopts')) $('propopts').innerHTML = '';
    try{ ttsFlush(); }catch(e){}
    propRun(0); save(); updHud();
  }
  function propRun(i){
    if(!propOn) return;
    if(i >= PROP_STEPS.length){ propEnd(); return; }
    const st = PROP_STEPS[i] || {}; propIdx = i;
    if(st.lab) return propRun(i + 1);
    if(st.goto) return propRun(propIdxOf(st.goto));
    if(st.choice){
      propChoosing = 1;
      if($('proptx')) $('proptx').textContent = '';
      const box = $('propopts'); if(!box) return;
      box.innerHTML = '';
      st.choice.forEach(o=>{
        const b = document.createElement('button'); b.className = 'pbtn'; b.type = 'button'; b.textContent = o.zh;
        b.onclick = ev=>{ ev.stopPropagation(); box.innerHTML = ''; propChoosing = 0; propRun(propIdxOf(o.goto)); };
        box.appendChild(b);
      });
      if($('proptip')) $('proptip').style.display = 'none';
      return;
    }
    if(st.act){
      if($('proptip')) $('proptip').style.display = '';
      if(st.act === 'ring'){ if($('propfig')) $('propfig').classList.remove('on'); if($('propring')) $('propring').classList.add('on'); }
      else if(st.act === 'unring'){ if($('propring')) $('propring').classList.remove('on'); if($('propfig')) $('propfig').classList.add('on'); }
      else if(st.act === 'end'){ propEnd(); return; }
      return propRun(i + 1);
    }
    if($('proptip')) $('proptip').style.display = '';
    if($('propname')) $('propname').style.opacity = st.who === 'nar' ? 0 : 1;
    if($('proptx')) $('proptx').classList.toggle('nar', st.who === 'nar');
    if(st.emo) propFigSet(st.emo);
    clearInterval(propTimer); propFull = st.zh || ''; propTyping = 1;
    let k = 0;
    propTimer = setInterval(()=>{
      k++; if($('proptx')) $('proptx').textContent = propFull.slice(0, k);
      if(k >= propFull.length){
        clearInterval(propTimer); propTyping = 0;
        if(st.clip && VOICE_PACK[st.clip]) ttsPlayClip(st.clip);
      }
    }, 26);
  }
  function propEnd(){
    if($('propc')) $('propc').classList.remove('on');
    document.body.classList.remove('prop');
    propOn = 0; propChoosing = 0; propTyping = 0; clearInterval(propTimer);
    const d = S.data[L_INDEX()]; if(d){ d.prop = 0; d.propAuto = 1; d.loveCg = 0; }
    save(); if(S.cur === L_INDEX()) render(); updHud();
  }
  if($('propc')) $('propc').onclick = ()=>{
    if(!propOn || propChoosing) return;
    if(propTyping){ clearInterval(propTimer); if($('proptx')) $('proptx').textContent = propFull; propTyping = 0; return; }
    propRun(propIdx + 1);
  };

  function loveWords(raw){
    const li = L_INDEX(), d = S.data[li]; if(li < 0 || !d) return 0;
    const t = String(raw);
    const a = (t.match(/我爱你/g)||[]).length, b = (t.match(/我喜欢你/g)||[]).length;
    let dLove = 0, dMood = 0, dAnger = 0;
    if(a){ dLove += 10*a; dMood += 1*a; dAnger += 10*a; }
    if(b){ dLove += 5*b; dMood += 1*b; dAnger += 6*b; }
    if(!a && !b && SWEET.test(t)){ dLove += 2; dMood += 1; dAnger += 4; }
    if(!dLove && !dMood && !dAnger) return 0;
    if(!d.breakOn){
      d.love = Math.max(-100, Math.min(100, (d.love||0) + dLove));
      d.mood = Math.max(0, Math.min(100, (d.mood||0) + dMood));
      d.anger = Math.max(0, Math.min(100, (d.anger||0) - dAnger));
    }
    const said = !!(a || b || SWEET.test(t));
    if(said) d.iLoveN = (d.iLoveN||0) + 1;
    d.iLoveAll = (d.iLoveAll || 0) + a;
    d.iLove = (d.iLove || 0) + a;
    updHud(); save();
    if(said && propReady(d)){ propStart(); return dLove; }
    const need = d.loveCgEver ? 100 : 10;
    if(a && d.iLove >= need && !d.loveCg && !d.breakOn && !d.hold) startLoveCG();
    return dLove;
  }

  /* 依赖 CG */
  function holdShow(second){ const w = $('holdc'), im = $('holdimg'); if(w && im){ im.src = second ? 'cgs/cg_l_hold2.webp' : 'cgs/cg_l_hold1.webp'; w.classList.add('on'); } }
  function holdHide(){ if($('holdc')) $('holdc').classList.remove('on'); if($('holdimg')) $('holdimg').src = 'cgs/cg_l_hold1.webp'; }
  function holdCheck(){
    const li = L_INDEX(), d = S.data[li];
    if(li < 0 || !d || d.breakOn || d.hold || d.loveCg) return false;
    if(d.love < 50){ d.wasLow = 1; d.secure = 0; d.secureLeft = 0; return false; }
    if(!d.wasLow || S.cur !== li) return false;
    d.wasLow = 0; d.hold = 1; d.holdAsk = 1; d.secure = 0; d.secureLeft = 0;
    inp.placeholder = '对着他说：我爱你';
    holdShow(false);
    const line = '（他抬手挡了一下眼睛，指缝里还在往下掉）\n……别看。我知道我这样很难看。\n刚才有一瞬间，我以为你要走。\n别走。\n（他放下手，眼圈红着，看着你）我很爱你。\n……你爱不爱我。';
    d.msgs.push({r:'assistant', c:line});
    ttsSpeak(line, {key:'c'}, '……見ないで。君を、すごく愛してる。ねえ、僕のこと、愛してる？', false, 'v_l_hold1');
    render(); updHud(); save();
    return true;
  }
  function holdAnswer(raw){
    const li = L_INDEX(), d = S.data[li]; if(!d || !d.holdAsk) return 'miss';
    if(/我爱你/.test(raw)){
      d.hold = 0; d.holdAsk = 0; d.wasLow = 0; d.secure = 1; d.secureLeft = 5;
      inp.placeholder = '说点什么……';
      d.msgs.push({r:'assistant', c:'（他呼出一口气，像终于把你抓回了手里）\n……嗯。别放开我。'});
      ttsSpeak('……嗯。别放开我。', {key:'c'}, '……うん。もう、離さないで。', false, 'v_l_hold3');
      holdShow(true);
      setTimeout(()=>{ holdHide(); if(S.cur===li) render(); updHud(); }, 2600);
      save(); return 'yes';
    }
    d.anger = Math.min(100, (d.anger||0) + 10);
    d.msgs.push({r:'assistant', c:'（他没有动，只是很慢地眨了一下眼）\n……不对。不是这句。\n看着我说：我爱你。'});
    ttsSpeak('看着我说：我爱你。', {key:'c'}, '僕を見て言って。愛してる、って。', false, 'v_l_hold2');
    if(S.cur === li) render(); save(); updHud();
    return 'no';
  }

  /* 破防 CG 序列 */
  const BREAK_CG = ['cgs/cg_l_break1.webp','cgs/cg_l_break2.webp','cgs/cg_l_break3.webp','cgs/cg_l_break4.webp','cgs/cg_l_break5.webp','cgs/cg_l_break6.webp'];
  const BREAK_WORDS = [
    ['我对你来说究竟算什么？',6,11,19,-3,0.0,6.2],['我爱你。',55,7,26,4,1.1,5.0],
    ['我才是你最好的选择。',10,25,13,2,2.3,6.6],['选择我。',68,29,22,-5,0.6,4.8],
    ['不要再看别人了。',4,41,15,1,3.1,6.0],['我爱你。',55,45,12,-2,1.7,5.6],
    ['我对你来说究竟算什么？',16,57,11,3,2.7,7.0],['选择我。',74,59,14,-3,4.0,5.2],
    ['我才是你最好的选择。',2,70,10,1,0.9,6.8],['不要再看别人了。',56,77,12,2,3.5,5.8],
    ['选择我。',30,34,9,-1,4.6,7.4],['我爱你。',36,68,17,5,5.2,5.4]
  ];
  const BREAK_CHAPTER = {
    2:{zh:'……选我。', ja:'…僕を選んで。', clip:'v_l_b3'},
    3:{zh:'不要离开我。', ja:'行かないで。お願い。', clip:'v_l_b4'},
    4:{zh:'我对你来说，到底算什么。', ja:'僕は、君にとって何なの。', clip:'v_l_b5'},
    5:{zh:'我这样……算什么。', ja:'こんな僕で、何なの。', clip:'v_l_b6'}
  };
  let breakAudio = null, bgmDuckKeep = null;
  function breakOn(){ return !!(S.data[S.cur] && S.data[S.cur].breakOn); }
  function showBreak(i){
    const d = S.data[S.cur], last = i >= BREAK_CG.length - 1;
    d.breakIdx = i;
    if($('mkimg')) $('mkimg').style.backgroundImage = 'url(' + BREAK_CG[Math.min(i, BREAK_CG.length-1)] + ')';
    if($('mkc')) $('mkc').textContent = (i>=2 && BREAK_CHAPTER[i]) ? BREAK_CHAPTER[i].zh : '你爱不爱我。';
    const op = $('mkopts'), forced = i >= 2;
    if(op){
      op.innerHTML = '';
      if(forced){
        const b = document.createElement('button'); b.className = 'mkbtn red'; b.textContent = '我爱你';
        b.onclick = ()=> last ? endBreak() : showBreak(i + 1);
        op.appendChild(b);
      }else{
        const y = document.createElement('button'); y.className = 'mkbtn'; y.textContent = '爱'; y.onclick = endBreak;
        const n = document.createElement('button'); n.className = 'mkbtn ghost'; n.textContent = '不爱'; n.onclick = ()=>showBreak(i + 1);
        op.appendChild(y); op.appendChild(n);
      }
    }
    if(!forced) ttsSpeak('你爱不爱我。', {key:'c'}, '僕のこと、愛してる？', false, 'v_l_break_q');
    else if(BREAK_CHAPTER[i]){
      const L = BREAK_CHAPTER[i];
      d.msgs.push({r:'assistant', c:L.zh});
      if(S.cur === L_INDEX()) render();
      ttsSpeak(L.zh, {key:'c'}, L.ja, false, L.clip);
      setTimeout(()=>{ if(breakOn()) ttsPlayClip(['v_l_b7','v_l_b8'][(i-2)%2]); }, 900);
    }
    if($('mkdots')) $('mkdots').innerHTML = BREAK_CG.map((_,k)=>'<s class="'+(k===i?'on':'')+'"></s>').join('');
    if($('mkred')){
      const n = [3,5,7,9,11,12][Math.max(0, Math.min(5, i||0))];
      $('mkred').innerHTML = BREAK_WORDS.slice(0, n).map((w,k)=>'<i style="left:'+w[1]+'%;top:'+w[2]+'%;font-size:'+w[3]+'px;--r:'+w[4]+'deg;--dl:'+(0.25+k*0.38).toFixed(2)+'s;--d:'+w[6]+'s">'+w[0]+'</i>').join('');
    }
    document.body.classList.add('break');
  }
  function enterBreak(){
    const d = S.data[S.cur]; d.breakOn = 1; d.love = 20; d.anger = 100;
    const a = bgmEl(); if(a){ bgmDuckKeep = BGM_VOL; a.volume = 0; }
    try{ breakAudio = breakAudio || new Audio('audio/bgm_break_01.mp3'); breakAudio.loop = true; breakAudio.volume = 0.34; breakAudio.currentTime = 0; breakAudio.play().catch(()=>{}); }catch(e){}
    showBreak(0); updHud(); save();
  }
  function endBreak(){
    const d = S.data[S.cur];
    d.breakOn = 0; d.breakIdx = 0; d.anger = 0; d.doubt = 0; d.wasLow = 0; d.hold = 0; d.holdAsk = 0; d.secure = 0; d.secureLeft = 0; d.love = 80;
    holdHide(); document.body.classList.remove('break');
    if($('mkimg')) $('mkimg').style.backgroundImage = '';
    if($('mkopts')) $('mkopts').innerHTML = '';
    if($('mkred')) $('mkred').innerHTML = '';
    if(breakAudio){ try{ breakAudio.pause(); breakAudio.currentTime = 0; }catch(e){} }
    const a = bgmEl(); if(a && bgmDuckKeep != null){ a.volume = bgmDuckKeep; bgmDuckKeep = null; }
    updHud(); save(); showFig('blush_smile');
    bubble('', '（他像是终于听见了。低下头，笑一点一点回来。）', true);
  }
  function alertApply(raw, prevAnger){
    const d = S.data[S.cur];
    let a = (typeof angerGuard === 'function') ? angerGuard(raw, prevAnger) : prevAnger;
    if(/左见|林创|saken|rinso/i.test(raw)) a += 10;
    if(/不爱你|不爱你了|不喜欢你了|讨厌你|不想要你/.test(raw)) a += 10;
    a = Math.min(100, a);
    if(a > prevAnger){
      const dec = Math.floor(a/10) - Math.floor(prevAnger/10);
      if(dec > 0) d.love = Math.max(-100, d.love - dec);
    }
    d.anger = a;
    if(!d.breakOn && (a >= 100 || d.love <= 0)) enterBreak();
  }

  /* ---------- 4. 「修罗场来喽」（校园随机偶遇 + 选跟谁走 + 先行离开/同行 + 错峰微信联动） ---------- */
  const FIGT = {
    '640x1197':{face:292,topR:0.0000}, '640x1241':{face:277,topR:0.0000},
    '640x1360':{face:353,topR:0.0010}, '640x1375':{face:338,topR:0.0022},
    '640x1438':{face:350,topR:0.0010}, '640x1647':{face:350,topR:0.0000},
    '640x1677':{face:356,topR:0.0000}, '640x1810':{face:347,topR:0.0006},
    '875x1650':{face:328,topR:0.0642}
  };
  const GIMG = { c:$('fig'), a:$('figA'), b:$('figB') };
  const GRP_NC = { c:'#ab8de6', a:'#cc4b4b', b:'#a2c9f4' };
  const GRP_K2 = {'c':'c','l':'c','load':'c','saken':'a','a':'a','左见':'a','rinso':'b','b':'b','林创':'b'};
  const CAMPUS_SCENES = [
    { key:'sch_corridor', name:'学校走廊' },
    { key:'sch_roof',     name:'学校天台' },
    { key:'sch_road',     name:'林荫道' },
    { key:'sch_gate',     name:'校门口' },
    { key:'sch_music',    name:'音乐教室' },
    { key:'sch_artroom',  name:'画室' }
  ];
  const CHAR_DEFAULT_SCENE = { c:'lib_1', a:'bg_street', b:'sch_artroom' };

  let grpOn = false, grpBusy = false, grpAtmos = 'normal', grpSoloTalk = '', grpInteract = false, grpAutoT = null, grpCur = null, grpPending = null, grpKicking = false;
  let grpQ = [], grpQI = 0, grpTypeT = null, grpTypeRes = null, grpHoldT = null, grpWaitRes = null, grpTypingFull = null;
  let grpCurScene = 'sch_corridor', grpLastScene = '';
  if(!S.grp || typeof S.grp !== 'object') S.grp = {};
  if(!Array.isArray(S.grp.msgs)) S.grp.msgs = [];

  function grpIdx(k){ return CHARS.findIndex(c=>c.key===k); }
  function grpAutoStop(){ grpInteract = false; clearTimeout(grpAutoT); grpAutoT = null; }
  function grpHint(on){ const n = $('grpNext'); if(n) n.classList.toggle('on', !!on); }
  function grpClearLine(){ if($('grpWho')) $('grpWho').innerHTML = ''; if($('grpTx')) $('grpTx').innerHTML = ''; grpHint(false); }
  function grpFlush(){
    grpQ = []; grpQI = 0;
    clearInterval(grpTypeT); grpTypeT = null; grpTypingFull = null;
    if(typeof grpTypeRes === 'function'){ const tr = grpTypeRes; grpTypeRes = null; tr(); }
    clearTimeout(grpHoldT); grpHoldT = null;
    if(typeof grpWaitRes === 'function'){ const wr = grpWaitRes; grpWaitRes = null; wr(); }
  }
  function playFigEnter(el, delayMs, durMs){
    if(!el) return;
    const dur = durMs || 560;
    const run = ()=>{
      el.style.setProperty('--enter-dur', (dur/1000).toFixed(2) + 's');
      el.classList.remove('ebFigEnter');
      void el.offsetWidth;
      el.classList.add('ebFigEnter');
      clearTimeout(el._enterT);
      el._enterT = setTimeout(()=>{ el.classList.remove('ebFigEnter'); el.style.removeProperty('--enter-dur'); }, dur + 90);
    };
    if(delayMs > 0) setTimeout(run, delayMs);
    else run();
  }
  function grpSceneName(){ return SCENE_NAMES[grpCurScene] || '学校走廊'; }

  function setTopExitBtn(label, handler){
    const btn = $('duoExitBtn'); if(!btn) return;
    const svg = btn.querySelector('svg');
    btn.innerHTML = (svg ? svg.outerHTML : '') + label;
    btn.onclick = handler;
  }

  function applyGrpSceneBg(scKey){
    grpCurScene = scKey || 'sch_corridor';
    const src = SRC[grpCurScene] || '', bi = $('bgimg'), sh = $('bgshade');
    if(src && bi){ bi.style.backgroundImage = 'url("'+src+'")'; bi.classList.add('on'); if(sh) sh.classList.add('on'); if($('glow')) $('glow').style.opacity = '.22'; }
    const tx = $('locPillTx');
    if(tx) tx.textContent = grpSceneName() + ' · 修罗场来喽';
  }

  function pickCampusScene(){
    const pool = CAMPUS_SCENES.filter(s => s.key !== grpLastScene);
    const pick = pool[Math.floor(Math.random() * pool.length)] || CAMPUS_SCENES[0];
    grpLastScene = pick.key;
    return pick;
  }

  function matchSceneByReason(reason, chKey){
    const r = String(reason || '');
    if(/咖啡|奶茶|甜品|下午茶/.test(r)) return 'mall_cafe';
    if(/图书馆|看书|自习|写作业|学习/.test(r)) return 'lib_1';
    if(/逛街|商场|买东西|购物/.test(r)) return 'mall_2';
    if(/吃饭|餐厅|晚饭|午饭|宵夜|饿/.test(r)) return 'rest_2';
    if(/游戏|电玩|游乐场/.test(r)) return 'arcade';
    if(/雪山|滑雪/.test(r)) return 'snow_mtn';
    if(/酒吧|喝酒|演出|乐队/.test(r)) return 'bg_bar_room';
    if(/画画|画室|美术/.test(r)) return 'sch_artroom';
    if(/钢琴|音乐/.test(r)) return 'sch_music_piano';
    if(/樱花|散步|走走/.test(r)) return 'sak_1';
    if(/天台|吹风/.test(r)) return 'sch_roof';
    if(/快递|驿站/.test(r)) return 'cainiao';
    return CHAR_DEFAULT_SCENE[chKey] || 'sch_road';
  }

  /* 错峰发送微信消息（被拒绝或被留下的角色不会同时轰炸，错开 3.5s ~ 11s） */
  function sendStaggeredWx(charKeys, scenarioDesc, fallbackMap){
    const list = (charKeys || []).filter(k => k && !(S.phone && S.phone.deleted && S.phone.deleted[k]) && !(S.phone && S.phone.blocked && S.phone.blocked[k]));
    if(!list.length) return;
    let delay = 3400 + Math.floor(Math.random() * 1800);
    list.forEach((k, idx)=>{
      const waitMs = idx === 0 ? delay : (delay += 5200 + Math.floor(Math.random() * 3200));
      setTimeout(async ()=>{
        const ci = grpIdx(k), d = S.data[ci]; if(!d) return;
        let txt = (fallbackMap && fallbackMap[k]) || '……刚才就这么走了？回我一下消息。';
        const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled: !!(CFG.base && CFG.key), base: ebApiEndpoint(CFG.base), key: CFG.key, model: CFG.model };
        if(api.enabled && CFG.autoApiMode !== 'off'){
          try{
            const res = await fetch(api.base, {
              method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
              body: JSON.stringify({
                model: api.model, temperature: 0.88, max_tokens: 180,
                messages: [
                  {role:'system', content: CHARS[ci].persona + '\n【情境】' + scenarioDesc + '\n请发一条简短的微信消息给她（32字以内，贴合人设，不要加动作括号）。'},
                  {role:'user', content:'（给她发一条微信消息）'}
                ]
              })
            });
            const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
            if(out) txt = stripMeta(out).replace(/[“”"]/g, '').slice(0, 72);
          }catch(e){}
        }
        const mid = (typeof makeMsgId === 'function') ? makeMsgId() : ('m_' + Date.now() + '_' + k);
        const tm = (typeof bjTimeHM === 'function') ? bjTimeHM() : '';
        d.msgs.push({ r:'assistant', c:txt, wx:1, mid, tm, t:Date.now() });
        if(S.phone && S.phone.unread && !(S.phone.mute && S.phone.mute[k])){
          S.phone.unread[k] = (S.phone.unread[k] || 0) + 1;
        }
        save();
        if(typeof syncPhoneBadges === 'function') syncPhoneBadges();
        if($('mPhone') && $('mPhone').classList.contains('on')){
          if(typeof paintPhone === 'function') paintPhone();
        }else if(typeof showMetaBanner === 'function'){
          if(!(S.phone && S.phone.mute && S.phone.mute[k])) showMetaBanner(txt, k);
        }
      }, waitMs);
    });
  }

  /* 多套校园偶遇开场预设（无语无奈 + 各自想带你走） */
  function campusOpenPreset(scName){
    const SETS = [
      [
        {k:'a', emo:'cold', t:'（左见停住脚步，看见另外俩人直接无语地啧了一声，顺手朝你伸手）……怎么在'+scName+'都能撞见他俩？走，跟本主唱去吹风，别在这儿挤着了。'},
        {k:'b', emo:'worry', t:'（林创无奈地轻叹了口气，却还是温和地看向你）……本来想在'+scName+'等你一起去画室的。人这么多你会不会累？要不……先跟我走吧。'},
        {k:'c', emo:'flat', t:'（Load 紫瞳凉凉扫过他俩，语气平静得发冷，朝你伸出手）……真是走到哪都能撞见多余的噪音。亲爱的，别理他们，跟我回图书馆。'}
      ],
      [
        {k:'c', emo:'closed', t:'（Load 看着前后脚凑过来的两个人，眉梢微不可察地蹙了一下）……明明是我先在'+scName+'等到你的。亲爱的，这里太吵了，我们换个安静的地方，好吗？'},
        {k:'a', emo:'grin', t:'（左见直接翻了个白眼，顺手拉住你的手腕晃了晃）喂喂，班长大人少往自己脸上贴金啊！别听他念经了，跟我溜出去喝咖啡呗？'},
        {k:'b', emo:'smile', t:'（林创站在半步之外，轻轻弯起眼睛，声音很软）……你们两个每次一见面就要吵起来。……如果你觉得烦，我可以带你去安静一点的地方。'}
      ],
      [
        {k:'b', emo:'think', t:'（林创停下脚步，看着同样出现在'+scName+'的另外两人，轻轻叹气）……还以为今天只有我来接你。……既然撞上了，你想先去哪里？我陪你。'},
        {k:'a', emo:'cold', t:'（左见把吉他往肩后一甩，满脸无语）行吧，学校就这么点大，走哪儿都能凑齐。别站着发呆了，跟我走，我带你去好玩的地方。'},
        {k:'c', emo:'flat', t:'（Load 走近半步把你往自己这边带了带，紫瞳安静落在你脸上）……他们只会耽误你的时间，亲爱的。跟我走，好不好？'}
      ]
    ];
    return SETS[Math.floor(Math.random() * SETS.length)];
  }

  function fallbackDimFor(k, src){
    const s = String(src || '');
    if(k === 'a') return /a_jk/.test(s) ? [640, 1197] : [640, 1241];
    if(k === 'b') return /b_casual/.test(s) ? [640, 1438] : [640, 1677];
    if(/c_tee_nb/.test(s)) return [640, 1375];
    if(/c_ap/.test(s)) return [875, 1650];
    if(/c_think/.test(s)) return [640, 1810];
    return [640, 1647];
  }

  const GRP_ROLE_SCALE = { a:1.09, c:0.94, b:1.00 };

  function layoutThreeSprites(){
    const W = window.innerWidth, H = window.innerHeight;
    const isPort = H >= W, isNarrow = isPort && (W / H) < 0.56;
    const faceSize = isPort
      ? Math.min(H * 0.146, W * (isNarrow ? 0.285 : 0.235))
      : Math.min(W * 0.166, H * 0.250);
    const baseTop = Math.round(H * (isPort ? (isNarrow ? 0.215 : 0.188) : 0.145));
    let figH = 0;
    ['c','a','b'].forEach(k=>{
      const im = GIMG[k]; if(!im || !im.getAttribute('src')) return;
      if(!im.complete || !im.naturalWidth){
        im.onload = ()=>{ if(grpOn || (duoOn && duoMembers.length >= 3)) layoutThreeSprites(); };
      }
      const fb = fallbackDimFor(k, im.getAttribute('src'));
      const nw = im.naturalWidth || fb[0], nh = im.naturalHeight || fb[1];
      const m = FIGT[nw+'x'+nh] || {face:Math.round(nw*0.54), topR:0};
      const roleS = GRP_ROLE_SCALE[k] || 1;
      const iw = Math.round(faceSize * roleS * nw / m.face), ih = Math.round(iw * nh / nw);
      im.style.width = iw+'px'; im.style.height = ih+'px';
      const drop = k==='c' ? Math.round(H * 0.018) : (k==='b' ? Math.round(H * 0.030) : 0);
      im.style.top = Math.round(baseTop - m.topR*ih + drop) + 'px';
      if(k === 'c') figH = ih;
    });
    const cl = $('figCloth'), cf = GIMG.c;
    if(cl && cf){
      if(cl.classList.contains('on') && cf.getAttribute('src') && figH){
        cl.style.width = 'auto'; cl.style.height = figH + 'px'; cl.style.top = cf.style.top;
      }else{
        cl.style.width = ''; cl.style.height = ''; cl.style.top = '';
      }
    }
  }
  function grpLayout(){ if(grpOn) layoutThreeSprites(); }

  function grpSpot(k){
    const userS = (typeof figScaleFactor === 'function') ? figScaleFactor() : 1;
    const isPort = window.innerHeight >= window.innerWidth;
    const litS = isPort ? 1.09 : 1.11;
    const dimS = 0.98;
    ['c','a','b'].forEach(kk=>{
      const im = GIMG[kk]; if(!im) return;
      const on = (kk === k);
      const sc = k == null ? 1 : (on ? litS : dimS);
      im.style.transform = 'translateX(-50%) scale(' + (userS * sc).toFixed(3) + ')';
      im.style.filter = on ? 'brightness(1.03) drop-shadow(0 10px 26px rgba(0,0,0,.62))' : (k == null ? 'brightness(.88)' : 'brightness(.56) grayscale(.38)');
      im.style.zIndex = on ? 6 : (kk==='c' ? 3 : (kk==='a' ? 2 : 1));
    });
    const cl = $('figCloth');
    if(cl && cl.classList.contains('on')){
      const on = (k === 'c');
      const sc = k == null ? 1 : (on ? litS : dimS);
      cl.style.transform = 'translateX(-50%) scale(' + (userS * sc).toFixed(3) + ')';
      cl.style.filter = on ? 'brightness(1.03)' : (k == null ? 'brightness(.88)' : 'brightness(.56) grayscale(.38)');
      cl.style.zIndex = on ? 7 : 4;
    }
  }
  function grpSpotOff(){
    ['c','a','b'].forEach(kk=>{ const im = GIMG[kk]; if(im){ im.style.transform=''; im.style.filter=''; im.style.zIndex=''; } });
    if($('figCloth')){ $('figCloth').style.transform=''; $('figCloth').style.filter=''; $('figCloth').style.zIndex=''; }
  }

  function grpPaint(k, emo){
    const ci = grpIdx(k); if(ci < 0) return;
    const ch = CHARS[ci], d = S.data[ci] || {};
    ch.outfit = (d.outfit && ch.outfits.some(o=>o[0]===d.outfit)) ? d.outfit : ch.outfits[0][0];
    const src = pickSrc(ci, emo || ch.base), im = GIMG[k];
    if(!im) return;
    if(src && im.getAttribute('src') !== src) im.src = src;
    im.classList.add('on');
    if(k === 'c') applyCloth(ci);
    if(grpOn) grpLayout();
    else if(duoOn && duoMembers.length >= 3) duoLayout();
  }

  function grpCleanMeta(t){
    const s = String(t || ''); if(!s) return s;
    const BAD = ['要体现','不要写旁白','只写台词','每句不超过','写作要求','提示词','系统说明','系统提示','指令','设定里'];
    const out = s.split(/(?<=[。！？!?；;\n])/).filter(p=>!BAD.some(b=>p.indexOf(b)>=0)).join('').replace(/\s+/g,' ').trim();
    return out || '……';
  }
  function grpRich(text0, n){
    const text = grpCleanMeta(text0); let out = '', act = 0;
    for(let i=0; i<Math.min(n, text.length); i++){
      const ch = text[i];
      if(ch==='（'||ch==='('){ out += '<span class="act">'; act++; }
      out += ch==='\n' ? '<br>' : (ch==='<'?'&lt;':(ch==='>'?'&gt;':(ch==='&'?'&amp;':ch)));
      if((ch==='）'||ch===')') && act>0){ out += '</span>'; act--; }
    }
    while(act-- > 0) out += '</span>';
    return out;
  }
  function grpShowLine(k, txt){
    const ci = grpIdx(k), ch = CHARS[ci] || CHARS[0];
    if($('grpWho')) $('grpWho').innerHTML = '<span class="nm" style="color:'+(GRP_NC[k]||'#b4a7c9')+'">'+(ch.disp||ch.name)+'</span><span class="en">'+String(ch.en||'')+'</span>';
    if($('grpTx')) $('grpTx').innerHTML = grpRich(String(txt||''), String(txt||'').length);
    grpSpot(k); grpHint(false);
  }
  function grpRender(scroll){
    const box = $('gchat'); if(!box) return;
    box.innerHTML = S.grp.msgs.map(m=>{
      if(m.r === 'user') return '<div class="gm me">'+fmt(m.c)+'</div>';
      const ch = CHARS[grpIdx(m.k)] || CHARS[0];
      return '<div class="gm" style="border-left-color:'+(ch.color||'#8b5cff')+'"><b style="color:'+(ch.color||'#8b5cff')+'">'+(ch.disp||ch.name)+'</b>'+fmt(m.c)+'</div>';
    }).join('');
    if(scroll !== false) box.scrollTop = box.scrollHeight;
  }

  function parseGrp(out){
    const t = String(out||'').replace(/```(?:json)?/gi,'').trim();
    const i0 = t.indexOf('['), i1 = t.lastIndexOf(']');
    if(i0 >= 0 && i1 > i0){
      try{
        const arr = JSON.parse(t.slice(i0, i1+1));
        if(Array.isArray(arr)){
          const list = [];
          arr.forEach(o=>{
            if(!o || typeof o !== 'object') return;
            const k = GRP_K2[String(o.k||o.who||o.name||'').toLowerCase()] || GRP_K2[String(o.k||o.who||o.name||'')] || null;
            const txt = String(o.t||o.text||o.c||o.content||'').trim();
            if(k && txt) list.push({k, t:txt, love:+(o.love||0)||0, anger:+(o.anger||0)||0, mood:o.mood==null?null:o.mood, emo:o.emo||null});
          });
          if(list.length) return list.slice(0,9);
        }
      }catch(e){}
    }
    const res = [];
    String(out||'').split('\n').forEach(raw=>{
      let s = raw.trim().replace(/^[\-*•·>#\s]+/,'').replace(/\*\*/g,'').replace(/__+/g,'').trim();
      if(!s) return;
      let k = null, body = s;
      let m = s.match(/^[\[【(（]\s*(c|a|b|l|load|saken|rinso|左见|林创)\s*[\]】)）]\s*[:：]?\s*([\s\S]*)$/i)
           || s.match(/^(L|Load|左见|Saken|林创|Rinso|c|a|b)\s*(?:[（(][^)）]{0,12}[)）])?\s*[：:、\-—]\s*([\s\S]*)$/i);
      if(m){ k = GRP_K2[String(m[1]).toLowerCase()] || GRP_K2[m[1]] || null; body = m[2]; }
      if(!k){ if(res.length) res[res.length-1].t += s; return; }
      let love = 0, anger = 0, mood = null, emo = null;
      body = body.replace(/[\[【]\s*(love|anger|mood|emo)\s*[:：]\s*([^\]】\s]+)\s*[\]】]/gi, (_, tag, v)=>{
        tag = tag.toLowerCase();
        if(tag==='love') love = parseInt(v,10)||0;
        else if(tag==='anger') anger = parseInt(v,10)||0;
        else if(tag==='mood') mood = Math.max(0,Math.min(100,parseInt(v,10)||0));
        else if(tag==='emo') emo = String(v).toLowerCase();
        return '';
      }).replace(/[\[【][^\]】]*[\]】]/g,'').trim();
      if(body) res.push({k, t:body, love, anger, mood, emo});
    });
    return res.slice(0,9);
  }

  function grpSys(){
    const her = CFG.herName || '她';
    const gn = CFG.gameName ? ('（游戏名「'+CFG.gameName+'」）') : '';
    const up = CFG.userPersona ? ('\n【她的人设档案】' + CFG.userPersona + '\n') : '';
    const soloRec = ['c','a','b'].map(k=>{
      const ci = grpIdx(k), ms = (ci>=0 && S.data[ci] && S.data[ci].msgs) || [];
      const rec = ms.filter(m=>!m.g && !m.wx).slice(-4);
      return rec.length ? ('【'+CHARS[ci].name+'单独跟她聊过】'+rec.map(m=>(m.r==='user'?'她：':'他：')+String(m.c||'').slice(0,55)).join(' / ')) : '';
    }).filter(Boolean).join('\n');
    const outfits = ['c','a','b'].map(k=>{
      const ci = grpIdx(k); if(ci < 0) return '';
      const ch = CHARS[ci], d = S.data[ci] || {}, co = d.outfit || ch.outfits[0][0];
      const op = ch.outfits.find(x=>x[0]===co);
      return ch.name + '穿「' + (op?op[1]:co) + '」' + (d.justChangedOutfit?'(刚换上)':'');
    }).join('；');
    return '你们三个在学校的「'+grpSceneName()+'」撞见了。'+her+gn+'也在'+up+'\n'
      +'【谁是谁（绝不串味）】\n'
      +'- c = L(Load)：灰发紫瞳学生会长、世界管理员，完美温柔但缺乏同理/偏执/双标，只在意'+her+'一人。\n'
      +'- a = 左见(Saken)：红发乐队主唱，186cm，表面张扬主动、内里敏感焦虑细心，爱滑雪咖啡钢琴、讨厌蓝莓甜腻。\n'
      +'- b = 林创(Rinso)：白衬衫画室少年，177cm，温和慢语多省略号、暗藏白月光小心机，爱蛋糕马卡龙、讨厌剁肉声雷声辣椒。\n'
      +'【修罗场与互动】三人在校园撞见都很无语无奈、都想单独带'+her+'走；L与左见明着争宠互怼，林创趁机低声把话头拨给'+her+'。\n'
      +'【格式·严格】一行一个人，行首只允许 [c] / [a] / [b]，每句不超过45字，行尾可加 [emo:表情] [love:±数] [anger:±数] [mood:数]。\n'
      +'c:'+CHARS[0].emos.join('/')+' | a:'+CHARS[1].emos.join('/')+' | b:'+CHARS[2].emos.join('/')+'\n'
      +soloRec+'\n'+timePromptOf(S.grp._prevAt != null ? S.grp._prevAt : S.grp.lastAt)+'\n'
      +'【当前场景与穿着】校园场景「'+grpSceneName()+'」；'+outfits+'\n'
      +(typeof grpMemoryPrompt === 'function' ? grpMemoryPrompt() : '')
      +(typeof getCalLightPrompt === 'function' ? getCalLightPrompt() : '')
      +(grpAtmos==='shura' ? '\n【氛围·修罗场拉满】三人争宠吃醋情绪全面升级！\n' : (grpAtmos==='pamper' ? '\n【氛围·轮流哄你】三人休战专心温柔哄她。\n' : ''))
      +(grpSoloTalk ? ('\n【点名发言】本轮只输出 ['+grpSoloTalk+'] 一人的发言！\n') : '');
  }

  async function grpAsk(playerText, imgDataUrl){
    const messages = [{role:'system', content:grpSys()}];
    const hn = Math.max(10, Math.min(200, parseInt(CFG.histN, 10) || 20));
    S.grp.msgs.slice(-hn).forEach(m=>{
      messages.push(m.r === 'user' ? {role:'user', content:m.c} : {role:'assistant', content:'['+m.k+']'+m.c});
    });
    const uTxt = playerText || '（她没说话。你们三个继续聊，互相接话，不要对着她说话。）';
    messages.push(imgDataUrl ? {role:'user', content:[{type:'text', text:uTxt},{type:'image_url', image_url:{url:imgDataUrl}}]} : {role:'user', content:uTxt});
    const call = mt => fetch(ebApiEndpoint(CFG.base), {
      method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
      body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:Math.max(mt, ebMaxTok()), messages})
    }).then(r=>r.json());
    const pick = js => { const m = js?.choices?.[0]?.message; return m ? String(m.content || m.reasoning_content || '').trim() : ''; };
    let js = await call(1400), out = pick(js);
    if(!out){ js = await call(2800); out = pick(js); }
    if(!out) throw new Error(js?.error?.message || '模型没出声');
    return out;
  }

  async function grpAskEvent(eventPrompt, fallbackList){
    if(!CFG.base || !CFG.key || CFG.autoApiMode === 'off') return fallbackList;
    if($('grpWho')) $('grpWho').innerHTML = '';
    if($('grpTx')) $('grpTx').innerHTML = '<span style="color:#8f8296;font-size:13px">……</span>';
    try{
      const rawOut = await grpAsk('（系统事件：' + eventPrompt + ' 请三个人按 [a]/[b]/[c] 每人说 1 句反应，绝不 OOC。）');
      const parsed = parseGrp(rawOut);
      const seen = {}, uniq = parsed.filter(it => seen[it.k] ? false : (seen[it.k] = 1, true));
      if(uniq.length >= 2) return uniq;
    }catch(e){}
    return fallbackList;
  }

  function grpCheckKick(){
    if(!grpOn || grpKicking) return false;
    const li = L_INDEX(), d = S.data[li]; if(!d) return false;
    if((d.love|0)<=0 || (d.anger|0)>=100){
      grpKicking = true;
      playSnapSfx();
      ['a','b'].forEach(k=>{ const im = GIMG[k]; if(im){ im.style.transition='opacity .65s'; im.style.opacity='0'; im.classList.remove('on'); } });
      const line = '（他抬手在空气里轻轻一划——左边那个、右边那个，一起没有了。房间只剩他站在原地看着你）……我说过，我这儿不留别人。现在，只有我们两个了。';
      S.grp.msgs.push({r:'assistant', k:'c', c:line});
      d.anger = 0; if((d.love|0)<=0) d.love = 1;
      updHud(); grpRender(); grpFlush(); grpShowLine('c', line); save();
      setTimeout(()=>{
        grpKicking = false;
        if(grpOn) grpExit({ targetIdx: li });
      }, 2100);
      return true;
    }
    return false;
  }

  async function grpPlay(list, opts){
    const autoEnd = !!(opts && opts.autoEnd);
    grpQ = (list || []).slice(); grpQI = 0;
    while(grpQI < grpQ.length && grpOn){
      const it = grpQ[grpQI], ci = grpIdx(it.k), ch = CHARS[ci] || CHARS[0];
      if($('grpWho')) $('grpWho').innerHTML = '<span class="nm" style="color:'+(GRP_NC[it.k]||'#b4a7c9')+'">'+(ch.disp||ch.name)+'</span><span class="en">'+String(ch.en||'')+'</span>';
      if(ci >= 0) grpPaint(it.k, it.emo || ch.base);
      grpSpot(it.k); grpCur = it.k;
      S.grp.msgs.push({r:'assistant', k:it.k, c:it.t}); grpRender();
      if(ttsOn){ ttsSpeak(it.t, ch, null); setTimeout(()=>playTone(it.k, it.t), 500); }
      const d = S.data[ci];
      if(d){
        if(d.justChangedOutfit) delete d.justChangedOutfit;
        if(it.love) d.love = Math.max(-100, Math.min(100, Math.round((d.love||0) + it.love * 0.8)));
        if(it.anger) d.anger = Math.max(0, Math.min(100, (d.anger||0) + Math.sign(it.anger)*Math.max(1, Math.round(Math.abs(it.anger)*0.5))));
        if(it.mood != null) d.mood = Math.max(0, Math.min(100, it.mood));
        updHud();
      }
      if(grpCheckKick() || !grpOn) break;
      await new Promise(res=>{
        const full = grpCleanMeta(it.t), tx = $('grpTx');
        let i = 0; grpTypingFull = full; grpTypeRes = res; if(tx) tx.innerHTML = '';
        grpTypeT = setInterval(()=>{
          i++; if(tx) tx.innerHTML = grpRich(full, i);
          if(i >= full.length){
            clearInterval(grpTypeT); grpTypeT = null; grpTypingFull = null;
            const tr = grpTypeRes; grpTypeRes = null; if(typeof tr === 'function') tr();
          }
        }, 28);
      });
      if(!grpOn) break;
      if(autoEnd && grpQI === grpQ.length - 1){
        await new Promise(res=>setTimeout(res, 480));
      }else{
        await new Promise(res=>{ grpWaitRes = res; grpHint(true); });
      }
      grpQI++;
    }
    grpQ = []; grpQI = 0; grpHint(false);
  }

  function grpAdvance(){
    if(!grpOn) return false;
    if(grpTypeT){
      clearInterval(grpTypeT); grpTypeT = null;
      if($('grpTx') && grpTypingFull != null) $('grpTx').innerHTML = grpRich(grpTypingFull, grpTypingFull.length);
      grpTypingFull = null;
      const tr = grpTypeRes; grpTypeRes = null; if(typeof tr === 'function') tr();
      return true;
    }
    if(typeof grpWaitRes === 'function'){ const r = grpWaitRes; grpWaitRes = null; grpHint(false); r(); return true; }
    return false;
  }

  async function grpRound(playerText, imgDataUrl){
    if(grpBusy) return;
    grpBusy = true;
    try{
      if(!CFG.base || !CFG.key){
        const msg = '（还没填 API Key，三个人只能在'+grpSceneName()+'干站着看你。）';
        S.grp.msgs.push({r:'assistant', k:'a', c:msg}); grpRender(); grpShowLine('a', msg); grpBusy = false; save(); return;
      }
      let rawOut = await grpAsk(playerText, imgDataUrl);
      rawOut = String(rawOut||'').replace(/\[memo_grp:\s*([^\]]+)\]/gi, (_, txt)=>{ if(typeof addGrpDailyMemo==='function') addGrpDailyMemo(txt); return ''; });
      let list = parseGrp(rawOut);
      if(!list.length){ const txt = stripMeta(rawOut).slice(0,240); if(txt) list = [{k:'c', t:txt, love:0, anger:0, mood:null, emo:null}]; }
      if(!grpInteract){ const seen = {}; list = list.filter(it=> seen[it.k] ? false : (seen[it.k]=1, true)); }
      if(grpSoloTalk){ const only = list.filter(it=>it.k === grpSoloTalk); if(only.length) list = only; }
      await grpPlay(list);
    }catch(e){
      const errMsg = '（……刚才那一下断掉了，没接上。）';
      S.grp.msgs.push({r:'assistant', k:'b', c:errMsg});
      grpToast('接口：' + String(e && e.message || e).slice(0,60));
      grpRender(); grpShowLine('b', errMsg);
    }
    grpBusy = false; save();
    if(grpPending){ const p = grpPending; grpPending = null; setTimeout(()=>grpRound(p), 260); }
  }

  async function grpAutoRun(){
    if(!grpInteract || !grpOn) return;
    if(grpBusy){ grpAutoT = setTimeout(grpAutoRun, 700); return; }
    if(grpPending){ const p = grpPending; grpPending = null; await grpRound(p); }
    else await grpRound('');
    if(grpInteract && grpOn) grpAutoT = setTimeout(grpAutoRun, 350);
  }

  /* 退出「修罗场来喽」并切换到单人承接 / 或回到独处房间 */
  async function leaveGrpToSolo(targetKey, sceneKey, reasonTxt, rejectedKeys){
    const ci = grpIdx(targetKey), ch = CHARS[ci];
    const scName = SCENE_NAMES[sceneKey] || grpSceneName();
    const memoStr = reasonTxt
      ? ('在学校「'+grpSceneName()+'」撞见三人，我说要去「'+reasonTxt+'」，最后和'+(ch.disp||ch.name)+'一起去了'+scName)
      : ('在学校「'+grpSceneName()+'」撞见三人，最后选择和'+(ch.disp||ch.name)+'一起离开');
    if(typeof addGrpDailyMemo === 'function') addGrpDailyMemo(memoStr);
    if(typeof addDailyMemo === 'function') [0,1,2].forEach(i => addDailyMemo(i, memoStr));
    save();

    grpExit({ targetIdx: ci, sceneKey, skipRender: true });
    const fbMap = {
      c: {ci, emo:'blush_smile', text:'（门一关上，他眼底那点冷意立刻散开，唇角轻轻弯起）……总算把那两个多余的甩掉了。亲爱的，'+(reasonTxt ? ('陪你去'+reasonTxt+'，') : '')+'还是只剩我们两个比较舒服。'},
      a: {ci, emo:'grin', text:'（他拉着你走出几步才长舒一口气，得意地挑眉）哈，算你有眼光！跟本主唱走不比听他俩念经痛快多了？'+(reasonTxt ? ('走吧，去'+reasonTxt+'！') : '')},
      b: {ci, emo:'smile', text:'（他轻轻牵住你的手腕，眉眼弯得很温柔）……刚才人太多了，还好你愿意跟我一起出来。'+(reasonTxt ? ('想去'+reasonTxt+'的话，我陪你慢慢走。') : '')}
    };
    const fb = [fbMap[targetKey] || fbMap.c];
    const followDesc = '刚才在学校「'+grpSceneName()+'」三人修罗场，她选择跟你一起离开来到了「'+scName+'」'+(reasonTxt ? ('（她说想去：'+reasonTxt+'）') : '')+'。请承接刚才把她从修罗场带走的氛围，对她说 1~2 句。';
    const lines = await duoAskEvent(followDesc, [ci], fb, [ci]);
    const fl = lines[0] || fb[0];
    if(fl){
      S.data[ci].msgs.push({r:'assistant', c:'[emo:'+(fl.emo||ch.base)+']'+fl.text});
      save();
      showFig(fl.emo || ch.base, false);
      if(typeof skipTyping === 'function') skipTyping();
      typeOut(quoteLine(fl.text), ()=>{ if(ttsOn) ttsSpeak(fl.text, ch, null); });
    }else render();
    grpToast('和 ' + (ch.disp||ch.name) + ' 一起去了「' + scName + '」');

    // 被拒绝的角色错峰发微信
    if(rejectedKeys && rejectedKeys.length){
      const rejFb = {
        c: '亲爱的，你跟着'+(ch.disp||ch.name)+'走了？……没关系，我记得路，别聊太久。',
        a: '喂，说走就跟'+(ch.disp||ch.name)+'跑了啊？行，待会儿回来记得理我。',
        b: '……看到你和'+(ch.disp||ch.name)+'一起走了。没关系的，玩得开心，记得给我发消息。'
      };
      sendStaggeredWx(rejectedKeys, '刚才在学校「'+grpSceneName()+'」三人修罗场，她没有选你，而是跟着'+(ch.disp||ch.name)+'走了'+(reasonTxt?('（去'+reasonTxt+'）'):'')+'。', rejFb);
    }
  }

  function leaveGrpToHome(reasonTxt, rejectedKeys){
    const memoStr = reasonTxt
      ? ('在学校「'+grpSceneName()+'」修罗场，我说「'+reasonTxt+'」后独自离开了')
      : ('在学校「'+grpSceneName()+'」修罗场，我没说理由直接溜回家了');
    if(typeof addGrpDailyMemo === 'function') addGrpDailyMemo(memoStr);
    if(typeof addDailyMemo === 'function') [0,1,2].forEach(i => addDailyMemo(i, memoStr));
    save();
    grpExit({ toHome: true });
    grpToast('已回到自己的房间');
    if(rejectedKeys && rejectedKeys.length){
      const rejFb = {
        c: reasonTxt ? ('拒绝我同行，自己去'+reasonTxt+'了？……亲爱的，到家记得回我。') : '一句不吭就溜走了？亲爱的，门关上了我也能给你发消息。',
        a: reasonTxt ? ('喂，不带本主唱一起去'+reasonTxt+'是吧？行，回去记得回消息！') : '喂！怎么突然就跑了？刚才在学校话还没说完呢！',
        b: reasonTxt ? ('……好吧，既然你想自己去'+reasonTxt+'，那注意安全，到家告诉我一声。') : '……你刚才走得好快，是不是我们吵到你了？回到家记得休息。'
      };
      sendStaggeredWx(rejectedKeys, reasonTxt ? ('刚才在学校「'+grpSceneName()+'」，她说要「'+reasonTxt+'」，你提出想同行但被她拒绝了。') : ('刚才在学校「'+grpSceneName()+'」三人修罗场，她什么都没说直接溜回家了。'), rejFb);
    }
  }

  /* 开场播完后的「跟谁走 / 留下来」弹窗 */
  function openGrpWalkModal(){
    if(!grpOn) return;
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">修罗场来喽 · 怎么选？</div>'
      + '<div class="ebPopMsg">三个人在「'+escHtml(grpSceneName())+'」都想带你走，你要跟谁离开，还是留下来继续聊？</div>'
      + '<div class="duoLeaveGrid">'
      + '<button type="button" class="duoLeaveCard" data-go="c"><b>跟 Load 走</b><small>去图书馆</small></button>'
      + '<button type="button" class="duoLeaveCard" data-go="a"><b>跟左见走</b><small>去老街</small></button>'
      + '<button type="button" class="duoLeaveCard" data-go="b"><b>跟林创走</b><small>去画室</small></button>'
      + '</div>'
      + '<div class="ebPopBtns"><button type="button" class="ebPopBtn pri" data-stay="1">都不走，就待在这儿</button></div>'
      + '</div>';
    document.body.appendChild(mask);
    mask.querySelectorAll('[data-go]').forEach(btn=>{
      btn.onclick = ()=>{
        const k = btn.dataset.go;
        mask.remove();
        const others = ['c','a','b'].filter(x => x !== k);
        leaveGrpToSolo(k, CHAR_DEFAULT_SCENE[k], '', others);
      };
    });
    mask.querySelector('[data-stay]').onclick = async ()=>{
      mask.remove();
      const stayFb = [
        {k:'a', emo:'laugh', t:'（左见耸耸肩乐了）行啊，你哪儿也不去，那本主唱就陪你在这儿待着呗。'},
        {k:'b', emo:'smile', t:'（林创轻轻弯起眼睛）……只要你也在这里，待在'+grpSceneName()+'也很好。'},
        {k:'c', emo:'closed', t:'（Load 紫瞳柔和了一分）既然是你的决定，亲爱的，我留下陪你。'}
      ];
      grpBusy = true;
      const lines = await grpAskEvent('她决定谁也不跟，就留在「'+grpSceneName()+'」继续和你们三个待在一起。', stayFb);
      await grpPlay(lines);
      grpBusy = false; save();
    };
  }

  /* 填写理由离开后的「有人想同行」弹窗 */
  function openGrpCompanionModal(reasonTxt){
    if(!grpOn) return;
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">有人想和你同行</div>'
      + '<div class="ebPopMsg">听说你要「'+escHtml(reasonTxt)+'」，三个人都表示顺路想陪你一起去：</div>'
      + '<div class="duoLeaveGrid">'
      + '<button type="button" class="duoLeaveCard" data-go="c"><b>和 Load 去</b><small>我陪你</small></button>'
      + '<button type="button" class="duoLeaveCard" data-go="a"><b>和左见去</b><small>正好顺路</small></button>'
      + '<button type="button" class="duoLeaveCard" data-go="b"><b>和林创去</b><small>我也想去</small></button>'
      + '</div>'
      + '<div class="ebPopBtns"><button type="button" class="ebPopBtn" data-no="1">不用了，我自己去</button></div>'
      + '</div>';
    document.body.appendChild(mask);
    mask.querySelectorAll('[data-go]').forEach(btn=>{
      btn.onclick = ()=>{
        const k = btn.dataset.go;
        mask.remove();
        const others = ['c','a','b'].filter(x => x !== k);
        leaveGrpToSolo(k, matchSceneByReason(reasonTxt, k), reasonTxt, others);
      };
    });
    mask.querySelector('[data-no]').onclick = ()=>{
      mask.remove();
      // 随机 1~2 位被拒绝的角色错峰发微信
      const pool = ['c','a','b'].sort(()=>Math.random()-0.5).slice(0, 2);
      leaveGrpToHome(reasonTxt, pool);
    };
  }

  /* 右上角「先行离开」弹窗 */
  function openGrpLeaveModal(){
    if(!grpOn) return;
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">先行离开</div>'
      + '<div class="ebPopMsg">填了理由可能会有人想和你同行；如果想直接退出，点「直接退出」即可（不记入记忆）：</div>'
      + '<div class="ebPopFld"><label>离开理由（选填）</label><input id="grpLeaveInp" type="text" placeholder="例如：去喝咖啡、去图书馆、逛街（留空直接溜走）"></div>'
      + '<div class="ebPopBtns">'
      + '<button type="button" class="ebPopBtn" data-c="1">取消</button>'
      + '<button type="button" class="ebPopBtn" data-direct="1">直接退出</button>'
      + '<button type="button" class="ebPopBtn pri" data-ok="1">离开</button>'
      + '</div></div>';
    document.body.appendChild(mask);
    const close = ()=>mask.remove();
    mask.onclick = e=>{ if(e.target === mask) close(); };
    mask.querySelector('[data-c]').onclick = close;
    mask.querySelector('[data-direct]').onclick = ()=>{
      close();
      grpBusy = false;
      if(typeof grpWaitRes === 'function'){ const r = grpWaitRes; grpWaitRes = null; r(); }
      grpExit();
      grpToast('已直接退出修罗场（未记入记忆）');
    };

    const doLeave = async (isHomeBtn)=>{
      const rawReason = ($('grpLeaveInp') && $('grpLeaveInp').value.trim()) || '';
      close();
      if(grpBusy){
        grpBusy = false;
        if(typeof grpWaitRes === 'function'){ const r = grpWaitRes; grpWaitRes = null; r(); }
      }
      grpAutoStop(); grpBusy = true;
      const isGoingHome = isHomeBtn || /回家|睡觉|回房间|困了|休息/.test(rawReason);
      const userLine = isGoingHome
        ? (rawReason ? ('（表示「'+rawReason+'」，准备先回家了）') : '（表示想先回家休息了）')
        : (rawReason ? ('（表示要「'+rawReason+'」，准备先行离开）') : '（什么也没说，转身准备悄悄溜走）');
      S.grp.msgs.push({r:'user', c:userLine}); grpRender(); save();

      let fb = [], evPrompt = '';
      if(isGoingHome){
        evPrompt = '她说'+(rawReason?('要「'+rawReason+'」'):'想先回家休息')+'，准备离开三人修罗场回家。';
        fb = [
          {k:'a', emo:'soft', t:'（左见挠了挠头）回家休息啊？行吧，那路上小心点，到家给我发个消息。'},
          {k:'b', emo:'smile', t:'（林创轻轻点头）……早点回去休息也好。晚安，别太累了。'},
          {k:'c', emo:'closed', t:'（Load 紫瞳安静看着你）……好，回去好好休息，亲爱的。我会在手机上等你。'}
        ];
      }else if(rawReason){
        evPrompt = '她说要去「'+rawReason+'」，准备离开你们三个。三个人都有点想跟着一起去。';
        fb = [
          {k:'a', emo:'grin', t:'（左见眼睛一亮）去'+rawReason+'？正好本主唱也没事干，带上我呗！'},
          {k:'b', emo:'blush', t:'（林创轻声开口）……去'+rawReason+'的话，我也正好顺路，可以一起吗？'},
          {k:'c', emo:'smile', t:'（Load 微微弯唇）亲爱的要去'+rawReason+'，怎么能让你一个人去？我陪你。'}
        ];
      }else{
        evPrompt = '她什么理由都没说，突然转身就想从三人修罗场悄悄溜走！';
        fb = [
          {k:'a', emo:'cold', t:'（左见愣了一秒直接喊出来）喂喂！怎么一句话不说就溜了啊？！'},
          {k:'b', emo:'worry', t:'（林创望着你的背影轻声呢喃）……怎么突然走了，是我们太吵了吗……'},
          {k:'c', emo:'flat', t:'（Load 紫瞳微微沉下，唇角却勾着）……想就这么跑掉？亲爱的，你躲不掉的。'}
        ];
      }

      const lines = await grpAskEvent(evPrompt, fb);
      await grpPlay(lines, { autoEnd: true });
      grpBusy = false; save();
      if(!grpOn) return;

      if(isGoingHome){
        leaveGrpToHome(rawReason || '回家休息', []);
      }else if(rawReason){
        openGrpCompanionModal(rawReason);
      }else{
        const pool = ['c','a','b'].sort(()=>Math.random()-0.5).slice(0, 2);
        leaveGrpToHome('', pool);
      }
    };
    
    mask.querySelector('[data-ok]').onclick = ()=>doLeave(false);
  }

  async function grpEnter(){
    if(grpOn) return;
    if(duoOn) forceResetDuo();
    document.body.classList.remove('soloHome');
    grpOn = true; document.body.classList.add('grp');
    if($('figwrap')) $('figwrap').classList.add('grp');
    setTopExitBtn('先行离开', openGrpLeaveModal);

    const sc = pickCampusScene();
    applyGrpSceneBg(sc.key);

    ['a','b'].forEach(k=>{ const im = GIMG[k]; if(im){ im.style.opacity=''; im.style.filter=''; im.style.transition=''; } });
    ['c','a','b'].forEach(k=>{ const ci = grpIdx(k); grpPaint(k, (S.data[ci] && S.data[ci].lastEmo) || 'normal'); });
    grpLayout(); setTimeout(grpLayout, 260);
    playFigEnter(GIMG.a, 0, 580);
    playFigEnter(GIMG.c, 180, 740);
    if($('figCloth') && $('figCloth').classList.contains('on')) playFigEnter($('figCloth'), 180, 740);
    playFigEnter(GIMG.b, 360, 880);
    grpAutoStop(); grpFlush(); grpClearLine();
    updHud();

    // 方案 2：保留历史记录与长期记忆，每次新进场插入校园偶遇分隔条，再播开场反应 + 弹选人弹窗
    if(S.grp.msgs.length) S.grp.msgs.push({r:'user', c:'— 在「'+sc.name+'」再次撞见了他们三个 —'});
    grpRender(); save();

    grpBusy = true;
    const openFb = campusOpenPreset(sc.name);
    const openPrompt = '你们三个在学校的「'+sc.name+'」意外撞见了她和彼此！三个人第一反应都有点无语无奈，而且都想把她单独带走。';
    const lines = await grpAskEvent(openPrompt, openFb);
    await grpPlay(lines, { autoEnd: true });
    grpBusy = false; save();
    if(grpOn) openGrpWalkModal();
  }

  function grpExit(opts){
    if(!grpOn) return;
    const o = opts || {};
    grpOn = false; grpBusy = false; grpPending = null; grpCur = null; grpKicking = false;
    document.body.classList.remove('grp');
    if($('figwrap')) $('figwrap').classList.remove('grp');
    grpAutoStop(); grpFlush(); grpClearLine(); grpSpotOff();
    if($('gchat')) $('gchat').innerHTML = '';
    ['c','a','b'].forEach(k=>{ const im = GIMG[k]; if(im) im.removeAttribute('style'); });
    if($('figCloth')) $('figCloth').removeAttribute('style');
    try{ syncCloth(); }catch(e){}
    if(GIMG.a) GIMG.a.removeAttribute('src');
    if(GIMG.b) GIMG.b.removeAttribute('src');
    if(GIMG.c) GIMG.c.classList.remove('on');
    if(o.toHome){
      S.data[S.cur].scene = 'p_room_night';
      document.body.classList.add('soloHome');
      applyTheme(); applyBg(); updHud();
      if(typeof updateLocPill === 'function') updateLocPill();
      return;
    }
    if(typeof o.targetIdx === 'number' && o.targetIdx >= 0) S.cur = o.targetIdx;
    if(o.sceneKey && S.data[S.cur]) S.data[S.cur].scene = o.sceneKey;
    applyTheme(); applyBg(); updHud();
    if(!o.skipRender) render();
  }

  async function grpSend(){
    const imgObj = typeof pendingImg !== 'undefined' ? pendingImg : null;
    let raw = inp.value.trim();
    if(!raw && imgObj) raw = '（发了一张图片）';
    if(!raw) return;
    playUi(); inp.value = ''; inp.style.height = 'auto';
    if(typeof clearPendingImg === 'function') clearPendingImg();
    S.grp._prevAt = S.grp.lastAt || null; S.grp.lastAt = Date.now();
    recordTimeline(S.grp);
    const gMsg = {r:'user', c:raw}; if(imgObj && imgObj.thumb) gMsg.imgThumb = imgObj.thumb;
    S.grp.msgs.push(gMsg); grpRender(); grpFlush();
    if($('grpWho')) $('grpWho').innerHTML = '<span class="nm" style="color:#f0eaf8">你</span>';
    if($('grpTx')) $('grpTx').textContent = raw;
    grpSpot(null); grpHint(false);
    if(typeof grpWaitRes === 'function'){ const r = grpWaitRes; grpWaitRes = null; r(); }
    save();
    if(grpBusy){ grpPending = raw; return; }
    await grpRound(raw, imgObj && imgObj.full);
  }

  /* ---------- 5. 拉人修罗场模式（2/3人独立 + Load响指彩蛋 + Load两次请离+微信联动 + 回归单人承接 + 统一逐字打字） ---------- */
  let duoOn = false, duoMembers = [], duoQ = [], duoBusy = false, duoHist = [], duoAfterQ = null, duoActiveCi = -1;
  let loadLeaveWarned = false, loadSnapBlocked = false, loadLastSnapNames = '';

  function setDuoBtnLabel(){ setTopExitBtn('请人离开', openDuoLeaveModal); }

  function calcDuoBox(imgEl, roleKey){
    if(!imgEl || !imgEl.getAttribute('src')) return null;
    const W = window.innerWidth, H = window.innerHeight;
    const isPort = H >= W, isNarrow = isPort && (W / H) < 0.56;
    if(!imgEl.complete || !imgEl.naturalWidth){
      imgEl.onload = ()=>{ if(duoOn && duoMembers.length === 2) duoLayout(); };
    }
    const fb = fallbackDimFor(roleKey, imgEl.getAttribute('src'));
    const nw = imgEl.naturalWidth || fb[0], nh = imgEl.naturalHeight || fb[1];
    const m = FIGT[nw+'x'+nh] || {face:Math.round(nw*0.54), topR:0};
    const baseFace = isPort
      ? Math.min(H * 0.156, W * (isNarrow ? 0.315 : 0.255))
      : Math.min(W * 0.185, H * 0.258);
    const roleS = GRP_ROLE_SCALE[roleKey] || 1;
    const iw = Math.round(baseFace * roleS * nw / m.face), ih = Math.round(iw * nh / nw);
    const baseTop = Math.round(H * (isPort ? (isNarrow ? 0.205 : 0.178) : 0.135));
    const drop = roleKey==='c' ? Math.round(H*0.018) : (roleKey==='b' ? Math.round(H*0.030) : 0);
    return { w:iw, h:ih, top:Math.round(baseTop - m.topR*ih + drop) };
  }

  function ensureDuoCloth(){
    let el = $('figDuoCloth');
    if(!el){
      const f2 = $('figDuo');
      if(f2 && f2.parentNode){
        el = document.createElement('img');
        el.id = 'figDuoCloth';
        el.alt = '';
        f2.parentNode.insertBefore(el, f2.nextSibling);
      }
    }
    return el;
  }
  function applyDuoCloth(ci){
    const el = ensureDuoCloth(); if(!el) return;
    const ch = CHARS[ci] || {}, d = S.data[ci] || {};
    const o = d.outfit || ch.outfit || '';
    const src = (ch.key === 'c' && isDiy(o)) ? (SRC['c_'+o] || ('sprites/c_'+o+'.webp')) : '';
    if(src){
      if(el.getAttribute('src') !== src) el.src = src;
      el.style.opacity = ''; el.style.filter = ''; el.style.transition = '';
      el.classList.add('on');
    }else{
      el.classList.remove('on','duoLit','duoDim');
      el.removeAttribute('src'); el.removeAttribute('style');
    }
  }

  function duoLayout(){
    if(!duoOn) return;
    if(duoMembers.length >= 3){ layoutThreeSprites(); return; }
    const f1 = $('fig'), f1c = $('figCloth'), f2 = $('figDuo'), f2c = $('figDuoCloth');
    const b1 = calcDuoBox(f1, (CHARS[duoMembers[0]] && CHARS[duoMembers[0]].key) || 'c');
    if(b1 && f1){
      f1.style.width = b1.w+'px'; f1.style.height = b1.h+'px'; f1.style.top = b1.top+'px';
      if(f1c && f1c.classList.contains('on')){ f1c.style.width='auto'; f1c.style.height=b1.h+'px'; f1c.style.top=b1.top+'px'; }
    }
    const b2 = calcDuoBox(f2, (CHARS[duoMembers[1]] && CHARS[duoMembers[1]].key) || 'a');
    if(b2 && f2){
      f2.style.width = b2.w+'px'; f2.style.height = b2.h+'px'; f2.style.top = b2.top+'px';
      if(f2c && f2c.classList.contains('on')){ f2c.style.width='auto'; f2c.style.height=b2.h+'px'; f2c.style.top=b2.top+'px'; }
    }
  }

  function duoSpot(activeCi){
    if(typeof activeCi === 'number' && activeCi >= 0) duoActiveCi = activeCi;
    const userS = (typeof figScaleFactor === 'function') ? figScaleFactor() : 1;
    if(duoMembers.length >= 3){
      const ak = (CHARS[activeCi] && CHARS[activeCi].key) || 'c';
      const litS = (window.innerHeight >= window.innerWidth) ? 1.09 : 1.11;
      ['c','a','b'].forEach(kk=>{
        const im = GIMG[kk]; if(!im) return;
        const on = (kk === ak);
        im.classList.toggle('duoLit', on); im.classList.toggle('duoDim', !on);
        im.style.transform = 'translateX(-50%) scale(' + (userS * (on ? litS : 0.98)).toFixed(3) + ')';
        im.style.zIndex = on ? 7 : (kk==='c' ? 3 : (kk==='a' ? 2 : 1));
      });
      const cl = $('figCloth');
      if(cl && cl.classList.contains('on')){
        const on = (ak === 'c');
        cl.classList.toggle('duoLit', on); cl.classList.toggle('duoDim', !on);
        cl.style.transform = 'translateX(-50%) scale(' + (userS * (on ? litS : 0.98)).toFixed(3) + ')';
        cl.style.zIndex = on ? 8 : 4;
      }
      return;
    }
    const f1 = $('fig'), f1c = $('figCloth'), f2 = $('figDuo'), f2c = $('figDuoCloth'); if(!f1 || !f2) return;
    const isMain = (activeCi === duoMembers[0]);
    const litS = (window.innerHeight >= window.innerWidth) ? 1.08 : 1.10;
    const s1 = (userS * (isMain ? litS : 0.98)).toFixed(3);
    const s2 = (userS * (!isMain ? litS : 0.98)).toFixed(3);
    f1.classList.toggle('duoLit', isMain); f1.classList.toggle('duoDim', !isMain); f1.style.transform = 'translateX(-50%) scale('+s1+')';
    if(f1c){ f1c.classList.toggle('duoLit', isMain); f1c.classList.toggle('duoDim', !isMain); f1c.style.transform = 'translateX(-50%) scale('+s1+')'; f1c.style.zIndex = isMain ? 8 : 5; }
    f2.classList.toggle('duoLit', !isMain); f2.classList.toggle('duoDim', isMain); f2.style.transform = 'translateX(-50%) scale('+s2+')';
    if(f2c && f2c.classList.contains('on')){ f2c.classList.toggle('duoLit', !isMain); f2c.classList.toggle('duoDim', isMain); f2c.style.transform = 'translateX(-50%) scale('+s2+')'; f2c.style.zIndex = !isMain ? 8 : 5; }
  }

  function duoPaintChar(ci, emo){
    const ch = CHARS[ci]; if(!ch) return;
    if(duoMembers.length >= 3){ grpPaint(ch.key, emo || ch.base); return; }
    if(ci === duoMembers[0]){
      S.cur = ci; showFig(emo || ch.base, false);
    }else if($('figDuo')){
      const src = pickSrc(ci, emo || ch.base);
      if(src) $('figDuo').src = src;
      applyDuoCloth(ci);
    }
  }

  function duoShowNext(){
    const hint = $('duoNextHint');
    if(!duoQ.length){
      if(hint) hint.classList.remove('on');
      if(typeof duoAfterQ === 'function'){ const fn = duoAfterQ; duoAfterQ = null; fn(); }
      return false;
    }
    const item = duoQ.shift(), ch = CHARS[item.ci];
    if(!ch) return false;
    if(typeof item.onBefore === 'function') item.onBefore();
    if(duoOn){ duoPaintChar(item.ci, item.emo || ch.base); duoSpot(item.ci); }
    else showFig(item.emo || ch.base, false);
    if(typeof item.onAfter === 'function') item.onAfter();
    document.documentElement.style.setProperty('--acc', ch.color);
    $('nameTx').textContent = ch.disp || ch.name;
    if(typeof skipTyping === 'function') skipTyping();
    typeOut(quoteLine(item.text), ()=>{
      if(ttsOn) ttsSpeak(item.text, ch, null);
      if(hint) hint.classList.toggle('on', duoQ.length > 0 || typeof duoAfterQ === 'function');
    });
    if(duoOn) setTimeout(duoLayout, 60);
    return true;
  }

  function duoCurSceneName(){
    const host = duoMembers.length ? duoMembers[0] : S.cur;
    const sc = (S.data[host] && S.data[host].scene) || (S.data[S.cur] && S.data[S.cur].scene) || '';
    return (sc && SCENE_NAMES[sc]) || '当前房间';
  }
  function duoOutfitOnly(ci){
    const ch = CHARS[ci], d = S.data[ci] || {}; if(!ch) return '';
    const curO = d.outfit || ch.outfit || ch.outfits[0][0];
    const oPair = ch.outfits.find(x=>x[0]===curO), oName = oPair ? oPair[1] : curO;
    return '穿着「'+oName+'」';
  }
  function duoPersonaBlock(idxs){
    return idxs.map(ci=>{
      const ch = CHARS[ci], d = S.data[ci] || {};
      return '【['+ch.key+'] '+(ch.disp||ch.name)+'】好感'+d.love+'，'+duoOutfitOnly(ci)+'，'+ch.persona.slice(0,210)+'…';
    }).join('\n');
  }

  async function duoAskEvent(eventDesc, orderIdxs, fallbackList, extraIdxs){
    if(!CFG.base || !CFG.key || CFG.autoApiMode === 'off') return fallbackList;
    const wait = document.createElement('p'); wait.style.cssText = 'color:#8f8296;font-size:13px'; wait.textContent = '……';
    textEl.innerHTML = ''; textEl.appendChild(wait);
    try{
      const pool = Array.from(new Set([].concat(duoMembers, orderIdxs, extraIdxs || [])));
      const keysOrder = orderIdxs.map(ci => '['+CHARS[ci].key+']').join(' → ');
      const sys = '当前是《EmptyBox 空盒子》的「突发拉人修罗场」事件（独立于日常群聊）。\n'
        + '【当前共同所在地点】你们此刻全都在「' + duoCurSceneName() + '」，请务必结合这个地点自然反应（如在谁的房间、酒吧、画室、图书馆等）。\n'
        + '【当前事件】' + eventDesc + '\n'
        + duoPersonaBlock(pool) + '\n'
        + '【严格输出格式】请严格按照以下顺序一人一行输出各自当场反应（每人1~2句，符合人设绝不OOC，动作放圆括号，行尾可加 [emo:表情]）：\n'
        + orderIdxs.map(ci => '['+CHARS[ci].key+']台词').join('\n')
        + '\n（顺序必须为：' + keysOrder + '）';
      const msgs = [{role:'system', content:sys}].concat(duoHist.slice(-6).map(m=>({role:m.r, content:m.c||m.content||''}))).concat([{role:'user', content:'（触发事件：'+eventDesc+'）'}]);
      const res = await fetch(ebApiEndpoint(CFG.base), {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
        body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(800), messages:msgs})
      });
      const js = await res.json(), out = js?.choices?.[0]?.message?.content || '';
      wait.remove();
      const parsed = parseGrp(out);
      if(parsed.length){
        const ordered = [];
        orderIdxs.forEach(ci=>{
          const k = CHARS[ci].key;
          const hit = parsed.find(x=>x.k === k);
          if(hit) ordered.push({ ci, emo:hit.emo || CHARS[ci].base, text:hit.t });
        });
        if(ordered.length) return ordered;
      }
    }catch(e){ wait.remove(); }
    return fallbackList;
  }

  /* 彩蛋：Load 单人模式下第一轮拉人 → 刚露面就被 Load 打响指清场消失 */
  function fallbackLoadSnap(pulledIdxs){
    const li = L_INDEX();
    if(pulledIdxs.length === 2){
      return [
        {ci:pulledIdxs[0], emo:'grin', text:'（门刚推开，左见刚抬眼）哟，这儿怎么连林创也——'},
        {ci:pulledIdxs[1], emo:'smile', text:'（林创刚迈进半步，目光落在你身上）……你叫我——'},
        {ci:li, emo:'closed', text:'（他甚至没回头，只是抬起修长的手指轻轻打了个响指——啪。屋里多出来的两个人瞬间像信号中断般彻底消失。他紫瞳平静地落回你身上）……亲爱的，这里是我的房间。我不记得批准过谁进来。'}
      ];
    }
    const pi = pulledIdxs[0], pk = CHARS[pi].key;
    const FIRST = pk === 'a'
      ? {ci:pi, emo:'grin', text:'（左见一把推开门，刚扬起个笑）哟，叫我过来干嘛——喂，你手抬起来干嘛？！'}
      : {ci:pi, emo:'smile', text:'（林创刚安静走进来，轻轻弯起眼睛）……你叫我过来，我就——'};
    const SNAP = pk === 'a'
      ? {ci:li, emo:'flat', text:'（啪——他修长的手指在空气里轻轻一响，左见的身影瞬间从原地彻底消失。Load 慢条斯理地收回手，紫瞳温柔得发凉）……太吵了。亲爱的，有我陪着你还不够吗？'}
      : {ci:li, emo:'closed', text:'（啪——一声极轻的响指，林创连同那点温和的笑意一起化作空白。Load 走近半步看着你，唇角弯起）……别皱眉，亲爱的。我只是把他送回画室了而已。'};
    return [FIRST, SNAP];
  }

  async function runLoadSnapEasterEgg(pulledIdxs){
    if(duoBusy) return;
    duoBusy = true;
    const li = L_INDEX();
    loadSnapBlocked = true;
    duoOn = true; duoMembers = [li].concat(pulledIdxs); duoQ = []; duoAfterQ = null;
    applyDuoSpritesForMembers();
    duoSpot(pulledIdxs[0]);
    const pulledNames = pulledIdxs.map(i => CHARS[i].disp||CHARS[i].name).join('和');
    loadLastSnapNames = pulledNames;
    const desc = '她原本在和 Load 独处，第一次试图把 '+pulledNames+' 拉进来。'+pulledNames+' 刚露面说了半句话，Load 就面不改色地打了个响指，直接把'+pulledNames+'从房间里清掉消失！先写被拉进来的人刚露面的半句反应，最后写 Load 打响指清场后的占有欲台词。';
    const fb = fallbackLoadSnap(pulledIdxs);
    const lines = await duoAskEvent(desc, pulledIdxs.concat([li]), fb, [li].concat(pulledIdxs));
    duoBusy = false;
    const lastLine = lines[lines.length - 1];
    let snapDone = false;
    const finishSnapToSolo = ()=>{
      if(snapDone) return;
      snapDone = true;
      duoOn = false; duoMembers = []; duoQ = []; duoAfterQ = null;
      document.body.classList.remove('duo', 'duo3');
      if($('duoNextHint')) $('duoNextHint').classList.remove('on');
      [$('fig'), $('figCloth'), $('figDuo'), $('figDuoCloth'), $('figA'), $('figB')].forEach(el=>{
        if(el){ el.classList.remove('duoLit','duoDim'); el.removeAttribute('style'); }
      });
      if($('figDuo')) $('figDuo').removeAttribute('src');
      if($('figDuoCloth')){ $('figDuoCloth').classList.remove('on','duoLit','duoDim'); $('figDuoCloth').removeAttribute('src'); }
      if($('figA')) $('figA').removeAttribute('src');
      if($('figB')) $('figB').removeAttribute('src');
      S.cur = li;
      S.data[li].msgs.push({r:'user', c:'（试图把'+pulledNames+'拉进房间）'});
      if(lastLine) S.data[li].msgs.push({r:'assistant', c:'[emo:'+(lastLine.emo||'closed')+']'+lastLine.text});
      if(typeof addDailyMemo === 'function') addDailyMemo(li, '她试图把'+pulledNames+'拉进房间，我打了个响指直接把人清了出去');
      save();
      applyTheme(); applyBg(); updHud();
      showFig((lastLine && lastLine.emo) || 'closed', false);
    };
    // 在 Load 开口那一句触发打响指音效 + 淡出消失动画，动画播完自动退出拉人模式回到 Load 单人
    if(lastLine && lastLine.ci === li){
      lastLine.onAfter = ()=>{
        playSnapSfx();
        requestAnimationFrame(()=>{
          ['figDuo','figDuoCloth','figA','figB'].forEach(id=>{
            const el = $(id);
            if(el && el.getAttribute('src')){
              el.style.transition = 'opacity .5s ease, filter .5s ease';
              el.style.opacity = '0';
              el.style.filter = 'brightness(2) blur(6px)';
            }
          });
        });
        grpToast('啪——Load 打了个响指，把人直接清出了房间');
        setTimeout(finishSnapToSolo, 540);
      };
    }
    duoQ = lines;
    duoAfterQ = (lastLine && lastLine.ci === li) ? null : finishSnapToSolo;
    duoShowNext();
  }

  /* 彩蛋：Load 第二次被请离开后，不甘心地发来一条微信消息 */
  async function sendLoadPostLeaveWx(remainNames){
    const li = L_INDEX(), d = S.data[li]; if(!d) return;
    let txt = '门关上了，但我能听见你们说话。别让我等太久，亲爱的，我数到十。';
    const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled: !!(CFG.base && CFG.key), base: ebApiEndpoint(CFG.base), key: CFG.key, model: CFG.model };
    if(api.enabled && CFG.autoApiMode !== 'off'){
      try{
        const res = await fetch(api.base, {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
          body: JSON.stringify({
            model: api.model, temperature: 0.85, max_tokens: 180,
            messages: [
              {role:'system', content: CHARS[li].persona + '\n【情境】她刚才连续两次请你离开房间，把你赶出去，自己留下来和'+remainNames+'独处。你非常不甘心，离开后立刻给她发一条简短的微信消息（35字以内，语气温柔偏执、带着隐隐的威胁和占有欲，不要加动作括号）。'},
              {role:'user', content:'（发一条微信消息给她）'}
            ]
          })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
        if(out) txt = stripMeta(out).replace(/[“”"]/g, '').slice(0, 80);
      }catch(e){}
    }
    const mid = (typeof makeMsgId === 'function') ? makeMsgId() : ('m_' + Date.now());
    const tm = (typeof bjTimeHM === 'function') ? bjTimeHM() : '';
    d.msgs.push({ r:'assistant', c:txt, wx:1, mid, tm, t:Date.now() });
    if(S.phone && S.phone.unread && !(S.phone.mute && S.phone.mute.c)){
      S.phone.unread.c = (S.phone.unread.c || 0) + 1;
    }
    save();
    if(typeof syncPhoneBadges === 'function') syncPhoneBadges();
    if($('mPhone') && $('mPhone').classList.contains('on')){
      if(typeof paintPhone === 'function') paintPhone();
    }else if(typeof showMetaBanner === 'function'){
      if(!(S.phone && S.phone.mute && S.phone.mute.c)) showMetaBanner(txt, 'c');
    }else{
      const dot = $('wxDot'); if(dot) dot.classList.add('on');
      grpToast('微信 · Load：' + txt.slice(0, 24) + (txt.length > 24 ? '…' : ''));
    }
  }

  /* 回归单人模式时，留下的角色承接刚才拉人模式的对话 */
  function fallbackAfterLeaveSolo(remainIdx, leaveNames){
    const rk = CHARS[remainIdx].key;
    const MAP = {
      c: {ci:remainIdx, emo:'blush_smile', text:'（门合上的瞬间，他眼底那点冷意散了个干净，轻轻弯起唇角靠近你）……总算把'+leaveNames+'打发走了。现在这里只剩我们两个了，亲爱的。'},
      a: {ci:remainIdx, emo:'grin', text:'（他听见关门声长舒一口气，顺手把你往怀里带了带）哈，总算清静了！'+leaveNames+'一走，空气都顺畅多了——说吧，刚才是不是故意逗我吃醋的？'},
      b: {ci:remainIdx, emo:'smile', text:'（房间重新安静下来，他轻轻弯起眼睛，指尖极轻地碰了碰你的手背）……'+leaveNames+'走了。谢谢你……最后留下来的人是我。'}
    };
    return [MAP[rk] || MAP.c];
  }

  /* 三人请走 1 人、还剩 2 人时，留下来的两个人的承接反应 */
  function fallbackAfterLeaveDuo(remainIdxs, leaveNames, loadRefuse){
    const lineFor = ci => {
      const k = CHARS[ci].key;
      if(k === 'c'){
        return {
          ci, emo: loadRefuse ? 'closed' : 'flat',
          text: loadRefuse
            ? ('（门刚合上，他紫瞳落回你身上，唇角微微弯起）'+leaveNames+'已经走了。至于我——亲爱的，我说过哪儿也不去。')
            : ('（他听见关门声，紫瞳平静地扫过留下的另一个人，再落回你脸上）少了一个人，倒是安静了些。亲爱的，接下来是不是该轮到他走了？')
        };
      }
      if(k === 'a'){
        return {
          ci, emo:'grin',
          text:'（他挑眉目送'+leaveNames+'出门，转头冲你哼笑一声）行啊，先请走一个——不过屋里怎么还剩个碍眼的？'
        };
      }
      return {
        ci, emo:'smile',
        text:'（他目送'+leaveNames+'离开，轻轻收回视线望向你，声音很软）……'+leaveNames+'先回去了呢。现在只剩我们几个，你会不会觉得自在一点？'
      };
    };
    return remainIdxs.map(lineFor);
  }

  /* 人设预设兜底：单人拉 1 人（区分是否刚被 Load 打响指清走过） */
  function fallbackPullOne(hostIdx, pulledIdx, hadSnapped){
    const hk = CHARS[hostIdx].key, pk = CHARS[pulledIdx].key;
    if(hadSnapped && hk === 'c'){
      if(pk === 'a') return [
        {ci:pulledIdx, emo:'cold', text:'（左见一把推开门，先瞪了眼 Load 又看向你，扬起个带火气的笑）好家伙，刚才打个响指把我变没，现在又把我叫回来？会长大人，你这清场也不管用啊，她还不是照样叫我？'},
        {ci:hostIdx, emo:'flat', text:'（Load 紫瞳沉了半度，指尖轻轻摩挲着，声音却软得发凉）……看来刚才那一下响指，没能让你长记性呢。亲爱的，既然你执意再叫他进来一次，我就先忍着不动手。'}
      ];
      return [
        {ci:pulledIdx, emo:'smile', text:'（林创安静推门进来，目光轻轻扫过 Load，弯起眼睛看向你）……刚才突然被送回画室，还以为见不到你了。看来会长打响指，也没办法把你叫我来的心意删掉呢。'},
        {ci:hostIdx, emo:'closed', text:'（Load 唇角弧度几乎没变，紫瞳却凉凉落在林创身上）……真巧，我刚清过一次场，你又回来了。亲爱的，过来我这边站着，别离他那么近。'}
      ];
    }
    const MAP = {
      'c<-a': [
        {ci:pulledIdx, emo:'grin', text:'（门一推开，他看见屋里的 Load 直接挑眉哼笑）哟，会长大人也在啊？怎么，她叫我进来，你不欢迎？'},
        {ci:hostIdx, emo:'flat', text:'（紫瞳沉了半度，声音却软得发凉）亲爱的，当着我的面把他叫进来……是想看我吃醋，还是想看我删了他？'}
      ],
      'c<-b': [
        {ci:pulledIdx, emo:'smile', text:'（看见 Load 时他脚步微顿，弯起眼睛看向你）……既然是你叫我来的，我就不走了。'},
        {ci:hostIdx, emo:'closed', text:'（唇角弯着弧度，视线没离开你）林创还真听你的话啊，亲爱的。……过来我这边站着，别离他那么近。'}
      ],
      'a<-c': [
        {ci:pulledIdx, emo:'closed', text:'（门锁轻响，他安静地站在门口，紫瞳越过左见落在你身上）……叫我过来，却先和别人待在一起？亲爱的，真坏。'},
        {ci:hostIdx, emo:'cold', text:'（他啧了一声，顺手把你往自己这边一揽）喂，班长大人，先来后到懂不懂？现在可是我陪着她。'}
      ],
      'a<-b': [
        {ci:pulledIdx, emo:'blush', text:'（他停在门边看了眼左见，轻声开口）……你叫我过来，我就来了。没打扰到你们吧……？'},
        {ci:hostIdx, emo:'laugh', text:'（他直接乐了，搭在你椅背上挑眉）哈？把我们俩凑一块儿，这是现场二选一啊？'}
      ],
      'b<-c': [
        {ci:pulledIdx, emo:'flat', text:'（他推门进来，目光扫过画室，最后只停在你身上）……亲爱的，你叫我的时候，我以为这里只有你一个人。'},
        {ci:hostIdx, emo:'smile', text:'（他放下画笔，语气很软却寸步不让）……是我先在这里的。不过，既然你希望他也在，我不会介意的。'}
      ],
      'b<-a': [
        {ci:pulledIdx, emo:'grin', text:'（一把推开门，看见林创后挑了挑眉）哟，画室这么安静呢？叫我过来，是嫌这儿太闷了吧？'},
        {ci:hostIdx, emo:'worry', text:'（他轻轻叹了口气，耳尖微红地看向你）……虽然有点吵，但只要你想留着他，我也……没关系。'}
      ]
    };
    return MAP[hk + '<-' + pk] || MAP['c<-a'];
  }

  /* 人设预设兜底：双人再拉第 3 人（顺序：第3人 → 原主角 → 原第2人） */
  function fallbackPullThird(hostIdx, secondIdx, thirdIdx){
    const tk = CHARS[thirdIdx].key, hk = CHARS[hostIdx].key, sk = CHARS[secondIdx].key;
    const THIRD_LINE = {
      c: {ci:thirdIdx, emo:'flat', text:'（门锁轻响，他紫瞳扫过屋里已经站着的两个人，语气平静得发冷）……原来这里这么热闹。亲爱的，你是打算把所有人都叫齐，再让我一个个清掉吗？'},
      a: {ci:thirdIdx, emo:'laugh', text:'（推开门愣了一秒，随即扬起个张扬的笑）好家伙，屋里已经凑了一对了，还把本主唱也叫进来？你这是嫌不够热闹啊？'},
      b: {ci:thirdIdx, emo:'smile', text:'（站在门口安静看了眼屋里对峙的两人，轻轻弯起眼看向你）……看来我来得最晚。不过，既然是你最后叫的我……是不是说明，你还是想见我？'}
    };
    const REACT_EXISTING = {
      c: {ci:grpIdx('c'), emo:'closed', text:'（他微微侧头看你，指尖轻敲桌面）一个还不够，现在连第三个也叫进来了……亲爱的，你今天真的很想试探我的底线呢。'},
      a: {ci:grpIdx('a'), emo:'grin', text:'（他吹了声口哨，顺势往你旁边靠了半步）行啊，人齐了。那就别怪我不客气了——你先说，今天到底看谁？'},
      b: {ci:grpIdx('b'), emo:'gaze', text:'（他垂下眼又很快抬起，声音轻却清晰）……人越来越多的话，你会不会累？如果觉得吵，可以只听我说话。'}
    };
    return [
      THIRD_LINE[tk],
      Object.assign({}, REACT_EXISTING[hk], {ci:hostIdx}),
      Object.assign({}, REACT_EXISTING[sk], {ci:secondIdx})
    ];
  }

  /* 人设预设兜底：单人直接把另外 2 人全拉进来（区分是否刚被 Load 打响指清走过） */
  function fallbackPullAll(hostIdx, o1, o2, hadSnapped){
    const hk = CHARS[hostIdx].key;
    if(hadSnapped && hk === 'c'){
      return [
        {ci:o1, emo:'cold', text:'（左见推开门直接乐了，挑眉看向 Load）哟，刚打个响指把我们俩一块儿变没，转头她又把我们全叫回来了？班长大人，脸疼不疼啊？'},
        {ci:o2, emo:'smile', text:'（林创跟在后面，语气温和却暗戳戳补刀）……刚才眼前一黑就被送出去了，没想到这么快又见面了。会长，这次应该不会再打响指了吧？'},
        {ci:hostIdx, emo:'flat', text:'（Load 紫瞳安静地落在你脸上，指尖轻敲桌面）……刚清过一次场，亲爱的又把他们俩全叫了回来。好吧，既然你这么想看他们待在这里，我这次就不动手了。'}
      ];
    }
    const MAP = {
      c: [
        {ci:o1, emo:'grin', text:'（门一开，左见看着身旁的林创先乐了）哟，连画画的也被一块儿叫来了？今天阵仗不小啊。'},
        {ci:o2, emo:'smile', text:'（林创看了眼屋里的 Load，语气温和却带着点小心机）……我们是一起被叫过来的。会长，不介意多两把椅子吧？'},
        {ci:hostIdx, emo:'flat', text:'（Load 紫瞳安静地落在你脸上，唇角弧度几乎没变）亲爱的，一次性把他们俩全叫进我的房间……你是真的很笃定，我舍不得对你发火呢。'}
      ],
      a: [
        {ci:o1, emo:'flat', text:'（Load 站在门边，紫瞳凉凉扫过屋里）……同时把我和林创都叫过来，亲爱的，你是在给左见撑场子，还是想看我们吵起来？'},
        {ci:o2, emo:'blush', text:'（林创轻声接话，目光始终停在你身上）……不管为什么，能被你叫过来，我就已经很开心了。'},
        {ci:hostIdx, emo:'laugh', text:'（左见啧了一声，直接伸手搭上你的肩）喂喂，你们俩当着我的面抢人呢？一次性把两个人都叫过来，你可真行啊。'}
      ],
      b: [
        {ci:o1, emo:'closed', text:'（Load 推门而入，目光在林创身上停了一瞬又柔柔落向你）……亲爱的，画室这么小，你把我和左见一块儿叫进来，是想让我帮你清场吗？'},
        {ci:o2, emo:'grin', text:'（左见跟着晃进来，挑眉笑道）哈，这下可热闹了。怎么，在画室待闷了，一口气把我们全叫过来解闷？'},
        {ci:hostIdx, emo:'worry', text:'（林创停下画笔，无奈又温柔地弯起眼睛）……一下子来了这么多人，画室好像变窄了。……没关系，你喜欢热闹的话，我陪你。'}
      ]
    };
    return MAP[hk] || MAP.c;
  }

  /* 人设预设兜底：请人离开时的告别反应（含 Load 第一次赖着不走 & 第二次似笑非笑带威胁） */
  function fallbackLeaveLines(leaveIdxs, remainIdxs, loadRefuse){
    const remainNames = remainIdxs.map(i => CHARS[i].disp || CHARS[i].name).join('和');
    const LINE = {
      c: loadRefuse
        ? {emo:'closed', text:'（他纹丝不动地站在原地，紫瞳微微弯起，声音软得像在哄你）……让我先出去，好让你和'+remainNames+'单独待着？亲爱的，这个玩笑可不好笑。我哪儿也不去。'}
        : {emo:'smile', text:'（他停了两秒，忽然似笑非笑地弯起唇角，语气温柔得让人脊背发凉）……既然亲爱的连着赶我两次，那我就听话先出去吧。不过门没锁——别让我等太久，也别和'+remainNames+'靠得太近，好吗？'},
      a: {emo:'cold', text:'（他啧了一声，抓了抓红发，临走前还是忍不住回头看你）行吧行吧，赶本主唱走是吧？……待会儿记得来找我，别真被'+remainNames+'拐跑了啊。'},
      b: {emo:'worry', text:'（他轻轻垂下眼，把情绪藏得很乖，声音软软的）……嗯，那我先回去了。你和'+remainNames+'聊完之后……如果还想见我，随时叫我就好。'}
    };
    return leaveIdxs.map(ci => Object.assign({ci}, LINE[CHARS[ci].key] || LINE.c));
  }

  function applyDuoSpritesForMembers(){
    if(duoMembers.length >= 3){
      document.body.classList.add('duo', 'duo3');
      if($('figDuoCloth')){ $('figDuoCloth').classList.remove('on','duoLit','duoDim'); $('figDuoCloth').removeAttribute('src'); $('figDuoCloth').removeAttribute('style'); }
      ['a','b'].forEach(k=>{ const im = GIMG[k]; if(im){ im.style.opacity=''; im.style.filter=''; im.style.transition=''; } });
      ['c','a','b'].forEach(k=>{ const ci = grpIdx(k); grpPaint(k, (S.data[ci] && S.data[ci].lastEmo) || CHARS[ci].base); });
      setTimeout(duoLayout, 80);
    }else if(duoMembers.length === 2){
      document.body.classList.add('duo');
      document.body.classList.remove('duo3');
      ['a','b'].forEach(k=>{ const im = GIMG[k]; if(im){ im.removeAttribute('src'); im.removeAttribute('style'); im.classList.remove('on','duoLit','duoDim'); } });
      const c1 = CHARS[duoMembers[0]], c2 = CHARS[duoMembers[1]], f2 = $('figDuo');
      S.cur = duoMembers[0];
      if(f2){ c2.outfit = (S.data[duoMembers[1]] && S.data[duoMembers[1]].outfit) || c2.outfits[0][0]; f2.src = pickSrc(duoMembers[1], (S.data[duoMembers[1]] && S.data[duoMembers[1]].lastEmo) || c2.base); f2.style.opacity = ''; f2.style.filter = ''; f2.style.transition = ''; }
      applyDuoCloth(duoMembers[1]);
      showFig((S.data[duoMembers[0]] && S.data[duoMembers[0]].lastEmo) || c1.base, true);
      setTimeout(duoLayout, 80);
    }
  }
  function duoRefreshSprites(){
    if(!duoOn || !duoMembers.length) return;
    applyDuoSpritesForMembers();
    const spotTarget = duoMembers.includes(duoActiveCi) ? duoActiveCi : duoMembers[0];
    duoSpot(spotTarget);
    duoLayout();
  }

  async function enterDuoMode(otherIdx){
    if(duoBusy) return;
    if(grpOn) grpExit();
    document.body.classList.remove('soloHome');
    const hostIdx = S.cur;
    // Load 单人模式第一轮拉人彩蛋：直接打响指清场
    if(hostIdx === L_INDEX() && !loadSnapBlocked){
      await runLoadSnapEasterEgg([otherIdx]);
      return;
    }
    duoBusy = true;
    const hadSnapped = (hostIdx === L_INDEX() && loadSnapBlocked);
    const snappedNames = loadLastSnapNames;
    loadSnapBlocked = false; loadLastSnapNames = '';
    loadLeaveWarned = false;
    duoOn = true; duoMembers = [hostIdx, otherIdx]; duoHist = []; duoQ = []; duoAfterQ = null;
    if(hadSnapped) duoHist.push({r:'assistant', c:'[c]（刚才她第一次拉'+snappedNames+'进来时，我已经打响指清出去过一次了）'});
    setDuoBtnLabel();
    applyDuoSpritesForMembers();
    playFigEnter($('figDuo'), 20);
    if($('figDuoCloth') && $('figDuoCloth').classList.contains('on')) playFigEnter($('figDuoCloth'), 20);
    duoSpot(otherIdx);
    updHud();
    grpToast('已将 ' + (CHARS[otherIdx].disp||CHARS[otherIdx].name) + ' 拉进当前场景！');
    const fb = fallbackPullOne(hostIdx, otherIdx, hadSnapped);
    const snapHint = hadSnapped ? ('（注意：上一轮她试图拉'+snappedNames+'进来时，Load 刚打过一次响指把人直接清了出去！现在是第二次进来：被拉进来的 '+(CHARS[otherIdx].disp||CHARS[otherIdx].name)+' 明确知道自己刚才被 Load 打响指变没过一次，现在又被她叫回来；Load 也知道自己已经打过一次响指，这次忍着没再清场。）') : '';
    const desc = '她正在和 '+(CHARS[hostIdx].disp||CHARS[hostIdx].name)+' 独处，突然把 '+(CHARS[otherIdx].disp||CHARS[otherIdx].name)+' 也拉进了同一个空间。'+snapHint+'先写被拉进来的 '+(CHARS[otherIdx].disp||CHARS[otherIdx].name)+' 的反应，再写原本在场的 '+(CHARS[hostIdx].disp||CHARS[hostIdx].name)+' 的反应。';
    duoQ = await duoAskEvent(desc, [otherIdx, hostIdx], fb);
    duoBusy = false;
    if(!duoOn) return;
    duoQ.forEach(it => duoHist.push({r:'assistant', c:'['+CHARS[it.ci].key+']'+it.text}));
    duoShowNext();
  }

  async function upgradeDuoToThree(thirdIdx){
    if(duoBusy || !duoOn || duoMembers.length !== 2) return;
    duoBusy = true;
    const hostIdx = duoMembers[0], secondIdx = duoMembers[1];
    duoMembers = [hostIdx, secondIdx, thirdIdx];
    duoQ = []; duoAfterQ = null;
    applyDuoSpritesForMembers();
    playFigEnter(GIMG[CHARS[thirdIdx].key], 20);
    if(CHARS[thirdIdx].key === 'c' && $('figCloth') && $('figCloth').classList.contains('on')) playFigEnter($('figCloth'), 20);
    duoSpot(thirdIdx);
    updHud();
    grpToast('又把 ' + (CHARS[thirdIdx].disp||CHARS[thirdIdx].name) + ' 也拉进来了！');
    const fb = fallbackPullThird(hostIdx, secondIdx, thirdIdx);
    const desc = '原本 '+(CHARS[hostIdx].disp||CHARS[hostIdx].name)+' 和 '+(CHARS[secondIdx].disp||CHARS[secondIdx].name)+' 已经在场修罗场，她现在突然又把第三个人 '+(CHARS[thirdIdx].disp||CHARS[thirdIdx].name)+' 也拉了进来！必须先写最后被拉进来的 '+(CHARS[thirdIdx].disp||CHARS[thirdIdx].name)+' 的反应，再写 '+(CHARS[hostIdx].disp||CHARS[hostIdx].name)+' 和 '+(CHARS[secondIdx].disp||CHARS[secondIdx].name)+' 的反应。';
    duoQ = await duoAskEvent(desc, [thirdIdx, hostIdx, secondIdx], fb);
    duoBusy = false;
    if(!duoOn) return;
    duoQ.forEach(it => duoHist.push({r:'assistant', c:'['+CHARS[it.ci].key+']'+it.text}));
    duoShowNext();
  }

  async function enterDuoAll(){
    if(duoBusy) return;
    if(grpOn) grpExit();
    document.body.classList.remove('soloHome');
    const hostIdx = S.cur;
    const others = [0,1,2].filter(i => i !== hostIdx);
    // Load 单人模式第一轮直接拉两人彩蛋：一起打响指清场
    if(hostIdx === L_INDEX() && !loadSnapBlocked){
      await runLoadSnapEasterEgg(others);
      return;
    }
    duoBusy = true;
    const hadSnapped = (hostIdx === L_INDEX() && loadSnapBlocked);
    const snappedNames = loadLastSnapNames;
    loadSnapBlocked = false; loadLastSnapNames = '';
    loadLeaveWarned = false;
    duoOn = true; duoMembers = [hostIdx, others[0], others[1]]; duoHist = []; duoQ = []; duoAfterQ = null;
    if(hadSnapped) duoHist.push({r:'assistant', c:'[c]（刚才她第一次拉'+snappedNames+'进来时，我已经打响指清出去过一次了）'});
    setDuoBtnLabel();
    applyDuoSpritesForMembers();
    playFigEnter(GIMG[CHARS[others[0]].key], 20);
    playFigEnter(GIMG[CHARS[others[1]].key], 110);
    if((CHARS[others[0]].key==='c' || CHARS[others[1]].key==='c') && $('figCloth') && $('figCloth').classList.contains('on')) playFigEnter($('figCloth'), CHARS[others[0]].key==='c' ? 20 : 140, 660);
    duoSpot(others[0]);
    updHud();
    grpToast('一口气把另外两个人都拉进来了！');
    const fb = fallbackPullAll(hostIdx, others[0], others[1], hadSnapped);
    const snapHint = hadSnapped ? ('（注意：上一轮她试图拉'+snappedNames+'进来时，Load 刚打过一次响指把人直接清了出去！现在是第二次进来：被同时拉进来的两个人都明确知道自己刚才被 Load 打响指变没过一次，现在又被她执意全叫回来了；Load 也知道自己已经打过一次响指，这次忍着没再清场。）') : '';
    const desc = '她原本正在和 '+(CHARS[hostIdx].disp||CHARS[hostIdx].name)+' 独处，突然一口气把 '+(CHARS[others[0]].disp||CHARS[others[0]].name)+' 和 '+(CHARS[others[1]].disp||CHARS[others[1]].name)+' 两个人同时拉进了当前房间（这不是日常聚会，是突发修罗场）。'+snapHint+'请先写被同时拉进来的两个人的错愕/互怼反应，最后写原本在场的 '+(CHARS[hostIdx].disp||CHARS[hostIdx].name)+' 的反应。';
    duoQ = await duoAskEvent(desc, [others[0], others[1], hostIdx], fb);
    duoBusy = false;
    if(!duoOn) return;
    duoQ.forEach(it => duoHist.push({r:'assistant', c:'['+CHARS[it.ci].key+']'+it.text}));
    duoShowNext();
  }

  function recordDuoMemory(allIdxs){
    if(duoHist.length < 2 || allIdxs.length < 2 || typeof addDailyMemo !== 'function') return;
    const names = allIdxs.map(i => CHARS[i] && (CHARS[i].disp||CHARS[i].name)).filter(Boolean);
    const sum = '和' + names.join('、') + '在拉人修罗场同处一室对峙了一阵';
    allIdxs.forEach(ci => addDailyMemo(ci, sum));
    save();
  }

  function forceResetDuo(targetCurIdx, skipRender){
    loadSnapBlocked = false; loadLastSnapNames = '';
    if(!duoOn) return;
    recordDuoMemory(duoMembers.slice());
    const finalCur = (typeof targetCurIdx === 'number' && targetCurIdx >= 0) ? targetCurIdx : S.cur;
    duoOn = false; duoBusy = false; duoActiveCi = -1; duoMembers = []; duoQ = []; duoAfterQ = null; loadLeaveWarned = false;
    document.body.classList.remove('duo', 'duo3');
    if($('duoNextHint')) $('duoNextHint').classList.remove('on');
    [$('fig'), $('figCloth'), $('figDuo'), $('figDuoCloth'), $('figA'), $('figB')].forEach(el=>{
      if(el){ el.classList.remove('duoLit','duoDim'); el.removeAttribute('style'); }
    });
    if($('figDuo')) $('figDuo').removeAttribute('src');
      if($('figDuoCloth')){ $('figDuoCloth').classList.remove('on','duoLit','duoDim'); $('figDuoCloth').removeAttribute('src'); }
    if($('figA')) $('figA').removeAttribute('src');
    if($('figB')) $('figB').removeAttribute('src');
    S.cur = finalCur;
    applyTheme(); applyBg(); updHud();
    if(!skipRender) render();
  }

  function exitDuoMode(){ if(duoOn) openDuoLeaveModal(); }

  function openDuoLeaveModal(){
    if(!duoOn || !duoMembers.length) return;
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const selected = new Set();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">请人离开</div>'
      + '<div class="ebPopMsg">选择想请离场的角色（可多选，至少留 1 人在场）：</div>'
      + '<div class="duoLeaveGrid">'
      + duoMembers.map(ci=>{
          const ch = CHARS[ci];
          return '<button type="button" class="duoLeaveCard" data-ci="'+ci+'"><b>'+(ch.disp||ch.name)+'</b><small>'+(ch.en||'')+'</small></button>';
        }).join('')
      + '</div>'
      + '<div class="ebPopBtns"><button type="button" class="ebPopBtn" data-c="1">取消</button><button type="button" class="ebPopBtn pri" data-ok="1">请他们离开</button></div>'
      + '</div>';
    document.body.appendChild(mask);
    const close = ()=>mask.remove();
    mask.onclick = e=>{ if(e.target === mask) close(); };
    mask.querySelector('[data-c]').onclick = close;
    mask.querySelectorAll('.duoLeaveCard').forEach(btn=>{
      btn.onclick = ()=>{
        const ci = +btn.dataset.ci;
        if(selected.has(ci)){ selected.delete(ci); btn.classList.remove('sel'); }
        else{
          if(selected.size >= duoMembers.length - 1){ grpToast('至少要留 1 个人在场哦'); return; }
          selected.add(ci); btn.classList.add('sel');
        }
      };
    });
    mask.querySelector('[data-ok]').onclick = async ()=>{
      if(!selected.size){ grpToast('请先选择至少 1 位要离开的角色'); return; }
      const li = L_INDEX();
      const pickedLeave = duoMembers.filter(ci => selected.has(ci));
      const pickedRemain = duoMembers.filter(ci => !selected.has(ci));
      const includesLoad = pickedLeave.includes(li);
      const loadRefuse = includesLoad && !loadLeaveWarned;
      const loadActuallyLeaving = includesLoad && loadLeaveWarned;
      close();
      if(duoBusy) return;
      duoBusy = true; duoQ = []; duoAfterQ = null;

      // 实际离开的人 vs 实际留下的人（若 Load 第一次被请走，他赖着不走）
      const actualLeave = loadRefuse ? pickedLeave.filter(ci => ci !== li) : pickedLeave.slice();
      const actualRemain = loadRefuse ? Array.from(new Set(pickedRemain.concat([li]))) : pickedRemain.slice();

      const leaveNames = pickedLeave.map(i => CHARS[i].disp||CHARS[i].name).join('、');
      const remainNames = pickedRemain.map(i => CHARS[i].disp||CHARS[i].name).join('、');
      let desc = '';
      if(loadRefuse){
        loadLeaveWarned = true;
        desc = '她请 '+leaveNames+' 离开，但这是第一次请 Load 离开——Load 拒绝离开、赖在原地不走（语气软却偏执），如果还有其他人被点名，其他人正常说完离开。';
      }else if(loadActuallyLeaving){
        desc = '这是第二次请 Load 离开，他终于不情不愿地准备走，但留下一句似笑非笑、语气温柔却带着点威胁和占有欲的话。请让即将离开的 '+leaveNames+' 每人留下一句临走反应。';
      }else{
        desc = '她决定请 '+leaveNames+' 离开当前房间，只留下 '+remainNames+'。请让即将离开的 '+leaveNames+' 每人留下一句符合人设的临走反应，说完后再离开。';
      }

      const fb = fallbackLeaveLines(pickedLeave, pickedRemain, loadRefuse);
      duoQ = await duoAskEvent(desc, pickedLeave, fb);
      duoQ.forEach(it => duoHist.push({r:'assistant', c:'['+CHARS[it.ci].key+']'+it.text}));
      duoBusy = false;

      duoAfterQ = async ()=>{
        if(loadRefuse && actualLeave.length === 0){
          grpToast('Load 拒绝离开，再请一次他才会走');
          return;
        }
        const realLeaveNames = actualLeave.map(i => CHARS[i].disp||CHARS[i].name).join('、');
        if(actualRemain.length === 1){
          const remainIdx = actualRemain[0];
          forceResetDuo(remainIdx, true);
          // 回归单人模式，留下的角色承接刚才拉人模式说一句话
          const followDesc = '刚才的拉人修罗场刚结束，'+realLeaveNames+' 已经被她请走了，现在房间里只剩下你和她两个人。请承接刚才的修罗场氛围，自然地对她说 1~2 句话（符合人设）。';
          const followFb = fallbackAfterLeaveSolo(remainIdx, realLeaveNames);
          const followLines = await duoAskEvent(followDesc, [remainIdx], followFb, [remainIdx]);
          const fl = followLines[0] || followFb[0];
          if(fl){
            const femo = fl.emo || CHARS[remainIdx].base;
            S.data[remainIdx].msgs.push({r:'assistant', c:'[emo:'+femo+']'+fl.text});
            S.data[remainIdx].lastEmo = femo;
            save();
            showFig(femo, false);
            if(typeof skipTyping === 'function') skipTyping();
            typeOut(quoteLine(fl.text), ()=>{ if(ttsOn) ttsSpeak(fl.text, CHARS[remainIdx], null); });
          }else render();
          grpToast(realLeaveNames + ' 已离开，回到 ' + (CHARS[remainIdx].disp||CHARS[remainIdx].name) + ' 单人模式');
        }else{
          recordDuoMemory(duoMembers.slice());
          duoMembers = actualRemain.slice();
          applyDuoSpritesForMembers();
          duoSpot(duoMembers[0]);
          applyTheme(); updHud();
          grpToast(loadRefuse ? (realLeaveNames + ' 已离开，但 Load 赖着没走') : (realLeaveNames + ' 已离开，当前剩余 ' + actualRemain.map(i=>CHARS[i].disp||CHARS[i].name).join('、')));
          // 走掉的人的告别话只留回放，对话框立刻切为留下来的两个人的承接反应
          const followDesc = '刚才的拉人修罗场里，'+realLeaveNames+' 已经被她请走了'+(loadRefuse ? '（但 Load 赖着没走）' : '')+'，现在房间里还剩下 '+actualRemain.map(i=>CHARS[i].disp||CHARS[i].name).join('和')+' 两个人陪着她。请让留下来的两个人各说 1 句承接反应。';
          const followFb = fallbackAfterLeaveDuo(actualRemain, realLeaveNames, loadRefuse);
          duoBusy = true;
          duoQ = await duoAskEvent(followDesc, actualRemain, followFb, actualRemain);
          duoBusy = false;
          if(duoOn){
            duoQ.forEach(it => duoHist.push({r:'assistant', c:'['+CHARS[it.ci].key+']'+it.text}));
            duoShowNext();
          }
        }
        if(loadActuallyLeaving){
          setTimeout(()=>sendLoadPostLeaveWx(actualRemain.map(i=>CHARS[i].disp||CHARS[i].name).join('和')), 2600);
        }
      };
      duoShowNext();
    };
  }

  /* 统一排版与字号的「拉人进来」多选弹窗（与请人离开完全一致，不再上下堆叠） */
  async function openDuoPick(){
    if(grpOn){ grpToast('当前已在正常三人同场模式中'); return; }
    if(document.body.classList.contains('soloHome')){ grpToast('先出门找一个人，再把其他人拉进来玩修罗场~'); return; }
    if(duoOn){
      if(duoMembers.length >= 3){
        grpToast('三个人都已经拉进来了，点顶部「请人离开」可请人离场');
        return;
      }
      const thirdIdx = [0,1,2].find(i => !duoMembers.includes(i));
      if(thirdIdx == null) return;
      const tName = CHARS[thirdIdx].disp || CHARS[thirdIdx].name;
      const ok = (typeof ebModalConfirm === 'function')
        ? await ebModalConfirm({ title:'再拉第三人进来', msg:'要把 ' + tName + ' 也突然拉进当前修罗场吗？', okText:'把 ' + tName + ' 拉进来' })
        : confirm('要把 ' + tName + ' 也拉进来吗？');
      if(ok) upgradeDuoToThree(thirdIdx);
      return;
    }
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const curCh = CHARS[S.cur];
    const others = [0,1,2].filter(i => i !== S.cur);
    const selected = new Set();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">拉人进来</div>'
      + '<div class="ebPopMsg">当前在场：'+(curCh.disp||curCh.name)+'。选择要拉进来的角色（可多选，全选即拉满三人）：</div>'
      + '<div class="duoLeaveGrid">'
      + others.map(ci=>{
          const ch = CHARS[ci];
          return '<button type="button" class="duoLeaveCard" data-ci="'+ci+'"><b>'+(ch.disp||ch.name)+'</b><small>'+(ch.en||'')+'</small></button>';
        }).join('')
      + '</div>'
      + '<div class="ebPopBtns"><button type="button" class="ebPopBtn" data-c="1">取消</button><button type="button" class="ebPopBtn pri" data-ok="1">拉进来</button></div>'
      + '</div>';
    document.body.appendChild(mask);
    const close = ()=>mask.remove();
    mask.onclick = e=>{ if(e.target === mask) close(); };
    mask.querySelector('[data-c]').onclick = close;
    mask.querySelectorAll('.duoLeaveCard').forEach(btn=>{
      btn.onclick = ()=>{
        const ci = +btn.dataset.ci;
        if(selected.has(ci)){ selected.delete(ci); btn.classList.remove('sel'); }
        else{ selected.add(ci); btn.classList.add('sel'); }
      };
    });
    mask.querySelector('[data-ok]').onclick = ()=>{
      if(!selected.size){ grpToast('请先选择至少 1 位要拉进来的角色'); return; }
      const picked = others.filter(ci => selected.has(ci));
      close();
      if(picked.length >= 2) enterDuoAll();
      else enterDuoMode(picked[0]);
    };
  }

  async function duoSend(){
    if(duoBusy || !duoMembers.length) return;
    const raw = inp.value.trim(); if(!raw) return;
    playUi(); inp.value = ''; inp.style.height = 'auto';
    duoBusy = true; duoQ = []; duoAfterQ = null;
    if($('duoNextHint')) $('duoNextHint').classList.remove('on');
    duoHist.push({r:'user', c:raw}); bubble('你', raw);
    const activeKeys = duoMembers.map(ci => CHARS[ci].key);
    if(!CFG.base || !CFG.key){
      const FALL = {
        c:'（他紫瞳安静落在你身上）亲爱的，当着他们的面说这些，你是故意的对吧。',
        a:'（他挑眉把你拉近半步）喂，别光顾着看别人啊，本主唱人还在这儿呢。',
        b:'（他轻轻弯起眼睛）……如果他们不高兴的话，你可以只看着我。'
      };
      duoQ = duoMembers.map(ci => ({ ci, emo:CHARS[ci].base, text:FALL[CHARS[ci].key] }));
      duoBusy = false; duoShowNext(); return;
    }
    try{
      const countLbl = duoMembers.length >= 3 ? '三人突发拉人修罗场' : '双人突发拉人修罗场';
      const sys = '当前是「' + countLbl + '」（独立于修罗场来喽）：在场角色为 ' + duoMembers.map(i => '['+CHARS[i].key+']'+(CHARS[i].disp||CHARS[i].name)).join('、') + '。\n'
        + '【当前共同所在地点】你们此刻全都在「' + duoCurSceneName() + '」，请务必结合这个地点自然互动。\n'
        + duoPersonaBlock(duoMembers) + '\n'
        + '请严格按行输出每个人的反应（每人1~2句，绝不OOC，行尾可加 [emo:表情]）：\n'
        + duoMembers.map(i => '['+CHARS[i].key+']台词').join('\n');
      const res = await fetch(ebApiEndpoint(CFG.base), {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
        body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(), messages:[{role:'system', content:sys}].concat(duoHist.slice(-10).map(m=>({role:m.r, content:m.c||m.content||''})))})
      });
      const js = await res.json(), out = js?.choices?.[0]?.message?.content || '';
      const parsed = parseGrp(out).filter(x => activeKeys.includes(x.k));
      if(parsed.length){
        parsed.forEach(it=>{ const ci = grpIdx(it.k); duoHist.push({r:'assistant', c:'['+it.k+']'+it.t}); duoQ.push({ ci, emo:it.emo||CHARS[ci].base, text:it.t }); });
      }else duoQ = [{ ci:duoMembers[0], emo:CHARS[duoMembers[0]].base, text:stripMeta(out) || '……' }];
    }catch(e){ duoQ = [{ ci:duoMembers[0], emo:CHARS[duoMembers[0]].base, text:'（网络波动了一下，他皱起眉看着你）' }]; }
    duoBusy = false; duoShowNext();
  }

  /* ---------- 6. 回归网页自动主动回复 ---------- */
  let _autoRetBusy = false, _lastAutoRetAt = 0;
  async function checkAutoReturnReact(){
    if(_autoRetBusy || typing || grpOn || duoOn || breakOn() || propOn) return;
    const sp = $('ebSplash'); if(sp && sp.classList.contains('on')) return;
    if(document.body.classList.contains('soloHome')) return;
    if($('mCall') && $('mCall').classList.contains('on')) return;
    if(Date.now() - _lastAutoRetAt < 180000) return;
    const ch = CHARS[S.cur], d = S.data[S.cur];
    if(!ch || !d || !d.lastAt) return;
    const mins = Math.floor(Math.max(0, Date.now() - d.lastAt) / 60000);
    if(mins < (ch.key === 'c' ? 5 : 30)) return;
    _autoRetBusy = true; _lastAutoRetAt = Date.now();
    d._prevAt = d.lastAt; d.lastAt = Date.now(); save();
    if(!CFG.base || !CFG.key){
      const FB = { c:'[emo:smile]（他抬眼看见你）……回来了？刚才这里安静得像按了暂停。', a:'[emo:grin]（看见你回来他立刻直起身）哟，可算回来了啊？', b:'[emo:smile]（他停下笔轻轻抬眼）……你回来了。刚才一直在等你。' };
      const p = parse(FB[ch.key] || FB.c);
      d.msgs.push({r:'assistant', c:FB[ch.key] || FB.c});
      showFig(p.emo, false); typeOut(p.text, ()=>{ updHud(); save(); });
      _autoRetBusy = false; return;
    }
    try{
      const msgs = buildMessages();
      msgs.push({role:'user', content:'（系统隐形事件：她刚刚离开了一阵，现在重新回到了你的面前。请根据离开时长主动开口迎接或质问她，1~2句即可。）'});
      const res = await fetch(ebApiEndpoint(CFG.base), {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
        body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(), messages:msgs})
      });
      const js = await res.json(), out = js?.choices?.[0]?.message?.content;
      if(out){ const p = parse(out); d.msgs.push({r:'assistant', c:out}); showFig(sweetGuard(p.emo, '', d.love), false); typeOut(p.text, ()=>{ if(ttsOn) ttsSpeak(p.text, ch, p.ja); updHud(); save(); }); }
    }catch(e){}
    _autoRetBusy = false;
  }

  /* ---------- 7. 事件绑定与全局导出 ---------- */
  function syncGrpCtrlUI(){
    const h3 = document.querySelector('#mGrpCtrl h3');
    if(h3) h3.textContent = '修罗场来喽 · 控制面板';
    const modeB = document.querySelector('#mGrpCtrl .safeRow .srTxt b');
    if(modeB) modeB.textContent = '修罗场来喽';
    if($('gcModeSw')) $('gcModeSw').classList.toggle('on', !!grpOn);
    if($('gcModeHint')) $('gcModeHint').textContent = grpOn ? ('当前在「'+grpSceneName()+'」修罗场中') : '当前为单人模式';
    if($('gcAutoSw')) $('gcAutoSw').classList.toggle('on', !!grpInteract);
    document.querySelectorAll('#gcAtmosSeg .grpCtrlBtn').forEach(b=>b.classList.toggle('on', b.dataset.a===grpAtmos));
    document.querySelectorAll('#gcCallSeg .grpCtrlBtn').forEach(b=>b.classList.toggle('on', b.dataset.k===grpSoloTalk));
  }
  if($('grpBtn')) $('grpBtn').onclick = ()=>{ syncGrpCtrlUI(); if($('mGrpCtrl')) $('mGrpCtrl').classList.add('on'); };
  if($('gcClose')) $('gcClose').onclick = ()=>$('mGrpCtrl').classList.remove('on');
  if($('gcModeSw')) $('gcModeSw').onclick = async ()=>{
    if($('mGrpCtrl')) $('mGrpCtrl').classList.remove('on');
    if(grpOn) openGrpLeaveModal();
    else {
      const goGrp = async ()=>{ await grpEnter(); syncGrpCtrlUI(); };
      if(typeof window.guardIntimateLeave === 'function') window.guardIntimateLeave(goGrp);
      else await goGrp();
    }
  };
  if($('gcAutoSw')) $('gcAutoSw').onclick = ()=>{
    if(!grpOn){ grpToast('请先开启三人同场模式'); return; }
    grpInteract = !grpInteract; syncGrpCtrlUI();
    grpToast(grpInteract ? '互动：他们自己聊，点画面走下一句' : '互动：关');
    if(grpInteract){ if(typeof grpWaitRes==='function'){ const r=grpWaitRes; grpWaitRes=null; grpHint(false); r(); } grpAutoRun(); }
  };
  document.querySelectorAll('#gcAtmosSeg .grpCtrlBtn').forEach(b=>{ b.onclick = ()=>{ grpAtmos = b.dataset.a || 'normal'; syncGrpCtrlUI(); grpToast('已切换多人氛围：'+b.textContent); }; });
  document.querySelectorAll('#gcCallSeg .grpCtrlBtn').forEach(b=>{ b.onclick = ()=>{ grpSoloTalk = b.dataset.k || ''; syncGrpCtrlUI(); grpToast(grpSoloTalk ? ('已点名仅 '+b.textContent+' 发言') : '已恢复全员发言'); }; });

  setDuoBtnLabel();
  if($('duoExitBtn')) $('duoExitBtn').onclick = openDuoLeaveModal;
  if($('duoPickClose')) $('duoPickClose').onclick = ()=>$('mDuoPick').classList.remove('on');
  if($('figDuo')) $('figDuo').onload = duoLayout;
  window.addEventListener('resize', ()=>{ if(duoOn) duoLayout(); if(grpOn) grpLayout(); });
  document.addEventListener('click', e=>{
    const qh = $('quickHistPop');
    if(qh && qh.classList.contains('on') && !e.target.closest('#quickHistPop,#quickHistBtn,#grpHistBtn')){
      if(typeof window.closeQuickHist === 'function') window.closeQuickHist();
      return;
    }
    if(grpOn && !e.target.closest('#inrow,#wxDrawer,#top,#imgPrev,#opts,#quickHistPop,button,.modal,.ebPopMask,#pickWho,#gchat,#mPhone,#mCall')) grpAdvance();
    else if(duoOn && !e.target.closest('#inrow,#wxDrawer,#top,#quickHistPop,button,.modal,.ebPopMask,#mPhone,#mCall')){
      if(typing){
        e.stopPropagation();
        if(typeof skipTyping === 'function') skipTyping();
        const p = textEl && textEl.lastElementChild;
        if(p && p.dataset.raw) p.innerHTML = fmt(p.dataset.raw);
        const hint = $('duoNextHint');
        if(hint) hint.classList.toggle('on', duoQ.length > 0 || typeof duoAfterQ === 'function');
      }else if(duoQ.length || typeof duoAfterQ === 'function'){
        e.stopPropagation();
        duoShowNext();
      }
    }
  }, true);

  Object.defineProperties(window, {
    BGM_VOL:     { get:()=>BGM_VOL, set:v=>{ BGM_VOL = v; }, configurable:true },
    bgmOn:       { get:()=>bgmOn, set:v=>{ bgmOn = v; }, configurable:true },
    bgmArmed:    { get:()=>bgmArmed, set:v=>{ bgmArmed = v; }, configurable:true },
    ttsOn:       { get:()=>ttsOn, set:v=>{ ttsOn = v; }, configurable:true },
    ttsLang:     { get:()=>ttsLang, configurable:true },
    propOn:      { get:()=>propOn, configurable:true },
    grpOn:       { get:()=>grpOn, configurable:true },
    grpCur:      { get:()=>grpCur, configurable:true },
    duoOn:       { get:()=>duoOn, configurable:true },
    duoMembers:  { get:()=>duoMembers, configurable:true },
    duoOtherIdx: { get:()=>duoMembers.length >= 2 ? duoMembers[1] : -1, configurable:true },
    duoHist:     { get:()=>duoHist, configurable:true }
  });

  window.playFigEnter = playFigEnter;
  window.ebSetAudioVol = ebSetAudioVol;
  window.bgmEl = bgmEl;
  window.bgmKick = bgmKick;
  window.bgmToggle = bgmToggle;
  window.playSfx = playSfx;
  window.playUi = playUi;
  window.ttsSpeak = ttsSpeak;
  window.ttsStop = ttsStop;
  window.ttsFlush = ttsFlush;
  window.ttsPaint = ttsPaint;
  window.voiceTriggers = voiceTriggers;
  window.playTone = playTone;
  window.azReady = azReady;
  window.AZ = AZ;
  window.L_INDEX = L_INDEX;
  window.lLoveDrain = lLoveDrain;
  window.loveWords = loveWords;
  window.loveShown = loveShown;
  window.loveHide = loveHide;
  window.holdCheck = holdCheck;
  window.holdShow = holdShow;
  window.holdHide = holdHide;
  window.holdAnswer = holdAnswer;
  window.breakOn = breakOn;
  window.enterBreak = enterBreak;
  window.alertApply = alertApply;
  window.propWanted = propWanted;
  window.propStart = propStart;
  window.grpIdx = grpIdx;
  window.grpSceneName = grpSceneName;
  window.grpEnter = grpEnter;
  window.grpExit = grpExit;
  window.grpSend = grpSend;
  window.grpAsk = grpAsk;
  window.parseGrp = parseGrp;
  window.grpPaint = grpPaint;
  window.grpLayout = grpLayout;
  window.grpSpot = grpSpot;
  window.grpRender = grpRender;
  window.grpShowLine = grpShowLine;
  window.grpClearLine = grpClearLine;
  window.openDuoPick = openDuoPick;
  window.enterDuoMode = enterDuoMode;
  window.enterDuoAll = enterDuoAll;
  window.exitDuoMode = exitDuoMode;
  window.openDuoLeaveModal = openDuoLeaveModal;
  window.forceResetDuo = forceResetDuo;
  window.duoRefreshSprites = duoRefreshSprites;
  window.duoSend = duoSend;
  window.checkAutoReturnReact = checkAutoReturnReact;
})();
