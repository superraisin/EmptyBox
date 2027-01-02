/* ================= 模块 3A：小手机操作系统与通用组件 (phone_os.js) ================= */
(function(){
  window.PH_APP_RENDERERS = window.PH_APP_RENDERERS || {};
  window.PH_APP_MORE = window.PH_APP_MORE || {};
  window.PH_ON_CLOSE = window.PH_ON_CLOSE || [];
  window.PH_HOOKS = window.PH_HOOKS || {};
  const _TO = (window.EB_TEXTS && window.EB_TEXTS.os) || {};

  /* ---------- 1. 常量、默认图与手绘线条 SVG 字典 ---------- */
  const DEF_MOM_COVER_URI = 'ui/ph_mom_cover.jpg';
  const DEF_ME_AV_URI     = 'ui/ph_me_av.jpg';
  const DEF_COUPLE_A_URI  = 'ui/ph_couple_a.jpg';
  const DEF_WING_URI      = 'ui/ph_wing.png';
  const DEF_PX_FRAME_URI  = 'ui/ph_px_frame.png';
  const DEF_SNOW_PAW_URI  = 'ui/ph_snow_paw.jpg';
  const DEF_ART_TXT_URI   = 'ui/ph_art_txt.jpg';

  const ME_DEFAULT_AV_SVG = '<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  const MUTE_SVG = '<span class="phMuteIco" title="已开启消息免打扰"><svg viewBox="0 0 24 24"><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/></svg></span>';
  const DOUBAO_ICO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M5 17.5V11a7 7 0 0 1 14 0v6.5"/>'
    + '<path d="M6.5 11.5c2.2-.8 4.4-2.2 6.2-4.2 1.2 1.6 3 2.7 4.8 3.2"/>'
    + '<path d="M7.5 12v1.2a4.5 4.5 0 0 0 9 0V12"/>'
    + '<line x1="10.2" y1="12.6" x2="10.2" y2="14.2"/><line x1="13.8" y1="12.6" x2="13.8" y2="14.2"/>'
    + '<path d="M8.5 18.2c1.8 1.2 5.2 1.2 7 0"/><path d="M6.8 20.5c1.5-1.2 3.2-1.8 5.2-1.8s3.7.6 5.2 1.8"/></svg>';

  const _ico = d => '<svg class="phSvg" viewBox="0 0 24 24">' + d + '</svg>';
  const PH_ICO = {
    plane: _ico('<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'),
    pin: _ico('<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
    home: _ico('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>'),
    user: _ico('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    bolt: _ico('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
    card: _ico('<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>'),
    flame: _ico('<path d="M12 2c.5 3.5-2.5 5.5-2.5 9a4.5 4.5 0 0 0 9 0c0-3-2-5-2-7-1 1.5-2 2-2.5 2C14 4 13 3 12 2z"/>'),
    gift: _ico('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
    leaf: _ico('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'),
    users: _ico('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    box: _ico('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>'),
    truck: _ico('<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>'),
    star: _ico('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
    starFill: _ico('<polygon fill="currentColor" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
    heart: _ico('<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'),
    heartFill: _ico('<path fill="currentColor" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'),
    chat: _ico('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>'),
    bag: _ico('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
    coin: _ico('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h5M9.5 14.5h5"/>'),
    cart: _ico('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'),
    back: _ico('<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>'),
    spark: _ico('<path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z"/>'),
    cup: _ico('<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>'),
    bowl: _ico('<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 21h8"/>'),
    store: _ico('<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>'),
    bike: _ico('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h-3l-2 5h6l2 6.5M5.5 17.5 10 11"/>')
  };

  const CHAR_WX_INFO = {
    c: { wxid:'Load_Admin01', region:'图书馆 · 01区', sign:'只看着我。' },
    a: { wxid:'Saken_Live',   region:'夜晚老街 · 地下室', sign:'世界上最帅的吉他主唱' },
    b: { wxid:'Rinso_Canvas', region:'艺术楼 · 画室', sign:'……等你来。' }
  };

  const AVATAR_PRESETS = {
    c: [{ src:'avatars/l_1.webp', lbl:'官图', pos:'50% 25%' },{ src:'cgs/cg_l_confess1.webp', lbl:'月下告白', pos:'50% 22%' },{ src:DEF_COUPLE_A_URI, lbl:'情头', pos:'50% 50%' }],
    a: [{ src:'avatars/a_1.webp', lbl:'官图', pos:'50% 25%' },{ src:'cgs/cg_b_piano1.webp', lbl:'钢琴室', pos:'52% 24%' },{ src:DEF_COUPLE_A_URI, lbl:'情头', pos:'50% 50%' }],
    b: [{ src:'avatars/b_1.webp', lbl:'官图', pos:'50% 25%' },{ src:'cgs/cg_a_hands_talk.webp', lbl:'十指交握', pos:'32% 25%' },{ src:DEF_COUPLE_A_URI, lbl:'情头', pos:'50% 50%' }]
  };

  const LOAD_PRY_LINES = _TO.pryLines || [];

  /* ---------- 2. 初始化 S.phone 存档结构 ---------- */
  if(!S.phone || typeof S.phone !== 'object') S.phone = {};
  const P = S.phone;
  ['remarks','avatars','deleted','wasDeleted','wasBlocked','readNoReply','nudgedMids','mute','star','blocked','chatBg','loveAvs'].forEach(k=>{ if(!P[k]) P[k] = {}; });
  if(!P.unread) P.unread = { c:0, a:0, b:0, grp:0 };
  if(!P.pinned) P.pinned = { c:true };
  ['stickers','spyLog','friendReqs','ledger','orders'].forEach(k=>{ if(!Array.isArray(P[k])) P[k] = []; });
  if(typeof P.loadDelCount !== 'number') P.loadDelCount = 0;
  if(typeof P.balance !== 'number') P.balance = 0;
  if(typeof P.ignoreLoadCount !== 'number') P.ignoreLoadCount = 0;
  if(!P.addr) P.addr = '我的房间（家门口）';
  if(!P.meNick) P.meNick = CFG.gameName || '我';
  ['meWxId','meGender','meRegion','mePat','meSign','meStatus','lockPin'].forEach(k=>{ if(P[k] === undefined) P[k] = ''; });
  if(P.airplane === undefined) P.airplane = false;
  if(!P.loveDates) P.loveDates = { c: bjDateKey(), a: '', b: '' };
  if(!P.loveActive) P.loveActive = 'c';
  if(S.safeHouse === undefined) S.safeHouse = true;
  if(!Array.isArray(P.sysSms)) P.sysSms = [
    { id:'sys_bank', name:'银行通知', msgs:[{r:'assistant', c:'【空盒子银行】您的微信钱包已开通，打工收入与消费将实时通知。', tm:'今天'}] },
    { id:'sys_exp',  name:'菜鸟驿站', msgs:[{r:'assistant', c:'【菜鸟驿站】暂无待取包裹，去淘宝逛逛吧。', tm:'今天'}] },
    { id:'sys_elm',  name:'饿了么配送', msgs:[{r:'assistant', c:'【饿了么】下单后可实时查看骑手配送状态。', tm:'今天'}] }
  ];
  if(!P.sms){
    const ds = _TO.defSms || {};
    P.sms = {
      c:[{r:'assistant', c:ebTpl(ds.c||''), tm:'18:00'}],
      a:[{r:'assistant', c:ds.a||'', tm:'17:30'}],
      b:[{r:'assistant', c:ds.b||'', tm:'16:20'}]
    };
  }
  if(!Array.isArray(P.callLogs)) P.callLogs = [{k:'c', type:'呼入', tm:'昨天 23:40'},{k:'a', type:'呼出', tm:'前天 19:15'}];

  /* ---------- 3. 居中毛玻璃弹窗组件 ---------- */
  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  function openPhSheet(innerHtml, bindFn){
    const host = $('phFrame') || document.body;
    const old = host.querySelector('.phSheetMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'phSheetMask';
    mask.innerHTML = '<div class="phSheet">' + innerHtml + '</div>';
    host.appendChild(mask);
    bindFn(mask, ()=>{ if(mask.classList.contains('closing')) return; mask.classList.add('closing'); setTimeout(()=>mask.remove(), 185); });
  }
  function phPickSheet({ title, options }){
    return new Promise(resolve=>{
      const opts = options || [];
      const html = '<div class="phSheetTitle">' + esc(title || '请选择') + '</div><div class="phSheetOpts">'
        + opts.map((o,i)=>'<button type="button" class="phSheetOpt" data-i="'+i+'"><b>'+esc(o.label)+'</b>'+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</button>').join('')
        + '</div><div class="phSheetBtns"><button type="button" class="phSheetBtn" data-c="1">取消</button></div>';
      openPhSheet(html, (mask, close)=>{
        const done = v => { close(); resolve(v); };
        mask.querySelector('[data-c]').onclick = ()=>done(null);
        mask.querySelectorAll('.phSheetOpt').forEach(b=>{ b.onclick = ()=>done(opts[+b.dataset.i].val); });
      });
    });
  }
  function phInputSheet({ title, fields, okText }){
    return new Promise(resolve=>{
      const flds = fields || [];
      const html = '<div class="phSheetTitle">' + esc(title || '请输入') + '</div>'
        + flds.map(f=>'<div class="phSheetFld"><label>'+esc(f.label||'')+'</label>'
          + (f.type==='textarea' ? '<textarea data-k="'+esc(f.key)+'" placeholder="'+esc(f.placeholder||'')+'">'+esc(f.value||'')+'</textarea>'
            : '<input data-k="'+esc(f.key)+'" type="'+(f.type||'text')+'" value="'+esc(f.value||'')+'" placeholder="'+esc(f.placeholder||'')+'">')
          + '</div>').join('')
        + '<div class="phSheetBtns"><button type="button" class="phSheetBtn" data-c="1">取消</button><button type="button" class="phSheetBtn pri" data-ok="1">'+esc(okText||'确定')+'</button></div>';
      openPhSheet(html, (mask, close)=>{
        const done = v => { close(); resolve(v); };
        mask.querySelector('[data-c]').onclick = ()=>done(null);
        mask.querySelector('[data-ok]').onclick = ()=>{ const out = {}; flds.forEach(f=>{ const el = mask.querySelector('[data-k="'+f.key+'"]'); out[f.key] = el ? el.value : ''; }); done(out); };
        const first = mask.querySelector('input,textarea'); if(first) setTimeout(()=>first.focus(), 60);
      });
    });
  }
  function phConfirmSheet({ title, msg, danger, okText }){
    return new Promise(resolve=>{
      const html = '<div class="phSheetTitle">' + esc(title || '请确认') + '</div>'
        + (msg ? '<div class="phSheetMsg">' + esc(msg) + '</div>' : '')
        + '<div class="phSheetBtns"><button type="button" class="phSheetBtn" data-c="1">取消</button><button type="button" class="phSheetBtn '+(danger?'danger':'pri')+'" data-ok="1">'+esc(okText||'确定')+'</button></div>';
      openPhSheet(html, (mask, close)=>{
        const done = v => { close(); resolve(v); };
        mask.querySelector('[data-c]').onclick = ()=>done(false);
        mask.querySelector('[data-ok]').onclick = ()=>done(true);
      });
    });
  }

  /* ---------- 4. 通用工具函数 ---------- */
  const _bags = {};
  function pickNoRepeat(bagKey, arr){
    if(!Array.isArray(arr) || !arr.length) return '';
    if(arr.length === 1) return arr[0];
    let bag = _bags[bagKey];
    if(!bag || !bag.length){
      bag = arr.map((_, i)=>i);
      for(let i=bag.length-1; i>0; i--){ const j = Math.floor(Math.random()*(i+1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      _bags[bagKey] = bag;
    }
    return arr[bag.pop()];
  }
  const makeMsgId = ()=> 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
  function addSpyLog(entry){ if(!entry) return; P.spyLog.push(bjTimeHM() + ' ' + entry); if(P.spyLog.length > 8) P.spyLog.shift(); save(); }
  function pushSysSms(sysId, text){ const item = (P.sysSms||[]).find(x=>x.id===sysId); if(item){ item.msgs.push({r:'assistant', c:text, tm:bjTimeHM()}); save(); } }
  function wxWalletChange(delta, title){
    const d = Math.round(Number(delta || 0) * 100) / 100;
    if(d < 0 && (P.balance || 0) + d < 0) return false;
    P.balance = Math.round(((P.balance || 0) + d) * 100) / 100;
    P.ledger.unshift({ amt: d, title: title || (d>=0?'收款':'消费'), tm: bjDateKey().slice(5)+' '+bjTimeHM(), bal: P.balance });
    if(P.ledger.length > 50) P.ledger.pop();
    save(); return true;
  }
  function phNameOf(k){
    if(k === 'grp') return '空盒子四人小群 (4)';
    if(k === 'me') return P.meNick || CFG.gameName || '我';
    const r = P.remarks && P.remarks[k];
    if(r && String(r).trim()) return String(r).trim();
    const ci = grpIdx(k); return ci >= 0 ? (CHARS[ci].disp || CHARS[ci].name) : k;
  }
  function phAvatarOf(k){
    if(k === 'me') return (P.meAvatar && P.meAvatar.indexOf('idb://') !== 0) ? P.meAvatar : DEF_ME_AV_URI;
    const c = P.avatars && P.avatars[k];
    if(c && c.indexOf('idb://') !== 0) return c;
    return k==='c' ? 'avatars/l_1.webp' : (k==='a' ? 'avatars/a_1.webp' : (k==='b' ? 'avatars/b_1.webp' : ''));
  }
  function phAvatarPosOf(k, src){
    const s = src || phAvatarOf(k);
    if(!s) return '50% 20%';
    if(s.indexOf('cg_a_hands_talk') >= 0) return '32% 25%';
    if(s.indexOf('cg_b_piano1') >= 0) return '52% 24%';
    if(s.indexOf('cg_l_confess1') >= 0) return '50% 22%';
    if(s.indexOf('avatars/') >= 0) return '50% 25%';
    return s.indexOf('sprites/') >= 0 ? '50% 16%' : '50% 50%';
  }
  function calcLoveDays(dateStr){
    if(!dateStr) return '0 天';
    const d0 = new Date(dateStr + 'T00:00:00'); if(isNaN(d0.getTime())) return '0 天';
    const diff = Math.floor((new Date(bjDateKey() + 'T00:00:00') - d0) / 86400000) + 1;
    return (diff > 0 ? diff : 1) + ' 天';
  }
  async function genAutoLine(chKey, kind, promptHint, fallbackText){
    const wxDaily = ['read_no_reply','pat','late_night','moment_reply','friend_req'];
    const wxShop  = ['order','work'];
    if(window._ebRtV2 && typeof ebShouldRt === 'function'){
      const rtKey = wxDaily.includes(kind) ? 'wx_daily' : (wxShop.includes(kind) ? 'wx_shop' : 'wx_jealous');
      if(!ebShouldRt(rtKey)) return fallbackText;
    }else{
      const m = CFG.autoApiMode || 'balanced';
      if(m === 'preset' || m === 'off') return fallbackText;
      const balCore = ['read_no_reply','late_night','in_person_del','in_person_phone'];
      const isPhoneEvt = !balCore.includes(kind);
      if(m === 'balanced' && isPhoneEvt && !(typeof ebShouldRt==='function' && ebShouldRt('phone_event'))) return fallbackText;
    }
    const pApi = (isPhoneEvt && typeof getPhoneApi === 'function') ? getPhoneApi() : null;
    const useSub = !!(pApi && pApi.enabled);
    const apiUrl = useSub ? pApi.base : ebApiEndpoint(CFG.base);
    const apiKey = useSub ? pApi.key : CFG.key;
    const apiMod = useSub ? pApi.model : CFG.model;
    if(!apiUrl || !apiKey) return fallbackText;
    try{
      const ci = grpIdx(chKey); if(ci < 0) return fallbackText;
      const prev = S.cur; S.cur = ci;
      window._wxBuildMode = (kind !== 'in_person_del' && kind !== 'in_person_phone' && kind !== 'spy_caught');
      const baseMsgs = buildMessages(); window._wxBuildMode = false; S.cur = prev;
      baseMsgs[0].content += '\n【简短自动触发】只输出 1~2 句符合你人设的回复，不要输出多余说明或选项。';
      baseMsgs.push({role:'user', content: promptHint});
      const res = await fetch(apiUrl, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+apiKey},
        body: JSON.stringify({model:apiMod, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(320), messages:baseMsgs})
      });
      const js = await res.json(), out = js?.choices?.[0]?.message?.content;
      if(out){ const clean = stripMeta(out).trim(); if(clean) return clean; }
    }catch(e){}
    return fallbackText;
  }

  /* ---------- 5. 路由、角标、安全屋、横幅与密码盘 ---------- */
  let phView = 'home', phSubKey = 'c', phReqId = '', phHistory = [];
  let phonePryTaps = 0, phonePryTimer = null, avPickChar = 'c', avPickVal = '', avTarget = 'char';

  function totalWxUnread(){
    let sum = 0;
    ['c','a','b','grp'].forEach(k=>{ if(!P.mute[k] && !P.blocked[k] && !P.deleted[k]) sum += (P.unread[k]||0); });
    return sum;
  }
  function syncPhoneBadges(){
    const tot = totalWxUnread(), hasReq = !!(P.newReqDot || P.friendReqs.some(r=>!r.done)), hasMom = !!P.newMomentDot;
    if($('bdChats')){ $('bdChats').textContent = tot > 99 ? '99+' : (tot || ''); $('bdChats').classList.toggle('on', tot > 0); }
    if($('bdContacts')) $('bdContacts').classList.toggle('on', hasReq);
    if($('bdDiscover')) $('bdDiscover').classList.toggle('on', hasMom);
    if($('wxPhoneDot')) $('wxPhoneDot').classList.toggle('on', tot > 0 || hasReq || hasMom);
    const hb = $('phIosWxBadge');
    if(hb){ const sum = tot + (hasReq ? 1 : 0); hb.textContent = sum > 99 ? '99+' : (sum || ''); hb.classList.toggle('on', sum > 0); }
  }
  function syncSafeHouseUI(){
    const on = S.safeHouse !== false;
    if($('mapSafeSw')) $('mapSafeSw').classList.toggle('on', on);
    if($('soloSafeSw')) $('soloSafeSw').classList.toggle('on', on);
    if($('mapSafeHint')) $('mapSafeHint').textContent = on ? '已开启 · 安全屋保护生效，Load 无法直接上门' : '已关闭 · 一直不回 Load 或第二次删他，他会直接跨场景上门';
    if($('soloSafeHint')) $('soloSafeHint').textContent = on ? '开启中 · Load 无法直接上门' : '已关闭 · 小心 Load 随时拿钥匙上门';
    const wb = document.querySelector('#wxDrawer .wxIt[data-act="phone"]'); if(wb) wb.classList.toggle('locked', !!S.phoneLocked);
    const sp = $('soloPhoneBtn') && $('soloPhoneBtn').querySelector('span'); if(sp) sp.textContent = S.phoneLocked ? '手机已被 Load 收走' : '打开小手机';
  }
  function showMetaBanner(txt, senderKey){
    if(P.airplane) return;
    const sk = senderKey || 'c'; if(P.mute[sk] && sk !== 'c') return;
    const b = $('metaBanner'); if(!b) return;
    if($('mbAvImg')){ $('mbAvImg').src = phAvatarOf(sk) || 'avatars/l_1.webp'; $('mbAvImg').style.objectPosition = phAvatarPosOf(sk); }
    if($('mbTitle')) $('mbTitle').innerHTML = esc(phNameOf(sk)) + ' <small>刚刚</small>';
    $('mbText').textContent = txt; b.classList.add('on');
    clearTimeout(b._t); b._t = setTimeout(()=>b.classList.remove('on'), 5000);
    b.onclick = ()=>{ b.classList.remove('on'); openPhone(sk); };
  }
  function triggerLoadDoorVisit(otherName, customLine){
    closePhone(); if($('mMap')) $('mMap').classList.remove('on');
    if(window.grpOn && typeof grpExit==='function') grpExit();
    document.body.classList.remove('soloHome');
    S.phoneLocked = true; S.phoneLockTurns = 3; P.ignoreLoadCount = 0;
    const li = L_INDEX();
    if(li >= 0){
      S.cur = li; const d = S.data[li]; if(!d.scene) d.scene = 'p_room_night';
      d.anger = Math.min(100, (d.anger||0) + 18);
      const line = customLine || ebTpl(_TO.doorVisit || '', { other: otherName });
      d.msgs.push({r:'assistant', c:'[emo:flat]'+line});
      applyTheme(); applyBg(); updHud(); render(); save(); showFig('flat', true); bubble(CHARS[li].disp||CHARS[li].name, line);
    }
    syncSafeHouseUI(); updateLocPill(); grpToast('门锁响了——Load 直接找上门，并锁定了你的小手机！');
  }

  function phNav(view, subKey, pushHist){
    const prevView = phView;
    if(phView === 'chat' && view !== 'chat' && window.PH_HOOKS.onLeaveChat) window.PH_HOOKS.onLeaveChat(phSubKey);
    if(pushHist === true && phView && phView !== view){ phHistory.push({ v:phView, k:phSubKey, r:phReqId }); if(phHistory.length > 20) phHistory.shift(); }
    phView = view;
    if(subKey !== undefined) phSubKey = subKey;
    if(view === 'chat'){
      if(window.PH_HOOKS.onEnterChat) window.PH_HOOKS.onEnterChat(phSubKey);
      if(P.unread[phSubKey]){ P.unread[phSubKey] = 0; save(); }
    }
    if(view === 'new_friends'){ P.newReqDot = false; save(); }
    if(view === 'moments'){ P.newMomentDot = false; save(); }
    syncPhoneBadges(); paintPhone();
    const bEl = $('phBody');
    if(bEl){
      const fromHome = (prevView === 'home' && pushHist === true);
      const cls = pushHist === 'back' ? 'animBack' : (fromHome ? 'animApp' : (pushHist === false ? 'animFade' : 'animIn'));
      bEl.classList.remove('animIn','animBack','animFade','animApp');
      void bEl.offsetWidth;
      bEl.classList.add(cls);
    }
  }

  function openPhone(target){
    if(S.phoneLocked){
      clearTimeout(phonePryTimer); phonePryTaps++;
      if(phonePryTaps < 5){ grpToast('小手机已被 Load 锁定（连点 '+(5-phonePryTaps)+' 次可强行撬开）'); phonePryTimer = setTimeout(()=>{ phonePryTaps = 0; }, 2600); return; }
      phonePryTaps = 0; S.phoneLocked = false; S.phoneLockTurns = 0; syncSafeHouseUI();
      const li = L_INDEX(), pryFb = ebTpl(pickNoRepeat('load_pry', LOAD_PRY_LINES));
      if(li >= 0 && S.data[li]){ S.data[li].anger = Math.min(100, (S.data[li].anger||0)+8); updHud(); }
      addSpyLog('强行连点五次撬开了 Load 的手机锁'); save(); grpToast('已强行撬开小手机锁定！');
      genAutoLine('c', 'pry', '（系统事件：她连点五次强行撬开了你设的小手机锁。用简短醋意或偏执口吻发1句微信给她。）', pryFb).then(pryMsg=>{
        if(li >= 0 && S.data[li]){ S.data[li].msgs.push({r:'assistant', c:pryMsg, wx:1, mid:makeMsgId(), tm:bjTimeHM()}); save(); }
        showMetaBanner(pryMsg, 'c');
      });
    }
    phHistory = [];
    if(target && ['c','a','b','grp'].includes(target)){ phView = 'chat'; phSubKey = target; P.unread[target] = 0; if(window.PH_HOOKS.onEnterChat) window.PH_HOOKS.onEnterChat(target); }
    else if(target === 'wx') phView = 'wx_chats';
    else phView = 'lock';
    save(); syncPhoneBadges(); paintPhone();
    if($('mPhone')) $('mPhone').classList.add('on');
    if(window.PH_HOOKS.onOpenPhone) setTimeout(window.PH_HOOKS.onOpenPhone, 2000);
  }

  function closePhone(){
    if(phView === 'chat' && window.PH_HOOKS.onLeaveChat) window.PH_HOOKS.onLeaveChat(phSubKey);
    if($('mPhone')) $('mPhone').classList.remove('on');
    if($('phToolPanel')) $('phToolPanel').classList.remove('on');
    if($('phStkPanel')) $('phStkPanel').classList.remove('on');
    (window.PH_ON_CLOSE || []).forEach(fn=>{ try{ fn(); }catch(e){} });
  }

  function openPinOverlay(onOk){
    const frame = $('phFrame'); if(!frame) return;
    const old = frame.querySelector('.phPinOverlay'); if(old) old.remove();
    let cur = '';
    const keys = [['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['',''],['0',''],['','']];
    const ov = document.createElement('div'); ov.className = 'phPinOverlay';
    ov.innerHTML = '<div class="phPinTop"><div class="phPinTitle">输入密码</div><div class="phPinDots"><i></i><i></i><i></i><i></i></div></div>'
      + '<div class="phPinPad">' + keys.map(([n,sub])=> n ? ('<button type="button" class="phPinKey" data-k="'+n+'"><b>'+n+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button>') : '<div></div>').join('') + '</div>'
      + '<div class="phPinFoot"><button type="button" id="phPinEmerg">紧急情况</button><button type="button" id="phPinRight">取消</button></div>';
    frame.appendChild(ov);
    const rBtn = ov.querySelector('#phPinRight');
    const updDots = ()=>{ ov.querySelectorAll('.phPinDots i').forEach((d,i)=>d.classList.toggle('on', i < cur.length)); if(rBtn) rBtn.textContent = cur.length > 0 ? '删除' : '取消'; };
    ov.querySelector('#phPinEmerg').onclick = ()=>grpToast('紧急呼叫仅限演示');
    const closeOv = ()=>{ if(ov.classList.contains('closing')) return; ov.classList.add('closing'); setTimeout(()=>ov.remove(), 180); };
    rBtn.onclick = ()=>{ if(cur.length>0){ cur=cur.slice(0,-1); updDots(); } else closeOv(); };
    ov.querySelectorAll('.phPinKey').forEach(b=>{
      b.onclick = ()=>{
        if(cur.length < 4){ cur += b.dataset.k; updDots(); }
        if(cur.length === 4){ if(cur === P.lockPin){ closeOv(); onOk && onOk(); } else { grpToast('密码错误'); cur = ''; updDots(); } }
      };
    });
  }

  function openAvatarPicker(k){
    avPickChar = k || 'c'; avPickVal = phAvatarOf(avPickChar);
    const presets = AVATAR_PRESETS[avPickChar] || AVATAR_PRESETS.c;
    const html = '<div class="phSheetTitle">' + esc(phNameOf(avPickChar) + ' · 更换头像') + '</div>'
      + '<div class="phAvGrid">' + presets.map(p=>'<button type="button" class="phAvOpt'+(avPickVal===p.src?' sel':'')+'" data-src="'+p.src+'"><img src="'+p.src+'" style="object-position:'+p.pos+'" alt=""><span>'+p.lbl+'</span></button>').join('') + '</div>'
      + '<button type="button" class="phAvUpBtn" data-up="1">＋ 从相册上传自定义头像</button>'
      + '<div class="phSheetBtns"><button type="button" class="phSheetBtn" data-c="1">取消</button><button type="button" class="phSheetBtn pri" data-ok="1">确定</button></div>';
    openPhSheet(html, (mask, close)=>{
      mask.querySelectorAll('.phAvOpt').forEach(btn=>{
        btn.onclick = ()=>{ avPickVal = btn.dataset.src; mask.querySelectorAll('.phAvOpt').forEach(x=>x.classList.toggle('sel', x===btn)); };
      });
      mask.querySelector('[data-up]').onclick = ()=>{ close(); avTarget = avPickChar; if($('phAvInp')){ $('phAvInp').value=''; $('phAvInp').click(); } };
      mask.querySelector('[data-c]').onclick = close;
      mask.querySelector('[data-ok]').onclick = ()=>{ if(avPickVal){ P.avatars[avPickChar] = avPickVal; save(); paintPhone(); grpToast('头像已更新'); } close(); };
    });
  }

  /* ---------- 6. 核心渲染调度 paintPhone() + OS 原生视图 ---------- */
  function paintPhone(){
    if($('phTime')) $('phTime').textContent = bjTimeHM();
    const sig = $('phSig'), li = L_INDEX(), lAnger = (li>=0 && S.data[li]) ? (S.data[li].anger||0) : 0;
    if(sig){
      if(P.airplane){ sig.innerHTML = PH_ICO.plane + ' 飞行模式'; sig.classList.remove('mon'); }
      else { const mon = lAnger >= 30; sig.textContent = mon ? 'MONITORED · L' : 'EMPTYBOX 5G'; sig.classList.toggle('mon', mon); }
    }
    const head = $('phHead'), body = $('phBody'), back = $('phBack'), title = $('phTitle'), more = $('phMore'), tabBar = $('phTabBar'), foot = $('phFoot'), frameEl = $('phFrame');
    if(!body) return;
    body.style.backgroundImage = ''; body.style.backgroundSize = ''; body.style.backgroundPosition = '';
    const isMainTab = ['wx_chats','wx_contacts','wx_discover','wx_me'].includes(phView);
    const isGlassPage = (phView === 'lock' || phView === 'home');
    if(frameEl) frameEl.classList.toggle('noHead', isGlassPage);
    body.classList.toggle('isGlassBg', isGlassPage);
    body.classList.toggle('isDoubao', phView === 'app_doubao');
    if(head) head.style.display = isGlassPage ? 'none' : 'grid';
    if(tabBar) tabBar.style.display = isMainTab ? 'grid' : 'none';
    if(foot) foot.style.display = phView === 'chat' ? 'flex' : 'none';
    if(isMainTab) document.querySelectorAll('#phTabBar .phTab').forEach(t=>t.classList.toggle('on', ('wx_'+t.dataset.tab)===phView));
    syncPhoneBadges();

    const fn = window.PH_APP_RENDERERS[phView];
    if(typeof fn === 'function') fn({ head, body, back, title, more, tabBar, foot, frameEl, phSubKey });
  }

  const R = window.PH_APP_RENDERERS;
  R['lock'] = ({ body })=>{
    const dParts = getBeijingTime().str.split(' '), bgStyle = P.lockBg ? ('background-image:url('+P.lockBg+');') : '';
    const unreadCards = P.airplane ? '' : ['c','a','b'].filter(k=>(P.unread[k]||0)>0 && !P.mute[k] && !P.deleted[k]).map(k=>{
      const ci0 = grpIdx(k), msgs = (ci0>=0 && S.data[ci0] && S.data[ci0].msgs) ? S.data[ci0].msgs.filter(m=>m.wx && !m.g) : [];
      const last = msgs.length ? stripMeta(msgs[msgs.length-1].c) : '发来一条新消息';
      return '<div class="phLockNotice" data-k="'+k+'"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""><div><b>'+esc(phNameOf(k))+'</b><small>'+esc(last.slice(0,24))+'</small></div></div>';
    }).join('');
    body.innerHTML = '<div class="phGlassScreen'+(P.lockBg?' hasCustomBg':' isLockDef')+'" id="phLockScr" style="'+bgStyle+'">'
      + '<div class="phLockBigWrap"><div class="phLockHintTop"><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9a7 7 0 0 0-7-7z"/><path d="M12 11v4"/></svg><span>'+(P.lockPin?'已锁定':'向上轻扫解锁')+'</span></div>'
      + '<div class="phLockBigTime">'+bjTimeHM()+'</div><div class="phLockBigDate">'+dParts[0]+' · '+(dParts[1]||'')+'</div></div>'
      + unreadCards + '<div class="phSwipeTip">⌃ 向上滑动底部横条解锁</div></div>';
    body.querySelectorAll('.phLockNotice').forEach(el=>{ el.onclick = ()=>{ if(P.lockPin) openPinOverlay(()=>phNav('chat', el.dataset.k, true)); else phNav('chat', el.dataset.k, true); }; });
  };

  R['home'] = ({ body })=>{
    const dParts = getBeijingTime().str.split(' '), tot = P.airplane ? 0 : (totalWxUnread() + (P.friendReqs.some(r=>!r.done)?1:0));
    const bgStyle = P.homeBg ? ('background-image:url('+P.homeBg+');') : '', lk = P.loveActive || 'c', lNm = lk==='c'?'Load':(lk==='a'?'左见':'林创');
    const lDate = (P.loveDates && P.loveDates[lk]) || '', lAv1 = (P.loveAvs && P.loveAvs[lk+'_1']) || DEF_COUPLE_A_URI, lAv2 = (P.loveAvs && P.loveAvs[lk+'_2']) || DEF_ME_AV_URI;
    body.innerHTML = '<div class="phGlassScreen'+(P.homeBg?' hasCustomBg':'')+'" style="'+bgStyle+'">'
      + '<div class="phHomePages" id="phHomePages"><div class="phHomePage">'
      + '<div class="phWingClock" style="padding:10px 10px 9px;margin:0 0 11px"><div class="phWingRow" style="margin:0 0 7px"><img class="phWingImg" src="'+DEF_WING_URI+'" alt=""><div class="phWingTime" style="font-size:33px">'+bjTimeHM()+'</div><img class="phWingImg r" src="'+DEF_WING_URI+'" alt=""></div>'
      + '<div class="phWingPills"><span class="phWingPill">'+dParts[0].slice(5)+'</span><span class="phWingPill">'+(dParts[1]||'今日')+'</span><span class="phWingPill">'+(P.airplane?(PH_ICO.plane+' 飞行中'):'EmptyBox')+'</span></div></div>'
      + '<div class="phHomeRow"><div class="phMiniApps">'
      + '<button type="button" class="phApp" data-app="wx"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg><span class="phAppBadge'+(tot>0?' on':'')+'" id="phIosWxBadge">'+(tot||'')+'</span></div><small>微信</small></button>'
      + '<button type="button" class="phApp" data-app="xhs"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></div><small>小红书</small></button>'
      + '<button type="button" class="phApp" data-app="music"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div><small>网易云</small></button>'
      + '<button type="button" class="phApp" data-app="doubao"><div class="phAppIco">'+DOUBAO_ICO_SVG+'</div><small>豆包</small></button></div>'
      + '<div class="phVinylCard" id="phVinylCard" title="点击开关背景音乐"><div class="phVinylArm"></div><div class="phVinylDisc'+(window.bgmOn?'':' paused')+'"><img src="'+DEF_SNOW_PAW_URI+'" alt=""></div>'
      + '<div class="phVinylBar"><span class="phMiniWave'+(window.bgmOn?'':' paused')+'"><i></i><i></i><i></i></span><div class="phVinylLbl">'+(window.bgmOn?'播放中':'已暂停')+'</div></div></div></div>'
      + '<div class="phHomeRow"><div class="phCoupleCard" id="phCoupleCard" title="点击设置恋爱纪念日与头像"><img class="phCoupleFrame" src="'+DEF_PX_FRAME_URI+'" alt="">'
      + '<svg class="phEarCord" viewBox="0 0 120 30"><path d="M18 4 C10 22, 34 26, 56 26 M102 4 C110 22, 86 26, 64 26" stroke="#7eaee0" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="18" cy="4" r="2.2" fill="#5e93cc"/><circle cx="102" cy="4" r="2.2" fill="#5e93cc"/></svg>'
      + '<div class="phCoupleAvs"><div class="phCoupleAv"><img src="'+lAv1+'" alt=""></div><div class="phCoupleAv"><img src="'+lAv2+'" alt=""></div></div>'
      + '<div class="phCoupleInfo"><div class="phCoupleDays">与 '+lNm+' '+calcLoveDays(lDate)+'</div><div class="phCoupleSub">'+(lDate?('Since '+lDate):'点击设置纪念日')+'</div></div>'
      + '<img class="phCoupleArt" src="'+DEF_ART_TXT_URI+'" alt=""></div>'
      + '<div class="phMiniApps">'
      + '<button type="button" class="phApp" data-app="tb"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></div><small>淘宝</small></button>'
      + '<button type="button" class="phApp" data-app="elm"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg></div><small>饿了么</small></button>'
      + '<button type="button" class="phApp" data-app="pdd"><div class="phAppIco"><svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg></div><small>拼多多</small></button>'
      + '<button type="button" class="phApp" data-app="lock"><div class="phAppIco"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div><small>锁屏</small></button>'
      + '</div></div></div>'
      + '<div class="phHomePage"><div class="phAppGrid" style="padding-top:10px">'
      + '<button type="button" class="phApp" data-app="spy"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div><small>偷看手机</small></button>'
      + '</div></div></div><div class="phHomeDots" id="phHomeDots"><i class="on"></i><i></i></div>'
      + '<div class="phIosDock">'
      + '<button type="button" class="phApp" data-app="wx"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></div></button>'
      + '<button type="button" class="phApp" data-app="set"><div class="phAppIco"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg></div></button>'
      + '<button type="button" class="phApp" data-app="sms"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div></button>'
      + '<button type="button" class="phApp" data-app="phone"><div class="phAppIco"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></div></button>'
      + '</div></div>';
    if($('phHomePages') && $('phHomeDots')) $('phHomePages').addEventListener('scroll', ()=>{ const p = $('phHomePages').scrollLeft > $('phHomePages').clientWidth*0.4 ? 1 : 0; $('phHomeDots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on', i===p)); }, {passive:true});
    if($('phVinylCard')) $('phVinylCard').onclick = ()=>{ bgmToggle(); paintPhone(); };
    if($('phCoupleCard')) $('phCoupleCard').onclick = ()=>phNav('love_set', '', true);
    body.querySelectorAll('.phApp').forEach(btn=>{
      btn.onclick = ()=>{
        const a = btn.dataset.app, map = { wx:'wx_chats', set:'ph_settings', sms:'sms', phone:'phone_app', tb:'app_tb', elm:'app_elm', pdd:'app_pdd', doubao:'app_doubao', xhs:'xhs_home', spy:'spy_pick' };
        if(a === 'lock'){ phHistory = []; phNav('lock', '', false); }
        else if(a === 'music'){ bgmToggle(); paintPhone(); }
        else if(map[a]) phNav(map[a], '', true);
      };
    });
  };

  R['love_set'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '恋爱纪念日设置';
    const lk = P.loveActive || 'c', lDate = (P.loveDates && P.loveDates[lk]) || '';
    const lAv1 = (P.loveAvs && P.loveAvs[lk+'_1']) || DEF_COUPLE_A_URI, lAv2 = (P.loveAvs && P.loveAvs[lk+'_2']) || DEF_ME_AV_URI;
    body.innerHTML = '<div class="phSegTabs">' + ['c','a','b'].map(k=>'<button type="button" class="phSegTab'+(lk===k?' on':'')+'" data-lk="'+k+'">'+(k==='c'?'Load':(k==='a'?'左见':'林创'))+'</button>').join('') + '</div>'
      + '<div class="phGroup" style="padding:14px;text-align:center"><div class="phCoupleAvs" style="margin:4px 0 12px"><div class="phCoupleAv" id="lsAv1" style="width:62px;height:62px;cursor:pointer"><img src="'+lAv1+'" alt=""></div><span style="color:#6ca4de;font-size:18px">♡</span><div class="phCoupleAv" id="lsAv2" style="width:62px;height:62px;cursor:pointer"><img src="'+lAv2+'" alt=""></div></div>'
      + '<div style="font-size:11px;color:#6c8eb3;margin-bottom:10px">点击左右头像可分别自定义上传</div><div style="font-size:20px;font-weight:700;color:#2e5a88">已相恋 '+calcLoveDays(lDate)+'</div></div>'
      + '<div class="phGroup"><div class="phRow" id="lsDateRow"><span>在一起的日期</span><div class="phRowR">'+(lDate||'点击设置')+' ›</div></div><div class="phRow" id="lsResetAv" style="justify-content:center;color:#4a86c8">恢复默认情头</div></div>';
    body.querySelectorAll('.phSegTab').forEach(b=>{ b.onclick = ()=>{ P.loveActive = b.dataset.lk; save(); paintPhone(); }; });
    if($('lsAv1')) $('lsAv1').onclick = ()=>{ if($('phLoveAv1Inp')){ $('phLoveAv1Inp').value=''; $('phLoveAv1Inp').click(); } };
    if($('lsAv2')) $('lsAv2').onclick = ()=>{ if($('phLoveAv2Inp')){ $('phLoveAv2Inp').value=''; $('phLoveAv2Inp').click(); } };
    if($('lsDateRow')) $('lsDateRow').onclick = async ()=>{ const r = await phInputSheet({ title:'设置恋爱纪念日', fields:[{key:'v', label:'在一起的日期（YYYY-MM-DD）', value:lDate||bjDateKey()}], okText:'保存' }); if(r){ P.loveDates[lk] = r.v.trim(); save(); paintPhone(); grpToast('纪念日已更新'); } };
    if($('lsResetAv')) $('lsResetAv').onclick = ()=>{ delete P.loveAvs[lk+'_1']; delete P.loveAvs[lk+'_2']; save(); paintPhone(); grpToast('已恢复默认情头'); };
  };

  R['ph_settings'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '设置';
    body.innerHTML = '<div class="phGroup"><div class="phRow"><span>'+PH_ICO.plane+' 飞行模式（屏蔽所有消息与来电）</span><button type="button" class="safeSw'+(P.airplane?' on':'')+'" id="psAirSw"></button></div>'
      + '<div class="phRow" id="psPinRow"><span>锁屏密码</span><div class="phRowR">'+(P.lockPin?'已开启':'未设置')+' ›</div></div>'
      + '<div class="phRow" id="psWallRow"><span>壁纸</span><div class="phRowR">锁屏 / 桌面 ›</div></div></div>'
      + '<div class="phGroup"><div class="phRow" id="psLockNow" style="justify-content:center;color:#4a86c8">立即锁屏</div></div>';
    if($('psAirSw')) $('psAirSw').onclick = ()=>{ P.airplane = !P.airplane; save(); syncPhoneBadges(); paintPhone(); grpToast(P.airplane ? '已开启飞行模式' : '已关闭飞行模式'); };
    if($('psPinRow')) $('psPinRow').onclick = async ()=>{
      const r = await phInputSheet({ title:'锁屏密码', fields:[{key:'v', label:'4 位数字密码（留空则关闭）', value:P.lockPin||'', placeholder:'例如 0520'}], okText:'保存' });
      if(!r) return;
      const clean = r.v.replace(/\D/g, '').slice(0, 4);
      if(r.v.trim() && clean.length < 4){ grpToast('请输入 4 位纯数字密码'); return; }
      P.lockPin = clean; save(); paintPhone(); grpToast(clean ? '锁屏密码已设置' : '已关闭锁屏密码');
    };
    if($('psWallRow')) $('psWallRow').onclick = ()=>phNav('ph_wallpaper', '', true);
    if($('psLockNow')) $('psLockNow').onclick = ()=>{ phHistory=[]; phNav('lock', '', false); };
  };

  R['ph_wallpaper'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '壁纸';
    body.innerHTML = '<div class="phGroup"><div class="phRow" id="psLockBg"><span>锁屏背景</span><div class="phRowR">'+(P.lockBg?'自定义':'默认蓝白小猫')+' ›</div></div>'
      + '<div class="phRow" id="psHomeBg"><span>桌面背景</span><div class="phRowR">'+(P.homeBg?'自定义':'默认水蓝奶白')+' ›</div></div></div>'
      + '<div class="phGroup"><div class="phRow" id="psResetBg" style="justify-content:center;color:#4a86c8">恢复默认壁纸</div></div>';
    if($('psLockBg')) $('psLockBg').onclick = ()=>{ if($('phLockBgInp')){ $('phLockBgInp').value=''; $('phLockBgInp').click(); } };
    if($('psHomeBg')) $('psHomeBg').onclick = ()=>{ if($('phHomeBgInp')){ $('phHomeBgInp').value=''; $('phHomeBgInp').click(); } };
    if($('psResetBg')) $('psResetBg').onclick = ()=>{ delete P.lockBg; delete P.homeBg; save(); paintPhone(); grpToast('已恢复默认壁纸'); };
  };

  R['sms'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '信息';
    const charRows = ['c','a','b'].map(k=>{
      const arr = (P.sms && P.sms[k]) || [], last = arr.length ? arr[arr.length-1].c : '暂无短信';
      return '<div class="phContact smsRow" data-k="'+k+'"><div class="phAv" style="border-radius:50%"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""></div><div class="phMeta"><div class="pn">'+esc(phNameOf(k))+'</div><div class="pl">'+esc(String(last).slice(0,26))+'</div></div></div>';
    }).join('');
    const sysRows = (P.sysSms||[]).map(s=>'<div class="phContact smsRow" data-k="'+s.id+'"><div class="phAv" style="border-radius:50%;background:#e0efff;color:#3d7bc2;font-size:13px;font-weight:700">'+s.name.slice(0,1)+'</div><div class="phMeta"><div class="pn">'+esc(s.name)+'<span class="smsSysTag">服务</span></div><div class="pl">'+esc(String((s.msgs[s.msgs.length-1]||{}).c||'').slice(0,26))+'</div></div></div>').join('');
    body.innerHTML = charRows + sysRows;
    body.querySelectorAll('.smsRow').forEach(el=>{ el.onclick = ()=>phNav('sms_chat', el.dataset.k, true); });
  };

  R['sms_chat'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '信息';
    const isSys = String(phSubKey||'').indexOf('sys_') === 0, sysObj = isSys ? (P.sysSms||[]).find(x=>x.id===phSubKey) : null;
    const dispName = isSys ? (sysObj ? sysObj.name : '通知') : phNameOf(phSubKey);
    const avHtml = isSys ? ('<span>'+dispName.slice(0,1)+'</span>') : ('<img src="'+phAvatarOf(phSubKey)+'" style="object-position:'+phAvatarPosOf(phSubKey)+'" alt="">');
    const arr = isSys ? (sysObj ? sysObj.msgs : []) : ((P.sms && P.sms[phSubKey]) || []);
    body.innerHTML = '<div class="smsHeadBar"><div class="smsHeadAv">'+avHtml+'</div><b>'+esc(dispName)+'</b></div><div style="text-align:center;font-size:10px;color:#8aa4bf;margin-bottom:10px">'+(isSys?'短信 / 彩信':'iMessage')+'</div>'
      + arr.map(m=>'<div class="smsRowBub'+(m.r==='user'?' me':'')+'"><div class="smsBub">'+esc(m.c||'')+'</div></div>').join('')
      + (isSys ? '' : '<div style="display:flex;gap:6px;margin-top:14px"><input id="smsInp" placeholder="iMessage 信息" style="flex:1;height:36px;padding:0 13px;border-radius:999px;border:1px solid #c5daf0;background:#fff;color:#1b2c40;outline:none;font-family:inherit"><button type="button" id="smsSendBtn" style="width:36px;height:36px;border-radius:50%;border:none;background:#248bf5;color:#fff;cursor:pointer;font-size:15px">↑</button></div>');
    body.scrollTop = body.scrollHeight;
    if(!isSys){
      const doSms = ()=>{
        if(P.airplane){ grpToast('已开启飞行模式'); return; }
        const si = $('smsInp'), v = si && si.value.trim(); if(!v) return;
        P.sms[phSubKey] = P.sms[phSubKey] || []; P.sms[phSubKey].push({r:'user', c:v, tm:bjTimeHM()}); save(); paintPhone();
        setTimeout(()=>{ if(P.airplane) return; P.sms[phSubKey].push({r:'assistant', c:stripMeta(offlineSay(v)), tm:bjTimeHM()}); save(); if($('mPhone').classList.contains('on') && phView==='sms_chat') paintPhone(); }, 900);
      };
      if($('smsSendBtn')) $('smsSendBtn').onclick = doSms;
      if($('smsInp')) $('smsInp').onkeydown = e=>{ if(e.key==='Enter'){ e.preventDefault(); doSms(); } };
    }
  };

  R['phone_app'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '电话';
    const tab = window._phDialTab || 'recents';
    let content = '';
    if(tab === 'recents'){
      content = P.callLogs.length ? '<div class="phGroup">' + P.callLogs.map(l=>'<div class="phRow pCallRow" data-k="'+l.k+'"><div class="phRowL"><div class="phAv" style="width:34px;height:34px;flex:0 0 34px"><img src="'+phAvatarOf(l.k)+'" style="object-position:'+phAvatarPosOf(l.k)+'" alt=""></div><div><b>'+esc(phNameOf(l.k))+'</b><div style="font-size:11px;color:#7a98b8">'+l.type+'</div></div></div><div class="phRowR">'+l.tm+'</div></div>').join('') + '</div>' : '<p class="gsTip" style="text-align:center">暂无通话记录</p>';
    }else if(tab === 'contacts'){
      content = '<div class="phGroup">' + ['c','a','b'].map(k=>'<div class="phRow pCallRow" data-k="'+k+'"><div class="phRowL"><div class="phAv" style="width:34px;height:34px;flex:0 0 34px"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""></div><span>'+esc(phNameOf(k))+'</span></div><div class="phRowR">拨打 ›</div></div>').join('') + '</div>';
    }else{
      content = '<div class="phDialDisp" id="phDialDisp">'+(window._phDialNum||'输入号码')+'</div><div class="phDialPad">' + ['1','2','3','4','5','6','7','8','9','*','0','#'].map(n=>'<button type="button" class="phDialBtn" data-n="'+n+'">'+n+'</button>').join('') + '</div><button type="button" class="phDialCallBtn" id="phDialGo"><svg viewBox="0 0 24 24" width="24" height="24" stroke="#fff" fill="none" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>';
    }
    body.innerHTML = '<div class="phSegTabs"><button type="button" class="phSegTab'+(tab==='recents'?' on':'')+'" data-t="recents">最近通话</button><button type="button" class="phSegTab'+(tab==='contacts'?' on':'')+'" data-t="contacts">通讯录</button><button type="button" class="phSegTab'+(tab==='keypad'?' on':'')+'" data-t="keypad">拨号键盘</button></div>' + content;
    body.querySelectorAll('.phSegTab').forEach(b=>{ b.onclick = ()=>{ window._phDialTab = b.dataset.t; paintPhone(); }; });
    body.querySelectorAll('.pCallRow').forEach(r=>{ r.onclick = ()=>typeof startVoiceCall==='function' && startVoiceCall(r.dataset.k, 'outgoing'); });
    body.querySelectorAll('.phDialBtn').forEach(b=>{ b.onclick = ()=>{ window._phDialNum = ((window._phDialNum||'') + b.dataset.n).slice(0, 14); if($('phDialDisp')) $('phDialDisp').textContent = window._phDialNum; }; });
    if($('phDialGo')) $('phDialGo').onclick = ()=>{ window._phDialNum = ''; if(typeof startVoiceCall==='function') startVoiceCall((CHARS[S.cur] && CHARS[S.cur].key) || 'c', 'outgoing'); };
  };

  /* ---------- 7. OS 级导航、手势与文件上传绑定 ---------- */
  let _lastBackAt = 0;
  if($('phBack')) $('phBack').onclick = ()=>{
    const now = Date.now(); if(now - _lastBackAt < 180) return; _lastBackAt = now;
    if(phHistory.length){ const prev = phHistory.pop(); phNav(prev.v, prev.k, 'back'); }
    else if(phView === 'chat') phNav('wx_chats', '', 'back');
    else phNav('home', '', 'back');
  };
  let hbStartY = null, hbSwiped = false;
  if($('phHomeBar')){
    const hb = $('phHomeBar');
    hb.onpointerdown = e=>{ hbStartY = e.clientY; hbSwiped = false; };
    hb.onpointermove = e=>{ if(hbStartY != null && (hbStartY - e.clientY) > 24 && phView === 'lock'){ hbStartY = null; hbSwiped = true; if(P.lockPin) openPinOverlay(()=>phNav('home', '', false)); else phNav('home', '', false); } };
    hb.onpointerup = ()=>{ hbStartY = null; };
    hb.onclick = ()=>{ if(hbSwiped){ hbSwiped = false; return; } if(phView === 'lock'){ if(P.lockPin) openPinOverlay(()=>phNav('home', '', false)); else phNav('home', '', false); } else if(phView === 'home') closePhone(); else { phHistory = []; phNav('home', '', false); } };
  }
  if($('phMore')) $('phMore').onclick = ()=>{ const fn = window.PH_APP_MORE[phView]; if(typeof fn === 'function') fn(); };
  if($('mPhone')) $('mPhone').onclick = e=>{ if(e.target===$('mPhone')) closePhone(); };

  if($('phFrame') && $('phBack') && !$('phFrame')._ebEdgeV3){
    $('phFrame')._ebEdgeV3 = true;
    const phFrame = $('phFrame'), phBodyEl = $('phBody'), phBackBtn = $('phBack');
    let sx = 0, sy = 0, st = 0, lastDx = 0, tracking = false, lockedHoriz = false;
    const canBack = ()=> phView !== 'lock' && phView !== 'home' && !phFrame.querySelector('.phPinOverlay, .phSheetMask');
    const clearSwipeStyle = ()=>{
      if(!phBodyEl) return;
      phBodyEl.classList.remove('swiping','swipeSnap');
      phBodyEl.style.transform = '';
      phBodyEl.style.opacity = '';
    };
    const snapBack = ()=>{
      tracking = false; lockedHoriz = false; lastDx = 0;
      if(!phBodyEl) return;
      phBodyEl.classList.remove('swiping');
      phBodyEl.classList.add('swipeSnap');
      phBodyEl.style.transform = 'translateX(0px)';
      phBodyEl.style.opacity = '1';
      setTimeout(clearSwipeStyle, 250);
    };
    phFrame.addEventListener('touchstart', e=>{
      if(e.touches.length !== 1 || !canBack()){ tracking = false; return; }
      const t = e.touches[0], relX = t.clientX - phFrame.getBoundingClientRect().left;
      if(relX >= -4 && relX <= 36){
        sx = t.clientX; sy = t.clientY; st = Date.now(); lastDx = 0;
        tracking = true; lockedHoriz = false;
      }else tracking = false;
    }, {passive:true});
    phFrame.addEventListener('touchmove', e=>{
      if(!tracking || e.touches.length !== 1) return;
      const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if(!lockedHoriz){
        if(dx < -8 || (Math.abs(dy) > 18 && Math.abs(dy) > dx)){ tracking = false; return; }
        if(dx > 10 && Math.abs(dy) < dx * 0.85){
          lockedHoriz = true;
          if(phBodyEl){ phBodyEl.classList.remove('animIn','animBack','animFade','animApp','swipeSnap'); phBodyEl.classList.add('swiping'); }
        }
      }
      if(lockedHoriz){
        if(e.cancelable) e.preventDefault();
        lastDx = Math.max(0, dx);
        if(phBodyEl){
          const w = phFrame.clientWidth || 360;
          const prog = Math.min(1, lastDx / w);
          phBodyEl.style.transform = 'translateX(' + lastDx.toFixed(1) + 'px)';
          phBodyEl.style.opacity = String((1 - prog * 0.35).toFixed(3));
        }
      }
    }, {passive:false});
    phFrame.addEventListener('touchend', ()=>{
      if(!tracking) return;
      const dt = Math.max(1, Date.now() - st), vel = lastDx / dt;
      const w = phFrame.clientWidth || 360;
      const ok = lockedHoriz && (lastDx >= w * 0.24 || (lastDx >= 36 && vel > 0.32)) && canBack();
      tracking = false; lockedHoriz = false;
      if(ok && phBodyEl){
        phBodyEl.classList.remove('swiping');
        phBodyEl.classList.add('swipeSnap');
        phBodyEl.style.transform = 'translateX(' + Math.round(w * 0.38) + 'px)';
        phBodyEl.style.opacity = '0';
        setTimeout(()=>{ clearSwipeStyle(); phBackBtn.click(); }, 165);
      }else{
        snapBack();
      }
    }, {passive:true});
    phFrame.addEventListener('touchcancel', snapBack, {passive:true});
  }

  if($('avPickCancel')) $('avPickCancel').onclick = ()=>$('mAvPick').classList.remove('on');
  if($('avPickOk')) $('avPickOk').onclick = ()=>{ if(avPickVal){ P.avatars[avPickChar] = avPickVal; save(); paintPhone(); grpToast('头像已更新'); } $('mAvPick').classList.remove('on'); };
  if($('avPickUpload')) $('avPickUpload').onclick = ()=>{ $('mAvPick').classList.remove('on'); avTarget = avPickChar; if($('phAvInp')){ $('phAvInp').value=''; $('phAvInp').click(); } };

  const bindFile = (id, maxSide, q, cb)=>{ const el = $(id); if(el) el.onchange = async ()=>{ const f = el.files && el.files[0]; if(f) try{ cb(await compressImage(f, maxSide, q), f); }catch(e){} }; };
  bindFile('phAvInp', 180, 0.72, url=>{ if(avTarget === 'me') P.meAvatar = url; else P.avatars[avTarget] = url; save(); paintPhone(); grpToast('头像已保存'); });
  bindFile('phLockBgInp', 800, 0.76, url=>{ P.lockBg = url; save(); paintPhone(); grpToast('锁屏背景已更新'); });
  bindFile('phHomeBgInp', 800, 0.76, url=>{ P.homeBg = url; save(); paintPhone(); grpToast('桌面背景已更新'); });
  bindFile('phLoveAv1Inp', 220, 0.78, url=>{ P.loveAvs[(P.loveActive||'c')+'_1'] = url; save(); paintPhone(); grpToast('左侧头像已更新'); });
  bindFile('phLoveAv2Inp', 220, 0.78, url=>{ P.loveAvs[(P.loveActive||'c')+'_2'] = url; save(); paintPhone(); grpToast('右侧头像已更新'); });

  const toggleSafe = ()=>{ S.safeHouse = !(S.safeHouse !== false); save(); syncSafeHouseUI(); grpToast(S.safeHouse ? '安全屋已开启' : '安全屋已关闭'); };
  if($('mapSafeSw')) $('mapSafeSw').onclick = toggleSafe;
  if($('soloSafeSw')) $('soloSafeSw').onclick = toggleSafe;

  /* ---------- 8. 导出公共 OS 接口 ---------- */
  window.PH_ICO = PH_ICO;
  window.PH_CONST = { DEF_MOM_COVER_URI, ME_DEFAULT_AV_SVG, MUTE_SVG, CHAR_WX_INFO };
  window.PH_STATE = {
    get view(){ return phView; },
    get subKey(){ return phSubKey; },
    get reqId(){ return phReqId; },
    set reqId(v){ phReqId = v; },
    set avTarget(v){ avTarget = v; },
    clearHist(){ phHistory = []; }
  };
  window.phNameOf = phNameOf;
  window.phAvatarOf = phAvatarOf;
  window.phAvatarPosOf = phAvatarPosOf;
  window.phNav = phNav;
  window.paintPhone = paintPhone;
  window.openPhone = openPhone;
  window.closePhone = closePhone;
  window.showMetaBanner = showMetaBanner;
  window.syncPhoneBadges = syncPhoneBadges;
  window.syncSafeHouseUI = syncSafeHouseUI;
  window.totalWxUnread = totalWxUnread;
  window.triggerLoadDoorVisit = triggerLoadDoorVisit;
  window.wxWalletChange = wxWalletChange;
  window.addSpyLog = addSpyLog;
  window.makeMsgId = makeMsgId;
  window.pickNoRepeat = pickNoRepeat;
  window.genAutoLine = genAutoLine;
  window._pushSysSms = pushSysSms;
  window.phPickSheet = phPickSheet;
  window.phInputSheet = phInputSheet;
  window.phConfirmSheet = phConfirmSheet;
  window.openPinOverlay = openPinOverlay;
  window.openAvatarPicker = openAvatarPicker;

  syncSafeHouseUI();
  syncPhoneBadges();
})();
