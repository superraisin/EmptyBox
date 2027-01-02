/* ================= 模块 4B：核心状态、角色、主对话、记忆、日程与设置中心 (core.js) ================= */

/* ---------- 1. 角色设定与基础常量 ---------- */
const _T = window.EB_TEXTS || {};
const _TC = _T.chars || {};
const CHARS = [
  {
    key:'c', name:'L', en:'Load', disp:'Load', color:'#683eff', bg:['#0c0a18','#15102c'],
    base:'closed',
    outfits:[['suit','校服1'],['tee','黑T'],['think','校服2'],['ap','围裙'],['diy_1','猫脸毛衣'],['diy_2','猫耳女仆'],['diy_3','黑衬衫'],['diy_4','黑马甲蓝领带'],['diy_5','围巾毛衣'],['diy_6','蓝衬衫黑马甲'],['diy_7','无袖黑高领'],['diy_8','酒红衬衫'],['diy_9','灰衬衫蓝领带'],['diy_10','白运动外套'],['diy_11','星星黑西装'],['diy_12','星星蓝外套'],['diy_13','酒红敞领衬衫'],['diy_14','深蓝敞领衬衫'],['diy_15','黑马甲紫领带'],['diy_16','酒红黑马甲'],['diy_17','蓝衬衫白马甲'],['diy_18','黑衬衫开襟'],['bare','裸上身']],
    emos:['normal','smile','flat','closed','blush','blush_smile','shy','strong_blush'],
    persona: (_TC.c && _TC.c.persona) || '',
    get greet(){ return ebTpl((_TC.c && _TC.c.greet) || ''); },
    get wxGreet(){ return ebTpl((_TC.c && _TC.c.wxGreet) || ''); }
  },
  {
    key:'a', name:'左见', en:'Saken', color:'#be2121', bg:['#170a10','#2a0d14'],
    base:'smile', soft:'soft',
    outfits:[['suit','校服'],['pj','狗狗睡衣'],['jk','夹克']],
    emos:['normal','smile','grin','laugh','closed','closed_laugh','cold','serious','talk','blush','blush_smile','shy','soft'],
    persona: (_TC.a && _TC.a.persona) || '',
    get greet(){ return ebTpl((_TC.a && _TC.a.greet) || ''); },
    get wxGreet(){ return ebTpl((_TC.a && _TC.a.wxGreet) || ''); }
  },
  {
    key:'b', name:'林创', en:'Rinso', color:'#a2c9f4', bg:['#0b1119','#0e1a2a'],
    base:'smile', soft:'gaze',
    outfits:[['suit','校服'],['casual','便服']],
    emos:['normal','smile','blank','blush','shy','worry','think','gaze','close'],
    persona: (_TC.b && _TC.b.persona) || '',
    get greet(){ return ebTpl((_TC.b && _TC.b.greet) || ''); },
    get wxGreet(){ return ebTpl((_TC.b && _TC.b.wxGreet) || ''); }
  }
];

const LORE_SUPPLEMENT = {
  c: (_TC.c && _TC.c.lore) || '',
  a: (_TC.a && _TC.a.lore) || '',
  b: (_TC.b && _TC.b.lore) || ''
};

const $ = id => document.getElementById(id);
const fig = $('fig'), textEl = $('text'), optsEl = $('opts'), inp = $('inp');

/* ---------- 2. 资源字典（立绘 / 场景 / 物件 / CG） ---------- */
const SRC = { cainiao: 'cainiao.jpg' };
document.querySelectorAll('#preload img').forEach(i=>{ SRC[i.dataset.k] = i.getAttribute('data-src') || i.getAttribute('src'); });
setTimeout(()=>{ try{ const im = new Image(); im.src = SRC['c_bare'] || 'sprites/c_bare.PNG'; if(im.decode) im.decode().catch(()=>{}); }catch(e){} }, 1200);

const ALIAS = {serious:'cold',shy:'blush',closed_laugh:'laugh',soft:'smile',blank:'normal',worry:'normal',gaze:'normal',close:'closed',flat:'normal',strong_blush:'blush',think:'normal',blush_smile:'blush',grin:'smile',laugh:'smile'};
const AP_MAP = {normal:'c_ap_blush_smile',smile:'c_ap_smile',laugh:'c_ap_smile',think:'c_ap_normal',blush:'c_ap_blush_smile',blush_smile:'c_ap_blush_smile',strong_blush:'c_ap_blush_smile',shy:'c_ap_blush_smile',soft:'c_ap_smile',flat:'c_ap_flat',closed:'c_ap_flat',cold:'c_ap_flat',serious:'c_ap_flat',blank:'c_ap_flat',gaze:'c_ap_normal'};
const isDiy = k => typeof k === 'string' && k.indexOf('diy_') === 0;

function pickSrc(ci, emo){
  const ch = CHARS[ci], rawO = ch.outfit || 'suit', o = ((window.grpOn || window.duoOn) && ch.key === 'c' && rawO === 'bare') ? 'suit' : rawO, P = k => ch.key + '_' + k;
  if(o === 'bare' && ch.key === 'c'){
    for(const k of ['c_bare_'+emo, 'c_bare_'+(ALIAS[emo]||'smile'), 'c_bare']){ if(SRC[k]) return SRC[k]; }
    return 'sprites/c_bare.PNG';
  }
  if(isDiy(o) && ch.key === 'c'){
    for(const k of ['c_tee_nb_'+emo, 'c_tee_nb_'+(ALIAS[emo]||'smile'), 'c_tee_nb', 'c_tee']){ if(SRC[k]) return SRC[k]; }
    return SRC['c_tee'] || '';
  }
  let res = '';
  if(o === 'ap' && AP_MAP[emo] && SRC[AP_MAP[emo]]) res = SRC[AP_MAP[emo]];
  else{
    const list = [];
    if(o !== 'suit') list.push(P(o+'_'+emo), P(o+'_'+(ALIAS[emo]||'smile')), P(o+'_normal'), P(o));
    list.push(P(emo), P(ALIAS[emo]), P(ch.base));
    for(const k of list){ if(k && SRC[k]){ res = SRC[k]; break; } }
  }
  if(!res || res.indexOf(ch.key+'_') < 0) res = SRC[P(ch.base)] || '';
  return res;
}

const SCENE_NAMES = {'cainiao':'家楼下菜鸟驿站','bg_art':'美术教室','bg_station':'空站台','bg_stage':'地下舞台','bg_bar_room':'酒吧里','bg_train':'末班车','bg_bar_counter':'吧台','bg_street':'夜晚老街','bg_bridge':'江边大桥','bg_bardoor':'BAR 门口','a_home':'左见的房间','alley_side':'酒吧后巷','alley_deep':'酒吧小巷·深处','a_car':'左见的车','rest_1':'高级餐厅·门厅','rest_2':'高级餐厅·窗边','arcade':'游乐场·游戏厅','mall_1':'商场·长椅','mall_2':'商场·中庭','mall_3':'商场·入口','mall_4':'商场·休息区','mall_cafe':'商场·咖啡外摆','snow_mtn':'雪山','sky_1':'天空·阴云','sky_2':'天空·阴雨','sky_3':'天空·晴','lib_1':'图书馆·阅览区','lib_2':'图书馆·书架间','lib_3':'图书馆·自习桌','lib_4':'图书馆·窗边','lib_5':'图书馆·走廊','lib_6':'图书馆·角落','lib_7':'图书馆·夜','l_room':'L的房间','l_room_night':'L的房间·夜','l_kitchen':'L的厨房','l_window_day':'L的窗外','l_window_rain':'L的窗外·雨','l_window_snow':'L的窗外·雪','l_desk':'L的书桌','l_desk_night':'L的书桌·夜','l_sofa':'L的沙发','l_sofa_dusk':'L的沙发·夕阳','l_sofa_night':'L的沙发·夜','p_room':'我的房间','p_room_night':'我的房间·夜','p_wardrobe':'我的衣柜','p_hall':'我家玄关','p_entry':'家门内·鞋柜','p_gate_day':'家门口','p_gate_night':'家门口·夜','p_gate_dusk':'家门口·黄昏','p_kitchen':'我家厨房','p_living':'我家客厅','p_dining':'我家餐厅','p_living_night':'我家客厅·夜','p_study':'我的书桌','sak_1':'樱花街道','sak_2':'樱花街道·另一头','sch_corridor':'学校走廊','sch_corridor_night':'学校走廊·傍晚','sch_corridor_art':'艺术楼走廊','sch_class_day':'教室·白天','sch_class_dusk':'教室·夕阳','sch_class_empty':'教室·空','sch_stage':'礼堂舞台','sch_club':'社团室门口','sch_artroom':'画室','sch_music':'音乐教室','sch_music_piano':'音乐教室·钢琴','sch_music_side':'音乐教室·另一侧','sch_cook':'家政教室','sch_gym':'体育馆','sch_road':'林荫道','sch_road_grey':'林荫道·阴','sch_oldpath':'旧校舍小路','sch_cafe_window':'咖啡馆·窗边','sch_cafe_counter':'咖啡馆·吧台','sch_arcade':'校内连廊','sch_hall_green':'走廊·绿植','sch_street_in':'校内街景','road_home_sunset':'放学路·夕阳','road_home_day':'放学路·白天','road_home_dusk':'放学路·黄昏','sch_gate':'校门口','sch_gate_side':'校门口·另一侧','sch_roof':'学校天台','sch_roof_night':'学校天台·夜','sch_roof_bench':'天台·长椅','sch_roof_door':'天台入口','sch_roof_door_night':'天台入口·夜'};
const ITEM_NAMES = {'it_bracelet':'林创编的手链','it_burger':'左见请的饭','it_doodle_ghost':'林创画的“担心”','it_earring_gift':'送给 L 的耳坠','it_earring_shop':'觉得适合 L 的耳钉','it_frog':'左见折的纸青蛙','it_handkerchief':'递过来的手帕','it_homework':'女主的作业本','it_note_l':'L 的小纸条','it_pancake':'L 做的饭','it_paper':'普通的作业纸','it_photo_l':'L 的照片','it_pills':'左见的失眠药','it_ring_l':'L 给的戒指','it_ticket_vip':'酒吧入场券'};
const CG_NAMES = {'cg_a_first':'第一次见面','cg_a_first2':'第一次见面·另一瞬','cg_a_first3':'第一次见面·近景','cg_a_catch':'接住她','cg_a_catch2':'接住她·被她夸了','cg_a_hands_talk':'十指交握·说话','cg_a_hands_talk2':'十指交握·另一张','cg_a_soup':'捧着一碗汤','cg_a_sakura':'樱花与鸽子','cg_a_sakura2':'樱花与鸽子·另一张','cg_a_egg':'打蛋打到脸上','cg_a_milk':'牛奶加多少','cg_a_salt':'糖和盐分不清','cg_a_add':'硬着头皮加进去','cg_a_burnt':'全烤糊了','cg_a_taste_bad':'尝了一口·难吃','cg_a_accept':'勉强接受','cg_a_feed_lc':'抢着喂饭','cg_a_feed_lc2':'抢着喂饭·另一张','cg_a_flowers':'躺在花丛里','cg_l_confess1':'月下·告白','cg_l_confess2':'月下·告白·另一瞬','cg_l_tissue':'递来手帕','cg_l_fade1':'发现你不爱他','cg_l_fade2':'视线移开','cg_l_fade3':'声音变轻','cg_l_fade4':'开始透明','cg_l_fade5':'几乎看不见','cg_l_fade6':'消失了','cg_l_cat1':'梦里的猫耳','cg_l_cat2':'梦里的猫耳·另一张','cg_l_guard1':'挡在你前面','cg_l_guard2':'篮球被打穿','cg_l_beside1':'枕边睡着','cg_l_beside2':'枕边睡着·另一张','cg_l_speech1':'讲台上演讲','cg_l_speech2':'讲台上演讲·另一张','cg_l_class1':'教室里','cg_l_class2':'教室里·另一张','cg_l_mydesk':'坐在同桌的位置','cg_b_wall':'翻墙跳下来','cg_b_guitar':'弹吉他的主唱','cg_b_piano1':'钢琴室·按住心口','cg_b_piano2':'钢琴室·别过来','cg_b_piano3':'钢琴室·脸红了','cg_b_piano4':'钢琴室·撑不住','cg_b_piano5':'钢琴室·趴在琴上睡着','cg_b_ski':'滑雪','cg_b_band1':'酒吧乐团·举杯','cg_b_band2':'酒吧乐团·笑出声','cg_b_band3':'酒吧乐团·靠在肩上','cg_b_eat1':'吃了一口·眼睛亮了','cg_b_eat2':'嚼了嚼·面无表情','cg_b_eat3':'嚼着·抬眼看你','cg_b_eat4':'闭上眼咽下去','cg_b_eat5':'脸色灰了','cg_b_eat6':'天塌了·真的很难吃','cg_b_snow1':'倒在雪地里','cg_b_snow2':'雪地里·说话','cg_b_snow3':'雪地里·闭上眼','cg_b_snow4':'雪地里·另一张'};

/* ---------- 3. 存档、配置、API 路由与 IndexedDB 防爆档 ---------- */
const DEF = ()=>({love:100, mood:0, anger:0, outfit:'suit', zoom:1, msgs:[]});
let S = { cur:0, data:{}, calendar:{}, _desireV1:1 };
try{ const raw = JSON.parse(localStorage.getItem('eb_state')||'null'); if(raw) S = raw; }catch(e){}
const _needDesireReset = !S._desireV1;
CHARS.forEach((c,i)=>{
  if(!S.data[i]) S.data[i] = DEF();
  else if(_needDesireReset) S.data[i].mood = 0;
  if(S.data[i].scene === undefined) S.data[i].scene = ({a:'bg_street',b:'sak_1',c:'l_sofa'})[c.key] || '';
});
if(_needDesireReset){ S._desireV1 = 1; try{ localStorage.setItem('eb_state', JSON.stringify(S)); }catch(e){} }
if(typeof S.cur !== 'number') S.cur = 0;
if(!S.calendar || typeof S.calendar !== 'object') S.calendar = {};

let CFG = Object.assign({
  herName:'', gameName:'', herBirthday:'', userPersona:'',
  base:'', model:'', key:'', temp:0.85, histN:20, maxTokens:200000, memSumPrompt:'',
  figScale:100, autoApiMode:'balanced',
  phApiMode:'follow', phApiBase:'', phApiKey:'', phApiModel:'',
  memApiMode:'follow', memApiBase:'', memApiKey:'', memApiModel:'',
  gmApiMode:'follow', gmApiBase:'', gmApiKey:'', gmApiModel:'',
  touchApiMode:'follow', touchApiBase:'', touchApiKey:'', touchApiModel:'',
  fishBase:'https://api.fish.audio/v1/tts', fishKey:'', fishVc:'', fishVa:'', fishVb:'',
  theme:'ice', autoCharTheme:false, newSpaceMode:false, immersionMode:false, rtTouchSingle:false, rtPhoneAll:false, fontSize:'md', actPov:'he', inStyle:'auto'
}, (()=>{ try{ return JSON.parse(localStorage.getItem('eb_cfg')||'{}'); }catch(e){ return {}; } })());

function ebApiEndpoint(base){
  let b = String(base||'').trim().replace(/\/+$/, '');
  if(!b) return '';
  if(/\/chat\/completions$/i.test(b)) return b;
  return /\/v1$/i.test(b) ? (b + '/chat/completions') : (b + '/v1/chat/completions');
}
function ebModelsEndpoint(base){
  let b = String(base||'').trim().replace(/\/+$/, '').replace(/\/chat\/completions$/i, '');
  if(!b) return '';
  return /\/v1$/i.test(b) ? (b + '/models') : (b + '/v1/models');
}
function _pickSubApi(mode, base, key, model){
  if(mode === 'custom' && base && key) return { enabled:true, base:ebApiEndpoint(base), key, model:model || CFG.model };
  const ok = !!(CFG.base && CFG.key);
  return { enabled:ok, base:ebApiEndpoint(CFG.base), key:CFG.key, model:CFG.model };
}
const getPhoneApi = ()=> _pickSubApi(CFG.phApiMode || 'follow', CFG.phApiBase, CFG.phApiKey, CFG.phApiModel);
const getMemApi   = ()=> _pickSubApi(CFG.memApiMode || 'follow', CFG.memApiBase, CFG.memApiKey, CFG.memApiModel);
const getGameApi  = ()=> _pickSubApi(CFG.gmApiMode || 'follow', CFG.gmApiBase, CFG.gmApiKey, CFG.gmApiModel);
const getTouchApi = ()=> _pickSubApi(CFG.touchApiMode || 'follow', CFG.touchApiBase, CFG.touchApiKey, CFG.touchApiModel);
const ebMaxTok    = minTok => Math.max(minTok || 0, Math.min(200000, parseInt(CFG.maxTokens, 10) || 200000));
const isLoadOmni  = ()=> CFG.loadOmniscient !== false;
const RT_KEYS = ['touch','outfit','map','intimate','group','wx_daily','wx_shop','wx_jealous','memo_sum','cal_ai'];
if(!CFG.rtFlags || typeof CFG.rtFlags !== 'object'){
  const defOn = !(CFG.autoApiMode === 'preset' || CFG.autoApiMode === 'off');
  CFG.rtFlags = {};
  RT_KEYS.forEach(k=>{ CFG.rtFlags[k] = defOn; });
}
window._ebRtV2 = true;
window.ebShouldRt = function(kind){
  if(window.ebCreatorOn) return true;
  const f = CFG.rtFlags || {};
  if(kind === 'touch_single') return f.touch !== false;
  if(kind === 'intimate_open') return f.intimate !== false;
  if(kind === 'phone_event') return f.wx_daily !== false || f.wx_shop !== false || f.wx_jealous !== false;
  return f[kind] !== false;
};

const ebIdb = (function(){
  const DB_NAME = 'EmptyBox_AssetDB', STORE = 'imgs';
  let dbP = null, disabled = false, hydrated = false;
  const savedKeys = new Set();
  function hashKey(str){
    let h = 2166136261, step = str.length > 8192 ? Math.floor(str.length / 4096) : 1;
    for(let i=0; i<str.length; i+=step){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'img_' + str.length + '_' + (h >>> 0).toString(36);
  }
  function open(){
    if(disabled || typeof indexedDB === 'undefined') return Promise.resolve(null);
    if(dbP) return dbP;
    dbP = new Promise(resolve=>{
      try{
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = ev=>{ if(!ev.target.result.objectStoreNames.contains(STORE)) ev.target.result.createObjectStore(STORE); };
        req.onsuccess = ev=>resolve(ev.target.result);
        req.onerror = ()=>{ disabled = true; resolve(null); };
      }catch(e){ disabled = true; resolve(null); }
    });
    return dbP;
  }
  function put(k, v){
    savedKeys.add(k);
    return open().then(db=> !db ? false : new Promise(r=>{
      try{ const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(v, k); tx.oncomplete = ()=>r(true); tx.onerror = ()=>r(false); }catch(e){ r(false); }
    }));
  }
  function get(k){
    return open().then(db=> !db ? null : new Promise(r=>{
      try{ const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(k); req.onsuccess = ()=>r(req.result||null); req.onerror = ()=>r(null); }catch(e){ r(null); }
    }));
  }
  function clearAll(){
    savedKeys.clear();
    return open().then(db=> !db ? null : new Promise(r=>{ try{ const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).clear(); tx.oncomplete = ()=>r(); tx.onerror = ()=>r(); }catch(e){ r(); } }));
  }
  function replacer(k, v){
    if(!disabled && typeof v === 'string' && v.length > 256 && v.indexOf('data:image/') === 0){
      const ik = hashKey(v); if(!savedKeys.has(ik)) put(ik, v); return 'idb://' + ik;
    }
    return v;
  }
  async function hydrateState(root){
    const db = await open();
    if(!db || !root || typeof root !== 'object'){ hydrated = true; return; }
    let restored = 0; const tasks = [], seen = new Set();
    (function walk(obj){
      if(!obj || typeof obj !== 'object' || seen.has(obj)) return;
      seen.add(obj);
      const keys = Array.isArray(obj) ? obj.map((_,i)=>i) : Object.keys(obj);
      keys.forEach(k=>{
        const v = obj[k];
        if(typeof v === 'string' && v.indexOf('idb://') === 0){
          const ik = v.slice(6);
          tasks.push(get(ik).then(res=>{ if(res){ obj[k] = res; savedKeys.add(ik); restored++; } else if(!Array.isArray(obj)) delete obj[k]; else obj[k] = ''; }));
        }else if(v && typeof v === 'object') walk(v);
      });
    })(root);
    if(tasks.length) await Promise.all(tasks);
    if(root.phone && Array.isArray(root.phone.stickers)) root.phone.stickers = root.phone.stickers.filter(Boolean);
    hydrated = true;
    if(restored > 0){
      try{ if(typeof render === 'function' && !window.grpOn) render(); if($('mPhone') && $('mPhone').classList.contains('on') && typeof paintPhone === 'function') paintPhone(); }catch(e){}
    }
  }
  async function pruneOrphans(root){
    if(!hydrated || disabled) return;
    const db = await open(); if(!db) return;
    const active = new Set(), seen = new Set();
    (function collect(obj){
      if(!obj || typeof obj !== 'object' || seen.has(obj)) return;
      seen.add(obj);
      (Array.isArray(obj) ? obj : Object.values(obj)).forEach(v=>{
        if(typeof v === 'string'){ if(v.indexOf('idb://')===0) active.add(v.slice(6)); else if(v.length>256 && v.indexOf('data:image/')===0) active.add(hashKey(v)); }
        else if(v && typeof v === 'object') collect(v);
      });
    })(root);
    try{
      const tx = db.transaction(STORE, 'readwrite'), st = tx.objectStore(STORE);
      st.getAllKeys().onsuccess = ev=>{ (ev.target.result || []).forEach(k=>{ if(!active.has(k)){ st.delete(k); savedKeys.delete(k); } }); };
    }catch(e){}
  }
  return { replacer, hydrateState, pruneOrphans, clearAll };
})();

function save(){ try{ localStorage.setItem('eb_state', JSON.stringify(S, ebIdb.replacer)); }catch(e){} }
function saveCfg(){ localStorage.setItem('eb_cfg', JSON.stringify(CFG)); }

/* ---------- 4. Load 专属喜好、服装描述与北京时间 ---------- */
const FAV_POOLS = {
  book:['《查拉图斯特拉如是说》','《傲慢与偏见》','《局外人》','《各自的朝圣路》','《瓦尔登湖》'],
  animal:['猫','狗','兔子','蛇','狐狸','乌鸦','天鹅'],
  food:['奶油可丽饼','草莓奶昔','布丁','咖喱饭','黑巧克力','冰可可','叉烧包','意大利面'],
  fruit:['苹果','葡萄','桃子','草莓','芒果','樱桃'],
  hobby:['国际象棋','围棋','数独','魔方','拼图','编织'],
  sport:['羽毛球','网球','高尔夫','台球','篮球','乒乓球','滑冰','射箭'],
  weather:['晴天','阴天','雨天','下雪'],
  weak:['处理人际关系','唱歌','写字','画画','没有不擅长的事情'],
  wish:['来到你的身边','成为真实的人','永远和你在一起','和你结婚']
};
const FAV_LABEL = { book:'最喜欢的书', animal:'最喜欢的动物', food:'最喜欢的食物', fruit:'最喜欢的水果', hobby:'无聊时会做的事', sport:'最喜欢的运动', weather:'最喜欢的天气', weak:'最不擅长的事', wish:'你的愿望' };

function favOf(i){
  const d = S.data[i]; if(!d) return {};
  if(!d.fav || typeof d.fav !== 'object' || d.favv !== 2){
    d.fav = {}; for(const k in FAV_POOLS){ const a = FAV_POOLS[k]; d.fav[k] = a[Math.floor(Math.random()*a.length)]; }
    d.favv = 2; save();
  }
  const out = Object.assign({}, d.fav);
  if(d.favCustom) for(const k in d.favCustom){ if(String(d.favCustom[k]||'').trim()) out[k] = String(d.favCustom[k]).trim(); }
  return out;
}
function favText(i){ const f = favOf(i); return Object.keys(FAV_LABEL).filter(k=>f[k]).map(k=>'- '+FAV_LABEL[k]+'：'+f[k]).join('\n'); }
function userMsgs(i){ const d = S.data[i]; return (d && d.msgs) ? d.msgs.filter(m=>m.r==='user') : []; }

function bjDateTimeStr(){
  try{
    const p = {};
    new Intl.DateTimeFormat('zh-CN', { timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false })
      .formatToParts(new Date()).forEach(x=>{ p[x.type] = x.value; });
    return p.year+'-'+p.month+'-'+p.day+' '+p.hour+':'+p.minute+':'+p.second;
  }catch(e){ return new Date().toISOString().replace('T',' ').slice(0,19); }
}
const bjDateKey = ()=> bjDateTimeStr().slice(0, 10);
const bjTimeHM  = ()=> bjDateTimeStr().slice(11, 16);
function getBeijingTime(){
  try{
    const p = {};
    new Intl.DateTimeFormat('zh-CN', { timeZone:'Asia/Shanghai', year:'numeric', month:'2-digit', day:'2-digit', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false })
      .formatToParts(new Date()).forEach(x=>{ p[x.type] = x.value; });
    const h = parseInt(p.hour, 10) || 0;
    const period = h<5?'凌晨':h<8?'清晨':h<12?'上午':h<14?'中午':h<18?'下午':h<20?'傍晚':h<23?'晚上':'深夜';
    return { str:p.year+'年'+p.month+'月'+p.day+'日 '+p.weekday+' '+p.hour+':'+p.minute+'（'+period+'）', hour:h, period };
  }catch(e){ const n = new Date(); return { str:n.toLocaleString('zh-CN'), hour:n.getHours(), period:'' }; }
}
function timePromptOf(lastAt, chKey){
  const bj = getBeijingTime();
  const mins = lastAt ? Math.floor(Math.max(0, Date.now() - lastAt) / 60000) : 0;
  let absStr = (!lastAt || mins < (chKey==='c'?15:45)) ? '你们刚才一直在连续聊天。' : ('距离她上次开口过了约 ' + (mins < 60 ? (mins+' 分钟') : (Math.floor(mins/60)+' 小时')) + '。');
  return '【背景时间参考（严禁每句报时、严禁像客服一样每轮催睡/催吃饭，仅在聊到或隔了很久时顺嘴提一句）】北京时间 ' + bj.str + '。' + absStr;
}
function loadBdayOf(){
  const d = S.data[0]; if(!d) return '';
  if(!d.loadBirthday){ d.loadBirthday = bjDateTimeStr(); save(); }
  return d.loadBirthday;
}

const OUTFIT_DESC = {
  c:{ suit:'黑色红边立领校服', tee:'简约黑色短袖T恤', think:'托腮思考态校服', ap:'黑T外罩白色荷叶边围裙', bare:'裸上身露锁骨与腹肌', diy_1:'猫脸针织毛衣', diy_2:'猫耳蕾丝女仆装', diy_3:'经典黑衬衫', diy_4:'黑马甲蓝领带', diy_5:'围巾毛衣', diy_6:'蓝衬衫黑马甲', diy_7:'无袖黑高领', diy_8:'酒红衬衫', diy_9:'灰衬衫蓝领带', diy_10:'白运动外套', diy_11:'星星黑西装', diy_12:'星星蓝外套', diy_13:'酒红敞领衬衫', diy_14:'深蓝敞领衬衫', diy_15:'黑马甲紫领带', diy_16:'酒红黑马甲', diy_17:'蓝衬衫白马甲', diy_18:'黑衬衫深V开襟' },
  a:{ suit:'黑色红边立领校服', pj:'可爱反差狗狗睡衣', jk:'帅气休闲夹克' },
  b:{ suit:'蓝白配色立领校服', casual:'竖条纹衬衫配米黄丝巾' }
};
const outfitDescOf = (ck, ok)=> (OUTFIT_DESC[ck] && OUTFIT_DESC[ck][ok]) || '';
function sceneOutfitPrompt(ci){
  const ch = CHARS[ci], d = S.data[ci] || {}; if(!ch) return '';
  const scName = (d.scene && SCENE_NAMES[d.scene]) || '未指定场景';
  const curO = d.outfit || ch.outfit || ch.outfits[0][0];
  const oPair = ch.outfits.find(x=>x[0]===curO), oName = oPair ? oPair[1] : curO, oDesc = outfitDescOf(ch.key, curO);
  let s = '\n【当前环境与穿着】场景「'+scName+'」；穿着「'+oName+'」'+(oDesc?'（'+oDesc+'）':'')+'。';
  if(d.justChangedOutfit) s += '\n【刚刚换装】她刚亲手给你换上「'+d.justChangedOutfit+'」，请自然评价一下。';
  return s;
}
function autoDress(t){
  if(S.cur !== 0 || !t) return false;
  const hit = CHARS[0].outfits.find(o=>isDiy(o[0]) && String(t).indexOf(o[1]) >= 0);
  if(!hit || CHARS[0].outfit === hit[0]) return false;
  CHARS[0].outfit = hit[0]; S.data[0].outfit = hit[0]; save(); return true;
}

/* ---------- 5. UI 渲染、主题外观、可折叠多人数值与主界面毛玻璃弹窗 ---------- */
function grpToast(txt){
  let el = $('grpToast');
  if(!el){ el = document.createElement('div'); el.id = 'grpToast'; document.body.appendChild(el); }
  el.classList.toggle('phLight', !!($('mPhone') && $('mPhone').classList.contains('on')));
  el.textContent = txt; el.classList.add('on');
  clearTimeout(el._t); el._t = setTimeout(()=>el.classList.remove('on'), 1800);
}

const escHtml = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function ebModalPrompt({ title, fields, okText }){
  return new Promise(resolve=>{
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const flds = fields || [], mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard"><div class="ebPopTitle">'+escHtml(title||'请输入')+'</div>'
      + flds.map(f=>'<div class="ebPopFld"><label>'+escHtml(f.label||'')+'</label>'
        + (f.type==='textarea' ? '<textarea data-k="'+escHtml(f.key)+'" placeholder="'+escHtml(f.placeholder||'')+'">'+escHtml(f.value||'')+'</textarea>'
          : '<input data-k="'+escHtml(f.key)+'" type="'+(f.type||'text')+'" value="'+escHtml(f.value||'')+'" placeholder="'+escHtml(f.placeholder||'')+'">')
        + '</div>').join('')
      + '<div class="ebPopBtns"><button type="button" class="ebPopBtn" data-c="1">取消</button><button type="button" class="ebPopBtn pri" data-ok="1">'+escHtml(okText||'确定')+'</button></div></div>';
    document.body.appendChild(mask);
    const done = v => { if(mask.classList.contains('closing')) return; mask.classList.add('closing'); setTimeout(()=>{ mask.remove(); resolve(v); }, 185); };
    mask.querySelector('[data-c]').onclick = ()=>done(null);
    mask.querySelector('[data-ok]').onclick = ()=>{ const out = {}; flds.forEach(f=>{ const el = mask.querySelector('[data-k="'+f.key+'"]'); out[f.key] = el ? el.value : ''; }); done(out); };
    const first = mask.querySelector('input,textarea'); if(first) setTimeout(()=>first.focus(), 60);
  });
}
function ebModalConfirm({ title, msg, danger, okText }){
  return new Promise(resolve=>{
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard"><div class="ebPopTitle">'+escHtml(title||'请确认')+'</div>'
      + (msg ? '<div class="ebPopMsg">'+escHtml(msg)+'</div>' : '')
      + '<div class="ebPopBtns"><button type="button" class="ebPopBtn" data-c="1">取消</button><button type="button" class="ebPopBtn '+(danger?'danger':'pri')+'" data-ok="1">'+escHtml(okText||'确定')+'</button></div></div>';
    document.body.appendChild(mask);
    const done = v => { if(mask.classList.contains('closing')) return; mask.classList.add('closing'); setTimeout(()=>{ mask.remove(); resolve(v); }, 185); };
    mask.querySelector('[data-c]').onclick = ()=>done(false);
    mask.querySelector('[data-ok]').onclick = ()=>done(true);
  });
}

function figScaleFactor(){ return Math.max(0.7, Math.min(1.35, (parseFloat(CFG.figScale)||100) / 100)); }
function applyFigScale(val){
  const pct = Math.max(70, Math.min(135, parseInt(val != null ? val : (CFG.figScale || 100), 10) || 100));
  document.documentElement.style.setProperty('--fig-scale', (pct / 100).toFixed(3));
  if(window.grpOn && typeof grpSpot === 'function') grpSpot(window.grpCur);
  else if(window.duoOn && typeof window.duoRefreshSprites === 'function') window.duoRefreshSprites();
}
function applyAppearance(){
  let thm = CFG.theme || 'ice';
  if(CFG.autoCharTheme){ const ck = (CHARS[S.cur] && CHARS[S.cur].key) || 'c'; thm = ck==='c' ? 'load' : (ck==='a' ? 'saken' : 'rinso'); }
  document.documentElement.setAttribute('data-theme', thm);
  document.documentElement.setAttribute('data-fsz', CFG.fontSize || 'md');
  document.documentElement.setAttribute('data-instyle', CFG.inStyle || 'auto');
  applyFigScale(CFG.figScale || 100);
}
function applyTheme(){
  const c = CHARS[S.cur];
  document.documentElement.style.setProperty('--acc', c.color);
  document.documentElement.style.setProperty('--bg1', c.bg[0]);
  document.documentElement.style.setProperty('--bg2', c.bg[1]);
  $('nameTx').textContent = c.disp || c.name;
  if(CFG.autoCharTheme) applyAppearance();
}
function applyBg(){
  const d = S.data[S.cur], src = d.scene ? SRC[d.scene] : '', bi = $('bgimg'), sh = $('bgshade');
  if(src){ bi.style.backgroundImage = 'url("'+src+'")'; bi.classList.add('on'); sh.classList.add('on'); $('glow').style.opacity = '.22'; }
  else { bi.classList.remove('on'); sh.classList.remove('on'); $('glow').style.opacity = '.5'; }
  updateLocPill();
}
function applyZoom(z){ fig.parentElement.classList.remove('z1','z2','z3'); fig.parentElement.classList.add('z'+Math.max(1,Math.min(3,z||1))); }
function syncCloth(){ const el = $('figCloth'); if(el) el.removeAttribute('style'); }
function applyCloth(ci, emo){
  const el = $('figCloth'); if(!el) return;
  const _ci = (typeof ci === 'number') ? ci : (window.grpOn ? 0 : S.cur);
  const ch = CHARS[_ci] || {}, o = ch.outfit || '';
  const curEmo = emo || (S.data[_ci] && S.data[_ci].lastEmo) || ch.base || 'normal';
  if(ch.key === 'c' && o === 'bare' && !window.grpOn && !window.duoOn && !SRC['c_bare_'+curEmo]){
    let headSrc = '';
    for(const k of ['c_tee_nb_'+curEmo, 'c_tee_nb_'+(ALIAS[curEmo]||'smile'), 'c_'+curEmo, 'c_tee_nb']){
      if(SRC[k]){ headSrc = SRC[k]; break; }
    }
    if(headSrc){
      if(el.getAttribute('src') !== headSrc) el.src = headSrc;
      syncCloth();
      el.classList.add('on', 'bareHead');
      if(fig) fig.classList.add('bareBody');
    }
  }else{
    el.classList.remove('bareHead');
    if(fig) fig.classList.remove('bareBody');
    const src = (ch.key === 'c' && isDiy(o)) ? (SRC['c_'+o] || ('sprites/c_'+o+'.webp')) : '';
    if(src){ if(el.getAttribute('src') !== src) el.src = src; syncCloth(); el.classList.add('on'); }
    else { el.classList.remove('on'); el.removeAttribute('src'); }
  }
  if(window.grpOn && typeof grpLayout === 'function'){ grpLayout(); if(typeof grpSpot === 'function') grpSpot(window.grpCur); }
  else if(window.duoOn && typeof window.duoRefreshSprites === 'function' && !window._inDuoRefresh){ window._inDuoRefresh = true; window.duoRefreshSprites(); window._inDuoRefresh = false; }
}
function showFig(emo, instant){
  const _ci = window.grpOn ? 0 : S.cur;
  const useEmo = emo || 'normal';
  applyZoom(S.data[_ci].zoom || 1); applyCloth(_ci, useEmo);
  let src = pickSrc(_ci, useEmo);
  if(/c_diy_/.test(String(src||''))) src = SRC['c_tee_nb_'+useEmo] || SRC['c_tee_nb'] || SRC['c_tee'] || '';
  if(!src) return;
  if(fig.getAttribute('src') === src){ fig.classList.add('on'); return; }
  if(instant) fig.classList.remove('on');
  fig.src = src;
  fig.onload = ()=>{ fig.classList.add('on'); applyCloth(_ci, useEmo); };
  requestAnimationFrame(()=>{ if(fig.complete) fig.classList.add('on'); });
}
function triggerSoloFigEnter(){
  if(typeof window.playFigEnter === 'function'){
    window.playFigEnter(fig, 0);
    if($('figCloth') && $('figCloth').classList.contains('on')) window.playFigEnter($('figCloth'), 0);
  }
}

function updHud(){
  const hudEl = $('hud'); if(!hudEl) return;
  let idxs = [S.cur];
  if(window.grpOn) idxs = [0, 1, 2];
  else if(window.duoOn){
    if(Array.isArray(window.duoMembers) && window.duoMembers.length >= 2) idxs = window.duoMembers.slice();
    else if(window.duoOtherIdx >= 0) idxs = [S.cur, window.duoOtherIdx];
  }
  if(idxs.length <= 1){
    if(!hudEl.querySelector('#vLove') || hudEl.textContent.indexOf('情欲') < 0){
      hudEl.innerHTML = '<div class="bar"><b><span>好感<em class="enTag">AFF</em></span><span id="vLove">0</span></b><i><s id="bLove" style="width:0%"></s></i></div>'
        + '<div class="bar"><b><span>情欲<em class="enTag">DESIRE</em></span><span id="vMood">0</span></b><i><s id="bMood" style="width:0%"></s></i></div>'
        + '<div class="bar"><b><span>失控<em class="enTag">LOSS</em></span><span id="vAnger">0</span></b><i><s id="bAnger" style="width:0%"></s></i></div>';
    }
    const d = S.data[S.cur], lv = Math.max(-100, Math.min(100, d.love|0)), isNeg = lv < 0;
    const des = Math.max(0, Math.min(100, d.mood|0)), los = Math.max(0, Math.min(100, d.anger|0));
    $('vLove').textContent = lv; $('vLove').classList.toggle('neg', isNeg); $('bLove').classList.toggle('neg', isNeg);
    $('bLove').style.width = Math.min(100, Math.abs(lv)) + '%';
    $('vMood').textContent = des; $('bMood').style.width = des + '%';
    $('vAnger').textContent = los; $('bAnger').style.width = los + '%';
    hudEl.classList.toggle('alertHot', los >= 30 || isNeg);
    return;
  }
  hudEl.innerHTML = idxs.map(ci=>{
    const ch = CHARS[ci], d = S.data[ci] || {}, lv = Math.max(-100, Math.min(100, d.love|0)), md = Math.max(0, Math.min(100, d.mood|0)), ag = Math.max(0, Math.min(100, d.anger|0));
    return '<div class="hudCharBlk"><div class="hudCharNm"><span class="hudCharDot" style="background:'+(ch.color||'#b68eff')+'"></span>'+(ch.disp||ch.name)+'</div>'
      + '<div class="bar"><b><span>好感</span><span>'+lv+'</span></b><i><s style="width:'+Math.min(100,Math.abs(lv))+'%;background:linear-gradient(90deg,rgba(246,168,204,.55),rgba(255,214,234,.92))"></s></i></div>'
      + '<div class="bar"><b><span>情欲</span><span>'+md+'</span></b><i><s style="width:'+md+'%;background:linear-gradient(90deg,rgba(182,148,246,.55),rgba(224,202,255,.92))"></s></i></div>'
      + '<div class="bar"><b><span>失控</span><span>'+ag+'</span></b><i><s style="width:'+ag+'%;background:linear-gradient(90deg,rgba(244,126,120,.58),rgba(255,190,174,.92))"></s></i></div></div>';
  }).join('');
}

function fmt(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/\{b\}([\s\S]*?)\{\/b\}/g,'<b>$1</b>')
    .replace(/（([^）]*)）/g,'<span class="act">（$1）</span>')
    .replace(/\(([^)]*)\)/g,'<span class="act">($1)</span>')
    .replace(/\\n/g,'<br>');
}
const quoteLine = t => { t = (t||'').trim(); return t && !/^[（(]/.test(t) ? ('“'+t+'”') : t; };
function bubble(who, txt, isSys){
  textEl.innerHTML = '';
  const p = document.createElement('p');
  if(isSys) p.style.cssText = 'color:#9b8ea6;font-size:13px';
  p.innerHTML = fmt(txt); textEl.appendChild(p); textEl.scrollTop = textEl.scrollHeight;
}
function ensureActBar(){
  let el = $('actBar');
  if(!el && $('box') && $('name')){
    el = document.createElement('div');
    el.id = 'actBar';
    $('name').insertAdjacentElement('afterend', el);
  }
  return el;
}
function setActBar(txt){
  const el = ensureActBar();
  if(!el) return;
  const clean = String(txt || '').trim();
  if(clean){
    el.textContent = clean;
    el.classList.add('on');
  }else{
    el.classList.remove('on');
    el.textContent = '';
  }
}
function ensureVnHint(){
  let el = $('vnNextHint');
  if(!el && $('box') && textEl){
    el = document.createElement('div');
    el.id = 'vnNextHint';
    el.textContent = '轻触继续 ▸';
    textEl.insertAdjacentElement('afterend', el);
  }
  return el;
}
function setVnHint(on){
  const el = ensureVnHint();
  if(el) el.classList.toggle('on', !!on);
}

function clearText(){
  textEl.innerHTML = '';
  optsEl.innerHTML = '';
  setActBar('');
  setVnHint(false);
  vnWaitClick = false;
}

let typing = false, typeTimer = null, vnQueue = [], vnIdx = 0, vnWaitClick = false, vnDoneCb = null, vnTrigs = [], vnTotalChars = 0;

function splitPureSentences(str){
  const s = String(str || '').replace(/\r/g, '').trim();
  if(!s) return [];
  const segs = [];
  let buf = '';
  for(let i = 0; i < s.length; i++){
    const ch = s[i];
    if(ch === '\n'){
      if(buf.trim()) segs.push(buf.trim());
      buf = ''; continue;
    }
    buf += ch;
    if(/[。！？!?]/.test(ch)){
      while(i + 1 < s.length && /[。！？!?…~”"’']/.test(s[i + 1])){ buf += s[++i]; }
      if(buf.trim().length >= 1){ segs.push(buf.trim()); buf = ''; }
    }
  }
  if(buf.trim()) segs.push(buf.trim());
  return segs;
}

function parseVnBeats(raw){
  let s = String(raw || '').trim();
  if(!s) return [{ act:'', line:'' }];
  // 去掉最外层包裹的弯引号，便于拆分单句后再按句还原
  if((s.startsWith('“') && s.endsWith('”')) || (s.startsWith('"') && s.endsWith('"'))){
    s = s.slice(1, -1).trim();
  }
  const re = /[（(]([^）)]+)[）)]/g;
  const beats = [];
  let curAct = '', lastPos = 0, m;
  const pushLines = txt => {
    const clean = String(txt || '').replace(/^[”"’'\s]+|[“"‘'\s]+$/g, '').trim();
    if(!clean) return;
    splitPureSentences(clean).forEach(seg => {
      const bare = seg.replace(/^[“"]+|[”"]+$/g, '').trim();
      if(bare) beats.push({ act: curAct, line: '“' + bare + '”' });
    });
  };
  while((m = re.exec(s)) !== null){
    const before = s.slice(lastPos, m.index).trim();
    if(before) pushLines(before);
    curAct = (m[1] || '').trim();
    lastPos = re.lastIndex;
  }
  const tail = s.slice(lastPos).trim();
  if(tail) pushLines(tail);
  if(!beats.length && curAct) beats.push({ act: curAct, line: '……' });
  return beats.length ? beats : [{ act:'', line: quoteLine(s) }];
}

function skipTyping(){
  if(typing){ typing = false; clearTimeout(typeTimer); }
  vnWaitClick = false;
  vnDoneCb = null;
  setVnHint(false);
}

function playVnBeat(idx){
  const beat = vnQueue[idx] || { act:'', line:'' };
  setActBar(beat.act);
  setVnHint(false);
  vnWaitClick = false;
  textEl.innerHTML = '';
  const p = document.createElement('p');
  p.dataset.raw = beat.line;
  textEl.appendChild(p);
  const plain = beat.line.replace(/\{b\}|\{\/b\}/g, '');
  let ci = 0;
  typing = true;
  const step = ()=>{
    if(!typing) return;
    ci++; vnTotalChars++;
    p.textContent = plain.slice(0, ci);
    while(vnTrigs.length && vnTotalChars >= vnTrigs[0].pos){ const t = vnTrigs.shift(); if(window.ttsOn) ttsPlayClip(t.clip); }
    textEl.scrollTop = textEl.scrollHeight;
    if(ci < plain.length){
      typeTimer = setTimeout(step, 46);
    }else{
      p.innerHTML = fmt(beat.line);
      typing = false;
      if(vnIdx + 1 < vnQueue.length){
        vnWaitClick = true;
        setVnHint(true);
      }else{
        const cb = vnDoneCb; vnDoneCb = null;
        if(cb) cb();
      }
    }
  };
  step();
}

function advanceVn(){
  if(typing){
    typing = false; clearTimeout(typeTimer);
    const beat = vnQueue[vnIdx] || { act:'', line:'' };
    const p = textEl.lastElementChild;
    if(p) p.innerHTML = fmt(beat.line);
    if(vnIdx + 1 < vnQueue.length){
      vnWaitClick = true;
      setVnHint(true);
    }else{
      const cb = vnDoneCb; vnDoneCb = null;
      if(cb) cb();
    }
    return true;
  }
  if(vnWaitClick){
    vnIdx++;
    if(vnIdx < vnQueue.length){
      playVnBeat(vnIdx);
      return true;
    }
    vnWaitClick = false;
    setVnHint(false);
    const cb = vnDoneCb; vnDoneCb = null;
    if(cb) cb();
    return true;
  }
  return false;
}

function typeOut(raw, done, trigs){
  skipTyping();
  vnQueue = parseVnBeats(raw);
  vnIdx = 0;
  vnDoneCb = done || null;
  vnTrigs = (trigs || []).slice();
  vnTotalChars = 0;
  playVnBeat(0);
}

document.addEventListener('click', e=>{
  if(!typing && !vnWaitClick) return;
  if(window.grpOn || window.duoOn || document.body.classList.contains('soloHome')) return;
  if(document.querySelector('.modal.on, .ebPopMask, #menuSheet.on, #mPhone.on, #pickWho.on, #mPeek.on, #mInvite.on, #mItemAct.on, #itview.on')) return;
  if(e.target.closest('#inrow,#wxDrawer,#opts,#imgPrev,#quickHistPop,#top,#hud,#hudFoldBtn,#touchBub,#ebPet,#ebDevPill,.nameActs,button,input,textarea,a')) return;
  if(e.target.closest('#stage, #boxwrap')){
    e.stopImmediatePropagation();
    advanceVn();
  }
}, true);

function render(){
  clearText();
  const d = S.data[S.cur], ch = CHARS[S.cur];
  ch.outfit = (d.outfit && ch.outfits.some(o=>o[0]===d.outfit)) ? d.outfit : ch.outfits[0][0];
  const soloMsgs = (d.msgs||[]).filter(m=>!m.g && !m.wx);
  if(!soloMsgs.length){ d.msgs.push({r:'assistant', c:ch.greet, isGreet:1}); save(); }
  const lastM = [...(d.msgs||[])].filter(m=>!m.g && !m.wx).reverse().find(m=>m.r==='assistant');
  if(lastM){
    const beats = parseVnBeats(stripMeta(lastM.c));
    const lastBeat = beats[beats.length - 1] || { act:'', line:'' };
    setActBar(lastBeat.act);
    const p = document.createElement('p');
    p.innerHTML = fmt(lastBeat.line);
    textEl.appendChild(p);
  }
  let emo = ch.base;
  if(lastM){ const mt = lastM.c.match(/\[emo:\s*([a-zA-Z_]+)/); if(mt) emo = mt[1].toLowerCase(); }
  d.lastEmo = emo; showFig(emo, true); updHud();
}

/* ---------- 6. 文本清理、记忆与日程引擎 ---------- */
function stripMeta(t){
  return String(t||'').replace(/\[[^\]]*\]/g,'').replace(/[\[【]\s*[\]】]/g,'').replace(/\n{3,}/g,'\n\n').trim();
}
function deAI(t){
  let s = String(t||'');
  [/作为(一个)?(AI|人工智能|语言模型|助手)[，,。]?/g, /(希望|希望能)帮到你[。！]?/g].forEach(re=>{ s = s.replace(re, ''); });
  return s.trim();
}
function sweetGuard(emo, raw, love){
  if(S.cur !== 0) return emo;
  if((love||0) < 25) return 'flat';
  if(emo === 'normal') return 'smile';
  return emo;
}
function angerGuard(raw, prev){
  const cur = S.data[S.cur].anger;
  if(cur < prev) return cur;
  return /不爱|不喜欢你|分手|离开|要走|不要你|选别人|喜欢别人/.test(raw) ? Math.min(cur, prev + 20) : prev;
}

function recordTimeline(d){
  if(!d) return;
  if(!d.timeline || typeof d.timeline !== 'object') d.timeline = {};
  const dk = bjDateKey(), hm = bjTimeHM();
  if(!d.timeline[dk]) d.timeline[dk] = { first:hm, last:hm }; else d.timeline[dk].last = hm;
}
function addCoreMemo(ci, txt){
  const d = S.data[ci], clean = String(txt||'').trim();
  if(!d || !clean || String(d.memo||'').indexOf(clean) >= 0) return false;
  d.memo = d.memo ? (d.memo + '\n- ' + clean) : ('- ' + clean);
  return true;
}
function addDailyMemo(ci, txt){
  const d = S.data[ci], clean = String(txt||'').trim(); if(!d || !clean) return false;
  if(!Array.isArray(d.dailyEvents)) d.dailyEvents = [];
  const dk = bjDateKey(), today = d.dailyEvents.filter(x=>x.date===dk);
  if(today.length >= 8 || today.some(x=>x.text.indexOf(clean)>=0)) return false;
  d.dailyEvents.push({ date:dk, text:clean });
  return true;
}
function addGrpDailyMemo(txt){
  const clean = String(txt||'').trim(); if(!S.grp || !clean) return false;
  if(!Array.isArray(S.grp.dailyEvents)) S.grp.dailyEvents = [];
  const dk = bjDateKey(), today = S.grp.dailyEvents.filter(x=>x.date===dk);
  if(today.length >= 8 || today.some(x=>x.text.indexOf(clean)>=0)) return false;
  S.grp.dailyEvents.push({ date:dk, text:clean });
  return true;
}
function getCalLightPrompt(){
  const today = bjDateKey(), d1 = new Date(new Date(today+'T00:00:00').getTime() + 86400000);
  const tom = d1.getFullYear()+'-'+String(d1.getMonth()+1).padStart(2,'0')+'-'+String(d1.getDate()).padStart(2,'0');
  const fmtD = (dk, lbl)=> (S.calendar[dk]&&S.calendar[dk].length) ? (lbl+'('+dk+')：'+S.calendar[dk].map(e=>(e.tm?e.tm+' ':'')+e.t).join('；')) : '';
  const parts = [fmtD(today,'今天'), fmtD(tom,'明天')].filter(Boolean);
  return (parts.length ? ('\n【她的近期日程】'+parts.join(' ｜ ')+'。') : '') + '\n【日程同步】若明确约定某日一起做什么，末尾可加 [cal:YYYY-MM-DD|上午/下午/晚上|简短事项]。';
}
function extractAndSaveCal(text){
  let added = 0;
  const out = String(text||'').replace(/\[cal:\s*(\d{4}-\d{2}-\d{2})\s*\|\s*([^|\]]+)\s*\|\s*([^\]]+)\]/gi, (_, dk, slot, title)=>{
    S.calendar[dk] = S.calendar[dk] || [];
    const t = title.trim(), tm = slot.trim();
    if(t && !S.calendar[dk].some(e=>e.t===t && e.tm===tm)){ S.calendar[dk].push({t, tm}); added++; }
    return '';
  });
  if(added){ save(); grpToast('已自动将约定同步到日程！'); }
  return out;
}
function memoryPromptOf(ci){
  const d = S.data[ci]; if(!d) return '';
  let out = '';
  if(d.memo && String(d.memo).trim()) out += '\n【永久档案】\n' + String(d.memo).trim();
  const evs = (d.dailySummary||[]).slice(-6).map(x=>'['+x.date+' 汇总] '+x.text).concat((d.dailyEvents||[]).slice(-14).map(x=>'['+x.date+'] '+x.text));
  if(evs.length) out += '\n【近期日常事件】\n' + evs.join('\n');
  return out + '\n【自动记忆抓取】提到长期喜好/约定可加 [memo_core:简短一句]；今天重要事件可加 [memo_day:简短一句]。';
}
function grpMemoryPrompt(){
  if(!S.grp) return '';
  let out = S.grp.memo ? ('【三人永久共同记忆】\n' + S.grp.memo + '\n') : '';
  const evs = (S.grp.dailyEvents||[]).slice(-10).map(x=>'['+x.date+'] '+x.text);
  if(evs.length) out += '【三人近期事件】\n' + evs.join('\n') + '\n';
  return out + '【共同记忆】重要共同事件末尾可加 [memo_grp:简短一句]。\n';
}

function parse(out){
  out = extractAndSaveCal(out);
  const st = S.data[S.cur];
  let emo = 'normal', opts = [], zoom = st.zoom||1, sfxKey = '', outfitTag = '', peekReq = false, peekMsg = '', invGame = '', invMsg = '', jaText = '', coreMemos = [], dayMemos = [], intimateEnd = false;
  out = out.replace(/\[outfit:\s*([a-zA-Z0-9_]+)\s*\]/gi, (_,k)=>{ outfitTag = k.toLowerCase(); return ''; })
    .replace(/\[emo:\s*([a-zA-Z_]+)\s*\]/gi, (_,k)=>{ emo = k.toLowerCase(); return ''; })
    .replace(/\[love:\s*([+-]?\d+)\s*\]/gi, (_,n)=>{ st.love = Math.max(-100, Math.min(100, st.love + (parseInt(n,10)||0))); return ''; })
    .replace(/\[anger:\s*([+-]?\d+)\s*\]/gi, (_,n)=>{ st.anger = Math.max(0, Math.min(100, st.anger + (parseInt(n,10)||0))); return ''; })
    .replace(/\[(?:mood|desire|lust):\s*([+-]?\d+)\s*\]/gi, (_,n)=>{ const v=parseInt(n,10)||0; st.mood = Math.max(0, Math.min(100, /^[+-]/.test(n) ? ((st.mood||0)+v) : v)); return ''; })
    .replace(/\[opt:\s*([^\]]+)\]/gi, (_,t)=>{ opts.push(t.trim()); return ''; })
    .replace(/\[ja:\s*([^\]]+)\]/gi, (_,t)=>{ jaText = t.trim(); return ''; })
    .replace(/\[sfx:\s*([a-z0-9_]+)\s*\]/gi, (_,k)=>{ sfxKey = k.toLowerCase(); return ''; })
    .replace(/\[peek(?::\s*([^\]]+))?\]/gi, (_,txt)=>{ peekReq = true; if(txt) peekMsg = txt.trim(); return ''; })
    .replace(/\[invite:\s*([a-z]+)(?::\s*([^\]]+))?\]/gi, (_,g,txt)=>{ invGame = g.toLowerCase(); if(txt) invMsg = txt.trim(); return ''; })
    .replace(/\[memo_core:\s*([^\]]+)\]/gi, (_,txt)=>{ coreMemos.push(txt.trim()); return ''; })
    .replace(/\[memo_day:\s*([^\]]+)\]/gi, (_,txt)=>{ dayMemos.push(txt.trim()); return ''; })
    .replace(/\[far\]|\[normal\]/gi, ()=>{ zoom = 1; return ''; })
    .replace(/\[near\]|\[close\]/gi, ()=>{ zoom = 2; return ''; })
    .replace(/\[very\]|\[very_close\]/gi, ()=>{ zoom = 3; return ''; })
    .replace(/\[intimate_end\]/gi, ()=>{ intimateEnd = true; return ''; })
    .replace(/\[[^\]]*\]/g, '').trim();
  st.zoom = zoom;
  return { text:quoteLine(deAI(out)), ja:jaText, emo, opts, zoom, sfx:sfxKey, outfit:outfitTag, peek:peekReq, peekMsg, invGame, invMsg, coreMemos, dayMemos, intimateEnd };
}

function buildMessages(imgDataUrl){
  const ch = CHARS[S.cur], d = S.data[S.cur], isL = ch.key === 'c';
  const realNm = String(CFG.herName || '').trim(), gameNm = String(CFG.gameName || '').trim();
  const pov = CFG.actPov==='i' ? '动作描写用第一人称「我」' : (CFG.actPov==='none' ? '动作描写省略主语' : '动作描写用第三人称「他」');
  const nameRule = isL
    ? ('\n【称呼规则】' + (realNm ? ('只有你知道她的真实称呼「'+realNm+'」，私下独处时你很喜欢这样叫她；') : '她未填写称呼，直接用「你」即可；') + (gameNm ? ('她在游戏里用的名字是「'+gameNm+'」，左见和林创只知道这个。') : ''))
    : ('\n【称呼规则】' + (gameNm ? ('你只知道她在游戏里用的名字「'+gameNm+'」，但平时基本不叫她名字，直接用第二人称「你」；') : '平时直接用第二人称「你」，不叫她名字；') + (ch.key==='a' ? '极少数调侃时可偶尔喊一声「玩家小姐」。' : ''));
  let sys = ch.persona + (LORE_SUPPLEMENT[ch.key] || '') + (CFG.newSpaceMode ? (_T.newSpacePrompt || '') : '') + (CFG.immersionMode ? (_T.immersionPrompt || '') : '')
    + nameRule
    + (CFG.userPersona ? ('\n【她的人设】'+CFG.userPersona) : '') + '\n【' + pov + '】'
    + '\n【状态】好感 '+d.love+'，情欲 '+(d.mood|0)+'，失控 '+(d.anger|0)+'。'
    + ((d.mood|0) >= 66 ? '\n【情欲偏高】你现在有些动情、语气温热黏人，但日常聊天仍以自然说话为主，不要硬套油腻动作模板。' : ((d.mood|0) >= 31 ? '\n【微微动情】你现在有些动情，语气比平时更软一点。' : ''))
    + (d.lastTouchHint ? ('\n【刚刚的肢体互动】' + d.lastTouchHint + '（请自然承接刚才被她触碰的反应）') : '')
    + (typeof window.getIntimatePrompt === 'function' ? window.getIntimatePrompt(S.cur) : '')
    + (isL ? ('\n【专属喜好】\n' + favText(S.cur)) : '')
    + '\n【输出格式与活人语感】说话有长有短、自然弹性：随口搭话可只回 1 句甚至三五个字，聊到正题、吃醋、哄她或情绪上头时可自然说到 3~5 句；允许先单独蹦出一个极短的词或短句（如“嗯。”“想你。”“骗你的。”）再换行或句号接下一句，营造视觉小说停顿感；日常聊天像真人自然口语说话，默认不加括号动作，只在神态或肢体明显变化时偶尔带一处简短动作；严禁“想极了、扣腕、收臂、耳廓、发顶、指尖、眸色、将你拉进怀里、耳尖发烫、牵稳了、只认你、认你一个人”等网文/AI套话和口癖，禁止每句以“快去睡/记得吃饭/拍给我看”这类客服式叮嘱结尾；短句之间用句号或换行隔开以便逐句点击显示。结尾可加 [emo:'+ch.emos.join('/')+'] [love:±数] [desire:±数] [anger:±数]。'
    + '\n' + timePromptOf(d._prevAt != null ? d._prevAt : d.lastAt, ch.key)
    + sceneOutfitPrompt(S.cur) + memoryPromptOf(S.cur) + getCalLightPrompt();
  if(S.cur === 0 && typeof loadSurveillancePrompt === 'function') sys += loadSurveillancePrompt();
  if(typeof wxStatusPromptFor === 'function') sys += wxStatusPromptFor(ch.key);

  const histN = Math.max(6, Math.min(200, parseInt(CFG.histN, 10) || 20));
  const isWx = !!window._wxBuildMode;
  const hist = (d.msgs||[]).filter(m=>!m.g && (isWx ? !!m.wx : !m.wx)).slice(-histN).map(m=>({role:m.r, content:m.c}));
  if(imgDataUrl && hist.length && hist[hist.length-1].role === 'user'){
    hist[hist.length-1] = { role:'user', content:[{type:'text', text:String(hist[hist.length-1].content||'请看图片')}, {type:'image_url', image_url:{url:imgDataUrl}}] };
  }
  const merged = [{role:'system', content:sys}];
  for(const cur of hist){
    const prev = merged[merged.length - 1];
    if(prev && prev.role === cur.role){
      if(typeof prev.content === 'string' && typeof cur.content === 'string') prev.content += '\n' + cur.content;
      else if(typeof prev.content === 'string' && Array.isArray(cur.content)){
        const txtPart = cur.content.find(p => p && p.type === 'text');
        if(txtPart) txtPart.text = prev.content + '\n' + (txtPart.text || '');
        else cur.content.unshift({type:'text', text:prev.content});
        prev.content = cur.content;
      }else merged.push(cur);
    }else merged.push(cur);
  }
  return merged;
}

function offlineSay(raw){
  const k = (CHARS[S.cur] && CHARS[S.cur].key) || 'c';
  const arr = (_TC[k] && _TC[k].offline) || (_TC.c && _TC.c.offline) || ['……嗯。'];
  return '[emo:blush_smile]' + ebTpl(arr[Math.floor(Math.random()*arr.length)]);
}

/* ---------- 7. 主对话发送、重说、图片压缩与立绘触碰 ---------- */
let pendingImg = null;
function compressImage(file, maxSide, quality){
  return new Promise((resolve, reject)=>{
    const rd = new FileReader(); rd.onerror = reject;
    rd.onload = ev=>{
      const im = new Image(); im.onerror = reject;
      im.onload = ()=>{
        let w = im.width, h = im.height;
        if(w > maxSide || h > maxSide){ if(w >= h){ h = Math.round(h*maxSide/w); w = maxSide; } else { w = Math.round(w*maxSide/h); h = maxSide; } }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(im, 0, 0, w, h);
        resolve(cv.toDataURL('image/jpeg', quality));
      };
      im.src = ev.target.result;
    };
    rd.readAsDataURL(file);
  });
}
function clearPendingImg(){
  pendingImg = null;
  if($('imgPrev')) $('imgPrev').classList.remove('on');
  if($('imgPrevThumb')) $('imgPrevThumb').removeAttribute('src');
  if($('imgInp')) $('imgInp').value = '';
}

async function soloSend(optsArg){
  const isRegen = !!(optsArg && optsArg.regen), imgObj = isRegen ? null : pendingImg;
  let raw = isRegen ? String(optsArg.raw||'') : inp.value.trim();
  if(!raw && imgObj) raw = '（发了一张图片）';
  if(!raw) return;
  if(typeof playUi === 'function') playUi();
  skipTyping();
  if(!isRegen){
    inp.value = ''; inp.style.height = 'auto'; clearPendingImg(); bubble('你', raw);
    const curD = S.data[S.cur]; curD._prevAt = curD.lastAt || null; curD.lastAt = Date.now(); recordTimeline(curD);
    const msgObj = {r:'user', c:raw}; if(imgObj && imgObj.thumb) msgObj.imgThumb = imgObj.thumb;
    curD.msgs.push(msgObj);
    if(S.cur === 0 && S.phoneLocked){
      S.phoneLockTurns = Math.max(0, (S.phoneLockTurns||1) - 1);
      if(S.phoneLockTurns <= 0){ S.phoneLocked = false; if(typeof syncSafeHouseUI==='function') syncSafeHouseUI(); grpToast('Load 把小手机还给了你'); }
    }
  }
  if(S.cur === 0 && autoDress(raw)) showFig(S.data[0].lastEmo || 'normal', true);
  if(S.cur === 0 && !window.propOn && typeof propWanted === 'function' && propWanted(raw) && S.data[0].propAuto){ save(); propStart(); return; }
  if(S.cur === 0){ if(typeof loveShown === 'function' && loveShown()) loveHide(); if(typeof loveWords === 'function') loveWords(raw); }
  if(typeof lLoveDrain === 'function') lLoveDrain(raw);
  if(S.cur === 0 && S.data[0].holdAsk){ holdAnswer(raw); render(); updHud(); save(); return; }
  save();

  if(!CFG.base || !CFG.key){
    const off = offlineSay(raw), p = parse(off);
    S.data[S.cur].msgs.push({r:'assistant', c:off}); showFig(p.emo); typeOut(p.text, ()=>{ updHud(); save(); });
    return;
  }
  const wait = document.createElement('p'); wait.style.cssText = 'color:#8f8296;font-size:13px'; wait.textContent = '……';
  textEl.appendChild(wait);
  const prevAnger = S.data[S.cur].anger;
  try{
    const res = await fetch(ebApiEndpoint(CFG.base), {
      method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
      body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(), messages:buildMessages(imgObj && imgObj.full)})
    });
    const js = await res.json(), out = js?.choices?.[0]?.message?.content;
    if(!out) throw new Error(js?.error?.message || '模型未返回内容');
    wait.remove();
    const p = parse(out);
    if(typeof alertApply === 'function') alertApply(raw, prevAnger);
    if(S.data[S.cur].justChangedOutfit) delete S.data[S.cur].justChangedOutfit;
    if(S.data[S.cur].lastTouchHint) delete S.data[S.cur].lastTouchHint;
    S.data[S.cur].msgs.push({r:'assistant', c:out});
    if(p.outfit && CHARS[S.cur].outfits.some(o=>o[0]===p.outfit)){ CHARS[S.cur].outfit = p.outfit; S.data[S.cur].outfit = p.outfit; }
    showFig(sweetGuard(p.emo, raw, S.data[S.cur].love)); applyZoom(p.zoom);
    if(p.sfx && typeof playSfx === 'function') playSfx(p.sfx);
    const trg = (window.ttsOn && typeof voiceTriggers === 'function') ? voiceTriggers(p.text) : [];
    typeOut(p.text, ()=>{
      if(!trg.length && typeof ttsSpeak === 'function') ttsSpeak(p.text, CHARS[S.cur], p.ja);
      updHud(); optsEl.innerHTML = '';
      p.opts.forEach(t=>{ const b = document.createElement('button'); b.textContent = t; b.onclick = ()=>{ inp.value = t; send(); }; optsEl.appendChild(b); });
      (p.coreMemos||[]).forEach(t=>addCoreMemo(S.cur, t));
      (p.dayMemos||[]).forEach(t=>addDailyMemo(S.cur, t));
      if(p.invGame && typeof openInviteModal === 'function') setTimeout(()=>openInviteModal(p.invGame, p.invMsg), 420);
      if(p.intimateEnd && typeof window.finishIntimateNormal === 'function') window.finishIntimateNormal(S.cur);
      if(typeof window.checkIntimateTrigger === 'function') window.checkIntimateTrigger();
      if(!window.ebCreatorOn && typeof window.maybeAutoSummarizeNormal === 'function') window.maybeAutoSummarizeNormal(S.cur);
      save();
    }, trg);
    if(typeof holdCheck === 'function') holdCheck();
    save(); updHud();
  }catch(e){
    wait.remove(); bubble('', '请求失败：' + String(e).slice(0,160), true); S.data[S.cur].msgs.pop(); save();
  }
}

function send(optsArg){
  if(window.closeQuickHist) window.closeQuickHist();
  if(window.grpOn && typeof grpSend === 'function') return grpSend();
  if(window.duoOn && typeof duoSend === 'function') return duoSend();
  return soloSend(optsArg);
}

/* ---------- 8. 地图、菜鸟驿站核销与家门口拆快递 ---------- */
const MAP_LOCS = {
  home:{ scene:'p_room_night', name:'我的房间', solo:true },
  cainiao:{ scene:'cainiao', name:'家楼下菜鸟驿站', weights:[['c',0.38],['a',0.32],['b',0.30]] },
  lib:{ scene:'lib_1', name:'图书馆', weights:[['c',0.75],['b',0.15],['a',0.1]] },
  street:{ scene:'bg_street', name:'夜晚老街', weights:[['a',0.75],['c',0.15],['b',0.1]] },
  bar:{ scene:'bg_bar_room', name:'地下酒吧', weights:[['a',0.8],['c',0.12],['b',0.08]] },
  sakura:{ scene:'sak_1', name:'樱花街道', weights:[['b',0.75],['c',0.15],['a',0.1]] },
  art:{ scene:'sch_artroom', name:'美术画室', weights:[['b',0.8],['c',0.12],['a',0.08]] },
  piano:{ scene:'sch_music_piano', name:'音乐教室·钢琴', weights:[['a',0.65],['b',0.2],['c',0.15]] },
  roof:{ scene:'sch_roof', name:'学校天台', weights:[['c',0.34],['a',0.33],['b',0.33]] },
  mall:{ scene:'mall_cafe', name:'商场咖啡馆', weights:[['c',0.34],['a',0.33],['b',0.33]] },
  arcade:{ scene:'arcade', name:'游乐场·游戏厅', weights:[['a',0.45],['c',0.3],['b',0.25]] },
  rest:{ scene:'rest_2', name:'高级餐厅', weights:[['c',0.45],['a',0.28],['b',0.27]] },
  snow:{ scene:'snow_mtn', name:'雪山', weights:[['a',0.6],['b',0.2],['c',0.2]] }
};
function openMap(){ if($('mMap')) $('mMap').classList.add('on'); }
function renderSoloPkgs(){
  const bar = $('soloBar'); if(!bar) return;
  let wrap = $('soloPkgWrap');
  if(!wrap){ wrap = document.createElement('div'); wrap.id = 'soloPkgWrap'; bar.appendChild(wrap); }
  const ready = ((S.phone && S.phone.orders) || []).filter(o=>o.mode==='door' && !o.done && /送达|签收/.test(o.status||''));
  wrap.innerHTML = ready.slice(0,3).map(o=>'<button type="button" class="soloPkgBtn" data-id="'+o.id+'">'+(o.platform==='饿了么'?'吃外卖：':'拆快递：')+String(o.item).slice(0,12)+'</button>').join('');
  wrap.querySelectorAll('.soloPkgBtn').forEach(b=>{
    b.onclick = ()=>{
      const ord = (S.phone.orders||[]).find(x=>x.id===b.dataset.id); if(!ord) return;
      ord.done = true; ord.status = ord.platform==='饿了么' ? '已享用' : '已拆封';
      save(); renderSoloPkgs(); grpToast(ord.platform==='饿了么' ? ('美美吃完了「'+ord.item+'」！') : ('拆开了「'+ord.item+'」，实物超满意！'));
    };
  });
}
function updateLocPill(){
  const tx = $('locPillTx'); if(!tx) return;
  const hm = bjTimeHM();
  if(window.grpOn && typeof window.grpSceneName === 'function'){
    tx.textContent = window.grpSceneName() + ' · ' + hm;
    return;
  }
  tx.textContent = document.body.classList.contains('soloHome') ? ('我的房间（独处） · ' + hm) : (((S.data[S.cur] && SCENE_NAMES[S.data[S.cur].scene]) || '空盒子') + ' · ' + hm);
  renderSoloPkgs();
}

/* ---------- 9. 场景 / 物件 / 衣柜 / 记录 / 记忆 / 日程 / 设置 / 外观 ---------- */
function hydrateLazy(sel){ document.querySelectorAll(sel+' img[data-src]').forEach(im=>{ if(!im.getAttribute('src')) im.src = im.getAttribute('data-src'); }); }
function openItems(){ hydrateLazy('#igrid'); $('mItem').classList.add('on'); }
function showItem(k){ const im = document.querySelector('#ipre img[data-k="'+k+'"]'); if(!im) return; $('itimg').src = im.getAttribute('data-src')||im.src; $('itname').textContent = ITEM_NAMES[k]||CG_NAMES[k]||k; $('itview').classList.add('on'); }
let sceneSelKey = '';
function openScenes(){ hydrateLazy('#sgrid'); sceneSelKey = S.data[S.cur].scene||''; document.querySelectorAll('#sgrid .sc').forEach(el=>el.classList.toggle('sel', (el.dataset.k||'')===sceneSelKey)); $('mScene').classList.add('on'); }

let outfitTargetIdx = 0, outfitSelKey = '', outfitSelName = '';
function openOutfitModal(ci){
  outfitTargetIdx = (typeof ci === 'number' && ci >= 0) ? ci : S.cur;
  const ch = CHARS[outfitTargetIdx], d = S.data[outfitTargetIdx] || {};
  const isMulti = !!(window.grpOn || window.duoOn);
  const rawCur = (d.outfit && ch.outfits.some(o=>o[0]===d.outfit)) ? d.outfit : ch.outfits[0][0];
  const cur = (isMulti && ch.key==='c' && rawCur==='bare') ? 'suit' : rawCur;
  ch.outfit = rawCur; outfitSelKey = cur; outfitSelName = (ch.outfits.find(o=>o[0]===cur)||[])[1] || cur;
  $('outfitTitle').textContent = (ch.disp||ch.name) + ' 的衣柜（共 '+ch.outfits.length+' 套）';
  const nbBase = SRC['c_tee_nb'] || 'sprites/c_tee_nb.webp';
  $('ogrid').innerHTML = ch.outfits.map(([k,n])=>{
    const locked = (isMulti && ch.key==='c' && k==='bare');
    let src = '', cls = ch.key==='c' ? (k==='ap'?'apImg':(k==='bare'?'bareImg':(isDiy(k)?'diyImg':'cStdImg'))) : (ch.key+'Img');
    if(ch.key==='c') src = k==='suit'?(SRC.c_smile||'sprites/c_normal.webp'):(k==='bare'?(SRC.c_bare||'sprites/c_bare.PNG'):(SRC['c_'+k]||('sprites/c_'+k+'.webp')));
    else src = SRC[ch.key+'_'+k] || SRC[ch.key+'_normal'] || ('sprites/'+ch.key+'_'+k+'.webp');
    const imgHtml = (ch.key==='c' && isDiy(k)) ? ('<img loading="lazy" class="diyBaseImg" src="'+nbBase+'" alt=""><img loading="lazy" class="diyImg" src="'+src+'" alt="">') : ('<img loading="lazy" class="'+cls+'" src="'+src+'" alt="">');
    return '<button type="button" class="oc'+(k===cur?' sel':'')+(locked?' locked':'')+'" data-o="'+k+'" data-n="'+n+'"'+(locked?' data-lock="单人专属"':'')+'><div class="ocThumb">'+imgHtml+'</div><span class="ocLbl">'+n+'</span></button>';
  }).join('');
  $('ogrid').querySelectorAll('.oc').forEach(b=>{ b.onclick = ()=>{ if(b.classList.contains('locked')){ grpToast('多人/拉人模式下不可穿裸上身'); return; } outfitSelKey = b.dataset.o; outfitSelName = b.dataset.n; $('ogrid').querySelectorAll('.oc').forEach(x=>x.classList.toggle('sel', x===b)); }; });
  $('mOutfit').classList.add('on');
}

const LOG_CHAR_COLOR = { c:'#ab8de6', a:'#e05a5a', b:'#a2c9f4' };
function resolveMsgSpeaker(m, mode){
  if(m.r === 'user') return { name:'你', color:'#e8eef8', text:stripMeta(m.c || m.content || '') };
  let k = m.k || '', raw = String(m.c || m.content || '');
  if(!k && mode === 'duo'){
    const mt = raw.match(/^\s*\[(c|a|b)\]\s*/i);
    if(mt){ k = mt[1].toLowerCase(); raw = raw.slice(mt[0].length); }
  }
  const ci = k ? CHARS.findIndex(c=>c.key===k) : S.cur;
  const ch = CHARS[ci >= 0 ? ci : S.cur] || CHARS[0];
  return { name:ch.disp || ch.name, color:LOG_CHAR_COLOR[ch.key] || ch.color || '#ab8de6', text:stripMeta(raw) };
}

function renderLog(){
  const ttl = $('logTitle'), body = $('logbody');
  const mode = window.grpOn ? 'grp' : (window.duoOn ? 'duo' : 'solo');
  if(ttl) ttl.textContent = mode==='grp' ? '多人同场 · 记录' : (mode==='duo' ? '拉人修罗场 · 记录' : ((CHARS[S.cur].disp||CHARS[S.cur].name) + ' · 记录'));
  const arr = mode==='grp' ? (S.grp.msgs||[]) : (mode==='duo' ? (window.duoHist||[]) : (S.data[S.cur].msgs||[]));
  const rows = [];
  arr.forEach((m, idx)=>{
    if(mode==='solo' && (m.g || m.wx)) return;
    const sp = resolveMsgSpeaker(m, mode);
    rows.push('<div class="logIt" data-idx="'+idx+'"><div class="logTop"><span style="color:'+sp.color+'">'+sp.name+'</span><div class="logActs"><button type="button" class="ed">改</button><button type="button" class="del">删</button></div></div><div class="logTxt">'+fmt(sp.text)+(m.imgThumb?'<img class="logImgThumb" src="'+m.imgThumb+'" alt="">':'')+'</div></div>');
  });
  body.innerHTML = rows.join('') || '<div>还没有记录。</div>';
  body.querySelectorAll('.logIt').forEach(row=>{
    const idx = +row.dataset.idx;
    const delBtn = row.querySelector('.del'), edBtn = row.querySelector('.ed');
    if(delBtn) delBtn.onclick = ()=>{ arr.splice(idx, 1); save(); renderLog(); if(mode==='solo') render(); grpToast('已删除'); };
    if(edBtn) edBtn.onclick = ()=>{
      if(row.querySelector('.logEdit')) return;
      const item = arr[idx], txtEl = row.querySelector('.logTxt');
      const ta = document.createElement('textarea'); ta.className = 'logEdit'; ta.value = item.c || item.content || '';
      const bar = document.createElement('div'); bar.className = 'logEditRow';
      bar.innerHTML = '<button type="button" class="ccl">取消</button><button type="button" class="pri sv">保存</button>';
      txtEl.style.display = 'none'; row.appendChild(ta); row.appendChild(bar); ta.focus();
      bar.querySelector('.ccl').onclick = ()=>{ ta.remove(); bar.remove(); txtEl.style.display=''; };
      bar.querySelector('.sv').onclick = ()=>{
        const nv = ta.value.trim(); if(!nv){ grpToast('内容不能为空'); return; }
        item.c = nv; save(); renderLog(); if(mode==='solo') render(); grpToast('已修改');
      };
    };
  });
}

let memoCurKey = 'c', memoSec = 'core';
const memoTargetObj = k => k === 'grp' ? S.grp : (S.data[CHARS.findIndex(c=>c.key===k)] || S.data[0]);
function paintMemoModal(){
  const d = memoTargetObj(memoCurKey);
  document.querySelectorAll('#memoTabs .memoTab').forEach(b=>b.classList.toggle('on', b.dataset.k===memoCurKey));
  document.querySelectorAll('#memoSecTabs .memoSecTab').forEach(b=>b.classList.toggle('on', b.dataset.s===memoSec));
  if($('memoSecCore')) $('memoSecCore').style.display = memoSec==='core' ? '' : 'none';
  if($('memoSecDaily')) $('memoSecDaily').style.display = memoSec==='daily' ? '' : 'none';
  if($('memoArea')) $('memoArea').value = d.memo || '';
  if($('memoDailyArea')) $('memoDailyArea').value = (d.dailySummary||[]).map(x=>'['+x.date+' 汇总] '+x.text).concat((d.dailyEvents||[]).map(x=>'['+x.date+'] '+x.text)).join('\n');
}
function openMemoModal(k){ memoCurKey = k || (window.grpOn ? 'grp' : (CHARS[S.cur].key||'c')); paintMemoModal(); $('mMemo').classList.add('on'); }
function saveMemoAreaToData(k){
  const t = memoTargetObj(k); if(!t) return;
  if($('memoArea')) t.memo = $('memoArea').value.trim();
  if($('memoDailyArea')){
    const sums = [], evs = [];
    $('memoDailyArea').value.split('\n').map(s=>s.trim()).filter(Boolean).forEach(l=>{
      const ms = l.match(/^\[([^\]]+)\s+汇总\]\s*(.+)$/), me = l.match(/^\[([^\]]+)\]\s*(.+)$/);
      if(ms) sums.push({date:ms[1].trim(), text:ms[2].trim()});
      else if(me) evs.push({date:me[1].trim(), text:me[2].trim()});
      else evs.push({date:bjDateKey(), text:l});
    });
    t.dailySummary = sums; t.dailyEvents = evs;
  }
}

/* ---------- 10. 事件总装配（DOM 就绪后绑定） ---------- */
(function bindCoreEvents(){
  // 防 iOS 双击放大
  let lastTE = 0;
  document.addEventListener('touchend', e=>{ const now = Date.now(); if(now - lastTE <= 320 && !e.target.closest('input,textarea')) e.preventDefault(); lastTE = now; }, {passive:false});
  document.addEventListener('gesturestart', e=>e.preventDefault(), {passive:false});

  // 顶栏菜单 & 抽屉
  const mb = $('moreBtn'), sh = $('menuSheet');
  if(mb && sh){
    mb.onclick = ()=>sh.classList.toggle('on');
    sh.onclick = e=>{ if(e.target === sh) sh.classList.remove('on'); };
    sh.querySelectorAll('.msIt').forEach(btn=>{
      btn.onclick = ()=>{ sh.classList.remove('on'); const t = $(btn.getAttribute('data-t')); if(t && typeof t.onclick === 'function') setTimeout(()=>t.onclick(), 30); };
    });
  }
  const dr = $('wxDrawer'), ib = $('imgBtn');
  if(ib) ib.onclick = e=>{ e.stopPropagation(); if(dr){ const on = dr.classList.toggle('on'); ib.classList.toggle('open', on); } };
  document.addEventListener('click', e=>{ if(dr && dr.classList.contains('on') && !e.target.closest('#wxDrawer,#imgBtn')){ dr.classList.remove('on'); if(ib) ib.classList.remove('open'); } });
  if(dr) dr.querySelectorAll('.wxIt').forEach(it=>{
    it.onclick = ()=>{
      dr.classList.remove('on'); if(ib) ib.classList.remove('open');
      const a = it.dataset.act;
      if(a==='photo'){ if($('imgInp')){ $('imgInp').value=''; $('imgInp').click(); } }
      else if(a==='phone' && typeof openPhone==='function') openPhone();
      else if(a==='map') openMap();
      else if(a==='outfit') $('outfitBtn').onclick();
      else if(a==='game' && typeof openGame==='function') openGame();
      else if(a==='item') openItems();
      else if(a==='memo') openMemoModal();
      else if(a==='scene') openScenes();
      else if(a==='duo' && typeof openDuoPick==='function'){ if(typeof window.guardIntimateLeave==='function') window.guardIntimateLeave(()=>openDuoPick()); else openDuoPick(); }
    };
  });
  if($('wxPages') && $('wxDots')){
    $('wxPages').addEventListener('scroll', ()=>{ const i = $('wxPages').scrollLeft > $('wxPages').clientWidth*0.4 ? 1 : 0; $('wxDots').querySelectorAll('i').forEach((d,k)=>d.classList.toggle('on', k===i)); }, {passive:true});
  }

  // 发送与输入
  $('send').onclick = ()=>send();
  inp.addEventListener('keydown', e=>{ if(e.key==='Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); send(); } });
  inp.addEventListener('input', ()=>{ inp.style.height='auto'; inp.style.height=Math.min(110, inp.scrollHeight)+'px'; });
  if($('regenBtn')) $('regenBtn').onclick = ()=>{
    if(window.grpOn || window.duoOn) return;
    const d = S.data[S.cur]; let idx = -1;
    for(let i=d.msgs.length-1; i>=0; i--){ if(!d.msgs[i].g && !d.msgs[i].wx && d.msgs[i].r==='user'){ idx = i; break; } }
    if(idx < 0){ grpToast('还没有可重新生成的对话'); return; }
    const raw = d.msgs[idx].c; d.msgs = d.msgs.slice(0, idx+1); save(); soloSend({ regen:true, raw });
  };
  if($('imgPrevClear')) $('imgPrevClear').onclick = clearPendingImg;
  if($('imgInp')) $('imgInp').onchange = async ()=>{
    const f = $('imgInp').files && $('imgInp').files[0]; if(!f) return;
    try{
      pendingImg = { full:await compressImage(f, 800, 0.75), thumb:await compressImage(f, 200, 0.6), name:f.name||'图片' };
      $('imgPrevThumb').src = pendingImg.thumb; $('imgPrevName').textContent = pendingImg.name; $('imgPrev').classList.add('on');
    }catch(e){ grpToast('图片处理失败'); }
  };

  // 快捷回看最近 4 句浮层（单人 / 拉人修罗场 / 正常三人同场彻底分流）
  const qhPop = $('quickHistPop'), qhList = $('qhList');
  function setQH(open){
    if(!qhPop) return;
    if(open && qhList){
      const mode = window.grpOn ? 'grp' : (window.duoOn ? 'duo' : 'solo');
      const arr = mode==='grp'
        ? (S.grp.msgs||[]).slice(-4)
        : (mode==='duo' ? (window.duoHist||[]).slice(-4) : (S.data[S.cur].msgs||[]).filter(m=>!m.g && !m.wx).slice(-4));
      qhList.innerHTML = arr.length ? arr.map(m=>{
        const sp = resolveMsgSpeaker(m, mode);
        return '<div class="qhItem'+(m.r==='user'?' me':'')+'"><span class="qhWho" style="color:'+sp.color+'">'+sp.name+'</span>'+fmt(sp.text)+'</div>';
      }).join('') : '<div class="qhEmpty">暂无最近对话</div>';
    }
    qhPop.classList.toggle('on', !!open);
  }
  window.closeQuickHist = ()=>setQH(false);
  if($('quickHistBtn')) $('quickHistBtn').onclick = e=>{ e.stopPropagation(); setQH(!qhPop.classList.contains('on')); };
  if($('grpHistBtn')) $('grpHistBtn').onclick = e=>{ e.stopPropagation(); setQH(!qhPop.classList.contains('on')); };
  if($('qhClose')) $('qhClose').onclick = ()=>setQH(false);
  if($('qhOpenLog')) $('qhOpenLog').onclick = ()=>{ setQH(false); renderLog(); $('mLog').classList.add('on'); };

  // 左侧折叠数值按钮（心跳波纹手绘感 SVG 图标）
  const HEART_WAVE_SVG = '<svg viewBox="0 0 24 24"><path d="M2 12h3.5l2.2-5.5 3.6 11 2.7-7.5 1.8 2h6.2"/></svg>';
  let hudFolded = localStorage.getItem('eb_hud_fold') === '1';
  const applyFold = ()=>{
    if($('hud')) $('hud').classList.toggle('folded', hudFolded);
    if($('hudFoldBtn')){
      if(!$('hudFoldBtn').querySelector('svg')) $('hudFoldBtn').innerHTML = HEART_WAVE_SVG;
      $('hudFoldBtn').classList.toggle('open', !hudFolded);
      $('hudFoldBtn').title = hudFolded ? '展开数值面板' : '收起数值面板';
    }
  };
  if($('hudFoldBtn')) $('hudFoldBtn').onclick = ()=>{ hudFolded = !hudFolded; localStorage.setItem('eb_hud_fold', hudFolded?'1':'0'); applyFold(); };
  applyFold();

  // 地图 & 独处房间
  if($('locPill')) $('locPill').onclick = openMap;
  if($('soloPhoneBtn')) $('soloPhoneBtn').onclick = ()=>typeof openPhone==='function' && openPhone();
  if($('soloMapBtn')) $('soloMapBtn').onclick = openMap;
  if($('mapClose')) $('mapClose').onclick = ()=>$('mMap').classList.remove('on');
  function mapEncounterPreset(ck, locKey, locName, pkgItem){
    const ME = _T.mapEncounter || {};
    if(locKey === 'cainiao' && pkgItem){
      const it = (ME.cainiaoPkg && (ME.cainiaoPkg[ck] || ME.cainiaoPkg.b)) || { emo:'smile', text:'' };
      return { emo: it.emo, text: ebTpl(it.text, { pkg: pkgItem }) };
    }
    if(ME.byLoc && ME.byLoc[locKey] && ME.byLoc[locKey][ck]){ const hit = ME.byLoc[locKey][ck]; return { emo: hit.emo, text: ebTpl(hit.text) }; }
    const g = (ME.general && (ME.general[ck] || ME.general.c)) || { emo:'smile', text:'' };
    return { emo: g.emo, text: ebTpl(g.text, { loc: locName }) };
  }

  document.querySelectorAll('#mapGrid .mapCard[data-loc]').forEach(card=>{
    card.onclick = ()=>{
      const locKey = card.dataset.loc, loc = MAP_LOCS[locKey]; if(!loc) return;
      const runMapGo = async ()=>{
      $('mMap').classList.remove('on');
      if(window.grpOn && typeof grpExit==='function') grpExit();
      if(typeof window.forceResetDuo==='function') window.forceResetDuo(S.cur, true);
      if(loc.solo){ S.data[S.cur].scene = loc.scene; applyBg(); document.body.classList.add('soloHome'); updateLocPill(); grpToast('回到了自己的房间'); return; }
      document.body.classList.remove('soloHome');
      let r = Math.random(), acc = 0, picked = 'c';
      for(const [k,w] of loc.weights){ acc += w; if(r <= acc){ picked = k; break; } }
      const ci = CHARS.findIndex(c=>c.key===picked);
      if(ci >= 0){
        S.cur = ci; S.data[ci].scene = loc.scene;
        const ch = CHARS[ci], d = S.data[ci];
        let pkgItem = '';
        if(locKey === 'cainiao' && S.phone && Array.isArray(S.phone.orders)){
          const pend = S.phone.orders.find(o=>o.mode==='cainiao' && o.status!=='已取件');
          if(pend){ pend.status = '已取件'; pkgItem = pend.item; addDailyMemo(ci, '在菜鸟驿站一起取了她买的「'+pend.item+'」'); }
        }
        applyTheme(); applyBg(); updHud();
        ch.outfit = (d.outfit && ch.outfits.some(o=>o[0]===d.outfit)) ? d.outfit : ch.outfits[0][0];
        const fb = mapEncounterPreset(ch.key, locKey, loc.name, pkgItem);
        showFig(fb.emo || ch.base, true);
        triggerSoloFigEnter();
        grpToast(pkgItem ? ('在菜鸟驿站偶遇 '+(ch.disp||ch.name)+'，顺便取了「'+pkgItem+'」！') : ('在「'+loc.name+'」偶遇了 '+(ch.disp||ch.name)+'！'));
        updateLocPill();

        let line = fb.text, emo = fb.emo || ch.base;
        if(CFG.base && CFG.key && ebShouldRt('map')){
          clearText();
          const wait = document.createElement('p'); wait.style.cssText = 'color:#8f8296;font-size:13px'; wait.textContent = '……';
          textEl.appendChild(wait);
          try{
            const msgs = buildMessages();
            msgs.push({role:'user', content:'（系统隐形事件：她刚刚出门来到「'+loc.name+'」，在这里偶遇了你'+(pkgItem?('，还顺便一起取了她的快递「'+pkgItem+'」'):'')+'。请结合当前地点与人设，自然地向她打招呼，1~2句即可，末尾可加 [emo:表情]。）'});
            const res = await fetch(ebApiEndpoint(CFG.base), {
              method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
              body: JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(600), messages:msgs})
            });
            const out = (await res.json())?.choices?.[0]?.message?.content;
            wait.remove();
            if(out){ const p = parse(out); line = p.text || line; emo = p.emo || emo; }
          }catch(e){ wait.remove(); }
        }
        d.msgs.push({r:'assistant', c:'[emo:'+emo+']'+line});
        d.lastEmo = emo; save();
        showFig(emo, false);
        skipTyping();
        typeOut(quoteLine(line), ()=>{ if(window.ttsOn && typeof ttsSpeak==='function') ttsSpeak(line, ch, null); });
      }
      updateLocPill();
      };
      if(typeof window.guardIntimateLeave === 'function') window.guardIntimateLeave(runMapGo);
      else runMapGo();
    };
  });

  // 场景、物件、衣柜、切换角色、记录、记忆
  if($('sceneBtn')) $('sceneBtn').onclick = openScenes;
  if($('scClose')) $('scClose').onclick = ()=>$('mScene').classList.remove('on');
  document.querySelectorAll('#sgrid .sc').forEach(el=>{ el.onclick = ()=>{ sceneSelKey = el.dataset.k||''; document.querySelectorAll('#sgrid .sc').forEach(x=>x.classList.toggle('sel', x===el)); }; });
  if($('scOk')) $('scOk').onclick = ()=>{ S.data[S.cur].scene = sceneSelKey; save(); applyBg(); $('mScene').classList.remove('on'); };

  if($('itemBtn')) $('itemBtn').onclick = openItems;
  if($('itClose')) $('itClose').onclick = ()=>$('mItem').classList.remove('on');
  if($('itview')) $('itview').onclick = ()=>$('itview').classList.remove('on');
  let itemSelKey = '';
  document.querySelectorAll('#igrid .it').forEach(el=>{ el.onclick = ()=>{ itemSelKey = el.dataset.k||''; document.querySelectorAll('#igrid .it').forEach(x=>x.classList.toggle('sel', x===el)); }; });
  if($('itOk')) $('itOk').onclick = ()=>{ if(!itemSelKey) return; $('mItem').classList.remove('on'); showItem(itemSelKey); };

  if($('outfitBtn')) $('outfitBtn').onclick = ()=>{
    if(window.grpOn || window.duoOn){
      if($('pickWho')){
        const activeKeys = window.grpOn ? ['c','a','b'] : (Array.isArray(window.duoMembers) && window.duoMembers.length ? window.duoMembers.map(i=>CHARS[i].key) : [CHARS[S.cur].key]);
        $('pickWho').querySelectorAll('.pwBtn').forEach(b=>{ b.style.display = activeKeys.includes(b.dataset.k) ? '' : 'none'; });
        $('pickWho').classList.add('on');
      }
    } else openOutfitModal(S.cur);
  };
  if($('outfitClose')) $('outfitClose').onclick = ()=>$('mOutfit').classList.remove('on');
  if($('outfitOk')) $('outfitOk').onclick = ()=>{
    const ch = CHARS[outfitTargetIdx]; ch.outfit = outfitSelKey; S.data[outfitTargetIdx].outfit = outfitSelKey; S.data[outfitTargetIdx].justChangedOutfit = outfitSelName; save();
    if(window.grpOn && typeof grpPaint==='function') grpPaint(ch.key, S.data[outfitTargetIdx].lastEmo||ch.base);
    else if(window.duoOn && typeof window.duoRefreshSprites==='function') window.duoRefreshSprites();
    else showFig(S.data[outfitTargetIdx].lastEmo||ch.base, true);
    $('mOutfit').classList.remove('on'); grpToast('换装：'+outfitSelName);
    if(!window.grpOn && !window.duoOn && outfitTargetIdx === S.cur && typeof window.triggerOutfitReact === 'function'){
      window.triggerOutfitReact(outfitTargetIdx, outfitSelKey, outfitSelName);
    }
  };
  if($('pickWho')){
    $('pickWho').querySelectorAll('.pwBtn').forEach(b=>{ b.onclick = ()=>{ $('pickWho').classList.remove('on'); openOutfitModal(CHARS.findIndex(c=>c.key===b.dataset.k)); }; });
    if($('pwClose')) $('pwClose').onclick = ()=>$('pickWho').classList.remove('on');
  }

  let cpSelKey = 'c';
  if($('charPickBtn')) $('charPickBtn').onclick = ()=>{ cpSelKey = CHARS[S.cur].key; $('mCharPick').classList.add('on'); };
  if($('cpClose')) $('cpClose').onclick = ()=>$('mCharPick').classList.remove('on');
  document.querySelectorAll('#mCharPick .cpCard').forEach(b=>{ b.onclick = ()=>{ cpSelKey = b.dataset.ck; document.querySelectorAll('#mCharPick .cpCard').forEach(x=>x.classList.remove('sel-c','sel-a','sel-b')); b.classList.add('sel-'+cpSelKey); }; });
  if($('cpOk')) $('cpOk').onclick = ()=>{
    const targetIdx = Math.max(0, CHARS.findIndex(c=>c.key===cpSelKey));
    const doSwitch = ()=>{
    $('mCharPick').classList.remove('on');
    if(window.grpOn && typeof grpExit === 'function'){
      grpExit({ targetIdx });
      triggerSoloFigEnter();
      save();
      return;
    }
    if(typeof window.forceResetDuo === 'function') window.forceResetDuo(targetIdx, true);
    document.body.classList.remove('soloHome');
    S.cur = targetIdx;
    applyTheme(); applyBg(); updHud(); render(); triggerSoloFigEnter(); save();
    };
    if(targetIdx !== S.cur && typeof window.guardIntimateLeave === 'function') window.guardIntimateLeave(doSwitch);
    else doSwitch();
  };

  if($('logBtn')) $('logBtn').onclick = ()=>{ renderLog(); $('mLog').classList.add('on'); };
  if($('logCancel')) $('logCancel').onclick = ()=>$('mLog').classList.remove('on');
  if($('logClose')) $('logClose').onclick = ()=>{ save(); $('mLog').classList.remove('on'); };
  if($('logClear')) $('logClear').onclick = async ()=>{
    if(!await ebModalConfirm({ title:'清空聊天记录', msg:'确定要清空当前聊天记录吗？', danger:true, okText:'确认清空' })) return;
    if(window.grpOn) S.grp.msgs = [];
    else if(window.duoOn && Array.isArray(window.duoHist)) window.duoHist.length = 0;
    else S.data[S.cur].msgs = (S.data[S.cur].msgs||[]).filter(m=>m.wx);
    save(); renderLog(); if(!window.grpOn && !window.duoOn) render();
  };

  if($('memoBtn')) $('memoBtn').onclick = ()=>openMemoModal();
  if($('openMemoFromLog')) $('openMemoFromLog').onclick = ()=>{ $('mLog').classList.remove('on'); openMemoModal(); };
  if($('memoClose')) $('memoClose').onclick = ()=>$('mMemo').classList.remove('on');
  if($('memoSave')) $('memoSave').onclick = ()=>{ saveMemoAreaToData(memoCurKey); save(); $('mMemo').classList.remove('on'); grpToast('长期记忆已保存'); };
  document.querySelectorAll('#memoTabs .memoTab').forEach(b=>{ b.onclick = ()=>{ saveMemoAreaToData(memoCurKey); memoCurKey = b.dataset.k; paintMemoModal(); }; });
  document.querySelectorAll('#memoSecTabs .memoSecTab').forEach(b=>{ b.onclick = ()=>{ saveMemoAreaToData(memoCurKey); memoSec = b.dataset.s; paintMemoModal(); }; });

  // 日程弹窗（周/月视图 + 取消/保存）
  if($('calBtn')) $('calBtn').innerHTML = $('calBtn').innerHTML.replace(/日历/g, '日程');
  const calH3 = document.querySelector('#mCalendar h3'); if(calH3) calH3.textContent = calH3.textContent.replace(/日历/g, '日程');
  let calMode = 'week', calY = parseInt(bjDateKey().slice(0,4),10), calM = parseInt(bjDateKey().slice(5,7),10), calSel = bjDateKey(), calSnap = null;
  function getWk(){
    const b = new Date(bjDateKey()+'T00:00:00'), mon = new Date(b.getTime() - ((b.getDay()||7)-1)*86400000);
    return [0,1,2,3,4,5,6].map(i=>{ const d = new Date(mon.getTime()+i*86400000); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); });
  }
  function paintCal(){
    $('calTabWeek').classList.toggle('on', calMode==='week'); $('calTabMonth').classList.toggle('on', calMode==='month');
    $('calMonthBox').style.display = calMode==='month' ? 'block' : 'none';
    const listEl = $('calEvList'), today = bjDateKey();
    if(calMode === 'month'){
      $('calMonthTitle').innerHTML = '<div class="calMonthHdr"><button type="button" id="calPrevM">‹ 上个月</button><b>'+calY+'年'+calM+'月</b><button type="button" id="calNextM">下个月 ›</button></div>';
      $('calPrevM').onclick = ()=>{ calM--; if(calM<1){ calM=12; calY--; } paintCal(); };
      $('calNextM').onclick = ()=>{ calM++; if(calM>12){ calM=1; calY++; } paintCal(); };
      const fDow = new Date(calY, calM-1, 1).getDay(), dim = new Date(calY, calM, 0).getDate();
      let g = ['日','一','二','三','四','五','六'].map(w=>'<div class="calWkHdr">'+w+'</div>').join('') + '<div></div>'.repeat(fDow);
      for(let d=1; d<=dim; d++){ const dk = calY+'-'+String(calM).padStart(2,'0')+'-'+String(d).padStart(2,'0'); g += '<div class="calDay'+(dk===calSel?' sel':'')+(dk===today?' today':'')+((S.calendar[dk]&&S.calendar[dk].length)?' hasEv':'')+'" data-d="'+dk+'">'+d+'</div>'; }
      $('calMonthGrid').innerHTML = g;
      $('calMonthGrid').querySelectorAll('.calDay').forEach(el=>{ el.onclick = ()=>{ calSel = el.dataset.d; paintCal(); }; });
      $('calDayLabel').textContent = calSel + ' 的日程';
      const evs = S.calendar[calSel] || [];
      listEl.innerHTML = evs.length ? evs.map((ev,i)=>'<div class="calEvRow"><div><b>'+escHtml(ev.t)+'</b><small>'+(ev.tm||'全天')+'</small></div><button type="button" class="calDelBtn" data-i="'+i+'">删</button></div>').join('') : '<p class="gsTip" style="text-align:center">这一天暂无日程</p>';
      listEl.querySelectorAll('.calDelBtn').forEach(b=>{ b.onclick = ()=>{ S.calendar[calSel].splice(+b.dataset.i, 1); save(); paintCal(); }; });
    }else{
      const wks = getWk(), wn = ['周一','周二','周三','周四','周五','周六','周日'];
      $('calDayLabel').textContent = '本周分时段日程（点击格子可直接填写）';
      listEl.innerHTML = wks.map((dk, idx)=>{
        const evs = S.calendar[dk] || [];
        return '<div class="calWkDayCard"><div class="calWkDayTitle"><span>'+wn[idx]+' · '+dk.slice(5)+'</span></div><div class="calSlotGrid">'
          + ['上午','下午','晚上'].map(sl=>{ const h = evs.find(e=>String(e.tm||'').includes(sl)); return '<button type="button" class="calSlot'+(h?' filled':'')+'" data-d="'+dk+'" data-s="'+sl+'"><b>'+sl+'</b>'+(h?escHtml(h.t):'点击填写')+'</button>'; }).join('') + '</div></div>';
      }).join('');
      listEl.querySelectorAll('.calSlot').forEach(b=>{
        b.onclick = async ()=>{
          const dk = b.dataset.d, sl = b.dataset.s; S.calendar[dk] = S.calendar[dk] || [];
          const hit = S.calendar[dk].find(e=>String(e.tm||'').includes(sl));
          const r = await ebModalPrompt({ title:dk+' · '+sl+'日程', fields:[{key:'v', label:'日程内容（留空删除）', value:hit?hit.t:''}], okText:'保存' });
          if(!r) return;
          if(!r.v.trim()) S.calendar[dk] = S.calendar[dk].filter(e=>e !== hit);
          else if(hit) hit.t = r.v.trim(); else S.calendar[dk].push({t:r.v.trim(), tm:sl});
          save(); paintCal();
        };
      });
    }
  }
  if($('calBtn')) $('calBtn').onclick = ()=>{ calSnap = JSON.stringify(S.calendar||{}); paintCal(); $('mCalendar').classList.add('on'); };
  if($('calTabWeek')) $('calTabWeek').onclick = ()=>{ calMode='week'; paintCal(); };
  if($('calTabMonth')) $('calTabMonth').onclick = ()=>{ calMode='month'; paintCal(); };
  if($('calClose') && !$('calCancelBtn')){
    const ccl = document.createElement('button'); ccl.type = 'button'; ccl.id = 'calCancelBtn'; ccl.textContent = '取消';
    $('calClose').textContent = '保存'; $('calClose').classList.add('pri'); $('calClose').parentNode.insertBefore(ccl, $('calClose'));
    ccl.onclick = ()=>{ if(calSnap != null){ try{ S.calendar = JSON.parse(calSnap); }catch(e){} save(); } $('mCalendar').classList.remove('on'); };
    $('calClose').onclick = ()=>{ save(); $('mCalendar').classList.remove('on'); grpToast('日程已保存'); };
  }
  if($('calAddBtn')) $('calAddBtn').onclick = async ()=>{
    const r = await ebModalPrompt({ title:'手动添加日程', fields:[{key:'d', label:'日期（YYYY-MM-DD）', value:calMode==='month'?calSel:bjDateKey()},{key:'t', label:'日程内容', placeholder:'例如：和 Load 去图书馆'},{key:'tm', label:'时间或时段（如 19:30 或 上午/下午/晚上）', value:'下午'}], okText:'添加' });
    if(!r || !r.t.trim()) return;
    const dk = /^\d{4}-\d{2}-\d{2}$/.test(r.d.trim()) ? r.d.trim() : bjDateKey();
    S.calendar[dk] = S.calendar[dk] || []; S.calendar[dk].push({t:r.t.trim(), tm:(r.tm||'下午').trim()}); save(); paintCal();
  };

  // 外观、档案与接口设置
  let snapApp = null;
  function syncAppearUI(){
    document.querySelectorAll('#thmGrid .thmCard').forEach(b=>b.classList.toggle('on', b.dataset.t===(CFG.theme||'ice')));
    if($('sAutoThmSw')) $('sAutoThmSw').classList.toggle('on', !!CFG.autoCharTheme);
    if($('sFigScale')){ $('sFigScale').value = CFG.figScale||100; if($('sFigScaleV')) $('sFigScaleV').textContent = (CFG.figScale||100)+'%'; }
    document.querySelectorAll('#sFszSeg .segBtn').forEach(b=>b.classList.toggle('on', b.dataset.v===(CFG.fontSize||'md')));
    document.querySelectorAll('#sPovSeg .segBtn').forEach(b=>b.classList.toggle('on', b.dataset.v===(CFG.actPov||'he')));
    document.querySelectorAll('#sInStyleSeg .segBtn').forEach(b=>b.classList.toggle('on', b.dataset.v===(CFG.inStyle||'auto')));
  }
  if($('appearBtn')) $('appearBtn').onclick = ()=>{ snapApp = Object.assign({}, CFG); syncAppearUI(); $('mAppear').classList.add('on'); };
  document.querySelectorAll('#thmGrid .thmCard').forEach(b=>{ b.onclick = ()=>{ CFG.theme = b.dataset.t; CFG.autoCharTheme = false; syncAppearUI(); applyAppearance(); }; });
  if($('sAutoThmSw')) $('sAutoThmSw').onclick = ()=>{ CFG.autoCharTheme = !CFG.autoCharTheme; syncAppearUI(); applyAppearance(); };
  if($('sFigScale')) $('sFigScale').oninput = e=>{ CFG.figScale = parseInt(e.target.value,10)||100; if($('sFigScaleV')) $('sFigScaleV').textContent = CFG.figScale+'%'; applyFigScale(CFG.figScale); };
  if($('sFigScaleRst')) $('sFigScaleRst').onclick = ()=>{ CFG.figScale = 100; syncAppearUI(); applyFigScale(100); };
  document.querySelectorAll('#sFszSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.fontSize = b.dataset.v; syncAppearUI(); applyAppearance(); }; });
  document.querySelectorAll('#sPovSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.actPov = b.dataset.v; syncAppearUI(); }; });
  document.querySelectorAll('#sInStyleSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.inStyle = b.dataset.v; syncAppearUI(); applyAppearance(); }; });
  if($('appearCancel')) $('appearCancel').onclick = ()=>{ if(snapApp) Object.assign(CFG, snapApp); applyAppearance(); $('mAppear').classList.remove('on'); };
  if($('appearSave')) $('appearSave').onclick = ()=>{ saveCfg(); applyAppearance(); $('mAppear').classList.remove('on'); grpToast('外观已保存'); };

  if($('profBtn')) $('profBtn').onclick = ()=>{
    if($('sName')) $('sName').value = CFG.herName||''; if($('sGameName')) $('sGameName').value = CFG.gameName||'';
    if($('sHerBday')) $('sHerBday').value = CFG.herBirthday||''; if($('sUserPersona')) $('sUserPersona').value = CFG.userPersona||'';
    if($('sProWxSw')) $('sProWxSw').classList.toggle('on', CFG.allowProWx !== false);
    if($('sLoadOmniSw')) $('sLoadOmniSw').classList.toggle('on', CFG.loadOmniscient !== false);
    if($('sNewSpaceSw')) $('sNewSpaceSw').classList.toggle('on', !!CFG.newSpaceMode);
    if($('newSpaceHint')) $('newSpaceHint').textContent = CFG.newSpaceMode ? '开启中 · 他们知道你找到了这个没有固定选项的新空间' : '关闭中 · 纯原作世界观（开启后他们知道这里是摆脱固定选项的新空间）';
    if($('sImmersionSw')) $('sImmersionSw').classList.toggle('on', !!CFG.immersionMode);
    if($('immersionHint')) $('immersionHint').textContent = CFG.immersionMode ? '开启中 · 可真实触碰你，但心里清楚这并非真正的现实' : '关闭中 · 常规互动（开启后可真实触碰你，但深知并非真正现实）';
    $('mProfile').classList.add('on');
  };
  if($('sProWxSw')) $('sProWxSw').onclick = ()=>{ CFG.allowProWx = (CFG.allowProWx === false); $('sProWxSw').classList.toggle('on', CFG.allowProWx !== false); };
  if($('sLoadOmniSw')) $('sLoadOmniSw').onclick = ()=>{ CFG.loadOmniscient = (CFG.loadOmniscient === false); $('sLoadOmniSw').classList.toggle('on', CFG.loadOmniscient !== false); };
  if($('sNewSpaceSw')) $('sNewSpaceSw').onclick = ()=>{ CFG.newSpaceMode = !CFG.newSpaceMode; $('sNewSpaceSw').classList.toggle('on', !!CFG.newSpaceMode); if($('newSpaceHint')) $('newSpaceHint').textContent = CFG.newSpaceMode ? '开启中 · 他们知道你找到了这个没有固定选项的新空间' : '关闭中 · 纯原作世界观（开启后他们知道这里是摆脱固定选项的新空间）'; };
  if($('sImmersionSw')) $('sImmersionSw').onclick = ()=>{ CFG.immersionMode = !CFG.immersionMode; $('sImmersionSw').classList.toggle('on', !!CFG.immersionMode); if($('immersionHint')) $('immersionHint').textContent = CFG.immersionMode ? '开启中 · 可真实触碰你，但心里清楚这并非真正的现实' : '关闭中 · 常规互动（开启后可真实触碰你，但深知并非真正现实）'; };
  if($('profCancel')) $('profCancel').onclick = ()=>$('mProfile').classList.remove('on');
  if($('profSave')) $('profSave').onclick = ()=>{
    if($('sName')) CFG.herName = $('sName').value.trim(); if($('sGameName')) CFG.gameName = $('sGameName').value.trim();
    if($('sHerBday')) CFG.herBirthday = $('sHerBday').value.trim(); if($('sUserPersona')) CFG.userPersona = $('sUserPersona').value.trim();
    saveCfg(); $('mProfile').classList.remove('on'); grpToast('档案已保存');
  };

  if($('setBtn')) $('setBtn').onclick = ()=>{
    $('sBase').value = CFG.base||''; $('sModel').value = CFG.model||''; $('sKey').value = CFG.key||'';
    $('sTemp').value = CFG.temp!=null ? CFG.temp : 0.85; if($('sTv')) $('sTv').textContent = $('sTemp').value;
    if($('sHistN')) $('sHistN').value = CFG.histN||20; if($('sMaxTok')) $('sMaxTok').value = CFG.maxTokens||200000;
    if($('phApiBase')) $('phApiBase').value = CFG.phApiBase||''; if($('phApiKey')) $('phApiKey').value = CFG.phApiKey||''; if($('phApiModel')) $('phApiModel').value = CFG.phApiModel||'';
    if($('memApiBase')) $('memApiBase').value = CFG.memApiBase||''; if($('memApiKey')) $('memApiKey').value = CFG.memApiKey||''; if($('memApiModel')) $('memApiModel').value = CFG.memApiModel||'';
    if($('gmApiBase')) $('gmApiBase').value = CFG.gmApiBase||''; if($('gmApiKey')) $('gmApiKey').value = CFG.gmApiKey||''; if($('gmApiModel')) $('gmApiModel').value = CFG.gmApiModel||'';
    if($('touchApiBase')) $('touchApiBase').value = CFG.touchApiBase||''; if($('touchApiKey')) $('touchApiKey').value = CFG.touchApiKey||''; if($('touchApiModel')) $('touchApiModel').value = CFG.touchApiModel||'';
    if($('fishBase')) $('fishBase').value = CFG.fishBase||'https://api.fish.audio/v1/tts'; if($('fishKey')) $('fishKey').value = CFG.fishKey||'';
    if($('fishVc')) $('fishVc').value = CFG.fishVc||''; if($('fishVa')) $('fishVa').value = CFG.fishVa||''; if($('fishVb')) $('fishVb').value = CFG.fishVb||'';
    if(typeof ttsPaint==='function') ttsPaint();
    $('mSet').classList.add('on');
  };
  if($('sTemp')) $('sTemp').oninput = e=>{ if($('sTv')) $('sTv').textContent = e.target.value; };
  if($('setCancel')) $('setCancel').onclick = ()=>$('mSet').classList.remove('on');
  if($('setSave')) $('setSave').onclick = ()=>{
    CFG.base = $('sBase').value.trim(); CFG.model = $('sModel').value.trim(); CFG.key = $('sKey').value.trim();
    const _tv = parseFloat($('sTemp').value); CFG.temp = isNaN(_tv) ? 0.85 : Math.max(0, Math.min(2, _tv)); CFG.histN = parseInt($('sHistN').value,10) || 20; CFG.maxTokens = parseInt($('sMaxTok').value,10) || 200000;
    if($('phApiBase')) CFG.phApiBase = $('phApiBase').value.trim(); if($('phApiKey')) CFG.phApiKey = $('phApiKey').value.trim(); if($('phApiModel')) CFG.phApiModel = $('phApiModel').value.trim();
    if($('memApiBase')) CFG.memApiBase = $('memApiBase').value.trim(); if($('memApiKey')) CFG.memApiKey = $('memApiKey').value.trim(); if($('memApiModel')) CFG.memApiModel = $('memApiModel').value.trim();
    if($('gmApiBase')) CFG.gmApiBase = $('gmApiBase').value.trim(); if($('gmApiKey')) CFG.gmApiKey = $('gmApiKey').value.trim(); if($('gmApiModel')) CFG.gmApiModel = $('gmApiModel').value.trim();
    if($('touchApiBase')) CFG.touchApiBase = $('touchApiBase').value.trim(); if($('touchApiKey')) CFG.touchApiKey = $('touchApiKey').value.trim(); if($('touchApiModel')) CFG.touchApiModel = $('touchApiModel').value.trim();
    if($('fishBase')) CFG.fishBase = $('fishBase').value.trim(); if($('fishKey')) CFG.fishKey = $('fishKey').value.trim();
    if($('fishVc')) CFG.fishVc = $('fishVc').value.trim(); if($('fishVa')) CFG.fishVa = $('fishVa').value.trim(); if($('fishVb')) CFG.fishVb = $('fishVb').value.trim();
    saveCfg(); $('mSet').classList.remove('on'); grpToast('接口设置已保存');
  };
  document.querySelectorAll('.apiPreBtn').forEach(b=>{ b.onclick = ()=>{ $('sBase').value = b.dataset.b||''; $('sModel').value = b.dataset.m||''; grpToast('已填入 '+b.textContent); }; });
  if($('resetAllBtn')) $('resetAllBtn').onclick = async ()=>{
    if(!await ebModalConfirm({ title:'重置全部存档', msg:'确定要清空所有聊天记录、好感、长期记忆与小手机数据并重新开屏吗？（保留 API 与 Key）', danger:true, okText:'立即重置' })) return;
    localStorage.removeItem('eb_state'); sessionStorage.removeItem('eb_splash_done');
    await Promise.race([ebIdb.clearAll(), new Promise(r=>setTimeout(r, 350))]);
    location.reload();
  };
})();

/* ---------- 11. 启动首屏渲染（等所有 6 个模块加载完毕后执行） ---------- */
window.addEventListener('load', ()=>{
  applyAppearance(); applyTheme(); applyBg(); updHud(); render(); triggerSoloFigEnter();
  ebIdb.hydrateState(S).then(()=>setTimeout(()=>ebIdb.pruneOrphans(S), 4000));
  if(typeof openSplash === 'function') openSplash(false);
  setInterval(updateLocPill, 30000);
});

/* ---------- 12. 补齐工具栏完整交互（接口拉取/测试、记忆导入导出与AI整理、Load喜好、日程一键填入、物件发图、全屏） ---------- */
(function bindFullTools(){
  // 1. 全屏按钮
  if($('rotBtn')) $('rotBtn').onclick = async ()=>{
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    try{
      if(fsEl){
        if(document.exitFullscreen) await document.exitFullscreen();
        else if(document.webkitExitFullscreen) document.webkitExitFullscreen();
        return;
      }
      const el = document.documentElement;
      if(el.requestFullscreen) await el.requestFullscreen();
      else if(el.webkitRequestFullscreen) await el.webkitRequestFullscreen({navigationUI:'hide'});
      else grpToast('iOS 请点 Safari 底部「分享→添加到主屏幕」体验全屏');
    }catch(e){ grpToast('当前浏览器不支持网页全屏'); }
  };

  // 2. 物件/CG 确定 -> 弹出「自己查看 / 发给 TA 看」
  let curItemAct = null;
  function urlToCompressed(url, maxSide, quality){
    return new Promise((resolve, reject)=>{
      const img = new Image(); img.crossOrigin = 'anonymous'; img.onerror = reject;
      img.onload = ()=>{
        let w = img.naturalWidth||img.width, h = img.naturalHeight||img.height;
        if(w > maxSide || h > maxSide){ if(w>=h){ h=Math.round(h*maxSide/w); w=maxSide; } else { w=Math.round(w*maxSide/h); h=maxSide; } }
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h); resolve(cv.toDataURL('image/jpeg', quality));
      };
      img.src = url;
    });
  }
  if($('itOk')) $('itOk').onclick = ()=>{
    const sel = document.querySelector('#igrid .it.sel');
    const k = sel && sel.dataset.k;
    if(!k){ grpToast('请先点选一个物件或 CG'); return; }
    const im = document.querySelector('#ipre img[data-k="'+k+'"]');
    const s = im ? (im.getAttribute('data-src') || im.getAttribute('src')) : '';
    const name = ITEM_NAMES[k] || CG_NAMES[k] || k;
    curItemAct = { k, src:s, name };
    $('mItem').classList.remove('on');
    $('itActImg').src = s; $('itActName').textContent = name; $('mItemAct').classList.add('on');
  };
  if($('itActView')) $('itActView').onclick = ()=>{ if(!curItemAct) return; $('mItemAct').classList.remove('on'); showItem(curItemAct.k); };
  if($('itActSend')) $('itActSend').onclick = async ()=>{
    if(!curItemAct) return;
    const it = curItemAct; $('mItemAct').classList.remove('on');
    try{ pendingImg = { full:await urlToCompressed(it.src, 1024, 0.8), thumb:await urlToCompressed(it.src, 220, 0.65), name:it.name }; }
    catch(e){ pendingImg = { full:it.src, thumb:it.src, name:it.name }; }
    $('imgPrevThumb').src = pendingImg.thumb; $('imgPrevName').textContent = '已选：'+it.name; $('imgPrev').classList.add('on');
    inp.focus(); grpToast('已准备好「'+it.name+'」，输入想说的话后发送');
  };

  // 3. 专属档案：Load 专属喜好折叠面板
  function buildFavSettings(){
    const grid = $('favGrid'); if(!grid) return;
    const d = S.data[0] || {}, cust = (d.favCustom && typeof d.favCustom==='object') ? d.favCustom : {};
    let html = '';
    for(const k in FAV_LABEL){
      const opts = (FAV_POOLS[k]||[]).map(v=>'<button type="button" class="favOpt" data-v="'+escHtml(v)+'">'+escHtml(v)+'</button>').join('');
      html += '<div class="fld favFld"><label>'+FAV_LABEL[k]+'</label><input class="favInp" data-k="'+k+'" value="'+escHtml(cust[k]||'')+'" placeholder="随机"><div class="favPop">'+opts+'<button type="button" class="favOpt clr" data-v="">恢复随机</button></div></div>';
    }
    html += '<div class="fld" style="grid-column:1/-1"><label>Load 的生日</label><input id="sLoadBday" value="'+escHtml(loadBdayOf())+'"></div>';
    grid.innerHTML = html;
    grid.querySelectorAll('.favFld').forEach(box=>{
      const inpEl = box.querySelector('.favInp'), pop = box.querySelector('.favPop');
      inpEl.onfocus = ()=>{ grid.querySelectorAll('.favPop.on').forEach(p=>{ if(p!==pop) p.classList.remove('on'); }); pop.classList.add('on'); };
      inpEl.onblur = ()=>setTimeout(()=>pop.classList.remove('on'), 160);
      pop.querySelectorAll('.favOpt').forEach(btn=>{ btn.onpointerdown = e=>{ e.preventDefault(); inpEl.value = btn.dataset.v||''; pop.classList.remove('on'); inpEl.blur(); }; });
    });
  }
  const _oProfBtn = $('profBtn') && $('profBtn').onclick;
  if($('profBtn')) $('profBtn').onclick = ()=>{ _oProfBtn && _oProfBtn(); buildFavSettings(); };
  const _oProfSave = $('profSave') && $('profSave').onclick;
  if($('profSave')) $('profSave').onclick = ()=>{
    if(S.data[0]){
      const cust = {}; document.querySelectorAll('#favGrid .favInp').forEach(el=>{ if(el.value.trim()) cust[el.dataset.k] = el.value.trim(); });
      S.data[0].favCustom = cust;
      if($('sLoadBday') && $('sLoadBday').value.trim()) S.data[0].loadBirthday = $('sLoadBday').value.trim();
      save();
    }
    _oProfSave && _oProfSave();
  };

  // 4. 长期记忆：时间轴显示、AI 一键整理去重、导入/导出/复制
  const _oPaintMemo = paintMemoModal;
  paintMemoModal = function(){
    _oPaintMemo();
    const d = memoTargetObj(memoCurKey), tl = $('memoTimeline');
    if(tl){
      const tks = (d.timeline && typeof d.timeline==='object') ? Object.keys(d.timeline).sort().reverse().slice(0,14) : [];
      tl.innerHTML = tks.length ? tks.map(k=>'<div>'+k+' ｜ 首次 '+d.timeline[k].first+' ～ 最近 '+d.timeline[k].last+'</div>').join('') : '暂无每日时间轴记录（发消息后自动记录）';
    }
  };
  function dlJson(obj, filename){
    try{
      const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], {type:'application/json;charset=utf-8'}));
      const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click();
      setTimeout(()=>{ a.remove(); URL.revokeObjectURL(url); }, 600); grpToast('已开始下载 '+filename);
    }catch(e){ grpToast('当前浏览器不支持下载，请点「复制记忆文本」'); }
  }
  function buildMemoPack(){
    const memos = {}, daily = {};
    CHARS.forEach((c,i)=>{ memos[c.key] = (S.data[i]&&S.data[i].memo)||''; daily[c.key] = { events:(S.data[i]&&S.data[i].dailyEvents)||[], summary:(S.data[i]&&S.data[i].dailySummary)||[] }; });
    memos.grp = (S.grp&&S.grp.memo)||''; daily.grp = { events:(S.grp&&S.grp.dailyEvents)||[], summary:(S.grp&&S.grp.dailySummary)||[] };
    return { type:'emptybox_memo', v:2, exportedAt:getBeijingTime().str, memos, daily };
  }
  function applyImportedJson(rawText){
    let obj = null; try{ obj = JSON.parse(rawText); }catch(e){ grpToast('导入失败：不是合法 JSON'); return; }
    if(obj && obj.type==='emptybox_memo' && obj.memos){
      CHARS.forEach((c,i)=>{ if(obj.memos[c.key]!=null && S.data[i]) S.data[i].memo = String(obj.memos[c.key]); });
      if(obj.memos.grp!=null && S.grp) S.grp.memo = String(obj.memos.grp);
      save(); paintMemoModal(); grpToast('长期记忆导入成功！'); return;
    }
    const st = (obj && obj.type==='emptybox_full' && obj.state) ? obj.state : (obj && obj.data ? obj : null);
    if(st){ S = st; if(!S._desireV1){ CHARS.forEach((_,i)=>{ if(S.data && S.data[i]) S.data[i].mood = 0; }); S._desireV1 = 1; } ebIdb.hydrateState(S); save(); paintMemoModal(); applyTheme(); applyBg(); updHud(); render(); grpToast('完整存档导入成功！'); }
    else grpToast('未识别的存档格式');
  }
  if($('expMemoBtn')) $('expMemoBtn').onclick = ()=>dlJson(buildMemoPack(), 'EmptyBox_长期记忆.json');
  if($('expAllBtn')) $('expAllBtn').onclick = ()=>dlJson({ type:'emptybox_full', v:1, exportedAt:getBeijingTime().str, state:S }, 'EmptyBox_完整存档.json');
  if($('copyMemoBtn')) $('copyMemoBtn').onclick = async ()=>{
    const str = JSON.stringify(buildMemoPack(), null, 2);
    try{ await navigator.clipboard.writeText(str); grpToast('已复制到剪贴板'); }catch(e){ grpToast('复制失败'); }
  };
  if($('impFileBtn') && $('impFileInp')){
    $('impFileBtn').onclick = ()=>{ $('impFileInp').value=''; $('impFileInp').click(); };
    $('impFileInp').onchange = ()=>{ const f = $('impFileInp').files && $('impFileInp').files[0]; if(!f) return; const rd = new FileReader(); rd.onload = ev=>applyImportedJson(ev.target.result); rd.readAsText(f, 'utf-8'); };
  }
  if($('impTextBtn')) $('impTextBtn').onclick = async ()=>{
    const r = await ebModalPrompt({ title:'粘贴导入记忆 / 存档', fields:[{key:'v', label:'JSON 文本', type:'textarea', placeholder:'请粘贴之前导出的 JSON 文本'}], okText:'导入' });
    if(r && r.v.trim()) applyImportedJson(r.v.trim());
  };
  const DEFAULT_NORM_SUM_PROMPT = '请把下面这段她与角色的近期对话浓缩成一段详细摘要（120～180字，不要换行、不要加前缀）。务必保留：1. 发生了什么事/聊了什么核心话题；2. 角色的关键态度、情绪波动、吃醋或亲密互动细节与原话关键词；3. 两人之间是否定下了后续约定，方便之后自然接话。';
  let normSumBusy = false;
  async function summarizeNormalMemory(key, manual){
    if(normSumBusy) return;
    const d = memoTargetObj(key);
    if(!d) return;
    const rawList = key === 'grp'
      ? (d.msgs || []).slice(-20)
      : (d.msgs || []).filter(m => !m.g && !m.wx).slice(-20);
    if(rawList.length < 2){
      if(manual) grpToast('近期对话太少，暂无需总结');
      return;
    }
    const api = getMemApi();
    if(!api.enabled){
      if(manual) grpToast('请先在接口设置中开启记忆 API');
      return;
    }
    normSumBusy = true;
    if(manual) grpToast('正在总结近期对话…');
    try{
      const whoNm = key === 'grp' ? '众人' : ((CHARS.find(c=>c.key===key)||CHARS[0]).disp || '他');
      const transcript = rawList.map(m => (m.r === 'user' ? '她' : (m.k ? ((CHARS.find(c=>c.key===m.k)||{}).disp || whoNm) : whoNm)) + '：' + stripMeta(m.c)).join('\n');
      const sysPrompt = (CFG.memSumPrompt && CFG.memSumPrompt.trim()) ? CFG.memSumPrompt.trim() : DEFAULT_NORM_SUM_PROMPT;
      const res = await fetch(api.base, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Authorization':'Bearer ' + api.key },
        body: JSON.stringify({ model:api.model, temperature:0.3, max_tokens:ebMaxTok(1024), messages:[{ role:'system', content:sysPrompt }, { role:'user', content:transcript }] })
      });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      if(out){
        d.dailySummary = d.dailySummary || [];
        d.dailySummary.push({ date: bjDateKey(), text: out.replace(/\s+/g, ' ').slice(0, 320) });
        if(d.dailySummary.length > 24) d.dailySummary.shift();
        d._lastSumCount = (d.msgs || []).filter(m => !m.g && !m.wx).length;
        save();
        if($('mMemo') && $('mMemo').classList.contains('on')) paintMemoModal();
        if(manual) grpToast('对话总结已写入每日时间轴 ✓');
      }
    }catch(e){
      if(manual) grpToast('总结失败：请检查记忆 API 设置');
    }finally{
      normSumBusy = false;
    }
  }
  window.maybeAutoSummarizeNormal = function(ci){
    const ch = CHARS[ci], d = S.data[ci];
    if(!ch || !d) return;
    const cnt = (d.msgs || []).filter(m => !m.g && !m.wx).length;
    const last = d._lastSumCount | 0;
    if(cnt - last >= 20 && ebShouldRt('memo_sum')){
      d._lastSumCount = cnt;
      summarizeNormalMemory(ch.key, false);
    }
  };
  const _oPaintMemo2 = paintMemoModal;
  paintMemoModal = function(){
    _oPaintMemo2();
    if($('memoSumPrompt')) $('memoSumPrompt').value = CFG.memSumPrompt || '';
  };
  if($('memoSumPrompt')) $('memoSumPrompt').onchange = ()=>{ CFG.memSumPrompt = $('memoSumPrompt').value.trim(); saveCfg(); grpToast('总结要求已保存'); };
  if($('memoSumNowBtn')) $('memoSumNowBtn').onclick = ()=>{
    if($('memoSumPrompt')){ CFG.memSumPrompt = $('memoSumPrompt').value.trim(); saveCfg(); }
    summarizeNormalMemory(memoCurKey, true);
  };

  // 日程提前 5 分钟主动提醒引擎（支持具体时间 HH:MM 及 上午/下午/晚上 时段）
  function checkCalendarReminders(){
    try{
      if(document.querySelector('.ebPopMask')) return;
      const dk = bjDateKey();
      const evs = (S.calendar && S.calendar[dk]) || [];
      if(!evs.length) return;
      const hm = bjTimeHM().split(':');
      const nowMin = (parseInt(hm[0], 10) || 0) * 60 + (parseInt(hm[1], 10) || 0);
      let remMap = {};
      try{ remMap = JSON.parse(localStorage.getItem('eb_cal_reminded') || '{}'); }catch(e){}
      if(remMap._dk !== dk) remMap = { _dk: dk };
      for(let i = 0; i < evs.length; i++){
        const ev = evs[i];
        if(!ev || !ev.t) continue;
        const tmStr = String(ev.tm || '').trim();
        let targetMin = -1, dispTm = tmStr;
        const mt = tmStr.match(/(\d{1,2})[:：](\d{2})/);
        if(mt){
          targetMin = (parseInt(mt[1], 10) || 0) * 60 + (parseInt(mt[2], 10) || 0);
          dispTm = String(mt[1]).padStart(2,'0') + ':' + mt[2];
        }else if(tmStr.includes('上午')){ targetMin = 9 * 60; dispTm = '上午 09:00'; }
        else if(tmStr.includes('下午')){ targetMin = 14 * 60; dispTm = '下午 14:00'; }
        else if(tmStr.includes('晚上')){ targetMin = 19 * 60 + 30; dispTm = '晚上 19:30'; }
        if(targetMin < 0) continue;
        const diff = targetMin - nowMin;
        const rk = dk + '|' + tmStr + '|' + ev.t;
        if(diff >= 0 && diff <= 5 && !remMap[rk]){
          remMap[rk] = 1;
          try{ localStorage.setItem('eb_cal_reminded', JSON.stringify(remMap)); }catch(e){}
          const mask = document.createElement('div');
          mask.className = 'ebPopMask';
          mask.innerHTML = '<div class="ebPopCard">'
            + '<div class="ebPopTitle">日程提醒 · ' + escHtml(dispTm) + '</div>'
            + '<div class="ebPopMsg">' + (diff === 0 ? '到时间啦：' : ('还有 ' + diff + ' 分钟：')) + '\n' + escHtml(ev.t) + '</div>'
            + '<div class="ebPopBtns"><button type="button" class="ebPopBtn pri" data-ok="1">知道了</button></div>'
            + '</div>';
          document.body.appendChild(mask);
          const closeRem = ()=>{ if(mask.classList.contains('closing')) return; mask.classList.add('closing'); setTimeout(()=>mask.remove(), 185); };
          mask.querySelector('[data-ok]').onclick = closeRem;
          break;
        }
      }
    }catch(e){}
  }
  setTimeout(checkCalendarReminders, 5000);
  setInterval(checkCalendarReminders, 30000);

  if($('memoAiCleanBtn')) $('memoAiCleanBtn').onclick = async ()=>{
    const ta = $('memoArea'), raw = ta ? ta.value.trim() : ''; if(!raw){ grpToast('当前永久档案为空'); return; }
    const api = getMemApi();
    if(!api.enabled){ ta.value = [...new Set(raw.split('\n').map(s=>s.trim()).filter(Boolean))].join('\n'); grpToast('已完成本地重复行清理'); return; }
    grpToast('正在整理并去重长期记忆…');
    try{
      const res = await fetch(api.base, { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key}, body:JSON.stringify({ model:api.model, temperature:0.2, max_tokens:ebMaxTok(1024), messages:[{role:'system', content:'请整理合并下面这份用户永久记忆档案：去除重复和冲突项（保留最新），每条一行以 "- " 开头，简洁清晰。'},{role:'user', content:raw}] }) });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      if(out){ ta.value = out; saveMemoAreaToData(memoCurKey); save(); grpToast('AI 整理去重完成！'); }
    }catch(e){ grpToast('整理失败：请检查 API 设置'); }
  };

  // 5. 日程：按人设一键填入
  if($('calAiFillBtn')) $('calAiFillBtn').onclick = async ()=>{
    const b = new Date(bjDateKey()+'T00:00:00'), mon = new Date(b.getTime() - ((b.getDay()||7)-1)*86400000);
    const wks = [0,1,2,3,4,5,6].map(i=>{ const d = new Date(mon.getTime()+i*86400000); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); });
    const api = getMemApi();
    if(!api.enabled || !ebShouldRt('cal_ai')){
      const demo = [['睡懒觉','去图书馆','逛夜市'],['画画','喝奶茶','听歌'],['整理房间','驿站拿快递','追剧'],['出门散步','去画室','写日记'],['逛街','咖啡馆','听乐队演出'],['补觉','做甜品','看电影'],['买菜','做饭','早点休息']];
      wks.forEach((dk, i)=>{ S.calendar[dk] = [{tm:'上午',t:demo[i][0]},{tm:'下午',t:demo[i][1]},{tm:'晚上',t:demo[i][2]}]; });
      save(); if($('calTabWeek')) $('calTabWeek').click(); grpToast('已按默认模板填入本周日程'); return;
    }
    grpToast('正在按人设生成一周三时段日程…');
    try{
      const res = await fetch(api.base, { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key}, body:JSON.stringify({ model:api.model, temperature:0.85, max_tokens:ebMaxTok(), messages:[{role:'user', content:'根据用户人设：「'+(CFG.userPersona||'喜欢宅家、逛街、画画的女生')+'」，为这7天（'+wks.join('、')+'）每天生成上午、下午、晚上3条简短日程（8字内）。返回纯JSON数组，每项含 d, tm, t。'}] }) });
      const txt = String((await res.json())?.choices?.[0]?.message?.content||'').replace(/```json|```/gi,'').trim();
      const i0 = txt.indexOf('['), i1 = txt.lastIndexOf(']');
      if(i0>=0 && i1>i0){
        JSON.parse(txt.slice(i0,i1+1)).forEach(it=>{ if(it.d && it.t){ S.calendar[it.d] = (S.calendar[it.d]||[]).filter(e=>e.tm!==it.tm); S.calendar[it.d].push({tm:String(it.tm||'上午'), t:String(it.t)}); } });
        save(); if($('calTabWeek')) $('calTabWeek').click(); grpToast('已一键填入三时段日程！');
      }
    }catch(e){ grpToast('生成失败：请检查 API 设置'); }
  };

  // 6. 接口设置：独立 API 开关、自动互动三档、拉取模型列表/选模型弹窗/测试连接
  function syncApiSegs(){
    const setSeg = (segId, attr, val, boxId)=>{
      const v = val === 'custom' ? 'custom' : 'follow';
      document.querySelectorAll('#'+segId+' .segBtn').forEach(b=>b.classList.toggle('on', b.getAttribute(attr)===v));
      if(boxId && $(boxId)) $(boxId).style.display = v==='custom' ? 'block' : 'none';
    };
    setSeg('phApiModeSeg', 'data-pm', CFG.phApiMode||'follow', 'phApiCustomBox');
    setSeg('memApiModeSeg', 'data-mm', CFG.memApiMode||'follow', 'memApiCustomBox');
    setSeg('gmApiModeSeg', 'data-gm', CFG.gmApiMode||'follow', 'gmApiCustomBox');
    setSeg('touchApiModeSeg', 'data-tm', CFG.touchApiMode||'follow', 'touchApiCustomBox');
    const f = CFG.rtFlags || {};
    document.querySelectorAll('#rtDetails .safeSw[data-rt]').forEach(sw=>{
      sw.classList.toggle('on', f[sw.dataset.rt] !== false);
    });
  }
  document.querySelectorAll('#rtDetails .safeSw[data-rt]').forEach(sw=>{
    sw.onclick = ()=>{
      CFG.rtFlags = CFG.rtFlags || {};
      const k = sw.dataset.rt;
      CFG.rtFlags[k] = !(CFG.rtFlags[k] !== false);
      saveCfg(); syncApiSegs();
    };
  });
  if($('rtAllOnBtn')) $('rtAllOnBtn').onclick = ()=>{ CFG.rtFlags = CFG.rtFlags || {}; RT_KEYS.forEach(k=>{ CFG.rtFlags[k] = true; }); saveCfg(); syncApiSegs(); grpToast('已全部开启实时 API 互动'); };
  if($('rtAllOffBtn')) $('rtAllOffBtn').onclick = ()=>{ CFG.rtFlags = CFG.rtFlags || {}; RT_KEYS.forEach(k=>{ CFG.rtFlags[k] = false; }); saveCfg(); syncApiSegs(); grpToast('已全部关闭（仅走本地预设）'); };
  document.querySelectorAll('#phApiModeSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.phApiMode = b.dataset.pm; syncApiSegs(); }; });
  document.querySelectorAll('#memApiModeSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.memApiMode = b.dataset.mm; syncApiSegs(); }; });
  document.querySelectorAll('#gmApiModeSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.gmApiMode = b.dataset.gm; syncApiSegs(); }; });
  document.querySelectorAll('#touchApiModeSeg .segBtn').forEach(b=>{ b.onclick = ()=>{ CFG.touchApiMode = b.dataset.tm; syncApiSegs(); }; });
  const _oSetBtn = $('setBtn') && $('setBtn').onclick;
  if($('setBtn')) $('setBtn').onclick = ()=>{ _oSetBtn && _oSetBtn(); syncApiSegs(); };

  async function fetchModelsFor(baseInp, keyInp, modelInp, titleTxt){
    const bVal = (baseInp && baseInp.value.trim()) || ($('sBase') && $('sBase').value.trim()) || '';
    const kVal = (keyInp && keyInp.value.trim()) || ($('sKey') && $('sKey').value.trim()) || '';
    const url = ebModelsEndpoint(bVal); if(!url){ grpToast('请先填写 Base URL'); return; }
    grpToast('正在拉取模型列表…');
    try{
      const js = await (await fetch(url, { headers: kVal ? {'Authorization':'Bearer '+kVal} : {} })).json();
      const ids = (Array.isArray(js.data)?js.data:(Array.isArray(js.models)?js.models:[])).map(x=>x.id||x.name||x).filter(Boolean);
      if(!ids.length){ grpToast('未拉取到模型'); return; }
      if($('mpTitle')) $('mpTitle').textContent = (titleTxt||'选择模型')+'（共 '+ids.length+' 个）';
      const draw = kw=>{
        const flt = kw ? ids.filter(x=>x.toLowerCase().includes(kw.toLowerCase())) : ids;
        $('mpList').innerHTML = flt.map(id=>'<button type="button" class="mpItem" data-id="'+escHtml(id)+'">'+escHtml(id)+'</button>').join('');
        $('mpList').querySelectorAll('.mpItem').forEach(btn=>{ btn.onclick = ()=>{ if(modelInp) modelInp.value = btn.dataset.id||''; $('mModelPick').classList.remove('on'); grpToast('已选择：'+(btn.dataset.id||'')); }; });
      };
      if($('mpSearch')){ $('mpSearch').value = ''; $('mpSearch').oninput = e=>draw(e.target.value.trim()); }
      draw(''); $('mModelPick').classList.add('on');
    }catch(e){ grpToast('拉取失败：接口不支持 /models 或跨域受限'); }
  }
  async function testConnFor(baseInp, keyInp, modelInp){
    const url = ebApiEndpoint((baseInp&&baseInp.value.trim())||($('sBase')&&$('sBase').value.trim()));
    const key = (keyInp&&keyInp.value.trim())||($('sKey')&&$('sKey').value.trim());
    const model = (modelInp&&modelInp.value.trim())||($('sModel')&&$('sModel').value.trim());
    if(!url || !key || !model){ grpToast('请先填好 URL、Key 和模型名'); return; }
    grpToast('正在测试连接…');
    try{
      const js = await (await fetch(url, { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+key}, body:JSON.stringify({ model, max_tokens:ebMaxTok(512), messages:[{role:'user', content:'回复：好'}] }) })).json();
      if(js?.choices?.[0]?.message) grpToast('连接成功！模型响应正常 ✓');
      else grpToast('返回异常：'+String(js?.error?.message||'').slice(0,50));
    }catch(e){ grpToast('连接失败：请检查地址或跨域设置'); }
  }
  if($('mpClose')) $('mpClose').onclick = ()=>$('mModelPick').classList.remove('on');
  if($('sFetchModels')) $('sFetchModels').onclick = ()=>fetchModelsFor($('sBase'), $('sKey'), $('sModel'), '选择主模型');
  if($('sOpenModelPick')) $('sOpenModelPick').onclick = ()=>fetchModelsFor($('sBase'), $('sKey'), $('sModel'), '选择主模型');
  if($('sTestConn')) $('sTestConn').onclick = ()=>testConnFor($('sBase'), $('sKey'), $('sModel'));
  if($('phFetchModels')) $('phFetchModels').onclick = ()=>fetchModelsFor($('phApiBase'), $('phApiKey'), $('phApiModel'), '选择小手机模型');
  if($('phOpenModelPick')) $('phOpenModelPick').onclick = ()=>fetchModelsFor($('phApiBase'), $('phApiKey'), $('phApiModel'), '选择小手机模型');
  if($('phTestConn')) $('phTestConn').onclick = ()=>testConnFor($('phApiBase'), $('phApiKey'), $('phApiModel'));
  if($('memFetchModels')) $('memFetchModels').onclick = ()=>fetchModelsFor($('memApiBase'), $('memApiKey'), $('memApiModel'), '选择记忆模型');
  if($('memOpenModelPick')) $('memOpenModelPick').onclick = ()=>fetchModelsFor($('memApiBase'), $('memApiKey'), $('memApiModel'), '选择记忆模型');
  if($('memTestConn')) $('memTestConn').onclick = ()=>testConnFor($('memApiBase'), $('memApiKey'), $('memApiModel'));
  if($('gmFetchModels')) $('gmFetchModels').onclick = ()=>fetchModelsFor($('gmApiBase'), $('gmApiKey'), $('gmApiModel'), '选择小游戏模型');
  if($('gmOpenModelPick')) $('gmOpenModelPick').onclick = ()=>fetchModelsFor($('gmApiBase'), $('gmApiKey'), $('gmApiModel'), '选择小游戏模型');
  if($('gmTestConn')) $('gmTestConn').onclick = ()=>testConnFor($('gmApiBase'), $('gmApiKey'), $('gmApiModel'));
  if($('touchFetchModels')) $('touchFetchModels').onclick = ()=>fetchModelsFor($('touchApiBase'), $('touchApiKey'), $('touchApiModel'), '选择触摸互动模型');
  if($('touchOpenModelPick')) $('touchOpenModelPick').onclick = ()=>fetchModelsFor($('touchApiBase'), $('touchApiKey'), $('touchApiModel'), '选择触摸互动模型');
  if($('touchTestConn')) $('touchTestConn').onclick = ()=>testConnFor($('touchApiBase'), $('touchApiKey'), $('touchApiModel'));
})();


/* ---------- 13. 立绘八区触摸系统、嘴唇三选一、换装即时评价与实时亲密模式 ---------- */
const INTIMATE_PROMPT_CORE = _T.intimatePromptCore || '';

(function initTouchAndIntimate(){
  const TOUCH_COOL_MS = 450;
  const CHAIN_RESET_MS = 3000; // 3 秒内算连续点击
  let lastTouchAt = 0, touchBubT = null;
  const chainState = { ci:-1, zone:'', count:0, at:0 };
  const lastPickMap = {};

  // 统一热区配置引擎：按实拍截图逐套精调 + 全角色新增「喉结」热区
  function getSpriteBoxes(src){
    const s = String(src || '');
    const C = {
      head:'rgba(130,200,255,.22)', ear:'rgba(255,190,120,.28)', cheek:'rgba(255,220,160,.22)',
      lips:'rgba(255,110,160,.36)', neck:'rgba(255,130,210,.34)', chest:'rgba(180,150,255,.22)',
      waist:'rgba(255,160,210,.26)', groin:'rgba(255,90,130,.28)', hand:'rgba(130,240,190,.22)'
    };

    // p2: Load 校服2 (c_think) — 删左手、删右耳；右手右移；脸向右下扩；嘴向右下移；新增喉结
    if(/c_think/.test(s)){
      return [
        ['head',  '头',   0.34, 0.66, 0.00, 0.095, C.head],
        ['ear',   '左耳', 0.33, 0.39, 0.105,0.155, C.ear],
        ['cheek', '脸',   0.39, 0.64, 0.095,0.155, C.cheek],
        ['lips',  '嘴',   0.46, 0.58, 0.155,0.185, C.lips],
        ['neck',  '喉结', 0.43, 0.57, 0.185,0.220, C.neck],
        ['chest', '胸',   0.25, 0.75, 0.22, 0.40,  C.chest],
        ['waist', '腰',   0.26, 0.74, 0.40, 0.53,  C.waist],
        ['groin', '敏感', 0.30, 0.70, 0.53, 0.90,  C.groin],
        ['hand',  '右手', 0.63, 0.80, 0.18, 0.29,  C.hand]
      ];
    }

    // p3: 左见 夹克 (a_jk) — 头左移；脸右侧收窄；右耳上移紧贴脸右侧；左手上移留正方形小块；新增喉结
    if(/a_jk/.test(s)){
      return [
        ['head',  '头',   0.220,0.580,0.00, 0.110, C.head],
        ['ear',   '右耳', 0.490,0.560,0.112,0.165, C.ear],
        ['cheek', '脸',   0.285,0.490,0.110,0.163, C.cheek],
        ['lips',  '嘴',   0.340,0.460,0.163,0.197, C.lips],
        ['neck',  '喉结', 0.340,0.480,0.197,0.250, C.neck],
        ['chest', '胸',   0.195,0.695,0.250,0.450, C.chest],
        ['waist', '腰',   0.205,0.685,0.450,0.580, C.waist],
        ['groin', '敏感', 0.245,0.645,0.580,0.920, C.groin],
        ['hand',  '左手', 0.055,0.205,0.405,0.515, C.hand],
        ['hand',  '右手', 0.695,0.900,0.480,0.760, C.hand]
      ];
    }

    // 左见 校服 & 狗狗睡衣（同位置）+ 新增喉结
    if(/a_pj/.test(s) || /sprites\/a_/.test(s)){
      return [
        ['head',  '头',   0.298,0.658,0.00, 0.120, C.head],
        ['ear',   '左耳', 0.280,0.350,0.105,0.160, C.ear],
        ['cheek', '脸',   0.358,0.598,0.120,0.173, C.cheek],
        ['lips',  '嘴',   0.390,0.510,0.173,0.208, C.lips],
        ['neck',  '喉结', 0.390,0.530,0.208,0.260, C.neck],
        ['chest', '胸',   0.228,0.728,0.260,0.460, C.chest],
        ['waist', '腰',   0.238,0.718,0.460,0.590, C.waist],
        ['groin', '敏感', 0.278,0.678,0.590,0.920, C.groin],
        ['hand',  '左手', 0.000,0.220,0.500,0.780, C.hand],
        ['hand',  '右手', 0.728,0.935,0.500,0.760, C.hand]
      ];
    }

    // p4: 林创 便服 (b_casual) — 右耳上移；新增喉结
    if(/b_casual/.test(s)){
      return [
        ['head',  '头',   0.340,0.700,0.010,0.135, C.head],
        ['ear',   '右耳', 0.640,0.710,0.132,0.186, C.ear],
        ['cheek', '脸',   0.400,0.640,0.135,0.188, C.cheek],
        ['lips',  '嘴',   0.460,0.580,0.188,0.220, C.lips],
        ['neck',  '喉结', 0.440,0.580,0.220,0.260, C.neck],
        ['chest', '胸',   0.240,0.740,0.260,0.460, C.chest],
        ['waist', '腰',   0.250,0.730,0.460,0.580, C.waist],
        ['groin', '敏感', 0.290,0.690,0.580,0.920, C.groin],
        ['hand',  '右手', 0.730,0.900,0.430,0.560, C.hand]
      ];
    }

    // 林创 校服 (sprites/b_) + 新增喉结
    if(/sprites\/b_/.test(s)){
      return [
        ['head',  '头',   0.315,0.675,0.000,0.120, C.head],
        ['ear',   '左耳', 0.305,0.375,0.100,0.155, C.ear],
        ['cheek', '脸',   0.375,0.615,0.120,0.168, C.cheek],
        ['lips',  '嘴',   0.435,0.555,0.168,0.202, C.lips],
        ['neck',  '喉结', 0.425,0.565,0.202,0.260, C.neck],
        ['chest', '胸',   0.245,0.745,0.260,0.460, C.chest],
        ['waist', '腰',   0.255,0.735,0.460,0.580, C.waist],
        ['groin', '敏感', 0.295,0.695,0.580,0.920, C.groin],
        ['hand',  '左手', 0.055,0.245,0.520,0.800, C.hand]
      ];
    }

    // p1: Load 校服1 及围裙 / 裸上身 / 黑T / 换装（按 CSS top/height 精确换算，确保围裙与裸上身和校服1屏幕像素完全一致）
    const baseLoad = [
      ['head',  '头',   0.285,0.680,0.000,0.120, C.head],
      ['ear',   '左耳', 0.275,0.345,0.115,0.170, C.ear],
      ['ear',   '右耳', 0.620,0.690,0.115,0.170, C.ear],
      ['cheek', '脸',   0.345,0.620,0.120,0.176, C.cheek],
      ['lips',  '嘴',   0.440,0.560,0.176,0.210, C.lips],
      ['neck',  '喉结', 0.425,0.575,0.210,0.260, C.neck],
      ['chest', '胸',   0.250,0.750,0.260,0.460, C.chest],
      ['waist', '腰',   0.260,0.740,0.460,0.580, C.waist],
      ['groin', '敏感', 0.300,0.700,0.580,0.920, C.groin],
      ['hand',  '左手', 0.090,0.250,0.420,0.540, C.hand],
      ['hand',  '右手', 0.750,0.910,0.420,0.540, C.hand]
    ];
    // Load 裸上身（脸收窄、双耳贴脸内收、双乳上移嵌入胸口中间、腹肌向下扩大）
    if(/c_bare/.test(s)){
      return [
        ['head',     '头',   0.340,0.660,0.075,0.178, C.head],
        ['ear',      '左耳', 0.350,0.405,0.172,0.220, C.ear],
        ['ear',      '右耳', 0.595,0.650,0.172,0.220, C.ear],
        ['cheek',    '脸',   0.405,0.595,0.178,0.226, C.cheek],
        ['lips',     '嘴',   0.450,0.550,0.226,0.256, C.lips],
        ['neck',     '喉结', 0.440,0.560,0.256,0.298, C.neck],
        ['clavicle', '锁骨', 0.330,0.670,0.298,0.354, 'rgba(255,175,215,.30)'],
        ['nipple',   '左乳', 0.338,0.433,0.405,0.456, 'rgba(255,105,165,.42)'],
        ['nipple',   '右乳', 0.567,0.662,0.405,0.456, 'rgba(255,105,165,.42)'],
        ['chest',    '胸',   0.315,0.685,0.354,0.458, C.chest],
        ['abs',      '腹肌', 0.330,0.670,0.458,0.655, 'rgba(255,150,195,.32)'],
        ['groin',    '敏感', 0.360,0.640,0.655,0.890, C.groin],
        ['hand',     '左手', 0.210,0.330,0.440,0.545, C.hand],
        ['hand',     '右手', 0.670,0.790,0.440,0.545, C.hand]
      ];
    }
    // Load 围裙（脸左侧内收、左耳贴脸内收、右耳微左移、嘴微上移、左右手向里收拢）
    if(/c_ap/.test(s)){
      return [
        ['head',  '头',   0.330,0.644,0.078,0.184, C.head],
        ['ear',   '左耳', 0.350,0.405,0.179,0.228, C.ear],
        ['ear',   '右耳', 0.585,0.640,0.179,0.228, C.ear],
        ['cheek', '脸',   0.405,0.585,0.184,0.224, C.cheek],
        ['lips',  '嘴',   0.452,0.548,0.224,0.256, C.lips],
        ['neck',  '喉结', 0.440,0.560,0.256,0.307, C.neck],
        ['chest', '胸',   0.300,0.700,0.307,0.483, C.chest],
        ['waist', '腰',   0.308,0.692,0.483,0.588, C.waist],
        ['groin', '敏感', 0.340,0.660,0.588,0.888, C.groin],
        ['hand',  '左手', 0.205,0.315,0.448,0.553, C.hand],
        ['hand',  '右手', 0.685,0.795,0.448,0.553, C.hand]
      ];
    }
    return baseLoad;
  }

  function detectZone(clientX, clientY){
    const rect = fig.getBoundingClientRect();
    if(!rect.width || !rect.height) return null;
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    const boxes = getSpriteBoxes(fig.getAttribute('src'));
    for(let i = 0; i < boxes.length; i++){
      const b = boxes[i];
      if(rx >= b[2] && rx <= b[3] && ry >= b[4] && ry <= b[5]) return b[0];
    }
    return null;
  }

  const ZONE_LABEL = {
    head:'摸头', ear:'耳朵', cheek:'戳脸', lips:'嘴唇', neck:'喉结',
    clavicle:'锁骨', nipple:'乳头', abs:'腹肌', chest:'胸口 / 衣领', waist:'腰部', groin:'敏感处', hand:'牵手'
  };

  const TOUCH_POOL = _T.touchPool || {};
  const KISS_POOL  = _T.kissPool  || {};
  const BARE_POOL  = _T.barePool  || {};
  const NECK_POOL  = _T.neckPool  || {};

  function ensureTouchBub(){
    let el = $('touchBub');
    if(!el){
      el = document.createElement('div');
      el.id = 'touchBub';
      el.onclick = ()=>{ el.classList.remove('on','burst'); clearTimeout(touchBubT); };
      document.body.appendChild(el);
    }
    return el;
  }

  function showTouchBubble(zoneName, text, isBurst){
    const el = ensureTouchBub();
    el.classList.toggle('burst', !!isBurst);
    el.innerHTML = '<span class="tbTag">✦ ' + escHtml(zoneName) + '</span>' + fmt(quoteLine(text));
    el.classList.add('on');
    clearTimeout(touchBubT);
    const stay = Math.max(4000, Math.min(6800, 2800 + String(text||'').length * 65));
    touchBubT = setTimeout(()=>el.classList.remove('on','burst'), stay);
  }

  const FX_PALETTE = {
    c: { c:'rgba(214,204,246,.62)', g:'rgba(186,172,234,.36)', h:'rgba(238,194,244,.92)', hg:'rgba(212,158,232,.52)' },
    a: { c:'rgba(248,192,202,.62)', g:'rgba(236,148,162,.36)', h:'rgba(255,186,204,.92)', hg:'rgba(242,138,166,.52)' },
    b: { c:'rgba(194,226,255,.64)', g:'rgba(154,202,250,.38)', h:'rgba(228,208,255,.92)', hg:'rgba(182,198,252,.52)' }
  };
  const HEART_SVG = '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  function spawnTouchFx(x, y, isHot, desireAdd){
    const layer = $('touchFxLayer'); if(!layer) return;
    const ck = (CHARS[S.cur] && CHARS[S.cur].key) || 'c';
    const pal = FX_PALETTE[ck] || FX_PALETTE.c;
    const vars = '--fx-c:'+pal.c+';--fx-g:'+pal.g+';--fx-h:'+pal.h+';--fx-hg:'+pal.hg+';';
    const mk = (cls, css, html)=>{
      const d = document.createElement('div'); d.className = cls; d.style.cssText = vars + css;
      if(html) d.innerHTML = html;
      layer.appendChild(d); setTimeout(()=>d.remove(), 1000);
      return d;
    };
    mk('tfxRing', 'left:'+x+'px;top:'+y+'px');
    if(isHot){
      mk('tfxHeart', 'left:'+x+'px;top:'+y+'px', HEART_SVG);
    }
    const n = isHot ? 5 : 4;
    for(let i=0; i<n; i++){
      const ang = (Math.PI * 2 * i / n) + (Math.random() * 0.6 - 0.3);
      const dist = 20 + Math.random() * 22;
      mk('tfxDot', 'left:'+x+'px;top:'+y+'px;--dx:'+(Math.cos(ang)*dist).toFixed(1)+'px;--dy:'+(Math.sin(ang)*dist - 12).toFixed(1)+'px');
    }
    if(desireAdd > 0){
      const fl = mk('tfxFloat', 'left:'+x+'px;top:'+(y - 22)+'px');
      fl.textContent = '+情欲 ' + desireAdd;
    }
  }

  const BARE_CHEST_POOL = _T.bareChestPool || { first:[], burst:[] };

  function pickPresetLine(ck, zone, stageKey){
    const isBareChest = (ck === 'c' && zone === 'chest' && (CHARS[0].outfit === 'bare' || /c_bare/.test(String(fig.getAttribute('src')||''))));
    const pool = isBareChest ? (BARE_CHEST_POOL[stageKey] || []) : ((TOUCH_POOL[ck] && TOUCH_POOL[ck][zone] && TOUCH_POOL[ck][zone][stageKey]) || []);
    if(!pool.length) return { emo:'blush', t:'……别乱摸。' };
    const mk = ck + '_' + zone + '_' + stageKey;
    let idx = Math.floor(Math.random() * pool.length);
    if(pool.length > 1 && lastPickMap[mk] === idx) idx = (idx + 1) % pool.length;
    lastPickMap[mk] = idx;
    const it = pool[idx]; return { emo: it.emo, t: ebTpl(it.t) };
  }

  /* 嘴唇四选一居中毛玻璃弹窗（偷吻 / 轻吻 / 逗吻 / 深吻） */
  function openKissMenu(x, y){
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const ch = CHARS[S.cur] || CHARS[0];
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">亲吻 · ' + escHtml(ch.disp || ch.name) + '</div>'
      + '<div class="ebPopMsg">凑近了他的唇边，你想怎么亲？</div>'
      + '<div class="ebPopBtns" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
      + '<button type="button" class="ebPopBtn" data-k="steal">偷吻</button>'
      + '<button type="button" class="ebPopBtn" data-k="peck">轻吻</button>'
      + '<button type="button" class="ebPopBtn" data-k="tease">逗吻</button>'
      + '<button type="button" class="ebPopBtn pri" data-k="deep">深吻</button>'
      + '</div><div class="ebPopBtns" style="margin-top:8px"><button type="button" class="ebPopBtn" data-c="1">取消</button></div></div>';
    document.body.appendChild(mask);
    const cBtn = mask.querySelector('[data-c]'); if(cBtn) cBtn.onclick = ()=>{ mask.classList.add('closing'); setTimeout(()=>mask.remove(), 185); };
    mask.querySelectorAll('[data-k]').forEach(btn=>{
      btn.onclick = ()=>{ const k = btn.dataset.k; mask.remove(); triggerKiss(k, x, y); };
    });
  }

  async function triggerKiss(kind, x, y){
    const ci = S.cur, ch = CHARS[ci], d = S.data[ci];
    if(!ch || !d) return;
    const KLABEL = { steal:'偷吻', peck:'轻吻', tease:'逗吻', deep:'深吻' };
    const KDESC = { steal:'偷吻了一下就撤开', peck:'温柔地轻吻了一下', tease:'若即若离地擦过唇瓣故意逗弄让你着急', deep:'热烈地深吻了上来' };
    const fb = (KISS_POOL[ch.key] && KISS_POOL[ch.key][kind]) || KISS_POOL.c.steal;
    const isHot = (kind === 'deep' || kind === 'tease' || kind === 'peck');
    d.mood = Math.min(100, (d.mood|0) + fb.desire);
    d.love = Math.min(100, (d.love|0) + (kind==='deep' ? 3 : 2));
    d.lastEmo = fb.emo || ch.base;
    showFig(d.lastEmo, false);
    updHud();
    spawnTouchFx(x, y, isHot, fb.desire);
    d.lastTouchHint = '她刚才凑过来对你「' + KLABEL[kind] + '」（' + KDESC[kind] + '），气氛很暧昧。';

    let line = ebTpl(fb.t);
    const tApi = getTouchApi();
    if(tApi.enabled && ebShouldRt('touch')){
      showTouchBubble('嘴唇 · ' + KLABEL[kind], '……', kind==='deep' || kind==='tease');
      try{
        const msgs = buildMessages();
        msgs.push({ role:'user', content:'（系统隐形触碰：她刚刚凑过来对你「'+KLABEL[kind]+'」（'+KDESC[kind]+'）。请直接给出符合人设的实时反应，1~2句，撩人自然，不要加多余标签。）' });
        const res = await fetch(tApi.base, {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+tApi.key},
          body: JSON.stringify({ model:tApi.model, temperature:+CFG.temp||0.88, max_tokens:ebMaxTok(300), messages:msgs })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content;
        if(out){ const p = parse(out); if(p.text) line = p.text; if(p.emo){ d.lastEmo = p.emo; showFig(p.emo, false); } }
      }catch(e){}
    }
    d.msgs.push({ r:'user', c:'（对你' + KLABEL[kind] + '）' });
    d.msgs.push({ r:'assistant', c:'[emo:' + (d.lastEmo||ch.base) + ']' + line });
    showTouchBubble('嘴唇 · ' + KLABEL[kind], line, kind==='deep' || kind==='tease');
    save();
    if((d.mood|0) >= 100) setTimeout(()=>window.checkIntimateTrigger(), 1100);
  }

  /* Load 裸上身专属四选一弹窗（锁骨 / 乳头 / 腹肌） */
  function openBarePartMenu(zone, x, y){
    const cfg = BARE_POOL[zone]; if(!cfg) return;
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">' + escHtml(cfg.title) + '</div>'
      + '<div class="ebPopMsg">' + escHtml(cfg.msg) + '</div>'
      + '<div class="ebPopBtns" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
      + cfg.opts.map(o=>'<button type="button" class="ebPopBtn'+(o[2]?' pri':'')+'" data-b="'+o[0]+'">'+o[1]+'</button>').join('')
      + '</div><div class="ebPopBtns" style="margin-top:8px"><button type="button" class="ebPopBtn" data-c="1">取消</button></div></div>';
    document.body.appendChild(mask);
    const cBtn = mask.querySelector('[data-c]'); if(cBtn) cBtn.onclick = ()=>{ mask.classList.add('closing'); setTimeout(()=>mask.remove(), 185); };
    mask.querySelectorAll('[data-b]').forEach(btn=>{
      btn.onclick = ()=>{ const k = btn.dataset.b; mask.remove(); triggerBarePart(zone, k, x, y); };
    });
  }

  async function triggerBarePart(zone, kind, x, y){
    const ci = S.cur, ch = CHARS[ci], d = S.data[ci], cfg = BARE_POOL[zone];
    if(!ch || !d || !cfg) return;
    const opt = cfg.opts.find(o=>o[0]===kind) || cfg.opts[0];
    const actLbl = opt[1], fb = cfg.lines[kind] || Object.values(cfg.lines)[0];
    const isIntense = (fb.desire >= 11);
    d.mood = Math.min(100, (d.mood|0) + fb.desire);
    d.love = Math.min(100, (d.love|0) + (isIntense ? 3 : 2));
    d.lastEmo = fb.emo || ch.base;
    showFig(d.lastEmo, false);
    updHud();
    spawnTouchFx(x, y, true, fb.desire);
    d.lastTouchHint = '你正裸着上身，她刚才对你的「' + ZONE_LABEL[zone] + '」做了「' + actLbl + '」，气氛非常暧昧发烫。';

    let line = ebTpl(fb.t);
    const tApi = getTouchApi();
    if(tApi.enabled && ebShouldRt('touch')){
      showTouchBubble(ZONE_LABEL[zone] + ' · ' + actLbl, '……', isIntense);
      try{
        const msgs = buildMessages();
        msgs.push({ role:'user', content:'（系统隐形触碰：你正裸着上身，她刚刚对你的「'+ZONE_LABEL[zone]+'」做了「'+actLbl+'」。请直接给出符合 Load 人设、色气撩人的实时反应，1~2句即可，不要加多余标签。）' });
        const res = await fetch(tApi.base, {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+tApi.key},
          body: JSON.stringify({ model:tApi.model, temperature:+CFG.temp||0.9, max_tokens:ebMaxTok(320), messages:msgs })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content;
        if(out){ const p = parse(out); if(p.text) line = p.text; if(p.emo){ d.lastEmo = p.emo; showFig(p.emo, false); } }
      }catch(e){}
    }
    d.msgs.push({ r:'user', c:'（对你的' + ZONE_LABEL[zone] + actLbl + '）' });
    d.msgs.push({ r:'assistant', c:'[emo:' + (d.lastEmo||ch.base) + ']' + line });
    showTouchBubble(ZONE_LABEL[zone] + ' · ' + actLbl, line, isIntense);
    save();
    if((d.mood|0) >= 100) setTimeout(()=>window.checkIntimateTrigger(), 1100);
  }

  /* 喉结四选一居中毛玻璃弹窗（抚摸 / 轻咬 / 舔舐 / 吮吸） */
  function openNeckMenu(x, y){
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const ch = CHARS[S.cur] || CHARS[0];
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">喉结 · ' + escHtml(ch.disp || ch.name) + '</div>'
      + '<div class="ebPopMsg">凑近了他滚烫敏感的喉结，你想怎么逗弄他？</div>'
      + '<div class="ebPopBtns" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
      + '<button type="button" class="ebPopBtn" data-n="stroke">抚摸</button>'
      + '<button type="button" class="ebPopBtn" data-n="bite">轻咬</button>'
      + '<button type="button" class="ebPopBtn" data-n="lick">舔舐</button>'
      + '<button type="button" class="ebPopBtn pri" data-n="suck">吮吸</button>'
      + '</div><div class="ebPopBtns" style="margin-top:8px"><button type="button" class="ebPopBtn" data-c="1">取消</button></div></div>';
    document.body.appendChild(mask);
    const cBtn = mask.querySelector('[data-c]'); if(cBtn) cBtn.onclick = ()=>{ mask.classList.add('closing'); setTimeout(()=>mask.remove(), 185); };
    mask.querySelectorAll('[data-n]').forEach(btn=>{
      btn.onclick = ()=>{ const k = btn.dataset.n; mask.remove(); triggerNeck(k, x, y); };
    });
  }

  async function triggerNeck(kind, x, y){
    const ci = S.cur, ch = CHARS[ci], d = S.data[ci];
    if(!ch || !d) return;
    const NLABEL = { stroke:'抚摸', bite:'轻咬', lick:'舔舐', suck:'吮吸' };
    const fb = (NECK_POOL[ch.key] && NECK_POOL[ch.key][kind]) || NECK_POOL.c.stroke;
    const isIntense = (kind === 'lick' || kind === 'suck' || kind === 'bite');
    d.mood = Math.min(100, (d.mood|0) + fb.desire);
    d.love = Math.min(100, (d.love|0) + (kind === 'suck' ? 3 : 2));
    d.lastEmo = fb.emo || ch.base;
    showFig(d.lastEmo, false);
    updHud();
    spawnTouchFx(x, y, true, fb.desire);
    d.lastTouchHint = '她刚才凑近你的颈侧，对你的喉结「' + NLABEL[kind] + '」，气氛非常暧昧发烫。';

    let line = ebTpl(fb.t);
    const tApi = getTouchApi();
    if(tApi.enabled && ebShouldRt('touch')){
      showTouchBubble('喉结 · ' + NLABEL[kind], '……', isIntense);
      try{
        const msgs = buildMessages();
        msgs.push({ role:'user', content:'（系统隐形触碰：她刚刚凑近你的颈侧，对你的喉结「'+NLABEL[kind]+'」。请直接给出符合人设、更色气撩人的实时反应，1~2句即可，不要加多余标签。）' });
        const res = await fetch(tApi.base, {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+tApi.key},
          body: JSON.stringify({ model:tApi.model, temperature:+CFG.temp||0.9, max_tokens:ebMaxTok(320), messages:msgs })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content;
        if(out){ const p = parse(out); if(p.text) line = p.text; if(p.emo){ d.lastEmo = p.emo; showFig(p.emo, false); } }
      }catch(e){}
    }
    d.msgs.push({ r:'user', c:'（对你的喉结' + NLABEL[kind] + '）' });
    d.msgs.push({ r:'assistant', c:'[emo:' + (d.lastEmo||ch.base) + ']' + line });
    showTouchBubble('喉结 · ' + NLABEL[kind], line, isIntense);
    save();
    if((d.mood|0) >= 100) setTimeout(()=>window.checkIntimateTrigger(), 1100);
  }


  /* 换装后立刻触发评价台词（支持 API + 按款式细分的专属预设） */
  window.triggerOutfitReact = async function(ci, oKey, oName){
    const ch = CHARS[ci], d = S.data[ci]; if(!ch || !d) return;
    const OR = _T.outfitReact || {};
    const SPEC = OR.spec || {}, GEN = OR.general || {};
    const fb = (SPEC[ch.key] && SPEC[ch.key][oKey]) || GEN[ch.key] || GEN.c;
    let line = ebTpl(fb.t), emo = fb.emo || ch.base;

    if(CFG.base && CFG.key && ebShouldRt('outfit')){
      clearText();
      const wait = document.createElement('p'); wait.style.cssText = 'color:#8f8296;font-size:13px'; wait.textContent = '……';
      textEl.appendChild(wait);
      try{
        const msgs = buildMessages();
        msgs.push({ role:'user', content:'（系统隐形事件：她刚刚在衣柜里亲手给你换上了「'+oName+'」。请立刻用符合人设的语气自然评价这身衣服，1~2句即可；圆括号里只写贴合这身款式的动作神态，不要硬塞衣服名称，也不要套用“原来你喜欢这种”之类模板，末尾可加 [emo:表情]。）' });
        const res = await fetch(ebApiEndpoint(CFG.base), {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
          body: JSON.stringify({ model:CFG.model, temperature:+CFG.temp||0.88, max_tokens:ebMaxTok(400), messages:msgs })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content;
        wait.remove();
        if(out){ const p = parse(out); if(p.text) line = p.text; if(p.emo) emo = p.emo; }
      }catch(e){ wait.remove(); }
    }
    delete d.justChangedOutfit;
    d.msgs.push({ r:'assistant', c:'[emo:'+emo+']'+line });
    d.lastEmo = emo; save();
    showFig(emo, false);
    skipTyping();
    typeOut(quoteLine(line), ()=>{ if(window.ttsOn && typeof ttsSpeak === 'function') ttsSpeak(line, ch, null); });
  };

  /* 情欲满 100 实时亲密模式（彻底删掉“进入前戏”按钮，选完地点后直接实时自由对话） */
  const HOME_SCENES = new Set(['p_room','p_room_night','p_living','p_living_night','p_study','l_room','l_room_night','l_sofa','l_sofa_dusk','l_sofa_night','l_kitchen','a_home']);
  const CHAR_HOME_SCENE = { c:'l_room_night', a:'a_home', b:'p_room_night' };
  let intimateActive = null; // { ci, startedAt }

  window.getIntimatePrompt = function(ci){
    const d = S.data[ci]; if(!d) return '';
    const isHigh = (d.mood|0) >= 66;
    const inMode = !!(intimateActive && intimateActive.ci === ci);
    if(!isHigh && !inMode) return '';
    let s = '\n' + INTIMATE_PROMPT_CORE;
    if(inMode) s += '\n【当前状态：实时亲密互动中】你们已经确认彼此心意并进入亲密氛围，请完全顺着她发的话自然演下去（从接吻、前戏、深入到事后温存慢慢推进）。';
    return s;
  };

  async function recordIntimatePermanentMemo(ci, isHalfway){
    const ch = CHARS[ci], d = S.data[ci]; if(!ch || !d) return;
    const scName = (d.scene && SCENE_NAMES[d.scene]) || '房间';
    const dk = bjDateKey();
    const startIdx = (intimateActive && intimateActive.startMsgIdx) || Math.max(0, (d.msgs||[]).length - 12);
    const slice = (d.msgs||[]).slice(startIdx).filter(m=>!m.g && !m.wx).slice(-18);
    const fallback = isHalfway
      ? (dk + ' 在「' + scName + '」亲密到一半时她突然跑路离开，让我很不爽且印象深刻')
      : (dk + ' 在「' + scName + '」和她度过了一段亲密时光');

    const api = (typeof getMemApi === 'function') ? getMemApi() : { enabled: !!(CFG.base && CFG.key), base: ebApiEndpoint(CFG.base), key: CFG.key, model: CFG.model };
    if(!api.enabled || !ebShouldRt('memo_sum') || slice.length < 2){
      addCoreMemo(ci, fallback);
      save();
      return;
    }
    try{
      const transcript = slice.map(m => (m.r==='user' ? '她：' : '他：') + stripMeta(m.c)).join('\n');
      const prompt = '请把下面这段亲密互动浓缩成 1 条永久记忆（不超过 60 字，不要换行），重点记录：地点（'+scName+'）、涉及的姿势或玩法、做了几次、她表现出的特别偏好'
        + (isHalfway ? '，以及【她做到一半突然跑路离开】这件事' : '')
        + '。直接输出记忆文本，不要加前缀。';
      const res = await fetch(api.base, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
        body: JSON.stringify({ model:api.model, temperature:0.3, max_tokens:220, messages:[{role:'system', content:prompt},{role:'user', content:transcript}] })
      });
      const out = (await res.json())?.choices?.[0]?.message?.content?.trim();
      addCoreMemo(ci, out ? (dk + ' ' + out.replace(/\s+/g,' ')) : fallback);
    }catch(e){
      addCoreMemo(ci, fallback);
    }
    save();
  }

  window.finishIntimateNormal = function(ci){
    if(!intimateActive || intimateActive.ci !== ci) return;
    const d = S.data[ci];
    recordIntimatePermanentMemo(ci, false);
    intimateActive = null;
    if(d){ d.mood = 18; d.love = Math.min(100, (d.love|0) + 3); }
    updHud(); save();
    grpToast('亲密温存已结束，已写入永久记忆');
  };

  window.guardIntimateLeave = function(onProceed){
    if(!intimateActive || intimateActive.ci !== S.cur){ onProceed && onProceed(); return; }
    const ci = intimateActive.ci, ch = CHARS[ci], d = S.data[ci];
    const nm = (ch && (ch.disp || ch.name)) || '他';
    const old = document.querySelector('.ebPopMask'); if(old) old.remove();
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    mask.innerHTML = '<div class="ebPopCard">'
      + '<div class="ebPopTitle">正在亲密互动中 · ' + escHtml(nm) + '</div>'
      + '<div class="ebPopMsg">你们正亲密到一半，现在直接离开会惹他不高兴（好感 -10，情欲清零，并重点写入永久记忆）。确定要离开吗？</div>'
      + '<div class="ebPopBtns">'
      + '<button type="button" class="ebPopBtn pri" data-stay="1">继续陪他</button>'
      + '<button type="button" class="ebPopBtn" data-done="1">其实已结束</button>'
      + '<button type="button" class="ebPopBtn danger" data-run="1">中途跑路</button>'
      + '</div></div>';
    document.body.appendChild(mask);
    mask.querySelector('[data-stay]').onclick = ()=>mask.remove();
    mask.querySelector('[data-done]').onclick = ()=>{
      mask.remove();
      window.finishIntimateNormal(ci);
      onProceed && onProceed();
    };
    mask.querySelector('[data-run]').onclick = ()=>{
      mask.remove();
      if(d){
        d.love = Math.max(-100, (d.love|0) - 10);
        d.mood = 0;
      }
      recordIntimatePermanentMemo(ci, true);
      intimateActive = null;
      updHud(); save();
      grpToast(nm + ' 脸色沉了下来（好感 -10，情欲清零，已记入永久记忆）');
      onProceed && onProceed();
    };
  };

  async function startRealtimeIntimate(ci){
    const ch = CHARS[ci], d = S.data[ci]; if(!ch || !d) return;
    intimateActive = { ci, startedAt: Date.now(), startMsgIdx: (d.msgs||[]).length };
    const OPEN = _T.intimateOpen || {};
    const rawOp = OPEN[ch.key] || OPEN.c;
    let line = ebTpl(rawOp.t), emo = rawOp.emo || ch.base;
    if(typeof ebShouldRt==='function' && ebShouldRt('intimate_open') && CFG.base && CFG.key){
      clearText();
      const wait = document.createElement('p'); wait.style.cssText = 'color:#8f8296;font-size:13px'; wait.textContent = '……';
      textEl.appendChild(wait);
      try{
        const msgs = buildMessages();
        msgs.push({ role:'user', content:'（系统隐形事件：你们刚进入独处亲密氛围，情欲已满。请按人设自然说出开场第一句并带简短动作，1~2句即可，末尾可加 [emo:表情]。）' });
        const res = await fetch(ebApiEndpoint(CFG.base), {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key},
          body: JSON.stringify({ model:CFG.model, temperature:+CFG.temp||0.88, max_tokens:ebMaxTok(400), messages:msgs })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content;
        wait.remove();
        if(out){ const p = parse(out); if(p.text) line = p.text; if(p.emo) emo = p.emo; }
      }catch(e){ wait.remove(); }
    }
    d.msgs.push({ r:'assistant', c:'[emo:'+emo+']'+line });
    d.lastEmo = emo;
    if(typeof addDailyMemo === 'function') addDailyMemo(ci, '在「'+((d.scene && SCENE_NAMES[d.scene])||'房间')+'」和他进入了一段非常亲密的独处时光');
    save();
    showFig(emo, false);
    skipTyping();
    typeOut(quoteLine(line), ()=>{ if(window.ttsOn && typeof ttsSpeak === 'function') ttsSpeak(line, ch, null); });
    grpToast('已进入实时亲密互动，直接发消息即可自由推进');
  }

  window.checkIntimateTrigger = function(){
    if(window.grpOn || window.duoOn || intimateActive || document.body.classList.contains('soloHome')) return;
    const ci = S.cur, ch = CHARS[ci], d = S.data[ci];
    if(!ch || !d || (d.mood|0) < 100) return;
    if(document.querySelector('.ebPopMask')) return;
    const isHome = HOME_SCENES.has(d.scene || '');
    const nm = ch.disp || ch.name;
    const mask = document.createElement('div');
    mask.className = 'ebPopMask';
    if(isHome){
      mask.innerHTML = '<div class="ebPopCard">'
        + '<div class="ebPopTitle">情欲已满 · ' + escHtml(nm) + '</div>'
        + '<div class="ebPopMsg">他的呼吸已经彻底乱了，眼神暗得发烫，低声问你要不要回房间，还是就在这里……</div>'
        + '<div class="ebPopBtns">'
        + '<button type="button" class="ebPopBtn" data-no="1">先冷静一下</button>'
        + '<button type="button" class="ebPopBtn" data-room="1">回房间</button>'
        + '<button type="button" class="ebPopBtn pri" data-here="1">就在这里</button>'
        + '</div></div>';
      document.body.appendChild(mask);
      mask.querySelector('[data-no]').onclick = ()=>{ mask.remove(); d.mood = 72; updHud(); save(); grpToast(nm + ' 强忍着松开了你'); };
      mask.querySelector('[data-room]').onclick = ()=>{ mask.remove(); d.scene = CHAR_HOME_SCENE[ch.key] || 'p_room_night'; applyBg(); startRealtimeIntimate(ci); };
      mask.querySelector('[data-here]').onclick = ()=>{ mask.remove(); startRealtimeIntimate(ci); };
    }else{
      mask.innerHTML = '<div class="ebPopCard">'
        + '<div class="ebPopTitle">情欲已满 · ' + escHtml(nm) + '</div>'
        + '<div class="ebPopMsg">他在外面已经快克制不住了，扣住你的手腕低声提议：现在回去，好不好？</div>'
        + '<div class="ebPopBtns">'
        + '<button type="button" class="ebPopBtn" data-no="1">先不回去</button>'
        + '<button type="button" class="ebPopBtn" data-my="1">回我家</button>'
        + '<button type="button" class="ebPopBtn pri" data-his="1">去他家</button>'
        + '</div></div>';
      document.body.appendChild(mask);
      mask.querySelector('[data-no]').onclick = ()=>{ mask.remove(); d.mood = 72; updHud(); save(); grpToast(nm + ' 哑声叹了口气，勉强忍住了'); };
      mask.querySelector('[data-my]').onclick = ()=>{ mask.remove(); d.scene = 'p_room_night'; applyBg(); startRealtimeIntimate(ci); };
      mask.querySelector('[data-his]').onclick = ()=>{ mask.remove(); d.scene = CHAR_HOME_SCENE[ch.key] || 'l_room_night'; applyBg(); startRealtimeIntimate(ci); };
    }
  };

  async function handleSpriteTouch(clientX, clientY){
    const zone = detectZone(clientX, clientY);
    if(!zone) return;
    if(zone === 'lips'){ openKissMenu(clientX, clientY); return; }
    if(zone === 'neck'){ openNeckMenu(clientX, clientY); return; }
    if(zone === 'clavicle' || zone === 'nipple' || zone === 'abs'){ openBarePartMenu(zone, clientX, clientY); return; }

    const now = Date.now();
    if(now - lastTouchAt < TOUCH_COOL_MS) return;
    lastTouchAt = now;

    const ci = S.cur, ch = CHARS[ci], d = S.data[ci];
    if(!ch || !d) return;

    // 3 秒内连续点击计数；满 3 次触发高涩度爆发
    if(chainState.ci === ci && chainState.zone === zone && (now - chainState.at) <= CHAIN_RESET_MS){
      chainState.count++;
    }else{
      chainState.ci = ci; chainState.zone = zone; chainState.count = 1;
    }
    chainState.at = now;
    const isBurst = (chainState.count >= 3);
    if(isBurst) chainState.count = 0;

    // 放缓情欲增速：摸头、牵手完全不加情欲
    const DESIRE_MAP = {
      head:  isBurst ? 0 : 0,
      hand:  isBurst ? 0 : 0,
      cheek: isBurst ? 4 : 2,
      ear:   isBurst ? 6 : 3,
      chest: isBurst ? 7 : 3,
      waist: isBurst ? 9 : 4,
      groin: isBurst ? 14 : 6
    };
    const desireAdd = DESIRE_MAP[zone] || 0;
    const loveAdd = isBurst ? 2 : 1;
    if(desireAdd > 0) d.mood = Math.min(100, (d.mood|0) + desireAdd);
    d.love = Math.min(100, (d.love|0) + loveAdd);

    const isHot = (zone === 'groin' || zone === 'waist' || zone === 'ear' || isBurst);
    const fb = pickPresetLine(ch.key, zone, isBurst ? 'burst' : 'first');
    d.lastEmo = fb.emo || ch.base;
    showFig(d.lastEmo, false);
    updHud();
    spawnTouchFx(clientX, clientY, isHot, desireAdd);

    d.lastTouchHint = isBurst
      ? ('她刚才在3秒内连续摸了你3次「'+ZONE_LABEL[zone]+'」，气氛非常暧昧发烫。')
      : ('她刚才碰了你的「'+ZONE_LABEL[zone]+'」。');
    if((zone === 'groin' || zone === 'waist') && isBurst){
      const dk = bjDateKey();
      if(d._waistMemoDay !== dk){
        d._waistMemoDay = dk;
        if(typeof addDailyMemo === 'function') addDailyMemo(ci, '今天她很大胆地连着碰了我的'+ZONE_LABEL[zone]+'，气氛非常暧昧');
      }
    }

    let line = fb.t;
    const tApi = getTouchApi();
    if(tApi.enabled && ebShouldRt('touch')){
      showTouchBubble(ZONE_LABEL[zone] + (isBurst ? ' · 连触升温' : ''), '……', isBurst);
      try{
        const msgs = buildMessages();
        msgs.push({ role:'user', content: isBurst ? ('（系统隐形触碰：她在3秒内连续摸了你3次「'+ZONE_LABEL[zone]+'」！请给出比单次触碰更色气、更直白、反撩/A上去的实时反应，1~2句即可，不要加多余标签。）') : ('（系统隐形触碰：她刚刚轻轻碰了你的「'+ZONE_LABEL[zone]+'」。请直接给出符合人设的简短实时反应，1~2句即可，不要加多余标签。）') });
        const res = await fetch(tApi.base, {
          method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+tApi.key},
          body: JSON.stringify({ model:tApi.model, temperature:+CFG.temp||0.9, max_tokens:ebMaxTok(320), messages:msgs })
        });
        const out = (await res.json())?.choices?.[0]?.message?.content;
        if(out){ const p = parse(out); if(p.text) line = p.text; if(p.emo){ d.lastEmo = p.emo; showFig(p.emo, false); } }
      }catch(e){}
    }
    const zLbl = (zone === 'chest' && ch.key === 'c' && ch.outfit === 'bare') ? '胸口' : ZONE_LABEL[zone];
    d.msgs.push({ r:'user', c: isBurst ? ('（连着摸了你的' + zLbl + '）') : ('（轻触了你的' + zLbl + '）') });
    d.msgs.push({ r:'assistant', c:'[emo:' + (d.lastEmo||ch.base) + ']' + line });
    showTouchBubble(zLbl + (isBurst ? ' · 连触升温' : ''), line, isBurst);
    save();
    if((d.mood|0) >= 100) setTimeout(()=>window.checkIntimateTrigger(), 1100);
  }

  // 智能穿透触摸：点立绘或穿透对话框非交互区均可触发（自动避开打字、滑动与按钮）
  let _ptStart = null;
  document.addEventListener('pointerdown', e=>{ _ptStart = { x:e.clientX, y:e.clientY }; }, { passive:true });
  document.addEventListener('click', e=>{
    if(!fig || window.grpOn || window.duoOn || typing || vnWaitClick || document.body.classList.contains('soloHome')) return;
    if(typeof breakOn === 'function' && breakOn()) return;
    if(window.propOn) return;
    if(!e.target.closest('#stage, #boxwrap')) return;
    if(document.querySelector('.modal.on, .ebPopMask, #menuSheet.on, #mPhone.on, #pickWho.on, #mPeek.on, #mInvite.on, #mItemAct.on, #itview.on')) return;
    if(_ptStart && (Math.abs(e.clientX - _ptStart.x) > 10 || Math.abs(e.clientY - _ptStart.y) > 10)) return;
    if(e.target.closest('#inrow,#wxDrawer,#opts,#imgPrev,#quickHistPop,#top,#hud,#hudFoldBtn,#touchBub,.nameActs,button,input,textarea,a')) return;
    const rect = fig.getBoundingClientRect();
    if(!rect.width || !rect.height) return;
    if(e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom){
      handleSpriteTouch(e.clientX, e.clientY);
    }
  });

})();
