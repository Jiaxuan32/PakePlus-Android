/* ================= story.js 剧情任务 + 三结局 ================= */
'use strict';
const STORY={
  chapters:[
    {no:'序章',n:'老仓库那一夜',d:'九年前的私酒劫案',loc:'canteen',run:d=>M.canteen(d),
     brief:'九年前的一个雨夜，圣洛老仓库。\n范家轩、杨嘉凯、老温三个毛头小子盯上了一整柜私酒——转手就是一笔钱。\n范家轩管账，杨嘉凯动手，老温在门口望风，谁也没想到条子比他们先到。\n\n这一夜之后，三个人的人生全被打断重写。',
     cast:[['范家轩','头儿 · 你'],['杨嘉凯','疯子搭档 · 能打也能惹事'],['老温','望风的老江湖'],['仓库保安','黑吃黑的看门狗']],
     obj:'抢到 6 箱私酒，同时放倒 18 名仓库保安，然后从老仓库杀出去。',
     tip:'A/D 移动，空格跳跃（可二段跳），左键射击，F 近战，K 翻滚。\n私酒箱散在地图四角，雷达上的黄点就是。撤离时会自动进入追逃。',
     recap:'买卖砸了。杨嘉凯中枪倒在血里，老温被保安拖走，范家轩一个人翻墙跑了，银怀表也被人扒走。所有人都以为杨嘉凯死了。'},

    {no:'一幕·上',n:'蛰伏·地下酒坊',d:'修车行里的九年',loc:'chaoxi',run:d=>M.yogurt(d),
     brief:'九年过去。\n当年那个敢抢仓库的小子，如今缩在「范家轩修车行」的地沟里，靠灌私酒混口饭。\n他每天从地下保险库门口经过，却一次都没敢抬头看那扇门。\n\n直到今天，几个穿制服的踹开了他的卷帘门——有人点了他的名。',
     cast:[['范家轩','主角 · 你'],['条子搜查队','上门收保护费顺便抄酒'],['银怀表','九年前那块没拿回来的表']],
     obj:'灌完 3 批私酒。第 2 批完后条子破门，先顶住第一波，再顶住增援。',
     tip:'灌酒是小游戏，按屏幕提示在正确时机点击/按键。\n被条子围住时贴着掩体走，别在空地上跟他们对射。',
     recap:'范家轩把条子赶了出去，也明白这地方彻底待不下去了。他抹了把脸上的血，决定把那块表拿回来。'},

    {no:'一幕·下',n:'收债',d:'刘鑫博登场',loc:'lichun',run:d=>M.homework(d),
     brief:'同一座城市的另一头。\n刘鑫博在李春雷的典当行打杂，正经活儿不干，专替人上门收烂账。\n\n李春雷把最后一笔甩给他：杨嘉凯，欠了半个月，人还躲着不见。\n刘鑫博还不知道，这一趟会把他拖进九年前那摊浑水里。',
     cast:[['刘鑫博','主角 · 你'],['李春雷','典当行老板 · 你的饭碗'],['杨嘉凯','欠债不还的硬骨头'],['黑色轿车','一路跟着你的尾巴']],
     obj:'收满 4 笔账；开车去杨嘉凯的窝，甩掉跟车的黑轿车；最后把话说圆。',
     tip:'收债是射击关：先放倒拦路的打手，再捡走钱袋。\n开车段 W/S 换道，撞车 3 次即失败。话说错了，门直接给你关上。',
     recap:'刘鑫博见到了杨嘉凯。对方话里带钩，还主动塞了张名片——两个人都不知道，这是九年前那晚留下的线头。'},

    {no:'一幕·终',n:'暗号',d:'保险库里的限量威士忌',loc:'storage',run:d=>M.heist1(d),
     brief:'杨嘉凯手头紧，急着弄钱平事，找上了算盘精朱子轩。\n朱子轩连图纸都画好了：地下保险库最里面，锁着一批限量威士忌，黑市上能翻三倍。\n\n于是三个人第一次凑成一队：杨嘉凯、朱子轩，还有被硬拉来的刘鑫博。',
     cast:[['杨嘉凯','主角 · 你'],['朱子轩','军师 · 只算钱不算命'],['刘鑫博','临时入伙'],['安保','领工资的看门人']],
     obj:'搬走 4 箱限量威士忌，清掉拦路的安保，然后带货冲出去。',
     tip:'这一章你演杨嘉凯。先抢箱子，别被人围死。\n得手后警报会响，立刻转入追逃：Shift 冲刺、S 滑铲、J 或按住左键反击。',
     recap:'买卖成了。杨嘉凯抢过广播喇叭喊出那句「你怎么不把那晚的事一起忘了」——全城只有范家轩听得懂。九年后，两条线撞上了。'},

    {no:'二幕',n:'盯梢',d:'被乌鸡认出来就得跑',loc:'playground',run:d=>M.sneakRun(d),
     brief:'重逢之后，三个人正式搭伙。可警局分局的乌鸡已经把他们记在了本子上。\n\n篮球场这边，乌鸡带着人来回晃，眼睛扫过每一张脸。\n只要被认出来，保险库那票就得翻车，所有计划一夜作废。',
     cast:[['范家轩','主角 · 你'],['刘鑫博','装病开溜'],['杨嘉凯','打掩护'],['乌鸡','分局队长 · 敌人']],
     obj:'乌鸡当场认出了你们——跑，甩开他们。',
     tip:'追逃关：角色自动向前跑。\n空格跳过木箱，S 滑过横杆，到出口就算过。',
     recap:'他们甩掉了乌鸡。可乌鸡已经把这几个人的脸记住了——被拿捏，只是早晚的事。'},

    {no:'三幕·上',n:'试活',d:'朱子轩的三单小活',loc:'storage',run:d=>M.errands(d),
     brief:'朱子轩得先看看这三个人到底能不能用，于是甩了三单小活。\n\n一是把被扣下的一批货拿回来，二是把一箱「资料」运去后街，三是摸清保险库的换班时间。\n每一单都不难，可每一单都在踩他们的底线。',
     cast:[['朱子轩','派活的人'],['刘鑫博','主角 · 你'],['范家轩','队友'],['安保','巡逻']],
     obj:'依次完成：开枪取回货 → 开车运货 → 潜入摸清换班表。',
     tip:'三段连着来：射击段省着点子弹；开车段 W/S 变道；潜入段走到目标点就过。',
     recap:'三单全收。朱子轩认了这支队伍，也把真正的目标摆上台面：保险库最里面那块银怀表。'},

    {no:'三幕·下',n:'物归原主',d:'夺回银怀表',loc:'storage',run:d=>M.heist2(d),
     brief:'九年前被扣下的银怀表，一直压在地下保险库最深处。范家轩等了九年。\n\n朱子轩定了方案：今晚动手。你可以摸黑潜进去，也可以直接砸门。\n不管走哪条路，乌鸡都会在最后堵住你。',
     cast:[['范家轩','主角 · 你'],['朱子轩','定方案的'],['杨嘉凯','火力'],['刘鑫博','接应'],['乌鸡','要挟者']],
     obj:'潜进去或硬砸保险库，把银怀表拿回来；得手后带着它冲出去。',
     tip:'潜入稳但慢；硬闯快但人多。\n拿到表后必然触发追逃，自动向前跑，空格跳、S 滑。',
     recap:'表回到了范家轩手里。可乌鸡撞破了他们，把九年前那晚当筹码：替他办事，否则全抖出去。'},

    {no:'四幕',n:'坟里埋的是谁',d:'九年前的烂账',loc:'grave',run:d=>M.grave(d),
     brief:'九年前那晚，公面上的说法是杨嘉凯死了，还立了块碑。\n\n可杨嘉凯好好地站在这。那坟里躺的是谁？老温又去哪了？\n范家轩决定先把坟挖开，再谈别的。',
     cast:[['范家轩','主角 · 你'],['杨嘉凯','一提到就躲'],['老温','人间蒸发'],['陆老板','中间人 · 黑心商人']],
     obj:'挖开老仓库后面「杨嘉凯之墓」，再顶住闻声赶来的清道夫。',
     tip:'挖掘关：跟着节奏提示点击，进度条走满。\n挖到一半会有车灯扫过来——准备好枪。',
     recap:'坑里躺着的是老温。九年前，杨嘉凯和陆老板拿老温的命，换了自己一场假死。九年的托付，成了个笑话。'},

    {no:'五幕',n:'棋子',d:'乌鸡与任为华的两头压榨',loc:'zhengjiao',run:d=>M.pressure(d),
     brief:'乌鸡拿旧事要挟，任为华把小队当一把趁手的刀。两头都在使劲，谁也不撒手。\n\n乌鸡让他们去分局「清场」，结果那是个套——门一关，枪口全抬起来了。\n想活着出去，就得硬顶到底。',
     cast:[['乌鸡','分局队长 · 胁迫者'],['任为华','富商 · 幕后雇主'],['刘鑫博','主角 · 你'],['朱子轩','外围接应']],
     obj:'在分局埋伏里坚守 45 秒，等朱子轩把车开到门口；随后替任为华押货并甩掉尾巴。',
     tip:'坚守段两边会不停补人，靠掩体、翻滚和手雷扛住。\n开车段 W/S 变道，撞 3 次算完。',
     recap:'他们活着出来了，也彻底明白自己的位置：在乌鸡和任为华眼里，小队不过是擦完就扔的抹布。'},

    {no:'终幕',n:'你的选择',d:'A · B · C',loc:'cliff',run:d=>M.finale(d),
     brief:'两条命令同时压到刘鑫博手机上。\n\n乌鸡：让范家轩从这座城市消失。\n任为华：让杨嘉凯把九年前的账连本带利还清。\n\n选哪条，都得亲手废掉一个兄弟。除非……你敢赌第三条。',
     cast:[['刘鑫博','主角 · 你'],['范家轩','要你动手 A'],['杨嘉凯','要你动手 B'],['朱子轩','第三条路'],['乌鸡','下达命令'],['任为华','下达命令']],
     obj:'在手机上做最后的选择：A 明智之举 / B 因果循环 / C 第三条路。',
     tip:'选择不可逆。C 线要连着打四波人，最后还得单挑任为华，建议先把家伙升满。',
     recap:''}
  ],
  start(i,roamX){
    this.cp=null; // 整章重开，清空阶段检查点
    // 主线门槛：进入本章前必须先完成对应支线（沿用现有支线解锁顺序）
    const gate=this.needSideFor(i);
    if(gate!=null){this.gatePanel(i,gate,roamX);return}
    this.mainNext=null;
    MENU.hide();HUD.hide();DLG.hideAll();PHONE.close();
    G.modal=false;G.slow=1;
    ach('welcome');
    this.roamReturn=typeof roamX==='number'&&ROAM.s?{x:roamX,s:ROAM.s}:null;
    G.state='story';this.cur=i;G.chapter=i;
    SV.d.cur=i;SV.d.char=SV.d.char||'jiaxuan';SV.save();
    const c=this.chapters[i];
    // 先看「任务简报」：前情提要 + 人物 + 目标 + 玩法提示，让玩家看得懂再开打
    this.brief(c,()=>BANNER.show(c.no,c.n,c.d,()=>c.run(win=>this.done(win))));
  },
  /* 主线门槛面板：支线未完成时拦截主线，并引导玩家去接这一票 */
  gatePanel(i,si,roamX){
    DLG.hideAll();HUD.hide();
    const c=this.side[si];
    this.mainNext=i;this.roamReturn=typeof roamX==='number'&&ROAM.s?{x:roamX,s:ROAM.s}:null;
    G.modal=true;
    document.querySelectorAll('#gatego').forEach(e=>e.remove());
    const d=el(`<div id="gatego" class="panel" style="width:min(560px,92vw);text-align:center;top:26%;transform:translate(-50%,0)">
      <div class="p-head"><div class="p-title" style="color:#d8c478;font-size:18px">需 先 完 成 支 线</div></div>
      <div class="p-body">
        <div style="font-size:11px;letter-spacing:3px;color:#9aa4ae;margin-bottom:10px">主线已锁定 · 完成此支线后自动继续</div>
        <div style="font-size:16px;color:#e9e4d6;letter-spacing:2px;margin-bottom:6px">${esc(c.no+' · '+c.n)}</div>
        <div style="font-size:13px;line-height:1.9;color:#c9c2b2">${esc(c.d)}</div>
        <div style="display:flex;gap:10px;margin-top:20px">
          <div class="btn" data-a="go" style="flex:1">去接这一票 <span style="opacity:.45">Enter</span></div>
          <div class="btn ghost" data-a="back" style="flex:1">返回 <span style="opacity:.45">Esc</span></div>
        </div>
      </div></div>`);
    $('#ui').appendChild(d);
    let closed=false;
    const close=go=>{if(closed)return;closed=true;G.modal=false;G.onKey=null;d.remove();
      if(go){AU.uiSelect();this.startSide(si,roamX)}
      else{AU.uiBack();this.mainNext=null;this.roamReturn=null;MENU.show()}};
    d.querySelector('[data-a=go]').onclick=()=>close(true);
    d.querySelector('[data-a=back]').onclick=()=>close(false);
    G.onKey=code=>{
      if(code==='Enter'||code==='Space'||code==='KeyE')close(true);
      if(code==='Escape'||code==='Backspace')close(false);
    };
  },
  /* 任务简报面板（也可从主菜单「剧情回顾」查看） */
  brief(c,cb){
    DLG.hideAll();
    document.querySelectorAll('#briefscr').forEach(e=>e.remove());
    G.modal=true;
    const sec=t=>`<div style="font-size:11px;letter-spacing:3px;color:#d8c478;margin:16px 0 6px">${t}</div>`;
    const cast=(c.cast||[]).map(([n,r])=>`<div style="font-size:12px;padding:5px 10px;border:1px solid rgba(255,255,255,.16);border-radius:4px;background:rgba(255,255,255,.04)"><b style="color:#e9e4d6">${esc(n)}</b><span style="opacity:.55;margin-left:6px">${esc(r)}</span></div>`).join('');
    const d=el(`<div id="briefscr" class="panel" style="width:min(760px,94vw);max-height:88vh;overflow:auto">
      <div class="p-head"><div class="p-title" style="font-size:17px">${c.side?'支线简报':'任务简报'} · ${esc(c.no+' · '+c.n)}</div></div>
      <div class="p-body">
        ${sec('前 情 提 要')}
        <div style="font-size:13px;line-height:1.9;color:#c9c2b2">${esc(c.brief||c.d).replace(/\n/g,'<br>')}</div>
        ${sec('关 键 人 物')}
        <div style="display:flex;flex-wrap:wrap;gap:8px">${cast}</div>
        ${sec('本 章 目 标')}
        <div style="font-size:13px;line-height:1.8;color:#e9e4d6;border-left:3px solid #d8c478;padding-left:10px">${c.obj||''}</div>
        ${sec('玩 法 提 示')}
        <div style="font-size:12px;line-height:1.8;color:#9aa4ae">${(c.tip||'').replace(/\n/g,'<br>')}</div>
        <div style="display:flex;gap:10px;margin-top:18px">
          <div class="btn" data-a="go" style="flex:1">开始任务 <span style="opacity:.45">Enter</span></div>
          <div class="btn ghost" data-a="menu" style="flex:1">返回菜单 <span style="opacity:.45">Esc</span></div>
        </div>
        <div style="margin-top:10px;font-size:11px;color:#6f7885">任务中按 Esc 可暂停；失败后可从本章检查点直接重开。</div>
      </div></div>`);
    $('#ui').appendChild(d);
    let closed=false;
    const close=go=>{if(closed)return;closed=true;G.modal=false;G.onKey=null;d.remove();if(go)cb&&cb();else{this.mainNext=null;MENU.show()}};
    d.querySelector('[data-a=go]').onclick=()=>{AU.uiSelect();close(true)};
    d.querySelector('[data-a=menu]').onclick=()=>{AU.uiBack();close(false)};
    G.onKey=code=>{
      if(code==='Enter'||code==='Space'||code==='KeyE'){AU.uiSelect();close(true)}
      if(code==='Escape'||code==='Backspace'){AU.uiBack();close(false)}
    };
  },
  /* 从街头进入的章节：保留原世界， recap 后回到原位置，而不是强制下一章 */
  returnToRoam(ret,completed){
    this.roamReturn=null;G.modal=false;G.onKey=null;DLG.hideAll();HUD.hide();
    if(ret&&ret.s&&ROAM.s===ret.s){
      const s=ret.s;s.p.x=ret.x;s.p.y=0;s.p.vy=0;s.p.onG=true;s.p.hp=Math.max(65,s.p.hp||100);
      s.fade=1;s.wipe='iris';s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[];
      ROAM.resume(s);HUD.prompt(completed?'章节完成 · 已回到街头，可继续探索或前往下一处任务点':'已返回街头 · 可整备后再次进入章节');
      setTimeout(()=>HUD.clearPrompt(),3200);
    }else ROAM.start(ret?ret.x:undefined);
  },
  done(res){
    const win=typeof res==='boolean'?res:res&&res.win;
    if(!win){
      G.slow=1;G.mode=null;
      // 死亡：死亡画面已展示，直接重开本章
      if(res&&res.death){const cur=this.cur,rx=this.roamReturn&&this.roamReturn.x;
        setTimeout(()=>STORY.start(cur,rx),300);return}
      // 任务失败（非死亡）：单层失败界面，支持从检查点续玩（不必重打前面的战斗）
      missionEnd(false,null,{
        hasCp:!!this.cp,
        retry:()=>{const f=this.cp;this.cp=null;
          if(f)f();else STORY.start(this.cur,this.roamReturn&&this.roamReturn.x)},
        menu:()=>{this.cp=null;this.roamReturn=null;MENU.show()},
        roam:()=>{const r=this.roamReturn;this.cp=null;this.roamReturn=null;
          if(r)this.returnToRoam(r,false);else ROAM.start(G.lastCaught?1430:9360)}
      });
      return;
    }
    this.cp=null; // 本章成功，清检查点
    if(this.roamReturn&&this.cur<this.chapters.length-1){
      const ret=this.roamReturn,cur=this.chapters[this.cur];
      missionEnd(true,()=>{
        SV.d.unlocked=Math.max(SV.d.unlocked,this.cur+1);SV.save();
        if(SV.d.unlocked>=this.chapters.length)ach('allclear');
        const sc=[{say:['','—— 本章结束 ——'],dur:1.4}];
        if(cur.recap)sc.push({say:['',cur.recap],dur:5.2});
        sc.push({say:['','—— 回到圣洛 · 下一章已可在街头触发 ——'],dur:2});
        CUT.run(sc,()=>{if(ret.s)ROAM.draw(ret.s);else MAP.draw()},()=>this.returnToRoam(ret,true));
      });
      return;
    }
    this.roamReturn=null;
    missionEnd(true,()=>{
      SV.d.unlocked=Math.max(SV.d.unlocked,this.cur+1);SV.save();
      // 全章节解锁闭环
      if(SV.d.unlocked>=this.chapters.length)ach('allclear');
      const cur=this.chapters[this.cur];
      if(this.cur+1<this.chapters.length){
        const nx=this.chapters[this.cur+1];
        const sc=[];
        if(cur.recap){
          sc.push({say:['','—— 本章结束 ——'],dur:1.4});
          sc.push({say:['',cur.recap],dur:5.2});
        }
        sc.push({say:['','—— 故事继续 ——'],dur:1.4});
        sc.push({say:['',nx.no+' · '+nx.n],dur:1.8});
        CUT.run(sc,
          c=>{SCENES.draw(SCENES.byChapter(Math.min(this.cur+1,9)))},
          ()=>STORY.start(this.cur+1));
      }
    });
  },
  /* 对话选择 */
  askChoice(q,opts){
    return new Promise(res=>{
      document.querySelectorAll('.panel.choice').forEach(n=>n.remove());
      G.modal=true;
      const d=el(`<div class="panel choice" style="width:min(560px,90vw)"><div class="p-head"><div class="p-title" style="font-size:16px">${esc(q)}</div></div><div class="p-body"><div class="menu-list">${opts.map((o,i)=>`<div class="btn" data-i="${i}"><b style="opacity:.6;margin-right:8px">${i+1}</b>${esc(o)}</div>`).join('')}</div><div style="margin-top:10px;font-size:12px;color:#8a94a6">↑↓ 选择 · 数字键快选 · 回车确认</div></div></div>`);
      $('#ui').appendChild(d);
      let sel=0;const bs=[...d.querySelectorAll('.btn')];
      const paint=()=>bs.forEach((b,i)=>b.classList.toggle('sel',i===sel));
      paint();
      const finish=i=>{G.modal=false;G.onKey=null;d.remove();res(i)};
      const ok=i=>{AU.uiSelect();finish(i)};
      bs.forEach((b,i)=>{b.onclick=()=>ok(i);b.onmouseenter=()=>{sel=i;paint()}});
      G.onKey=code=>{
        const n=opts.length;
        if(code==='ArrowUp'||code==='KeyW'){sel=(sel+n-1)%n;paint();AU.ui()}
        if(code==='ArrowDown'||code==='KeyS'){sel=(sel+1)%n;paint();AU.ui()}
        if(code==='Digit1'||code==='Digit2'||code==='Digit3'){const i=+code.slice(-1)-1;if(i<n)ok(i)}
        if(code==='Enter'||code==='Space'||code==='KeyE')ok(sel);
      };
    });
  }
};

/* ---------- 场景绘制工具 ---------- */
function roomBG(c1='#1a1a17',c2='#141412'){
  return (c,a)=>{c.fillStyle=c1;c.fillRect(a.x,a.y,a.w,a.h);
    c.strokeStyle='rgba(255,255,255,.04)';
    for(let gx=a.x;gx<a.x+a.w;gx+=64){c.beginPath();c.moveTo(gx,a.y);c.lineTo(gx,a.y+a.h);c.stroke()}
    for(let gy=a.y;gy<a.y+a.h;gy+=64){c.beginPath();c.moveTo(a.x,gy);c.lineTo(a.x+a.w,gy);c.stroke()}};
}
function tables(a,rows,cols){ // 生成桌椅墙
  const ws=[];const gw=a.w/cols,gh=a.h/rows;
  for(let r=0;r<rows;r++)for(let cl=0;cl<cols;cl++){
    if(Math.random()<.75)ws.push({x:a.x+gw*cl+gw*.25,y:a.y+gh*r+gh*.3,w:gw*.5,h:gh*.34})}
  return ws;
}

/* ---------- 结局场景（雨/夕阳） ---------- */
function rainScene(bodyChar,bloodC,dur,onEnd){
  G.state='cut';
  const rain=[];for(let i=0;i<160;i++)rain.push({x:rand(0,W()),y:rand(-H(),0),v:rand(500,900)});
  AU.music('g2b',false,.75);
  const t0=performance.now();let creditsOn=false;
  const g2b=[
    {t:1,en:'Everything we had is fading',cn:'我们曾经拥有的一切 正在褪色'},
    {t:6.5,en:'Colors turn from green to blue',cn:'色彩由翠绿 褪成湛蓝'},
    {t:13,en:"I'm still standing in the rain",cn:'我仍独自站在雨里'},
    {t:19,en:'If I could take it back, I would',cn:'若能重来 我愿挽回一切'},
    {t:25,en:"But the story's written through",cn:'但故事早已写完'},
    {t:31,en:'Green to blue, me and you',cn:'由绿转蓝 你我之间'},
    {t:38,en:'Goodbye…',cn:'再见了……'}
  ];
  LYRIC.start(g2b);
  fadeFromBlack(1200);
  G.mode={update:dt=>{
    const t=(performance.now()-t0)/1000;
    for(const r of rain){r.y+=r.v*dt;r.x-=r.v*dt*.2;if(r.y>H()){r.y=rand(-60,0);r.x=rand(0,W()+200)}}
    if(t>5&&!creditsOn){creditsOn=true;
      CREDITS.start([
        {big:bodyChar==='jiaxuan'?'明智之举':'因果循环'},
        {line:'—— 天生杀手 · 结局 ——'},
        ...CREDITS_TEAM,
        {big:'谢 幕'},
        {line:'有些人走了，就再也回不来。'},
        {line:'圣洛照旧喧闹，只是少了一个人。'},
        {line:'那晚的雨，下了整整九年。'},
        {line:'有人替他把账结了，有人替他把路走完。'},
        {line:'献给每一个在雨夜里撑过的人。'},
        {big:'天生杀手'},
        {line:'感谢游玩 · BORN TO BE'}
      ],['rainCity','neonStreet','rooftop','ocean'],()=>{G.mode=null;LYRIC.stop();onEnd&&onEnd()});}
  },draw:()=>{
    const w=W(),h=H(),t=(performance.now()-t0)/1000;
    const cam=1.015+Math.sin(t*.12)*.008;
    ctx.save();
    ctx.translate(w/2,h*.6);ctx.scale(cam,cam);ctx.translate(-w/2,-h*.6);
    // 字幕期间使用多背景轮播（GTA5 式），前 5 秒保留雨夜叙事
    if(creditsOn){CREDITS.drawBg(ctx,w,h,t)}
    else{
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#070b12');sky.addColorStop(.55,'#0d141d');sky.addColorStop(1,'#06080b');
      ctx.fillStyle=sky;ctx.fillRect(-40,-40,w+80,h+80);
      ctx.fillStyle='#0a0f16';
      for(let i=0;i<14;i++){
        const bw=w/14,bx=i*bw,bh=h*(.08+((i*37)%5)*.03);
        ctx.fillRect(bx,h*.62-bh,bw+1,bh);
      }
      for(let i=0;i<70;i++){
        const bx=(i*97)%w,by=h*.46+((i*41)%(h*.15));
        ctx.fillStyle=i%4?'rgba(255,190,110,.28)':'rgba(130,190,255,.25)';
        ctx.fillRect(bx,by,2,2);
      }
      ctx.fillStyle='#0b1119';ctx.fillRect(-40,h*.62,w+80,h*.4);
      ctx.fillStyle='rgba(255,140,180,.05)';ctx.fillRect(-40,h*.62,w+80,h*.4);
      const sheen=ctx.createLinearGradient(0,h*.7,0,h);
      sheen.addColorStop(0,'rgba(150,190,230,.08)');sheen.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=sheen;ctx.fillRect(-40,h*.7,w+80,h*.3);
    }
    // 血泊（卡通蓝血）+ 雨点涟漪
    const br=Math.min(t*14,110);
    ctx.fillStyle=bloodC+'55';ctx.beginPath();ctx.ellipse(w/2,h*.7,br,br*.28,0,0,7);ctx.fill();
    ctx.fillStyle=bloodC+'88';ctx.beginPath();ctx.ellipse(w/2,h*.7,br*.7,br*.2,0,0,7);ctx.fill();
    for(let i=0;i<5;i++){
      const q=((t*.8+i*.21)%1);
      ctx.strokeStyle=`rgba(190,215,240,${(1-q)*.25})`;
      ctx.beginPath();ctx.ellipse(w/2+((i%3)-1)*40,h*.7+((i%2)-.5)*12,6+q*30,2+q*8,0,0,7);ctx.stroke();
    }
    // 倒下的人：冷色边光把轮廓从雨幕里拉出来
    const c=CH[bodyChar];
    drawActor(w/2,h*.68,{c:c.c,c2:c.c2,dead:true,deadDir:1});
    const rim=ctx.createLinearGradient(w/2-80,0,w/2+80,0);
    rim.addColorStop(0,'rgba(120,170,220,0)');rim.addColorStop(.5,'rgba(120,170,220,.10)');rim.addColorStop(1,'rgba(120,170,220,0)');
    ctx.fillStyle=rim;ctx.fillRect(w/2-90,h*.55,180,h*.2);
    // 雨：近景粗、远景细
    ctx.lineCap='round';
    for(const r of rain){
      const near=r.v>760;
      ctx.strokeStyle=near?'rgba(190,215,240,.34)':'rgba(170,200,230,.20)';
      ctx.lineWidth=near?1.8:1.1;
      ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x-3.5,r.y+(near?22:15));ctx.stroke();
    }
    // 闪电分叉 + 曝光
    const cyc=(t+1.3)%5.6;
    if(cyc<.16){
      const a=.42*(1-cyc/.16);
      ctx.fillStyle=`rgba(220,235,255,${a*.45})`;ctx.fillRect(-40,-40,w+80,h+80);
      ctx.strokeStyle=`rgba(235,245,255,${a})`;ctx.lineWidth=2.2;
      let lx=w*.7,ly=0;ctx.beginPath();ctx.moveTo(lx,ly);
      for(let i=0;i<6;i++){lx+=rand(-28,16);ly+=h*.07;ctx.lineTo(lx,ly)}
      ctx.stroke();
      ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(lx-24,ly-h*.12);ctx.lineTo(lx-58,ly-h*.06);ctx.lineTo(lx-82,ly+h*.01);ctx.stroke();
    }
    ctx.restore();
    // 电影调色 / 暗角 / 颗粒 / 黑边
    ENDFILM.grade(ctx,w,h,'storm');
    ENDFILM.vignette(ctx,w,h);
    ENDFILM.grain(ctx,w,h,t);
    ENDFILM.bars(ctx,w,h);
    // 开头淡入、结尾淡出，接前后过场不再硬切
    const fin=clamp(t/1.1,0,1),fout=clamp((dur-t)/1.3,0,1);
    const fade=1-Math.min(fin,fout);
    if(fade>0){ctx.fillStyle=`rgba(0,0,0,${fade})`;ctx.fillRect(0,0,w,h)}
    if(t<5){
      ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='12px sans-serif';ctx.textAlign='center';
      ctx.fillText('……',w/2,h*.4);
    }
  },onKey:()=>{}};
}

/* ============================================================
   任务实现
============================================================ */
const M={
/* 序章：老仓库那一夜 */
canteen(done){
  const intro=[
    {trans:'dip'},
    {scene:'warehouse'},
    {shot:'wide'},
    {say:['','九年前 · 圣洛老仓库 · 凌晨两点'],dur:2.2},
    {say:['','那会儿范家轩、杨嘉凯和老温，穷得三人合抽一根烟。'],dur:3.4},
    {say:['','今晚的活儿不复杂：撬开仓库，搬六箱私酒，出门右转就是伪人。'],dur:4},
    {enter:'jiaxuan',x:.3,act:'walk'},
    {enter:'jiakai',x:.68,act:'walk'},
    {shot:'two'},
    {say:['jiaxuan','都听着——搬箱子，走人。看门的废话，直接干。'],act:'point'},
    {move:'jiakai',x:.6},
    {shot:'close'},
    {say:['jiakai','废话？老子一个字都懒得跟他们逼逼。'],act:'gesture'},
    {say:['jiaxuan','信你个鬼。我把话撂这——谁先开枪，谁自己扛。'],act:'point'},
    {enter:'laoweng',x:.85},
    {shot:'wide'},
    {say:['laoweng','……别扯了。巷口那辆面包车，蹲十五分钟没熄火——不对劲。'],name:'老温',act:'lean'},
    {move:'jiaxuan',x:.42},
    {shot:'ots'},
    {say:['jiaxuan','条子？'],act:'point'},
    {say:['laoweng','比条子还难缠。是保安，还是收过黑钱的那种。'],name:'老温',act:'gesture'},
    {say:['jiakai','那敢情好，干完顺手把他们的钱也卷了。'],act:'gesture'},
    {shake:3},
    {say:['jiaxuan','闭嘴，干活。老温，门口给我把住。'],act:'point'},
    {burst:1},
    {shake:5},
    {trans:'cut'},
    {wait:.4}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    const walls=tables({x:0,y:0,w:1500,h:950},3,5);
    SHOOT.start({
      px:120,py:820,char:'jiaxuan',
      arena:{x:0,y:0,w:1500,h:950},walls,
      obj:'搬走私酒 <b>0/6</b> · 放倒仓库保安',
      killN:18,needPk:6,
      intro:['laoweng','门口有动静——保安来了！比说好的多一倍！'],
      bg:roomBG('#241a16','#1a1310'),
      pickups:[{x:1350,y:120,type:'yogurt'},{x:1350,y:820,type:'yogurt'},{x:750,y:480,type:'yogurt'},{x:200,y:120,type:'yogurt'},{x:200,y:820,type:'yogurt'},{x:1420,y:470,type:'yogurt'}],
      enemies:[
        {x:1300,y:300,type:'rusher'},{x:1300,y:650,type:'dasher'},{x:750,y:150,type:'shotgun'},
        {x:750,y:800,type:'thrower'},{x:400,y:480,type:'rusher'},{x:1000,y:480,hp:34,type:'grenadier'},
        {x:900,y:650,type:'dasher'},{x:600,y:250,type:'thrower'},{x:1200,y:480,type:'shotgun'},
        {x:850,y:200,type:'sniper'},{x:550,y:680,type:'shielded'},{x:1050,y:320,type:'berserker'},
        {x:1250,y:120,type:'rusher'},{x:1250,y:850,type:'dasher'},{x:350,y:180,type:'shotgun'},
        {x:980,y:760,type:'grenadier'},{x:450,y:760,type:'shielded'},
        {x:1380,y:470,hp:300,boss:true,name:'保安队长',c:'#e0503c',c2:'#8a1e1e',dmg:10,spd:86,shootR:470}
      ],
      onKill:(s,e)=>{
        if(s.kills===3&&!s.bt){s.bt=true;G.slow=.2;AU.heart();
          DLG.say('jiaxuan','（怎么……整个世界都慢下来了？）',{dur:2000});
          setTimeout(()=>{G.slow=1;DLG.say('jiaxuan','杨嘉凯？！杨嘉凯你他妈给我站起来！！',{dur:2200})},2400)}
        HUD.obj(`搬走私酒 <b>${s.collected}/6</b> · 放倒 ${s.kills}/${s.need}`)},
      onPick:s=>HUD.obj(`搬走私酒 <b>${s.collected}/6</b> · 放倒 ${s.kills}/${s.need}`)
    },r=>{
      if(!r.win){done(false);return}
      // 子弹时间过场：杨嘉凯倒下，老温被带走
      const sc=[
        {trans:'dip'},
        {slow:3},
        {enter:'jiakai',x:.55,act:'fall'},
        {shot:'close'},
        {shake:7},
        {flash:.4},
        {say:['jiakai','范家轩……剩下那箱酒……替我喝了……别糟蹋了……'],dur:3.2,act:'lie'},
        {enter:'jiaxuan',x:.2,act:'run'},
        {move:'jiaxuan',x:.42},
        {shot:'two'},
        {say:['jiaxuan','放你妈的屁！老子拖也要把你拖出去！'],act:'rear',urgent:true},
        {shake:9},
        {enter:'laoweng',x:.8,act:'gesture'},
        {say:['laoweng','他们从后门包过来了！范家轩，快他妈走！！'],name:'老温',act:'point',yell:true},
        {exit:'laoweng'},
        {shot:'wide'},
        {wait:.5},
        {shake:6},
        {say:['jiaxuan','老温！杨嘉凯！——操，都他妈给我等着！'],dur:2.8,act:'rear'},
        {exit:'jiakai'},
        {trans:'dip'},
        {say:['','那一夜乱成一锅粥。范家轩一个人翻墙跑了。'],dur:2.8},
        {say:['','道上都说，杨嘉凯挨了三枪，尸体被拉去了河堤。'],dur:3},
        {say:['','而范家轩那块银怀表，也在混乱中被人扒走，锁进了地下保险库。'],dur:3.6}
      ];
      CUT.run(sc,c=>{
        const w=W(),h=H();
        ctx.fillStyle='#120d0a';ctx.fillRect(0,0,w,h);
        // 子弹时间暗角
        const vg=ctx.createRadialGradient(w/2,h/2,100,w/2,h/2,h*.8);
        vg.addColorStop(0,'rgba(60,20,20,.2)');vg.addColorStop(1,'rgba(0,0,0,.9)');
        ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
        // 倒下的杨嘉凯
        drawActor(w*.55,h*.55,{c:'#ffb347',c2:'#c47a1e',dead:true,deadDir:1});
        ctx.fillStyle='rgba(192,48,40,.4)';ctx.beginPath();ctx.ellipse(w*.55,h*.57,60,16,0,0,7);ctx.fill();
        // 老温被两个黑影带走
        const px=w*.8+Math.sin(performance.now()/600)*6;
        drawActor(px,h*.4,{c:'#8a94a6',c2:'#555',hostage:true});
        drawActor(px-40,h*.4,{c:'#1a1a1a',c2:'#000',gun:true,face:Math.PI});
        drawActor(px+40,h*.4,{c:'#1a1a1a',c2:'#000',gun:true,face:Math.PI});
        // 范家轩远处
        drawActor(w*.18,h*.7,{c:'#4aa3ff',c2:'#2b6cb8',face:0});
        ctx.fillStyle='rgba(255,71,71,.06)';ctx.fillRect(0,0,w,h);
      },()=>{
        // 横版追逃：保安从身后追来
        DLG.say('jiaxuan','（喘）别回头……就当这帮孙子不存在！',{dur:2200});
        DLG.say('laoweng','范家轩！后门我替你顶住！快滚！！',{name:'老温',dur:2600,color:'#8a94a6'});
        setTimeout(()=>CHASE.start({obj:'从老仓库杀出去',pursuers:3,gap:300,char:'jiaxuan',indoor:true},r2=>done(r2.win)),2800);
      });
    });
  });
},
/* 一幕上：地下酒坊 ×3 */
yogurt(done){
  const intro=[
    {trans:'fade'},
    {scene:'warehouse'},
    {shot:'wide'},
    {say:['','九年后 · 范家轩修车行 · 地下一层'],dur:2},
    {say:['','这九年，范家轩换了个名字，也换了张脸——现在是个灌私酒的。'],dur:3.8},
    {say:['','他每天都会从地下保险库门口经过，可九年没敢往那扇门里看一眼。'],dur:3.8},
    {enter:'jiaxuan',x:.3,act:'walk'},
    {move:'jiaxuan',x:.4},
    {shot:'medium'},
    {say:['jiaxuan','九年了。别人在外头抢地盘，老子窝在这地沟里兑酒。'],act:'lean'},
    {move:'jiaxuan',x:.55},
    {shot:'ots'},
    {say:['jiaxuan','那块表还压在里头……总有一天，老子亲手把它抠出来。'],act:'point'},
    {shot:'close'},
    {say:['jiaxuan','（拧开一瓶，抿了一口）敬死人。'],act:'gesture'},
    {burst:1},
    {shake:4},
    {trans:'cut'},
    {wait:.3}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    const runLv=lv=>{
      if(lv>3){ach('yogurt');done(true);return}
      DLG.say('jiaxuan','第 '+lv+' 批。手别抖，这批能换钱。',{dur:1700});
      setTimeout(()=>CRAFT.start({obj:`私酒灌装 · 第 ${lv}/3 批`,level:lv},r=>{
        if(!r.win){done(false);return}
        if(lv===2){
          // 条子突入（两波）
          DLG.say('xuncha','开门！搜查！有人举报你们在这私自灌酒！',{name:'条子',dur:2200,color:'#ff4747'});
          setTimeout(()=>{
            SHOOT.start({px:200,py:300,char:'jiaxuan',arena:{x:0,y:0,w:900,h:560},
              obj:'顶住第一波条子！',killN:8,bg:roomBG('#16211c','#101814'),
              enemies:[{x:700,y:150,type:'dasher',c:'#2b2b2b'},{x:700,y:300,type:'rusher',c:'#2b2b2b'},{x:700,y:450,type:'shotgun',c:'#2b2b2b'},{x:500,y:200,type:'thrower',c:'#2b2b2b'},{x:820,y:250,type:'rusher',c:'#2b2b2b'},{x:600,y:380,type:'sniper',c:'#2b2b2b'},{x:760,y:120,type:'berserker',c:'#2b2b2b'},
                {x:820,y:300,hp:250,boss:true,name:'带队队长',c:'#ff4747',c2:'#8a1e1e',dmg:9,spd:85,shootR:420}]
            },r2=>{if(!r2.win){done(false);return}
              DLG.say('jiaxuan','就这点人？你们分局是死光了吗？',{dur:1800});
              DLG.say('xuncha','增援到了！今天就把你这地沟给填平！',{name:'条子',dur:2000,color:'#ff4747'});
              setTimeout(()=>{
                SHOOT.start({px:180,py:320,char:'jiaxuan',arena:{x:0,y:0,w:900,h:560},
                  obj:'顶住增援！',killN:9,bg:roomBG('#1c1418','#120c0e'),
                  enemies:[{x:760,y:120,type:'dasher',c:'#30303a'},{x:760,y:300,type:'grenadier',c:'#30303a'},{x:760,y:480,type:'shotgun',c:'#30303a'},{x:560,y:160,type:'sniper',c:'#30303a'},{x:560,y:440,type:'shielded',c:'#30303a'},{x:840,y:220,type:'rusher',c:'#30303a'},{x:840,y:380,type:'thrower',c:'#30303a'},{x:640,y:300,type:'berserker',c:'#30303a'},
                    {x:860,y:300,hp:320,boss:true,name:'增援指挥官',c:'#ff6a5c',c2:'#8a2020',dmg:11,spd:90,shootR:460}]
                },r3=>{if(r3.win){DLG.say('jiaxuan','……灌个酒也算犯法？这操蛋的城。',{dur:2000});setTimeout(()=>runLv(3),2200)}else done(false)});
              },2000);
            });
          },2300);
        }else setTimeout(()=>runLv(lv+1),600);
      }),1700);
    };
    runLv(1);
  });
},
/* 一幕下：收债（收烂账×4 + 结识杨嘉凯） */
homework(done){
  const intro=[
    {trans:'dip'},
    {shot:'high'},
    {say:['','同一时间 · 李春雷典当行'],dur:1.8},
    {say:['','刘鑫博在这儿打杂，正经事一样不干，收烂账倒是把好手。'],dur:3.8},
    {say:['','他还不知道，自己正被另一条线上的旧账一点点拖进去。'],dur:3.6},
    {enter:'lichun',x:.65,act:'walk'},
    {enter:'xinbo',x:.28,act:'walk'},
    {shot:'two'},
    {say:['lichun','刘鑫博，东街那四家又赖账。去，一家一家给我砸开。'],name:'李春雷',act:'point'},
    {say:['lichun','记着，钱要不回来，你也别回来吃这口饭了。'],name:'李春雷',act:'lean'},
    {move:'xinbo',x:.36},
    {shot:'close'},
    {say:['xinbo','……行吧。反正我这条贱命也值不了几个子儿。'],dur:2,act:'listen'},
    {say:['lichun','值。你欠老子的，比他们几个加起来还多。'],name:'李春雷',act:'gesture'},
    {exit:'xinbo'},
    {trans:'fade'},
    {wait:.4}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    const runRound=n=>{
      if(n>4){meetJk();return}
      SHOOT.start({
        px:120,py:480,char:'xinbo',arena:{x:0,y:0,w:1100,h:640},
        walls:tables({x:60,y:60,w:980,h:520},2,4),
        obj:`第 ${n}/4 笔烂账 · 把钱拿回来`,
        killN:n>=3?10:9,needPk:1,bg:roomBG('#1c1f26','#15171c'),
        intro:['xinbo',n===1?'欠债还钱，天经地义。别逼我动手。':'又是你们几个？李春雷的面子，今天不好使了。'],
        pickups:[{x:950,y:320,type:'hw'}],
        enemies:[{x:600,y:160,type:'dasher',c:'#8a94a6'},{x:800,y:480,type:'rusher',c:'#8a94a6'},{x:950,y:200,type:'thrower',c:'#c58bff'},{x:700,y:380,type:'shotgun',c:'#8a94a6'},{x:1050,y:420,type:'rusher',c:'#8a94a6'},{x:880,y:120,type:'sniper',c:'#8a94a6'},{x:520,y:300,type:'shielded',c:'#8a94a6'},{x:420,y:520,type:'dasher',c:'#8a94a6'},{x:980,y:560,type:'grenadier',c:'#c58bff'},
          ...(n>=3?[{x:1050,y:320,hp:n===4?300:260,boss:true,name:n===4?'东街角头':'赖账老油条',c:'#d8c478',c2:'#8a7a3a',dmg:10,spd:84,shootR:450}]:[])],
        onPick:s=>HUD.obj(`钱到手！放倒 ${s.kills}/${s.need}`)
      },r=>{if(!r.win){done(false);return}else setTimeout(()=>runRound(n+1),500)});
    };
    const meetJk=()=>{
      DLG.say('lichun','还剩最后一笔，压在杨嘉凯那儿，拖半个月了。开车去，别给老子丢人。',{name:'李春雷',dur:2600});
      setTimeout(()=>{
        RACE.start({obj:'去杨嘉凯的窝收最后一笔',goal:2400,speed:450,chase:true,
          lines:[{at:500,who:'xinbo',text:'杨嘉凯……这名字怎么有点扎耳朵。'},
                 {at:1300,who:'xinbo',text:'后面那辆黑轿车，从典当行就跟着我了。'},
                 {at:2000,who:'xinbo',text:'行啊，想玩？那就陪你们玩到底。'}]
        },r=>{
          if(!r.win){done(false);return}
          CUT.run([
            {say:['xinbo','（后视镜里那辆黑轿车没了……谁他妈在盯老子？）'],dur:3.4},
            {enter:'xinbo',x:.3},
            {say:['xinbo','开门。李春雷典当行的，账该结了。']},
            {enter:'jiakai',x:.7},
            {say:['jiakai','……进来再说。杵门口跟两条狗似的。'],dur:2.4}
          ],c=>{MAP.drawBackdrop()},async()=>{
            const pick=await STORY.askChoice('杨嘉凯眯着眼打量你：「你这张脸，老子好像在哪儿见过。」你怎么接？',[
              '「东街跑腿的，脸熟有啥稀奇。」',
              '「见过？我这种人一抓一大把。」',
              '「少套近乎，先把钱掏出来。」'
            ]);
            if(pick===2){
              DLG.say('jiakai','……行，有种。这门你这辈子别想再踏进来。',{dur:2800});
              AU.fail();setTimeout(()=>done(false),2900);return;
            }
            CUT.run([
              {say:['jiakai',pick===0?'哈哈，东街……好地方。坐，喝一杯。':'你小子嘴挺硬啊。行，坐下说。']},
              {say:['xinbo','（屋子收拾得挺干净，可空气里全是枪油味儿。）']},
              {move:'jiakai',x:.6},
              {say:['jiakai','钱我认。……对了，想不想干票大的？']},
              {say:['xinbo','多大？']},
              {burst:1},
              {say:['jiakai','大到你这辈子都不用再给人收烂账。留个号，以后叫我杨嘉凯。'],dur:3}
            ],c=>{MAP.drawBackdrop()},()=>{ach('homework');done(true)});
          });
        });
      },2600);
    };
    runRound(1);
  });
},
/* 一幕终：暗号 · 首次进地下保险库 */
heist1(done){
  const intro=[
    {trans:'dip'},
    {shot:'low'},
    {say:['','杨嘉凯手头缺钱，缺得能把人逼疯。他找上了朱子轩。'],dur:3.2},
    {say:['','朱子轩的方案干净利落：地下保险库，四箱限量威士忌。'],dur:3.8},
    {enter:'jiakai',x:.3,act:'walk'},
    {say:['jiakai','朱子轩，是我。别装死，老子知道你在听。'],dur:2.4,act:'lean'},
    {enter:'zhu',x:.7,act:'walk'},
    {shot:'two'},
    {say:['zhu','哟，杨嘉凯。上次欠我的还没还，又来借命了？'],name:'朱子轩',act:'gesture'},
    {say:['jiakai','这次是买卖，不是借。'],act:'point'},
    {say:['zhu','地下保险库。四箱限量威士忌，黑市翻三倍。分我四成。'],name:'朱子轩',act:'point'},
    {say:['jiakai','两成。'],act:'gesture'},
    {say:['zhu','三成半，再加你欠的那笔，一笔勾销。'],name:'朱子轩'},
    {say:['jiakai','成交。……再叫个帮手。'],act:'lean'},
    {enter:'xinbo',x:.5,act:'walk'},
    {shot:'wide'},
    {say:['jiakai','刘鑫博，一起走。三个人才转得开。']},
    {move:'xinbo',x:.55},
    {shot:'close'},
    {say:['xinbo','……我连分几成都没谈，就被你们拉入伙了？'],dur:2.4,act:'gesture'},
    {say:['zhu','分你条命。命可比钱贵。'],name:'朱子轩',act:'gesture'},
    {burst:1},
    {shake:5},
    {trans:'cut'},
    {wait:.3}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    SHOOT.start({
      px:100,py:520,char:'jiakai',arena:{x:0,y:0,w:1400,h:800},
      walls:[{x:350,y:100,w:60,h:500},{x:650,y:200,w:60,h:500},{x:950,y:100,w:60,h:500}],
      obj:'搬走限量威士忌 <b>0/4</b> · 放倒安保',
      killN:16,needPk:4,bg:roomBG('#211d14','#17140e'),
      intro:['jiakai','速战速决，搬完就走！谁敢拦，谁自己躺下！'],
      pickups:[{x:1250,y:140,type:'milk'},{x:1250,y:400,type:'milk'},{x:1250,y:660,type:'milk'},{x:1330,y:270,type:'milk'}],
      enemies:[{x:1200,y:200,type:'shotgun'},{x:1200,y:600,type:'dasher'},{x:800,y:400,type:'rusher'},{x:500,y:640,type:'thrower'},{x:900,y:150,type:'grenadier'},{x:650,y:600,type:'dasher'},{x:1050,y:300,type:'rusher'},{x:450,y:250,type:'thrower'},{x:1100,y:420,type:'sniper'},{x:720,y:200,type:'shielded'},{x:980,y:520,type:'berserker'},{x:560,y:120,type:'rusher'},{x:1160,y:120,type:'dasher'},{x:1320,y:600,type:'shotgun'},{x:520,y:460,type:'shielded'},
        {x:1150,y:420,hp:320,boss:true,name:'安保主管',c:'#d8c478',c2:'#8a7a3a',dmg:10,spd:82,shootR:460}]
    },r=>{
      if(!r.win){done(false);return}
      // 警报响起 → 带着货逃跑
      CUT.run([
        {trans:'fade'},
        {shake:6},
        {say:['jiakai','酒到手——等等，什么动静？警报？！'],dur:2.4,act:'rear'},
        {say:['xinbo','整栋楼的安保都下来了！你他妈搬的是酒还是炸弹？'],dur:2.8,act:'rear'},
        {say:['zhu','闭嘴快跑！后门走，我断后！'],name:'朱子轩',dur:2.4,act:'point'}
      ],c=>{MAP.drawBackdrop()},()=>{
        CHASE.start({obj:'带着威士忌冲出保险库',pursuers:4,gap:280,char:'jiakai',indoor:true},r2=>{
          if(!r2.win){done(false);return}
          CUT.run([
            {trans:'fade'},
            {shot:'wide'},
            {say:['','买卖成了，整条街都在传。'],dur:2.2},
            {enter:'jiakai',x:.5,act:'walk'},
            {shot:'close'},
            {shake:5},
            {say:['jiakai','（抢过广播喇叭）喂——全城都给我听着：你连亲兄弟都能忘，那怎么不把那晚的事也一起忘了？'],dur:4.4,act:'point'},
            {exit:'jiakai'},
            {trans:'dip'},
            {shot:'wide'},
            {say:['','与此同时 · 范家轩修车行'],dur:2.2},
            {enter:'jiaxuan',x:.5,act:'walk'},
            {shot:'close'},
            {say:['jiaxuan','（手里的酒瓶砸在地上）'],act:'fall'},
            {shake:7},
            {burst:1},
            {say:['jiaxuan','这话……这世上，只有一个人敢这么跟我说。'],act:'rear'},
            {say:['jiaxuan','杨嘉凯……你他妈居然还没死？！'],dur:2.8,urgent:true}
          ],c=>{MAP.drawBackdrop()},()=>{ach('code');done(true)});
        });
      });
    });
  });
},
/* 二幕：盯梢 */
sneakRun(done){
  const intro=[
    {trans:'fade'},
    {shot:'wide'},
    {say:['','重逢之后，小队算是成型了。可警局分局的乌鸡已经把他们圈进了本子。'],dur:3.8},
    {say:['','今晚篮球场有场野球，人多眼杂——正好也是乌鸡最爱的收网时候。'],dur:3.8},
    {enter:'xinbo',x:.32,act:'walk'},
    {enter:'jiaxuan',x:.5,act:'walk'},
    {enter:'jiakai',x:.68,act:'walk'},
    {shot:'two'},
    {say:['xinbo','乌鸡带了仨人，蹲场边抽烟呢。那眼神，跟条疯狗似的。'],act:'gesture'},
    {enter:'wuji',x:.88,act:'walk'},
    {shake:4},
    {shot:'low'},
    {say:['jiaxuan','别凑一块儿。分开走，装成谁也不认识谁。'],act:'point'},
    {say:['jiakai','我装不认识他？我他妈现在就想当不认识他！'],act:'gesture'},
    {say:['xinbo','（举手，捂肚子）报告——吃坏肚子了，我得去配电房一趟。'],dur:2.6,act:'gesture'},
    {exit:'wuji'},
    {shot:'wide'},
    {say:['jiakai','演得真他妈烂。走，我扶你。'],act:'point'},
    {exit:'xinbo'},
    {exit:'jiaxuan'},
    {exit:'jiakai'},
    {trans:'cut'},
    {wait:.4}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    CUT.run([
      {enter:'wuji',x:.85},
      {shot:'low'},
      {shake:5},
      {say:['wuji','那三个！手给我举起来——跑什么？心里有鬼是吧？'],name:'乌鸡',act:'point',yell:true},
      {say:['jiaxuan','被盯上了！别回头，跑！'],act:'rear',urgent:true},
      {say:['xinbo','配电房不去了！先保住小命！'],act:'rear'}
    ],c=>{MAP.drawBackdrop()},()=>{
      CHASE.start({obj:'甩开乌鸡，绕过篮球场',pursuers:2,gap:300,char:'jiaxuan'},r2=>{
        if(!r2.win){done(false);return}
        CUT.run([
          {enter:'xinbo',x:.35},
          {enter:'jiaxuan',x:.55},
          {say:['xinbo','呼……这老狗腿子，跑得还真他妈快。'],dur:1.8},
          {burst:1},
          {say:['jiaxuan','从今往后，谁他妈也别想再拿捏咱们。'],dur:2.6},
          {say:['xinbo','话说回来……他刚才是不是笑了一下？'],dur:2.2},
          {say:['jiaxuan','……那才是真麻烦。'],dur:2}
        ],c=>{MAP.drawBackdrop()},()=>done(true));
      });
    });
  });
},
/* 三幕上：试活 */
errands(done){
  CUT.run([
    {trans:'dip'},
    {shot:'wide'},
    {say:['','朱子轩从来不信嘴，只信活儿。'],dur:2.4},
    {say:['','于是他给三个人甩了三单活——一单比一单脏。'],dur:2.8},
    {enter:'zhu',x:.5,act:'walk'},
    {enter:'xinbo',x:.25,act:'walk'},
    {enter:'jiaxuan',x:.75,act:'walk'},
    {shot:'two'},
    {say:['zhu','既然搭伙了，先让我瞧瞧你们的手。三单活。'],name:'朱子轩',act:'point'},
    {say:['zhu','第一单，仓管扣了我一批货，连本带利给我捞回来。'],name:'朱子轩'},
    {say:['xinbo','人家要是不给呢？'],act:'gesture'},
    {say:['zhu','那你就让他明白，不给的代价，比给还贵。'],name:'朱子轩',act:'lean'},
    {burst:1},
    {shake:4},
    {trans:'cut'},
    {wait:.3}
  ],c=>{MAP.drawBackdrop()},()=>{
    PHASE.show(1,'抢回被扣的货',()=>{
    SHOOT.start({px:120,py:400,char:'xinbo',arena:{x:0,y:0,w:1200,h:700},
      walls:tables({x:80,y:80,w:1040,h:540},2,4),
      obj:'把被扣的货拿回来',killN:10,needPk:1,bg:roomBG('#1a1c22','#131419'),
      pickups:[{x:1050,y:350,type:'hw'}],
      enemies:[{x:700,y:200,type:'rusher'},{x:900,y:500,type:'shotgun'},{x:1050,y:200,type:'dasher'},{x:800,y:380,type:'thrower'},{x:1100,y:480,type:'rusher'},{x:640,y:300,type:'sniper'},{x:960,y:140,type:'shielded'},{x:520,y:540,type:'dasher'},{x:1080,y:560,type:'grenadier'},
        {x:1120,y:340,hp:280,boss:true,name:'仓管头子',c:'#c58bff',c2:'#7a4ab8',dmg:9,spd:80,shootR:440}]
    },r1=>{
      if(!r1.win){done(false);return}
      CUT.run([{say:['zhu','还行，手没抖。第二单：把这箱「资料」送到后街去，路上别翻沟里。'],name:'朱子轩'}],c=>{MAP.drawBackdrop()},()=>{
        PHASE.show(2,'运送资料到后街',()=>{
        RACE.start({obj:'把货送到后街',goal:2500,speed:470,chase:true},r2=>{
          if(!r2.win){done(false);return}
          CUT.run([
            {say:['zhu','第三单最要命——保险库的换班表。摸清了，别让人瞧见脸。'],name:'朱子轩'},
            {move:'jiaxuan',x:.6},
            {say:['jiaxuan','（那块表……这回说什么也要拿回来。）']},
            {say:['jiaxuan','要是撞上乌鸡，你们别管我，自己撤。'],act:'point'},
            {shake:3}
          ],c=>{MAP.drawBackdrop()},()=>{
            PHASE.show(3,'摸清保险库换班表',()=>{
            SNEAK.start({px:150,py:560,obj:'摸清换班表，别被认出来',goal:{x:1160,y:160},
              arena:{x:60,y:60,w:1200,h:600},
              guards:[{x:600,y:300,a0:0,a1:2,a:0,range:225,fov:.5,spd:.5,name:'安保'},{x:950,y:450,a0:2.5,a1:4.5,a:2.5,range:205,fov:.45,spd:.4,name:'巡逻'},{x:420,y:180,a0:3.6,a1:5.2,a:3.6,range:200,fov:.45,spd:.55,name:'便衣'}]
            },r3=>done(r3.win));
            });
          });
        });
        });
      });
    });
    });
  });
},
/* 三幕下：夺回银怀表 */
heist2(done){
  CUT.run([
    {trans:'dip'},
    {shot:'wide'},
    {say:['','那块银怀表，九年前被扣下，一直压在保险库最里面。范家轩等了九年。'],dur:4},
    {enter:'zhu',x:.5,act:'walk'},
    {enter:'jiaxuan',x:.25,act:'walk'},
    {enter:'jiakai',x:.75,act:'walk'},
    {enter:'xinbo',x:.4,act:'walk'},
    {shot:'two'},
    {say:['zhu','方案定了。保险库，今晚就动手。'],name:'朱子轩',act:'point'},
    {move:'jiaxuan',x:.35},
    {shot:'close'},
    {say:['jiaxuan','九年。就为这么块破表。'],dur:2,act:'lean'},
    {say:['jiakai','破表？当年你拿它当命根子。'],act:'gesture'},
    {say:['jiaxuan','当年我也拿你当命。'],dur:2.2},
    {shake:3},
    {say:['zhu','要吵等活着出去再吵。两条路，挑一条。'],name:'朱子轩'},
    {burst:1},
    {shake:5},
    {trans:'cut'},
    {wait:.3}
  ],c=>{MAP.drawBackdrop()},async()=>{
    const pick=await STORY.askChoice('挑条路，怎么进保险库？',['稳着摸进去 —— 不见血，不惊动人','直接冲进去 —— 砸门，谁拦干谁']);
    if(pick===0){
      SNEAK.start({px:140,py:560,obj:'潜进保险库，拿回银怀表',goal:{x:1180,y:160},
        arena:{x:60,y:60,w:1240,h:620},
        guards:[
          {x:450,y:250,a0:-.5,a1:1,a:0,range:235,fov:.5,spd:.4,name:'安保'},
          {x:800,y:500,a0:1.5,a1:3.2,a:1.5,range:215,fov:.5,spd:.55,name:'巡逻'},
          {x:1050,y:350,a0:2.8,a1:4.6,a:2.8,range:205,fov:.45,spd:.45,name:'安保'},
          {x:620,y:120,a0:4.2,a1:5.5,a:4.2,range:200,fov:.45,spd:.5,name:'便衣'}
        ]},r=>{r.win?cubeGot(done):done(false)});
    }else{
      SHOOT.start({px:100,py:500,char:'jiaxuan',arena:{x:0,y:0,w:1400,h:800},
        walls:[{x:350,y:100,w:60,h:500},{x:650,y:200,w:60,h:500},{x:950,y:100,w:60,h:500}],
        obj:'夺回银怀表！顺手搬几箱威士忌',killN:16,needPk:3,bg:roomBG('#211d14','#17140e'),
        pickups:[{x:1260,y:150,type:'cube'},{x:1260,y:640,type:'milk'},{x:1330,y:400,type:'milk'}],
        enemies:[{x:1200,y:200,type:'shotgun'},{x:1200,y:600,type:'dasher'},{x:800,y:400,type:'rusher'},{x:500,y:640,type:'grenadier'},{x:900,y:150,type:'thrower'},{x:600,y:150,type:'dasher'},{x:1050,y:480,type:'rusher'},{x:700,y:620,type:'shotgun'},{x:420,y:350,type:'thrower'},{x:1120,y:360,type:'sniper'},{x:680,y:280,type:'shielded'},{x:960,y:540,type:'berserker'},{x:560,y:120,type:'rusher'},{x:1320,y:220,type:'dasher'},{x:880,y:680,type:'grenadier'},
          {x:1180,y:400,hp:360,boss:true,name:'乌鸡亲信',c:'#ff4747',c2:'#8a1e1e',dmg:11,spd:95,shootR:480}]
      },r=>{r.win?cubeGot(done):done(false)});
    }
    function cubeGot(done2){
      CUT.run([
        {trans:'fade'},
        {shot:'close'},
        {enter:'jiaxuan',x:.5,act:'walk'},
        {shake:4},
        {say:['jiaxuan','（手抖着把表贴到耳边）……还在走。九年了，它居然还在走。'],dur:3.4,act:'lean'},
        {enter:'xinbo',x:.75,act:'run'},
        {shake:6},
        {say:['xinbo','别感慨了！动静闹太大，乌鸡的人摸上来了！'],act:'rear',urgent:true},
        {enter:'wuji',x:.15,act:'walk'},
        {shot:'low'},
        {say:['wuji','呵，保险库大盗——闹了半天是你们仨。'],name:'乌鸡',act:'gesture'},
        {move:'wuji',x:.3},
        {shot:'two'},
        {say:['wuji','九年前老仓库那晚，我手里可还留着几页纸。'],name:'乌鸡'},
        {shake:5},
        {say:['wuji','替我干几件脏活。不然——全城都知道你们是谁。'],name:'乌鸡',dur:3.2,act:'point'},
        {say:['jiaxuan','你他妈……'],act:'rear',urgent:true},
        {say:['wuji','骂吧。骂痛快了，记得来上班。'],name:'乌鸡',act:'lean'}
      ],c=>{MAP.drawBackdrop()},()=>{
        DLG.say('xinbo','别傻站着了！跑啊！',{dur:1700});
        setTimeout(()=>CHASE.start({obj:'揣着银怀表冲出保险库',pursuers:4,gap:270,indoor:true},r=>{
          if(r.win){ach('cube');done2(true)}else done2(false);
        }),1800);
      });
    }
  });
},
/* 四幕：坟里埋的是谁 */
grave(done){
  CUT.run([
    {trans:'dip'},
    {shot:'wide'},
    {say:['','九年前那晚，公面上的说法是：杨嘉凯死了，还立了块碑。'],dur:4},
    {say:['','可杨嘉凯好好地站在这喝酒。那坑里躺的，到底是谁？'],dur:4},
    {enter:'jiaxuan',x:.4,act:'walk'},
    {enter:'jiakai',x:.65,act:'walk'},
    {shot:'two'},
    {say:['jiaxuan','杨嘉凯。老温到底在哪。每回提这事你都躲。'],dur:3,act:'point'},
    {move:'jiakai',x:.75},
    {shot:'close'},
    {say:['jiakai','……都烂在土里的人了，翻出来有什么意思。'],act:'lean'},
    {shake:4},
    {say:['jiaxuan','有意思。今晚就挖开看看。'],dur:2.4,act:'point'},
    {say:['jiakai','范家轩，有些土，一辈子都别去碰。'],dur:2.6,act:'gesture'},
    {say:['jiaxuan','那就当我这辈子，不想安生。'],dur:2.4},
    {exit:'jiaxuan'},
    {exit:'jiakai'},
    {trans:'dip'},
    {shot:'wide'},
    {wait:.4},
    {say:['','老仓库后冢 · 「杨嘉凯之墓」'],dur:2.4},
    {enter:'jiaxuan',x:.35,act:'walk'},
    {enter:'jiakai',x:.7,act:'walk'},
    {shot:'low'},
    {say:['jiaxuan','挖开。'],dur:1.6,act:'point'},
    {say:['jiakai','……随你便。'],dur:1.8,act:'lean'}
  ],c=>{MAP.drawBackdrop()},()=>{
    DIG.start({obj:'挖开「杨嘉凯」的坟'},r=>{
      if(!r.win){done(false);return}
      // 车灯扫来：清道夫灭口
      DLG.say('jiakai','——车灯！有人不想让这坑见天日！',{dur:2200,urgent:true});
      setTimeout(()=>{
        SHOOT.start({px:200,py:520,char:'jiaxuan',arena:{x:0,y:0,w:1200,h:700},
          obj:'守住坑，别让清道夫靠近',killN:12,bg:roomBG('#10161a','#0a0d10'),
          walls:[{x:520,y:120,w:70,h:180},{x:520,y:400,w:70,h:200},{x:880,y:60,w:60,h:220}],
          enemies:[{x:1050,y:180,type:'dasher',c:'#1f2a33'},{x:1050,y:560,type:'rusher',c:'#1f2a33'},{x:860,y:360,type:'shotgun',c:'#1f2a33'},{x:740,y:160,type:'thrower',c:'#1f2a33'},{x:980,y:420,type:'sniper',c:'#1f2a33'},{x:640,y:600,type:'grenadier',c:'#1f2a33'},{x:1120,y:340,type:'shielded',c:'#1f2a33'},{x:820,y:640,type:'dasher',c:'#1f2a33'},
            {x:1150,y:380,hp:320,boss:true,name:'灭口队长',c:'#3a4a5a',c2:'#1a222a',dmg:11,spd:88,shootR:470}]
        },r2=>{
          if(!r2.win){done(false);return}
          CUT.run([
            {slow:2.5},
            {shot:'close'},
            {say:['jiaxuan','（铲子停在半空）'],act:'idle'},
            {shake:8},
            {burst:1},
            {say:['jiaxuan','……坑里躺的，是老温。'],dur:2.8,act:'rear'},
            {shot:'two'},
            {say:['jiakai','范家轩，你让我把话说完——'],act:'gesture'},
            {shake:5},
            {say:['jiaxuan','九年前你俩就串通好了。你和陆老板，拿老温一条命，换你假死脱身。'],dur:4,act:'point'},
            {move:'jiakai',x:.55},
            {shot:'close'},
            {say:['jiakai','当时不这么干，躺进去的就是咱们仨！我他妈有的选吗？！'],dur:3.2,act:'rear',urgent:true},
            {shake:6},
            {say:['jiaxuan','我拿你当兄弟，拿了九年。你呢？拿我当什么？'],dur:3.2,act:'lean'},
            {say:['jiakai','……当我欠你的。'],dur:2},
            {exit:'jiakai'},
            {shot:'wide'},
            {say:['jiaxuan','从今天起，你不叫杨嘉凯。你叫那坑里埋着的名字。'],dur:3.2,act:'point'}
          ],c=>{
            const w=W(),h=H();
            ctx.fillStyle='#0b0e0c';ctx.fillRect(0,0,w,h);
            ctx.fillStyle='#1a1f2e';ctx.fillRect(0,0,w,h*.5);
            ctx.fillStyle='#e8e4d0';ctx.beginPath();ctx.arc(w*.8,h*.15,30,0,7);ctx.fill();
            ctx.fillStyle='#151b16';ctx.fillRect(0,h*.5,w,h*.5);
            ctx.fillStyle='#0a0805';ctx.beginPath();ctx.ellipse(w/2,h*.62,120,28,0,0,7);ctx.fill();
            ctx.fillStyle='#3d2f1c';ctx.fillRect(w/2-90,h*.6,180,26);
            drawActor(w/2-200,h*.58,{c:'#4aa3ff',c2:'#2b6cb8',face:0});
            drawActor(w/2+200,h*.58,{c:'#ffb347',c2:'#c47a1e',face:Math.PI});
          },()=>{
            CHASE.start({obj:'从墓地甩开清道夫',pursuers:3,gap:310,char:'jiaxuan'},r3=>{
              if(!r3.win){done(false);return}
              ach('grave');done(true);
            });
          });
        });
      },2400);
    });
  });
},
/* 五幕：棋子 */
pressure(done){
  CUT.run([
    {trans:'dip'},
    {shot:'low'},
    {enter:'wuji',x:.7,act:'walk'},
    {enter:'xinbo',x:.3,act:'walk'},
    {shake:4},
    {shot:'two'},
    {say:['wuji','分局档案室有几个嘴碎的。今晚，给我清干净。'],name:'乌鸡',act:'point'},
    {say:['xinbo','清理……什么意思？'],act:'gesture'},
    {say:['wuji','你懂什么意思。别让我再说第二遍。'],name:'乌鸡',act:'lean'},
    {exit:'wuji'},
    {shot:'close'},
    {say:['xinbo','（合着我们就是给他擦屁股的纸。）'],act:'lean'},
    {trans:'dip'},
    {shot:'wide'},
    {say:['','分局档案室。身后的门，咔哒一声落了锁。'],dur:3},
    {say:['xinbo','……不对。里头一个人都没有。'],dur:2.6,act:'rear'},
    {shake:6},
    {say:['','走廊尽头传来脚步声，一排、两排——乌鸡把他们卖了。'],dur:3.4},
    {say:['xinbo','是套！顶住——朱子轩的车就在外头！'],dur:3,act:'rear',urgent:true}
  ],c=>{MAP.drawBackdrop()},()=>{
    SHOOT.start({px:120,py:400,char:'xinbo',arena:{x:0,y:0,w:1300,h:750},
      walls:[{x:300,y:0,w:50,h:280},{x:300,y:400,w:50,h:350},{x:700,y:100,w:50,h:450}],
      obj:'分局埋伏 · 守住 45 秒等接应',survive:45,bg:roomBG('#221416','#160e0f'),
      enemies:[{x:1100,y:150,type:'dasher'},{x:1100,y:600,type:'rusher'},{x:800,y:380,type:'shotgun'},{x:500,y:600,type:'grenadier'},{x:900,y:100,type:'thrower'},{x:600,y:250,type:'dasher'},{x:1150,y:400,type:'sniper'},{x:760,y:650,type:'shielded'}],
      tick(s,dt){
        // 第 20 秒：分局长亲自下场
        if(!s.pressBoss&&s.t>20){
          s.pressBoss=true;
          s.es.push({x:1150,y:380,hp:380,boss:true,name:'分局局长',c:'#ff8a5c',c2:'#8a3a1e',
            dmg:11,spd:92,shootR:470,y:0,vy:0,onG:true,face:-1,ph:rand(0,9),mhp:380,cd:1,
            dead:false,deadT:0,hurtT:0,aggro:true,type:'boss',jumpCd:1.5,jumping:false,seed:2,
            dashT:0,dashCd:2,dashDir:1,grenCd:2,strafe:0,strafeDir:1});
          s.floats.push({x:s.p.x,y:-190,t:'分局局长现身！',life:2,c:'#ff8a5c'});
          AU.alert();
        }
      }
    },r1=>{
      if(!r1.win){done(false);return}
      CUT.run([
        {trans:'fade'},
        {shot:'wide'},
        {enter:'ren',x:.7,act:'walk'},
        {enter:'jiakai',x:.3,act:'walk'},
        {shot:'two'},
        {say:['ren','活儿干得漂亮。再替我押一车货，价钱好商量。'],name:'任为华',act:'gesture'},
        {move:'jiakai',x:.4},
        {shot:'close'},
        {say:['jiakai','（这女人看我们的眼神，跟看三块破抹布似的。）'],act:'lean'},
        {say:['ren','别多想。抹布用脏了，也得给钱。'],name:'任为华',act:'gesture'},
        {exit:'ren'}
      ],c=>{MAP.drawBackdrop()},()=>{
        RACE.start({obj:'替任为华押货 · 甩掉尾巴',goal:2800,speed:480,chase:true},r2=>{
          if(!r2.win){done(false);return}
          CUT.run([
            {trans:'dip'},
            {shot:'wide'},
            {enter:'jiaxuan',x:.3,act:'walk'},
            {enter:'jiakai',x:.55,act:'walk'},
            {enter:'xinbo',x:.8,act:'walk'},
            {shot:'two'},
            {say:['jiaxuan','乌鸡拿九年前那点破事勒咱们，任为华把咱们当刀使。'],dur:2.8,act:'point'},
            {say:['jiakai','用完就扔，真他妈操蛋。这盘棋里，咱仨连棋子都算不上，顶多算个棋盘！'],dur:3,act:'lean'},
            {move:'xinbo',x:.65},
            {shake:4},
            {shot:'close'},
            {say:['xinbo','（合着两头的账，最后全得算我头上……）'],dur:2.8,act:'lean'},
            {burst:1},
            {say:['xinbo','（再这么耗下去，不是他们弄死我，就是我干死他们。）'],dur:3,act:'rear'}
          ],c=>{MAP.drawBackdrop()},()=>done(true));
        });
      });
    });
  });
},
/* 终幕：GTA5 式三分镜结局选择 */
endingBoard:{
  show(cb){
    document.querySelectorAll('#endboard').forEach(e=>e.remove());
    G.modal=true;HUD.hide();DLG.hideAll();
    const d=el(`<div id="endboard">
      <style>
      #endboard{position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;align-items:center;justify-content:center;
        background:radial-gradient(ellipse at 50% 42%,#141b22 0%,#070a0d 62%,#030405 100%);font-family:"PingFang SC","Microsoft YaHei",sans-serif;color:#e9e4d6}
      #endboard .eb-top{text-align:center;margin-bottom:18px}
      #endboard .eb-kicker{font-size:11px;letter-spacing:7px;color:#8a94a6}
      #endboard .eb-title{font-size:30px;font-weight:900;letter-spacing:5px;margin-top:8px}
      #endboard .eb-sub{font-size:12px;color:#8a94a6;margin-top:8px;letter-spacing:2px}
      #endboard .eb-row{display:flex;gap:16px;align-items:stretch;justify-content:center;width:min(1080px,94vw)}
      #endboard .eb-card{flex:1;max-width:330px;background:#0b0e11;border:1px solid rgba(255,255,255,.14);border-radius:6px;overflow:hidden;
        cursor:pointer;opacity:.55;transform:scale(.965);transition:opacity .18s,transform .18s,border-color .18s,box-shadow .18s;position:relative}
      #endboard .eb-card.sel{opacity:1;transform:scale(1.045);border-color:#d8c478;box-shadow:0 0 0 1px rgba(216,196,120,.35),0 18px 46px rgba(0,0,0,.65)}
      #endboard .eb-card canvas{display:block;width:100%;height:auto;background:#080a0c;filter:contrast(1.06) saturate(.95)}
      #endboard .eb-meta{padding:12px 14px 15px}
      #endboard .eb-no{font-size:10px;letter-spacing:3px;color:#d8c478}
      #endboard .eb-name{font-size:18px;font-weight:900;margin-top:4px;letter-spacing:2px}
      #endboard .eb-desc{font-size:11px;line-height:1.7;color:#9aa4ae;margin-top:6px;min-height:38px}
      #endboard .eb-key{font-size:10px;color:#6f7885;margin-top:8px;letter-spacing:1px}
      #endboard .eb-bottom{margin-top:20px;font-size:11px;color:#6f7885;letter-spacing:2px}
      #endboard .eb-card::after{content:'';position:absolute;inset:0;pointer-events:none;
        background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,0) 26%,rgba(0,0,0,0) 70%,rgba(0,0,0,.45))}
      </style>
      <div class="eb-top">
        <div class="eb-kicker">F I N A L E</div>
        <div class="eb-title">你 的 选 择</div>
        <div class="eb-sub">三条路，只有一条能走到天亮</div>
      </div>
      <div class="eb-row">
        <div class="eb-card" data-k="A"><canvas width="330" height="186"></canvas>
          <div class="eb-meta"><div class="eb-no">结局 A</div><div class="eb-name">明 智 之 举</div>
          <div class="eb-desc">油罐车、满地汽油、一只打火机。把过去连人带车一起烧掉。</div>
          <div class="eb-key">按 1 或点击选择</div></div></div>
        <div class="eb-card" data-k="B"><canvas width="330" height="186"></canvas>
          <div class="eb-meta"><div class="eb-no">结局 B</div><div class="eb-name">因 果 循 环</div>
          <div class="eb-desc">后山断崖。九年前的账，今晚必须有人从这儿掉下去。</div>
          <div class="eb-key">按 2 或点击选择</div></div></div>
        <div class="eb-card" data-k="C"><canvas width="330" height="186"></canvas>
          <div class="eb-meta"><div class="eb-no">结局 C</div><div class="eb-name">第 三 条 路</div>
          <div class="eb-desc">警局分局。三个人，肩并肩，把这笔烂账一次结清。</div>
          <div class="eb-key">按 3 或点击选择</div></div></div>
      </div>
      <div class="eb-bottom">← → 选择 · Enter 确认 · 三条结局都会永久记录</div>
    </div>`);
    $('#ui').appendChild(d);
    const cards=[...d.querySelectorAll('.eb-card')];
    cards.forEach(c=>this.scene(c.querySelector('canvas'),c.dataset.k));
    let sel=0,closed=false;
    const paint=()=>cards.forEach((c,i)=>c.classList.toggle('sel',i===sel));
    paint();
    const choose=k=>{
      if(closed)return;closed=true;G.modal=false;G.onKey=null;AU.uiSelect();d.remove();
      cb&&cb(k);
    };
    cards.forEach((c,i)=>{c.onmouseenter=()=>{if(sel!==i){sel=i;paint();AU.ui()}};c.onclick=()=>choose(c.dataset.k)});
    G.onKey=code=>{
      if(code==='ArrowLeft'||code==='KeyA'){sel=(sel+2)%3;paint();AU.ui()}
      if(code==='ArrowRight'||code==='KeyD'){sel=(sel+1)%3;paint();AU.ui()}
      if(code==='Digit1')choose('A');
      if(code==='Digit2')choose('B');
      if(code==='Digit3')choose('C');
      if(code==='Enter'||code==='Space'||code==='KeyE')choose(cards[sel].dataset.k);
    };
  },
  /* 三分镜：每格一张电影感定格 */
  scene(cv,k){
    const c=cv.getContext('2d'),w=cv.width,h=cv.height;
    const bg=c.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#0b1220');bg.addColorStop(.6,'#141a22');bg.addColorStop(1,'#07090b');
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    // 远景山脊
    c.fillStyle='#10151a';c.beginPath();c.moveTo(0,h*.56);
    for(let x=0;x<=w;x+=24)c.lineTo(x,h*.56-Math.sin(x*.03+k.charCodeAt(0))*18-10);
    c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
    if(k==='A'){
      c.fillStyle='#0d1114';c.fillRect(0,h*.78,w,h*.22);
      // 油罐车
      c.fillStyle='#2a3036';c.fillRect(w*.34,h*.50,w*.30,h*.20);
      c.fillStyle='#39424a';c.fillRect(w*.60,h*.56,w*.12,h*.13);
      c.fillStyle='#11161a';c.beginPath();c.arc(w*.42,h*.71,9,0,7);c.fill();c.beginPath();c.arc(w*.66,h*.71,9,0,7);c.fill();
      // 汽油反光
      const gp=c.createRadialGradient(w*.5,h*.82,4,w*.5,h*.82,w*.35);
      gp.addColorStop(0,'rgba(150,210,120,.35)');gp.addColorStop(1,'rgba(150,210,120,0)');
      c.fillStyle=gp;c.fillRect(0,h*.72,w,h*.28);
      // 火舌
      for(let i=0;i<5;i++){
        const fx=w*(.42+i*.035),fh=18+((i*37)%20);
        c.fillStyle='rgba(255,'+(140+i*14)+',60,.7)';c.beginPath();
        c.moveTo(fx,h*.80);c.quadraticCurveTo(fx-7,h*.80-fh,fx,h*.80-fh-12);
        c.quadraticCurveTo(fx+7,h*.80-fh,fx,h*.80);c.fill();
      }
    }else if(k==='B'){
      c.fillStyle='#0d1114';c.fillRect(0,h*.80,w,h*.20);
      // 崖
      c.fillStyle='#080a0c';c.beginPath();c.moveTo(0,h*.80);c.lineTo(w*.62,h*.80);c.lineTo(w*.58,h);c.lineTo(0,h);c.closePath();c.fill();
      // 月亮
      c.fillStyle='rgba(230,235,220,.8)';c.beginPath();c.arc(w*.78,h*.2,15,0,7);c.fill();
      // 两个人影
      c.fillStyle='#05070a';c.beginPath();c.ellipse(w*.5,h*.72,5,13,0,0,7);c.fill();
      c.beginPath();c.ellipse(w*.58,h*.70,5,13,.35,0,7);c.fill();
      c.strokeStyle='rgba(200,220,240,.10)';c.lineWidth=1;
      for(let i=0;i<8;i++){c.beginPath();c.moveTo(0,h*.55+i*9);c.lineTo(w,h*.55+i*9+6);c.stroke()}
    }else{
      c.fillStyle='#0d1114';c.fillRect(0,h*.80,w,h*.20);
      // 警局
      c.fillStyle='#161d24';c.fillRect(w*.22,h*.40,w*.56,h*.40);
      c.fillStyle='#ff4747';c.fillRect(w*.30,h*.46,10,10);c.fillRect(w*.36,h*.46,10,10);
      c.fillStyle='rgba(120,180,255,.25)';for(let i=0;i<6;i++)c.fillRect(w*.26+i*.075,h*.56,6,18);
      // 台阶
      c.fillStyle='#1d252c';c.fillRect(w*.20,h*.78,w*.60,6);c.fillRect(w*.18,h*.83,w*.64,6);
      // 三人剪影
      for(let i=0;i<3;i++){c.fillStyle='#05070a';c.beginPath();c.ellipse(w*(.42+i*.08),h*.72,5,14,0,0,7);c.fill()}
      // 红蓝警灯
      c.fillStyle='rgba(255,60,50,.35)';c.fillRect(0,0,w*.3,h);
      c.fillStyle='rgba(60,120,255,.32)';c.fillRect(w*.7,0,w*.3,h);
    }
    // 电影黑边 + 颗粒
    c.fillStyle='#000';c.fillRect(0,0,w,h*.075);c.fillRect(0,h-h*.075,w,h*.075);
    c.fillStyle='rgba(255,255,255,.05)';
    for(let i=0;i<40;i++)c.fillRect((i*67)%w,(i*41)%h,1,1);
  }
},
/* 终幕：手机选择 */
finale(done){
  CUT.run([
    {trans:'dip'},
    {shot:'close'},
    {enter:'xinbo',x:.5,act:'walk'},
    {say:['','手机在震。两条命令，来自两个惹不起的人。'],dur:4},
    {say:['xinbo','（乌鸡发话：做掉范家轩。任为华下令：让杨嘉凯偿命。）'],dur:4,act:'lean'},
    {say:['xinbo','（这俩王八蛋当年就没寻思过，这账迟早得有人来收。）'],dur:3.8},
    {trans:'cut'},{shot:'extreme'},{shake:4},
    {say:['xinbo','（选哪条，我都得亲手送走一个兄弟。）'],dur:3.6},
    {trans:'iris'},{shot:'low'},
    {say:['xinbo','（除非……朱子轩那条烂路，真能走通。）'],dur:3.4,act:'rear'}
  ],c=>{MAP.drawBackdrop()},()=>{
    this.endingBoard.show(k=>{
      SV.d.ending=k;SV.save();
      if(k==='A')endingA(done);
      else if(k==='B')endingB(done);
      else endingC(done);
    });
  });
},
/* ---------- 新任务类型 1：抢夺 / 运送物品 ---------- */
fetch(done){
  const intro=[
    {trans:'dip'},{shot:'wide'},
    {say:['','圣洛的货，从来不在它该在的地方。'],dur:2.4},
    {say:['','有人扣了朱子轩的货，还放话让他有本事自己来拿。'],dur:3},
    {enter:'xinbo',x:.3,act:'walk'},{enter:'jiaxuan',x:.65,act:'walk'},
    {shot:'two'},
    {say:['jiaxuan','货在后街仓库。拿了就走，别恋战。'],act:'point'},
    {say:['xinbo','他们要是不让拿呢？'],act:'gesture'},
    {say:['jiaxuan','那就让他们后悔扣了这批货。'],act:'point'},
    {burst:1},{shake:4},{trans:'cut'},{wait:.3}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    PHASE.show(1,'潜入仓库 · 拿货',()=>{
      SHOOT.start({px:100,py:400,char:'xinbo',arena:{x:0,y:0,w:1300,h:700},
        walls:tables({x:60,y:60,w:1180,h:580},2,4),
        obj:'抢到那箱货 <b>0/1</b> · 放倒拦路的人',killN:8,needPk:1,bg:roomBG('#1c1a16','#141210'),
        pickups:[{x:1180,y:350,type:'hw'}],
        enemies:[{x:600,y:200,type:'rusher'},{x:850,y:500,type:'shotgun'},{x:1000,y:180,type:'dasher'},
          {x:720,y:400,type:'thrower'},{x:1080,y:520,type:'rusher'},{x:540,y:300,type:'sniper'},
          {x:900,y:300,type:'shielded'},{x:1120,y:380,hp:260,boss:true,name:'仓库看守',c:'#c58bff',c2:'#7a4ab8',dmg:9,spd:80,shootR:440}],
        onPick:s=>HUD.obj(`抢到那箱货 <b>${s.collected}/1</b> · 放倒 ${s.kills}/${s.need}`),
        onKill:(s,e)=>HUD.obj(`抢到那箱货 <b>${s.collected}/1</b> · 放倒 ${s.kills}/${s.need}`)
      },r1=>{
        if(!r1.win){done(false);return}
        CUT.run([{say:['xinbo','货到手了！撤！'],act:'rear',urgent:true},{shake:5}],c=>{MAP.drawBackdrop()},()=>{
          PHASE.show(2,'带货撤离',()=>{
            CHASE.start({obj:'带着货冲出去',pursuers:4,gap:280,char:'xinbo',indoor:true},r2=>done(r2.win));
          });
        });
      });
    });
  });
},
/* ---------- 新任务类型 2：狙击暗杀 ---------- */
snipe(done){
  const intro=[
    {trans:'dip'},{shot:'wide'},
    {say:['','有些事，不能见光。'],dur:2.4},
    {say:['','朱子轩给了刘鑫博一把狙、一张照片，和一句「别留活口」。'],dur:3.2},
    {enter:'xinbo',x:.4,act:'walk'},{enter:'zhu',x:.65,act:'lean'},
    {shot:'close'},
    {say:['zhu','对面楼顶，三个目标。一枪一个，别让他们喊出声。'],name:'朱子轩',act:'point'},
    {say:['xinbo','然后呢？'],act:'gesture'},
    {say:['zhu','然后把枪擦干净，从消防梯下去。今晚没人见过你。'],name:'朱子轩',act:'lean'},
    {burst:1},{shake:4},{trans:'cut'},{wait:.3}
  ];
  CUT.run(intro,c=>{MAP.drawBackdrop()},()=>{
    PHASE.show(1,'楼顶就位 · 锁定目标',()=>{
      SHOOT.start({px:120,py:300,char:'xinbo',wp:5,arena:{x:0,y:0,w:1600,h:700},
        walls:[{x:200,y:0,w:40,h:700},{x:500,y:100,w:40,h:600},{x:800,y:0,w:40,h:700}],
        obj:'用狙击枪击毙 3 名目标',killN:3,long:false,bg:roomBG('#10141a','#0a0d12'),
        enemies:[
          {x:1400,y:200,type:'sniper',hp:60,name:'目标甲'},
          {x:1480,y:450,type:'sniper',hp:60,name:'目标乙'},
          {x:1350,y:600,type:'rusher',hp:60,name:'目标丙'}
        ],
        onKill:(s,e)=>HUD.obj(`击毙目标 <b>${s.kills}/3</b> · 保持隐蔽`)
      },r1=>{
        if(!r1.win){done(false);return}
        CUT.run([{say:['xinbo','三个都解决了。撤。'],act:'lean'}],c=>{MAP.drawBackdrop()},()=>{
          PHASE.show(2,'从消防梯撤离',()=>{
            SNEAK.start({px:150,py:560,obj:'沿消防梯下去，别被巡逻发现',goal:{x:1180,y:160},
              arena:{x:60,y:60,w:1200,h:600},
              guards:[{x:500,y:300,a0:0,a1:2,a:0,range:220,fov:.5,spd:.4,name:'巡逻'},{x:850,y:450,a0:2.5,a1:4.5,a:2.5,range:200,fov:.45,spd:.45,name:'保安'}]
            },r2=>done(r2.win));
          });
        });
      });
    });
  });
}
};

/* ============================================================
   支线任务 · 五票（GTA 式多阶段脏活：踩点 → 动手 → 追逃 → 分赃）
============================================================ */
STORY.side=[
  {id:'repo',side:true,no:'支线一',n:'有借有还',d:'替朱子轩把一辆被赖掉的跑车开回来',loc:'chaoxi',req:1,
   obj:'摸进车行拿钥匙 → 把车开到码头 → 干掉黑吃黑的伪人',
   tip:'第一段可以选潜行或强攻；第二段是驾驶追车；第三段是枪战。\n选择只影响过程和分成，不会卡住剧情。',
   cast:[['朱子轩','派活的'],['刘鑫博','主角 · 你'],['范家轩','压阵的'],['伪人','黑吃黑']],
   brief:'朱子轩的客户欠了三个月，人躲着不见，车还停在展厅里。\n朱子轩把话撂下：钥匙在二楼办公室，车开回来，账一笔勾销。\n\n刘鑫博带着范家轩去「取车」。可车主也不是善茬，车里还装着定位。\n取车、甩人、交货——一趟活儿，三口气都不能松。',
   reward:{parts:120,grenade:1},run:d=>SIDE.repo(d)},

  {id:'jewel',side:true,no:'支线二',n:'珠宝店那票',d:'霓虹街珠宝店，账本比钻石值钱',loc:'storage',req:3,
   obj:'选一条路线进店 → 撬开保险柜 → 带着账本冲出条子包围',
   tip:'路线二是纯枪战，人多但直接。\n撬保险柜是连按 J 的互动段；最后一段是追逃。',
   cast:[['朱子轩','定路线的'],['刘鑫博','主角 · 你'],['范家轩','只拿回自己的表'],['夜班经理','不想丢饭碗']],
   brief:'霓虹街那家珠宝店，柜台里摆的是幌子。\n朱子轩盯上的是三号柜后面那台保险柜——里面锁着任为华和乌鸡的账本。\n\n断电摸黑，还是砸柜硬抢，由你决定。\n不管走哪条路，警报都会响；区别只在于响之前你拿到了多少。',
   reward:{parts:180,grenade:1},run:d=>SIDE.jewel(d)},

  {id:'armored',side:true,no:'支线三',n:'铁皮保镖',d:'截停码头押运车，抢三百万现金',loc:'zhengjiao',req:5,
   obj:'追上押运车 → 别停它 → 顶住押运队 → 带钱撤离',
   tip:'驾驶段撞车三次算失败；别车是连按 J 的互动段。\n枪战段人很多，先找掩体再还手。',
   cast:[['任为华','雇主'],['范家轩','主角 · 你'],['刘鑫博','开车接应'],['押运队长','领工资拼命']],
   brief:'每周三，一辆铁皮押运车会从码头经过。\n任为华要车里的三百万，也要那辆车。她说车归你们，钱归她。\n\n从追上、别停，到顶住押运队和增援，再到带着钱冲出码头——\n这一票的每一段，都有人等着分你们的命。',
   reward:{parts:240,grenade:2},run:d=>SIDE.armored(d)},

  {id:'kidnap',side:true,no:'支线四',n:'请君入瓮',d:'把一个知道太多的伪人活着带出来',loc:'home',req:7,
   obj:'潜进安全屋 → 护住伪人清掉保镖 → 把人送出城',
   tip:'潜入段走到目标点就过；枪战段先找掩体，别乱扔手雷。\n最后一段驾驶撞三次算失败。',
   cast:[['任为华','要人'],['杨嘉凯','不情愿的搭档'],['刘鑫博','主角 · 你'],['伪人','知道太多的人']],
   brief:'任为华桌上摆着一张照片：一个戴眼镜的伪人。\n他手里有一本账，账上有任为华，也有乌鸡。\n\n任为华要人活着带回来。朱子轩只留了一句话：\n「人活着，账才会开口；人死了，账就变成证据。」',
   reward:{parts:280,grenade:1},run:d=>SIDE.kidnap(d)},

  {id:'lastjob',side:true,no:'支线五',n:'最后一票',d:'断电、开金库、从水路走',loc:'cliff',req:9,
   obj:'切断堆场电源 → 守住金库两波 → 带账本撤离 → 分赃',
   tip:'这是最长的一票：潜行 + 互动 + 两场枪战 + 追逃 + 分赃。\n枪战人多，先找掩体；追逃段别停。',
   cast:[['朱子轩','总策划'],['范家轩','断电'],['杨嘉凯','火力'],['刘鑫博','跟你走'],['任为华的私兵','最后一道门']],
   brief:'朱子轩说，这是最后一票。\n码头堆场最里面的金库，锁着任为华和乌鸡这些年所有的账。\n\n四个人第一次不是为了钱，而是为了把账一次结清。\n断电、开门、撤离——每一步都不能回头。走完这一票，圣洛就再没有你们欠的账。',
   reward:{parts:400,grenade:3},run:d=>SIDE.lastJob(d)},

  {id:'fetchhunt',side:true,no:'支线六',n:'黑吃黑',d:'抢回被扣的货，再冲出去',loc:'storage',req:10,
   obj:'潜入仓库抢货 → 放倒看守 → 带货撤离',
   tip:'两阶段任务：先抢后跑。拿了货立刻撤，别恋战。',
   cast:[['朱子轩','雇主'],['刘鑫博','主角 · 你'],['范家轩','接应'],['仓库看守','拦路的']],
   brief:'朱子轩的货被扣了，对方放话让他有本事自己来拿。\n朱子轩把这活儿甩给了你：后街仓库，一箱货，八条命。\n\n拿了就走，别回头。',
   reward:{parts:200,grenade:1},run:d=>M.fetch(d)},

  {id:'sniperhit',side:true,no:'支线七',n:'一枪一个',d:'楼顶狙击，无声撤离',loc:'playground',req:10,
   obj:'楼顶狙击 3 名目标 → 消防梯撤离',
   tip:'强制使用狙击枪。目标分散在对面楼顶，一枪一个。\n撤离段顺着消防梯走到出口就结束。',
   cast:[['朱子轩','雇主'],['刘鑫博','主角 · 你'],['三名目标','不能留活口']],
   brief:'有些事，不能见光。\n朱子轩给了你一把狙、一张照片，和一句「别留活口」。\n对面楼顶三个目标，一枪一个。完事从消防梯下去，今晚没人见过你。',
   reward:{parts:260,grenade:2},run:d=>M.snipe(d)}
];
/* 主线门槛：进入这些主线章节前必须先完成对应支线（沿用支线自带 req 的解锁顺序） */
STORY.needSide={2:0,4:1,6:2,8:3,9:4};
STORY.mainNext=null;
STORY.needSideFor=function(i){
  const si=this.needSide[i];if(si==null)return null;
  const c=this.side[si];if(!c)return null;
  return (SV.d.sides||{})[c.id]?null:si;
};
STORY.curSide=null;
STORY.startSide=function(i,roamX){
  MENU.hide();HUD.hide();DLG.hideAll();PHONE.close();
  G.modal=false;G.slow=1;SIDE.bonus=0;
  this.roamReturn=typeof roamX==='number'&&ROAM.s?{x:roamX,s:ROAM.s}:null;
  G.state='story';this.curSide=i;
  SV.d.sides=SV.d.sides||{};SV.save();
  const c=this.side[i];if(!c)return;
  this.brief(c,()=>BANNER.show(c.no,c.n,c.d,()=>c.run(win=>this.sideEnd(c,win))));
};
STORY.sideEnd=function(c,win){
  if(!win){G.slow=1;G.mode=null;this.sideFail(c);return}
  missionEnd(true,()=>{
    const first=!(SV.d.sides||{})[c.id];
    SV.d.sides=SV.d.sides||{};SV.d.sides[c.id]=1;
    let parts=(c.reward&&c.reward.parts||0)+(SIDE.bonus||0);if(parts<0)parts=0;
    if(first&&parts)addParts(parts);
    if(first&&c.reward&&c.reward.grenade)SV.d.grenades=Math.min(9,(SV.d.grenades==null?3:SV.d.grenades)+c.reward.grenade);
    SV.save();G.mode=null;
    this.sideResultPanel(c,first,parts);
  });
};
STORY.sideFail=function(c){
  DLG.hideAll();HUD.hide();redFlash();AU.fail();G.modal=true;
  document.querySelectorAll('#sidefail').forEach(e=>e.remove());
  const d=el(`<div id="sidefail" class="panel" style="width:min(540px,92vw);text-align:center;top:24%;transform:translate(-50%,0)">
    <div class="p-head"><div class="p-title" style="color:#ff6a5c;font-size:20px">支 线 失 败</div></div>
    <div class="p-body">
      <div style="font-size:13px;color:#c9c2b2;margin:4px 0 18px">${esc(c.no+' · '+c.n)}</div>
      <div style="display:flex;gap:10px">
        <div class="btn" data-a="retry" style="flex:1">重新接这一票 <span style="opacity:.45">R</span></div>
        <div class="btn ghost" data-a="list" style="flex:1">返回支线列表 <span style="opacity:.45">Esc</span></div>
      </div>
      <div class="btn ghost" data-a="roam" style="margin-top:10px">${G.lastCaught?'在警局门口醒来':'在医院门口醒来'} <span style="opacity:.45">H</span></div>
    </div></div>`);
  $('#ui').appendChild(d);
  const go=retry=>{G.modal=false;G.onKey=null;d.remove();
    if(retry)STORY.startSide(STORY.curSide,this.roamReturn&&this.roamReturn.x);else{this.mainNext=null;this.roamReturn=null;MENU.show();MENU.sidePanel()}};
  const goRoam=()=>{G.modal=false;G.onKey=null;d.remove();HUD.hide();this.mainNext=null;
    if(this.roamReturn)this.returnToRoam(this.roamReturn,false);else ROAM.start(G.lastCaught?1430:9360)};
  d.querySelector('[data-a=retry]').onclick=()=>{AU.uiSelect();go(true)};
  d.querySelector('[data-a=list]').onclick=()=>{AU.uiBack();go(false)};
  d.querySelector('[data-a=roam]').onclick=()=>{AU.uiSelect();goRoam()};
  G.onKey=code=>{
    if(code==='KeyR'||code==='Enter'||code==='Space')go(true);
    if(code==='Escape'||code==='Backspace')go(false);
    if(code==='KeyH')goRoam();
  };
};
STORY.sideResultPanel=function(c,first,parts){
  MENU.show();
  const all=this.side.every(s=>SV.d.sides&&SV.d.sides[s.id]);
  const rw=c.reward||{};
  const award=first?`$${parts}${rw.grenade?` · 手雷 +${rw.grenade}`:''}`:'（已通关，无重复奖励）';
  const p=MENU.panel('支线完成 · '+esc(c.n),
    `<div style="font-size:13px;line-height:1.9;color:#c9c2b2">
      <div style="color:#d8c478;letter-spacing:2px;font-size:11px;margin-bottom:6px">${esc(c.no)}</div>
      <div>${esc(c.d)}</div>
      <div style="margin-top:12px;border-left:3px solid #d8c478;padding-left:10px">奖励：<b style="color:#e9e4d6">${award}</b></div>
      ${all?`<div style="margin-top:12px;color:#ffd98a">五票全部干完。朱子轩说，圣洛暂时没有你不敢接的活了。</div>`:''}
      <div style="display:flex;gap:10px;margin-top:18px">
        ${this.mainNext!=null?'<div class="btn" data-a="main" style="flex:1">继续主线 <span style="opacity:.45">Enter</span></div>':'<div class="btn" data-a="list" style="flex:1">支线列表</div>'}
        <div class="btn ghost" data-a="menu" style="flex:1">返回主菜单</div>
      </div>
      ${this.mainNext==null?'<div class="btn ghost" data-a="list" style="margin-top:10px">支线列表</div>':''}
      ${this.roamReturn?'<div class="btn" data-a="roam" style="margin-top:10px">回到原街区继续漫游</div>':''}
    </div>`,()=>{G.onKey=null;this.mainNext=null});
  p.querySelectorAll('[data-a=list]').forEach(b=>b.onclick=()=>{AU.uiSelect();this.mainNext=null;this.roamReturn=null;G.onKey=null;p.remove();MENU.sidePanel()});
  p.querySelector('[data-a=menu]').onclick=()=>{AU.uiBack();this.mainNext=null;this.roamReturn=null;G.onKey=null;p.remove()};
  const mb=p.querySelector('[data-a=main]');
  if(mb)mb.onclick=()=>{AU.uiSelect();const nxt=this.mainNext;this.mainNext=null;G.onKey=null;p.remove();this.start(nxt)};
  const rb=p.querySelector('[data-a=roam]');if(rb)rb.onclick=()=>{AU.uiSelect();const ret=this.roamReturn;this.mainNext=null;G.onKey=null;p.remove();this.returnToRoam(ret,true)};
  // 键盘支持：Enter 继续主线 / Esc 返回（面板本身不绑键盘，需手动接）
  G.onKey=code=>{
    if(code==='Enter'||code==='Space'||code==='KeyE'){
      if(mb){AU.uiSelect();mb.onclick()}
      else{AU.uiSelect();p.querySelector('[data-a=list]').onclick()}
    }
    if(code==='Escape'||code==='Backspace'){AU.uiBack();p.querySelector('[data-a=menu]').onclick()}
  };
};

const SIDE={
  bonus:0,
  cut(c,script,scene,cb){
    const draw=typeof scene==='function'?scene:()=>SCENES.draw(scene);
    CUT.run(script,draw,cb,{title:c.no+' · '+c.n});
  },
  /* 支线一：有借有还 */
  repo(done){
    const c=STORY.side[0];
    SIDE.cut(c,[
      {trans:'dip'},
      {shot:'wide'},
      {say:['','范家轩修车行 · 三天后'],dur:1.8},
      {say:['','朱子轩把一张照片拍在桌上。照片里那辆车，比整间修车行都值钱。'],dur:3.8},
      {enter:'zhu',x:.32,act:'walk'},
      {enter:'xinbo',x:.66,act:'walk'},
      {shot:'two'},
      {say:['zhu','客户欠我三个月，人跑没影了，车还撂展厅里。明天之前，把车给我开回来。'],name:'朱子轩',act:'point'},
      {say:['xinbo','就这点破事？'],act:'gesture'},
      {say:['zhu','简单？车里有定位，车主有枪，条子还跟他熟得很。'],name:'朱子轩',act:'lean'},
      {shot:'close'},
      {say:['xinbo','……行吧，那确实挺简单。'],dur:2.2},
      {enter:'jiaxuan',x:.85,act:'walk'},
      {shot:'low'},
      {say:['jiaxuan','钥匙在哪？'],act:'point'},
      {say:['zhu','二楼办公室。别弄出人命，除非他们先动手。'],name:'朱子轩',act:'gesture'},
      {shake:4},
      {trans:'cut'},
      {wait:.2}
    ],'chaoxi',async()=>{
      const pick=await STORY.askChoice('车行后门有两个保安。怎么进去？',[
        '装成来看车的客户，从前门混进去',
        '撬开后门，直接上楼抢钥匙'
      ]);
      const drive=()=>{
        SIDE.cut(c,[
          {say:['xinbo','钥匙到手。好家伙，这车……比照片上还新。'],dur:2.6},
          {enter:'jiaxuan',x:.72},
          {shot:'close'},
          {say:['jiaxuan','别磨蹭了，上车。定位器还响着呢。'],act:'point'},
          {shake:5},
          {say:['xinbo','响就响呗，反正追不上咱们。'],act:'rear'},
          {trans:'cut'}
        ],'chaoxi',()=>{
          RACE.start({obj:'把车开到码头交货',goal:2300,speed:470,chase:true,
            lines:[{at:420,who:'xinbo',text:'后视镜里那辆黑车，从车行就跟上了。'},
                   {at:1200,who:'jiaxuan',text:'别回头，踩你的油门。'},
                   {at:1900,who:'xinbo',text:'伪人在码头等。迟到一分钟，价钱砍一半。'}]},r=>{
            if(!r.win){done(false);return}
            SIDE.cut(c,[
              {trans:'fade'},
              {say:['','码头 · 交货点'],dur:1.6},
              {enter:'lu',x:.7,act:'walk'},
              {enter:'xinbo',x:.3,act:'walk'},
              {shot:'two'},
              {say:['lu','车不错。钱在这——先给一半。'],name:'伪人',act:'gesture'},
              {say:['xinbo','说好的就给一半？'],act:'point'},
              {say:['lu','车是脏的，我得洗。洗车不花钱啊？'],name:'伪人',act:'lean'},
              {shot:'close'},
              {say:['xinbo','（手指搭上枪套）'],dur:1.8}
            ],'dock',async()=>{
              const p2=await STORY.askChoice('伪人只肯掏一半的钱。',[
                '「你自己洗去吧。」（掏枪）',
                '「行，一半就一半，交个朋友。」'
              ]);
              if(p2===1){
                SIDE.bonus=-60;
                SIDE.cut(c,[
                  {say:['lu','识相。下回还找你。'],name:'伪人',act:'gesture'},
                  {enter:'jiaxuan',x:.78},
                  {say:['jiaxuan','你直接少拿了六成。'],act:'lean'},
                  {say:['xinbo','换条命，值。'],dur:2.2},
                  {trans:'dip'},
                  {say:['','车交出去了。账没结清，但人活着回来了。'],dur:2.8}
                ],'dock',()=>done(true));
                return;
              }
              SIDE.cut(c,[
                {shake:5},
                {say:['lu','操，你他妈敬酒不吃——'],name:'伪人',act:'rear',urgent:true},
                {burst:1},
                {say:['xinbo','那敬酒你留着自己喝。'],act:'point'},
                {enter:'jiaxuan',x:.8},
                {shot:'low'},
                {say:['jiaxuan','先打完，再谈价。'],act:'point'},
                {trans:'cut'}
              ],'dock',()=>{
                SHOOT.start({px:110,py:520,char:'xinbo',arena:{x:0,y:0,w:1250,h:720},
                  walls:[{x:320,y:120,w:60,h:460},{x:760,y:180,w:60,h:440}],
                  obj:'干掉黑吃黑的伪人',killN:10,bg:roomBG('#101820','#0a0f14'),reward:0,
                  enemies:[
                    {x:1150,y:160,type:'dasher'},{x:1150,y:560,type:'rusher'},{x:900,y:360,type:'shotgun'},
                    {x:1050,y:260,type:'thrower'},{x:1000,y:520,type:'grenadier'},{x:820,y:160,type:'sniper'},
                    {x:680,y:560,type:'shielded'},{x:760,y:300,type:'dasher'},{x:1120,y:420,type:'berserker'},
                    {x:1180,y:360,hp:300,boss:true,name:'伪人',c:'#d8c478',c2:'#8a7a3a',dmg:10,spd:88,shootR:460}
                  ]},r2=>{
                  if(!r2.win){done(false);return}
                  SIDE.cut(c,[
                    {trans:'dip'},
                    {shot:'close'},
                    {say:['lu','……钱在……后备箱里……'],name:'伪人',act:'lie'},
                    {enter:'xinbo',x:.35},
                    {say:['xinbo','早这么说不就得了。'],dur:2.2},
                    {enter:'jiaxuan',x:.6},
                    {say:['jiaxuan','朱子轩要车，没说要命。这单，算咱们多送的。'],dur:3},
                    {say:['','后备箱里除了钱，还有一张写满车牌号的纸。'],dur:3},
                    {say:['xinbo','（这纸上的车……怎么全挂在任为华名下？）'],dur:3.2},
                    {trans:'dip'},
                    {say:['','支线一 · 有借有还 —— 完'],dur:2.2}
                  ],'dock',()=>done(true));
                });
              });
            });
          });
        });
      };
      if(pick===0){
        SNEAK.start({px:150,py:540,obj:'摸进车行二楼，拿到车钥匙',goal:{x:1180,y:160},
          arena:{x:60,y:60,w:1200,h:600},
          guards:[
            {x:420,y:240,a0:-.5,a1:1,a:0,range:230,fov:.5,spd:.45,name:'保安'},
            {x:700,y:500,a0:1.4,a1:3,a:1.4,range:210,fov:.45,spd:.5,name:'巡逻'},
            {x:900,y:300,a0:2.8,a1:4.4,a:2.8,range:220,fov:.5,spd:.42,name:'保安'},
            {x:560,y:120,a0:4.2,a1:5.6,a:4.2,range:200,fov:.45,spd:.55,name:'便衣'},
            {x:1080,y:520,a0:3.4,a1:5,a:3.4,range:210,fov:.45,spd:.4,name:'保安'}
          ]},r=>{
          if(!r.win){DLG.say('xinbo','操，被认出来了！先撤，改天再来。',{dur:2000,color:'#7fe08a'});setTimeout(()=>done(false),2100);return}
          drive();
        });
      }else{
        SHOOT.start({px:110,py:500,char:'xinbo',arena:{x:0,y:0,w:1200,h:700},
          walls:tables({x:80,y:80,w:1040,h:540},2,4),
          obj:'打穿车行，抢走钥匙',killN:9,bg:roomBG('#1a1c22','#131419'),reward:0,
          enemies:[
            {x:1000,y:200,type:'rusher'},{x:1000,y:520,type:'dasher'},{x:840,y:360,type:'shotgun'},
            {x:720,y:180,type:'thrower'},{x:1120,y:340,type:'grenadier'},{x:860,y:560,type:'sniper'},
            {x:640,y:420,type:'shielded'},{x:940,y:120,type:'dasher'},
            {x:1120,y:420,hp:280,boss:true,name:'车行老板',c:'#4aa3ff',c2:'#2b6cb8',dmg:9,spd:84,shootR:440}
          ]},r=>{r.win?drive():done(false)});
      }
    });
  },
  /* 支线二：珠宝店那票 */
  jewel(done){
    const c=STORY.side[1];
    SIDE.cut(c,[
      {trans:'dip'},
      {shot:'dutch'},
      {say:['','霓虹街 · 珠宝店后巷 · 凌晨一点'],dur:2.2},
      {say:['','朱子轩把平面图按在引擎盖上，用手电压着。'],dur:3.6},
      {enter:'zhu',x:.3,act:'walk'},
      {enter:'xinbo',x:.65,act:'walk'},
      {shot:'high'},
      {say:['zhu','店里今晚就两个保安。柜子里的货，够咱们歇半年。'],name:'朱子轩',act:'point'},
      {say:['xinbo','那还等个屁？'],act:'gesture'},
      {say:['zhu','等你想明白：是悄没声地拿，还是砸柜子听警报唱歌。'],name:'朱子轩',act:'lean'},
      {enter:'jiaxuan',x:.85,act:'walk'},
      {shot:'close'},
      {say:['jiaxuan','我就拿块表，别的一概不碰。'],act:'point'},
      {say:['zhu','表在三号柜。你拿你的，剩下我们的。'],name:'朱子轩'},
      {shake:4},
      {burst:1},
      {trans:'cut'},
      {wait:.2}
    ],'jewel',async()=>{
      const pick=await STORY.askChoice('今晚怎么弄？',[
        '先断电，摸黑撬柜 —— 不见血',
        '直接砸柜台 —— 快，但警报会响'
      ]);
      const vault=()=>{
        SIDE.cut(c,[
          {trans:'fade'},
          {shake:8},
          {burst:1},
          {flash:.4},
          {say:['','嗡——警报响了。整条街的灯一下子全亮。'],dur:2.8},
          {enter:'xinbo',x:.35},
          {say:['xinbo','柜子开了，保险箱还在！快！'],act:'rear',urgent:true},
          {enter:'zhu',x:.7},
          {shot:'two'},
          {say:['zhu','三分钟。拿完就撤。'],name:'朱子轩',act:'point'},
          {trans:'cut'}
        ],'jewel',()=>{
          QTE.run([
            {key:'KeyJ',n:6,limit:6,text:'连按 J，撬开保险柜',sub:'螺丝刀在锁芯里打滑',
              onDone:()=>{AU.explosion&&AU.explosion();G.setShake(6)}},
            {auto:2,text:'锁芯「咔」地一转。',sub:'柜门弹开，里面不是珠宝——是一沓账本和几袋现金'},
            {auto:3,text:'朱子轩：「账本比钻石值钱。」',sub:'他把账本塞进怀里，现金扔给你'},
            {auto:2,text:'后门传来撞门声。'},
            {auto:2.2,text:'「条子到了！撤！」'}
          ],(ctx,s)=>{
            SCENES.draw('jewel');
            const w=W(),h=H();
            ctx.fillStyle='#2c3138';ctx.fillRect(w*.56,h*.62,w*.12,h*.2);
            ctx.strokeStyle='#d8c478';ctx.lineWidth=3;
            ctx.fillStyle='#d8c478';ctx.font='900 14px "PingFang SC",sans-serif';ctx.textAlign='center';
            ctx.fillText('保险柜',w*.62,h*.77);
            if(s.i<=0)for(let i=0;i<12;i++){ctx.fillStyle='#ffd24d';
              ctx.fillRect(w*.62+rand(-34,34),h*.69+rand(-24,24),2,2)}
            drawActor(w*.4,h*.8,{c:'#7fe08a',c2:'#3e9e52',face:1});
            drawActor(w*.76,h*.8,{c:'#c58bff',c2:'#7a4ab8',face:-1});
          },()=>{
            CHASE.start({obj:'带着账本冲出珠宝店',pursuers:4,gap:280,dist:3600,char:'xinbo',indoor:true},r=>{
              if(!r.win){done(false);return}
              SIDE.cut(c,[
                {trans:'fade'},
                {say:['','老仓库后巷 · 甩掉条子'],dur:1.8},
                {enter:'zhu',x:.35,act:'walk'},
                {enter:'xinbo',x:.66,act:'walk'},
                {shot:'two'},
                {say:['zhu','账本归我，现金你们分。'],name:'朱子轩',act:'gesture'},
                {say:['xinbo','（把袋子往地上一倒）……操，不少。'],dur:2.4},
                {shot:'close'},
                {say:['xinbo','（趁朱子轩转身，顺手把一颗钻石塞进了口袋。）'],dur:3}
              ],'canteen',async()=>{
                const p2=await STORY.askChoice('那颗钻石，咋整？',[
                  '悄悄留下 —— 谁也不会知道',
                  '放回去 —— 按规矩分'
                ]);
                if(p2===0){
                  SIDE.bonus=40;
                  SIDE.cut(c,[
                    {say:['zhu','数对上了，收工。'],name:'朱子轩',act:'gesture'},
                    {enter:'jiaxuan',x:.15},
                    {say:['jiaxuan','（看了刘鑫博一眼，什么也没说。）'],dur:2.8,act:'lean'},
                    {say:['xinbo','（他是不是瞅见了？）'],dur:2.4},
                    {trans:'dip'},
                    {say:['','支线二 · 珠宝店那票 —— 完'],dur:2.2}
                  ],'canteen',()=>done(true));
                }else{
                  SIDE.bonus=0;
                  SIDE.cut(c,[
                    {say:['xinbo','（把钻石放回袋子。）'],dur:2},
                    {say:['zhu','多一颗少一颗，老子都数得出来。'],name:'朱子轩',act:'lean'},
                    {say:['xinbo','……所以才放回去。'],dur:2.4},
                    {enter:'jiaxuan',x:.15},
                    {say:['jiaxuan','规矩比钱难挣。记住。'],dur:2.8,act:'point'},
                    {trans:'dip'},
                    {say:['','支线二 · 珠宝店那票 —— 完'],dur:2.2}
                  ],'canteen',()=>done(true));
                }
              });
            });
          });
        });
      };
      if(pick===0){
        SNEAK.start({px:150,py:540,obj:'断电摸进珠宝店，撬开三号柜',goal:{x:1170,y:150},
          arena:{x:60,y:60,w:1200,h:600},
          guards:[
            {x:430,y:220,a0:-.6,a1:.9,a:0,range:235,fov:.5,spd:.42,name:'保安'},
            {x:720,y:480,a0:1.3,a1:3.1,a:1.3,range:215,fov:.45,spd:.5,name:'巡逻'},
            {x:960,y:320,a0:2.7,a1:4.5,a:2.7,range:220,fov:.5,spd:.46,name:'保安'},
            {x:600,y:120,a0:4.1,a1:5.6,a:4.1,range:200,fov:.45,spd:.52,name:'便衣'},
            {x:1080,y:520,a0:3.2,a1:5.1,a:3.2,range:210,fov:.45,spd:.4,name:'保安'}
          ]},r=>{r.win?vault():done(false)});
      }else{
        SHOOT.start({px:110,py:520,char:'xinbo',arena:{x:0,y:0,w:1250,h:720},
          walls:[{x:340,y:110,w:60,h:470},{x:780,y:180,w:60,h:460}],
          obj:'砸开柜台，抢光珠宝',killN:12,bg:roomBG('#1a1420','#0f0a12'),reward:0,
          enemies:[
            {x:1150,y:150,type:'dasher'},{x:1150,y:580,type:'rusher'},{x:980,y:360,type:'shotgun'},
            {x:1060,y:220,type:'thrower'},{x:1040,y:520,type:'grenadier'},{x:840,y:160,type:'sniper'},
            {x:700,y:580,type:'shielded'},{x:900,y:420,type:'dasher'},{x:760,y:260,type:'berserker'},
            {x:1120,y:440,type:'rusher'},{x:620,y:400,type:'thrower'},
            {x:1180,y:340,hp:340,boss:true,name:'夜班经理',c:'#c58bff',c2:'#7a4ab8',dmg:10,spd:90,shootR:470}
          ]},r=>{r.win?vault():done(false)});
      }
    });
  },
  /* 支线三：铁皮保镖 */
  armored(done){
    const c=STORY.side[2];
    SIDE.cut(c,[
      {trans:'dip'},
      {shot:'low'},
      {say:['','码头区 · 三号泊位'],dur:1.8},
      {say:['','任为华的人在冷库外等。桌上摊着一张押运路线图。'],dur:3.6},
      {enter:'ren',x:.7,act:'walk'},
      {enter:'jiaxuan',x:.28,act:'walk'},
      {shot:'two'},
      {say:['ren','每周三，一辆铁皮车从码头过。里头压着三百万现钞。'],name:'任为华',act:'point'},
      {say:['jiaxuan','你冲钱来的，还是冲车？'],act:'gesture'},
      {say:['ren','两样都要。车归你们，钱归我。'],name:'任为华',act:'lean'},
      {enter:'xinbo',x:.48,act:'walk'},
      {shot:'close'},
      {say:['xinbo','（操，又是这种「归你们」的破活儿。）'],dur:2.6},
      {say:['ren','别想太多。干完这票，够你们歇一年的。'],name:'任为华',act:'gesture'},
      {shake:5},
      {burst:1},
      {trans:'cut'},
      {wait:.2}
    ],'dock',()=>{
      RACE.start({obj:'追上并截停押运车',goal:2500,speed:480,chase:true,
        lines:[{at:400,who:'xinbo',text:'前面那辆铁皮车，就是它。'},
               {at:1200,who:'jiaxuan',text:'别撞尾，撞侧门。里面的人怕翻车。'},
               {at:2000,who:'xinbo',text:'它开始加速了！'}]},r=>{
        if(!r.win){done(false);return}
        SIDE.cut(c,[
          {trans:'fade'},
          {shake:8},
          {shot:'dutch'},
          {say:['','两车并排。押运车的侧门就在眼前。'],dur:2.6},
          {enter:'jiaxuan',x:.35},
          {say:['jiaxuan','贴上去！老子跳过去！'],act:'point',urgent:true},
          {enter:'xinbo',x:.62},
          {say:['xinbo','你他妈疯了？！'],act:'rear'},
          {shake:10},
          {burst:1},
          {trans:'cut'}
        ],'dock',()=>{
          QTE.run([
            {key:'KeyJ',n:6,limit:5,text:'连按 J，把押运车别向护栏',sub:'方向盘在抖，轮胎在尖叫',
              onDone:()=>{AU.explosion&&AU.explosion();G.setShake(10)}},
            {auto:2,text:'铁皮车撞上护栏，滑出十几米。',sub:'后门弹开，现金袋滚了一地'},
            {auto:3,text:'押运员举着霰弹枪从车里爬出来。',sub:'「你们知道这是谁的钱吗？」'}
          ],(ctx,s)=>{
            SCENES.draw('dock');
            const w=W(),h=H();
            SCENES.car(w*.46,h*.72,'#2a3038',1,1.9);
            if(s.i>=1){ctx.fillStyle='rgba(255,210,120,.8)';
              for(let i=0;i<8;i++)ctx.fillRect(w*.5+rand(-50,50),h*.66+rand(-10,30),rand(3,8),3)}
            drawActor(w*.28,h*.78,{c:'#4aa3ff',c2:'#2b6cb8',face:1,gun:true});
            drawActor(w*.7,h*.78,{c:'#7fe08a',c2:'#3e9e52',face:-1,gun:true});
          },()=>{
            SHOOT.start({px:110,py:520,char:'jiaxuan',arena:{x:0,y:0,w:1300,h:740},
              walls:[{x:360,y:120,w:70,h:470},{x:820,y:180,w:70,h:460}],
              obj:'干掉押运队，守住现金',killN:13,bg:roomBG('#101820','#0a0f14'),reward:0,
              enemies:[
                {x:1180,y:140,type:'dasher'},{x:1180,y:600,type:'rusher'},{x:1000,y:360,type:'shotgun'},
                {x:1080,y:220,type:'thrower'},{x:1040,y:540,type:'grenadier'},{x:860,y:160,type:'sniper'},
                {x:720,y:600,type:'shielded'},{x:940,y:420,type:'dasher'},{x:800,y:280,type:'berserker'},
                {x:1140,y:460,type:'rusher'},{x:640,y:400,type:'thrower'},{x:880,y:520,type:'shotgun'},
                {x:1200,y:340,hp:360,boss:true,name:'押运队长',c:'#ff8a5c',c2:'#8a3a1e',dmg:11,spd:92,shootR:480}
              ],onKill:(s,e)=>{
                if(s.kills===5&&!s._bk){s._bk=true;DLG.say('xinbo','操！后门又冲下来一车人！他们叫增援了！',{dur:2200,color:'#7fe08a'})}
              }},r2=>{
              if(!r2.win){done(false);return}
              SIDE.cut(c,[
                {shake:7},
                {trans:'fade'},
                {say:['','远处传来第二辆车的引擎声。'],dur:2.2},
                {enter:'xinbo',x:.4},
                {say:['xinbo','钱装车，人上车。别他妈贪！'],act:'point'},
                {say:['','他们把现金袋塞进后备箱，警笛声从码头另一头压过来。'],dur:3.2},
                {trans:'cut'}
              ],'dock',()=>{
                CHASE.start({obj:'带着现金撤离码头',pursuers:3,gap:270,dist:3200},r3=>{
                  if(!r3.win){done(false);return}
                  SIDE.cut(c,[
                    {trans:'dip'},
                    {enter:'ren',x:.72,act:'walk'},
                    {enter:'xinbo',x:.32,act:'walk'},
                    {shot:'two'},
                    {say:['ren','钱呢？'],name:'任为华',act:'point'},
                    {say:['xinbo','后备箱里。一袋没少。'],dur:2.2},
                    {say:['ren','车呢？'],name:'任为华'},
                    {enter:'jiaxuan',x:.5},
                    {say:['jiaxuan','扔码头了。没时间拖。'],act:'lean'},
                    {shake:4},
                    {say:['ren','那就从你们那份里扣。'],name:'任为华',act:'gesture'},
                    {shot:'close'},
                    {say:['xinbo','（这老娘们算得比秤还精。）'],dur:2.6}
                  ],'dock',async()=>{
                    const p=await STORY.askChoice('任为华的人开始点钱了。你怎么弄？',[
                      '照说好的交七成，一分不少',
                      '先扣下一成 —— 当兄弟们的辛苦费'
                    ]);
                    if(p===1){
                      SIDE.bonus=80;
                      SIDE.cut(c,[
                        {say:['xinbo','（趁他们点钱的空档，抽出一沓塞进内袋。）'],dur:2.8},
                        {say:['jiaxuan','你手够快的。'],act:'lean'},
                        {say:['xinbo','跟她学的。'],dur:2},
                        {trans:'dip'},
                        {say:['','支线三 · 铁皮保镖 —— 完'],dur:2.2}
                      ],'dock',()=>done(true));
                    }else{
                      SIDE.bonus=0;
                      SIDE.cut(c,[
                        {say:['xinbo','七成，一袋都不少。'],dur:2.2},
                        {say:['ren','行。下次还找你们。'],name:'任为华',act:'gesture'},
                        {enter:'jiaxuan',x:.5},
                        {say:['jiaxuan','（下次？她连这次都没打算让我们囫囵个儿走出去。）'],dur:3.2,act:'lean'},
                        {trans:'dip'},
                        {say:['','支线三 · 铁皮保镖 —— 完'],dur:2.2}
                      ],'dock',()=>done(true));
                    }
                  });
                });
              });
            });
          });
        });
      });
    });
  },
  /* 支线四：请君入瓮 */
  kidnap(done){
    const c=STORY.side[3];
    SIDE.cut(c,[
      {trans:'dip'},
      {shot:'wide'},
      {say:['','老城区 · 杨嘉凯的安全屋'],dur:1.8},
      {say:['','桌上摆着一张照片：一个戴眼镜的中年人，站在会计事务所门口。'],dur:3.8},
      {enter:'ren',x:.25,act:'walk'},
      {enter:'jiakai',x:.62,act:'walk'},
      {shot:'two'},
      {say:['ren','这人手里有本账。账上有我，也有乌鸡。'],name:'任为华',act:'point'},
      {say:['jiakai','所以你要的是他的账，还是他这个人？'],act:'gesture'},
      {say:['ren','都要。人活着带回来，账自己会开口。'],name:'任为华',act:'lean'},
      {enter:'xinbo',x:.85,act:'walk'},
      {shot:'close'},
      {say:['xinbo','（绑人。这回连「脏活」俩字都省了。）'],dur:2.8},
      {say:['ren','别摆那张臭脸。你们拿钱，我拿人。'],name:'任为华',act:'gesture'},
      {shake:4},
      {trans:'cut'},
      {wait:.2}
    ],'home',()=>{
      SNEAK.start({px:150,py:540,obj:'摸进安全屋，别惊动保镖',goal:{x:1170,y:150},
        arena:{x:60,y:60,w:1200,h:600},
        guards:[
          {x:420,y:220,a0:-.6,a1:.9,a:0,range:230,fov:.5,spd:.44,name:'保镖'},
          {x:720,y:480,a0:1.2,a1:3,a:1.2,range:215,fov:.45,spd:.5,name:'巡逻'},
          {x:960,y:300,a0:2.6,a1:4.4,a:2.6,range:220,fov:.5,spd:.46,name:'保镖'},
          {x:580,y:120,a0:4.1,a1:5.5,a:4.1,range:200,fov:.45,spd:.52,name:'便衣'},
          {x:1080,y:520,a0:3.3,a1:5.1,a:3.3,range:210,fov:.45,spd:.4,name:'保镖'}
        ]},r=>{
        if(!r.win){done(false);return}
        SIDE.cut(c,[
          {trans:'fade'},
          {shake:6},
          {enter:'lu',x:.75,act:'run'},
          {say:['lu','你们是谁？！我已经报警了！'],name:'伪人',act:'rear',urgent:true},
          {enter:'xinbo',x:.4,act:'walk'},
          {shot:'two'},
          {say:['xinbo','报啊。先把账本给我放下。'],act:'point'},
          {say:['lu','账本不在我这儿——在我保镖手里！'],name:'伪人',yell:true},
          {shake:7},
          {say:['','楼下的保镖听见动静，一窝蜂冲上来。'],dur:2.6},
          {trans:'cut'}
        ],'home',()=>{
          SHOOT.start({px:110,py:520,char:'xinbo',arena:{x:0,y:0,w:1250,h:720},
            walls:[{x:340,y:110,w:60,h:470},{x:780,y:180,w:60,h:460}],
            obj:'清掉冲上来的保镖',killN:12,bg:roomBG('#1c1a16','#12100d'),reward:0,
            enemies:[
              {x:1160,y:160,type:'dasher'},{x:1160,y:580,type:'rusher'},{x:980,y:360,type:'shotgun'},
              {x:1060,y:220,type:'thrower'},{x:1040,y:520,type:'grenadier'},{x:840,y:160,type:'sniper'},
              {x:700,y:580,type:'shielded'},{x:900,y:420,type:'dasher'},{x:760,y:280,type:'berserker'},
              {x:1120,y:440,type:'rusher'},{x:620,y:400,type:'thrower'},
              {x:1200,y:340,hp:340,boss:true,name:'保镖头子',c:'#8a94a6',c2:'#4a5560',dmg:11,spd:92,shootR:470}
            ]},r2=>{
            if(!r2.win){done(false);return}
            SIDE.cut(c,[
              {trans:'dip'},
              {shake:5},
              {enter:'lu',x:.62,act:'walk'},
              {say:['lu','别杀我！账本给你们，都给你们！'],name:'伪人',act:'rear',urgent:true},
              {enter:'jiaxuan',x:.3},
              {shot:'two'},
              {say:['jiaxuan','上车。自己走，还是我让人抬你走。'],act:'point'},
              {say:['lu','……我自己走。'],name:'伪人',act:'lean'},
              {say:['','后备箱「砰」地合上。'],dur:2},
              {trans:'cut'}
            ],'home',()=>{
              RACE.start({obj:'把伪人送出城',goal:2800,speed:490,chase:true,maxHit:3,
                lines:[{at:400,who:'xinbo',text:'后备箱里那位，一路都在敲。'},
                       {at:1100,who:'jiaxuan',text:'让他敲。敲累了就不敲了。'},
                       {at:1800,who:'xinbo',text:'后面两辆黑车，从安全屋就跟着。'},
                       {at:2400,who:'jiaxuan',text:'那就别让他们跟到收费站。'}]},r3=>{
                if(!r3.win){done(false);return}
                SIDE.cut(c,[
                  {trans:'fade'},
                  {say:['','城郊 · 废弃收费站'],dur:1.8},
                  {enter:'ren',x:.72,act:'walk'},
                  {enter:'xinbo',x:.32,act:'walk'},
                  {shot:'two'},
                  {say:['ren','人呢？'],name:'任为华',act:'point'},
                  {say:['xinbo','后备箱里。活着，没缺零件。'],dur:2.4},
                  {say:['ren','账本呢？'],name:'任为华'},
                  {say:['xinbo','他说记脑子里了。'],dur:2.2},
                  {shot:'close'},
                  {say:['ren','那就把他脑子也带回来。'],name:'任为华',act:'lean'},
                  {shake:5},
                  {say:['xinbo','（她说这话，眼睛都不带眨一下的。）'],dur:3}
                ],'cliff',async()=>{
                  const p=await STORY.askChoice('任为华要人。这伪人知道的太多了。',[
                    '交给任为华 —— 拿钱走人',
                    '半路放他走 —— 当积点德'
                  ]);
                  if(p===1){
                    SIDE.bonus=-40;
                    SIDE.cut(c,[
                      {say:['xinbo','（打开后备箱，割断绳子。）'],dur:2.4},
                      {say:['lu','为什么？'],name:'伪人',act:'gesture'},
                      {say:['xinbo','因为你跟我一样，都是被人当枪使的。滚！'],dur:3},
                      {enter:'jiaxuan',x:.7},
                      {say:['jiaxuan','任为华那儿怎么交代？'],act:'lean'},
                      {say:['xinbo','就说半道上让他跑了。'],dur:2.2},
                      {trans:'dip'},
                      {say:['','支线四 · 请君入瓮 —— 完'],dur:2.2}
                    ],'cliff',()=>done(true));
                  }else{
                    SIDE.bonus=80;
                    SIDE.cut(c,[
                      {say:['xinbo','（把人从后备箱里拖出来，推给任为华的人。）'],dur:2.6},
                      {say:['lu','你们不得好死！'],name:'伪人',yell:true},
                      {enter:'jiaxuan',x:.7},
                      {say:['jiaxuan','（看着车尾灯消失在路口。）'],dur:2.6,act:'lean'},
                      {say:['xinbo','（操，这钱拿着有点烫手。）'],dur:2.6},
                      {trans:'dip'},
                      {say:['','支线四 · 请君入瓮 —— 完'],dur:2.2}
                    ],'cliff',()=>done(true));
                  }
                });
              });
            });
          });
        });
      });
    });
  },
  /* 支线五：最后一票 */
  lastJob(done){
    const c=STORY.side[4];
    SIDE.cut(c,[
      {trans:'dip'},
      {shot:'top'},
      {say:['','码头区 · 废弃集装箱堆场 · 凌晨三点'],dur:2.4},
      {say:['','朱子轩把最后一票的图纸铺在集装箱顶上，四个人围着它。'],dur:3.8},
      {enter:'zhu',x:.28,act:'walk'},
      {enter:'jiaxuan',x:.46,act:'walk'},
      {enter:'jiakai',x:.64,act:'walk'},
      {enter:'xinbo',x:.82,act:'walk'},
      {shot:'wide'},
      {say:['zhu','金库在堆场最里头。先断电，再开门，最后走水路。'],name:'朱子轩',act:'point'},
      {say:['jiakai','说得跟逛超市似的。'],act:'gesture'},
      {say:['zhu','超市可没人拿枪追你。'],name:'朱子轩',act:'lean'},
      {shot:'close'},
      {say:['jiaxuan','断电我去。你们给我守住金库门口。'],act:'point'},
      {say:['xinbo','那我呢？'],act:'gesture'},
      {say:['jiaxuan','你跟着我。今晚谁也别想单干。'],dur:3},
      {shake:5},
      {burst:1},
      {flash:.3},
      {trans:'cut'},
      {wait:.2}
    ],'dock',()=>{
      SNEAK.start({px:150,py:540,obj:'潜进堆场，切断金库电源',goal:{x:1170,y:150},
        arena:{x:60,y:60,w:1200,h:600},
        guards:[
          {x:420,y:220,a0:-.6,a1:.9,a:0,range:235,fov:.5,spd:.42,name:'守卫'},
          {x:720,y:480,a0:1.2,a1:3,a:1.2,range:215,fov:.45,spd:.5,name:'巡逻'},
          {x:960,y:300,a0:2.6,a1:4.4,a:2.6,range:220,fov:.5,spd:.46,name:'守卫'},
          {x:580,y:120,a0:4.1,a1:5.5,a:4.1,range:200,fov:.45,spd:.52,name:'便衣'},
          {x:1080,y:520,a0:3.3,a1:5.1,a:3.3,range:210,fov:.45,spd:.4,name:'守卫'}
        ]},r=>{
        if(!r.win){done(false);return}
        SIDE.cut(c,[
          {trans:'fade'},
          {shot:'close'},
          {say:['jiaxuan','（手按在总闸上。）'],dur:2},
          {say:['jiaxuan','三、二、一——'],dur:2.2,act:'lean'},
          {shake:6},
          {burst:1},
          {flash:.45},
          {say:['','整片堆场同时黑了下去。只有远处的航标灯还亮着。'],dur:3.2},
          {trans:'cut'}
        ],'dock',()=>{
          QTE.run([
            {key:'KeyJ',n:5,limit:6,text:'连按 J，拉下总闸',sub:'闸刀锈死了，得用整个人的重量',
              onDone:()=>{AU.explosion&&AU.explosion();G.setShake(8)}},
            {auto:2,text:'闸刀「咚」地落到底。',sub:'金库的电子锁开始倒计时重启'},
            {auto:3,text:'对讲机里传来一声：「谁在配电房？」',sub:'然后是一串脚步'},
            {auto:2.2,text:'「动手。」'}
          ],(ctx,s)=>{
            SCENES.draw('dock');
            const w=W(),h=H();
            ctx.fillStyle='#1e2a32';ctx.fillRect(w*.56,h*.5,26,90);
            ctx.fillStyle='#d8c478';ctx.fillRect(w*.56,h*.53+(s.i>0?40:0),26,8);
            if(s.i<=0)for(let i=0;i<14;i++){ctx.fillStyle='#9fe8ff';
              ctx.fillRect(w*.57+rand(-24,30),h*.55+rand(-28,28),2,3)}
            drawActor(w*.42,h*.8,{c:'#4aa3ff',c2:'#2b6cb8',face:1});
          },()=>{
            SHOOT.start({px:110,py:520,char:'jiaxuan',arena:{x:0,y:0,w:1350,h:760},
              walls:[{x:380,y:110,w:70,h:480},{x:820,y:180,w:70,h:470}],
              obj:'金库第一波 · 顶住守卫',killN:14,bg:roomBG('#0e1620','#080c10'),reward:0,
              enemies:[
                {x:1200,y:140,type:'dasher'},{x:1200,y:620,type:'rusher'},{x:1020,y:360,type:'shotgun'},
                {x:1100,y:220,type:'thrower'},{x:1060,y:540,type:'grenadier'},{x:880,y:160,type:'sniper'},
                {x:740,y:620,type:'shielded'},{x:960,y:420,type:'dasher'},{x:820,y:280,type:'berserker'},
                {x:1160,y:460,type:'rusher'},{x:660,y:400,type:'thrower'},{x:900,y:520,type:'shotgun'},
                {x:1080,y:300,type:'dasher'},
                {x:1220,y:340,hp:360,boss:true,name:'堆场主管',c:'#8a94a6',c2:'#4a5560',dmg:11,spd:92,shootR:480}
              ]},r2=>{
              if(!r2.win){done(false);return}
              SIDE.cut(c,[
                {trans:'dip'},
                {shot:'low'},
                {say:['','金库门缓缓升起。里面没有金条，只有一排排铁皮柜。'],dur:3},
                {enter:'zhu',x:.6,act:'walk'},
                {say:['zhu','柜子里是账本、现金，还有任为华跟乌鸡的底片。'],name:'朱子轩',act:'point'},
                {enter:'jiakai',x:.78,act:'walk'},
                {say:['jiakai','这一票够他俩一起完蛋。'],act:'gesture'},
                {shake:6},
                {say:['xinbo','别他妈高兴太早——门外又来人了！'],act:'rear',urgent:true},
                {trans:'cut'}
              ],'storage',()=>{
                SHOOT.start({px:110,py:520,char:'jiaxuan',arena:{x:0,y:0,w:1400,h:780},
                  walls:[{x:380,y:110,w:60,h:470},{x:800,y:180,w:60,h:460}],
                  obj:'最后一波 · 守住金库',killN:15,bg:roomBG('#1a1620','#0f0b12'),reward:0,
                  allies:[{char:'jiakai',dx:-50,dy:-40},{char:'xinbo',dx:-50,dy:40}],
                  enemies:[
                    {x:1240,y:140,type:'dasher'},{x:1240,y:640,type:'rusher'},{x:1060,y:360,type:'shotgun'},
                    {x:1140,y:220,type:'thrower'},{x:1100,y:540,type:'grenadier'},{x:920,y:160,type:'sniper'},
                    {x:780,y:640,type:'shielded'},{x:1000,y:420,type:'dasher'},{x:860,y:280,type:'berserker'},
                    {x:1200,y:460,type:'rusher'},{x:700,y:400,type:'thrower'},{x:940,y:520,type:'shotgun'},
                    {x:1120,y:300,type:'dasher'},{x:820,y:160,type:'grenadier'},
                    {x:1260,y:380,hp:400,boss:true,name:'任为华的私兵',c:'#ff7fb1',c2:'#c44a80',dmg:12,spd:96,shootR:490}
                  ],onKill:(s,e)=>{
                    if(s.kills===7&&!s._bk){s._bk=true;DLG.say('jiakai','朱子轩！你车呢？！再不来我们全得埋在这儿！',{dur:2400,color:'#ffb347'})}
                  }},r3=>{
                  if(!r3.win){done(false);return}
                  SIDE.cut(c,[
                    {trans:'fade'},
                    {shake:8},
                    {say:['','集装箱后面，一辆货车亮起大灯。'],dur:2.4},
                    {enter:'zhu',x:.75},
                    {say:['zhu','上车！账本先扔上来！'],name:'朱子轩',act:'point',yell:true},
                    {enter:'xinbo',x:.4},
                    {say:['xinbo','这一票，够咱们离开圣洛了。'],dur:2.8},
                    {trans:'cut'}
                  ],'dock',()=>{
                    CHASE.start({obj:'带着最后一票撤离码头',pursuers:5,gap:300,dist:3800},r4=>{
                      if(!r4.win){done(false);return}
                      SIDE.cut(c,[
                        {trans:'dip'},
                        {shot:'wide'},
                        {say:['','后山断崖 · 天亮前'],dur:2.2},
                        {enter:'jiaxuan',x:.25},
                        {enter:'jiakai',x:.45},
                        {enter:'xinbo',x:.65},
                        {enter:'zhu',x:.85},
                        {shot:'two'},
                        {say:['zhu','钱、账本、底片，都在这儿。怎么分，你们说了算。'],name:'朱子轩',act:'gesture'},
                        {say:['jiakai','我没意见。'],act:'lean'},
                        {say:['jiaxuan','我也没。'],dur:2},
                        {say:['xinbo','（三个人都盯着你。）'],dur:2.4,act:'gesture'},
                        {shake:4}
                      ],'cliff',async()=>{
                        const p=await STORY.askChoice('最后一票。钱怎么分？',[
                          '三份平分 —— 谁也不欠谁',
                          '多给范家轩和杨嘉凯 —— 这些年他们扛得多',
                          '留作下次的本钱 —— 先别急着散'
                        ]);
                        if(p===1)SIDE.bonus=60;
                        if(p===2)SIDE.bonus=120;
                        const tail=p===1?[
                          {say:['xinbo','我拿小份。这些年，你们扛得比我多。'],dur:3},
                          {say:['jiaxuan','……你小子，学会算账了。'],act:'lean'},
                          {say:['jiakai','少来这套。钱拿着，酒你请。'],act:'gesture'}
                        ]:p===2?[
                          {say:['xinbo','先别分。留着，下次干票更大的。'],dur:2.8},
                          {say:['zhu','这才像个领头的。'],name:'朱子轩',act:'gesture'},
                          {say:['jiaxuan','下次？我还以为这是最后一票。'],act:'lean'},
                          {say:['xinbo','圣洛这地方，哪有什么最后一票。'],dur:2.8}
                        ]:[
                          {say:['xinbo','三份。谁也别多拿。'],dur:2.2},
                          {say:['jiaxuan','痛快。'],act:'lean'},
                          {say:['jiakai','那今晚谁请酒？'],act:'gesture'},
                          {say:['xinbo','猜拳。'],dur:2}
                        ];
                        SIDE.cut(c,[
                          {burst:1},
                          {say:['','太阳从海面上升起来，把四个人的影子拉得很长。'],dur:3.2},
                          ...tail,
                          {trans:'dip'},
                          {say:['','支线五 · 最后一票 —— 完'],dur:2.4}
                        ],'cliff',()=>done(true));
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  }
};

/* ================= 结局专用：GTA5 式 2D 电影化辅助 ================= */
const ENDFILM={
  now(){return performance.now()/1000},
  grade(ctx,w,h,mode){
    if(mode==='storm'){ctx.fillStyle='rgba(34,82,128,.10)';ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(255,140,70,.05)';ctx.fillRect(0,0,w,h)}
    else if(mode==='dusk'){ctx.fillStyle='rgba(92,60,150,.09)';ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(255,170,90,.045)';ctx.fillRect(0,0,w,h)}
    else if(mode==='sunset'){ctx.fillStyle='rgba(255,150,70,.09)';ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(120,40,90,.05)';ctx.fillRect(0,0,w,h)}
  },
  grain(ctx,w,h,t){
    for(let i=0;i<110;i++){
      const x=(i*97+t*37)%w,y=(i*53+t*23)%h;
      ctx.fillStyle=i%3?'rgba(0,0,0,.10)':'rgba(255,255,255,.045)';
      ctx.fillRect(x,y,1,1);
    }
  },
  vignette(ctx,w,h){
    const vg=ctx.createRadialGradient(w/2,h/2,h*.32,w/2,h/2,h*.94);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(.7,'rgba(0,0,0,.16)');vg.addColorStop(1,'rgba(0,0,0,.68)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  },
  bars(ctx,w,h,k=.075){ctx.fillStyle='#000';ctx.fillRect(0,0,w,h*k);ctx.fillRect(0,h-h*k,w,h*k)},
  rain(ctx,w,h,t,n=110,alpha=.30,wind=.22){
    ctx.strokeStyle=`rgba(186,214,240,${alpha})`;ctx.lineWidth=1.15;ctx.lineCap='round';
    for(let i=0;i<n;i++){
      const sp=520+((i*37)%11)*46;
      const x=((i*137.5+t*sp*.55)%(w+320))-160;
      const y=((i*73.3+t*sp)%(h+140))-70;
      const len=11+((i*17)%5)*4;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-len*wind,y+len);ctx.stroke();
    }
  },
  windStreaks(ctx,w,h,t,alpha=.10){
    ctx.strokeStyle=`rgba(200,220,240,${alpha})`;ctx.lineWidth=1;
    for(let i=0;i<16;i++){
      const y=(i*61+t*46)%h;
      const x=(t*90+i*113)%(w+200)-100;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+170,y+8);ctx.stroke();
    }
  },
  embers(ctx,w,h,t,n=46,color='255,150,60',baseY){
    const by=baseY!=null?baseY:h*.9;
    for(let i=0;i<n;i++){
      const life=((t*.28+((i*61.7)%100)/100)%1);
      const x=w*.5+Math.sin(t*.7+i*1.7)*w*.36+((i*53)%40)-20;
      const y=by-life*h*.7+Math.sin(t*2.1+i)*9;
      ctx.fillStyle=`rgba(${color},${(1-life)*.85})`;
      ctx.beginPath();ctx.arc(x,y,1+((i*7)%3)*.7,0,7);ctx.fill();
    }
  },
  fogBands(ctx,w,h,t,color='140,165,190',alpha=.07){
    for(let i=0;i<3;i++){
      const y=h*(.55+i*.09);
      const g=ctx.createLinearGradient(0,y-70,0,y+70);
      g.addColorStop(0,`rgba(${color},0)`);
      g.addColorStop(.5,`rgba(${color},${alpha*(1-i*.22)})`);
      g.addColorStop(1,`rgba(${color},0)`);
      ctx.fillStyle=g;ctx.fillRect(0,y-70,w,140);
    }
  },
  lightning(ctx,w,h,t){
    const cyc=(t+2.3)%7.2;
    if(cyc<.18){
      const a=.5*(1-cyc/.18);
      ctx.fillStyle=`rgba(200,225,255,${a*.5})`;ctx.fillRect(0,0,w,h*.55);
      ctx.strokeStyle=`rgba(235,245,255,${a})`;ctx.lineWidth=2.2;
      let x=w*.72,y=0;ctx.beginPath();ctx.moveTo(x,y);
      for(let i=0;i<7;i++){x+=rand(-26,18);y+=h*.075;ctx.lineTo(x,y)}
      ctx.stroke();
      ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x-30,y-h*.15);ctx.lineTo(x-64,y-h*.09);ctx.lineTo(x-90,y-h*.02);ctx.stroke();
    }
  },
  /* 断崖分镜：storm=雨夜油罐车（A）/ dusk=黄昏断崖（B）/ sunset=夕阳断崖（C） */
  cliff(kind){
    return (ctx,sc)=>{
      const w=W(),h=H(),t=performance.now()/1000;
      const storm=kind==='storm',sunset=kind==='sunset';
      const sky=ctx.createLinearGradient(0,0,0,h);
      if(storm){sky.addColorStop(0,'#05080f');sky.addColorStop(.42,'#0b1220');sky.addColorStop(.72,'#1b2433');sky.addColorStop(1,'#070a0e')}
      else if(sunset){sky.addColorStop(0,'#241a3c');sky.addColorStop(.34,'#6b3352');sky.addColorStop(.62,'#c96c46');sky.addColorStop(.82,'#e7a05c');sky.addColorStop(1,'#17100e')}
      else{sky.addColorStop(0,'#0a0d20');sky.addColorStop(.5,'#232a45');sky.addColorStop(.8,'#4a3a52');sky.addColorStop(1,'#0a0a0f')}
      ctx.fillStyle=sky;ctx.fillRect(-80,-10,w+160,h+30);
      if(!sunset){
        for(let i=0;i<70;i++){ctx.fillStyle=`rgba(220,235,255,${.12+(i%4)*.06})`;ctx.fillRect((i*137)%w,(i*83)%(h*.42),1.4,1.4)}
      }else{
        const sy=h*.52,sx=w*.66;
        const gl=ctx.createRadialGradient(sx,sy,10,sx,sy,h*.55);
        gl.addColorStop(0,'rgba(255,230,170,.9)');gl.addColorStop(.18,'rgba(255,190,110,.42)');gl.addColorStop(1,'rgba(255,140,60,0)');
        ctx.fillStyle=gl;ctx.beginPath();ctx.arc(sx,sy,h*.5,0,7);ctx.fill();
        ctx.fillStyle='rgba(255,240,200,.95)';ctx.beginPath();ctx.arc(sx,sy,34,0,7);ctx.fill();
      }
      // 云层：多层柔和云团，避免大椭圆色块
      const drift=Math.sin(t*.06)*16;
      const cloud=(cx,cy,cw,ch,col,alpha)=>{
        for(let i=0;i<10;i++){
          const ox=(i/9-.5)*cw,oy=Math.sin(i*2.3)*ch*.5;
          ctx.fillStyle=`rgba(${col},${alpha*(.55+((i*7)%3)*.15)})`;
          ctx.beginPath();ctx.ellipse(cx+ox+drift*(i%2?1:-1),cy+oy,cw*(.18+((i*5)%4)*.03),ch*(.5+((i*3)%3)*.18),0,0,7);ctx.fill();
        }
      };
      if(storm){
        cloud(w*.5,h*.16,w*.9,h*.05,'34,46,62',.22);
        cloud(w*.46,h*.26,w*.8,h*.04,'28,40,56',.18);
        cloud(w*.62,h*.36,w*.7,h*.03,'40,52,68',.12);
      }else if(sunset){
        cloud(w*.5,h*.2,w*.86,h*.04,'90,50,70',.20);
        cloud(w*.35,h*.32,w*.7,h*.035,'140,80,80',.14);
        cloud(w*.72,h*.42,w*.6,h*.03,'220,140,110',.10);
      }else{
        cloud(w*.5,h*.18,w*.85,h*.05,'44,50,80',.18);
        cloud(w*.62,h*.3,w*.7,h*.04,'70,60,90',.12);
      }
      // 远山三层视差
      [[.44,'#0b0f16'],[.5,'#0d121a'],[.57,'#111825']].forEach((L,li)=>{
        const off=Math.sin(t*.04+li)*10-li*8;
        ctx.fillStyle=L[1];ctx.beginPath();ctx.moveTo(-60,h*L[0]);
        for(let x=-60;x<=w+60;x+=46)ctx.lineTo(x+off,h*L[0]-Math.sin(x*.006+li*2)*26-12);
        ctx.lineTo(w+80,h);ctx.lineTo(-80,h);ctx.closePath();ctx.fill();
      });
      // 城市灯光
      for(let i=0;i<90;i++){
        const bx=(i*97)%w,by=h*.52+((i*53)%(h*.16));
        ctx.fillStyle=i%3?'rgba(255,190,110,.42)':'rgba(140,200,255,.38)';
        ctx.fillRect(bx,by,2,2);
      }
      // 海面反光 / 海雾
      if(sunset){
        const sg=ctx.createLinearGradient(0,h*.58,0,h*.8);
        sg.addColorStop(0,'rgba(255,170,90,.30)');sg.addColorStop(1,'rgba(80,30,30,0)');
        ctx.fillStyle=sg;ctx.fillRect(0,h*.58,w,h*.3);
        for(let i=0;i<24;i++){
          const yy=h*.6+i*5;
          ctx.fillStyle=`rgba(255,210,150,${.10-i*.003})`;
          ctx.fillRect(w*.66-Math.sin(t+i)*90,yy,180+Math.cos(i)*60,1.5);
        }
      }
      this.fogBands(ctx,w,h,t,storm?'120,150,180':'170,140,150',storm?.08:.05);
      // 峡谷对面的崖壁（B/C）：低对比剪影，拉开纵深
      if(!storm){
        ctx.fillStyle='#100b12';ctx.beginPath();
        ctx.moveTo(w*.72,h*.745);ctx.lineTo(w*.78,h*.705);ctx.lineTo(w*.84,h*.73);
        ctx.lineTo(w*.9,h*.706);ctx.lineTo(w+20,h*.735);ctx.lineTo(w+20,h*.92);ctx.lineTo(w*.72,h*.92);ctx.closePath();ctx.fill();
        const hz=ctx.createRadialGradient(w*.86,h*.66,24,w*.86,h*.66,h*.46);
        hz.addColorStop(0,'rgba(235,150,110,.15)');
        hz.addColorStop(.5,'rgba(120,65,85,.07)');
        hz.addColorStop(1,'rgba(6,4,8,0)');
        ctx.fillStyle=hz;ctx.fillRect(0,0,w,h);
      }
      // 悬崖主体：A 为全宽地面；B/C 在右侧断成崖口
      if(storm){
        ctx.fillStyle='#070a0c';ctx.beginPath();
        ctx.moveTo(-40,h*.66);ctx.lineTo(w*.24,h*.6);ctx.lineTo(w*.42,h*.63);ctx.lineTo(w*.56,h*.7);
        ctx.lineTo(w*.7,h*.72);ctx.lineTo(w+40,h*.68);ctx.lineTo(w+40,h+40);ctx.lineTo(-40,h+40);ctx.closePath();ctx.fill();
      }else{
        const lip=[[.652,.704],[.666,.715],[.68,.707],[.694,.718],[.708,.71],[.723,.721],
          [.737,.712],[.751,.724],[.766,.714],[.78,.727],[.793,.717]];
        ctx.fillStyle='#070a0c';ctx.beginPath();
        ctx.moveTo(-40,h*.66);ctx.lineTo(w*.24,h*.6);ctx.lineTo(w*.42,h*.63);ctx.lineTo(w*.56,h*.7);
        ctx.lineTo(w*.63,h*.71);
        lip.forEach(p=>ctx.lineTo(w*p[0],h*p[1]));
        ctx.lineTo(w*.806,h*.775);ctx.lineTo(w*.792,h*.815);ctx.lineTo(w*.808,h*.852);
        ctx.lineTo(w*.794,h*.895);ctx.lineTo(w*.815,h*.93);ctx.lineTo(w*.802,h+40);
        ctx.lineTo(-40,h+40);ctx.closePath();ctx.fill();
        // 崖面上滚落的岩块
        ctx.fillStyle='#0a0910';
        ctx.beginPath();ctx.moveTo(w*.73,h*.79);ctx.lineTo(w*.748,h*.752);ctx.lineTo(w*.77,h*.792);
        ctx.lineTo(w*.758,h*.828);ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(230,160,105,.12)';ctx.lineWidth=1.2;
        ctx.beginPath();ctx.moveTo(w*.73,h*.79);ctx.lineTo(w*.748,h*.752);ctx.lineTo(w*.77,h*.792);ctx.stroke();
        // 崖面阴影：从崖唇往下压黑，让断口有高度
        const face=ctx.createRadialGradient(w*.72,h*.74,10,w*.72,h*.74,h*.34);
        face.addColorStop(0,'rgba(4,3,7,.55)');
        face.addColorStop(1,'rgba(4,3,7,0)');
        ctx.fillStyle=face;ctx.fillRect(w*.6,h*.68,w*.26,h*.34);
        // 崖唇受光边
        ctx.strokeStyle='rgba(255,172,108,.26)';ctx.lineWidth=1.4;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(w*.63,h*.71);
        lip.forEach(p=>ctx.lineTo(w*p[0],h*p[1]));ctx.stroke();
      }
      // 盘山公路 + 护栏（B/C 在崖口处截断，留出断崖落点）
      if(!storm){ctx.save();ctx.beginPath();ctx.rect(-60,0,w*.72,h);ctx.clip();}
      ctx.strokeStyle='#141414';ctx.lineWidth=72;ctx.beginPath();ctx.moveTo(-40,h*.84);ctx.quadraticCurveTo(w*.4,h*.7,w+40,h*.78);ctx.stroke();
      ctx.strokeStyle='rgba(216,196,120,.55)';ctx.lineWidth=2.5;ctx.setLineDash([26,22]);
      ctx.beginPath();ctx.moveTo(-40,h*.84);ctx.quadraticCurveTo(w*.4,h*.7,w+40,h*.78);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle='#2a3038';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(-40,h*.8);ctx.quadraticCurveTo(w*.4,h*.66,w+40,h*.74);ctx.stroke();
      for(let i=0;i<12;i++){const gx=i*w*.095;ctx.beginPath();ctx.moveTo(gx,h*.795+Math.sin(i*.6)*4);ctx.lineTo(gx,h*.84+Math.sin(i*.6)*4);ctx.stroke()}
      // 湿路面反光 + 护栏反光钉
      const roadSheen=ctx.createLinearGradient(0,h*.72,0,h*.9);
      roadSheen.addColorStop(0,'rgba(140,170,200,.06)');roadSheen.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=roadSheen;ctx.fillRect(0,h*.72,w,h*.18);
      for(let i=0;i<12;i++){
        const gx=i*w*.095;
        ctx.fillStyle='rgba(255,210,130,.35)';
        ctx.fillRect(gx-1,h*.792+Math.sin(i*.6)*4,2,2);
      }
      if(!storm)ctx.restore();
      // 崖下的碎石与远景岩脊（B/C），只做低对比层次
      if(!storm){
        ctx.fillStyle='#050409';
        ctx.beginPath();ctx.moveTo(w*.755,h*.80);ctx.lineTo(w*.78,h*.762);ctx.lineTo(w*.808,h*.796);
        ctx.lineTo(w*.836,h*.772);ctx.lineTo(w*.868,h*.812);ctx.lineTo(w*.868,h*.9);ctx.lineTo(w*.74,h*.9);ctx.closePath();ctx.fill();
        ctx.strokeStyle='rgba(210,150,100,.14)';ctx.lineWidth=1.2;
        ctx.beginPath();ctx.moveTo(w*.755,h*.80);ctx.lineTo(w*.78,h*.762);ctx.lineTo(w*.808,h*.796);ctx.stroke();
        this.fogBands(ctx,w,h,t,'88,78,94',.05);
      }else{
        // 前景岩壁（A）
        ctx.fillStyle='#04060a';ctx.beginPath();ctx.moveTo(w*.88,h*.62);ctx.lineTo(w+40,h*.66);ctx.lineTo(w+40,h+40);ctx.lineTo(w*.84,h+40);ctx.closePath();ctx.fill();
      }
      // 结局 A 的油罐车 + 黑轿车（雨夜里只剩剪影与湿面反光）
      if(storm){
        const tx=w*.63,ty=h*.72;
        // 罐体
        ctx.fillStyle='#1b2028';
        ctx.beginPath();ctx.roundRect(tx-96,ty-52,92,34,17);ctx.fill();
        ctx.fillStyle='rgba(185,210,236,.10)';ctx.beginPath();ctx.roundRect(tx-88,ty-48,76,8,4);ctx.fill();
        ctx.strokeStyle='rgba(190,215,240,.20)';ctx.lineWidth=1.4;
        ctx.beginPath();ctx.arc(tx-50,ty-35,45,Math.PI*1.12,Math.PI*1.88);ctx.stroke();
        // 危险品标识 + 反光条
        ctx.fillStyle='rgba(216,196,120,.55)';ctx.fillRect(tx-54,ty-38,26,5);
        ctx.fillStyle='rgba(255,140,70,.30)';ctx.fillRect(tx-92,ty-24,84,2);
        // 车头
        ctx.fillStyle='#161b22';ctx.beginPath();ctx.roundRect(tx+2,ty-58,42,40,7);ctx.fill();
        ctx.fillStyle='rgba(160,195,225,.22)';ctx.beginPath();ctx.roundRect(tx+10,ty-53,24,14,4);ctx.fill();
        // 底盘 / 车轮
        ctx.fillStyle='#0f1115';ctx.fillRect(tx-96,ty-18,140,10);
        ctx.fillStyle='#0a0b0d';[-72,-44,22].forEach(dx=>{ctx.beginPath();ctx.arc(tx+dx,ty+5,11,0,7);ctx.fill()});
        ctx.fillStyle='#2b323b';[-72,-44,22].forEach(dx=>{ctx.beginPath();ctx.arc(tx+dx,ty+5,3.5,0,7);ctx.fill()});
        // 尾灯与湿地面上的红光
        ctx.fillStyle='#ff5a48';ctx.fillRect(tx-98,ty-34,4,7);
        const tg=ctx.createRadialGradient(tx-96,ty-31,2,tx-96,ty-31,90);
        tg.addColorStop(0,'rgba(255,80,60,.22)');tg.addColorStop(1,'rgba(255,80,60,0)');
        ctx.fillStyle=tg;ctx.beginPath();ctx.arc(tx-96,ty-31,90,0,7);ctx.fill();
        SCENES.car(w*.3,h*.79,'#1a1c22',1,1.4);
      }
      // 天气
      if(storm){this.rain(ctx,w,h,t,110,.30,.22);this.lightning(ctx,w,h,t)}
      else if(!sunset){this.windStreaks(ctx,w,h,t,.09)}
      if(sunset){
        ctx.strokeStyle='rgba(20,12,14,.75)';ctx.lineWidth=1.6;
        for(let i=0;i<6;i++){
          const bx=w*.15+((i*73+t*14)%(w*.7)),by=h*.26+Math.sin(t*.5+i)*14+i*4;
          ctx.beginPath();ctx.moveTo(bx-6,by);ctx.quadraticCurveTo(bx-2,by-5,bx,by);ctx.quadraticCurveTo(bx+2,by-5,bx+6,by);ctx.stroke();
        }
      }
      this.grade(ctx,w,h,storm?'storm':sunset?'sunset':'dusk');
    };
  }
};

/* ---------- 结局 A：明智之举（油罐车 + 汽油 + 点燃） ---------- */
function endingA(done){
  CUT.run([
    {trans:'fade'},{shot:'wide'},{wait:.9},{slow:1.6},
    {enter:'xinbo',x:.24,act:'walk'},{wait:.6},
    {enter:'jiaxuan',x:.68,act:'walk'},{wait:.8},
    {shot:'two'},{wait:.3},
    {say:['xinbo','范家轩，乌鸡放话了——把你押到油罐车边上，老子就能活。'],dur:3.6,act:'lean'},
    {trans:'cut'},{shot:'close'},{shotY:-30},
    {move:'jiaxuan',x:.55,face:-1},{wait:.25},
    {say:['jiaxuan','所以你还真把我弄来了。'],dur:2.4,act:'gesture'},
    {trans:'cut'},{shot:'ots'},{action:'xinbo',act:'rear'},{wait:.25},
    {say:['xinbo','……没错。'],dur:1.6,act:'rear'},
    {trans:'cut'},{shot:'close'},
    {move:'jiaxuan',x:.6,face:1},{wait:.2},
    {say:['jiaxuan','行啊。比九年前那俩王八蛋有种。'],dur:2.4,act:'lean'},
    {trans:'swipe'},{shot:'dutch'},{shake:4},{slow:2.2},
    {move:'xinbo',x:.44},{wait:.3},
    {shot:'extreme'},{wait:.2},
    {say:['xinbo','（抬手，一推。）'],dur:1.6},
    {trans:'zoom'},{wait:.35}
  ],c=>ENDFILM.cliff('storm'),()=>{
    QTE.run([
      {auto:2.6,text:'啊呀啊呀——',sub:'范家轩从远处的车上跌落，重重砸进满地汽油'},
      {auto:4.2,text:'「我原本以为我身边就只有佳凯这个叛徒，没想到大家都是叛徒，原来你也是叛徒啊。」',sub:'范家轩在汽油里挣扎'},
      {auto:3.8,text:'「如果你想杀死我的话，你就来试试啊，看看你能不能杀掉我。」',sub:'他浑身是汽油，却还在笑'},
      {key:'KeyJ',n:1,text:'按 J 点燃汽油',sub:'已自动瞄准汽油区域 · 只需按下 J',
        onDone:()=>{AU.explosion();G.setShake(12)}},
      {auto:2.6,text:'火光顺着汽油爬过去，快得像一条蛇。',sub:'刘鑫博没有转身'}
    ],(ctx,s)=>{ drawEndingA(ctx,s); },()=>{
      CUT.run([
        {trans:'fade'},{flash:.6},{shake:14},{burst:1},{shot:'wide'},{wait:.6},
        {say:['','汽油被引燃。整条盘山公路亮成一片橙色。'],dur:3},
        {trans:'cut'},{shot:'low'},{wait:.5},
        {say:['','范家轩没能从那片火里走出来。'],dur:2.8},
        {trans:'cut'},{shot:'close'},{shotY:-20},{wait:.4},
        {say:['','刘鑫博站在原地，手里的打火机还烫着。'],dur:3},
        {trans:'dip'},{wait:.5}
      ],c=>{
        ENDFILM.cliff('storm')(c);
        const w=W(),h=H(),t=performance.now()/1000;
        const fx=w*.61,fy=h*.74;
        const g=ctx.createRadialGradient(fx,fy,10,fx,fy,w*.32);
        g.addColorStop(0,'rgba(255,190,90,.36)');g.addColorStop(1,'rgba(255,120,40,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(fx,fy,w*.32,0,7);ctx.fill();
        for(let i=0;i<10;i++){
          const hh=34+((i*37)%46)+Math.sin(t*6+i)*7;
          ctx.fillStyle=`rgba(255,${130+((i*13)%80)},40,.6)`;
          ctx.beginPath();ctx.moveTo(fx-9+i*18,fy);
          ctx.quadraticCurveTo(fx-12+i*18,fy-hh*.5,fx+i*18+Math.sin(t*7+i)*6,fy-hh);
          ctx.quadraticCurveTo(fx+12+i*18,fy-hh*.5,fx+9+i*18,fy);
          ctx.closePath();ctx.fill();
        }
        ENDFILM.embers(c,w,h,t,54,'255,150,60',fy);
      },()=>{
        ach('enda');
        rainScene('jiaxuan','#4aa3ff',46,()=>{
          SV.d.broken=true;SV.d.unlocked=STORY.chapters.length;SV.save();
          CUT.run([
            {trans:'fade'},{wait:.4},
            {say:['','范家轩没了。'],dur:2.6},
            {trans:'cut'},{enter:'jiakai',x:.3},{enter:'xinbo',x:.7},{shot:'two'},{wait:.4},
            {say:['jiakai','……我打了他一整晚电话。你他妈为什么不早说。'],dur:3.2},
            {trans:'cut'},{shot:'close'},
            {say:['xinbo','说了？你他妈救得回来吗。'],dur:2.6},
            {exit:'jiakai'},
            {trans:'dip'},{shot:'wide'},{wait:.5},
            {say:['','杨嘉凯和刘鑫博都活着，只是这辈子不会再把酒言欢。'],dur:3.2},
            {say:['','漫游模式随他一起死了。想重来，只能从头。'],dur:3.6},
            {trans:'fade'},{wait:.4}
          ],c=>{SCENES.draw('chaoxi')},()=>MENU.show());
        });
      });
    },{cine:true,tint:'storm'});
  });
}
/* ---------- 结局 A 专属绘制：刘鑫博第一视角 → 过肩第三视角点燃 ---------- */
function drawEndingA(ctx,s){
  const w=W(),h=H(),t=performance.now()/1000;
  const gx=w*.6,gy=h*.82; // 汽油中心（刘鑫博点燃的汽油区域）
  // 分镜机位：第一视角轻推；过肩时大幅推近，形成压迫感
  const closeUp=s.i>=3;
  const cam=closeUp?1.34:(s.i===0?1.06:1.14);
  const fx0=closeUp?w*.52:gx, fy0=closeUp?h*.66:gy-h*.08;
  ctx.save();
  ctx.translate(fx0,fy0);ctx.scale(cam,cam);ctx.translate(-fx0,-fy0);
  ctx.translate(Math.sin(t*1.1)*2.2,Math.cos(t*1.4)*1.5);
  ENDFILM.cliff('storm')(ctx);
  // 车灯光束缓慢扫过雨幕
  const beam=Math.sin(t*.22)*.1;
  const lg=ctx.createLinearGradient(w*.63,h*.7,w*.63+Math.cos(beam)*w*.4,h*.7+Math.sin(beam)*h*.2);
  lg.addColorStop(0,'rgba(255,240,200,.16)');lg.addColorStop(1,'rgba(255,240,200,0)');
  ctx.fillStyle=lg;ctx.beginPath();
  ctx.moveTo(w*.63,h*.7);ctx.lineTo(w*.63+Math.cos(beam-.12)*w*.45,h*.7+Math.sin(beam-.12)*h*.22);
  ctx.lineTo(w*.63+Math.cos(beam+.12)*w*.45,h*.7+Math.sin(beam+.12)*h*.22);ctx.closePath();ctx.fill();
  // 地面汽油：大片反光 + 雨滴涟漪
  const grd=ctx.createRadialGradient(gx,gy,8,gx,gy,190);
  grd.addColorStop(0,'rgba(150,190,120,.32)');grd.addColorStop(.55,'rgba(120,150,90,.15)');grd.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grd;ctx.beginPath();ctx.ellipse(gx,gy,190,40,0,0,7);ctx.fill();
  // 汽油顺着路面淌向油罐车
  const trail=ctx.createLinearGradient(gx,gy,w*.63,h*.74);
  trail.addColorStop(0,'rgba(150,190,120,.22)');trail.addColorStop(1,'rgba(150,190,120,0)');
  ctx.strokeStyle=trail;ctx.lineWidth=16;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(gx+20,gy+4);ctx.quadraticCurveTo(w*.58,h*.8,w*.63,h*.755);ctx.stroke();
  ctx.strokeStyle='rgba(190,215,160,.10)';ctx.lineWidth=1.2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(gx,gy,34+i*54+Math.sin(t*1.6+i*2)*6,8+i*9,0,0,7);ctx.stroke()}
  for(let i=0;i<6;i++){
    const rr=((t*.9+i*.31)%1);
    ctx.strokeStyle=`rgba(200,225,180,${(1-rr)*.22})`;
    ctx.beginPath();ctx.ellipse(gx-80+i*30,gy+((i%3)-1)*8,6+rr*26,2+rr*8,0,0,7);ctx.stroke();
  }

  if(s.i<=2){
    // 第一视角：跌落 → 挣扎 → 嘲笑
    if(s.i===0){
      const q=clamp((s.steps[0].t||0)/2.6,0,1);
      const fx=lerp(w*.64,w*.6,q),fy=lerp(h*.65,gy,q*q);
      drawSide(fx,fy,{c:'#4aa3ff',c2:'#2b6cb8',char:'jiaxuan',face:-1,st:q<.72?'fall':'dead',h:96,ph:t*6});
      // 落地砸起汽油水花
      if(q>.7){
        const k=(q-.7)/.3;
        ctx.strokeStyle=`rgba(180,210,150,${(.5*(1-k)).toFixed(3)})`;ctx.lineWidth=2;
        for(let i=0;i<8;i++){const a=-Math.PI*.85+i*.23;ctx.beginPath();ctx.moveTo(fx,gy-6);ctx.lineTo(fx+Math.cos(a)*(26+k*40),gy-6+Math.sin(a)*(26+k*40));ctx.stroke()}
      }
    }else{
      // 倒地挣扎：双臂挥动 + 汽油飞溅
      drawSide(gx,gy,{c:'#4aa3ff',c2:'#2b6cb8',char:'jiaxuan',face:-1,st:'dead',h:96});
      const wave=Math.sin(t*7)*14;
      ctx.strokeStyle='#4aa3ff';ctx.lineWidth=5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(gx-30,gy-6);ctx.lineTo(gx-44,gy-20-wave);ctx.stroke();
      ctx.beginPath();ctx.moveTo(gx+20,gy-4);ctx.lineTo(gx+34,gy-18+wave);ctx.stroke();
      ctx.fillStyle='rgba(170,205,150,.35)';
      for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(gx-52+i*28,gy-28-Math.abs(wave)*.5,2+i%2,0,7);ctx.fill()}
    }
  }else{
    // 过肩第三视角：刘鑫博的背影剪影占据左侧，持枪手臂指向汽油
    drawSide(gx,gy,{c:'#4aa3ff',c2:'#2b6cb8',char:'jiaxuan',face:-1,st:'dead',h:120});
    ctx.save();
    // 大衣与肩背
    ctx.fillStyle='#090c0f';
    ctx.beginPath();
    ctx.moveTo(-w*.03,h*1.03);
    ctx.quadraticCurveTo(w*.005,h*.80,w*.035,h*.715);
    ctx.quadraticCurveTo(w*.06,h*.665,w*.10,h*.635);
    ctx.quadraticCurveTo(w*.155,h*.612,w*.205,h*.628);
    ctx.quadraticCurveTo(w*.245,h*.65,w*.255,h*.70);
    ctx.lineTo(w*.245,h*1.03);ctx.closePath();ctx.fill();
    // 头颈（侧脸朝右）
    ctx.beginPath();
    ctx.moveTo(w*.095,h*.645);
    ctx.quadraticCurveTo(w*.085,h*.60,w*.098,h*.565);
    ctx.quadraticCurveTo(w*.112,h*.522,w*.152,h*.522);
    ctx.quadraticCurveTo(w*.182,h*.522,w*.192,h*.552);
    ctx.lineTo(w*.205,h*.566);
    ctx.lineTo(w*.188,h*.578);
    ctx.lineTo(w*.198,h*.596);
    ctx.quadraticCurveTo(w*.19,h*.62,w*.175,h*.638);
    ctx.closePath();ctx.fill();
    // 肩线与后颈冷光
    ctx.strokeStyle='rgba(150,190,225,.17)';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(w*.06,h*.67);ctx.quadraticCurveTo(w*.10,h*.628,w*.15,h*.612);
    ctx.quadraticCurveTo(w*.2,h*.615,w*.235,h*.652);ctx.stroke();
    ctx.strokeStyle='rgba(150,190,225,.13)';
    ctx.beginPath();ctx.moveTo(w*.112,h*.556);ctx.quadraticCurveTo(w*.14,h*.52,w*.176,h*.536);ctx.stroke();
    // 持枪手臂
    ctx.fillStyle='#0a0d10';
    ctx.beginPath();
    ctx.moveTo(w*.195,h*.638);
    ctx.quadraticCurveTo(w*.26,h*.655,w*.325,h*.684);
    ctx.lineTo(w*.335,h*.718);
    ctx.quadraticCurveTo(w*.255,h*.70,w*.20,h*.685);
    ctx.closePath();ctx.fill();
    // 手
    ctx.fillStyle='#1a222b';ctx.beginPath();ctx.ellipse(w*.335,h*.70,w*.019,h*.027,.2,0,7);ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(w*.328,h*.688);ctx.lineTo(w*.34,h*.707);ctx.stroke();
    // 手枪（指向汽油）
    ctx.save();ctx.translate(w*.345,h*.70);ctx.rotate(.18);
    ctx.fillStyle='#151c24';
    ctx.beginPath();ctx.roundRect(0,-9,86,17,3);ctx.fill();
    ctx.fillStyle='#0a0e12';ctx.beginPath();ctx.roundRect(6,6,20,26,4);ctx.fill();
    ctx.fillStyle='rgba(190,215,240,.30)';ctx.fillRect(3,-7,78,2.5);
    ctx.fillStyle='#232c36';ctx.fillRect(76,-11,4,5);
    ctx.restore();
    // 手臂与后背的雨水高光
    ctx.strokeStyle='rgba(130,170,200,.12)';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.moveTo(w*.2,h*.646);ctx.quadraticCurveTo(w*.26,h*.664,w*.32,h*.69);ctx.stroke();
    ctx.strokeStyle='rgba(130,170,200,.06)';ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(w*.045,h*.74);ctx.quadraticCurveTo(w*.038,h*.86,w*.02,h*.99);ctx.stroke();
    ctx.restore();
    const mx=w*.345+86*Math.cos(.18),my=h*.70+86*Math.sin(.18);
    ctx.strokeStyle='rgba(255,90,70,.5)';ctx.setLineDash([7,9]);ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(gx,gy-8);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='#ff5a48';ctx.lineWidth=2;const cr=18+Math.sin(t*6)*3;
    ctx.beginPath();ctx.arc(gx,gy-8,cr,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(gx-cr-8,gy-8);ctx.lineTo(gx-cr+4,gy-8);ctx.moveTo(gx+cr-4,gy-8);ctx.lineTo(gx+cr+8,gy-8);ctx.stroke();
    if(s.flash>0){ctx.fillStyle='rgba(255,220,140,.9)';ctx.beginPath();ctx.arc(mx,my,10,0,7);ctx.fill()}
    if(s.i>=4){ // 火光沿汽油蔓延，吞向油罐车
      const fq=clamp((s.steps[4].t||0)/2.6,0,1);
      // 湿路面上的橙色反光铺底，火才有落地感
      const refl=ctx.createLinearGradient(0,gy-8,0,gy+130);
      refl.addColorStop(0,`rgba(255,150,55,${.30*fq})`);
      refl.addColorStop(.45,`rgba(210,90,30,${.16*fq})`);
      refl.addColorStop(1,'rgba(120,40,10,0)');
      ctx.fillStyle=refl;ctx.fillRect(gx-260,gy-8,560+fq*140,140);
      // 大面积环境光
      const glow=ctx.createRadialGradient(gx,gy,10,gx,gy,w*.5);
      glow.addColorStop(0,`rgba(255,190,90,${.42*fq})`);
      glow.addColorStop(.35,`rgba(255,130,45,${.20*fq})`);
      glow.addColorStop(1,'rgba(255,120,40,0)');
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(gx,gy,w*.5,0,7);ctx.fill();
      // 贴地火层：沿汽油铺开的低火
      ctx.fillStyle=`rgba(255,170,60,${.55*fq})`;
      ctx.beginPath();ctx.ellipse(gx+30*fq,gy+2,230*fq,18+fq*10,0,0,7);ctx.fill();
      ctx.fillStyle=`rgba(255,235,160,${.40*fq})`;
      ctx.beginPath();ctx.ellipse(gx+30*fq,gy,150*fq,9+fq*5,0,0,7);ctx.fill();
      // 火舌：高低错落，避免整齐一排
      for(let i=0;i<22;i++){
        const spread=((i*61)%22)/21-.5;
        const bx=gx+spread*440*fq+Math.sin(t*2.2+i)*6;
        const hh=(40+((i*47)%92)+Math.sin(t*5+i)*10)*fq*(1-Math.abs(spread)*.35);
        const sway=Math.sin(t*7.5+i*1.3)*12;
        const fg=ctx.createLinearGradient(bx,gy,bx,gy-hh);
        fg.addColorStop(0,'rgba(255,230,150,0)');
        fg.addColorStop(.12,'rgba(255,220,120,.85)');
        fg.addColorStop(.5,'rgba(255,130,32,.70)');
        fg.addColorStop(1,'rgba(170,35,8,0)');
        ctx.fillStyle=fg;
        ctx.beginPath();
        ctx.moveTo(bx-9,gy+2);
        ctx.quadraticCurveTo(bx-16,gy-hh*.55,bx+sway,gy-hh);
        ctx.quadraticCurveTo(bx+14,gy-hh*.45,bx+9,gy+2);
        ctx.closePath();ctx.fill();
      }
      // 火线向油罐车爬升
      ctx.strokeStyle=`rgba(255,180,60,${.85*fq})`;ctx.lineWidth=4*fq;
      ctx.beginPath();ctx.moveTo(gx,gy-4);
      ctx.quadraticCurveTo(lerp(gx,w*.63,fq*.6),gy-40,lerp(gx,w*.63,fq),h*.72);
      ctx.stroke();
      // 黑烟
      for(let i=0;i<8;i++){
        const q=((t*.20+i*.12)%1);
        ctx.fillStyle=`rgba(34,28,26,${(1-q)*.18*fq})`;
        ctx.beginPath();ctx.arc(gx+(i-3.5)*34+Math.sin(t*.5+i)*14,q*h*.6+h*.32,22+q*50,0,7);ctx.fill();
      }
      ctx.fillStyle=`rgba(255,150,60,${.10*fq})`;ctx.fillRect(0,0,w,h);
      ENDFILM.embers(ctx,w,h,t,46,'255,170,80',gy);
    }
  }
  ctx.restore();
  if(s.i<=2)drawFPHands(ctx,w,h,t);
  ENDFILM.grade(ctx,w,h,'storm');
  ENDFILM.grain(ctx,w,h,t);
  // 点燃瞬间白闪 + 慢速烟雾
  if(s.i===3&&s.flash>0){ctx.fillStyle=`rgba(255,245,220,${Math.min(.5,s.flash*.5)})`;ctx.fillRect(0,0,w,h)}
}
/* 第一视角持枪双手（前景） */
function drawFPHands(ctx,w,h,t){
  ctx.save();
  const sway=Math.sin(t*1.6)*4,br=Math.sin(t*2.2)*2;
  ctx.translate(w*.5+sway,h+br);ctx.rotate(-.05);
  // 袖口
  ctx.fillStyle='#151a20';
  ctx.beginPath();ctx.moveTo(-124,24);ctx.lineTo(-58,-120);ctx.lineTo(-18,-108);ctx.lineTo(-74,34);ctx.closePath();ctx.fill();
  // 手套
  ctx.fillStyle='#242a33';ctx.beginPath();ctx.roundRect(-86,-138,88,76,16);ctx.fill();
  ctx.fillStyle='#2f3742';ctx.beginPath();ctx.roundRect(-70,-126,58,48,10);ctx.fill();
  ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-56+i*16,-126);ctx.lineTo(-62+i*16,-98);ctx.stroke()}
  // 手枪与准星
  ctx.fillStyle='#0c0e12';
  ctx.beginPath();ctx.moveTo(-8,-152);ctx.lineTo(98,-178);ctx.lineTo(104,-162);ctx.lineTo(0,-134);ctx.closePath();ctx.fill();
  ctx.fillStyle='#20242b';ctx.beginPath();ctx.roundRect(-26,-142,48,32,6);ctx.fill();
  ctx.fillStyle='#3a414b';ctx.fillRect(4,-152,56,6);
  ctx.fillStyle='#d8c478';ctx.fillRect(90,-176,4,4);
  ctx.restore();
  // 镜头上的雨滴散景
  for(let i=0;i<8;i++){
    const x=(i*173+Math.sin(t*.5+i)*20)%w,y=(i*97+((t*7+i*30)%h))%h;
    ctx.fillStyle='rgba(190,215,240,.10)';
    ctx.beginPath();ctx.ellipse(x,y,3+i%3,5+i%4,.2,0,7);ctx.fill();
  }
}
/* ---------- 结局 B：因果循环（推下山崖） ---------- */
function endingB(done){
  CUT.run([
    {trans:'fade'},{shot:'wide'},{wait:.8},{slow:1.7},
    {enter:'xinbo',x:.3,act:'walk'},{wait:.5},
    {enter:'jiakai',x:.68,act:'walk'},{wait:.7},
    {shot:'two'},{shake:5},{wait:.3},
    {say:['xinbo','杨嘉凯……九年前那晚的账，今天总得有人还。'],dur:3,act:'point'},
    {trans:'cut'},{shot:'close'},{move:'jiakai',x:.58,face:1},{wait:.25},
    {say:['jiakai','刘鑫博，你看清楚，这他妈是悬崖。'],dur:2.6,act:'lean'},
    {trans:'cut'},{shot:'ots'},{action:'xinbo',act:'rear'},{wait:.2},
    {say:['xinbo','看清了。'],dur:1.8,act:'rear'},
    {trans:'cut'},{shot:'low'},{wait:.25},
    {say:['jiakai','任为华派你来的？'],dur:2},
    {say:['xinbo','……谁让我来的，不重要。'],dur:2.2},
    {trans:'iris'},{shot:'dutch'},{shake:6},{slow:2},
    {say:['jiakai','……行。动手。别让范家轩看见。'],dur:3},
    {trans:'zoom'},{wait:.4}
  ],c=>ENDFILM.cliff('dusk'),()=>{
    QTE.run([
      {key:'KeyJ',n:7,limit:5,text:'连按 J，把杨嘉凯推下山崖',sub:'他真的没有还手',
        onDone:()=>{AU.whoosh();G.setShake(9)}},
      {auto:2.2,text:'杨嘉凯退到崖边，脚下一空。',sub:'没有喊叫，只有风声'},
      {auto:3,text:'崖下很黑。刘鑫博没有往下看。',sub:'有些债，还了就永远还不清'}
    ],(ctx,s)=>{drawEndingB(ctx,s)},()=>{
      ach('endb');
      rainScene('jiakai','#ffb347',46,()=>{
        SV.d.unlocked=STORY.chapters.length;SV.d.friend=20;SV.save();
        CUT.run([
          {trans:'fade'},{wait:.4},
          {say:['','事情了了。刘鑫博这辈子都得背着这一晚。'],dur:3.2},
          {trans:'cut'},{enter:'jiaxuan',x:.65},{shot:'two'},{wait:.4},
          {say:['jiaxuan','……知道了。以后别让我再看见你。'],dur:3.2},
          {exit:'jiaxuan'},
          {trans:'cut'},{enter:'xinbo',x:.35},{shot:'close'},{wait:.4},
          {say:['xinbo','（电话那头，再也没人接。）'],dur:2.8},
          {trans:'dip'},{shot:'wide'},{wait:.4},
          {say:['','范家轩断了联系。这支队伍，散得干干净净。'],dur:3.4},
          {say:['','街上照旧有人喝酒斗殴——只是有些座位，永远空着了。'],dur:3.6},
          {trans:'fade'},{wait:.4}
        ],c=>{SCENES.draw('chaoxi')},()=>MENU.show());
      });
    },{cine:true,tint:'dusk'});
  });
}
/* 结局 B 专属绘制：推搡 → 坠落 → 崖边空镜 */
function drawEndingB(ctx,s){
  const w=W(),h=H(),t=performance.now()/1000;
  ctx.save();
  ctx.translate(Math.sin(t*.9)*2,Math.cos(t*1.15)*1.4);
  // 三种机位：推搡近景 → 坠落仰角 → 崖边空镜
  const cam=s.i===0?1.32:(s.i===1?1.14:1.06);
  ctx.translate(w*.55,h*.77);ctx.scale(cam,cam);ctx.translate(-w*.55,-h*.77);
  ENDFILM.cliff('dusk')(ctx);
  if(s.i===0){
    const jx=w*.60+(s.count?Math.sin(t*18)*2:0),jy=h*.785;
    drawActor(jx,jy,{c:'#ffb347',c2:'#c47a1e',face:-1,st:s.count?'hurt':'idle',h:188});
    drawActor(w*.525,h*.785,{c:'#7fe08a',c2:'#3e9e52',face:1,st:'atk',h:188});
    // 推搡的张力线
    ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(w*.55,h*.625);ctx.lineTo(jx-w*.022,jy-h*.08);ctx.stroke();
    // 崖边被踩落的碎石
    for(let i=0;i<5;i++){
      const q=((t*.6+i*.2)%1);
      ctx.fillStyle=`rgba(130,120,108,${(1-q)*.5})`;
      ctx.beginPath();ctx.arc(jx+10,q*22+i*3,1.5+q*2,0,7);ctx.fill();
    }
  }else if(s.i===1){
    // 坠落：低机位、旋转、缩小，坠入右侧崖下黑暗
    const q=clamp((s.steps[1].t||0)/2.2,0,1);
    const fx=lerp(w*.7,w*.78,q),fy=lerp(h*.8,h*1.06,q*q);
    ctx.save();ctx.translate(fx,fy);ctx.rotate(q*1.8);
    drawActor(0,0,{c:'#ffb347',c2:'#c47a1e',face:-1,st:'fall',h:lerp(160,104,q)});
    ctx.restore();
    for(let i=0;i<8;i++){
      const yy=h*.55+i*h*.06+((t*60)%20);
      ctx.strokeStyle='rgba(200,220,240,.10)';
      ctx.beginPath();ctx.moveTo(w*.55+Math.sin(i)*30,yy);ctx.lineTo(w*.55+Math.sin(i)*30+40,yy+10);ctx.stroke();
    }
    for(let i=0;i<10;i++){
      const q2=((t*.8+i*.13)%1);
      ctx.fillStyle=`rgba(150,140,125,${(1-q2)*.6})`;
      ctx.beginPath();ctx.arc(w*.68+Math.sin(i*3)*30,q2*h*.8+h*.55,1.5+q2*3,0,7);ctx.fill();
    }
    // 掉落的枪
    const gq=clamp((s.steps[1].t||0)/1.4,0,1);
    ctx.save();ctx.translate(w*.75,gq*h*.65+h*.45);ctx.rotate(gq*4);
    ctx.fillStyle='#3a414b';ctx.fillRect(-12,-3,24,6);ctx.fillRect(-4,0,6,12);ctx.restore();
  }else{
    // 崖边空镜：刘鑫博背对崖下，只剩风声
    drawActor(w*.42,h*.8,{c:'#7fe08a',c2:'#3e9e52',face:1,st:'idle',h:152});
    ctx.fillStyle='#05070a';ctx.beginPath();
    ctx.moveTo(-20,h*.9);ctx.lineTo(w*.3,h*.84);ctx.lineTo(w*.52,h*.92);ctx.lineTo(w*.7,h+20);ctx.lineTo(-20,h+20);ctx.closePath();ctx.fill();
    ENDFILM.windStreaks(ctx,w,h,t,.12);
    ENDFILM.fogBands(ctx,w,h,t,'150,170,195',.06);
  }
  ctx.restore();
  ENDFILM.grade(ctx,w,h,'dusk');
  ENDFILM.grain(ctx,w,h,t);
}
/* ---------- 结局 C：第三条路 ---------- */
function endingC(done){
  CUT.run([
    {trans:'fade'},{shot:'wide'},{wait:.5},
    {enter:'xinbo',x:.4,act:'walk'},
    {enter:'zhu',x:.65,act:'walk'},
    {wait:.7},{shot:'two'},{wait:.2},
    {say:['xinbo','朱子轩，我谁也不想卖。还有第三条路吗？'],dur:2.8,act:'lean'},
    {trans:'cut'},{shot:'close'},{action:'zhu',act:'point'},{wait:.2},
    {say:['zhu','有。但这俩得先把九年的酒气和怨气一块咽下去，肩并肩把这仗打完。'],name:'朱子轩',dur:3.6,act:'point'},
    {shot:'ots'},{wait:.15},
    {say:['zhu','先做掉乌鸡，再设局把任为华装进去，一次清干净。'],name:'朱子轩'},
    {trans:'cut'},{shot:'close'},{move:'xinbo',x:.36,face:1},{wait:.2},
    {say:['xinbo','他们肯干吗？'],act:'gesture'},
    {shot:'two'},
    {say:['zhu','不答应，三个一块死。答应了，可能只死一个。这账不会算？'],name:'朱子轩',act:'gesture'},
    {exit:'zhu'},
    {trans:'dip'},{wait:.5},
    {scene:()=>ENDFILM.cliff('sunset')},
    {shot:'wide'},{wait:.6},
    {enter:'jiaxuan',x:.25,act:'walk'},{wait:.5},
    {say:['jiaxuan','……为了活命，这回并肩干。'],dur:2.8,act:'point'},
    {enter:'jiakai',x:.6,act:'walk'},{move:'jiakai',x:.5,face:1},
    {trans:'cut'},{shot:'close'},{wait:.4},
    {say:['jiakai','并肩。就当回到九年前——不，这回算老子欠你的。'],dur:3,act:'gesture'},
    {say:['jiaxuan','少他妈肉麻。打完再算账。'],dur:2.2,act:'lean'},
    {burst:1},{shake:5},{shot:'wide'},
    {say:['','目标：警局分局。今晚，把这笔烂账一次结清。'],dur:2.4},
    {trans:'fade'},{wait:.4}
  ],c=>{MAP.drawBackdrop()},()=>{
    AU.music('boss',true,.6);
    const s0={wave:0};
    const mkWave=n=>(n===1?[
        {x:1150,y:200,name:'分局打手',type:'rusher'},{x:1150,y:600,name:'分局打手',type:'dasher'},{x:900,y:400,name:'分局打手',type:'thrower'},{x:700,y:150,name:'分局打手',type:'shotgun'},{x:1000,y:300,name:'分局打手',type:'shielded'}
      ]:n===2?[
        {x:1200,y:150,name:'分局打手',type:'dasher'},{x:1200,y:650,name:'分局打手',type:'rusher'},{x:950,y:250,name:'分局打手',type:'grenadier'},{x:950,y:550,name:'分局打手',type:'shotgun'},{x:700,y:650,name:'乌鸡亲信',c:'#2b2b2b',type:'dasher'},{x:800,y:180,name:'乌鸡亲信',c:'#2b2b2b',type:'rusher'},{x:1080,y:400,name:'乌鸡亲信',c:'#2b2b2b',type:'sniper'}
      ]:n===3?[
        {x:1200,y:200,name:'乌鸡亲信',c:'#2b2b2b',type:'berserker'},{x:1200,y:600,name:'乌鸡亲信',c:'#2b2b2b',type:'shielded'},{x:1000,y:400,name:'乌鸡亲信',c:'#2b2b2b',type:'grenadier'},{x:820,y:180,name:'分局打手',type:'sniper'},{x:820,y:620,name:'分局打手',type:'dasher'},{x:900,y:300,name:'分局打手',type:'shotgun'}
      ]:[
        {x:1180,y:400,hp:380,boss:true,name:'任为华',c:'#ff7fb1',c2:'#c44a80',dmg:12,spd:100,shootR:420},
        {x:1050,y:200,name:'贴身保镖',type:'dasher'},{x:1050,y:600,name:'贴身保镖',type:'grenadier'},{x:900,y:480,name:'贴身保镖',type:'shotgun'},{x:980,y:300,name:'贴身保镖',type:'berserker'},{x:860,y:160,name:'贴身保镖',type:'sniper'}
      ]);
    SHOOT.start({px:120,py:420,char:'xinbo',arena:{x:0,y:0,w:1400,h:800},
      walls:[{x:380,y:120,w:60,h:420},{x:760,y:200,w:60,h:420}],
      obj:'第三条路 · 踏平分局 <b>第 1 波</b>',noAutoWin:true,bg:roomBG('#221416','#160e0f'),
      enemies:mkWave(1),
      allies:[{char:'jiaxuan',dx:-50,dy:-40},{char:'jiakai',dx:-50,dy:40}],
      tick(s,dt){
        if(!s.over&&s.es.every(e=>e.dead)){
          if(s0.wave>=3){SHOOT.win(s);return}
          s0.wave++;
          s.es.push(...mkWave(s0.wave+1).map(e=>({x:clamp(e.x,120,s.worldW-90),y:0,vy:0,onG:true,face:-1,ph:rand(0,9),
            hp:e.hp||(e.type==='dasher'?24:e.type==='shotgun'?40:30),mhp:e.hp||(e.type==='dasher'?24:e.type==='shotgun'?40:30),
            face:Math.PI,cd:rand(.5,1.4),spd:e.spd||(e.type==='dasher'?150:e.type==='rusher'?96:e.type==='shotgun'?52:62),
            aggro:true,boss:!!e.boss,name:e.name,
            c:e.c||(e.boss?'#ff7fb1':e.type==='dasher'?'#ffd24d':e.type==='shotgun'?'#ff8a5c':e.type==='grenadier'?'#c58bff':e.type==='rusher'?'#ff6a5c':'#e0503c'),
            c2:e.c2,dead:false,deadT:0,shootR:e.shootR||(e.type==='shotgun'?340:e.type==='grenadier'?560:460),
            dmg:e.dmg||(e.type==='shotgun'?5:7),hurtT:0,type:e.boss?'boss':(e.type||'thrower'),
            jumpCd:rand(1,2.5),jumping:false,seed:rand(0,6),
            dashT:0,dashCd:rand(1.5,3),dashDir:1,grenCd:rand(2,4),strafe:rand(0,6),strafeDir:1})));
          HUD.obj(s0.wave<3?`第三条路 · 踏平分局 <b>第 ${s0.wave+1} 波</b>`:'<b style="color:#ff7fb1">任为华</b> 现身！');
          DLG.say(s0.wave<3?'wuji':'ren',s0.wave<3?'乌鸡的人一拨接一拨往上冲！别松手！':'「三个小杂种，也敢反老娘？」',{name:s0.wave<3?'乌鸡':'任为华',dur:2200});
        }
      }
    },r=>{
      if(!r.win){AU.stopMusic();done(false);return}
      ach('boss');ach('endc');AU.stopMusic();
      CUT.run([
        {trans:'fade'},{shot:'wide'},{wait:.5},
        {enter:'xinbo',x:.35},{enter:'jiaxuan',x:.2},{enter:'jiakai',x:.5},{wait:.6},
        {shot:'two'},{wait:.2},
        {say:['xinbo','乌鸡趴了。任为华——该你结账了。'],dur:2.4},
        {trans:'cut'},{enter:'ren',x:.8},{shot:'close'},{shake:5},{wait:.3},
        {say:['ren','你们……你们要干什么？！我报警了！'],name:'任为华'},
        {trans:'cut'},{shot:'ots'},
        {say:['jiakai','报啊，赶紧报。你们分局局长就躺你脚边上。'],dur:2.6},
        {move:'jiakai',x:.62,face:1},{wait:.2},
        {say:['jiakai','把你塞进后备箱，连车带人一块推下后山。'],dur:3},
        {shot:'two'},
        {say:['jiaxuan','九年前你们怎么收拾老温的，今天就怎么还。'],dur:3.2},
        {trans:'cut'},{shot:'close'},{move:'ren',x:.72,face:-1},{wait:.2},
        {say:['ren','放开我！我给钱！我有的是钱！'],name:'任为华',yell:true},
        {say:['xinbo','钱？这回还真不收。'],dur:2},
        {trans:'zoom'},{wait:.4}
      ],c=>{ENDFILM.cliff('sunset')(c);RACE.car(W()*.62,H()*.78,'#ff7fb1',false,false,0)},()=>{
        QTE.run([
          {key:'KeyJ',n:5,limit:6,text:'连按 J，把任为华塞进后备箱',sub:'她在拼命挣扎',
            onDone:()=>{AU.door();G.setShake(7)}},
          {auto:1.8,text:'后备箱「砰」地合上。',sub:'任为华在里面拍打、叫骂'},
          {key:'KeyG',n:1,text:'按 G，把车推下山崖',sub:'连车带人，一起下去'},
          {auto:2.8,text:'车子滑出崖边，翻滚着坠入黑暗。',sub:'这笔烂账，终于结清'}
        ],(ctx,s)=>{drawEndingC(ctx,s)},()=>sunsetEnding(),{cine:true,tint:'sunset'});
      });
    });
  });
}
/* 结局 C 专属绘制：塞后备箱 → 推车坠崖 → 爆燃 */
function drawEndingC(ctx,s){
  const w=W(),h=H(),t=performance.now()/1000;
  ctx.save();
  ctx.translate(Math.sin(t*1.1)*1.8,Math.cos(t*.9)*1.4);
  // 车戏机位：沿崖边缓缓推近
  ctx.translate(w*.52,h*.74);ctx.scale(1.16,1.16);ctx.translate(-w*.52,-h*.74);
  ENDFILM.cliff('sunset')(ctx);
  const cx=w*.55,cy=h*.719;
  // 推车进度：i=2 是「按 G 推车」互动步，t 会被按键清零，不能用来驱动动画；只在 i>=3 的坠落步用 auto 进度
  const pushQ=s.i>=3?clamp((s.steps[3].t||0)/(s.steps[3].auto||2),0,1):0;
  const cxx=cx+pushQ*w*.055;
  // 统一放大 1.9 倍的侧视轿车（车长与人物比例更接近电影）
  const carAt=(x,y,rot,open)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(1.9,1.9);
    RACE.car(0,0,'#ff7fb1',false,false,rot);
    if(open){
      // 后备箱开口 + 掀起的箱盖 + 支撑杆
      ctx.fillStyle='#141014';ctx.fillRect(-34,-14,20,11);
      ctx.save();ctx.translate(-33,-14);ctx.rotate(-1.15);
      ctx.fillStyle='#2a2a2e';ctx.beginPath();ctx.roundRect(0,-8,24,7,2);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(1,-6,20,2);
      ctx.restore();
      ctx.strokeStyle='#4a4a50';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(-20,-6);ctx.lineTo(-31,-19);ctx.stroke();
    }else{
      ctx.fillStyle='#3a1526';ctx.fillRect(-36,-16,24,9);
      ctx.fillStyle='rgba(255,127,177,.7)';ctx.fillRect(-33,-12,7,3);
    }
    ctx.restore();
  };
  if(s.i>=3){
    // 崖边旁观的三个人影（背对镜头，望向深渊）
    drawActor(w*.33,h*.765,{c:'#141c24',c2:'#0d1218',face:1,st:'idle',h:136});
    drawActor(w*.39,h*.768,{c:'#1e1710',c2:'#120e0a',face:1,st:'idle',h:132});
    drawActor(w*.45,h*.772,{c:'#121c16',c2:'#0b110d',face:1,st:'idle',h:128});
    // 坠崖：车体翻滚，尾灯在崖下打转，随后爆燃
    const q=clamp((s.steps[3].t||0)/2.8,0,1);
    const fx=lerp(w*.60,w*.815,q),fy=lerp(h*.725,h*.86,q*q);
    // 崖唇被火光一点点染亮
    if(q>.45){
      const le=(q-.45)/.55;
      ctx.fillStyle=`rgba(255,150,70,${.12*le})`;
      ctx.fillRect(w*.66,h*.69,w*.26,h*.1);
    }
    carAt(fx,fy,q*3.2,false);
    // 尾灯拖影
    ctx.fillStyle=`rgba(255,90,80,${.5*(1-q*.4)})`;
    ctx.beginPath();ctx.arc(fx-30,fy+4,3,0,7);ctx.fill();
    ctx.strokeStyle=`rgba(255,90,80,${.25*(1-q)})`;ctx.lineWidth=3;
    ctx.beginPath();ctx.moveTo(fx-30,fy+4);ctx.lineTo(fx-30-q*60,fy-40-q*30);ctx.stroke();
    if(q>.4){
      const eq=(q-.4)/.6;
      const eg=ctx.createRadialGradient(fx+14,fy+8,4,fx+14,fy+8,180+eq*240);
      eg.addColorStop(0,`rgba(255,225,160,${.62*eq})`);
      eg.addColorStop(.35,`rgba(255,130,45,${.46*eq})`);
      eg.addColorStop(1,'rgba(255,80,30,0)');
      ctx.fillStyle=eg;ctx.beginPath();ctx.arc(fx+14,fy+8,420,0,7);ctx.fill();
      // 火舌蹿出车体
      for(let i=0;i<8;i++){
        const hh=(26+((i*37)%46))*eq;
        const sx=fx-12+((i*29)%40),sy=fy-6;
        ctx.fillStyle=`rgba(255,${170+((i*11)%60)},60,${.55*eq})`;
        ctx.beginPath();ctx.moveTo(sx-5,sy);
        ctx.quadraticCurveTo(sx-8,sy-hh*.6,sx+Math.sin(t*7+i)*5,sy-hh);
        ctx.quadraticCurveTo(sx+7,sy-hh*.5,sx+5,sy);ctx.closePath();ctx.fill();
      }
      ENDFILM.embers(ctx,w,h,t,34,'255,160,80',fy+20);
      // 烟柱
      for(let i=0;i<7;i++){
        ctx.fillStyle=`rgba(40,34,32,${.15*eq})`;
        ctx.beginPath();ctx.arc(fx+14+Math.sin(t+i)*24,fy-20-i*30*eq,20+i*9,0,7);ctx.fill();
      }
    }
    // 只做轻微压暗，保住夕阳与火光层次
    ctx.fillStyle=`rgba(6,4,10,${.10+q*.14})`;ctx.fillRect(0,0,w,h);
  }else{
    carAt(cxx,cy+Math.sin(t*28)*(s.i===1?1.2:0),s.i>=2?pushQ*.1:0,s.i===0);
    if(s.i===0){
      drawActor(cxx-78,cy+8,{c:'#ff7fb1',c2:'#c44a80',face:1,st:s.count?'hurt':'idle',h:150});
    }
    // 尾灯在柏油路上的反光
    const rg=ctx.createRadialGradient(cxx-70,cy+10,2,cxx-70,cy+10,120);
    rg.addColorStop(0,'rgba(255,80,90,.22)');rg.addColorStop(1,'rgba(255,80,90,0)');
    ctx.fillStyle=rg;ctx.fillRect(cxx-200,cy-60,360,160);
    // 三个推车的人站在车尾后方
    drawActor(w*.33,h*.765,{c:'#7fe08a',c2:'#3e9e52',face:1,st:'idle',h:136});
    drawActor(w*.39,h*.768,{c:'#4aa3ff',c2:'#2b6cb8',face:1,st:'idle',h:132});
    drawActor(w*.45,h*.772,{c:'#ffb347',c2:'#c47a1e',face:1,st:'idle',h:128});
    if(s.i===2){
      for(let i=0;i<12;i++){
        const q=((t*1.2+i*.09)%1);
        ctx.fillStyle=`rgba(210,180,140,${(1-q)*.3})`;
        ctx.beginPath();ctx.arc(cxx-50+q*40,cy+14-q*10,2+q*5,0,7);ctx.fill();
      }
    }
  }
  ctx.restore();
  ENDFILM.grade(ctx,w,h,s.i>=3?'dusk':'sunset');
  ENDFILM.grain(ctx,w,h,t);
}
/* 结局C：夕阳字幕 */
function sunsetEnding(){
  G.state='cut';
  AU.music('beauty',false,.8);
  const t0=performance.now();let creditsOn=false;
  const beauty=[
    {t:12,en:'Show you off, tonight I wanna show you off',cn:'让你闪耀 今夜我要让全世界看见你'},
    {t:16,en:"What you got, a billion could've never bought",cn:'你拥有的 十亿也买不来'},
    {t:20.5,en:"We gonna party like it's 3012 tonight",cn:'今夜我们狂欢 仿佛置身于3012'},
    {t:24.5,en:'I wanna show you all the finer things in life',cn:'想带你领略生活里所有的美好'},
    {t:28.5,en:"So just forget about the world, we're young tonight",cn:'忘掉这世界吧 今夜我们正年轻'},
    {t:33,en:"Cause all I need is a beauty and a beat",cn:'因为我只需要 一个美人与一段节拍'},
    {t:37,en:'Who can make my life complete',cn:'就能让我的生命完整'},
    {t:41,en:"It's all about you when the music makes you move",cn:'音乐响起时 眼中全是你'},
    {t:45,en:'Baby, do it like you do',cn:'就按你的方式来'}
  ];
  LYRIC.start(beauty);
  fadeFromBlack(1400);
  const lines=[
    {t:2,s:['jiakai','来，限量威士忌，走一个。'],side:1},
    {t:5,s:['jiaxuan','走一个。九年了，头一回能睡个安稳觉。'],side:2},
    {t:9,s:['xinbo','以后……谁也别想再拿捏咱们。'],side:1},
    {t:14,s:['jiakai','范家轩，那块表还在不？'],side:1},
    {t:17,s:['jiaxuan','在。这回谁也别想再拿走。'],side:2},
    {t:21,s:['jiakai','对不起。九年前的账，我下半辈子慢慢还。'],side:1},
    {t:25,s:['jiaxuan','……急什么。咱们有的是时间。'],side:2},
    {t:29,s:['xinbo','喂，明晚飙一把？输的管酒。'],side:1},
    {t:32,s:['jiakai','我怕你？'],side:2},
    {t:35,s:['jiaxuan','三个人的新日子，就从这儿开始。'],side:1}
  ];
  let li=0;
  G.mode={update:dt=>{
    const t=(performance.now()-t0)/1000;
    while(li<lines.length&&lines[li].t<=t){const L=lines[li++];DLG.say(L.s[0],L.s[1],{side:L.side,dur:3400})}
    if(t>38&&!creditsOn){creditsOn=true;
      const finish=()=>{G.mode=null;LYRIC.stop();DLG.hideAll();SV.d.unlocked=STORY.chapters.length;SV.d.friend=100;SV.save();MENU.show()};
      CREDITS.start([
        {big:'第三条路'},
        {line:'—— 天生杀手 · 圆满线 ——'},
        ...CREDITS_TEAM,
        {big:'谢 幕'},
        {line:'危机全部平息。再没人能拿捏他们。'},
        {line:'范家轩和杨嘉凯慢慢和解。银怀表失而复得。'},
        {line:'限量威士忌，成了小队之间的笑谈。'},
        {line:'三个人，各自翻开新的一页。'},
        {line:'献给每一个没有放弃的人。'},
        {big:'天生杀手'},
        {line:'感谢游玩 · BORN TO BE'}
      ],['sunset','bar','neonStreet','rooftop','ocean'],finish);}
  },draw:()=>{
    const w=W(),h=H(),t=(performance.now()-t0)/1000;
    // 缓慢推镜 + 极轻的镜头漂移，像固定机位延时摄影
    const dolly=1+clamp(t/50,0,1)*.055;
    ctx.save();
    ctx.translate(w/2,h*.62);ctx.scale(dolly,dolly);ctx.translate(-w/2+Math.sin(t*.07)*6,-h*.62+Math.cos(t*.05)*4);
    // 字幕期间多背景轮播（GTA5 式）；前 38 秒演完吧台上的对话再进字幕
    if(creditsOn){CREDITS.drawBg(ctx,w,h,t)}
    else{
    // 夕阳与分层天空
    const sunY=lerp(h*.34,h*.62,clamp(t/48,0,1));
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#221633');sky.addColorStop(.34,'#6a2f52');sky.addColorStop(.66,'#d8734a');sky.addColorStop(.84,'#f0b06a');sky.addColorStop(1,'#17100e');
    ctx.fillStyle=sky;ctx.fillRect(-60,-20,w+120,h+80);
    // 云层：多层柔和云团，底部被夕阳打亮
    const cloud=(cx0,cy0,cw,ch,alpha)=>{
      const lit=ctx.createLinearGradient(0,cy0-ch*2,0,cy0+ch*2);
      lit.addColorStop(0,`rgba(64,32,58,${alpha})`);
      lit.addColorStop(.58,`rgba(122,60,74,${alpha*.92})`);
      lit.addColorStop(1,`rgba(255,152,96,${alpha*.55})`);
      ctx.fillStyle=lit;
      for(let i=0;i<9;i++){
        const ox=(i/8-.5)*cw,oy=Math.sin(i*2.1)*ch*.5;
        ctx.beginPath();ctx.ellipse(cx0+ox+Math.sin(t*.03+i)*7,cy0+oy,cw*(.13+((i*3)%4)*.022),ch*(.42+((i*5)%3)*.14),0,0,7);ctx.fill();
      }
    };
    cloud(w*.34,h*.145,w*.62,h*.032,.30);
    cloud(w*.72,h*.225,w*.52,h*.028,.24);
    cloud(w*.48,h*.305,w*.44,h*.021,.17);
    const glow=ctx.createRadialGradient(w*.62,sunY,10,w*.62,sunY,h*.6);
    glow.addColorStop(0,'rgba(255,235,180,.9)');glow.addColorStop(.16,'rgba(255,190,110,.42)');glow.addColorStop(1,'rgba(255,140,60,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(w*.62,sunY,h*.58,0,7);ctx.fill();
    ctx.fillStyle='#ffe8b0';ctx.shadowColor='#ffb347';ctx.shadowBlur=80;
    ctx.beginPath();ctx.arc(w*.62,sunY,44,0,7);ctx.fill();ctx.shadowBlur=0;
    // 太阳光芒：低透明度长束 + 横向光晕，避免生硬星芒
    ctx.save();ctx.translate(w*.62,sunY);ctx.rotate(t*.018);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);
      const rg=ctx.createLinearGradient(0,0,0,-h*.52);
      rg.addColorStop(0,'rgba(255,222,168,.055)');
      rg.addColorStop(.55,'rgba(255,205,145,.028)');
      rg.addColorStop(1,'rgba(255,205,145,0)');
      ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(-26,0);ctx.lineTo(26,0);ctx.lineTo(0,-h*.52);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    const anam=ctx.createLinearGradient(w*.2,sunY,w*.98,sunY);
    anam.addColorStop(0,'rgba(255,190,120,0)');
    anam.addColorStop(.5,'rgba(255,205,140,.16)');
    anam.addColorStop(1,'rgba(255,190,120,0)');
    ctx.fillStyle=anam;ctx.fillRect(w*.2,sunY-5,w*.78,10);
    // 海面反光
    const sea=ctx.createLinearGradient(0,h*.62,0,h*.84);
    sea.addColorStop(0,'rgba(255,180,100,.32)');sea.addColorStop(1,'rgba(50,20,25,0)');
    ctx.fillStyle=sea;ctx.fillRect(-60,h*.62,w+120,h*.26);
    for(let i=0;i<26;i++){
      const yy=h*.64+i*4;
      ctx.fillStyle=`rgba(255,220,160,${.11-i*.0035})`;
      ctx.fillRect(w*.62-Math.sin(t+i*.7)*100,yy,200+Math.cos(i)*70,1.6);
    }
    // 远山与海岬
    ctx.fillStyle='rgba(24,16,22,.9)';ctx.beginPath();
    ctx.moveTo(-60,h*.68);ctx.lineTo(w*.28,h*.56);ctx.lineTo(w*.5,h*.7);ctx.lineTo(w*.66,h*.64);ctx.lineTo(w+60,h*.68);ctx.lineTo(w+60,h*.86);ctx.lineTo(-60,h*.86);ctx.fill();
    // 远处城市灯火
    for(let i=0;i<40;i++){ctx.fillStyle=i%4?'rgba(255,190,120,.35)':'rgba(150,200,255,.25)';ctx.fillRect((i*97)%w,h*.665+((i*31)%(h*.05)),2,2)}
    // 飞鸟
    ctx.strokeStyle='rgba(20,12,14,.8)';ctx.lineWidth=1.6;
    for(let i=0;i<7;i++){
      const bx=w*.12+((i*83+t*12)%(w*.55)),by=h*.28+Math.sin(t*.4+i)*16+i*5;
      ctx.beginPath();ctx.moveTo(bx-6,by);ctx.quadraticCurveTo(bx-2,by-5,bx,by);ctx.quadraticCurveTo(bx+2,by-5,bx+6,by);ctx.stroke();
    }
    }
    // 前景崖台边缘
    ctx.fillStyle='#0b0809';ctx.beginPath();
    ctx.moveTo(-60,h*.86);ctx.lineTo(w*.18,h*.83);ctx.lineTo(w*.44,h*.86);ctx.lineTo(w*.7,h*.835);ctx.lineTo(w+60,h*.87);ctx.lineTo(w+60,h+40);ctx.lineTo(-60,h+40);ctx.fill();
    ctx.strokeStyle='rgba(255,190,130,.18)';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-60,h*.86);ctx.lineTo(w*.18,h*.83);ctx.lineTo(w*.44,h*.86);ctx.lineTo(w*.7,h*.835);ctx.lineTo(w+60,h*.87);ctx.stroke();
    // 三张渔夫凳上的剪影，只留夕阳轮廓光
    const bx=w*.3,by=h*.85;
    const cols=['#101a22','#1a1208','#0e1811'];
    for(let i=0;i<3;i++){
      const x=bx+i*96;
      ctx.fillStyle='#070505';ctx.fillRect(x-18,by+6,36,11);
      drawActor(x,by,{c:cols[i],c2:'#0a0709',face:0,h:152});
      // 右侧轮廓光：头、肩、手臂、腿
      ctx.strokeStyle='rgba(255,206,148,.55)';ctx.lineWidth=2.2;ctx.lineCap='round';
      ctx.beginPath();ctx.arc(x,by-52,18,Math.PI*1.14,Math.PI*1.86);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+19,by-44);ctx.lineTo(x+23,by-26);ctx.lineTo(x+21,by-8);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+13,by-82);ctx.lineTo(x+22,by-40);ctx.stroke();
      // 手里的酒杯与反光
      ctx.fillStyle='rgba(255,214,150,.8)';ctx.fillRect(x+26,by-32,5,10);
      ctx.fillStyle='rgba(255,240,200,.35)';ctx.fillRect(x+26,by-32,2,10);
    }
    // 空气里的金色尘埃
    for(let i=0;i<26;i++){
      const q=((t*.18+i*.037)%1);
      ctx.fillStyle=`rgba(255,210,150,${(1-q)*.35})`;
      ctx.beginPath();ctx.arc(w*.2+((i*137)%(w*.6)),h*.75-q*h*.5,1.2,0,7);ctx.fill();
    }
    ctx.restore();
    // 电影调色 / 暗角 / 颗粒 / 黑边
    ENDFILM.grade(ctx,w,h,'sunset');
    ENDFILM.vignette(ctx,w,h);
    ENDFILM.grain(ctx,w,h,t);
    ENDFILM.bars(ctx,w,h);
    // 文字（沿用原有文案）
    if(Math.floor(t/2)%2===0){ctx.fillStyle='#ffe08a';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('🥃 ×3 碰杯',bx+96,by-196)}
    ctx.fillStyle='rgba(255,255,255,.65)';ctx.font='700 13px sans-serif';ctx.textAlign='left';
    ctx.fillText('后山断崖 · 黄昏',26,h-26);
    // 开头淡入、结尾淡出
    const fin=clamp(t/1.4,0,1),fout=clamp((50-t)/1.6,0,1);
    const fade=1-Math.min(fin,fout);
    if(fade>0){ctx.fillStyle=`rgba(0,0,0,${fade})`;ctx.fillRect(0,0,w,h)}
  },onKey:()=>{}};
}
