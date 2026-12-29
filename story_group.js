/* ================= 模块 4A：音频、剧情 CG、多人同场与双人拉人模式 (story_group.js) ================= */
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
  let propOn = 0, propIdx = 0, propTimer = null, propTyping = 0, propChoosing = 0, propFull = '', propAfter = null;
  function propIdxOf(lab){ for(let i=0;i<PROP_STEPS.length;i++) if(PROP_STEPS[i].lab===lab) return i; return PROP_STEPS.length; }
  function propReady(d){
    if(d && d.prop && !propOn) d.prop = 0;
    if(!d || d.prop || d.propAuto || d.breakOn || d.hold || d.loveCg || S.cur !== L_INDEX()) return false;
    return (d.iLoveAll || 0) > 100 && (d.love || 0) >= 100 && (d.mood || 0) >= 100 && (d.anger || 0) <= 0;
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
    if(a){ dLove += 10*a; dMood += 8*a; dAnger += 10*a; }
    if(b){ dLove += 5*b; dMood += 5*b; dAnger += 6*b; }
    if(!a && !b && SWEET.test(t)){ dLove += 2; dMood += 4; dAnger += 4; }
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

  /* ---------- 4. 三人同场（群像模式，支持竖屏/横屏） ---------- */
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
  const GRP_GREET = [
    {r:'assistant', k:'a', c:'（把吉他往肩后一甩，先看见你）哟，三个人凑一块儿？这算什么阵仗。'},
    {r:'assistant', k:'c', c:'（视线从左见身上移开，落到你这里，语气一下就软了）你叫的。我就来了。'},
    {r:'assistant', k:'b', c:'（站在稍后一点，看了看他们两个）……我本来以为，会只有我。'}
  ];

  let grpOn = false, grpBusy = false, grpAtmos = 'normal', grpSoloTalk = '', grpInteract = false, grpAutoT = null, grpCur = null, grpPending = null, grpKicking = false;
  let grpQ = [], grpQI = 0, grpTypeT = null, grpHoldT = null, grpWaitRes = null, grpPaused = false, grpTypingFull = null;
  if(!S.grp || typeof S.grp !== 'object') S.grp = {};
  if(!Array.isArray(S.grp.msgs)) S.grp.msgs = [];

  function grpIdx(k){ return CHARS.findIndex(c=>c.key===k); }
  function grpAutoStop(){ grpInteract = false; clearTimeout(grpAutoT); grpAutoT = null; }
  function grpHint(on){ const n = $('grpNext'); if(n) n.classList.toggle('on', !!on); }
  function grpClearLine(){ if($('grpWho')) $('grpWho').innerHTML = ''; if($('grpTx')) $('grpTx').innerHTML = ''; grpHint(false); }
  function grpFlush(){ grpQ = []; grpQI = 0; clearInterval(grpTypeT); grpTypeT = null; clearTimeout(grpHoldT); grpHoldT = null; }

  function grpLayout(){
    if(!grpOn) return;
    const W = window.innerWidth, H = window.innerHeight, baseTop = Math.round(H*0.175);
    let figH = 0;
    ['c','a','b'].forEach(k=>{
      const im = GIMG[k]; if(!im || !im.getAttribute('src')) return;
      const nw = im.naturalWidth || 640, nh = im.naturalHeight || 1647;
      const isBare = /c_bare/i.test(im.getAttribute('src') || '');
      const m = isBare ? {face:Math.round(nw*0.35), topR:0.064} : (FIGT[nw+'x'+nh] || {face:Math.round(nw*0.55), topR:0});
      const iw = Math.round(W * 0.166 * nw / m.face), ih = Math.round(iw * nh / nw);
      im.style.width = iw+'px'; im.style.height = ih+'px';
      const drop = k==='c' ? Math.round(H*0.018) : (k==='b' ? Math.round(H*0.045) : 0);
      im.style.top = Math.round(baseTop - m.topR*ih + drop) + 'px';
      if(k === 'c') figH = ih;
    });
    const cl = $('figCloth'), cf = GIMG.c;
    if(cl && cf){
      if(cl.classList.contains('on') && cf.getAttribute('src')){ cl.style.width='auto'; cl.style.height=figH+'px'; cl.style.top=cf.style.top; }
      else { cl.style.height=''; cl.style.top=''; }
    }
  }

  function grpSpot(k){
    const userS = (typeof figScaleFactor === 'function') ? figScaleFactor() : 1;
    ['c','a','b'].forEach(kk=>{
      const im = GIMG[kk]; if(!im) return;
      const on = (kk === k);
      im.style.transform = 'translateX(-50%) scale(' + (userS * (on ? 1.2 : 1)).toFixed(3) + ')';
      im.style.filter = on ? 'brightness(1)' : (k == null ? 'brightness(.85)' : 'brightness(.55) grayscale(.45)');
      im.style.zIndex = on ? 6 : (kk==='c' ? 3 : (kk==='a' ? 2 : 1));
    });
    const cl = $('figCloth');
    if(cl && cl.classList.contains('on')){
      const on = (k === 'c');
      cl.style.transform = 'translateX(-50%) scale(' + (userS * (on ? 1.2 : 1)).toFixed(3) + ')';
      cl.style.filter = on ? 'brightness(1)' : (k == null ? 'brightness(.85)' : 'brightness(.55) grayscale(.45)');
    }
  }
  function grpSpotOff(){
    ['c','a','b'].forEach(kk=>{ const im = GIMG[kk]; if(im){ im.style.transform=''; im.style.filter=''; im.style.zIndex=''; } });
    if($('figCloth')){ $('figCloth').style.transform=''; $('figCloth').style.filter=''; }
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
    grpLayout();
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
      const rec = ms.filter(m=>!m.g).slice(-4);
      return rec.length ? ('【'+CHARS[ci].name+'单独跟她聊过】'+rec.map(m=>(m.r==='user'?'她：':'他：')+String(m.c||'').slice(0,55)).join(' / ')) : '';
    }).filter(Boolean).join('\n');
    const outfits = ['c','a','b'].map(k=>{
      const ci = grpIdx(k); if(ci < 0) return '';
      const ch = CHARS[ci], d = S.data[ci] || {}, co = d.outfit || ch.outfits[0][0];
      const op = ch.outfits.find(x=>x[0]===co);
      return ch.name + '穿「' + (op?op[1]:co) + '」' + (d.justChangedOutfit?'(刚换上)':'');
    }).join('；');
    return '你们三个站在同一个地方。'+her+gn+'也在'+up+'\n'
      +'【谁是谁（绝不串味）】\n'
      +'- c = L(Load)：灰发紫瞳学生会长、世界管理员，完美温柔但缺乏同理/偏执/双标，只在意'+her+'一人。\n'
      +'- a = 左见(Saken)：红发乐队主唱，186cm，表面张扬主动、内里敏感焦虑细心，爱滑雪咖啡钢琴、讨厌蓝莓甜腻。\n'
      +'- b = 林创(Rinso)：白衬衫画室少年，177cm，温和慢语多省略号、暗藏白月光小心机，爱蛋糕马卡龙、讨厌剁肉声雷声辣椒。\n'
      +'【修罗场与互动】L与左见明着争宠互怼；林创趁机低声把话头拨给'+her+'。三人都深爱'+her+'，绝不对她甩脸色。\n'
      +'【格式·严格】一行一个人，行首只允许 [c] / [a] / [b]，每句不超过45字，行尾可加 [emo:表情] [love:±数] [anger:±数] [mood:数]。\n'
      +'c:'+CHARS[0].emos.join('/')+' | a:'+CHARS[1].emos.join('/')+' | b:'+CHARS[2].emos.join('/')+'\n'
      +soloRec+'\n'+timePromptOf(S.grp._prevAt != null ? S.grp._prevAt : S.grp.lastAt)+'\n'
      +'【当前场景与穿着】场景：'+((S.data[S.cur]&&S.data[S.cur].scene&&SCENE_NAMES[S.data[S.cur].scene])||'未指定')+'；'+outfits+'\n'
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

  function grpCheckKick(){
    if(!grpOn || grpKicking) return false;
    const d = S.data[grpIdx('c')]; if(!d) return false;
    if((d.love|0)<=0 || (d.mood|0)<=0 || (d.anger|0)>=100){
      grpKicking = true;
      ['a','b'].forEach(k=>{ const im = GIMG[k]; if(im){ im.style.transition='opacity .65s'; im.style.opacity='0'; im.classList.remove('on'); } });
      const line = '（他抬手在空气里轻轻一划——左边那个、右边那个，一起没有了。房间只剩他站在原地看着你）……我说过，我这儿不留别人。现在，只有我们两个了。';
      S.grp.msgs.push({r:'assistant', k:'c', c:line});
      d.anger = 0; if((d.mood|0)<=0) d.mood = 55; if((d.love|0)<=0) d.love = 1;
      updHud(); grpRender(); grpFlush(); grpShowLine('c', line); save();
      setTimeout(()=>{ grpKicking = false; if(grpOn) grpExit(); }, 2100);
      return true;
    }
    return false;
  }

  async function grpPlay(list){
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
        let i = 0; grpTypingFull = full; if(tx) tx.innerHTML = '';
        grpTypeT = setInterval(()=>{
          i++; if(tx) tx.innerHTML = grpRich(full, i);
          if(i >= full.length){ clearInterval(grpTypeT); grpTypeT = null; grpTypingFull = null; res(); }
        }, 28);
      });
      if(!grpOn) break;
      await new Promise(res=>{ grpWaitRes = res; grpHint(true); });
      grpQI++;
    }
    grpQ = []; grpQI = 0; grpHint(false);
  }

  function grpAdvance(){
    if(!grpOn) return false;
    if(grpTypeT){ clearInterval(grpTypeT); grpTypeT = null; if($('grpTx') && grpTypingFull != null) $('grpTx').innerHTML = grpRich(grpTypingFull, grpTypingFull.length); grpTypingFull = null; return true; }
    if(typeof grpWaitRes === 'function'){ const r = grpWaitRes; grpWaitRes = null; grpHint(false); r(); return true; }
    return false;
  }

  async function grpRound(playerText, imgDataUrl){
    if(grpBusy) return;
    grpBusy = true;
    try{
      if(!CFG.base || !CFG.key){ S.grp.msgs.push({r:'assistant', k:'a', c:'（还没填 API Key，三个人只能干站着。）'}); grpRender(); grpBusy = false; save(); return; }
      let rawOut = await grpAsk(playerText, imgDataUrl);
      rawOut = String(rawOut||'').replace(/\[memo_grp:\s*([^\]]+)\]/gi, (_, txt)=>{ if(typeof addGrpDailyMemo==='function') addGrpDailyMemo(txt); return ''; });
      let list = parseGrp(rawOut);
      if(!list.length){ const txt = stripMeta(rawOut).slice(0,240); if(txt) list = [{k:'c', t:txt, love:0, anger:0, mood:null, emo:null}]; }
      if(!grpInteract){ const seen = {}; list = list.filter(it=> seen[it.k] ? false : (seen[it.k]=1, true)); }
      if(grpSoloTalk){ const only = list.filter(it=>it.k === grpSoloTalk); if(only.length) list = only; }
      await grpPlay(list);
    }catch(e){
      S.grp.msgs.push({r:'assistant', k:'b', c:'（……刚才那一下断掉了，没接上。）'});
      grpToast('接口：' + String(e && e.message || e).slice(0,60));
      grpRender();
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

  async function grpEnter(){
    if(grpOn) return;
    if(duoOn) exitDuoMode();
    grpOn = true; document.body.classList.add('grp');
    if($('figwrap')) $('figwrap').classList.add('grp');
    ['a','b'].forEach(k=>{ const im = GIMG[k]; if(im){ im.style.opacity=''; im.style.filter=''; im.style.transition=''; } });
    ['c','a','b'].forEach(k=>{ const ci = grpIdx(k); grpPaint(k, (S.data[ci] && S.data[ci].lastEmo) || 'normal'); });
    grpLayout(); setTimeout(grpLayout, 260);
    grpAutoStop(); grpFlush(); grpClearLine();
    if(!S.grp.msgs.length) S.grp.msgs = GRP_GREET.slice();
    grpRender();
    const last = S.grp.msgs.slice().reverse().find(m=>m.r!=='user');
    if(last) grpShowLine(last.k, last.c);
    updHud(); save();
  }

  function grpExit(){
    if(!grpOn) return;
    grpOn = false; document.body.classList.remove('grp');
    if($('figwrap')) $('figwrap').classList.remove('grp');
    grpAutoStop(); grpFlush(); grpClearLine(); grpSpotOff();
    if($('gchat')) $('gchat').innerHTML = '';
    ['c','a','b'].forEach(k=>{ const im = GIMG[k]; if(im) im.removeAttribute('style'); });
    try{ syncCloth(); }catch(e){}
    if(GIMG.a) GIMG.a.removeAttribute('src');
    if(GIMG.b) GIMG.b.removeAttribute('src');
    if(GIMG.c) GIMG.c.classList.remove('on');
    render(); updHud();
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

  /* ---------- 5. 耍贱拉人模式（双人同框修罗场 + 头身比校准 + 记忆留存） ---------- */
  let duoOn = false, duoOtherIdx = -1, duoQ = [], duoBusy = false, duoHist = [];

  function calcDuoBox(imgEl, roleKey){
    if(!imgEl || !imgEl.getAttribute('src')) return null;
    const W = window.innerWidth, H = window.innerHeight;
    const nw = imgEl.naturalWidth || 640, nh = imgEl.naturalHeight || 1647;
    const isBare = /c_bare/i.test(imgEl.getAttribute('src') || '');
    const m = isBare ? {face:Math.round(nw*0.35), topR:0.064} : (FIGT[nw+'x'+nh] || {face:Math.round(nw*0.55), topR:0});
    const baseFace = Math.min(W * 0.21, H * 0.145);
    const iw = Math.round(baseFace * nw / m.face), ih = Math.round(iw * nh / nw);
    const drop = roleKey==='c' ? Math.round(H*0.014) : (roleKey==='b' ? Math.round(H*0.036) : 0);
    return { w:iw, h:ih, top:Math.round(H*0.145 - m.topR*ih + drop) };
  }

  function duoLayout(){
    if(!duoOn) return;
    const f1 = $('fig'), f1c = $('figCloth'), f2 = $('figDuo');
    const b1 = calcDuoBox(f1, (CHARS[S.cur] && CHARS[S.cur].key) || 'c');
    if(b1 && f1){
      f1.style.width = b1.w+'px'; f1.style.height = b1.h+'px'; f1.style.top = b1.top+'px';
      if(f1c && f1c.classList.contains('on')){ f1c.style.width='auto'; f1c.style.height=b1.h+'px'; f1c.style.top=b1.top+'px'; }
    }
    const b2 = calcDuoBox(f2, (CHARS[duoOtherIdx] && CHARS[duoOtherIdx].key) || 'a');
    if(b2 && f2){ f2.style.width = b2.w+'px'; f2.style.height = b2.h+'px'; f2.style.top = b2.top+'px'; }
  }

  function duoSpot(which){
    const f1 = $('fig'), f1c = $('figCloth'), f2 = $('figDuo'); if(!f1 || !f2) return;
    const userS = (typeof figScaleFactor === 'function') ? figScaleFactor() : 1;
    const s1 = (userS * (which === 'main' ? 1.06 : 0.96)).toFixed(3);
    const s2 = (userS * (which === 'other' ? 1.06 : 0.96)).toFixed(3);
    f1.classList.toggle('duoLit', which==='main'); f1.classList.toggle('duoDim', which==='other'); f1.style.transform = 'translateX(-50%) scale('+s1+')';
    if(f1c){ f1c.classList.toggle('duoLit', which==='main'); f1c.classList.toggle('duoDim', which==='other'); f1c.style.transform = 'translateX(-50%) scale('+s1+')'; }
    f2.classList.toggle('duoLit', which==='other'); f2.classList.toggle('duoDim', which==='main'); f2.style.transform = 'translateX(-50%) scale('+s2+')';
  }

  function duoShowNext(){
    const hint = $('duoNextHint');
    if(!duoQ.length){ if(hint) hint.classList.remove('on'); return false; }
    const item = duoQ.shift(), isMain = (item.ci === S.cur), ch = CHARS[item.ci];
    if(!ch) return false;
    duoSpot(isMain ? 'main' : 'other');
    const src = pickSrc(item.ci, item.emo || ch.base);
    if(isMain) showFig(item.emo || ch.base, false);
    else if($('figDuo') && src) $('figDuo').src = src;
    document.documentElement.style.setProperty('--acc', ch.color);
    $('nameTx').textContent = ch.disp || ch.name;
    typeOut(quoteLine(item.text), ()=>{ if(hint) hint.classList.toggle('on', duoQ.length > 0); });
    setTimeout(duoLayout, 60);
    return true;
  }

  function enterDuoMode(otherIdx){
    if(grpOn) grpExit();
    document.body.classList.remove('soloHome');
    duoOn = true; duoOtherIdx = otherIdx; duoHist = []; duoQ = [];
    document.body.classList.add('duo');
    const ch1 = CHARS[S.cur], ch2 = CHARS[duoOtherIdx], f2 = $('figDuo');
    if(f2){ ch2.outfit = (S.data[duoOtherIdx] && S.data[duoOtherIdx].outfit) || ch2.outfits[0][0]; f2.src = pickSrc(duoOtherIdx, ch2.base); }
    showFig(ch1.base, true); duoSpot('other');
    const OPENERS = {
      'a_c': [{ci:grpIdx('a'), emo:'grin', text:'（门一推开他看见屋里的 Load 直接挑眉哼笑）哟，会长大人也在啊？怎么，不欢迎？'},{ci:grpIdx('c'), emo:'flat', text:'（他紫瞳沉了半度，声音软得发凉）亲爱的，当着我的面把他叫进来……是想看我吃醋，还是想看我删了他？'}],
      'b_c': [{ci:grpIdx('b'), emo:'smile', text:'（看见 Load 时他脚步微顿，弯起眼睛看向你）……既然是你叫我来的，我就不走了。'},{ci:grpIdx('c'), emo:'closed', text:'（他唇角弯着弧度）林创还真听你的话啊，亲爱的。……过来我这边站着，别离他那么近。'}],
      'a_b': [{ci:grpIdx('a'), emo:'laugh', text:'（他直接乐了，搭在你椅背上）哈？大小姐把我们俩凑一块儿，现场二选一啊？'},{ci:grpIdx('b'), emo:'blush', text:'（他耳尖泛红却没有退后）……只要你也在这里，多一个人也没什么不好……虽然，我还是想多看你一会儿。'}]
    };
    duoQ = (OPENERS[[ch1.key, ch2.key].sort().join('_')] || OPENERS['a_c']).slice();
    if(duoQ[0] && duoQ[0].ci !== duoOtherIdx) duoQ.reverse();
    duoShowNext(); updHud(); setTimeout(duoLayout, 80);
    grpToast('已将 ' + (ch2.disp||ch2.name) + ' 拉进当前场景！');
  }

  function exitDuoMode(){
    if(!duoOn) return;
    if(duoHist.length >= 2 && duoOtherIdx >= 0){
      const c1 = CHARS[S.cur], c2 = CHARS[duoOtherIdx];
      if(c1 && c2 && typeof addDailyMemo === 'function'){
        const sum = '和' + (c2.disp||c2.name) + '、' + (c1.disp||c1.name) + '同处一室修罗场对峙了一阵';
        addDailyMemo(S.cur, sum); addDailyMemo(duoOtherIdx, sum); save();
      }
    }
    duoOn = false; duoOtherIdx = -1; duoQ = [];
    document.body.classList.remove('duo');
    if($('duoNextHint')) $('duoNextHint').classList.remove('on');
    [$('fig'), $('figCloth'), $('figDuo')].forEach(el=>{ if(el){ el.classList.remove('duoLit','duoDim'); el.style.width=''; el.style.height=''; el.style.top=''; el.style.transform=''; } });
    if($('figDuo')) $('figDuo').removeAttribute('src');
    applyTheme(); render(); updHud();
    grpToast('已退出双人拉人模式');
  }

  async function openDuoPick(){
    if(grpOn){ grpToast('当前已在三人同场模式中'); return; }
    if(document.body.classList.contains('soloHome')){ grpToast('先出门找一个人，再把另一个人拉进来玩修罗场~'); return; }
    if(duoOn){
      const ok = (typeof ebModalConfirm === 'function')
        ? await ebModalConfirm({ title:'升级三人同场', msg:'要把第三位也直接拉进来，升级成三人同场大修罗场吗？', okText:'全部拉进来' })
        : confirm('升级成三人同场大修罗场？');
      if(ok){ exitDuoMode(); grpEnter(); }
      return;
    }
    const curCh = CHARS[S.cur], grid = $('duoPickGrid'), m = $('mDuoPick');
    if($('duoPickDesc')) $('duoPickDesc').textContent = '当前在场：' + (curCh.disp||curCh.name) + '。选一个拉进来，或直接拉满三人：';
    if(grid){
      grid.innerHTML = CHARS.map((c, idx)=> idx===S.cur ? '' : '<button type="button" class="gcard" data-di="'+idx+'" style="justify-content:center;flex-direction:column;text-align:center;gap:4px"><b>'+(c.disp||c.name)+'</b><span>'+(c.en||'')+'</span></button>').join('')
        + '<button type="button" class="gcard" id="duoPullAll" style="grid-column:1/-1;justify-content:center;flex-direction:column;text-align:center;gap:3px"><b>把另外俩全拉进来</b><span>直接开启三人同场修罗场</span></button>';
      grid.querySelectorAll('button[data-di]').forEach(b=>{ b.onclick = ()=>{ m.classList.remove('on'); enterDuoMode(+b.dataset.di); }; });
      if($('duoPullAll')) $('duoPullAll').onclick = ()=>{ m.classList.remove('on'); grpEnter(); };
    }
    if(m) m.classList.add('on');
  }

  async function duoSend(){
    if(duoBusy) return;
    const raw = inp.value.trim(); if(!raw) return;
    playUi(); inp.value = ''; inp.style.height = 'auto';
    duoBusy = true; duoQ = [];
    if($('duoNextHint')) $('duoNextHint').classList.remove('on');
    duoHist.push({r:'user', c:raw}); bubble('你', raw);
    const ch1 = CHARS[S.cur], ch2 = CHARS[duoOtherIdx];
    if(!CFG.base || !CFG.key){
      const FALL = { c:'（他紫瞳安静落在你身上）亲爱的，当着他的面说这些，你是故意的对吧。', a:'（他挑眉把你拉近半步）喂，别光顾着看他啊，我人还在这儿呢。', b:'（他轻轻弯起眼睛）……如果他不高兴的话，你可以只看着我。' };
      duoQ = [{ ci:S.cur, emo:ch1.base, text:FALL[ch1.key] }, { ci:duoOtherIdx, emo:ch2.base, text:FALL[ch2.key] }];
      duoBusy = false; duoShowNext(); return;
    }
    try{
      const d1 = S.data[S.cur]||{}, d2 = S.data[duoOtherIdx]||{};
      const sys = '当前是「双人修罗场」：她把 ['+ch2.key+']'+(ch2.disp||ch2.name)+' 拉进了和 ['+ch1.key+']'+(ch1.disp||ch1.name)+' 独处的空间。\n'
        + '【'+ch1.name+'】好感'+d1.love+'，'+ch1.persona.slice(0,220)+'…'+sceneOutfitPrompt(S.cur)+'\n'
        + '【'+ch2.name+'】好感'+d2.love+'，'+ch2.persona.slice(0,220)+'…'+sceneOutfitPrompt(duoOtherIdx)+'\n'
        + '严格按两行输出各自反应（每人1~2句，绝不OOC，行尾可加 [emo:表情]）：\n['+ch1.key+']台词\n['+ch2.key+']台词';
      const res = await fetch(ebApiEndpoint(CFG.base), {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
        body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(), messages:[{role:'system', content:sys}].concat(duoHist.slice(-10))})
      });
      const js = await res.json(), out = js?.choices?.[0]?.message?.content || '';
      const parsed = parseGrp(out).filter(x=>x.k===ch1.key || x.k===ch2.key);
      if(parsed.length){
        parsed.forEach(it=>{ const ci = grpIdx(it.k); duoHist.push({r:'assistant', content:'['+it.k+']'+it.t}); duoQ.push({ ci, emo:it.emo||CHARS[ci].base, text:it.t }); });
      }else duoQ = [{ ci:S.cur, emo:ch1.base, text:stripMeta(out) || '……' }];
    }catch(e){ duoQ = [{ ci:S.cur, emo:ch1.base, text:'（网络波动了一下，他皱起眉看着你）' }]; }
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
    if($('gcModeSw')) $('gcModeSw').classList.toggle('on', !!grpOn);
    if($('gcModeHint')) $('gcModeHint').textContent = grpOn ? '当前已开启三人同场模式' : '当前为单人模式';
    if($('gcAutoSw')) $('gcAutoSw').classList.toggle('on', !!grpInteract);
    document.querySelectorAll('#gcAtmosSeg .grpCtrlBtn').forEach(b=>b.classList.toggle('on', b.dataset.a===grpAtmos));
    document.querySelectorAll('#gcCallSeg .grpCtrlBtn').forEach(b=>b.classList.toggle('on', b.dataset.k===grpSoloTalk));
  }
  if($('grpBtn')) $('grpBtn').onclick = ()=>{ syncGrpCtrlUI(); if($('mGrpCtrl')) $('mGrpCtrl').classList.add('on'); };
  if($('gcClose')) $('gcClose').onclick = ()=>$('mGrpCtrl').classList.remove('on');
  if($('gcModeSw')) $('gcModeSw').onclick = async ()=>{ if(grpOn){ grpExit(); syncGrpCtrlUI(); } else { if($('mGrpCtrl')) $('mGrpCtrl').classList.remove('on'); await grpEnter(); syncGrpCtrlUI(); } };
  if($('gcAutoSw')) $('gcAutoSw').onclick = ()=>{
    if(!grpOn){ grpToast('请先开启三人同场模式'); return; }
    grpInteract = !grpInteract; syncGrpCtrlUI();
    grpToast(grpInteract ? '互动：他们自己聊，点画面走下一句' : '互动：关');
    if(grpInteract){ if(typeof grpWaitRes==='function'){ const r=grpWaitRes; grpWaitRes=null; grpHint(false); r(); } grpAutoRun(); }
  };
  document.querySelectorAll('#gcAtmosSeg .grpCtrlBtn').forEach(b=>{ b.onclick = ()=>{ grpAtmos = b.dataset.a || 'normal'; syncGrpCtrlUI(); grpToast('已切换多人氛围：'+b.textContent); }; });
  document.querySelectorAll('#gcCallSeg .grpCtrlBtn').forEach(b=>{ b.onclick = ()=>{ grpSoloTalk = b.dataset.k || ''; syncGrpCtrlUI(); grpToast(grpSoloTalk ? ('已点名仅 '+b.textContent+' 发言') : '已恢复全员发言'); }; });

  if($('duoExitBtn')) $('duoExitBtn').onclick = exitDuoMode;
  if($('duoPickClose')) $('duoPickClose').onclick = ()=>$('mDuoPick').classList.remove('on');
  if($('figDuo')) $('figDuo').onload = duoLayout;
  window.addEventListener('resize', ()=>{ if(duoOn) duoLayout(); if(grpOn) grpLayout(); });
  document.addEventListener('click', e=>{
    if(grpOn && !e.target.closest('#inrow,#imgPrev,#opts,button,.modal,#pickWho,#gchat')) grpAdvance();
    else if(duoOn && !typing && !e.target.closest('#inrow,#wxDrawer,#top,button,.modal,#mPhone,#mCall') && duoQ.length) duoShowNext();
  }, true);

  Object.defineProperties(window, {
    BGM_VOL:  { get:()=>BGM_VOL, set:v=>{ BGM_VOL = v; }, configurable:true },
    bgmOn:    { get:()=>bgmOn, set:v=>{ bgmOn = v; }, configurable:true },
    bgmArmed: { get:()=>bgmArmed, set:v=>{ bgmArmed = v; }, configurable:true },
    ttsOn:    { get:()=>ttsOn, set:v=>{ ttsOn = v; }, configurable:true },
    ttsLang:  { get:()=>ttsLang, configurable:true },
    propOn:   { get:()=>propOn, configurable:true },
    grpOn:    { get:()=>grpOn, configurable:true },
    grpCur:   { get:()=>grpCur, configurable:true },
    duoOn:    { get:()=>duoOn, configurable:true },
    duoOtherIdx: { get:()=>duoOtherIdx, configurable:true },
    duoHist:  { get:()=>duoHist, configurable:true }
  });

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
  window.exitDuoMode = exitDuoMode;
  window.duoSend = duoSend;
  window.checkAutoReturnReact = checkAutoReturnReact;
})();
