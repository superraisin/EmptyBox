/* ================= 模块 2：小游戏与兼职打工系统 (games.js) ================= */
(function(){
  /* ---------- 题库与素材池 ---------- */
  const G_QUIZ = [
    '认识我以后，你哪一刻最想抱我',
    '你最怕我发现你什么',
    '有没有偷偷看我很久不说话的时候',
    '如果只能留一句话给我，你留哪句',
    '你第一次觉得我特别好看，是哪一次',
    '你会不会嫉妒我提到别的男生',
    '我不在的时候，你都做什么',
    '你最想我把你叫什么',
    '如果我有一天不来了，你会怎么办',
    '你理想里，我们最后是什么样子',
    '你做过最不像自己的事是什么',
    '说一件你从来没跟别人说过的事'
  ];

  const G_TRUTH = [
    '你幻想过对我做过最过分、最羞耻的事是什么？不许含糊',
    '现在把我按在墙上，你第一个想亲哪里？',
    '说实话，你平时一个人待着的时候，有没有想过我的身体？',
    '如果今晚只剩我们两个而且灯关了，你最想听我求你什么？',
    '我身上哪一个部位最容易让你瞬间失去理智？',
    '你更喜欢我乖乖听话，还是故意惹你发火被你按着欺负？',
    '说一句你最想在我耳边喘着气说、平时绝不敢说出口的荤话',
    '如果我们接吻的时候我故意咬你，你会怎么报复回来？',
    '如果世界末日了，但你必须靠跳一段极乐净土才能救我，你跳不跳？',
    '老实交代，你偷偷在心里给我起过最离谱的外号是什么？',
    '如果明天醒来我们互换了身体，你第一件想干的缺德事是什么？',
    '要是突然有人给你一千万让你三天不许理我，你会把钱抢了然后继续粘着我吗？'
  ];

  const G_DARE = [
    '凑到我耳边，用最低最哑的气音喊一声我的名字，再说一句你现在最想对我做的事',
    '把我拉进怀里扣住腰，顺着下巴一路轻吻到锁骨，不许停',
    '解开你最上面的两颗扣子，拉着我的手贴在你心口上十秒',
    '把我的双手按在头顶，凑近到鼻尖相抵，逼我看着你的眼睛说爱我',
    '用指腹慢慢摩挲我的嘴唇，然后问我“可以亲你吗”',
    '从背后抱紧我，下巴抵在我颈窝里深吸一口气，说一句占有欲爆棚的话',
    '现在立刻用最深情、最深沉的语气，对着我朗诵一遍“疯狂星期四 V 我 50”',
    '学一声小猫叫，并且严肃地声明“我是你养的电子宠物”',
    '用霸道总裁的油腻台词夸我一句，不许笑场',
    '闭上眼原地转半圈再睁开，装作刚失忆只记得“我是你老婆”的样子抱住我'
  ];

  const G_CGS = [
    'cgs/cg_a_sakura.webp','cgs/cg_a_first.webp','cgs/cg_a_flowers.webp',
    'cgs/cg_b_guitar.webp','cgs/cg_b_piano2.webp','cgs/cg_b_snow2.webp',
    'cgs/cg_l_confess1.webp','cgs/cg_l_beside1.webp','cgs/cg_l_fade3.webp',
    'cgs/cg_l_class1.webp','cgs/cg_l_speech1.webp','cgs/cg_a_feed_lc.webp'
  ];

  const G_CHOICES = [
    { o:['下雨天窝在家里看电影', '撑伞出门在雨里散步'],       p:{c:0, a:1, b:1}, tag:'rain' },
    { o:['深夜一起吃热腾腾的夜宵', '早起一起吃甜品早餐'],       p:{c:1, a:0, b:1} },
    { o:['去热闹的游乐场疯玩', '找一家安静的咖啡馆待一下午'],   p:{c:1, a:0, b:1} },
    { o:['看海边的日落', '看雪山上的星空'],                     p:{c:1, a:0, b:0}, tag:'snow' },
    { o:['养一只粘人的小猫', '养一只活泼的小狗'],               p:{c:0, a:1, b:0}, tag:'pet' },
    { o:['两个人安静靠在一起不说话', '一直聊废话聊到天亮'],     p:{c:0, a:1, b:0} },
    { o:['夏天吹空调盖厚被子', '冬天一起围同一条围巾'],         p:{c:1, a:0, b:1} },
    { o:['拍很多合照留念', '把这一刻画下来或记在脑子里'],       p:{c:0, a:0, b:1} },
    { o:['去听热闹的现场乐队演出', '在安静的图书馆待一整天'],   p:{c:1, a:0, b:1} },
    { o:['在厨房一起亲手做一顿饭', '直接出门去高级餐厅吃'],     p:{c:0, a:1, b:0} }
  ];

  const KING_ORDERS = [
    '当着大家的面，真诚地夸我一句平时不好意思说出口的话',
    '帮我倒一杯温水，再乖乖坐到我身边',
    '用最温柔的声音叫一声我的名字，再说一句“只听你的”',
    '老实交代一件你最近吃醋了的小事',
    '闭上眼睛十秒钟，不准反抗地让我摸一下头',
    '当众宣誓今天一整天都不许和另外两个人吵架'
  ];

  const BOTTLE_PUNISH = [
    '当着所有人的面，对右手边的人真诚夸一句平时绝不会说出口的话',
    '选一个人贴近耳边说一句只有你们俩听得见的悄悄话',
    '闭上眼睛十秒钟，任由大家决定由谁来摸一下头或碰一下脸',
    '老实交代最近一次偷偷吃醋是因为什么事',
    '用最黏人的语气喊一声对方的名字，不许笑场',
    '模仿另外某一个人的招牌语气说一句话',
    '立刻向在场某个人讨一个拥抱（如果转到“你”，由你挑一个人抱）',
    '对着大家发誓今晚绝不冷战，否则接受任意惩罚'
  ];

  const WHO_KNOWS_QS = [
    { q:'你心情不好、想一个人静静的时候，最希望对方怎么做？', opts:['安静陪在旁边不说话','讲笑话硬把我逗笑','直接把我抱进怀里哄'] },
    { q:'深夜突然饿了，你最想吃哪一样？', opts:['热腾腾的拉面/烤串','甜滋滋的蛋糕/奶茶','随便煮碗面就行'] },
    { q:'周末放假一整天，你最理想的状态是？', opts:['窝在被窝里睡到自然醒','出门逛街吃好吃的','找个安静地方发呆听歌'] },
    { q:'如果对方惹你生气了，哪种哄法最容易让你瞬间心软？', opts:['红着眼眶可怜巴巴认错','厚着脸皮凑过来撒娇耍赖','直接霸道抱住说我错了'] }
  ];

  const LIAR_TOPICS = [
    '昨天晚上最后一条发给别人的消息是什么',
    '心里到底有没有偷偷吃过另外两个人的醋',
    '第一次见到她的时候，脑子里闪过的第一个念头',
    '如果现在房间停电了，最想趁黑做什么'
  ];

  const MEM_ITEMS = [
    'it_bracelet','it_burger','it_earring_gift','it_frog',
    'it_handkerchief','it_pancake','it_ring_l','it_ticket_vip'
  ];

  const RPS_N = ['石头','剪刀','布'];
  const INV_NAME = {
    gomoku:'五子棋', rps:'猜拳', puzzle:'CG 拼图',
    truth:'真心话大冒险', choice:'默契二选一', memory:'记忆翻牌'
  };

  /* ---------- 通用弹窗控制 ---------- */
  let wkTimer = null;
  function wkClearTimer(){ clearInterval(wkTimer); wkTimer = null; }

  function openGame(){
    const soloOnly = ['gomoku','rps','puzzle','memory','oldmaid'];
    const grpOnly = ['king','bottle','whoknows','liar'];
    document.querySelectorAll('#mGame .gcard').forEach(btn=>{
      const g = btn.getAttribute('data-g');
      if(grpOn){
        const isLock = soloOnly.includes(g);
        btn.classList.toggle('locked', isLock);
        btn.setAttribute('data-lock', isLock ? '单人可用' : '');
      }else{
        const isLock = grpOnly.includes(g);
        btn.classList.toggle('locked', isLock);
        btn.setAttribute('data-lock', isLock ? '多人可用' : '');
      }
    });
    $('mGame').classList.add('on');
  }

  function closePlay(){
    wkClearTimer();
    $('mPlay').classList.remove('on');
  }

  function playHTML(h){
    $('playCard').innerHTML = h;
    $('mPlay').classList.add('on');
  }

  function closeAllGame(){
    closePlay();
    $('mGame').classList.remove('on');
  }

  function gameTurn(text){
    closeAllGame();
    inp.value = text;
    setTimeout(()=>send(), 60);
  }

  /* ---------- 1. 猜拳 ---------- */
  let gR = null;
  function gRps(){
    gR = {you:0, me:0, over:false};
    playHTML('<h3>猜 拳</h3>'
      + '<div class="rpsScore"><span>你 <b id="rYou">0</b></span><span>三局两胜</span><span><b id="rMe">0</b> '+CHARS[S.cur].name+'</span></div>'
      + '<div class="rpsBig" id="rBig">出什么？</div>'
      + '<div class="rpsRow"><button class="rpsBtn" data-m="0">石头</button><button class="rpsBtn" data-m="1">剪刀</button><button class="rpsBtn" data-m="2">布</button></div>'
      + '<p class="gsTip" id="rTip">他也在同时出，谁都不知道对方出什么。</p>'
      + '<div class="row"><button id="playClose">不玩了</button></div>');
    $('playCard').querySelectorAll('.rpsBtn').forEach(b=> b.onclick = ()=> gRpsRound(+b.dataset.m));
    $('playClose').onclick = closePlay;
  }

  function gRpsRound(m){
    const s = gR; if(!s || s.over) return;
    const ai = Math.floor(Math.random()*3);
    let t;
    if(m===ai){ t = '都是'+RPS_N[m]+'，这局平'; }
    else if((m-ai+3)%3===2){ s.you++; t = RPS_N[m]+' 对 '+RPS_N[ai]+'，你赢'; }
    else { s.me++; t = RPS_N[m]+' 对 '+RPS_N[ai]+'，他赢'; }
    $('rBig').textContent = RPS_N[m]+' / '+RPS_N[ai];
    $('rYou').textContent = s.you; $('rMe').textContent = s.me;
    $('rTip').textContent = t;
    if(s.you>=2 || s.me>=2){
      s.over = true;
      setTimeout(gRpsEnd, 520);
    }
  }

  function gRpsEnd(){
    const s = gR;
    if(s.you > s.me){
      const q = G_QUIZ[Math.floor(Math.random()*G_QUIZ.length)];
      playHTML('<h3>你赢了</h3>'
        + '<div class="rpsBig">'+s.you+' : '+s.me+'</div>'
        + '<p class="gsTip">输的人回答一个问题。你要问的是——</p>'
        + '<div class="gsQ">「'+q+'」</div>'
        + '<div class="row"><button id="playClose2">不玩了</button><button class="pri" id="gAsk">听他答</button></div>');
      $('gAsk').onclick = ()=> gameTurn('（猜拳：她 '+s.you+':'+s.me+' 赢了你。说好输的人回答一个问题，她要问：「'+q+'」。老实回答，别绕。）');
    }else{
      playHTML('<h3>他赢了</h3>'
        + '<div class="rpsBig">'+s.you+' : '+s.me+'</div>'
        + '<p class="gsTip">按规矩，这次轮到你回答他。</p>'
        + '<div class="row"><button id="playClose2">不玩了</button><button class="pri" id="gAsk">让他问</button></div>');
      $('gAsk').onclick = ()=> gameTurn('（猜拳：他 '+s.me+':'+s.you+' 赢了你。轮到你了——挑一个你最想问她的问题，直接问出来，然后等她答。）');
    }
    $('playClose2').onclick = closePlay;
  }

  /* ---------- 2. CG 拼图 ---------- */
  let gP = null;
  function gPuzzle(){
    const cg = G_CGS[Math.floor(Math.random()*G_CGS.length)];
    const a = [0,1,2,3,4,5,6,7,8];
    for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    if(a.every((v,i)=>v===i)) [a[0],a[1]]=[a[1],a[0]];
    gP = {arr:a, cg, sel:-1, done:false};
    playHTML('<h3>CG 拼图</h3>'
      + '<div class="pzGrid" id="pzGrid"></div>'
      + '<p class="gsTip" id="pzTip">点两块交换位置。拼回原图就行。</p>'
      + '<div class="row"><button id="pzQuit">不玩了</button><button class="pri" id="playClose">换一张</button></div>');
    $('pzQuit').onclick = closePlay;
    $('playClose').onclick = gPuzzle;
    gPzPaint();
  }

  function gPzPaint(){
    const g = gP, grid = $('pzGrid');
    grid.innerHTML = '';
    g.arr.forEach((v,i)=>{
      const d = document.createElement('div');
      d.className = 'pzT' + (i===g.sel?' sel':'');
      d.style.backgroundImage = 'url('+g.cg+')';
      d.style.backgroundPosition = ((v%3)*50)+'% '+(Math.floor(v/3)*50)+'%';
      d.onclick = ()=> gPzTap(i);
      grid.appendChild(d);
    });
  }

  function gPzTap(i){
    const g = gP; if(!g || g.done) return;
    if(g.sel === -1){ g.sel = i; gPzPaint(); return; }
    if(g.sel === i){ g.sel = -1; gPzPaint(); return; }
    const t = g.arr[g.sel]; g.arr[g.sel] = g.arr[i]; g.arr[i] = t;
    g.sel = -1;
    gPzPaint();
    if(g.arr.every((v,k)=>v===k)){ g.done = true; setTimeout(gPzWin, 260); }
  }

  function gPzWin(){
    const g = gP;
    playHTML('<h3>拼好了</h3>'
      + '<div style="width:100%;aspect-ratio:16/9;border-radius:11px;background:url('+g.cg+') center/cover;margin:8px 0"></div>'
      + '<p class="gsTip">整张图出来了。要不要拿给他看？</p>'
      + '<div class="row"><button id="playClose2">不玩了</button><button class="pri" id="gShow">给他看</button></div>');
    $('gShow').onclick = ()=> gameTurn('（她把你的一张画拼回来了，正拿给你看。你看一眼——那是你自己也记得的一天。说点什么。）');
    $('playClose2').onclick = closePlay;
  }

  /* ---------- 3. 真心话 / 大冒险 ---------- */
  function gTruth(){
    const isT = Math.random() < 0.5;
    const pool = isT ? G_TRUTH : G_DARE;
    const txt = pool[Math.floor(Math.random()*pool.length)];
    if(grpOn){
      let target = 'all';
      playHTML('<h3>三人 · '+(isT?'真心话':'大冒险')+'</h3>'
        + '<div class="gsQ"><span class="gsTag">'+(isT?'TRUTH':'DARE')+'</span><br>'+txt+'</div>'
        + '<p class="gsTip" style="margin:6px 0 4px">指定谁来执行？</p>'
        + '<div class="kPickRow" id="trPick">'
        + '<button type="button" class="kPickBtn on" data-w="all">三人一起</button>'
        + '<button type="button" class="kPickBtn" data-w="Load">Load</button>'
        + '<button type="button" class="kPickBtn" data-w="左见">左见</button>'
        + '<button type="button" class="kPickBtn" data-w="林创" style="grid-column:1/-1">林创</button></div>'
        + '<div class="row"><button id="trQuit">不玩了</button><button id="gAgain">换一张</button><button class="pri" id="gDo">就这个</button></div>');
      $('trPick').querySelectorAll('.kPickBtn').forEach(b=>{
        b.onclick = ()=>{ target = b.dataset.w; $('trPick').querySelectorAll('.kPickBtn').forEach(x=>x.classList.toggle('on', x===b)); };
      });
      $('trQuit').onclick = closePlay;
      $('gAgain').onclick = gTruth;
      $('gDo').onclick = ()=> gameTurn(target === 'all'
        ? ('（四人正在玩'+(isT?'真心话':'大冒险')+'，抽到的牌是：「'+txt+'」。她让你们三个都回答/执行，互相会有反应和吃醋。）')
        : ('（四人正在玩'+(isT?'真心话':'大冒险')+'，抽到的牌是：「'+txt+'」。她点名让'+target+'来执行，另外两个人旁观起哄或吃醋。）'));
      return;
    }
    playHTML('<h3>'+(isT?'真心话':'大冒险')+'</h3>'
      + '<div class="gsQ"><span class="gsTag">'+(isT?'TRUTH':'DARE')+'</span><br>'+txt+'</div>'
      + '<p class="gsTip">抽到的要执行。不想玩也可以直接关闭。</p>'
      + '<div class="row"><button id="trQuit">不玩了</button><button id="gAgain">换一张</button><button class="pri" id="gDo">就这个</button></div>');
    $('trQuit').onclick = closePlay;
    $('gAgain').onclick = gTruth;
    $('gDo').onclick = ()=> gameTurn(isT
      ? '（她在玩真心话：她抽到的问题是「'+txt+'」。轮到你回答，老实说，别打岔。）'
      : '（她抽到大冒险，对着你：「'+txt+'」。你得真的做，用动作写出来，然后说一句。）');
  }

  /* ---------- 4. 五子棋（9x9） ---------- */
  let gGm = null;
  function gGomoku(){
    gGm = { b: Array.from({length:9}, ()=>Array(9).fill(0)), over:false, last:null, busy:false };
    playHTML('<h3>五 子 棋</h3>'
      + '<p class="gsTip" id="gmTip" style="margin:0 0 6px">你执黑先行，连成五子获胜。</p>'
      + '<div class="gomokuWrap" id="gmBoard"></div>'
      + '<div class="row"><button id="gmQuit">不玩了</button><button class="pri" id="gmReset">重来</button></div>');
    $('gmQuit').onclick = closePlay;
    $('gmReset').onclick = gGomoku;
    gGmPaint();
  }

  function gGmPaint(){
    const bd = $('gmBoard'); if(!bd || !gGm) return;
    bd.innerHTML = '';
    for(let r=0; r<9; r++){
      for(let c=0; c<9; c++){
        const cell = document.createElement('div');
        cell.className = 'gmCell';
        const v = gGm.b[r][c];
        if(v){
          const st = document.createElement('div');
          st.className = 'gmStone ' + (v===1?'b':'w') + (gGm.last && gGm.last[0]===r && gGm.last[1]===c ? ' last' : '');
          cell.appendChild(st);
        }
        cell.onclick = ()=> gGmMove(r, c);
        bd.appendChild(cell);
      }
    }
  }

  function gGmWin(b, r, c, p){
    const dirs = [[1,0],[0,1],[1,1],[1,-1]];
    for(const [dr,dc] of dirs){
      let cnt = 1;
      for(let k=1;k<5;k++){ const nr=r+dr*k, nc=c+dc*k; if(nr>=0&&nr<9&&nc>=0&&nc<9&&b[nr][nc]===p) cnt++; else break; }
      for(let k=1;k<5;k++){ const nr=r-dr*k, nc=c-dc*k; if(nr>=0&&nr<9&&nc>=0&&nc<9&&b[nr][nc]===p) cnt++; else break; }
      if(cnt>=5) return true;
    }
    return false;
  }

  function gGmScore(b, r, c, p){
    let s = 0;
    const dirs = [[1,0],[0,1],[1,1],[1,-1]];
    for(const [dr,dc] of dirs){
      let cnt = 1, open = 0;
      let k=1; while(r+dr*k>=0&&r+dr*k<9&&c+dc*k>=0&&c+dc*k<9&&b[r+dr*k][c+dc*k]===p){ cnt++; k++; }
      if(r+dr*k>=0&&r+dr*k<9&&c+dc*k>=0&&c+dc*k<9&&b[r+dr*k][c+dc*k]===0) open++;
      k=1; while(r-dr*k>=0&&r-dr*k<9&&c-dc*k>=0&&c-dc*k<9&&b[r-dr*k][c-dc*k]===p){ cnt++; k++; }
      if(r-dr*k>=0&&r-dr*k<9&&c-dc*k>=0&&c-dc*k<9&&b[r-dr*k][c-dc*k]===0) open++;
      if(cnt>=5) s += 100000;
      else if(cnt===4) s += open===2 ? 12000 : (open===1 ? 2500 : 0);
      else if(cnt===3) s += open===2 ? 1200 : (open===1 ? 200 : 0);
      else if(cnt===2) s += open===2 ? 120 : (open===1 ? 25 : 0);
    }
    return s;
  }

  function gGmMove(r, c){
    if(!gGm || gGm.over || gGm.busy || gGm.b[r][c]) return;
    gGm.b[r][c] = 1; gGm.last = [r,c];
    gGmPaint();
    if(gGmWin(gGm.b, r, c, 1)){ gGm.over = true; setTimeout(()=>gGmEnd('win'), 280); return; }
    if(gGm.b.every(row=>row.every(v=>v!==0))){ gGm.over = true; setTimeout(()=>gGmEnd('draw'), 280); return; }
    gGm.busy = true;
    if($('gmTip')) $('gmTip').textContent = (CHARS[S.cur].disp||CHARS[S.cur].name) + ' 正在思考……';
    setTimeout(()=>{
      let best = -1, br = 4, bc = 4;
      for(let i=0;i<9;i++){
        for(let j=0;j<9;j++){
          if(gGm.b[i][j]) continue;
          const sc = gGmScore(gGm.b, i, j, 2)*1.1 + gGmScore(gGm.b, i, j, 1) + (4-Math.abs(i-4)) + (4-Math.abs(j-4)) + Math.random()*3;
          if(sc > best){ best = sc; br = i; bc = j; }
        }
      }
      gGm.b[br][bc] = 2; gGm.last = [br,bc]; gGm.busy = false;
      gGmPaint();
      if(gGmWin(gGm.b, br, bc, 2)){ gGm.over = true; setTimeout(()=>gGmEnd('lose'), 280); return; }
      if(gGm.b.every(row=>row.every(v=>v!==0))){ gGm.over = true; setTimeout(()=>gGmEnd('draw'), 280); return; }
      if($('gmTip')) $('gmTip').textContent = '轮到你落子。';
    }, 320);
  }

  function gGmEnd(res){
    const nm = CHARS[S.cur].disp || CHARS[S.cur].name;
    const title = res==='win' ? '你赢了！' : (res==='lose' ? nm + ' 赢了' : '平局');
    const promptTxt = res==='win'
      ? '（你们刚下完一盘五子棋，她赢了你。按你的性格对她说一句，比如夸她、不服气或耍赖。）'
      : (res==='lose'
        ? '（你们刚下完一盘五子棋，你赢了她。按你的性格得意或温柔地哄她一句。）'
        : '（你们刚下完一盘五子棋，棋盘下满了居然是平局。按你的性格对她说一句。）');
    playHTML('<h3>'+title+'</h3>'
      + '<p class="gsTip">这盘五子棋分出结果了，听听 '+nm+' 怎么说？</p>'
      + '<div class="row"><button id="gmEndClose">不玩了</button><button id="gmEndAgain">再来一局</button><button class="pri" id="gmEndTalk">听他说</button></div>');
    $('gmEndClose').onclick = closePlay;
    $('gmEndAgain').onclick = gGomoku;
    $('gmEndTalk').onclick = ()=> gameTurn(promptTxt);
  }

  /* ---------- 5. 默契二选一 ---------- */
  function choicePickOf(q, chKey){
    if(chKey === 'c'){
      const f = favOf(L_INDEX());
      if(q.tag === 'pet'){
        if(f.animal === '狗') return 1;
        if(f.animal === '猫') return 0;
      }
      if(q.tag === 'rain' && f.weather === '雨天') return 1;
      if(q.tag === 'snow' && f.weather === '下雪') return 1;
    }
    return q.p[chKey] != null ? q.p[chKey] : 0;
  }

  function gChoice(){
    const q = G_CHOICES[Math.floor(Math.random()*G_CHOICES.length)];
    const nm = grpOn ? '他们三个' : (CHARS[S.cur].disp || CHARS[S.cur].name);
    playHTML('<h3>'+(grpOn?'三人 · ':'')+'默契二选一</h3>'
      + '<p class="gsTip">选一个你更喜欢的，看看和 '+nm+' 选得一不一样：</p>'
      + '<div class="chRow"><button class="chBtn" data-i="0">A. '+q.o[0]+'</button><button class="chBtn" data-i="1">B. '+q.o[1]+'</button></div>'
      + '<div class="row"><button id="chQuit">不玩了</button><button id="chNext">换一题</button></div>');
    $('chQuit').onclick = closePlay;
    $('chNext').onclick = gChoice;
    $('playCard').querySelectorAll('.chBtn').forEach(b=>{
      b.onclick = ()=>{
        const mine = +b.dataset.i;
        if(grpOn){
          const pc = choicePickOf(q, 'c'), pa = choicePickOf(q, 'a'), pb = choicePickOf(q, 'b');
          const rows = [
            'Load：<b>'+q.o[pc]+'</b>'+(pc===mine?'（和你一致 ✓）':''),
            '左见：<b>'+q.o[pa]+'</b>'+(pa===mine?'（和你一致 ✓）':''),
            '林创：<b>'+q.o[pb]+'</b>'+(pb===mine?'（和你一致 ✓）':'')
          ].join('<br>');
          playHTML('<h3>三人默契揭晓</h3>'
            + '<div class="gsQ">你选了：<b>'+q.o[mine]+'</b><br><br>'+rows+'</div>'
            + '<div class="row"><button id="chQ2">不玩了</button><button id="chA2">下一题</button><button class="pri" id="chTalk">听他们说</button></div>');
          $('chQ2').onclick = closePlay;
          $('chA2').onclick = gChoice;
          $('chTalk').onclick = ()=> gameTurn('（三人默契二选一：题目是「'+q.o[0]+'」还是「'+q.o[1]+'」。她选了「'+q.o[mine]+'」；Load选了「'+q.o[pc]+'」，左见选了「'+q.o[pa]+'」，林创选了「'+q.o[pb]+'」。选得一样的人会得意，不一样的会吃醋或找补，各自说一句。）');
          return;
        }
        const ch = CHARS[S.cur] || CHARS[0];
        const his = choicePickOf(q, ch.key);
        const same = mine === his;
        playHTML('<h3>'+(same?'心有灵犀！':'想法不同哦')+'</h3>'
          + '<div class="gsQ">你选了：<b>'+q.o[mine]+'</b><br>'+(ch.disp||ch.name)+' 选了：<b>'+q.o[his]+'</b></div>'
          + '<div class="row"><button id="chQ2">不玩了</button><button id="chA2">下一题</button><button class="pri" id="chTalk">听他说</button></div>');
        $('chQ2').onclick = closePlay;
        $('chA2').onclick = gChoice;
        $('chTalk').onclick = ()=> gameTurn('（默契二选一：题目是「'+q.o[0]+'」还是「'+q.o[1]+'」。她选了「'+q.o[mine]+'」，你按自己的性格选了「'+q.o[his]+'」'+(same?'，你们选得一模一样！':'，你们选得不一样。')+'按你的性格回应她。）');
      };
    });
  }

  /* ---------- 6. 国王游戏（多人专属） ---------- */
  function gKing(){
    if(!grpOn){ grpToast('国王游戏仅限多人模式游玩'); return; }
    const players = ['你', 'Load', '左见', '林创'];
    const king = players[Math.floor(Math.random()*players.length)];
    const others = players.filter(x=>x!==king);
    if(king === '你'){
      const ord = KING_ORDERS[Math.floor(Math.random()*KING_ORDERS.length)];
      let target = others[Math.floor(Math.random()*others.length)];
      playHTML('<h3>你抽中了国王！</h3>'
        + '<div class="gsQ">你可以下达一道国王指令：<br><b>「'+ord+'」</b></div>'
        + '<p class="gsTip" style="margin:6px 0 4px">点名让谁执行？（也可以直接随机）</p>'
        + '<div class="kPickRow" id="kPick">'
        + others.map(n=>'<button type="button" class="kPickBtn'+(n===target?' on':'')+'" data-w="'+n+'">'+n+'</button>').join('')
        + '</div>'
        + '<div class="row"><button id="kQuit">不玩了</button><button id="kRe">换条指令</button><button class="pri" id="kGo">下达指令</button></div>');
      $('kPick').querySelectorAll('.kPickBtn').forEach(b=>{
        b.onclick = ()=>{ target = b.dataset.w; $('kPick').querySelectorAll('.kPickBtn').forEach(x=>x.classList.toggle('on', x===b)); };
      });
      $('kQuit').onclick = closePlay;
      $('kRe').onclick = gKing;
      $('kGo').onclick = ()=> gameTurn('（四人玩国王游戏：她抽中了国王！她点名命令'+target+'执行：「'+ord+'」。'+target+'必须照做，另外两个人在旁边看热闹、起哄或吃醋。）');
    }else{
      playHTML('<h3>'+king+' 抽中了国王！</h3>'
        + '<div class="gsQ">这一轮由 <b>'+king+'</b> 当国王，他正看着你们三个，准备下达指令……</div>'
        + '<div class="row"><button id="kQuit">不玩了</button><button id="kRe">重新抽签</button><button class="pri" id="kGo">听他下令</button></div>');
      $('kQuit').onclick = closePlay;
      $('kRe').onclick = gKing;
      $('kGo').onclick = ()=> gameTurn('（四人玩国王游戏：'+king+'抽中了国王！请'+king+'立刻对她或另外某个人下达一条符合自己性格的国王指令，另外两个人做出反应。）');
    }
  }

  /* ---------- 7. 转酒瓶 · 惩罚大转盘（多人专属） ---------- */
  let bottleAngle = 0;
  function gBottle(){
    if(!grpOn){ grpToast('转酒瓶仅限多人模式游玩'); return; }
    const seats = [
      { name:'Load', deg:0, cls:'top' },
      { name:'林创', deg:90, cls:'right' },
      { name:'你',   deg:180, cls:'bottom' },
      { name:'左见', deg:270, cls:'left' }
    ];
    let picked = null, punish = '';
    playHTML('<h3>转酒瓶 · 惩罚大转盘</h3>'
      + '<p class="gsTip" id="btTip" style="margin:0 0 4px;text-align:center">点击下方按钮转动酒瓶，随机指向你或他们三个！</p>'
      + '<div class="bottleStage">'
      + seats.map((s,i)=>'<div class="bSeat '+s.cls+'" data-i="'+i+'">'+s.name+'</div>').join('')
      + '<div class="bottlePtr" id="btPtr"><svg viewBox="0 0 36 100"><path d="M15 4h6v18l6 12v56a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6V34l6-12V4z" fill="rgba(168,128,255,.85)" stroke="#fff" stroke-width="1.8"/><rect x="14" y="2" width="8" height="5" rx="1.5" fill="#fff"/></svg></div>'
      + '</div>'
      + '<div class="gsQ" id="btRes" style="display:none"></div>'
      + '<div class="row"><button id="btQuit">不玩了</button><button class="pri" id="btSpin">转动酒瓶</button><button class="pri" id="btGo" style="display:none">开始执行</button></div>');
    $('btQuit').onclick = closePlay;
    $('btSpin').onclick = ()=>{
      const idx = Math.floor(Math.random()*4);
      picked = seats[idx];
      punish = BOTTLE_PUNISH[Math.floor(Math.random()*BOTTLE_PUNISH.length)];
      const spins = 4 + Math.floor(Math.random()*3);
      const curMod = ((bottleAngle % 360) + 360) % 360;
      let delta = picked.deg - curMod;
      if(delta < 0) delta += 360;
      bottleAngle += spins * 360 + delta;
      const ptr = $('btPtr'); if(ptr) ptr.style.transform = 'rotate(' + bottleAngle + 'deg)';
      $('btSpin').disabled = true;
      $('btRes').style.display = 'none';
      $('btGo').style.display = 'none';
      document.querySelectorAll('.bSeat').forEach(el=>el.classList.remove('hit'));
      setTimeout(()=>{
        $('btSpin').disabled = false;
        $('btSpin').textContent = '再转一次';
        const hitEl = document.querySelector('.bSeat[data-i="'+idx+'"]');
        if(hitEl) hitEl.classList.add('hit');
        $('btRes').style.display = 'block';
        $('btRes').innerHTML = '酒瓶指向了：<b>' + picked.name + '</b>！<br>随机惩罚：<b>「' + punish + '」</b>';
        $('btGo').style.display = 'inline-block';
      }, 2450);
    };
    $('btGo').onclick = ()=>{
      if(!picked) return;
      if(picked.name === '你'){
        gameTurn('（四人玩转酒瓶惩罚大转盘：酒瓶转到了她自己！随机惩罚是：「' + punish + '」。你们三个立刻起哄、争着让她选自己配合完成惩罚。）');
      }else{
        gameTurn('（四人玩转酒瓶惩罚大转盘：酒瓶转到了' + picked.name + '！随机惩罚是：「' + punish + '」。' + picked.name + '必须当场执行，另外两个人看热闹、吐槽或吃醋。）');
      }
    };
  }

  /* ---------- 8. 谁最了解我（多人专属） ---------- */
  function gWhoKnows(){
    if(!grpOn){ grpToast('谁最了解我仅限多人模式游玩'); return; }
    const item = WHO_KNOWS_QS[Math.floor(Math.random()*WHO_KNOWS_QS.length)];
    playHTML('<h3>谁最了解我 · 抢答</h3>'
      + '<p class="gsTip" style="margin:0 0 8px">先悄悄选出你的真实答案，然后让他们三个抢答猜测：</p>'
      + '<div class="gsQ">' + item.q + '</div>'
      + '<div class="chRow">' + item.opts.map((o,i)=>'<button class="chBtn" data-i="'+i+'">' + o + '</button>').join('') + '</div>'
      + '<div class="row"><button id="wkQuit">不玩了</button><button id="wkRe">换一题</button></div>');
    $('wkQuit').onclick = closePlay;
    $('wkRe').onclick = gWhoKnows;
    $('playCard').querySelectorAll('.chBtn').forEach(b=>{
      b.onclick = ()=>{
        const ans = item.opts[+b.dataset.i];
        gameTurn('（四人玩「谁最了解我」抢答赛：题目是「' + item.q + '」，她心里真正的答案是「' + ans + '」。请你们三个各自抢着说出自己猜的答案并互相攀比谁最懂她，看看谁猜对了！）');
      };
    });
  }

  /* ---------- 9. 谁在说谎（多人专属） ---------- */
  function gLiar(){
    if(!grpOn){ grpToast('谁在说谎仅限多人模式游玩'); return; }
    const topic = LIAR_TOPICS[Math.floor(Math.random()*LIAR_TOPICS.length)];
    const names = ['Load', '左见', '林创'];
    const liar = names[Math.floor(Math.random()*names.length)];
    playHTML('<h3>谁在说谎 · 测谎局</h3>'
      + '<div class="gsQ">本轮测谎主题：<br><b>「' + topic + '」</b></div>'
      + '<p class="gsTip">系统已暗中指定其中 <b>1 个人必须说谎</b>（另外 2 人说真话）。听完三人发言后，你可以直接在聊天里指认是谁在说谎！</p>'
      + '<div class="row"><button id="lrQuit">不玩了</button><button id="lrRe">换一题</button><button class="pri" id="lrGo">开始测谎</button></div>');
    $('lrQuit').onclick = closePlay;
    $('lrRe').onclick = gLiar;
    $('lrGo').onclick = ()=> gameTurn('（四人玩「谁在说谎」测谎局！主题是「' + topic + '」。【绝密规则：本轮由 ' + liar + ' 负责说谎/说反话，另外两个人必须说真话，但谁都不许直接自爆身份】。请三人各自说一句发言，等她来猜是谁在说谎！）');
  }

  /* ---------- 10. 抽鬼牌（双人对决） ---------- */
  function gOldMaid(){
    const nm = CHARS[S.cur].disp || CHARS[S.cur].name;
    const chKey = (CHARS[S.cur] && CHARS[S.cur].key) || 'c';
    const ranks = ['A','2','3','4','5','6'];
    let deck = ['JOKER'];
    ranks.forEach(r=>{ deck.push(r, r); });
    for(let i=deck.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [deck[i],deck[j]]=[deck[j],deck[i]]; }
    function stripPairs(arr){
      const cnt = {}; arr.forEach(x=>{ cnt[x] = (cnt[x]||0)+1; });
      const out = [];
      for(const k in cnt){ if(cnt[k]%2===1) out.push(k); }
      return out;
    }
    let myHand = stripPairs(deck.slice(0, 7));
    let aiHand = stripPairs(deck.slice(7));
    let turn = 'me', msg = '已自动消去初始对子！轮到你从 ' + nm + ' 手里抽一张牌。';
    function checkOver(){
      if(myHand.length === 0 || aiHand.length === 0){
        const iWin = myHand.length === 0;
        playHTML('<h3>' + (iWin ? '你赢了！' : nm + ' 赢了') + '</h3>'
          + '<div class="rpsBig">' + (iWin ? '鬼牌在 ' + nm + ' 手里' : '大王留在你手里了') + '</div>'
          + '<p class="gsTip">抽鬼牌分出胜负了，听听 ' + nm + ' 怎么说？</p>'
          + '<div class="row"><button id="omQuit2">不玩了</button><button id="omRe">再来一局</button><button class="pri" id="omTalk">听他说</button></div>');
        $('omQuit2').onclick = closePlay;
        $('omRe').onclick = gOldMaid;
        $('omTalk').onclick = ()=> gameTurn(iWin
          ? '（你们刚玩完抽鬼牌，你手里最后剩下了大王/鬼牌，她赢了！按你的性格耍赖、认输或被她逗笑地说一句。）'
          : '（你们刚玩完抽鬼牌，大王/鬼牌最后留在了她手里，你赢了！按你的性格得意地逗她或向她讨个小奖励。）');
        return true;
      }
      return false;
    }
    function paint(){
      if(checkOver()) return;
      playHTML('<h3>抽 鬼 牌</h3>'
        + '<div class="omArea"><div class="omLbl"><span>' + nm + ' 的手牌（点一张抽）</span><span>剩 ' + aiHand.length + ' 张</span></div>'
        + '<div class="omRow" id="omAiRow">' + aiHand.map((_,i)=>'<div class="omCard back" data-i="'+i+'">✦</div>').join('') + '</div></div>'
        + '<p class="gsTip" id="omTip" style="text-align:center;margin:8px 0">' + msg + '</p>'
        + '<div class="omArea"><div class="omLbl"><span>你的手牌</span><span>剩 ' + myHand.length + ' 张</span></div>'
        + '<div class="omRow">' + myHand.map(c=>'<div class="omCard'+(c==='JOKER'?' joker':'')+'">'+(c==='JOKER'?'大王':c)+'</div>').join('') + '</div></div>'
        + '<div class="row"><button id="omQuit">不玩了</button></div>');
      $('omQuit').onclick = closePlay;
      $('omAiRow').querySelectorAll('.omCard.back').forEach(el=>{
        el.onclick = ()=>{
          if(turn !== 'me') return;
          const picked = aiHand.splice(+el.dataset.i, 1)[0];
          myHand = stripPairs(myHand.concat([picked]));
          msg = picked === 'JOKER'
            ? (chKey==='c' ? '（他笑眯眯看着你抽走大王：“亲爱的，手气真可爱。”）'
              : (chKey==='a' ? '（他差点笑出声：“哈哈哈哈中招了吧！”）'
              : '（他耳尖一红，小声说：“……抱歉，我不是故意让你抽到鬼牌的。”）'))
            : ('你抽到了「' + picked + '」！');
          if(checkOver()) return;
          turn = 'ai'; paint();
          setTimeout(()=>{
            const r = Math.floor(Math.random()*myHand.length);
            const aiPick = myHand.splice(r, 1)[0];
            aiHand = stripPairs(aiHand.concat([aiPick]));
            msg = nm + ' 从你手里抽走了一张牌。轮到你抽牌！';
            turn = 'me'; paint();
          }, 720);
        };
      });
    }
    paint();
  }

  /* ---------- 11. 记忆翻牌 ---------- */
  let gM = null;
  function gMemory(){
    const pick = MEM_ITEMS.slice().sort(()=>Math.random()-0.5).slice(0,6);
    const deck = pick.concat(pick).sort(()=>Math.random()-0.5);
    gM = { deck, open:[], ok:[], steps:0, lock:false };
    playHTML('<h3>记忆翻牌</h3>'
      + '<p class="gsTip" id="memTip" style="margin:0 0 6px">找出 6 对相同的物件（步数：<b id="memSteps">0</b>）</p>'
      + '<div class="memGrid" id="memGrid"></div>'
      + '<div class="row"><button id="memQuit">不玩了</button><button class="pri" id="memReset">重洗</button></div>');
    $('memQuit').onclick = closePlay;
    $('memReset').onclick = gMemory;
    gMemPaint();
  }

  function gMemPaint(){
    const g = gM, grid = $('memGrid'); if(!g || !grid) return;
    grid.innerHTML = '';
    g.deck.forEach((k, i)=>{
      const d = document.createElement('div');
      const isOk = g.ok.includes(i), isFlip = g.open.includes(i);
      d.className = 'memCard' + (isOk?' ok':'') + (isFlip?' flip':'');
      d.innerHTML = '<div class="memBack">✦</div><img src="items/'+k+'.webp" alt="">';
      d.onclick = ()=> gMemTap(i);
      grid.appendChild(d);
    });
  }

  function gMemTap(i){
    const g = gM; if(!g || g.lock || g.ok.includes(i) || g.open.includes(i)) return;
    g.open.push(i);
    gMemPaint();
    if(g.open.length === 2){
      g.steps++;
      if($('memSteps')) $('memSteps').textContent = g.steps;
      const [a, b] = g.open;
      if(g.deck[a] === g.deck[b]){
        g.ok.push(a, b); g.open = [];
        gMemPaint();
        if(g.ok.length === g.deck.length){
          setTimeout(()=>{
            const nm = CHARS[S.cur].disp || CHARS[S.cur].name;
            playHTML('<h3>全部配对完成！</h3>'
              + '<div class="rpsBig">'+g.steps+' 步</div>'
              + '<p class="gsTip">只用了 '+g.steps+' 步就全部翻出来了，给 '+nm+' 看看吧？</p>'
              + '<div class="row"><button id="mEndC">不玩了</button><button id="mEndA">再玩一次</button><button class="pri" id="mEndT">给他看</button></div>');
            $('mEndC').onclick = closePlay;
            $('mEndA').onclick = gMemory;
            $('mEndT').onclick = ()=> gameTurn('（她刚玩完记忆翻牌小游戏，用了 '+g.steps+' 步把 6 对物件全配对成功了，正得意地拿给你看。夸夸她或逗逗她。）');
          }, 320);
        }
      }else{
        g.lock = true;
        setTimeout(()=>{ g.open = []; g.lock = false; gMemPaint(); }, 620);
      }
    }
  }

  /* ---------- 角色主动邀约玩小游戏 ---------- */
  let curInvGame = 'gomoku';
  function openInviteModal(gKey, customMsg){
    const ch = CHARS[S.cur] || CHARS[0];
    const d = S.data[S.cur];
    if(d){ d.lastInvTurn = userMsgs(S.cur).length; try{ save(); }catch(e){} }
    curInvGame = INV_NAME[gKey] ? gKey : 'gomoku';
    const gName = INV_NAME[curInvGame];
    const m = $('mInvite'); if(!m) return;
    $('invTag').textContent = (ch.en || ch.name).toUpperCase() + ' · 游戏邀约';
    $('invTitle').textContent = (ch.disp || ch.name) + ' 邀请你玩「' + gName + '」';
    $('invMsg').textContent = customMsg ? ('“' + customMsg.replace(/^[“”""]+|[“”""]+$/g,'') + '”') : ('“有点无聊，陪我玩一局' + gName + '吧？”');
    m.classList.add('on');
  }

  const GAME_MAP = {
    gomoku:gGomoku, rps:gRps, puzzle:gPuzzle, truth:gTruth,
    choice:gChoice, memory:gMemory, king:gKing, bottle:gBottle,
    whoknows:gWhoKnows, liar:gLiar, oldmaid:gOldMaid
  };

  /* ---------- 出门打工赚钱系统（4 个兼职小游戏） ---------- */
  function openWorkModal(){
    const mm = $('mMap'); if(mm) mm.classList.remove('on');
    const bd = $('wkBalDisp');
    if(bd) bd.textContent = '¥' + Number((S.phone && S.phone.balance) || 0).toFixed(2);
    const mw = $('mWork'); if(mw) mw.classList.add('on');
  }

  function finishWorkPay(jobName, earned, flavorTxt){
    const amt = Math.max(10, Math.round(earned));
    if(typeof window.wxWalletChange === 'function'){
      window.wxWalletChange(amt, '兼职打工-' + jobName);
    }else{
      S.phone.balance = Math.round(((S.phone.balance || 0) + amt) * 100) / 100;
    }
    if(typeof addSpyLog === 'function') addSpyLog('去「' + jobName + '」打工赚了 ¥' + amt);
    save();
    playHTML('<h3>打工结算 · ' + jobName + '</h3>'
      + '<div class="rpsBig" style="color:#8be8b6">+¥' + amt + '</div>'
      + '<p class="gsTip" style="text-align:center">' + (flavorTxt || '辛苦了！工资已自动打入你的微信钱包。') + '<br>当前微信钱包余额：<b style="color:#8be8b6">¥' + Number(S.phone.balance||0).toFixed(2) + '</b></p>'
      + '<div class="row"><button id="wkDoneClose">返回</button><button class="pri" id="wkDoneMore">继续打工</button></div>');
    $('wkDoneClose').onclick = closePlay;
    $('wkDoneMore').onclick = ()=>{ closePlay(); openWorkModal(); };

    if(Math.random() < 0.48){
      if(isLoadOmni() && !S.phone.deleted.c && Math.random() < 0.6){
        const li = L_INDEX();
        const msg = pickNoRepeat('load_work_spy', [
          '今天去' + jobName + '打工了？以后不用那么累，我把你的余额改大一点就行。',
          '刚才看见你的钱包进账了 ¥' + amt + '。亲爱的，缺钱为什么不直接找我要？',
          '去兼职辛苦了吧？……早点回来歇着，别把自己累坏了。',
          '在' + jobName + '忙了这么久，手酸不酸？回来我给你揉揉。'
        ]);
        setTimeout(()=>{
          if(li >= 0 && S.data[li]){
            S.data[li].msgs.push({r:'assistant', c:msg, wx:1, mid:makeMsgId(), tm:bjTimeHM()});
            S.phone.unread.c = (S.phone.unread.c||0) + 1;
            save(); syncPhoneBadges();
            showMetaBanner(msg, 'c');
          }
        }, 1800);
      }else{
        const cands = ['a','b'].filter(k=>!S.phone.deleted[k] && !S.phone.blocked[k]);
        if(cands.length){
          const k = cands[Math.floor(Math.random()*cands.length)];
          const ci = grpIdx(k);
          const W_LINES = {
            a: ['听说你跑去' + jobName + '兼职啦？赚了大钱记得请本主唱喝汽水！','打工累不累？下班了喊我，我去接你啊。','真勤快啊你，工资发了没？'],
            b: ['……在' + jobName + '打工辛苦了，记得多喝点温水休息一下。','忙完了吗？如果累了的话，来画室坐一会儿吧。','……能靠自己赚到零花钱，你好厉害。']
          };
          const msg = pickNoRepeat('work_wx_' + k, W_LINES[k]);
          setTimeout(()=>{
            if(ci >= 0 && S.data[ci]){
              S.data[ci].msgs.push({r:'assistant', c:msg, wx:1, mid:makeMsgId(), tm:bjTimeHM()});
              if(!S.phone.mute[k]) S.phone.unread[k] = (S.phone.unread[k]||0) + 1;
              save(); syncPhoneBadges();
              showMetaBanner(msg, k);
            }
          }, 1800);
        }
      }
    }
  }

  /* 打工 1：咖啡馆 · 极速点单 */
  function wkCafe(){
    wkClearTimer();
    const ings = ['浓缩','牛奶','冰块','奶盖','焦糖','草莓'];
    let timeLeft = 20, score = 0, order = [], step = 0, vip = '';
    function nextOrder(){
      step = 0;
      const isVip = Math.random() < 0.25;
      vip = isVip ? (Math.random() < 0.5 ? 'Load（特殊客人 · 小费翻倍）' : '左见（特殊客人 · 小费翻倍）') : '普通顾客';
      order = [0,0,0].map(()=>ings[Math.floor(Math.random()*ings.length)]);
      paint();
    }
    function paint(){
      const ob = $('wkCafeOrder');
      if(ob) ob.innerHTML = '<b>' + vip + '</b><div class="wkTags">' + order.map((x,i)=>'<span class="wkTag'+(i<step?' done':'')+'">'+x+'</span>').join('') + '</div>';
      if($('wkCafeTm')) $('wkCafeTm').textContent = timeLeft + 's';
      if($('wkCafeSc')) $('wkCafeSc').textContent = '已完成 ' + score + ' 单';
    }
    playHTML('<h3>咖啡馆 · 极速点单</h3>'
      + '<div class="wkTopBar"><span id="wkCafeTm">20s</span><span id="wkCafeSc">已完成 0 单</span></div>'
      + '<div class="wkOrderBox" id="wkCafeOrder"></div>'
      + '<div class="wkIngGrid">' + ings.map(x=>'<button type="button" class="wkIngBtn" data-x="'+x+'">'+x+'</button>').join('') + '</div>'
      + '<div class="row"><button id="wkQuit">提前下班</button></div>');
    $('wkQuit').onclick = closePlay;
    $('playCard').querySelectorAll('.wkIngBtn').forEach(b=>{
      b.onclick = ()=>{
        if(b.dataset.x === order[step]){
          step++;
          if(step >= order.length){ score++; nextOrder(); }
          else paint();
        }else{
          step = 0; grpToast('点错配料啦，重新按顺序点！'); paint();
        }
      };
    });
    nextOrder();
    wkTimer = setInterval(()=>{
      timeLeft--;
      if($('wkCafeTm')) $('wkCafeTm').textContent = timeLeft + 's';
      if(timeLeft <= 0){
        wkClearTimer();
        finishWorkPay('咖啡馆', 45 + score * 14, '20 秒内完成了 ' + score + ' 杯饮品！' + (score>=6?'手速惊人，店长额外给了全勤小费！':''));
      }
    }, 1000);
  }

  /* 打工 2：地下酒吧 · 节拍调酒 */
  function wkBar(){
    wkClearTimer();
    let round = 1, hits = 0, pos = 0, dir = 1, speed = 2.8, zStart = 38, zWidth = 24;
    function paint(){
      const cur = $('wkBarCur'), zn = $('wkBarZn');
      if(cur) cur.style.left = pos + '%';
      if(zn){ zn.style.left = zStart + '%'; zn.style.width = zWidth + '%'; }
      if($('wkBarInfo')) $('wkBarInfo').textContent = '第 ' + round + '/3 杯 · 完美 ' + hits;
    }
    playHTML('<h3>地下酒吧 · 节拍调酒</h3>'
      + '<div class="wkTopBar"><span id="wkBarInfo">第 1/3 杯 · 完美 0</span><span>光标进紫区时点击</span></div>'
      + '<div class="wkRhythmTrack"><div class="wkRhythmZone" id="wkBarZn"></div><div class="wkRhythmCursor" id="wkBarCur"></div></div>'
      + '<div class="row"><button id="wkQuit">提前下班</button><button class="pri" id="wkBarHit">摇酒！</button></div>');
    $('wkQuit').onclick = closePlay;
    $('wkBarHit').onclick = ()=>{
      if(pos >= zStart - 2 && pos <= zStart + zWidth){ hits++; grpToast('完美卡点！'); }
      else grpToast('稍微偏了一点…');
      round++;
      if(round > 3){
        wkClearTimer();
        const pay = hits === 3 ? 150 : (55 + hits * 32);
        const flav = hits === 3
          ? '三杯全完美特调！左见刚下台靠在吧台边吹了声口哨：“手艺不错啊，老子多给你塞了点小费。”'
          : '完成了 3 杯特调（完美 ' + hits + ' 杯），工资已结算。';
        finishWorkPay('地下酒吧', pay, flav);
        return;
      }
      speed += 0.9;
      zWidth = Math.max(15, zWidth - 4);
      zStart = 20 + Math.floor(Math.random()*50);
      paint();
    };
    paint();
    wkTimer = setInterval(()=>{
      pos += dir * speed;
      if(pos >= 96){ pos = 96; dir = -1; }
      else if(pos <= 0){ pos = 0; dir = 1; }
      const cur = $('wkBarCur'); if(cur) cur.style.left = pos + '%';
    }, 24);
  }

  /* 打工 3：图书馆 · 书架归位 */
  function wkLib(){
    wkClearTimer();
    let timeLeft = 15, fixed = 0;
    const totalWrong = 4, books = [];
    for(let i=0;i<12;i++) books.push({ code:'A-'+String(i+1).padStart(2,'0'), wrong:false, done:false });
    [0,1,2,3,4,5,6,7,8,9,10,11].sort(()=>Math.random()-0.5).slice(0, totalWrong)
      .forEach(i=>{ books[i].wrong = true; books[i].code = 'ERR-' + (10 + i); });
    const loadEgg = Math.random() < 0.25;
    function paint(){
      const g = $('wkBookGrid'); if(!g) return;
      g.innerHTML = books.map((b,i)=>'<button type="button" class="wkBook'+(b.done?' fixed':(b.wrong?' wrong':''))+'" data-i="'+i+'">'+(b.done?'已归位':b.code)+'</button>').join('');
      g.querySelectorAll('.wkBook').forEach(btn=>{
        btn.onclick = ()=>{
          const b = books[+btn.dataset.i];
          if(!b || !b.wrong || b.done) return;
          b.done = true; fixed++;
          paint();
          if(fixed >= totalWrong){
            wkClearTimer();
            finishWorkPay('图书馆', 65 + timeLeft * 4, '动作利落！15 秒内就把错位的书籍全部归位了。');
          }
        };
      });
    }
    playHTML('<h3>图书馆 · 书架归位</h3>'
      + '<div class="wkTopBar"><span id="wkLibTm">15s</span><span>点出所有红色 ERR 错位书</span></div>'
      + '<div class="wkBookGrid" id="wkBookGrid"></div>'
      + '<div class="row"><button id="wkQuit">提前下班</button></div>');
    $('wkQuit').onclick = closePlay;
    paint();
    wkTimer = setInterval(()=>{
      timeLeft--;
      if($('wkLibTm')) $('wkLibTm').textContent = timeLeft + 's';
      if(loadEgg && timeLeft === 11 && fixed < totalWrong){
        wkClearTimer();
        finishWorkPay('图书馆', 120, '【彩蛋】Load 走过来轻轻打了个响指，剩下的书瞬间全部自动排齐。他低声问你：“缺钱为什么不直接找我要？”（工资照算）');
        return;
      }
      if(timeLeft <= 0){
        wkClearTimer();
        finishWorkPay('图书馆', 40 + fixed * 15, '时间到！一共归位了 ' + fixed + ' 本错位书籍。');
      }
    }, 1000);
  }

  /* 打工 4：画室 · 调色助教 */
  function wkArt(){
    wkClearTimer();
    let round = 1, hits = 0;
    function nextRound(){
      const r = 60 + Math.floor(Math.random()*140);
      const g = 60 + Math.floor(Math.random()*140);
      const b = 60 + Math.floor(Math.random()*140);
      const diff = round === 1 ? 42 : (round === 2 ? 28 : 18);
      const ans = Math.floor(Math.random()*9);
      const cl = v=>Math.max(15, Math.min(240, v));
      const cells = [];
      for(let i=0;i<9;i++){
        if(i === ans){
          cells.push('rgb('+r+','+g+','+b+')');
        }else{
          const dr = (Math.random()<0.5?-1:1) * (diff + Math.floor(Math.random()*18));
          const dg = (Math.random()<0.5?-1:1) * (diff + Math.floor(Math.random()*18));
          const db = (Math.random()<0.5?-1:1) * (diff + Math.floor(Math.random()*18));
          cells.push('rgb('+cl(r+dr)+','+cl(g+dg)+','+cl(b+db)+')');
        }
      }
      playHTML('<h3>画室 · 调色助教</h3>'
        + '<div class="wkTopBar"><span>第 ' + round + '/3 轮</span><span>选出与上方完全一致的颜料</span></div>'
        + '<div class="wkColorTarget" style="background:rgb('+r+','+g+','+b+')"></div>'
        + '<div class="wkColorGrid">' + cells.map((c,i)=>'<div class="wkColorCell" data-i="'+i+'" style="background:'+c+'"></div>').join('') + '</div>'
        + '<div class="row"><button id="wkQuit">提前下班</button></div>');
      $('wkQuit').onclick = closePlay;
      $('playCard').querySelectorAll('.wkColorCell').forEach(cell=>{
        cell.onclick = ()=>{
          if(+cell.dataset.i === ans){ hits++; grpToast('色感超准！'); }
          else grpToast('差了一点点色差…');
          round++;
          if(round > 3){
            const pay = 45 + hits * 30;
            const flav = hits === 3
              ? '三轮全部精准调出！林创接过调色盘弯起眼睛：“……你的色感比我还好，谢谢你今天来帮我。”'
              : '完成了 3 轮调色协助（精准 ' + hits + ' 轮），工资已结算。';
            finishWorkPay('画室', pay, flav);
          }else nextRound();
        };
      });
    }
    nextRound();
  }

  /* ---------- 入口事件绑定 ---------- */
  const al = $('invAllow'), dn = $('invDeny'), mi = $('mInvite');
  if(al) al.onclick = ()=>{
    if(mi) mi.classList.remove('on');
    const fn = GAME_MAP[curInvGame];
    if(fn) fn();
  };
  if(dn) dn.onclick = ()=>{
    if(mi) mi.classList.remove('on');
    inp.value = '（婉拒了他的小游戏邀请，说待会儿再玩）';
    send();
  };

  let gameSelKey = '';
  const gb = $('gameBtn'), gc = $('gmClose'), gok = $('gmOk');
  if(gb) gb.onclick = ()=>{
    gameSelKey = '';
    document.querySelectorAll('#mGame .gcard').forEach(x=>x.classList.remove('sel'));
    openGame();
  };
  if(gc) gc.onclick = ()=> $('mGame').classList.remove('on');
  document.querySelectorAll('#mGame .gcard').forEach(c=>{
    c.onclick = ()=>{
      if(c.classList.contains('locked')){
        grpToast(grpOn ? '该游戏仅限单人模式游玩' : '该游戏仅限多人模式游玩');
        return;
      }
      gameSelKey = c.getAttribute('data-g') || '';
      document.querySelectorAll('#mGame .gcard').forEach(x=>x.classList.toggle('sel', x===c));
    };
  });
  if(gok) gok.onclick = ()=>{
    if(!gameSelKey){ grpToast('请先选择一个小游戏'); return; }
    const fn = GAME_MAP[gameSelKey];
    if(fn) fn();
    else bubble('', '这个还没做。', true);
  };

  const WORK_MAP = { cafe:wkCafe, bar:wkBar, lib:wkLib, art:wkArt };
  const ob = $('openWorkBtn'), mw = $('mWork'), wc = $('workClose');
  if(ob) ob.onclick = openWorkModal;
  if(wc && mw) wc.onclick = ()=>mw.classList.remove('on');
  document.querySelectorAll('#mWork .wkCard').forEach(btn=>{
    btn.onclick = ()=>{
      if(mw) mw.classList.remove('on');
      const fn = WORK_MAP[btn.dataset.wk];
      if(fn) fn();
    };
  });

  window.openGame = openGame;
  window.closePlay = closePlay;
  window.playHTML = playHTML;
  window.closeAllGame = closeAllGame;
  window.openInviteModal = openInviteModal;
  window.openWorkModal = openWorkModal;
})();
