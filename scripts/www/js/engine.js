/* ================= engine.js 玩法引擎：过场/横版枪战/赛车/制作/潜行/挖掘 ================= */
'use strict';

/* ---------- 自动电影导播：16 种独立运镜，按场景情绪/动作选择 ----------
   只输出镜头变换，不改剧情、台词与玩法判定。 */
const CINE={
  types:{
    establish:1,dolly:1,shoulder:1,low:1,overhead:1,dutch:1,orbit:1,whip:1,
    crash:1,macro:1,scope:1,crane:1,rack:1,drone:1,bullet:1,silhouette:1
  },
  sample(key,t){
    const q=1-Math.exp(-t*1.8),d=Math.exp(-t*3),sn=(v,a=1)=>Math.sin(t*v)*a;
    switch(key){
      case 'establish':return{z:.88+.1*q,x:-28+22*q,y:18-18*q,tilt:0,dof:.1};
      case 'dolly':return{z:1.05+.015*sn(.8),x:26*sn(.55),y:-4,tilt:0,dof:.25};
      case 'shoulder':return{z:1.2+.025*q,x:26,y:-16,tilt:0,dof:.8};
      case 'low':return{z:1.14+.04*q,x:-8,y:-54+12*q,tilt:-.025,dof:.5};
      case 'overhead':return{z:.84+.05*q,x:0,y:62-12*q,tilt:0,dof:.75};
      case 'dutch':return{z:1.08+.02*sn(1),x:8*sn(.8),y:-4,tilt:.085+.008*sn(.5),dof:.6};
      case 'orbit':return{z:1.04+.025*sn(.7),x:44*sn(.6),y:8*sn(.45),tilt:.018*sn(.6),dof:.35};
      case 'whip':return{z:1.12+.04*d,x:110*d,y:-8,tilt:.04*d,dof:.55};
      case 'crash':return{z:1.16+.1*d,x:12*sn(31)*d,y:8*Math.cos(t*27)*d,tilt:.045*sn(23)*d,dof:.85};
      case 'macro':return{z:1.6+.06*q,x:0,y:-24,tilt:0,dof:1};
      case 'scope':return{z:1.3+.05*q,x:12*sn(.3),y:-10,tilt:0,dof:.9};
      case 'crane':return{z:.92+.12*q,x:0,y:46-76*q,tilt:0,dof:.45};
      case 'rack':return{z:1.1+.09*q,x:28*(1-q),y:-8,tilt:0,dof:.55+.35*Math.abs(sn(1.4))};
      case 'drone':return{z:.8+.05*q,x:30*sn(.35),y:48+8*sn(.45),tilt:.01*sn(.4),dof:.3};
      case 'bullet':return{z:1.22+.08*q,x:8*sn(.6),y:-14,tilt:-.012*sn(.5),dof:.8};
      case 'silhouette':return{z:.86+.06*q,x:-18+18*q,y:12,tilt:0,dof:.15};
      default:return{z:1,x:0,y:0,tilt:0,dof:0};
    }
  },
  shot(sc,base){
    const maps={
      close:['macro','scope','rack','close'],wide:['establish','drone','crane','silhouette','wide'],
      two:['dolly','orbit','two'],ots:['shoulder','scope','ots'],low:['low','crash','low'],
      high:['overhead','crane','high'],top:['overhead','drone','top'],dutch:['dutch','whip','dutch'],
      extreme:['macro','rack','extreme']
    };
    const list=maps[base]||(this.types[base]?[base]:['establish','dolly','two']);
    const key=list[((sc.i||0)+(G.chapter||0))%list.length];
    sc.cineType=this.types[key]?key:null;sc.cineT=0;sc.cineX=0;sc.cineY=0;
    return this.types[key]?this.sample(key,0):(CUT.shots[key]||CUT.shots.close);
  },
  driveCombat(s,dt){
    s.cineT=(s.cineT||0)+dt;s.cineHold=Math.max(0,(s.cineHold||0)-dt);
    s.cineManualT=Math.max(0,(s.cineManualT||0)-dt);
    const p=s.p;if(!p){s.cineFrame=null;return}
    let forced=null;
    if(s.death)forced='crash';
    else if(s.exec)forced='macro';
    else if(s.slowT>0||s.autoSlowT>0)forced='bullet';
    else if(s.focusT>0)forced='crash';
    let want=forced||s.cineKey||'establish',calm=false;
    if(!forced&&s.cineManualT<=0){
      if(p.aim)want='shoulder';
      else if(!p.onG)want='crane';
      else if(p.hp/p.pmax<.28)want='dutch';
      else if(s.es.some(e=>e.boss&&!e.dead))want='low';
      else if(s.es.filter(e=>!e.dead&&Math.abs(e.x-p.x)<430).length>=4)want='orbit';
      else if(Math.abs(p.mvx)>300)want='dolly';
      else if(s.cineHold<=0){
        const seq=['establish','scope','silhouette','drone'];
        want=seq[(s.cineCycle||0)%seq.length];s.cineCycle=(s.cineCycle||0)+1;calm=true;
      }
    }
    if(want!==s.cineKey&&(forced||s.cineHold<=0||s.cineT>.75||!s.cineKey)){
      s.cineKey=want;s.cineT=0;s.cineHold=forced?.55:(calm?5:1.5);
    }
    s.cineFrame=this.sample(s.cineKey||'establish',s.cineT);
  },
  driveRoam(s,dt){
    if(s.inside){s.cineFrame=null;return}
    s.cineT=(s.cineT||0)+dt;s.cineHold=Math.max(0,(s.cineHold||0)-dt);
    s.cineManualT=Math.max(0,(s.cineManualT||0)-dt);
    let want=s.cineKey||'establish',calm=false;
    const walkSpd=Math.abs(s.p.x-(s._cinePX==null?s.p.x:s._cinePX))/Math.max(dt,.001);
    s._cinePX=s.p.x;
    if(s.cineManualT<=0){
      if(s.wanted>0)want=s.driving?'whip':'dutch';
      else if(s.driving)want=Math.abs(s.driving.vx||0)>300?'dolly':'drone';
      else if(DLG.shown())want='shoulder';
      else if(walkSpd>120)want='dolly';
      else if(s.cineHold<=0){
        const seq=['establish','silhouette','scope','drone','crane','orbit'];
        want=seq[(s.cineCycle||0)%seq.length];s.cineCycle=(s.cineCycle||0)+1;calm=true;
      }
    }
    if(want!==s.cineKey&&(s.cineHold<=0||s.cineT>.8||!s.cineKey)){
      s.cineKey=want;s.cineT=0;s.cineHold=calm?7:2.2;
    }
    s.cineFrame=this.sample(s.cineKey||'establish',s.cineT);
  }
};

/* ---------- 过场动画引擎（电影化：镜头语言 / 演员动作 / 转场 / 子弹时间 / 景深） ---------- */
const CUT={
  tints:['rgba(255,140,70,.10)','rgba(120,200,150,.08)','rgba(120,160,255,.09)','rgba(180,140,255,.08)','rgba(255,200,90,.07)','rgba(140,220,170,.08)','rgba(255,120,120,.08)','rgba(120,140,200,.12)','rgba(255,90,110,.10)','rgba(255,180,90,.10)'],
  // 镜头参数表：zoom / 视角偏移 / 是否倾斜 / 景深强度
  shots:{
    close:{z:1.4,y:-30,dof:1,s:'特写'},
    ots:{z:1.15,y:0,dof:.7,s:'肩越'},
    two:{z:1.06,y:0,dof:.2,s:'双人'},
    medium:{z:1.0,y:-10,dof:.3,s:'中景'},
    wide:{z:.92,y:10,dof:0,s:'全景'},
    low:{z:1.1,y:-60,dof:.6,s:'仰拍'},
    high:{z:1.0,y:40,dof:.8,s:'俯拍'},
    dutch:{z:1.05,y:0,dof:.5,s:'荷兰角',tilt:.09},
    top:{z:.85,y:60,dof:.9,s:'顶视'},
    extreme:{z:1.7,y:-20,dof:1,s:'极近'}
  },
  // 命名背景场景：过场中可通过 {scene:'bar'} 切换环境，避免一直只有对话没场景
  bgScenes:{
    warehouse:(ctx,w,h)=>{
      ctx.fillStyle='#1a1410';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#241a13';for(let i=0;i<8;i++){ctx.fillRect(i*w/8,0,3,h)}
      ctx.fillStyle='rgba(255,170,80,.12)';ctx.beginPath();ctx.arc(w*.7,h*.15,160,0,7);ctx.fill();
      ctx.fillStyle='#110c08';ctx.fillRect(0,h*.78,w,h*.22);
      ctx.strokeStyle='rgba(255,180,90,.08)';ctx.lineWidth=2;
      for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(i*w/6,0);ctx.lineTo(i*w/6+80,h*.78);ctx.stroke()}
    },
    warehouse_ext:(ctx,w,h)=>{
      // 雨夜仓库外景：深蓝夜空 + 细雨 + 远处仓库剪影 + 钠灯
      const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0a0e16');sky.addColorStop(.55,'#141b26');sky.addColorStop(1,'#0c1016');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      // 远处仓库剪影
      ctx.fillStyle='#0a0d12';ctx.fillRect(0,h*.52,w,h*.26);
      ctx.fillStyle='#070a0e';ctx.fillRect(w*.05,h*.4,w*.22,h*.38);ctx.fillRect(w*.3,h*.34,w*.3,h*.44);ctx.fillRect(w*.65,h*.46,w*.3,h*.32);
      // 屋顶轮廓
      ctx.fillStyle='#05070a';ctx.beginPath();ctx.moveTo(w*.3,h*.34);ctx.lineTo(w*.45,h*.26);ctx.lineTo(w*.6,h*.34);ctx.fill();
      // 钠灯暖光
      ctx.fillStyle='rgba(255,180,90,.18)';ctx.beginPath();ctx.arc(w*.18,h*.42,90,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,160,70,.22)';ctx.beginPath();ctx.arc(w*.78,h*.5,70,0,7);ctx.fill();
      // 仓库窗户零星灯光
      ctx.fillStyle='rgba(255,200,120,.5)';ctx.fillRect(w*.36,h*.42,8,10);ctx.fillRect(w*.42,h*.46,6,8);ctx.fillRect(w*.52,h*.4,7,9);
      // 地面湿反射
      ctx.fillStyle='#06080c';ctx.fillRect(0,h*.78,w,h*.22);
      ctx.fillStyle='rgba(255,180,90,.06)';ctx.fillRect(0,h*.78,w,3);
      // 雨丝
      ctx.strokeStyle='rgba(180,210,255,.18)';ctx.lineWidth=1;
      const t=performance.now()/1000;
      for(let i=0;i<90;i++){const x=(i*53+t*600)%w,y=((i*97+t*900)%h);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y+12);ctx.stroke()}
    },
    street:(ctx,w,h)=>{
      const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a3340');g.addColorStop(.6,'#3a4550');g.addColorStop(1,'#1c232b');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#3a4550';for(let i=0;i<5;i++){ctx.fillRect(i*w/5,h*.2,w/12,h*.6)}
      ctx.fillStyle='#1c232b';ctx.fillRect(0,h*.78,w,h*.22);
      ctx.fillStyle='rgba(255,220,140,.4)';for(let i=0;i<20;i++){ctx.fillRect(Math.random()*w,h*.3+Math.random()*h*.3,3,3)}
      ctx.fillStyle='rgba(255,220,140,.08)';for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(w*(.2+i*.2),h*.2,80,0,7);ctx.fill()}
    },
    bar:(ctx,w,h)=>{
      ctx.fillStyle='#1a0f14';ctx.fillRect(0,0,w,h);
      const g=ctx.createRadialGradient(w*.5,h*.4,40,w*.5,h*.4,w*.7);
      g.addColorStop(0,'rgba(255,80,120,.22)');g.addColorStop(1,'rgba(80,30,50,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#2a1a20';ctx.fillRect(0,h*.72,w,h*.28);
      ctx.fillStyle='rgba(255,150,80,.18)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(w*(.25+i*.25),h*.1,40,0,7);ctx.fill()}
    },
    office:(ctx,w,h)=>{
      ctx.fillStyle='#e8e4dc';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#cfc9bd';ctx.fillRect(0,h*.7,w,h*.3);
      ctx.fillStyle='#8a7a60';ctx.fillRect(w*.1,h*.3,w*.3,h*.4);
      ctx.fillStyle='#b0a48a';ctx.fillRect(w*.15,h*.32,w*.2,h*.15);
      ctx.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<3;i++){ctx.fillRect(w*.6+i*60,h*.2,40,h*.5)}
    },
    rooftop:(ctx,w,h)=>{
      const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0c1830');g.addColorStop(.5,'#2a3a55');g.addColorStop(1,'#1a2538');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#f0e8c8';for(let i=0;i<30;i++){ctx.fillRect(Math.random()*w,Math.random()*h*.4,2,2)}
      ctx.fillStyle='#2a3038';ctx.fillRect(0,h*.75,w,h*.25);
      ctx.fillStyle='rgba(255,200,120,.1)';ctx.fillRect(0,h*.7,w,4);
    },
    subway:(ctx,w,h)=>{
      ctx.fillStyle='#16181c';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#23262c';ctx.fillRect(0,h*.6,w,h*.4);
      ctx.fillStyle='rgba(120,180,255,.15)';for(let i=0;i<3;i++){ctx.fillRect(w*.15+i*w*.3,0,8,h)}
      ctx.fillStyle='rgba(255,220,150,.12)';ctx.fillRect(0,h*.5,w,3);
    }
  },
  run(script,drawFn,onEnd,opts={}){
    G.state='cut';
    if(!opts.title&&typeof STORY!=='undefined'&&STORY.chapters&&STORY.chapters[G.chapter]){
      const c=STORY.chapters[G.chapter];
      opts=Object.assign({title:c.no+' · '+c.n},opts);
    }
    const sc={script,i:0,t:0,drawFn,onEnd,opts,wait:0,skippable:opts.skippable!==false,
      actors:{},order:[],speak:null,lb:0,zoom:.92,tx:0,ty:0,tilt:0,shakeT:0,burst:null,
      fade:1,trans:1,transType:'fade',slow:0,bgFn:drawFn,grain:Math.random()*100,dof:0,punch:0,trauma:0,ending:false,endT:0,
      camT:{z:.92,x:0,y:0,tilt:0,dof:0}};
    document.body.classList.add('cutmode');
    G.mode={update:(dt)=>{sc.dt=dt;sc.t+=dt;
      // 收尾：淡出到黑再真正交还控制权，避免硬切
      if(sc.ending){sc.endT+=dt;sc.fade=Math.max(sc.fade,Math.min(1,sc.endT*3));
        if(sc.endT>=.36)this.fin(sc);return}
      if(!isFinite(sc.wait))sc.wait=0;
      if(sc.trans>0)sc.trans-=dt*2.4;
      if(sc.fade>0)sc.fade-=dt*1.6;
      if(sc.shakeT>0)sc.shakeT-=dt;
      if(sc.trauma>0)sc.trauma=Math.max(0,sc.trauma-dt*1.9);
      if(sc.slow>0){sc.slow-=dt/(G.slow||1);if(sc.slow<=0){sc.slow=0;G.slow=1}}
      sc.punch=Math.max(0,sc.punch-dt*2.4);
      sc.lb=lerp(sc.lb,1,.08);
      // 镜头追踪说话者
      const spk=sc.speak&&sc.actors[sc.speak]?sc.actors[sc.speak]:null;
      const tx=spk?(spk.x-W()/2)*.16:0;
      const ty=spk?((spk.y-60)-H()/2)*.1:0;
      sc.camT.x=lerp(sc.camT.x,tx,.05);
      sc.camT.y=lerp(sc.camT.y,ty,.05);
      sc.tx=lerp(sc.tx,sc.camT.x,.06);
      sc.ty=lerp(sc.ty,sc.camT.y,.06);
      if(sc.cineType){
        sc.cineT=(sc.cineT||0)+dt;
        const cf=CINE.sample(sc.cineType,sc.cineT);
        sc.cineX=cf.x;sc.cineY=cf.y;sc.camT.z=cf.z;sc.camT.tilt=cf.tilt;sc.camT.dof=cf.dof;
      }else{sc.cineX=0;sc.cineY=0}
      const _zt=sc.camT.z,_dz=_zt-sc.zoom;
      sc.zoom=lerp(sc.zoom,_zt,_dz>0?.075:.045);
      sc.tilt=lerp(sc.tilt,sc.camT.tilt,.06);
      sc.dof=lerp(sc.dof,sc.camT.dof,.05);
      // 演员插值
      for(const k in sc.actors){const a=sc.actors[k];
        a.x=lerp(a.x,a.tx,.12);a.y=lerp(a.y,a.ty,.12);
        a.alpha=lerp(a.alpha,a.talpha,.1);
        a.ph+=dt*(a.act==='walk'||a.act==='run'?1.6:.55);
        a.moving=Math.abs(a.tx-a.x)>3;
        a.scale=lerp(a.scale,a.tscale,.09);
        a.actT=(a.actT||0)+dt;
        // 动作计时器
        if(a.actT> (a.act==='punch'||a.act==='kick'||a.act==='point'?.35:.5)){
          if(a.act==='punch'||a.act==='kick'||a.act==='point'||a.act==='gesture'||a.act==='rear'){
            if(a.actLoop)a.actT=0;else a.act='idle';
          } else a.actT=0;
        }
      }
      // 过场随机互动：非阻塞按键提示，增加参与感（不影响剧情推进）
      if(!sc.qte&&sc.i>0&&sc.i<sc.script.length-1&&Math.random()<dt*.12){
        const ks=[['KeyJ','J','保持平衡！'],['KeyG','G','稳住！'],['KeyJ','J','跟上动作！'],['KeyG','G','抓住！']];
        const kk=ks[irand(0,ks.length-1)];
        sc.qte={key:kk[0],label:kk[1],text:kk[2],t:0,limit:1.9,flash:0};
      }
      if(sc.qte){sc.qte.t+=dt;if(sc.qte.flash>0)sc.qte.flash-=dt;if(sc.qte.t>sc.qte.limit)sc.qte=null}
      const s=sc.script[sc.i];
      if(!s){sc.ending=true;sc.endT=0;return}
      if(sc.wait>0){sc.wait-=dt;if(sc.wait<=0){sc.wait=0;this.next(sc)}return}
      this.exec(sc,s);
    },draw:()=>this.draw(sc),
      // 点击画面也能推进对白（GTA 式）
      click:()=>{if(!sc.skippable)return;DLG.hideAll();this.next(sc)},
      onKey:c=>{
        if(sc.qte&&c===sc.qte.key){sc.qte.flash=.22;G.setShake(2);AU.ok&&AU.ok();sc.qte=null;return}
        if(!sc.skippable)return;
        if(c==='Escape'){this.fin(sc);return} // 跳过整段过场
        if(c==='Space'||c==='Enter'||c==='KeyE'){DLG.hideAll();this.next(sc)}
      }};
  },
  ensureActor(sc,who){
    if(!who||who===''||who==='system'||sc.actors[who])return;
    const n=Object.keys(sc.actors).length;
    const spots=[.3,.7,.5,.16,.84,.62,.38,.22,.78];
    const sx=spots[n%spots.length];
    const npcC={zhu:'#c58bff',wuji:'#ff4747',ren:'#ff7fb1',laoweng:'#8a94a6',lichun:'#d8c478',lu:'#7fb0ff',xuncha:'#ff8a5c',wuji2:'#e04040'};
    const c=CH[who]?CH[who].c:(npcC[who]||'#8a94a6');
    sc.actors[who]={who,x:W()*(sx<.5?-.2:1.2),tx:W()*sx,y:H()*.8,ty:H()*.8,alpha:0,talpha:.92,
      scale:.9,tscale:1,c,ph:rand(0,6),seed:n*2.4,moving:true,act:'walk',actT:0,actLoop:false,
      face:sx<.5?1:-1,band:who==='jiaxuan'?'#c03030':null};
    sc.order.push(who);
  },
  exec(sc,s){
    if(s.do){s.do();this.next(sc);return}
    if(s.wait){sc.wait=s.wait;return}
    // 转场
    if(s.trans){sc.transType=s.trans;sc.trans=1;if(s.trans==='zoom')sc.punch=1;this.next(sc);return}
    // 场景切换（换背景）
    if(s.scene){
      if(typeof s.scene==='function')sc.bgFn=s.scene;
      else if(s.scene==='black')sc.bgFn=()=>{ctx.fillStyle='#000';ctx.fillRect(0,0,W(),H())};
      else if(CUT.bgScenes[s.scene]){const key=s.scene;sc.bgFn=(c,w,h)=>CUT.bgScenes[key](c,w,h)}
      this.next(sc);return
    }
    // 子弹时间
    if(s.slow){sc.slow=s.slow;G.slow=.35;CINE.shot(sc,'bullet');this.next(sc);return}
    if(s.enter){this.ensureActor(sc,s.enter);const a=sc.actors[s.enter];
      if(s.x!=null)a.tx=W()*s.x; if(s.y!=null)a.ty=H()*s.y;
      a.act=s.act||'walk';a.actT=0;a.face=s.face||(a.tx<W()/2?1:-1);a.talpha=.92;
      this.next(sc);return}
    if(s.move){const a=sc.actors[s.move];if(a){
      if(s.x!=null)a.tx=W()*s.x; if(s.y!=null)a.ty=H()*s.y;
      if(s.act){a.act=s.act;a.actT=0;a.actLoop=!!s.loop}
      if(s.face!=null)a.face=s.face;
    }this.next(sc);return}
    if(s.action){const a=sc.actors[s.action];if(a){a.act=s.act||'gesture';a.actT=0;a.actLoop=!!s.loop}this.next(sc);return}
    if(s.exit){const a=sc.actors[s.exit];if(a){a.act=s.act||'walk';a.tx=a.x+(a.x<W()/2?-W()*.35:W()*.35);a.talpha=0;setTimeout(()=>{if(sc.actors[s.exit]===a)delete sc.actors[s.exit]},1000)}this.next(sc);return}
    if(s.center){const a=sc.actors[s.center];if(a)a.tx=W()*.5;this.next(sc);return}
    if(s.look){const a=sc.actors[s.look];if(a&&s.toward){const t=sc.actors[s.toward];if(t)a.face=t.x<a.x?-1:1}this.next(sc);return}
    if(s.shake){G.setShake(s.shake);sc.shakeT=.4;sc.trauma=Math.min(1,(sc.trauma||0)+Math.min(.7,s.shake/16));CINE.shot(sc,'crash');this.next(sc);return}
    if(s.burst){sc.burst={t:s.burst,life:.5};this.next(sc);return}
    if(s.flash){sc.flash=s.flash||.3;this.next(sc);return}
    // 镜头
    if(s.shot){const sh=CINE.shot(sc,s.shot);
      sc.camT.z=sh.z;sc.camT.tilt=sh.tilt||0;sc.camT.dof=sh.dof;
      if(s.shotY!=null)sc.camT.y=s.shotY;
      this.next(sc);return}
    if(s.say){
      const say=s.say,who=say[0];
      this.ensureActor(sc,who);
      if(s.name&&sc.actors[who])sc.actors[who].name=s.name;
      sc.speak=who;
      // 说话者动作：手势/激动时指点
      const a=sc.actors[who];
      if(a&&s.act){a.act=s.act;a.actT=0;a.actLoop=!!s.loop}
      else if(a&&(s.urgent||s.yell)){a.act='rear';a.actT=0;a.actLoop=true}
      else if(a&&s.quiet){a.act='lean';a.actT=0;a.actLoop=true}
      else if(a&&Math.random()<.35){a.act='gesture';a.actT=0;a.actLoop=false}
      if(a&&s.face!=null)a.face=s.face;
      // 镜头：未指定则自动轮换分镜（特写/肩越/双人/中景/全景），避免一直说话没运镜
      const autoShots=['close','ots','two','medium','wide','low'];
      sc._shotIdx=(sc._shotIdx||0)+1;
      const shotKey=s.shot||autoShots[sc._shotIdx%autoShots.length];
      const shot=CINE.shot(sc,shotKey);
      sc.camT.z=shot.z;sc.camT.tilt=shot.tilt||0;sc.camT.dof=shot.dof||0;
      if(s.shotY!=null)sc.camT.y=s.shotY;
      // 非说话者后退变暗 + 景深模糊
      for(const k in sc.actors){const aa=sc.actors[k];
        const isSpk=k===who||(s.say2&&k===s.say2[0]);
        aa.talpha=isSpk?.92:.38;aa.tscale=isSpk?1:.86;
        if(isSpk)aa.ty=H()*.79;else aa.ty=H()*.83;
        if(!isSpk&&aa.act!=='walk'&&aa.act!=='run'&&Math.random()<.02)aa.act='idle';
      }
      DLG.say(who,say[1],{side:1,dur:s.dur,stay:!!s.stay,name:s.name||(CH[who]?CH[who].name:null),color:a?a.c:'#d8c478'});
      if(s.say2){this.ensureActor(sc,s.say2[0]);const a2=sc.actors[s.say2[0]];a2.act='listen';a2.actT=0;
        DLG.say(s.say2[0],s.say2[1],{side:2,dur:s.dur,stay:!!s.stay,color:a2?a2.c:'#d8c478'});}
      const d=s.dur||Math.max(2.1,say[1].length*.12)+1.0;
      sc.wait=d;return;
    }
    this.next(sc);
  },
  next(sc){
    // 下一条前的转场淡出（fade 黑场 / dip 压暗 / flash 闪白 / swipe 横移 / iris 圆形收束）
    const nx=sc.script[sc.i+1];
    if(nx&&nx.trans==='cut'){sc.trans=0}
    else if(nx&&(nx.trans==='fade'||nx.trans==='dip'||nx.trans==='flash'||nx.trans==='swipe'||nx.trans==='iris'||nx.trans==='glitch'||nx.trans==='blur'||nx.trans==='zoom'||nx.scene)){
      sc.trans=.7;sc.transType=nx.trans||'fade';if(nx.trans==='zoom')sc.punch=1;
    }
    sc.i++;sc.wait=0;if(sc.i>=sc.script.length){sc.ending=true;sc.endT=0}
  },
  fin(sc){if(sc._done)return;sc._done=true;document.body.classList.remove('cutmode');
    DLG.hideAll();G.slow=1;G.mode=null;sc.onEnd&&sc.onEnd()},
  actPose(a,dt){
    // 各动作的额外位移/旋转偏移
    const t=a.actT;
    let ox=0,oy=0,rot=0,st='idle',gun=false;
    if(a.act==='walk'||a.act==='run'){st=a.act;ox=Math.sin(t*16)*3}
    else if(a.act==='point'){st='idle';rot=Math.sin(t*10)*.04}
    else if(a.act==='gesture'){st='idle';rot=Math.sin(t*4.2)*.035;oy=Math.sin(t*6)*1.6}
    else if(a.act==='punch'){st='atk';rot=Math.sin(t*14)*.15;ox=8}
    else if(a.act==='kick'){st='kick'}
    else if(a.act==='lean'){st='idle';oy=6;rot=.06}
    else if(a.act==='sit'){st='idle';oy=20}
    else if(a.act==='rear'){st='idle';rot=-.08;oy=-4}
    else if(a.act==='listen'){st='idle';rot=Math.sin(t*2.6)*.022;oy=Math.sin(t*3.4)*1.1}
    else if(a.act==='aim'){st='shoot';gun=true}
    else if(a.act==='fall'){st='fall';rot=.5}
    else if(a.act==='lie'){st='dead';rot=.42;oy=18}
    else if(a.act==='rise'){st='idle'}
    else if(a.act==='turn'){st='idle'}
    return {ox,oy,rot,st,gun};
  },
  draw(sc){
    const w=W(),h=H();
    ctx.save();
    // 转场黑场
    if(sc.trans>0&&(sc.transType==='fade'||sc.transType==='dip')){
      ctx.fillStyle=`rgba(0,0,0,${sc.transType==='dip'?Math.min(1,sc.trans*.8):Math.min(.55,sc.trans*.3)})`;
      ctx.fillRect(0,0,w,h);
    }
    if(sc.trauma>0){
      const k=sc.trauma*sc.trauma,tt=sc.t*41;
      ctx.translate(Math.sin(tt*1.7)*9*k,Math.cos(tt*2.3)*9*k);
      ctx.rotate(Math.sin(tt*1.1)*.013*k);
    }
    // 镜头：缩放 + 缓慢呼吸 + 轻微手持 + 倾斜 + 平移
    const breathe=1+Math.sin(sc.t*.8)*.0045;
    ctx.translate(w/2+Math.sin(sc.t*1.7)*.9,h/2+Math.cos(sc.t*1.3)*.7);
    ctx.rotate(sc.tilt+Math.sin(sc.t*.55)*.0016);
    const _pz=1+(sc.punch||0)*.26;ctx.scale(sc.zoom*breathe*_pz,sc.zoom*breathe*_pz);
    ctx.translate(-w/2-sc.tx-(sc.cineX||0),-h/2-sc.ty-(sc.cineY||0));
    // 背景
    if(sc.bgFn)sc.bgFn(ctx,W(),H());
    else{ctx.fillStyle='#0d1210';ctx.fillRect(0,0,w,h)}
    // 章节色调
    ctx.fillStyle=this.tints[G.chapter||0]||'rgba(0,0,0,0)';ctx.fillRect(0,0,w,h);
    // 子弹时间：蓝色调 + 速度线
    if(sc.slow>0){
      ctx.fillStyle='rgba(80,130,200,.12)';ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='rgba(200,220,255,.25)';ctx.lineWidth=1;
      for(let i=0;i<14;i++){const yy=rand(0,h);ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy+rand(-30,30));ctx.stroke()}
    }
    // 浮尘
    ctx.fillStyle='rgba(255,255,255,.16)';
    for(let i=0;i<40;i++){
      const dx=(i*137+sc.t*(8+i%7*3))%(w+80)-40;
      const dy=(i*97+Math.sin(sc.t*.6+i)*30+h*.15)%(h*.75)+h*.1;
      ctx.fillRect(dx,dy,(i%4===0?2:1),(i%4===0?2:1));
    }
    // 聚焦暗场 + 景深
    if(sc.speak&&sc.actors[sc.speak]){
      const a=sc.actors[sc.speak];
      const ax=isFinite(a.x)?a.x:w/2, ay=isFinite(a.y)?a.y:h*.8;
      const dof=isFinite(sc.dof)?sc.dof:0;
      ctx.fillStyle=`rgba(0,0,0,${.18+dof*.18})`;ctx.fillRect(0,0,w,h);
      const sp=ctx.createRadialGradient(ax,ay-60,30,ax,ay-60,280+dof*80);
      sp.addColorStop(0,'rgba(0,0,0,0)');sp.addColorStop(1,`rgba(0,0,0,${.45+dof*.3})`);
      ctx.fillStyle=sp;ctx.fillRect(0,0,w,h);
    }
    // 演员（按 y 排序有遮挡感）
    const sorted=[...sc.order].map(k=>sc.actors[k]).filter(a=>a&&a.alpha>.02).sort((a,b)=>a.y-b.y);
    for(const a of sorted){
      ctx.globalAlpha=a.alpha;
      const isSpk=sc.speak===a.who;
      const sx=isFinite(a.x)?a.x:w/2, sy=isFinite(a.y)?a.y:h*.8;
      if(isSpk){
        const gl=ctx.createRadialGradient(sx,sy-52,8,sx,sy-52,104);
        gl.addColorStop(0,a.c+'55');gl.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=gl;ctx.beginPath();ctx.arc(sx,sy-52,104,0,7);ctx.fill();
      }
      const pose=this.actPose(a,sc.dt||.016);
      ctx.save();
      ctx.translate(sx+pose.ox,sy+pose.oy);
      ctx.rotate(pose.rot);
      ctx.scale(a.scale,a.scale);
      ctx.translate(-a.x,-a.y);
      drawSide(a.x,a.y,{c:a.c,c2:shade(a.c,-.32),h:104,face:a.face||(a.x<w/2?1:-1),
        st:pose.st,ph:a.ph,seed:a.seed,band:a.band,gun:pose.gun,talkT:isSpk?1:0});
      ctx.restore();
      // 动作特效：指点线 / 拳风
      if(a.act==='point'){
        ctx.strokeStyle=a.c+'aa';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(a.x+(a.face>0?30:-30),a.y-70);ctx.lineTo(a.x+(a.face>0?120:-120),a.y-70);ctx.stroke();
      }
      if(a.act==='punch'||a.act==='kick'){
        ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(a.x+(a.face>0?40:-40),a.y-60,30,-1,1);ctx.stroke();
      }
      if(isSpk){
        ctx.fillStyle=a.c;ctx.font='900 13px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.shadowColor=a.c;ctx.shadowBlur=12;
        ctx.fillText(a.name||(CH[a.who]?CH[a.who].name:a.who),a.x,a.y-124);ctx.shadowBlur=0;
      }
      ctx.globalAlpha=1;
    }
    // 爆发效果
    if(sc.burst){sc.burst.life-=.02;
      if(sc.burst.life<=0)sc.burst=null;
      else{ctx.globalAlpha=sc.burst.life;
        ctx.strokeStyle='#ffd24d';ctx.lineWidth=3;
        for(let i=0;i<12;i++){const ang=i*.523+sc.t;
          ctx.beginPath();ctx.moveTo(w/2+Math.cos(ang)*80,h*.4+Math.sin(ang)*80);
          ctx.lineTo(w/2+Math.cos(ang)*(80+60*(1-sc.burst.life)),h*.4+Math.sin(ang)*(80+60*(1-sc.burst.life)));ctx.stroke();}
        ctx.globalAlpha=1;}}
    // 闪光（枪击/爆炸瞬间）
    if(sc.flash){ctx.fillStyle=`rgba(255,250,220,${sc.flash})`;ctx.fillRect(0,0,w,h);sc.flash-=.06;if(sc.flash<0)sc.flash=0}
    ctx.restore();
    // 暗角（随镜头情绪加深）
    const vg=ctx.createRadialGradient(w/2,h/2,h*.28,w/2,h/2,h*(.86-sc.dof*.08));
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(.72,'rgba(0,0,0,.18)');vg.addColorStop(1,`rgba(0,0,0,${.66+sc.dof*.18})`);
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    // 胶片颗粒（漂移）
    const gseed=sc.grain+=.6;
    for(let i=0;i<130;i++){
      const gx=((i*97+gseed*3)%w),gy=((i*53+gseed*2.1)%h);
      ctx.fillStyle=i%3?'rgba(0,0,0,.09)':'rgba(255,255,255,.05)';
      ctx.fillRect(gx,gy,1,1);
    }
    // 极淡扫描线
    ctx.fillStyle='rgba(0,0,0,.045)';
    for(let y=0;y<h;y+=3)ctx.fillRect(0,y,w,1);
    // 开场淡入
    if(sc.fade>0){ctx.fillStyle=`rgba(0,0,0,${sc.fade})`;ctx.fillRect(0,0,w,h)}
    // 转场（外层）：fade/dip 黑场 · flash 闪白 · swipe 横移 · iris 圆形收束
    if(sc.trans>0){
      const tr=Math.min(1,sc.trans),ty=sc.transType;
      if(ty==='flash'){
        ctx.fillStyle=`rgba(255,255,246,${Math.min(.95,tr*1.15)})`;ctx.fillRect(0,0,w,h);
      }else if(ty==='swipe'){
        const e=1-tr*tr;
        const x=w*(1-e);
        ctx.fillStyle='#000';ctx.fillRect(0,0,Math.max(0,x),h);
        ctx.fillStyle='rgba(216,196,120,.55)';
        ctx.beginPath();ctx.moveTo(x+2,0);ctx.lineTo(x+14,0);ctx.lineTo(x-22,h);ctx.lineTo(x-34,h);ctx.closePath();ctx.fill();
      }else if(ty==='iris'){
        const a=sc.speak&&sc.actors[sc.speak];
        const ix=a?a.x:w/2,iy=a?a.y-55:h/2;
        const r=Math.max(1,(1-tr)*Math.hypot(w,h)*.72);
        ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.arc(ix,iy,r,0,Math.PI*2,true);
        ctx.fillStyle='#000';ctx.fill();ctx.restore();
      }else if(ty==='glitch'){
        const a=Math.min(1,tr);
        try{const cv=ctx.canvas,sl=10;
          for(let i=0;i<sl;i++){const sy=(h/sl)*i,sh=h/sl+1;
            const off=(i%2?1:-1)*rand(-26,26)*a;
            ctx.drawImage(cv,0,sy,w,sh,off,sy,w,sh);}
        }catch(e){}
        ctx.fillStyle=`rgba(0,0,0,${a*.55})`;
        for(let i=0;i<7;i++){ctx.fillRect(0,Math.random()*h,w,1+Math.random()*3)}
        ctx.fillStyle=`rgba(0,255,200,${a*.10})`;ctx.fillRect(0,0,w,h);
        ctx.fillStyle=`rgba(255,0,110,${a*.08})`;ctx.fillRect(0,0,w,h);
      }else if(ty==='blur'){
        const a=Math.min(1,tr);
        try{const cv=ctx.canvas;ctx.save();ctx.globalAlpha=a*.16;
          ctx.drawImage(cv,-7,0);ctx.drawImage(cv,7,0);
          ctx.drawImage(cv,0,-7);ctx.drawImage(cv,0,7);ctx.restore();
        }catch(e){}
        ctx.fillStyle=`rgba(0,0,0,${a*.55})`;ctx.fillRect(0,0,w,h);
        ctx.fillStyle=`rgba(120,180,255,${a*.06})`;ctx.fillRect(0,0,w,h);
      }else if(ty==='zoom'){
        const a=Math.min(1,tr);
        const vg=ctx.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,h*.75);
        vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,`rgba(0,0,0,${a*.5})`);
        ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
      }else if(ty!=='cut'){
        ctx.fillStyle=`rgba(0,0,0,${tr})`;ctx.fillRect(0,0,w,h);
      }
    }
    // 字幕可读性：底部压暗渐变
    if(sc.speak){
      const sg=ctx.createLinearGradient(0,h*.76,0,h);
      sg.addColorStop(0,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(0,0,0,.52)');
      ctx.fillStyle=sg;ctx.fillRect(0,h*.76,w,h*.24);
    }
    // 电影黑边（景深越强越压）
    const lb=Math.floor(h*(.068+Math.min(.026,sc.dof*.03))*sc.lb);
    if(lb>0){
      ctx.fillStyle='#000';ctx.fillRect(0,0,w,lb);ctx.fillRect(0,h-lb,w,lb);
      ctx.fillStyle='rgba(216,196,120,.5)';ctx.fillRect(0,lb,w,1.5);ctx.fillRect(0,h-lb-1.5,w,1.5);
    }
    if(sc.skippable&&sc.lb>.5){
      const ha=clamp((sc.t-1.2)/.8,0,1)*(.5+.18*Math.sin(sc.t*2.4));
      if(ha>0){ctx.globalAlpha=ha;
        ctx.fillStyle='#fff';ctx.font='11px sans-serif';ctx.textAlign='right';
        ctx.fillText('空格 / 点击 下一句 · Esc 跳过 ▶▶',w-24,h-16);
        ctx.globalAlpha=1;}
    }
    // 章节标题卡
    if(sc.opts&&sc.opts.title&&sc.t<3){
      const a=sc.t<.5?sc.t/.5:(sc.t>2.2?Math.max(0,(3-sc.t)/.8):1);
      const ex=Math.min(1,sc.t/.9);
      ctx.globalAlpha=a;
      ctx.textAlign='left';
      ctx.fillStyle='#d8c478';ctx.fillRect(44,lb+28,3,54);
      ctx.fillStyle='rgba(216,196,120,.2)';ctx.fillRect(62,lb+26,180*ex,1);
      ctx.fillStyle='#fff';ctx.font='900 22px "PingFang SC",sans-serif';
      ctx.fillText(sc.opts.title,62,lb+50);
      ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='11px sans-serif';
      ctx.fillText('BORN TO BE · 天生杀手',62,lb+70);
      ctx.globalAlpha=1;
    }
    // 子弹时间提示
    if(sc.slow>0){ctx.fillStyle='rgba(140,180,255,.7)';ctx.font='900 14px "PingFang SC",sans-serif';ctx.textAlign='center';ctx.fillText('— 子弹时间 —',w/2,h*.16)}
    // 过场随机互动提示（非阻塞）
    if(sc.qte){
      const q=sc.qte, qq=clamp(1-q.t/q.limit,0,1);
      ctx.save();ctx.textAlign='center';
      const pop=1+Math.max(0,q.flash)*1.5;
      ctx.translate(w/2,h*.6);ctx.scale(pop,pop);
      ctx.fillStyle='rgba(8,11,15,.8)';ctx.beginPath();ctx.roundRect(-130,-34,260,68,10);ctx.fill();
      ctx.strokeStyle='rgba(216,196,120,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-130,-34,260,68,10);ctx.stroke();
      ctx.fillStyle=q.flash>0?'#7fe08a':'#d8c478';ctx.font='900 23px "PingFang SC",sans-serif';
      ctx.fillText('按 '+q.label+' · '+q.text,0,2);
      ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(-108,16,216,4);
      ctx.fillStyle=q.flash>0?'#7fe08a':'#ffd24d';ctx.fillRect(-108,16,216*qq,4);
      ctx.restore();
    }
  }
};

/* ---------- 兼容层：旧版 drawActor 调用 → 横版精细小人 ---------- */
function drawActor(x,y,o={}){
  const f=o.face;
  const face=(typeof f==='number'&&Math.abs(f)>.01)?(Math.cos(f)>=0?1:-1):1;
  const st=o.dead?'dead':(o.hostage?'idle':(o.moving?'run':'idle'));
  drawSide(x,y,{
    c:o.c||'#4aa3ff',c2:o.c2,char:o.char,face,st,gun:!!o.gun,hair:o.hair,
    band:o.char==='jiaxuan'?'#c03030':null,
    ph:performance.now()/95,seed:(o.c||'x').length*3.1
  });
}

/* ================= 横版卷轴枪战 ================= */
/* 队友频道台词池：沿用既有台词，可自行增删 */
const BARK=[
  {who:'xinbo',text:'后面那辆黑轿车，从典当行就跟着我了。'},
  {who:'zhu',text:'三分钟。拿完就撤。'},
  {who:'jiaxuan',text:'要是撞上乌鸡，你们别管我，自己撤。'},
  {who:'jiakai',text:'条子到了！撤！'},
  {who:'xinbo',text:'操，被认出来了！先撤，改天再来。'}
];
const SHOOT={
  BARK,
  /* 战斗电影镜头：6 种机位（C 键循环） */
  views:[
    {n:'标准',z:1,y:0,tilt:0},
    {n:'近身',z:1.14,y:-16,tilt:0},
    {n:'广角',z:.88,y:0,tilt:0},
    {n:'低机位',z:.8,yf:.1,tilt:0},
    {n:'电影斜角',z:1.06,y:-8,tilt:.05},
    {n:'冲击仰拍',z:1.24,y:-30,tilt:-.03}
  ],
  start(cfg,onEnd){
    G.state='play';HUD.hide();DLG.hideAll();
    document.querySelectorAll('#mmenu,#locplate,.panel').forEach(e=>e.remove());
    MENU.hide();
    // 战斗段是章节首段，回到首段即整章重开，清除更靠后的检查点
    if(typeof STORY!=='undefined')STORY.cp=null;
    const arena=cfg.arena||{x:0,y:0,w:2400,h:700};
    // 更宽的横向世界：真正需要卷轴移动
    const worldW=Math.max(Math.round(arena.w*2),3600);
    const k=worldW/arena.w;
    const MX=v=>clamp((v-arena.x)*k+90,70,worldW-70);
    const p0=MX(cfg.px!=null?cfg.px:arena.x+120);
    const s={
      cfg,onEnd,over:false,t:0,camX:0,hitStop:0,slowT:0,slowCd:0,fade:1,
      worldW,blood:cfg.blood||'#c03028',bgTime:0,surviveT:0,spawnT:1.6,
      p:{x:p0,y:0,vy:0,vx:0,mvx:0,face:1,ph:0,hp:210,pmax:210,onG:true,jumps:0,
         shootCd:0,rollT:0,rollCd:0,rollDir:1,meleeT:0,meleeCd:0,inv:0,
         muzzle:0,state:'idle',combo:0,comboT:0,dead:false,
         meleeChain:0,meleeWin:0,slideT:0,slideCd:0,coyote:0,jbuf:0,
         kstreak:0,kstreakT:0,execT:0,airKickCd:0,
         // 0手枪 1霰弹 2冲锋 3刀 4突击步枪 5狙击枪 6轻机枪
         wp:0,ammo:[0,0,0,99,0,0,0],maxAmmo:[0,0,0,99,0,0,0],reloading:false,reloadT:0,
         crouched:false,grenades:SV.d.grenades==null?3:SV.d.grenades,grenCd:0,aim:false,
         focus:100,focusMax:100,skillCd:0,inspectT:0,stumble:0,rageT:0,ghostT:0,
         tgun:1,tbody:0,tgrit:0,tfocus:0,tagility:0,tstealth:0,tcharm:0},
      plats:[],es:[],pk:[],bs:[],parts:[],floats:[],allies:[],props:[],
      kills:0,need:cfg.killN||0,needPk:cfg.needPk||0,collected:0,
      wave:0,char:cfg.char||SV.d.char,bossKilled:false,
      hasBoss:false,heat:0,rearWarn:0,rearT:9,autoSlowT:0,autoSlowCd:0,escapeLock:0,
      cine:0,camZoom:1,chatterT:7,chatterSide:1,ambushT:8,wave2:false,wave3:false,vault:null,
      death:null,deathT:0,tracers:[],view:0,introT:.9,introLabel:cfg.obj||'任务开始',
      punch:0,focusT:0,focusX:null
    };
    s.hasBoss=(cfg.enemies||[]).some(e=>e.boss);
    G.lastCaught=false;
    // 天赋加成（不再给目标数加成，敌人总量已封顶）
    TALENT.applyStats(s.p);
    s.p.pmax+=s.p.tbody;s.p.hp=s.p.pmax;
    if(cfg.vaultAt!=null)s.vault={x:MX(cfg.vaultAt),opened:false,busy:false};
    if(cfg.survive)cfg.noAutoWin=true; // 坚守关：倒计时结束才算赢
    // 按武器等级/改装装填弹匣
    [0,1,2,4,5,6].forEach(i=>{const st=WSTAT(i);s.p.maxAmmo[i]=st.mag;s.p.ammo[i]=st.mag});
    s.p.maxAmmo[3]=99;s.p.ammo[3]=99;
    if(cfg.wp!=null){s.p.wp=clamp(cfg.wp,0,6)}
    // 跑酷地形：高低错落的平台 + 断档，逼你跳、翻滚、二段跳
    const pn=Math.max(4,Math.round(worldW/470));
    let px0=arena.x*k+200;
    for(let i=0;i<pn;i++){
      const pw=120+((i*37)%3)*52;
      const yo=-(96+((i*53)%5)*40);
      s.plats.push({x:px0,yOff:yo,w:pw,id:i+1});
      if(i%3===1)s.plats.push({x:px0+pw+64,yOff:yo-78,w:96,id:i+1});
      px0+=pw+(92+((i*29)%90));
    }
    // 敌人映射（避免重叠）；同屏杂兵总量封顶，只保留 BOSS
    const CAP=7;
    let raw=(cfg.enemies||[]).map(e=>Object.assign({},e,{wx:MX(e.x)}));
    raw.sort((a,b)=>a.wx-b.wx);
    if(raw.length>CAP){
      const boss=raw.filter(e=>e.boss),others=raw.filter(e=>!e.boss);
      const room=Math.max(2,CAP-boss.length);
      const picked=[],used=new Set();
      for(let i=0;i<room&&others.length;i++){
        let idx=Math.round(i*(others.length-1)/Math.max(1,room-1));
        if(used.has(idx))idx=(idx+1)%others.length;
        used.add(idx);picked.push(others[idx]);
      }
      raw=boss.concat(picked).sort((a,b)=>a.wx-b.wx);
    }
    raw.forEach((e,i)=>{
      let wx=e.wx;
      for(const o of s.es){if(Math.abs(o.x-wx)<120)wx=o.x+130}
      this.addEnemy(s,e,i,wx);
    });
    // 目标击杀数对齐实际人数，避免“永远打不完”
    if(s.need>0)s.need=Math.min(s.need,s.es.length);
    // 拾取物
    (cfg.pickups||[]).forEach(pk=>s.pk.push({x:MX(pk.x),y:pk.yOff!=null?pk.yOff:-40,type:pk.type,taken:false,bob:rand(0,6)}));
    // 可破坏物：玻璃窗 / 木箱 / 爆炸油桶 / 招牌；油桶可连锁引爆并改变战局
    const ptypes=['glass','crate','barrel','sign'];
    for(let i=0;i<Math.max(8,Math.round(worldW/430));i++){
      const x=240+i*(worldW/(Math.max(8,Math.round(worldW/430))+1))+rand(-60,60);
      const t=ptypes[i%4];
      s.props.push({x,y:t==='glass'?rand(-180,-90):(t==='sign'?rand(-200,-120):0),type:t,hp:(t==='crate'||t==='barrel')?2:1,gone:false,w:t==='glass'?70:(t==='sign'?80:(t==='barrel'?34:52)),h:t==='glass'?90:(t==='sign'?34:(t==='barrel'?58:44))});
    }
    // 队友
    (cfg.allies||[]).forEach((a,i)=>s.allies.push({char:a.char,i,x:p0-60-i*46,face:1,ph:rand(0,9),
      cd:rand(.3,.9),muzzle:0,hp:100}));
    // 默认带一名搭档：保证关卡里左右两侧有人实时说话
    if(!s.allies.length&&cfg.team!==false){
      const mate=['jiaxuan','jiakai','xinbo'].find(c=>c!==s.char)||'xinbo';
      s.allies.push({char:mate,i:0,x:p0-58,face:1,ph:rand(0,9),cd:rand(.4,1),muzzle:0,hp:100});
    }
    // 初始镜头
    s.camX=clamp(p0-W()*.32,0,Math.max(0,worldW-W()));
    HUD.show({obj:cfg.obj,hp:true,cross:true,kill:s.need||undefined});
    AU.music('combat',true,.52);
    HUD.keys('战斗操作',[['A / D','左右移动'],['C','切换电影视角'],['Q','角色技能 / 子弹时间'],['V','检视武器'],['E','保险箱互动'],['Shift','冲刺'],['空格','跳跃 / 二段跳'],['左键 / J','射击'],['右键','精确瞄准'],['F','近战连击'],['K','翻滚闪避'],['S','滑铲'],['R','换弹'],['G','手雷'],['1-7','切换武器'],['Ctrl','蹲下']]);
    HUD.prompt('A/D 移动 · <b>Q 技能</b> · V 检视 · 左键射击 · 右键瞄准 · F 连击 · K 翻滚 · 1-7 切枪 · G 手雷');
    setTimeout(()=>HUD.clearPrompt(),6000);
    if(cfg.intro)DLG.say(cfg.intro[0],cfg.intro[1],{dur:2600});
    G.mode={s,
      update:dt=>this.upd(s,dt),
      draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Escape'){
          if(s.over)return;
          s.paused=!s.paused;
          s.paused?AU.ui():AU.uiBack();
          if(s.paused)HUD.clearPrompt();
          return;
        }
        if(s.paused){if(c==='Backspace'){s.paused=false;this.abort(s)}return}
        if(c==='Space'||c==='KeyW'||c==='ArrowUp'){s.p.jbuf=.12}
        if(c==='KeyK')this.roll(s);
        if(c==='KeyF')this.melee(s);
        if(c==='KeyS'||c==='ArrowDown')this.slide(s);
        // 处决QTE：连按J积累次数
        if(c==='KeyJ'&&s.exec&&s.exec.state==='qte'){
          s.exec.press++;AU.beep(1200+s.exec.press*140,.06,'square',.09);
          if(s.exec.press>=s.exec.need)this.execFinish(s,true);
          return;
        }
        // 武器切换
        if(c==='Digit1')this.switchWp(s,0);
        if(c==='Digit2')this.switchWp(s,1);
        if(c==='Digit3')this.switchWp(s,2);
        if(c==='Digit4')this.switchWp(s,3);
        if(c==='Digit5')this.switchWp(s,4);
        if(c==='Digit6')this.switchWp(s,5);
        if(c==='Digit7')this.switchWp(s,6);
        if(c==='KeyR')this.reload(s);
        if(c==='KeyG')this.throwGrenade(s);
        if(c==='KeyQ')this.useSkill(s);
        if(c==='KeyV')this.inspect(s);
        if(c==='KeyE')this.vaultUse(s);
        if(c==='KeyC'){s.view=(s.view+1)%this.views.length;s.cineManualT=6;AU.uiSelect();
          s.floats.push({x:s.p.x,y:-160,t:this.views[s.view].n,life:.7,c:'#8fd0ff'})}
      }
    };
  },
  /* 生成一个敌人（初始布阵与增援共用） */
  addEnemy(s,e,i,wx){
    const types=e.type||(e.boss?'boss':(['rusher','thrower','shotgun','dasher','grenadier','sniper','berserker','shielded'][i%8]));
    const baseHP=types==='commander'?120:types==='dasher'?24:types==='shotgun'?40:types==='grenadier'?30:types==='sniper'?26:types==='berserker'?70:types==='shielded'?56:types==='rusher'?30:30;
    s.es.push({x:clamp(wx!=null?wx:e.x,120,s.worldW-90),y:0,vy:0,onG:true,face:-1,ph:rand(0,9),
      hp:e.hp||baseHP,mhp:e.hp||baseHP,
      spd:e.spd||(types==='commander'?72:types==='dasher'?150:types==='rusher'?96:types==='berserker'?110:types==='sniper'?40:types==='shotgun'?52:62),
      boss:!!e.boss,elite:!!e.elite||types==='commander',name:e.name,
      c:e.c||(types==='commander'?'#ffd24d':e.boss?'#ff7fb1':types==='dasher'?'#ffd24d':types==='shotgun'?'#ff8a5c':types==='grenadier'?'#c58bff':types==='sniper'?'#5fd0ff':types==='berserker'?'#ff3c3c':types==='shielded'?'#a0a0b0':types==='rusher'?'#ff6a5c':'#e0503c'),
      c2:e.c2,hair:e.hair,
      cd:rand(.6,1.6),dead:false,deadT:0,drop:e.drop,shootR:e.shootR||(types==='shotgun'?340:types==='sniper'?900:(types==='grenadier'||types==='commander')?560:460),
      dmg:e.dmg||(types==='commander'?8:types==='shotgun'?4:types==='sniper'?13:types==='berserker'?8:5),hurtT:0,aggro:false,type:types,
      jumpCd:rand(1,2.5),jumping:false,seed:i*2.3,
      dashT:0,dashCd:rand(1.5,3),dashDir:1,grenCd:rand(2,4),strafe:rand(0,6),strafeDir:1,
      shield:types==='shielded'});
  },
  /* 角色技能：Q 手动释放，不再是站着不动自动触发 */
  useSkill(s){
    const p=s.p;if(s.over||s.death||p.dead||p.skillCd>0)return;
    const sk=SKILLS.get();
    if(p.focus<35){s.floats.push({x:p.x,y:-165,t:'专注不足',life:.8,c:'#ff8a5c'});AU.empty();return}
    p.focus-=35;p.skillCd=sk.cd;AU.alert();G.setShake(6);
    s.punch=Math.max(s.punch||0,.5);
    if(sk.id==='bullet'){
      s.slowT=Math.max(s.slowT,2.8+p.tfocus*2);s.manualBullet=true;
      p.inv=Math.max(p.inv,.25);
      s.floats.push({x:p.x,y:-185,t:'子 弹 时 间',life:1.6,c:'#8fd0ff'});
      s.shockRing={x:p.x,y:this.gy()+p.y-55,t:0,life:.9};
    }else if(sk.id==='rage'){
      p.rageT=8+p.tfocus*1.5;AU.heart();
      s.floats.push({x:p.x,y:-185,t:'狂 暴',life:1.5,c:'#ff8a5c'});
      redFlash();
    }else{
      p.ghostT=2.6;p.inv=Math.max(p.inv,2.6);
      s.floats.push({x:p.x,y:-185,t:'幽 灵 步',life:1.4,c:'#c58bff'});
      AU.beep(1600,.18,'sine',.12);
    }
  },
  inspect(s){
    const p=s.p;if(s.over||s.death||p.wp===3)return;
    p.inspectT=1.15;AU.beep(520,.06,'triangle',.07);setTimeout(()=>AU.beep(880,.06,'triangle',.06),120);
    s.floats.push({x:p.x,y:-165,t:WSTAT(p.wp).name+' · 检视',life:.9,c:'#d8c478'});
  },
  vaultUse(s){
    const p=s.p;
    if(!s.vault||s.vault.opened||s.vault.busy)return;
    if(Math.abs(p.x-s.vault.x)>70){s.floats.push({x:s.vault.x,y:-150,t:'靠近保险箱',life:.8,c:'#ffd24d'});return}
    s.vault.busy=true;HUD.clearPrompt();
    const types=['timing','morse','keypad','wires','dial','laser'];
    ROBBERY.start({type:types[irand(0,types.length-1)],obj:'撬开保险箱',rounds:3},r=>{
      s.vault.busy=false;
      if(r.win){
        s.vault.opened=true;
        addParts(120);SV.save();
        s.floats.push({x:s.vault.x,y:-160,t:'保险箱打开 · +$120',life:2,c:'#7fe08a'});
        AU.ok();
      }else{s.floats.push({x:s.vault.x,y:-160,t:'锁死了，只能硬闯',life:1.6,c:'#ff6a5c'})}
      // 恢复战斗界面与循环
      G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),onKey:c=>this._key(s,c)};
      HUD.show({obj:s.cfg.obj,hp:true,cross:true,kill:s.need||undefined});HUD.hp(s.p.hp/s.p.pmax*100);
    });
  },
  _key(s,c){
    if(c==='Escape'){s.paused=!s.paused;s.paused?AU.ui():AU.uiBack();return}
    if(c==='KeyQ')this.useSkill(s);if(c==='KeyV')this.inspect(s);if(c==='KeyE')this.vaultUse(s);
    if(c==='KeyR')this.reload(s);if(c==='KeyG')this.throwGrenade(s);
    if(c==='KeyF')this.melee(s);if(c==='KeyK')this.roll(s);if(c==='KeyS'||c==='ArrowDown')this.slide(s);
    if(c==='Digit1')this.switchWp(s,0);if(c==='Digit2')this.switchWp(s,1);
    if(c==='Digit3')this.switchWp(s,2);if(c==='Digit4')this.switchWp(s,3);
    if(c==='Digit5')this.switchWp(s,4);if(c==='Digit6')this.switchWp(s,5);if(c==='Digit7')this.switchWp(s,6);
    if(c==='Space'||c==='KeyW'||c==='ArrowUp')s.p.jbuf=.12;
  },
  switchWp(s,n){const p=s.p;if(n<0||n>6||p.wp===n||p.reloading&&p.wp===n)return;
    clearTimeout(p._rt);p.reloading=false;p.reloadT=0;p.wp=n;AU.uiSelect();
    s.floats.push({x:p.x,y:-150,t:WSTAT(n).name,life:.9,c:'#8fd0ff'})},
  reload(s){const p=s.p;if(p.reloading||p.wp===3)return;
    const st=WSTAT(p.wp);
    if(p.ammo[p.wp]>=p.maxAmmo[p.wp])return;
    const wp=p.wp;p.reloading=true;p.reloadT=st.rel;AU.reload();
    clearTimeout(p._rt);
    p._rt=setTimeout(()=>{
      if(p.reloading&&p.wp===wp){p.ammo[wp]=p.maxAmmo[wp];p.reloading=false;p.reloadT=0}
    },st.rel*1000)},
  throwGrenade(s){const p=s.p;if(s.over||p.grenades<=0||p.grenCd>0)return;
    p.grenCd=1;p.grenades--;AU.swing();SV.d.grenades=p.grenades;SV.save();
    const gy=this.gy(),g=ARMORY.model('g'),sk=ARMORY.skin('g');
    s.bs.push({x:p.x,y:gy+p.y-60,vx:p.face*380,vy:-300,friendly:true,life:g.life,gren:true,dmg:g.dmg,radius:g.radius,gtype:g.type,stun:g.stun||0,burnTime:g.burn||0,skin:sk,grav:1500,trail:[]});
    s.floats.push({x:p.x,y:-150,t:g.n+' ×'+p.grenades,life:.8,c:sk.c})},
  abort(s){HUD.hide();HUD.clearPrompt();G.mode=null;G.state='menu';const cb=s.onEnd;cb&&cb({win:false,s})},
  jump(s){
    const p=s.p;if(s.over)return;
    if(p.onG||p.coyote>0){p.jumps=1;p.vy=-840;p.onG=false;p.coyote=0;AU.beep(700,.06,'square',.07);
      const n=7;for(let i=0;i<n;i++)s.parts&&s.parts.push({x:p.x,y:this.gy()+p.y,vx:rand(-90,90),vy:rand(-20,40),life:.35,c:'#b9c2b0',sz:rand(1,3),g:300});}
    else if(p.jumps<2){p.jumps++;p.vy=-720;p.onG=false;p.coyote=0;AU.beep(520,.06,'square',.07);
      const n=12;for(let i=0;i<n;i++)s.parts&&s.parts.push({x:p.x,y:this.gy()+p.y,vx:rand(-140,140),vy:rand(-40,20),life:.4,c:'#9fae94',sz:rand(2,4),g:260});}
  },
  roll(s){
    const p=s.p;if(s.over||p.rollCd>0||p.rollT>0)return;
    p.rollT=.3;p.rollCd=.55;p.inv=Math.max(p.inv,.34);p.rollDir=p.face;
    p.rollSpd=760;
    AU.noise(.16,.16,300);
    for(let i=0;i<12;i++)s.parts.push({x:p.x-p.face*10,y:rand(-20,0),vx:-p.face*rand(60,180),vy:rand(-80,20),life:.4,c:'#b9c2b0',sz:rand(2,5),g:200});
    // 完美闪避：翻滚瞬间若有敌人在前摇(t telegraph)，触发子弹时间+反击窗口
    let pd=false;
    for(const e of s.es){if(e.dead)continue;
      if((e.windup>0)&&Math.abs(e.x-p.x)<160&&Math.abs(e.y-p.y)<110){pd=true;e.windup=0;e.cd=Math.max(e.cd,.4);break}}
    if(pd){
      s.slowT=Math.max(s.slowT,.55);s.slowCd=0;
      p.counterT=.9;p.inv=Math.max(p.inv,.6);
      s.floats.push({x:p.x,y:-170,t:'完美闪避!',life:1.1,c:'#8fd0ff'});
      AU.beep(1500,.18,'sine',.14);G.setShake(4);
      s.hitStop=Math.max(s.hitStop,.06);
    }
  },
  slide(s){
    const p=s.p;if(s.over||!p.onG||p.slideCd>0||p.rollT>0)return;
    p.slideT=.4;p.slideCd=1.1;p.inv=Math.max(p.inv,.2);
    AU.noise(.22,.14,240);
    for(let i=0;i<14;i++)s.parts.push({x:p.x-p.face*rand(0,30),y:p.y,vx:-p.face*rand(80,240),vy:-rand(10,60),life:.4,c:'#cfd8c4',sz:rand(2,5),g:200});
    // 滑铲撞击
    for(const e of s.es){if(e.dead)continue;
      if(Math.abs(e.x-p.x-p.face*60)<70&&Math.abs(e.y-p.y)<90){
        this.dmgEnemy(s,e,18,p.face*420);G.setShake(5);
        s.floats.push({x:e.x,y:-140,t:'滑铲!',life:.8,c:'#8fd0ff'});
      }}
  },
  melee(s){
    const p=s.p;if(s.over||p.meleeCd>0||s.exec)return;
    const ks=WSTAT(3); // 刀具等级/改装
    // 处决QTE：残血(≤25%)非BOSS敌人在近身处，按F触发慢镜头处决
    if(p.onG){
      for(const e of s.es){if(e.dead||e.boss)continue;
        if(e.hp/e.mhp<=.25&&Math.abs(e.x-p.x)<120&&Math.abs(e.y-p.y)<110){
          s.exec={e,press:0,need:2+((Math.random()*2)|0),t:2.6,state:'qte',camT:0};
          p.inv=Math.max(p.inv,.3);
          s.hitStop=Math.max(s.hitStop,.12);
          s.floats.push({x:e.x,y:-170,t:'处决! 连按 J',life:1.4,c:'#ff3c3c'});
          AU.beep(880,.18,'sawtooth',.14);
          return;
        }}
    }
    // 空中 → 飞踢
    if(!p.onG){
      if(p.airKickCd>0)return;
      p.airKickCd=.5;p.vy=420;p.vx=p.face*560;p.meleeT=.26;
      AU.noise(.12,.24,420);
      for(const e of s.es){if(e.dead)continue;
        if(Math.abs(e.x-p.x)<110*ks.meleeR&&Math.abs(e.y-p.y)<130){
          this.dmgEnemy(s,e,34*ks.dmg*(p.counterT>0?1.6:1),p.face*380);this.knifeFx(s,e,ks);G.setShake(8);
          s.floats.push({x:e.x,y:-150,t:'飞踢!',life:.9,c:'#ffd24d'});
        }}
      return;
    }
    // 地面三连击
    p.meleeChain=(p.meleeWin>0)?(p.meleeChain+1)%3:0;
    const chain=p.meleeChain;
    p.meleeCd=(chain===2?.4:.24)*ks.kcd;p.meleeT=.19;p.meleeWin=.55;
    AU.noise(.09,.2,460+chain*120);
    const rng=(chain===2?110:84)*ks.meleeR, dmg=(chain===2?44:(chain===1?30:24))*ks.dmg*(p.counterT>0?1.6:1);
    let hit=false;
    for(const e of s.es){if(e.dead)continue;
      if(Math.abs(e.x-p.x)<rng&&Math.abs(e.y-p.y)<110){
        hit=true;
        this.dmgEnemy(s,e,dmg,p.face*(chain===2?480:230));
        if(!e.dead)this.knifeFx(s,e,ks);
        G.setShake(chain===2?9:5);
      }}
    if(hit&&chain===2){s.hitStop=Math.max(s.hitStop,.1);
      s.floats.push({x:p.x+p.face*70,y:-150,t:'终结击!',life:1,c:'#ff6a5c'})}
    // 近战也能砸碎木箱
    for(const pr of s.props){if(pr.gone||pr.type!=='crate')continue;
      if(Math.abs(pr.x-p.x-p.face*40)<rng&&Math.abs(pr.y-p.y)<60){pr.hp=0;this.shatterProp(s,pr)}}
  },
  knifeFx(s,e,ks){
    if(ks.shock){e.stunT=1.2;AU.beep(1400,.08,'square',.1);
      s.floats.push({x:e.x,y:-160,t:'麻痹!',life:.7,c:'#8fd0ff'})}
    if(ks.bleed){e.bleedT=3;e.bleedAcc=0;
      s.floats.push({x:e.x,y:-145,t:'流血',life:.7,c:'#ff6a5c'})}
  },
  /* 处决QTE结算：success=true秒杀并触发子弹时间；false敌人反击 */
  execFinish(s,success){
    const ex=s.exec;if(!ex)return;
    const e=ex.e,p=s.p;
    if(success&&!e.dead){
      e.dead=true;e.deadT=0;s.kills++;HUD.kill(s.kills,s.need||s.es.length);
      if(s.kills>=20)ach('redmist');
      p.kstreak++;p.kstreakT=2.6;
      s.hitStop=.28;G.setShake(12);
      s.floats.push({x:e.x,y:-180,t:'处刑!!!',life:1.6,c:'#ff3c3c'});
      AU.beep(160,.3,'sawtooth',.22);AU.heart();
      for(let i=0;i<40;i++)s.parts.push({x:e.x,y:e.y-rand(10,80),vx:rand(-300,300),vy:rand(-360,60),life:rand(.5,1),c:i%3?s.blood:'#ffd98a',sz:rand(2,5),g:700});
      s.shockRing={x:e.x,y:this.gy()+e.y-55,t:0,life:.8};
      this.autoSlow(s,e.boss?'boss':'normal');
    }else if(!e.dead){
      // 失败：敌人反击
      p.inv=.4;p.hp-=12;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();G.setShake(9);
      e.x=clamp(e.x+p.face*60,60,s.worldW-60);
      s.floats.push({x:p.x,y:-170,t:'处决失败!',life:1,c:'#ff8a5c'});
    }
    s.exec=null;G.slow=1;
  },
  /* 可破坏物破碎：生成碎片粒子 + 音效，hp<=0 时移除 */
  shatterProp(s,pr){
    const colors={glass:['#bfe6ff','#8fd0ff','#d8f0ff'],crate:['#8a6a3a','#6a4a2a','#a88a5a'],barrel:['#ff6a3c','#ffd24d','#3a3f35'],sign:['#ff8a5c','#ffb347','#d8c478']};
    const col=colors[pr.type]||colors.crate;
    for(let i=0;i<(pr.type==='glass'?18:14);i++){
      s.parts.push({x:pr.x+rand(-pr.w/2,pr.w/2),y:pr.y+rand(-pr.h,0)+this.gy(),
        vx:rand(-220,220),vy:rand(-280,40),life:rand(.4,.8),c:col[irand(0,col.length-1)],sz:rand(2,5),g:700});
    }
    AU.noise&&AU.noise(pr.type==='glass'?.18:.22,pr.type==='glass'?.14:.18,pr.type==='glass'?1400:400);
    G.setShake(pr.type==='glass'?3:5);
    if(pr.hp<=0){pr.gone=true;
      s.floats.push({x:pr.x,y:pr.y-20,t:pr.type==='glass'?'玻璃碎了':pr.type==='crate'?'木箱爆了':pr.type==='barrel'?'油桶爆炸':'招牌掉了',life:.8,c:'#ffd24d'});
      if(pr.type==='barrel')this.explodeBarrel(s,pr)}
  },
  explodeBarrel(s,pr){
    const gy=this.gy(),x=pr.x,y=gy-30,p=s.p;
    G.setShake(13);AU.noise&&AU.noise(.36,.48,150);s.punch=Math.min(1,(s.punch||0)+.7);
    s.shockRing={x,y,t:0,life:.65};
    for(let i=0;i<48;i++){const a=rand(0,Math.PI*2),v=rand(90,520);
      s.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:rand(.35,.95),c:i%3?'#ff7a3c':'#ffe08a',sz:rand(2,7),g:520})}
    for(const e of [...s.es])if(!e.dead){const d=Math.abs(e.x-x);if(d<235)this.dmgEnemy(s,e,92*(1-d/360),Math.sign(e.x-x)*620,d<80?'head':'body')}
    if(p.inv<=0&&Math.abs(p.x-x)<145&&Math.abs(p.y)<130){p.inv=.55;p.hp-=16;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();if(p.hp<=0){this.lose(s);return}}
    // 近距离油桶会被冲击波连锁引爆
    for(const o of s.props)if(o!==pr&&o.type==='barrel'&&!o.gone&&Math.abs(o.x-x)<185){o.hp=0;this.shatterProp(s,o)}
  },
  /* 击杀特写：只做短暂停顿与镜头冲击，不再自动触发子弹时间（子弹时间由 Q 手动控制） */
  autoSlow(s,kind){
    if(s.autoSlowT>0||s.autoSlowCd>0)return;
    s.autoSlowT=kind==='boss'?.8:.5;s.autoSlowCd=1.6;
    s.p.focus=Math.min(s.p.focusMax,s.p.focus+(kind==='boss'?22:10));
    AU.heart();AU.beep(1200,.3,'sine',.12);
    const t=kind==='boss'?'BOSS 击杀':'最后一人倒下';
    s.floats.push({x:s.p.x,y:-175,t,life:1.2,c:'#8fd0ff'});
    s.shockRing={x:s.p.x,y:this.gy()+s.p.y-55,t:0,life:.9};
  },
  dmgEnemy(s,e,dmg,kx,zone){
    dmg*=(s.p.rageT>0?1.3:1)*s.p.tgun;
    // 盾兵：正面（朝向侧来的攻击）减伤 60%，背面正常
    if(e.shield&&!e.dead){
      const frontHit=(e.face>0&&kx<0)||(e.face<0&&kx>0)||(kx===0);
      if(frontHit){dmg*=.4;AU.shieldHit();s.floats.push({x:e.x,y:-140,t:'格挡!',life:.6,c:'#a0c0ff'})}
    }
    e.hp-=dmg;e.hurtT=.16;e.x=clamp(e.x+(kx||0)*.012,60,s.worldW-60);
    if(zone==='head')e.hurtT=.3;
    s.hitStop=Math.max(s.hitStop,.045);
    s.floats.push({x:e.x+rand(-8,8),y:rand(-130,-70),t:'-'+Math.round(dmg),life:.8,c:'#ffd98a'});
    for(let i=0;i<8;i++)s.parts.push({x:e.x,y:e.y-rand(20,80),vx:rand(-170,170),vy:rand(-200,40),life:rand(.3,.6),c:s.blood,sz:rand(2,4),g:600});
    AU.hit();
    if(e.hp<=0&&!e.dead){
      e.dead=true;e.deadT=0;s.kills++;HUD.kill(s.kills,s.need||s.es.length);
      if(s.kills>=20)ach('redmist');G.setShake(8);
      s.p.focus=Math.min(s.p.focusMax,s.p.focus+(e.boss?30:7));
      s.hitStop=e.boss?.22:.09;AU.beep(140,.16,'sawtooth',.18);
      if(e.boss){s.hitStop=Math.max(s.hitStop,.3);AU.heart()}
      // 电影镜头：击杀推镜、爆头/头目触发短暂特写
      s.punch=Math.min(1,(s.punch||0)+(e.boss?.7:zone==='head'?.42:.2));
      if(e.boss||zone==='head'){s.focusT=e.boss?.75:.4;s.focusX=e.x}
      // 连杀
      const pp=s.p;
      pp.kstreak++;pp.kstreakT=2.6;
      const streak={2:'双杀!',3:'三连杀!',4:'四连杀!!',5:'五连杀!!',6:'超神!!'};
      if(zone==='head')s.hsFlash=1; // 爆头：红色取景脉冲
      if(streak[pp.kstreak]||pp.kstreak>6){
        const txt=pp.kstreak>6?(pp.kstreak+' 连杀!!!'):streak[pp.kstreak];
        s.floats.push({x:pp.x,y:-190,t:txt,life:1.4,c:'#ff9d3c'});
        AU.ok();s.hitStop=Math.max(s.hitStop,.12);
        if(pp.kstreak>=3)s.banner={t:txt,life:1.3,c:pp.kstreak>=5?'#ff4747':'#ff9d3c',n:pp.kstreak};
      }
      for(let i=0;i<(e.boss?44:22);i++)s.parts.push({x:e.x,y:e.y-rand(10,70),vx:rand(-260,260),vy:rand(-320,60),life:rand(.4,.9),c:i%3?s.blood:'#ffd98a',sz:rand(2,5),g:700});
      // 击杀直接获得零件（BOSS / 精英更多）
      addParts(e.boss?25:(e.type==='berserker'||e.type==='shielded'?3:2));
      if(e.drop)s.pk.push({x:e.x,y:-40,type:e.drop,taken:false,bob:0});
      else if(!s.cfg.needPk){
        const r=Math.random();
        if(r<.18)s.pk.push({x:e.x,y:-30,type:'milk',taken:false,bob:0});
        else if(r<.42)s.pk.push({x:e.x,y:-30,type:'ammo',taken:false,bob:0});
        else if(r<.5)s.pk.push({x:e.x,y:-30,type:'grenade',taken:false,bob:0});
        else if(r<.64)s.pk.push({x:e.x,y:-30,type:'parts',taken:false,bob:0});
      }
      if(s.cfg.onKill)s.cfg.onKill(s,e);
      if(e.boss){s.bossKilled=true;this.autoSlow(s,'boss')}
      else{
        const alive=s.es.filter(x=>!x.dead).length;
        if(alive===0&&(!s.need||s.kills>=s.need||s.cfg.winAll))this.autoSlow(s,'last');
      }
      this.checkWin(s);
    }
  },
  checkWin(s){
    if(s.over||s.cfg.noAutoWin)return;
    if(s.hasBoss&&!s.bossKilled)return; // BOSS 没到，别想跑
    const alive=s.es.filter(e=>!e.dead).length;
    const killOK=!s.need||s.kills>=s.need;
    const pkOK=!s.needPk||s.collected>=s.needPk;
    const allDead=s.cfg.winAll&&alive===0;
    if(killOK&&pkOK&&(s.need||s.needPk||allDead))this.win(s);
  },
  win(s){
    if(s.over)return;s.over=true;HUD.hide();HUD.clearPrompt();AU.ok();
    // 任务完成奖励零件
    addParts(s.cfg.reward!=null?s.cfg.reward:Math.round(30+(s.kills||0)*2));SV.save();
    const cb=s.onEnd;setTimeout(()=>{G.mode=null;cb&&cb({win:true,s})},260);
  },
  lose(s){
    if(s.over)return;s.over=true;s.p.dead=true;s.p.state='dead';HUD.hide();redFlash();AU.heart();
    G.setShake(12);
    for(let i=0;i<30;i++)s.parts.push({x:s.p.x,y:-rand(10,80),vx:rand(-240,240),vy:rand(-300,60),life:rand(.5,1.1),c:s.blood,sz:rand(2,5),g:700});
    // GTA 式死亡演出：红闪 → 黑白静止 → 死亡/death → 等待玩家点击/按键
    s.death={caught:!!s.cfg.busted,t:0};s.deathT=0;s.deathDone=false;
    G.lastCaught=!!s.cfg.busted;
    // 等待玩家交互后才触发回调（画面冻结直到玩家操作）
    const cb=s.onEnd;
    const finish=()=>{if(s.deathDone)return;s.deathDone=true;
      removeEventListener('keydown',G._deathKey);G._deathKey=null;
      if(G._deathClick){document.removeEventListener('pointerdown',G._deathClick);G._deathClick=null}
      G.mode=null;setTimeout(()=>cb&&cb({win:false,s,caught:s.death.caught,death:true}),200)};
    G._deathKey=e=>{if(e.code==='KeyR'||e.code==='Enter'||e.code==='Space')finish()};
    G._deathClick=()=>finish();
    addEventListener('keydown',G._deathKey);
    document.addEventListener('pointerdown',G._deathClick);
  },
  gy(){return H()*.8},
  // 当前目标的世界坐标（用于镜头外目标指引）
  objectiveX(s){
    const pks=(s.pk||[]).filter(pk=>!pk.taken&&(!s.cfg.needPk||pk.type==='yogurt'));
    if(s.cfg.needPk&&pks.length){
      let best=null,bd=1e9;
      for(const pk of pks){const d=Math.abs(pk.x-s.p.x);if(d<bd){bd=d;best=pk.x}}
      return best;
    }
    let best=null,bd=1e9;
    for(const e of s.es){if(e.dead||e.deadT>0)continue;const d=Math.abs(e.x-s.p.x);if(d<bd){bd=d;best=e.x}}
    return best;
  },
  upd(s,dt){
    // 死亡/被捕演出：红闪 → 短暂正常 → 黑屏晕染 → 文字 → 回调
    // 注意：必须先于 s.over 判断，否则 lose() 设了 over 后演出会卡死在红屏
    if(s.death){
      s.t+=dt;s.deathT+=dt;G.slow=1;
      this.updFx(s,dt);
      return;
    }
    if(s.over){s.t+=dt;this.updFx(s,dt);return}
    if(s.paused)return; // 暂停：冻结全场
    s.t+=dt;s.bgTime+=dt;
    if(s.introT>0)s.introT-=dt;
    if(s.hitStop>0){s.hitStop-=dt;dt*=.16}
    if(s.autoSlowT>0){s.autoSlowT-=dt}else G.slow=1;
    if(s.autoSlowCd>0)s.autoSlowCd-=dt;
    if(s.slowT>0){s.slowT-=dt;G.slow=Math.min(G.slow,.42)}
    if(s.slowCd>0)s.slowCd-=dt;
    // 技能/专注/检视/踉跄计时
    const P=s.p;
    if(P.skillCd>0)P.skillCd-=dt;
    if(P.rageT>0)P.rageT-=dt;
    if(P.ghostT>0)P.ghostT-=dt;
    if(P.inspectT>0)P.inspectT-=dt;
    if(P.stumble>0)P.stumble-=dt;
    // 自动电影导播：处决/慢镜/击杀/瞄准/跳跃/BOSS/混战分别选机位
    CINE.driveCombat(s,dt);
    // 电影镜头冲击（击杀/爆炸/技能）与击杀特写计时
    if(s.punch>0)s.punch=Math.max(0,s.punch-dt*2.2);
    if(s.focusT>0)s.focusT=Math.max(0,s.focusT-dt);
    P.focus=Math.min(P.focusMax,P.focus+dt*(3.2+P.tfocus*1.5));
    // 低血量战术补给：每场一次，给玩家绕位、抢补给再反打的选择
    if(!s.supplied&&P.hp/P.pmax<.38){s.supplied=true;
      const sx=clamp(P.x+(P.x>s.worldW*.55?-180:180),80,s.worldW-80);
      s.pk.push({x:sx,y:-30,type:'milk',taken:false,bob:0},{x:sx+38,y:-30,type:'ammo',taken:false,bob:2});
      s.floats.push({x:sx,y:-175,t:'战术补给已落地',life:1.8,c:'#8fd0ff'});AU.alert()}
    if(s.vault&&!s.vault.opened&&Math.abs(P.x-s.vault.x)<70&&!s._vp){
      s._vp=true;HUD.prompt('按 <b>E</b> 撬开保险箱');}
    else if(s._vp&&(!s.vault||s.vault.opened||Math.abs(P.x-s.vault.x)>=70)){s._vp=false;HUD.clearPrompt()}
    // 队友频道（左右竖排交替，使用既有台词）
    s.chatterT-=dt;
    if(s.chatterT<=0&&s.allies.length){
      s.chatterT=rand(8,14);s.chatterSide=s.chatterSide===1?2:1;
      const bark=this.BARK[irand(0,this.BARK.length-1)];
      DLG.say(bark.who,bark.text,{name:'队友频道',side:s.chatterSide,dur:2600,color:s.chatterSide===1?'#ffb347':'#7fe08a'});
    }
    // 偷袭波次：从镜头外斜插进来
    s.ambushT-=dt;
    if(s.ambushT<=0&&!s.over&&s.kills>0){
      s.ambushT=rand(10,16);
      const n=1+(s.kills>s.need*.35?1:0)+(s.kills>s.need*.75?1:0);
      for(let i=0;i<n;i++){
        const sx=P.x+(Math.random()<.5?-1:1)*rand(520,760);
        this.addEnemy(s,{x:clamp(sx,120,s.worldW-90),y:0,type:Math.random()<.5?'rusher':'dasher'},irand(0,8));
      }
      s.floats.push({x:P.x,y:-190,t:'有人从侧面摸上来了!',life:1.5,c:'#ff6a5c'});
      AU.alert();
    }
    // 子弹横飞的氛围曳光（不造成伤害）
    if(Math.random()<dt*7){
      const fromLeft=Math.random()<.5;
      s.tracers.push({x:fromLeft?P.x-rand(300,700):P.x+rand(300,700),y:this.gy()+rand(-260,-20),
        vx:(fromLeft?1:-1)*rand(900,1500),vy:rand(-60,60),life:.5});
    }
    for(const tr of s.tracers){tr.x+=tr.vx*dt;tr.y+=tr.vy*dt;tr.life-=dt}
    s.tracers=s.tracers.filter(t=>t.life>0);
    // 电影黑边：BOSS 战 / 子弹时间 / 低血量时收拢
    const cineT=(s.slowT>0||P.hp/P.pmax<.28||s.es.some(e=>e.boss&&!e.dead)||(s.punch||0)>.35||s.focusT>0)?1:.25;
    s.cine=lerp(s.cine,cineT,1-Math.pow(.02,dt));
    // 处决QTE：强慢镜头 + 倒计时，超时失败
    if(s.exec){
      G.slow=.22;s.exec.t-=dt;s.exec.camT+=dt;
      if(s.exec.t<=0)this.execFinish(s,false);
    }
    if(s.fade>0)s.fade-=dt*1.6;
    const p=s.p,gy=this.gy();
    s.camShake=0;
    // 输入
    const ax=IN.axis();
    // 滚轮切枪
    if(IN.wheel){const d=Math.sign(IN.wheel);IN.wheel=0;this.switchWp(s,(p.wp+d+7)%7)}
    p.aim=IN.rdown&&p.wp!==3&&p.onG; // 右键精确瞄准
    let spd=(IN.keys.ShiftLeft?372:255)*(p.aim?.55:1); // Shift 冲刺 / 瞄准减速
    spd*=(1+p.tagility)*(p.ghostT>0?1.45:1)*(p.stumble>0?.42:1); // 灵活天赋 / 幽灵步 / 崴脚
    // 滑铲
    if(p.slideT>0){p.slideT-=dt;p.x+=p.face*640*dt;
      if(Math.random()<.5)s.parts.push({x:p.x-p.face*10,y:p.y,vx:-p.face*rand(60,160),vy:-rand(5,30),life:.25,c:'#cfd8c4',sz:rand(1,3),g:150});
    }
    else if(p.rollT>0){p.rollT-=dt;p.x+=p.rollDir*(p.rollSpd||760)*dt}
    else if(!p.dead){
      if(ax.x){p.face=ax.x>0?1:-1}
      // 静止或精确瞄准时，人物朝向跟随准星（左右都能打）
      if(!ax.x||p.aim){const aa=this.aimAngle(s);p.face=Math.cos(aa)>=0?1:-1}
      // 空中动量（飞踢惯性）
      if(!p.onG&&Math.abs(p.vx)>1){p.x+=p.vx*dt;p.vx*=(1-2.4*dt)}
      // 平滑加减速：人物更灵活顺手
      const tgt=ax.x*spd;
      p.mvx=lerp(p.mvx,tgt,1-Math.pow(.0009,dt));
      if(Math.abs(p.mvx)<6)p.mvx=0;
      p.x+=p.mvx*dt;
    }
    p.x=clamp(p.x,60,s.worldW-60);
    // 退路封锁：跳过太多时，前方被路障挡住，必须先清掉精英追兵
    if(s.escapeLock>0&&s.lockX!=null)p.x=Math.min(p.x,s.lockX);
    p.ph+=dt*(p.onG?(Math.abs(ax.x)>.1?1.35:.5):.35);
    // 土狼时间/跳跃缓冲
    if(p.onG)p.coyote=.11;else if(p.coyote>0)p.coyote-=dt;
    if(p.jbuf>0){p.jbuf-=dt;if(p.jbuf<=0){} if(p.onG||p.coyote>0||p.jumps<2){p.jbuf=0;this.jump(s)}}
    // 跳跃物理
    p.vy+=2500*dt;
    // 短跳：松开跳跃键上升减速
    if(p.vy<-220&&!(IN.keys.Space||IN.keys.KeyW||IN.keys.ArrowUp))p.vy+=2600*dt;
    const prevY=p.y;
    p.y+=p.vy*dt;
    const wasAir=!p.onG;
    p.onG=false;
    // 平台（仅从上方落下时踩住）
    if(p.vy>=0){
      for(const pl of s.plats){
        if(p.x>pl.x-16&&p.x<pl.x+pl.w+16&&prevY<=pl.yOff+2&&p.y>=pl.yOff){
          p.y=pl.yOff;p.vy=0;p.onG=true;p.jumps=0;p.vx=0;break;
        }}
    }
    if(p.y>=0){p.y=0;p.vy=0;p.onG=true;p.jumps=0;p.vx=0}
    if(wasAir&&p.onG){for(let i=0;i<9;i++)s.parts.push({x:p.x,y:p.y,vx:rand(-140,140),vy:rand(-40,40),life:.3,c:'#cfd8c4',sz:rand(2,4),g:260});G.setShake(2);
      // 落地有几率崴脚：短暂踉跄，速度骤降
      if(Math.abs(p.mvx)>170&&Math.random()<.08*(1-p.tagility*3)&&p.ghostT<=0){
        p.stumble=.6;p.mvx*=.25;
        s.floats.push({x:p.x,y:-150,t:'崴了一下!',life:.9,c:'#ff8a5c'});
        AU.noise&&AU.noise(.08,.18,200);G.setShake(5);
      }
    }
    if(p.onG&&Math.abs(ax.x)>.1&&Math.random()<.5)s.parts.push({x:p.x-p.face*8,y:p.y,vx:-p.face*rand(30,90),vy:-rand(10,50),life:.3,c:'#9fae94',sz:rand(1,3),g:200});
    // 状态
    p.state=p.dead?'dead':(p.stumble>0?'hurt':(p.rollT>0?'roll':(p.slideT>0?'slide':(!p.onG?(p.vy<0?'jump':'fall'):(p.crouched?'crouch':(Math.abs(ax.x)>.1?'run':'idle'))))));
    // 计时器
    if(p.meleeWin>0)p.meleeWin-=dt;
    if(p.slideCd>0)p.slideCd-=dt;
    if(p.airKickCd>0)p.airKickCd-=dt;
    if(p.kstreakT>0){p.kstreakT-=dt;if(p.kstreakT<=0)p.kstreak=0}
    if(p.grenCd>0)p.grenCd-=dt;
    if(p.reloadT>0)p.reloadT-=dt;
    // 蹲伏（Ctrl）
    p.crouched=!!(IN.keys.ControlLeft||IN.keys.ControlRight)&&p.onG;
    // 射击（按武器差异化）
    p.shootCd-=dt;p.muzzle=Math.max(0,p.muzzle-dt*6);
    // 空弹时按开火自动换弹（不用再手忙脚乱找 R）
    if(IN.mdown&&!p.reloading&&p.wp!==3&&p.ammo[p.wp]<=0)this.reload(s);
    const wantsFire=(IN.mdown||IN.keys.KeyJ)&&p.rollT<=0&&!p.dead&&!p.reloading&&p.wp!==3&&!s.exec;
    const spread=p.aim?.35:1; // 右键瞄准收束弹道
    if(wantsFire&&p.shootCd<=0){
      const wp=p.wp,ammo=p.ammo[wp];
      if(ammo<=0){p.shootCd=.2;AU.empty();return}
      p.ammo[wp]--;
      const ang=this.aimAngle(s);
      const bx=p.x+Math.cos(ang)*34, by=gy+p.y-52+Math.sin(ang)*34;
      const st=WSTAT(wp), sp=spread*st.spread;
      if(p.rageT>0){st.dmg*=1.35;st.cd*=.62} // 狂暴：更快更疼
      if(wp===1){ // 霰弹：真实型号的弹丸数、弹速和收束
        p.shootCd=st.cd;p.muzzle=1;AU.shotgun();G.setShake(7);
        const n=st.pellets,vel=st.speed||760;
        for(let k=0;k<n;k++){const off=k-(n-1)/2;const a=ang+off*.09*sp;
          s.bs.push({x:bx,y:by,vx:Math.cos(a)*vel*st.range,vy:Math.sin(a)*vel*st.range,friendly:true,life:.5*st.range,dmg:st.dmg,burn:st.burn,pierce:st.pierce,trail:[]});}
      }else{ // 手枪 / 冲锋枪 / 突击步枪 / 狙击枪 / 轻机枪
        p.shootCd=st.cd;p.muzzle=1;
        if(wp===0)AU.shot();else AU.smg();G.setShake(wp===5?9:wp===6?3:wp===0?3:2);
        const jitter=wp===5?.002:wp===0?.012:wp===4?.025:wp===6?.04:.04;
        const a=ang+rand(-jitter,jitter)*sp,vel=st.speed||1200;
        s.bs.push({x:bx,y:by,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel,friendly:true,life:wp===5?1.4:wp===0?1:.85,dmg:st.dmg,burn:st.burn,pierce:st.pierce,big:wp===5,trail:[]});
      }
      for(let i=0;i<4;i++)s.parts.push({x:bx,y:by,vx:Math.cos(ang+rand(-.6,.6))*rand(140,320),vy:Math.sin(ang+rand(-.6,.6))*rand(140,320),life:.12,c:'#ffd77a',sz:rand(2,4),g:0});
    }
    // 连击衰减
    if(p.comboT>0){p.comboT-=dt;if(p.comboT<=0)p.combo=0}
    if(p.meleeT>0)p.meleeT-=dt;
    if(p.meleeCd>0)p.meleeCd-=dt;
    if(p.rollCd>0)p.rollCd-=dt;
    if(p.inv>0)p.inv-=dt;
    if(p.counterT>0)p.counterT-=dt;
    // 队友
    for(const al of s.allies){
      const tx=p.x-58-al.i*40,ty=gy;
      al.x=lerp(al.x,clamp(tx,60,s.worldW-60),.06);
      al.face=p.face;
      al.ph+=dt*1.1;
      al.muzzle=Math.max(0,al.muzzle-dt*6);
      al.cd-=dt;
      if(al.cd<=0){
        let best=null,bd=700;
        for(const e of s.es){if(e.dead)continue;const d=Math.abs(e.x-al.x);if(d<bd){bd=d;best=e}}
        if(best){al.cd=rand(.45,.8);al.muzzle=1;
          const ang=angTo(al.x,gy-62,best.x,gy+best.y-54);
          s.bs.push({x:al.x+30,y:gy-62,vx:Math.cos(ang)*900,vy:Math.sin(ang)*900,friendly:true,life:.9,ally:true,trail:[]});
          AU.eshot();}
      }
    }
    // 敌人 AI
    for(const e of s.es){
      if(e.dead){e.deadT=(e.deadT||0)+dt;continue}
      if(e.y===undefined){e.y=0;e.vy=0;e.onG=true}
      if(e.hurtT===undefined)e.hurtT=0;
      if(e.type===undefined)e.type='thrower';
      if(e.jumpCd===undefined)e.jumpCd=rand(1,2);
      if(e.seed===undefined)e.seed=Math.random()*6;
      e.ph+=dt;e.hurtT=Math.max(0,e.hurtT-dt);
      if(e.legSlowT>0){e.legSlowT-=dt;e.spdMul=.45}else e.spdMul=1;
      // 状态：电击麻痹 / 龙息燃烧 / 流血
      if(e.stunT>0){e.stunT-=dt;e.ph+=dt*.4;continue}
      if(e.burnT>0){e.burnT-=dt;e.burnAcc=(e.burnAcc||0)+dt;
        if(e.burnAcc>=.3){e.burnAcc=0;this.dmgEnemy(s,e,3,0);
          if(e.dead)continue;
          s.parts.push({x:e.x+rand(-10,10),y:e.y-rand(10,70),vx:rand(-30,30),vy:-rand(30,80),life:.3,c:'#ff9d3c',sz:rand(2,3),g:-100})}}
      if(e.bleedT>0){e.bleedT-=dt;e.bleedAcc=(e.bleedAcc||0)+dt;
        if(e.bleedAcc>=.45){e.bleedAcc=0;this.dmgEnemy(s,e,2,0);
          if(e.dead)continue;
          s.parts.push({x:e.x+rand(-8,8),y:e.y-rand(10,60),vx:rand(-40,40),vy:rand(20,90),life:.35,c:s.blood,sz:rand(2,3),g:600})}}
      const ex=e.x,dx=p.x-e.x,ad=Math.abs(dx);
      if(ad<760)e.aggro=true;
      if(!e.aggro)continue;
      // 冲刺兵
      if(e.type==='dasher'){
        e.dashCd-=dt;
        if(e.dashT>0){
          e.dashT-=dt;e.x+=e.dashDir*620*dt;
          if(Math.random()<.6)s.parts.push({x:e.x-e.dashDir*20,y:e.y-40,vx:-e.dashDir*rand(40,120),vy:rand(-40,20),life:.25,c:'#ffd24d',sz:rand(2,4),g:100});
          // 冲刺撞击
          if(p.inv<=0&&Math.abs(p.x-e.x)<44&&Math.abs(p.y-e.y)<90){
            p.inv=.4;p.hp-=8;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();G.setShake(9);
            p.combo=0;e.dashT=0;
            s.floats.push({x:p.x,y:-140,t:'被撞!',life:.8,c:'#ff6a5c'});
            if(p.hp<=0){this.lose(s);return}
          }
        }else{
          e.face=dx>0?1:-1;
          if(ad>130)e.x+=Math.sign(dx)*e.spd*e.spdMul*dt;
          if(e.dashCd<=0&&ad<340&&ad>70){
            e.dashCd=rand(1.8,3);e.dashT=.32;e.dashDir=Math.sign(dx)||1;
            AU.noise(.14,.16,700);
            s.floats.push({x:e.x,y:e.y-150,t:'!',life:.5,c:'#ffd24d'});
          }
        }
        e.x=clamp(e.x,60,s.worldW-60);
        continue; // 冲刺兵不射击
      }
      // 身后追兵：不讲道理地死追，近了就揍
      if(e.type==='chaser'||e.rear){
        e.face=dx>0?1:-1;
        if(ad>54)e.x+=Math.sign(dx)*e.spd*e.spdMul*dt;
        e.x=clamp(e.x,60,s.worldW-60);
        e.cd-=dt;
        if(ad<70&&Math.abs(e.y-p.y)<95){
          if(e.windup>0){
            e.windup-=dt;
            if(e.windup<=0){e.cd=rand(.55,.9);
              if(p.inv<=0){p.inv=.28;p.hp-=4;HUD.hp(p.hp/p.pmax*100);redFlash();AU.punch();G.setShake(6);p.combo=0;
                s.floats.push({x:p.x,y:-140,t:'被追兵打中!',life:.7,c:'#ff6a5c'});
                if(p.hp<=0){this.lose(s);return}}
            }
          }else if(e.cd<=0){e.windup=.28;e.windupKx=Math.sign(dx)||1}
        }
        continue;
      }
      e.face=dx>0?1:-1;
      // 远程兵走位（保持射击距离+侧移）
      const want=e.boss?230:(e.type==='shotgun'?200:e.type==='sniper'?620:e.type==='grenadier'?420:e.type==='berserker'?0:200);
      if(e.type==='sniper'){
        // 狙击兵：远距离游走，架枪蓄力
        if(ad>want+80)e.x+=Math.sign(dx)*e.spd*e.spdMul*dt;
        else if(ad<want-80)e.x-=Math.sign(dx)*e.spd*e.spdMul*.7*dt;
        else e.x+=e.strafeDir*e.spd*e.spdMul*.4*dt;
      }else if(e.type==='berserker'){
        // 狂战士：不顾一切冲锋近战
        e.x+=Math.sign(dx)*e.spd*e.spdMul*dt;
      }else if(e.type==='thrower'||e.type==='shotgun'||e.type==='grenadier'||e.boss||e.type==='shielded'){
        e.strafe+=dt;
        if(e.strafe>rand(1.4,2.4)){e.strafe=0;e.strafeDir=Math.random()<.5?1:-1}
        if(ad>want+50)e.x+=Math.sign(dx)*e.spd*e.spdMul*dt;
        else if(ad<want-60)e.x-=Math.sign(dx)*e.spd*e.spdMul*.7*dt;
        else e.x+=e.strafeDir*e.spd*e.spdMul*.45*dt; // 侧移走位
      }else if(ad>want){
        e.x+=Math.sign(dx)*e.spd*e.spdMul*dt;
        if(e.type==='rusher'&&ad<300)e.x+=Math.sign(dx)*e.spd*e.spdMul*.7*dt;
      }else if(ad<100){e.x-=Math.sign(dx)*e.spd*e.spdMul*.5*dt}
      e.x=clamp(e.x,60,s.worldW-60);
      // BOSS 半血狂暴：提速、召唤打手
      if(e.boss&&!e.enraged&&e.hp<e.mhp*.5){
        e.enraged=true;e.spd*=1.4;e.dmg+=3;
        s.floats.push({x:e.x,y:-190,t:'BOSS 狂暴！',life:1.8,c:'#ff4747'});
        AU.alert();G.setShake(12);redFlash();
        for(let k=0;k<2;k++){
          s.es.push({x:clamp(e.x+(k?120:-120),90,s.worldW-90),y:0,vy:0,onG:true,face:-1,ph:rand(0,9),
            hp:30,mhp:30,spd:130,boss:false,name:'打手',c:'#ff8a5c',cd:rand(.4,1),dead:false,deadT:0,
            shootR:320,dmg:5,hurtT:0,aggro:true,type:'rusher',jumpCd:rand(1,2),jumping:false,seed:rand(0,6),
            dashT:0,dashCd:rand(1,3),dashDir:1,grenCd:2,strafe:rand(0,6),strafeDir:1});
        }
      }
      // 近战兵肉搏（带前摇 telegraph，可被玩家翻滚完美闪避）
      if(e.type==='rusher'&&ad<64&&Math.abs(e.y-p.y)<90){
        if(e.windup>0){
          e.windup-=dt;
          if(e.windup<=0){ // 前摇结束 → 出拳
            e.cd=rand(.7,1.1);
            if(p.inv<=0){p.inv=.3;p.hp-=e.dmg+2;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();G.setShake(7);p.combo=0;
              s.floats.push({x:p.x,y:-140,t:'挨揍!',life:.7,c:'#ff6a5c'});
              if(p.hp<=0){this.lose(s);return}}
          }
        }else if(e.cd<=0){e.windup=.32;e.windupKx=Math.sign(dx)||1;AU.noise(.05,.12,300)}
        e.cd-=dt;
      }
      // 狂战士：狂暴冲撞 + 重击
      if(e.type==='berserker'){
        e.dashCd-=dt;
        if(e.dashT>0){e.dashT-=dt;e.x+=e.dashDir*460*dt;
          if(Math.random()<.4)s.parts.push({x:e.x-e.dashDir*14,y:e.y-40,vx:-e.dashDir*rand(30,90),vy:rand(-30,10),life:.2,c:'#ff3c3c',sz:rand(2,4),g:120});
          if(p.inv<=0&&Math.abs(p.x-e.x)<50&&Math.abs(p.y-e.y)<90){
            p.inv=.5;p.hp-=e.dmg;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();G.setShake(11);p.combo=0;e.dashT=0;
            s.floats.push({x:p.x,y:-140,t:'狂暴冲撞!',life:.9,c:'#ff3c3c'});
            if(p.hp<=0){this.lose(s);return}
          }
        }else if(ad<80&&Math.abs(e.y-p.y)<90){
          if(e.windup>0){
            e.windup-=dt;
            if(e.windup<=0){e.cd=rand(.5,.8);
              if(p.inv<=0){p.inv=.35;p.hp-=e.dmg+4;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();G.setShake(9);p.combo=0;
                s.floats.push({x:p.x,y:-140,t:'重击!',life:.8,c:'#ff3c3c'});
                if(p.hp<=0){this.lose(s);return}}
            }
          }else if(e.cd<=0){e.windup=.4;e.windupKx=Math.sign(dx)||1;AU.noise(.06,.14,220)}
          e.cd-=dt;
        }else if(e.dashCd<=0&&ad<460&&ad>90){e.dashCd=rand(2,3.4);e.dashT=.42;e.dashDir=Math.sign(dx)||1;AU.noise(.18,.18,500)}
      }
      // 跳跃的敌人
      if(e.type==='rusher'){
        e.jumpCd-=dt;
        if(e.onG!==false&&e.jumpCd<=0&&ad<380&&ad>140){e.jumpCd=rand(1.4,2.4);e.vy=-620;e.onG=false;e.jumping=true}
      }
      if(!e.onG||e.vy){e.vy=(e.vy||0)+2200*dt;e.y+=e.vy*dt;
        if(e.y>=0){e.y=0;e.vy=0;e.onG=true;e.jumping=false;G.setShake(2);
          for(let i=0;i<6;i++)s.parts.push({x:e.x,y:0,vx:rand(-100,100),vy:rand(-50,20),life:.3,c:'#a9b49e',sz:2,g:250})}}
      // 手雷兵
      if(e.type==='grenadier'){
        e.grenCd-=dt;
        if(e.grenCd<=0&&ad<620&&ad>180){
          e.grenCd=rand(2.6,4);
          const a=angTo(e.x,gy+e.y-60,p.x,gy+p.y-40);
          const v=560;
          s.bs.push({x:e.x,y:gy+e.y-70,vx:Math.cos(a)*v,vy:Math.sin(a)*v-260,friendly:false,life:2.6,gren:true,dmg:16,grav:1300,trail:[]});
          AU.noise(.18,.14,360);
          s.floats.push({x:e.x,y:e.y-160,t:'手雷!',life:.7,c:'#c58bff'});
        }
        continue; // 手雷兵不用枪
      }
      // 精英指挥：附近敌人射速提升，玩家可优先击倒指挥来拆解阵型
      const commander=s.es.some(a=>a!==e&&!a.dead&&a.type==='commander'&&Math.abs(a.x-e.x)<390);
      e.commanded=commander;
      // 攻击
      e.cd-=dt*(commander?1.42:1);
      if(e.cd<=0&&ad<e.shootR&&Math.abs(e.y-p.y)<160){
        const by=gy+e.y-58;
        if(e.type==='sniper'){
          // 狙击：蓄力后发射高伤穿甲弹
          e.charge=(e.charge||0)+dt;
          if(e.charge>=1.1){
            e.cd=rand(2.4,3.4);e.charge=0;
            const a=angTo(e.x,by,p.x,gy+p.y-52);
            s.bs.push({x:e.x+Math.cos(a)*26,y:by+Math.sin(a)*26,vx:Math.cos(a)*1700,vy:Math.sin(a)*1700,friendly:false,life:1.4,dmg:e.dmg,big:true,pierce:true,trail:[]});
            AU.noise(.12,.22,2000);G.setShake(4);
            s.floats.push({x:e.x,y:e.y-150,t:'狙击!',life:.8,c:'#5fd0ff'});
          }
        }else if(e.boss){
          e.cd=rand(.45,.85);
          if(Math.random()<.5){
            for(let k=-1;k<=1;k++){
              const a=angTo(e.x,by,p.x+dx*.2,gy+p.y-56)+k*.16;
              s.bs.push({x:e.x+Math.cos(a)*26,y:by+Math.sin(a)*26,vx:Math.cos(a)*520,vy:Math.sin(a)*520,friendly:false,life:1.6,dmg:e.dmg,trail:[]});
            }
            AU.eshot();
          }else{
            const a=angTo(e.x,by,p.x,gy+p.y-52);
            s.bs.push({x:e.x+Math.cos(a)*26,y:by+Math.sin(a)*26,vx:Math.cos(a)*760,vy:Math.sin(a)*760,friendly:false,life:2,dmg:e.dmg+3,big:true,trail:[]});
            AU.eshot();
          }
        }else if(e.type==='shotgun'){
          e.cd=rand(1.25,1.95);
          for(let k=-2;k<=2;k++){
            const a=angTo(e.x,by,p.x,gy+p.y-52)+k*.11;
            s.bs.push({x:e.x+Math.cos(a)*22,y:by+Math.sin(a)*22,vx:Math.cos(a)*640,vy:Math.sin(a)*640,friendly:false,life:.7,dmg:e.dmg,trail:[]});
          }
          AU.noise(.16,.28,900);G.setShake(3);
        }else{
          e.cd=rand(.85,1.6);
          const a=angTo(e.x,by,p.x,gy+p.y-52);
          s.bs.push({x:e.x+Math.cos(a)*22,y:by+Math.sin(a)*22,vx:Math.cos(a)*480,vy:Math.sin(a)*480,friendly:false,life:1.8,dmg:e.dmg,trail:[]});
          AU.eshot();
        }
      }
    }
    // 身后追兵 + 跳过惩罚
    this.rearLogic(s,dt);
    // 增援波次：战斗打到 65% 时从右侧包抄
    if(!s.reinforced&&s.need&&s.kills>=Math.ceil(s.need*.65)&&s.kills<s.need){
      s.reinforced=true;
      const rts=['dasher','shotgun','rusher'];
      for(let i=0;i<1;i++){
        const ty=rts[(i+irand(0,2))%3];
        s.es.push({x:clamp(p.x+760+i*240,160,s.worldW-90),y:0,vy:0,onG:true,face:-1,ph:rand(0,9),
          hp:ty==='shotgun'?40:ty==='dasher'?24:30,mhp:ty==='shotgun'?40:ty==='dasher'?24:30,
          spd:ty==='dasher'?135:ty==='rusher'?88:56,boss:false,name:'增援',
          c:ty==='dasher'?'#ffd24d':ty==='shotgun'?'#ff8a5c':'#ff6a5c',
          cd:rand(.8,1.6),dead:false,deadT:0,drop:null,shootR:340,dmg:ty==='shotgun'?5:7,
          hurtT:0,aggro:true,type:ty,jumpCd:rand(1,2.5),jumping:false,seed:rand(0,6),
          dashT:0,dashCd:rand(1.5,3),dashDir:1,grenCd:rand(2,4),strafe:rand(0,6),strafeDir:1});
      }
      s.floats.push({x:p.x,y:-180,t:'增援来了!',life:1.6,c:'#ff9d3c'});
      AU.heart();
    }
    // 第二波增援：把关卡体量拉长
    if(!s.wave2&&s.need&&s.kills>=Math.ceil(s.need*.85)&&s.kills<s.need){
      s.wave2=true;
      const n=Math.max(2,Math.ceil(s.need*.12));
      for(let i=0;i<n;i++){
        const side=Math.random()<.5?-1:1;
        const sx=clamp(p.x+side*(520+i*140),160,s.worldW-90);
        const tp=['rusher','dasher','shotgun','thrower','grenadier'][irand(0,4)];
        this.addEnemy(s,{x:sx,y:0,type:tp},irand(0,8),sx);
      }
      s.floats.push({x:p.x,y:-195,t:'又一队人包过来了!',life:1.8,c:'#ff4747'});
      AU.alert();G.setShake(7);
    }
    // 第三波增援：收尾硬仗，左右夹击 + 一名精英
    if(!s.wave3&&s.need&&s.kills>=Math.ceil(s.need*.93)&&s.kills<s.need){
      s.wave3=true;
      const n=Math.max(2,Math.ceil(s.need*.15));
      for(let i=0;i<n;i++){
        const side=i%2===0?-1:1;
        const sx=clamp(p.x+side*(420+Math.floor(i/2)*150),160,s.worldW-90);
        const tp=['rusher','dasher','shotgun','thrower','grenadier'][irand(0,4)];
        const elite=i===0;
        this.addEnemy(s,{x:sx,y:0,type:elite?'commander':tp,boss:false,elite,hp:elite?120:undefined,name:elite?'精英指挥':'增援'},irand(0,8),sx);
      }
      s.floats.push({x:p.x,y:-210,t:'最后一批亡命徒！',life:2,c:'#ff2b2b'});
      AU.alert();AU.heart();G.setShake(9);
    }
    // 子弹
    for(const b of s.bs){
      b.trail&&b.trail.push({x:b.x,y:b.y}),b.trail&&b.trail.length>7&&b.trail.shift();
      if(b.grav)b.vy+=b.grav*dt;
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
      // 手雷：玩家雷伤敌，敌方雷伤玩家；眩晕与燃烧使用各自范围效果
      if(b.gren){
        if(b.y>=gy-6||b.life<=0){
          b.gone=true;
          const radius=b.radius||130,fire=b.gtype==='fire',stun=b.gtype==='stun';
          G.setShake(stun?6:11);AU.noise(.3,.4,stun?1600:150);
          s.punch=Math.min(1,(s.punch||0)+.5);
          for(let i=0;i<30;i++){const a=rand(0,6.28);s.parts.push({x:b.x,y:b.y,vx:Math.cos(a)*rand(60,420),vy:Math.sin(a)*rand(60,420)-100,life:rand(.3,.7),c:stun?(i%2?'#8fd0ff':'#ffffff'):fire?(i%2?'#ff6a35':'#ffd24d'):(i%2?'#ff8a5c':'#ffd24d'),sz:rand(3,6),g:500})}
          if(b.friendly){
            for(const e of s.es){
              if(e.dead)continue;
              const ed=dist(b.x,b.y,e.x,gy+e.y-50);if(ed>=radius)continue;
              const fall=1-ed/radius*.55;
              if(b.dmg>0)this.dmgEnemy(s,e,b.dmg*fall,(e.x-b.x)*2,'body');
              if(!e.dead&&stun)e.stunT=Math.max(e.stunT||0,(b.stun||3)*fall);
              if(!e.dead&&fire){e.burnT=Math.max(e.burnT||0,b.burnTime||5);e.burnAcc=0}
            }
          }
          const pd=dist(b.x,b.y,p.x,gy+p.y-50);
          if(p.inv<=0&&pd<radius){
            const fall=1-pd/radius*.55,selfK=b.friendly?.45:1,dmg=(b.dmg||0)*fall*selfK;
            if(dmg>0){p.inv=.5;p.hp-=dmg;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();p.combo=0}
            if(stun)p.stumble=Math.max(p.stumble||0,(b.stun||3)*fall);
            if(p.hp<=0){this.lose(s);return}
          }
          continue;
        }
      }
      if(b.life<=0||b.x<-80||b.x>s.worldW+80){b.gone=true;continue}
      // 可破坏物命中
      for(const pr of s.props){
        if(pr.gone)continue;
        if(b.x>pr.x-pr.w/2&&b.x<pr.x+pr.w/2&&b.y>gy+pr.y-pr.h&&b.y<gy+pr.y){
          pr.hp--;
          if(!b.pierce)b.gone=true;
          this.shatterProp(s,pr);
          if(!b.pierce)break;
        }
      }
      if(b.gone)continue;
      if(b.friendly){
        for(const e of s.es){
          if(e.dead)continue;
          if(b.hitList&&b.hitList.includes(e))continue;
          const eTop=gy+e.y-108, eBot=gy+e.y-4;
          if(Math.abs(b.x-e.x)<24&&b.y>eTop&&b.y<eBot){
            if(!b.pierce)b.gone=true;else{(b.hitList=b.hitList||[]).push(e)}
            // 部位判定：爆头 / 打腿减速 / 身体
            let zone='body', mult=1;
            const hT=eTop+26; // 头部区间
            const lT=eBot-26;  // 腿部区间
            if(b.y<hT){zone='head';mult=3;e.legSlowT=0}
            else if(b.y>lT){zone='leg';mult=.7;e.legSlowT=2.8;s.floats.push({x:e.x,y:-120,t:'断腿!',life:.7,c:'#ffb347'})}
            const crit=Math.random()<.16;
            if(crit&&zone!=='head')p.combo++;
            p.comboT=1.1;
            const bdmg=(b.dmg||13)*mult;
            this.dmgEnemy(s,e,crit?bdmg*1.6:bdmg,b.vx,zone);
            if(b.burn&&!e.dead&&e.burnT<=0){e.burnT=2.5;e.burnAcc=0}
            if(zone==='head'){p.combo+=2;s.floats.push({x:e.x,y:-165,t:'爆头!',life:1,c:'#ff4747'});
              if(p.wp===5)ach('headshot');
              if(!p.aim)ach('noscope');
              for(let i=0;i<14;i++)s.parts.push({x:e.x,y:eTop+10,vx:rand(-200,200),vy:rand(-260,40),life:.5,c:'#ff6a5c',sz:rand(2,4),g:700})}
            else if(crit)s.floats.push({x:e.x,y:-150,t:'暴击!',life:1,c:'#ff6a5c'});
            if(!b.pierce)break;
          }}
      }else{
        if(p.inv<=0&&Math.abs(b.x-p.x)<22&&b.y>gy+p.y-104&&b.y<gy+p.y-2){
          b.gone=true;p.inv=.35;p.hp-=b.dmg;HUD.hp(p.hp/p.pmax*100);redFlash();AU.hit();G.setShake(7);
          p.combo=0;
          for(let i=0;i<10;i++)s.parts.push({x:p.x,y:p.y-rand(20,80),vx:rand(-200,200),vy:rand(-160,60),life:.4,c:'#ff6a5c',sz:rand(2,4),g:500});
          if(p.hp<=0){this.lose(s);return}
        }
      }
    }
    s.bs=s.bs.filter(b=>!b.gone);
    // 拾取
    for(const pk of s.pk){
      if(pk.taken)continue;
      if(Math.abs(pk.x-p.x)<32&&Math.abs(pk.y-(p.y-30))<70){
        pk.taken=true;s.collected++;AU.pick();
        if(pk.type==='milk'){p.hp=Math.min(p.pmax,p.hp+28);HUD.hp(p.hp/p.pmax*100)}
        else if(pk.type==='ammo'){
          const w=p.wp===3?2:p.wp; // 刀时补冲锋弹药
          p.ammo[w]=Math.min(p.maxAmmo[w],p.ammo[w]+Math.ceil(p.maxAmmo[w]*.5));
          if(p.ammo[w]<0)p.ammo[w]=0;
        }
        else if(pk.type==='grenade'){p.grenades=Math.min(9,p.grenades+1);if(p.grenades>=9)ach('grenade9')}
        else if(pk.type==='parts'){addParts(8)}
        s.floats.push({x:pk.x,y:-110,t:({milk:'限量威士忌 +1',cube:'银怀表！',hw:'钱袋 +1',yogurt:'私酒 +1',ammo:'弹药 +50%',grenade:'手雷 +1',parts:'+$8'})[pk.type]||'拾取',life:1.2,c:'#d8c478'});
        if(s.cfg.onPick)s.cfg.onPick(s,pk);
        this.checkWin(s);
      }
    }
    this.updFx(s,dt);
    // 武器 HUD
    HUD.weapon(p.wp,p.ammo[p.wp],p.reloading,p.grenades);
    // 相机
    const targetCam=clamp(p.x-W()*.36,0,Math.max(0,s.worldW-W()));
    s.camX=lerp(s.camX,targetCam,.12);
    // 坚守关：倒计时 + 持续增援
    if(s.cfg.survive&&!s.over){
      s.surviveT+=dt;
      const left=Math.max(0,(s.cfg.survive||0)-s.surviveT);
      HUD.obj(`${s.cfg.obj} · 剩余 <b>${Math.ceil(left)}</b> 秒`);
      s.spawnT-=dt;
      if(s.spawnT<=0&&s.es.filter(e=>!e.dead).length<5){
        s.spawnT=rand(4.5,6.5);
        const side=Math.random()<.5?-1:1;
        const sx=clamp(p.x+side*rand(520,760),120,s.worldW-90);
        const tp=['rusher','dasher','thrower','shotgun','grenadier'][irand(0,4)];
        this.addEnemy(s,{x:sx,y:0,type:tp},irand(0,8),sx);
        s.floats.push({x:sx,y:-150,t:'敌人增援！',life:1.2,c:'#ff6a5c'});
      }
      if(left<=0){this.win(s);return}
    }
    if(s.cfg.tick)s.cfg.tick(s,dt);
  },
  /* 身后追兵：你往前打，后面永远有人追；一路跳过不打，压力会爆 */
  rearLogic(s,dt){
    const p=s.p;
    if(s.over||p.dead)return;
    const behind=s.es.filter(e=>!e.dead&&!e.rear&&e.x<p.x-200&&Math.abs(e.y-p.y)<320);
    s.rearT-=dt;
    const rearN=s.es.filter(e=>!e.dead&&e.rear).length;
    const mk=(x,elite)=>({x:clamp(x,70,s.worldW-70),y:0,vy:0,onG:true,face:1,ph:rand(0,9),
      hp:elite?64:34,mhp:elite?64:34,spd:elite?170:148,boss:false,name:elite?'精英追兵':'追兵',
      c:elite?'#ff4747':'#ff6a5c',cd:rand(.5,1.1),dead:false,deadT:0,shootR:0,
      dmg:elite?7:4,hurtT:0,aggro:true,type:'chaser',rear:true,jumpCd:rand(1,2),jumping:false,
      seed:rand(0,6),dashT:0,dashCd:rand(1,3),dashDir:1,grenCd:2,strafe:rand(0,6),strafeDir:1});
    if(s.rearT<=0&&rearN<4){
      s.rearT=s.heat>60?rand(5,7):rand(9,13);
      const n=s.heat>65?2:1;
      for(let i=0;i<n;i++)s.es.push(mk(p.x-rand(700,900)));
      s.floats.push({x:p.x,y:-185,t:'身后有人追上来了！',life:1.5,c:'#ff6a5c'});
      AU.alert();
    }
    if(behind.length>0)s.heat=Math.min(100,s.heat+dt*(1.2+behind.length*1.15));
    else s.heat=Math.max(0,s.heat-dt*8);
    if(s.heat>=100){
      s.heat=55;s.escapeLock=10;s.lockX=clamp(p.x+26,80,s.worldW-80);
      for(let i=0;i<2;i++)s.es.push(mk(p.x-rand(520,760),true));
      s.floats.push({x:p.x,y:-195,t:'你躲得太多了——退路被封死！',life:2.2,c:'#ff4747'});
      AU.fail();redFlash();G.setShake(10);
    }
    if(s.escapeLock>0){
      s.escapeLock-=dt;
      const elites=s.es.filter(e=>!e.dead&&e.rear&&e.hp>=60).length;
      if(s.escapeLock<=0||(elites===0&&s.escapeLock<8)){
        s.escapeLock=0;s.lockX=null;
        s.floats.push({x:p.x,y:-185,t:'封锁解除 · 继续前进',life:1.6,c:'#7fe08a'});
        AU.ok();
      }else{
        HUD.obj(`<span style="color:#ff6a5c">退路封锁 ${Math.ceil(s.escapeLock)}s · 打倒精英追兵</span> · ${s.cfg.obj}`)
      }
    }
    HUD.heat(rearN,s.heat);
  },
  updFx(s,dt){
    for(const pa of s.parts){pa.x+=pa.vx*dt;pa.y+=pa.vy*dt;pa.vy+=(pa.g||0)*dt;pa.vx*=.985;pa.life-=dt}
    s.parts=s.parts.filter(p=>p.life>0);
    for(const f of s.floats){f.y-=34*dt;f.life-=dt}
    s.floats=s.floats.filter(f=>f.life>0);
    if(s.hsFlash>0)s.hsFlash=Math.max(0,s.hsFlash-dt*2.4);
    if(s.banner){s.banner.life-=dt;if(s.banner.life<=0)s.banner=null}
    if(G.shake>0)G.shake=Math.max(0,G.shake-dt*30);
  },
  aimAngle(s){
    const gy=this.gy(),p=s.p;
    const wx=IN.mx+s.camX, wy=IN.my;
    const px=p.x, py=gy+p.y-52;
    const dx=wx-px, dy=wy-py;
    // 左右全向瞄准：水平方向由鼠标所在侧决定，垂直角限制在 ±63°
    let vert=clamp(Math.atan2(dy,Math.max(24,Math.abs(dx))),-1.1,1.1);
    let ang=dx>=0?vert:Math.PI-vert;
    // 自动瞄准辅助：未精瞄时，向最近敌人柔和吸附（可在设置里关掉）
    if(!p.aim&&SV.d.settings&&SV.d.settings.aim!==false){
      let best=null,bd=900;
      for(const e of s.es){if(e.dead)continue;const d=Math.abs(e.x-p.x);if(d<bd&&Math.abs(e.y-p.y)<220){bd=d;best=e}}
      if(best){
        const ta=angTo(px,py,best.x,gy+best.y-56);
        let da=ta-ang;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;
        if(Math.abs(da)<.42)ang+=da*(.35+.3*(1-clamp(bd/900,0,1)));
      }
    }
    return ang;
  },
  draw(s){
    const w=W(),h=H(),gy=this.gy(),cam=s.camX;
    // 震动
    const sh=G.shake;
    ctx.save();
    if(sh>0)ctx.translate(rand(-sh,sh),rand(-sh,sh));
    // 天空
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#0d1420');sky.addColorStop(.55,'#182430');sky.addColorStop(1,'#101a14');
    ctx.fillStyle=sky;ctx.fillRect(-20,-20,w+40,h+40);
    // 月亮
    ctx.fillStyle='rgba(240,240,220,.85)';ctx.beginPath();ctx.arc(w*.82,h*.14,26,0,7);ctx.fill();
    ctx.fillStyle='rgba(240,240,220,.12)';ctx.beginPath();ctx.arc(w*.82,h*.14,58,0,7);ctx.fill();
    // 低空云层与远近两层雾气
    for(let i=0;i<5;i++){
      const cx=((i*330+s.t*(4+i%2)-cam*.08)%(w+500))-180,cy=h*(.12+i*.045);
      const cloud=ctx.createRadialGradient(cx,cy,4,cx,cy,170);
      cloud.addColorStop(0,'rgba(130,155,175,.055)');cloud.addColorStop(1,'rgba(130,155,175,0)');
      ctx.fillStyle=cloud;ctx.beginPath();ctx.ellipse(cx,cy,180,32,0,0,7);ctx.fill();
    }
    // 远景楼（视差 0.2）
    ctx.fillStyle='#111b26';
    for(let i=0;i<26;i++){
      const bx=((i*236-cam*.2)%(w+300))-150;
      const bh=120+((i*97)%150);
      ctx.fillRect(bx,h*.34-bh+60,150,bh);
      ctx.fillStyle='rgba(255,220,140,.18)';
      for(let r=0;r<4;r++)for(let c=0;c<4;c++)if((i+r+c)%3)ctx.fillRect(bx+16+c*30,h*.34-bh+72+r*30,14,14);
      ctx.fillStyle='#111b26';
    }
    // 中景树（视差 0.5）
    for(let i=0;i<14;i++){
      const tx=((i*347-cam*.5)%(w+400))-200;
      const th=90+((i*67)%60);
      ctx.fillStyle='#101d14';ctx.fillRect(tx,h*.79-th+ th,9,th);
      ctx.fillStyle='#152619';
      ctx.beginPath();ctx.arc(tx+4,h*.79-th,30+((i*37)%18),0,7);ctx.fill();
      ctx.beginPath();ctx.arc(tx-14,h*.79-th+16,22+((i*29)%12),0,7);ctx.fill();
      ctx.beginPath();ctx.arc(tx+22,h*.79-th+10,20+((i*23)%10),0,7);ctx.fill();
    }
    // 地面
    ctx.fillStyle='#243424';ctx.fillRect(0,gy,w,h-gy);
    const gg=ctx.createLinearGradient(0,gy,0,h);
    gg.addColorStop(0,'rgba(110,150,90,.2)');gg.addColorStop(1,'rgba(0,0,0,.25)');
    ctx.fillStyle=gg;ctx.fillRect(0,gy,w,h-gy);
    ctx.fillStyle='#3a5533';ctx.fillRect(0,gy,w,7);
    ctx.fillStyle='rgba(150,190,120,.28)';ctx.fillRect(0,gy+7,w,2);
    // 路面裂缝、碎石与积水高光，全部随镜头产生视差
    for(let i=0;i<42;i++){
      const rx=((i*149-cam*.92)%(w+100))-50,ry=gy+18+((i*37)%Math.max(30,h-gy-24));
      ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx+10,ry+3);ctx.lineTo(rx+17,ry-2);ctx.stroke();
      if(i%6===0){ctx.fillStyle='rgba(140,175,190,.055)';ctx.beginPath();ctx.ellipse(rx+28,ry+8,32,4,0,0,7);ctx.fill();
        ctx.fillStyle='rgba(255,225,165,.07)';ctx.fillRect(rx+5,ry+7,42,1)}
    }
    // 跑道线（随镜头滚动）
    ctx.strokeStyle='rgba(216,196,120,.16)';ctx.lineWidth=3;ctx.setLineDash([34,40]);
    ctx.lineDashOffset=-cam*.6;
    ctx.beginPath();ctx.moveTo(0,gy+58);ctx.lineTo(w,gy+58);ctx.stroke();ctx.setLineDash([]);
    // 草
    ctx.strokeStyle='rgba(90,140,80,.35)';ctx.lineWidth=2;
    for(let i=0;i<70;i++){
      const gx=((i*97-cam*.85)%(w+60))-30;
      ctx.beginPath();ctx.moveTo(gx,gy+4);ctx.lineTo(gx+3,gy-7-((i*13)%8));ctx.stroke();
    }
    // 世界平移 + 电影机位（C 切换 6 种：标准/近身/广角/低机位/斜角/仰拍）
    const V=this.views[s.view]||this.views[0];
    let vzoom=V.z, vyoff=V.yf?h*V.yf:(V.y||0), vtilt=V.tilt||0;
    // 冲击推镜 + 子弹时间缓慢推近
    vzoom*=1+(s.punch||0)*.1;
    if(s.slowT>0){vzoom*=1.035;vtilt+=Math.sin(s.t*1.3)*.012}
    // 击杀特写：镜头甩向目标并推近
    let camW=cam;
    if(s.focusT>0&&s.focusX!=null){
      const q=clamp(s.focusT/.75,0,1);
      const want=clamp(s.focusX-W()*.5,0,Math.max(0,s.worldW-W()));
      camW=lerp(cam,want,.45*q);
      vzoom*=1+q*.16;
    }
    // 自动电影导播叠加在手动机位之上，保留玩家对画面的控制
    if(s.cineFrame){
      const cf=s.cineFrame;
      vzoom=lerp(vzoom,cf.z,.42);vyoff+=cf.y*.48;vtilt+=cf.tilt*.72;
      camW=clamp(camW+cf.x*.55,0,Math.max(0,s.worldW-W()));
    }
    // 手持呼吸感
    vtilt+=Math.sin(s.t*.7)*.0018;
    vzoom*=1+Math.sin(s.t*.9)*.0025;
    ctx.save();
    ctx.translate(w/2,h/2);
    ctx.rotate(vtilt);
    ctx.translate(-w/2,-h/2);
    ctx.translate(w/2,gy+vyoff);
    ctx.scale(vzoom,vzoom);
    ctx.translate(-w/2-camW,-gy);
    // 平台
    for(const pl of s.plats){
      const py=gy+pl.yOff;
      const bodyH=Math.min(gy-py+44,380);
      // 实体地形（不再是一块悬空的薄板）
      const pg=ctx.createLinearGradient(0,py,0,py+bodyH);
      pg.addColorStop(0,'#33452f');pg.addColorStop(.22,'#22301f');pg.addColorStop(1,'#0e140e');
      ctx.fillStyle=pg;ctx.fillRect(pl.x,py+9,pl.w,bodyH);
      ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=1;
      for(let yy=py+28;yy<py+bodyH;yy+=22){ctx.beginPath();ctx.moveTo(pl.x,yy);ctx.lineTo(pl.x+pl.w,yy);ctx.stroke()}
      for(let xx=pl.x+34;xx<pl.x+pl.w;xx+=48){ctx.beginPath();ctx.moveTo(xx,py+12);ctx.lineTo(xx,py+bodyH);ctx.stroke()}
      // 草皮顶层
      const top=ctx.createLinearGradient(0,py,0,py+14);
      top.addColorStop(0,'#53703f');top.addColorStop(1,'#31472a');
      ctx.fillStyle=top;ctx.fillRect(pl.x-3,py,pl.w+6,14);
      ctx.fillStyle='#6a8a4e';ctx.fillRect(pl.x-3,py,pl.w+6,3);
      ctx.strokeStyle='rgba(120,170,90,.45)';ctx.lineWidth=2;
      for(let i=0;i<pl.w;i+=11){
        const gh=4+((i*7)%7);
        ctx.beginPath();ctx.moveTo(pl.x+i,py+4);ctx.lineTo(pl.x+i+2,py-gh);ctx.stroke();
      }
      // 编号喷漆
      ctx.fillStyle='rgba(216,196,120,.13)';ctx.font='900 34px "PingFang SC",sans-serif';
      ctx.fillText(String(pl.id+(pl.yOff<-140?'·B':'')),pl.x+16,py+58);
      // 边缘警示
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(pl.x,py+bodyH-6,pl.w,6);
    }
    // 可破坏物：玻璃窗 / 木箱 / 招牌
    for(const pr of s.props){
      if(pr.gone)continue;
      const px=pr.x,py=gy+pr.y;
      if(pr.type==='glass'){
        ctx.fillStyle='rgba(160,210,240,.28)';ctx.fillRect(px-pr.w/2,py-pr.h,pr.w,pr.h);
        ctx.strokeStyle='rgba(200,230,255,.55)';ctx.lineWidth=2;ctx.strokeRect(px-pr.w/2,py-pr.h,pr.w,pr.h);
        ctx.strokeStyle='rgba(200,230,255,.3)';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(px,py-pr.h);ctx.lineTo(px,py);ctx.moveTo(px-pr.w/2,py-pr.h/2);ctx.lineTo(px+pr.w/2,py-pr.h/2);ctx.stroke();
      }else if(pr.type==='crate'){
        ctx.fillStyle='#8a6a3a';ctx.fillRect(px-pr.w/2,py-pr.h,pr.w,pr.h);
        ctx.strokeStyle='#5a4020';ctx.lineWidth=3;ctx.strokeRect(px-pr.w/2,py-pr.h,pr.w,pr.h);
        ctx.beginPath();ctx.moveTo(px-pr.w/2,py-pr.h);ctx.lineTo(px+pr.w/2,py);ctx.moveTo(px+pr.w/2,py-pr.h);ctx.lineTo(px-pr.w/2,py);ctx.stroke();
      }else if(pr.type==='barrel'){
        const hot=pr.hp<2;
        const bg=ctx.createLinearGradient(px-pr.w/2,0,px+pr.w/2,0);
        bg.addColorStop(0,'#5a1d18');bg.addColorStop(.45,hot?'#c44628':'#9a3526');bg.addColorStop(1,'#3a1614');
        ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(px-pr.w/2,py-pr.h,pr.w,pr.h,6);ctx.fill();
        ctx.fillStyle='#20262a';ctx.fillRect(px-pr.w/2-2,py-pr.h+8,pr.w+4,5);ctx.fillRect(px-pr.w/2-2,py-14,pr.w+4,5);
        ctx.fillStyle='#ffd24d';ctx.font='900 16px sans-serif';ctx.textAlign='center';ctx.fillText('!',px,py-27);
        ctx.strokeStyle='rgba(255,220,150,.4)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px-pr.w*.25,py-pr.h+5);ctx.lineTo(px-pr.w*.25,py-18);ctx.stroke();
        if(hot){ctx.fillStyle=`rgba(255,80,40,${.25+.2*Math.sin(s.t*12)})`;ctx.beginPath();ctx.arc(px,py-30,32,0,7);ctx.fill()}
      }else{ // sign
        ctx.fillStyle='#3a3a3a';ctx.fillRect(px-2,py-pr.h-20,4,20);
        ctx.fillStyle='#ff8a5c';ctx.fillRect(px-pr.w/2,py-pr.h,pr.w,pr.h);
        ctx.fillStyle='#fff';ctx.font='900 11px sans-serif';ctx.textAlign='center';
        ctx.fillText('OPEN',px,py-pr.h/2+4);
      }
    }
    // 保险箱（靠近按 E 打开小游戏）
    if(s.vault){
      const vx=s.vault.x,vy=gy;
      const glow=ctx.createRadialGradient(vx,vy-40,4,vx,vy-40,58);
      glow.addColorStop(0,s.vault.opened?'rgba(127,224,138,.28)':'rgba(216,196,120,.35)');
      glow.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(vx,vy-40,58,0,7);ctx.fill();
      ctx.fillStyle='#2a2f35';ctx.fillRect(vx-30,vy-84,60,70);
      ctx.strokeStyle=s.vault.opened?'#7fe08a':'#d8c478';ctx.lineWidth=2;
      ctx.strokeRect(vx-30,vy-84,60,70);
      ctx.fillStyle='#1a1d21';ctx.beginPath();ctx.arc(vx,vy-49,17,0,7);ctx.fill();
      ctx.strokeStyle='#6a7280';ctx.lineWidth=3;ctx.beginPath();ctx.arc(vx,vy-49,17,0,7);ctx.stroke();
      ctx.fillStyle=s.vault.opened?'#7fe08a':'#d8c478';
      ctx.font='900 11px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(s.vault.opened?'已打开':'保险箱',vx,vy-94);
    }
    // 退路封锁路障
    if(s.escapeLock>0&&s.lockX!=null){
      const bx=s.lockX,by=gy;
      const puls=.6+.4*Math.abs(Math.sin(s.t*6));
      ctx.fillStyle='rgba(255,71,71,'+(.12*puls)+')';ctx.fillRect(bx-30,by-320,60,320);
      ctx.fillStyle='#c03030';ctx.fillRect(bx-16,by-92,10,92);ctx.fillRect(bx+6,by-92,10,92);
      for(let i=0;i<3;i++){
        ctx.fillStyle=i%2?'#e8e4d0':'#c03030';
        ctx.fillRect(bx-24,by-84+i*26,48,12);
      }
      ctx.fillStyle='#ffd98a';ctx.font='700 11px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('封锁',bx,by-104);
    }
    // 敌人
    for(const e of s.es){
      const ey=gy+e.y;
      if(e.dead){
        const t=clamp(e.deadT/.5,0,1);
        ctx.globalAlpha=1-t*.35;
        drawSide(e.x,ey,{c:e.c,c2:e.c2,hair:e.hair,h:e.boss?124:94,face:e.face,st:'dead',seed:e.seed});
        ctx.globalAlpha=1;
      }else{
        const alpha=(e.hurtT>0&&Math.floor(s.t*30)%2)?.55:1;
        ctx.globalAlpha=alpha;
        if(e.type==='commander'){
          const pulse=.5+.5*Math.sin(s.t*4+e.seed);
          ctx.strokeStyle=`rgba(255,210,77,${.18+pulse*.22})`;ctx.lineWidth=2;ctx.setLineDash([7,7]);ctx.lineDashOffset=-s.t*18;
          ctx.beginPath();ctx.ellipse(e.x,ey-4,48+pulse*8,13+pulse*2,0,0,7);ctx.stroke();ctx.setLineDash([]);
          ctx.fillStyle='rgba(255,210,77,.1)';ctx.beginPath();ctx.moveTo(e.x-12,ey-128);ctx.lineTo(e.x-4,ey-140);ctx.lineTo(e.x+3,ey-130);ctx.lineTo(e.x+12,ey-142);ctx.lineTo(e.x+16,ey-126);ctx.closePath();ctx.fill();
        }
        drawSide(e.x,ey,{c:e.c,c2:e.c2,hair:e.hair,h:e.boss?124:(e.type==='commander'?108:94),face:e.face,
          st:e.hurtT>0?'hurt':(e.windup>0?'atk':(e.aggro?'run':'idle')),gun:true,
          aim:e.boss?-.2:0,ph:e.ph*1.4,seed:e.seed,muzzle:0});
        ctx.globalAlpha=1;
        // 狙击兵激光瞄准线（蓄力时变红）
        if(e.type==='sniper'&&e.aggro&&e.charge>0){
          const chg=clamp(e.charge/1.1,0,1);
          const a=angTo(e.x,ey-58,s.p.x,gy+s.p.y-52);
          ctx.strokeStyle=`rgba(255,60,60,${.25+chg*.5})`;ctx.lineWidth=1+chg*2;
          ctx.setLineDash([6,6]);ctx.lineDashOffset=-s.t*40;
          ctx.beginPath();ctx.moveTo(e.x+e.face*22,ey-58);
          ctx.lineTo(e.x+Math.cos(a)*600,ey-58+Math.sin(a)*600);ctx.stroke();ctx.setLineDash([]);
          if(chg>.7){ctx.fillStyle=`rgba(255,60,60,${chg})`;ctx.beginPath();ctx.arc(s.p.x,gy+s.p.y-52,8,0,7);ctx.fill()}
        }
        // 近战前摇 telegraph：红色扇形警示，提示玩家可翻滚完美闪避
        if(e.windup>0){
          const wq=clamp(1-e.windup/.4,0,1);
          const a=Math.atan2(s.p.y-e.y,s.p.x-e.x);
          ctx.save();ctx.translate(e.x,ey-50);ctx.rotate(a);
          ctx.fillStyle=`rgba(255,50,50,${.12+wq*.28})`;
          ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,120,-.5,.5);ctx.closePath();ctx.fill();
          ctx.strokeStyle=`rgba(255,80,80,${.4+wq*.5})`;ctx.lineWidth=2;ctx.setLineDash([8,6]);ctx.lineDashOffset=-s.t*60;
          ctx.beginPath();ctx.arc(0,0,120,-.5,.5);ctx.stroke();ctx.setLineDash([]);
          ctx.restore();
        }
        // 盾兵盾牌
        if(e.shield){
          ctx.fillStyle='rgba(160,180,220,.7)';ctx.strokeStyle='#c8d4f0';ctx.lineWidth=2;
          const sx=e.x+e.face*18;
          ctx.beginPath();ctx.roundRect(sx-6,ey-78,12,54,4);ctx.fill();ctx.stroke();
          ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(sx-4,ey-74,3,46);
        }
        // 敌人血条
        if(e.hp<e.mhp){
          const bw=e.boss?90:44;
          ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(e.x-bw/2,ey-124,bw,6);
          ctx.fillStyle=e.boss?'#ff4747':e.type==='commander'?'#ffd24d':'#ff8a5c';
          ctx.fillRect(e.x-bw/2,ey-124,bw*clamp(e.hp/e.mhp,0,1),6);
        }
        if(e.boss||e.type==='commander'){
          ctx.fillStyle=e.boss?'#ff7fb1':'#ffd24d';ctx.font='900 12px sans-serif';ctx.textAlign='center';
          ctx.fillText(e.name||(e.boss?'任为华':'精英指挥'),e.x,ey-(e.boss?132:142));
        }
        if(e.commanded&&!e.boss){ctx.fillStyle='rgba(255,210,77,.75)';ctx.font='900 10px sans-serif';ctx.textAlign='center';ctx.fillText('↑',e.x+e.face*24,ey-104)}
        // 察觉标记
        if(e.aggro&&!e.boss){
          ctx.fillStyle='rgba(255,71,71,.85)';ctx.font='900 14px sans-serif';ctx.textAlign='center';
          ctx.fillText('!',e.x,ey-136);
        }
      }
    }
    // 拾取物
    for(const pk of s.pk){
      if(pk.taken)continue;
      const by=gy+pk.y+Math.sin(s.t*3+pk.bob)*6;
      const glow=ctx.createRadialGradient(pk.x,by,2,pk.x,by,26);
      const col=pk.type==='cube'?'#c58bff':pk.type==='milk'?'#ffe9a8':pk.type==='ammo'?'#ffd24d':pk.type==='grenade'?'#c58bff':pk.type==='parts'?'#8fd0ff':'#7fe08a';
      glow.addColorStop(0,col);glow.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=glow;ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(pk.x,by,26,0,7);ctx.fill();ctx.globalAlpha=1;
      ctx.fillStyle=col;ctx.beginPath();
      if(pk.type==='cube'){ctx.rect(pk.x-8,by-8,16,16)}
      else if(pk.type==='ammo'){ctx.rect(pk.x-5,by-10,10,20)}
      else if(pk.type==='grenade'){ctx.arc(pk.x,by,8,0,7)}
      else if(pk.type==='parts'){ctx.rect(pk.x-7,by-7,14,14)}
      else{ctx.arc(pk.x,by,9,0,7)}
      ctx.fill();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;ctx.stroke();
      if(pk.type==='ammo'){ctx.fillStyle='#3a2a10';ctx.fillRect(pk.x-3,by-7,6,4)}
    }
    // 队友
    for(const al of s.allies){
      drawSide(al.x,gy,{c:CH[al.char].c,c2:CH[al.char].c2,char:al.char,h:94,face:al.face,st:'run',
        gun:true,ph:al.ph,seed:al.i*3,muzzle:al.muzzle});
    }
    // 玩家
    const p=s.p,pc=CH[s.char];
    // 角色光晕（暗场辨识）
    if(!p.dead){
      const pg=ctx.createRadialGradient(p.x,gy+p.y-56,6,p.x,gy+p.y-56,72);
      pg.addColorStop(0,pc.c+'2e');pg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=pg;ctx.beginPath();ctx.arc(p.x,gy+p.y-56,72,0,7);ctx.fill();
    }
    if(!(p.inv>0&&Math.floor(s.t*24)%2)){
      const band=s.char==='jiaxuan'?'#c03030':null;
      // 冲刺残影
      if(p.state==='run'&&p.onG){
        ctx.globalAlpha=.13;
        drawSide(p.x-p.face*22,gy+p.y,{c:pc.c,c2:pc.c2,char:s.char,h:100,face:p.face,st:'run',ph:p.ph-.1,seed:1.7,band});
        ctx.globalAlpha=.07;
        drawSide(p.x-p.face*40,gy+p.y,{c:pc.c,c2:pc.c2,char:s.char,h:100,face:p.face,st:'run',ph:p.ph-.2,seed:1.7,band});
        ctx.globalAlpha=1;
      }
      drawSide(p.x,gy+p.y,{c:pc.c,c2:pc.c2,char:s.char,h:100,face:p.face,st:p.state,
        gun:true,aim:this.aimAngle(s),ph:p.ph,seed:1.7,muzzle:p.muzzle,band,wp:p.wp,recoil:p.muzzle,
        inspect:p.inspectT>0,
        reloadT:p.reloading?clamp(1-p.reloadT/1.6,0,1):0,meleeT:p.meleeT});
      // 检视武器：枪身抬起旋转，展示枪械细节
      if(p.inspectT>0&&p.wp!==3){
        const q=1-p.inspectT/1.15,sk=ARMORY.skin(p.wp);
        const a=Math.sin(Math.min(1,q*1.6)*Math.PI)*1.2;
        ctx.save();ctx.translate(p.x+p.face*10,gy+p.y-58);ctx.rotate(p.face*(a-.2));
        ctx.fillStyle=sk.c2;ctx.fillRect(-p.face*8,-4,42*p.face,9);
        ctx.fillStyle=sk.c;ctx.fillRect(p.face*14,-10,10,22);
        ctx.fillStyle=sk.glow?'#fff0a0':'#d8c478';ctx.fillRect(-p.face*8,-4,10,9);
        ctx.restore();
      }
      // 近战挥砍（按连击段数变色变粗）
      if(p.meleeT>0){
        const a=clamp(p.meleeT/.2,0,1);
        const chain=p.meleeChain||0;
        const arcC=chain===2?'255,106,92':chain===1?'255,210,77':'255,255,255';
        const rr=chain===2?74:chain===1?64:56;
        ctx.strokeStyle=`rgba(${arcC},${a*.9})`;ctx.lineWidth=chain===2?8:5;
        ctx.shadowColor=`rgba(${arcC},.8)`;ctx.shadowBlur=12;
        ctx.beginPath();ctx.arc(p.x,gy+p.y-54,rr,p.face>0?-1.2:Math.PI-.1,p.face>0?1:Math.PI+1.2);ctx.stroke();
        ctx.shadowBlur=0;
        // 飞踢残影
        if(!p.onG){ctx.globalAlpha=.25;
          drawSide(p.x-p.face*26,gy+p.y,{c:pc.c,c2:pc.c2,char:s.char,h:100,face:p.face,st:'kick',ph:p.ph,seed:1.7,band});
          ctx.globalAlpha=1;}
      }
      // 滑铲尘雾
      if(p.slideT>0){ctx.globalAlpha=.18;
        ctx.fillStyle='#cfd8c4';ctx.beginPath();ctx.ellipse(p.x-p.face*30,gy-8,46,12,0,0,7);ctx.fill();
        ctx.globalAlpha=1;}
    }
    // 子弹
    for(const b of s.bs){
      if(b.trail&&b.trail.length>1){
        ctx.strokeStyle=b.friendly?'rgba(255,220,140,.55)':'rgba(255,110,90,.5)';
        ctx.lineWidth=b.friendly?3:2.5;ctx.beginPath();
        ctx.moveTo(b.trail[0].x,b.trail[0].y);
        for(const t of b.trail)ctx.lineTo(t.x,t.y);
        ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      if(b.gren){
        ctx.fillStyle=b.skin?b.skin.c2:'#3a3f35';ctx.beginPath();ctx.arc(b.x,b.y,9,0,7);ctx.fill();
        ctx.strokeStyle=b.skin?b.skin.c:'#c58bff';ctx.lineWidth=2;ctx.stroke();
        if(Math.floor(s.t*10)%2){ctx.fillStyle='#ff6a5c';ctx.beginPath();ctx.arc(b.x+5,b.y-7,2.5,0,7);ctx.fill()}
        continue;
      }
      const gr=ctx.createRadialGradient(b.x,b.y,1,b.x,b.y,b.big?22:12);
      gr.addColorStop(0,b.friendly?'#fff8d0':'#ffd0c8');
      gr.addColorStop(1,b.friendly?'rgba(255,170,60,0)':'rgba(255,60,40,0)');
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(b.x,b.y,b.big?22:12,0,7);ctx.fill();
      ctx.fillStyle=b.friendly?'#ffe9a0':'#ff6a5c';ctx.beginPath();ctx.arc(b.x,b.y,b.big?6:4,0,7);ctx.fill();
    }
    // 背景曳光（营造子弹横飞）
    for(const tr of s.tracers){
      ctx.globalAlpha=clamp(tr.life*2,0,1)*.55;
      ctx.strokeStyle='#ffb347';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(tr.x,tr.y);ctx.lineTo(tr.x-tr.vx*.05,tr.y-tr.vy*.05);ctx.stroke();
    }
    ctx.globalAlpha=1;
    // 粒子
    for(const pa of s.parts){
      ctx.globalAlpha=clamp(pa.life*2.2,0,1);
      ctx.fillStyle=pa.c;ctx.beginPath();ctx.arc(pa.x,pa.y,pa.sz,0,7);ctx.fill();
    }
    ctx.globalAlpha=1;
    // 伤害数字
    for(const f of s.floats){
      ctx.globalAlpha=clamp(f.life,0,1);
      ctx.fillStyle=f.c||'#fff';ctx.font='900 16px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(f.t,f.x,gy+f.y);
    }
    // 子弹时间冲击波
    if(s.shockRing){
      const r=s.shockRing;r.t+=1/60;
      if(r.t>r.life)s.shockRing=null;
      else{
        const q=r.t/r.life;
        ctx.strokeStyle=`rgba(150,210,255,${(1-q)*.7})`;ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(r.x,r.y,20+q*160,0,7);ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    ctx.restore(); // 世界平移
    // 连击
    if(p.combo>0){
      ctx.save();ctx.globalAlpha=clamp(p.comboT,0,1);
      ctx.fillStyle='#ffd24d';ctx.font='900 30px "PingFang SC",sans-serif';ctx.textAlign='left';
      ctx.shadowColor='#ff9d3c';ctx.shadowBlur=18;
      ctx.fillText(p.combo+' 连击',W()*.06,H()*.24);ctx.restore();
    }
    // 处决QTE界面
    if(s.exec){
      const ex=s.exec;
      ctx.save();ctx.textAlign='center';
      // 红色电影边框
      ctx.fillStyle='rgba(180,20,20,.18)';ctx.fillRect(0,0,w,h*.16);ctx.fillRect(0,h*.84,w,h*.16);
      // 标题
      ctx.fillStyle='#ff3c3c';ctx.font='900 52px "PingFang SC",sans-serif';
      ctx.shadowColor='#000';ctx.shadowBlur=20;
      ctx.fillText('处  决',w/2,h*.34);
      // 按键提示
      ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='700 22px sans-serif';
      ctx.fillText('连按  J  '+ex.press+' / '+ex.need,w/2,h*.44);
      // 进度条
      const bw=360,bx=w/2-bw/2,by=h*.5;
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(bx,by,bw,14);
      ctx.fillStyle='#ff3c3c';ctx.fillRect(bx+2,by+2,(bw-4)*clamp(ex.press/ex.need,0,1),10);
      // 倒计时条
      ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by+22,bw,6);
      ctx.fillStyle='#ffd24d';ctx.fillRect(bx,by+22,bw*clamp(ex.t/2.6,0,1),6);
      ctx.restore();
    }
    // BOSS 血条
    const boss=s.es.find(e=>e.boss&&!e.dead);
    if(boss){
      const bw=Math.min(560,W()*.6);
      ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(w/2-bw/2,h*.06,bw,16);
      const bg2=ctx.createLinearGradient(w/2-bw/2,0,w/2+bw/2,0);
      bg2.addColorStop(0,'#ff4747');bg2.addColorStop(1,'#ff7fb1');
      ctx.fillStyle=bg2;ctx.fillRect(w/2-bw/2+2,h*.06+2,(bw-4)*clamp(boss.hp/boss.mhp,0,1),12);
      ctx.fillStyle='#fff';ctx.font='900 12px sans-serif';ctx.textAlign='center';
      ctx.fillText(boss.name||'BOSS',w/2,h*.06-8);
    }
    // 暗角
    const vg=ctx.createRadialGradient(w/2,h/2,h*.34,w/2,h/2,h*.92);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    // 手动子弹时间：蓝色调 + 径向速度线（必须按 Q 触发）
    if(s.slowT>0){
      const q=clamp(s.slowT/2.8,0,1);
      ctx.fillStyle=`rgba(70,130,210,${.16*q})`;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle=`rgba(200,230,255,${.26*q})`;ctx.lineWidth=1;
      for(let i=0;i<24;i++){
        const a=(i/24)*Math.PI*2+s.t*.4;
        ctx.beginPath();
        ctx.moveTo(w/2+Math.cos(a)*h*.42,h/2+Math.sin(a)*h*.30);
        ctx.lineTo(w/2+Math.cos(a)*h*.82,h/2+Math.sin(a)*h*.64);
        ctx.stroke();
      }
      ctx.fillStyle=`rgba(180,225,255,${.85*q})`;ctx.font='900 22px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('子 弹 时 间',w/2,h*.30);
    }
    // 电影黑边
    if(s.cine>.02){
      const bh=h*.078*s.cine;
      const cg=ctx.createLinearGradient(0,0,0,bh);
      cg.addColorStop(0,'rgba(0,0,0,.96)');cg.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=cg;ctx.fillRect(0,0,w,bh);
      const cg2=ctx.createLinearGradient(0,h-bh,0,h);
      cg2.addColorStop(0,'rgba(0,0,0,0)');cg2.addColorStop(1,'rgba(0,0,0,.96)');
      ctx.fillStyle=cg2;ctx.fillRect(0,h-bh,w,bh);
    }
    // 镜头冲击：白色闪光 + 变形镜头蓝光
    const pu=s.punch||0;
    if(pu>.05){
      ctx.fillStyle=`rgba(255,250,235,${pu*.18})`;ctx.fillRect(0,0,w,h);
      const fl=ctx.createLinearGradient(0,h*.36,w,h*.36);
      fl.addColorStop(0,'rgba(120,180,255,0)');
      fl.addColorStop(.5,`rgba(150,200,255,${pu*.16})`);
      fl.addColorStop(1,'rgba(120,180,255,0)');
      ctx.fillStyle=fl;ctx.fillRect(0,h*.34,w,h*.05);
    }
    // 击杀特写：四周压暗 + 金色取景框
    if(s.focusT>0){
      const q=clamp(s.focusT/.75,0,1);
      const vg2=ctx.createRadialGradient(w/2,h*.52,h*.12,w/2,h*.52,h*.72);
      vg2.addColorStop(0,'rgba(0,0,0,0)');vg2.addColorStop(1,`rgba(0,0,0,${.42*q})`);
      ctx.fillStyle=vg2;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle=`rgba(216,196,120,${.35*q})`;ctx.lineWidth=2;
      ctx.strokeRect(w*.06,h*.08,w*.88,h*.84);
    }
    // 低血量红色边缘
    if(p.hp/p.pmax<.3&&!s.death){
      const a=(1-p.hp/p.pmax/.3)*.5;
      const vg3=ctx.createRadialGradient(w/2,h/2,h*.28,w/2,h/2,h*.82);
      vg3.addColorStop(0,'rgba(160,0,0,0)');vg3.addColorStop(1,`rgba(160,10,10,${a})`);
      ctx.fillStyle=vg3;ctx.fillRect(0,0,w,h);
    }
    // 爆头：红色取景脉冲
    if(s.hsFlash>0){
      const a=s.hsFlash;
      const vgh=ctx.createRadialGradient(w/2,h/2,h*.16,w/2,h/2,h*.8);
      vgh.addColorStop(0,'rgba(0,0,0,0)');vgh.addColorStop(.65,`rgba(170,18,18,${.14*a})`);vgh.addColorStop(1,`rgba(255,44,44,${.3*a})`);
      ctx.fillStyle=vgh;ctx.fillRect(0,0,w,h);
    }
    // 胶片颗粒（电影感）
    if(s.cine>.3){
      for(let i=0;i<90;i++){
        const gx=(i*97+(s.t*260|0)*3)%w, gy2=(i*53+(s.t*150|0)*2)%h;
        ctx.fillStyle=i%3?'rgba(0,0,0,.05)':'rgba(255,255,255,.03)';
        ctx.fillRect(gx,gy2,1,1);
      }
    }
    // 专注 / 技能 HUD
    const fw=180,fx=w*.06,fy=h*.88;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(fx,fy,fw,7);
    ctx.fillStyle=p.focus>=35?'#8fd0ff':'#6b7580';ctx.fillRect(fx+1,fy+1,(fw-2)*clamp(p.focus/p.focusMax,0,1),5);
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='700 10px "PingFang SC",sans-serif';ctx.textAlign='left';
    const sk=SKILLS.get();
    ctx.fillText(sk.n+(p.skillCd>0?'  '+Math.ceil(p.skillCd)+'s':'  Q'),fx,fy-6);
    // 视角提示
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.textAlign='right';
    ctx.fillText('视角 '+this.views[s.view].n+' · C',w-18,h-12);
    // 电影式入场：上下黑幕向中间收拢后拉开
    if(s.introT>0){
      const q=clamp(s.introT/.9,0,1),bh=h*.5*q;
      ctx.fillStyle='#000';ctx.fillRect(0,0,w,bh);ctx.fillRect(0,h-bh,w,bh);
      ctx.fillStyle='rgba(216,196,120,'+(.9-q*.6)+')';ctx.fillRect(0,bh-1,w,2);ctx.fillRect(0,h-bh-1,w,2);
      ctx.textAlign='center';ctx.fillStyle='rgba(240,230,200,'+(1-q*.7)+')';
      ctx.font='900 clamp(18px,2.4vw,30px) "PingFang SC",sans-serif';
      ctx.fillText(s.introLabel||'任务开始',w/2,h*.5);
      ctx.fillStyle='rgba(216,196,120,'+(1-q*.7)+')';ctx.font='700 10px sans-serif';
      ctx.fillText('BORN TO BE · 圣洛',w/2,h*.5+26);
    }
    // 入场淡入
    if(s.fade>0){ctx.fillStyle=`rgba(0,0,0,${clamp(s.fade,0,1)})`;ctx.fillRect(0,0,w,h)}
    // 暂停遮罩
    if(s.paused){
      ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';
      ctx.fillStyle='#e8e4d0';ctx.font='900 44px "PingFang SC",sans-serif';
      ctx.fillText('暂 停',w/2,h*.4);
      ctx.font='500 15px "PingFang SC",sans-serif';ctx.fillStyle='#9aa4ae';
      ctx.fillText('Esc 继续游戏        Backspace 放弃任务',w/2,h*.4+46);
      ctx.font='400 12px "PingFang SC",sans-serif';ctx.fillStyle='#6b7580';
      ctx.fillText('鼠标右键可精确瞄准 · 滚轮切换武器 · 空弹自动换弹',w/2,h*.4+74);
    }
    ctx.restore();
    // 空气尘埃与低空薄雾
    ctx.save();
    for(let i=0;i<22;i++){
      const x=((i*173+s.t*18*(i%3+1))%(w+80))-40;
      const y=(i*97+s.t*11*(i%5+1)*.6)%(h*.78)+h*.08;
      const a=.05+.05*Math.sin(s.t*.7+i);
      ctx.fillStyle=`rgba(255,238,205,${a})`;
      ctx.beginPath();ctx.arc(x,y,1+(i%3),0,7);ctx.fill();
    }
    const fog=ctx.createLinearGradient(0,h*.55,0,h);
    fog.addColorStop(0,'rgba(120,140,150,0)');
    fog.addColorStop(1,'rgba(100,120,130,.07)');
    ctx.fillStyle=fog;ctx.fillRect(0,h*.55,w,h*.45);
    // 飘升余烬（战场火星）
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<16;i++){
      const sp=18+(i%5)*7;
      const y=h*.84-((s.t*sp+i*31)%(h*.72));
      const x=((i*197+s.t*10*(i%3+1))%(w+80))-40;
      const a=.1+.2*((Math.sin(s.t*2+i*.9)+1)/2);
      ctx.fillStyle=`rgba(255,${130+((i*13)%70)},55,${a})`;
      ctx.beginPath();ctx.arc(x,y,.8+((i*3)%2),0,7);ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    // 中心连杀电影横幅
    if(s.banner){
      const b=s.banner,L=1.3;
      const lifeQ=clamp(b.life/L,0,1);
      const pop=clamp((L-b.life)/.2,0,1);
      const ease=1-Math.pow(1-pop,3);
      const sc=.5+ease*.72;
      const al=Math.min(1,lifeQ*1.5)*(.6+.4*ease);
      ctx.save();ctx.globalAlpha=al;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.translate(w/2,h*.3);ctx.rotate((1-ease)*.05);ctx.scale(sc,sc);
      ctx.font='900 clamp(28px,5.2vw,66px) "PingFang SC",sans-serif';
      ctx.shadowColor='#000';ctx.shadowBlur=16;
      ctx.fillStyle='#000';ctx.fillText(b.t,2,3);
      ctx.fillStyle=b.c;ctx.shadowBlur=22;ctx.shadowColor=b.c;ctx.fillText(b.t,0,0);
      ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='700 10px sans-serif';
      ctx.fillText('KILL STREAK  ×'+b.n,0,40);
      ctx.restore();
    }
    // 死亡 / 被捕演出：红闪 → 画面静止变黑白 → 死亡/death 浮现 → 重新开始
    if(s.death){
      const t=s.deathT;
      // 红闪
      if(t<.32){
        ctx.fillStyle=`rgba(190,10,10,${(1-t/.32)*.82})`;ctx.fillRect(0,0,w,h);
      }else{
        // 黑白滤镜覆盖整个已绘制画面
        ctx.save();
        ctx.globalCompositeOperation='saturation';
        ctx.fillStyle='rgba(128,128,128,1)';ctx.fillRect(0,0,w,h);
        ctx.restore();
        ctx.save();
        ctx.globalCompositeOperation='luminosity';
        ctx.drawImage(ctx.canvas,0,0);
        ctx.restore();
        // 暗角
        const vg=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.2,w/2,h/2,Math.max(w,h)*.7);
        vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');
        ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
        // 死亡文字浮现
        const fade=clamp((t-1.0)/1.4,0,1);
        ctx.globalAlpha=fade;
        ctx.textAlign='center';
        ctx.fillStyle='#e8e8e8';
        ctx.font='900 clamp(56px,10vw,110px) "PingFang SC",sans-serif';
        ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=30;
        ctx.fillText('死 亡',w/2,h*.44);
        ctx.shadowBlur=0;
        ctx.fillStyle='rgba(255,255,255,.35)';ctx.font='300 clamp(16px,2.4vw,28px) "Georgia",serif';
        ctx.fillText('death',w/2,h*.52);
        ctx.globalAlpha=clamp((t-2.0)/1.0,0,1);
        ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='400 13px "PingFang SC",sans-serif';
        ctx.fillText('点击屏幕 或 按 R 重新开始',w/2,h*.62);
        ctx.globalAlpha=1;
      }
    }
    HUD.radar(s);
    // 镜头外目标指引箭头（GTA 式目标标记）
    const objX=this.objectiveX(s);
    if(objX!=null){
      const sx=objX-cam;
      if(sx<30||sx>w-30){
        const right=sx>w-30;
        const ax=right?w-48:48, ay=h*.42;
        ctx.save();ctx.translate(ax,ay);
        ctx.globalAlpha=.6+.4*Math.sin(s.t*6);
        ctx.fillStyle='#ffd24d';
        ctx.beginPath();
        if(right){ctx.moveTo(22,0);ctx.lineTo(-7,-15);ctx.lineTo(-7,15)}
        else{ctx.moveTo(-22,0);ctx.lineTo(7,-15);ctx.lineTo(7,15)}
        ctx.closePath();ctx.fill();
        ctx.globalAlpha=1;
        ctx.fillStyle='rgba(255,210,77,.85)';ctx.font='900 10px sans-serif';ctx.textAlign='center';
        ctx.fillText(Math.round(Math.abs(objX-s.p.x)/10)+' m',0,30);
        ctx.restore();
      }
    }
    function p2v(e){return Math.abs(e.x-s.p.x)<400?1:0}
  }
};

/* ---------- 横版赛车引擎 ---------- */
const RACE={
  start(cfg,onEnd){
    G.state='play';HUD.hide();DLG.hideAll();
    const h=H();
    // 阶段检查点：进入追逃/驾驶段即登记，失败只重跑本段而非整章
    if(typeof STORY!=='undefined')STORY.cp=()=>RACE.start(cfg,onEnd);
    const s={cfg,onEnd,over:false,t:0,dist:0,goal:cfg.goal||2600,
      y:h*.52*.5,latv:0,drift:0,nitro:100,boost:1,speed:cfg.speed||420,hitN:0,maxHit:cfg.maxHit||3,
      obs:[],spawnT:.7,inv:0,chase:cfg.chase,finishT:0,lines:cfg.lines||[],offRoad:false,
      cop:{y:h*.52*.5,x:0,ram:2},skid:[],shakeT:0};
    s.lines.forEach(l=>l.done=false);
    HUD.show({obj:cfg.obj});
    AU.music('race',true,.55);
    HUD.keys('驾驶操作',[['W / S','左右变道'],['Shift','氮气加速'],['空格','手刹漂移'],['Esc','暂停']]);
    G.mode={s,
      update:dt=>this.upd(s,dt),
      draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Escape'){s.paused=!s.paused;s.paused?AU.ui():AU.uiBack();return}
        if(s.paused&&c==='Backspace'){G.mode=null;HUD.clearPrompt();const cb=s.onEnd;cb&&cb({win:false})}
      }
    };
  },
  upd(s,dt){
    if(s.over||s.paused)return;
    s.t+=dt;
    const w=W(),h=H();
    const roadTop=h*.28,roadH=h*.52;
    s.speedBase=(s.cfg.speed||420)+Math.min(230,s.t*11);
    // 模拟量转向：不是一格一格跳，手感接近 GTA 追车
    let steer=0;
    if(IN.keys.KeyW||IN.keys.ArrowUp)steer=-1;
    if(IN.keys.KeyS||IN.keys.ArrowDown)steer=1;
    s.latv=lerp(s.latv,steer*380,1-Math.pow(.004,dt));
    // 手刹漂移
    const hb=!!IN.keys.Space;
    s.drift=clamp(s.drift+(hb?dt*3:-dt*3),0,1);
    s.y=clamp(s.y+s.latv*dt,6,roadH-28);
    // 氮气
    const wantN=!!(IN.keys.ShiftLeft||IN.keys.ShiftRight);
    if(wantN&&s.nitro>0&&!hb){s.nitro=Math.max(0,s.nitro-dt*30);s.boost=lerp(s.boost,1.55,.16)}
    else{s.nitro=Math.min(100,s.nitro+dt*9);s.boost=lerp(s.boost,1,.1)}
    const off=(s.y<9||s.y>roadH-31);
    if(off&&!s.offRoad){s.offRoad=true;G.setShake(5)}
    if(!off)s.offRoad=false;
    s.speed=s.speedBase*s.boost*(hb?.72:1)*(off?.62:1);
    s.dist+=s.speed*dt*.5;
    HUD.obj(`${s.cfg.obj} <b>${Math.floor(s.dist)}</b> / ${s.goal}m`);
    if(wantN&&s.nitro>2&&Math.random()<.5){
      s.skid.push({x:w*.2-90-rand(0,40),y:s.y+rand(-16,18),life:.22,c:'#8fd0ff'});
    }
    // 车流
    s.spawnT-=dt;
    if(s.spawnT<=0){
      s.spawnT=rand(.42,.92);
      s.obs.push({x:w+150,y:rand(10,roadH-36),spd:s.speed*rand(.38,.62),
        c:['#ffb347','#c58bff','#4aa3ff','#e0d8c4','#ff7fb1'][irand(0,4)],truck:Math.random()<.22});
    }
    for(const ln of s.lines){if(!ln.done&&s.dist>ln.at){ln.done=true;DLG.say(ln.who,ln.text,{dur:2400})}}
    const px=w*.2;
    if(s.inv>0)s.inv-=dt;
    for(const o of s.obs){
      o.x-=o.spd*dt*1.9;
      if(o.x<px+62&&o.x>px-62&&Math.abs(o.y-(s.y+10))<40&&s.inv<=0){
        s.inv=.9;s.hitN++;s.nitro=Math.max(0,s.nitro-25);
        G.setShake(12);redFlash();AU.explosion();s.drift=1;
        o.x-=90;
        if(s.hitN>=s.maxHit){this.end(s,false);return}
      }
      // 擦身而过回氮气（GTA 式擦车奖励）
      if(!o.near&&o.x<px-48&&o.x>px-130&&Math.abs(o.y-(s.y+10))<54){
        o.near=true;s.nitro=Math.min(100,s.nitro+12);AU.passby();
      }
    }
    s.obs=s.obs.filter(o=>o.x>-190);
    // 警车贴身追撞
    if(s.chase){
      const cop=s.cop;
      cop.y=lerp(cop.y,s.y,.06);
      cop.x=px-122+Math.sin(s.t*2.4)*12;
      cop.ram-=dt;
      if(cop.ram<=0&&Math.abs(cop.y-s.y)<30){
        cop.ram=rand(2.2,3.4);
        if(s.inv<=0){
          s.inv=.8;s.hitN++;G.setShake(11);redFlash();AU.noise(.2,.28,160);
          if(s.hitN>=s.maxHit){this.end(s,false);return}
        }
      }
    }
    // 漂移胎痕
    if((s.drift>.25||Math.abs(s.latv)>190)&&Math.random()<.6)s.skid.push({x:px-30,y:s.y+14,life:.6,c:'#2b2b2b'});
    for(const k of s.skid){k.x-=s.speed*dt*1.25;k.life-=dt}
    s.skid=s.skid.filter(k=>k.life>0&&k.x>-20);
    if(s.dist>=s.goal)this.end(s,true);
  },
  end(s,win){
    if(s.over)return;s.over=true;HUD.hide();DLG.hideAll();
    if(win){AU.ok();ach('race')}else{AU.fail();AU.heart();redFlash()}
    const cb=s.onEnd;G.mode=null;cb&&cb({win});
  },
  draw(s){
    const w=W(),h=H();
    const roadTop=h*.28,roadH=h*.52;
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#1c1430');sky.addColorStop(.5,'#3a2033');sky.addColorStop(1,'#0e0e0e');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // 远景楼群
    ctx.fillStyle='#16121f';
    for(let i=0;i<12;i++){const bx=i*180-(s.dist*.15%180);ctx.fillRect(bx,h*.12+(i%3)*20,110,h*.16)}
    // 路灯（随速度后退）
    for(let i=0;i<8;i++){
      const lx=((i*240-(s.dist*1.4)%240)+w)%(w+240)-120;
      ctx.fillStyle='rgba(255,220,140,.12)';ctx.beginPath();ctx.arc(lx,roadTop-16,22,0,7);ctx.fill();
      ctx.fillStyle='#2d2a33';ctx.fillRect(lx-2,roadTop-30,4,30);
    }
    // 路面
    ctx.fillStyle='#191919';ctx.fillRect(0,roadTop,w,roadH);
    ctx.fillStyle='#232323';ctx.fillRect(0,roadTop+roadH,w,h-roadTop-roadH);
    // 边线路肩
    ctx.fillStyle='#2c2a22';ctx.fillRect(0,roadTop-5,w,5);ctx.fillRect(0,roadTop+roadH,w,5);
    ctx.strokeStyle='#d8c478';ctx.lineWidth=3;ctx.setLineDash([40,30]);ctx.lineDashOffset=-s.dist*1.6;
    for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(0,roadTop+roadH/4*i);ctx.lineTo(w,roadTop+roadH/4*i);ctx.stroke()}
    ctx.setLineDash([]);
    // 胎痕
    for(const k of s.skid){ctx.globalAlpha=clamp(k.life*1.4,0,1);ctx.fillStyle=k.c||'#2b2b2b';ctx.fillRect(k.x,roadTop+k.y,26,3)}
    ctx.globalAlpha=1;
    // 警车
    if(s.chase){
      const cop=s.cop;
      this.car(cop.x,roadTop+cop.y+10,'#20242e',true,false,Math.sin(s.t*3)*.03);
      // 爆闪
      const on=Math.floor(s.t*8)%2;
      ctx.fillStyle=on?'#ff4747':'#4aa3ff';ctx.beginPath();ctx.arc(cop.x-10,roadTop+cop.y-8,5,0,7);ctx.fill();
      ctx.fillStyle=on?'#4aa3ff':'#ff4747';ctx.beginPath();ctx.arc(cop.x+10,roadTop+cop.y-8,5,0,7);ctx.fill();
      ctx.fillStyle='#ff6a5c';ctx.font='700 12px sans-serif';ctx.textAlign='center';
      ctx.fillText('「站住！！」',cop.x,roadTop+cop.y-30);
    }
    // 车流
    for(const o of s.obs)this.car(o.x,roadTop+o.y+10,o.c,false,o.truck);
    // 玩家车
    const px=w*.2;
    if(!(s.inv>0&&Math.floor(s.t*16)%2))
      this.car(px,roadTop+s.y+10,'#4aa3ff',false,false,clamp(-s.latv/1400,-.22,.22)+s.drift*(s.latv>0?.06:-.06));
    // 氮气速度线
    if(s.boost>1.2){
      ctx.strokeStyle='rgba(160,220,255,.35)';ctx.lineWidth=1.5;
      for(let i=0;i<14;i++){
        const ly=rand(roadTop,roadTop+roadH);
        ctx.beginPath();ctx.moveTo(w-rand(0,60),ly);ctx.lineTo(w-rand(90,240),ly);ctx.stroke();
      }
      ctx.fillStyle='rgba(120,200,255,.22)';ctx.fillRect(0,0,w,h);
    }
    // 速度 / 氮气
    ctx.save();
    ctx.textAlign='left';
    ctx.fillStyle='#e9e4d6';ctx.font='900 30px "PingFang SC",sans-serif';
    ctx.fillText(Math.round(s.speed/6),26,h*.18);
    ctx.fillStyle='#8a94a6';ctx.font='600 11px sans-serif';ctx.fillText('km/h',26,h*.18+16);
    // 氮气条
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(26,h*.18+26,180,8);
    const ng=ctx.createLinearGradient(26,0,206,0);ng.addColorStop(0,'#4aa3ff');ng.addColorStop(1,'#8fd0ff');
    ctx.fillStyle=ng;ctx.fillRect(26,h*.18+26,180*s.nitro/100,8);
    ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1;ctx.strokeRect(26,h*.18+26,180,8);
    ctx.fillStyle='#8fd0ff';ctx.font='600 10px sans-serif';ctx.fillText('氮气  Shift',26,h*.18+48);
    // 撞击次数
    ctx.textAlign='right';ctx.fillStyle='#ff8a5c';ctx.font='700 12px sans-serif';
    ctx.fillText('碰撞 '+s.hitN+' / '+s.maxHit,w-26,h*.18+8);
    ctx.restore();
    const vg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.9);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    if(s.paused){
      ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.fillStyle='#e8e4d0';ctx.font='900 44px "PingFang SC",sans-serif';
      ctx.fillText('暂 停',w/2,h*.4);
      ctx.font='500 15px "PingFang SC",sans-serif';ctx.fillStyle='#9aa4ae';
      ctx.fillText('Esc 继续比赛        Backspace 放弃',w/2,h*.4+46);
    }
  },
  car(x,y,c,angry,truck,tilt=0){
    ctx.save();ctx.translate(x,y);
    if(tilt)ctx.rotate(tilt);
    ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(0,16,truck?46:34,8,0,0,7);ctx.fill();
    ctx.fillStyle=c;const L=truck?92:66;
    ctx.beginPath();ctx.roundRect(-L/2,-14,L,26,6);ctx.fill();
    // 车顶高光
    ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.roundRect(-L/2+4,-11,L-8,7,4);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(-L/2+10,-11,16,20);
    if(truck){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(L/2-34,-12,26,22)}
    // 轮胎
    ctx.fillStyle='#111';[-L/2+14,L/2-26].forEach(wx=>{ctx.beginPath();ctx.arc(wx,13,8,0,7);ctx.fill();
      ctx.fillStyle='#333';ctx.beginPath();ctx.arc(wx,13,3,0,7);ctx.fill();ctx.fillStyle='#111'});
    // 尾灯
    ctx.fillStyle=angry?'#ff4747':'#ff6a5c';ctx.fillRect(-L/2-2,-8,4,5);
    ctx.fillStyle='#ffeaa0';ctx.fillRect(L/2-2,-6,3,4);
    if(angry){ctx.fillStyle='#ff0';ctx.fillRect(L/2-6,-8,5,5)}
    ctx.restore();
  }
};

/* ---------- 横版徒步追逐（被追/追逃） ---------- */
const CHASE={
  gy(){return H()*.8},
  start(cfg,onEnd){
    G.state='play';HUD.hide();DLG.hideAll();
    document.querySelectorAll('#mmenu,.panel').forEach(e=>e.remove());
    // 阶段检查点：进入追逃段即登记，失败只重跑本段而非整章
    if(typeof STORY!=='undefined')STORY.cp=()=>CHASE.start(cfg,onEnd);
    const worldW=Math.max(cfg.dist||3400,3400);
    const obs=[];
    for(let x=680;x<worldW-420;x+=rand(360,520)){
      const t=Math.random()<.35?'bar':'crate';
      obs.push({x,t,w:t==='bar'?40:52,h:t==='bar'?78:62,hit:false});
    }
    const s={cfg,onEnd,over:false,t:0,worldW,camX:0,fade:1,
      p:{x:110,y:0,vy:0,face:1,ph:0,onG:true,jumps:0,slideT:0,slideCd:0,stumble:0,inv:0,state:'run',
        shootCd:0,muzzle:0,ammo:18,fire:true},
      obs,gap:cfg.gap||300,gap0:cfg.gap||300,goalX:worldW-260,
      dust:[],chase:true,pursuers:cfg.pursuers||2,
      bs:[],pursuerHp:60,pursuerMax:60,
      indoor:cfg.indoor===true,breached:cfg.indoor!==true,doorX:cfg.indoor===true?1180:-1,
      doorT:0,siren:0,gunT:rand(1.0,1.8),nearT:0,alarm:0,flashT:0,heli:null,heliDone:false};
    HUD.show({obj:`${cfg.obj} · ${s.indoor?'冲出仓库':'甩开追兵'} <b>${Math.round(s.gap)}m</b>`});
    AU.music('chase',true,.6);
    HUD.keys('追逃操作',[['空格','跳跃'],['S','滑铲'],['Esc','暂停']]);
    HUD.prompt('自动向前跑 · <b>空格</b> 跳过木箱 · <b>S</b> 滑过横杆 · Esc 暂停');
    G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Escape'){s.paused=!s.paused;s.paused?AU.ui():AU.uiBack();return}
        if(s.paused){if(c==='Backspace'){G.mode=null;HUD.clearPrompt();const cb=s.onEnd;cb&&cb({win:false})}return}
        if(c==='Space'||c==='KeyW'||c==='ArrowUp'){const p=s.p;if(p.onG||p.jumps<2){if(!p.onG)p.jumps++;p.vy=p.onG?-800:-720;p.onG=false;AU.beep(620,.05,'square',.06)}}
        if(c==='KeyS'||c==='ArrowDown'){const p=s.p;if(p.onG&&p.slideCd<=0){p.slideT=.42;p.slideCd=.9;AU.noise(.16,.12,260)}}
        if(c==='KeyJ')this.shootBack(s);
      }};
  },
  shootBack(s){
    const p=s.p;if(p.ammo<=0||p.shootCd>0||p.slideT>0)return;
    p.shootCd=.18;p.ammo--;p.muzzle=1;AU.eshot();G.setShake(2);
    const bx=p.x, by=this.gy()+p.y-52;
    s.bs.push({x:bx,y:by,vx:-700,vy:0,life:1.2,friendly:true,dmg:8,trail:[]});
    if(p.ammo===0)s.floats?s.floats.push({x:p.x,y:-140,t:'没子弹了，快跑!',life:1,c:'#ff6a5c'}):null;
  },
  upd(s,dt){
    if(s.over)return;
    if(s.paused)return;
    s.t+=dt;if(s.fade>0)s.fade-=dt*1.5;
    const p=s.p,gy=this.gy(),ax=IN.axis();
    if(p.slideCd>0)p.slideCd-=dt;
    if(p.inv>0)p.inv-=dt;
    const sprint=IN.keys.ShiftLeft&&p.slideT<=0;
    if(p.slideT>0)p.slideT-=dt;
    if(ax.x)p.face=ax.x>0?1:-1;
    // 边跑边反击（鼠标按住或 J 点射，朝身后追兵射击）
    p.shootCd-=dt;p.muzzle=Math.max(0,p.muzzle-dt*6);
    if((IN.mdown)&&p.ammo>0&&p.slideT<=0)this.shootBack(s);
    // 自动向前跑：玩家只需要跳/滑铲躲障碍
    const fwd=1;
    const spd=p.slideT>0?430:300;
    p.x=clamp(p.x+fwd*spd*dt,60,s.worldW-60);
    // 室内 → 室外：撞开仓库铁门，进入街区追逃
    if(s.indoor&&!s.breached&&p.x>=s.doorX){
      s.breached=true;s.doorT=.7;s.gap=Math.min(s.gap0+240,s.gap+36);
      G.setShake(11);AU.hit();s.flashT=.4;
      for(let i=0;i<18;i++)s.dust.push({x:s.doorX+rand(-40,40),y:-rand(20,140),vx:rand(-160,160),vy:rand(-260,-40),life:rand(.4,.8),c:'#cfd8c4',sz:rand(2,5),g:420});
      s.dust.push({x:p.x,y:-150,t:'冲出仓库！',life:1.2,c:'#ffe9a8'});
      HUD.prompt('冲上街了！<b>空格</b> 跳木箱 · <b>S</b> 滑横杆');
    }
    // 跳跃
    p.vy+=2500*dt;p.y+=p.vy*dt;
    const wasAir=!p.onG;
    if(p.y>=0){p.y=0;p.vy=0;p.onG=true;p.jumps=0}
    if(wasAir&&p.onG){for(let i=0;i<8;i++)s.dust.push({x:p.x,y:0,vx:rand(-120,120),vy:-rand(20,70),life:.3,c:'#cfd8c4',sz:rand(2,4),g:260})}
    p.state=p.slideT>0?'slide':(!p.onG?(p.vy<0?'jump':'fall'):(fwd>.1?'run':'idle'));
    p.ph+=dt*(p.slideT>0?1.6:(fwd>.1?(sprint?1.7:1.25):.5));
    if(p.onG&&fwd>.1&&Math.random()<.4)s.dust.push({x:p.x-p.face*10,y:0,vx:-p.face*rand(40,120),vy:-rand(10,50),life:.28,c:'#9fae94',sz:rand(1,3),g:200});
    // 追兵距离
    const target=196; // 追兵速度（低于玩家普通跑 252，稳健前进即可拉开）
    s.gap+=((fwd>0?spd:0)-target)*dt*.55;
    if(p.stumble>0){p.stumble-=dt;s.gap-=18*dt}
    s.gap=Math.max(0,Math.min(s.gap0+240,s.gap));
    if(s.doorT>0)s.doorT-=dt;
    if(s.flashT>0)s.flashT-=dt;
    if(s.nearT>0)s.nearT-=dt;
    s.siren+=dt;s.alarm+=dt;
    // 追兵开火：室外近距离会不断有子弹擦过
    if((!s.indoor||s.breached)&&s.gap<235&&s.pursuers>0){
      s.gunT-=dt;
      if(s.gunT<=0){
        s.gunT=rand(1.1,2.0);s.nearT=.24;G.setShake(3);AU.eshot();AU.passby();
        if(Math.random()<.55)s.dust.push({x:p.x+rand(-10,10),y:-rand(60,150),t:'子弹擦过！',life:.7,c:'#ff8a5c'});
      }
    }
    // 障碍
    for(const o of s.obs){
      if(o.hit)continue;
      if(Math.abs(o.x-p.x)<(o.w/2+18)){
        if(o.t==='bar'){
          if(p.slideT>0){o.hit=true;AU.beep(900,.05,'sine',.08);s.gap=Math.min(s.gap0+240,s.gap+26)}
          else if(p.inv<=0){o.hit=true;p.inv=.6;p.stumble=.5;s.gap-=64;G.setShake(9);AU.hit();redFlash();
            s.dust.push({x:p.x,y:-40,t:'撞到横杆!',life:.9,c:'#ff6a5c'})}
        }else{
          if(p.y<-42){o.hit=true;s.gap=Math.min(s.gap0+240,s.gap+20)}
          else if(p.inv<=0){o.hit=true;p.inv=.6;p.stumble=.5;s.gap-=64;G.setShake(9);AU.hit();redFlash();
            s.dust.push({x:p.x,y:-40,t:'撞到木箱!',life:.9,c:'#ff6a5c'})}
        }
      }
    }
    // 反击子弹：朝身后飞，命中追兵则击退（增大 gap）
    for(const b of s.bs){
      b.x+=b.vx*dt;b.life-=dt;
      if(b.life<=0||b.x<s.camX-100){b.gone=true;continue}
      // 追兵在玩家身后 gap 距离处
      const pursuerX=p.x-s.gap;
      if(b.x<=pursuerX+14&&b.x>=pursuerX-20&&!b.gone){
        b.gone=true;s.pursuerHp-=b.dmg;AU.hit();G.setShake(3);
        for(let i=0;i<6;i++)s.dust.push({x:pursuerX,y:-40,vx:rand(-60,60),vy:rand(-80,10),life:.4,c:'#ff6a5c',sz:rand(2,4),g:240});
        if(s.pursuerHp<=0){s.pursuerHp=s.pursuerMax;s.pursuers--;s.gap=Math.min(s.gap0+240,s.gap+120);AU.ok();G.setShake(6);
          s.dust.push({x:p.x,y:-140,t:'击倒一名追兵！',life:1.1,c:'#ffe9a8'});
          if(s.pursuers<=0){this.end(s,true);return}}
      }
    }
    s.bs=s.bs.filter(b=>!b.gone);
    // 冲到出口即成功：优先判定，避免「已到出口却被追上」误判失败
    if(p.x>=s.goalX-20){this.end(s,true);return}
    if(s.gap<=30){this.end(s,false);return}
    HUD.obj(`${s.cfg.obj} · ${s.indoor&&!s.breached?'冲出仓库':'甩开追兵'} <b>${Math.round(s.gap)}m</b> · 追兵 <b>${s.pursuers}</b> · 弹药 <b>${p.ammo}</b>`);
    s.camX=lerp(s.camX,clamp(p.x-W()*.34,0,Math.max(0,s.worldW-W())),.1);
    for(const d of s.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=(d.g||0)*dt;d.vx*=.97;d.life-=dt}
    s.dust=s.dust.filter(d=>d.life>0);
  },
  end(s,win){
    if(s.over)return;s.over=true;HUD.hide();HUD.clearPrompt();
    win?AU.ok():(AU.fail(),AU.heart(),redFlash());
    const cb=s.onEnd;G.mode=null;cb&&cb({win});
  },
  /* 警用直升机 + 索降敌人（精细动画） */
  drawHeli(s,w,h){
    const hc=s.heli,t=hc.t,gy=this.gy();
    const hx=hc.x-s.camX, hy=hc.y;
    // 探照灯（锥形光束 + 地面光圈）
    ctx.save();ctx.globalCompositeOperation='screen';
    const lg=ctx.createLinearGradient(hx,hy,hx+30,gy);
    lg.addColorStop(0,'rgba(255,240,200,.22)');lg.addColorStop(1,'rgba(255,240,200,0)');
    ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx-60,gy);ctx.lineTo(hx+140,gy);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,240,200,.10)';ctx.beginPath();ctx.ellipse(hx+40,gy,90,16,0,0,7);ctx.fill();
    ctx.restore();
    // 索降绳索 + 滑降敌人
    for(let di=0;di<2;di++){
      const dt0=1.0+di*1.0;
      if(t>dt0-0.6&&t<dt0+2.2){
        const rx=hx+(di?36:-30);
        ctx.strokeStyle='rgba(200,200,200,.5)';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(rx,hy+14);ctx.lineTo(rx,gy-60);ctx.stroke();
        const q=clamp((t-dt0)/1.8,0,1);
        const ey=lerp(hy+20,gy-4,q);
        drawSide(rx,ey,{c:'#2b2b2b',c2:'#15151a',face:-1,st:q<1?'fall':'idle',h:66});
      }
    }
    // 机身
    ctx.save();ctx.translate(hx,hy+Math.sin(t*3)*3);
    ctx.fillStyle='#1a2028';ctx.beginPath();ctx.ellipse(0,0,48,20,0,0,7);ctx.fill();
    ctx.fillRect(34,-4,44,7);
    ctx.fillStyle='#0e1319';ctx.fillRect(74,-18,5,20);
    ctx.beginPath();ctx.ellipse(76,-18,4,8,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(120,180,230,.5)';ctx.beginPath();ctx.ellipse(26,-2,16,12,0,0,7);ctx.fill();
    ctx.fillStyle='#2c333c';ctx.fillRect(-40,14,80,4);
    ctx.fillStyle=Math.sin(t*10)>0?'#ff4040':'#4080ff';ctx.beginPath();ctx.arc(0,-20,4,0,7);ctx.fill();
    // 主旋翼
    ctx.strokeStyle='rgba(200,210,220,.55)';ctx.lineWidth=3;
    for(let i=0;i<2;i++){ctx.save();ctx.translate(0,-24);ctx.rotate(t*32+i*Math.PI/2);ctx.beginPath();ctx.moveTo(-62,0);ctx.lineTo(62,0);ctx.stroke();ctx.restore()}
    ctx.fillStyle='#3a424c';ctx.beginPath();ctx.arc(0,-24,5,0,7);ctx.fill();
    ctx.restore();
  },
  draw(s){
    const w=W(),h=H(),gy=this.gy(),cam=s.camX;
    if(s.indoor&&!s.breached){
      // ===== 室内仓库：铁皮墙 / 货架 / 出口铁门 / 警报灯 =====
      ctx.fillStyle='#14100d';ctx.fillRect(0,0,w,h);
      const wall=ctx.createLinearGradient(0,0,0,gy);
      wall.addColorStop(0,'#1b1712');wall.addColorStop(1,'#0e0b09');
      ctx.fillStyle=wall;ctx.fillRect(0,0,w,gy);
      for(let x=((-(cam*.7))%64+64)%64;x<w;x+=64){ctx.fillStyle='rgba(255,255,255,.022)';ctx.fillRect(x,0,26,gy)}
      ctx.fillStyle='#0a0806';ctx.fillRect(0,0,w,44);
      for(let i=0;i<6;i++){const lx=((i*260-cam*.7)%(w+260))-130;
        ctx.fillStyle='rgba(255,220,150,.10)';ctx.fillRect(lx,44,150,6);
        ctx.fillStyle='rgba(255,230,170,.5)';ctx.fillRect(lx+14,50,122,2)}
      for(let i=0;i<9;i++){const sx=((i*330-cam*.55)%(w+330))-165;
        ctx.fillStyle='#1d1813';ctx.fillRect(sx,gy-150,120,150);
        ctx.fillStyle='rgba(255,255,255,.03)';for(let r=0;r<3;r++)ctx.fillRect(sx+8,gy-140+r*44,104,4)}
      const dx=s.doorX-cam;
      ctx.fillStyle='#2a241c';ctx.fillRect(dx-52,gy-150,104,150);
      ctx.strokeStyle='#6b5533';ctx.lineWidth=4;ctx.strokeRect(dx-52,gy-150,104,150);
      ctx.fillStyle='rgba(255,80,60,.16)';ctx.fillRect(dx-44,gy-142,88,20);
      ctx.fillStyle='rgba(255,120,90,.85)';ctx.font='900 12px sans-serif';ctx.textAlign='center';
      ctx.fillText('出口',dx,gy-128);
      const al=.16+.10*Math.sin(s.alarm*7);
      ctx.fillStyle=`rgba(255,60,40,${al})`;ctx.beginPath();ctx.arc(dx,gy-168,80+Math.sin(s.alarm*7)*10,0,7);ctx.fill();
      for(let i=0;i<30;i++){const x=((i*137-cam*.9)%w+w)%w,y=(i*89+s.t*22)%gy;ctx.fillStyle='rgba(255,240,210,.10)';ctx.fillRect(x,y,15,1.5)}
    }else{
    // 夜空
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#0b1220');sky.addColorStop(.55,'#1a2030');sky.addColorStop(1,'#0c0f0d');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    // 月亮
    ctx.fillStyle='rgba(230,235,220,.75)';ctx.beginPath();ctx.arc(w*.8,h*.14,24,0,7);ctx.fill();
    // 远山/楼群视差
    ctx.fillStyle='#141a22';
    for(let i=0;i<16;i++){const bx=((i*220-cam*.25)%(w+260))-130;ctx.fillRect(bx,gy-h*.22,150,h*.22);}
    ctx.fillStyle='#1b232b';
    for(let i=0;i<20;i++){const bx=((i*170-cam*.5)%(w+220))-110;ctx.fillRect(bx,gy-h*.14,120,h*.14)}
    // 发光窗
    for(let i=0;i<22;i++){
      const bx=((i*97-cam*.5)%(w+200))-100,bw=(i%5===0)?'rgba(255,210,120,.55)':'rgba(140,180,220,.35)';
      ctx.fillStyle=bw;ctx.fillRect(bx,gy-h*.13+(i%4)*18,10,8);
    }
    }
    // 地面
    const gg=ctx.createLinearGradient(0,gy,0,h);
    gg.addColorStop(0,'#20261f');gg.addColorStop(1,'#0d0f0c');
    ctx.fillStyle=gg;ctx.fillRect(0,gy,w,h-gy);
    if(s.indoor&&!s.breached){
      ctx.fillStyle='#15120e';ctx.fillRect(0,gy,w,h-gy);
      ctx.fillStyle='rgba(255,220,150,.05)';ctx.fillRect(0,gy,w,2);
      ctx.strokeStyle='rgba(255,220,150,.06)';ctx.lineWidth=3;
      for(let i=0;i<10;i++){const x=((i*150-cam)%(w+150))-75;ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x-40,h);ctx.stroke()}
    }
    ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(0,gy,w,2);
    // 移动的地面标记
    ctx.fillStyle='rgba(255,255,255,.07)';
    for(let i=0;i<26;i++){const bx=((i*180-cam)%(w+180))-90;ctx.fillRect(bx,gy+34,70,3)}
    // 障碍
    for(const o of s.obs){
      const x=o.x-cam;if(x<-120||x>w+120)continue;
      if(o.t==='bar'){
        ctx.fillStyle='#3a2a1c';ctx.fillRect(x-5,gy-o.h,10,o.h);
        ctx.fillStyle='#c8503c';ctx.fillRect(x-26,gy-o.h-14,52,12);
        ctx.fillStyle='#fff';ctx.font='900 10px sans-serif';ctx.textAlign='center';ctx.fillText('!',x,gy-o.h-5);
      }else{
        ctx.fillStyle='#4a3a24';ctx.fillRect(x-26,gy-o.h,52,o.h);
        ctx.strokeStyle='#6b5533';ctx.lineWidth=3;ctx.strokeRect(x-26,gy-o.h,52,o.h);
        ctx.beginPath();ctx.moveTo(x-26,gy-o.h+18);ctx.lineTo(x+26,gy-o.h+18);ctx.stroke();
      }
    }
    // 追兵（身后剪影）
    for(let i=0;i<s.pursuers;i++){
      const px=p2(s.p.x,s.gap,cam,i);
      if(px<-160||px>w+160)continue;
      ctx.globalAlpha=.9;
      drawSide(px,gy,{c:'#8a1e1e',c2:'#4a0e0e',h:98,face:1,st:'run',ph:s.t*7+i,seed:i*3.1,gun:i===0});
      ctx.globalAlpha=1;
    }
    // 玩家（可指定本章操作的角色）
    const p=s.p;
    const pchar=(s.cfg&&s.cfg.char)||SV.d.char;
    const pch=CH[pchar]||{c:'#4aa3ff',c2:'#2b6cb8'};
    if(!(p.inv>0&&Math.floor(s.t*24)%2)){
      drawSide(p.x-cam,gy+p.y,{c:pch.c,c2:pch.c2,char:pchar,
        h:100,face:1,st:p.state,ph:p.ph,seed:1.7,band:pchar==='jiaxuan'?'#c03030':null,gun:true,muzzle:p.muzzle});
    }
    // 反击子弹
    for(const b of s.bs){
      const x=b.x-cam;if(x<-60||x>w+60)continue;
      ctx.strokeStyle='rgba(255,220,120,.9)';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x,b.y);ctx.lineTo(x+18,b.y);ctx.stroke();
      ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.arc(x,b.y,2.5,0,7);ctx.fill();
    }
    // 追兵血条
    if(s.pursuers>0&&s.gap<s.gap0+60){
      const pbw=160,pbx=w/2-pbw/2,pby=h*.08;
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(pbx-2,pby-2,pbw+4,12);
      ctx.fillStyle='#ff4747';ctx.fillRect(pbx,pby,pbw*(s.pursuerHp/s.pursuerMax),8);
      ctx.fillStyle='#fff';ctx.font='11px sans-serif';ctx.textAlign='center';
      ctx.fillText(`追兵 ${s.pursuers} 人`,w/2,pby+24);
    }
    // 尘土/文字
    for(const d of s.dust){
      if(d.t){ctx.globalAlpha=clamp(d.life,0,1);ctx.fillStyle=d.c;ctx.font='900 15px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText(d.t,d.x-cam,gy+d.y);ctx.globalAlpha=1;continue}
      ctx.globalAlpha=clamp(d.life*2,0,1);ctx.fillStyle=d.c;
      ctx.fillRect(d.x-cam,gy+d.y,d.sz||2,d.sz||2);ctx.globalAlpha=1;
    }
    // 追兵枪火擦过
    if(s.nearT>0){
      const na=s.nearT/.24,px=p.x-cam;
      ctx.strokeStyle=`rgba(255,220,140,${na})`;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(px-230,gy-96);ctx.lineTo(px-26,gy-110);ctx.stroke();
      ctx.fillStyle=`rgba(255,230,170,${na*.22})`;ctx.fillRect(0,0,w,h);
    }
    // 警灯扫过（室外）
    if(!s.indoor||s.breached){
      const sa=.05+.05*Math.sin(s.siren*4.2);
      ctx.fillStyle=`rgba(255,40,30,${sa})`;ctx.fillRect(0,0,w*.16,h);
      ctx.fillStyle=`rgba(60,120,255,${sa})`;ctx.fillRect(w*.84,0,w*.16,h);
    }
    // 警用直升机 + 索降
    if(s.heli&&(!s.indoor||s.breached))this.drawHeli(s,w,h);
    // 危险红框
    if(s.gap<120){ctx.globalAlpha=(1-s.gap/120)*.35;ctx.fillStyle='#ff2a1a';ctx.fillRect(0,0,w,h);ctx.globalAlpha=1}
    // 破门白闪
    if(s.flashT>0){ctx.fillStyle=`rgba(255,248,230,${clamp(s.flashT/.4,0,1)*.7})`;ctx.fillRect(0,0,w,h)}
    // 距离条
    const bw=Math.min(420,w*.5),bx=(w-bw)/2,by=h*.94;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(bx,by,bw,10);
    ctx.fillStyle=s.gap<120?'#ff4747':'#7fe08a';ctx.fillRect(bx,by,bw*clamp(s.gap/(s.gap0+240),0,1),10);
    ctx.fillStyle='rgba(255,255,255,.7)';ctx.font='11px sans-serif';ctx.textAlign='center';
    ctx.fillText(`追兵距离 ${Math.round(s.gap)}m`,w/2,by-6);
    // 暂停
    if(s.paused){
      ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.fillStyle='#e8e4d0';ctx.font='900 44px "PingFang SC",sans-serif';
      ctx.fillText('暂 停',w/2,h*.4);
      ctx.font='500 15px "PingFang SC",sans-serif';ctx.fillStyle='#9aa4ae';
      ctx.fillText('Esc 继续逃跑        Backspace 放弃',w/2,h*.4+46);
    }
    // 淡入
    if(s.fade>0){ctx.fillStyle=`rgba(0,0,0,${s.fade})`;ctx.fillRect(0,0,w,h)}
  }
};
function p2(px,gap,cam,i){return px-gap-i*46-Math.sin(performance.now()/420+i)*6-cam}

/* ---------- 酸奶制作（时机小游戏） ---------- */
const CRAFT={
  start(cfg,onEnd){
    G.state='play';HUD.hide();
    const steps=['倒入鲜奶','小火慢搅','加入菌种','装瓶密封'];
    const lv=cfg.level||1;
    const s={cfg,onEnd,over:false,steps,si:0,t:0,pos:0,dir:1,
      speed:.55+lv*.25,zone:.24-lv*.045,zoneC:rand(.3,.7),score:0,hits:0,miss:0,
      msg:'',msgT:0,ripple:[]};
    HUD.show({obj:`${cfg.obj} <b>第 ${s.si+1}/4 步 · ${steps[0]}</b>`});
    AU.music('stealth',true,.45);
    HUD.keys('制作操作',[['空格','在金色区域按下'],['Esc','退出']]);
    HUD.prompt('在 <b>金色区域</b> 按下 <b>空格</b>');
    G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Space')this.judge(s);
        if(c==='Escape'){G.mode=null;HUD.clearPrompt();ROAM.start()}
      }};
  },
  judge(s){
    if(s.over)return;
    const d=Math.abs(s.pos-s.zoneC);
    s.ripple.push({r:0,life:.4,ok:d<s.zone/2});
    if(d<s.zone/2){
      s.hits++;s.score+=Math.round(100*(1-d/(s.zone/2)));AU.pick();
      s.msg='完美！';s.msgT=.9;G.setShake(3);
      s.si++;
      if(s.si>=4){this.end(s,true);return}
      s.zoneC=rand(.25,.75);s.pos=0;s.dir=1;
      HUD.obj(`${s.cfg.obj} <b>第 ${s.si+1}/4 步 · ${s.steps[s.si]}</b>`);
    }else{
      s.miss++;AU.fail();s.msg='失手了…';s.msgT=.9;redFlash();
      if(s.miss>=3){this.end(s,false);return}
    }
  },
  upd(s,dt){
    if(s.over)return;
    s.t+=dt;
    s.pos+=s.dir*s.speed*dt;
    if(s.pos>1){s.pos=1;s.dir=-1}
    if(s.pos<0){s.pos=0;s.dir=1}
    if(s.msgT>0)s.msgT-=dt;
    for(const r of s.ripple){r.r+=dt*260;r.life-=dt}
    s.ripple=s.ripple.filter(r=>r.life>0);
  },
  end(s,win){
    if(s.over)return;s.over=true;HUD.hide();HUD.clearPrompt();DLG.hideAll();
    if(win){AU.ok();if(s.score>(SV.d.bestCraft||0)){SV.d.bestCraft=s.score;SV.save()}}
    else{AU.fail();AU.heart();redFlash()}
    const cb=s.onEnd;G.mode=null;cb&&cb({win,score:s.score});
  },
  draw(s){
    const w=W(),h=H(),cx=w/2,cy=h*.56;
    // 后厨
    const bg=ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#141a16');bg.addColorStop(1,'#0a0d0b');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    // 瓷砖墙
    for(let y=0;y<h*.55;y+=54)for(let x=0;x<w;x+=70){
      ctx.strokeStyle='rgba(255,255,255,.035)';ctx.strokeRect(x,y,70,54);
    }
    // 台面
    ctx.fillStyle='#2a2118';ctx.fillRect(0,h*.55,w,h*.45);
    ctx.fillStyle='#3c2f22';ctx.fillRect(0,h*.55,w,7);
    // 奶瓶
    const bottle=(x,y,sc,fill)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
      ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.roundRect(-20,-70,40,70,6);ctx.fill();
      ctx.fillStyle='rgba(245,240,220,.85)';ctx.beginPath();ctx.roundRect(-17,-62+fill*50,34,56-fill*50,4);ctx.fill();
      ctx.fillStyle='#c9c2ac';ctx.fillRect(-11,-84,22,16);
      ctx.fillStyle='#e8e2cd';ctx.fillRect(-13,-90,26,8);
      ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-20,-70,40,70,6);ctx.stroke();
      ctx.restore();
    };
    bottle(w*.18,h*.98,.9,.6);bottle(w*.82,h*.98,.9,.3);bottle(w*.26,h*.94,.65,.75);
    // 蒸汽
    for(let i=0;i<5;i++){
      const px=cx+Math.sin(s.t*1.4+i)*50,py=cy-90-i*22+Math.sin(s.t*2+i)*8;
      ctx.fillStyle=`rgba(255,255,255,${.05+.03*Math.sin(s.t*2+i)})`;
      ctx.beginPath();ctx.arc(px,py,16+i*4,0,7);ctx.fill();
    }
    // 锅
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(cx,cy+52,110,20,0,0,7);ctx.fill();
    const pot=ctx.createLinearGradient(0,cy-40,0,cy+40);
    pot.addColorStop(0,'#5a6470');pot.addColorStop(1,'#2c333a');
    ctx.fillStyle=pot;ctx.beginPath();ctx.roundRect(cx-96,cy-18,192,72,[6,6,18,18]);ctx.fill();
    ctx.strokeStyle='#78838f';ctx.lineWidth=2;ctx.stroke();
    // 奶液
    const milk=ctx.createLinearGradient(0,cy-16,0,cy+10);
    milk.addColorStop(0,'#fdf8ea');milk.addColorStop(1,'#e6dcc2');
    ctx.fillStyle=milk;ctx.beginPath();ctx.ellipse(cx,cy-14,88,15,0,0,7);ctx.fill();
    for(let i=0;i<6;i++){
      const a=s.t*1.6+i*1.05;
      ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();
      ctx.arc(cx+Math.cos(a)*46,cy-15+Math.sin(a*2)*5,3.5+Math.sin(a)*1.5,0,7);ctx.fill();
    }
    // 进度条
    const bw=Math.min(620,w*.7),bx=cx-bw/2,by=h*.72;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(bx-3,by-3,bw+6,34);
    ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;ctx.strokeRect(bx-3,by-3,bw+6,34);
    // 目标区
    const zx=bx+bw*(s.zoneC-s.zone/2),zw=bw*s.zone;
    const zg=ctx.createLinearGradient(zx,0,zx+zw,0);
    zg.addColorStop(0,'rgba(216,196,120,.25)');zg.addColorStop(.5,'rgba(255,215,130,.75)');zg.addColorStop(1,'rgba(216,196,120,.25)');
    ctx.fillStyle=zg;ctx.fillRect(zx,by,zw,28);
    ctx.strokeStyle='#d8c478';ctx.lineWidth=2;ctx.strokeRect(zx,by,zw,28);
    // 指针
    const nx=bx+bw*s.pos;
    ctx.fillStyle='#fff';ctx.shadowColor='#fff';ctx.shadowBlur=14;
    ctx.fillRect(nx-2,by-7,4,42);ctx.shadowBlur=0;
    ctx.beginPath();ctx.moveTo(nx,by-10);ctx.lineTo(nx-7,by-20);ctx.lineTo(nx+7,by-20);ctx.closePath();ctx.fill();
    // 涟漪
    for(const r of s.ripple){
      ctx.strokeStyle=r.ok?`rgba(127,224,138,${r.life*2})`:`rgba(255,71,71,${r.life*2})`;
      ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r.r,0,7);ctx.stroke();
    }
    // 步骤
    ctx.font='800 15px "PingFang SC",sans-serif';ctx.textAlign='center';
    for(let i=0;i<4;i++){
      const sx=cx-210+i*140;
      ctx.fillStyle=i<s.si?'#7fe08a':i===s.si?'#d8c478':'rgba(255,255,255,.22)';
      ctx.beginPath();ctx.arc(sx,h*.87,5,0,7);ctx.fill();
      ctx.font='700 12px "PingFang SC",sans-serif';
      ctx.fillText(s.steps[i],sx,h*.9);
    }
    // 提示
    if(s.msgT>0){ctx.globalAlpha=clamp(s.msgT*1.6,0,1);
      ctx.fillStyle=s.msg==='完美！'?'#7fe08a':'#ff6a5c';
      ctx.font='900 30px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(s.msg,cx,h*.3);ctx.globalAlpha=1}
    ctx.fillStyle='#80796d';ctx.font='700 13px "PingFang SC",sans-serif';
    ctx.fillText(`得分 ${s.score} · 失误 ${s.miss}/3`,cx,h*.96);
  }
};

/* ---------- 横版潜行（跑操躲乌鸡） ---------- */
const SNEAK={
  start(cfg,onEnd){
    G.state='play';HUD.hide();
    const arena=cfg.arena||{x:0,y:0,w:1200,h:620};
    const worldW=Math.max(arena.w,1800);
    const k=worldW/arena.w;
    const MX=v=>clamp((v-arena.x)*k+80,60,worldW-60);
    const s={cfg,onEnd,over:false,t:0,camX:0,fade:1,
      p:{x:MX(cfg.px||arena.x+80),y:0,vy:0,face:1,ph:0,onG:true,jumps:0,rollT:0,inv:0,state:'idle'},
      gs:(cfg.guards||[]).map((g,i)=>({x:MX(g.x),a:g.a0||0,a0:g.a0||0,a1:g.a1||2,dir:1,
        range:g.range||230,fov:g.fov||.5,spd:g.spd||.5,name:g.name||'巡查',seed:i*2.1})),
      alert:0,goalX:MX(cfg.goal?cfg.goal.x:arena.x+arena.w-100),worldW,dust:[]};
    HUD.show({obj:cfg.obj});
    AU.music('stealth',true,.5);
    HUD.keys('潜入操作',[['A / D','移动'],['空格','跳跃'],['F','近身放倒'],['Esc','暂停']]);
    HUD.prompt('A/D 移动 · 空格 跳 · 走到目标点 · <b>靠近守卫按 F 放倒</b> · Esc 暂停');
    G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Escape'){s.paused=!s.paused;s.paused?AU.ui():AU.uiBack();return}
        if(s.paused){if(c==='Backspace'){G.mode=null;HUD.clearPrompt();const cb=s.onEnd;cb&&cb({win:false})}return}
        if(c==='Space'||c==='KeyW'){const p=s.p;if(p.onG||p.jumps<2){if(!p.onG)p.jumps++;p.vy=p.onG?-780:-700;p.onG=false}}
        if(c==='KeyF')this.takedown(s);
      }};
  },
  /* 近身放倒：距离<55时按F，直接制伏，不做视线判定 */
  takedown(s){
    const p=s.p;
    for(const g of s.gs){
      if(g.dead)continue;
      const d=Math.abs(g.x-p.x);
      if(d>55)continue;
      // 执行放倒
      g.dead=true;
      AU.swing&&AU.swing();G.setShake(4);
      s.floats=s.floats||[];
      s.floats.push({x:g.x,y:-120,t:'暗杀!',life:1.2,c:'#7fe08a'});
      for(let i=0;i<14;i++)s.dust.push({x:g.x,y:-30,vx:rand(-160,160),vy:rand(-160,20),life:.5,c:'#c03028',sz:rand(2,4)});
      // 刀光
      s.dust.push({x:g.x,y:-40,vx:0,vy:0,life:.2,c:'#e8f4ff',sz:0,slash:true,a:Math.atan2(p.y+0,-(g.x-p.x))});
      return;
    }
  },
  gy(){return H()*.8},
  upd(s,dt){
    if(s.over)return;
    if(s.paused)return;
    s.t+=dt;if(s.fade>0)s.fade-=dt*1.5;
    const p=s.p,gy=this.gy(),ax=IN.axis();
    if(p.rollT>0)p.rollT-=dt;
    if(ax.x)p.face=ax.x>0?1:-1;
    p.x=clamp(p.x+ax.x*(IN.keys.ShiftLeft?300:215)*dt,50,s.worldW-50);
    p.vy+=2400*dt;p.y+=p.vy*dt;
    if(p.y>=0){p.y=0;p.vy=0;p.onG=true;p.jumps=0}
    p.state=p.rollT>0?'roll':(!p.onG?(p.vy<0?'jump':'fall'):(Math.abs(ax.x)>.1?'run':'idle'));
    p.ph+=dt*(Math.abs(ax.x)>.1?1.2:.5);
    if(p.onG&&Math.abs(ax.x)>.1&&Math.random()<.3)s.dust.push({x:p.x,y:p.y,vx:-p.face*rand(20,60),vy:-rand(10,40),life:.3,c:'#a9b49e',sz:2});
    // 守卫照常巡逻，但不再有视野锥判定：这关就是走到目标点
    for(const g of s.gs){
      if(g.dead)continue;
      g.a+=(g.spd||.5)*dt*g.dir;
      if(g.a>g.a1){g.a=g.a1;g.dir=-1}
      if(g.a<g.a0){g.a=g.a0;g.dir=1}
    }
    // 暗杀提示：靠近即可按F
    let canKill=false;
    for(const g of s.gs){if(!g.dead&&Math.abs(g.x-p.x)<55){canKill=true;break}}
    if(canKill&&!s._ck){HUD.prompt('按 <b>F</b> 放倒守卫');s._ck=true}
    else if(!canKill&&s._ck){HUD.clearPrompt();s._ck=false}
    if(Math.abs(p.x-s.goalX)<50)this.end(s,true);
    for(const d of s.dust){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=200*dt;d.life-=dt}
    s.dust=s.dust.filter(d=>d.life>0);
    if(s.floats){for(const f of s.floats){f.y-=36*dt;f.life-=dt}s.floats=s.floats.filter(f=>f.life>0)}
    s.camX=lerp(s.camX,clamp(p.x-W()*.36,0,Math.max(0,s.worldW-W())),.1);
  },
  end(s,win){
    if(s.over)return;s.over=true;HUD.hide();HUD.clearPrompt();
    win?AU.ok():(AU.fail(),AU.heart(),redFlash());
    const cb=s.onEnd;G.mode=null;cb&&cb({win});
  },
  draw(s){
    const w=W(),h=H(),gy=this.gy(),cam=s.camX;
    // 夜色操场
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#0a1018');sky.addColorStop(.6,'#111b18');sky.addColorStop(1,'#0a0f0b');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgba(230,235,220,.7)';ctx.beginPath();ctx.arc(w*.78,h*.16,22,0,7);ctx.fill();
    // 看台
    ctx.fillStyle='#151d18';
    for(let i=0;i<14;i++){const bx=((i*140-cam*.35)%(w+200))-100;ctx.fillRect(bx,h*.44,120,70)}
    ctx.fillStyle='#1b2620';ctx.fillRect(0,h*.52,w,h*.06);
    // 地面
    ctx.fillStyle='#1a2a1a';ctx.fillRect(0,gy,w,h-gy);
    ctx.fillStyle='#22361f';ctx.fillRect(0,gy,w,6);
    ctx.save();ctx.translate(-cam,0);
    // 跑道
    ctx.strokeStyle='rgba(255,255,255,.07)';ctx.lineWidth=3;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(0,gy+22+i*16);ctx.lineTo(s.worldW,gy+22+i*16);ctx.stroke()}
    // 队伍
    for(let i=0;i<40;i++){
      const px=140+i*74,py=gy-8-(i%2)*10;
      ctx.fillStyle='rgba(120,150,120,.22)';ctx.beginPath();ctx.arc(px,py-24,7,0,7);ctx.fill();
      ctx.fillRect(px-5,py-18,10,20);
    }
    // 守卫
    for(const g of s.gs){
      if(g.dead){
        // 倒地的尸体
        ctx.save();ctx.translate(g.x,gy-6);ctx.rotate(g.x<s.p.x?1.3:-1.3);
        drawSide(0,0,{c:'#2b2b2b',c2:'#111',h:88,face:1,st:'dead',hair:'#000',seed:g.seed});
        ctx.restore();
        // 血迹
        ctx.fillStyle='rgba(150,30,30,.5)';ctx.beginPath();ctx.ellipse(g.x,gy-2,26,6,0,0,7);ctx.fill();
        continue;
      }
      ctx.save();ctx.translate(g.x,gy);ctx.scale(g.x<s.p.x?1:-1,1);
      drawSide(0,0,{c:'#2b2b2b',c2:'#111',h:92,face:1,st:'idle',hair:'#000',seed:g.seed});
      ctx.restore();
      ctx.fillStyle='#ff6a5c';ctx.font='700 11px sans-serif';ctx.textAlign='center';
      ctx.fillText(g.name,g.x,gy-108);
    }
    // 目标
    const gx=s.goalX;
    const gl=ctx.createRadialGradient(gx,gy-30,4,gx,gy-30,64);
    gl.addColorStop(0,'rgba(74,163,255,.55)');gl.addColorStop(1,'rgba(74,163,255,0)');
    ctx.fillStyle=gl;ctx.beginPath();ctx.arc(gx,gy-30,64,0,7);ctx.fill();
    ctx.fillStyle='#4aa3ff';ctx.font='900 14px sans-serif';ctx.textAlign='center';
    ctx.fillText('厕所',gx,gy-78);
    ctx.strokeStyle='rgba(74,163,255,.7)';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(gx,gy-4,26,0,7);ctx.stroke();
    // 尘土 + 刀光
    for(const d of s.dust){
      ctx.globalAlpha=clamp(d.life*2,0,1);
      if(d.slash){
        ctx.strokeStyle=d.c;ctx.lineWidth=4;
        ctx.beginPath();ctx.arc(d.x,gy+d.y,44,d.a-.6,d.a+.6);ctx.stroke();
      }else{ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(d.x,gy+d.y,d.sz,0,7);ctx.fill()}
    }
    ctx.globalAlpha=1;
    // 漂浮文字
    if(s.floats){for(const f of s.floats){
      ctx.globalAlpha=clamp(f.life*1.4,0,1);
      ctx.fillStyle=f.c||'#fff';ctx.font='900 16px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(f.t,f.x,gy+f.y);
    }ctx.globalAlpha=1}
    // 玩家
    const p=s.p,pc=CH[SV.d.char];
    drawSide(p.x,gy+p.y,{c:pc.c,c2:pc.c2,char:SV.d.char,h:88,face:p.face,st:p.state,ph:p.ph,seed:2.4,
      band:SV.d.char==='jiaxuan'?'#c03030':null});
    ctx.restore();
    const vg=ctx.createRadialGradient(w/2,h/2,h*.32,w/2,h/2,h*.9);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    if(s.paused){
      ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.fillStyle='#e8e4d0';ctx.font='900 44px "PingFang SC",sans-serif';
      ctx.fillText('暂 停',w/2,h*.4);
      ctx.font='500 15px "PingFang SC",sans-serif';ctx.fillStyle='#9aa4ae';
      ctx.fillText('Esc 继续潜行        Backspace 放弃',w/2,h*.4+46);
    }
    if(s.fade>0){ctx.fillStyle=`rgba(0,0,0,${clamp(s.fade,0,1)})`;ctx.fillRect(0,0,w,h)}
  }
};

/* ---------- 挖掘（墓穴） ---------- */
const DIG={
  start(cfg,onEnd){
    G.state='play';HUD.hide();
    const s={cfg,onEnd,prog:0,over:false,t:0,shakeT:0,dirt:[],digCd:0};
    HUD.show({obj:cfg.obj});
    AU.music('stealth',true,.42);
    HUD.keys('挖掘操作',[['按住 E','挖开泥土'],['Esc','暂停']]);
    HUD.prompt('按住 <b>E</b> 挖掘');
    G.mode={s,update:dt=>{s.t+=dt;s.prog=Math.max(0,s.prog-dt*.06);
      // 按住 E 持续挖（按键重复已被过滤，这里补上长按支持）
      s.digCd-=dt;
      if(IN.keys.KeyE&&s.digCd<=0&&!s.over){
        s.digCd=.22;s.prog+=.055;s.shakeT=.1;G.setShake(4);AU.noise(.07,.2,300);
        for(let i=0;i<5;i++)s.dirt.push({x:W()/2+rand(-60,60),y:H()*.78,vx:rand(-120,120),vy:rand(-260,-80),life:.6,sz:rand(2,5)});
        if(s.prog>=1){s.over=true;HUD.hide();HUD.clearPrompt();G.mode=null;onEnd&&onEnd({win:true})}
      }
      for(const d of s.dirt){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=700*dt;d.life-=dt}
      s.dirt=s.dirt.filter(d=>d.life>0);
      if(s.shakeT>0)s.shakeT-=dt;
    },
      draw:()=>{
        const w=W(),h=H();
        const sky=ctx.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,'#0a0d18');sky.addColorStop(.6,'#161b22');sky.addColorStop(1,'#0b0d09');
        ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
        // 月亮
        ctx.fillStyle='rgba(232,228,208,.9)';ctx.beginPath();ctx.arc(w*.78,h*.15,36,0,7);ctx.fill();
        ctx.fillStyle='rgba(232,228,208,.08)';ctx.beginPath();ctx.arc(w*.78,h*.15,80,0,7);ctx.fill();
        // 远树
        for(let i=0;i<12;i++){
          const tx=i*130-40,th=120+(i*53)%90;
          ctx.fillStyle='#0e1410';ctx.fillRect(tx,h*.6-th,8,th);
          ctx.beginPath();ctx.arc(tx+4,h*.6-th,32,0,7);ctx.fill();
        }
        // 地面
        ctx.fillStyle='#161c14';ctx.fillRect(0,h*.6,w,h*.4);
        const dug=s.prog;
        // 墓坑
        ctx.fillStyle='#241a10';
        ctx.beginPath();ctx.ellipse(w/2,h*.8,190,52,0,0,7);ctx.fill();
        if(dug>.25){ctx.fillStyle='#0d0906';ctx.beginPath();ctx.ellipse(w/2,h*.8,140*(.6+dug*.4),40,0,0,7);ctx.fill()}
        if(dug>.6){ctx.fillStyle='#3a2c1a';ctx.beginPath();ctx.ellipse(w/2,h*.81,110,30,0,0,7);ctx.fill()}
        // 墓碑
        ctx.fillStyle='#4a4a44';ctx.fillRect(w/2+220,h*.66,52,86);
        ctx.beginPath();ctx.arc(w/2+246,h*.66,26,Math.PI,0);ctx.fill();
        ctx.fillStyle='#2c2c28';ctx.font='700 12px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText('杨 凯',w/2+246,h*.73);
        // 土块
        for(const d of s.dirt){ctx.globalAlpha=clamp(d.life*2,0,1);ctx.fillStyle='#3a2c1a';ctx.fillRect(d.x,d.y,d.sz,d.sz);}
        ctx.globalAlpha=1;
        // 挖土的人
        const pc=CH[SV.d.char];
        const swing=Math.floor(s.t*4)%2===0;
        drawSide(w/2-190,h*.8,{c:pc.c,c2:pc.c2,char:SV.d.char,h:96,face:1,st:'atk',ph:s.t*2,seed:3.2,
          band:SV.d.char==='jiaxuan'?'#c03030':null});
        // 铲子
        ctx.save();ctx.translate(w/2-150,h*.8-64);ctx.rotate(swing?-.5:.3);
        ctx.strokeStyle='#8a6a3a';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(54,44);ctx.stroke();
        ctx.fillStyle='#9aa0a6';ctx.beginPath();ctx.moveTo(54,44);ctx.lineTo(78,40);ctx.lineTo(72,66);ctx.lineTo(48,60);ctx.closePath();ctx.fill();
        ctx.restore();
        // 进度
        ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(w/2-160,h*.9,320,16);
        ctx.fillStyle='#d8c478';ctx.fillRect(w/2-158,h*.9+2,316*clamp(s.prog,0,1),12);
        ctx.fillStyle='#fff';ctx.font='800 13px "PingFang SC",sans-serif';ctx.textAlign='center';
        ctx.fillText('挖掘进度 '+Math.round(s.prog*100)+'%',w/2,h*.9-8);
        const vg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.9);
        vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');
        ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
      },
      onKey:c=>{
        if(c==='KeyE'){s.prog+=.05;s.shakeT=.1;G.setShake(4);AU.noise(.07,.2,300);
          for(let i=0;i<5;i++)s.dirt.push({x:W()/2+rand(-60,60),y:H()*.78,vx:rand(-120,120),vy:rand(-260,-80),life:.6,sz:rand(2,5)});
          if(s.prog>=1&&!s.over){s.over=true;HUD.hide();HUD.clearPrompt();G.mode=null;onEnd&&onEnd({win:true})}}
        if(c==='Escape'){G.mode=null;HUD.clearPrompt();ROAM.start()}
      }};
  }
};

/* ================= QTE：结局互动（推人 / 点燃汽油 / 推车下崖） ================= */
const QTE={
  run(steps,drawFn,onEnd,opts={}){
    G.state='cut';DLG.hideAll();HUD.hide();
    const s={steps,i:0,count:0,ok:0,flash:0,msg:'',msgT:0,shake:0,drawFn,onEnd,done:false,
      cine:!!opts.cine,cut:opts.cine?1:0,tint:opts.tint||''};
    steps.forEach(st=>{st.t=0});
    HUD.keys('互动操作',[['J','推 / 用力'],['G','开枪点火 / 推车']]);
    G.mode={update:(dt)=>{
      const st=s.steps[s.i];if(!st||s.done)return;
      if(s.flash>0)s.flash-=dt;
      if(s.shake>0)s.shake=Math.max(0,s.shake-dt*14);
      if(s.msgT>0)s.msgT-=dt;
      if(s.cut>0)s.cut=Math.max(0,s.cut-dt*1.8);
      st.t=(st.t||0)+dt;
      if(st.auto){if(st.t>(st.auto||1.4))this.next(s);return}
      if(st.limit&&st.t>st.limit){
        st.t=0;s.count=0;s.msg='太慢了！再来一次';s.msgT=1.3;AU.fail();
      }
    },draw:()=>this.draw(s),onKey:c=>this.key(s,c)};
  },
  key(s,c){
    const st=s.steps[s.i];if(!st||s.done||st.auto)return;
    if(c==='Escape'){this.next(s);return}
    if(c!==st.key)return;
    st.t=0;s.count++;s.flash=.1;s.shake=3;G.setShake(3);
    AU.beep(520+s.count*40,.04,'square',.07);
    if(st.key==='KeyG')AU.thump(180,60,.12,.3);
    if(s.count>=st.n)this.next(s);
  },
  next(s){
    const st=s.steps[s.i];
    if(st&&st.onDone)st.onDone(s);
    s.i++;s.count=0;s.ok=0;
    if(s.cine&&s.i<s.steps.length)s.cut=Math.max(s.cut,.5);
    if(s.i>=s.steps.length)this.fin(s);
  },
  fin(s){
    if(s.done)return;s.done=true;HUD.hideKeys();G.mode=null;G.slow=1;
    s.onEnd&&s.onEnd();
  },
  draw(s){
    const w=W(),h=H(),st=s.steps[s.i];
    // GTA5 式互动镜头：随连按推近 + 冲击抖动
    const prog=st&&st.n?clamp(s.count/st.n,0,1):0;
    const zoom=1.02+prog*.07+(s.flash>0?.012:0);
    const shk=s.shake>0?s.shake:0;
    ctx.save();
    if(shk>0)ctx.translate(rand(-shk,shk),rand(-shk,shk));
    ctx.translate(w/2,h*.58);ctx.scale(zoom,zoom);ctx.translate(-w/2,-h*.58);
    if(s.drawFn)s.drawFn(ctx,s);
    ctx.restore();
    // 冲击白闪
    if(s.flash>0){ctx.fillStyle=`rgba(255,248,230,${clamp(s.flash/.1,0,1)*.35})`;ctx.fillRect(0,0,w,h)}
    // 暗角
    const vg=ctx.createRadialGradient(w/2,h/2,h*.34,w/2,h/2,h*.86);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    // 电影黑边
    const bar=h*.075;
    ctx.fillStyle='rgba(0,0,0,.9)';ctx.fillRect(0,0,w,bar);ctx.fillRect(0,h-bar,w,bar);
    // 结局专属：调色 + 胶片颗粒 + 分镜淡入淡出
    if(s.cine){
      if(s.tint==='storm'){ctx.fillStyle='rgba(30,72,112,.07)';ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(255,140,70,.035)';ctx.fillRect(0,0,w,h)}
      else if(s.tint==='dusk'){ctx.fillStyle='rgba(90,60,150,.07)';ctx.fillRect(0,0,w,h)}
      else if(s.tint==='sunset'){ctx.fillStyle='rgba(255,150,70,.07)';ctx.fillRect(0,0,w,h)}
      const ft=performance.now()/1000;
      for(let i=0;i<70;i++){
        ctx.fillStyle=i%3?'rgba(0,0,0,.10)':'rgba(255,255,255,.04)';
        ctx.fillRect((i*97+ft*31)%w,(i*53+ft*19)%h,1,1);
      }
      if(s.cut>0){
        ctx.fillStyle=`rgba(0,0,0,${Math.min(.9,s.cut)})`;
        ctx.fillRect(0,0,w,h);
      }
    }
    if(!st)return;
    if(st.auto){
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.fillStyle='#e9e4d6';
      ctx.font='900 30px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillText(st.text,w/2,h*.46);
      if(st.sub){ctx.fillStyle='#9aa4ae';ctx.font='500 14px "PingFang SC",sans-serif';ctx.fillText(st.sub,w/2,h*.46+40)}
      return;
    }
    // 底部互动面板
    const bw=Math.min(600,w*.86),bx=(w-bw)/2,by=h-h*.2;
    ctx.fillStyle='rgba(6,9,13,.86)';ctx.fillRect(bx,by,bw,88);
    ctx.strokeStyle='rgba(216,196,120,.5)';ctx.lineWidth=1;ctx.strokeRect(bx,by,bw,88);
    // 按键徽标
    const kx=bx+40,ky=by+44;
    const pulse=s.flash>0?1.12:1;
    ctx.save();ctx.translate(kx,ky);ctx.scale(pulse,pulse);
    ctx.fillStyle=s.flash>0?'#d8c478':'rgba(255,255,255,.12)';
    ctx.strokeStyle='#d8c478';ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(-26,-24,52,48,8);ctx.fill();ctx.stroke();
    ctx.fillStyle=s.flash>0?'#0a0d10':'#d8c478';ctx.font='900 22px "PingFang SC",sans-serif';ctx.textAlign='center';
    ctx.fillText(st.key==='KeyG'?'G':'J',0,8);
    ctx.restore();
    // 文案
    ctx.textAlign='left';ctx.fillStyle='#e9e4d6';ctx.font='700 17px "PingFang SC",sans-serif';
    ctx.fillText(st.text,bx+86,by+34);
    ctx.fillStyle='#8a94a6';ctx.font='500 12px "PingFang SC",sans-serif';
    ctx.fillText(st.sub||'',bx+86,by+56);
    // 次数点
    for(let i=0;i<st.n;i++){
      ctx.fillStyle=i<s.count?'#d8c478':'rgba(255,255,255,.18)';
      ctx.beginPath();ctx.arc(bx+90+i*16,by+70,4,0,7);ctx.fill();
    }
    // 计时条
    if(st.limit){
      const q=clamp(1-st.t/st.limit,0,1);
      ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(bx+bw-150,by+64,130,6);
      ctx.fillStyle=q>.35?'#7fe08a':'#ff6a5c';ctx.fillRect(bx+bw-150,by+64,130*q,6);
    }
    if(s.msgT>0){
      ctx.textAlign='center';ctx.fillStyle='#ff6a5c';ctx.font='800 16px "PingFang SC",sans-serif';
      ctx.fillText(s.msg,w/2,by-16);
    }
  }
};

/* ================= 屋顶跑酷（真正的跑酷赛道：断档 / 滑铲 / 翻墙 / 身后追兵） ================= */
const PARKOUR={
  gy(){return H()*.8},
  start(cfg,onEnd){
    G.state='play';HUD.hide();DLG.hideAll();MENU.hide();
    document.querySelectorAll('#mmenu,.panel').forEach(e=>e.remove());
    const s={cfg,onEnd,over:false,t:0,paused:false,camX:0,fade:1,shake:0,
      p:{x:60,y:0,vy:0,face:1,ph:0,onG:true,jumps:0,state:'idle',slideT:0,slideCd:0,hitT:0},
      chaser:{x:-520,y:0,ph:0,state:'run'},
      plats:[],obs:[],parts:[],cp:{x:60,h:0},falls:0,base:330,msg:'',msgT:0,goal:0,sky:Math.random()*10
    };
    // 生成屋顶赛道：高低错落 + 断档 + 低栏 / 高墙
    let px=0;
    for(let i=0;i<16;i++){
      const hh=140+((i*47)%3)*46;
      const pw=280+((i*31)%4)*56;
      s.plats.push({x:px,w:pw,h:hh,num:i});
      if(i>1&&i%3===0)s.obs.push({x:px+pw*.55,t:'low',hit:false});
      if(i>2&&i%4===2)s.obs.push({x:px+pw*.62,t:'high',hit:false});
      px+=pw+120+((i*53)%80);
    }
    s.goal=px-160;
    s.p.y=-s.plats[0].h;
    s.cp={x:60,h:s.plats[0].h};
    HUD.show({obj:cfg.obj||'屋顶跑酷 · 甩开身后的追兵'});
    AU.music('chase',true,.55);
    HUD.keys('跑酷操作',[['A / D','减速 / 加速'],['空格','跳跃 / 二段跳'],['S','滑铲过低栏'],['Esc','暂停']]);
    HUD.prompt('空格 跳过断档 · <b>S</b> 滑铲过低栏 · 自动奔跑，别让追兵贴上');
    setTimeout(()=>HUD.clearPrompt(),5200);
    G.mode={s,update:dt=>this.upd(s,dt),draw:()=>this.draw(s),
      onKey:c=>{
        if(c==='Escape'){s.paused=!s.paused;s.paused?AU.ui():AU.uiBack();return}
        if(s.paused){if(c==='Backspace'){s.paused=false;G.mode=null;HUD.hide();this.fin(s,false)}return}
        const p=s.p;
        if(c==='Space'||c==='KeyW'||c==='ArrowUp'){
          if(p.onG){p.jumps=1;p.vy=-900;p.onG=false;AU.jump();
            for(let i=0;i<6;i++)s.parts.push({x:p.x,y:this.gy()+p.y,vx:rand(-90,90),vy:rand(-30,20),life:.3,c:'#9aa4ae',sz:rand(1,3),g:200})}
          else if(p.jumps<2){p.jumps++;p.vy=-800;AU.jump();
            for(let i=0;i<6;i++)s.parts.push({x:p.x,y:this.gy()+p.y,vx:rand(-90,90),vy:rand(-30,20),life:.3,c:'#9aa4ae',sz:rand(1,3),g:200})}
        }
        if(c==='KeyS'||c==='ArrowDown'){
          if(p.onG&&p.slideCd<=0){p.slideT=.55;p.slideCd=.8;AU.slide()}
        }
      }};
  },
  platAt(s,x){for(const pl of s.plats)if(x>=pl.x-6&&x<=pl.x+pl.w+6)return pl;return null},
  upd(s,dt){
    if(s.over||s.paused)return;
    s.t+=dt;if(s.fade>0)s.fade-=dt*1.5;
    if(s.shake>0)s.shake=Math.max(0,s.shake-dt*26);
    const p=s.p,ax=IN.axis();
    if(ax.x)p.face=ax.x>0?1:-1;else p.face=1;
    let spd=s.base;
    if(IN.keys.KeyD||IN.keys.ArrowRight)spd=470;
    if(IN.keys.KeyA||IN.keys.ArrowLeft)spd=205;
    if(p.slideT>0)spd=490;
    if(p.hitT>0){p.hitT-=dt;spd*=.45}
    p.x+=spd*dt;
    p.vy+=2300*dt;p.y+=p.vy*dt;
    p.ph+=dt*(1.2+(p.slideT>0?.8:0));
    // 屋顶碰撞
    const pl=this.platAt(s,p.x);
    const top=pl?-pl.h:null;
    const wasAir=!p.onG;
    p.onG=false;
    if(pl&&p.vy>=0&&p.y>=top&&p.y-top<210){
      p.y=top;p.vy=0;p.onG=true;p.jumps=0;
      if(wasAir){AU.land();for(let i=0;i<10;i++)s.parts.push({x:p.x,y:this.gy()+p.y,vx:rand(-130,130),vy:rand(-40,10),life:.32,c:'#b9c2b0',sz:rand(2,4),g:260});
        // 落地有几率踉跄：短暂减速，追兵逼近
        if(Math.random()<.09){p.hitT=.42;s.chaser.x+=70;G.setShake(5);AU.hit()}
      }
    }
    // 障碍
    for(const o of s.obs){
      if(o.hit||Math.abs(p.x-o.x)>30)continue;
      if(o.t==='low'){if(p.slideT<=0&&p.onG)this.bump(s,o,'没滑铲，撞上低栏！')}
      else{if(p.onG)this.bump(s,o,'没跳起来，撞上高墙！')}
    }
    if(p.slideT>0)p.slideT-=dt;
    if(p.slideCd>0)p.slideCd-=dt;
    // 摔下去
    if(p.y>this.gy()+140){
      s.falls++;s.chaser.x+=60;G.setShake(8);
      const cp=s.cp;p.x=cp.x+40;p.y=-cp.h;p.vy=0;p.onG=true;
      s.chaser.x=Math.max(s.chaser.x,p.x-460);
      this.say(s,'摔下去了！回到检查点');AU.fail();
    }
    // 检查点
    if(p.x>s.cp.x+760){const cpl=this.platAt(s,p.x+40);
      if(cpl){s.cp={x:p.x,h:cpl.h};this.say(s,'检查点');AU.pick()}}
    // 追兵
    const ch=s.chaser;
    ch.x+=(s.base*.93+Math.min(95,s.t*2.4))*dt;
    ch.ph+=dt*1.6;ch.state='run';
    if(p.x-s.cp.x<300)ch.x=Math.min(ch.x,p.x-420); // 起跑缓冲
    const gap=p.x-ch.x;
    if(gap<38)return this.fin(s,false);
    // 到达终点
    if(p.x>=s.goal)return this.fin(s,true);
    // 粒子
    for(const pa of s.parts){pa.x+=pa.vx*dt;pa.y+=pa.vy*dt;pa.vy+=(pa.g||0)*dt;pa.life-=dt}
    s.parts=s.parts.filter(pa=>pa.life>0);
    if(s.msgT>0)s.msgT-=dt;
    // 镜头
    s.camX=lerp(s.camX,clamp(p.x-W()*.34,0,Math.max(0,s.goal+700-W())),.14);
    // 状态
    p.state=p.onG?(p.slideT>0?'slide':'run'):(p.vy<0?'jump':'fall');
  },
  bump(s,o,msg){
    if(o.hit)return;o.hit=true;
    const p=s.p;p.hitT=.42;s.chaser.x+=120;G.setShake(7);AU.hit();this.say(s,msg);
  },
  say(s,t){s.msg=t;s.msgT=1.6},
  fin(s,win){
    if(s.over)return;
    s.over=true;HUD.hide();HUD.clearPrompt();DLG.hideAll();
    if(win){AU.ok();ach('parkour');
      HUD.show({});HUD.keys('跑酷完成',[['空格','继续'],['Esc','返回菜单']]);
      const d=el(`<div class="panel" style="width:min(520px,92vw);text-align:center;top:20%;transform:translate(-50%,0)">
        <div class="p-head"><div class="p-title" style="color:#d8c478;font-size:22px">跑 酷 完 成</div></div>
        <div class="p-body">
          <div style="font-size:13px;color:#c9c2b2;margin-bottom:8px">用时 ${s.t.toFixed(1)} 秒 · 摔落 ${s.falls} 次</div>
          <div style="font-size:12px;color:#8a94a6;margin-bottom:16px">只要脚下不停，身后的人就永远追不上。</div>
          <div class="btn" data-a="ok">继续 <span style="opacity:.45">Enter</span></div>
        </div></div>`);
      $('#ui').appendChild(d);
      const done=()=>{if(!d.isConnected)return;d.remove();G.mode=null;s.onEnd&&s.onEnd({win:true,time:s.t,falls:s.falls})};
      d.querySelector('[data-a=ok]').onclick=()=>{AU.uiSelect();done()};
      G.onKey=c=>{if(c==='Enter'||c==='Space'||c==='KeyE'||c==='Escape')done()};
    }else{
      AU.fail();redFlash();
      const d=el(`<div class="panel" style="width:min(520px,92vw);text-align:center;top:22%;transform:translate(-50%,0)">
        <div class="p-head"><div class="p-title" style="color:#ff6a5c;font-size:22px">被 追 上 了</div></div>
        <div class="p-body">
          <div style="font-size:13px;color:#c9c2b2;margin-bottom:16px">跑酷失败 · 坚持了 ${s.t.toFixed(1)} 秒</div>
          <div style="display:flex;gap:10px">
            <div class="btn" data-a="retry" style="flex:1">再来一次 <span style="opacity:.45">R</span></div>
            <div class="btn ghost" data-a="back" style="flex:1">返回 <span style="opacity:.45">Esc</span></div>
          </div>
        </div></div>`);
      $('#ui').appendChild(d);
      const go=retry=>{if(!d.isConnected)return;d.remove();G.mode=null;
        if(retry)this.start(s.cfg,s.onEnd);else s.onEnd&&s.onEnd({win:false})};
      d.querySelector('[data-a=retry]').onclick=()=>{AU.uiSelect();go(true)};
      d.querySelector('[data-a=back]').onclick=()=>{AU.uiBack();go(false)};
      G.onKey=c=>{if(c==='KeyR'||c==='Enter'||c==='Space')go(true);if(c==='Escape'||c==='Backspace')go(false)};
    }
  },
  draw(s){
    const w=W(),h=H(),gy=this.gy(),cam=s.camX;
    ctx.save();
    if(s.shake>0)ctx.translate(rand(-s.shake,s.shake),rand(-s.shake,s.shake));
    // 黎明前的城市天空
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#08101e');sky.addColorStop(.45,'#16263a');sky.addColorStop(.78,'#2a2a2e');sky.addColorStop(1,'#0c0f12');
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    for(let i=0;i<60;i++){
      const sx=(i*191%w),sy=(i*89%Math.floor(h*.4));
      ctx.fillStyle=`rgba(255,255,255,${.18+.4*Math.abs(Math.sin(s.t*.7+i))})`;
      ctx.fillRect(sx,sy,1.5,1.5);
    }
    // 远处天际线（三层视差）
    for(let L=0;L<3;L++){
      const par=.1+L*.14, base=h*(.62+L*.04);
      for(let i=0;i<20;i++){
        const bx=((i*180-cam*par)%(w+360))-180;
        const bh=70+((i*71+L*37)%150);
        ctx.fillStyle=['#0d1722','#101b28','#13202c'][L];
        ctx.fillRect(bx,base-bh,120+((i*23)%60),bh);
        ctx.fillStyle='rgba(255,205,130,.10)';
        for(let r=0;r<4;r++)for(let c=0;c<3;c++)if((i+r+c+L)%3)ctx.fillRect(bx+10+c*22,base-bh+12+r*24,9,10);
      }
    }
    ctx.save();ctx.translate(-cam,0);
    // 街道深渊里的车灯
    for(let i=0;i<26;i++){
      const lx=((i*311-cam*.6)%(s.goal+800));
      const ly=gy+150+((i*43)%120);
      ctx.fillStyle=i%2?'rgba(255,120,90,.5)':'rgba(255,240,190,.5)';
      ctx.fillRect(lx,ly,18,3);
    }
    // 屋顶
    for(const pl of s.plats){
      const py=gy-pl.h;
      // 楼体
      const bodyH=440;
      const bg=ctx.createLinearGradient(0,py,0,py+bodyH);
      bg.addColorStop(0,'#222b2b');bg.addColorStop(1,'#0b0f11');
      ctx.fillStyle=bg;ctx.fillRect(pl.x,py,pl.w,bodyH);
      // 窗
      for(let r=0;r<7;r++)for(let c=0;c<Math.floor(pl.w/56);c++){
        const lit=((r*5+c*3+pl.num)%7)<2;
        ctx.fillStyle=lit?'rgba(255,205,130,.20)':'rgba(80,110,130,.07)';
        ctx.fillRect(pl.x+18+c*56,py+44+r*54,26,30);
      }
      // 屋顶面
      const rg=ctx.createLinearGradient(0,py-14,0,py+16);
      rg.addColorStop(0,'#3a4741');rg.addColorStop(1,'#1b2320');
      ctx.fillStyle=rg;ctx.fillRect(pl.x-4,py-14,pl.w+8,30);
      ctx.fillStyle='#4f6156';ctx.fillRect(pl.x-4,py-14,pl.w+8,4);
      // 霓虹边
      ctx.strokeStyle='rgba(216,196,120,.35)';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(pl.x,py-16);ctx.lineTo(pl.x+pl.w,py-16);ctx.stroke();
      // 屋顶杂物
      ctx.fillStyle='#151c1a';ctx.fillRect(pl.x+26,py-30,34,16);ctx.fillRect(pl.x+pl.w-70,py-26,26,12);
      ctx.fillStyle='#2a3430';ctx.fillRect(pl.x+pl.w*.4,py-38,4,24);
      ctx.fillStyle='#ff6a5c';ctx.beginPath();ctx.arc(pl.x+pl.w*.4+2,py-40,3,0,7);ctx.fill();
      if(pl.num%3===0){
        ctx.fillStyle='rgba(216,196,120,.10)';ctx.font='700 26px "PingFang SC",sans-serif';
        ctx.fillText(pl.num%2?'跑':'酷',pl.x+pl.w*.72,py-4);
      }
    }
    // 障碍
    for(const o of s.obs){
      const cpl=this.platAt(s,o.x);if(!cpl)continue;
      const py=gy-cpl.h;
      if(o.hit)continue;
      if(o.t==='low'){
        ctx.fillStyle='#1b1f22';ctx.fillRect(o.x-34,py-46,68,8);
        ctx.fillStyle='#ffb347';ctx.fillRect(o.x-34,py-46,68,3);
        ctx.fillStyle='rgba(255,179,71,.10)';ctx.fillRect(o.x-34,py-46,68,46);
        ctx.fillStyle='#55606a';ctx.fillRect(o.x-34,py-38,5,38);ctx.fillRect(o.x+29,py-38,5,38);
      }else{
        ctx.fillStyle='#2a2320';ctx.fillRect(o.x-22,py-84,44,84);
        ctx.fillStyle='#3a2f28';ctx.fillRect(o.x-22,py-84,44,5);
        ctx.strokeStyle='rgba(255,180,90,.35)';ctx.lineWidth=2;ctx.strokeRect(o.x-22,py-84,44,84);
        ctx.fillStyle='rgba(255,180,90,.16)';
        for(let i=0;i<5;i++)ctx.fillRect(o.x-20,py-76+i*15,40,7);
      }
    }
    // 终点
    {
      const endX=s.goal, endPl=this.platAt(s,endX);
      const ey=endPl?gy-endPl.h:gy;
      ctx.strokeStyle='#d8c478';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(endX,ey-10);ctx.lineTo(endX,ey-170);ctx.stroke();
      ctx.fillStyle='rgba(216,196,120,.85)';
      for(let i=0;i<5;i++)ctx.fillRect(endX-2+(i%2)*14,ey-168+i*14,14,10);
    }
    // 追兵
    const ch=s.chaser;
    const chPl=this.platAt(s,ch.x);
    const chY=chPl?gy-chPl.h:gy;
    drawSide(ch.x,chY,{c:'#e04040',c2:'#7a1d1d',h:96,face:1,st:ch.state,ph:ch.ph,seed:3.3,gun:false});
    // 玩家
    const p=s.p;
    const st=p.state;
    if(st==='slide'){ctx.save();ctx.globalAlpha=.95}
    drawSide(p.x,gy+p.y,{c:CH[SV.d.char].c,c2:CH[SV.d.char].c2,char:SV.d.char,h:100,face:1,st,ph:p.ph,seed:2.1,
      band:SV.d.char==='jiaxuan'?'#c03030':null,gun:false});
    if(st==='slide')ctx.restore();
    // 粒子
    for(const pa of s.parts){ctx.globalAlpha=clamp(pa.life*3,0,1);ctx.fillStyle=pa.c;ctx.beginPath();ctx.arc(pa.x,pa.y,pa.sz,0,7);ctx.fill()}
    ctx.globalAlpha=1;
    ctx.restore();
    // 终点线地面光
    const gx=s.goal-cam;
    if(gx>-40&&gx<w+40){
      ctx.fillStyle='rgba(216,196,120,.10)';ctx.fillRect(gx-6,gy-14,12,h-gy);
    }
    // 进度
    const prog=clamp(s.p.x/s.goal,0,1);
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(w/2-160,h*.09,320,8);
    ctx.fillStyle='#d8c478';ctx.fillRect(w/2-160,h*.09,320*prog,8);
    ctx.textAlign='center';ctx.fillStyle='#cfd6de';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText(`终点 ${Math.max(0,Math.round((s.goal-s.p.x)/10))}m`,w/2,h*.09-6);
    // 追兵距离
    const gap=Math.max(0,Math.round((s.p.x-s.chaser.x)));
    const danger=gap<180;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(w/2-150,h*.9,300,34);
    ctx.strokeStyle=danger?'rgba(255,90,80,.7)':'rgba(255,255,255,.2)';ctx.lineWidth=1;ctx.strokeRect(w/2-150,h*.9,300,34);
    ctx.fillStyle=danger?'#ff6a5c':'#9aa4ae';ctx.font='700 11px "PingFang SC",sans-serif';ctx.textAlign='left';
    ctx.fillText('身后追兵',w/2-138,h*.9+14);
    ctx.textAlign='right';ctx.fillText(gap+'m',w/2+138,h*.9+14);
    const gq=clamp(gap/520,0,1);
    ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(w/2-138,h*.9+20,276,6);
    ctx.fillStyle=danger?'#ff4747':'#ffb347';ctx.fillRect(w/2-138,h*.9+20,276*gq,6);
    if(s.msgT>0){
      ctx.textAlign='center';ctx.fillStyle='#ff6a5c';ctx.font='900 20px "PingFang SC",sans-serif';
      ctx.fillText(s.msg,w/2,h*.72);
    }
    // 暂停
    if(s.paused){
      ctx.fillStyle='rgba(0,0,0,.66)';ctx.fillRect(0,0,w,h);
      ctx.textAlign='center';ctx.fillStyle='#e8e4d0';ctx.font='900 42px "PingFang SC",sans-serif';
      ctx.fillText('暂 停',w/2,h*.4);
      ctx.fillStyle='#9aa4ae';ctx.font='500 15px "PingFang SC",sans-serif';
      ctx.fillText('Esc 继续        Backspace 放弃',w/2,h*.4+44);
    }
    if(s.fade>0){ctx.fillStyle=`rgba(0,0,0,${clamp(s.fade,0,1)})`;ctx.fillRect(0,0,w,h)}
    ctx.restore();
  }
};
