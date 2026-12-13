/* ================= extra.js 扩展：天赋 / 技能 / 自律考试 / 抢劫小游戏 / 靶场 / 秘籍 / 额外支线 ================= */
'use strict';

/* ---------- 天赋 ---------- */
const TALENT={
  defs:{
    jiaxuan:[
      {id:'focus',n:'专注',d:'子弹时间更长，专注恢复更快'},
      {id:'gun',n:'枪法',d:'伤害提升，自动瞄准更稳'},
      {id:'body',n:'体魄',d:'生命上限提升，受击更抗揍'},
      {id:'charm',n:'人情',d:'好感度获取更快，商店更便宜'}
    ],
    jiakai:[
      {id:'rage',n:'狂暴',d:'技能持续时间更长'},
      {id:'gun',n:'枪法',d:'伤害提升，自动瞄准更稳'},
      {id:'body',n:'体魄',d:'生命上限提升，受击更抗揍'},
      {id:'grit',n:'胆识',d:'受到伤害降低'}
    ],
    xinbo:[
      {id:'stealth',n:'潜行',d:'更难被发现，暗杀更安静'},
      {id:'gun',n:'枪法',d:'伤害提升，自动瞄准更稳'},
      {id:'agility',n:'灵活',d:'移动更快，跳跃更不容易摔倒'},
      {id:'charm',n:'人情',d:'好感度获取更快，商店更便宜'}
    ]
  },
  data(){
    if(!SV.d.talents)SV.d.talents={};
    const d=SV.d.talents;
    for(const c in this.defs){if(!d[c])d[c]={};for(const t of this.defs[c])if(d[c][t.id]==null)d[c][t.id]=0}
    return d;
  },
  lv(c,k){const d=this.data();return clamp((d[c]&&d[c][k])||0,0,5)},
  inc(c,k){const d=this.data();d[c]=d[c]||{};d[c][k]=clamp((d[c][k]||0)+1,0,5);SV.save();return d[c][k]},
  bonus(c,k,per){return this.lv(c,k)*per},
  char(){return SV.d.char||'jiaxuan'},
  name(c,k){const list=this.defs[c]||[];const t=list.find(x=>x.id===k);return t?t.n:k},
  /* 应用天赋到战斗数值 */
  applyStats(p){
    const c=this.char();
    p.tgun=1+this.bonus(c,'gun',.04);
    p.tbody=this.bonus(c,'body',12);
    p.tgrit=this.bonus(c,'grit',.04);
    p.tfocus=this.bonus(c,'focus',.25);
    p.tagility=this.bonus(c,'agility',.03);
    p.tstealth=this.bonus(c,'stealth',.07);
    p.tcharm=this.bonus(c,'charm',.18);
    return p;
  }
};

/* ---------- 角色技能 ---------- */
const SKILLS={
  jiaxuan:{id:'bullet',n:'子弹时间',cd:15,desc:'瞬间减速全场，持续 2.8 秒（专注天赋加成）'},
  jiakai:{id:'rage',n:'狂暴',cd:17,desc:'8 秒内射速与伤害大幅提升'},
  xinbo:{id:'ghost',n:'幽灵步',cd:14,desc:'2.5 秒无敌并提升移动速度'},
  get(){return this[SV.d.char]||this.jiaxuan}
};

/* ---------- 自律考试：用动作测试换天赋，不花金币 ---------- */
const EXAM={
  start(charId,talentId,onEnd){
    MENU.hide();HUD.hide();DLG.hideAll();G.modal=false;G.slow=1;
    G.state='exam';
    const lv=TALENT.lv(charId,talentId),target=lv+1;
    if(target>5){onEnd&&onEnd(false);return}
    const pool=['KeyA','KeyS','KeyD','KeyF','KeyJ','KeyK','KeyL','Space'];
    const s={charId,talentId,target,onEnd,over:false,t:0,fade:1,
      round:0,rounds:3,seq:[],idx:0,limit:0,left:0,
      msg:'',msgT:0,shake:0,best:0};
    const gen=()=>{
      const len=clamp(2+target,3,7);
      const arr=[];
      for(let i=0;i<len;i++)arr.push(pool[irand(0,pool.length-1)]);
      s.seq=arr;s.idx=0;s.limit=Math.max(1.2,len*(1.15-target*.11));s.left=s.limit;
    };
    gen();
    HUD.show({obj:'自律考试 · '+TALENT.name(charId,talentId)+' Lv'+target});
    AU.music('stealth',true,.42);
    HUD.keys('考试规则',[['按顺序','敲出屏幕上的按键'],['时间','每轮限时，超时失败'],['Esc','放弃考试']]);
    G.mode={s,
      update:dt=>{
        if(s.over)return;
        s.t+=dt;if(s.fade>0)s.fade-=dt*1.5;
        if(s.msgT>0)s.msgT-=dt;
        if(s.shake>0)s.shake=Math.max(0,s.shake-dt*20);
        s.left-=dt;
        if(s.left<=0&&!s.over)this.fail(s,'太慢了，自律不是嘴上说说。');
      },
      draw:()=>this.draw(s),
      onKey:c=>{
        if(s.over)return;
        if(c==='Escape'){this.fin(s,false);return}
        if(c===s.seq[s.idx]){
          s.idx++;s.shake=2;AU.beep(620+s.idx*70,.04,'square',.07);
          if(s.idx>=s.seq.length)this.nextRound(s);
        }else if(c.indexOf('Key')===0||c==='Space'){
          this.fail(s,'按错了。重来，集中精神。');
        }
      }};
  },
  nextRound(s){
    s.round++;s.msg='这一轮，合格。';s.msgT=.9;AU.pick();
    if(s.round>=s.rounds){this.fin(s,true);return}
    const pool=['KeyA','KeyS','KeyD','KeyF','KeyJ','KeyK','KeyL','Space'];
    const arr=[];const len=clamp(2+s.target+s.round,3,9);
    for(let i=0;i<len;i++)arr.push(pool[irand(0,pool.length-1)]);
    s.seq=arr;s.idx=0;s.limit=Math.max(1.0,len*(1.05-s.target*.1));s.left=s.limit;
  },
  fail(s,msg){
    if(s.over)return;
    s.msg=msg;s.msgT=1.4;AU.fail();redFlash();G.setShake(8);
    setTimeout(()=>{if(!s.over)this.fin(s,false)},900);
  },
  fin(s,ok){
    if(s.over)return;s.over=true;HUD.hideKeys();HUD.hide();
    if(ok){TALENT.inc(s.charId,s.talentId);AU.ok();ach&&ach('talent')}
    const cb=s.onEnd;G.mode=null;G.state='menu';setTimeout(()=>cb&&cb(ok),300);
  },
  draw(s){
    const w=W(),h=H();
    ctx.save();
    if(s.shake>0)ctx.translate(rand(-s.shake,s.shake),rand(-s.shake,s.shake));
    const bg=ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#0d1014');bg.addColorStop(.6,'#121a1c');bg.addColorStop(1,'#070a0b');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    // 自律教室：黑板与灯
    ctx.fillStyle='#18241e';ctx.fillRect(w*.08,h*.1,w*.5,h*.36);
    ctx.strokeStyle='#4a3a26';ctx.lineWidth=8;ctx.strokeRect(w*.08,h*.1,w*.5,h*.36);
    ctx.fillStyle='rgba(230,240,230,.16)';
    for(let i=0;i<4;i++)ctx.fillRect(w*.11,h*.16+i*36,90+i*40,3);
    ctx.fillStyle='rgba(255,220,150,.10)';ctx.beginPath();ctx.arc(w*.6,h*.18,180,0,7);ctx.fill();
    // 桌面
    ctx.fillStyle='#241b14';ctx.fillRect(0,h*.68,w,h*.32);
    ctx.fillStyle='#32251a';ctx.fillRect(0,h*.68,w,8);
    // 标题
    ctx.textAlign='center';
    ctx.fillStyle='#d8c478';ctx.font='900 13px "PingFang SC",sans-serif';
    ctx.fillText('自 律 考 试 · '+TALENT.name(s.charId,s.talentId)+' Lv'+s.target,w/2,h*.09);
    ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('第 '+(s.round+1)+' / '+s.rounds+' 轮 · 按顺序敲出下面的键',w/2,h*.09+22);
    // 按键序列
    const n=s.seq.length,gap=Math.min(74,(w*.7)/n),sw=gap-12;
    const startX=w/2-(n-1)*gap/2;
    for(let i=0;i<n;i++){
      const x=startX+i*gap,y=h*.36;
      const done=i<s.idx,cur=i===s.idx;
      ctx.fillStyle=done?'rgba(127,224,138,.22)':cur?'rgba(216,196,120,.22)':'rgba(255,255,255,.05)';
      ctx.strokeStyle=done?'#7fe08a':cur?'#d8c478':'rgba(255,255,255,.18)';
      ctx.lineWidth=cur?3:1.5;
      ctx.beginPath();ctx.roundRect(x-sw/2,y-34,sw,68,8);ctx.fill();ctx.stroke();
      ctx.fillStyle=done?'#7fe08a':cur?'#ffe9b8':'rgba(255,255,255,.5)';
      ctx.font='900 20px "PingFang SC",sans-serif';ctx.textAlign='center';
      const lab=s.seq[i]==='Space'?'␣':s.seq[i].slice(-1);
      ctx.fillText(lab,x,y+8);
    }
    // 计时
    const bw=Math.min(560,w*.62),bx=w/2-bw/2,by=h*.55;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(bx,by,bw,14);
    ctx.fillStyle=s.left/s.limit>.35?'#7fe08a':'#ff6a5c';
    ctx.fillRect(bx+2,by+2,(bw-4)*clamp(s.left/s.limit,0,1),10);
    ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('剩余 '+Math.max(0,s.left).toFixed(1)+'s',w/2,by-8);
    // 考生
    const pc=CH[s.charId],st=s.msg?'hurt':'idle';
    drawSide(w*.78,h*.84,{c:pc.c,c2:pc.c2,char:s.charId,h:150,face:-1,st,ph:s.t*1.2,seed:2.2,
      band:s.charId==='jiaxuan'?'#c03030':null});
    ctx.fillStyle=pc.c;ctx.font='900 12px "PingFang SC",sans-serif';ctx.textAlign='center';
    ctx.fillText(pc.name,w*.78,h*.84-172);
    if(s.msgT>0){
      ctx.globalAlpha=clamp(s.msgT,0,1);
      ctx.fillStyle=s.msg.indexOf('合格')>=0?'#7fe08a':'#ff6a5c';
      ctx.font='900 24px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(s.msg,w/2,h*.66);ctx.globalAlpha=1;
    }
    const vg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.9);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    if(s.fade>0){ctx.fillStyle='rgba(0,0,0,'+clamp(s.fade,0,1)+')';ctx.fillRect(0,0,w,h)}
    ctx.restore();
  }
};

/* ---------- 抢劫 / 开保险箱小游戏（6 种） ---------- */
const MORSE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'};
const ROBBERY={
  start(cfg,onEnd){
    MENU.hide();HUD.hide();DLG.hideAll();G.slow=1;
    G.state='rob';
    const type=cfg.type||'timing';
    const s={cfg,onEnd,type,over:false,t:0,fade:1,round:0,rounds:cfg.rounds||3,
      msg:'',msgT:0,shake:0,win:false,lives:cfg.lives==null?2:cfg.lives,
      pos:0,dir:1,zoneC:.5,zone:.18,
      opts:[],answer:0,entered:'',seq:[],showSeq:0,
      dial:0,target:0,locks:0,need:cfg.need||3,
      px:.12,beam:[],goalT:cfg.time||13
    };
    this.init(s);
    HUD.show({obj:cfg.obj||'撬保险箱'});
    AU.music('stealth',true,.48);
    HUD.keys('破锁操作',[['1-4 / 数字','选择与输入'],['空格','在正确时机按下'],['A / D','转动转盘'],['Esc','放弃']]);
    G.mode={s,
      update:dt=>this.upd(s,dt),
      draw:()=>this.draw(s),
      click:(x,y)=>this.click(s,x,y),
      onKey:c=>this.key(s,c)};
  },
  init(s){
    const types=['morse','timing','keypad','wires','dial','laser'];
    if(!s.cfg.type)s.type=types[irand(0,types.length-1)];
    if(s.type==='morse'){
      const letters='ABCDEFGHJKLMNOPQRSTUVWXYZ'.split('');
      s.rounds=s.cfg.rounds||3;s.lives=2;
      this.morseRound(s,letters);
    }else if(s.type==='timing'){
      s.rounds=s.cfg.rounds||3;s.rounds=3;s.zoneC=rand(.28,.72);
      s.speed=.55+s.rounds*.05;
    }else if(s.type==='keypad'){
      s.rounds=3;s.seq=[];s.entered='';this.keypadRound(s);
    }else if(s.type==='wires'){
      s.rounds=2;s.lives=1;s.cols=['#ff4747','#4aa3ff','#7fe08a','#ffd24d'];this.wireRound(s);
    }else if(s.type==='dial'){
      s.rounds=3;s.locks=0;s.dial=0;s.speed=.9;this.dialRound(s);
    }else{
      s.goalT=s.cfg.time||14;s.beam=[];s.px=.12;
      for(let i=0;i<7;i++)s.beam.push({x:.2+i*.11,y:rand(.2,.8),dir:Math.random()<.5?1:-1,spd:rand(.18,.4)});
    }
  },
  morseRound(s,letters){
    const a=letters[irand(0,letters.length-1)];
    const opts=[a];
    while(opts.length<4){const b=letters[irand(0,letters.length-1)];if(opts.indexOf(b)<0)opts.push(b)}
    for(let i=opts.length-1;i>0;i--){const j=irand(0,i);const t=opts[i];opts[i]=opts[j];opts[j]=t}
    s.opts=opts;s.answer=opts.indexOf(a);s.code=MORSE[a];
  },
  keypadRound(s){
    const a=[];for(let i=0;i<4;i++)a.push(String(irand(0,9)));
    s.seq=a;s.entered='';s.showSeq=2.0;
  },
  wireRound(s){
    s.answer=irand(0,3);s.clue=s.cols[s.answer];
  },
  dialRound(s){
    s.target=irand(10,90);s.dial=irand(0,99);s.locks=0;
  },
  upd(s,dt){
    if(s.over)return;
    s.t+=dt;if(s.fade>0)s.fade-=dt*1.6;
    if(s.msgT>0)s.msgT-=dt;
    if(s.shake>0)s.shake=Math.max(0,s.shake-dt*24);
    if(s.type==='timing'){
      s.pos+=s.dir*s.speed*dt;
      if(s.pos>1){s.pos=1;s.dir=-1}
      if(s.pos<0){s.pos=0;s.dir=1}
    }else if(s.type==='dial'){
      if(IN.keys.KeyA||IN.keys.ArrowLeft)s.dial=(s.dial-70*dt+100)%100;
      if(IN.keys.KeyD||IN.keys.ArrowRight)s.dial=(s.dial+70*dt)%100;
    }else if(s.type==='keypad'){
      if(s.showSeq>0)s.showSeq-=dt;
    }else if(s.type==='laser'){
      s.goalT-=dt;
      s.px=clamp(s.px+((IN.keys.KeyD||IN.keys.ArrowRight?1:0)-(IN.keys.KeyA||IN.keys.ArrowLeft?1:0))*380/W()*dt,.04,.94);
      for(const b of s.beam){
        b.y+=b.dir*b.spd*dt;
        if(b.y>.86){b.y=.86;b.dir=-1}
        if(b.y<.14){b.y=.14;b.dir=1}
      }
      if(s.goalT<=0){this.fin(s,true);return}
      // 被光束扫到
      for(const b of s.beam){
        if(Math.abs(b.x-s.px)<.035&&Math.abs(b.y-.55)<.22&&s.inv<=0){
          s.inv=.6;s.lives--;s.shake=8;AU.hit();redFlash();
          if(s.lives<0){this.fin(s,false);return}
        }
      }
      if(s.inv>0)s.inv-=dt;
      if(s.px>.9){this.fin(s,true);return}
    }
  },
  key(s,c){
    if(s.over)return;
    if(c==='Escape'){this.fin(s,false);return}
    if(s.type==='morse'){
      if(/^Digit[1-4]$/.test(c)){
        const i=+c.slice(-1)-1;
        if(i===s.answer){s.round++;AU.pick();s.msg='正确';s.msgT=.6;
          if(s.round>=s.rounds){this.fin(s,true);return}
          this.morseRound(s,'ABCDEFGHJKLMNOPQRSTUVWXYZ'.split(''));
        }else{this.hurt(s,'频率不对，警报在升。')}
      }
    }else if(s.type==='timing'){
      if(c==='Space')this.timingHit(s);
    }else if(s.type==='keypad'){
      if(/^Digit[0-9]$/.test(c)&&s.showSeq<=0){
        s.entered+=c.slice(-1);AU.beep(760,.04,'square',.05);
        if(s.entered.length>=s.seq.length){
          if(s.entered===s.seq.join('')){s.round++;AU.pick();s.msg='正确';s.msgT=.6;
            if(s.round>=s.rounds){this.fin(s,true);return}
            this.keypadRound(s);
          }else{this.hurt(s,'密码错误，锁芯复位。');s.entered='';}
        }
      }
    }else if(s.type==='wires'){
      if(/^Digit[1-4]$/.test(c)){
        const i=+c.slice(-1)-1;
        if(i===s.answer){s.round++;AU.pick();s.msg='剪对了';s.msgT=.6;
          if(s.round>=s.rounds){this.fin(s,true);return}
          this.wireRound(s);
        }else{this.hurt(s,'剪错线，火花炸了。')}
      }
    }else if(s.type==='dial'){
      if(c==='Space'){
        let d=Math.abs(s.dial-s.target);d=Math.min(d,100-d);
        if(d<4){s.locks++;AU.pick();s.msg='咔哒 · '+(s.locks)+'/'+s.need;s.msgT=.8;
          if(s.locks>=s.need){this.fin(s,true);return}
          this.dialRound(s);
        }else{this.hurt(s,'刻度不对，重来。')}
      }
    }else if(s.type==='laser'){
      if(c==='Space'&&s.px<.9){s.px=Math.min(.94,s.px+.08);AU.beep(640,.05,'sine',.05)}
    }
  },
  timingHit(s){
    const d=Math.abs(s.pos-s.zoneC);
    if(d<s.zone/2){
      s.round++;AU.pick();s.msg='卡准了 · '+s.round+'/'+s.rounds;s.msgT=.8;G.setShake(3);
      if(s.round>=s.rounds){this.fin(s,true);return}
      s.zoneC=rand(.22,.78);s.zone=Math.max(.1,s.zone-.025);s.speed+=.08;
    }else{this.hurt(s,'手抖了，锁芯又转回去。')}
  },
  hurt(s,msg){
    s.lives--;s.msg=msg;s.msgT=1.1;AU.fail();redFlash();s.shake=7;
    if(s.lives<0)this.fin(s,false);
  },
  click(s,x,y){
    if(s.over)return;
    if(s.type==='timing')this.timingHit(s);
  },
  fin(s,win){
    if(s.over)return;s.over=true;s.win=win;HUD.hide();HUD.hideKeys();HUD.clearPrompt();
    if(win)AU.ok();else{AU.fail();AU.heart();redFlash()}
    const cb=s.onEnd;G.mode=null;setTimeout(()=>cb&&cb({win,s}),360);
  },
  draw(s){
    const w=W(),h=H();
    ctx.save();
    if(s.shake>0)ctx.translate(rand(-s.shake,s.shake),rand(-s.shake,s.shake));
    // 室内保险库
    const bg=ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#1a1710');bg.addColorStop(.65,'#100d08');bg.addColorStop(1,'#070606');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    // 金库墙
    ctx.fillStyle='#211d14';ctx.fillRect(w*.04,h*.1,w*.92,h*.8);
    ctx.strokeStyle='rgba(216,196,120,.28)';ctx.lineWidth=3;ctx.strokeRect(w*.04,h*.1,w*.92,h*.8);
    for(let i=0;i<10;i++){ctx.fillStyle='rgba(216,196,120,.06)';ctx.fillRect(w*.04,h*.12+i*52,w*.92,2)}
    // 警报灯
    const alarm=s.lives<1||Math.sin(s.t*6)>0;
    ctx.fillStyle=alarm?'rgba(255,60,60,.55)':'rgba(255,60,60,.12)';
    ctx.beginPath();ctx.arc(w*.5,h*.07,9,0,7);ctx.fill();
    // 标题
    ctx.textAlign='center';ctx.fillStyle='#d8c478';ctx.font='900 14px "PingFang SC",sans-serif';
    ctx.fillText(({morse:'摩 斯 密 码',timing:'计 时 锁 芯',keypad:'数 字 键 盘',wires:'拆 线',dial:'转 盘 保 险 箱',laser:'激 光 阵'})[s.type]||'破 锁',w/2,h*.2);
    ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('进度 '+s.round+' / '+s.rounds+' · 剩余机会 '+Math.max(0,s.lives),w/2,h*.2+22);
    if(s.type==='morse')this.drawMorse(s,w,h);
    else if(s.type==='timing')this.drawTiming(s,w,h);
    else if(s.type==='keypad')this.drawKeypad(s,w,h);
    else if(s.type==='wires')this.drawWires(s,w,h);
    else if(s.type==='dial')this.drawDial(s,w,h);
    else this.drawLaser(s,w,h);
    if(s.msgT>0){
      ctx.globalAlpha=clamp(s.msgT,0,1);
      ctx.fillStyle=s.msg.indexOf('正确')>=0||s.msg.indexOf('剪对')>=0||s.msg.indexOf('咔哒')>=0||s.msg.indexOf('卡准')>=0?'#7fe08a':'#ff6a5c';
      ctx.font='900 22px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText(s.msg,w/2,h*.86);ctx.globalAlpha=1;
    }
    const vg=ctx.createRadialGradient(w/2,h/2,h*.25,w/2,h/2,h*.92);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.72)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
    // 电影黑边
    ctx.fillStyle='rgba(0,0,0,.85)';ctx.fillRect(0,0,w,h*.06);ctx.fillRect(0,h*.94,w,h*.06);
    if(s.fade>0){ctx.fillStyle='rgba(0,0,0,'+clamp(s.fade,0,1)+')';ctx.fillRect(0,0,w,h)}
    ctx.restore();
  },
  drawMorse(s,w,h){
    const cx=w/2,cy=h*.44;
    // 灯
    const on=Math.floor(s.t*4)%2===0;
    ctx.fillStyle=on?'rgba(255,210,90,.22)':'rgba(255,210,90,.04)';
    ctx.beginPath();ctx.arc(cx,cy-40,90,0,7);ctx.fill();
    ctx.fillStyle=on?'#ffe9a0':'#7a6a30';
    ctx.beginPath();ctx.arc(cx,cy-40,26,0,7);ctx.fill();
    ctx.strokeStyle='rgba(216,196,120,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy-40,40,0,7);ctx.stroke();
    // 摩斯码
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='900 38px monospace';
    ctx.fillText(s.code||'',cx,cy+40);
    ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('点 = .　划 = -　按 1-4 选择对应字母',cx,cy+70);
    // 4 选项
    for(let i=0;i<4;i++){
      const x=cx+(i-1.5)*130,y=cy+134;
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.strokeStyle='rgba(216,196,120,.45)';ctx.lineWidth=2;
      ctx.beginPath();ctx.roundRect(x-52,y-30,104,60,6);ctx.fill();ctx.stroke();
      ctx.fillStyle='#ffe9b8';ctx.font='900 26px "PingFang SC",sans-serif';
      ctx.fillText(s.opts[i]||'',x,y+9);
      ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='700 10px sans-serif';ctx.fillText(String(i+1),x,y+24);
    }
  },
  drawTiming(s,w,h){
    const bw=Math.min(680,w*.78),bx=w/2-bw/2,by=h*.5;
    ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(bx-4,by-4,bw+8,36);
    ctx.strokeStyle='rgba(255,255,255,.16)';ctx.strokeRect(bx-4,by-4,bw+8,36);
    const zx=bx+bw*(s.zoneC-s.zone/2),zw=bw*s.zone;
    const zg=ctx.createLinearGradient(zx,0,zx+zw,0);
    zg.addColorStop(0,'rgba(216,196,120,.2)');zg.addColorStop(.5,'rgba(255,215,130,.85)');zg.addColorStop(1,'rgba(216,196,120,.2)');
    ctx.fillStyle=zg;ctx.fillRect(zx,by,zw,28);
    const nx=bx+bw*s.pos;
    ctx.fillStyle='#fff';ctx.shadowColor='#fff';ctx.shadowBlur=16;
    ctx.fillRect(nx-2,by-8,4,44);ctx.shadowBlur=0;
    ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(nx,by-10);ctx.lineTo(nx-7,by-22);ctx.lineTo(nx+7,by-22);ctx.closePath();ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='700 12px "PingFang SC",sans-serif';
    ctx.fillText('指针进入金色区域时按 空格',w/2,by+64);
    // 锁芯
    ctx.strokeStyle='rgba(216,196,120,.4)';ctx.lineWidth=2;
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ctx.beginPath();ctx.arc(w/2,by+120,44,0,7);ctx.stroke();break}
    ctx.fillStyle='rgba(216,196,120,.8)';ctx.font='900 12px sans-serif';
    ctx.fillText((s.round)+' / '+s.rounds,w/2,by+125);
  },
  drawKeypad(s,w,h){
    const cx=w/2,cy=h*.44;
    // 显示屏
    ctx.fillStyle='#071008';ctx.fillRect(cx-150,cy-90,300,52);
    ctx.strokeStyle='rgba(127,224,138,.5)';ctx.lineWidth=2;ctx.strokeRect(cx-150,cy-90,300,52);
    ctx.fillStyle='#7fe08a';ctx.font='900 30px monospace';ctx.textAlign='center';
    const show=s.showSeq>0?(s.seq||[]).join(' '):s.entered.split('').join(' ');
    ctx.fillText(show,cx,cy-52);
    // 键盘
    const keys=['1','2','3','4','5','6','7','8','9','0'];
    for(let i=0;i<10;i++){
      const kx=cx+((i%5)-2)*62,ky=cy+30+Math.floor(i/5)*62;
      ctx.fillStyle='rgba(255,255,255,.06)';ctx.strokeStyle='rgba(127,224,138,.35)';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.roundRect(kx-26,ky-24,52,48,5);ctx.fill();ctx.stroke();
      ctx.fillStyle='#cfead2';ctx.font='900 20px "PingFang SC",sans-serif';
      ctx.fillText(keys[i],kx,ky+8);
    }
    ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('记住亮起的四位数字，然后输进去',cx,cy+170);
  },
  drawWires(s,w,h){
    const cx=w/2,cy=h*.46;
    ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(cx-220,cy-120,440,250);
    ctx.strokeStyle='rgba(216,196,120,.35)';ctx.strokeRect(cx-220,cy-120,440,250);
    ctx.fillStyle='#e9e4d6';ctx.font='800 14px "PingFang SC",sans-serif';ctx.textAlign='center';
    ctx.fillText('先剪断 '+({ '#ff4747':'红','#4aa3ff':'蓝','#7fe08a':'绿','#ffd24d':'黄' }[s.clue]||'目标')+' 色线',cx,cy-78);
    const cols=['#ff4747','#4aa3ff','#7fe08a','#ffd24d'];
    for(let i=0;i<4;i++){
      const x=cx+(i-1.5)*86;
      ctx.strokeStyle=cols[i];ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(x,cy-40);ctx.bezierCurveTo(x+20,cy,x-20,cy+30,x,cy+70);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.5)';ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1;
      ctx.beginPath();ctx.roundRect(x-18,cy+78,36,24,4);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.font='900 13px sans-serif';ctx.fillText(String(i+1),x,cy+95);
    }
    ctx.fillStyle='rgba(255,255,255,.45)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('按 1-4 剪断对应颜色的线',cx,cy+126);
  },
  drawDial(s,w,h){
    const cx=w/2,cy=h*.44,r=112;
    ctx.beginPath();ctx.arc(cx,cy,r,0,7);
    const dg=ctx.createRadialGradient(cx,cy,20,cx,cy,r);
    dg.addColorStop(0,'#3a3424');dg.addColorStop(1,'#0d0b08');
    ctx.fillStyle=dg;ctx.fill();
    ctx.strokeStyle='#d8c47888';ctx.lineWidth=6;ctx.stroke();
    // 刻度
    for(let i=0;i<40;i++){
      const a=i/40*Math.PI*2;
      ctx.strokeStyle=i%5===0?'#e8d8a0':'rgba(216,196,120,.45)';
      ctx.lineWidth=i%5===0?3:1;
      ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(r-14),cy+Math.sin(a)*(r-14));
      ctx.lineTo(cx+Math.cos(a)*(r-2),cy+Math.sin(a)*(r-2));ctx.stroke();
    }
    // 目标刻度
    const ta=s.target/100*Math.PI*2-Math.PI/2;
    ctx.strokeStyle='rgba(127,224,138,.9)';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(cx+Math.cos(ta)*(r-24),cy+Math.sin(ta)*(r-24));
    ctx.lineTo(cx+Math.cos(ta)*(r+12),cy+Math.sin(ta)*(r+12));ctx.stroke();
    // 指针
    const a=s.dial/100*Math.PI*2-Math.PI/2;
    ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.shadowColor='#fff';ctx.shadowBlur=10;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*(r-24),cy+Math.sin(a)*(r-24));ctx.stroke();ctx.shadowBlur=0;
    ctx.fillStyle='#d8c478';ctx.beginPath();ctx.arc(cx,cy,10,0,7);ctx.fill();
    ctx.fillStyle='#fff';ctx.font='900 20px monospace';ctx.textAlign='center';
    ctx.fillText(Math.round(s.dial),cx,cy+44);
    ctx.fillStyle='rgba(255,255,255,.5)';ctx.font='700 11px "PingFang SC",sans-serif';
    ctx.fillText('A / D 转动 · 对准绿色刻度按 空格 · '+s.locks+'/'+s.need,cx,cy+r+40);
  },
  drawLaser(s,w,h){
    const bx=w*.04,bw=w*.92,by=h*.2,bh=h*.6;
    ctx.fillStyle='#07100b';ctx.fillRect(bx,by,bw,bh);
    ctx.strokeStyle='rgba(127,224,138,.35)';ctx.lineWidth=3;ctx.strokeRect(bx,by,bw,bh);
    // 光束
    for(const b of s.beam){
      const x=bx+bw*b.x,y=by+bh*b.y;
      const g=ctx.createLinearGradient(x,0,x,by+bh);
      g.addColorStop(0,'rgba(255,60,60,0)');g.addColorStop(.5,'rgba(255,60,60,.9)');g.addColorStop(1,'rgba(255,60,60,0)');
      ctx.strokeStyle=g;ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x,by+bh);ctx.stroke();
      ctx.fillStyle='rgba(255,60,60,.8)';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();
    }
    // 玩家
    const px=bx+bw*s.px;
    drawSide(px,by+bh*.72,{c:CH[SV.d.char].c,c2:CH[SV.d.char].c2,char:SV.d.char,h:84,face:1,st:'run',ph:s.t*8,seed:2.1});
    // 出口
    ctx.fillStyle='rgba(127,224,138,.25)';ctx.fillRect(bx+bw*.9,by,bw*.08,bh);
    ctx.fillStyle='#7fe08a';ctx.font='900 12px "PingFang SC",sans-serif';ctx.textAlign='center';
    ctx.fillText('出口',bx+bw*.94,by+bh*.5);
    ctx.fillStyle='rgba(255,255,255,.65)';ctx.font='700 12px "PingFang SC",sans-serif';
    ctx.fillText('A / D 横移，空格小步冲 · 剩余 '+Math.max(0,s.goalT).toFixed(1)+'s',w/2,by+bh+30);
  }
};

/* ---------- 靶场 ---------- */
const RANGE={
  start(cfg,onEnd){
    MENU.hide();HUD.hide();DLG.hideAll();
    G.state='play';
    const s={cfg,onEnd,over:false,t:0,time:cfg.time||35,score:0,shots:0,hits:0,
      tg:[],spawnT:.4,combo:0,comboT:0,msg:'',msgT:0,fade:1};
    HUD.show({obj:'靶场 · 命中越多奖励越多'});
    AU.music('combat',true,.4);
    HUD.keys('靶场操作',[['鼠标','瞄准'],['左键','射击'],['1-4','切换枪'],['Esc','退出']]);
    G.mode={s,
      update:dt=>{
        if(s.over)return;
        s.t+=dt;if(s.fade>0)s.fade-=dt*1.5;
        s.time-=dt;
        if(s.comboT>0){s.comboT-=dt;if(s.comboT<=0)s.combo=0}
        if(s.msgT>0)s.msgT-=dt;
        s.spawnT-=dt;
        if(s.spawnT<=0){
          s.spawnT=rand(.35,.7);
          const w=W(),h=H();
          s.tg.push({x:rand(w*.12,w*.9),y:rand(h*.2,h*.7),r:28,vx:rand(-40,40),life:rand(1.4,2.4),ph:rand(0,6)});
        }
        for(const t of s.tg){t.x+=t.vx*dt;t.life-=dt}
        s.tg=s.tg.filter(t=>t.life>0);
        if(s.time<=0)this.fin(s);
      },
      draw:()=>this.draw(s),
      click:(x,y)=>{
        if(s.over)return;
        s.shots++;
        AU.shot();G.setShake(2);
        let hit=null;
        for(const t of s.tg){
          if(dist(x,y,t.x,t.y)<t.r){hit=t;break}
        }
        if(hit){
          s.hits++;s.combo++;s.comboT=1.4;
          const v=Math.round(10*(1+Math.min(2,s.combo*.1)));
          s.score+=v;s.msg='+'+v+(s.combo>1?'  连击 x'+s.combo:'');s.msgT=.6;
          s.tg=s.tg.filter(t=>t!==hit);
          AU.hit();
          for(let i=0;i<10;i++)s.tg.push({x:hit.x,y:hit.y,r:0,vx:rand(-200,200),life:.3,ph:0,spark:true});
        }
      },
      onKey:c=>{if(c==='Escape')this.fin(s)}
    };
  },
  fin(s){
    if(s.over)return;s.over=true;HUD.hide();HUD.hideKeys();
    const cb=s.onEnd;G.mode=null;
    AU.ok();
    const acc=s.shots?Math.round(s.hits/s.shots*100):0;
    const reward=40+Math.round(s.score*.6)+acc;
    addParts(reward);SV.save();
    const p=MENU.panel('靶场结算',`<div style="text-align:center;padding:8px 0 4px">
      <div style="font-size:44px;font-weight:900;color:#d8c478;letter-spacing:4px">${s.score}</div>
      <div style="font-size:12px;color:#8a94a6;margin-top:6px">命中 ${s.hits} / ${s.shots} · 命中率 ${acc}% · 奖励 ${reward} 美元</div>
      <div class="btn" data-a="back" style="margin-top:18px">返回 <span style="opacity:.45">Enter</span></div>
    </div>`);
    const done=()=>{p.remove();cb&&cb({win:true,score:s.score})};
    p.querySelector('[data-a=back]').onclick=()=>{AU.uiSelect();done()};
    G.onKey=c=>{if(c==='Enter'||c==='Space'||c==='Escape')done()};
  },
  draw(s){
    const w=W(),h=H();
    const bg=ctx.createLinearGradient(0,0,0,h);
    bg.addColorStop(0,'#121a20');bg.addColorStop(.6,'#0d1418');bg.addColorStop(1,'#070a0c');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    // 靶场墙
    ctx.fillStyle='#1a2529';ctx.fillRect(0,h*.12,w,h*.62);
    for(let x=0;x<w;x+=88){ctx.fillStyle='rgba(255,255,255,.03)';ctx.fillRect(x,h*.12,2,h*.62)}
    for(let y=h*.12;y<h*.74;y+=70){ctx.fillStyle='rgba(255,255,255,.03)';ctx.fillRect(0,y,w,2)}
    // 地面
    ctx.fillStyle='#141c1d';ctx.fillRect(0,h*.74,w,h*.26);
    ctx.fillStyle='rgba(216,196,120,.12)';ctx.fillRect(0,h*.74,w,3);
    // 靶子
    for(const t of s.tg){
      if(t.spark){ctx.fillStyle='rgba(255,210,120,'+clamp(t.life*3,0,1)+')';ctx.beginPath();ctx.arc(t.x,t.y,3,0,7);ctx.fill();continue}
      const a=clamp(t.life,0,1);
      ctx.globalAlpha=a;
      ctx.fillStyle='#0d1114';ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,7);ctx.fill();
      ctx.strokeStyle='#ff6a5c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,7);ctx.stroke();
      ctx.strokeStyle='#ffd24d';ctx.beginPath();ctx.arc(t.x,t.y,t.r*.62,0,7);ctx.stroke();
      ctx.fillStyle='#ff4747';ctx.beginPath();ctx.arc(t.x,t.y,t.r*.22,0,7);ctx.fill();
      ctx.globalAlpha=1;
    }
    // 准星
    ctx.strokeStyle='#ff5c4d';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(IN.mx,IN.my,12,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(IN.mx-20,IN.my);ctx.lineTo(IN.mx-6,IN.my);ctx.moveTo(IN.mx+6,IN.my);ctx.lineTo(IN.mx+20,IN.my);
    ctx.moveTo(IN.mx,IN.my-20);ctx.lineTo(IN.mx,IN.my-6);ctx.moveTo(IN.mx,IN.my+6);ctx.lineTo(IN.mx,IN.my+20);ctx.stroke();
    // 顶部
    ctx.fillStyle='rgba(0,0,0,.62)';ctx.fillRect(0,0,w,52);
    ctx.textAlign='left';ctx.fillStyle='#d8c478';ctx.font='900 22px "PingFang SC",sans-serif';
    ctx.fillText('得分 '+s.score,20,34);
    ctx.textAlign='right';ctx.fillStyle='#e9e4d6';ctx.font='800 16px "PingFang SC",sans-serif';
    ctx.fillText('剩余 '+Math.max(0,s.time).toFixed(1)+'s',w-20,33);
    if(s.msgT>0){ctx.textAlign='center';ctx.fillStyle='#7fe08a';ctx.font='900 20px "PingFang SC",sans-serif';ctx.fillText(s.msg,w/2,h*.84)}
    if(s.fade>0){ctx.fillStyle='rgba(0,0,0,'+clamp(s.fade,0,1)+')';ctx.fillRect(0,0,w,h)}
  }
};

/* ---------- 秘籍 ---------- */
const CHEATS={
  buf:'',godT:0,
  list:[
    {k:'BIGGUN',n:'满级火力',d:'七栏武器直接满级，+$500'},
    {k:'MONEYUP',n:'钱不是问题',d:'+$1000'},
    {k:'NOWANT',n:'风平浪静',d:'立刻清除通缉'},
    {k:'TANKYOU',n:'钢铁洪流',d:'通缉拉满，漫游中召来坦克'},
    {k:'HELICOP',n:'空中之眼',d:'通缉 4 星，警用直升机到场'},
    {k:'GHOSTLY',n:'幽灵',d:'30 秒无敌'},
    {k:'STORMY',n:'暴风雨',d:'切换漫游天气'},
    {k:'JIAXUAN',n:'工作室之魂',d:'家轩工作室致敬彩蛋 +$2026'},
    {k:'BORNTOBE',n:'天生杀手',d:'解锁全部成就'}
  ],
  toast(t,col){
    const d=el('<div style="position:absolute;left:50%;top:16%;transform:translateX(-50%);background:rgba(0,0,0,.9);border:1px solid '+(col||'#d8c478')+';color:'+(col||'#ffd98a')+';padding:9px 20px;font-size:13px;letter-spacing:2px;z-index:90;border-radius:4px">'+t+'</div>');
    $('#ui').appendChild(d);setTimeout(()=>d.remove(),2000);
  },
  apply(code){
    const s=ROAM.s;
    // 用任意秘籍 → 成就闭环
    ach('cheater');
    if(code==='BIGGUN'){
      SV.d.wlv=SV.d.wlv||{};for(let i=0;i<7;i++)SV.d.wlv[i]=5;
      SV.d.parts=(SV.d.parts||0)+500;SV.save();AU.ok();this.toast('秘籍生效 · 满级火力','#7fe08a');
    }else if(code==='MONEYUP'){
      SV.d.parts=(SV.d.parts||0)+1000;SV.save();AU.coin();this.toast('秘籍生效 · +$1000','#7fe08a');
    }else if(code==='NOWANT'){
      if(s){s.wanted=0;s.evadeT=0;s.policeCars=[];s.cops=[];s.roadblocks=[];s.tanks=[];s.heli=null}
      AU.ok();this.toast('秘籍生效 · 通缉已清除','#7fe08a');
    }else if(code==='TANKYOU'){
      if(s){s.wanted=5;s.evadeT=0;s.starsFlash=.6}
      AU.alert();this.toast('秘籍生效 · 他们开来了坦克','#ff6a5c');
    }else if(code==='HELICOP'){
      if(s){s.wanted=Math.max(4,s.wanted);s.evadeT=0;s.starsFlash=.6}
      AU.alert();this.toast('秘籍生效 · 直升机升空','#4aa3ff');
    }else if(code==='GHOSTLY'){
      this.godT=30;AU.ok();this.toast('秘籍生效 · 30 秒无敌','#c58bff');
    }else if(code==='STORMY'){
      if(s){
        s.weather=s.weather==='rain'?'clear':'rain';
        const ww=ROAM.world.w;
        const rainN=Math.min(250,150+Math.floor((ww-7600)/55));
        if(s.weather==='rain'){for(let i=0;i<rainN;i++)s.rain.push({x:rand(0,ww),y:rand(0,900),v:rand(700,1200),l:rand(9,20)})}
        else s.rain=[];
      }
      this.toast('秘籍生效 · 天气切换','#8fd0ff');
    }else if(code==='JIAXUAN'){
      SV.d.parts=(SV.d.parts||0)+2026;SV.save();AU.coin();
      this.toast('【家轩工作室】献给每一位热爱游戏的人','#d8c478');
      ach('studio');
    }else if(code==='BORNTOBE'){
      SV.d.ach=SV.d.ach||{};for(const k of Object.keys(ACHS))SV.d.ach[k]=1;SV.save();AU.ok();
      this.toast('【天生杀手】全成就解锁','#ffd98a');
    }
    return true;
  },
  hook(){
    addEventListener('keydown',e=>{
      if(e.repeat)return;
      const m=/^Key([A-Z])$/.exec(e.code);
      if(!m)return;
      this.buf=(this.buf+m[1]).slice(-10);
      for(const c of this.list){
        if(this.buf.slice(-c.k.length)===c.k){this.buf='';this.apply(c.k);break}
      }
    });
  }
};
CHEATS.hook();

/* ============================================================
   GTA 风格额外支线（机制优先，文案留给用户自行填写）
   通过 STORY.side.push 追加，复用现有引擎
============================================================ */
(function(){
  if(typeof STORY==='undefined'||!STORY.side)return;
  const defs=[
    {id:'gta1',no:'支线六',n:'珠宝大劫案',loc:'storage',req:0,type:'shoot',rob:'timing',
     obj:'清场 → 在计时锁芯上卡准三次 → 甩掉追兵',reward:{parts:200,grenade:1}},
    {id:'gta2',no:'支线七',n:'联合储蓄',loc:'vault',req:2,type:'shoot',rob:'morse',
     obj:'攻入大厅 → 用摩斯码打开金库 → 开车撤离',reward:{parts:260,grenade:1}},
    {id:'gta3',no:'支线八',n:'拖车风云',loc:'chaoxi',req:4,type:'race',rob:'wires',
     obj:'追上拖车 → 剪对线缆 → 把车开回码头',reward:{parts:220,grenade:1}},
    {id:'gta4',no:'支线九',n:'暗杀行动',loc:'playground',req:6,type:'sneak',rob:'keypad',
     obj:'潜到目标背后 → 输入四位数密码 → 清掉保镖',reward:{parts:280,grenade:2}},
    {id:'gta5',no:'支线十',n:'亡命追缉',loc:'cliff',req:8,type:'chase',rob:'dial',
     obj:'从追捕中脱身 → 转开保险箱 → 最后一段枪战',reward:{parts:320,grenade:2}}
  ];
  const marker='（文案由你填写）';
  defs.forEach(d=>{
    STORY.side.push({
      id:d.id,side:true,no:d.no,n:d.n,d:d.obj,loc:d.loc,req:d.req,
      obj:d.obj,tip:'GTA 式多阶段任务：'+(d.type==='sneak'?'潜行 → ':d.type==='race'?'驾驶 → ':d.type==='chase'?'追逃 → ':'枪战 → ')+'破锁 → 收尾。',
      cast:[],brief:marker,reward:d.reward,
      run:done=>SIDE.gtaPlay(d,done)
    });
  });
  SIDE.gtaPlay=function(def,done){
    const fail=()=>done(false);
    const gate=(cb)=>ROBBERY.start({type:def.rob,obj:'打开保险箱'},r=>{if(r.win)cb();else fail()});
    const finish=()=>{done(true)};
    const stage3=()=>{
      CHASE.start({obj:'带着东西冲出去',pursuers:2,gap:300,char:SV.d.char},r=>{
        if(!r.win){fail();return}
        finish();
      });
    };
    const stage2=()=>{
      gate(()=>{
        if(def.type==='shoot'){
          SHOOT.start({px:120,py:520,char:SV.d.char,arena:{x:0,y:0,w:1400,h:720},
            obj:'顶住最后一批人',killN:12,reward:0,bg:roomBG('#151a20','#0b0e12'),
            enemies:[
              {x:1200,y:160,type:'shotgun'},{x:1200,y:560,type:'dasher'},{x:980,y:300,type:'grenadier'},
              {x:1120,y:220,type:'sniper'},{x:900,y:520,type:'shielded'},{x:1080,y:420,type:'berserker'},
              {x:760,y:180,type:'rusher'},{x:800,y:600,type:'thrower'},{x:1260,y:360,type:'rusher'},
              {x:1300,y:300,hp:380,boss:true,name:'守卫队长',dmg:11,spd:90,shootR:480}
            ]},r=>{if(!r.win){fail();return}stage3()});
        }else if(def.type==='race'){
          RACE.start({obj:'把车开回码头',goal:2600,speed:500,chase:true},r=>{if(!r.win){fail();return}stage3()});
        }else{
          stage3();
        }
      });
    };
    if(def.type==='sneak'){
      SNEAK.start({px:140,py:540,obj:'潜到目标背后',goal:{x:1200,y:200},arena:{x:40,y:40,w:1300,h:620},
        guards:[
          {x:420,y:260,a0:-.5,a1:1,a:0,range:240,fov:.5,spd:.5,name:'守卫'},
          {x:760,y:480,a0:1.2,a1:3,a:1.2,range:220,fov:.45,spd:.55,name:'巡逻'},
          {x:1040,y:260,a0:-1,a1:.6,a:-1,range:250,fov:.5,spd:.45,name:'队长'}
        ]},r=>{if(!r.win){fail();return}stage2()});
    }else if(def.type==='race'){
      RACE.start({obj:'追上拖车',goal:2200,speed:470,chase:true},r=>{if(!r.win){fail();return}stage2()});
    }else if(def.type==='chase'){
      CHASE.start({obj:'从追捕中脱身',pursuers:3,gap:280,char:SV.d.char},r=>{if(!r.win){fail();return}stage2()});
    }else{
      SHOOT.start({px:120,py:520,char:SV.d.char,arena:{x:0,y:0,w:1400,h:720},
        obj:'清出一条通往保险箱的路',killN:14,reward:0,bg:roomBG('#141a1e','#090c0e'),
        enemies:[
          {x:1180,y:160,type:'dasher'},{x:1180,y:560,type:'rusher'},{x:980,y:300,type:'shotgun'},
          {x:1120,y:220,type:'sniper'},{x:900,y:520,type:'shielded'},{x:1080,y:420,type:'grenadier'},
          {x:760,y:180,type:'thrower'},{x:800,y:600,type:'berserker'},{x:1260,y:360,type:'rusher'},
          {x:1320,y:280,hp:420,boss:true,name:'安保主管',dmg:12,spd:92,shootR:500}
        ]},r=>{if(!r.win){fail();return}stage2()});
    }
  };
})();

/* ---------- 成就补充 ---------- */
if(typeof ACHS!=='undefined'){
  ACHS.talent={n:'自律的人',d:'通过一次自律考试提升天赋'};
  ACHS.robbery={n:'开锁好手',d:'完成一次抢劫破锁小游戏'};
  ACHS.range={n:'靶场常客',d:'在靶场打出 300 分以上'};
}
