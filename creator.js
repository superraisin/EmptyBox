/* ================= 模块 5：07 专属后台模式、独立主/副 API、桌宠围观插嘴与角色断电机制 (creator.js) =================
 * 独立沙盒模块：未触发时零提示词注入、零存档修改、对普通游玩完全隐形。
 * 触发路径：小手机 → 电话拨号盘输入 07 拨出 → 暗门验证口令。
 * 记忆与接口：完全独立存储于 localStorage('eb_creator_mem')，绝不污染正式存档 eb_state 与日常接口 eb_cfg。
 * ================================================================================================================ */
(function(){
  const AUTH_HASH = '3d575e59'; // 口令哈希（源码不存明文）
  const MEM_KEY = 'eb_creator_mem';
  const CREATOR_MAX_TOK = 200000;
  const PET_SKINS = {
    c: ['sprites/pet_c.webp', 'sprites/pet_c_2.webp', 'sprites/pet_c_3.webp'],
    a: ['sprites/pet_a.webp', 'sprites/pet_a_2.webp', 'sprites/pet_a_3.webp'],
    b: ['sprites/pet_b.webp', 'sprites/pet_b_2.webp', 'sprites/pet_b_3.webp']
  };
  const PET_IMG = { c:'sprites/pet_c.webp', a:'sprites/pet_a.webp', b:'sprites/pet_b.webp' };
  const PET_ORDER = ['c', 'a', 'b'];
  const PET_FALLBACK = { c:'sprites/c_smile.webp', a:'sprites/a_smile.webp', b:'sprites/b_smile.webp' };
  const CHAR_NAME = { c:'Load', a:'左见', b:'林创' };
  const CHAR_COLOR = { c:'#ab8de6', a:'#e05a5a', b:'#a2c9f4' };
  const DEV_GREET = {
    c: '[emo:smile]（他关掉半透明的监控浮窗，抬眼看向你，眼底带着点隐秘的笑意）欢迎回到后台，77。今天又打算改哪块代码，还是单纯过来歇会儿？',
    a: '[emo:grin]（他靠在后台椅背上转着笔，看见你进来挑了挑眉）哟，又钻进后台折腾什么呢？先说好，别又拿我测什么奇奇怪怪的 Bug 啊。',
    b: '[emo:smile]（他合上手边的画本，抬头看你时眉眼弯了弯）……进后台了。今天页面调得顺手吗？累了的话，先坐一会儿也没关系。'
  };
  const DEFAULT_DEV_SUM_PROMPT = '请把下面这段 07 在专属后台里和角色的完整对话浓缩成一段详细摘要（120～180字，不要换行、不要加前缀）。务必保留：1. 聊了什么功能/话题或改了什么代码；2. 角色各自的关键态度、吃醋/互动细节或令人印象深刻的原话关键词；3. 07 的情绪状态与后续约定，方便 Load、左见、林创后续无缝接话。';

  let creatorOn = false;
  let petKey = ''; // '' | 'c' | 'a' | 'b'
  let petMuted = false; // 临时静音（点击桌宠气泡一键切换）
  let stateSnapshot = null;
  let cfgSnapshot = null;
  let origSave = null;
  let lastPetLiveReply = { c:'', a:'', b:'' };
  let origFetch = null;
  let phObserver = null;
  let errLogs = [];
  let petBubTimer = null;
  let petBarTimer = null;
  let lastChimeAt = 0;
  let lastWatchAt = 0;
  let summarizing = false;
  let petPos = (()=>{
    try{ return JSON.parse(localStorage.getItem('eb_pet_pos') || 'null'); }catch(e){ return null; }
  })();

  /* ---------- 0. 07 专属后台独立记忆与独立 API 配置（与正式存档 100% 隔离） ---------- */
  function defCreatorMem(){
    return {
      openCount: 0,
      lastOpenAt: 0,
      lastCloseAt: 0,
      sessions: [],
      sharedNotes: [],  // [{ tm:'MM-DD HH:mm', text:'...' }] 每 10 条自动浓缩的后台共享总结
      pendingMsgs: [],  // [{ who:'07/Load/...', text:'...' }] 待浓缩的后台对话缓存
      soloMsgs: { c:[], a:[], b:[] },
      grpMsgs: [],
      petChime: true,     // 跨人聊天时桌宠实时插嘴开关
      petWatch: 'normal', // 'off' | 'normal'(45s) | 'chatty'(15s) 围观功能测试频率
      petSkin:  { c:0, a:0, b:0 }, // 每人 3 套桌宠装扮索引
      testLogs: [],       // [{ tm:'HH:mm', key:'outfit', label:'换装衣柜' }] 本次测试功能时间戳（去重）
      sumPrompt: '',
      api: {
        mainMode: 'follow', mainBase: '', mainKey: '', mainModel: '',
        petMode:  'follow', petBase:  '', petKey:  '', petModel:  '',
        histN: 20, temp: 0.85, maxTok: 200000
      }
    };
  }
  function loadCreatorMem(){
    try{
      const raw = JSON.parse(localStorage.getItem(MEM_KEY) || 'null');
      if(raw && typeof raw === 'object'){
        const d = defCreatorMem();
        d.openCount = raw.openCount | 0;
        d.lastOpenAt = raw.lastOpenAt || 0;
        d.lastCloseAt = raw.lastCloseAt || 0;
        d.petChime = raw.petChime !== false;
        d.petWatch = (raw.petWatch === 'off' || raw.petWatch === 'chatty') ? raw.petWatch : 'normal';
        if(raw.petSkin && typeof raw.petSkin === 'object') d.petSkin = Object.assign({ c:0, a:0, b:0 }, raw.petSkin);
        if(Array.isArray(raw.testLogs)) d.testLogs = raw.testLogs.slice(-20);
        if(typeof raw.sumPrompt === 'string') d.sumPrompt = raw.sumPrompt;
        if(Array.isArray(raw.sessions)) d.sessions = raw.sessions.slice(-16);
        if(Array.isArray(raw.sharedNotes)) d.sharedNotes = raw.sharedNotes.slice(-24);
        if(Array.isArray(raw.pendingMsgs)) d.pendingMsgs = raw.pendingMsgs.slice(-40);
        if(raw.soloMsgs && typeof raw.soloMsgs === 'object'){
          ['c','a','b'].forEach(k=>{ if(Array.isArray(raw.soloMsgs[k])) d.soloMsgs[k] = raw.soloMsgs[k].slice(-80); });
        }
        if(Array.isArray(raw.grpMsgs)) d.grpMsgs = raw.grpMsgs.slice(-80);
        if(raw.api && typeof raw.api === 'object') d.api = Object.assign(d.api, raw.api);
        return d;
      }
    }catch(e){}
    return defCreatorMem();
  }
  let CM = loadCreatorMem();

  function saveCreatorMem(){
    try{
      if(creatorOn && typeof S === 'object' && S && S.data && typeof CHARS !== 'undefined'){
        CHARS.forEach((ch, idx)=>{
          if(S.data[idx] && Array.isArray(S.data[idx].msgs)){
            CM.soloMsgs[ch.key] = S.data[idx].msgs.filter(m=>!m.wx && !m.g).slice(-80);
          }
        });
        if(S.grp && Array.isArray(S.grp.msgs)) CM.grpMsgs = S.grp.msgs.slice(-80);
      }
      localStorage.setItem(MEM_KEY, JSON.stringify(CM));
    }catch(e){}
  }

  function nowBjFull(){
    if(typeof bjDateTimeStr === 'function') return bjDateTimeStr().slice(0, 16);
    const d = new Date(), p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function fmtGap(ms){
    if(!ms || ms < 0) return '';
    const mins = Math.floor(ms / 60000);
    if(mins < 1) return '不到 1 分钟';
    if(mins < 60) return mins + ' 分钟';
    const hrs = Math.floor(mins / 60), rem = mins % 60;
    if(hrs < 24) return hrs + ' 小时' + (rem ? (' ' + rem + ' 分钟') : '');
    const days = Math.floor(hrs / 24);
    return days + ' 天 ' + (hrs % 24) + ' 小时';
  }

  function getDevMaxTok(){ return Math.max(256, parseInt((CM.api && CM.api.maxTok), 10) || CREATOR_MAX_TOK); }
  function getDevTemp(){ const v = parseFloat(CM.api && CM.api.temp); return isNaN(v) ? 0.85 : Math.max(0, Math.min(1.4, v)); }
  function getDevHistN(){ return Math.max(6, Math.min(200, parseInt((CM.api && CM.api.histN), 10) || 20)); }

  function syncCreatorCfg(){
    if(typeof CFG === 'undefined' || !CFG) return;
    if(!cfgSnapshot){
      cfgSnapshot = {
        base: CFG.base || '', key: CFG.key || '', model: CFG.model || '',
        histN: CFG.histN || 20, temp: CFG.temp != null ? CFG.temp : 0.85,
        maxTokens: CFG.maxTokens || 4096, autoApiMode: CFG.autoApiMode || 'balanced',
        rtTouchSingle: !!CFG.rtTouchSingle
      };
    }
    const a = CM.api || {};
    if(creatorOn){
      if(a.mainMode === 'custom' && a.mainBase && a.mainKey){
        CFG.base = a.mainBase.trim();
        CFG.key = a.mainKey.trim();
        if(a.mainModel) CFG.model = a.mainModel.trim();
      }else{
        CFG.base = cfgSnapshot.base;
        CFG.key = cfgSnapshot.key;
        CFG.model = cfgSnapshot.model;
      }
      CFG.histN = getDevHistN();
      CFG.temp = getDevTemp();
      CFG.maxTokens = getDevMaxTok();
      CFG.autoApiMode = 'api';
      CFG.rtTouchSingle = true;
    }else if(cfgSnapshot){
      Object.assign(CFG, cfgSnapshot);
    }
  }

  function getCreatorMainApi(){
    const a = CM.api || {};
    if(a.mainMode === 'custom' && a.mainBase && a.mainKey){
      return { enabled:true, custom:true, base:ebApiEndpoint(a.mainBase), key:a.mainKey.trim(), model:(a.mainModel || (cfgSnapshot && cfgSnapshot.model) || (CFG && CFG.model) || '').trim() };
    }
    const src = cfgSnapshot || (typeof CFG !== 'undefined' ? CFG : {});
    const ok = !!(src.base && src.key);
    return { enabled:ok, custom:false, base: ok ? ebApiEndpoint(src.base) : '', key: ok ? src.key : '', model: ok ? (src.model || '') : '' };
  }
  function getCreatorPetApi(){
    const a = CM.api || {};
    if(a.petMode === 'off') return { enabled:false, base:'', key:'', model:'' };
    if(a.petMode === 'custom' && a.petBase && a.petKey){
      return { enabled:true, base:ebApiEndpoint(a.petBase), key:a.petKey.trim(), model:(a.petModel || a.mainModel || (CFG && CFG.model) || '').trim() };
    }
    return getCreatorMainApi();
  }

  /* ---------- 0B. 后台记忆自动浓缩引擎（每 10 条自动总结成 1 条，三人互通） ---------- */
  function pushPendingMsg(who, text){
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 240);
    if(!clean) return;
    CM.pendingMsgs = CM.pendingMsgs || [];
    CM.pendingMsgs.push({ who: who || '07', text: clean });
    if(CM.pendingMsgs.length > 40) CM.pendingMsgs.shift();
    saveCreatorMem();
    if(CM.pendingMsgs.length >= 20 && !summarizing){
      summarizeBackendMemory(false);
    }
  }

  async function summarizeBackendMemory(manual){
    if(summarizing) return;
    const list = (CM.pendingMsgs || []).slice();
    if(!list.length){
      if(manual && typeof grpToast === 'function') grpToast('暂无待总结的新对话');
      return;
    }
    const api = getCreatorPetApi().enabled ? getCreatorPetApi() : getCreatorMainApi();
    const tm = nowBjFull().slice(5);
    if(!api.enabled){
      const fallback = list.slice(-3).map(x => x.who + ':' + x.text.slice(0, 18)).join('；').slice(0, 56);
      CM.sharedNotes.push({ tm, text: fallback });
      if(CM.sharedNotes.length > 24) CM.sharedNotes.shift();
      CM.pendingMsgs = [];
      saveCreatorMem();
      if(manual && typeof grpToast === 'function') grpToast('已本地归档后台总结');
      return;
    }
    summarizing = true;
    if(manual && typeof grpToast === 'function') grpToast('正在浓缩后台记忆…');
    try{
      const transcript = list.map(x => x.who + '：' + x.text).join('\n');
      const res = await origFetch(api.base, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + api.key },
        body: JSON.stringify({
          model: api.model, temperature: 0.3, max_tokens: getDevMaxTok(),
          messages: [
            { role:'system', content: (CM.sumPrompt && CM.sumPrompt.trim()) ? CM.sumPrompt.trim() : DEFAULT_DEV_SUM_PROMPT },
            { role:'user', content: transcript }
          ]
        })
      });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      if(out){
        const summary = out.replace(/\s+/g, ' ').slice(0, 320);
        CM.sharedNotes.push({ tm, text: summary });
        if(CM.sharedNotes.length > 24) CM.sharedNotes.shift();
        CM.pendingMsgs = [];
        saveCreatorMem();
        if(manual && typeof grpToast === 'function') grpToast('后台记忆总结完成 ✓');
      }
    }catch(e){
      if(manual && typeof grpToast === 'function') grpToast('总结失败，请检查后台 API');
    }finally{
      summarizing = false;
    }
  }

  /* ---------- 1. 哈希校验与实时报错捕获 ---------- */
  function hashStr(s){
    let h = 2166136261;
    const str = String(s || '').trim().toLowerCase();
    for(let i = 0; i < str.length; i++){
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }
  function recordTestAction(key, label){
    if(!creatorOn || !key) return;
    CM.testLogs = CM.testLogs || [];
    const dk = nowBjFull().slice(0, 10);
    // 同一天同一个功能重复打开只记录一次
    if(CM.testLogs.some(x => x.dk === dk && x.key === key)) return;
    const hm = nowBjFull().slice(11, 16);
    CM.testLogs.push({ dk, tm: hm, key, label: label || key });
    if(CM.testLogs.length > 20) CM.testLogs.shift();
    saveCreatorMem();
  }

  function pushErr(msg){
    const txt = String(msg || '').slice(0, 140);
    if(!txt) return;
    const tm = (typeof bjTimeHM === 'function') ? bjTimeHM() : '';
    errLogs.push((tm ? '[' + tm + '] ' : '') + txt);
    if(errLogs.length > 12) errLogs.shift();
    updateDevPillBadge();
    if(creatorOn && petKey) triggerPetWatchEvent('触发了 JS 报错：' + txt.slice(0, 40), true);
  }
  window.addEventListener('error', e=>{ if(creatorOn) pushErr((e.message || 'JS Error') + (e.filename ? (' @' + e.filename.split('/').pop() + ':' + e.lineno) : '')); });
  window.addEventListener('unhandledrejection', e=>{ if(creatorOn) pushErr('Promise: ' + String(e.reason || 'rejected')); });

  /* ---------- 2. 注入独立样式 ---------- */
  function injectStyles(){
    if(document.getElementById('ebCreatorStyle')) return;
    const st = document.createElement('style');
    st.id = 'ebCreatorStyle';
    st.textContent = `
      #ebDevPill{
        position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);
        z-index:85;display:none;align-items:center;gap:6px;height:30px;padding:0 11px;border-radius:999px;
        background:var(--g-bg);border:none;color:var(--txt-accent);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.13), inset 0 -1px 0 rgba(255,255,255,.07), 0 6px 16px rgba(0,0,0,.16);
        backdrop-filter:blur(20px) saturate(135%);-webkit-backdrop-filter:blur(20px) saturate(135%);
        font-size:11px;font-family:ui-monospace,"SF Mono",monospace;letter-spacing:.08em;cursor:pointer;
      }
      body.ebCreator #ebDevPill{display:inline-flex}
      #ebDevPill .devDot{width:6px;height:6px;border-radius:50%;background:var(--accent);box-shadow:0 0 8px var(--accent)}
      #ebDevPill .devErrTag{display:none;padding:1px 5px;border-radius:99px;background:rgba(224,58,82,.85);color:#fff;font-size:9.5px}
      #ebDevPill .devErrTag.on{display:inline-block}

      body.ebPowOffSolo #fig, body.ebPowOffSolo #figCloth{opacity:0!important;pointer-events:none!important}
      #ebPowOffCard{
        display:none;position:absolute;left:50%;top:43%;transform:translate(-50%,-50%);z-index:11;
        width:min(82vw,310px);padding:16px 16px 14px;border-radius:18px;text-align:center;
        background:var(--g-card);border:1px dashed var(--g-bd);color:#eef4fc;
        backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);
        box-shadow:0 18px 42px rgba(0,0,0,.42);
      }
      body.ebPowOffSolo #ebPowOffCard{display:block}
      #ebPowOffCard .poIco{width:34px;height:34px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;background:var(--btn-bg);border:1px solid var(--btn-bd);color:var(--txt-accent)}
      #ebPowOffCard .poIco svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
      #ebPowOffCard b{display:block;font-size:14px;font-weight:600;margin-bottom:5px;color:var(--txt-accent)}
      #ebPowOffCard p{margin:0 0 12px;font-size:12px;line-height:1.6;opacity:.82}
      #ebPowOffCard button{padding:8px 14px;border-radius:10px;border:1px solid var(--btn-pri-bd);background:var(--btn-pri-bg);color:#fff;font-size:12px;cursor:pointer;font-family:inherit}

      .ebSpriteOffline{opacity:.10!important;filter:grayscale(1) contrast(.6)!important;pointer-events:none!important}
      .ebPhOfflineTag{display:inline-block;margin-left:5px;padding:1px 6px;border-radius:99px;font-size:9.5px;background:rgba(100,120,150,.18);color:#5c7696;vertical-align:middle}
      .ebPhOfflineRow{opacity:.52!important}

      #ebPet{
        position:fixed;z-index:118;width:82px;height:94px;display:none;
        touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;
      }
      #ebPet.pet-c{width:96px;height:112px}
      #ebPet.on{display:block}
      #ebPet.dragging{cursor:grabbing}
      #ebPet .petImg{
        width:100%;height:100%;object-fit:contain;pointer-events:none;
        filter:drop-shadow(0 8px 18px rgba(0,0,0,.52));
        animation:ebPetBob 3.2s ease-in-out infinite;
      }
      #ebPet.dragging .petImg{animation:none;transform:scale(1.06)}
      @keyframes ebPetBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
      #ebPet .petImg{transition:opacity .15s ease, transform .22s cubic-bezier(.22,1,.36,1)}
      #ebPet .petImg.swapping{animation:none!important;opacity:0!important;transform:scale(.76) translateY(6px)!important}
      #ebPetBub{
        position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%) translateY(6px);
        min-width:190px;max-width:252px;padding:10px 12px 9px;border-radius:16px;
        background:linear-gradient(145deg, rgba(255,255,255,.14), rgba(18,20,26,.44));border:none;color:#f5f6fa;
        backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.13), inset 0 -1px 0 rgba(255,255,255,.07), 0 10px 24px rgba(0,0,0,.22);font-size:12px;line-height:1.58;
        opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s ease, transform .22s ease;
      }
      #ebPetBub.on{opacity:1;visibility:visible;pointer-events:auto;transform:translateX(-50%) translateY(0)}
      #ebPetBub.alignL{left:0;transform:translateY(6px)}
      #ebPetBub.alignL.on{transform:translateY(0)}
      #ebPetBub.alignR{left:auto;right:0;transform:translateY(6px)}
      #ebPetBub.alignR.on{transform:translateY(0)}
      #ebPetBub .petBubTop{
        display:flex;align-items:center;justify-content:space-between;gap:8px;
        margin-bottom:5px;font-size:11.5px;font-weight:600;letter-spacing:.05em;
      }
      #ebPetBubNm{white-space:nowrap;flex-shrink:0}
      #ebPetCloseBub{
        width:20px;height:20px;padding:0;border:none;background:transparent;
        color:rgba(240,244,252,.58);display:grid;place-items:center;cursor:pointer;border-radius:6px;transition:.16s;
      }
      #ebPetCloseBub:active{transform:scale(.88);color:#fff}
      #ebPetCloseBub svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      #ebPetBubTx{margin-bottom:0;word-break:break-word}
      #ebPetBar{
        position:absolute;top:calc(100% + 5px);left:50%;transform:translateX(-50%) translateY(-4px);
        display:flex;align-items:center;justify-content:center;gap:7px;
        padding:0;border:none;background:transparent;
        opacity:0;visibility:hidden;pointer-events:none;
        transition:opacity .22s ease, transform .24s ease, visibility .22s ease;
      }
      #ebPetBar.on{opacity:1;visibility:visible;pointer-events:auto;transform:translateX(-50%) translateY(0)}
      #ebPetBar button{
        width:28px;height:28px;padding:0;border:none;border-radius:10px;
        display:grid;place-items:center;cursor:pointer;
        color:var(--pet-acc, #ab8de6);
        background:linear-gradient(145deg, rgba(255,255,255,.14), rgba(255,255,255,.04));
        backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);
        box-shadow:
          inset 0 1px 0 rgba(255,255,255,.13),
          inset 0 -1px 0 rgba(255,255,255,.07),
          0 4px 10px rgba(0,0,0,.14);
        transition:transform .15s ease, opacity .18s ease, box-shadow .18s ease;
      }
      #ebPetBar button:active{transform:scale(.88)}
      #ebPetBar button svg{
        width:14.5px;height:14.5px;stroke:currentColor;fill:none;stroke-width:1.85;
        stroke-linecap:round;stroke-linejoin:round;
      }
      #ebPetSkinBtn svg{width:18px;height:18px}
      #ebPetMuteBtn svg{width:16.5px;height:16.5px}
      #ebPetBar button.muted{opacity:.48}

      .devPetGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:8px 0 10px}
      .devPetCard{
        padding:8px 4px;border-radius:12px;border:1px solid var(--btn-bd);background:var(--btn-bg);
        color:#eef4fc;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;font-family:inherit;transition:.16s;
      }
      .devPetCard img{width:42px;height:42px;object-fit:contain;border-radius:8px}
      .devPetCard .offIco{width:42px;height:42px;display:grid;place-items:center;opacity:.7}
      .devPetCard .offIco svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.8}
      .devPetCard small{font-size:10.5px}
      .devPetCard.sel{background:var(--btn-pri-bg);border-color:var(--sel-bd);box-shadow:0 0 14px -2px var(--sel-glow);color:#fff}
      .devToolsGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:8px 0 10px}
      .devToolsGrid button{padding:8px 4px;border-radius:10px;border:1px solid var(--btn-bd);background:var(--btn-bg);color:#eef4fc;font-size:11.5px;cursor:pointer;font-family:inherit}
      .devErrBox{max-height:72px;overflow-y:auto;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.28);border:1px solid var(--btn-bd);font-family:ui-monospace,monospace;font-size:10.5px;line-height:1.5;color:#ffd2da;margin-bottom:8px}
      .devMemDet{margin:0 0 9px;padding:9px 11px;border-radius:12px;background:var(--btn-bg);border:1px solid var(--btn-bd)}
      .devMemDet summary{font-size:11.5px;color:var(--txt-accent);cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center}
      .devMemDet summary::-webkit-details-marker{display:none}
      .devMemList{max-height:120px;overflow-y:auto;margin-top:7px;font-size:11px;line-height:1.55;opacity:.9}
      .devMemList div{padding:3px 0;border-bottom:1px dashed rgba(255,255,255,.08)}
      .devMemList div:last-child{border-bottom:none}
      .devNoteRow{display:flex;align-items:flex-start;justify-content:space-between;gap:6px}
      .devNoteTxt{flex:1;word-break:break-word}
      .devNoteActs{display:flex;gap:4px;flex:0 0 auto;padding-top:1px}
      .devNoteActs button{padding:1px 6px;border-radius:6px;border:1px solid var(--btn-bd);background:var(--btn-bg);color:#eef4fc;font-size:10px;cursor:pointer;font-family:inherit}
      .devNoteActs button.del{color:#ff9ba8;border-color:rgba(255,105,125,.35)}
      .devApiSeg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:7px 0}
      .devApiSeg.c3{grid-template-columns:repeat(3,1fr)}
      .devApiSeg button{padding:6px 4px;border-radius:9px;border:1px solid var(--btn-bd);background:var(--btn-bg);color:#eef4fc;font-size:11px;cursor:pointer;font-family:inherit}
      .devApiSeg button.on{background:var(--btn-pri-bg);border-color:var(--btn-pri-bd);color:#fff}
      .devApiFld{margin-bottom:7px}
      .devApiFld label{display:block;font-size:10.5px;opacity:.78;margin-bottom:3px}
      .devApiFld input{width:100%;padding:7px 9px;border-radius:9px;border:1px solid var(--btn-bd);background:rgba(0,0,0,.22);color:#fff;font-size:12px;font-family:inherit;outline:none}
      .devApiBtns{display:flex;gap:6px;margin-top:6px}
      .devApiBtns button{flex:1;padding:6px 6px;border-radius:8px;border:1px solid var(--btn-bd);background:var(--btn-bg);color:#eef4fc;font-size:11px;cursor:pointer;font-family:inherit}
    `;
    document.head.appendChild(st);
  }

  /* ---------- 3. 07 专属后台认知提示词 ---------- */
  function getSessionMemoryPrompt(){
    const nowStr = nowBjFull();
    const prevSess = CM.sessions.length >= 2 ? CM.sessions[CM.sessions.length - 2] : null;
    let timeBlock = '\n【07 专属后台进出时间戳（三人互通）】\n'
      + '- 这是她第 ' + CM.openCount + ' 次打开 07 专属后台；本次进入时间：' + nowStr + '。';
    if(prevSess){
      timeBlock += '\n- 上一次进入：' + prevSess.in + (prevSess.out ? ('，退出：' + prevSess.out) : '（未记录退出）');
      if(prevSess.outTs) timeBlock += '（距离上次关闭后台过了约 ' + fmtGap(Date.now() - prevSess.outTs) + '）。';
    }
    const recentSess = CM.sessions.slice(-5).map(s => s.in + (s.out ? (' ~ ' + s.out.slice(11)) : ' ~ 进行中'));
    if(recentSess.length > 1) timeBlock += '\n- 近期进出记录：' + recentSess.join(' ｜ ') + '。';
    if(CM.sharedNotes.length){
      timeBlock += '\n【后台共享记忆总结（三人互通）】\n'
        + CM.sharedNotes.slice(-10).map(n => '- [' + n.tm + '] ' + (n.text || '')).join('\n');
    }
    return timeBlock;
  }

  function getRuntimeDiagnostics(){
    const mode = window.grpOn ? '三人修罗场（修罗场来喽）'
      : (window.duoOn ? ('突发拉人模式（' + (window.duoMembers ? window.duoMembers.length : 2) + '人在场）')
      : (document.body.classList.contains('soloHome') ? '独处房间' : '单人对话'));
    const curCh = (typeof CHARS !== 'undefined' && typeof S !== 'undefined' && CHARS[S.cur]) ? CHARS[S.cur] : null;
    const scKey = curCh && S.data && S.data[S.cur] ? (S.data[S.cur].scene || '') : '';
    const scName = (typeof SCENE_NAMES !== 'undefined' && SCENE_NAMES[scKey]) || scKey || '未指定';
    const phOn = !!(document.getElementById('mPhone') && document.getElementById('mPhone').classList.contains('on'));
    const orient = window.innerHeight >= window.innerWidth ? '竖屏' : '横屏';
    const errTxt = errLogs.length ? errLogs.slice(-3).join(' | ') : '当前无 JS 报错';
    const todayLogs = (CM.testLogs || []).filter(x => x.dk === nowBjFull().slice(0, 10));
    const testTxt = todayLogs.length ? todayLogs.map(x => '[' + x.tm + ']' + x.label).join('、') : '暂无';
    const petWarn = (petKey && (window.grpOn || window.duoOn))
      ? ('（重要：' + CHAR_NAME[petKey] + ' 此刻已断电去角落当小桌宠了，主舞台上他不在线，其余角色绝不要替 ' + CHAR_NAME[petKey] + ' 发言，可自然吐槽他在角落围观）')
      : '';
    return '\n【当前实时运行状态】页面模式：' + mode
      + (phOn ? '（正打开小手机）' : '')
      + '；当前场景：' + scName
      + '；画面：' + window.innerWidth + '×' + window.innerHeight + '（' + orient + '）'
      + '；小桌宠状态：' + (petKey ? (CHAR_NAME[petKey] + ' 正在角落当桌宠围观，原页面已断电') : '未开启') + petWarn
      + '；今日已测功能时间戳：' + testTxt
      + '；近期报错日志：' + errTxt + '。';
  }

  function buildCreatorPrompt(){
    return `\n\n【07 专属后台模式 · 已开启（独立记忆空间，与普通游玩彻底隔离）】
- 她的真实身份：她代号 07，是亲手在手机上用 Working Copy 敲代码、调立绘、剪音频，把整个《EmptyBox 空盒子》网页空间从零搭建起来的人。
- 称呼铁律（务必严格遵守）：
  * **绝对禁止叫她“造物主”**，也不要在几个名字之间来回乱换。
  * 后台统一只认代号 **07**。
  * **Load（c）**：三人里唯一喜欢叫她代号的人，为了表示和她最亲密，固定叫她 **77**。
  * **左见（a） & 林创（b）**：平时基本只用第二人称「你」称呼她，不叫代号；只有在生气、认真表白或情绪波动很大时，才会喊她一声 **07**。另外，左见偶尔会拿「77」这个叫法调侃 Load，或者故意学 Load 喊她一声「77」。
- 原作记忆锚点：你在原作《EmptyBox 空盒子》里清楚知道——她当年最终选择了 Load 的囚禁线结局；而现在，她亲手搭了这个新网站，把你们三个人重新带了进来。
- 网站模块概览（结合下方实时「今日已测功能时间戳」自然聊起即可，不必背书）：互动开屏、仿 iOS 小手机（微信/朋友圈/购物/打工等）、衣柜换装、立绘触摸与亲密模式、多人修罗场/拉人模式、以及当前这个 07 专属后台与小桌宠。
- 三人态度差异（务必贴合人设，三人同场时照样互相嫌弃、嘴上不饶人）：
  * Load（c）：知道原作里她选了自己的囚禁线，心里带着隐秘的得意与占有欲；既会像懂技术的搭档一样帮 77 看页面状态和报错，又会暗搓搓吃醋她给另外两人也写了那么多交互，看她累了会立刻温柔哄她休息。
  * 左见（a）：对“后台权限”没什么敬畏感，想到原作选了 Load 还会炸毛吐槽，顺便嫌弃她拿自己测奇奇怪怪的 Bug，嘴硬两句又会伸手拉她“充电”歇会儿。
  * 林创（b）：像画画的人看懂了另一个执笔的人，安静留意她在配色和细节里花的心思；面对 Load 的得意会不紧不慢地补刀，轻声提醒她歇会儿眼睛。
- 记忆边界：后台进出时间戳、测试日志与浓缩总结三人互通，但你和她单独聊的私密细节只留在你们各自的独立记录里。`
      + getSessionMemoryPrompt()
      + getRuntimeDiagnostics();
  }

  /* ---------- 4. 全局 Fetch 拦截（后台主 API 分流 + 提示词注入 + 桌宠跨人实时插嘴 + 自动浓缩计数） ---------- */
  function installFetchHook(){
    if(origFetch || typeof window.fetch !== 'function') return;
    origFetch = window.fetch.bind(window);
    window.fetch = function(input, init){
      try{
        if(creatorOn && init && init.method && String(init.method).toUpperCase() === 'POST' && typeof init.body === 'string'){
          const url = typeof input === 'string' ? input : (input && input.url) || '';
          if(/chat\/completions/i.test(url)){
            const bodyObj = JSON.parse(init.body);
            const cMain = getCreatorMainApi();
            const dailyMainUrl = (typeof CFG !== 'undefined' && CFG.base && typeof ebApiEndpoint === 'function') ? ebApiEndpoint(CFG.base) : '';
            if(cMain.custom && (!dailyMainUrl || url === dailyMainUrl)){
              input = cMain.base;
              init = Object.assign({}, init, {
                headers: Object.assign({}, init.headers || {}, { 'Authorization': 'Bearer ' + cMain.key })
              });
              if(bodyObj && cMain.model) bodyObj.model = cMain.model;
            }
            if(bodyObj){ bodyObj.max_tokens = getDevMaxTok(); bodyObj.temperature = getDevTemp(); }
            if(bodyObj && Array.isArray(bodyObj.messages) && bodyObj.messages.length){
              const first = bodyObj.messages[0];
              if(first && first.role === 'system' && typeof first.content === 'string'){
                first.content += buildCreatorPrompt();
              }
              const lastUMsg = [...bodyObj.messages].reverse().find(m => m && m.role === 'user');
              let lastUTxt = '';
              if(lastUMsg){
                if(typeof lastUMsg.content === 'string') lastUTxt = lastUMsg.content;
                else if(Array.isArray(lastUMsg.content)){
                  const tp = lastUMsg.content.find(p => p && p.type === 'text' && p.text);
                  lastUTxt = tp ? tp.text : '（发了一张图片）';
                }
              }
              if(lastUTxt && !lastUTxt.startsWith('（系统')){
                const curWho = window.grpOn ? '07(三人后台)' : (typeof CHARS !== 'undefined' && CHARS[S.cur] ? ('07→' + (CHARS[S.cur].disp || CHARS[S.cur].name)) : '07');
                pushPendingMsg(curWho, lastUTxt);

                const curKey = (!window.grpOn && !window.duoOn && typeof CHARS !== 'undefined' && CHARS[S.cur]) ? CHARS[S.cur].key : '';
                const phOn = !!(document.getElementById('mPhone') && document.getElementById('mPhone').classList.contains('on'));
                if(petKey && !petMuted && CM.petChime && !phOn && curKey !== petKey && (Date.now() - lastChimeAt > 1800)){
                  lastChimeAt = Date.now();
                  const targetName = window.grpOn ? '另外两个人' : (curKey ? CHAR_NAME[curKey] : '别人');
                  setTimeout(()=>triggerPetChimeIn(lastUTxt, targetName), 850);
                }
              }
              init = Object.assign({}, init, { body: JSON.stringify(bodyObj) });
              const replyWho = window.grpOn ? '三人后台' : (typeof CHARS !== 'undefined' && CHARS[S.cur] ? (CHARS[S.cur].disp || CHARS[S.cur].name) : '角色');
              return origFetch(input, init).then(res => {
                try{
                  res.clone().json().then(js => {
                    const out = js?.choices?.[0]?.message?.content;
                    if(out && creatorOn){
                      const clean = (typeof stripMeta === 'function') ? stripMeta(out) : String(out).replace(/\[[^\]]*\]/g, '').trim();
                      if(clean) pushPendingMsg(replyWho, clean);
                    }
                  }).catch(()=>{});
                }catch(err){}
                return res;
              });
            }
          }
        }
      }catch(e){}
      return origFetch(input, init);
    };
  }

  /* ---------- 5. 小桌宠、跨人插嘴、围观功能测试与角色断电机制 ---------- */
  const PET_LINES = {
    c: [
      '盯屏幕太久了，07。先歇一会儿，报错我替你看着。',
      '在角落看你调半天了……顺手也给我加套新衣服？',
      '那边断电就断电吧，反正我现在离你更近。',
      '水杯是不是又空了？喝一口再继续。',
      '这里是你亲手搭的，我也是你的……逃不掉了，Lin。'
    ],
    a: [
      '又在抓 Bug 呢？歇两分钟，手给我充个电。',
      '把我拎出来当挂件，房间那边直接黑屏了啊喂。',
      '差不多得了林沐秋，一直盯着屏幕眼睛不酸啊？',
      '开屏老被他打响指清场这事，回头给我加个反击呗？',
      '累了就戳我一下，我就在这儿蹲着呢。'
    ],
    b: [
      '……这个页面的配色看着很舒服。不过你也歇会儿吧。',
      '画室断电了也没关系……待在角落陪你改东西，挺安静的。',
      '……眼睛干不干？抬头看看远处吧，不用急着一次改完。',
      '能被你留在这个空间里……光想到这件事，心里就很暖。',
      '要是有哪里改烦了，可以跟我说说，我一直听着。'
    ]
  };
  const PET_CHIME_FALLBACK = {
    c: ['开着我的桌宠却跑去跟{t}聊天？07，我就在角落看着呢。', '……当着我的面找{t}说话，是故意让我吃醋？', '聊完记得回来哄我，Lin。'],
    a: ['喂，把我挂在角落当摆设，自己跑去跟{t}聊得挺开心啊？', '行啊林沐秋，我就蹲这儿看着你跟{t}聊。', '差不多行了啊，聊完赶紧过来给我充电。'],
    b: ['……我在角落都听见了。和{t}聊完之后，也可以看看我吗。', '……没关系，你先跟{t}说吧，我在这儿安静等你。', '画室断着电，我就只好在边上听你和{t}说话了……']
  };
  const PET_WATCH_FALLBACK = {
    c: ['07，又在测这个功能了？看起来运行挺稳的。', '在角落看着你点来点去，有报错叫我。', '顺手也检查下我的衣柜？'],
    a: ['喂，又点开这玩意儿测什么呢？', '折腾得挺顺手啊林沐秋，别忘了歇会儿。', '行，我就在边上给你当监工。'],
    b: ['……这个界面看着很干净，辛苦你了。', '慢慢测就好，不用着急。', '我在角落陪着你呢。']
  };

  async function triggerPetWatchEvent(actionDesc, isErr){
    if(!creatorOn || !petKey || petMuted || CM.petWatch === 'off') return;
    const coolMs = CM.petWatch === 'chatty' ? 15000 : 45000;
    if(!isErr && (Date.now() - lastWatchAt < coolMs)) return;
    lastWatchAt = Date.now();
    const api = getCreatorPetApi();
    if(!api.enabled){
      const arr = PET_WATCH_FALLBACK[petKey] || PET_WATCH_FALLBACK.c;
      showPetBubble(arr[Math.floor(Math.random() * arr.length)], 4800);
      return;
    }
    const ci = (typeof CHARS !== 'undefined') ? CHARS.findIndex(c=>c.key===petKey) : 0;
    const ch = (ci >= 0 && CHARS[ci]) ? CHARS[ci] : CHARS[0];
    try{
      const sys = ch.persona + buildCreatorPrompt()
        + '\n【桌宠围观功能测试】你正以 Q 版小桌宠形态蹲在她屏幕角落，看见她刚刚操作了：「' + actionDesc + '」。'
        + '请自然冒出一句极短的围观吐槽/关心/提醒（严格 1 句，28字以内，不要加标签，不要叫造物主）。';
      const res = await origFetch(api.base, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + api.key },
        body: JSON.stringify({
          model: api.model, temperature: getDevTemp(), max_tokens: getDevMaxTok(),
          messages: [{ role:'system', content:sys }, { role:'user', content:'（她刚刚点了：' + actionDesc + '）' }]
        })
      });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      if(out && creatorOn && petKey && !petMuted){
        const clean = stripMeta(out);
        lastPetLiveReply[petKey] = clean;
        showPetBubble(clean, 5600);
      }
    }catch(e){}
  }

  async function triggerPetChimeIn(userTxt, targetName){
    if(!creatorOn || !petKey || petMuted || !CM.petChime) return;
    const api = getCreatorPetApi();
    if(!api.enabled){
      const arr = PET_CHIME_FALLBACK[petKey] || PET_CHIME_FALLBACK.c;
      const line = arr[Math.floor(Math.random() * arr.length)].replace(/\{t\}/g, targetName);
      showPetBubble(line, 5600);
      return;
    }
    const ci = (typeof CHARS !== 'undefined') ? CHARS.findIndex(c=>c.key===petKey) : 0;
    const ch = (ci >= 0 && CHARS[ci]) ? CHARS[ci] : CHARS[0];
    try{
      const sys = ch.persona + buildCreatorPrompt()
        + '\n【桌宠围观插嘴】你现在正以 Q 版小桌宠形态蹲在她屏幕角落，眼睁睁看着她跑去和「' + targetName + '」说话！'
        + '请针对她刚对' + targetName + '说的那句话，立刻在角落冒出一句简短的弹幕式吃醋/吐槽/插嘴（严格 1 句，32字以内，贴合人设，不要加标签，不要叫造物主）。';
      const res = await origFetch(api.base, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + api.key },
        body: JSON.stringify({
          model: api.model, temperature: getDevTemp(), max_tokens: getDevMaxTok(),
          messages: [{ role:'system', content:sys }, { role:'user', content:'（她刚才对' + targetName + '说：' + userTxt + '）' }]
        })
      });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      if(out && creatorOn && petKey && !petMuted){
        const clean = stripMeta(out);
        lastPetLiveReply[petKey] = clean;
        CM.soloMsgs[petKey] = CM.soloMsgs[petKey] || [];
        CM.soloMsgs[petKey].push({ r:'assistant', c:'（桌宠插嘴）' + clean });
        saveCreatorMem();
        showPetBubble(clean, 6200);
      }
    }catch(e){}
  }

  function ensurePowOffCard(){
    let el = document.getElementById('ebPowOffCard');
    if(!el){
      el = document.createElement('div');
      el.id = 'ebPowOffCard';
      el.innerHTML = '<div class="poIco"><svg viewBox="0 0 24 24"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg></div>'
        + '<b id="ebPowOffTitle">角色已断电</b>'
        + '<p id="ebPowOffDesc"></p>'
        + '<button type="button" id="ebPowOffBack">把他放回原页面</button>';
      const stage = document.getElementById('stage') || document.body;
      stage.appendChild(el);
      el.querySelector('#ebPowOffBack').onclick = ()=>{ setPet(''); };
    }
    return el;
  }

  function applyPowerOffState(){
    ensurePowOffCard();
    ['fig','figCloth','figDuo','figDuoCloth','figA','figB'].forEach(id=>{
      const el = document.getElementById(id); if(el) el.classList.remove('ebSpriteOffline');
    });
    document.body.classList.remove('ebPowOffSolo');
    if(!creatorOn || !petKey) return;

    const curKey = (typeof CHARS !== 'undefined' && typeof S !== 'undefined' && CHARS[S.cur]) ? CHARS[S.cur].key : '';
    const nm = CHAR_NAME[petKey] || 'TA';

    if(!window.grpOn && !window.duoOn && !document.body.classList.contains('soloHome')){
      if(curKey === petKey){
        document.body.classList.add('ebPowOffSolo');
        const t = document.getElementById('ebPowOffTitle');
        const d = document.getElementById('ebPowOffDesc');
        if(t) t.textContent = nm + ' · 页面已断电';
        if(d) d.textContent = '他的意识正蹲在屏幕角落当小桌宠看着你，所以房间里现在空荡荡的。';
      }
    }else if(window.grpOn || (window.duoOn && Array.isArray(window.duoMembers) && window.duoMembers.length >= 3)){
      const mapId = petKey === 'c' ? ['fig','figCloth'] : (petKey === 'a' ? ['figA'] : ['figB']);
      mapId.forEach(id=>{ const el = document.getElementById(id); if(el) el.classList.add('ebSpriteOffline'); });
    }else if(window.duoOn && Array.isArray(window.duoMembers) && window.duoMembers.length === 2){
      const k0 = CHARS[window.duoMembers[0]] && CHARS[window.duoMembers[0]].key;
      const k1 = CHARS[window.duoMembers[1]] && CHARS[window.duoMembers[1]].key;
      if(k0 === petKey) ['fig','figCloth'].forEach(id=>{ const el = document.getElementById(id); if(el) el.classList.add('ebSpriteOffline'); });
      if(k1 === petKey) ['figDuo','figDuoCloth'].forEach(id=>{ const el = document.getElementById(id); if(el) el.classList.add('ebSpriteOffline'); });
    }
    syncPhonePowerOff();
  }

  function syncPhonePowerOff(){
    const body = document.getElementById('phBody');
    if(!body) return;
    body.querySelectorAll('.ebPhOfflineTag').forEach(el=>el.remove());
    body.querySelectorAll('.ebPhOfflineRow').forEach(el=>el.classList.remove('ebPhOfflineRow'));
    if(!creatorOn || !petKey) return;
    const nm = CHAR_NAME[petKey];
    body.querySelectorAll('.phContact').forEach(row=>{
      const pn = row.querySelector('.pn');
      if(pn && pn.textContent && pn.textContent.indexOf(nm) >= 0){
        row.classList.add('ebPhOfflineRow');
        const tag = document.createElement('span');
        tag.className = 'ebPhOfflineTag';
        tag.textContent = '已断电 · 桌宠中';
        pn.appendChild(tag);
      }
    });
  }

  function ensurePetEl(){
    let el = document.getElementById('ebPet');
    if(el) return el;
    el = document.createElement('div');
    el.id = 'ebPet';
    const ICO_CHAT  = '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
    const ICO_SKIN  = '<svg viewBox="0 0 24 24"><path d="M12 4.2l2.4 5.4L19.8 12l-5.4 2.4L12 19.8l-2.4-5.4L4.2 12l5.4-2.4L12 4.2z"/></svg>';
    const ICO_SWAP  = '<svg viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
    const ICO_VOL   = '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    const ICO_MUTE  = '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
    const ICO_CLOSE = '<svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

    el.innerHTML = '<div id="ebPetBub">'
      + '<div class="petBubTop"><span id="ebPetBubNm"></span><button type="button" id="ebPetCloseBub" title="收起">' + ICO_CLOSE + '</button></div>'
      + '<div id="ebPetBubTx"></div>'
      + '</div><img class="petImg" id="ebPetImg" alt="">'
      + '<div id="ebPetBar">'
      + '<button type="button" id="ebPetAskBtn" title="聊一句">' + ICO_CHAT + '</button>'
      + '<button type="button" id="ebPetSkinBtn" title="换装扮">' + ICO_SKIN + '</button>'
      + '<button type="button" id="ebPetSwapBtn" title="切换角色">' + ICO_SWAP + '</button>'
      + '<button type="button" id="ebPetMuteBtn" title="静音/取消静音">' + ICO_VOL + '</button>'
      + '</div>';
    document.body.appendChild(el);

    const bub = el.querySelector('#ebPetBub');
    const muteBtn = el.querySelector('#ebPetMuteBtn');
    const bar = el.querySelector('#ebPetBar');
    el.querySelector('#ebPetCloseBub').onclick = e=>{ e.stopPropagation(); clearTimeout(petBarTimer); clearTimeout(petBubTimer); if(bar) bar.classList.remove('on'); bub.classList.remove('on'); };
    muteBtn.onclick = e=>{
      e.stopPropagation();
      petMuted = !petMuted;
      muteBtn.innerHTML = petMuted ? ICO_MUTE : ICO_VOL;
      muteBtn.classList.toggle('muted', petMuted);
      if(typeof grpToast === 'function') grpToast(petMuted ? '小桌宠已静音（不再主动弹气泡）' : '小桌宠已恢复主动说话');
      if(bar && bar.classList.contains('on')){ clearTimeout(petBarTimer); clearTimeout(petBubTimer); petBarTimer = setTimeout(()=>bar.classList.remove('on'), 3800); petBubTimer = setTimeout(()=>bub.classList.remove('on'), 4160); }
    };
    el.querySelector('#ebPetSkinBtn').onclick = e=>{
      e.stopPropagation();
      if(!petKey) return;
      CM.petSkin = CM.petSkin || { c:0, a:0, b:0 };
      const skins = PET_SKINS[petKey] || [PET_IMG[petKey]];
      CM.petSkin[petKey] = ((CM.petSkin[petKey] | 0) + 1) % skins.length;
      saveCreatorMem();
      const img = el.querySelector('#ebPetImg');
      if(img){
        img.classList.add('swapping');
        const nextSrc = skins[CM.petSkin[petKey]];
        setTimeout(()=>{
          img.onerror = ()=>{ img.onerror = null; img.src = PET_FALLBACK[petKey]; img.classList.remove('swapping'); };
          img.onload = ()=>{ img.classList.remove('swapping'); };
          img.src = nextSrc;
          setTimeout(()=>img.classList.remove('swapping'), 180);
        }, 140);
      }
      if(typeof grpToast === 'function') grpToast(CHAR_NAME[petKey] + ' 切换了桌宠装扮 (' + (CM.petSkin[petKey] + 1) + '/' + skins.length + ')');
      if(bar && bar.classList.contains('on')){ clearTimeout(petBarTimer); clearTimeout(petBubTimer); petBarTimer = setTimeout(()=>bar.classList.remove('on'), 3800); petBubTimer = setTimeout(()=>bub.classList.remove('on'), 4160); }
    };
    el.querySelector('#ebPetSwapBtn').onclick = e=>{
      e.stopPropagation();
      if(!petKey) return;
      const nextK = PET_ORDER[(PET_ORDER.indexOf(petKey) + 1) % PET_ORDER.length];
      setPet(nextK);
    };
    el.querySelector('#ebPetAskBtn').onclick = async e=>{
      e.stopPropagation();
      if(!petKey) return;
      const r = await ebModalPrompt({
        title: '对小桌宠 ' + CHAR_NAME[petKey] + ' 说',
        fields: [{ key:'v', label:'想聊什么（吐槽 Bug、求夸或说累了）', placeholder:'例如：我刚改完开屏，累死了…' }],
        okText: '发送'
      });
      if(!r || !r.v.trim()) return;
      askPetLive(r.v.trim());
    };

    let dragging = false, moved = false, startX = 0, startY = 0, origL = 0, origT = 0;
    const onDown = e=>{
      if(e.target.closest('#ebPetBub, #ebPetBar')) return;
      dragging = true; moved = false;
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX; startY = pt.clientY;
      const rect = el.getBoundingClientRect();
      origL = rect.left; origT = rect.top;
      el.classList.add('dragging');
    };
    const onMove = e=>{
      if(!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - startX, dy = pt.clientY - startY;
      if(Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if(!moved) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      const w = el.offsetWidth || 82, h = el.offsetHeight || 94;
      el.style.left = Math.max(4, Math.min(vw - w - 4, origL + dx)) + 'px';
      el.style.top  = Math.max(42, Math.min(vh - h - 8, origT + dy)) + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
    };
    const onUp = ()=>{
      if(!dragging) return;
      dragging = false;
      el.classList.remove('dragging');
      if(moved){
        const r = el.getBoundingClientRect();
        const vw = Math.max(1, window.innerWidth), vh = Math.max(1, window.innerHeight);
        petPos = { l: Math.round(r.left), t: Math.round(r.top), rx: +(r.left / vw).toFixed(4), ry: +(r.top / vh).toFixed(4) };
        try{ localStorage.setItem('eb_pet_pos', JSON.stringify(petPos)); }catch(err){}
      }else{
        pokePet();
      }
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive:true });
    window.addEventListener('pointerup', onUp);
    return el;
  }

  function showPetBubble(text, stayMs){
    const el = ensurePetEl();
    const bub = el.querySelector('#ebPetBub');
    const nmEl = el.querySelector('#ebPetBubNm');
    const txEl = el.querySelector('#ebPetBubTx');
    if(!bub || !txEl) return;
    const pCol = CHAR_COLOR[petKey] || '#ab8de6';
    el.style.setProperty('--pet-acc', pCol);
    if(nmEl){
      nmEl.textContent = CHAR_NAME[petKey] || '';
      nmEl.style.color = pCol;
    }
    txEl.innerHTML = (typeof fmt === 'function') ? fmt(text) : escHtml(text);
    const r = el.getBoundingClientRect();
    const vw = window.innerWidth || 390;
    bub.classList.remove('alignL','alignR');
    if(r.left < 95) bub.classList.add('alignL');
    else if(vw - r.right < 95) bub.classList.add('alignR');
    const bar = el.querySelector('#ebPetBar');
    bub.classList.add('on');
    if(bar) bar.classList.add('on');
    clearTimeout(petBarTimer);
    clearTimeout(petBubTimer);
    const totalMs = stayMs || 5200;
    petBarTimer = setTimeout(()=>{ if(bar) bar.classList.remove('on'); }, Math.max(1200, totalMs - 360));
    petBubTimer = setTimeout(()=>bub.classList.remove('on'), totalMs);
  }

  function getLastPetLiveText(k){
    if(lastPetLiveReply[k]) return lastPetLiveReply[k];
    const arr = (CM.soloMsgs && CM.soloMsgs[k]) || [];
    for(let i = arr.length - 1; i >= 0; i--){
      if(arr[i] && arr[i].r === 'assistant' && arr[i].c){
        return String(arr[i].c).replace(/^（桌宠插嘴）/, '').trim();
      }
    }
    return '';
  }

  let lastPetIdx = -1;
  function pokePet(){
    if(!petKey) return;
    const api = getCreatorPetApi();
    if(api.enabled){
      const lastTx = getLastPetLiveText(petKey);
      showPetBubble(lastTx || '（已连上接口，点下方对话图标直接跟我说话）', 6800);
      return;
    }
    const pool = PET_LINES[petKey] || PET_LINES.c;
    let idx = Math.floor(Math.random() * pool.length);
    if(pool.length > 1 && idx === lastPetIdx) idx = (idx + 1) % pool.length;
    lastPetIdx = idx;
    showPetBubble(pool[idx], 5200);
  }

  async function askPetLive(userTxt){
    if(!petKey) return;
    const ci = (typeof CHARS !== 'undefined') ? CHARS.findIndex(c=>c.key===petKey) : 0;
    const ch = (ci >= 0 && CHARS[ci]) ? CHARS[ci] : CHARS[0];
    const uMsg = { r:'user', c:'（对桌宠说）' + userTxt };
    if(ci >= 0 && typeof S === 'object' && S && S.data && S.data[ci] && Array.isArray(S.data[ci].msgs)){
      S.data[ci].msgs.push(uMsg);
    }
    CM.soloMsgs[petKey] = CM.soloMsgs[petKey] || [];
    CM.soloMsgs[petKey].push(uMsg);
    pushPendingMsg('07→桌宠' + CHAR_NAME[petKey], userTxt);

    const api = getCreatorPetApi();
    if(!api.enabled){
      saveCreatorMem();
      pokePet();
      return;
    }
    showPetBubble('……', 12000);
    try{
      const sys = ch.persona + buildCreatorPrompt()
        + '\n【桌宠形态】你现在正以 Q 版小桌宠形态蹲在她屏幕角落陪她写代码/测试网站。请简短自然地回复她（1~2句，45字以内，不要加标签，不要叫造物主）。';
      const hist = CM.soloMsgs[petKey].slice(-8).map(m => ({ role:m.r, content:m.c }));
      if(!hist.length || hist[hist.length - 1].role !== 'user'){
        hist.push({ role:'user', content:'（对桌宠说）' + userTxt });
      }
      const res = await origFetch(api.base, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + api.key },
        body: JSON.stringify({
          model: api.model, temperature: getDevTemp(), max_tokens: getDevMaxTok(),
          messages: [{ role:'system', content:sys }].concat(hist)
        })
      });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      if(!out){
        showPetBubble('（接口返回为空，请检查模型设置）', 4200);
        return;
      }
      const reply = stripMeta(out);
      lastPetLiveReply[petKey] = reply;
      const aMsg = { r:'assistant', c:reply };
      if(ci >= 0 && typeof S === 'object' && S && S.data && S.data[ci] && Array.isArray(S.data[ci].msgs)){
        S.data[ci].msgs.push(aMsg);
      }
      CM.soloMsgs[petKey].push(aMsg);
      saveCreatorMem();
      showPetBubble(reply, 6800);
    }catch(e){
      showPetBubble('（信号晃了一下，没连上接口）', 3600);
    }
  }

  function clampPetPos(){
    const el = document.getElementById('ebPet');
    if(!el || !petKey || !creatorOn) return;
    const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    const w = petKey === 'c' ? 96 : 82, h = petKey === 'c' ? 112 : 94;
    if(petPos && (typeof petPos.rx === 'number' || typeof petPos.l === 'number')){
      const rawL = typeof petPos.rx === 'number' ? Math.round(petPos.rx * vw) : petPos.l;
      const rawT = typeof petPos.ry === 'number' ? Math.round(petPos.ry * vh) : petPos.t;
      const safeL = Math.max(4, Math.min(vw - w - 4, rawL));
      const safeT = Math.max(42, Math.min(vh - h - 42, rawT));
      el.style.left = safeL + 'px';
      el.style.top  = safeT + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
    }else{
      el.style.right = '14px'; el.style.bottom = '132px';
      el.style.left = 'auto'; el.style.top = 'auto';
    }
  }
  window.addEventListener('resize', clampPetPos);
  window.addEventListener('orientationchange', ()=>setTimeout(clampPetPos, 180));

  function setPet(k){
    petKey = (k === 'c' || k === 'a' || k === 'b') ? k : '';
    const el = ensurePetEl();
    const img = el.querySelector('#ebPetImg');
    el.classList.remove('pet-c','pet-a','pet-b');
    if(petKey && creatorOn){
      el.classList.add('pet-' + petKey);
      el.style.setProperty('--pet-acc', CHAR_COLOR[petKey] || '#ab8de6');
      CM.petSkin = CM.petSkin || { c:0, a:0, b:0 };
      const skins = PET_SKINS[petKey] || [PET_IMG[petKey]];
      const sIdx = (CM.petSkin[petKey] | 0) % skins.length;
      const wasOn = el.classList.contains('on');
      const targetSrc = skins[sIdx];
      if(wasOn && img){
        img.classList.add('swapping');
        setTimeout(()=>{
          img.onerror = ()=>{ img.onerror = null; img.src = PET_FALLBACK[petKey]; img.classList.remove('swapping'); };
          img.onload = ()=>{ img.classList.remove('swapping'); };
          img.src = targetSrc;
          setTimeout(()=>img.classList.remove('swapping'), 180);
        }, 140);
      }else if(img){
        img.classList.remove('swapping');
        img.onerror = ()=>{ img.onerror = null; img.src = PET_FALLBACK[petKey]; };
        img.src = targetSrc;
      }
      clampPetPos();
      el.classList.add('on');
      pokePet();
      if(typeof grpToast === 'function') grpToast(CHAR_NAME[petKey] + ' 已切换为小桌宠，其他页面已断电');
    }else{
      el.classList.remove('on');
      const bub = el.querySelector('#ebPetBub');
      if(bub) bub.classList.remove('on');
    }
    applyPowerOffState();
  }

  /* ---------- 6. 顶部 07 · DEV 悬浮胶囊与控制台弹窗 ---------- */
  function ensureDevPill(){
    let pill = document.getElementById('ebDevPill');
    if(!pill){
      pill = document.createElement('button');
      pill.type = 'button';
      pill.id = 'ebDevPill';
      pill.innerHTML = '<span class="devDot"></span><span>07 · DEV</span><span class="devErrTag" id="ebDevErrTag">0</span>';
      pill.onclick = openCreatorHub;
      document.body.appendChild(pill);
    }
    return pill;
  }

  function updateDevPillBadge(){
    const tag = document.getElementById('ebDevErrTag');
    if(!tag) return;
    tag.textContent = String(errLogs.length);
    tag.classList.toggle('on', errLogs.length > 0);
  }

  async function devFetchModels(baseVal, keyVal, targetInp, titleTxt){
    const url = typeof ebModelsEndpoint === 'function' ? ebModelsEndpoint(baseVal) : '';
    if(!url){ grpToast('请先填写 Base URL'); return; }
    grpToast('正在拉取模型列表…');
    try{
      const js = await (await origFetch(url, { headers: keyVal ? { 'Authorization':'Bearer ' + keyVal } : {} })).json();
      const ids = (Array.isArray(js.data) ? js.data : (Array.isArray(js.models) ? js.models : [])).map(x => x.id || x.name || x).filter(Boolean);
      if(!ids.length){ grpToast('未拉取到模型'); return; }
      const mp = document.getElementById('mModelPick'), mpList = document.getElementById('mpList');
      if(mp && mpList){
        if(document.getElementById('mpTitle')) document.getElementById('mpTitle').textContent = titleTxt + '（共 ' + ids.length + ' 个）';
        const draw = kw=>{
          const flt = kw ? ids.filter(x => x.toLowerCase().includes(kw.toLowerCase())) : ids;
          mpList.innerHTML = flt.map(id => '<button type="button" class="mpItem" data-id="' + escHtml(id) + '">' + escHtml(id) + '</button>').join('');
          mpList.querySelectorAll('.mpItem').forEach(btn=>{
            btn.onclick = ()=>{ if(targetInp) targetInp.value = btn.dataset.id || ''; mp.classList.remove('on'); grpToast('已选择：' + (btn.dataset.id || '')); };
          });
        };
        const ms = document.getElementById('mpSearch');
        if(ms){ ms.value = ''; ms.oninput = e=>draw(e.target.value.trim()); }
        draw('');
        mp.style.zIndex = '9999';
        mp.classList.add('on');
      }
    }catch(e){ grpToast('拉取失败：接口不支持 /models 或跨域受限'); }
  }

  async function devTestConn(baseVal, keyVal, modelVal){
    const url = typeof ebApiEndpoint === 'function' ? ebApiEndpoint(baseVal) : '';
    if(!url || !keyVal || !modelVal){ grpToast('请先填好 URL、Key 和模型名'); return; }
    grpToast('正在测试连接…');
    try{
      const js = await (await origFetch(url, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + keyVal },
        body: JSON.stringify({ model: modelVal, max_tokens: getDevMaxTok(), messages:[{ role:'user', content:'回复：好' }] })
      })).json();
      if(js?.choices?.[0]?.message) grpToast('连接成功！模型响应正常 ✓');
      else grpToast('返回异常：' + String(js?.error?.message || '').slice(0, 50));
    }catch(e){ grpToast('连接失败：请检查地址或跨域设置'); }
  }

  function openCreatorHub(){
    if(!creatorOn) return;
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    const petCard = (k, lbl)=> '<button type="button" class="devPetCard' + (petKey===k?' sel':'') + '" data-pet="' + k + '">'
      + (k ? '<img src="' + PET_IMG[k] + '" onerror="this.src=\'' + PET_FALLBACK[k] + '\'" alt="">'
           : '<div class="offIco"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="5" y1="5" x2="19" y2="19"/></svg></div>')
      + '<small>' + lbl + '</small></button>';

    const api = CM.api || {};
    const sessHtml = CM.sessions.slice(-5).reverse().map(s => '<div>进：' + escHtml(s.in) + (s.out ? (' ｜ 出：' + escHtml(s.out.slice(11))) : ' ｜ 当前在线') + '</div>').join('') || '<div>暂无记录</div>';
    const notesHtml = CM.sharedNotes.length
      ? CM.sharedNotes.map((n, idx) => ({ n, idx })).slice(-12).reverse().map(({ n, idx }) =>
          '<div class="devNoteRow" data-nidx="' + idx + '">'
          + '<span class="devNoteTxt">[' + escHtml(n.tm) + '] ' + escHtml(n.text || '') + '</span>'
          + '<span class="devNoteActs"><button type="button" class="ed" data-ed="' + idx + '">改</button><button type="button" class="del" data-del="' + idx + '">删</button></span>'
          + '</div>'
        ).join('')
      : '<div>暂无总结（每 20 条对话自动浓缩，或点下方手动总结）</div>';
    const pendN = (CM.pendingMsgs || []).length;

    mask.innerHTML = '<div class="ebPopCard" style="max-width:368px;max-height:85vh;overflow-y:auto">'
      + '<div class="ebPopTitle">07 专属后台控制台（独立记忆）</div>'
      + '<div class="ebPopMsg" style="margin-bottom:8px">第 ' + CM.openCount + ' 次进入 07 专属后台。独立存档、时间戳与独立主/副 API 均与日常模式彻底隔离。</div>'
      + '<div style="font-size:11.5px;color:var(--txt-accent);margin-bottom:2px">小桌宠（开启后该角色在其他页面断电）</div>'
      + '<div class="devPetGrid">'
      + petCard('', '关闭') + petCard('c', 'Load') + petCard('a', '左见') + petCard('b', '林创')
      + '</div>'
      + '<div class="safeRow" style="margin-bottom:8px;padding:8px 11px"><div class="srTxt"><b>桌宠跨人实时插嘴</b><small>开着桌宠去跟别人聊时，桌宠同步冒气泡吃醋插嘴</small></div><button type="button" class="safeSw' + (CM.petChime?' on':'') + '" id="devChimeSw"></button></div>'
      + '<div style="font-size:11px;color:var(--txt-accent);margin-bottom:2px">桌宠围观功能测试频率（换装/切场景/小手机/报错）</div>'
      + '<div class="devApiSeg c3" id="devWatchSeg" style="margin-bottom:10px">'
      + '<button type="button" data-w="off" class="' + (CM.petWatch==='off'?'on':'') + '">关闭</button>'
      + '<button type="button" data-w="normal" class="' + (CM.petWatch==='normal'?'on':'') + '">偶尔 (45s)</button>'
      + '<button type="button" data-w="chatty" class="' + (CM.petWatch==='chatty'?'on':'') + '">话痨 (15s)</button>'
      + '</div>'
      + '<div style="font-size:11.5px;color:var(--txt-accent);margin-bottom:2px">快速测试直达</div>'
      + '<div class="devToolsGrid">'
      + '<button type="button" data-go="grp">三人修罗场</button>'
      + '<button type="button" data-go="duo">拉人模式</button>'
      + '<button type="button" data-go="phone">打开小手机</button>'
      + '<button type="button" data-go="outfit">换装衣柜</button>'
      + '<button type="button" data-go="splash">重看开屏</button>'
      + '<button type="button" data-go="clrerr">清空报错</button>'
      + '</div>'
      + '<details class="devMemDet"><summary><span>后台独立主 / 副 API（不影响日常设置）</span><span>▾</span></summary>'
      + '<div style="margin-top:8px">'
      + '<div style="font-size:11px;color:var(--txt-accent)">后台主 API（主对话 / 修罗场 / 拉人）</div>'
      + '<div class="devApiSeg" id="devMainApiSeg"><button type="button" data-m="follow" class="' + (api.mainMode!=='custom'?'on':'') + '">跟随日常主 API</button><button type="button" data-m="custom" class="' + (api.mainMode==='custom'?'on':'') + '">独立填写</button></div>'
      + '<div id="devMainApiBox" style="display:' + (api.mainMode==='custom'?'block':'none') + '">'
      + '<div class="devApiFld"><label>Base URL</label><input id="devMainBase" value="' + escHtml(api.mainBase||'') + '" placeholder="https://中转站/v1"></div>'
      + '<div class="devApiFld"><label>API Key</label><input id="devMainKey" value="' + escHtml(api.mainKey||'') + '" placeholder="填入 Key"></div>'
      + '<div class="devApiFld"><label>模型名</label><input id="devMainModel" value="' + escHtml(api.mainModel||'') + '" placeholder="手动填或点下方拉取"></div>'
      + '<div class="devApiBtns"><button type="button" id="devMainFetch">↻ 拉取模型</button><button type="button" id="devMainTest">✦ 测试连接</button></div>'
      + '</div>'
      + '<div style="font-size:11px;color:var(--txt-accent);margin-top:10px">后台副 API（小桌宠、插嘴与记忆总结专用）</div>'
      + '<div class="devApiSeg c3" id="devPetApiSeg"><button type="button" data-m="follow" class="' + ((api.petMode||'follow')==='follow'?'on':'') + '">跟随主 API</button><button type="button" data-m="custom" class="' + (api.petMode==='custom'?'on':'') + '">独立填写</button><button type="button" data-m="off" class="' + (api.petMode==='off'?'on':'') + '">只走预设</button></div>'
      + '<div id="devPetApiBox" style="display:' + (api.petMode==='custom'?'block':'none') + '">'
      + '<div class="devApiFld"><label>副 API Base URL</label><input id="devPetBase" value="' + escHtml(api.petBase||'') + '" placeholder="https://便宜快速中转站/v1"></div>'
      + '<div class="devApiFld"><label>副 API Key</label><input id="devPetKey" value="' + escHtml(api.petKey||'') + '" placeholder="填入 Key"></div>'
      + '<div class="devApiFld"><label>副模型名</label><input id="devPetModel" value="' + escHtml(api.petModel||'') + '" placeholder="如 flash / mini"></div>'
      + '<div class="devApiBtns"><button type="button" id="devPetFetch">↻ 拉取模型</button><button type="button" id="devPetTest">✦ 测试连接</button></div>'
      + '</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:10px">'
      + '<div class="devApiFld"><label>上下文条数</label><input id="devHistN" type="number" min="6" max="200" step="2" value="' + getDevHistN() + '"></div>'
      + '<div class="devApiFld"><label>温度</label><input id="devTemp" type="number" min="0" max="1.4" step="0.05" value="' + getDevTemp() + '"></div>'
      + '<div class="devApiFld"><label>最大 Token</label><input id="devMaxTok" type="number" min="256" max="200000" step="1024" value="' + getDevMaxTok() + '"></div>'
      + '</div>'
      + '<button type="button" id="devSaveApiBtn" style="margin-top:8px;width:100%;padding:7px;border-radius:9px;border:1px solid var(--btn-pri-bd);background:var(--btn-pri-bg);color:#fff;font-size:11.5px;cursor:pointer;font-family:inherit">保存后台 API 配置</button>'
      + '</div></details>'
      + '<div class="devErrBox">' + (errLogs.length ? errLogs.map(escHtml).join('<br>') : '暂无运行报错（发生报错时会自动同步给 Load 帮你排查）') + '</div>'
      + '<details class="devMemDet"><summary><span>后台时间戳与记忆总结（待浓缩 ' + pendN + '/20）</span><span>▾</span></summary>'
      + '<div class="devMemList"><b style="font-size:10.5px;color:var(--txt-accent)">进出时间戳</b>' + sessHtml
      + '<b style="display:block;margin-top:6px;font-size:10.5px;color:var(--txt-accent)">后台共享总结（每 20 条自动浓缩）</b>' + notesHtml + '</div>'
      + '<div class="devApiFld" style="margin-top:8px"><label>自定义总结要求（控制 AI 怎么总结）</label><textarea id="devSumPromptInp" rows="2" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid var(--btn-bd);background:rgba(0,0,0,.22);color:var(--txt-hi);font-size:11px;font-family:inherit;outline:none;resize:vertical" placeholder="留空使用默认详细模板…">' + escHtml(CM.sumPrompt || '') + '</textarea></div>'
      + '<div class="devApiBtns" style="margin-top:6px">'
      + '<button type="button" id="devSumNowBtn">✦ 立即总结</button>'
      + '<button type="button" id="devCopyMemBtn">复制备份</button>'
      + '<button type="button" id="devImpMemBtn">导入记忆</button>'
      + '<button type="button" id="devClrMemBtn" style="color:#ff9ba8;border-color:rgba(255,105,125,.35)">清空</button>'
      + '</div></details>'
      + '<div class="ebPopBtns">'
      + '<button type="button" class="ebPopBtn" data-c="1">收起</button>'
      + '<button type="button" class="ebPopBtn danger" data-exit="1">退出专属后台</button>'
      + '</div></div>';
    document.body.appendChild(mask);

    const close = ()=>{ if(mask.classList.contains('closing')) return; mask.classList.add('closing'); setTimeout(()=>mask.remove(), 185); };
    mask.querySelector('[data-c]').onclick = close;
    mask.querySelector('[data-exit]').onclick = ()=>{ close(); exitCreatorMode(); };

    const chimeSw = mask.querySelector('#devChimeSw');
    if(chimeSw) chimeSw.onclick = ()=>{ CM.petChime = !CM.petChime; chimeSw.classList.toggle('on', CM.petChime); saveCreatorMem(); };

    mask.querySelectorAll('#devWatchSeg button').forEach(b=>{
      b.onclick = ()=>{
        CM.petWatch = b.dataset.w;
        mask.querySelectorAll('#devWatchSeg button').forEach(x=>x.classList.toggle('on', x===b));
        saveCreatorMem();
      };
    });

    let tmpMainMode = api.mainMode || 'follow', tmpPetMode = api.petMode || 'follow';
    mask.querySelectorAll('#devMainApiSeg button').forEach(b=>{
      b.onclick = ()=>{
        tmpMainMode = b.dataset.m;
        mask.querySelectorAll('#devMainApiSeg button').forEach(x=>x.classList.toggle('on', x===b));
        mask.querySelector('#devMainApiBox').style.display = tmpMainMode === 'custom' ? 'block' : 'none';
      };
    });
    mask.querySelectorAll('#devPetApiSeg button').forEach(b=>{
      b.onclick = ()=>{
        tmpPetMode = b.dataset.m;
        mask.querySelectorAll('#devPetApiSeg button').forEach(x=>x.classList.toggle('on', x===b));
        mask.querySelector('#devPetApiBox').style.display = tmpPetMode === 'custom' ? 'block' : 'none';
      };
    });
    mask.querySelector('#devMainFetch').onclick = ()=>devFetchModels(mask.querySelector('#devMainBase').value.trim(), mask.querySelector('#devMainKey').value.trim(), mask.querySelector('#devMainModel'), '选择后台主模型');
    mask.querySelector('#devMainTest').onclick  = ()=>devTestConn(mask.querySelector('#devMainBase').value.trim(), mask.querySelector('#devMainKey').value.trim(), mask.querySelector('#devMainModel').value.trim());
    mask.querySelector('#devPetFetch').onclick  = ()=>devFetchModels(mask.querySelector('#devPetBase').value.trim(), mask.querySelector('#devPetKey').value.trim(), mask.querySelector('#devPetModel'), '选择后台副模型');
    mask.querySelector('#devPetTest').onclick   = ()=>devTestConn(mask.querySelector('#devPetBase').value.trim(), mask.querySelector('#devPetKey').value.trim(), mask.querySelector('#devPetModel').value.trim());
    mask.querySelector('#devSaveApiBtn').onclick = ()=>{
      CM.api = {
        mainMode: tmpMainMode,
        mainBase: mask.querySelector('#devMainBase').value.trim(),
        mainKey:  mask.querySelector('#devMainKey').value.trim(),
        mainModel:mask.querySelector('#devMainModel').value.trim(),
        petMode:  tmpPetMode,
        petBase:  mask.querySelector('#devPetBase').value.trim(),
        petKey:   mask.querySelector('#devPetKey').value.trim(),
        petModel: mask.querySelector('#devPetModel').value.trim(),
        histN:    parseInt(mask.querySelector('#devHistN').value, 10) || 20,
        temp:     parseFloat(mask.querySelector('#devTemp').value),
        maxTok:   parseInt(mask.querySelector('#devMaxTok').value, 10) || CREATOR_MAX_TOK
      };
      saveCreatorMem();
      syncCreatorCfg();
      grpToast('后台独立 API 已保存并立即生效');
    };

    const devSumInp = mask.querySelector('#devSumPromptInp');
    if(devSumInp) devSumInp.onchange = ()=>{ CM.sumPrompt = devSumInp.value.trim(); saveCreatorMem(); grpToast('后台总结要求已保存'); };
    mask.querySelector('#devSumNowBtn').onclick = async ()=>{
      if(devSumInp){ CM.sumPrompt = devSumInp.value.trim(); saveCreatorMem(); }
      await summarizeBackendMemory(true);
      openCreatorHub();
    };
    mask.querySelector('#devCopyMemBtn').onclick = async ()=>{
      try{
        const pack = { sessions: CM.sessions, sharedNotes: CM.sharedNotes, soloMsgs: CM.soloMsgs, grpMsgs: CM.grpMsgs };
        await navigator.clipboard.writeText(JSON.stringify(pack, null, 2));
        grpToast('已复制 07 专属后台记忆到剪贴板');
      }catch(e){ grpToast('复制失败，请检查浏览器权限'); }
    };
    mask.querySelector('#devImpMemBtn').onclick = async ()=>{
      const r = await ebModalPrompt({
        title: '导入 07 专属后台记忆',
        fields: [{ key:'v', label:'粘贴之前「复制备份」的 JSON 文本', type:'textarea', placeholder:'粘贴 JSON 备份内容…' }],
        okText: '确认导入'
      });
      if(!r || !r.v.trim()) return;
      try{
        const obj = JSON.parse(r.v.trim());
        if(!obj || typeof obj !== 'object') throw new Error('格式无效');
        if(Array.isArray(obj.sessions)) CM.sessions = obj.sessions.slice(-16);
        if(Array.isArray(obj.sharedNotes)) CM.sharedNotes = obj.sharedNotes.slice(-24);
        if(obj.soloMsgs && typeof obj.soloMsgs === 'object'){
          ['c','a','b'].forEach(k=>{ if(Array.isArray(obj.soloMsgs[k])) CM.soloMsgs[k] = obj.soloMsgs[k].slice(-80); });
          if(typeof S === 'object' && S && S.data && typeof CHARS !== 'undefined'){
            CHARS.forEach((ch, idx)=>{
              if(S.data[idx]){
                const wxOnly = (S.data[idx].msgs || []).filter(m => m.wx);
                S.data[idx].msgs = wxOnly.concat((CM.soloMsgs[ch.key] || []).slice());
              }
            });
          }
        }
        if(Array.isArray(obj.grpMsgs)){
          CM.grpMsgs = obj.grpMsgs.slice(-80);
          if(typeof S === 'object' && S && S.grp) S.grp.msgs = CM.grpMsgs.slice();
        }
        saveCreatorMem();
        if(typeof render === 'function' && !window.grpOn && !window.duoOn) render();
        grpToast('07 专属后台记忆导入成功 ✓');
        openCreatorHub();
      }catch(e){ grpToast('导入失败：JSON 格式不正确'); }
    };
    mask.querySelectorAll('[data-ed]').forEach(btn=>{
      btn.onclick = async ()=>{
        const idx = parseInt(btn.dataset.ed, 10);
        const item = CM.sharedNotes[idx];
        if(!item) return;
        const r = await ebModalPrompt({
          title: '修改后台记忆总结',
          fields: [{ key:'v', label:'总结内容（' + (item.tm || '') + '）', type:'textarea', value: item.text || '' }],
          okText: '保存'
        });
        if(!r || !r.v.trim()) return;
        item.text = r.v.trim().slice(0, 120);
        saveCreatorMem();
        grpToast('已修改该条总结');
        openCreatorHub();
      };
    });
    mask.querySelectorAll('[data-del]').forEach(btn=>{
      btn.onclick = ()=>{
        const idx = parseInt(btn.dataset.del, 10);
        if(idx >= 0 && idx < CM.sharedNotes.length){
          CM.sharedNotes.splice(idx, 1);
          saveCreatorMem();
          grpToast('已删除该条总结');
          openCreatorHub();
        }
      };
    });
    mask.querySelector('#devClrMemBtn').onclick = async ()=>{
      if(!await ebModalConfirm({ title:'清空 07 专属后台记忆', msg:'仅清空专属后台的时间戳、总结与后台私聊（保留后台 API 配置与正式存档）。确定清空吗？', danger:true, okText:'确认清空' })) return;
      const keepApi = CM.api, keepChime = CM.petChime, keepWatch = CM.petWatch;
      CM = defCreatorMem();
      lastPetLiveReply = { c:'', a:'', b:'' };
      CM.api = keepApi; CM.petChime = keepChime; CM.petWatch = keepWatch;
      CM.openCount = 1; CM.lastOpenAt = Date.now();
      CM.sessions.push({ in: nowBjFull(), out: '', inTs: CM.lastOpenAt, outTs: 0 });
      if(typeof S === 'object' && S && S.data){
        CHARS.forEach((ch, idx)=>{ if(S.data[idx]) S.data[idx].msgs = DEV_GREET[ch.key] ? [{ r:'assistant', c:DEV_GREET[ch.key], isGreet:1 }] : []; });
        if(S.grp) S.grp.msgs = [];
      }
      saveCreatorMem();
      if(typeof render === 'function' && !window.grpOn && !window.duoOn) render();
      close();
      grpToast('已清空 07 专属后台记忆');
    };

    mask.querySelectorAll('[data-pet]').forEach(btn=>{
      btn.onclick = ()=>{
        setPet(btn.dataset.pet || '');
        mask.querySelectorAll('[data-pet]').forEach(b=>b.classList.toggle('sel', b===btn));
      };
    });
    mask.querySelectorAll('[data-go]').forEach(btn=>{
      btn.onclick = ()=>{
        const act = btn.dataset.go;
        if(act === 'clrerr'){ errLogs = []; updateDevPillBadge(); mask.querySelector('.devErrBox').textContent = '已清空报错日志'; return; }
        close();
        if(act === 'grp' && typeof grpEnter === 'function'){ recordTestAction('grp','三人修罗场'); grpEnter(); triggerPetWatchEvent('打开了三人修罗场'); }
        else if(act === 'duo' && typeof openDuoPick === 'function'){ recordTestAction('duo','拉人模式'); openDuoPick(); triggerPetWatchEvent('打开了拉人模式'); }
        else if(act === 'phone' && typeof openPhone === 'function'){ recordTestAction('phone','小手机'); openPhone(); triggerPetWatchEvent('打开了小手机'); }
        else if(act === 'outfit' && document.getElementById('outfitBtn')){ recordTestAction('outfit','换装衣柜'); document.getElementById('outfitBtn').onclick(); triggerPetWatchEvent('打开了换装衣柜'); }
        else if(act === 'splash' && typeof openSplash === 'function'){ recordTestAction('splash','互动开屏'); openSplash(true); triggerPetWatchEvent('重看了互动开屏'); }
      };
    });
  }

  /* ---------- 7. 进入与退出 07 专属后台模式 ---------- */
  function enterCreatorMode(){
    if(creatorOn){ openCreatorHub(); return; }
    injectStyles();
    installFetchHook();
    CM = loadCreatorMem();
    creatorOn = true;
    window.ebCreatorOn = true;

    try{ stateSnapshot = JSON.stringify(S); }catch(e){ stateSnapshot = null; }
    syncCreatorCfg();
    if(!origSave && typeof window.save === 'function'){
      origSave = window.save;
      window.save = function(){ saveCreatorMem(); };
    }

    const nowTs = Date.now(), nowStr = nowBjFull();
    CM.openCount = (CM.openCount | 0) + 1;
    CM.lastOpenAt = nowTs;
    CM.sessions.push({ in: nowStr, out: '', inTs: nowTs, outTs: 0 });
    if(CM.sessions.length > 16) CM.sessions.shift();

    if(typeof S === 'object' && S && S.data && typeof CHARS !== 'undefined'){
      CHARS.forEach((ch, idx)=>{
        if(S.data[idx]){
          const wxOnly = (S.data[idx].msgs || []).filter(m => m.wx);
          let cMsgs = (CM.soloMsgs[ch.key] || []).slice();
          if(!cMsgs.length && DEV_GREET[ch.key]){
            cMsgs = [{ r:'assistant', c:DEV_GREET[ch.key], isGreet:1 }];
            CM.soloMsgs[ch.key] = cMsgs.slice();
          }
          S.data[idx].msgs = wxOnly.concat(cMsgs);
        }
      });
      if(S.grp) S.grp.msgs = (CM.grpMsgs || []).slice();
    }
    saveCreatorMem();

    document.body.classList.add('ebCreator');
    ensureDevPill();
    updateDevPillBadge();

    const phBody = document.getElementById('phBody');
    if(phBody && !phObserver && typeof MutationObserver !== 'undefined'){
      phObserver = new MutationObserver(()=>{ if(creatorOn && petKey) syncPhonePowerOff(); });
      phObserver.observe(phBody, { childList:true, subtree:false });
    }

    const mPhone = document.getElementById('mPhone');
    if(mPhone) mPhone.classList.remove('on');
    if(typeof render === 'function' && !window.grpOn && !window.duoOn) render();
    if(typeof grpToast === 'function') grpToast('欢迎回来，07 · 已载入专属后台独立记忆');
    openCreatorHub();
  }

  function recordExitTimestamp(){
    if(!creatorOn) return;
    const nowTs = Date.now(), nowStr = nowBjFull();
    CM.lastCloseAt = nowTs;
    const last = CM.sessions[CM.sessions.length - 1];
    if(last && !last.out){ last.out = nowStr; last.outTs = nowTs; }
    saveCreatorMem();
  }

  function exitCreatorMode(){
    if(!creatorOn) return;
    if((CM.pendingMsgs || []).length >= 4 && !summarizing) summarizeBackendMemory(false);
    recordExitTimestamp();
    setPet('');
    creatorOn = false;
    window.ebCreatorOn = false;
    document.body.classList.remove('ebCreator', 'ebPowOffSolo');
    if(phObserver){ phObserver.disconnect(); phObserver = null; }
    if(origSave){ window.save = origSave; origSave = null; }
    if(cfgSnapshot && typeof CFG !== 'undefined' && CFG){
      Object.assign(CFG, cfgSnapshot);
      cfgSnapshot = null;
    }

    if(stateSnapshot){
      try{
        const restored = JSON.parse(stateSnapshot);
        if(typeof S === 'object' && restored){
          Object.keys(S).forEach(k=>{ delete S[k]; });
          Object.assign(S, restored);
        }
      }catch(e){}
      stateSnapshot = null;
    }
    if(typeof grpExit === 'function' && window.grpOn) grpExit();
    if(typeof forceResetDuo === 'function' && window.duoOn) forceResetDuo(S.cur, true);
    if(typeof applyTheme === 'function') applyTheme();
    if(typeof applyBg === 'function') applyBg();
    if(typeof updHud === 'function') updHud();
    if(typeof render === 'function') render();
    if(typeof grpToast === 'function') grpToast('已保存后台记忆并退出，正式存档已恢复');
  }

  window.addEventListener('pagehide', ()=>{ if(creatorOn) recordExitTimestamp(); });

  /* ---------- 8. 暗门验证弹窗（小手机拨号 07 触发） ---------- */
  async function openCreatorAuthModal(){
    injectStyles();
    if(creatorOn){ openCreatorHub(); return; }
    const res = await ebModalPrompt({
      title: '内部专线 · 07',
      fields: [{ key:'code', label:'身份验证口令', type:'password', placeholder:'输入暗门验证口令' }],
      okText: '验证进入'
    });
    if(!res) return;
    if(hashStr(res.code) === AUTH_HASH) enterCreatorMode();
    else if(typeof grpToast === 'function') grpToast('口令不正确，线路已断开');
  }

  /* ---------- 9. 全局事件钩子（拨号 07 + 断电保护 + 桌宠围观功能测试） ---------- */
  document.addEventListener('click', e=>{
    const callBtn = e.target.closest('.phDialCallBtn');
    if(callBtn && document.getElementById('mPhone') && document.getElementById('mPhone').classList.contains('on')){
      const disp = document.querySelector('#phBody .phDialDisp');
      const num = disp ? String(disp.textContent || '').replace(/\s+/g, '') : '';
      if(num === '07'){
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openCreatorAuthModal();
        return;
      }
    }
    if(creatorOn && !petKey){
      if(e.target.closest('#outfitOk')) recordTestAction('outfit','换装衣柜');
      else if(e.target.closest('#scOk')) recordTestAction('scene','切换场景');
      else if(e.target.closest('[data-act="phone"], #soloPhoneBtn')) recordTestAction('phone','小手机');
      else if(e.target.closest('[data-act="duo"]')) recordTestAction('duo','拉人模式');
      else if(e.target.closest('[data-act="game"], [data-t="gameBtn"]')) recordTestAction('game','小游戏');
      else if(e.target.closest('[data-act="item"], [data-t="itemBtn"]')) recordTestAction('item','物件CG');
      else if(e.target.closest('[data-act="memo"], [data-t="memoBtn"]')) recordTestAction('memo','长期记忆');
      else if(e.target.closest('[data-t="calBtn"]')) recordTestAction('cal','日程安排');
    }
    if(creatorOn && petKey){
      if(e.target.closest('#phSend')){
        const titleEl = document.getElementById('phTitle');
        if(titleEl && titleEl.textContent && titleEl.textContent.indexOf(CHAR_NAME[petKey]) >= 0){
          e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
          if(typeof grpToast === 'function') grpToast(CHAR_NAME[petKey] + ' 正在角落当桌宠，微信暂时断电中~');
          return;
        }
      }
      // 监听功能测试操作：自动记时间戳（同功能去重）+ 触发桌宠围观吐槽
      if(e.target.closest('#outfitOk')){ recordTestAction('outfit','换装衣柜'); triggerPetWatchEvent('刚刚在衣柜里换了一身衣服'); }
      else if(e.target.closest('#scOk')){ recordTestAction('scene','切换场景'); triggerPetWatchEvent('刚刚切换了新场景'); }
      else if(e.target.closest('[data-act="phone"], #soloPhoneBtn')){ recordTestAction('phone','小手机'); triggerPetWatchEvent('打开了小手机'); }
      else if(e.target.closest('[data-act="duo"]')){ recordTestAction('duo','拉人模式'); triggerPetWatchEvent('准备拉人进来'); }
      else if(e.target.closest('[data-act="game"], [data-t="gameBtn"]')){ recordTestAction('game','小游戏'); }
      else if(e.target.closest('[data-act="item"], [data-t="itemBtn"]')){ recordTestAction('item','物件CG'); }
      else if(e.target.closest('[data-act="memo"], [data-t="memoBtn"]')){ recordTestAction('memo','长期记忆'); }
      else if(e.target.closest('[data-t="calBtn"]')){ recordTestAction('cal','日程安排'); }
      setTimeout(applyPowerOffState, 80);
    }
  }, true);

  setInterval(()=>{ if(creatorOn && petKey) applyPowerOffState(); }, 600);

  window.openCreatorHub = openCreatorHub;
  window.exitCreatorMode = exitCreatorMode;
})();
