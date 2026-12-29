/* ================= 模块 3B：完整四栏微信、朋友圈、语音通话与小黑猫 (phone_wx.js) ================= */
(function(){
  const R = window.PH_APP_RENDERERS = window.PH_APP_RENDERERS || {};
  const M = window.PH_APP_MORE = window.PH_APP_MORE || {};
  const ON_CLOSE = window.PH_ON_CLOSE = window.PH_ON_CLOSE || [];
  const HOOKS = window.PH_HOOKS = window.PH_HOOKS || {};
  const P = S.phone;
  const { DEF_MOM_COVER_URI, ME_DEFAULT_AV_SVG, MUTE_SVG, CHAR_WX_INFO } = window.PH_CONST || {};
  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');

  /* ---------- 1. 微信默认数据与文案池 ---------- */
  if(P.newMomentDot === undefined) P.newMomentDot = false;
  if(P.newReqDot === undefined) P.newReqDot = false;
  if(!Array.isArray(P.moments) || !P.moments.length){
    P.moments = [
      { id:'m1', k:'a', txt:'刚排练完出来吹风，饿死了，有没有人一起去吃宵夜？', img:'', time:'2小时前', likes:['b'], cmts:[] },
      { id:'m2', k:'b', txt:'画纸边上落了一片樱花，就顺手夹进本子里了。', img:'cgs/cg_a_sakura.webp', time:'昨天', likes:['a'], cmts:[{k:'a', t:'画得不错啊林创'}] },
      { id:'m3', k:'c', txt:'图书馆闭馆了。……你今晚记得早点睡。', img:'', time:'3天前', likes:['b'], cmts:[] }
    ];
  }
  if(!Array.isArray(P.grpMsgs) || !P.grpMsgs.length){
    P.grpMsgs = [
      {r:'assistant', k:'a', c:'？我是不是眼花了，你大晚上的把我们仨拉一个群里干嘛？开批斗大会还是海王团建啊', wx:1, tm:'20:00'},
      {r:'assistant', k:'c', c:'正在尝试解散群聊。……失败了，权限被你锁了？亲爱的，你就是想看我当面删掉他们俩，对吧。', wx:1, tm:'20:00'},
      {r:'assistant', k:'b', c:'……别这么紧张，会长。只是建个群而已，你连这个都要删的话，未免也太没有安全感了……而且，她拉群的时候第一个拉的好像是我呢。', wx:1, tm:'20:01'},
      {r:'assistant', k:'a', c:'？？？林创你少趁机造谣，明明老子先被拉进来的！@你 赶紧出来主持公道，这群再不说话真要出人命了！', wx:1, tm:'20:01'}
    ];
  }

  const PRO_WX_LINES = {
    c: ['在干嘛？突然有点想你。','别忘了回我消息。我一直在看屏幕。','亲爱的，今天有按时吃饭吗？','这里好安静……你再不理我，我就要自己去找你了。','我在想你。这一句不算打扰吧？','乖，手头忙完就回我一个字，让我知道你在。'],
    a: ['喂，忙完了没？出来透透气呗。','刚练完琴，手好酸，求安慰。','你今天怎么这么安静，怪不习惯的。','喂——本主唱难得有空，不赏个脸聊两句？','发呆呢？还是又在偷偷想我？'],
    b: ['……刚画完一幅小画，想第一个发给你看。','外面起风了，你那边冷不冷？','……没什么事，就是想问问你现在好不好。','画室里只剩我一个人了，突然有点想你。','你现在方便说话吗？……其实听你随便说点什么都好。']
  };
  const READ_NO_REPLY_LINES = {
    c: ['已读不回？亲爱的，你刚才点进来看过了，我这里有记录。','看了消息不回，是觉得我不会发现吗？','……亲爱的，别装没看见。回我一个字。'],
    a: ['喂，看了消息不回什么意思？人呢？','行啊，已读不回是吧？等会儿见了面看我怎么算账。','再不回消息，我可要直接去堵你了啊。'],
    b: ['……你刚才看过了对吧？是不是我发的消息打扰到你了……','没关系的，如果你在忙，晚点回我也好……只是稍微有点担心。','点进来又出去了……是不想跟我说话吗？']
  };
  const PAT_REPLY_LINES = {
    c: ['……拍我干什么，亲爱的？想我了可以直接说。','嗯，我在。再拍一下我就要去敲你的门了。','（顺手反拍回去）我也拍了拍你。'],
    a: ['？干嘛突然拍我，手痒了啊？','哟，拍两下就能把本主唱召唤出来，挺灵的嘛。','喂——拍完不说话什么意思？'],
    b: ['……嗯？怎么突然拍我……我一直在看手机的。','……我在呢。怎么了？','……每次手机显示你拍了我，心里都会软一下。']
  };
  const LATE_NIGHT_LINES = {
    c: ['都凌晨了还不睡？亲爱的，把手机放下，乖乖闭眼。','乖，快去睡觉。明天醒来第一眼，我依然在这里等你。'],
    a: ['喂，都几点了还不睡觉？修仙呢？','熬夜伤身体啊笨蛋，把手机丢一边去，明天再聊。'],
    b: ['……已经这么晚了，怎么还没有休息？','窗外已经很静了……你也早点睡吧，晚安。']
  };
  const MOMENT_REPLY_LINES = {
    c: ['看见你的评论了，亲爱的。来私聊找我。','你一留言，这条动态才有意义。','嗯，这条本来就是发给你看的。'],
    a: ['哈哈，就知道你会看到！','哟，大小姐终于冒泡评论我了？','别光评论啊，下次直接带你一起去！'],
    b: ['……谢谢你来看我的朋友圈。','看到你的评论，心情一下子变好了。','能被你注意到，我已经很开心了。']
  };
  const FRIEND_REQ_LINES = {
    a: ['喂，手滑把我删了还是故意的？赶紧通过，老子有话问你。','行啊你，说删就删？赶紧点通过，别逼我去堵你门。'],
    b: ['……是我哪里做得不好吗？如果是的话告诉我，别把我删掉……好不好？','可以再给我一次机会吗……别就这么删掉我。']
  };
  const FRIEND_ACCEPT_LINES = {
    a: ['总算通过了！吓老子一跳，以后不许再手滑删我啊！','呼——还好你肯加回来。说吧，刚才怎么回事？'],
    b: ['……太好了，你愿意把我加回来了。','谢谢你没有真的不要我……刚才那几分钟，感觉好漫长。']
  };
  const LOAD_WATCH_BANNERS = ['“这么晚了，还在微信上跟谁聊天？”','“你刚才笑了一下。在看谁发的消息？”','“别聊太久。我一直在看着。”','“亲爱的，聊天列表最上面那个人，你是不是忘看了？”'];
  const AUTO_MOMENTS_POOL = {
    c: [{ txt:'窗外起风了。……你那边冷不冷？', img:'' },{ txt:'今天很安静。', img:'' },{ txt:'今晚月色很好，和那晚一模一样。', img:'cgs/cg_l_confess2.webp' }],
    a: [{ txt:'新买了一盒拨片，手感意外地顺！', img:'' },{ txt:'想再去一次雪山了，上次挺痛快的。', img:'cgs/cg_b_ski.webp' },{ txt:'酒吧演完出来吹吹风，这天气还挺舒服。', img:'cgs/cg_b_band2.webp' }],
    b: [{ txt:'今天调出了一个很柔和的浅蓝色。', img:'' },{ txt:'下午躺在花丛边打了会儿盹，光影很好看。', img:'cgs/cg_a_flowers.webp' },{ txt:'樱花落下来的时候，鸽子一点也不怕人。', img:'cgs/cg_a_sakura2.webp' }]
  };
  const CAT_ROAST_FALLBACK = {
    c: ['喵，Load 这控制欲再涨下去，我这底层代码都要被他改名成"亲爱的专用网"了。','这男鬼嘴上说不逼你，背地里连你屏幕亮了几秒都记小本本上呢喵。'],
    a: ['喵，左见这嘴硬程度堪比他拨片，耳朵都红透了还装世界第一帅呢。','吵是吵了点，但人家满脑子都是你怎么开心喵。'],
    b: ['喵，林创这温柔白月光茶艺一开，谁顶得住啊，连我都想递画笔了。','别被他那句"没关系"骗了，他越说没关系越是在心里记一辈子。'],
    grp: ['喵，这屋子修罗场浓度超标了，建议系统直接拉个防爆警报。','三位大男主凑一个群争宠，玩家你这碗水端得比杂技团还稳呢喵。']
  };

  /* ---------- 2. 记忆注入（Load 全知 + 微信状态感知） ---------- */
  function loadSurveillancePrompt(){
    if(typeof isLoadOmni === 'function' && !isLoadOmni()) return '';
    let out = '';
    const rm = P.remarks || {}, rLines = [];
    if(rm.c) rLines.push('给你的微信备注是「'+rm.c+'」');
    if(rm.a) rLines.push('给左见的微信备注是「'+rm.a+'」');
    if(rm.b) rLines.push('给林创的微信备注是「'+rm.b+'」');
    if(rLines.length) out += '\n【管理员视角·你看见了她的微信备注】' + rLines.join('；') + '。';
    if(P.loadDelCount > 0) out += '\n【管理员视角·她删过你微信】她之前试图删你微信（共 '+P.loadDelCount+' 次），你把记录恢复并重新置顶了。';
    const stars = [];
    if(P.star.c) stars.push('她把你设为了星标朋友');
    if(P.star.a) stars.push('她把左见设为了星标朋友（你非常吃醋）');
    if(P.star.b) stars.push('她把林创设为了星标朋友（你非常吃醋）');
    if(stars.length) out += '\n【管理员视角·星标状态】' + stars.join('；') + '。';
    if(P.spyLog.length) out += '\n【管理员视角·她的手机操作记录】' + P.spyLog.slice(-6).join('；') + '。';
    const spy = [];
    ['a','b'].forEach(k=>{
      const ci = grpIdx(k); if(ci<0 || !S.data[ci]) return;
      const rec = (S.data[ci].msgs||[]).filter(m=>m.wx && !m.sys).slice(-4);
      if(rec.length) spy.push('她和'+(k==='a'?'左见':'林创')+'的微信：' + rec.map(m=>(m.r==='user'?'她':'对方')+'说“'+stripMeta(m.c).slice(0,30)+'”').join(' / '));
    });
    if(spy.length) out += '\n【管理员视角·你看见了她和别人的微信记录】' + spy.join('；') + '。';
    return out;
  }

  function wxStatusPromptFor(chKey){
    let s = '';
    if(P.wasDeleted[chKey]) s += '\n【微信记忆】她之前在微信里把你删除过联系人，你知道这件事。';
    if(P.blocked[chKey]) s += '\n【微信被拉黑】她现在在微信里把你加入了黑名单！见面时请按人设质问或难过。';
    else if(P.wasBlocked[chKey]) s += '\n【微信记忆】她之前在微信里把你拉黑过（后来放出来了）。';
    if(P.readNoReply[chKey]) s += '\n【已读不回感知】她刚才点开微信看过了你发的消息「'+String(P.readNoReply[chKey].msgText||'').slice(0,30)+'」，但没回复。';
    return s;
  }

  /* ---------- 3. 微信状态、当面玩手机吃醋、已读不回 ---------- */
  let phBusy = false, phReceiving = false, phChatReplied = false;
  let phLastTap = { k:'', t:0 }, readNoReplyTimers = {}, wxBurstTimers = [];
  let inPersonWxCnt = { c:0, a:0, b:0 }, pendingFaceReact = null;

  function cancelWxBurst(){ wxBurstTimers.forEach(t=>clearTimeout(t)); wxBurstTimers = []; }

  function scheduleReadNoReplyCheck(k){
    if(!k || k === 'grp' || P.deleted[k] || P.blocked[k]) return;
    clearTimeout(readNoReplyTimers[k]);
    const info = P.readNoReply[k];
    if(!info || !info.mid || P.nudgedMids[info.mid]) return;
    readNoReplyTimers[k] = setTimeout(async ()=>{
      const curInfo = P.readNoReply[k];
      if(!curInfo || !curInfo.mid || P.nudgedMids[curInfo.mid] || P.deleted[k] || P.blocked[k]) return;
      if($('mPhone').classList.contains('on') && PH_STATE.view === 'chat' && PH_STATE.subKey === k) return;
      const ci = grpIdx(k); if(ci < 0 || !S.data[ci]) return;
      P.nudgedMids[curInfo.mid] = 1;
      const snip = String(curInfo.msgText || '').slice(0, 30);
      delete P.readNoReply[k]; save();
      const txt = await genAutoLine(k, 'read_no_reply', '（系统事件：她刚才点开微信看过了你发的消息「'+snip+'」，但没回复。用微信口吻追问1句。）', pickNoRepeat('rnr_'+k, READ_NO_REPLY_LINES[k]||READ_NO_REPLY_LINES.c));
      if(Math.random() < 0.4) S.data[ci].msgs.push({r:'assistant', c:phNameOf(k)+' 拍了拍你'+(P.mePat?('“'+P.mePat+'”'):''), wx:1, sys:1});
      S.data[ci].msgs.push({r:'assistant', c:txt, wx:1, isNudge:1, mid:makeMsgId(), tm:bjTimeHM()});
      if(!P.mute[k]) P.unread[k] = (P.unread[k]||0) + 1;
      save(); syncPhoneBadges();
      if($('mPhone').classList.contains('on')) paintPhone(); else if(!P.mute[k]) showMetaBanner(txt, k);
    }, k === 'c' ? 22000 : (k === 'a' ? 32000 : 40000));
  }

  HOOKS.onEnterChat = ()=>{ phChatReplied = false; };
  HOOKS.onLeaveChat = k=>{
    if(!k || k === 'grp' || phChatReplied || P.blocked[k] || P.deleted[k]) return;
    const ci = grpIdx(k), wxMsgs = (ci>=0 && S.data[ci]) ? (S.data[ci].msgs||[]).filter(m=>m.wx && !m.g && !m.sys) : [];
    const last = wxMsgs[wxMsgs.length - 1];
    if(last && last.r === 'assistant' && !last.isNudge){
      if(!last.mid){ last.mid = makeMsgId(); save(); }
      if(!P.nudgedMids[last.mid]){ P.readNoReply[k] = { seenAt:Date.now(), msgText:stripMeta(last.c), mid:last.mid }; save(); scheduleReadNoReplyCheck(k); }
    }
  };
  ON_CLOSE.push(async ()=>{
    if(!pendingFaceReact) return;
    const react = pendingFaceReact; pendingFaceReact = null;
    setTimeout(async ()=>{
      const ci = grpIdx(react.presentKey);
      if(ci < 0 || S.cur !== ci || window.grpOn || document.body.classList.contains('soloHome')) return;
      const d = S.data[ci];
      if(react.presentKey === 'c' && !react.isSelf) d.anger = Math.min(100, (d.anger||0) + (react.lock ? 15 : 8));
      if(react.lock){ S.phoneLocked = true; S.phoneLockTurns = 3; syncSafeHouseUI(); }
      const line = react.apiHint ? await genAutoLine(react.presentKey, 'in_person_phone', react.apiHint, react.line) : react.line;
      d.msgs.push({r:'assistant', c:'[emo:'+react.emo+']'+line});
      save(); updHud(); showFig(react.emo, false); bubble(CHARS[ci].disp||CHARS[ci].name, line);
      if(react.lock) grpToast('Load 当面抽走并锁定了你的小手机！');
    }, 260);
  });

  function checkInPersonPhoneJealousy(target, raw){
    if(document.body.classList.contains('soloHome') || window.grpOn) return;
    const pKey = (CHARS[S.cur] && CHARS[S.cur].key) || 'c';
    const tName = target==='grp' ? '那个四人小群' : (target==='a'?'左见':(target==='b'?'林创':'Load'));
    if(target === pKey){
      const selfLines = { c:'（他低头看了一眼手机又抬眼看你，唇角弯起）我就坐在你面前，还要发消息？过来当面说给我听。', a:'（他直接乐了）喂，人就在你旁边呢，当面发微信装不熟啊？', b:'（他耳尖悄悄泛红）……原来是发给我的吗？嗯，我收到了。' };
      pendingFaceReact = { presentKey:pKey, isSelf:true, emo:pKey==='c'?'blush_smile':(pKey==='a'?'grin':'blush'), line:selfLines[pKey] };
      return;
    }
    inPersonWxCnt[pKey] = (inPersonWxCnt[pKey]||0) + 1;
    const cNow = inPersonWxCnt[pKey], isAmbig = /爱你|喜欢你|亲亲|亲你|抱抱|想你|宝贝|老公|一起睡|约会|最喜欢/.test(raw);
    const forceHit = (pKey==='c' && (cNow>=3 || isAmbig)) || (pKey==='a' && cNow>=5) || (pKey==='b' && cNow>=6);
    const mildHit = (pKey==='c' && cNow>=1) || (pKey==='a' && cNow>=2) || (pKey==='b' && cNow>=3);
    if(forceHit){
      inPersonWxCnt[pKey] = 0;
      const lines = { c:'（他把你手里的手机抽走反扣在桌面上，紫瞳发沉）……当着我的面跟'+tName+'聊得这么投入？手机我先替你收着。', a:'（他直接把你举着的手机按下去）行了行了，当着本主唱的面跟'+tName+'聊半天，先理我。', b:'（他轻轻拉住你的手腕，声音发软）……可以先别看手机了吗？我……会有点不安。' };
      pendingFaceReact = { presentKey:pKey, isSelf:false, lock:pKey==='c', emo:pKey==='c'?'closed':(pKey==='a'?'serious':'worry'), line:lines[pKey], apiHint:'（系统事件：她当着你的面一直在微信上跟'+tName+'聊得很投入，你忍不住制止她。按人设说1~2句。）' };
      setTimeout(()=>closePhone(), 750);
    }else if(mildHit){
      const lines = { c:'（他视线淡淡落在你亮着的屏幕上）……当着我的面给'+tName+'发消息？亲爱的，你发了什么我都看得见。', a:'（他凑过来歪头想瞄你屏幕）喂——跟谁聊呢这么开心？', b:'（他握着画笔的手停在半空）……是有很重要的消息要回吗？没关系，我等你。' };
      pendingFaceReact = { presentKey:pKey, isSelf:false, emo:pKey==='c'?'flat':(pKey==='a'?'blush_smile':'think'), line:lines[pKey], apiHint:'（系统事件：她当着你的面低头在微信上给'+tName+'发消息。吃醋或试探她说1句。）' };
    }
  }

  /* ---------- 4. 气泡渲染（统一橙色转账卡片 + 已收款/已退还回执）、小黑猫、收款与进门弹窗 ---------- */
  function renderBubHtml(m, whoKey){
    if(m.sys) return '<div class="phSysNotice">' + esc(m.c||'') + '</div>';
    const isMe = m.r === 'user', avKey = isMe ? 'me' : whoKey, avSrc = phAvatarOf(avKey);
    const avHtml = '<div class="phBubAv" data-av="'+avKey+'" title="单击查看资料 / 双击拍一拍">'+(avSrc ? '<img src="'+avSrc+'" style="object-position:'+phAvatarPosOf(avKey, avSrc)+'" alt="">' : ME_DEFAULT_AV_SVG)+'</div>';
    let inner = '';
    const txTypes = ['char_transfer', 'user_transfer', 'tx_receipt', 'char_payreq'];
    if(m.card && txTypes.includes(m.card.type)){
      const tp = m.card.type;
      const isDone = !!m.card.claimed || tp === 'tx_receipt';
      let footTxt = '微信转账';
      if(tp === 'char_payreq') footTxt = isDone ? '已代付' : '点击确认代付';
      else if(tp === 'char_transfer') footTxt = isDone ? (m.card.status === 'refunded' ? '已退还' : '已收款') : '点击确认收款 / 退还';
      else if(tp === 'user_transfer') footTxt = isDone ? (m.card.status === 'refunded' ? '已被退还' : '已被接收') : '等待对方收款';
      else if(tp === 'tx_receipt') footTxt = '微信转账';
      inner = '<div class="phBubCard wxTx'+(isDone?' claimed':'')+'" data-mid="'+(m.mid||'')+'"><b>'+esc(m.card.t)+'</b><small>'+esc(m.card.s)+'</small><div class="txFoot">'+footTxt+'</div></div>';
    }else if(m.card && m.card.type === 'wx_meet'){
      inner = '<div class="phBubCard wxMeet" data-mk="'+esc(m.card.targetKey||whoKey)+'" data-ms="'+esc(m.card.s||'')+'"><b>'+esc(m.card.t)+'</b><small>'+esc(m.card.s)+'</small></div>';
    }else if(m.card){
      inner = '<div class="phBubCard"><b>'+esc(m.card.t)+'</b><small>'+esc(m.card.s)+'</small></div>';
    }else{
      inner = '<div class="phBub">'+fmt(stripMeta(m.c))+(m.imgThumb?'<img class="phBubImg" src="'+m.imgThumb+'" alt="">':'')+'</div>';
    }
    const nmHtml = (!isMe && PH_STATE.subKey==='grp') ? '<div class="phBubName">'+esc(phNameOf(whoKey))+'</div>' : '';
    return '<div class="phBubRow'+(isMe?' me':'')+'">'+avHtml+'<div class="phBubWrap">'+nmHtml+'<div class="phBubLine">'+inner+'<div class="phBubMeta">'+(isMe?'已读<br>':'')+(m.tm||'')+'</div></div></div></div>';
  }

  let _catRoastT = null, _catRoastBusy = false;
  async function triggerCatRoast(targetKey){
    const bub = $('phCatRoastBub'); if(!bub) return;
    if(bub.style.display === 'block' && !_catRoastBusy){ bub.style.display = 'none'; clearTimeout(_catRoastT); return; }
    if(_catRoastBusy) return;
    const k = targetKey || 'c';
    const showBub = txt=>{
      bub.innerHTML = '<b>系统黑猫 · 吐槽</b>' + esc(txt || '');
      bub.style.display = 'block'; bub.onclick = ()=>{ bub.style.display = 'none'; clearTimeout(_catRoastT); };
      clearTimeout(_catRoastT); _catRoastT = setTimeout(()=>{ bub.style.display = 'none'; }, 6500);
    };
    const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled:false };
    if(!api.enabled){ showBub(pickNoRepeat('cat_fb_'+k, CAT_ROAST_FALLBACK[k]||CAT_ROAST_FALLBACK.c)); return; }
    const ctxLines = k === 'grp'
      ? P.grpMsgs.slice(-6).map(m=>(m.r==='user'?'玩家':(m.k==='c'?'Load':(m.k==='a'?'左见':'林创')))+'：'+stripMeta(m.c).slice(0,45))
      : ((S.data[grpIdx(k)]&&S.data[grpIdx(k)].msgs)||[]).filter(m=>m.wx&&!m.g&&!m.sys).slice(-6).map(m=>(m.r==='user'?'玩家':phNameOf(k))+'：'+stripMeta(m.c).slice(0,45));
    _catRoastBusy = true; showBub('本喵正在翻聊天记录吃瓜……');
    try{
      const res = await fetch(api.base, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
        body: JSON.stringify({ model:api.model, temperature:0.92, max_tokens:Math.min(300, ebMaxTok(256)), messages:[
          {role:'system', content:'你是《EmptyBox 空盒子》网站自带的底层吐槽系统化身成的一只晕晕小黑猫。请针对刚刚聊天框里的对话，用搞笑、抽象、一针见血的口吻吐槽1~2句（38字以内，不要带引号，可带"喵"）。'},
          {role:'user', content: ctxLines.length ? ctxLines.join('\n') : '（聊天框还没几句话，随便吐槽一下气氛吧）'}
        ] })
      });
      const js = await res.json(), out = String(js?.choices?.[0]?.message?.content||'').trim().replace(/^[""""]+|[""""]+$/g,'');
      showBub(out || pickNoRepeat('cat_fb_'+k, CAT_ROAST_FALLBACK[k]||CAT_ROAST_FALLBACK.c));
    }catch(e){ showBub(pickNoRepeat('cat_fb_'+k, CAT_ROAST_FALLBACK[k]||CAT_ROAST_FALLBACK.c)); }
    _catRoastBusy = false;
  }

  let pendingTxAction = null;
  function openWxTxModal(cfg){
    pendingTxAction = cfg;
    $('wxTxTitle').textContent = cfg.title || '确认收款';
    $('wxTxAmt').textContent = '¥' + Number(cfg.amt||0).toFixed(2);
    $('wxTxDesc').textContent = cfg.desc || '';
    $('wxTxOk').textContent = cfg.okText || '确认收款';
    let refBtn = $('wxTxRefund');
    if(!refBtn && $('wxTxOk') && $('wxTxOk').parentNode){
      refBtn = document.createElement('button');
      refBtn.type = 'button'; refBtn.id = 'wxTxRefund'; refBtn.textContent = '退还';
      $('wxTxOk').parentNode.insertBefore(refBtn, $('wxTxOk'));
      refBtn.onclick = ()=>{
        if(!pendingTxAction || !pendingTxAction.onRefund) return;
        const c = pendingTxAction; pendingTxAction = null;
        $('mWxTransfer').classList.remove('on');
        c.onRefund();
      };
    }
    if(refBtn) refBtn.style.display = cfg.onRefund ? '' : 'none';
    $('mWxTransfer').classList.add('on');
  }
  if($('wxTxCancel')) $('wxTxCancel').onclick = ()=>$('mWxTransfer').classList.remove('on');
  if($('wxTxOk')) $('wxTxOk').onclick = ()=>{ if(!pendingTxAction) return; const cfg = pendingTxAction; pendingTxAction = null; $('mWxTransfer').classList.remove('on'); cfg.onOk && cfg.onOk(); };

  let letInTargetKey = 'c';
  function openLetInModal(k, reasonTxt){
    letInTargetKey = k || 'c'; const nm = phNameOf(letInTargetKey);
    if($('letInTitle')) $('letInTitle').textContent = '是否让 ' + nm + ' 进来？';
    if($('letInDesc')) $('letInDesc').textContent = reasonTxt || (nm + ' 已经在门外等你了。同意后将收起小手机，直接切入线下当面场景。');
    if($('mLetIn')) $('mLetIn').classList.add('on');
  }
  if($('letInNo')) $('letInNo').onclick = ()=>{ $('mLetIn').classList.remove('on'); grpToast('你暂时没有开门'); };
  if($('letInYes')) $('letInYes').onclick = ()=>{
    $('mLetIn').classList.remove('on'); closePhone(); if(window.grpOn) grpExit(); document.body.classList.remove('soloHome');
    const ci = grpIdx(letInTargetKey);
    if(ci >= 0){
      S.cur = ci; S.data[ci].scene = 'p_room_night';
      const line = letInTargetKey==='c' ? '（门一开他便安静走进来把你揽进怀里）……手机里怎么说都不够。现在终于抱到你了，亲爱的。'
        : (letInTargetKey==='a' ? '（他三两步跨进门揉了揉你的头发）……总算开门了啊？直接来见你多痛快。'
        : '（他轻轻推门进来弯起眼睛）……打扰了。亲眼看到你，心里踏实多了。');
      S.data[ci].msgs.push({r:'assistant', c:'[emo:smile]'+line});
      applyTheme(); applyBg(); updHud(); render(); save(); showFig('smile', true); bubble(CHARS[ci].disp||CHARS[ci].name, line); updateLocPill();
    }
  };

  /* ---------- 5. 拍一拍与删除联系人 ---------- */
  function triggerPat(targetKey){
    if(!targetKey || targetKey === 'me' || targetKey === 'grp') return;
    if(P.blocked[targetKey]){ grpToast('已拉黑该联系人'); return; }
    const ci = grpIdx(targetKey); if(ci < 0 || !S.data[ci]) return;
    S.data[ci].msgs.push({r:'user', c:'你拍了拍 "' + phNameOf(targetKey) + '"', wx:1, sys:1});
    phChatReplied = true; delete P.readNoReply[targetKey]; save(); paintPhone();
    setTimeout(async ()=>{
      const rep = await genAutoLine(targetKey, 'pat', '（系统事件：她刚才在微信里双击你的头像拍了拍你。用简短微信口吻回一句。）', pickNoRepeat('pat_'+targetKey, PAT_REPLY_LINES[targetKey]||PAT_REPLY_LINES.c));
      S.data[ci].msgs.push({r:'assistant', c:rep, wx:1, mid:makeMsgId(), tm:bjTimeHM()}); save();
      if($('mPhone').classList.contains('on') && PH_STATE.view==='chat' && PH_STATE.subKey===targetKey) paintPhone();
      else { if(!P.mute[targetKey]){ P.unread[targetKey] = (P.unread[targetKey]||0)+1; showMetaBanner(rep, targetKey); } syncPhoneBadges(); }
    }, 900);
  }

  async function handleDeleteContact(k){
    if(k === 'grp') return;
    if(!await phConfirmSheet({ title:'删除联系人', msg:'确定要删除联系人「'+phNameOf(k)+'」吗？', danger:true, okText:'确认删除' })) return;
    P.wasDeleted[k] = true;
    const presentKey = (!document.body.classList.contains('soloHome') && !window.grpOn) ? ((CHARS[S.cur] && CHARS[S.cur].key) || '') : '';
    if(k === 'c'){
      P.loadDelCount++; save();
      if(presentKey === 'c'){
        P.deleted.c = false; P.pinned.c = true; closePhone();
        const li = L_INDEX(), d = S.data[li];
        if(P.loadDelCount >= 2){ S.phoneLocked = true; S.phoneLockTurns = 3; syncSafeHouseUI(); grpToast('Load 当面没收并锁定了你的小手机！'); }
        const fb = P.loadDelCount === 1 ? '（他把手机拿过来重新把自己置顶）……当着我的面删我？亲爱的，删不掉的。别再试第二次。' : '（他直接把你手机抽走扣进口袋）……我说过别试第二次。手机我先没收了。';
        const line = await genAutoLine('c', 'in_person_del', '（系统事件：她当着你的面删你微信！）', fb);
        d.anger = Math.min(100, (d.anger||0)+15); d.msgs.push({r:'assistant', c:'[emo:flat]'+line});
        save(); updHud(); showFig('flat', false); bubble(CHARS[li].disp||CHARS[li].name, line);
        return;
      }
      if(P.loadDelCount === 1){
        P.deleted.c = true; save(); phNav('wx_chats', '', false); grpToast('已删除联系人 Load');
        setTimeout(()=>{
          P.deleted.c = false; P.pinned.c = true; const ci = grpIdx('c'), msg = '删不掉的，亲爱的。这个列表的置顶权限在我手里。……下次别再按那个按钮了，好不好？';
          if(ci>=0 && S.data[ci]) S.data[ci].msgs.push({r:'assistant', c:msg, wx:1, mid:makeMsgId(), tm:bjTimeHM()});
          P.unread.c = (P.unread.c||0)+1; save(); syncPhoneBadges(); if($('mPhone').classList.contains('on')) paintPhone(); showMetaBanner(msg, 'c');
        }, 2200);
      }else{
        P.deleted.c = false; P.pinned.c = true; save();
        if(S.safeHouse === false) triggerLoadDoorVisit('', '（三秒后门被推开，他反手落锁）……我说过删不掉的。亲爱的，删我两次，是觉得我找不到你吗？');
        else startVoiceCall('c', 'incoming_catch', '她第二次试图删除你，而且开着安全屋');
      }
      return;
    }
    P.deleted[k] = true; P.unread[k] = 0; delete P.readNoReply[k]; addSpyLog('删除了联系人「'+(k==='a'?'左见':'林创')+'」'); save();
    phNav('wx_chats', '', false); grpToast('已删除联系人 ' + phNameOf(k));
    setTimeout(async ()=>{
      if(!P.deleted[k]) return;
      const msg = await genAutoLine(k, 'friend_req', '（系统事件：你发现她删了你微信，发去好友验证申请1句。）', pickNoRepeat('freq_'+k, FRIEND_REQ_LINES[k]||FRIEND_REQ_LINES.a));
      if(!P.friendReqs.find(r=>r.k===k && !r.done)) P.friendReqs.unshift({ id:'req_'+Date.now()+'_'+k, k, msg, time:bjTimeHM(), done:false });
      P.newReqDot = true; save(); syncPhoneBadges();
      if($('mPhone').classList.contains('on')) paintPhone(); else showMetaBanner('请求添加你为朋友：'+msg, k);
    }, 6000);
  }

  /* ---------- 6. 注册微信全部 13 个视图到 PH_APP_RENDERERS ---------- */
  R['wx_chats'] = ({ back, more, title, body })=>{
    back.style.visibility = 'hidden'; more.style.visibility = 'hidden';
    const tot = totalWxUnread();
    title.innerHTML = phReceiving ? '<span class="phSpin"></span>接收中…' : ('微信' + (tot > 0 ? ' ('+tot+')' : ''));
    const allItems = [
      { k:'c', msgs:(S.data[grpIdx('c')]&&S.data[grpIdx('c')].msgs)||[] },
      { k:'a', msgs:(S.data[grpIdx('a')]&&S.data[grpIdx('a')].msgs)||[] },
      { k:'b', msgs:(S.data[grpIdx('b')]&&S.data[grpIdx('b')].msgs)||[] },
      { k:'grp', msgs:P.grpMsgs||[] }
    ].filter(it=> it.k === 'grp' || !P.deleted[it.k]).sort((x,y)=>(P.pinned[y.k]?1:0)-(P.pinned[x.k]?1:0));
    body.innerHTML = allItems.map(it=>{
      const ci0 = grpIdx(it.k), ch0 = ci0 >= 0 ? CHARS[ci0] : null;
      const clean = it.k==='grp' ? it.msgs : it.msgs.filter(m=>!!m.wx && !m.g);
      const last = clean.length ? stripMeta(clean[clean.length-1].c) : ((ch0 && ch0.wxGreet) || '暂无消息');
      const av = it.k==='grp' ? '<svg viewBox="0 0 24 24" width="22" height="22" stroke="#4a86c8" fill="none" stroke-width="1.7"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
        : '<img src="'+phAvatarOf(it.k)+'" style="object-position:'+phAvatarPosOf(it.k)+'" alt="">';
      const u = P.unread[it.k]||0, isPin = !!P.pinned[it.k], isMute = !!P.mute[it.k], isBlk = !!P.blocked[it.k];
      return '<div class="phContact'+(isPin?' pin':'')+'" data-k="'+it.k+'"><div class="phAv">'+av+'</div>'
        + '<div class="phMeta"><div class="pn">'+esc(phNameOf(it.k))+(isPin?'<span class="pinTag">置顶</span>':'')+(isBlk?'<span class="pinTag" style="background:rgba(255,60,88,.28);color:#ff9aa8">已拉黑</span>':'')+(isMute?MUTE_SVG:'')+'</div>'
        + '<div class="pl">'+esc(last.slice(0,26))+'</div></div>'+(u>0 && !isMute && !isBlk ? '<span class="phCtBadge">'+(u>99?'99+':u)+'</span>':'')+'</div>';
    }).join('');
    body.querySelectorAll('.phContact').forEach(el=>{ el.onclick = ()=>phNav('chat', el.dataset.k, true); });
  };

  R['wx_contacts'] = ({ back, more, title, body })=>{
    back.style.visibility = 'hidden'; more.style.visibility = 'hidden'; title.textContent = '通讯录';
    const pendingReqs = P.friendReqs.filter(r=>!r.done).length, active = ['c','a','b'].filter(k=>!P.deleted[k]);
    body.innerHTML = '<div class="phGroup"><div class="phRow" id="ctNewFriends"><div class="phRowL"><div class="phRowIco"><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg></div><span>新的朋友</span></div><div class="phRowR">'+(pendingReqs?'<span class="phCtBadge">'+pendingReqs+'</span>':'')+'<span>›</span></div></div>'
      + '<div class="phRow" id="ctGrpRow"><div class="phRowL"><div class="phRowIco"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg></div><span>群聊</span></div><div class="phRowR">1个 ›</div></div></div>'
      + '<div class="phSecTitle">联系人 ('+active.length+')</div><div class="phGroup">'
      + active.map(k=>'<div class="phRow ctFriend" data-k="'+k+'"><div class="phRowL"><div class="phAv" style="width:34px;height:34px;flex:0 0 34px;border-radius:9px"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""></div><span>'+esc(phNameOf(k))+(P.star[k]?' ★':'')+(P.blocked[k]?' (黑名单)':'')+'</span></div><div class="phRowR">›</div></div>').join('') + '</div>';
    if($('ctNewFriends')) $('ctNewFriends').onclick = ()=>phNav('new_friends', '', true);
    if($('ctGrpRow')) $('ctGrpRow').onclick = ()=>phNav('chat', 'grp', true);
    body.querySelectorAll('.ctFriend').forEach(el=>{ el.onclick = ()=>phNav('friend_profile', el.dataset.k, true); });
  };

  R['wx_discover'] = ({ back, more, title, body })=>{
    back.style.visibility = 'hidden'; more.style.visibility = 'hidden'; title.textContent = '发现';
    const latest = P.moments[0];
    body.innerHTML = '<div class="phGroup"><div class="phRow" id="discMoments"><div class="phRowL"><div class="phRowIco"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 3"/></svg></div><span>朋友圈</span></div>'
      + '<div class="phRowR">'+(P.newMomentDot && latest ? '<div class="phAv" style="width:24px;height:24px;flex:0 0 24px;border-radius:6px"><img src="'+phAvatarOf(latest.k)+'" alt=""></div><span style="width:7px;height:7px;border-radius:50%;background:#ff3b5c"></span>':'')+'<span>›</span></div></div></div>';
    if($('discMoments')) $('discMoments').onclick = ()=>phNav('moments', '', true);
  };

  R['wx_me'] = ({ back, more, title, body })=>{
    back.style.visibility = 'hidden'; more.style.visibility = 'hidden'; title.textContent = '我';
    const meAv = phAvatarOf('me'), avHtml = meAv ? '<img src="'+meAv+'" alt="">' : ME_DEFAULT_AV_SVG;
    body.innerHTML = '<div class="phCardHead" id="meHeadCard"><div class="phBigAv">'+avHtml+'</div><div class="phCardMeta"><b>'+esc(phNameOf('me'))+'</b><small>微信号：'+esc(P.meWxId||'EmptyBox_01')+'</small>'
      + '<span class="phStatPill" id="meStatusPill">'+(P.meStatus?('✦ '+esc(P.meStatus)):'+ 状态')+'</span></div><span style="opacity:.5">›</span></div>'
      + '<div class="phGroup"><div class="phRow" id="meService"><div class="phRowL"><div class="phRowIco"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg></div><span>服务</span></div><div class="phRowR">¥'+Number(P.balance||0).toFixed(2)+' ›</div></div></div>'
      + '<div class="phGroup"><div class="phRow" id="meMoments"><div class="phRowL"><div class="phRowIco"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/></svg></div><span>朋友圈</span></div><div class="phRowR">›</div></div>'
      + '<div class="phRow" id="meProfRow"><div class="phRowL"><div class="phRowIco"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/></svg></div><span>个人资料与设置</span></div><div class="phRowR">›</div></div></div>';
    if($('meHeadCard')) $('meHeadCard').onclick = ()=>phNav('me_profile', '', true);
    if($('meProfRow')) $('meProfRow').onclick = ()=>phNav('me_profile', '', true);
    if($('meService')) $('meService').onclick = ()=>phNav('me_wallet', '', true);
    if($('meMoments')) $('meMoments').onclick = ()=>phNav('moments', '', true);
    if($('meStatusPill')) $('meStatusPill').onclick = async e=>{ e.stopPropagation(); const r = await phInputSheet({ title:'设置微信状态', fields:[{key:'v', label:'当前状态（留空清除）', value:P.meStatus||''}], okText:'保存' }); if(r){ P.meStatus = r.v.trim(); save(); paintPhone(); } };
  };

  R['me_profile'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '个人资料';
    const meAv = phAvatarOf('me'), avHtml = meAv ? '<img src="'+meAv+'" alt="">' : ME_DEFAULT_AV_SVG;
    body.innerHTML = '<div class="phGroup"><div class="phRow" id="mpAv"><span>头像</span><div class="phRowR"><div class="phAv" style="width:36px;height:36px;flex:0 0 36px;border-radius:9px">'+avHtml+'</div><span>›</span></div></div>'
      + [['meNick','名字',phNameOf('me')],['meGender','性别',P.meGender||'未填写'],['meRegion','地区',P.meRegion||'未填写'],['meWxId','微信号',P.meWxId||'EmptyBox_01'],['mePat','拍一拍',P.mePat||'未设置'],['meSign','签名',P.meSign||'未填写']].map(([k,l,v])=>'<div class="phRow" data-mf="'+k+'" data-ml="'+l+'"><span>'+l+'</span><div class="phRowR"><span>'+esc(v)+'</span><span>›</span></div></div>').join('') + '</div>';
    if($('mpAv')) $('mpAv').onclick = ()=>{ PH_STATE.avTarget = 'me'; if($('phAvInp')){ $('phAvInp').value=''; $('phAvInp').click(); } };
    body.querySelectorAll('.phRow[data-mf]').forEach(row=>{ row.onclick = async ()=>{ const r = await phInputSheet({ title:'修改'+row.dataset.ml, fields:[{key:'v', label:row.dataset.ml, value:P[row.dataset.mf]||''}], okText:'保存' }); if(r){ P[row.dataset.mf] = r.v.trim(); save(); paintPhone(); grpToast('已保存'); } }; });
  };

  R['me_wallet'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '服务';
    const logs = (P.ledger || []).slice(0, 15);
    body.innerHTML = '<div class="phWalletCard"><div class="phWalletCol" id="wlPay"><svg viewBox="0 0 24 24" width="24" height="24" stroke="#fff" fill="none" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg><b>收付款</b></div>'
      + '<div class="phWalletCol" id="wlBal"><svg viewBox="0 0 24 24" width="24" height="24" stroke="#fff" fill="none" stroke-width="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h4"/></svg><b>钱包</b><span>¥'+Number(P.balance||0).toFixed(2)+'</span></div></div>'
      + '<p class="gsTip" style="margin:0 4px 10px;text-align:center">点击上方「钱包余额」可直接自定义修改金额</p><div class="phSecTitle">零钱明细</div><div class="phGroup">'
      + (logs.length ? logs.map(l=>'<div class="phRow"><div><b>'+esc(l.title)+'</b><div style="font-size:10.5px;color:#7892b0">'+l.tm+'</div></div><div style="font-weight:700;color:'+(l.amt>=0?'#22a06b':'#e03e52')+'">'+(l.amt>=0?'+':'')+Number(l.amt).toFixed(2)+'</div></div>').join('') : '<div class="phRow" style="justify-content:center;color:#8aa2bc">暂无收支记录</div>') + '</div>';
    if($('wlPay')) $('wlPay').onclick = ()=>grpToast('收付款码已就绪');
    if($('wlBal')) $('wlBal').onclick = async ()=>{
      const r = await phInputSheet({ title:'修改微信钱包余额', fields:[{key:'v', label:'余额（元）', value:String(Number(P.balance||0).toFixed(2))}], okText:'保存' });
      if(!r) return; const num = parseFloat(r.v); if(isNaN(num) || num < 0){ grpToast('请输入有效数字'); return; }
      P.balance = Math.round(num*100)/100; save(); paintPhone(); grpToast('钱包余额已更新为 ¥'+P.balance.toFixed(2));
    };
  };

  R['moments'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '＋'; title.textContent = '朋友圈';
    const meAv = phAvatarOf('me'), avHtml = meAv ? '<img src="'+meAv+'" alt="">' : ME_DEFAULT_AV_SVG, mcSrc = P.momCover || DEF_MOM_COVER_URI;
    body.innerHTML = '<div class="momCover" id="momCoverEl" style="background-image:url('+mcSrc+');background-size:cover;background-position:center"><span class="momCoverHint">点此更换封面</span><div class="momMeBar"><b>'+esc(phNameOf('me'))+'</b><div class="momMeAv">'+avHtml+'</div></div></div>'
      + P.moments.map((p, idx)=>{
        const pAv = p.k==='me' ? avHtml : ('<img src="'+phAvatarOf(p.k)+'" style="object-position:'+phAvatarPosOf(p.k)+'" alt="">');
        const liked = (p.likes||[]).includes('me'), likeNames = (p.likes||[]).map(x=>phNameOf(x)).join('、');
        const cmtsHtml = (p.cmts||[]).map(c=>'<div><b>'+esc(phNameOf(c.k))+'：</b>'+esc(c.t||'')+'</div>').join('');
        return '<div class="momPost" data-i="'+idx+'"><div class="momAv">'+pAv+'</div><div class="momMain"><div class="momName">'+esc(phNameOf(p.k))+'</div><div class="momTxt">'+esc(p.txt||'')+'</div>'
          + (p.img?'<img class="momImg" src="'+p.img+'" alt="">':'')
          + '<div class="momFoot"><span>'+(p.time||'刚刚')+'</span><div class="momActs"><button type="button" class="momActBtn momLike'+(liked?' liked':'')+'" data-i="'+idx+'">'+(liked?'♥ 已赞':'♡ 赞')+'</button><button type="button" class="momActBtn momCmt" data-i="'+idx+'">评论</button></div></div>'
          + ((likeNames||cmtsHtml)?'<div class="momCmts">'+(likeNames?'<div style="color:#ff90a8;margin-bottom:3px">♥ '+esc(likeNames)+'</div>':'')+cmtsHtml+'</div>':'') + '</div></div>';
      }).join('');
    if($('momCoverEl')) $('momCoverEl').onclick = ()=>{ if($('phMomBgInp')){ $('phMomBgInp').value=''; $('phMomBgInp').click(); } };
    body.querySelectorAll('.momLike').forEach(btn=>{ btn.onclick = ()=>{ const p = P.moments[+btn.dataset.i]; if(!p) return; p.likes = p.likes||[]; const ix = p.likes.indexOf('me'); if(ix>=0) p.likes.splice(ix,1); else { p.likes.push('me'); if(p.k==='a'||p.k==='b') addSpyLog('给'+(p.k==='a'?'左见':'林创')+'的朋友圈点了赞'); } save(); paintPhone(); }; });
    body.querySelectorAll('.momCmt').forEach(btn=>{
      btn.onclick = async ()=>{
        const p = P.moments[+btn.dataset.i]; if(!p) return;
        const r = await phInputSheet({ title:'评论 '+phNameOf(p.k), fields:[{key:'v', label:'评论内容', type:'textarea', placeholder:'写一句评论…'}], okText:'发送' });
        if(!r || !r.v.trim()) return;
        p.cmts = p.cmts||[]; p.cmts.push({k:'me', t:r.v.trim()}); save(); paintPhone();
        if(p.k !== 'me' && !P.deleted[p.k] && !P.blocked[p.k]){
          setTimeout(async ()=>{
            const rep = await genAutoLine(p.k, 'moment_reply', '（她在你的朋友圈下评论了「'+r.v.trim()+'」，简短回复1句。）', pickNoRepeat('mrep_'+p.k, MOMENT_REPLY_LINES[p.k]||MOMENT_REPLY_LINES.c));
            p.cmts.push({k:p.k, t:rep}); save(); if($('mPhone').classList.contains('on') && PH_STATE.view==='moments') paintPhone();
          }, 1200);
        }
      };
    });
  };
  M['moments'] = async ()=>{
    const r = await phInputSheet({ title:'发一条新朋友圈', fields:[{key:'v', label:'此刻的想法', type:'textarea', placeholder:'写点什么发给他们看…'}], okText:'发布' });
    if(!r || !r.v.trim()) return;
    P.moments.unshift({ id:'m_'+Date.now(), k:'me', txt:r.v.trim(), img:'', time:bjTimeHM(), likes:[], cmts:[] }); save(); paintPhone();
    setTimeout(()=>{
      const post = P.moments[0]; if(!post || post.k !== 'me') return;
      ['c','a','b'].forEach(k=>{ if(!P.deleted[k] && !P.blocked[k] && Math.random()<0.75) post.likes.push(k); });
      if(!P.deleted.c) post.cmts.push({k:'c', t:'第一条赞是我点的，亲爱的。'});
      if(!P.deleted.a && !P.blocked.a) post.cmts.push({k:'a', t:'哟，难得发条朋友圈啊！'});
      if(!P.deleted.b && !P.blocked.b) post.cmts.push({k:'b', t:'……看到你发动态，觉得今天心情都变好了。'});
      save(); if($('mPhone').classList.contains('on') && PH_STATE.view==='moments') paintPhone();
    }, 2200);
  };

  R['new_friends'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '新的朋友';
    if(!P.friendReqs.length){ body.innerHTML = '<p class="gsTip" style="text-align:center;margin-top:40px">暂无新的好友申请</p>'; return; }
    body.innerHTML = '<div class="phSecTitle">近三天</div>' + P.friendReqs.map(r=>'<div class="reqCard" data-id="'+r.id+'"><div class="phAv" style="width:42px;height:42px;flex:0 0 42px"><img src="'+phAvatarOf(r.k)+'" style="object-position:'+phAvatarPosOf(r.k)+'" alt=""></div><div class="phMeta"><div class="pn">'+esc(phNameOf(r.k))+'</div><div class="pl">'+esc(r.msg||'')+'</div></div>'+(r.done?'<span class="reqDone">已添加</span>':'<button type="button" class="reqBtn" data-id="'+r.id+'">查看</button>')+'</div>').join('');
    body.querySelectorAll('.reqBtn').forEach(b=>{ b.onclick = ()=>{ PH_STATE.reqId = b.dataset.id; phNav('req_detail', '', true); }; });
  };

  R['req_detail'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '好友验证';
    const req = P.friendReqs.find(r=>r.id===PH_STATE.reqId); if(!req){ phNav('new_friends', '', false); return; }
    const info = CHAR_WX_INFO[req.k] || { region:'空盒子', sign:'' };
    body.innerHTML = '<div class="phCardHead" style="cursor:default"><div class="phBigAv"><img src="'+phAvatarOf(req.k)+'" style="object-position:'+phAvatarPosOf(req.k)+'" alt=""></div><div class="phCardMeta"><b>'+esc(phNameOf(req.k))+'</b><small>地区：'+info.region+'</small></div></div><div class="reqVerifyBox"><div><b>'+esc(phNameOf(req.k))+'：</b>'+esc(req.msg||'')+'</div></div><button type="button" class="phBtnFull pri" id="reqAcceptBtn">通过好友申请</button>';
    if($('reqAcceptBtn')) $('reqAcceptBtn').onclick = ()=>{
      req.done = true; P.deleted[req.k] = false; const ci = grpIdx(req.k);
      if(ci>=0 && S.data[ci]) S.data[ci].msgs.push({r:'assistant', c:pickNoRepeat('facc_'+req.k, FRIEND_ACCEPT_LINES[req.k]||FRIEND_ACCEPT_LINES.a), wx:1, mid:makeMsgId(), tm:bjTimeHM()});
      save(); syncPhoneBadges(); grpToast('已通过 '+phNameOf(req.k)+' 的好友验证'); phNav('chat', req.k, false);
    };
  };

  R['chat_detail'] = ({ back, more, title, body, phSubKey })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '聊天详情';
    const k = phSubKey, isGrp = k === 'grp';
    body.innerHTML = (!isGrp ? '<div class="phCardHead" id="cdProfile"><div class="phBigAv"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""></div><div class="phCardMeta"><b>'+esc(phNameOf(k))+'</b><small>点击查看朋友资料与删除联系人</small></div><span style="opacity:.5">›</span></div>' : '')
      + '<div class="phGroup"><div class="phRow" id="cdSearch"><span>查找聊天内容</span><div class="phRowR">›</div></div>'
      + '<div class="phRow"><span>消息免打扰</span><button type="button" class="safeSw'+(P.mute[k]?' on':'')+'" id="cdMuteSw"></button></div>'
      + '<div class="phRow"><span>置顶聊天</span><button type="button" class="safeSw'+(P.pinned[k]?' on':'')+'" id="cdPinSw"></button></div>'
      + '<div class="phRow"><span>显示聊天小黑猫挂件</span><button type="button" class="safeSw'+(P.showChatCat!==false?' on':'')+'" id="cdCatSw"></button></div>'
      + '<div class="phRow" id="cdBg"><span>设置当前聊天背景</span><div class="phRowR">'+(P.chatBg[k]?'已设置':'默认')+' ›</div></div></div>'
      + '<div class="phGroup"><div class="phRow phRowDanger" id="cdClear">清空聊天记录</div></div>';
    if($('cdProfile')) $('cdProfile').onclick = ()=>phNav('friend_profile', k, true);
    if($('cdSearch')) $('cdSearch').onclick = async ()=>{
      const r = await phInputSheet({ title:'查找聊天内容', fields:[{key:'v', label:'关键词', placeholder:'输入要搜索的词'}], okText:'搜索' });
      if(!r || !r.v.trim()) return;
      const list = isGrp ? P.grpMsgs : ((S.data[grpIdx(k)]&&S.data[grpIdx(k)].msgs)||[]).filter(m=>m.wx&&!m.g);
      grpToast('找到 '+list.filter(m=>String(m.c||'').indexOf(r.v.trim())>=0).length+' 条相关消息');
    };
    if($('cdMuteSw')) $('cdMuteSw').onclick = ()=>{ P.mute[k] = !P.mute[k]; save(); syncPhoneBadges(); paintPhone(); if(k==='c' && P.mute.c) setTimeout(()=>{ P.mute.c=false; save(); paintPhone(); showMetaBanner('给我开免打扰？亲爱的，休想静音我。', 'c'); }, 1800); };
    if($('cdPinSw')) $('cdPinSw').onclick = ()=>{ if(k==='c' && P.pinned.c){ grpToast('Load 把自己的置顶锁死了'); return; } P.pinned[k] = !P.pinned[k]; save(); paintPhone(); };
    if($('cdCatSw')) $('cdCatSw').onclick = ()=>{ P.showChatCat = (P.showChatCat === false); save(); paintPhone(); };
    if($('cdBg')) $('cdBg').onclick = async ()=>{
      if(P.chatBg[k]){ const act = await phPickSheet({ title:'聊天背景', options:[{label:'更换新背景', val:'pick'},{label:'恢复默认', val:'reset'}] }); if(!act) return; if(act==='reset'){ delete P.chatBg[k]; save(); paintPhone(); return; } }
      if($('phBgInp')){ $('phBgInp').value=''; $('phBgInp').click(); }
    };
    if($('cdClear')) $('cdClear').onclick = async ()=>{
      if(!await phConfirmSheet({ title:'清空聊天记录', msg:'确定要清空当前微信聊天记录吗？', danger:true, okText:'确认清空' })) return;
      if(isGrp) P.grpMsgs = []; else { const ci = grpIdx(k); if(ci>=0 && S.data[ci]) S.data[ci].msgs = S.data[ci].msgs.filter(m=>!m.wx); }
      save(); grpToast('已清空微信聊天记录');
    };
  };

  R['friend_profile'] = ({ back, more, title, body, phSubKey })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '•••'; title.textContent = '朋友资料';
    const k = phSubKey, info = CHAR_WX_INFO[k] || { wxid:'EmptyBox', region:'空盒子', sign:'' }, hisMoms = P.moments.filter(p=>p.k===k && p.img).slice(0,3);
    body.innerHTML = '<div class="phCardHead" id="fpAvBox"><div class="phBigAv"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""></div><div class="phCardMeta"><b>'+esc(phNameOf(k))+'</b><small>微信号：'+info.wxid+'<br>地区：'+info.region+'</small></div></div>'
      + '<div class="phGroup"><div class="phRow" id="fpRemark"><span>朋友资料 / 备注</span><div class="phRowR">'+esc(P.remarks[k]||'未设置')+' ›</div></div><div class="phRow" id="fpMoms"><span>朋友圈</span><div class="phRowR"><div class="phMomStrip">'+hisMoms.map(p=>'<img src="'+p.img+'" alt="">').join('')+'</div><span>›</span></div></div></div>'
      + '<button type="button" class="phBtnFull pri" id="fpSendMsg">发消息</button><button type="button" class="phBtnFull" id="fpCall">音视频通话</button>';
    if($('fpAvBox')) $('fpAvBox').onclick = ()=>openAvatarPicker(k);
    if($('fpRemark')) $('fpRemark').onclick = async ()=>{ const r = await phInputSheet({ title:'修改备注', fields:[{key:'v', label:'备注名（留空恢复默认）', value:P.remarks[k]||''}], okText:'保存' }); if(r){ if(r.v.trim()) P.remarks[k]=r.v.trim(); else delete P.remarks[k]; save(); paintPhone(); } };
    if($('fpMoms')) $('fpMoms').onclick = ()=>phNav('moments', '', true);
    if($('fpSendMsg')) $('fpSendMsg').onclick = ()=>phNav('chat', k, true);
    if($('fpCall')) $('fpCall').onclick = ()=>{ if(P.blocked[k]){ grpToast('已拉黑该联系人'); return; } startVoiceCall(k, 'outgoing'); };
  };
  M['friend_profile'] = ()=>phNav('friend_settings', PH_STATE.subKey, true);

  R['friend_settings'] = ({ back, more, title, body, phSubKey })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '资料设置';
    const k = phSubKey;
    body.innerHTML = '<div class="phGroup"><div class="phRow" id="fsRemark"><span>编辑备注</span><div class="phRowR">'+esc(P.remarks[k]||'未设置')+' ›</div></div><div class="phRow" id="fsAv"><span>更换 TA 的头像</span><div class="phRowR">›</div></div>'
      + '<div class="phRow"><span>设为星标朋友</span><button type="button" class="safeSw'+(P.star[k]?' on':'')+'" id="fsStarSw"></button></div><div class="phRow"><span>加入黑名单</span><button type="button" class="safeSw'+(P.blocked[k]?' on':'')+'" id="fsBlkSw"></button></div></div>'
      + '<div class="phGroup"><div class="phRow phRowDanger" id="fsDel">删除联系人</div></div>';
    if($('fsRemark')) $('fsRemark').onclick = async ()=>{ const r = await phInputSheet({ title:'修改备注', fields:[{key:'v', label:'备注名（留空恢复默认）', value:P.remarks[k]||''}], okText:'保存' }); if(r){ if(r.v.trim()) P.remarks[k]=r.v.trim(); else delete P.remarks[k]; save(); paintPhone(); } };
    if($('fsAv')) $('fsAv').onclick = ()=>openAvatarPicker(k);
    if($('fsStarSw')) $('fsStarSw').onclick = ()=>{ P.star[k] = !P.star[k]; save(); paintPhone(); };
    if($('fsBlkSw')) $('fsBlkSw').onclick = ()=>{
      if(k === 'c'){ grpToast('Load 拒绝被拉黑'); showMetaBanner('“想拉黑我？亲爱的，黑名单对我没用。”', 'c'); return; }
      P.blocked[k] = !P.blocked[k]; if(P.blocked[k]){ P.wasBlocked[k] = true; delete P.readNoReply[k]; } save(); syncPhoneBadges(); paintPhone();
    };
    if($('fsDel')) $('fsDel').onclick = ()=>handleDeleteContact(k);
  };

  R['chat'] = ({ back, more, title, body, phSubKey })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '•••';
    title.textContent = phNameOf(phSubKey);
    if(P.chatBg[phSubKey]){ body.style.backgroundImage = 'linear-gradient(rgba(10,7,18,.48),rgba(10,7,18,.58)), url('+P.chatBg[phSubKey]+')'; body.style.backgroundSize = 'cover'; body.style.backgroundPosition = 'center'; }
    const dateHdr = '<div class="phDateDiv">✦ ' + getBeijingTime().str.split(' ').slice(0,2).join(' ') + ' ✦</div>';
    const catStk = P.showChatCat !== false ? '<div class="phCatDock"><img class="phChatSticker" id="phChatCat" src="ui/ph_cat_chat.png" alt=""><div class="phCatRoastBub" id="phCatRoastBub" style="display:none"></div></div>' : '';
    if(phSubKey === 'grp'){
      body.innerHTML = dateHdr + P.grpMsgs.slice(-32).map(m=>renderBubHtml(m, m.k)).join('') + catStk;
    }else{
      const ci = grpIdx(phSubKey), chCur = CHARS[ci], rawArr = (S.data[ci] && S.data[ci].msgs) ? S.data[ci].msgs.filter(m=>!!m.wx && !m.g).slice(-32) : [];
      const arr = rawArr.length ? rawArr : (chCur && chCur.wxGreet ? [{r:'assistant', c:chCur.wxGreet, wx:1, isNudge:1}] : []);
      body.innerHTML = dateHdr + arr.map(m=>renderBubHtml(m, phSubKey)).join('') + (P.blocked[phSubKey]?'<div class="phSysNotice">你已将对方加入黑名单，取消拉黑后可继续聊天</div>':'') + catStk;
    }
    if($('phChatCat')) $('phChatCat').onclick = ()=>triggerCatRoast(phSubKey);
    body.scrollTop = body.scrollHeight;
  };
  M['chat'] = ()=>phNav('chat_detail', PH_STATE.subKey, true);

  /* ---------- 7. 微信发消息（真人连发 + 统一转账收款/退还回执 + 群聊 + 语音通话） ---------- */
  function syncPhSendBtn(){ const pi = $('phInp'), has = !!(pi && pi.value.trim()); if($('phPlusBtn')) $('phPlusBtn').style.display = has?'none':'grid'; if($('phSend')) $('phSend').style.display = has?'inline-block':'none'; }
  function splitWxBubbles(raw){
    const t = stripMeta(raw||'').trim(); if(!t) return ['……'];
    let parts = t.split(/\|\|\||\n+/).map(s=>s.trim()).filter(Boolean);
    if(parts.length === 1 && t.length > 26){ const byP = t.split(/(?<=[。！？!?…~～])\s*/).map(s=>s.trim()).filter(Boolean); if(byP.length > 1) parts = byP; }
    return parts.slice(0, 8);
  }

  async function phoneSendMsg(extra){
    if(P.airplane){ grpToast('已开启飞行模式'); return; }
    if(PH_STATE.view !== 'chat') return;
    const target = PH_STATE.subKey;
    if(target !== 'grp' && P.blocked[target]){ grpToast('已拉黑该联系人'); return; }
    const pi = $('phInp'), raw = (extra && extra.text) ? extra.text : (pi ? pi.value.trim() : '');
    if(!raw) return;
    if(!extra && pi){ pi.value = ''; syncPhSendBtn(); }
    if($('phToolPanel')) $('phToolPanel').classList.remove('on');
    if($('phStkPanel')) $('phStkPanel').classList.remove('on');
    if(extra && extra.card && /赠送礼物|淘宝礼物|外卖投喂/.test(extra.card.t||'') && target !== 'grp'){
      const ciG = grpIdx(target); if(ciG >= 0 && typeof addDailyMemo==='function') addDailyMemo(ciG, '她送了我「'+String(extra.card.s||'礼物').slice(0,20)+'」');
    }
    phChatReplied = true; delete P.readNoReply[target]; clearTimeout(readNoReplyTimers[target]);

    if(target === 'grp'){
      if(phBusy) return; phBusy = true;
      const gm = {r:'user', c:raw, wx:1, mid:makeMsgId(), tm:bjTimeHM()}; if(extra && extra.imgThumb) gm.imgThumb = extra.imgThumb; if(extra && extra.card) gm.card = extra.card;
      P.grpMsgs.push(gm); save(); paintPhone();
      try{
        if(!CFG.base || !CFG.key) P.grpMsgs.push({r:'assistant', k:'a', c:'（还没填 API Key，先在接口设置里填好哦。）', wx:1, tm:bjTimeHM()});
        else{
          const hist = P.grpMsgs.slice(-10).map(m=>m.r==='user'?('她：'+m.c):((m.k==='c'?'Load':(m.k==='a'?'左见':'林创'))+'：'+m.c)).join('\n');
          const list = parseGrp(await grpAsk('（【微信四人小群模式】用简短自然的微信群口吻回复，不要写面对面动作描写。\n'+hist+'\n她刚发：'+raw+'）', extra && extra.imgFull));
          if(list.length) list.forEach(it=>P.grpMsgs.push({r:'assistant', k:it.k, c:it.t, wx:1, tm:bjTimeHM()}));
        }
      }catch(e){ P.grpMsgs.push({r:'assistant', k:'b', c:'（消息发送失败，请检查网络或 API。）', wx:1, tm:bjTimeHM()}); }
      save(); paintPhone(); phBusy = false; checkInPersonPhoneJealousy('grp', raw); return;
    }

    cancelWxBurst();
    const ci = grpIdx(target), prevCur = S.cur; S.cur = ci; const d = S.data[ci];
    d._prevAt = d.lastAt || null; d.lastAt = Date.now(); recordTimeline(d);
    const isUserTx = !!(extra && extra.card && extra.card.type === 'user_transfer');
    const um = {r:'user', c:raw, wx:1, mid:makeMsgId(), tm:bjTimeHM()};
    if(extra && extra.imgThumb) um.imgThumb = extra.imgThumb;
    if(extra && extra.card) um.card = extra.card;
    d.msgs.push(um); lLoveDrain(raw); save(); paintPhone();
    if($('phTitle')) $('phTitle').textContent = '对方正在输入…';

    let out = '', meetMsg = '', txRefund = false;
    try{
      if(!CFG.base || !CFG.key) out = offlineSay(raw);
      else{
        window._wxBuildMode = true; const msgs = buildMessages(extra && extra.imgFull); window._wxBuildMode = false;
        msgs[0].content += '\n【微信真人连发规则】用 ||| 把回复拆成 1~6 条极短的微信气泡，不要写面对面长动作描写；如果想立刻抱她或见面可附带 [meet:简短邀约]。'
          + (isUserTx ? '\n【收到她的转账】她刚刚给你发了微信转账。你可以按人设选择收下，或者执意退还给她（如果要退还，请在回复末尾加上 [tx_refund]）。' : '');
        const res = await fetch(ebApiEndpoint(CFG.base), { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key}, body:JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(), messages:msgs}) });
        out = (await res.json())?.choices?.[0]?.message?.content || '';
      }
    }catch(e){ out = '（网络波动了一下……）'; }
    S.cur = prevCur;

    if(/\[tx_refund\]/i.test(out)){ txRefund = true; out = out.replace(/\[tx_refund\]/gi, ''); }
    else if(isUserTx && /退还|退回|还给你|自己留着|不要你的钱|不收你的钱|收回去/.test(out)){ txRefund = true; }

    const pMeta = parse(out); (pMeta.coreMemos||[]).forEach(t=>addCoreMemo(ci, t)); (pMeta.dayMemos||[]).forEach(t=>addDailyMemo(ci, t));
    out = String(out||'').replace(/\[meet:\s*([^\]]+)\]/gi, (_,txt)=>{ meetMsg = txt.trim(); return ''; });
    const bubbles = splitWxBubbles(out);
    if(!meetMsg && /在你家?楼下|下来开门|开一下门|我来找你了/.test(out)) meetMsg = phNameOf(target) + ' 已经到你家楼下了，想见你。';

    // 如果玩家刚发了转账，角色回复时先结算并发送对应的「已收款 / 已退还」橙色回执卡片
    if(isUserTx && um.card){
      const amtNum = Number(um.card.amt || 0);
      const amtStr = amtNum > 0 ? amtNum.toFixed(2) : String(um.card.t || '').replace(/^¥/, '');
      um.card.claimed = true;
      um.card.status = txRefund ? 'refunded' : 'claimed';
      um.card.s = txRefund ? '已退还' : '已收款';
      if(txRefund && amtNum > 0){
        wxWalletChange(+amtNum, '转账退还-' + phNameOf(target));
        grpToast(phNameOf(target) + ' 已退还转账，¥' + amtStr + ' 已退回零钱');
      }
      d.msgs.push({
        r:'assistant',
        c: txRefund ? ('（已退还转账 ¥'+amtStr+'）') : ('（已收款 ¥'+amtStr+'）'),
        wx:1, mid:makeMsgId(), tm:bjTimeHM(),
        card:{ type:'tx_receipt', status:txRefund?'refunded':'claimed', t:'¥'+amtStr, s:txRefund?'已退还':'已收款', amt:amtNum, claimed:true }
      });
      save();
    }

    let delayAcc = 0;
    bubbles.forEach((bTxt, idx)=>{
      const pushOne = ()=>{
        d.msgs.push({r:'assistant', c:bTxt, wx:1, mid:makeMsgId(), tm:bjTimeHM()}); save();
        const inChat = $('mPhone').classList.contains('on') && PH_STATE.view==='chat' && PH_STATE.subKey===target;
        if(inChat){ paintPhone(); if(idx < bubbles.length - 1 && $('phTitle')) $('phTitle').textContent = '对方正在输入…'; }
        else if(!P.mute[target]){ P.unread[target] = (P.unread[target]||0) + 1; syncPhoneBadges(); }
        if(idx === bubbles.length - 1){
          if(meetMsg){ d.msgs.push({r:'assistant', c:meetMsg, wx:1, mid:makeMsgId(), tm:bjTimeHM(), card:{type:'wx_meet', t:'邀约见面 · 点击开门', s:meetMsg, targetKey:target}}); save(); if(inChat) paintPhone(); }
          if(/没钱|穷|买不起|发红包|转账|零花钱|想买/.test(raw) && !isUserTx){
            setTimeout(()=>{
              const amt = target==='c'?520:(target==='a'?200:131.4);
              d.msgs.push({
                r:'assistant', c:'给你转了点零花钱，拿去买喜欢的。', wx:1, mid:makeMsgId(), tm:bjTimeHM(),
                card:{ type:'char_transfer', t:'¥'+amt.toFixed(2), s:'请收款', amt, claimed:false }
              });
              save();
              if($('mPhone').classList.contains('on') && PH_STATE.view==='chat' && PH_STATE.subKey===target) paintPhone();
              else showMetaBanner('[转账] 请收款 ¥'+amt.toFixed(2), target);
            }, 1100);
          }
        }
      };
      if(idx === 0) pushOne(); else { delayAcc += Math.min(1800, Math.max(800, 650 + bTxt.length*45)); wxBurstTimers.push(setTimeout(pushOne, delayAcc)); }
    });

    if(target === 'c'){ P.ignoreLoadCount = 0; save(); }
    else if(typeof isLoadOmni !== 'function' || isLoadOmni()){
      P.ignoreLoadCount++; save();
      const otherNm = target==='a'?'左见':'林创', isInt = /爱你|喜欢你|亲亲|抱抱|想你|宝贝|老公/.test(raw);
      if(S.safeHouse === false && P.ignoreLoadCount > 10 && Math.random() < 0.45) setTimeout(()=>triggerLoadDoorVisit(otherNm), 1100);
      else if(isInt || (P.ignoreLoadCount >= 6 && Math.random() < 0.36)) setTimeout(()=>startVoiceCall('c', 'incoming_catch', '你一直在微信里和'+otherNm+'聊天'), 1100);
      else if(Math.random() < 0.28) setTimeout(()=>showMetaBanner(pickNoRepeat('lwatch', LOAD_WATCH_BANNERS), 'c'), 1100);
    }
    checkInPersonPhoneJealousy(target, raw);
  }

  /* 语音通话 (#mCall) */
  let callTimer = null, callSec = 0, callBusy = false, callHist = [], callCharKey = 'c', callDialT = null;
  function startVoiceCall(k, mode, reason){
    if(P.airplane){ if(mode==='outgoing') grpToast('已开启飞行模式'); return; }
    P.callLogs.unshift({k:k||'c', type:mode==='outgoing'?'呼出':'呼入', tm:bjTimeHM()}); if(P.callLogs.length>20) P.callLogs.pop(); save();
    closePhone(); clearTimeout(callDialT); clearInterval(callTimer); callTimer = null;
    callCharKey = k || 'c'; callSec = 0; callBusy = false;
    if($('callAvImg')){ $('callAvImg').src = phAvatarOf(callCharKey)||'avatars/l_1.webp'; $('callAvImg').style.objectPosition = phAvatarPosOf(callCharKey); }
    $('callName').textContent = phNameOf(callCharKey); $('callLog').innerHTML = '';
    callHist = [{role:'user', content: mode==='outgoing' ? '（系统提示：她主动给你打了语音电话，你接通了。自然简短开口。）' : ('（系统提示：'+(reason||'你忍不住打语音电话给她')+'。电话接通了，简短开口。）')}];
    $('callStat').textContent = mode==='outgoing' ? '正在呼叫对方…' : '邀请你语音通话…';
    $('callMid').style.display = 'none'; $('callRingBtns').style.display = mode==='outgoing'?'none':'flex'; $('callLiveBtns').style.display = mode==='outgoing'?'flex':'none';
    $('mCall').classList.add('on');
    if(mode === 'outgoing') callDialT = setTimeout(()=>{ if($('mCall').classList.contains('on')) connectVoiceCall(); }, 1100);
  }
  function connectVoiceCall(){
    $('callRingBtns').style.display = 'none'; $('callLiveBtns').style.display = 'flex'; $('callMid').style.display = 'flex'; $('callStat').textContent = '00:00';
    clearInterval(callTimer); callTimer = setInterval(()=>{ callSec++; $('callStat').textContent = String(Math.floor(callSec/60)).padStart(2,'0')+':'+String(callSec%60).padStart(2,'0'); }, 1000);
    callReply('');
  }
  function endLoadCall(){
    const hadTalk = callHist.length >= 2, ck = callCharKey, snip = hadTalk ? callHist.slice(-4).map(m=>(m.role==='user'?'她':'他')+'：'+String(m.content||'').slice(0,28)).join(' / ') : '';
    clearTimeout(callDialT); clearInterval(callTimer); callTimer = null; $('mCall').classList.remove('on');
    if(hadTalk && typeof addDailyMemo === 'function'){ const ci = grpIdx(ck); if(ci>=0){ addDailyMemo(ci, '打了一通微信语音电话（'+snip.slice(0,60)+'）'); save(); } }
  }
  async function callReply(userTxt){
    if(callBusy) return; callBusy = true;
    const log = $('callLog');
    if(userTxt){ callHist.push({role:'user', content:userTxt}); log.innerHTML += '<div class="callLineMe">'+esc(userTxt)+'</div>'; log.scrollTop = log.scrollHeight; }
    let reply = callCharKey==='c' ? '我在听，亲爱的。你的声音听起来很近。' : (callCharKey==='a' ? '喂？总算想起给我打电话了啊。' : '……喂？能听见我的声音吗……我很开心。');
    if(CFG.base && CFG.key){
      try{
        const ci = grpIdx(callCharKey), prev = S.cur; S.cur = ci>=0?ci:0; const baseMsgs = buildMessages(); S.cur = prev;
        baseMsgs[0].content += '\n【语音通话模式】用简短自然口语对话（1~2句），不要方括号标签。';
        const res = await fetch(ebApiEndpoint(CFG.base), { method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+CFG.key}, body:JSON.stringify({model:CFG.model, temperature:+CFG.temp||0.85, max_tokens:ebMaxTok(), messages:[baseMsgs[0], ...callHist.slice(-10)]}) });
        const out = (await res.json())?.choices?.[0]?.message?.content; if(out) reply = stripMeta(out);
      }catch(e){}
    }
    callHist.push({role:'assistant', content:reply}); log.innerHTML += '<div class="callLineOther">'+esc(reply)+'</div>'; log.scrollTop = log.scrollHeight;
    callBusy = false;
  }

  /* ---------- 8. 表情包、定时主动互动与事件绑定 ---------- */
  function paintStickers(){
    const grid = $('phStkGrid'); if(!grid) return;
    grid.innerHTML = '<div class="phStkIt" id="phAddStk" style="color:#bfb0d4;font-size:22px">＋</div>' + P.stickers.map((src,i)=>'<div class="phStkIt" data-i="'+i+'"><img src="'+src+'" alt=""><button type="button" class="phStkDel" data-d="'+i+'">×</button></div>').join('');
    if($('phAddStk')) $('phAddStk').onclick = ()=>{ if($('phStkInp')){ $('phStkInp').value=''; $('phStkInp').click(); } };
    grid.querySelectorAll('.phStkDel').forEach(b=>{ b.onclick = e=>{ e.stopPropagation(); P.stickers.splice(+b.dataset.d, 1); save(); paintStickers(); }; });
    grid.querySelectorAll('.phStkIt[data-i]').forEach(el=>{ el.onclick = ()=>{ const src = P.stickers[+el.dataset.i]; if(src){ $('phStkPanel').classList.remove('on'); phoneSendMsg({ text:'（发了一张表情包逗你）', imgFull:src, imgThumb:src }); } }; });
  }

  async function checkLateNightSleepNotice(){
    if(CFG.allowProWx === false || P.airplane || getBeijingTime().hour >= 5 || P.lastSleepDate === bjDateKey()) return;
    const keys = ['c','a','b'].filter(k=>!P.deleted[k] && !P.blocked[k]); if(!keys.length) return;
    const k = keys.includes(CHARS[S.cur].key) ? CHARS[S.cur].key : keys[0], ci = grpIdx(k); if(ci < 0) return;
    P.lastSleepDate = bjDateKey(); save();
    const line = await genAutoLine(k, 'late_night', '（系统事件：凌晨了她还在熬夜，发一句关心并催睡的话。）', pickNoRepeat('sleep_'+k, LATE_NIGHT_LINES[k]||LATE_NIGHT_LINES.c));
    S.data[ci].msgs.push({r:'assistant', c:line, wx:1, mid:makeMsgId(), tm:bjTimeHM()});
    if(!P.mute[k]) P.unread[k] = (P.unread[k]||0)+1; save(); syncPhoneBadges();
    if($('mPhone').classList.contains('on')) paintPhone(); else if(!P.mute[k]) showMetaBanner(line, k);
  }
  HOOKS.onOpenPhone = checkLateNightSleepNotice;

  document.querySelectorAll('#phTabBar .phTab').forEach(tab=>{ tab.onclick = ()=>{ PH_STATE.clearHist(); phNav('wx_'+tab.dataset.tab, '', false); }; });
  if($('phSend')) $('phSend').onclick = ()=>phoneSendMsg();
  if($('phInp')){ $('phInp').oninput = syncPhSendBtn; $('phInp').onkeydown = e=>{ if(e.key==='Enter' && !e.isComposing){ e.preventDefault(); phoneSendMsg(); } }; }
  if($('phPlusBtn')) $('phPlusBtn').onclick = ()=>{ if($('phStkPanel')) $('phStkPanel').classList.remove('on'); if($('phToolPanel')) $('phToolPanel').classList.toggle('on'); };
  if($('phStkBtn')) $('phStkBtn').onclick = ()=>{ if($('phToolPanel')) $('phToolPanel').classList.remove('on'); if($('phStkPanel') && $('phStkPanel').classList.toggle('on')) paintStickers(); };

  document.querySelectorAll('.phToolBtn').forEach(btn=>{
    btn.onclick = async ()=>{
      const t = btn.dataset.pt, sub = PH_STATE.subKey; if($('phToolPanel')) $('phToolPanel').classList.remove('on');
      if(t === 'photo'){ if($('phPhotoInp')){ $('phPhotoInp').value=''; $('phPhotoInp').click(); } }
      else if(t === 'call'){ if(sub==='grp') grpToast('请先进入单人聊天拨打'); else startVoiceCall(sub, 'outgoing'); }
      else if(t === 'transfer'){
        const r = await phInputSheet({ title:'微信转账', fields:[{key:'v', label:'转账金额（余额 ¥'+Number(P.balance||0).toFixed(2)+'）', value:'520'}], okText:'确认转账' });
        if(!r || !r.v.trim()) return;
        const num = parseFloat(r.v);
        if(isNaN(num) || num <= 0){ grpToast('请输入大于 0 的转账金额'); return; }
        if(!wxWalletChange(-num, '微信转账给-'+phNameOf(sub))){ grpToast('余额不足！'); return; }
        const amtStr = num.toFixed(2);
        if(sub==='a'||sub==='b') addSpyLog('给'+(sub==='a'?'左见':'林创')+'转账了 ¥'+amtStr);
        phoneSendMsg({
          text: '（给你发了一笔微信转账：¥' + amtStr + '）',
          card: { type:'user_transfer', t:'¥'+amtStr, s:'待对方收款', amt:num, claimed:false }
        });
      }else if(t === 'gift'){
        const r = await phInputSheet({ title:'赠送礼物', fields:[{key:'v', label:'礼物名称', value:'草莓蛋糕'}], okText:'送给 TA' });
        if(r && r.v.trim()) phoneSendMsg({ text:'（给你送了一份小礼物：'+r.v.trim()+'）', card:{t:'赠送礼物', s:r.v.trim()} });
      }else if(t === 'loc'){
        const sc = (S.data[S.cur] && SCENE_NAMES[S.data[S.cur].scene]) || '我的房间';
        phoneSendMsg({ text:'（给你发送了当前位置：'+sc+'）', card:{t:'位置共享', s:sc} });
      }else if(t === 'game'){ closePhone(); openGame(); }
    };
  });

  if($('phBody') && !$('phBody')._ebWxDelegated){
    $('phBody')._ebWxDelegated = true;
    $('phBody').addEventListener('click', e=>{
      const mc = e.target.closest('.phBubCard.wxMeet'); if(mc){ openLetInModal(mc.dataset.mk, mc.dataset.ms); return; }
      const ce = e.target.closest('.phBubCard.wxTx');
      if(ce){
        const ci = grpIdx(PH_STATE.subKey), list = PH_STATE.subKey==='grp' ? P.grpMsgs : ((ci>=0&&S.data[ci]&&S.data[ci].msgs)||[]);
        const msg = list.find(m=>m.mid === ce.dataset.mid); if(!msg || !msg.card || msg.card.claimed) return;
        if(msg.card.type === 'char_transfer'){
          const amtNum = Number(msg.card.amt || 0), amtStr = amtNum.toFixed(2);
          openWxTxModal({
            title: phNameOf(PH_STATE.subKey)+' 向你转账',
            amt: amtNum,
            desc: '确认收款后将存入微信零钱，或选择退还给对方',
            okText: '确认收款',
            onOk: ()=>{
              msg.card.claimed = true; msg.card.status = 'claimed'; msg.card.s = '已收款';
              wxWalletChange(+amtNum, '微信转账-'+phNameOf(PH_STATE.subKey));
              list.push({
                r:'user', c:'（已收款 ¥'+amtStr+'）', wx:1, mid:makeMsgId(), tm:bjTimeHM(),
                card:{ type:'tx_receipt', status:'claimed', t:'¥'+amtStr, s:'已收款', amt:amtNum, claimed:true }
              });
              save(); paintPhone(); grpToast('已收款 ¥'+amtStr);
            },
            onRefund: ()=>{
              msg.card.claimed = true; msg.card.status = 'refunded'; msg.card.s = '已退还';
              list.push({
                r:'user', c:'（已退还你的转账 ¥'+amtStr+'）', wx:1, mid:makeMsgId(), tm:bjTimeHM(),
                card:{ type:'tx_receipt', status:'refunded', t:'¥'+amtStr, s:'已退还', amt:amtNum, claimed:true }
              });
              save(); paintPhone(); grpToast('已退还转账 ¥'+amtStr);
            }
          });
        }else if(msg.card.type === 'char_payreq'){
          openWxTxModal({ title:phNameOf(PH_STATE.subKey)+' 找你代付', amt:msg.card.amt, desc:'商品：'+(msg.card.item||'心愿好物'), okText:'确认代付', onOk:()=>{ if(!wxWalletChange(-msg.card.amt, '代付-'+(msg.card.item||'商品'))){ grpToast('余额不足'); return; } msg.card.claimed=true; msg.card.s=(msg.card.item||'商品')+' · 已代付'; if(ci>=0 && typeof addDailyMemo==='function') addDailyMemo(ci, '她帮我代付了「'+(msg.card.item||'礼物')+'」'); save(); paintPhone(); grpToast('代付成功'); } });
        }
        return;
      }
      const avEl = e.target.closest('.phBubAv[data-av]'); if(!avEl) return;
      const k = avEl.dataset.av, now = Date.now();
      if(k !== 'me' && phLastTap.k === k && (now - phLastTap.t) < 420){ phLastTap = { k:'', t:0 }; triggerPat(k); return; }
      phLastTap = { k, t:now };
      setTimeout(()=>{ if(phLastTap.t === now){ phLastTap = { k:'', t:0 }; if(k==='me'){ PH_STATE.avTarget='me'; if($('phAvInp')){ $('phAvInp').value=''; $('phAvInp').click(); } } else phNav('friend_profile', k, true); } }, 340);
    });
  }

  if($('callDecline')) $('callDecline').onclick = ()=>{ endLoadCall(); showMetaBanner('“挂我电话？……没关系，我就在这里等你。”', callCharKey); };
  if($('callHangup')) $('callHangup').onclick = endLoadCall;
  if($('callAccept')) $('callAccept').onclick = ()=>{ if($('callVoiceRow')) $('callVoiceRow').style.display='flex'; if($('callInRow')) $('callInRow').style.display='none'; connectVoiceCall(); };
  if($('callToKb')) $('callToKb').onclick = ()=>{ if($('callVoiceRow')) $('callVoiceRow').style.display='none'; if($('callInRow')) $('callInRow').style.display='flex'; if($('callInp')) $('callInp').focus(); };
  if($('callToMic')) $('callToMic').onclick = ()=>{ if($('callInRow')) $('callInRow').style.display='none'; if($('callVoiceRow')) $('callVoiceRow').style.display='flex'; };
  if($('callSend')) $('callSend').onclick = ()=>{ const v = $('callInp') && $('callInp').value.trim(); if(!v) return; $('callInp').value=''; callReply(v); };

  const bindFile = (id, maxSide, q, cb)=>{ const el = $(id); if(el) el.onchange = async ()=>{ const f = el.files && el.files[0]; if(f) try{ cb(await compressImage(f, maxSide, q), f); }catch(e){} }; };
  bindFile('phPhotoInp', 900, 0.76, async (full, f)=>{ phoneSendMsg({ text:'（发了一张照片给你看）', imgFull:full, imgThumb:await compressImage(f, 220, 0.65) }); });
  bindFile('phStkInp', 240, 0.70, thumb=>{ P.stickers.unshift(thumb); if(P.stickers.length>24) P.stickers.pop(); save(); paintStickers(); grpToast('表情包已保存'); });
  bindFile('phMomBgInp', 800, 0.74, url=>{ P.momCover = url; save(); paintPhone(); grpToast('朋友圈封面已更换'); });
  bindFile('phBgInp', 720, 0.72, url=>{ P.chatBg[PH_STATE.subKey] = url; save(); paintPhone(); grpToast('聊天背景已设置'); });

  window.phoneSendMsg = phoneSendMsg;
  window.startVoiceCall = startVoiceCall;
  window.startLoadCall = r => startVoiceCall('c', 'incoming_catch', r);
  window.endLoadCall = endLoadCall;
  window.loadSurveillancePrompt = loadSurveillancePrompt;
  window.wxStatusPromptFor = wxStatusPromptFor;
  window.triggerCatRoast = triggerCatRoast;
})();
