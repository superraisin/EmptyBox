/* ================= 模块 3B：小手机第三方 App 全家桶 (phone_apps.js) ================= */
(function(){
  const R = window.PH_APP_RENDERERS = window.PH_APP_RENDERERS || {};
  const M = window.PH_APP_MORE = window.PH_APP_MORE || {};
  const ON_CLOSE = window.PH_ON_CLOSE = window.PH_ON_CLOSE || [];

  const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const ico = k => (window.PH_ICO && PH_ICO[k]) || '';

  /* ---------- 1. 默认数据初始化 ---------- */
  if(!S.phone || typeof S.phone !== 'object') S.phone = {};
  const P = S.phone;

  const DEF_TB_ITEMS = [
    { n:'黑曜石蛇形单耳钉', p:168, d:'酷飒暗黑系，超配 Load', cat:'饰品', shop:'NOIR 暗黑首饰店', sales:'2.1万+人付款', tag:'官方立减' },
    { n:'限量电吉他防滑拨片礼盒', p:89, d:'金属质感，左见舞台专用', cat:'好物', shop:'SAKEN 乐器行', sales:'6800+人付款', tag:'包邮' },
    { n:'水彩珠光颜料 24 色套装', p:128, d:'温柔清透色系，送林创正好', cat:'好物', shop:'森语画材旗舰店', sales:'1.4万+人付款', tag:'好评99%' },
    { n:'蓝白毛绒小猫蝴蝶结发夹', p:39, d:'奶呼呼地雷系可爱发饰', cat:'穿搭', shop:'甜雾杂货铺', sales:'3.5万+人付款', tag:'热卖' },
    { n:'情侣双人纯银手链套装', p:199, d:'两根一对，锁住彼此', cat:'饰品', shop:'空盒子定制工坊', sales:'9200+人付款', tag:'送礼首选' },
    { n:'软糯草莓奶油大号抱枕', p:68, d:'超软糯，窝在沙发抱着用', cat:'好物', shop:'绵绵家居馆', sales:'1.8万+人付款', tag:'次日达' }
  ];
  const DEF_ELM_ITEMS = [
    { n:'草莓芝士波波奶茶', p:22, d:'少冰三分糖，满杯果肉', shop:'奶蓝手作茶饮', score:'4.9', sales:'月售3200+', time:'22分钟', tag:'满20减5' },
    { n:'深夜炭火烤肉双拼饭', p:38, d:'加双份肉，排练完必吃', shop:'炭火烧肉专门店', score:'4.8', sales:'月售1800+', time:'28分钟', tag:'免配送费' },
    { n:'日式海盐焦糖布丁双人份', p:28, d:'冰凉丝滑，入口即化', shop:'月光甜品屋', score:'5.0', sales:'月售2400+', time:'20分钟', tag:'人气第一' },
    { n:'现烤奶油草莓可丽饼', p:32, d:'香脆饼皮配新鲜草莓', shop:'可丽饼研究所', score:'4.9', sales:'月售1500+', time:'25分钟', tag:'好评返现' },
    { n:'热乎乎鲜虾云吞面', p:26, d:'现包大虾仁，暖胃夜宵', shop:'巷口老面馆', score:'4.8', sales:'月售4100+', time:'18分钟', tag:'极速达' }
  ];
  const DEF_PDD_ITEMS = [
    { n:'超大号蓝白毛绒垂耳猫抱枕', pct:'99.99%', left:'0.01', d:'还差最后 1 刀免费带走！' },
    { n:'旗舰款主动降噪头戴耳机', pct:'99.98%', left:'0.02', d:'邀请好友点一下立得！' },
    { n:'100元无门槛现金提现红包', pct:'99.99%', left:'0.01', d:'真的只差最后一刀啦！' },
    { n:'豪华进口草莓零食大礼包', pct:'99.97%', left:'0.03', d:'快喊他们帮你砍一刀！' }
  ];
  if(!Array.isArray(P.tbItems) || !P.tbItems.length) P.tbItems = DEF_TB_ITEMS.slice();
  if(!Array.isArray(P.elmItems) || !P.elmItems.length) P.elmItems = DEF_ELM_ITEMS.slice();
  if(!Array.isArray(P.pddItems) || !P.pddItems.length) P.pddItems = DEF_PDD_ITEMS.slice();
  if(!Array.isArray(P.tbCart)) P.tbCart = [];
  if(!Array.isArray(P.orders)) P.orders = [];
  if(!Array.isArray(P.doubaoMsgs) || !P.doubaoMsgs.length){
    P.doubaoMsgs = [{ r:'assistant', c:'嗨，我是豆包。今天想聊点什么，或者需要我帮你拿个主意吗？' }];
  }

  /* ---------- 2. 通用电商工具（地址选择 / 订单流转 / API 刷新） ---------- */
  const ADDR_OPTS = [
    { label:'我的房间（家门口）', sub:'直接送到家门口', val:'1' },
    { label:'家楼下菜鸟驿站', sub:'凭取件码自取', val:'2' },
    { label:'寄给 Load', sub:'图书馆 / L 的家', val:'3' },
    { label:'寄给 左见', sub:'夜晚老街 / 左见的房间', val:'4' },
    { label:'寄给 林创', sub:'美术画室 / 樱花街道', val:'5' }
  ];
  const ADDR_MAP = {
    '1': { addr:'我的房间（家门口）', mode:'door', char:'' },
    '2': { addr:'家楼下菜鸟驿站', mode:'cainiao', char:'' },
    '3': { addr:'Load 的住处', mode:'char', char:'c' },
    '4': { addr:'左见的房间', mode:'char', char:'a' },
    '5': { addr:'林创的画室', mode:'char', char:'b' }
  };
  const CHAR_OPTS = [
    { label:'Load', sub:'学生会长', val:'c' },
    { label:'左见', sub:'乐队主唱', val:'a' },
    { label:'林创', sub:'画室少年', val:'b' }
  ];

  async function pickDeliveryAddr(){
    const v = await phPickSheet({ title:'选择收货地址', options:ADDR_OPTS });
    if(!v || !ADDR_MAP[v]) return null;
    P.addr = ADDR_MAP[v].addr;
    save();
    return ADDR_MAP[v];
  }

  function createShopOrder(platform, itemName, price, addrObj){
    const code = '42-' + (1 + Math.floor(Math.random()*5)) + '-' + (1000 + Math.floor(Math.random()*8999));
    const ord = {
      id: 'ord_' + Date.now(), platform, item: itemName, price,
      addr: addrObj.addr, mode: addrObj.mode, char: addrObj.char,
      status: platform === '饿了么' ? '骑士正赶往商家' : '待发货',
      pickupCode: addrObj.mode === 'cainiao' ? code : '',
      tm: bjTimeHM()
    };
    P.orders.unshift(ord);
    if(P.orders.length > 20) P.orders.pop();
    save();

    setTimeout(()=>{
      if(ord.mode === 'char' && ord.char){
        ord.status = '对方已签收';
        const ci = grpIdx(ord.char);
        const rep = ord.char==='c' ? ('收到你寄来的「'+itemName+'」了，亲爱的。我刚出门去拿回来，很喜欢。')
          : (ord.char==='a' ? ('哟，刚出门拿了你寄给我的「'+itemName+'」！谢啦大小姐！')
          : ('……刚才出门去拿了你寄来的「'+itemName+'」，谢谢你特意想着我。'));
        if(ci >= 0 && S.data[ci]){
          S.data[ci].msgs.push({r:'assistant', c:rep, wx:1, mid:makeMsgId(), tm:bjTimeHM()});
          P.unread[ord.char] = (P.unread[ord.char]||0) + 1;
        }
        save(); syncPhoneBadges(); showMetaBanner(rep, ord.char);
      }else if(ord.mode === 'cainiao'){
        ord.status = '待取件（取件码 ' + ord.pickupCode + '）';
        if(window._pushSysSms) window._pushSysSms('sys_exp', '【菜鸟驿站】您的「'+itemName+'」已到家楼下菜鸟驿站，取件码：'+ord.pickupCode+'。');
        save(); grpToast('快递已到菜鸟驿站！取件码：' + ord.pickupCode);
      }else{
        ord.status = platform === '饿了么' ? '已送达家门口' : '已签收（家门口）';
        save();
      }
      if($('mPhone') && $('mPhone').classList.contains('on')) paintPhone();
    }, 5500);
  }

  async function refreshShopByApi(kind, kw){
    const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled:false };
    const q = String(kw || '').trim();
    if(!api.enabled){
      if(q){ grpToast('已为你筛选「'+q+'」（开启小手机 API 可搜全网新品）'); paintPhone(); return; }
      grpToast('小手机 API 未开启，已为你洗牌内置商品~');
      if(kind === 'tb') P.tbItems.sort(()=>Math.random()-0.5);
      else if(kind === 'elm') P.elmItems.sort(()=>Math.random()-0.5);
      else P.pddItems.sort(()=>Math.random()-0.5);
      save(); paintPhone(); return;
    }
    grpToast(q ? ('正在搜索「'+q+'」…') : '正在刷新一批新品…');
    try{
      const qHint = q ? ('，且必须全部围绕关键词「'+q+'」来生成') : '';
      const pm = {
        tb:'生成6个适合二次元恋爱乙游淘宝逛街的商品JSON数组'+qHint+'，每项含 n(商品名), p(整数价格20-300), d(10字内卖点), cat(饰品/穿搭/好物), shop(店名), sales(如"5000+人付款"), tag(如"包邮")。只输出纯JSON数组。',
        elm:'生成5个适合情侣点外卖投喂的美食JSON数组'+qHint+'，每项含 n(餐品名), p(整数价格18-88), d(10字内描述), shop(店名), score(如"4.9"), sales(如"月售2000+"), time(如"25分钟"), tag(如"满30减8")。只输出纯JSON数组。',
        pdd:'生成4个搞笑又诱人的拼多多砍一刀商品JSON数组'+qHint+'，每项含 n(商品名), pct(如"99.99%"), left(如"0.01"), d(10字内催砍文案)。只输出纯JSON数组。'
      };
      const res = await fetch(api.base, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
        body: JSON.stringify({ model:api.model, temperature:0.9, max_tokens:ebMaxTok(), messages:[{role:'user', content:pm[kind]}] })
      });
      const js = await res.json();
      const txt = String(js?.choices?.[0]?.message?.content || '').replace(/```json|```/gi,'').trim();
      const i0 = txt.indexOf('['), i1 = txt.lastIndexOf(']');
      if(i0 >= 0 && i1 > i0){
        const arr = JSON.parse(txt.slice(i0, i1+1));
        if(Array.isArray(arr) && arr.length){
          if(kind === 'tb') P.tbItems = arr;
          else if(kind === 'elm') P.elmItems = arr;
          else P.pddItems = arr;
          save(); paintPhone(); grpToast(q ? ('找到 '+arr.length+' 个相关结果！') : '已刷新一批全新商品！');
          return;
        }
      }
      grpToast('刷新格式异常，保留当前商品');
    }catch(e){ grpToast('刷新失败：请检查小手机 API 设置'); }
  }
  window._refreshShopByApi = refreshShopByApi;

  /* ---------- 3. 淘宝 (首页 / 购物车 / 我淘) ---------- */
  R['app_tb'] = ({ back, more, title, body })=>{
    const tab = window._tbTab || 'home';
    back.style.visibility = 'visible';
    more.style.visibility = tab === 'home' ? 'visible' : 'hidden';
    more.textContent = '↻';
    title.textContent = tab === 'home' ? '淘宝' : (tab === 'cart' ? '淘宝 · 购物车' : '我淘');
    const barHtml = '<div class="eAppBar c3">'
      + '<button type="button" class="eAppTab tb'+(tab==='home'?' on':'')+'" data-t="home">首页</button>'
      + '<button type="button" class="eAppTab tb'+(tab==='cart'?' on':'')+'" data-t="cart">购物车('+P.tbCart.length+')</button>'
      + '<button type="button" class="eAppTab tb'+(tab==='me'?' on':'')+'" data-t="me">我淘</button></div>';

    if(tab === 'cart'){
      const cart = P.tbCart;
      const allChk = cart.length > 0 && cart.every(x=>x.chk);
      const total = cart.filter(x=>x.chk).reduce((s,x)=>s + Number(x.p||0), 0);
      const inner = cart.length
        ? cart.map((it,i)=>'<div class="cartRow"><input type="checkbox" class="cartChk tbCartChk" data-i="'+i+'"'+(it.chk?' checked':'')+'><div style="flex:1;min-width:0"><b style="font-size:12.5px;display:block">'+esc(it.n)+'</b><small style="color:#64748b;font-size:10.5px">'+esc(it.d||'')+'</small><div class="shopPrice">¥'+it.p+'</div></div><button type="button" class="calDelBtn tbCartDel" data-i="'+i+'">删</button></div>').join('')
        : '<p class="gsTip" style="text-align:center;margin:30px 0">购物车还是空的，去首页逛逛加入喜欢的宝贝吧~</p>';
      body.innerHTML = '<div class="eAppWrap"><div class="eAppScroll">'+inner+'</div>'
        + (cart.length ? '<div class="cartBar"><label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="cartChk" id="tbCartAll"'+(allChk?' checked':'')+'>全选</label><div>合计 <b style="color:#ff5500">¥'+total.toFixed(2)+'</b> <button type="button" class="cartCheckoutBtn" id="tbCartPay">结算</button></div></div>' : '')
        + barHtml + '</div>';
      body.querySelectorAll('.tbCartChk').forEach(c=>{ c.onchange = ()=>{ cart[+c.dataset.i].chk = c.checked; save(); paintPhone(); }; });
      body.querySelectorAll('.tbCartDel').forEach(b=>{ b.onclick = ()=>{ cart.splice(+b.dataset.i, 1); save(); paintPhone(); }; });
      if($('tbCartAll')) $('tbCartAll').onchange = e=>{ cart.forEach(x=>x.chk = e.target.checked); save(); paintPhone(); };
      if($('tbCartPay')) $('tbCartPay').onclick = async ()=>{
        const sel = cart.filter(x=>x.chk);
        if(!sel.length){ grpToast('请先勾选要结算的商品'); return; }
        const addr = await pickDeliveryAddr(); if(!addr) return;
        if(!wxWalletChange(-total, '淘宝购物车结算('+sel.length+'件)')){ grpToast('微信零钱余额不足！'); return; }
        sel.forEach(it=>createShopOrder('淘宝', it.n, it.p, addr));
        P.tbCart = cart.filter(x=>!x.chk);
        save(); paintPhone(); grpToast('结算成功！已从微信零钱扣款 ¥'+total.toFixed(2));
      };
    }else if(tab === 'home'){
      const list = P.tbItems || [];
      const inner = '<form class="appSearchForm" id="tbSearchForm"><input class="appSearchInp" id="tbSearchInp" value="'+esc(window._tbKw||'')+'" placeholder="搜你想买的宝贝…"><button type="submit" class="appSearchGo">搜索</button></form>'
        + '<div class="eQuickGrid"><div class="eQuickIt"><b>'+ico('spark')+'</b>天猫新品</div><div class="eQuickIt"><b>'+ico('gift')+'</b>试用领取</div><div class="eQuickIt"><b>'+ico('coin')+'</b>领淘金币</div><div class="eQuickIt"><b>'+ico('leaf')+'</b>芭芭农场</div><div class="eQuickIt"><b>'+ico('cart')+'</b>天猫超市</div></div>'
        + '<div class="shopGrid">' + list.map((it,idx)=>'<div class="tbCard"><div class="tbTagRow"><span class="tbTag">'+esc(it.tag||'包邮')+'</span></div><b>'+esc(it.n)+'</b><small>'+esc(it.d)+'</small><div class="tbShop">'+esc(it.shop||'优选好店')+'</div><div class="shopPrice">¥'+it.p+'</div>'
          + '<div class="shopBtns"><button type="button" class="tbCartIcoBtn tbAddCart" data-i="'+idx+'" title="加入购物车">'+ico('cart')+'</button><button type="button" class="payBtn tbPay" data-i="'+idx+'">求代付</button><button type="button" class="buy tbBuy" data-i="'+idx+'">下单</button></div></div>').join('') + '</div>';
      body.innerHTML = '<div class="eAppWrap"><div class="eAppScroll">'+inner+'</div>'+barHtml+'</div>';
      if($('tbSearchForm')) $('tbSearchForm').onsubmit = e=>{ e.preventDefault(); window._tbKw = ($('tbSearchInp').value||'').trim(); refreshShopByApi('tb', window._tbKw); };
      body.querySelectorAll('.tbAddCart').forEach(b=>{
        b.onclick = ()=>{
          const it = list[+b.dataset.i]; if(!it) return;
          P.tbCart.push({ n:it.n, p:it.p, d:it.d, chk:true });
          save(); paintPhone(); grpToast('已加入淘宝购物车！');
        };
      });
      body.querySelectorAll('.tbBuy').forEach(b=>{
        b.onclick = async ()=>{
          const it = list[+b.dataset.i]; if(!it) return;
          const addr = await pickDeliveryAddr(); if(!addr) return;
          if(!wxWalletChange(-it.p, '淘宝-'+it.n)){ grpToast('微信零钱余额不足，先去打工赚钱吧！'); return; }
          createShopOrder('淘宝', it.n, it.p, addr);
          paintPhone(); grpToast('下单成功！已从微信零钱扣款 ¥'+it.p);
        };
      });
      body.querySelectorAll('.tbPay').forEach(b=>{
        b.onclick = async ()=>{
          const it = list[+b.dataset.i]; if(!it) return;
          const tk = await phPickSheet({ title:'找谁帮你代付？', options:CHAR_OPTS });
          if(!tk) return;
          phNav('chat', tk, true);
          phoneSendMsg({ text:'（我在淘宝挑了「'+it.n+'」（¥'+it.p+'），发了代付链接让你帮我付钱~）', card:{t:'淘宝 · 朋友代付', s:it.n+' · ¥'+it.p} });
        };
      });
    }else{
      const tbOrds = P.orders.filter(o=>o.platform==='淘宝');
      const inner = '<div class="eMeCard" style="background:linear-gradient(135deg,#3a2e25,#1f1813);color:#f5e6d3"><div class="eMeHead"><div class="eMeAv"><img src="'+phAvatarOf('me')+'" alt=""></div><div><b style="font-size:15px;color:#fff">'+esc(phNameOf('me'))+' <span style="font-size:10px;padding:1px 6px;border-radius:4px;background:#d4a373;color:#1f1813">88VIP</span></b><div class="eAddrPill" id="tbAddrBtn" style="background:rgba(255,255,255,.14);color:#f5e6d3;border-color:rgba(255,255,255,.25)">'+ico('pin')+esc(P.addr||'选择收货地址')+' ›</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;font-size:11px;opacity:.9"><span>微信零钱 ¥'+Number(P.balance||0).toFixed(2)+'</span><span>优惠券 13张</span><span>天猫积分 316</span></div></div>'
        + '<div class="eMeCard"><div style="display:flex;justify-content:space-between;font-size:12.5px"><b>我的订单 & 快递</b><span style="color:#94a3b8">共 '+tbOrds.length+' 件包裹</span></div>'
        + '<div class="eOrderRow"><div class="eOrderIt"><b>'+ico('card')+'</b>待付款</div><div class="eOrderIt"><b>'+ico('box')+'</b>待发货</div><div class="eOrderIt"><b>'+ico('truck')+'</b>待收货'+(tbOrds.length?'<span class="eOrderBadge">'+tbOrds.length+'</span>':'')+'</div><div class="eOrderIt"><b>'+ico('chat')+'</b>待评价</div><div class="eOrderIt"><b>'+ico('back')+'</b>售后</div></div>'
        + tbOrds.slice(0,5).map((o,i)=>'<div class="eOrderItemCard"><div><b>'+esc(o.item)+'</b><small>'+esc(o.addr)+' · '+esc(o.status)+'</small></div>'
          + (o.pickupCode ? '<button type="button" class="ePickupBtn tbSendCode" data-i="'+i+'">发取件码</button>' : '') + '</div>').join('') + '</div>';
      body.innerHTML = '<div class="eAppWrap"><div class="eAppScroll">'+inner+'</div>'+barHtml+'</div>';
      if($('tbAddrBtn')) $('tbAddrBtn').onclick = async ()=>{ if(await pickDeliveryAddr()) paintPhone(); };
      body.querySelectorAll('.tbSendCode').forEach(b=>{
        b.onclick = async ()=>{
          const o = tbOrds[+b.dataset.i]; if(!o) return;
          const tk = await phPickSheet({ title:'把取件码发给谁顺路帮你拿？', options:CHAR_OPTS });
          if(!tk) return;
          phNav('chat', tk, true);
          phoneSendMsg({ text:'（把菜鸟驿站取件码发给你：'+o.pickupCode+'，帮我去家楼下驿站拿一下「'+o.item+'」呗~）', card:{t:'菜鸟驿站 · 取件码', s:o.pickupCode+' · '+o.item} });
        };
      });
    }
    body.querySelectorAll('.eAppTab').forEach(b=>{ b.onclick = ()=>{ window._tbTab = b.dataset.t; paintPhone(); }; });
  };
  M['app_tb'] = ()=>{ window._tbKw = ''; refreshShopByApi('tb', ''); };

  /* ---------- 4. 饿了么 (首页 / 我的) ---------- */
  R['app_elm'] = ({ back, more, title, body })=>{
    const tab = window._elmTab || 'home';
    back.style.visibility = 'visible'; more.style.visibility = tab === 'home' ? 'visible' : 'hidden'; more.textContent = '↻';
    title.textContent = tab === 'home' ? '饿了么' : '我的外卖';
    const foods = P.elmItems || [];
    const elmOrds = P.orders.filter(o=>o.platform==='饿了么');
    let inner = '';
    if(tab === 'home'){
      inner = '<div style="margin:0 2px 7px"><span class="eAddrPill" id="elmAddrBtn">'+ico('pin')+esc(P.addr||'我的房间（家门口）')+' ▾</span></div>'
        + '<form class="appSearchForm elm" id="elmSearchForm"><input class="appSearchInp" id="elmSearchInp" value="'+esc(window._elmKw||'')+'" placeholder="搜小笼包、奶茶、烤肉…"><button type="submit" class="appSearchGo">搜索</button></form>'
        + '<div class="eQuickGrid" style="grid-template-columns:repeat(4,1fr)"><div class="eQuickIt"><b>'+ico('bowl')+'</b>全部</div><div class="eQuickIt"><b>'+ico('cup')+'</b>奶茶咖啡</div><div class="eQuickIt"><b>'+ico('bowl')+'</b>一人食</div><div class="eQuickIt"><b>'+ico('store')+'</b>超市便利</div></div>'
        + foods.map((it,idx)=>'<div class="elmCard"><div class="elmTop"><div><b>'+esc(it.n)+'</b><div class="elmMeta"><span class="elmScore">★ '+esc(it.score||'4.9')+'</span>'+esc(it.sales||'月售1000+')+' · '+esc(it.time||'22分钟')+'</div></div><div class="shopPrice" style="color:#0082f0">¥'+it.p+'</div></div>'
          + '<div style="font-size:11px;color:#557291;margin-bottom:7px">'+esc(it.shop||'严选商家')+' · '+esc(it.d)+'</div>'
          + '<div class="shopBtns"><button type="button" class="elmSelf" data-i="'+idx+'">下单</button><button type="button" class="payBtn elmPay" data-i="'+idx+'">求代付</button><button type="button" class="buy elmGift" data-i="'+idx+'">投喂TA</button></div></div>').join('');
    }else{
      inner = '<div class="eMeCard" style="background:linear-gradient(135deg,#e0e7ff,#c7d2fe)"><div class="eMeHead"><div class="eMeAv"><img src="'+phAvatarOf('me')+'" alt=""></div><div><b style="font-size:15px">'+esc(phNameOf('me'))+'</b><div style="font-size:11px;color:#4f46e5">悦享VIP · 2027.01.31到期</div></div></div>'
        + '<div style="display:flex;justify-content:space-between;font-size:11px;color:#3730a3"><span>吃货豆 174</span><span>红包卡券 41张</span><span>微信余额 ¥'+Number(P.balance||0).toFixed(2)+'</span></div></div>'
        + '<div class="eMeCard"><b>我的外卖订单</b>'
        + (elmOrds.length ? elmOrds.slice(0,4).map(o=>'<div class="eOrderItemCard"><div><b>'+ico('bike')+esc(o.item)+'</b><small>'+esc(o.addr)+' · '+esc(o.status)+'</small></div></div>').join('')
          : '<div style="font-size:11.5px;color:#64748b;margin-top:8px">暂无进行中的外卖订单</div>') + '</div>';
    }
    body.innerHTML = '<div class="eAppWrap"><div class="eAppScroll">'+inner+'</div>'
      + '<div class="eAppBar"><button type="button" class="eAppTab elm'+(tab==='home'?' on':'')+'" data-t="home">'+ico('bike')+'首页</button><button type="button" class="eAppTab elm'+(tab==='me'?' on':'')+'" data-t="me">'+ico('user')+'我的</button></div></div>';
    body.querySelectorAll('.eAppTab').forEach(b=>{ b.onclick = ()=>{ window._elmTab = b.dataset.t; paintPhone(); }; });
    if($('elmAddrBtn')) $('elmAddrBtn').onclick = async ()=>{ if(await pickDeliveryAddr()) paintPhone(); };
    if($('elmSearchForm')) $('elmSearchForm').onsubmit = e=>{ e.preventDefault(); window._elmKw = ($('elmSearchInp').value||'').trim(); refreshShopByApi('elm', window._elmKw); };
    body.querySelectorAll('.elmSelf').forEach(b=>{
      b.onclick = async ()=>{
        const it = foods[+b.dataset.i]; if(!it) return;
        const addr = await pickDeliveryAddr(); if(!addr) return;
        if(!wxWalletChange(-it.p, '饿了么-'+it.n)){ grpToast('微信零钱余额不足！'); return; }
        createShopOrder('饿了么', it.n, it.p, addr); paintPhone(); grpToast('外卖下单成功！已从微信零钱扣款 ¥'+it.p);
      };
    });
    body.querySelectorAll('.elmGift').forEach(b=>{
      b.onclick = async ()=>{
        const it = foods[+b.dataset.i]; if(!it) return;
        const tk = await phPickSheet({ title:'投喂给谁？', options:CHAR_OPTS }); if(!tk) return;
        if(!wxWalletChange(-it.p, '饿了么投喂-'+phNameOf(tk))){ grpToast('微信零钱余额不足！'); return; }
        createShopOrder('饿了么', it.n, it.p, { addr:phNameOf(tk)+'那儿', mode:'char', char:tk });
        phNav('chat', tk, true);
        phoneSendMsg({ text:'（我在饿了么给你点了「'+it.n+'」，待会儿记得拿外卖呀！）', card:{t:'饿了么 · 外卖投喂', s:it.n+'（已付¥'+it.p+'）'} });
      };
    });
    body.querySelectorAll('.elmPay').forEach(b=>{
      b.onclick = async ()=>{
        const it = foods[+b.dataset.i]; if(!it) return;
        const tk = await phPickSheet({ title:'找谁代付外卖？', options:CHAR_OPTS }); if(!tk) return;
        phNav('chat', tk, true);
        phoneSendMsg({ text:'（饿了，挑了份「'+it.n+'」（¥'+it.p+'），帮我代付一下呗~）', card:{t:'饿了么 · 朋友代付', s:it.n+' · ¥'+it.p} });
      };
    });
  };
  M['app_elm'] = ()=>{ window._elmKw = ''; refreshShopByApi('elm', ''); };

  /* ---------- 5. 拼多多 (首页 / 个人中心) ---------- */
  R['app_pdd'] = ({ back, more, title, body })=>{
    const tab = window._pddTab || 'home';
    back.style.visibility = 'visible'; more.style.visibility = tab === 'home' ? 'visible' : 'hidden'; more.textContent = '↻';
    title.textContent = tab === 'home' ? '拼多多' : '个人中心';
    const pddItems = P.pddItems || [];
    const pddOrds = P.orders.filter(o=>o.platform==='拼多多');
    let inner = '';
    if(tab === 'home'){
      inner = '<form class="appSearchForm pdd" id="pddSearchForm"><input class="appSearchInp" id="pddSearchInp" value="'+esc(window._pddKw||'')+'" placeholder="搜百亿补贴 / 0元砍价好物…"><button type="submit" class="appSearchGo">搜索</button></form>'
        + '<div class="eQuickGrid"><div class="eQuickIt"><b>'+ico('bolt')+'</b>限时秒杀</div><div class="eQuickIt"><b>'+ico('card')+'</b>充值中心</div><div class="eQuickIt"><b>'+ico('flame')+'</b>潮流好价</div><div class="eQuickIt"><b>'+ico('gift')+'</b>百亿补贴</div><div class="eQuickIt"><b>'+ico('leaf')+'</b>多多买菜</div></div>'
        + '<div class="pddHero"><b style="font-size:14px">百亿补贴 · 砍价免费拿</b><div style="font-size:10.5px;opacity:.92;margin-top:2px">微信钱包余额 ¥'+Number(P.balance||0).toFixed(2)+' · 仅差最后 0.01 元！</div><div class="pddProgTrack"><div class="pddProgFill" style="width:98%"></div></div></div>'
        + '<div class="shopGrid">' + pddItems.map((it,idx)=>'<div class="tbCard" style="border-color:rgba(224,29,53,.22)"><b>'+esc(it.n)+'</b><small>'+esc(it.d)+'</small><div class="shopPrice" style="color:#e01d35">已砍 '+esc(it.pct)+'</div>'
          + '<div class="shopBtns"><button type="button" class="pddBtn pddSend" data-i="'+idx+'">求砍一刀</button><button type="button" class="buy pddBuy" data-i="'+idx+'">¥9.9拼</button></div></div>').join('') + '</div>';
    }else{
      inner = '<div class="eMeCard"><div class="eMeHead"><div class="eMeAv"><img src="'+phAvatarOf('me')+'" alt=""></div><div><b style="font-size:15px">'+esc(phNameOf('me'))+'</b><div class="eAddrPill" id="pddAddrBtn">'+ico('pin')+esc(P.addr||'选择收货地址')+' ›</div></div></div>'
        + '<div style="padding:8px 10px;border-radius:10px;background:#fff1f2;color:#e01d35;font-size:11.5px;display:flex;justify-content:space-between"><b>省钱月卡</b><span>送你购物代金券，今日过期 ›</span></div></div>'
        + '<div class="eMeCard"><div style="display:flex;justify-content:space-between;font-size:12.5px"><b>我的订单</b><span style="color:#94a3b8">累计已省 ¥1646.29</span></div>'
        + '<div class="eOrderRow"><div class="eOrderIt"><b>'+ico('card')+'</b>待付款</div><div class="eOrderIt"><b>'+ico('users')+'</b>拼团中</div><div class="eOrderIt"><b>'+ico('box')+'</b>打包中</div><div class="eOrderIt"><b>'+ico('truck')+'</b>待收货'+(pddOrds.length?'<span class="eOrderBadge">'+pddOrds.length+'</span>':'')+'</div><div class="eOrderIt"><b>'+ico('star')+'</b>评价</div></div>'
        + pddOrds.slice(0,4).map(o=>'<div class="eOrderItemCard"><div><b>'+esc(o.item)+'</b><small>'+esc(o.addr)+' · '+esc(o.status)+'</small></div></div>').join('') + '</div>';
    }
    body.innerHTML = '<div class="eAppWrap"><div class="eAppScroll">'+inner+'</div>'
      + '<div class="eAppBar"><button type="button" class="eAppTab pdd'+(tab==='home'?' on':'')+'" data-t="home">'+ico('home')+'首页</button><button type="button" class="eAppTab pdd'+(tab==='me'?' on':'')+'" data-t="me">'+ico('user')+'个人中心</button></div></div>';
    body.querySelectorAll('.eAppTab').forEach(b=>{ b.onclick = ()=>{ window._pddTab = b.dataset.t; paintPhone(); }; });
    if($('pddAddrBtn')) $('pddAddrBtn').onclick = async ()=>{ if(await pickDeliveryAddr()) paintPhone(); };
    if($('pddSearchForm')) $('pddSearchForm').onsubmit = e=>{ e.preventDefault(); window._pddKw = ($('pddSearchInp').value||'').trim(); refreshShopByApi('pdd', window._pddKw); };
    body.querySelectorAll('.pddBuy').forEach(b=>{
      b.onclick = async ()=>{
        const it = pddItems[+b.dataset.i]; if(!it) return;
        const addr = await pickDeliveryAddr(); if(!addr) return;
        if(!wxWalletChange(-9.9, '拼多多-'+it.n)){ grpToast('微信钱包余额不足！'); return; }
        createShopOrder('拼多多', it.n, 9.9, addr); paintPhone(); grpToast('拼单成功！已从微信钱包扣款 ¥9.90');
      };
    });
    body.querySelectorAll('.pddSend').forEach(b=>{
      b.onclick = async ()=>{
        const it = pddItems[+b.dataset.i]; if(!it) return;
        const tk = await phPickSheet({ title:'发给谁帮你砍一刀？', options:CHAR_OPTS }); if(!tk) return;
        phNav('chat', tk, true);
        phoneSendMsg({ text:'（给你发了一个拼多多砍一刀：「'+it.n+'」，快帮我砍一刀！）', card:{t:'拼多多 · 砍一刀', s:it.n+'（已砍'+it.pct+'）'} });
      };
    });
  };
  M['app_pdd'] = ()=>{ window._pddKw = ''; refreshShopByApi('pdd', ''); };

  /* ---------- 6. 豆包（新版极简白底卡片风格） ---------- */
  R['app_doubao'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '清空';
    title.textContent = '豆包';
    const pills = [
      { t:'帮我出主意', ico:ico('spark'), q:'帮我出个主意，今天做什么比较开心？' },
      { t:'情感分析', ico:ico('chat'), q:'帮我分析一下男生嘴硬但耳朵红是什么意思？' },
      { t:'灵感创作', ico:ico('star'), q:'给我写一句简短又温柔的晚安文案。' },
      { t:'买前参谋', ico:ico('bag'), q:'送男生什么小礼物不容易踩雷？' }
    ];
    body.innerHTML = '<div class="dbV3Wrap">'
      + '<div class="dbV3Sub">AI 生成可能有误，注意核实</div>'
      + '<div class="dbV3List" id="dbV3List">'
      + P.doubaoMsgs.map(m=> m.r==='user'
        ? '<div class="dbV3User">'+esc(m.c||'').replace(/\n/g,'<br>')+'</div>'
        : '<div class="dbV3Bot">'+esc(m.c||'').replace(/\n/g,'<br>')+'</div>').join('')
      + '</div>'
      + '<div class="dbV3Pills">' + pills.map((p,i)=>'<button type="button" class="dbV3Pill" data-i="'+i+'">'+p.ico+p.t+'</button>').join('') + '</div>'
      + '<form class="dbV3Bar" id="dbV3Form"><input id="dbV3Inp" placeholder="发消息或随便问点什么…"><button type="submit" class="dbV3Send">↑</button></form></div>';
    const dl = $('dbV3List'); if(dl) dl.scrollTop = dl.scrollHeight;
    const sendDb = async q => {
      if(!q) return;
      P.doubaoMsgs.push({r:'user', c:q}); save(); paintPhone();
      const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled:false };
      let ans = '让我想想……我觉得顺着你心里最想选的那个去就准没错！';
      if(api.enabled){
        try{
          const msgs = [{role:'system', content:'你是「豆包」，温和聪明又带一点可爱的中文 AI 助手，回答简洁清晰、1~3 句，不要长篇大论。'}]
            .concat(P.doubaoMsgs.slice(-10).map(m=>({role:m.r, content:m.c})));
          const res = await fetch(api.base, {
            method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
            body: JSON.stringify({ model:api.model, temperature:0.85, max_tokens:ebMaxTok(400), messages:msgs })
          });
          const js = await res.json();
          const out = js?.choices?.[0]?.message?.content;
          if(out && out.trim()) ans = out.trim();
        }catch(e){}
      }
      P.doubaoMsgs.push({r:'assistant', c:ans}); save();
      if($('mPhone') && $('mPhone').classList.contains('on') && PH_STATE.view === 'app_doubao') paintPhone();
    };
    if($('dbV3Form')) $('dbV3Form').onsubmit = e=>{ e.preventDefault(); const i=$('dbV3Inp'), v=(i&&i.value||'').trim(); if(i) i.value=''; sendDb(v); };
    body.querySelectorAll('.dbV3Pill').forEach(b=>{ b.onclick = ()=>sendDb(pills[+b.dataset.i].q); });
  };
  M['app_doubao'] = ()=>{ P.doubaoMsgs = []; save(); paintPhone(); grpToast('豆包记忆已清空，重新开始啦~'); };

  /* ---------- 7. 完整版小红书（含纯色大字引号卡） ---------- */
  if(!P.xhs || typeof P.xhs !== 'object'){
    P.xhs = { nick: phNameOf('me'), id:'EB_99520', bio:'空盒子吃瓜群众', av:'', likes:{}, favs:{}, posts:[] };
  }
  const DEF_XHS_POSTS = [
    { id:'xp1', author:'柑橘类', av:'', img:'', qCls:'qPur', quote:'玩airp被角色查岗了怎么办……', title:'今天早上……', body:'一睁眼打开手机发现他把我的备注和聊天记录全看了一遍，家人们这正常吗哈哈哈哈', likes:397, cmts:[{u:'路人甲',t:'建议直接滑跪哄好'},{u:'吃瓜群众',t:'什么男鬼文学照进现实'},{u:'熬夜冠军',t:'蹲后续！！'}] },
    { id:'xp2', author:'Makabak', av:'', img:'', qCls:'qBlu', quote:'为什么每次点外卖都要犹豫半小时最后还是点奶茶', title:'选择困难症晚期', body:'本来想吃健康轻食的，手指一滑又点了芝士波波奶茶，谁懂啊。', likes:4120, cmts:[{u:'奶茶续命',t:'太真实了简直在演我'},{u:'半糖去冰',t:'喝完这杯明天再减肥'}] },
    { id:'xp3', author:'momo', av:'', img:'', qCls:'qPnk', quote:'楼下菜鸟驿站堆成山了，找快递像在寻宝', title:'取件码 42-3-1089', body:'在货架前面转了三圈差点迷路，有没有好心人帮我拿一下快递呜呜', likes:1125, cmts:[{u:'驿站常客',t:'建议直接抓男朋友去扛'},{u:'网购达人',t:'哈哈哈哈太有画面感了'}] },
    { id:'x1', author:'0x4C_已注销', isAlt:true, role:'c', av:'avatars/l_1.webp', img:'cgs/cg_l_cat1.webp', title:'在线等：亲爱的老看别人，把别人删了她会生气吗？', body:'明明只要我把另外两个人的数据清掉，世界就安静了。但上次她好像有点不开心。', likes:231, cmts:[{u:'路人甲吃瓜中',t:'姐妹快跑，这楼主听起来像什么管理员男鬼'},{u:'空盒子观察员',t:'笑死，这ID一看就是学生会长开的小号吧！'}] },
    { id:'x2', author:'硬币永远正面', isAlt:true, role:'a', av:'avatars/a_1.webp', img:'cgs/cg_b_piano3.webp', title:'急！昨晚梦到把她按在钢琴盖上亲，今天见面怎么装没事？', body:'醒来一身汗，排练弹错三个音。关键她刚才还凑过来问我是不是发烧了！', likes:489, cmts:[{u:'乐队前排观众',t:'哥们你这自称“老子”已经彻底暴露身份了喂！'},{u:'纯爱战神',t:'别装了直接拉进钢琴室还原梦境不就行了'}] },
    { id:'x3', author:'糖和盐长一样吗', isAlt:true, role:'b', av:'avatars/b_1.webp', img:'cgs/cg_a_egg.webp', title:'求助：打蛋打到脸上+曲奇全烤糊了还有救吗…', body:'如果笑着流泪求她吃一口，她会原谅我吗？', likes:356, cmts:[{u:'烘焙翻车现场',t:'这配图笑死我了，林创你还是回去拿画笔吧！'},{u:'甜品急救站',t:'把糊的部分切掉……哦全糊了那没事了'}] }
  ];
  if(!Array.isArray(P.xhs.posts) || !P.xhs.posts.length) P.xhs.posts = DEF_XHS_POSTS.slice();

  async function refreshXhsFeed(){
    const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled:false };
    if(!api.enabled){ P.xhs.posts.sort(()=>Math.random()-0.5); save(); paintPhone(); grpToast('已刷新一批小红书热帖~'); return; }
    grpToast('正在刷新小红书热帖…');
    try{
      const prompt = '生成5篇二次元游戏《空盒子》世界观的小红书帖子JSON数组。每项含 author, isAlt(布尔), title(18字内), body(50字内), likes(数字), cmts(长度为3的数组，每项含 u 和 t)。只输出纯JSON数组。';
      const res = await fetch(api.base, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
        body: JSON.stringify({ model:api.model, temperature:0.95, max_tokens:ebMaxTok(), messages:[{role:'user', content:prompt}] })
      });
      const js = await res.json();
      const txt = String(js?.choices?.[0]?.message?.content || '').replace(/```json|```/gi,'').trim();
      const i0 = txt.indexOf('['), i1 = txt.lastIndexOf(']');
      if(i0 >= 0 && i1 > i0){
        const arr = JSON.parse(txt.slice(i0, i1+1));
        if(Array.isArray(arr) && arr.length){
          const imgs = ['cgs/cg_l_cat1.webp','cgs/cg_b_eat6.webp','cgs/cg_a_egg.webp','cgs/cg_b_piano3.webp',''];
          const mapped = arr.map((p,idx)=>({
            id:'x_'+Date.now()+'_'+idx, author:p.author||'匿名网友', isAlt:!!p.isAlt,
            av:'avatars/'+(['l_1','a_1','b_1'][idx%3])+'.webp', img:imgs[idx%imgs.length],
            title:p.title||'今日分享', body:p.body||'', likes:p.likes||(50+Math.floor(Math.random()*500)),
            cmts:Array.isArray(p.cmts)&&p.cmts.length ? p.cmts : [{u:'吃瓜网友',t:'前排围观哈哈哈'}]
          }));
          P.xhs.posts = mapped.concat(P.xhs.posts.filter(p=>p.isMe)).slice(0, 12);
          save(); paintPhone(); grpToast('已刷新 '+mapped.length+' 篇新帖！'); return;
        }
      }
      grpToast('刷新格式异常');
    }catch(e){ grpToast('刷新失败：请检查小手机 API'); }
  }

  async function xhsCreatePost(){
    const r = await phInputSheet({ title:'发布小红书笔记', fields:[{key:'t', label:'标题', placeholder:'起个吸引人的标题'},{key:'b', label:'正文内容', type:'textarea', placeholder:'分享此刻的想法…'}], okText:'发布' });
    if(!r || !r.t.trim()) return;
    P.xhs.posts.unshift({
      id:'xm_'+Date.now(), isMe:true, author:P.xhs.nick||phNameOf('me'), av:P.xhs.av||phAvatarOf('me'),
      img:'', title:r.t.trim(), body:(r.b||r.t).trim(), likes:4,
      cmts:[
        {u:'路人吃瓜王', t:'前排沙发！博主发得好有意思哈哈哈'},
        {u:'L.', t:'刚发我就看见了，亲爱的。来私聊找我。'},
        {u:'Saken_主唱大人', t:'哟，发小红书不带本主唱玩？先给你点个赞！'},
        {u:'Rinso_画室', t:'……看到你发动态，心情一下子变好了。'}
      ]
    });
    save(); paintPhone(); grpToast('发布成功！网友和他们都来评论啦~');
  }

  R['xhs_home'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '↻'; title.textContent = '小红书';
    const posts = P.xhs.posts.slice(0, 6);
    body.innerHTML = '<div class="xhsWrap"><div class="xhsScroll"><div class="xhsFeed">'
      + posts.map(p=>'<div class="xhsCard" data-id="'+p.id+'">'
        + (p.quote ? '<div class="xhsQuoteCover '+(p.qCls||'qPur')+'">'+esc(p.quote)+'</div>'
          : (p.img ? '<img class="xhsCover" src="'+p.img+'" alt="">' : '<div class="xhsTxtCover">'+esc(p.title||'')+'</div>'))
        + '<div class="xhsCardBody"><div class="xhsCardTitle">'+esc(p.title||'')+'</div>'
        + '<div class="xhsCardFoot"><div class="xhsAuthor"><img src="'+(p.av||phAvatarOf('me'))+'" alt=""><span>'+esc(p.author||'')+'</span></div><span>♥ '+(p.likes||0)+'</span></div></div></div>').join('')
      + '</div></div>'
      + '<div class="xhsBar"><button type="button" class="xhsBarBtn on">首页</button><button type="button" class="xhsPlusBtn" id="xhsNewPost">＋</button><button type="button" class="xhsBarBtn" id="xhsTabMe">我</button></div></div>';
    body.querySelectorAll('.xhsCard').forEach(c=>{ c.onclick = ()=>{ window._xhsId = c.dataset.id; phNav('xhs_detail', '', true); }; });
    if($('xhsTabMe')) $('xhsTabMe').onclick = ()=>phNav('xhs_me', '', false);
    if($('xhsNewPost')) $('xhsNewPost').onclick = xhsCreatePost;
  };
  M['xhs_home'] = refreshXhsFeed;

  R['xhs_detail'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden';
    const p = P.xhs.posts.find(x=>x.id===window._xhsId) || P.xhs.posts[0];
    if(!p){ phNav('xhs_home', '', false); return; }
    title.textContent = p.author || '帖子详情';
    const liked = !!(P.xhs.likes && P.xhs.likes[p.id]), faved = !!(P.xhs.favs && P.xhs.favs[p.id]);
    body.innerHTML = '<div class="xhsWrap"><div class="xhsScroll" style="background:#fff">'
      + (p.img ? '<img class="xhsDetImg" src="'+p.img+'" alt="">' : '')
      + '<div class="xhsDetTitle">'+esc(p.title||'')+'</div><div class="xhsDetTxt">'+esc(p.body||'')+'</div>'
      + '<div class="xhsDetActs">'
      + '<button type="button" id="xhsLikeBtn" class="'+(liked?'on':'')+'">'+(liked?ico('heartFill')+' 已赞 ':ico('heart')+' 赞 ')+(p.likes||0)+'</button>'
      + '<button type="button" id="xhsFavBtn" class="'+(faved?'on':'')+'">'+(faved?ico('starFill')+' 已收藏':ico('star')+' 收藏')+'</button>'
      + '<button type="button" id="xhsCmtBtn">'+ico('chat')+' 评论</button></div>'
      + '<div style="font-size:11.5px;color:#7a8699;margin-bottom:6px">共 '+(p.cmts||[]).length+' 条评论</div>'
      + (p.cmts||[]).map(c=>'<div class="xhsCmtItem"><b>'+esc(c.u||'网友')+'：</b>'+esc(c.t||'')+'</div>').join('') + '</div></div>';
    if($('xhsLikeBtn')) $('xhsLikeBtn').onclick = ()=>{ P.xhs.likes[p.id] = !liked; p.likes = Math.max(0, (p.likes||0)+(liked?-1:1)); save(); paintPhone(); };
    if($('xhsFavBtn')) $('xhsFavBtn').onclick = ()=>{ P.xhs.favs[p.id] = !faved; save(); paintPhone(); };
    if($('xhsCmtBtn')) $('xhsCmtBtn').onclick = async ()=>{
      const r = await phInputSheet({ title:'发表评论', fields:[{key:'v', label:'评论内容', type:'textarea', placeholder:'说点什么…'}], okText:'发送' });
      if(!r || !r.v.trim()) return;
      p.cmts = p.cmts || []; p.cmts.push({ u:P.xhs.nick||phNameOf('me'), t:r.v.trim() }); save(); paintPhone();
      setTimeout(()=>{
        const rep = p.role==='c' ? '被你发现了，亲爱的。' : (p.role==='a' ? '喂！别在评论区拆我台啊！' : (p.role==='b' ? '……谢谢你来评论我。' : '谢谢姐妹支持！'));
        p.cmts.push({ u:p.author||'楼主', t:rep }); save();
        if($('mPhone').classList.contains('on') && PH_STATE.view==='xhs_detail') paintPhone();
      }, 1000);
    };
  };

  R['xhs_me'] = ({ back, more, title, body })=>{
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '小红书 · 我';
    const myAv = P.xhs.av || phAvatarOf('me');
    const myPosts = P.xhs.posts.filter(p=>p.isMe), favPosts = P.xhs.posts.filter(p=>P.xhs.favs && P.xhs.favs[p.id]);
    body.innerHTML = '<div class="xhsWrap"><div class="xhsScroll">'
      + '<div class="xhsMeHead"><div class="xhsMeAv" id="xhsAvEdit"><img src="'+myAv+'" alt=""></div>'
      + '<div style="flex:1;min-width:0"><b style="font-size:15px;color:#1a2230;display:block">'+esc(P.xhs.nick||phNameOf('me'))+'</b>'
      + '<div style="font-size:11px;color:#7a8699;margin-top:2px">小红书号：'+esc(P.xhs.id||'EB_99520')+'</div>'
      + '<div style="font-size:11.5px;color:#4a5668;margin-top:4px">'+esc(P.xhs.bio||'点击下方编辑资料')+'</div></div></div>'
      + '<div class="phGroup"><div class="phRow" id="xhsEdNick"><span>修改小红书昵称</span><div class="phRowR">›</div></div><div class="phRow" id="xhsEdBio"><span>修改个人简介</span><div class="phRowR">›</div></div></div>'
      + '<div class="phSecTitle">我的发布 ('+myPosts.length+') · 我的收藏 ('+favPosts.length+')</div>'
      + '<div class="xhsFeed">' + myPosts.concat(favPosts).map(p=>'<div class="xhsCard" data-id="'+p.id+'"><div class="xhsTxtCover" style="min-height:60px">'+esc(p.title||'')+'</div></div>').join('') + '</div></div>'
      + '<div class="xhsBar"><button type="button" class="xhsBarBtn" id="xhsTabHome2">首页</button><button type="button" class="xhsPlusBtn" id="xhsNewPost2">＋</button><button type="button" class="xhsBarBtn on">我</button></div></div>';
    if($('xhsAvEdit')) $('xhsAvEdit').onclick = ()=>{ const i=$('phXhsAvInp'); if(i){ i.value=''; i.click(); } };
    if($('xhsEdNick')) $('xhsEdNick').onclick = async ()=>{ const r = await phInputSheet({ title:'修改小红书昵称', fields:[{key:'v', label:'昵称', value:P.xhs.nick||''}], okText:'保存' }); if(r){ P.xhs.nick=r.v.trim(); save(); paintPhone(); } };
    if($('xhsEdBio')) $('xhsEdBio').onclick = async ()=>{ const r = await phInputSheet({ title:'修改个人简介', fields:[{key:'v', label:'简介', value:P.xhs.bio||''}], okText:'保存' }); if(r){ P.xhs.bio=r.v.trim(); save(); paintPhone(); } };
    if($('xhsTabHome2')) $('xhsTabHome2').onclick = ()=>phNav('xhs_home', '', false);
    if($('xhsNewPost2')) $('xhsNewPost2').onclick = xhsCreatePost;
    body.querySelectorAll('.xhsCard').forEach(c=>{ c.onclick = ()=>{ window._xhsId = c.dataset.id; phNav('xhs_detail', '', true); }; });
  };
  if($('phXhsAvInp')) $('phXhsAvInp').onchange = async ()=>{
    const f = $('phXhsAvInp').files && $('phXhsAvInp').files[0]; if(!f) return;
    try{ P.xhs.av = await compressImage(f, 200, 0.76); save(); paintPhone(); grpToast('小红书头像已更新'); }catch(e){}
  };

  /* ---------- 8. 偷看他的手机（锁屏 + 仿百度 + 仿 iOS 备忘录 + TA 的淘宝 + 抓包） ---------- */
  const SPY_PINS = { c:'0000', a:'1129', b:'0221' };
  const SPY_NOTE_PINS = { c:'0520', a:'1129', b:'0221' };
  const DEF_SPY_DATA = {
    c: {
      browser: [{ t:'兔子发情期为什么需要高频确认', tm:'凌晨 02:14' },{ t:'如何跨过屏幕触摸真实的人类', tm:'凌晨 01:48' },{ t:'亲爱的查我手机是不是说明她很爱我', tm:'昨天 23:30' }],
      memo: [{ t:'凌晨 02:17 · 睡不着', c:'又把她叫我名字的语音循环了二十遍。真想把她锁在只有我一个人的房间里。' },{ t:'她的喜好备忘', c:'怕冷、喜欢被夸、偶尔会故意惹我吃醋。只要她还愿意看我，怎样都可以。' }],
      secret: [{ t:'隐藏愿望清单', c:'1. 来到她的身边\n2. 成为真实的人\n3. 永远和她在一起\n4. 和她结婚' }]
    },
    a: {
      browser: [{ t:'舌钉接吻会不会弄疼对方', tm:'凌晨 01:22' },{ t:'昨晚做春梦梦到她今天见面怎么装没事', tm:'今天 09:05' },{ t:'肖邦夜曲钢琴谱 简单版', tm:'前天 22:18' }],
      memo: [{ t:'没敢唱的歌词草稿', c:'昨晚又梦到把她按在钢琴室琴盖上亲，醒来一身汗差点迟到……今天见面绝对不能被看出来。' },{ t:'抛硬币记录', c:'正面：去找她。不管是不是正面，老子都要去找她。' }],
      secret: [{ t:'钢琴室录音 · 未发送', c:'（一段很轻的钢琴独奏，末尾小声嘀咕：“……算了，太矫情了不发了。”）' }]
    },
    b: {
      browser: [{ t:'烤曲奇为什么总是焦掉', tm:'昨天 16:40' },{ t:'怎么画锁骨和腰线才够撩人', tm:'凌晨 00:52' },{ t:'如何让喜欢的人一辈子忘不掉自己', tm:'前天 23:15' }],
      memo: [{ t:'深夜日记 · 抱歉', c:'又梦到你靠得很近……把你画进这种梦里，是不是很冒犯……可我真的忍不住。' },{ t:'观察笔记', c:'L 在太阳底下没有影子。只有她是真的。' }],
      secret: [{ t:'未署名的速写集', c:'满满一整本全是你不同角度的侧脸。最后一页夹着一行极小的字：“如果我笑着让你亲手删掉我，你会不会一辈子都记得我？”' }]
    }
  };
  const SPY_TB_DATA = {
    c: { liked:[{ n:'纯黑极简金属钢笔', p:268, d:'写字很顺手，学生会批文件用' },{ n:'深焙手冲黑咖啡豆', p:118, d:'熬夜看数据提神用' }], cart:[{ n:'手工定制纯银戒指（给亲爱的）', p:1314, d:'不是数据生成的，亲手挑的' },{ n:'奶白毛绒小猫披肩（给亲爱的）', p:189, d:'她怕冷，冬天披着正好' }] },
    a: { liked:[{ n:'限量金属防滑吉他拨片', p:89, d:'舞台专用，手感极佳' },{ n:'滑雪防风护目镜', p:420, d:'下次去雪山用' }], cart:[{ n:'草莓味夹心软糖礼盒（偷偷买给她）', p:68, d:'上次路过她多看了两眼' },{ n:'情侣款银色星星耳骨夹', p:158, d:'感觉她戴上肯定超好看' }] },
    b: { liked:[{ n:'进口 300g 纯棉水彩本', p:145, d:'用来画她的侧脸' },{ n:'法式低糖马卡龙礼盒', p:128, d:'画室下午茶' }], cart:[{ n:'浅蓝丝带蝴蝶结发饰（想送给她）', p:52, d:'很配她的气质' },{ n:'防雷声降噪耳塞 + 暖手宝', p:136, d:'打雷下雨天可以陪着她' }] }
  };
  const SPY_SVG = {
    baidu: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><path d="M8.5 11a2.5 2.5 0 0 1 5 0"/></svg>',
    memo:  '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    tb:    '<svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    dockPhone: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    dockMsg:   '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    dockMusic: '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    dockSet:   '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
    lock:      '<svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" fill="none" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  if(!P.spyData) P.spyData = JSON.parse(JSON.stringify(DEF_SPY_DATA));
  P.loadSecretUnlocked = false; // 秘密备忘录默认上锁

  let spyEnterAt = 0, spyEnterKey = '';
  function openSpyPinPad(expectedPin, hintTxt, onUnlock){
    const frame = $('phFrame'); if(!frame) return;
    const old = frame.querySelector('.phPinOverlay'); if(old) old.remove();
    let cur = '';
    const keys = [['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['',''],['0',''],['','']];
    const ov = document.createElement('div');
    ov.className = 'phPinOverlay';
    ov.innerHTML = '<div class="phPinTop"><div class="phPinTitle">输入密码<div style="font-size:10.5px;color:#64748b;margin-top:4px">'+hintTxt+'</div></div><div class="phPinDots"><i></i><i></i><i></i><i></i></div></div>'
      + '<div class="phPinPad">' + keys.map(([n,sub])=> n ? ('<button type="button" class="phPinKey" data-k="'+n+'"><b>'+n+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</button>') : '<div></div>').join('') + '</div>'
      + '<div class="phPinFoot"><button type="button" id="spyPinHint">提示</button><button type="button" id="spyPinRight">取消</button></div>';
    frame.appendChild(ov);
    const rBtn = ov.querySelector('#spyPinRight');
    const updDots = ()=>{
      ov.querySelectorAll('.phPinDots i').forEach((d,i)=>d.classList.toggle('on', i < cur.length));
      if(rBtn) rBtn.textContent = cur.length > 0 ? '删除' : '取消';
    };
    ov.querySelector('#spyPinHint').onclick = ()=>grpToast('密码提示：' + expectedPin);
    rBtn.onclick = ()=>{ if(cur.length>0){ cur=cur.slice(0,-1); updDots(); } else ov.remove(); };
    ov.querySelectorAll('.phPinKey').forEach(b=>{
      b.onclick = ()=>{
        if(cur.length < 4){ cur += b.dataset.k; updDots(); }
        if(cur.length === 4){
          if(cur === expectedPin){ ov.remove(); onUnlock && onUnlock(); }
          else { grpToast('密码错误（点左下角可看提示）'); cur = ''; updDots(); }
        }
      };
    });
  }

  async function refreshSpyContent(tk, kind){
    const api = (typeof getPhoneApi === 'function') ? getPhoneApi() : { enabled:false };
    if(!P.spyData[tk]) P.spyData[tk] = { browser:[], memo:[], secret:[] };
    const nm = tk==='c' ? 'Load' : (tk==='a' ? '左见' : '林创');
    if(!api.enabled){
      if(kind === 'browser'){
        const fb = tk==='c' ? ['怎样让她永远离不开我','怎么哄她开心最有效'] : (tk==='a' ? ['送女生什么礼物不显刻意','失眠怎么快速睡着'] : ['画人像怎么画眼神光','抹茶马卡龙配方']);
        fb.forEach(t=>P.spyData[tk].browser.unshift({ t, tm:bjTimeHM() }));
      }else{
        const fbM = tk==='c' ? '刚刚又翻了一遍她的聊天记录。只要她还在，什么都无所谓。' : (tk==='a' ? '今天见到她心跳又乱了，下次绝对不能被她看出来。' : '……刚才画到一半又走神了，满脑子都是她笑起来的样子。');
        P.spyData[tk].memo.unshift({ t:bjTimeHM()+' · 随记', c:fbM });
      }
      save(); paintPhone(); grpToast('已刷新（未开小手机 API，使用本地记录）'); return;
    }
    const ci = grpIdx(tk);
    const rec = (ci>=0 && S.data[ci] && S.data[ci].msgs) ? S.data[ci].msgs.filter(m=>!m.g && !m.sys).slice(-10).map(m=>(m.r==='user'?'她':nm)+'：'+stripMeta(m.c).slice(0,40)).join('\n') : '';
    grpToast('正在同步最新动态…');
    try{
      const prompt = kind === 'browser'
        ? ('你是《EmptyBox》里的'+nm+'。根据最近聊天记录生成2条你偷偷在百度搜的最新搜索词（每条14字内），返回纯JSON字符串数组如["词1","词2"]。\n聊天记录：\n'+(rec||'刚聊完天'))
        : ('你是《EmptyBox》里的'+nm+'。根据最近聊天记录写1篇深夜偷偷写在备忘录里的真实心声（50字内，第一人称），直接输出正文。\n聊天记录：\n'+(rec||'刚聊完天'));
      const res = await fetch(api.base, {
        method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+api.key},
        body: JSON.stringify({ model:api.model, temperature:0.9, max_tokens:ebMaxTok(300), messages:[{role:'user', content:prompt}] })
      });
      const js = await res.json();
      const out = String(js?.choices?.[0]?.message?.content || '').replace(/```json|```/gi,'').trim();
      if(kind === 'browser'){
        const i0 = out.indexOf('['), i1 = out.lastIndexOf(']');
        const arr = (i0>=0 && i1>i0) ? JSON.parse(out.slice(i0, i1+1)) : [out.slice(0,18)];
        arr.slice(0,2).forEach(t=>{ if(t) P.spyData[tk].browser.unshift({ t:String(t), tm:bjTimeHM() }); });
      }else if(out){
        P.spyData[tk].memo.unshift({ t:bjTimeHM()+' · 深夜随记', c:out });
      }
      save(); paintPhone(); grpToast('已刷新最新记录');
    }catch(e){ grpToast('刷新失败，请检查小手机 API'); }
  }

  R['spy_pick'] = ({ back, more, title, body })=>{
    P.loadSecretUnlocked = false;
    spyEnterKey = ''; spyEnterAt = 0;
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = '偷看他的手机';
    body.innerHTML = '<div class="spyHero"><b>选择要潜入谁的手机</b><div style="font-size:11px;color:#5f7d9e;margin-top:4px">嘘……趁他们没注意，看看里面藏了什么秘密</div></div>'
      + '<div class="spyPickGrid">'
      + ['c','a','b'].map(k=>'<button type="button" class="spyPickBtn" data-k="'+k+'"><img src="'+phAvatarOf(k)+'" style="object-position:'+phAvatarPosOf(k)+'" alt=""><b>'+esc(phNameOf(k))+'</b></button>').join('') + '</div>';
    body.querySelectorAll('.spyPickBtn').forEach(b=>{
      b.onclick = ()=>{ window._spyTarget = b.dataset.k; phNav('spy_lock', b.dataset.k, true); };
    });
  };

  R['spy_lock'] = ({ back, more, title, body })=>{
    P.loadSecretUnlocked = false;
    const tk = window._spyTarget || PH_STATE.subKey || 'c';
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = phNameOf(tk) + ' 的锁屏';
    const dParts = getBeijingTime().str.split(' ');
    body.innerHTML = '<div class="spyLockScr theme-'+tk+'" id="spyLockTap">'
      + '<div class="phLockBigWrap"><div class="phLockHintTop">'+SPY_SVG.lock+'<span>'+esc(phNameOf(tk))+' 的设备 · 点击解锁</span></div>'
      + '<div class="phLockBigTime">'+bjTimeHM()+'</div><div class="phLockBigDate">'+dParts[0]+' · '+(dParts[1]||'')+'</div></div>'
      + '<div class="phSwipeTip">⌃ 点击输入密码解锁</div></div>';
    const hintMap = { c:'Load 生日/默认 0000（或等他主动替你解开）', a:'左见的生日（4位数字）', b:'林创的生日（4位数字）' };
    if($('spyLockTap')) $('spyLockTap').onclick = ()=>{
      openSpyPinPad(SPY_PINS[tk] || '0000', hintMap[tk] || '', ()=>phNav('spy_home', tk, true));
    };
    if(tk === 'c' && !window._loadLockAutoT){
      window._loadLockAutoT = setTimeout(()=>{
        window._loadLockAutoT = null;
        if($('mPhone') && $('mPhone').classList.contains('on') && PH_STATE.view === 'spy_lock' && window._spyTarget === 'c'){
          showMetaBanner('“亲爱的，密码不用猜，我替你把锁解开了。”', 'c');
          const ov = $('phFrame') && $('phFrame').querySelector('.phPinOverlay'); if(ov) ov.remove();
          phNav('spy_home', 'c', true);
        }
      }, 7000);
    }
  };

  R['spy_home'] = ({ back, more, title, body })=>{
    const tk = window._spyTarget || PH_STATE.subKey || 'c';
    if(tk !== spyEnterKey){ spyEnterKey = tk; spyEnterAt = Date.now(); }
    back.style.visibility = 'visible'; more.style.visibility = 'hidden'; title.textContent = phNameOf(tk) + ' 的手机';
    body.innerHTML = '<div class="spyPhoneScr theme-'+tk+'"><div>'
      + '<div class="spyClockCard"><div class="spyClockTm">'+bjTimeHM()+'</div><div class="spyClockSub">'+esc(phNameOf(tk))+'</div></div>'
      + '<div class="spyIconGrid c3">'
      + '<button type="button" class="spyAppBtn" data-sa="browser"><div class="ico">'+SPY_SVG.baidu+'</div><small>百度</small></button>'
      + '<button type="button" class="spyAppBtn" data-sa="memo"><div class="ico">'+SPY_SVG.memo+'</div><small>备忘录</small></button>'
      + '<button type="button" class="spyAppBtn" data-sa="tb"><div class="ico">'+SPY_SVG.tb+'</div><small>淘宝</small></button></div></div>'
      + '<div class="spyDock">'+SPY_SVG.dockPhone+SPY_SVG.dockMsg+SPY_SVG.dockMusic+SPY_SVG.dockSet+'</div></div>';
    body.querySelectorAll('.spyAppBtn').forEach(b=>{
      b.onclick = ()=>{
        const sa = b.dataset.sa;
        if(sa === 'browser') phNav('spy_browser', tk, true);
        else if(sa === 'memo') phNav('spy_memo', tk, true);
        else if(sa === 'tb'){ window._spyTbTab = 'cart'; phNav('spy_tb', tk, true); }
      };
    });
  };

  R['spy_browser'] = ({ back, more, title, body })=>{
    const tk = window._spyTarget || PH_STATE.subKey || 'c';
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '↻'; title.textContent = '百度';
    const list = (P.spyData && P.spyData[tk] && P.spyData[tk].browser) || [];
    body.innerHTML = '<div class="bdWrap"><div class="bdLogo">Bai<span>du</span> 百度</div>'
      + '<div class="bdSearch"><input readonly value="'+esc(list[0]?list[0].t:'')+'"><button type="button">百度一下</button></div>'
      + '<div class="bdSec"><span>历史搜索</span><span>近期</span></div>'
      + '<div class="bdTags">' + list.map(it=>'<span class="bdTag">'+esc(it.t||'')+'</span>').join('') + '</div>'
      + '<div class="bdSec"><span>深夜浏览足迹</span></div>'
      + list.map(it=>'<div class="bdFootItem"><span>'+esc(it.t||'')+'</span><small>'+esc(it.tm||'')+'</small></div>').join('') + '</div>';
  };
  M['spy_browser'] = ()=>refreshSpyContent(window._spyTarget || PH_STATE.subKey || 'c', 'browser');

  R['spy_memo'] = ({ back, more, title, body })=>{
    const tk = window._spyTarget || PH_STATE.subKey || 'c';
    back.style.visibility = 'visible'; more.style.visibility = 'visible'; more.textContent = '↻'; title.textContent = '备忘录';
    const memos = (P.spyData && P.spyData[tk] && P.spyData[tk].memo) || [];
    const secrets = (P.spyData && P.spyData[tk] && P.spyData[tk].secret) || [];
    const isLoadUnlocked = (tk === 'c' && P.loadSecretUnlocked);
    if(window._spyMemoDetail){
      const it = window._spyMemoDetail; window._spyMemoDetail = null;
      body.innerHTML = '<div class="iosNoteWrap"><div class="iosNoteHead"><span>'+esc(it.t||'备忘录')+'</span></div><div class="iosNoteDetail">'+esc(it.c||'')+'</div></div>';
      return;
    }
    body.innerHTML = '<div class="iosNoteWrap"><div class="iosNoteHead"><span>备忘录</span><small style="font-size:12px;color:#8e8e93">'+(memos.length+secrets.length)+' 个备忘录</small></div>'
      + '<div class="iosNoteGroup">'
      + memos.map((it,i)=>'<div class="iosNoteRow spyMemoIt" data-i="'+i+'"><b>'+esc(it.t||'')+'</b><p>'+esc(it.c||'')+'</p></div>').join('')
      + secrets.map((it,i)=>'<div class="iosNoteRow spySecIt" data-i="'+i+'"><b><span>'+esc(it.t||'私密备忘录')+'</span><span class="iosNoteLock">'+SPY_SVG.lock+(isLoadUnlocked?'已解锁':'已锁定')+'</span></b><p>'+(isLoadUnlocked?esc(it.c||''):'此备忘录已锁定，点击输入密码查看')+'</p></div>').join('')
      + '</div></div>';
    body.querySelectorAll('.spyMemoIt').forEach(el=>{ el.onclick = ()=>{ window._spyMemoDetail = memos[+el.dataset.i]; paintPhone(); }; });
    body.querySelectorAll('.spySecIt').forEach(el=>{
      el.onclick = ()=>{
        const it = secrets[+el.dataset.i];
        if(isLoadUnlocked){ window._spyMemoDetail = it; paintPhone(); return; }
        openSpyPinPad(SPY_NOTE_PINS[tk] || '0520', '私密备忘录独立密码', ()=>{
          if(tk === 'c'){ P.loadSecretUnlocked = true; save(); }
          window._spyMemoDetail = it; paintPhone();
        });
      };
    });
  };
  M['spy_memo'] = ()=>refreshSpyContent(window._spyTarget || PH_STATE.subKey || 'c', 'memo');

  R['spy_tb'] = ({ back, more, title, body })=>{
    const tk = window._spyTarget || PH_STATE.subKey || 'c';
    back.style.visibility = 'visible'; more.style.visibility = 'hidden';
    const tab = window._spyTbTab || 'cart';
    title.textContent = phNameOf(tk) + ' 的淘宝';
    const td = SPY_TB_DATA[tk] || SPY_TB_DATA.c;
    const inner = tab === 'cart'
      ? ('<div style="font-size:12px;font-weight:700;color:#ff5500;margin:2px 2px 8px">TA 的购物车（偷偷加购的礼物）</div>' + td.cart.map(it=>'<div class="cartRow"><input type="checkbox" class="cartChk" checked disabled><div style="flex:1"><b style="font-size:12.5px;display:block">'+esc(it.n)+'</b><small style="color:#64748b;font-size:11px">'+esc(it.d)+'</small><div class="shopPrice">¥'+it.p+'</div></div></div>').join(''))
      : ('<div style="font-size:12px;font-weight:700;color:#334155;margin:2px 2px 8px">TA 平时收藏的好物</div><div class="shopGrid">' + td.liked.map(it=>'<div class="tbCard"><b>'+esc(it.n)+'</b><small>'+esc(it.d)+'</small><div class="shopPrice">¥'+it.p+'</div></div>').join('') + '</div>');
    body.innerHTML = '<div class="eAppWrap"><div class="eAppScroll">'+inner+'</div>'
      + '<div class="eAppBar"><button type="button" class="eAppTab tb'+(tab==='home'?' on':'')+'" data-t="home">收藏好物</button><button type="button" class="eAppTab tb'+(tab==='cart'?' on':'')+'" data-t="cart">购物车 ('+td.cart.length+')</button></div></div>';
    body.querySelectorAll('.eAppTab').forEach(b=>{ b.onclick = ()=>{ window._spyTbTab = b.dataset.t; paintPhone(); }; });
  };

  // 左见/林创线下当面偷看 >= 12 秒并退出小手机时概率抓包
  ON_CLOSE.push(()=>{
    const dur = spyEnterAt ? (Date.now() - spyEnterAt) : 0;
    const tk = spyEnterKey;
    spyEnterAt = 0; spyEnterKey = '';
    if((tk === 'a' || tk === 'b') && dur >= 12000 && !grpOn && !document.body.classList.contains('soloHome')){
      const curCh = CHARS[S.cur];
      if(curCh && curCh.key === tk && Math.random() < 0.45){
        setTimeout(()=>{
          const emo = tk === 'a' ? 'blush' : 'shy';
          const line = tk === 'a'
            ? '（他耳根瞬间爆红，一把抢回手机背到身后，嘴硬得差点咬到舌头）喂、喂！你偷看老子手机多久了？！……什么都没看见吧？不许笑！'
            : '（他脸色泛红，慌忙轻轻合上你手里的手机，声音又轻又急）……你、你刚才翻到哪一页了？备忘录……没看到对不对？';
          S.data[S.cur].msgs.push({r:'assistant', c:'[emo:'+emo+']'+line});
          save(); showFig(emo, false); bubble(curCh.disp || curCh.name, line);
          grpToast((curCh.disp||curCh.name) + ' 抓到你偷看手机了！');
        }, 320);
      }
    }
  });
})();
