/* ================= main.js 启动：开场视频自动播放 → 无缝进主菜单 ================= */
'use strict';
const BOOT={
  start(){
    IN.init();
    G.state='boot';
    // 进入即自动播放开场视频，无任何「点击进入 / 加载」过渡环节
    this.video();
  },
  video(){
    const v=document.getElementById('bootvid');
    // 纯播放：禁用一切控件 / 进度条 / 交互
    v.controls=false;v.removeAttribute('controls');v.disablePictureInPicture=true;
    v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
    v.setAttribute('controlslist','nodownload noplaybackrate nofullscreen');
    v.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:cover;background:#000;z-index:70;display:block;pointer-events:none;opacity:1;transition:opacity .5s';
    let done=false;
    const fin=()=>{
      if(done)return;done=true;
      removeEventListener('keydown',skipKey);
      const sk=document.getElementById('skipbtn');if(sk)sk.remove();
      try{v.pause()}catch(e){}
      v.style.opacity=0; // 极短淡出，无缝衔接主菜单，无额外过渡页
      setTimeout(()=>{v.style.display='none';
        if(G.state==='boot'){
          // 首次游玩：不进主页，直接走「九年前 · 江苏北通海门」标题卡 + 首劫过场 + 序章任务
          if(!SV.d.introSeen){FIRSTPLAY.start()}else{MENU.show()}
        }
      },480);
    };
    // 跳过开场：右下角低调按钮，或按 Esc / 空格 / 回车
    function skipKey(e){
      if(e.code==='Escape'||e.code==='Space'||e.code==='Enter')fin();
    }
    const skip=el(`<div id="skipbtn">跳过开场 <b>Esc</b></div>`);
    skip.style.cssText='position:fixed;right:22px;bottom:22px;z-index:76;padding:8px 14px;background:rgba(0,0,0,.45);color:rgba(255,255,255,.78);border:1px solid rgba(255,255,255,.22);border-radius:6px;font:600 12px "PingFang SC",sans-serif;letter-spacing:1px;cursor:pointer;pointer-events:auto;transition:background .2s,color .2s';
    skip.onmouseenter=()=>{skip.style.background='rgba(0,0,0,.72)';skip.style.color='#fff'};
    skip.onmouseleave=()=>{skip.style.background='rgba(0,0,0,.45)';skip.style.color='rgba(255,255,255,.78)'};
    skip.onclick=e=>{if(e&&e.stopPropagation)e.stopPropagation();fin()};
    document.body.appendChild(skip);
    addEventListener('keydown',skipKey);
    v.onended=fin;v.onerror=fin;
    v.src='开场.mp4';
    // 声音：优先带声自动播放；被浏览器拦截则静音起播 + 「开启声音」按钮，任意点击/按键也会立即解锁声音
    v.volume=1;
    const unmute=()=>{try{v.muted=false;v.volume=1}catch(e){}AU.ctx();AU.unlock();
      const b=document.getElementById('sndbtn');if(b)b.remove();
      removeEventListener('pointerdown',unmute);removeEventListener('keydown',unmute)};
    const showSoundBtn=()=>{
      if(document.getElementById('sndbtn'))return;
      const b=el(`<div id="sndbtn">🔊 点击开启声音</div>`);
      b.style.cssText='position:fixed;top:18px;right:18px;z-index:75;padding:10px 16px;background:rgba(0,0,0,.62);color:#fff;border:1px solid rgba(255,255,255,.32);border-radius:8px;font:600 14px "PingFang SC",sans-serif;cursor:pointer;pointer-events:auto';
      b.onclick=()=>{unmute();const pr=v.play();if(pr)pr.catch(()=>{})};
      document.body.appendChild(b);
    };
    addEventListener('pointerdown',unmute);addEventListener('keydown',unmute);
    // 完整播放：缓冲、加载元数据和视频时长都不会触发结束，只响应 ended
    v.loop=false;
    v.muted=false;
    const p=v.play();
    if(p)p.catch(()=>{ // 带声被拦截 → 静音起播 + 声音按钮
      v.muted=true;
      const p2=v.play();if(p2)p2.catch(()=>{fin()});
      showSoundBtn();
    });
    // 不设置固定秒数兜底，避免长视频尚未播完就被切入主菜单
  }
};

/* ================= 首次游玩：九年前 · 江苏北通海门 — 标题卡 + GTA5 风格首劫过场 ================= */
const FIRSTPLAY={
  start(){
    G.state='cut';MENU.hide();HUD.hide();DLG.hideAll();PHONE.close();
    AU.stopMusic();
    this.titleCard(['9  年  前','江 苏 · 北 通 · 海 门'],()=>this.cutscene());
  },
  /* 居中标题卡：黑底淡入淡出，GTA5 式地点/时间戳 */
  titleCard(lines,cb){
    const d=el(`<div id="fptitle" style="position:fixed;inset:0;background:#000;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity 1.1s">
      ${lines.map((l,i)=>`<div style="font-weight:300;letter-spacing:${i===0?'14px':'7px'};color:#e8e4dc;${i===0?'font-size:clamp(30px,4.4vw,52px)':'font-size:clamp(15px,2vw,23px);margin-top:18px;opacity:.62'}">${l}</div>`).join('')}
    </div>`);
    document.body.appendChild(d);
    requestAnimationFrame(()=>{d.style.opacity=1});
    setTimeout(()=>{d.style.opacity=0;setTimeout(()=>{d.remove();cb&&cb()},1100)},3400);
  },
  /* 高质量 GTA5 风格首劫过场：雨夜仓库外景 → 内景三人 → 冲突爆发 */
  cutscene(){
    const sc=[
      // —— 外景：雨夜老仓库 ——
      {trans:'fade'},{scene:'warehouse_ext'},{shot:'wide'},
      {say:['','江苏 · 北通 · 海门 · 九年前'],dur:2.6},
      {say:['','凌晨两点，雨下得像有人在天上往下泼水。'],dur:3.4},
      {shot:'medium'},
      {say:['','城郊老仓库，墙皮剥落，铁门上的锈比门还重。'],dur:3.4},
      {shot:'low'},
      {say:['','三个穷得叮当响的小子，盯上了里面一整柜私酒。'],dur:3.6},
      {trans:'dip'},{wait:.3},
      // —— 切到内景 ——
      {scene:'warehouse'},{shot:'wide'},
      {say:['','仓库里黑得能吞掉手电光。'],dur:2.8},
      {enter:'jiaxuan',x:.32,act:'walk'},
      {shot:'ots'},
      {say:['jiaxuan','都听着——'],act:'point'},
      {say:['jiaxuan','搬箱子，走人。看门的废话，直接干。'],act:'point'},
      {enter:'jiakai',x:.66,act:'walk'},
      {shot:'two'},
      {say:['jiakai','废话？'],act:'gesture'},
      {say:['jiakai','老子一个字都懒得跟他们逼逼。'],act:'gesture'},
      {shot:'close'},
      {say:['jiaxuan','信你个鬼。'],act:'point'},
      {say:['jiaxuan','我把话撂这——谁先开枪，谁自己扛。'],act:'point'},
      {enter:'laoweng',x:.86},
      {shot:'wide'},
      {say:['laoweng','……别扯了。'],name:'老温',act:'lean'},
      {say:['laoweng','巷口那辆面包车，蹲十五分钟没熄火——不对劲。'],name:'老温',act:'lean'},
      {move:'jiaxuan',x:.44},
      {shot:'ots'},
      {say:['jiaxuan','条子？'],act:'point'},
      {say:['laoweng','比条子还难缠。'],name:'老温',act:'gesture'},
      {say:['laoweng','是保安，还是收过黑钱的那种。'],name:'老温',act:'gesture'},
      {shot:'close'},
      {say:['jiakai','那敢情好，'],act:'gesture'},
      {say:['jiakai','干完顺手把他们的钱也卷了。'],act:'gesture'},
      {shake:4},
      {say:['jiaxuan','闭嘴，干活。'],act:'point',urgent:true},
      {say:['jiaxuan','老温，门口给我把住。'],act:'point'},
      {shot:'wide'},
      {move:'laoweng',x:.92},
      {burst:1},{shake:6},
      {trans:'cut'},{wait:.35},
      {scene:'black'},
      {say:['','没人知道，这一夜之后，三个人的人生全被打断重写。'],dur:4.2}
    ];
    CUT.run(sc,c=>{MAP.drawBackdrop()},()=>this.launch(),{skippable:false,title:'序章 · 老仓库那一夜'});
  },
  /* 过完过场，直接推进序章任务（不进主页） */
  launch(){
    G.state='story';G.chapter=0;STORY.cur=0;
    STORY.roamReturn=null;
    SV.d.cur=0;SV.d.char='jiaxuan';SV.d.introSeen=true;SV.save();
    ach('welcome');
    // 直接用 BANNER 引出任务名，再进 M.canteen
    BANNER.show('序章','老仓库那一夜','九年前的私酒劫案',()=>{
      M.canteen(win=>{
        SV.d.introSeen=true;SV.save();
        STORY.done(win);
      });
    });
  }
};

/* ---------- 全局电影化后期：暗角 / 颗粒 / 边缘色散 ---------- */
const POSTFX={
  vig:null,vw:0,vh:0,
  draw(){
    if(G.state==='boot')return;
    const w=W(),h=H();
    if(!this.vig||this.vw!==w||this.vh!==h){
      const g=ctx.createRadialGradient(w/2,h/2,h*.27,w/2,h/2,h*.8);
      g.addColorStop(0,'rgba(0,0,0,0)');
      g.addColorStop(.7,'rgba(0,0,0,.10)');
      g.addColorStop(1,'rgba(0,0,0,.44)');
      this.vig=g;this.vw=w;this.vh=h;
    }
    ctx.fillStyle=this.vig;ctx.fillRect(0,0,w,h);
    // 边缘轻微色散，增加镜头质感
    ctx.save();ctx.globalCompositeOperation='screen';
    const e=ctx.createLinearGradient(0,0,w,0);
    e.addColorStop(0,'rgba(255,45,45,.032)');e.addColorStop(.07,'rgba(255,45,45,0)');
    e.addColorStop(.93,'rgba(40,150,255,0)');e.addColorStop(1,'rgba(40,150,255,.032)');
    ctx.fillStyle=e;ctx.fillRect(0,0,w,h);ctx.restore();
    // 胶片颗粒
    ctx.save();ctx.globalAlpha=.028;
    const n=Math.min(90,Math.floor(w*h/26000));
    for(let i=0;i<n;i++){
      const x=(i*137+G.time*97)%w,y=(i*89+G.time*61)%h;
      ctx.fillStyle=i%2?'#000':'#fff';ctx.fillRect(x,y,1.2,1.2);
    }
    ctx.restore();
  }
};
/* ---------- 主循环 ---------- */
let lastT=performance.now();
function reportErr(e){
  try{console.error('[game]',e)}catch(_){}
  if(typeof document==='undefined')return;
  let b=document.getElementById('errbox');
  if(!b){
    b=document.createElement('div');b.id='errbox';
    b.style.cssText='position:fixed;left:10px;bottom:10px;z-index:9999;max-width:72vw;background:rgba(0,0,0,.88);border:1px solid #ff4747;color:#ffb3b3;font:11px/1.5 monospace;padding:8px 12px;white-space:pre-wrap;pointer-events:none;border-radius:4px';
    document.body.appendChild(b);
  }
  b.textContent=String((e&&e.stack)||e||'unknown error');
}
addEventListener('error',ev=>reportErr(ev.error||ev.message));
addEventListener('unhandledrejection',ev=>reportErr(ev.reason));
function loop(){
  const now=performance.now();
  let dt=Math.min((now-lastT)/1000,.05);lastT=now;
  dt*=.92; // 整体节奏放缓，避免过快
  if(!isFinite(dt)||dt<=0)dt=1/60; // 防止 NaN/0 把计时器卡死
  if(G.slow&&G.slow!==1)dt*=G.slow; // 全局子弹时间（CUT/剧情慢镜）
  G.dt=dt;G.time+=dt;
  try{
    ctx.clearRect(0,0,W(),H());
    if(G.mode){
      G.mode.update&&G.mode.update(dt);
      // 过场：点击画面推进 / 跳过
      if(IN.mclick&&G.mode&&G.mode.click)G.mode.click(IN.mx,IN.my);
      G.mode&&G.mode.draw&&G.mode.draw();
    }
    else if(G.state==='menu'){MAP.draw()}
    else if(G.state==='boot'){ctx.fillStyle='#050505';ctx.fillRect(0,0,W(),H())}
    else{MAP.draw()}
    POSTFX.draw();
  }catch(e){reportErr(e)}
  IN.mclick=false;
  requestAnimationFrame(loop);
}
// 键位分发统一在 IN.init 内处理（带 e.repeat 过滤）
// 漫游里手机回调
const _phoneCb=PHONE.show.bind(PHONE);
PHONE.show=function(mode,cb){
  if(mode==='contacts'&&!cb)cb=c=>ROAM.callContact(c);
  _phoneCb(mode,cb);
};
BOOT.start();
requestAnimationFrame(loop);
/* ---------- 自动存档：定时 + 页面隐藏前 ---------- */
setInterval(()=>{try{SV.save()}catch(e){}},6000);
addEventListener('beforeunload',()=>{try{SV.save()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)try{SV.save()}catch(e){}});
