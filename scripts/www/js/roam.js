/* ================= roam.js 漫游模式（横版圣洛街头）+ 角色出生开场 ================= */
'use strict';
/* 室内场景风格表（按建筑类型） */
const INTERIOR_STYLE={
  apartment:{w1:'#2b211b',w2:'#15100c',neon:'#ffb347',label:'公寓 · 室内'},
  bar:{w1:'#241a2b',w2:'#120b17',neon:'#c58bff',label:'酒吧 · 吧台'},
  club:{w1:'#26112e',w2:'#120818',neon:'#ff7fb1',label:'夜总会 · 舞池'},
  mart:{w1:'#13211f',w2:'#0a1210',neon:'#3aa6a0',label:'便利店 · 货架'},
  gym:{w1:'#261616',w2:'#130b0b',neon:'#ff6a5c',label:'拳击馆 · 训练区'},
  garage:{w1:'#1c2028',w2:'#0c0f13',neon:'#c96a3a',label:'修车厂 · 车间'},
  pawn:{w1:'#241d10',w2:'#120e07',neon:'#7fe08a',label:'典当行 · 柜台'},
  church:{w1:'#1b1826',w2:'#0d0b14',neon:'#c9b06a',label:'教堂 · 中殿'},
  hospital:{w1:'#16222c',w2:'#0a1117',neon:'#8fd0ff',label:'医院 · 病房'},
  warehouse:{w1:'#171e18',w2:'#0b100b',neon:'#8a94a6',label:'仓库 · 货场'},
  vault:{w1:'#201d14',w2:'#100e09',neon:'#d8c478',label:'保险库 · 内室'}
};
/* 可攻略的室内联系人：好感度独立保存 */
const CONTACTS={
  hospital:{id:'shen',n:'沈观澄',c:'#8fd0ff',line:'伤口处理好了，通缉也帮你压下去了。别再来了。'},
  church:{id:'shao',n:'邵明轩',c:'#c9b06a',line:'孩子，你的手不干净，但心还没烂透。'},
  bar:{id:'zhu',n:'朱子轩',c:'#c58bff',line:'有活干的时候再打给我。'},
  club:{id:'ren',n:'任为华',c:'#ff7fb1',line:'货备好了，钱带够。少一分我剁你手指。'},
  gym:{id:'jiakai',n:'杨嘉凯',c:'#ffb347',line:'哟，范家轩？今儿怎么舍得出来透气了。'},
  pawn:{id:'lu',n:'伪人',c:'#7fe08a',line:'车不错。钱在这——先给一半。'},
  garage:{id:'li',n:'李春雷',c:'#c96a3a',line:'明天记得把钱收齐。'},
  apartment:{id:'xinbo',n:'刘鑫博',c:'#7fe08a',line:'想点事。……没事，喝酒去。'},
  warehouse:{id:'wuji',n:'乌鸡',c:'#ff4747',line:'今晚天台。别迟到，也别耍花样。'},
  vault:{id:'wuji',n:'乌鸡',c:'#ff4747',line:'今晚天台。别迟到，也别耍花样。'}
};
/* 随机派活任务池 */
const JOBS=[
  {type:'courier',n:'跑腿送货',r:60,desc:'把包裹送到指定地点'},
  {type:'bounty',n:'街头悬赏',r:70,desc:'放倒标记的目标人物'},
  {type:'photo',n:'拍照取证',r:55,desc:'去标记点拍张照'},
  {type:'heist',n:'破锁私活',r:90,desc:'撬开保险箱拿东西'},
  {type:'race',n:'地下竞速',r:80,desc:'和别人飙一场'},
  {type:'chase',n:'甩掉尾巴',r:85,desc:'摆脱追你的车'},
  {type:'bounty',n:'教训混混',r:65,desc:'收拾一下那个惹事的'},
  {type:'heist',n:'顺手牵羊',r:95,desc:'没人注意的时候撬一把'},
  {type:'courier',n:'急件派送',r:75,desc:'限时送到，别磨蹭'},
  {type:'chase',n:'金蝉脱壳',r:90,desc:'条子盯上你了，快跑'}
];
/* ---------- 轻度解密：门锁 / 保险箱开锁（对准锁芯时机） ---------- */
const LOCK={
  start(cfg,onEnd){
    G.state='play';HUD.hide();DLG.hideAll();
    const s={cfg,onEnd,over:false,t:0,pos:0,dir:1,speed:.9,zone:.2,zoneC:rand(.3,.7),
      pin:0,pins:cfg.pins||3,msg:'',msgT:0,ripple:[]};
    HUD.show({obj:cfg.obj||'开锁'});
    AU.music('stealth',true,.4);
    HUD.keys('开锁操作',[['空格 / E','对准绿色锁芯时按下'],['Esc','放弃']]);
    HUD.prompt('指针进入 <b>绿色锁芯</b> 时按 <b>空格/E</b>，对准 '+s.pins+' 个锁芯');
    G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Space'||c==='KeyE')this.judge(s);
        if(c==='Escape'){G.mode=null;HUD.clearPrompt();const cb=s.onEnd;cb&&cb({win:false})}
      }};
  },
  judge(s){
    if(s.over)return;
    const d=Math.abs(s.pos-s.zoneC);
    s.ripple.push({r:0,life:.4,ok:d<s.zone/2});
    if(d<s.zone/2){
      s.pin++;AU.pick();s.msg='咔哒！';s.msgT=.7;G.setShake(3);
      if(s.pin>=s.pins){this.end(s,true);return}
      s.zoneC=rand(.22,.78);s.speed+=.18;s.pos=0;s.dir=1;
      HUD.obj(`${s.cfg.obj||'开锁'} <b>锁芯 ${s.pin+1}/${s.pins}</b>`);
    }else{AU.fail();s.msg='滑脱了…';s.msgT=.7;redFlash()}
  },
  upd(s,dt){
    if(s.over)return;
    s.t+=dt;s.pos+=s.dir*s.speed*dt;
    if(s.pos>1){s.pos=1;s.dir=-1}
    if(s.pos<0){s.pos=0;s.dir=1}
    if(s.msgT>0)s.msgT-=dt;
    for(const r of s.ripple){r.r+=dt*260;r.life-=dt}
    s.ripple=s.ripple.filter(r=>r.life>0);
  },
  end(s,win){
    if(s.over)return;s.over=true;HUD.hide();HUD.clearPrompt();
    win?AU.ok():AU.fail();
    const cb=s.onEnd;G.mode=null;cb&&cb({win});
  },
  draw(s){
    const w=W(),h=H(),cx=w/2,cy=h*.5;
    ctx.fillStyle='rgba(6,9,12,.86)';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#1a1f26';ctx.beginPath();ctx.roundRect(cx-220,cy-150,440,300,14);ctx.fill();
    ctx.strokeStyle='#d8c478';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(cx-220,cy-150,440,300,14);ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='900 22px "PingFang SC",sans-serif';ctx.textAlign='center';
    ctx.fillText(s.cfg.obj||'开锁',cx,cy-104);
    ctx.strokeStyle='#3a424c';ctx.lineWidth=10;ctx.beginPath();ctx.arc(cx,cy-30,52,0,7);ctx.stroke();
    for(let i=0;i<s.pins;i++){
      ctx.fillStyle=i<s.pin?'#7fe08a':'rgba(255,255,255,.2)';
      ctx.beginPath();ctx.arc(cx-(s.pins-1)*18+i*36,cy+108,7,0,7);ctx.fill();
    }
    const bw=360,bx=cx-bw/2,by=cy+52;
    ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(bx,by,bw,16);
    ctx.fillStyle='rgba(127,224,138,.4)';ctx.fillRect(bx+(s.zoneC-s.zone/2)*bw,by,s.zone*bw,16);
    ctx.fillStyle='#fff';ctx.fillRect(bx+s.pos*bw-2,by-6,4,28);
    if(s.msgT>0){ctx.fillStyle='#ffd24d';ctx.font='700 16px sans-serif';ctx.fillText(s.msg,cx,by+52)}
  }
};
const ROAM={
  world:{w:11200, districts:[
    {x0:0,x1:3400,n:'学院区',sub:'COLLEGE DISTRICT'},
    {x0:3400,x1:5600,n:'霓虹街',sub:'NEON STRIP'},
    {x0:5600,x1:7600,n:'码头区',sub:'DOCKS'},
    {x0:7600,x1:9600,n:'旧城区',sub:'OLD TOWN'},
    {x0:9600,x1:11200,n:'山麓区',sub:'HILLS'}
  ]},
  s:null,
  spawns:{
    jiaxuan:[
      {loc:'公路',x:3000,intro:'chase'},
      {loc:'范家轩的修车行',x:420,intro:'craft'},
      {loc:'篮球场',x:1900,intro:'talk_jk'}
    ],
    jiakai:[
      {loc:'杨嘉凯的安全屋',x:520,intro:'talk_home'},
      {loc:'篮球场',x:1980,intro:'race'},
      {loc:'地下保险库',x:980,intro:'talk_zx'}
    ],
    xinbo:[
      {loc:'李春雷典当行',x:1560,intro:'talk_hw'},
      {loc:'公路',x:3020,intro:'race'},
      {loc:'老仓库',x:2280,intro:'talk_jx'}
    ]
  },
  /* ===== 选人后过渡：地图放大定位 → 进入漫游 → 随机播放高品质短过场 ===== */
  enterWithTransition(charId){
    const sp=this.spawns[charId][irand(0,2)];
    ach('welcome');
    const locFor={jiaxuan:'chaoxi',jiakai:'home',xinbo:'lichun'};
    // 地图定位过渡：仅显示地图并放大到当前人物出生点（由主循环 menu 态驱动 MAP.draw）
    G.state='menu';G.mode=null;MENU.hide();HUD.hide();DLG.hideAll();
    document.querySelectorAll('#mmenu,.panel,#charsel').forEach(e=>e.remove());
    if(!$('#locplate'))$('#ui').appendChild(el('<div id="locplate"><div class="ln"></div><div class="ld"></div></div>'));
    MAP.reset();MAP.setFocus(locFor[charId]||'chaoxi',2.6);
    setTimeout(()=>{ this.start(sp.x); this.playIntroCine(charId,sp); },1150);
  },
  /* 漫游启动：5 个高品质短过场随机选一，播完 UI 自上方/左侧滑入并开放操作 */
  playIntroCine(charId,sp){
    HUD.hide();HUD.hideKeys();DLG.hideAll();
    const me=charId;
    const cines=[
      [ {trans:'dip'},{shot:'wide'},
        {enter:me,x:.3,act:'walk'},{shot:'low'},
        {say:[me,'圣洛的早晨，连风都是自由的味道。'],dur:2.6},
        {shot:'close'},{say:[me,'今天，想过点不一样的。'],dur:2.4},{trans:'swipe'} ],
      [ {trans:'dip'},{shot:'wide'},
        {enter:me,x:.62,act:'walk'},{move:me,x:.45},{shot:'two'},
        {say:[me,'这条街我闭着眼都能走完。'],dur:2.4},
        {shot:'close'},{say:[me,'可今天，它看着有点不一样。'],dur:2.6},{trans:'swipe'} ],
      [ {trans:'dip'},{shot:'high'},
        {enter:me,x:.35,act:'walk'},{shot:'close'},
        {say:[me,'车还得修，日子还得过。'],dur:2.4},
        {say:[me,'先去哪转转呢。'],dur:2.2,act:'gesture'},{trans:'swipe'} ],
      [ {trans:'dip'},{shot:'wide'},{slow:1.1},
        {enter:me,x:.5,act:'walk'},{shot:'dutch'},
        {say:[me,'霓虹亮了，圣洛的另一面才刚醒。'],dur:2.8},
        {shot:'close'},{say:[me,'走，去凑凑热闹。'],dur:2.2},{trans:'swipe'} ],
      [ {trans:'dip'},{shot:'wide'},
        {enter:me,x:.4,act:'walk'},{shot:'low'},
        {say:[me,'码头那边，总有些新鲜事。'],dur:2.4},
        {shot:'two'},{say:[me,'活着，就得往前看。'],dur:2.6,act:'point'},{trans:'swipe'} ]
    ];
    const script=cines[irand(0,cines.length-1)];
    CUT.run(script, ()=>{ if(this.s)this.draw(this.s); else MAP.draw(); }, ()=>{
      const s=this.s; if(!s){MENU.show();return}
      // 过场结束：恢复漫游操作，UI 自上方/左侧平滑滑入
      G.state='roam';G.slow=1;G.mode=s._mode;
      HUD.show({hp:true,money:SV.d.parts||0});HUD.hp(s.p.hp);
      HUD.keys('漫游',[['A / D','移动'],['空格','跳跃'],['E','互动'],['F','揍人'],['P','手机'],['Esc','菜单']]);
      const hud=$('#hud'); if(hud){hud.classList.add('ui-enter');setTimeout(()=>hud.classList.remove('ui-enter'),900)}
      HUD.prompt('自由漫游 · <b>E</b> 互动 · <b>P</b> 手机 · <b>Esc</b> 菜单');
    });
  },
  drawBackdrop(){
    const s=this.s;
    if(s&&G.state==='roam'){this.draw(s);}
    else{ctx.fillStyle='#0d1210';ctx.fillRect(0,0,W(),H());MAP.update();MAP.draw();}
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,W(),H());
  },
  gy(){return H()*.8},
  start(px){
    if(SV.d.broken&&!SV.d.roamUnlocked){
      MENU.show();
      DLG.say('system','范家轩不在了。这圣洛，也没什么好逛的了。',{name:'',dur:3600});
      return;
    }
    G.state='roam';MENU.hide();HUD.hide();DLG.hideAll();
    G.modal=false;G.slow=1;G.onKey=null;
    AU.music('lobby',true,.45);
    HUD.show({hp:true,money:SV.d.parts||0});
    HUD.keys('漫游',[['A / D','移动'],['空格','跳跃'],['E','互动'],['F','揍人'],['P','手机'],['Esc','菜单']]);
    const Wd=this.world;
    const s={
      p:{x:clamp(px||Wd.w*.45,80,Wd.w-80),y:0,vy:0,face:1,ph:0,onG:true,jumps:0,state:'idle',hp:100,stumble:0},
      cam:{x:0},npcs:[],pois:[],blds:[],t:0,meet:null,fade:1,wipe:'iris',wipeT:0,fire:[],dust:[],
      cars:[],policeCars:[],driving:null,traffic:[],rain:[],spawnT:1.2,
      wanted:0,evadeT:0,bustedT:0,starsFlash:0,hitCd:0,sirenCd:0,bustedFx:0,carHitCd:0,
      props:[],boostT:0,evtT:rand(18,30),evt:null,
      cops:[],roadblocks:[],tanks:[],rbT:5,hitFlash:0,painT:0,inside:null,
      floats:[],view:0,job:null,jobOffer:null,jobT:rand(20,32),affT:0,koSeq:null,koT:0,
      time:SV.d.roamTime!=null?SV.d.roamTime:8,   // 游戏内小时 0-24
      timeSpeed:1/30,                                // 每秒推进 1/30 小时（现实 30 秒=1 游戏小时）
      weather:'clear'
    };
    s.p.hp=100;
    s.cam.x=clamp(s.p.x-W()*.4,0,Math.max(0,Wd.w-W()));
    // 路边停放车辆（可抢）
    const carCols=['#8a94a6','#b03636','#3a5f8a','#2a343c','#c9b06a','#4a5a3a','#7a4a5a','#c96a3a','#5a8a9a'];
    const carXs=[380,660,1020,1350,1680,2050,2320,2620,2760,3240];
    for(let x=3560;x<Wd.w-200;x+=330)carXs.push(Math.round(x));
    carXs.forEach((cx,i)=>{
      s.cars.push({x:cx,c:carCols[i%carCols.length],truck:i%4===2,angry:i%5===0,tilt:0,
        vx:0,hp:100,driver:i%3===0,screechCd:0});
    });
    // 雨丝（仅当天气为雨时填充）
    const rainN=Math.min(250,150+Math.floor((Wd.w-7600)/55));
    if(s.weather==='rain'){for(let i=0;i<rainN;i++)s.rain.push({x:rand(0,Wd.w),y:rand(0,900),v:rand(700,1200),l:rand(9,20)})}
    // 建筑门面（学院区原有 + 新街区自动生成）
    s.blds=[
      {n:'范家轩的修车行',x:220,w:330,h:300,c:'#4aa3ff',sub:'NINE GARAGE',kind:'garage',enter:1},
      {n:'地下保险库',x:760,w:340,h:330,c:'#d8c478',sub:'VAULT',kind:'vault',enter:1},
      {n:'李春雷典当行',x:1300,w:330,h:300,c:'#7fe08a',sub:'PAWN SHOP',kind:'pawn',enter:1},
      {n:'老仓库',x:1860,w:400,h:360,c:'#a3121c',sub:'OLD WAREHOUSE',kind:'warehouse',enter:1},
      {n:'地铁站·学院线',x:2240,w:340,h:300,c:'#3aa6a0',sub:'SUBWAY',kind:'subway',enter:1},
      {n:'警局分局',x:2480,w:380,h:400,c:'#ff4747',sub:'PRECINCT'},
      {n:'公寓楼',x:3000,w:330,h:420,c:'#8a94a6',sub:'APARTMENTS',kind:'apartment',enter:1}
    ];
    for(const [n,x,w,h,c,sub,kind,enter] of [
      ['霓虹牌楼',3480,360,330,'#c58bff','NEON GATE'],
      ['大排档',3950,340,280,'#ff8a5c','FOOD STALL'],
      ['地下酒吧',4390,330,300,'#9a6ad8','BAR','bar',1],
      ['24H便利店',4820,320,250,'#3aa6a0','MART','mart',1],
      ['拳击馆',5200,320,340,'#a3121c','FIGHT CLUB','gym',1],
      ['地铁站·霓虹线',5550,340,300,'#3aa6a0','SUBWAY','subway',1],
      ['货运仓库',5980,400,360,'#8a94a6','WAREHOUSE','warehouse',1],
      ['修车厂',6460,360,300,'#c96a3a','GARAGE','garage',1],
      ['集装箱堆场',6900,380,320,'#4a5a3a','CONTAINER'],
      ['发电站',7360,420,400,'#c9b06a','POWER PLANT'],
      // —— 旧城区 ——
      ['旧城公寓',7980,330,400,'#8a94a6','TENEMENTS','apartment',1],
      ['福生当铺',8350,300,300,'#7fe08a','PAWN','pawn',1],
      ['地铁站·旧城线',8700,340,300,'#3aa6a0','SUBWAY','subway',1],
      ['旧城教堂',9060,360,420,'#c9b06a','CHURCH','church',1],
      ['午夜夜总会',9470,360,340,'#c58bff','NIGHTCLUB','club',1],
      ['圣洛医院',9870,380,380,'#8fd0ff','HOSPITAL','hospital',1],
      // —— 山麓区 ——
      ['山道入口',10380,340,300,'#4a5a3a','HILL ROAD'],
      ['山顶别墅',10770,380,420,'#d8c478','VILLA','apartment',1],
      ['观景台',11220,300,260,'#ff8a5c','LOOKOUT'],
      ['山顶电台',11580,320,380,'#a3121c','RADIO TOWER','garage',1]
    ])s.blds.push({n,x,w,h,c,sub,kind:kind||null,enter:enter||0});
    // 环境互动物：垃圾桶 / 长椅 / 自动售货机 / 路灯 / 报摊 / 热狗车 / 涂鸦墙 / ATM / 停车表 / 购物车 / 流浪狗 / 街头艺人 / 棋桌 / 邮筒 / 路锥 / 轮胎 / 托盘
    const propXs=[180,420,700,1100,1280,1560,1780,2080,2280,2560,2860,3120,3380];
    for(let x=3520;x<Wd.w-120;x+=120)propXs.push(x);
    const kinds=['trash','bench','vendor','lamp','hydrant','box','booth','news','hotdog','graffiti','atm','meter','cart','dog','busker','chess','mail','cone','tire','pallet'];
    propXs.forEach((x,i)=>{
      const k=kinds[i%kinds.length];
      s.props.push({x,type:k,cd:0,broken:false,sat:false,talkT:rand(0,9)});
    });
    // 兴趣点
    s.pois=[
      {x:2850,ic:'★',n:'故事模式',c:'#ff4747',fn:()=>this.enterStory(s,2850)},
      {x:3040,ic:'🏁',n:'夜色公路赛',c:'#ffb347',fn:()=>{G.mode=null;RACE.start({obj:'圣洛杯 · 夜色公路赛',goal:2200,speed:440},r=>ROAM.start(3000))}},
      {x:560,ic:'🍾',n:'私酒作坊',c:'#7fe08a',fn:()=>{G.mode=null;CRAFT.start({obj:'灌装一批私酒',level:Math.min(3,1+(SV.d.unlocked>2?1:0)+(SV.d.unlocked>5?1:0))},r=>ROAM.start(560))}},
      {x:1140,ic:'📦',n:'地下保险库',c:'#d8c478',fn:()=>{
        G.mode=null;
        LOCK.start({obj:'地下保险库 · 开锁',pins:3},r=>{
          if(r.win){addParts(60);DLG.say(SV.d.char,'开了。里面的存货，够我潇洒一阵。',{dur:2400});AU.ok&&AU.ok()}
          ROAM.start(1140);
        });
      }},
      {x:1600,ic:'⚑',n:'篮球场看台',c:'#7fe08a',fn:()=>DLG.say(SV.d.char,'场上那帮人还在打球，谁也没打算回家。',{dur:2000})},
      {x:2450,ic:'🏃',n:'屋顶跑酷',c:'#ffb347',fn:()=>{G.mode=null;PARKOUR.start({obj:'屋顶竞速 · 甩开身后的追兵'},r=>ROAM.start(2380))}},
      {x:1765,ic:'🔫',n:'武器店',c:'#ff8a5c',fn:()=>this.shopPanel()},
      {x:1700,ic:'🎯',n:'靶场',c:'#7fd0ff',fn:()=>this.enterRange()},
      {x:2200,ic:'🪦',n:'老仓库后冢',c:'#80796d',fn:()=>DLG.say(SV.d.char,'（那块碑上刻着「杨嘉凯」。）',{dur:2600})},
      // —— 霓虹街 ——
      {x:3440,ic:'🔫',n:'霓虹军火铺',c:'#ff8a5c',fn:()=>this.shopPanel()},
      {x:4060,ic:'🍢',n:'大排档',c:'#ff8a5c',fn:()=>{addParts(6);DLG.say(SV.d.char,'老板塞给你一把烤串，还顺手抹了零。',{dur:2400})}},
      {x:4780,ic:'🚕',n:'打车去码头',c:'#7fe08a',fn:()=>this.hailTaxi(6900)},
      {x:5120,ic:'🏁',n:'霓虹狂飙',c:'#ffb347',fn:()=>{G.mode=null;RACE.start({obj:'霓虹狂飙 · 夜路赛道',goal:2600,speed:470},r=>ROAM.start(5000))}},
      {x:4620,ic:'✦',n:'酒吧私活',c:'#d8c478',fn:()=>{G.mode=null;MENU.show();MENU.sidePanel(s.p.x)}},
      // —— 码头区 ——
      {x:5760,ic:'🔧',n:'修车厂',c:'#c96a3a',fn:()=>this.shopPanel()},
      {x:6420,ic:'🚕',n:'打车回学院区',c:'#7fe08a',fn:()=>this.hailTaxi(1600)},
      {x:6720,ic:'🏃',n:'集装箱跑酷',c:'#ffb347',fn:()=>{G.mode=null;PARKOUR.start({obj:'集装箱跑酷 · 甩开追兵'},r=>ROAM.start(6720))}},
      {x:7000,ic:'✦',n:'码头大票',c:'#ffd98a',fn:()=>{
        const c=STORY.side[4];
        if((SV.d.unlocked||0)<c.req){DLG.say(SV.d.char,'这票太大。先把主线推到第 '+c.req+' 章，朱子轩才敢开口。',{dur:2400});return}
        G.mode=null;STORY.startSide(4,s.p.x);
      }},
      {x:7300,ic:'★',n:'故事模式',c:'#ff4747',fn:()=>this.enterStory(s,7300)},
      {x:3320,ic:'◆',n:'区域行动 · 截货',c:'#ff8a5c',fn:()=>this.beginOperation(s,0)},
      {x:5520,ic:'◆',n:'区域行动 · 断电',c:'#c58bff',fn:()=>this.beginOperation(s,2)},
      // —— 旧城区 ——
      {x:7990,ic:'🔫',n:'旧城黑市',c:'#ff8a5c',fn:()=>this.shopPanel()},
      {x:8335,ic:'💰',n:'当铺估价',c:'#7fe08a',fn:()=>{
        if((s._pawnT||0)>0){DLG.say(SV.d.char,'掌柜的摆摆手：「刚收完货，晚点再来。」',{dur:2000});return}
        s._pawnT=30;const r=20+irand(0,30);addParts(r);SV.save();
        DLG.say(SV.d.char,'卖掉几件旧货，换到 $'+r+'。',{dur:2200});AU.ok&&AU.ok();
      }},
      {x:8745,ic:'⛪',n:'教堂忏悔',c:'#c9b06a',fn:()=>{
        SV.d.friend=Math.min(100,(SV.d.friend||0)+2);SV.save();
        DLG.say('邵明轩','孩子，你的手不干净，但心还没烂透。',{name:'邵明轩',dur:2600});AU.ok&&AU.ok();
      }},
      {x:9090,ic:'🎵',n:'夜店派对',c:'#c58bff',fn:()=>{
        SV.d.friend=Math.min(100,(SV.d.friend||0)+1);s.boostT=14;SV.save();
        DLG.say(SV.d.char,'低音炮震得胸口发麻，但步子轻快了不少。',{dur:2400});AU.uiSelect&&AU.uiSelect();
      }},
      {x:9610,ic:'🚑',n:'医院急救',c:'#8fd0ff',fn:()=>{
        if((SV.d.parts||0)<12){DLG.say('沈观澄','挂号费 $12，先交钱。',{name:'沈观澄',dur:2200});return}
        SV.d.parts-=12;s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.boostT=8;SV.save();
        DLG.say('沈观澄','伤口处理好了，通缉也帮你压下去了。别再来了。',{name:'沈观澄',dur:2600});AU.ok&&AU.ok();
      }},
      // —— 山麓区 ——
      {x:9760,ic:'🚕',n:'打车去码头',c:'#7fe08a',fn:()=>this.hailTaxi(6900)},
      {x:10420,ic:'✦',n:'别墅区私活',c:'#d8c478',fn:()=>{G.mode=null;MENU.show();MENU.sidePanel(s.p.x)}},
      {x:10630,ic:'🌃',n:'观景台',c:'#ff8a5c',fn:()=>DLG.say(SV.d.char,'从这里能看见整座圣洛。灯火像一片没烧完的灰。',{dur:2800})},
      {x:9530,ic:'◆',n:'区域行动 · 围猎',c:'#ff4747',fn:()=>this.beginOperation(s,4)},
      {x:10900,ic:'🏁',n:'山道竞速',c:'#ffb347',fn:()=>{G.mode=null;RACE.start({obj:'山道竞速 · 落石弯',goal:3200,speed:500},r=>ROAM.start(10990))}}
    ];
    // 漫游 NPC（按世界宽度铺满）
    const names=['路人','马仔','醉鬼','摊贩','扒手','夜店客','搬运工'];
    const npcTotal=Math.floor(Wd.w/210);
    for(let i=0;i<npcTotal;i++){
      const isG=i%7===3,isT=i%7===6;
      s.npcs.push({x:clamp(160+i*(Wd.w-320)/(npcTotal-1)+rand(-70,70),160,Wd.w-160),y:0,r:11,tx:0,wt:rand(0,3),
        c:isG?'#ff6a5c':isT?'#5fb3ff':['#8a94a6','#7fe08a','#ffb347','#c58bff','#ff7fb1'][i%5],
        n:isG?'条子':isT?'地头蛇':names[i%7],t:isG?'巡查':isT?'老师':'学生',
        moving:false,face:Math.random()<.5?1:-1,ph:rand(0,9),seed:i*1.7,dodgeT:0,dodgeDir:1,talkT:rand(0,14)});
    }
    // 新增 12 位街区 NPC：5 位指定姓名，其余沿用现有路人身份与对白池
    const extraNpcs=[
      {id:'npc_huangxinyi',n:'黄心怡',x:520,c:'#ff7fb1',t:'学生'},
      {id:'npc_wangyuhan',n:'王雨涵',x:1510,c:'#c58bff',t:'学生'},
      {id:'npc_tangwenbo',n:'汤文博',x:4020,c:'#ffb347',t:'老师'},
      {id:'npc_zhaoshujie',n:'赵书杰',x:6180,c:'#5fb3ff',t:'学生'},
      {id:'npc_zhumimi',n:'朱咪咪',x:8820,c:'#ff7fb1',t:'学生'},
      {id:'npc_extra_1',n:'路人',x:2900,c:'#8a94a6',t:'学生'},
      {id:'npc_extra_2',n:'马仔',x:3480,c:'#ff6a5c',t:'老师'},
      {id:'npc_extra_3',n:'醉鬼',x:4430,c:'#c58bff',t:'学生'},
      {id:'npc_extra_4',n:'摊贩',x:4860,c:'#ffb347',t:'学生'},
      {id:'npc_extra_5',n:'扒手',x:7330,c:'#7fe08a',t:'老师'},
      {id:'npc_extra_6',n:'夜店客',x:9230,c:'#c58bff',t:'学生'},
      {id:'npc_extra_7',n:'搬运工',x:10800,c:'#8a94a6',t:'老师'}
    ];
    extraNpcs.forEach((d,i)=>s.npcs.push({id:d.id,x:d.x,y:0,r:11,tx:d.x,wt:rand(1,4),c:d.c,n:d.n,t:d.t,
      named:i<5,homeX:d.x,homeRange:i<5?120:180,moving:false,face:i%2?1:-1,ph:rand(0,9),seed:40+i*1.9,
      dodgeT:0,dodgeDir:1,talkT:rand(0,14),chCd:rand(2,7)}));
    s.distIdx=0;s.distT=0;
    this._near=null;this._inNear=null;
    this.refreshMeet(s);
    this.s=s;
    HUD.hp(100);
    G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),
      onKey:c=>{
        // 手机/弹窗打开时锁定其它交互
        if(PHONE.open||G.modal){
          if(c==='KeyP'||c==='Escape'||c==='Backspace')PHONE.close();
          return;
        }
        // 漫游中打开的商店等面板：Esc 关闭，不再触发漫游退出
        if(document.querySelector('.panel')){
          if(c==='Escape')document.querySelectorAll('.panel').forEach(e=>e.remove());
          return;
        }
        if(c==='Escape'){
          if(s.inside){this.exitBuilding(s);return}
          G.mode=null;ROAM.s=null;MENU.show();
        }
        if(c==='KeyP')PHONE.toggle();
        if(c==='KeyC'){s.view=(s.view+1)%4;s.cineManualT=6;AU.uiSelect();
          s.floats.push({x:s.p.x,y:-150,t:['标准视角','近身视角','广角视角','低机位'][s.view],life:.8,c:'#8fd0ff'})}
        if(c==='KeyE'){if(s.driving)this.exitCar(s);else if(s.inside)this.interiorInteract(s);else this.interact(s)}
        if(c==='KeyF'&&!s.driving&&!s.inside)this.punch(s);
        if(c==='Space'&&!s.driving)this.jump(s);
        if(s.driving&&c==='Space'){s.driving.vx*=.55;AU.noise&&AU.noise(.22,.16,300);G.setShake(3)}
      }};
    s._mode=G.mode;
  },
  resume(s){
    G.state='roam';G.slow=1;G.modal=false;MENU.hide();DLG.hideAll();
    s.fade=Math.max(s.fade||0,.7);s.wipe='iris';
    HUD.show({hp:true,money:SV.d.parts||0});HUD.hp(s.p.hp);
    G.mode=s._mode||{s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),onKey:c=>{}};
  },
  /* 在漫游地标直接继续当前章节，保留街区与世界状态 */
  enterStory(s,x){
    const i=SV.d.unlocked||0;
    if(i>=STORY.chapters.length){G.mode=null;MENU.show();MENU.storyPanel(x);return}
    G.mode=null;STORY.start(i,x);
  },
  /* 区域行动：街头赶路 → 破锁/解密 → 多波枪战 → 室内外追逃 → 原街返回 */
  beginOperation(s,tier=0){
    if(!s||s.job||s.jobOffer||s.evt||s.driving||s.inside){DLG.say(SV.d.char,'先把手头这件事处理完。',{dur:1800});return}
    const names=['仓库截货','霓虹断电','码头伏击','旧城围猎','山麓截杀'];
    const di=clamp(tier|0,0,names.length-1),dir=s.p.x>this.world.w-1000?-1:(Math.random()<.5?-1:1);
    const target=clamp(s.p.x+dir*(460+di*35),120,this.world.w-120);
    s.job={def:{type:'operation',n:names[di],r:140+di*40},type:'operation',t:190+di*15,stage:0,target,tier:di,done:false};
    HUD.prompt('区域行动 · <b>'+names[di]+'</b><br>① 街头抵达目标 → ② 解除警报 → ③ 多波战斗与搜刮 → ④ 撤离');
    s.floats.push({x:s.p.x,y:-175,t:'新区域行动：'+names[di],life:2.2,c:'#ffd24d'});AU.alert&&AU.alert();
  },
  operationPuzzle(s){
    const j=s.job;if(!j||j.type!=='operation'||j.stage!==0)return;
    j.stage=1;G.mode=null;HUD.clearPrompt();
    const types=['timing','morse','keypad','wires','dial','laser'];
    ROBBERY.start({type:types[(j.tier+irand(0,types.length-1))%types.length],obj:j.def.n+' · 解除警报',rounds:3},r=>{
      if(!r.win){this.resume(s);this.finishJob(s,false);return}
      j.stage=2;this.operationFight(s);
    });
  },
  operationFight(s){
    const j=s.job;if(!j)return;
    const tier=j.tier||0,arenaW=1350+tier*70,enemies=[],pickups=[];
    const types=['rusher','thrower','shotgun','dasher','grenadier','sniper','shielded','berserker'];
    const count=8+tier*2;
    for(let i=0;i<count;i++)enemies.push({x:400+i*(arenaW-520)/Math.max(1,count-1),type:types[(i+tier)%types.length]});
    enemies.push({x:arenaW-130,type:'commander',boss:true,elite:true,hp:125+tier*18,name:'行动指挥'});
    const pkN=2+(tier>=3?1:0);
    for(let i=0;i<pkN;i++)pickups.push({x:520+i*(arenaW-650)/Math.max(1,pkN-1),type:'yogurt'});
    SHOOT.start({px:120,py:520,char:SV.d.char,arena:{x:0,y:0,w:arenaW,h:760},
      obj:j.def.n+' · 清空守卫并拿到证物',killN:10+tier*2,needPk:pkN,enemies,pickups,
      vaultAt:arenaW*.72,reward:0,team:true},r=>{
      if(!r.win){this.resume(s);this.finishJob(s,false);return}
      j.stage=3;
      CHASE.start({obj:j.def.n+' · 带证物撤离',pursuers:3+Math.ceil(tier/2),gap:285,dist:3400+tier*180,char:SV.d.char,indoor:tier%2===0},r2=>{
        this.resume(s);this.finishJob(s,!!r2.win);
        if(r2.win){s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[]}
      });
    });
  },
  jump(s){
    const p=s.p;
    if(p.onG){p.jumps=1;p.vy=-800;p.onG=false;AU.beep(700,.05,'square',.05)}
    else if(p.jumps<2){p.jumps++;p.vy=-720;p.onG=false;AU.beep(520,.05,'square',.05)}
  },
  /* 漫游揍人：F 键打晕附近 NPC，触发通缉星级 */
  punch(s){
    const p=s.p;
    if(s.bustedT>0||s.inside)return;
    // 先打下车包抄的条子
    for(const cop of s.cops||[]){
      if(cop.dead)continue;
      if(Math.abs(cop.x-p.x)<64){
        cop.dead=true;AU.punch&&AU.punch();G.setShake(6);
        for(let i=0;i<12;i++)s.dust.push({x:cop.x,y:-20,vx:rand(-130,130),vy:rand(-140,20),life:.5,c:'#c03028',sz:rand(2,4)});
        s.wanted=Math.min(5,s.wanted+2);s.starsFlash=.6;s.evadeT=0;
        s.floats=s.floats||[];
        s.floats.push({x:cop.x,y:-130,t:'打倒条子!',life:1.1,c:'#ff4747'});
        return;
      }
    }
    for(const n of s.npcs){
      if(n.ko)continue;
      if(Math.abs(n.x-p.x)<64&&Math.abs(n.y-p.y)<80){
        n.ko=true;n.koT=6;n.face=p.face;
        AU.punch&&AU.punch();G.setShake(5);
        for(let i=0;i<10;i++)s.dust.push({x:n.x,y:n.y-20,vx:rand(-120,120),vy:rand(-120,20),life:.5,c:'#c03028',sz:rand(2,4)});
        // 细节：倒地留一滩血迹
        s.decals=s.decals||[];s.decals.push({x:n.x,y:n.y,life:30,c:'rgba(140,20,20,.55)',sz:14});if(s.decals.length>80)s.decals.shift();
        const isG=n.t==='巡查';
        s.wanted=Math.min(5,s.wanted+(isG?2:1));
        s.starsFlash=.6;s.evadeT=0;
        s.floats=s.floats||[];
        s.floats.push({x:n.x,y:-120,t:isG?'袭警!':'打人!',life:1,c:isG?'#ff4747':'#ffb347'});
        return;
      }
    }
  },
  /* ===== 载具系统（GTA 风格抢车 / 驾驶 / 下车） ===== */
  stealCar(s,car){
    const p=s.p;if(!car||s.driving)return;
    s.driving=car;car.vx=0;
    s.fade=Math.max(s.fade,.2);s.wipe='fade';
    p.y=0;p.vy=0;p.onG=true;p.jumps=0;p.x=car.x;p.state='drive';
    AU.door&&AU.door();AU.carStart&&AU.carStart();G.setShake(3);
    s.floats=s.floats||[];
    s._carjacks=(s._carjacks||0)+1;
    if(s._carjacks>=10)ach('carjack');
    // GTA 经典：车主被拽下车，慌张逃走
    if(car.driver){
      car.driver=false;
      s.npcs.push({x:clamp(car.x+46,80,this.world.w-80),y:0,r:11,tx:clamp(car.x+520,80,this.world.w-80),wt:.4,
        c:'#b9a98a',n:'车主',t:'学生',moving:true,face:1,ph:0,seed:car.x*.013,flee:true,fleeT:5});
      s.floats.push({x:car.x,y:-150,t:'被拽下车!',life:1.2,c:'#ff8a5c'});
      HUD.prompt('（车主骂骂咧咧地跑了）');
    }else{
      s.floats.push({x:car.x,y:-140,t:'抢车!',life:1,c:'#ffd24d'});
    }
    // 细节：偷车触发汽车报警（短促双音）
    AU.beep(880,.12,'square',.18);setTimeout(()=>AU.beep(660,.12,'square',.18),140);
    car.alarmT=8;
    HUD.prompt('已上车 · <b>A / D</b> 行驶 · <b>空格</b> 手刹 · <b>H</b> 鸣笛 · <b>E</b> 下车');
    HUD.keys('驾驶',[['A / D','行驶'],['空格','手刹'],['H','鸣笛'],['E','下车']]);
  },
  exitCar(s){
    const car=s.driving;if(!car)return;
    const fast=Math.abs(car.vx)>250;
    s.driving=null;
    s.fade=Math.max(s.fade,.18);s.wipe='fade';
    HUD.keys('漫游',[['A / D','移动'],['空格','跳跃'],['E','互动'],['F','揍人'],['P','手机'],['Esc','菜单']]);
    const p=s.p;
    p.x=clamp(car.x+30,60,this.world.w-60);p.face=1;p.y=0;p.vy=0;p.onG=true;p.state='idle';
    car.vx*=.15;
    if(fast){ // 高速跳车：翻滚 + 尘土
      p.vy=-420;p.onG=false;G.setShake(7);
      for(let i=0;i<12;i++)s.dust.push({x:p.x,y:0,vx:rand(-180,180),vy:rand(-120,20),life:.45,c:'#b9c2b0',sz:rand(2,4)});
      s.floats.push({x:p.x,y:-130,t:'跳车!',life:1,c:'#ff8a5c'});
      AU.land&&AU.land();
    }else{AU.door&&AU.door()}
  },
  driveUpd(s,dt,gy,ax){
    const car=s.driving,p=s.p;
    s.floats=s.floats||[];
    if(s.carHitCd>0)s.carHitCd-=dt;
    const maxV=car.truck?340:450;
    const inx=ax.x;
    if(inx!==0){
      // 反向 = 刹车 / 倒车；同向 = 加速
      if(car.vx*inx<0)car.vx+=inx*1500*dt;
      else car.vx+=inx*(car.truck?520:760)*dt;
    }else{
      car.vx*=Math.max(0,1-1.7*dt); // 惯性滑行
      if(Math.abs(car.vx)<6)car.vx=0;
    }
    car.vx=clamp(car.vx,-maxV*.5,maxV);
    if(Math.abs(car.vx)>500&&!s._spAch){s._spAch=true;ach('speed')}
    car.x=clamp(car.x+car.vx*dt,80,this.world.w-80);
    car.tilt=clamp(car.vx/5200,-.05,.05);
    // 细节：按 H 鸣笛，附近平民受惊
    if(IN.keys.KeyH&&(s.hornT||0)<=.3){s.hornT=1;AU.beep(380,.18,'square',.22);
      for(const n of s.npcs){if(!n.ko&&!n.flee&&Math.abs(n.x-car.x)<200){n.flee=true;n.fleeT=rand(2,3.5);n.face=car.x<n.x?1:-1}}
    }
    if(s.hornT>0)s.hornT-=dt;
    // 玩家跟随车辆
    p.x=car.x;p.y=0;p.vy=0;p.onG=true;p.state='drive';p.ph+=dt;
    if(inx)p.face=inx>0?1:-1;else if(car.vx)p.face=car.vx>0?1:-1;
    // 尾气
    if(Math.abs(car.vx)>120&&Math.random()<.6){
      s.dust.push({x:car.x-p.face*(car.truck?46:34),y:-14,vx:-car.vx*.12+rand(-20,20),vy:-rand(6,26),life:.4,
        c:'rgba(150,160,150,1)',sz:rand(3,6)});
    }
    // 行人躲避：车冲过来时会自动往两边跳开，不再傻站着挨撞
    if(Math.abs(car.vx)>140){
      for(const n of s.npcs){
        if(n.ko||n.dodgeT>0)continue;
        const d=n.x-car.x,ad=Math.abs(d);
        if(ad<190&&Math.sign(d)===Math.sign(car.vx||1)){
          n.dodgeT=.65;n.dodgeDir=Math.sign(d)||1;
          n.x=clamp(n.x+n.dodgeDir*22,60,this.world.w-60);
          n.face=n.dodgeDir;n.ph=rand(0,9);
          if(ad<110&&!n.nearMiss){n.nearMiss=true;addParts(2);
            s.floats.push({x:n.x,y:-130,t:'擦身而过 +2',life:.8,c:'#8fd0ff'});AU.passby&&AU.passby()}
        }
      }
    }
    // 高速撞人：撞飞 + 升星
    if(Math.abs(car.vx)>170){
      for(const n of s.npcs){
        if(n.ko)continue;
        const hitR=car.truck?58:44;
        if(n.dodgeT>0&&Math.abs(n.x-car.x)>hitR*.8)continue;
        if(Math.abs(n.x-car.x)<hitR){
          n.ko=true;n.koT=7;
          const isG=n.t==='巡查';
          if(s.carHitCd<=0){s.wanted=Math.min(5,s.wanted+(isG?2:1));s.starsFlash=.6;s.evadeT=0;s.carHitCd=.45}
          s.floats=s.floats||[];
          s.floats.push({x:n.x,y:-130,t:isG?'撞飞条子!':'撞飞!',life:1.1,c:isG?'#ff4747':'#ffb347'});
          for(let i=0;i<14;i++)s.dust.push({x:n.x,y:-30,vx:Math.sign(car.vx)*rand(80,260),vy:rand(-200,-30),life:.55,c:'#c03028',sz:rand(2,4)});
          AU.punch&&AU.punch();G.setShake(9);
          car.vx*=.62;
        }
      }
      // 撞碎路边物体
      for(const pr of s.props){
        if(pr.broken)continue;
        if(Math.abs(pr.x-car.x)<(car.truck?60:48)){
          pr.broken=true;
          const gain=(pr.type==='trash'?5:3);
          addParts(gain);
          for(let i=0;i<12;i++)s.dust.push({x:pr.x,y:-20,vx:Math.sign(car.vx)*rand(60,200),vy:rand(-180,-10),life:.5,c:['#8a7a5a','#ffd77a','#6a6a5a'][irand(0,2)],sz:rand(2,4)});
          s.floats.push({x:pr.x,y:-120,t:'+$'+gain,life:.9,c:'#ffd24d'});
          AU.noise&&AU.noise(.16,.16,300);G.setShake(5);
          car.vx*=.85;
        }
      }
    }
  },
  /* ===== 警察系统（通缉 2 星起出警车；3 星起下车包抄 / 设路障） ===== */
  policeUpd(s,dt){
    const p=s.p;
    s.cops=s.cops||[];s.roadblocks=s.roadblocks||[];
    // 低于 3 星：支援小组与路障撤离
    if(s.wanted<3&&(s.cops.length||s.roadblocks.length)){s.cops=[];s.roadblocks=[]}
    // 目标警车数量：2星1辆、3星2辆、4星3辆、5星4辆
    const want=s.wanted>=2?Math.min(4,s.wanted-1):0;
    // 生成
    if(s.policeCars.length<want){
      const dir=Math.random()<.5?1:-1;
      const sx=clamp(p.x-dir*Math.max(520,W()*.75),40,this.world.w-40);
      s.policeCars.push({x:sx,dir:dir>0?1:-1,vx:0,lightT:0,stuck:0,smash:0,deployCd:1.0,deployed:false});
      AU.alert&&AU.alert();
      s.floats=s.floats||[];
      s.floats.push({x:sx,y:-150,t:'条子来了!',life:1.4,c:'#4aa3ff'});
    }
    // 通缉归零 → 警车撤离
    if(s.wanted<2&&s.policeCars.length){
      s.policeCars=s.policeCars.filter(c=>{c.vx+=(c.x>p.x?1:-1)*700*dt;c.x+=c.vx*dt;
        return c.x>60&&c.x<this.world.w-60});
      return;
    }
    // 通缉降级 → 多余警车撤走（离得最远的先撤）
    while(s.policeCars.length>want&&want>0){
      let mi=0,md=-1;
      s.policeCars.forEach((c,i)=>{const d=Math.abs(c.x-p.x);if(d>md){md=d;mi=i}});
      s.policeCars.splice(mi,1);
    }
    if(s.hitCd>0)s.hitCd-=dt;
    for(const c of s.policeCars){
      c.lightT+=dt;c.stuck=Math.max(0,c.stuck-dt);
      const dx=p.x-c.x,ad=Math.abs(dx);
      // 4 星以上警车更凶；徒步时仍压低速度避免瞬秒
      const chaseV=s.driving?(s.wanted>=4?545:470):300;
      if(c.stuck<=0){
        if(ad>34)c.vx+=Math.sign(dx)*900*dt;
        else c.vx*=.85;
        c.vx=clamp(c.vx,-chaseV,chaseV);
      }else{c.vx*=.9}
      c.x=clamp(c.x+c.vx*dt,40,this.world.w-40);
      c.dir=c.vx>4?1:c.vx<-4?-1:c.dir;
      // 追到 → 抓捕
      if(ad<58&&s.wanted>0&&s.bustedT<=0&&s.hitCd<=0){
        if(s.driving){
          // 驾驶中：被警车逼停，车受损/减速
          s.driving.vx*=.35;G.setShake(10);s.hitCd=1.1;
          s.floats.push({x:p.x,y:-150,t:'被警车撞到!',life:1,c:'#4aa3ff'});
          AU.punch&&AU.punch();
          if(s.driving.hp!=null){
            if(typeof VEHICLES!=='undefined')VEHICLES.damage(s,s.driving,22,'警车撞击');else s.driving.hp-=22;
            if(s.driving.hp<=0){this.exitCar(s);HUD.prompt('车辆报废 · 已被迫下车')}
          }
        }else{
          // 徒步：直接被按倒
          s.bustedT=1.8;s.bustedFx=1.2;this.bustedPenalty(s);
          AU.alert&&AU.alert();G.setShake(10);
        }
      }
    }
    // 3 星起：警车停下放人，步行包抄（星级越高武器越硬）
    if(s.wanted>=3&&!s.driving){
      for(const c of s.policeCars){
        c.deployCd=(c.deployCd==null?1:c.deployCd)-dt;
        if(!c.deployed&&c.deployCd<=0&&Math.abs(c.x-p.x)<170){
          c.deployed=true;c.stuck=2.4;
          const n=s.wanted>=4?2:1;
          for(let i=0;i<n;i++)s.cops.push({x:clamp(c.x+(i?44:-44),40,this.world.w-40),cd:rand(.7,1.5),face:0,seed:rand(0,6),muzzle:0,
            wp:s.wanted>=5?'smg':s.wanted>=4?'rifle':'pistol'});
          // 4 星起：另派一名警员从身后包抄
          if(s.wanted>=4&&Math.random()<.7){
            s.cops.push({x:clamp(p.x+(p.face>0?-1:1)*rand(220,320),40,this.world.w-40),cd:rand(.5,1.1),face:0,seed:rand(0,6),muzzle:0,
              wp:'rifle',flank:true});
            s.floats=s.floats||[];
            s.floats.push({x:p.x,y:-175,t:'有人从背后包抄!',life:1.2,c:'#ff8a5c'});
          }
          s.floats=s.floats||[];
          s.floats.push({x:c.x,y:-160,t:'条子下车包抄!',life:1.4,c:'#4aa3ff'});
          AU.door&&AU.door();AU.alert&&AU.alert();
        }
      }
    }
    // 3 星起：驾驶时前方设卡
    if(s.wanted>=3&&s.driving){
      s.rbT=(s.rbT==null?5:s.rbT)-dt;
      if(s.rbT<=0&&s.roadblocks.length<2){
        s.rbT=rand(6,9);
        const dir=Math.sign(s.driving.vx)||p.face||1;
        const rx=clamp(p.x+dir*Math.max(540,W()*.95),120,this.world.w-120);
        s.roadblocks.push({x:rx,hit:false,t:0});
        s.floats=s.floats||[];
        s.floats.push({x:p.x,y:-170,t:'前方有路障!',life:1.6,c:'#ffd24d'});
        AU.alert&&AU.alert();
      }
      for(const rb of s.roadblocks){
        rb.t+=dt;
        if(!rb.hit&&Math.abs(rb.x-p.x)<74&&Math.abs(s.driving.vx)>150){
          rb.hit=true;s.driving.vx*=.30;
          if(s.driving.hp==null)s.driving.hp=s.driving.mhp||100;
          if(typeof VEHICLES!=='undefined')VEHICLES.damage(s,s.driving,28,'撞上路障');else s.driving.hp-=28;
          G.setShake(12);AU.noise&&AU.noise(.3,.22,150);
          s.floats.push({x:p.x,y:-150,t:'撞上路障!',life:1,c:'#ff4747'});
          if(s.driving.hp<=0){this.exitCar(s);HUD.prompt('车辆报废 · 已被迫下车');return}
        }
      }
      s.roadblocks=s.roadblocks.filter(rb=>Math.abs(rb.x-p.x)<2200);
    }else if(s.roadblocks.length){s.roadblocks=[]}
    // 下车条子：逼近 + 开火
    for(const cop of s.cops){
      if(cop.dead)continue;
      const dx=p.x-cop.x,ad=Math.abs(dx);
      cop.face=dx>0?1:-1;
      cop.muzzle=Math.max(0,(cop.muzzle||0)-dt*7);
      if(ad>74&&s.bustedT<=0)cop.x+=Math.sign(dx)*(s.wanted>=4?132:108)*dt;
      cop.x=clamp(cop.x,40,this.world.w-40);
      cop.cd-=dt;
      if(cop.cd<=0&&ad<520&&s.bustedT<=0){
        // 不同星级配不同武器：手枪慢、步枪稳、冲锋枪快
        const wp=cop.wp||(s.wanted>=5?'smg':s.wanted>=4?'rifle':'pistol');
        const rate=wp==='smg'?rand(.55,.95):wp==='rifle'?rand(.75,1.2):rand(1.1,1.9);
        const hitP=wp==='smg'?.52:wp==='rifle'?.48:.38;
        const dmg=8+(wp==='smg'?6:wp==='rifle'?8:s.wanted*4);
        cop.cd=rate;
        cop.muzzle=1;AU.eshot&&AU.eshot();
        if(Math.random()<hitP){
          s.hitFlash=.35;s.painT=.6;G.setShake(6);AU.hit&&AU.hit();
          p.x=clamp(p.x+cop.face*26,50,this.world.w-50);
          s.floats=s.floats||[];
          s.floats.push({x:p.x,y:-140,t:'中弹!',life:.8,c:'#ff4747'});
          this.hurtPlayer(s,dmg);
          if(p.hp<=0)return;
          if(ad<64&&p.hp<22){s.bustedT=1.8;s.bustedFx=1.2;this.bustedPenalty(s);AU.alert&&AU.alert();return}
        }
      }
    }
    s.cops=s.cops.filter(c=>!c.dead);
    // 5 星：军方坦克进场
    if(s.wanted>=5){
      if(!s.tanks.length){
        const dir=Math.random()<.5?1:-1;
        s.tanks.push({x:clamp(p.x-dir*Math.max(700,W()*.9),80,this.world.w-80),dir,vx:0,cd:rand(2,3),muzzle:0,shell:null});
        s.floats.push({x:p.x,y:-190,t:'坦克进场了!!',life:2,c:'#ff4747'});AU.alert&&AU.alert();
      }
      for(const tk of s.tanks){
        const dx=p.x-tk.x,ad=Math.abs(dx);
        tk.face=dx>0?1:-1;tk.vx+=Math.sign(dx)*70*dt;tk.vx=clamp(tk.vx,-90,90);
        tk.x=clamp(tk.x+tk.vx*dt,60,this.world.w-60);
        tk.muzzle=Math.max(0,tk.muzzle-dt*4);
        tk.cd-=dt;
        if(tk.cd<=0&&ad<900){
          tk.cd=rand(3.4,4.6);tk.muzzle=1;AU.noise&&AU.noise(.35,.4,80);G.setShake(14);
          tk.shell={x:tk.x+tk.face*54,y:0,vx:tk.face*760,life:1.2};
        }
        if(tk.shell){
          const sh=tk.shell;sh.x+=sh.vx*dt;sh.life-=dt;
          if(Math.abs(sh.x-p.x)<40){
            tk.shell=null;this.hurtPlayer(s,30);
            for(let i=0;i<26;i++)s.dust.push({x:p.x,y:-rand(0,80),vx:rand(-260,260),vy:rand(-260,40),life:rand(.4,1.1),c:i%2?'#ff8a5c':'#ffd24d',sz:rand(2,6)});
            G.setShake(16);redFlash();
            s.floats.push({x:p.x,y:-170,t:'炮击!',life:1.2,c:'#ff4747'});
          }else if(sh.life<=0)tk.shell=null;
        }
      }
    }else if(s.tanks.length)s.tanks=[];
    // 4 星以上：直升机点射
    if(s.wanted>=4){
      s.heliCd=(s.heliCd==null?2.4:s.heliCd)-dt;
      if(s.heliCd<=0){
        s.heliCd=rand(2.2,3.6);
        if(Math.random()<.62){
          const lx=s.cam.x+W()/2+Math.sin(s.t*.65)*W()*.4;
          s.dust.push({x:lx,y:-rand(120,220),vx:0,vy:240,life:.34,c:'#ffe08a',sz:3});
          if(Math.random()<.5){this.hurtPlayer(s,6+s.wanted*2);
            s.floats.push({x:p.x,y:-160,t:'直升机扫射!',life:.9,c:'#ffd24d'})}
          AU.eshot&&AU.eshot();
        }
      }
    }
    // 警报声
    if(s.wanted>=2){
      s.sirenCd-=dt;
      if(s.sirenCd<=0){s.sirenCd=rand(.55,1.0);AU.beep&&AU.beep(s.wanted>=4?980:720,.12,'square',.06)}
    }
  },
  bustedPenalty(s){
    const p=s.p;
    const fine=Math.min(SV.d.parts||0,15+s.wanted*8);
    addParts(-fine);
    s.floats=s.floats||[];
    s.floats.push({x:p.x,y:-140,t:'被抓! -$'+fine,life:1.8,c:'#ff4747'});
    s.wanted=0;s.evadeT=0;s.starsFlash=.5;
    s.policeCars=[];s.cops=[];s.roadblocks=[];s.hitFlash=0;s.painT=0;
    this.startKO(s,'busted');
  },
  refreshMeet(s){
    s.meetables=[];
    const end=SV.d.ending;
    if(end==='A')return;
    s.meetables.push('jiakai');
    if(end!=='A')s.meetables.push('jiaxuan');
    s.meetables.push('xinbo');
  },
  interact(s){
    // 有对白时，第一次 E 先把话收起来，避免重复触发同一段对话
    if(DLG.shown()){DLG.hideAll();return}
    s.floats=s.floats||[];
    // 派活标记 / 拍照任务优先
    if(s.jobOffer&&Math.abs(s.p.x-s.jobOffer.x)<86){this.acceptJob(s);return}
    if(s.job&&s.job.type==='photo'&&Math.abs(s.p.x-s.job.target)<60){
      this.finishJob(s,true);return}
    // 抢车优先（GTA 风格：站在车边按 E 直接上车）
    // 可进入的门面（室内场景）优先，避免被门口停放的车抢走交互
    if(!s.driving){
      for(const b of s.blds){
        if(!b.enter)continue;
        if(Math.abs(s.p.x-(b.x+b.w/2))<64){this.enterBuilding(s,b);return}
      }
    }
    if(!s.driving){
      if(typeof VEHICLES!=='undefined'){if(VEHICLES.use(s))return}
      else for(const car of s.cars){
        if(Math.abs(s.p.x-car.x)<64){this.stealCar(s,car);return}
      }
    }
    // 兴趣点优先于路边杂物，避免按钮被杂物抢焦点
    for(const p of s.pois){
      if(Math.abs(s.p.x-p.x)<72){AU.beep(900,.06);p.fn();return}
    }
    // 环境互动物
    for(const pr of s.props){
      if(Math.abs(s.p.x-pr.x)>56)continue;
      if(pr.cd>0||pr.broken)continue;
      const p=s.p;
      if(pr.type==='trash'){
        pr.cd=8;pr.knocked=true;
        const gain=5+((Math.random()*16)|0);
        addParts(gain);
        AU.noise&&AU.noise(.18,.12,200);G.setShake(4);
        for(let i=0;i<10;i++)s.dust.push({x:pr.x,y:-10,vx:rand(-140,140),vy:rand(-160,20),life:.5,c:['#8a7a5a','#6a6a5a','#c9b06a'][irand(0,2)],sz:rand(2,4)});
        s.floats.push({x:pr.x,y:-110,t:'+$'+gain,life:1,c:'#ffd24d'});
      }else if(pr.type==='bench'){
        pr.sat=true;
        const gain=8;
        addParts(gain);
        s.floats.push({x:pr.x,y:-110,t:'坐下歇脚 +$'+gain,life:1.2,c:'#7fe08a'});
        AU.ui&&AU.ui();
      }else if(pr.type==='vendor'){
        if((SV.d.parts||0)<5){AU.empty&&AU.empty();s.floats.push({x:pr.x,y:-110,t:'钱不够 (需5)',life:1,c:'#ff4747'});return}
        SV.d.parts-=5;s.boostT=8;SV.save();
        AU.uiSelect&&AU.uiSelect();
        s.floats.push({x:pr.x,y:-110,t:'能量饮料! 冲刺强化 8s',life:1.4,c:'#8fd0ff'});
      }else if(pr.type==='lamp'){
        pr.broken=true;
        addParts(3);
        AU.noise&&AU.noise(.14,.18,1200);G.setShake(5);
        for(let i=0;i<16;i++)s.dust.push({x:pr.x,y:-70,vx:rand(-200,200),vy:rand(-220,40),life:.6,c:i%2?'#ffd77a':'#c9b06a',sz:rand(2,4)});
        s.floats.push({x:pr.x,y:-110,t:'路灯碎了 +$3',life:1,c:'#ffd77a'});
      }else if(pr.type==='hydrant'){
        pr.broken=true;
        const gain=4;addParts(gain);
        AU.noise&&AU.noise(.2,.3,180);G.setShake(4);
        for(let i=0;i<22;i++)s.dust.push({x:pr.x,y:-20,vx:rand(-180,180),vy:rand(-260,-40),life:.8,c:'#8fd0ff',sz:rand(2,4)});
        s.floats.push({x:pr.x,y:-110,t:'消防栓爆了 +$'+gain,life:1,c:'#8fd0ff'});
      }else if(pr.type==='box'){
        pr.broken=true;pr.cd=10;
        const gain=8+irand(0,14);addParts(gain);
        AU.noise&&AU.noise(.16,.14,260);G.setShake(3);
        s.floats.push({x:pr.x,y:-110,t:'翻出 $'+gain,life:1,c:'#ffd24d'});
      }else if(pr.type==='booth'){
        pr.cd=40;
        s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[];
        AU.beep&&AU.beep(660,.12);
        s.floats.push({x:pr.x,y:-110,t:'打通关系 · 通缉清零',life:1.4,c:'#7fe08a'});
      }else if(pr.type==='news'){
        pr.cd=18;const gain=6;addParts(gain);AU.ui&&AU.ui();
        s.floats.push({x:pr.x,y:-110,t:'买了份报纸 +'+gain,life:1.2,c:'#ffd24d'});
      }else if(pr.type==='hotdog'){
        pr.cd=20;
        if((SV.d.parts||0)<4){AU.empty&&AU.empty();return}
        SV.d.parts-=4;s.p.hp=Math.min(100,s.p.hp+24);HUD.hp(s.p.hp);SV.save();AU.ok&&AU.ok();
        s.floats.push({x:pr.x,y:-110,t:'热狗 · 生命 +24',life:1.2,c:'#7fe08a'});
      }else if(pr.type==='graffiti'){
        pr.cd=28;pr.sprayed=true;const gain=3;addParts(gain);AU.noise&&AU.noise(.12,.1,420);
        s.floats.push({x:pr.x,y:-110,t:'留下签名 +'+gain,life:1.2,c:'#c58bff'});
      }else if(pr.type==='atm'){
        pr.cd=60;const gain=10+irand(0,20);addParts(gain);SV.save();AU.coin&&AU.coin();
        s.floats.push({x:pr.x,y:-110,t:'ATM 取现 +'+gain,life:1.4,c:'#7fe08a'});
      }else if(pr.type==='meter'){
        pr.broken=true;addParts(2);AU.noise&&AU.noise(.1,.1,700);
        s.floats.push({x:pr.x,y:-110,t:'停车表 +2',life:1,c:'#ffd24d'});
      }else if(pr.type==='cart'){
        pr.broken=true;const gain=4;addParts(gain);G.setShake(3);
        for(let i=0;i<8;i++)s.dust.push({x:pr.x,y:-12,vx:rand(-160,160),vy:rand(-120,20),life:.5,c:'#8a94a6',sz:rand(2,4)});
        s.floats.push({x:pr.x,y:-110,t:'购物车 +'+gain,life:1,c:'#8fd0ff'});
      }else if(pr.type==='dog'){
        pr.cd=16;s.p.hp=Math.min(100,s.p.hp+6);HUD.hp(s.p.hp);
        AU.beep&&AU.beep(880,.08,'sine',.06);
        s.floats.push({x:pr.x,y:-110,t:'摸了摸狗 · 心情不错',life:1.4,c:'#7fe08a'});
      }else if(pr.type==='busker'){
        pr.cd=25;
        if((SV.d.parts||0)<5){AU.empty&&AU.empty();return}
        SV.d.parts-=5;SV.d.friend=Math.min(100,(SV.d.friend||0)+1);SV.save();AU.pick&&AU.pick();
        s.floats.push({x:pr.x,y:-110,t:'打赏街头艺人',life:1.2,c:'#c58bff'});
      }else if(pr.type==='chess'){
        pr.cd=30;const win=Math.random()<.5;const gain=win?10:3;addParts(gain);
        s.floats.push({x:pr.x,y:-110,t:win?'下棋赢了 +'+gain:'下棋输了 +'+gain,life:1.4,c:win?'#7fe08a':'#ffd24d'});
      }else if(pr.type==='mail'){
        pr.broken=true;const gain=5;addParts(gain);AU.noise&&AU.noise(.1,.1,300);
        s.floats.push({x:pr.x,y:-110,t:'翻邮筒 +'+gain,life:1,c:'#ffd24d'});
      }else if(pr.type==='cone'||pr.type==='tire'||pr.type==='pallet'){
        pr.broken=true;const gain=1+irand(0,3);addParts(gain);AU.noise&&AU.noise(.1,.1,180);
        s.floats.push({x:pr.x,y:-110,t:'+$'+gain,life:.9,c:'#ffd24d'});
      }
      return;
    }
    for(const n of s.npcs){
      if(Math.abs(s.p.x-n.x)<68){
        const pools={
          学生:[
            '这街区越来越邪门了。','听说了吗，地下保险库又被人踩点了。','霓虹街的私酒又断货了……','乌鸡最近扫得特别勤。','你是……修车行那位？',
            '昨晚上老仓库那边有动静，你听见没？','我跟你说，码头那几个最近老往篮球场凑。','限量威士忌？我连瓶盖都没摸着。',
            '听说修车行的人都不好惹……','这年头，欠债的比讨债的横。','警局分局今天又抓了一批人。','我昨晚看见乌鸡在天台打电话。',
            '杨嘉凯……不是早就埋了吗？','你说那块银怀表到底值几个钱？','别往老仓库后面去，晦气。','听说任为华最近在招人手。'
          ],
          老师:[
            '这条街的规矩，先交钱再说话。','别在我地盘上闹事。','你们几个，哪条道的？','今晚的货，别耽误。',
            '最近风声紧，晚上别露脸。','保险库的钥匙我收好了。','听说老仓库那事还没结？',
            '这些生瓜蛋子，胆子越来越大。','话别说太满，命只有一条。','记住，别相信任何人。'
          ],
          巡查:[
            '这里不许逗留。','身份证拿出来。','最近上头查得严，别撞枪口。','保险库附近不要乱转。',
            '前面封路，绕道。','乌鸡队长吩咐，今晚加强巡逻。','看见可疑人员立刻上报。','老仓库后面封了，别过去。'
          ]
        };
        const lines=pools[n.t]||pools['学生'];
        DLG.say(n.n,lines[irand(0,lines.length-1)],{name:n.n,dur:2200,color:n.c});return}
    }
    if(s.meet&&Math.abs(s.p.x-s.meet.x)<64){
      const m=s.meet;
      if(m.gone){DLG.say(SV.d.char,'（座位上没有人。他来不了了。）',{dur:2400});return}
      const awkward=SV.d.ending==='B';
      const good=SV.d.ending==='C';
      const act=m.activity||'drink';
      // 按活动类型生成剧本
      const scrByAct={
        drink:[
          {say:[m.id,'来了？这轮威士忌我请，别跟我客气。']},
          {say:[SV.d.char,'行。这顿算你的。']},
          {say:[m.id,'喝完要不要再搞一票大的？']}
        ],
        drive:[
          {say:[m.id,'车停门口了，你开还是我开？']},
          {say:[SV.d.char,'我开。你那车技，保险都不够赔。']},
          {say:[m.id,'少废话，上车！']}
        ],
        debt:[
          {say:[m.id,'欠债的人在哪？']},
          {say:[SV.d.char,'后街典当行。硬骨头，不好啃。']},
          {say:[m.id,'硬骨头？正好我牙痒。走！']}
        ],
        fight:[
          {say:[m.id,'谁动你了？带了几个？']},
          {say:[SV.d.char,'三四个，巷口堵我。']},
          {say:[m.id,'三四个？不够热身。跟我来。']}
        ],
        race:[
          {say:[m.id,'三圈定输赢，输的请喝酒。']},
          {say:[SV.d.char,'一言为定。别到时候哭。']},
          {say:[m.id,'发车！']}
        ],
        club:[
          {say:[m.id,'今晚不醉不归！']},
          {say:[SV.d.char,'行，但你别又喝到桌底下去。']},
          {say:[m.id,'哈！今晚谁先趴下谁孙子！']}
        ]
      };
      const scr=good?[
        {say:[m.id,'来了？这轮威士忌我请，别跟我客气。']},
        {say:[SV.d.char,'行。这顿算你的。']},
        {say:[m.id,'哈哈，喝完去飙一把？']}
      ]:awkward?[
        {say:[m.id,'……你来了。']},
        {say:[SV.d.char,'……嗯。']},
        {say:[m.id,'（气氛尴尬得能拧出水。）'],name:''},
        {say:[SV.d.char,'（或许我们不该见面。）'],name:''}
      ]:(scrByAct[act]||scrByAct.drink);
      if(awkward){SV.d.friend=Math.max(0,SV.d.friend-5);SV.save()}
      else{
        const gain={drink:4,drive:6,debt:8,fight:7,race:5,club:3}[act]||4;
        SV.d.friend=Math.min(100,SV.d.friend+gain);SV.save();
      }
      m.gone=true;
      G.mode=null;
      CUT.run(scr,c=>{this.draw(s);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(0,0,W(),H())},()=>{
        // 关系增强：好感度越高，好友越可能回礼/给好处
        const fr=SV.d.friend||0;
        if(!awkward&&fr>=30){
          if(fr>=80){const bonus=80+((Math.random()*120)|0);addParts(bonus);
            s.floats.push({x:s.p.x,y:-130,t:CH[m.id].name+'塞给你 $'+bonus,life:1.6,c:'#ffd98a'})}
          else if(fr>=60&&Math.random()<.5){const bonus=30+((Math.random()*50)|0);addParts(bonus);
            s.floats.push({x:s.p.x,y:-130,t:CH[m.id].name+'给了你 $'+bonus,life:1.6,c:'#ffd98a'})}
          else{s.boostT=Math.max(s.boostT,12);
            s.floats.push({x:s.p.x,y:-130,t:CH[m.id].name+'拍了拍你肩膀',life:1.4,c:'#7fe08a'})}
        }
        this.start(s.p.x);
      });
    }
  },
  /* ---------- 随机派活 / 任务系统 ---------- */
  dispatchJob(s){
    if(s.job||s.jobOffer||s.driving||s.inside)return;
    s.floats=s.floats||[];
    const def=JOBS[irand(0,JOBS.length-1)];
    const x=clamp(s.p.x+(Math.random()<.5?-1:1)*rand(480,900),160,this.world.w-160);
    s.jobOffer={def,x,t:45};
    HUD.prompt('⚑ 新活：<b>'+def.n+'</b> · '+def.desc+'（报酬 '+def.r+'）· 去标记点按 E 接活');
    AU.alert&&AU.alert();
    s.floats.push({x:s.p.x,y:-165,t:'新活：'+def.n,life:2,c:'#ffd24d'});
  },
  acceptJob(s){
    const o=s.jobOffer;if(!o)return;
    s.floats=s.floats||[];
    s.jobOffer=null;
    const job={def:o.def,type:o.def.type,t:rand(55,85),stage:0,done:false};
    s.job=job;AU.ok&&AU.ok();HUD.clearPrompt();
    if(job.type==='heist'){
      ROBBERY.start({type:['timing','morse','keypad','wires','dial','laser'][irand(0,5)],obj:'私活：撬开保险箱'},r=>{
        this.resume(s);this.finishJob(s,!!r.win);
      });
    }else if(job.type==='race'){
      RACE.start({obj:'地下竞速 · 跑到终点',goal:2200,speed:470,chase:true},r=>{
        this.resume(s);this.finishJob(s,!!r.win);
      });
    }else if(job.type==='chase'){
      CHASE.start({obj:'甩掉尾巴',pursuers:2,gap:280,char:SV.d.char},r=>{
        this.resume(s);this.finishJob(s,!!r.win);
      });
    }else if(job.type==='bounty'){
      const n=s.npcs.find(x=>!x.ko);
      if(n){n.jobTarget=true;n.n='悬赏目标';n.t='地头蛇';n.c='#ff4747';n.x=o.x;
        job.target=n;s.floats.push({x:n.x,y:-140,t:'目标就在这附近',life:2,c:'#ff4747'})}
      else this.finishJob(s,true);
    }else{
      job.target=o.x;
      s.floats.push({x:o.x,y:-120,t:job.type==='photo'?'拍照点':'送达点',life:2,c:'#8fd0ff'});
    }
  },
  finishJob(s,win){
    const job=s.job;if(!job)return;
    s.floats=s.floats||[];
    if(win){
      const r=job.def.r;addParts(r);SV.save();AU.ok&&AU.ok();
      s.floats.push({x:s.p.x,y:-170,t:'任务完成 +$'+r,life:2.2,c:'#7fe08a'});
      s.wanted=Math.max(0,s.wanted-1);
    }else{
      s.floats.push({x:s.p.x,y:-170,t:'任务失败',life:2,c:'#ff4747'});AU.fail&&AU.fail();
    }
    s.job=null;HUD.clearPrompt();
  },
  /* ---------- 死亡 / 被捕 演出与重生 ---------- */
  startKO(s,type){
    if(s.koSeq)return;
    s.koSeq={type,t:0};s.koT=0;s.driving=null;G.lastCaught=type==='busted';
    s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[];s.tanks=[];s.bustedT=0;s.koT=0;
    HUD.hide();redFlash();AU.heart&&AU.heart();
    G.setShake(12);
    for(let i=0;i<26;i++)s.dust.push({x:s.p.x,y:-rand(10,80),vx:rand(-220,220),vy:rand(-260,40),life:rand(.4,1),c:'#a01818',sz:rand(2,5)});
  },
  respawn(s,type){
    s.p.x=type==='busted'?1430:9360;
    s.p.y=0;s.p.vy=0;s.p.hp=100;s.p.stumble=0;s.fade=1;s.wipe='iris';
    s.koSeq=null;s.koT=0;s.inside=null;s.painT=0;s.hitFlash=0;
    G.slow=1;G.state='roam';
    if(!G.mode&&s._mode)G.mode=s._mode;
    HUD.show({hp:true,money:SV.d.parts||0});
    HUD.keys('漫游',[['A / D','移动'],['空格','跳跃'],['E','互动'],['F','揍人'],['P','手机'],['Esc','菜单']]);
    HUD.prompt(type==='busted'?'你在警局门口醒了过来':'你在医院门口醒了过来');
    setTimeout(()=>HUD.clearPrompt(),2600);
  },
  roamDeath(s){
    s.p.hp=0;this.startKO(s,'dead');
  },
  hurtPlayer(s,dmg){
    const p=s.p;if(s.koSeq)return;
    p.hp=Math.max(0,p.hp-dmg);s.hitFlash=.28;s.painT=.45;
    HUD.hp(p.hp/100*100);
    if(p.hp<=0)this.roamDeath(s);
  },
  upd(s,dt){
    s.t+=dt;if(s.fade>0)s.fade-=dt*1.4;
    // 昼夜时间推进
    s.time=(s.time+dt*s.timeSpeed)%24;
    SV.d.roamTime=s.time;
    HUD.clock(s.time);
    HUD.money(SV.d.parts||0);
    // 死亡 / 被捕演出：冻结世界，结束后在医院或警局门口醒来
    if(s.koSeq){
      s.koT+=dt;
      for(const d of s.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=180*dt;d.life-=dt}
      s.dust=s.dust.filter(d=>d.life>0);
      if(s.koT>3.1)this.respawn(s,s.koSeq.type);
      return;
    }
    if(s.inside){this.updInterior(s,dt);return}
    const p=s.p,gy=this.gy(),ax=IN.axis();
    // 随机派活与任务进度
    s.jobT-=dt;
    if(s.jobT<=0&&!s.job&&!s.jobOffer&&!s.evt){s.jobT=rand(26,44);this.dispatchJob(s)}
    if(s.jobOffer){
      s.jobOffer.t-=dt;
      if(s.jobOffer.t<=0){s.jobOffer=null;HUD.clearPrompt()}
    }
    if(s.job){
      const j=s.job;j.t-=dt;
      if(j.type==='bounty'){
        if(j.target&&(j.target.ko||j.target.jobCaught))this.finishJob(s,true);
      }else if(j.type==='courier'||j.type==='photo'){
        if(Math.abs(p.x-j.target)<42)this.finishJob(s,true);
      }else if(j.type==='operation'&&j.stage===0&&Math.abs(p.x-j.target)<54){
        this.operationPuzzle(s);return;
      }
      if(j.t<=0&&s.job)this.finishJob(s,false);
    }
    // 生命恢复（非战斗状态缓慢回血）
    if(!s.driving&&s.wanted===0&&p.hp<100){p.hp=Math.min(100,p.hp+dt*2.2);HUD.hp(p.hp)}
    if(s._pawnT>0)s._pawnT-=dt;
    if(s.hitFlash>0)s.hitFlash-=dt;
    if(s.painT>0)s.painT-=dt;
    // 物体冷却
    for(const pr of s.props)if(pr.cd>0)pr.cd-=dt;
    if(s.driving){
      // ===== 驾驶模式 =====
      this.driveUpd(s,dt,gy,ax);
    }else{
      // ===== 徒步模式 =====
      if(ax.x)p.face=ax.x>0?1:-1;
      const boost=s.boostT>0?1.5:1;
      const pain=s.painT>0?.62:1;
      if(p.stumble>0)p.stumble-=dt;
      p.x=clamp(p.x+ax.x*(IN.keys.ShiftLeft?380:255)*boost*pain*(p.stumble>0?.5:1)*dt,50,this.world.w-50);
      if(s.boostT>0)s.boostT-=dt;
      p.vy+=2400*dt;p.y+=p.vy*dt;
      const wasAir=!p.onG,fallV=p.vy;
      if(p.y>=0){p.y=0;p.vy=0;p.onG=true;p.jumps=0}
      if(wasAir&&p.onG){
        // 落地冲击：按下落速度给镜头震动，重落更砸
        if(fallV>520){G.setShake(Math.min(7,fallV/150));AU.thump&&AU.thump(90,70,.1,.3)}
        // 细节：雨天落地溅起水花
        const wet=s.rain.length>0;
        for(let i=0;i<8;i++)s.dust.push({x:p.x,y:p.y,vx:rand(-120,120),vy:wet?-rand(50,110):rand(-40,20),life:wet?.4:.32,c:wet?'#a8d4e8':'#b9c2b0',sz:wet?2.6:rand(2,4)});
        // 跳跃落地有几率摔倒
        if(Math.abs(ax.x)>0&&Math.random()<.07){p.stumble=.65;
          s.floats.push({x:p.x,y:-150,t:'摔了一跤!',life:1,c:'#ff8a5c'});G.setShake(4);AU.hit&&AU.hit()}
      }
      p.state=p.stumble>0?'hurt':(!p.onG?(p.vy<0?'jump':'fall'):(Math.abs(ax.x)>.1?'run':'idle'));
      p.ph+=dt*(Math.abs(ax.x)>.1?1.15:.5);
      if(p.onG&&Math.abs(ax.x)>.1&&Math.random()<.3){
        const wet=s.rain.length>0;
        s.dust.push({x:p.x-p.face*8,y:p.y,vx:-p.face*rand(20,70),vy:wet?-rand(40,90):-rand(10,40),life:wet?.4:.3,c:wet?'#a8d4e8':'#9fae94',sz:wet?2.4:2});
        // 细节：雨天留脚印水花，晴天留轻尘
        if(wet){s.decals=s.decals||[];s.decals.push({x:p.x,y:p.y,life:6,c:'rgba(120,150,170,.5)',sz:6});if(s.decals.length>60)s.decals.shift()}
      }
    }
    // NPC 行走
    let anyGuardSee=false;
    for(const n of s.npcs){
      // 被打晕的NPC躺在地上，计时结束后醒来
      if(n.ko){n.koT-=dt;if(n.koT<=0)n.ko=false;continue}
      // 躲避飞车：向侧面快速跳开
      if(n.dodgeT>0){
        n.dodgeT-=dt;n.x=clamp(n.x+n.dodgeDir*300*dt,60,this.world.w-60);
        n.moving=true;n.ph+=dt*2.2;n.face=n.dodgeDir;
        if(n.dodgeT<=0){n.nearMiss=false;n.moving=false}
        continue;
      }
      const dx=p.x-n.x,ad=Math.abs(dx);
      const isG=n.t==='巡查';
      // 细节：玩家快速冲向平民时，平民惊慌后退（非通缉）
      if(!isG&&s.wanted===0&&ad<90&&Math.abs(ax.x)>.6&&!n.flee){
        n.flee=true;n.fleeT=rand(2,4);n.face=dx>0?-1:1;
        s.floats=s.floats||[];s.floats.push({x:n.x,y:-110,t:'卧槽！',life:1.1,c:'#ff9d6c'});
      }
      // 通缉状态下巡查追捕玩家（驾驶时由警车接管）
      if(isG&&s.wanted>0&&s.bustedT<=0&&!s.driving){
        n.face=dx>0?1:-1;n.moving=true;n.ph+=dt*1.4;
        n.x+=Math.sign(dx)*150*dt;
        if(ad<42){ // 抓到 → 处罚
          s.bustedT=1.6;
          this.bustedPenalty(s);
          AU.alert&&AU.alert();G.setShake(8);
        }
        if(ad<460)anyGuardSee=true;
      }else{
        // 车主的惊慌逃离
        if(n.flee&&n.fleeT>0){n.fleeT-=dt;n.face=1;n.moving=true;n.ph+=dt*1.6;n.x+=210*dt}
        else{
          n.flee=false;
          n.wt-=dt;
          if(n.wt<=0){n.wt=rand(2.5,6);
            const anchor=n.homeX==null?n.x:n.homeX,range=n.homeRange||260;
            n.tx=clamp(anchor+rand(-range,range),120,this.world.w-120)}
          if(n.tx&&Math.abs(n.x-n.tx)>14){
            const d=Math.sign(n.tx-n.x);n.x+=d*72*dt;n.face=d;n.moving=true;n.ph+=dt*1.1;
          }else{n.moving=false;n.ph+=dt*.4}
        }
      }
      n.x=clamp(n.x,60,this.world.w-60);
      // 路过时自发闲聊（非通缉时）
      if(s.wanted===0&&!DLG.shown()){
        const near=ad<200;
        n.chCd=(n.chCd||rand(2,6))-dt;
        if(near&&n.chCd<=0){
          n.chCd=rand(7,14);
          const lines={学生:['妈的，又要交保护费……','今儿大排档吃啥？','修车行那帮人又来了。','听说限量威士忌又被抢了。','晚上去篮球场转转？'],
            老师:['这帮小崽子，一天天的。','明天记得把钱收齐。','最近这条街不太平。'],
            巡查:['盯紧点，别出岔子。','上头又来电话了。']}[n.t]||['嗯……'];
          DLG.say(n.n,lines[irand(0,lines.length-1)],{name:n.n,dur:1800,color:n.c});
        }
      }
    }
    // 警车系统（通缉 2 星起）
    this.policeUpd(s,dt);
    // 通缉：脱离所有巡查/警车视线8秒 → 降1星
    if(s.wanted>0){
      for(const c of s.policeCars)if(Math.abs(c.x-p.x)<620)anyGuardSee=true;
      for(const c of s.cops)if(!c.dead&&Math.abs(c.x-p.x)<620)anyGuardSee=true;
      s.evadeSeen=anyGuardSee;
      if(anyGuardSee)s.evadeT=0;else s.evadeT+=dt;
      if(s.evadeT>=8){s.wanted--;s.evadeT=0;s.starsFlash=.4;
        s.floats=s.floats||[];s.floats.push({x:p.x,y:-130,t:'甩掉了!',life:1,c:'#7fe08a'});
        ach('defense')}
    }else s.evadeSeen=false;
    if(s.starsFlash>0)s.starsFlash-=dt;
    if(s.bustedT>0)s.bustedT-=dt;
    if(s.bustedFx>0)s.bustedFx=Math.max(0,s.bustedFx-dt);
    // 漂浮文字
    if(s.floats){for(const f of s.floats){f.y-=40*dt;f.life-=dt}s.floats=s.floats.filter(f=>f.life>0)}
    for(const d of s.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=220*dt;d.life-=dt}
    s.dust=s.dust.filter(d=>d.life>0);
    // 地面贴纸（脚印/血迹）缓慢淡出
    if(s.decals){for(const d of s.decals)d.life-=dt;s.decals=s.decals.filter(d=>d.life>0)}
    // 随机事件
    if(s.evt){
      const e=s.evt;e.t-=dt;
      if(e.type==='delivery'){
        const tx=e.stage===0?e.pickup:e.drop;
        if(Math.abs(p.x-tx)<46){
          if(e.stage===0){e.stage=1;s.floats.push({x:p.x,y:-120,t:'已取件! 送往目标',life:1.2,c:'#8fd0ff'});AU.ok&&AU.ok()}
          else{const r=40+((e.t*2)|0);addParts(r);s.floats.push({x:p.x,y:-120,t:'送货完成 +$'+r,life:1.6,c:'#7fe08a'});s.evt=null;s.evtT=rand(22,40);AU.ok&&AU.ok()}
        }
      }else if(e.type==='thief'){
        e.x+=e.dir*260*dt;e.x=clamp(e.x,40,this.world.w-40);
        if(Math.abs(p.x-e.x)<44){const r=35+((e.t*2)|0);addParts(r);s.floats.push({x:p.x,y:-120,t:'抓住小偷! +$'+r,life:1.6,c:'#7fe08a'});s.evt=null;s.evtT=rand(22,40);AU.ok&&AU.ok()}
      }
      if(e.t<=0&&s.evt){s.floats.push({x:p.x,y:-120,t:e.type==='delivery'?'送货超时':'小偷跑了',life:1.2,c:'#ff4747'});s.evt=null;s.evtT=rand(22,40)}
    }else{
      s.evtT-=dt;
      if(s.evtT<=0&&!s.job&&!s.jobOffer){
        if(Math.random()<.5){
          const a=clamp(p.x+rand(-600,600),120,this.world.w-120);
          let b=clamp(a+rand(-800,800),120,this.world.w-120);
          s.evt={type:'delivery',pickup:a,drop:b,stage:0,t:38};
          HUD.prompt('⚑ 限时送货：先到 <b>取件点</b>，再送到 <b>目标点</b>（38s）');
        }else{
          const dir=p.x<this.world.w/2?1:-1;
          s.evt={type:'thief',x:clamp(p.x+dir*280,80,this.world.w-80),dir,t:26};
          HUD.prompt('⚑ 抓小偷！追上那个穿黑衣的家伙（26s）');
        }
        AU.alert&&AU.alert();
      }
    }
    // 往来车辆（在画面外生成，横穿街道）
    s.spawnT-=dt;
    if(s.spawnT<=0){
      s.spawnT=rand(2.2,5.5);
      const dir=Math.random()<.5?1:-1;
      const cols=['#7d8a96','#b03636','#3a5f8a','#2a343c','#c9b06a','#5a6a4a'];
      s.traffic.push({x:dir>0?s.cam.x-160:s.cam.x+W()+160,dir,v:rand(300,520),vMax:0,
        c:cols[irand(0,cols.length-1)],truck:Math.random()<.22,horn:false,brake:false});
      const nt=s.traffic[s.traffic.length-1];nt.vMax=nt.v;
    }
    for(const t of s.traffic){
      t.brake=false;
      // 车流会躲避玩家（驾驶或徒步）：减速 + 鸣笛
      if(s.driving){
        const ahead=Math.sign(t.x-s.p.x)===Math.sign(t.dir||1)&&Math.abs(t.x-s.p.x)<300;
        if(ahead){t.v=Math.max(120,t.v-260*dt);t.brake=true;if(!t.horn){t.horn=true;AU.horn&&AU.horn()}}
      }else if(Math.abs(t.x-s.p.x)<92){
        t.v=Math.max(140,t.v-220*dt);t.brake=true;
        if(!t.horn){t.horn=true;AU.horn&&AU.horn()}
      }
      // 松开刹车后缓慢回到原速
      if(!t.brake&&t.vMax)t.v=Math.min(t.vMax,t.v+70*dt);
      t.x+=t.dir*t.v*dt;
      if(!t.horn&&Math.abs(t.x-s.p.x)<220){t.horn=true;AU.horn&&AU.horn()}
    }
    s.traffic=s.traffic.filter(t=>t.x>s.cam.x-500&&t.x<s.cam.x+W()+500);
    // 雨丝（仅雨天）
    if(s.weather==='rain')for(const r of s.rain){
      r.y+=r.v*dt;r.x-=r.v*.18*dt;
      if(r.y>H()){r.y=-20;r.x=s.p.x+rand(-W(),W())}
    }
    // 萤火虫
    if(Math.random()<.3)s.fire.push({x:p.x+rand(-W(),W()),y:rand(H()*.25,H()*.7),life:rand(2,4),vy:rand(-18,-4),ph:rand(0,7)});
    for(const f of s.fire){f.y+=f.vy*dt;f.ph+=dt*3;f.life-=dt}
    s.fire=s.fire.filter(f=>f.life>0);
    // 镜头（驾驶时更远、更快、前瞻）
    const look=s.driving?clamp(s.driving.vx*.32,-W()*.3,W()*.3):s.p.face*W()*.055;
    s.cam.x=lerp(s.cam.x,clamp(p.x-W()*.42+look,0,Math.max(0,this.world.w-W())),s.driving?.16:.1);
    CINE.driveRoam(s,dt);
    // 提示
    let near=null;
    if(s.driving){near='下车'}
    else{
      if(!near)for(const b of s.blds){if(b.enter&&Math.abs(p.x-(b.x+b.w/2))<64){near='进入 '+b.n;break}}
      if(!near)for(const car of s.cars)if(Math.abs(p.x-car.x)<64){near='抢车';break}
      if(!near)for(const q of s.pois)if(Math.abs(p.x-q.x)<72)near=q.n;
      if(!near&&s.jobOffer&&Math.abs(p.x-s.jobOffer.x)<86)near='接活：'+s.jobOffer.def.n;
      if(!near&&s.job&&s.job.type==='photo'&&Math.abs(p.x-s.job.target)<60)near='拍照';
      if(!near)for(const pr of s.props){if(Math.abs(p.x-pr.x)<56&&pr.cd<=0&&!pr.broken){
        near={trash:'翻垃圾桶',bench:'坐长椅',vendor:'买饮料 ($5)',lamp:'砸路灯',hydrant:'砸消防栓',box:'翻木箱',booth:'打公用电话',
          news:'买报纸',hotdog:'买热狗 ($4)',graffiti:'涂鸦',atm:'ATM 取现',meter:'砸停车表',cart:'推购物车',
          dog:'摸狗',busker:'打赏艺人 ($5)',chess:'下棋',mail:'翻邮筒',cone:'踢路锥',tire:'踢轮胎',pallet:'翻托盘'}[pr.type];break}}
      if(!near&&s.meet&&Math.abs(p.x-s.meet.x)<64)near='和 '+CH[s.meet.id].name+' 聊聊';
      if(!near)for(const n of s.npcs)if(!n.ko&&Math.abs(p.x-n.x)<68)near='打招呼';
    }
    if(near&&this._near!==near){HUD.prompt(`按 <b>E</b> ${near}`);this._near=near}
    if(!near&&this._near){HUD.clearPrompt();this._near=null}
    // 街区切换
    let di=0;
    for(let i=0;i<this.world.districts.length;i++){const d=this.world.districts[i];if(p.x>=d.x0&&p.x<d.x1){di=i;break}}
    if(di!==s.distIdx){s.distIdx=di;s.distT=2.6;s.fade=Math.max(s.fade,.5);s.wipe='swipe'}
    if(s.distT>0)s.distT-=dt;
  },
  /* ===== 昼夜天空颜色：根据游戏内小时返回天空渐变色 ===== */
  skyPhase(t){
    const phases=[
      {h:0,top:'#050810',mid:'#0a1220',bot:'#0c1410'},
      {h:5,top:'#1a1a2e',mid:'#3d2c4e',bot:'#2a1f2a'},
      {h:6.5,top:'#e8917a',mid:'#f0b878',bot:'#c97a5a'},
      {h:8,top:'#7fb8e0',mid:'#a8d4ec',bot:'#d4e8f0'},
      {h:12,top:'#4a9fd4',mid:'#7fbde8',bot:'#b8dae8'},
      {h:17,top:'#3a7fc0',mid:'#7aa8d0',bot:'#c4d8e8'},
      {h:18.5,top:'#d97a4a',mid:'#e8a060',bot:'#8a4a3a'},
      {h:20,top:'#2a1a3a',mid:'#3d2a4e',bot:'#1a1420'},
      {h:22,top:'#0a1424',mid:'#12202a',bot:'#0c1410'},
      {h:24,top:'#050810',mid:'#0a1220',bot:'#0c1410'}
    ];
    for(let i=0;i<phases.length-1;i++){
      const a=phases[i],b=phases[i+1];
      if(t>=a.h&&t<=b.h){const f=(t-a.h)/(b.h-a.h);
        return {top:lerpColor(a.top,b.top,f),mid:lerpColor(a.mid,b.mid,f),bot:lerpColor(a.bot,b.bot,f)}}
    }
    return phases[0];
  },
  isNight(t){return t<6.5||t>19.5},
  draw(s){
    if(s.inside){this.drawInterior(s);return}
    const w=W(),h=H(),gy=this.gy(),cam=s.cam.x,Wd=this.world.w;
    // 昼夜天空
    const sp=this.skyPhase(s.time);
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,sp.top);sky.addColorStop(.5,sp.mid);sky.addColorStop(1,sp.bot);
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // 星星（仅夜晚）
    if(this.isNight(s.time)){
      for(let i=0;i<50;i++){
        const sx=(i*173%w),sy=(i*97%Math.floor(h*.4));
        const tw=.3+.5*Math.abs(Math.sin(s.t*.8+i));
        ctx.fillStyle=`rgba(255,255,255,${tw*.6})`;ctx.fillRect(sx,sy,1.6,1.6);
      }
      // 月亮
      const mg=ctx.createRadialGradient(w*.8,h*.16,10,w*.8,h*.16,90);
      mg.addColorStop(0,'rgba(240,238,215,.95)');mg.addColorStop(.35,'rgba(240,238,215,.5)');mg.addColorStop(1,'rgba(240,238,215,0)');
      ctx.fillStyle=mg;ctx.beginPath();ctx.arc(w*.8,h*.16,90,0,7);ctx.fill();
      ctx.fillStyle='#f2f0dc';ctx.beginPath();ctx.arc(w*.8,h*.16,26,0,7);ctx.fill();
      ctx.fillStyle='rgba(130,140,145,.12)';
      ctx.beginPath();ctx.arc(w*.8-8,h*.16-7,6,0,7);ctx.arc(w*.8+9,h*.16+8,4,0,7);ctx.arc(w*.8+7,h*.16-11,3,0,7);ctx.fill();
    }else{
      // 太阳（白天）
      const sunX=w*(0.2+(s.time-6.5)/13*.6),sunY=h*.14+Math.sin((s.time-6.5)/13*Math.PI)*-h*.04;
      const sg=ctx.createRadialGradient(sunX,sunY,10,sunX,sunY,110);
      sg.addColorStop(0,'rgba(255,240,180,.95)');sg.addColorStop(.3,'rgba(255,220,120,.4)');sg.addColorStop(1,'rgba(255,200,80,0)');
      ctx.fillStyle=sg;ctx.beginPath();ctx.arc(sunX,sunY,110,0,7);ctx.fill();
      ctx.fillStyle='#fff4c4';ctx.shadowColor='#ffd864';ctx.shadowBlur=40;
      ctx.beginPath();ctx.arc(sunX,sunY,30,0,7);ctx.fill();ctx.shadowBlur=0;
    }
    // 高空云带与薄雾：多层视差
    for(let layer=0;layer<3;layer++){
      const cy=h*(.12+layer*.09),drift=(s.t*(3+layer*2)-cam*(.025+layer*.018))%(w+420);
      const cg=ctx.createLinearGradient(0,cy-30,0,cy+45);
      const night=this.isNight(s.time);
      cg.addColorStop(0,'rgba(110,145,170,0)');cg.addColorStop(.5,`rgba(${night?'110,145,170':'200,215,230'},${night?.025+layer*.012:.05+layer*.02})`);cg.addColorStop(1,'rgba(110,145,170,0)');
      ctx.fillStyle=cg;
      for(let k=-1;k<3;k++){ctx.beginPath();ctx.ellipse(k*430+drift,cy+Math.sin(k+layer)*16,250-layer*35,28+layer*8,0,0,7);ctx.fill()}
    }
    // 远山（视差）
    ctx.fillStyle='#0c1518';ctx.beginPath();ctx.moveTo(-20,h*.46);
    for(let x=-20;x<w+40;x+=60){
      const ox=(x-cam*.12);
      ctx.lineTo(ox,h*.46-Math.abs(Math.sin(x*.013))*70-30);
    }
    ctx.lineTo(w+40,h*.46);ctx.lineTo(w+40,h*.6);ctx.lineTo(-20,h*.6);ctx.closePath();ctx.fill();
    // 远景楼（视差 .3）
    for(let i=0;i<24;i++){
      const bx=((i*260-cam*.3)%(w+400))-200;
      const bh=110+((i*83)%140);
      ctx.fillStyle='#0f1922';ctx.fillRect(bx,h*.5-bh,bh*.9,bh+h*.1);
      ctx.fillStyle='rgba(255,215,140,.14)';
      for(let r=0;r<5;r++)for(let c=0;c<3;c++)if((i+r+c)%3)ctx.fillRect(bx+12+c*26,h*.5-bh+16+r*26,12,13);
    }
    // 校墙（视差 .6）
    ctx.fillStyle='#111a15';ctx.fillRect(0,gy-120,w,120);
    ctx.strokeStyle='rgba(255,255,255,.03)';ctx.lineWidth=2;
    for(let x=(( -cam*.6)%60);x<w;x+=60){ctx.beginPath();ctx.moveTo(x,gy-120);ctx.lineTo(x,gy);ctx.stroke()}
    // 世界（驾驶时 C 键切换多个视角，自动导播按街区状态叠加运镜）
    let vzoom=s.driving?([1,1.12,.9,.84][s.view]||1):1;
    let vyoff=s.driving?([0,-10,0,h*.08][s.view]||0):0;
    let camW=cam,vtilt=0;
    if(s.cineFrame){
      const cf=s.cineFrame;vzoom=lerp(vzoom,cf.z,.22);vyoff+=cf.y*.22;vtilt=cf.tilt*.3;
      camW=clamp(cam+cf.x*.35,0,Math.max(0,Wd-w));
    }
    ctx.save();
    ctx.translate(w/2,h/2);ctx.rotate(vtilt);ctx.translate(-w/2,-h/2);
    ctx.translate(w/2,gy+vyoff);
    ctx.scale(vzoom,vzoom);
    ctx.translate(-w/2-camW,-gy);
    // 建筑门面
    for(const b of s.blds){
      if(b.x+b.w<cam-220||b.x>cam+w+220)continue;
      const by=gy-40-b.h;
      // 阴影
      ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(b.x+8,by+10,b.w,b.h);
      // 主体
      const bg=ctx.createLinearGradient(b.x,by,b.x,by+b.h);
      bg.addColorStop(0,shade(b.c,-.72));bg.addColorStop(.55,shade(b.c,-.8));bg.addColorStop(1,'#0c1010');
      ctx.fillStyle=bg;ctx.fillRect(b.x,by,b.w,b.h);
      // 轮廓
      ctx.strokeStyle=b.c+'55';ctx.lineWidth=2;ctx.strokeRect(b.x,by,b.w,b.h);
      // 外墙分缝、砖纹、立柱与老旧水渍
      ctx.strokeStyle='rgba(255,255,255,.035)';ctx.lineWidth=1;
      for(let yy=by+18;yy<gy-44;yy+=22){ctx.beginPath();ctx.moveTo(b.x+2,yy);ctx.lineTo(b.x+b.w-2,yy);ctx.stroke()}
      for(let xx=b.x+46;xx<b.x+b.w;xx+=64){ctx.beginPath();ctx.moveTo(xx,by+4);ctx.lineTo(xx,gy-42);ctx.stroke()}
      ctx.fillStyle='rgba(255,255,255,.035)';ctx.fillRect(b.x+8,by,b.w*.12,b.h);
      const stain=ctx.createLinearGradient(b.x,by,b.x,by+b.h*.6);
      stain.addColorStop(0,'rgba(0,0,0,.18)');stain.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=stain;ctx.fillRect(b.x+b.w*.78,by,18,b.h*.6);
      // 屋顶水箱、天线与空调外机
      ctx.fillStyle='#1a2228';ctx.fillRect(b.x+b.w*.72,by-34,42,22);
      ctx.strokeStyle='rgba(160,180,190,.25)';ctx.strokeRect(b.x+b.w*.72,by-34,42,22);
      ctx.beginPath();ctx.moveTo(b.x+b.w*.22,by-14);ctx.lineTo(b.x+b.w*.22,by-55);ctx.moveTo(b.x+b.w*.22-15,by-42);ctx.lineTo(b.x+b.w*.22+15,by-42);ctx.stroke();
      // 窗户（夜晚更多亮窗）
      const cols=Math.floor(b.w/64),rows=Math.floor(b.h/70);
      const night=this.isNight(s.time);
      const litThresh=night?2:0; // 夜晚 40% 窗亮，白天几乎不亮
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const wx=b.x+22+c*64,wy=by+24+r*70;
        const lit=((r*7+c*3+Math.floor(b.x))%5)<litThresh;
        ctx.fillStyle=lit?'rgba(255,208,120,.65)':night?'rgba(60,80,100,.18)':'rgba(150,180,210,.22)';
        ctx.fillRect(wx,wy,34,40);
        ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=1;ctx.strokeRect(wx,wy,34,40);
        ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(wx+16,wy,2,40);ctx.fillRect(wx,wy+19,34,2);
        if((r+c)%4===0){ctx.fillStyle='rgba(220,230,230,.12)';ctx.fillRect(wx+3,wy+3,4,34)}
        if(lit){ctx.fillStyle='rgba(255,208,120,.1)';ctx.fillRect(wx-6,wy-6,46,52)}
        if((r*3+c+Math.floor(b.x))%5===1){
          ctx.fillStyle='#293137';ctx.fillRect(wx+40,wy+22,17,12);
          ctx.strokeStyle='rgba(255,255,255,.12)';ctx.strokeRect(wx+40,wy+22,17,12);
          ctx.beginPath();ctx.arc(wx+48.5,wy+28,4,0,7);ctx.stroke();
        }
      }
      // 屋顶
      ctx.fillStyle=shade(b.c,-.9);ctx.fillRect(b.x-10,by-14,b.w+20,16);
      // 招牌
      const sw=Math.min(b.w-30,260),sx=b.x+(b.w-sw)/2,sy=by-64;
      ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(sx,sy,sw,44);
      ctx.strokeStyle=b.c;ctx.lineWidth=2;ctx.strokeRect(sx,sy,sw,44);
      ctx.fillStyle=b.c;ctx.font='900 19px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.shadowColor=b.c;ctx.shadowBlur=14;
      ctx.fillText(b.n,sx+sw/2,sy+22);ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,.3)';ctx.font='700 9px sans-serif';
      ctx.fillText(b.sub,sx+sw/2,sy+36);
      // 门
      const dx0=b.x+b.w/2-40,dy0=gy-40-110;
      ctx.fillStyle=b.enter?'rgba(24,20,10,.92)':'rgba(0,0,0,.7)';
      ctx.fillRect(dx0,dy0,80,110);
      ctx.strokeStyle=b.c+'66';ctx.lineWidth=2;ctx.strokeRect(dx0,dy0,80,110);
      if(b.enter){
        // 可进入提示：门缝暖光 + 呼吸描边
        const pulse=.5+.5*Math.sin(s.t*3.2+b.x*.01);
        const dg=ctx.createLinearGradient(dx0,dy0+20,dx0+80,gy-40);
        dg.addColorStop(0,`rgba(255,217,138,${.10+pulse*.10})`);dg.addColorStop(1,'rgba(255,217,138,0)');
        ctx.fillStyle=dg;ctx.fillRect(dx0+6,dy0+6,68,100);
        ctx.strokeStyle=`rgba(255,217,138,${.25+pulse*.35})`;ctx.lineWidth=2;
        ctx.strokeRect(dx0-3,dy0-3,86,116);
        ctx.fillStyle='rgba(255,217,138,.85)';ctx.font='800 10px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText('E 进入',b.x+b.w/2,gy-22);
      }
    }
    // 路灯
    for(let lx=200;lx<Wd;lx+=260){
      if(lx<cam-160||lx>cam+w+160)continue;
      ctx.fillStyle='#20282c';ctx.fillRect(lx,gy-160,6,160);
      ctx.fillStyle='#2a343a';ctx.fillRect(lx-16,gy-166,38,6);
      const lg=ctx.createRadialGradient(lx+3,gy-160,2,lx+3,gy-160,110);
      lg.addColorStop(0,'rgba(255,220,150,.3)');lg.addColorStop(1,'rgba(255,220,150,0)');
      ctx.fillStyle=lg;ctx.beginPath();ctx.arc(lx+3,gy-160,110,0,7);ctx.fill();
      ctx.fillStyle='#ffe6a8';ctx.beginPath();ctx.arc(lx+3,gy-160,5,0,7);ctx.fill();
    }
    // 行道树
    for(let tx=590;tx<Wd;tx+=540){
      if(tx<cam-180||tx>cam+w+180)continue;
      ctx.fillStyle='#2a2018';ctx.fillRect(tx-5,gy-150,10,150);
      ctx.fillStyle='#1c3324';
      for(let k=0;k<4;k++){
        ctx.beginPath();ctx.arc(tx+Math.sin(s.t*.4+tx*.01+k)*4,gy-160-k*26,34-k*5,0,7);ctx.fill();
      }
      ctx.fillStyle='rgba(120,180,120,.10)';ctx.beginPath();ctx.arc(tx-8,gy-196,24,0,7);ctx.fill();
    }
    // 地面：人行道 + 沥青路
    const rdTop=gy+26;
    ctx.fillStyle='#2a352c';ctx.fillRect(0,gy,Wd,rdTop-gy);
    ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(0,gy,Wd,3);
    ctx.fillStyle='#3c4a3f';ctx.fillRect(0,rdTop-8,Wd,8);
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,rdTop,Wd,3);
    const asph=ctx.createLinearGradient(0,rdTop,0,h);
    asph.addColorStop(0,'#1b2224');asph.addColorStop(1,'#0b0f10');
    ctx.fillStyle=asph;ctx.fillRect(0,rdTop,Wd,h-rdTop);
    // 人行道地砖
    ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=1;
    for(let x=0;x<Wd;x+=70){ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x,rdTop-8);ctx.stroke()}
    // 车道虚线（近大远小）
    for(let x=-200;x<Wd+400;x+=180){
      ctx.fillStyle='rgba(235,225,180,.13)';
      ctx.beginPath();ctx.moveTo(x,h*.93);ctx.lineTo(x+40,h*.93);ctx.lineTo(x+150,h);ctx.lineTo(x+90,h);ctx.closePath();ctx.fill();
    }
    // 车道边线
    ctx.fillStyle='rgba(235,225,180,.09)';ctx.fillRect(0,h*.86,Wd,3);
    // 细节：雨天地面反光（湿沥青镜面感）
    if(s.rain.length>0){
      const wetG=ctx.createLinearGradient(0,rdTop,0,h);
      wetG.addColorStop(0,'rgba(120,160,200,0)');wetG.addColorStop(.6,'rgba(100,140,180,.10)');wetG.addColorStop(1,'rgba(140,180,220,.16)');
      ctx.fillStyle=wetG;ctx.fillRect(0,rdTop,Wd,h-rdTop);
      // 路灯/霓虹在湿地面的条状反光
      for(const b of s.blds){if(b.x<cam-200||b.x>cam+w+200)continue;
        if(b.kind==='bar'||b.kind==='club'||b.kind==='mart'){
          ctx.fillStyle='rgba(255,180,90,.12)';ctx.fillRect(b.x+b.w*.3,rdTop+20,b.w*.3,h*.12)}}
    }
    // 细节：地面贴纸（脚印、血迹），雨天更明显
    if(s.decals&&s.decals.length){
      for(const d of s.decals){
        ctx.fillStyle=d.c;ctx.globalAlpha=Math.min(.6,d.life/6);
        ctx.beginPath();ctx.ellipse(d.x,gy+40+(d.y||0)*.1,d.sz,d.sz*.5,0,0,7);ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    // 草坪/花坛
    for(let fx=120;fx<Wd;fx+=130){
      if(fx<cam-100||fx>cam+w+100)continue;
      const fi=Math.floor(fx/130);
      ctx.fillStyle='#1b2a1e';ctx.fillRect(fx,gy-14,60,14);
      const vc=['#ff7fb1','#4aa3ff','#7fe08a','#c58bff','#ffb347'];
      for(let k=0;k<3;k++){
        ctx.fillStyle=vc[(fi+k)%5];ctx.globalAlpha=.6;
        ctx.beginPath();ctx.arc(fx+12+k*18,gy-18-Math.sin(s.t*1.5+fi+k)*2,4,0,7);ctx.fill();
        ctx.globalAlpha=1;
      }
    }
    // 湿地反光（路灯与招牌倒影）
    for(let lx=200;lx<Wd;lx+=260){
      if(lx<cam-160||lx>cam+w+160)continue;
      const rg=ctx.createLinearGradient(0,gy,0,h*.92);
      rg.addColorStop(0,'rgba(255,220,150,.10)');rg.addColorStop(1,'rgba(255,220,150,0)');
      ctx.fillStyle=rg;ctx.fillRect(lx-16,gy,32,h*.92-gy);
    }
    for(const b of s.blds){
      if(b.x+b.w<cam-220||b.x>cam+w+220)continue;
      const rg=ctx.createLinearGradient(0,gy,0,h*.85);
      rg.addColorStop(0,b.c+'22');rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg;ctx.fillRect(b.x+b.w*.16,gy,b.w*.68,h*.85-gy);
    }
    // 人行横道
    for(let cx=720;cx<Wd;cx+=1000){
      if(cx<cam-120||cx>cam+w+120)continue;
      for(let i=0;i<7;i++){
        ctx.fillStyle='rgba(230,235,225,.10)';
        ctx.fillRect(cx+i*26,gy+64,16,42);
      }
    }
    // 公交站台
    {
      const bx=1430;
      ctx.fillStyle='#1a232a';ctx.fillRect(bx,gy-122,150,8);
      ctx.fillStyle='rgba(120,180,220,.16)';ctx.fillRect(bx+6,gy-114,138,86);
      ctx.strokeStyle='#2e3a44';ctx.lineWidth=3;ctx.strokeRect(bx+6,gy-114,138,86);
      ctx.fillStyle='#2e3a44';ctx.fillRect(bx+10,gy-32,4,32);ctx.fillRect(bx+146,gy-32,4,32);
      ctx.fillStyle='#7fe08a';ctx.font='800 11px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('圣洛公交 · 夜班',bx+75,gy-96);
    }
    // 垃圾桶 / 电线杆
    for(let i=0;i<10;i++){
      const tx=380+i*320;
      ctx.fillStyle='#26302a';ctx.fillRect(tx,gy-34,20,34);
      ctx.fillStyle='#33413a';ctx.fillRect(tx-2,gy-38,24,6);
    }
    // 路边停放车辆（含玩家驾驶中的车）
    for(const c of s.cars){
      if(c.x<s.cam.x-160||c.x>s.cam.x+w+160)continue;
      const moving=Math.abs(c.vx||0)>8;
      const cy=gy-20;
      // 细节：车头灯 — 行驶时常亮；夜间静止的车（含玩家车）也亮
      const night=this.isNight(s.time);
      if(moving||(night&&c===s.driving)){
        const dir=Math.sign(c.vx)||c.face||1;
        const hx=c.x+dir*(c.truck?56:40);
        const lg=ctx.createLinearGradient(hx,cy,hx+dir*220,cy);
        const bright=night?.42:.30;
        lg.addColorStop(0,`rgba(255,240,190,${bright})`);lg.addColorStop(1,'rgba(255,240,190,0)');
        ctx.fillStyle=lg;ctx.beginPath();
        ctx.moveTo(hx,cy-10);ctx.lineTo(hx+dir*230,cy-48);
        ctx.lineTo(hx+dir*230,cy+50);ctx.lineTo(hx,cy+10);ctx.closePath();ctx.fill();
        // 灯泡点
        ctx.fillStyle=night?'rgba(255,250,210,.95)':'rgba(255,240,190,.6)';
        ctx.beginPath();ctx.arc(hx,cy-3,2.4,0,7);ctx.fill();
      }
      RACE.car(c.x,cy,c.c,c.angry,c.truck,moving?c.tilt:c.tilt||-.012);
      // 玩家坐在车里：车窗外露个头
      if(c===s.driving){
        const pc=CH[SV.d.char];
        ctx.fillStyle=pc.c2||'#1a1a1a';
        ctx.beginPath();ctx.arc(c.x+(c.truck?-24:2),cy-16,9,0,7);ctx.fill();
        ctx.fillStyle='#f0d8b8';
        ctx.beginPath();ctx.arc(c.x+(c.truck?-24:2),cy-14,7,0,7);ctx.fill();
        ctx.fillStyle='#2a2018';
        ctx.beginPath();ctx.arc(c.x+(c.truck?-24:2),cy-18,7,Math.PI,Math.PI*2);ctx.fill();
      }
    }
    // 警车（红蓝警灯）
    for(const c of s.policeCars){
      if(c.x<s.cam.x-180||c.x>s.cam.x+w+180)continue;
      const cy=gy-20,flash=Math.sin(c.lightT*14);
      const dir=Math.sign(c.vx)||c.dir||1;
      // 车灯光束
      const hx=c.x+dir*52;
      const lg=ctx.createLinearGradient(hx,cy,hx+dir*240,cy);
      lg.addColorStop(0,'rgba(220,240,255,.32)');lg.addColorStop(1,'rgba(220,240,255,0)');
      ctx.fillStyle=lg;ctx.beginPath();
      ctx.moveTo(hx,cy-10);ctx.lineTo(hx+dir*250,cy-50);ctx.lineTo(hx+dir*250,cy+52);ctx.lineTo(hx,cy+10);ctx.closePath();ctx.fill();
      // 车身（黑白警车配色）
      RACE.car(c.x,cy,'#15181c',true,false,Math.sign(c.vx||1)*.008);
      ctx.fillStyle='#e8eef2';ctx.fillRect(c.x-26,cy-13,52,9);
      ctx.fillStyle='#15181c';ctx.fillRect(c.x-26,cy-4,52,8);
      // 警灯条
      ctx.fillStyle=flash>0?'#ff2b2b':'#3a1010';ctx.fillRect(c.x-16,cy-20,13,5);
      ctx.fillStyle=flash<=0?'#2b7bff':'#0c1a3a';ctx.fillRect(c.x+3,cy-20,13,5);
      // 光晕
      if(flash>0){const g=ctx.createRadialGradient(c.x-10,cy-18,2,c.x-10,cy-18,44);
        g.addColorStop(0,'rgba(255,60,60,.5)');g.addColorStop(1,'rgba(255,60,60,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x-10,cy-18,44,0,7);ctx.fill()}
      else{const g=ctx.createRadialGradient(c.x+10,cy-18,2,c.x+10,cy-18,44);
        g.addColorStop(0,'rgba(60,130,255,.5)');g.addColorStop(1,'rgba(60,130,255,0)');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(c.x+10,cy-18,44,0,7);ctx.fill()}
      // 警徽标识
      ctx.fillStyle='#ffd24d';ctx.font='900 9px sans-serif';ctx.textAlign='center';
      ctx.fillText('POLICE',c.x,cy+2);
    }
    // 军方坦克（5 星）
    for(const tk of s.tanks){
      if(tk.x<cam-220||tk.x>cam+w+220)continue;
      const ty=gy-2,dir=tk.face||1;
      ctx.fillStyle='#2c3424';ctx.fillRect(tk.x-62,ty-30,124,30);
      ctx.fillStyle='#1a2018';ctx.fillRect(tk.x-62,ty-10,124,12);
      ctx.fillStyle='#3a4430';ctx.fillRect(tk.x-34,ty-46,68,18);
      ctx.fillStyle='#2a3224';ctx.beginPath();ctx.arc(tk.x,ty-46,20,Math.PI,0);ctx.fill();
      ctx.fillStyle='#4a5440';ctx.fillRect(tk.x+dir*16,ty-58,dir*58,8);
      ctx.fillStyle='#1a1e16';
      ctx.beginPath();ctx.arc(tk.x-46,ty-4,7,0,7);ctx.arc(tk.x-20,ty-4,7,0,7);ctx.arc(tk.x+20,ty-4,7,0,7);ctx.arc(tk.x+46,ty-4,7,0,7);ctx.fill();
      ctx.fillStyle='#ff4747';ctx.font='900 10px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('ARMY',tk.x,ty-74);
      if(tk.muzzle>0){const mx=tk.x+dir*72,my=ty-54;
        const mg=ctx.createRadialGradient(mx,my,2,mx,my,28);
        mg.addColorStop(0,'rgba(255,240,180,.95)');mg.addColorStop(1,'rgba(255,120,40,0)');
        ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mx,my,28,0,7);ctx.fill()}
      if(tk.shell){ctx.fillStyle='#ffd24d';ctx.beginPath();ctx.arc(tk.shell.x,ty-30,5,0,7);ctx.fill();
        ctx.strokeStyle='rgba(255,180,60,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tk.shell.x,ty-30);ctx.lineTo(tk.shell.x-Math.sign(tk.shell.vx)*40,ty-30);ctx.stroke()}
    }
    // 下车包抄的条子
    for(const cop of s.cops){
      if(cop.x<cam-120||cop.x>cam+w+120)continue;
      if(cop.dead){
        ctx.save();ctx.translate(cop.x,gy-8);ctx.rotate((cop.face||1)*1.4);
        drawSide(0,0,{c:'#22314d',c2:'#0f1522',h:94,face:1,st:'dead',ph:0,seed:cop.seed||1});
        ctx.restore();
        continue;
      }
      drawSide(cop.x,gy,{c:'#22314d',c2:'#0f1522',h:96,face:cop.face||1,st:'idle',ph:s.t*2.2,seed:cop.seed||1});
      // 警帽
      ctx.fillStyle='#0f1522';ctx.beginPath();ctx.arc(cop.x+(cop.face||1)*2,gy-88,8,Math.PI,Math.PI*2);ctx.fill();
      ctx.fillStyle='#ffd24d';ctx.font='900 9px sans-serif';ctx.textAlign='center';
      ctx.fillText('COP',cop.x,gy-106);
      if(cop.muzzle>0){
        const mx=cop.x+(cop.face||1)*18,my=gy-58;
        const mg=ctx.createRadialGradient(mx,my,1,mx,my,22);
        mg.addColorStop(0,'rgba(255,240,180,.95)');mg.addColorStop(1,'rgba(255,180,60,0)');
        ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mx,my,22,0,7);ctx.fill();
      }
    }
    // 路障
    for(const rb of s.roadblocks){
      if(rb.x<cam-160||rb.x>cam+w+160)continue;
      ctx.save();ctx.translate(rb.x,gy);
      // 支腿
      ctx.fillStyle='#20242a';ctx.fillRect(-56,-6,10,6);ctx.fillRect(46,-6,10,6);
      // 挡板
      ctx.fillStyle='#1a1c20';ctx.fillRect(-60,-44,120,34);
      for(let i=0;i<6;i++){
        ctx.fillStyle=rb.hit?'#4a3a1a':(i%2?'#ffd24d':'#1a1c20');
        ctx.fillRect(-60+i*20,-42,20,10);
      }
      ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='900 9px sans-serif';ctx.textAlign='center';
      ctx.fillText('POLICE LINE',0,-18);
      // 警示灯
      const bl=Math.sin(s.t*12+rb.x)>0;
      ctx.fillStyle=bl?'#ff2b2b':'#2b7bff';
      ctx.beginPath();ctx.arc(-50,-50,4,0,7);ctx.fill();
      ctx.beginPath();ctx.arc(50,-50,4,0,7);ctx.fill();
      const rg=ctx.createRadialGradient(-50,-50,2,-50,-50,28);
      rg.addColorStop(0,bl?'rgba(255,60,60,.45)':'rgba(60,130,255,.45)');rg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=rg;ctx.beginPath();ctx.arc(-50,-50,28,0,7);ctx.fill();
      ctx.restore();
    }
    // 往来车流
    for(const t of s.traffic){
      if(t.x<s.cam.x-200||t.x>s.cam.x+w+200)continue;
      const ty=gy-20,hx=t.x+t.dir*58;
      const lg=ctx.createLinearGradient(hx,ty-12,hx+t.dir*190,ty+30);
      lg.addColorStop(0,'rgba(255,240,190,.22)');lg.addColorStop(1,'rgba(255,240,190,0)');
      ctx.fillStyle=lg;ctx.beginPath();
      ctx.moveTo(hx,ty-12);ctx.lineTo(hx+t.dir*190,ty-44);ctx.lineTo(hx+t.dir*190,ty+58);ctx.lineTo(hx,ty+8);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(255,210,120,.06)';ctx.fillRect(hx-t.dir*20,gy,t.dir*130,26);
      RACE.car(t.x,ty,shade(t.c,-.28),false,t.truck,0);
      // 刹车灯：减速时车尾红光亮起并在湿地面拖出反光
      if(t.brake){
        const bx=t.x-t.dir*54,by=ty-6;
        ctx.fillStyle='rgba(255,60,50,.85)';
        ctx.beginPath();ctx.arc(bx,by,3,0,7);ctx.fill();
        const brg=ctx.createRadialGradient(bx,by,2,bx,by,42);
        brg.addColorStop(0,'rgba(255,60,50,.35)');brg.addColorStop(1,'rgba(255,60,50,0)');
        ctx.fillStyle=brg;ctx.beginPath();ctx.arc(bx,by,42,0,7);ctx.fill();
        ctx.fillStyle='rgba(255,70,55,.10)';ctx.fillRect(bx-30,gy,t.dir*70,22);
      }
    }
    // 长椅（约见点）
    const benchX=1980;
    ctx.fillStyle='#3a2a1c';ctx.fillRect(benchX-70,gy-36,140,10);
    ctx.fillStyle='#2a1e14';ctx.fillRect(benchX-64,gy-26,8,26);ctx.fillRect(benchX+56,gy-26,8,26);
    ctx.fillStyle='#4a3624';ctx.fillRect(benchX-70,gy-58,140,8);
    // POI 图标
    for(const q of s.pois){
      const bob=Math.sin(s.t*2.6+q.x*.01)*5;
      const d=Math.abs(s.p.x-q.x);
      ctx.globalAlpha=d<72?1:.55;
      ctx.fillStyle=q.c;ctx.font='900 28px sans-serif';ctx.textAlign='center';
      ctx.shadowColor=q.c;ctx.shadowBlur=18;
      ctx.fillText(q.ic,q.x,gy-96+bob);ctx.shadowBlur=0;
      ctx.font='800 12px "PingFang SC",sans-serif';ctx.fillStyle='#fff';
      ctx.fillText(q.n,q.x,gy-72+bob);
      if(d<72){
        ctx.strokeStyle=q.c+'aa';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(q.x,gy-6,26+Math.sin(s.t*4)*3,0,7);ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    // 约见对象
    if(s.meet){
      const m=s.meet;
      if(m.gone){ctx.fillStyle='rgba(255,255,255,.25)';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('（空座位）',m.x,gy-46)}
      else{const mc=CH[m.id];
        drawSide(m.x,gy,{c:mc.c,c2:mc.c2,h:88,face:s.p.x>m.x?1:-1,st:'idle',seed:4.1,
          band:m.id==='jiaxuan'?'#c03030':null});
        ctx.fillStyle=mc.c;ctx.font='900 13px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText(mc.name,m.x,gy-104);
      }
    }
    // 环境互动物
    for(const pr of s.props){
      const x=pr.x;
      if(pr.type==='trash'){
        ctx.save();ctx.translate(x,gy);
        if(pr.knocked)ctx.rotate(pr.x<s.p.x?1.2:-1.2);
        ctx.fillStyle='#4a6a4a';ctx.fillRect(-10,-44,20,44);
        ctx.fillStyle='#3a5a3a';ctx.fillRect(-12,-48,24,6);
        ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(-10,-44,20,4);
        ctx.restore();
      }else if(pr.type==='bench'){
        ctx.fillStyle='#6b5a3a';ctx.fillRect(x-34,gy-30,68,8);
        ctx.fillStyle='#5a4a2a';ctx.fillRect(x-30,gy-22,4,22);ctx.fillRect(x+26,gy-22,4,22);
        ctx.fillStyle='#7a6a4a';ctx.fillRect(x-34,gy-46,68,5);
      }else if(pr.type==='vendor'){
        ctx.fillStyle='#2a3a5a';ctx.fillRect(x-16,gy-78,32,78);
        ctx.fillStyle='#4aa3ff';ctx.fillRect(x-12,gy-72,24,36);
        ctx.fillStyle='#fff';ctx.font='9px sans-serif';ctx.textAlign='center';ctx.fillText('DRINK',x,gy-50);
        ctx.fillStyle='#1a2a4a';ctx.fillRect(x-10,gy-30,20,14);
      }else if(pr.type==='lamp'){
        ctx.fillStyle='#3a3a3a';ctx.fillRect(x-2,gy-96,4,96);
        ctx.fillStyle=pr.broken?'#555':'#ffe08a';
        ctx.beginPath();ctx.arc(x,gy-98,7,0,7);ctx.fill();
        if(!pr.broken){const gl=ctx.createRadialGradient(x,gy-98,2,x,gy-98,60);
          gl.addColorStop(0,'rgba(255,224,138,.4)');gl.addColorStop(1,'rgba(255,224,138,0)');
          ctx.fillStyle=gl;ctx.beginPath();ctx.arc(x,gy-98,60,0,7);ctx.fill()}
      }else if(pr.type==='hydrant'){
        ctx.fillStyle=pr.broken?'#7a2a2a':'#b03636';
        ctx.fillRect(x-8,gy-34,16,34);
        ctx.fillRect(x-13,gy-28,26,6);
        ctx.fillStyle='#8a2a2a';ctx.beginPath();ctx.arc(x,gy-38,7,0,7);ctx.fill();
        if(pr.broken){
          ctx.strokeStyle='rgba(143,208,255,.65)';ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(x+6,gy-30);ctx.quadraticCurveTo(x+26,gy-46,x+38,gy-6);ctx.stroke();
        }
      }else if(pr.type==='box'){
        ctx.fillStyle=pr.broken?'#3a2f20':'#5a4630';
        ctx.fillRect(x-24,gy-34,48,34);
        ctx.strokeStyle='#2e2418';ctx.lineWidth=2;ctx.strokeRect(x-24,gy-34,48,34);
        ctx.beginPath();ctx.moveTo(x-24,gy-24);ctx.lineTo(x+24,gy-24);ctx.stroke();
        if(!pr.broken){ctx.fillStyle='#8a7048';ctx.fillRect(x-3,gy-34,6,34)}
      }else if(pr.type==='booth'){
        ctx.fillStyle='rgba(24,44,70,.9)';ctx.fillRect(x-18,gy-96,36,96);
        ctx.strokeStyle='#4aa3ff';ctx.lineWidth=2;ctx.strokeRect(x-18,gy-96,36,96);
        ctx.fillStyle='rgba(143,208,255,.22)';ctx.fillRect(x-13,gy-90,26,74);
        ctx.fillStyle='#e8eef2';ctx.fillRect(x-6,gy-72,12,20);
        ctx.fillStyle='#4aa3ff';ctx.font='8px sans-serif';ctx.textAlign='center';ctx.fillText('TEL',x,gy-56);
        ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.arc(x,gy-100,4,0,7);ctx.fill();
      }else if(pr.type==='news'){
        ctx.fillStyle='#3a4a5a';ctx.fillRect(x-22,gy-52,44,52);
        ctx.fillStyle=pr.broken?'#222':'#e8e0d0';ctx.fillRect(x-18,gy-48,36,24);
        ctx.fillStyle='#2a3038';ctx.fillRect(x-16,gy-44,32,4);ctx.fillRect(x-16,gy-36,24,3);
        ctx.fillStyle='#c9b06a';ctx.fillRect(x-22,gy-58,44,8);
      }else if(pr.type==='hotdog'){
        ctx.fillStyle='#8a3a2a';ctx.fillRect(x-26,gy-46,52,34);
        ctx.fillStyle='#e8e0c8';ctx.fillRect(x-22,gy-42,44,8);
        ctx.fillStyle='#ffd24d';ctx.beginPath();ctx.arc(x-8,gy-50,6,0,7);ctx.fill();
        ctx.fillStyle='#3a3a3a';ctx.beginPath();ctx.arc(x+8,gy-18,7,0,7);ctx.fill();
        ctx.fillStyle='#d8c478';ctx.font='9px sans-serif';ctx.textAlign='center';ctx.fillText('HOT',x,gy-26);
      }else if(pr.type==='graffiti'){
        ctx.fillStyle='#2a2a2e';ctx.fillRect(x-44,gy-78,88,78);
        const gc=pr.sprayed?'#c58bff':'#4aa3ff';
        ctx.strokeStyle=gc;ctx.lineWidth=3;ctx.beginPath();
        ctx.moveTo(x-26,gy-58);ctx.bezierCurveTo(x-10,gy-76,x+10,gy-40,x+26,gy-60);ctx.stroke();
        ctx.fillStyle=gc;ctx.font='900 12px sans-serif';ctx.textAlign='center';ctx.fillText('SL',x,gy-28);
      }else if(pr.type==='atm'){
        ctx.fillStyle='#2a3a4a';ctx.fillRect(x-20,gy-88,40,88);
        ctx.fillStyle='#8fd0ff';ctx.fillRect(x-14,gy-78,28,20);
        ctx.fillStyle='#0a1218';ctx.fillRect(x-12,gy-52,24,12);
        ctx.fillStyle='#7fe08a';ctx.font='8px sans-serif';ctx.textAlign='center';ctx.fillText('ATM',x,gy-62);
      }else if(pr.type==='meter'){
        ctx.fillStyle='#4a4a4a';ctx.fillRect(x-3,gy-56,6,56);
        ctx.fillStyle=pr.broken?'#333':'#c9b06a';ctx.fillRect(x-8,gy-66,16,12);
      }else if(pr.type==='cart'){
        ctx.fillStyle='#8a94a6';ctx.fillRect(x-18,gy-30,36,20);
        ctx.strokeStyle='#5a6470';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(x-18,gy-30);ctx.lineTo(x-24,gy-52);ctx.stroke();
        ctx.beginPath();ctx.arc(x-12,gy-6,5,0,7);ctx.arc(x+12,gy-6,5,0,7);ctx.stroke();
      }else if(pr.type==='dog'){
        const bob=Math.sin(s.t*3+pr.x)*2;
        ctx.fillStyle='#8a6a4a';ctx.beginPath();ctx.ellipse(x,gy-18+bob,16,10,0,0,7);ctx.fill();
        ctx.fillStyle='#7a5a3a';ctx.beginPath();ctx.arc(x+14,gy-26+bob,8,0,7);ctx.fill();
        ctx.fillStyle='#2a1a0a';ctx.beginPath();ctx.arc(x+17,gy-28+bob,1.5,0,7);ctx.fill();
        ctx.strokeStyle='#8a6a4a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-14,gy-18+bob);ctx.lineTo(x-22,gy-30+bob);ctx.stroke();
      }else if(pr.type==='busker'){
        ctx.fillStyle='#3a2a4a';ctx.fillRect(x-18,gy-30,36,30);
        ctx.fillStyle='#c58bff';ctx.fillRect(x-16,gy-26,32,6);
        ctx.fillStyle='#e8e0d0';ctx.beginPath();ctx.arc(x-24,gy-38,6,0,7);ctx.fill();
        ctx.fillStyle='#8a6a4a';ctx.fillRect(x-26,gy-32,4,26);ctx.fillRect(x-22,gy-32,4,26);
        if(pr.cd<=0){ctx.fillStyle='#ffd24d';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText('♪',x-34+Math.sin(s.t*4)*6,gy-58)}
      }else if(pr.type==='chess'){
        ctx.fillStyle='#5a4a3a';ctx.fillRect(x-30,gy-30,60,8);
        ctx.fillStyle='#3a2a1a';ctx.fillRect(x-26,gy-22,4,22);ctx.fillRect(x+22,gy-22,4,22);
        ctx.fillStyle='#ddd';ctx.fillRect(x-22,gy-34,6,6);ctx.fillRect(x+8,gy-34,6,6);
        ctx.fillStyle='#222';ctx.fillRect(x-10,gy-34,6,6);ctx.fillRect(x+16,gy-34,6,6);
      }else if(pr.type==='mail'){
        ctx.fillStyle=pr.broken?'#2a3a6a':'#3a4a8a';ctx.fillRect(x-14,gy-70,28,70);
        ctx.fillStyle='#2a3a6a';ctx.fillRect(x-18,gy-76,36,8);
        ctx.fillStyle='#d8c478';ctx.fillRect(x-6,gy-58,12,4);
      }else if(pr.type==='cone'){
        ctx.fillStyle='#ff6a2a';ctx.beginPath();ctx.moveTo(x,gy-36);ctx.lineTo(x-14,gy);ctx.lineTo(x+14,gy);ctx.closePath();ctx.fill();
        ctx.fillStyle='#fff';ctx.fillRect(x-9,gy-18,18,5);
      }else if(pr.type==='tire'){
        ctx.strokeStyle='#222';ctx.lineWidth=9;ctx.beginPath();ctx.arc(x,gy-18,15,0,7);ctx.stroke();
        ctx.strokeStyle='#444';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,gy-18,15,0,7);ctx.stroke();
      }else if(pr.type==='pallet'){
        ctx.fillStyle='#5a4630';ctx.fillRect(x-26,gy-20,52,8);
        ctx.fillRect(x-22,gy-30,44,6);ctx.fillRect(x-18,gy-40,36,6);
      }
    }
    // NPC
    for(const n of s.npcs){
      if(n.x<cam-120||n.x>cam+w+120)continue;
      if(n.ko){
        // 被打晕：倒地 + 转圈星星
        ctx.save();ctx.translate(n.x,gy-8);ctx.rotate(n.face*1.4);
        drawSide(0,0,{c:n.c,c2:shade(n.c,-.35),h:92,face:1,st:'dead',ph:0,seed:n.seed});
        ctx.restore();
        ctx.fillStyle='#ffd24d';ctx.font='16px sans-serif';ctx.textAlign='center';
        ctx.fillText('★',n.x+Math.sin(s.t*8)*10,gy-70);
      }else{
        drawSide(n.x,gy,{c:n.c,c2:shade(n.c,-.35),h:92,face:n.face,st:n.moving?'run':'idle',ph:n.ph,seed:n.seed});
        // 雨天：路人撑伞
        if(s.rain.length>0){
          const uy=gy-104,uc=['#2f4a6a','#5a3a4a','#3a5a4a','#4a4a5a'][(n.seed||0)%4|0];
          ctx.strokeStyle='#2a2f36';ctx.lineWidth=2;
          ctx.beginPath();ctx.moveTo(n.x,uy+10);ctx.lineTo(n.x,uy-2);ctx.stroke();
          ctx.fillStyle=uc;
          ctx.beginPath();ctx.arc(n.x,uy-2,22,Math.PI,0);ctx.closePath();ctx.fill();
          ctx.fillStyle='rgba(255,255,255,.12)';
          ctx.beginPath();ctx.arc(n.x,uy-2,22,Math.PI*1.15,Math.PI*1.55);ctx.lineTo(n.x,uy-2);ctx.closePath();ctx.fill();
        }
        // 巡查在通缉时显示愤怒标记
        if(n.t==='巡查'&&s.wanted>0){
          ctx.fillStyle='#ff4747';ctx.font='900 18px sans-serif';ctx.textAlign='center';
          ctx.fillText('!',n.x,gy-108);
        }
      }
      const showName=n.named?Math.abs(n.x-s.p.x)<190:Math.abs(n.x-s.p.x)<54;
      if(showName){
        ctx.fillStyle=n.named?'#ffd98a':'#fff';ctx.font=(n.named?'900 12px':'11px')+' "PingFang SC",sans-serif';ctx.textAlign='center';
        if(n.named){ctx.shadowColor=n.c;ctx.shadowBlur=8}
        ctx.fillText(n.n,n.x,gy-100);ctx.shadowBlur=0;
      }
    }
    // 玩家（驾驶时由车窗外露头替代）
    const pc=CH[SV.d.char];
    if(!s.driving){
      drawSide(s.p.x,gy+s.p.y,{c:pc.c,c2:pc.c2,char:SV.d.char,h:100,face:s.p.face,st:s.p.state,ph:s.p.ph,seed:2.6,
        band:SV.d.char==='jiaxuan'?'#c03030':null});
      // 角色光晕
      const pg=ctx.createRadialGradient(s.p.x,gy-50,10,s.p.x,gy-50,90);
      pg.addColorStop(0,pc.c+'26');pg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=pg;ctx.beginPath();ctx.arc(s.p.x,gy-50,90,0,7);ctx.fill();
      ctx.fillStyle=pc.c;ctx.font='900 12px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(pc.name,s.p.x,gy-118);
    }
    // 尘土
    for(const d of s.dust){ctx.globalAlpha=clamp(d.life*2.4,0,1);ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(d.x,gy+d.y,d.sz,0,7);ctx.fill()}
    ctx.globalAlpha=1;
    // 漂浮文字
    if(s.floats){for(const f of s.floats){
      ctx.globalAlpha=clamp(f.life*1.4,0,1);
      ctx.fillStyle=f.c||'#fff';ctx.font='900 16px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(f.t,f.x,gy+f.y);
    }ctx.globalAlpha=1}
    // 随机事件标记
    if(s.evt){
      const e=s.evt;
      const beacon=(x,col,label)=>{
        const bob=Math.sin(s.t*5)*6;
        ctx.fillStyle=col;ctx.globalAlpha=.25;
        ctx.beginPath();ctx.arc(x,gy-30,34,0,7);ctx.fill();ctx.globalAlpha=1;
        ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.lineDashOffset=-s.t*20;
        ctx.beginPath();ctx.arc(x,gy-30,34,0,7);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle=col;ctx.font='900 12px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText(label,x,gy-70+bob);
      };
      if(e.type==='delivery'){
        if(e.stage===0)beacon(e.pickup,'#8fd0ff','取件');
        beacon(e.drop,'#7fe08a',e.stage===0?'目标':'送达');
      }else if(e.type==='thief'){
        // 小偷
        ctx.save();ctx.translate(e.x,gy);ctx.scale(e.dir,1);
        drawSide(0,0,{c:'#222',c2:'#111',h:90,face:1,st:'run',ph:s.t*14,seed:9});
        ctx.restore();
        ctx.fillStyle='#ff4747';ctx.font='900 13px sans-serif';ctx.textAlign='center';
        ctx.fillText('小 偷',e.x,gy-108);
      }
    }
    // 派活 / 任务标记
    if(s.jobOffer){
      const x=s.jobOffer.x,bob=Math.sin(s.t*5)*7;
      ctx.strokeStyle='#ffd24d';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.lineDashOffset=-s.t*24;
      ctx.beginPath();ctx.arc(x,gy-34,36,0,7);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='rgba(255,210,77,.22)';ctx.beginPath();ctx.arc(x,gy-34,36,0,7);ctx.fill();
      ctx.fillStyle='#ffd24d';ctx.font='900 13px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('⚑ '+s.jobOffer.def.n,x,gy-82+bob);
      ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='700 10px "PingFang SC",sans-serif';
      ctx.fillText(s.jobOffer.t.toFixed(0)+'s',x,gy-100+bob);
    }
    if(s.job){
      const j=s.job;
      if(j.type==='courier'||j.type==='photo'||j.type==='operation'){
        const x=j.target,op=j.type==='operation';
        ctx.fillStyle=op?'rgba(255,138,92,.22)':'rgba(127,224,138,.2)';ctx.beginPath();ctx.arc(x,gy-30,op?42:30,0,7);ctx.fill();
        ctx.strokeStyle=op?'#ff8a5c':'#7fe08a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,gy-30,op?42:30,0,7);ctx.stroke();
        ctx.fillStyle=op?'#ff8a5c':'#7fe08a';ctx.font='900 12px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText(op?'行动入口':(j.type==='photo'?'拍照':'送达'),x,gy-72);
      }else if(j.type==='bounty'&&j.target&&!j.target.ko){
        ctx.fillStyle='#ff4747';ctx.font='900 18px sans-serif';ctx.textAlign='center';
        ctx.fillText('!',j.target.x,gy-118);
        ctx.strokeStyle='#ff4747';ctx.lineWidth=2;ctx.beginPath();ctx.arc(j.target.x,gy-80,30,0,7);ctx.stroke();
      }
    }
    // 萤火虫
    for(const f of s.fire){
      ctx.globalAlpha=clamp(Math.sin(f.ph)*.5+.5,0,.9)*clamp(f.life,0,1);
      ctx.fillStyle='#cfe8a0';ctx.beginPath();ctx.arc(f.x,f.y,2.4,0,7);ctx.fill();
      ctx.fillStyle='rgba(207,232,160,.12)';ctx.beginPath();ctx.arc(f.x,f.y,11,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;
    ctx.restore();
    // 屏幕外目标指示箭头：任务/随机事件/派活/约见方向与距离
    let objX=null;
    if(s.job){
      if(s.job.type==='bounty'){if(s.job.target&&!s.job.target.ko)objX=s.job.target.x}
      else if(typeof s.job.target==='number')objX=s.job.target;
    }else if(s.evt){
      objX=s.evt.type==='delivery'?(s.evt.stage===0?s.evt.pickup:s.evt.drop):s.evt.x;
    }else if(s.jobOffer)objX=s.jobOffer.x;
    else if(s.meet&&!s.meet.gone)objX=s.meet.x;
    if(objX!=null&&!s.driving){
      const sx=objX-s.cam.x;
      if(sx<0||sx>w){
        const dir=sx<0?-1:1, ax=dir<0?46:w-46, ay=h*.52+Math.sin(s.t*3)*5;
        ctx.save();ctx.translate(ax,ay);ctx.scale(dir,1);
        ctx.fillStyle='rgba(0,0,0,.55)';
        ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-24,-17);ctx.lineTo(-24,17);ctx.closePath();ctx.fill();
        ctx.fillStyle='#ffd24d';
        ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(-26,-14);ctx.lineTo(-26,14);ctx.closePath();ctx.fill();
        ctx.restore();
        ctx.fillStyle='rgba(255,210,77,.88)';ctx.font='800 11px "PingFang SC",sans-serif';
        ctx.textAlign=dir<0?'left':'right';
        ctx.fillText(Math.round(Math.abs(objX-s.p.x)/10)+' m',ax+dir*10,ay-22);
      }
    }
    // 低血量红色边缘警示
    if(!s.driving&&s.p.hp<45){
      const a=(1-s.p.hp/45)*.42*(.72+.28*Math.sin(s.t*4.2));
      const hv=ctx.createRadialGradient(w/2,h/2,h*.24,w/2,h/2,h*.8);
      hv.addColorStop(0,'rgba(120,0,0,0)');hv.addColorStop(1,`rgba(140,10,10,${a})`);
      ctx.fillStyle=hv;ctx.fillRect(0,0,w,h);
    }
    // 通缉状态：左右红蓝闪烁边缘
    if(s.wanted>0){
      const a=(.05+s.wanted*.012)*(.7+.3*Math.sin(s.t*5));
      const lg=ctx.createLinearGradient(0,0,w*.2,0);
      lg.addColorStop(0,`rgba(255,40,40,${a})`);lg.addColorStop(1,'rgba(255,40,40,0)');
      ctx.fillStyle=lg;ctx.fillRect(0,0,w*.2,h);
      const rg2=ctx.createLinearGradient(w,0,w*.8,0);
      rg2.addColorStop(0,`rgba(50,110,255,${a*1.15})`);rg2.addColorStop(1,'rgba(50,110,255,0)');
      ctx.fillStyle=rg2;ctx.fillRect(w*.8,0,w*.2,h);
    }
    if(s.wanted>=4){
      const lx=w*.5+Math.sin(s.t*.65)*w*.40;
      const lg=ctx.createLinearGradient(lx,0,lx,h*.8);
      lg.addColorStop(0,'rgba(190,225,255,.16)');lg.addColorStop(.7,'rgba(190,225,255,.05)');lg.addColorStop(1,'rgba(190,225,255,0)');
      ctx.save();ctx.globalCompositeOperation='lighter';
      ctx.fillStyle=lg;ctx.beginPath();
      ctx.moveTo(w*.5-30,0);ctx.lineTo(w*.5+30,0);ctx.lineTo(lx+140,h*.82);ctx.lineTo(lx-140,h*.82);ctx.closePath();ctx.fill();
      ctx.restore();
    }
    // 近景飘纸、低空雾带与路面水光（屏幕空间前景层）
    for(let i=0;i<16;i++){
      const px=((i*233+s.t*(18+i%4)*4)%(w+120))-60,py=h*.55+((i*67)%Math.max(80,h*.35));
      ctx.save();ctx.translate(px,py+Math.sin(s.t*1.7+i)*14);ctx.rotate(Math.sin(s.t*1.3+i)*.5);
      ctx.fillStyle=`rgba(210,215,200,${.025+(i%3)*.012})`;ctx.fillRect(-4,-2,8,4);ctx.restore();
    }
    const groundMist=ctx.createLinearGradient(0,h*.68,0,h);
    groundMist.addColorStop(0,'rgba(120,155,165,0)');groundMist.addColorStop(.65,'rgba(120,155,165,.035)');groundMist.addColorStop(1,'rgba(120,155,165,0)');
    ctx.fillStyle=groundMist;ctx.fillRect(0,h*.68,w,h*.32);
    // 雨丝（仅雨天绘制）
    if(s.weather==='rain'){ctx.strokeStyle='rgba(178,204,226,.17)';ctx.lineWidth=1;ctx.beginPath();
    for(const r of s.rain){
      const sx=r.x-s.cam.x;
      if(sx<-30||sx>w+30)continue;
      ctx.moveTo(sx,r.y);ctx.lineTo(sx-r.l*.2,r.y+r.l);
    }
    ctx.stroke();}
    // 顶部状态条
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,w,44);
    ctx.fillStyle='#d8c478';ctx.font='800 14px "PingFang SC",sans-serif';ctx.textAlign='left';
    ctx.fillText(`漫游模式 · ${pc.name}`,20,28);
    // 街区名（进入新区时淡入淡出）
    if(s.distT>0){
      const d=this.world.districts[s.distIdx]||this.world.districts[0];
      const a=clamp(s.distT>2.1?(2.6-s.distT)/.5:Math.min(1,s.distT/.6),0,1);
      ctx.globalAlpha=a;
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(20,52,Math.max(150,d.n.length*22+52),38);
      ctx.fillStyle='rgba(216,196,120,.9)';ctx.fillRect(20,52,4,38);
      ctx.fillStyle='#f0e6c8';ctx.font='800 17px "PingFang SC",sans-serif';ctx.textAlign='left';
      ctx.fillText(d.n,34,78);
      ctx.fillStyle='rgba(255,255,255,.35)';ctx.font='700 9px sans-serif';
      ctx.fillText(d.sub,34+Math.max(0,d.n.length*17)+16,78);
      ctx.globalAlpha=1;
    }
    if(s.boostT>0){
      ctx.fillStyle='#8fd0ff';ctx.font='800 13px "PingFang SC",sans-serif';ctx.textAlign='left';
      ctx.fillText('⚡ 冲刺强化 '+s.boostT.toFixed(1)+'s',160,28);
    }
    // 漫游中的关卡导引：显示阶段、方向与距离，目标不在屏幕内也能继续推进
    if(s.job&&s.job.type==='operation'){
      const j=s.job,dx=j.target-s.p.x,right=dx>0;
      ctx.fillStyle='rgba(0,0,0,.68)';ctx.beginPath();ctx.roundRect(w/2-190,46,380,42,5);ctx.fill();
      ctx.fillStyle='#ff8a5c';ctx.fillRect(w/2-190,46,4,42);
      ctx.fillStyle='#f4e7d2';ctx.font='800 13px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(j.def.n+' · 阶段 1/4  抵达行动点',w/2,64);
      ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='700 11px sans-serif';
      ctx.fillText((right?'→ ':'← ')+Math.round(Math.abs(dx)/10)+' m · 靠近后自动进入解密',w/2,80);
    }
    // 驾驶速度表
    if(s.driving){
      const spec=s.driving.spec||(s.driving.truck?{maxV:340,hp:100,n:'货车'}:{maxV:450,hp:100,n:'轿车'}),mhp=s.driving.mhp||spec.hp||100;
      const spd=Math.abs(s.driving.vx),pct=clamp(spd/spec.maxV,0,1);
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,h-34,190,24);
      ctx.fillStyle='#1a2024';ctx.fillRect(92,h-28,88,10);
      ctx.fillStyle=pct>.85?'#ff4747':pct>.6?'#ffb347':'#7fe08a';
      ctx.fillRect(92,h-28,88*pct,10);
      ctx.fillStyle='#e8eef2';ctx.font='800 13px "PingFang SC",sans-serif';ctx.textAlign='left';
      ctx.fillText(`车速 ${Math.round(spd/5)}`,12,h-16);
      ctx.fillStyle='rgba(143,208,255,.75)';ctx.font='700 11px "PingFang SC",sans-serif';
      ctx.fillText('视角 '+['标准','近身','广角','低机位'][s.view]+' · C',320,h-16);
      ctx.fillStyle='rgba(143,208,255,.8)';ctx.font='700 10px "PingFang SC",sans-serif';ctx.textAlign='left';
      ctx.fillText(spec.n,12,h-40);
      if(s.driving.hp!=null){
        const hpct=clamp(s.driving.hp/mhp,0,1);
        ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(198,h-34,110,24);
        ctx.fillStyle='#ff8a5c';ctx.font='800 12px "PingFang SC",sans-serif';
        ctx.fillText('车况',206,h-19);
        ctx.fillStyle='#1a2024';ctx.fillRect(242,h-28,58,10);
        ctx.fillStyle=hpct<.35?'#ff4747':'#ffd24d';ctx.fillRect(242,h-28,58*hpct,10);
      }
    }
    ctx.fillStyle='#80796d';ctx.font='11px "PingFang SC",sans-serif';ctx.textAlign='right';
    const endTxt=SV.d.ending?{A:'结局A · 明智之举',B:'结局B · 因果循环',C:'结局C · 第三条路'}[SV.d.ending]:'主线进行中';
    ctx.fillText(`${endTxt} · 友好度 ${SV.d.friend}`,w-212,28);
    // 通缉星级
    if(s.wanted>0){
      const flash=s.starsFlash>0?1+Math.sin(s.t*30)*.15:1;
      ctx.save();ctx.textAlign='right';ctx.font='900 22px sans-serif';
      ctx.shadowColor='#ff4747';ctx.shadowBlur=12*flash;
      for(let i=0;i<5;i++){
        ctx.fillStyle=i<s.wanted?'#ffd24d':'rgba(255,255,255,.18)';
        ctx.fillText('★',w-20-i*26,30);
      }
      ctx.restore();
      // 躲避进度条 / 被盯上提示
      if(!s.evadeSeen){
        ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(w-160,46,140,8);
        ctx.fillStyle='#7fe08a';ctx.fillRect(w-160,46,140*clamp(s.evadeT/8,0,1),8);
        ctx.fillStyle='rgba(127,224,138,.9)';ctx.font='700 10px "PingFang SC",sans-serif';ctx.textAlign='right';
        ctx.fillText('甩掉追捕 '+Math.max(0,8-s.evadeT).toFixed(1)+'s',w-20,70);
      }else{
        const blink=Math.sin(s.t*8)>0;
        ctx.fillStyle=blink?'#ff4747':'rgba(255,71,71,.35)';
        ctx.font='800 12px "PingFang SC",sans-serif';ctx.textAlign='right';
        ctx.fillText('● 被盯上 · 无法脱身',w-20,62);
      }
      // 条子数量
      if(s.policeCars.length||s.cops.length){
        ctx.fillStyle='#4aa3ff';ctx.font='700 11px "PingFang SC",sans-serif';ctx.textAlign='right';
        ctx.fillText(`警车 ×${s.policeCars.length}　条子 ×${s.cops.length}`,w-160,30);
      }
    }
    // 随机事件倒计时
    if(s.evt){
      const label=s.evt.type==='delivery'?'限时送货':'抓小偷';
      const max=s.evt.type==='delivery'?38:26;
      ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(w/2-90,52,180,18);
      ctx.fillStyle='#ffb347';ctx.fillRect(w/2-88,54,176*clamp(s.evt.t/max,0,1),14);
      ctx.fillStyle='#fff';ctx.font='700 12px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(`${label} ${s.evt.t.toFixed(1)}s`,w/2,65);
    }
    // 暗角
    const vg=ctx.createRadialGradient(w/2,h/2,h*.4,w/2,h/2,h*.98);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    // 通缉红蓝警灯氛围
    if(s.wanted>=2){
      const t=Math.sin(s.t*9);
      ctx.fillStyle=t>0?`rgba(255,40,40,${.05+.05*Math.abs(t)})`:`rgba(40,110,255,${.05+.05*Math.abs(t)})`;
      ctx.fillRect(0,0,w,h);
    }
    // 中弹红屏
    if(s.hitFlash>0){
      const a=clamp(s.hitFlash/.35,0,1);
      const hg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.9);
      hg.addColorStop(0,'rgba(255,0,0,0)');hg.addColorStop(1,`rgba(200,20,20,${.55*a})`);
      ctx.fillStyle=hg;ctx.fillRect(0,0,w,h);
    }
    // 被抓闪屏
    if(s.bustedFx>0){
      ctx.fillStyle=`rgba(0,0,0,${clamp(s.bustedFx*.5,0,.6)})`;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#ff4747';ctx.font='900 46px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.shadowColor='#000';ctx.shadowBlur=14;
      ctx.fillText('BUSTED',w/2,h*.42);ctx.shadowBlur=0;
      ctx.fillStyle='#fff';ctx.font='800 14px "PingFang SC",sans-serif';
      ctx.fillText('你被条子按在了地上',w/2,h*.42+30);
    }
    // 死亡 / 被捕演出：红闪 → 短暂正常 → 黑屏从中间晕染 → 文字
    if(s.koSeq){
      const t=s.koT;
      if(t<.32){ctx.fillStyle=`rgba(190,10,10,${(1-t/.32)*.85})`;ctx.fillRect(0,0,w,h)}
      else if(t<.5){}
      else if(t<1.4){const q=(t-.5)/.9;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(w/2,h*.52,q*Math.max(w,h)*.8,0,7);ctx.fill()}
      else{
        ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
        const busted=s.koSeq.type==='busted';
        ctx.textAlign='center';ctx.fillStyle=busted?'#4aa3ff':'#c03030';
        ctx.font='900 clamp(46px,8vw,82px) "PingFang SC",sans-serif';
        ctx.fillText(busted?'被 捕':'死 亡',w/2,h*.46);
        ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='700 14px "PingFang SC",sans-serif';
        ctx.fillText(busted?'圣洛警局门口，你醒了过来':'圣洛医院门口，你醒了过来',w/2,h*.54);
      }
    }
    this.drawFade(s,w,h);
  },
  /* 统一转场：iris 圆形收束 / swipe 横移 / 普通黑场 */
  drawFade(s,w,h){
    const f=clamp(s.fade,0,1);
    if(f<=0)return;
    if(s.wipe==='iris'){
      const r=(1-f)*Math.hypot(w,h)*.62;
      if(r>1){
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.arc(w/2,h*.48,r,0,Math.PI*2,true);
        ctx.fillStyle='#000';ctx.fill();ctx.restore();
        ctx.strokeStyle=`rgba(216,196,120,${.55*f})`;ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(w/2,h*.48,r,0,7);ctx.stroke();
      }else{ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)}
    }else if(s.wipe==='swipe'){
      const x=w*f;
      ctx.fillStyle='#000';ctx.fillRect(0,0,Math.max(0,x),h);
      ctx.fillStyle='rgba(216,196,120,.5)';
      ctx.beginPath();ctx.moveTo(x+2,0);ctx.lineTo(x+14,0);ctx.lineTo(x-18,h);ctx.lineTo(x-30,h);ctx.closePath();ctx.fill();
    }else{
      ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,w,h);
    }
  },
  /* ===== 室内场景：进门 / 互动 / 出门 ===== */
  enterBuilding(s,b){
    if(s.driving)return;
    if(s.wanted>=2){
      DLG.say('system','条子还在外面盯着。现在进去，就是瓮中捉鳖。',{name:'',dur:2400});
      return;
    }
    const kind=b.kind||'apartment';
    const contact=CONTACTS[kind]||null;
    s.inside={b,kind,objs:this.interiorObjs(kind),contact,
      npcs:[{x:W()*rand(.12,.2),n:'路人',c:contact?contact.c:'#8a94a6',ph:rand(0,8),seed:rand(0,9),face:1},
            {x:W()*rand(.84,.9),n:'路人',c:'#8a94a6',ph:rand(0,8),seed:rand(0,9),face:-1}]};
    if(contact){SV.d.aff=SV.d.aff||{};if(SV.d.aff[contact.id]==null)SV.d.aff[contact.id]=0}
    s.p.x=W()*.5;s.p.y=0;s.p.vy=0;s.p.onG=true;s.p.state='idle';s.p.jumps=0;
    s.cops=[];s.roadblocks=[];s.fade=1;s.wipe='iris';s.wipeT=0;
    this._inNear=null;
    AU.door&&AU.door();
    HUD.prompt('已进入 '+b.n+' · <b>E</b> 互动 · 门口 / <b>Esc</b> 离开');
  },
  exitBuilding(s){
    const b=s.inside&&s.inside.b;
    s.inside=null;this._inNear=null;
    if(b){
      s.p.x=clamp(b.x+b.w/2+82,80,this.world.w-80);
      s.cam.x=clamp(s.p.x-W()*.42,0,Math.max(0,this.world.w-W()));
    }
    s.p.y=0;s.p.vy=0;s.p.onG=true;s.p.state='idle';s.fade=.85;s.wipe='iris';s.wipeT=0;
    HUD.clearPrompt();
    AU.door&&AU.door();
  },
  interiorObjs(kind){
    const table={
      apartment:[['🛋','在沙发躺一会','rest',.24],['📺','看电视','info',.5],['🗄','整理抽屉','loot',.76],['🪟','看看窗外','info',.38],['🎮','玩 PS5','ps5',.62],['💡','灯','light',.88]],
      bar:[['🍺','点一杯','drink',.24],['🎲','赌一把','gamble',.5],['🎧','听点歌','info',.74],['🎱','打一杆','gamble',.38]],
      club:[['💃','跳一段','dance',.22],['🍸','喝一杯','drink',.5],['💵','小费换情报','bribe',.78],['📸','拍张照','info',.38]],
      mart:[['🛒','翻货架','loot',.22],['❄','冷柜饮料','drink',.5],['💳','买手雷','buygren',.78],['📻','听广播','info',.38]],
      gym:[['🥊','打沙袋','train',.24],['🏋','练力量','train',.52],['🚿','冲个澡','rest',.78],['🥤','喝蛋白粉','drink',.38]],
      garage:[['🔧','改装武器','shop',.24],['🛞','翻货','loot',.52],['🚗','看看车','info',.78],['🔫','擦枪','train',.38]],
      pawn:[['💎','卖旧货','sell',.24],['💰','赎当','loot',.52],['📜','打听消息','info',.8],['🕰','看看怀表','info',.38]],
      church:[['🕯','点蜡烛','pray',.24],['⛪','祷告','pray',.52],['📖','听布道','info',.8],['🙏','忏悔','pray',.38]],
      hospital:[['🩺','处理伤口','heal',.24],['💊','拿药','heal',.52],['🛏','躺一会','rest',.8],['🧾','看病例','info',.38]],
      warehouse:[['📦','翻货箱','loot',.22],['🪝','找工具','loot',.52],['🔑','撬柜子','vault',.8],['📻','调收音机','info',.38]],
      vault:[['🔐','撬保险柜','vault',.26],['📦','翻箱子','loot',.54],['🚪','查看出口','info',.82],['🔧','检查锁芯','train',.38]],
      subway:[['🎫','买车票 ($40)','ticket',.2],['🚇','上车 · 前往下一站','board',.5],['🪑','坐下休息','rest',.78],['📺','看时刻表','info',.34]]
    };
    const rows=table[kind]||table.apartment;
    return rows.map(([ic,n,act,x])=>({ic,n,act,x,cd:0}));
  },
  interiorInteract(s){
    if(DLG.shown()){DLG.hideAll();return}
    const w=W(),ins=s.inside;
    // 联系人优先：医院沈观澄 / 教堂邵明轩 等
    if(ins.contact&&Math.abs(s.p.x-w*.64)<64){this.chatContact(s);return}
    for(const o of ins.objs){
      if(Math.abs(s.p.x-o.x*w)<62){this.doInside(s,o);return}
    }
    if(s.p.x<72||s.p.x>w-72)this.exitBuilding(s);
  },
  /* 室内联系人对话 + 好感度 */
  chatContact(s){
    const ins=s.inside,c=ins.contact;if(!c)return;
    SV.d.aff=SV.d.aff||{};
    const gain=1+Math.round((TALENT.lv(SV.d.char,'charm')||0)*.6);
    SV.d.aff[c.id]=clamp((SV.d.aff[c.id]||0)+gain,0,100);
    SV.save();
    s.inside.chatT=2.6;s.inside.chatSide=(s.inside.chatSide===1?2:1);
    DLG.say(c.id,c.line,{name:c.n,dur:3200,color:c.c,side:s.inside.chatSide});
    AU.beep&&AU.beep(760,.06,'sine',.06);
    const a=SV.d.aff[c.id];
    s.floats.push({x:s.p.x,y:-160,t:'好感度 +'+gain+' ('+a+'/100)',life:1.6,c:c.c});
    // 好感度里程碑奖励
    if(a>=30&&!ins._g30){ins._g30=true;addParts(40);SV.save();s.floats.push({x:s.p.x,y:-190,t:'关系升温 · +$40',life:2,c:'#7fe08a'});AU.ok&&AU.ok()}
    if(a>=60&&!ins._g60){ins._g60=true;SV.d.grenades=Math.min(9,(SV.d.grenades||0)+1);SV.save();s.floats.push({x:s.p.x,y:-190,t:'他塞给你一颗手雷',life:2,c:'#c58bff'});AU.ok&&AU.ok()}
    if(a>=90&&!ins._g90){ins._g90=true;SV.d.parts=(SV.d.parts||0)+120;SV.save();s.floats.push({x:s.p.x,y:-190,t:'交情不浅 · +$120',life:2.2,c:'#ffd24d'});AU.ok&&AU.ok()}
  },
  doInside(s,o){
    if(o.cd>0){AU.empty&&AU.empty();return}
    const p=s.p;
    const parts=()=>SV.d.parts||0;
    const say=(t,c)=>{s.floats=s.floats||[];s.floats.push({x:p.x,y:-150,t,life:1.4,c:c||'#ffd98a'})};
    const clearW=()=>{s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[];s.starsFlash=.4};
    switch(o.act){
      case 'drink':
        if(parts()<5){AU.empty&&AU.empty();say('钱不够 (需5)','#ff4747');return}
        SV.d.parts-=5;s.boostT=Math.max(s.boostT,10);o.cd=3;SV.save();AU.uiSelect&&AU.uiSelect();
        say('一杯下肚 · 冲刺强化 10s','#8fd0ff');break;
      case 'gamble':
        if(parts()<10){AU.empty&&AU.empty();say('钱不够 (需10)','#ff4747');return}
        o.cd=2;
        if(Math.random()<.5){addParts(30);SV.save();AU.ok&&AU.ok();say('赌赢了 +$30','#7fe08a');ach('gambler')}
        else{SV.d.parts-=10;SV.save();AU.empty&&AU.empty();say('输了 $10','#ff4747')}
        break;
      case 'info':{
        o.cd=.8;
        const lines=['这地方以前很干净，后来人都学会了装聋。','别盯着墙上的镜子看，镜子后面通常有人。','外面下雨了。圣洛的雨从来洗不干净什么。','我听说范家轩的怀表还没找到。','有条子在打听你，最近少露面。','（电视里）家轩工作室年度作品《天生杀手》蝉联销量榜首。','（电视里）本台记者报道：有玩家在公寓发现了一张神秘海报……'];
        DLG.say(SV.d.char,lines[irand(0,lines.length-1)],{dur:2200});break;}
      case 'dance':
        o.cd=5;SV.d.friend=Math.min(100,(SV.d.friend||0)+1);SV.save();s.boostT=Math.max(s.boostT,10);
        AU.uiSelect&&AU.uiSelect();say('跳到出汗 · 友好度 +1','#ff7fb1');break;
      case 'bribe':
        if(parts()<25){AU.empty&&AU.empty();say('钱不够 (需25)','#ff4747');return}
        SV.d.parts-=25;clearW();o.cd=8;SV.save();AU.ok&&AU.ok();
        say('关系打通 · 通缉清零','#7fe08a');break;
      case 'loot':{
        o.cd=12;const g=7+irand(0,13);addParts(g);SV.save();AU.noise&&AU.noise(.16,.12,260);
        say('翻到 $'+g,'#ffd24d');break;}
      case 'buygren':
        if(SV.d.grenades==null)SV.d.grenades=3;
        if(parts()<30){AU.empty&&AU.empty();say('钱不够 (需30)','#ff4747');return}
        if(SV.d.grenades>=9){AU.empty&&AU.empty();say('手雷已满','#ffd24d');return}
        SV.d.parts-=30;SV.d.grenades++;o.cd=1;SV.save();AU.uiSelect&&AU.uiSelect();
        say('+1 手雷','#c58bff');break;
      case 'ps5':
        o.cd=2;AU.uiSelect&&AU.uiSelect();
        PS5.open();break;
      case 'light':
        s.lightOn=!s.lightOn;o.cd=1;AU.uiSelect&&AU.uiSelect();
        s.floats=s.floats||[];s.floats.push({x:p.x,y:-130,t:s.lightOn?'灯 开 了':'灯 关 了',life:1,c:'#ffd98a'});break;
      case 'train':
        o.cd=6;s.boostT=Math.max(s.boostT,14);AU.punch&&AU.punch();say('练到肌肉发烫 · 冲刺 14s','#ff6a5c');break;
      case 'rest':
        o.cd=10;clearW();
        // 睡觉推进时间到早上 8 点
        const cur=s.time,skip=cur<8?(8-cur):(32-cur);
        s.time=(s.time+skip)%24;SV.d.roamTime=s.time;HUD.clock(s.time);
        SV.save();AU.ok&&AU.ok();say('睡了一觉 · 时间跳到早上','#7fe08a');ach('sleeper');break;
      case 'ticket':
        if(parts()<40){AU.empty&&AU.empty();say('钱不够 (需40)','#ff4747');return}
        if(s.inside.ticket){say('已经买过票了','#ffd24d');return}
        SV.d.parts-=40;s.inside.ticket=true;o.cd=1;SV.save();AU.uiSelect&&AU.uiSelect();
        say('车票到手 · 可以上车了','#8fd0ff');break;
      case 'board':
        if(!s.inside.ticket){AU.empty&&AU.empty();say('先去买票','#ff4747');return}
        o.cd=5;s.inside.ticket=false;AU.uiSelect&&AU.uiSelect();
        say('列车启动 · 前往下一站','#8fd0ff');
        // 找到下一个地铁站，传送玩家过去
        const subs=this.world.blds.filter(b=>b.kind==='subway');
        if(subs.length>1){
          const idx=subs.findIndex(b=>b===s.inside.b);
          const next=subs[(idx+1)%subs.length];
          setTimeout(()=>{
            if(!s.inside)return;
            s.inside.b=next;s.inside.contact=CONTACTS.subway||null;
            s.p.x=W()*.5;s.p.y=0;s.p.vy=0;s.p.onG=true;s.p.state='idle';s.fade=.6;s.wipe='swipe';s.wipeT=0;
            DLG.say('system','已到达：'+next.n,{name:'',dur:2200});
            ach('subway');
          },2200);
        }else{setTimeout(()=>say('这是终点站','#ffd24d'),800)}
        break;
      case 'shop':
        o.cd=1;this.shopPanel();break;
      case 'sell':{
        o.cd=25;const g=18+irand(0,24);addParts(g);s._pawnT=25;SV.save();AU.ok&&AU.ok();
        say('卖掉旧货 +$'+g,'#7fe08a');break;}
      case 'pray':
        o.cd=15;SV.d.friend=Math.min(100,(SV.d.friend||0)+2);SV.save();AU.ok&&AU.ok();
        say('心里平静了一些 · 友好度 +2','#c9b06a');break;
      case 'heal':
        if(parts()<10){AU.empty&&AU.empty();say('钱不够 (需10)','#ff4747');return}
        SV.d.parts-=10;clearW();o.cd=8;s.boostT=Math.max(s.boostT,8);SV.save();AU.ok&&AU.ok();
        say('伤口处理好了 · 通缉清零','#8fd0ff');break;
      case 'vault':
        if(s.inside.b.looted){o.cd=3;say('柜子已经空了','#80796d');return}
        s.inside.b.looted=true;o.cd=3;addParts(90);SV.save();AU.ok&&AU.ok();
        say('撬开保险柜 +$90','#d8c478');break;
      default:
        o.cd=1;say('没什么特别的','#80796d');
    }
  },
  updInterior(s,dt){
    const p=s.p,w=W(),ax=IN.axis();
    if(s.driving)s.driving=null;
    if(ax.x)p.face=ax.x>0?1:-1;
    const sp=(IN.keys.ShiftLeft?320:215)*(s.boostT>0?1.35:1);
    p.x=clamp(p.x+ax.x*sp*dt,50,w-50);
    p.vy+=2400*dt;p.y+=p.vy*dt;
    const wasAir=!p.onG;
    if(p.y>=0){p.y=0;p.vy=0;p.onG=true;p.jumps=0}
    if(wasAir&&p.onG&&Math.abs(ax.x)>0&&Math.random()<.06&&p.stumble<=0){
      p.stumble=.55;s.floats.push({x:p.x,y:-140,t:'差点绊倒!',life:.9,c:'#ff8a5c'})}
    if(p.stumble>0)p.stumble-=dt;
    p.state=p.stumble>0?'hurt':(!p.onG?(p.vy<0?'jump':'fall'):(Math.abs(ax.x)>.1?'run':'idle'));
    p.ph+=dt*(Math.abs(ax.x)>.1?1.2:.5);
    if(s.boostT>0)s.boostT-=dt;
    for(const o of s.inside.objs)if(o.cd>0)o.cd-=dt;
    if(s.inside.chatT>0)s.inside.chatT-=dt;
    for(const n of s.inside.npcs){n.ph+=dt*.7;n.x=clamp(n.x+Math.sin(s.t*.5+n.seed)*8*dt,40,w-40)}
    if(s.floats){for(const f of s.floats){f.y-=40*dt;f.life-=dt}s.floats=s.floats.filter(f=>f.life>0)}
    for(const d of s.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=220*dt;d.life-=dt}
    s.dust=s.dust.filter(d=>d.life>0);
    // 交互提示
    let near=null;
    if(s.inside.contact&&Math.abs(p.x-w*.64)<64){
      const a=(SV.d.aff&&SV.d.aff[s.inside.contact.id])||0;
      near='和 '+s.inside.contact.n+' 说话（好感 '+a+'/100）';
    }
    if(!near)for(const o of s.inside.objs)if(Math.abs(p.x-o.x*w)<62){near=o.cd>0?`${o.n}（冷却 ${o.cd.toFixed(0)}s）`:o.n;break}
    if(!near&&(p.x<72||p.x>w-72))near='离开';
    if(near&&this._inNear!==near){HUD.prompt(`按 <b>E</b> ${near}`);this._inNear=near}
    if(!near&&this._inNear){HUD.clearPrompt();this._inNear=null}
  },
  drawInterior(s){
    const w=W(),h=H(),gy=h*.82,ins=s.inside;
    const st=INTERIOR_STYLE[ins.kind]||INTERIOR_STYLE.apartment;
    // 墙面
    const wg=ctx.createLinearGradient(0,0,0,gy);
    wg.addColorStop(0,st.w1);wg.addColorStop(.75,st.w2);wg.addColorStop(1,'#080706');
    ctx.fillStyle=wg;ctx.fillRect(0,0,w,gy);
    // 天花板横梁
    ctx.fillStyle='rgba(0,0,0,.35)';
    for(let x=0;x<w;x+=110)ctx.fillRect(x,0,7,gy);
    // 顶灯
    for(const fx of [.22,.5,.78]){
      const lx=w*fx;
      const cg=ctx.createLinearGradient(lx,0,lx,gy);
      cg.addColorStop(0,st.neon+'30');cg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=cg;ctx.beginPath();ctx.moveTo(lx-16,8);ctx.lineTo(lx+16,8);ctx.lineTo(lx+90,gy);ctx.lineTo(lx-90,gy);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ffe9b8';ctx.fillRect(lx-18,4,36,5);
    }
    // 地面
    const fg=ctx.createLinearGradient(0,gy,0,h);
    fg.addColorStop(0,'#1c1a17');fg.addColorStop(1,'#070807');
    ctx.fillStyle=fg;ctx.fillRect(0,gy,w,h-gy);
    ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(0,gy,w,2);
    // 地板反光条纹
    for(let x=0;x<w;x+=90){
      ctx.fillStyle='rgba(255,255,255,.025)';ctx.fillRect(x,gy+6,42,2);
    }
    // 墙板分缝、踢脚线、顶角线与霓虹地面反射
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,gy-16,w,16);
    ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(0,gy-16,w,2);
    ctx.strokeStyle='rgba(255,255,255,.035)';ctx.lineWidth=1;
    for(let x=36;x<w;x+=120){ctx.beginPath();ctx.moveTo(x,36);ctx.lineTo(x,gy-18);ctx.stroke()}
    ctx.fillStyle='rgba(255,255,255,.04)';ctx.fillRect(0,24,w,3);
    const nr=ctx.createLinearGradient(0,gy,0,h);
    nr.addColorStop(0,st.neon+'13');nr.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=nr;
    ctx.beginPath();ctx.moveTo(w*.34,gy);ctx.lineTo(w*.66,gy);ctx.lineTo(w*.78,h);ctx.lineTo(w*.22,h);ctx.closePath();ctx.fill();
    // —— 按类型布置 ——
    ctx.save();
    if(ins.kind==='apartment'||ins.kind==='vault'){
      if(ins.kind==='apartment'){
        // 窗
        const wx=w*.13,wy=gy*.28,ww=w*.18,wh=gy*.34;
        ctx.fillStyle='#071018';ctx.fillRect(wx,wy,ww,wh);
        for(let i=0;i<16;i++){ctx.fillStyle=i%3?'rgba(255,214,140,.5)':'rgba(120,180,255,.4)';ctx.fillRect(wx+8+((i*37)%(ww-16)),wy+8+((i*53)%(wh-16)),4,5)}
        ctx.strokeStyle='rgba(216,196,120,.3)';ctx.lineWidth=3;ctx.strokeRect(wx,wy,ww,wh);
        ctx.beginPath();ctx.moveTo(wx+ww/2,wy);ctx.lineTo(wx+ww/2,wy+wh);ctx.stroke();
        // 沙发
        ctx.fillStyle='#4a3a30';ctx.fillRect(w*.5,gy-58,w*.19,58);
        ctx.fillStyle='#5a4838';ctx.fillRect(w*.49,gy-72,w*.21,20);
        ctx.fillStyle='#3a2c24';ctx.fillRect(w*.5,gy-20,w*.19,20);
        // 电视
        ctx.fillStyle='#0a0e10';ctx.fillRect(w*.78,gy-92,w*.12,60);
        ctx.fillStyle='rgba(120,190,255,.25)';ctx.fillRect(w*.785,gy-88,w*.11,50);
        ctx.fillStyle='#1a1f22';ctx.fillRect(w*.82,gy-28,20,28);
      }else{
        // 保险库大门
        const cx=w*.5,cy=gy*.5,r=Math.min(w,gy)*.28;
        const vg=ctx.createRadialGradient(cx,cy,r*.3,cx,cy,r);
        vg.addColorStop(0,'#3a3424');vg.addColorStop(1,'#0d0b08');
        ctx.fillStyle=vg;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
        ctx.strokeStyle='#d8c47855';ctx.lineWidth=6;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
        ctx.beginPath();ctx.arc(cx,cy,r*.62,0,7);ctx.stroke();
        for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ctx.fillStyle='#d8c478';ctx.beginPath();ctx.arc(cx+Math.cos(a)*r*.82,cy+Math.sin(a)*r*.82,4,0,7);ctx.fill()}
        ctx.fillStyle='#d8c478';ctx.font='900 12px sans-serif';ctx.textAlign='center';ctx.fillText('VAULT 01',cx,cy+4);
      }
    }else if(ins.kind==='subway'){
      // 站台地面 + 黄色安全线
      ctx.fillStyle='#1a1c20';ctx.fillRect(0,gy-28,w,28);
      ctx.fillStyle='#ffd24d';ctx.fillRect(0,gy-30,w,5);
      for(let x=0;x<w;x+=24){ctx.fillStyle='#2a2d33';ctx.fillRect(x,gy-22,20,18)}
      // 轨道（右侧）
      const tx=w*.72;
      ctx.fillStyle='#0a0c0e';ctx.fillRect(tx,gy-20,w-tx,h-gy+20);
      ctx.fillStyle='#3a3d42';ctx.fillRect(tx+12,gy-14,4,h-gy+14);ctx.fillRect(tx+w*.12,gy-14,4,h-gy+14);
      for(let y=gy+10;y<h;y+=22){ctx.fillStyle='#4a4d52';ctx.fillRect(tx,y,w*.16,4)}
      // 站台柱 + 灯
      for(const px of [.1,.3,.5]){ctx.fillStyle='#2a2d33';ctx.fillRect(w*px-8,0,16,gy);
        ctx.fillStyle='#ffe9b8';ctx.fillRect(w*px-22,gy-30,44,5);
        const lg=ctx.createLinearGradient(w*px,0,w*px,gy);lg.addColorStop(0,'rgba(255,233,184,.18)');lg.addColorStop(1,'rgba(255,233,184,0)');
        ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(w*px-30,gy-25);ctx.lineTo(w*px+30,gy-25);ctx.lineTo(w*px+70,gy);ctx.lineTo(w*px-70,gy);ctx.closePath();ctx.fill()}
      // 站名牌
      ctx.fillStyle='#1a3a4a';ctx.fillRect(w*.32,gy*.16,w*.36,46);
      ctx.fillStyle='#ffd24d';ctx.font='900 18px sans-serif';ctx.textAlign='center';ctx.fillText(ins.b.n,w*.5,gy*.16+30);
      // 售票机
      const vmx=w*.08,vmy=gy-96;
      ctx.fillStyle='#1a2830';ctx.fillRect(vmx,vmy,70,96);ctx.fillStyle='#2a3a44';ctx.fillRect(vmx+4,vmy+6,62,30);
      ctx.fillStyle=ins.ticket?'#7fe08a':'#ff6a5c';ctx.font='900 10px sans-serif';ctx.textAlign='center';
      ctx.fillText(ins.ticket?'已购票':'购票中',vmx+35,vmy+25);
      ctx.fillStyle='#3a4a54';ctx.fillRect(vmx+8,vmy+42,54,40);
      ctx.fillStyle='#ffd24d';ctx.fillRect(vmx+54,vmy+48,8,18);
    }else if(ins.kind==='bar'||ins.kind==='club'){
      // 吧台
      const bx=w*.06,bw=w*.88,by=gy-64;
      ctx.fillStyle='#2a1d16';ctx.fillRect(bx,by,bw,64);
      ctx.fillStyle='#4a3324';ctx.fillRect(bx,by,bw,10);
      ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(bx,by+10,bw,3);
      // 酒瓶
      for(let i=0;i<14;i++){
        const x=bx+18+i*(bw-36)/13;
        ctx.fillStyle=['#7fe08a','#c58bff','#ffb347','#8fd0ff','#ff7fb1'][i%5];
        ctx.fillRect(x-3,by-22,6,22);ctx.fillRect(x-1.5,by-30,3,9);
        ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x-3,by-22,1.5,22);
      }
      // 霓虹灯带
      ctx.fillStyle=st.neon+'aa';ctx.fillRect(w*.14,gy*.16,w*.72,4);
      ctx.shadowColor=st.neon;ctx.shadowBlur=18;ctx.fillRect(w*.14,gy*.16,w*.72,4);ctx.shadowBlur=0;
      if(ins.kind==='club'){
        // 舞池
        for(let r=0;r<3;r++)for(let c=0;c<8;c++){
          const x=w*.12+c*w*.1,y=gy+16+r*16;
          ctx.fillStyle=`rgba(${120+((r+c)%3)*60},${80+((r+c)%2)*90},255,.16)`;
          ctx.fillRect(x,y,w*.085,12);
        }
      }
    }else if(ins.kind==='mart'){
      // 货架
      for(let k=0;k<3;k++){
        const x=w*(.12+k*.24),sw=w*.15;
        ctx.fillStyle='#232a26';ctx.fillRect(x,gy-110,sw,110);
        for(let r=0;r<4;r++){
          ctx.fillStyle='#38443c';ctx.fillRect(x,gy-104+r*26,sw,3);
          for(let i=0;i<4;i++){
            ctx.fillStyle=['#ff7f7f','#7fbfff','#ffe08a','#9be36a'][(i+r+k)%4];
            ctx.fillRect(x+6+i*(sw-12)/4,gy-100+r*26,10,16);
          }
        }
      }
      // 冷柜
      ctx.fillStyle='#0d1a22';ctx.fillRect(w*.8,gy-120,w*.13,120);
      ctx.fillStyle='rgba(143,208,255,.18)';ctx.fillRect(w*.81,gy-114,w*.11,110);
      ctx.strokeStyle='rgba(143,208,255,.5)';ctx.lineWidth=2;ctx.strokeRect(w*.8,gy-120,w*.13,120);
    }else if(ins.kind==='gym'){
      // 围绳
      for(let i=0;i<3;i++){
        ctx.strokeStyle=['#a3121c','#e8eef2','#4aa3ff'][i];ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(0,gy-150+i*24);ctx.lineTo(w,gy-150+i*24);ctx.stroke();
      }
      ctx.fillStyle='#2a1a1a';ctx.fillRect(0,gy-70,w,6);
      // 沙袋
      for(const fx of [.22,.5,.78]){
        const x=w*fx;
        ctx.fillStyle='#8a2a2a';ctx.fillRect(x-16,gy-150,32,70);
        ctx.fillStyle='#6a1a1a';ctx.fillRect(x-16,gy-90,32,8);
        ctx.strokeStyle='#4a3a2a';ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(x,gy-150);ctx.lineTo(x,gy-190);ctx.stroke();
        ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.arc(x,gy-28,24,0,7);ctx.fill();
      }
    }else if(ins.kind==='garage'){
      // 举升机
      ctx.fillStyle='#3a4048';ctx.fillRect(w*.12,gy-16,w*.52,12);
      ctx.fillStyle='#2a3036';ctx.fillRect(w*.12,gy-16,10,16);ctx.fillRect(w*.62,gy-16,10,16);
      RACE.car(w*.38,gy-34,'#8a94a6',false,false,0);
      // 轮胎堆
      for(let i=0;i<3;i++){
        ctx.strokeStyle='#1a1a1a';ctx.lineWidth=8;
        ctx.beginPath();ctx.arc(w*.82,gy-18-i*16,20,0,7);ctx.stroke();
      }
      ctx.fillStyle='#3a2a1a';ctx.fillRect(w*.72,gy-128,8,128);
      ctx.fillStyle='rgba(255,200,120,.18)';ctx.beginPath();ctx.arc(w*.78,gy-134,44,0,7);ctx.fill();
    }else if(ins.kind==='pawn'){
      // 玻璃展柜
      for(const fx of [.18,.46]){
        const x=w*fx,sw=w*.2;
        ctx.fillStyle='rgba(143,208,255,.10)';ctx.fillRect(x,gy-108,sw,82);
        ctx.strokeStyle='rgba(143,208,255,.4)';ctx.lineWidth=2;ctx.strokeRect(x,gy-108,sw,82);
        for(let i=0;i<4;i++){
          ctx.fillStyle=['#d8c478','#7fe08a','#c58bff','#8fd0ff'][i];
          ctx.fillRect(x+12+i*(sw-24)/4,gy-86,12,12);
        }
        ctx.fillStyle='#2a2418';ctx.fillRect(x,gy-26,sw,26);
      }
      ctx.fillStyle='#3a3020';ctx.fillRect(w*.7,gy-58,w*.24,58);
      ctx.fillStyle='#5a4a30';ctx.fillRect(w*.7,gy-58,w*.24,8);
    }else if(ins.kind==='church'){
      // 彩窗
      for(const fx of [.16,.5,.84]){
        const x=w*fx,cw=w*.12,cy=gy*.2,ch=gy*.4;
        ctx.fillStyle='#0a0810';ctx.fillRect(x,cy,cw,ch);
        const pal=['#c9b06a','#c03028','#4aa3ff','#7fe08a','#c58bff'];
        for(let r=0;r<4;r++)for(let c=0;c<2;c++){
          ctx.fillStyle=pal[(r+c+Math.floor(fx*10))%5]+'88';
          ctx.fillRect(x+8+c*(cw-16)/2,cy+8+r*(ch-16)/4,(cw-24)/2,(ch-16)/4-4);
        }
        ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=4;ctx.strokeRect(x,cy,cw,ch);
      }
      // 十字架
      ctx.fillStyle='#d8c478';ctx.fillRect(w*.5-5,gy*.18,10,gy*.22);
      ctx.fillRect(w*.5-28,gy*.24,56,9);
      // 长椅
      for(let r=0;r<2;r++){
        ctx.fillStyle='#3a2c1e';ctx.fillRect(w*.18,gy-40+r*24,w*.25,10);
        ctx.fillRect(w*.57,gy-40+r*24,w*.25,10);
      }
    }else if(ins.kind==='hospital'){
      // 病床
      for(const fx of [.16,.54]){
        const x=w*fx;
        ctx.fillStyle='#c8d6de';ctx.fillRect(x,gy-46,w*.22,16);
        ctx.fillStyle='#e8eef2';ctx.fillRect(x,gy-58,w*.1,14);
        ctx.fillStyle='#3a4a54';ctx.fillRect(x,gy-30,6,30);ctx.fillRect(x+w*.2,gy-30,6,30);
      }
      // 十字
      ctx.fillStyle='rgba(143,208,255,.6)';ctx.fillRect(w*.86,gy*.26,14,44);
      ctx.fillRect(w*.86-15,gy*.26+15,44,14);
      ctx.strokeStyle='rgba(143,208,255,.15)';ctx.lineWidth=2;
      ctx.strokeRect(w*.84,gy*.22,w*.12,gy*.25);
    }else if(ins.kind==='warehouse'){
      // 货箱堆
      const crates=[[.12,0,.1,70],[.2,70,.08,54],[.3,0,.12,96],[.58,0,.11,84],[.68,84,.1,64],[.8,0,.13,110]];
      for(const [fx,up,fw,fh] of crates){
        ctx.fillStyle='#3a3020';ctx.fillRect(w*fx,gy-up-fh,w*fw,fh);
        ctx.strokeStyle='#241c12';ctx.lineWidth=2;ctx.strokeRect(w*fx,gy-up-fh,w*fw,fh);
        ctx.beginPath();ctx.moveTo(w*fx,gy-up-fh);ctx.lineTo(w*fx+w*fw,gy-up);ctx.stroke();
      }
      // 吊钩
      ctx.strokeStyle='#5a5a5a';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(w*.5,0);ctx.lineTo(w*.5,gy*.4);ctx.stroke();
      ctx.beginPath();ctx.arc(w*.5,gy*.4+10,12,0,Math.PI);ctx.stroke();
    }
    ctx.restore();
    // 细节：关灯后室内变暗，只剩窗外微光
    if(ins.kind==='apartment'&&s.lightOn===false){
      ctx.fillStyle='rgba(0,0,0,.78)';ctx.fillRect(0,0,w,h);
      // 窗外透进的一点冷光
      const wg=ctx.createRadialGradient(w*.38,gy*.3,10,w*.38,gy*.3,w*.5);
      wg.addColorStop(0,'rgba(120,160,200,.12)');wg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=wg;ctx.fillRect(0,0,w,h);
    }
    // —— 室内动态氛围（不同场所各自的生活感） ——
    if(ins.kind==='hospital'){
      ctx.strokeStyle='rgba(127,224,138,.45)';ctx.lineWidth=1.5;ctx.beginPath();
      for(let i=0;i<40;i++){const x=w*.68+i*5,y=gy*.34+Math.sin((i+s.t*8)*.5)*7;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
      ctx.stroke();
      ctx.fillStyle=Math.sin(s.t*4)>0?'#7fe08a':'rgba(127,224,138,.25)';
      ctx.beginPath();ctx.arc(w*.66,gy*.34,4,0,7);ctx.fill();
    }else if(ins.kind==='church'){
      for(const cx of [.18,.3,.72,.84]){
        const fl=.6+.4*Math.sin(s.t*7+cx*20);
        ctx.fillStyle='rgba(255,190,90,'+(.12*fl)+')';ctx.beginPath();ctx.arc(w*cx,gy*.5,44,0,7);ctx.fill();
        ctx.fillStyle='#ffd98a';ctx.fillRect(w*cx-2,gy*.5-16,4,18);
        ctx.fillStyle='rgba(255,230,150,'+fl+')';ctx.beginPath();ctx.arc(w*cx,gy*.5-20,3,0,7);ctx.fill();
      }
    }else if(ins.kind==='club'){
      for(let i=0;i<4;i++){
        const a=s.t*1.4+i*1.7;
        ctx.fillStyle=['rgba(255,127,177,.10)','rgba(143,208,255,.10)','rgba(197,139,255,.10)','rgba(127,224,138,.08)'][i];
        ctx.beginPath();ctx.moveTo(w*(.3+i*.15),0);ctx.lineTo(w*(.2+i*.2),gy);ctx.lineTo(w*(.34+i*.2),gy);ctx.closePath();ctx.fill();
      }
      ctx.fillStyle='rgba(255,127,177,.12)';ctx.fillRect(w*.2,gy-6,w*.6,6);
    }else if(ins.kind==='bar'){
      const on=Math.sin(s.t*9)>.2;
      ctx.fillStyle=on?'rgba(197,139,255,.65)':'rgba(197,139,255,.2)';
      ctx.font='900 18px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('OPEN',w*.12,gy*.32);
    }else if(ins.kind==='apartment'){
      ctx.fillStyle='rgba(120,190,255,'+(.12+.08*Math.sin(s.t*3))+')';
      ctx.fillRect(w*.78,gy-92,w*.12,60);
      // 工作室彩蛋：墙上挂着一张「家轩工作室」的海报
      const px=w*.12,py=gy-200,pw=64,ph=48;
      ctx.fillStyle='#1a1a22';ctx.fillRect(px,py,pw,ph);
      ctx.strokeStyle='rgba(216,196,120,.5)';ctx.lineWidth=1.5;ctx.strokeRect(px,py,pw,ph);
      ctx.fillStyle='#d8c478';ctx.font='700 8px sans-serif';ctx.textAlign='center';
      ctx.fillText('JIAXUAN',px+pw/2,py+16);
      ctx.fillStyle='#8a94a6';ctx.font='600 6px sans-serif';
      ctx.fillText('STUDIO',px+pw/2,py+28);
      ctx.fillStyle='rgba(216,196,120,.4)';ctx.font='500 5px sans-serif';
      ctx.fillText('BORN TO BE',px+pw/2,py+40);
    }else if(ins.kind==='warehouse'){
      ctx.fillStyle='rgba(207,232,160,.05)';
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(w*(.2+i*.25),0);ctx.lineTo(w*(.28+i*.25),0);ctx.lineTo(w*(.34+i*.25),gy);ctx.lineTo(w*(.18+i*.25),gy);ctx.closePath();ctx.fill()}
    }else if(ins.kind==='mart'){
      // 冷柜灯闪烁 + 门口风铃 + 收银屏幕
      const fl=Math.sin(s.t*13)>.3?1:.35;
      ctx.fillStyle=`rgba(143,208,255,${.14*fl})`;ctx.fillRect(w*.8,gy-120,w*.13,120);
      ctx.fillStyle='rgba(255,230,170,.10)';ctx.beginPath();ctx.arc(w*.5,gy*.16,95,0,7);ctx.fill();
      ctx.fillStyle=Math.sin(s.t*3)>.2?'rgba(127,224,138,.55)':'rgba(127,224,138,.18)';
      ctx.fillRect(w*.66,gy-70,26,18);
      ctx.strokeStyle='rgba(216,196,120,.35)';ctx.lineWidth=1;
      const sw=Math.sin(s.t*1.6)*4;
      ctx.beginPath();ctx.moveTo(w*.9,gy*.14);ctx.lineTo(w*.9+sw,gy*.14+22);ctx.stroke();
    }else if(ins.kind==='pawn'){
      // 挂钟指针 + 监控红点 + 柜台灯
      const cx=w*.56,cy=gy*.3,r=26;
      ctx.strokeStyle='rgba(216,196,120,.55)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(s.t*1.2)*r*.6,cy+Math.sin(s.t*1.2)*r*.6);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(s.t*.4)*r*.85,cy+Math.sin(s.t*.4)*r*.85);ctx.stroke();
      ctx.fillStyle=Math.sin(s.t*6)>0?'rgba(255,60,60,.9)':'rgba(255,60,60,.2)';
      ctx.beginPath();ctx.arc(w*.9,gy*.18,3,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,210,140,'+(.08+.05*Math.sin(s.t*2))+')';
      ctx.beginPath();ctx.arc(w*.8,gy-96,54,0,7);ctx.fill();
    }else if(ins.kind==='gym'){
      // 速度球摆荡 + 蒸汽 + 地垫
      const bx=w*.64,by=gy-160;
      const sw=Math.sin(s.t*5.2)*16;
      ctx.strokeStyle='#4a3a2a';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(bx,gy-210);ctx.lineTo(bx+sw*.4,by);ctx.stroke();
      ctx.fillStyle='#8a2a2a';ctx.beginPath();ctx.ellipse(bx+sw*.4,by+12,13,16,sw*.02,0,7);ctx.fill();
      for(let i=0;i<5;i++){
        const px=w*(.1+i*.2),py=gy-30-Math.sin(s.t*1.3+i)*8;
        ctx.fillStyle=`rgba(255,255,255,${.03+.02*Math.sin(s.t+i)})`;
        ctx.beginPath();ctx.arc(px,py,16+(i%3)*4,0,7);ctx.fill();
      }
    }
    // 出口
    const doorGlow=.5+.5*Math.sin(s.t*3);
    for(const side of [0,1]){
      const dx=side?w-46:0;
      ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(dx,gy-104,46,104);
      ctx.strokeStyle=`rgba(255,217,138,${.3+doorGlow*.3})`;ctx.lineWidth=2;ctx.strokeRect(dx,gy-104,46,104);
      ctx.fillStyle='rgba(255,217,138,.7)';ctx.font='800 10px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('出口',dx+23,gy-56);
    }
    // 店内招牌
    ctx.textAlign='center';
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(w/2-120,gy*.12-26,240,42);
    ctx.strokeStyle=st.neon+'aa';ctx.lineWidth=2;ctx.strokeRect(w/2-120,gy*.12-26,240,42);
    ctx.fillStyle=st.neon;ctx.font='900 15px "PingFang SC",sans-serif';
    ctx.shadowColor=st.neon;ctx.shadowBlur=14;
    ctx.fillText(ins.b.n,w/2,gy*.12);ctx.shadowBlur=0;
    ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='700 9px sans-serif';
    ctx.fillText(ins.b.sub+' · '+st.label,w/2,gy*.12+15);
    // 互动点
    const iy=(ins.kind==='bar'||ins.kind==='club')?gy-132:gy-96;
    for(const o of ins.objs){
      const x=o.x*w,on=Math.abs(s.p.x-x)<62&&o.cd<=0;
      ctx.globalAlpha=o.cd>0?.35:1;
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(x,iy,20,0,7);ctx.fill();
      ctx.strokeStyle=on?'#ffd98a':'rgba(255,255,255,.25)';ctx.lineWidth=on?3:1.5;
      ctx.beginPath();ctx.arc(x,iy,20+ (on?Math.sin(s.t*5)*2:0),0,7);ctx.stroke();
      ctx.font='20px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(o.ic,x,iy+1);
      ctx.textBaseline='alphabetic';
      ctx.fillStyle=on?'#ffd98a':'rgba(255,255,255,.65)';ctx.font='800 11px "PingFang SC",sans-serif';
      ctx.fillText(o.n,x,iy+36);
      if(o.cd>0){ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='9px sans-serif';ctx.fillText(o.cd.toFixed(0)+'s',x,iy+50)}
      ctx.globalAlpha=1;
    }
    // 室内空气尘埃（让室内也有活气）
    for(let i=0;i<14;i++){
      const dx=(i*97+s.t*(8+i%5))%w;
      const dy=(i*53+Math.sin(s.t*.5+i)*10+gy*.3)%(gy*.6);
      ctx.fillStyle='rgba(255,240,210,'+(.04+(i%3)*.02)+')';
      ctx.beginPath();ctx.arc(dx,dy,1.2,0,7);ctx.fill();
    }
    // 室内其他客人 / 病人 / 教友
    for(const n of ins.npcs){
      drawSide(n.x,gy,{c:n.c,c2:shade(n.c,-.35),h:88,face:n.face,st:'idle',ph:n.ph,seed:n.seed});
      if(Math.abs(n.x-s.p.x)<70){ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='10px "PingFang SC",sans-serif';ctx.textAlign='center';ctx.fillText(n.n,n.x,gy-96)}
    }
    // 联系人（可对话 / 好感度）
    if(ins.contact){
      const c=ins.contact,cx=w*.64,chat=ins.chatT>0;
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,gy+2,24,6,0,0,7);ctx.fill();
      drawSide(cx,gy,{c:c.c,c2:shade(c.c,-.4),h:102,face:-1,st:chat?'talk':'idle',ph:s.t*(chat?1.8:.7),seed:4.4});
      // 头顶好感度
      const a=(SV.d.aff&&SV.d.aff[c.id])||0;
      ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(cx-42,gy-140,84,8);
      ctx.fillStyle=c.c;ctx.fillRect(cx-40,gy-138,80*clamp(a/100,0,1),4);
      ctx.fillStyle=c.c;ctx.font='900 12px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(c.n,cx,gy-148);
      ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='10px "PingFang SC",sans-serif';
      ctx.fillText('好感 '+a+'/100',cx,gy-126);
      if(chat){for(let i=0;i<3;i++){const t=(s.t*1.6+i*.33)%1;
        ctx.fillStyle='rgba(255,127,177,'+(1-t)+')';ctx.font='12px sans-serif';
        ctx.fillText('♥',cx+Math.sin(t*6+i)*18,gy-160-t*34)}}
    }
    // 玩家
    const pc=CH[SV.d.char];
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(s.p.x,gy+2,26,7,0,0,7);ctx.fill();
    drawSide(s.p.x,gy+s.p.y,{c:pc.c,c2:pc.c2,char:SV.d.char,h:100,face:s.p.face,st:s.p.state,ph:s.p.ph,seed:2.6,
      band:SV.d.char==='jiaxuan'?'#c03030':null});
    // 漂浮文字
    if(s.floats){for(const f of s.floats){
      ctx.globalAlpha=clamp(f.life*1.4,0,1);
      ctx.fillStyle=f.c||'#fff';ctx.font='900 15px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(f.t,f.x,gy+f.y);
    }ctx.globalAlpha=1}
    // 暗角 + 淡入
    const vg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.95);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    this.drawFade(s,w,h);
    // 顶部提示
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,w,40);
    ctx.fillStyle='#ffd98a';ctx.font='800 13px "PingFang SC",sans-serif';ctx.textAlign='left';
    ctx.fillText('室内 · '+ins.b.n,18,26);
    ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='11px "PingFang SC",sans-serif';ctx.textAlign='right';
    ctx.fillText('E 互动 · Esc 离开',w-18,26);
  },
  callContact(c,activity){
    const end=SV.d.ending;
    if(end==='B'&&c.id==='jiakai'){DLG.say('','（您拨打的用户已无法接通。）',{name:'圣洛通',dur:2800});SV.d.friend=Math.max(0,SV.d.friend-3);SV.save();return}
    if(c.id==='wuji'||c.id==='ren'){DLG.say('','（对方没有接听。也许永远别接最好。）',{name:'圣洛通',dur:2400});return}
    if(!CH[c.id]){DLG.say('zhu','有活干的时候再打给我。',{name:'朱子轩',dur:2200});return}
    const s=this.s;if(!s)return;
    // 按活动类型设定约见地点与开场台词
    const locMap={
      drink:{x:1420,spot:'老地方酒吧',msg:'行，老地方酒吧见，我请你喝一轮。'},
      drive:{x:1980,spot:'篮球场看台',msg:'兜风？我的车刚加过油，桥头见。'},
      debt:{x:1980,spot:'篮球场看台',msg:'收债？行，这票我陪你去，到了看我脸色。'},
      fight:{x:1980,spot:'篮球场看台',msg:'有人动你？等着，我抄家伙就到。'},
      race:{x:860,spot:'夜路起点',msg:'飙车？别输得太难看——老地方夜路，三分钟。'},
      club:{x:1420,spot:'夜店门口',msg:'夜店？行，今晚放松，别喝趴了。'}
    };
    const loc=locMap[activity]||locMap.drink;
    s.meet={id:c.id,x:loc.x,gone:false,activity};
    DLG.say(c.id,loc.msg,{dur:2000});
    HUD.prompt('前往 <b>'+loc.spot+'</b> 与 '+c.name+' 碰头');
  },
  /* 叫车：跨街区快速移动，重置通缉 */
  hailTaxi(toX){
    const s=this.s;if(!s)return;
    if(s.driving)this.exitCar(s);
    s.fade=1;
    s.p.x=clamp(toX,80,this.world.w-80);s.p.y=0;s.p.vy=0;s.p.onG=true;s.p.state='idle';
    s.cam.x=clamp(s.p.x-W()*.42,0,Math.max(0,this.world.w-W()));
    s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[];s.hitFlash=0;s.painT=0;
    AU.door&&AU.door();
    DLG.say('taxi','「到了，这边就是码头区。别在条子眼皮底下惹事。」',{name:'出租车',dur:2400});
  },
  /* 武器店：升级武器等级 / 改装 / 买手雷 */
  enterRange(){
    G.modal=true;HUD.hide();DLG.hideAll();
    const p=el('<div id="range" style="position:fixed;inset:0;z-index:80;background:rgba(8,12,16,.96);display:flex;flex-direction:column;align-items:center;justify-content:center">');
    document.body.appendChild(p);
    const toast=(t,c)=>{const d=el(`<div style="position:absolute;left:50%;bottom:18px;transform:translateX(-50%);background:rgba(0,0,0,.88);border:1px solid ${c||'#ffd98a'};padding:8px 18px;font-size:13px;color:${c||'#ffd98a'};z-index:90;white-space:nowrap;border-radius:4px">${t}</div>`);p.appendChild(d);setTimeout(()=>d.remove(),1400)};
    const menu=()=>{
      p.innerHTML='';
      p.appendChild(el(`<div style="font-size:11px;letter-spacing:8px;color:#7fd0ff;margin-bottom:6px">S H O O T I N G · R A N G E</div>`));
      p.appendChild(el(`<div style="font-size:clamp(22px,3vw,30px);font-weight:900;letter-spacing:4px;color:#fff;margin-bottom:24px">靶 场</div>`));
      const wrap=el('<div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center">');
      const items=[
        {n:'试 枪',ic:'🎯',d:'移动鼠标瞄准，点击射击靶子',fn:()=>shootGame()},
        {n:'改装武器',ic:'🔧',d:'调整武器配件与等级',fn:()=>{close();ARMORY.panel('models',()=>this.enterRange())}}
      ];
      for(const it of items){
        const c=el(`<div style="width:200px;height:180px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:.2s">
          <div style="font-size:42px">${it.ic}</div>
          <div style="font-size:17px;font-weight:800;color:#fff;margin-top:10px;letter-spacing:2px">${it.n}</div>
          <div style="font-size:12px;color:#8a94a6;margin-top:6px;text-align:center;padding:0 10px">${it.d}</div>
        </div>`);
        c.onmouseenter=()=>{c.style.background='rgba(127,208,255,.12)';c.style.borderColor='#7fd0ff'};
        c.onmouseleave=()=>{c.style.background='rgba(255,255,255,.04)';c.style.borderColor='rgba(255,255,255,.14)'};
        c.onclick=()=>{AU.uiSelect();it.fn()};
        wrap.appendChild(c);
      }
      p.appendChild(wrap);
      p.appendChild(el('<div style="margin-top:22px;font-size:12px;color:#6f7885">按 <b style="color:#fff">Esc</b> 返回漫游</div>'));
    };
    const shootGame=()=>{
      p.innerHTML='';
      const cv=el('<canvas width="640" height="400" style="background:#1a1f26;border:2px solid #2a3038;border-radius:8px;cursor:crosshair"></canvas>');
      const info=el('<div style="margin-bottom:10px;color:#fff;font-size:15px"></div>');
      p.appendChild(info);p.appendChild(cv);
      const ctx=cv.getContext('2d');
      let targets=[],score=0,time=30,last=performance.now(),over=false,mx=320,my=200;
      const spawn=()=>targets.push({x:60+Math.random()*520,y:60+Math.random()*280,r:22+Math.random()*16,vx:(Math.random()-.5)*1.6,vy:(Math.random()-.5)*1.6});
      for(let i=0;i<4;i++)spawn();
      const onMove=e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left)*(640/r.width);my=(e.clientY-r.top)*(400/r.height)};
      const onClick=()=>{if(over)return;AU.shot&&AU.shot();
        let hit=false;
        for(let i=targets.length-1;i>=0;i--){const t=targets[i];const dx=mx-t.x,dy=my-t.y;if(dx*dx+dy*dy<t.r*t.r){targets.splice(i,1);score+=10;hit=true;spawn();AU.hit&&AU.hit();break}}
        if(!hit)AU.miss&&AU.miss();
      };
      cv.addEventListener('mousemove',onMove);cv.addEventListener('click',onClick);
      let keyHandler;
      G.onKey=code=>{if(code==='Escape'){cleanup();menu()}};
      const cleanup=()=>{cv.removeEventListener('mousemove',onMove);cv.removeEventListener('click',onClick);G.onKey=null};
      const loop=()=>{if(!p.isConnected)return;
        const now=performance.now(),dt=(now-last)/1000;last=now;
        if(!over){time-=dt;if(time<=0){time=0;over=true}
          for(const t of targets){t.x+=t.vx;t.y+=t.vy;if(t.x<t.r||t.x>640-t.r)t.vx*=-1;if(t.y<t.r||t.y>400-t.r)t.vy*=-1}
        }
        info.textContent=`分数 ${score}　|　剩余 ${Math.ceil(time)}s　|　击中靶子得分`;
        ctx.fillStyle='#1a1f26';ctx.fillRect(0,0,640,400);
        // 远景靶子墙
        ctx.fillStyle='#252b33';ctx.fillRect(0,300,640,100);
        for(const t of targets){
          ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,7);ctx.fillStyle='#e8e4dc';ctx.fill();
          ctx.beginPath();ctx.arc(t.x,t.y,t.r*.65,0,7);ctx.fillStyle='#ff4747';ctx.fill();
          ctx.beginPath();ctx.arc(t.x,t.y,t.r*.3,0,7);ctx.fillStyle='#fff';ctx.fill();
        }
        // 准星
        ctx.strokeStyle='#7fd0ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mx-10,my);ctx.lineTo(mx+10,my);ctx.moveTo(mx,my-10);ctx.lineTo(mx,my+10);ctx.stroke();ctx.beginPath();ctx.arc(mx,my,6,0,7);ctx.stroke();
        if(over){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,640,400);ctx.fillStyle='#fff';ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillText('时间到！得分 '+score,320,180);ctx.font='16px sans-serif';ctx.fillStyle='#8a94a6';ctx.fillText('点击任意处返回靶场菜单',320,220);
          cv.onclick=()=>{cleanup();menu()}}
        requestAnimationFrame(loop)
      };
      loop();
    };
    const close=()=>{G.modal=false;G.onKey=null;p.remove();HUD.show({hp:true,money:SV.d.parts||0})};
    G.onKey=code=>{if(code==='Escape'){AU.uiBack();close()}};
    menu();
  },
  shopPanel(){
    if(SV.d.grenades==null)SV.d.grenades=3;
    const toast=(t,c)=>{const d=el(`<div style="position:absolute;left:50%;bottom:18px;transform:translateX(-50%);background:rgba(0,0,0,.88);border:1px solid ${c||'#ffd98a'};padding:8px 18px;font-size:13px;color:${c||'#ffd98a'};z-index:80;white-space:nowrap;border-radius:4px">${t}</div>`);p.appendChild(d);setTimeout(()=>d.remove(),1500)};
    const render=()=>{
      const parts=SV.d.parts||0;
      let body=`<div style="margin-bottom:12px;color:#ffd98a;font-size:14px">美元余额：<b style="font-size:18px">$${parts}</b>　|　手雷储备：<b>${SV.d.grenades}</b> <span style="opacity:.6;font-size:11px">（任务中携带）</span></div>`;
      body+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">';
      for(let wp=0;wp<7;wp++){
        const d=WDEF[wp],lv=WLV(wp),cost=WUPCOST(wp),mods=WMODS(wp),slots=WSLOTS(lv);
        const maxed=lv>=5;
        body+=`<div class="card" data-wp="${wp}" style="padding:12px"><div style="display:flex;justify-content:space-between;align-items:center">
          <b style="color:${['#8fd0ff','#ff8a5c','#c58bff','#7fe08a','#ffd24d','#5fd0ff','#ff9d3c'][wp]}">${WSTAT(wp).name}</b>
          <span style="color:#ffd24d">${'★'.repeat(lv)}${'☆'.repeat(5-lv)}</span></div>
          <div style="font-size:11px;opacity:.7;margin:4px 0">伤害 ${(WSTAT(wp).dmg).toFixed(0)} · 弹匣 ${WSTAT(wp).mag} · 改装槽 ${mods.length}/${slots}</div>`;
        // 升级
        body+=`<button class="upg-btn" data-upg="${wp}" style="width:100%;margin:6px 0;padding:6px;${maxed?'opacity:.4':''}">${maxed?'已满级':`升级 Lv${lv}→${lv+1} · $${cost}`}</button>`;
        // 改装
        body+='<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">';
        for(const k in d.mods){
          const on=mods.indexOf(k)>=0;
          body+=`<button class="mod-btn ${on?'on':''}" data-mod="${wp}|${k}" title="${d.mods[k].d}" style="flex:1;min-width:45%;padding:4px 6px;font-size:11px;${on?'background:rgba(127,224,138,.25);border-color:#7fe08a':''}">${on?'✓ ':''}${d.mods[k].n}</button>`;
        }
        body+='</div></div>';
      }
      body+='</div>';
      // 买手雷
      body+=`<div style="margin-top:12px;padding:10px;background:rgba(0,0,0,.3);border-radius:6px;display:flex;justify-content:space-between;align-items:center">
        <span>${typeof ARMORY!=='undefined'?ARMORY.model('g').n:'手雷'} <span style="color:#c58bff">×${SV.d.grenades}</span> <span style="opacity:.5;font-size:11px">（上限 9）</span></span>
        <button class="upg-btn" data-gren style="padding:6px 14px">买 1 颗 · $30</button></div>`;
      p.querySelector('.p-body').innerHTML=body;
      // 绑定
      p.querySelectorAll('[data-upg]').forEach(b=>b.onclick=()=>{
        const wp=+b.dataset.upg;const r=WUPGRADE(wp);
        if(r==='ok'){AU.uiSelect();toast(`${WDEF[wp].n} 升级成功！`,'#7fe08a')}
        else if(r==='poor'){AU.empty();toast('钱不够','#ff4747')}
        else if(r==='max'){AU.empty();toast('已满级','#ffd24d')}
        render();
      });
      p.querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>{
        const [wp,k]=b.dataset.mod.split('|');const r=WTOGGLE(+wp,k);
        if(r==='on'){AU.uiSelect();toast(`已装配：${WDEF[+wp].mods[k].n}`,'#7fe08a')}
        else if(r==='off'){AU.ui();toast('已拆卸','#80796d')}
        else if(r==='full'){AU.empty();toast('改装槽已满，先升级武器','#ff8a5c')}
        render();
      });
      p.querySelector('[data-gren]').onclick=()=>{
        if((SV.d.parts||0)<30){AU.empty();toast('钱不够','#ff4747');return}
        if(SV.d.grenades>=9){AU.empty();toast('手雷已满','#ffd24d');return}
        SV.d.parts-=30;SV.d.grenades++;SV.save();AU.uiSelect();toast('+1 手雷','#c58bff');render();
      };
    };
    const p=MENU.panel('🔫 武器店 · 潮汐军械','<div class="p-body"></div>');
    render();
  }
};
