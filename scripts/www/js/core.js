/* ================= core.js 基础：工具/存档/音频/输入/UI ================= */
'use strict';
const W=()=>innerWidth, H=()=>innerHeight;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rand=(a,b)=>a+Math.random()*(b-a);
const irand=(a,b)=>Math.floor(rand(a,b+1));
const dist=(x1,y1,x2,y2)=>Math.hypot(x2-x1,y2-y1);
const lerp=(a,b,t)=>a+(b-a)*t;
const angTo=(x1,y1,x2,y2)=>Math.atan2(y2-y1,x2-x1);
function rectsHit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function circleRect(cx,cy,cr,r){const nx=clamp(cx,r.x,r.x+r.w),ny=clamp(cy,r.y,r.y+r.h);return dist(cx,cy,nx,ny)<cr}
function el(html){const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
const $=s=>document.querySelector(s);

/* ---------- 存档 ---------- */
const SAVE_KEY='tiansheng_shashou_save_v1';
// 当前运行来源：协议+域名+端口；本地 file:// 则取目录路径，用于识别游戏是否被复制到别处
const GAME_ORIGIN=(location.origin&&location.origin!=='null')?location.origin:('file:'+(location.pathname.replace(/[^/\\]+$/,'')));
const SV={
  d:{unlocked:0,cur:0,introSeen:false,roamTime:8,char:'jiaxuan',ach:{},ending:null,broken:false,roamUnlocked:false,friend:50,settings:{music:1,sfx:1,aim:1},bestCraft:0,races:0,
     parts:160,wlv:{},wmods:{},sides:{},ui:'tideness'},
  load(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s){
      // 复制粘贴保护：存档记录了生成它的来源，若当前来源不同（游戏被拷到别处），清空存档从头开始
      if(s._origin&&s._origin!==GAME_ORIGIN){localStorage.removeItem(SAVE_KEY);location.reload();return}
      this.d=Object.assign(this.d,s);
    }}catch(e){}},
  save(){try{this.d._origin=GAME_ORIGIN;localStorage.setItem(SAVE_KEY,JSON.stringify(this.d))}catch(e){}},
  reset(){localStorage.removeItem(SAVE_KEY);location.reload()}
};
SV.load();
// 存档兼容：对象字段若被旧版本写成数组/标量，运行时会崩，统一校正
['ach','wlv','wmods','sides'].forEach(k=>{if(!SV.d[k]||typeof SV.d[k]!=='object'||Array.isArray(SV.d[k]))SV.d[k]={}});
if(!SV.d.settings||typeof SV.d.settings!=='object')SV.d.settings={music:1,sfx:1,aim:1};
if(!SV.d.ui)SV.d.ui='tideness';
// 已有进度的老存档默认标记「已看过序章过场」，避免被强制重走首次流程
if(!SV.d.introSeen&&(SV.d.unlocked>0||Object.keys(SV.d.ach||{}).length>0||SV.d.cur>0))SV.d.introSeen=true;
/* 界面主题：Tideness 经典 / GTA5 */
function applyUI(){
  const ui=SV.d.ui==='gta5'?'gta5':'tideness';
  document.body.setAttribute('data-ui',ui);
}
applyUI();

/* ---------- 武器数据 / 等级 / 改装 ---------- */
const WDEF={
  0:{n:'手枪',cost:[0,60,130,220,340],dmg:32,cd:.14,mag:12,rel:1.3,mods:{
    sup:{n:'消音器',d:'伤害 -5%，但枪声不再惊动远处敌人'},
    mag:{n:'扩容弹匣',d:'弹匣容量 +50%'},
    ap:{n:'穿甲弹',d:'子弹可穿透一名敌人'},
    trig:{n:'竞赛扳机',d:'射速 +25%'}
  }},
  1:{n:'霰弹枪',cost:[0,80,170,280,420],dmg:22,cd:.6,mag:6,rel:1.5,mods:{
    choke:{n:'收束枪管',d:'弹丸集中，射程 +25%'},
    dragon:{n:'龙息弹',d:'命中点燃敌人，持续灼烧'},
    dual:{n:'双管改装',d:'每次射击弹丸 5 → 7'},
    pump:{n:'快泵',d:'射速 +30%'}
  }},
  2:{n:'冲锋枪',cost:[0,70,150,240,380],dmg:22,cd:.07,mag:30,rel:1.1,mods:{
    laser:{n:'激光模块',d:'腰射散布 -60%'},
    mag:{n:'扩容弹匣',d:'弹匣容量 +40%'},
    hv:{n:'高速弹',d:'伤害 +15%，弹道更快'},
    drum:{n:'弹鼓',d:'弹匣容量 +80%，换弹稍慢'}
  }},
  3:{n:'刀',cost:[0,50,110,190,300],dmg:1,cd:0,mag:99,rel:0,mods:{
    shock:{n:'电击刀柄',d:'命中使敌人麻痹 1.2 秒'},
    long:{n:'长刃',d:'近战范围 +35%'},
    bleed:{n:'放血槽',d:'伤害 +15% 并附加流血'},
    combo:{n:'快斩',d:'连击冷却 -30%'}
  }}
};
const WNAMES=['手枪','霰弹枪','冲锋枪','刀','突击步枪','狙击枪','轻机枪'];
function WLV(wp){const a=SV.d.wlv||(SV.d.wlv={});return clamp(a[wp]||1,1,5)}
function WMODS(wp){const a=SV.d.wmods||(SV.d.wmods={});return a[wp]||(a[wp]=[])}
function WSLOTS(lv){return lv>=5?3:2}
function WUPCOST(wp){const lv=WLV(wp);return lv>=5?0:WDEF[wp].cost[lv]}
function addParts(n){SV.d.parts=Math.max(0,(SV.d.parts||0)+n);if((SV.d.parts||0)>=5000)ach('millionaire')}
/* 按等级 + 已装配改装计算实际属性 */
function WSTAT(wp){
  const d=WDEF[wp],lv=WLV(wp),mods=WMODS(wp),has=k=>mods.indexOf(k)>=0;
  const lvK=1+.14*(lv-1);
  const st={name:d.n,lv,mods,spread:1,pierce:0,pellets:5,range:1,burn:0,shock:false,bleed:false,meleeR:1,kcd:1};
  if(wp===0){
    st.dmg=d.dmg*lvK;st.mag=d.mag+(lv-1)*2;st.cd=d.cd*(1-.04*(lv-1));st.rel=d.rel*(1-.05*(lv-1));
    if(has('sup'))st.dmg*=.95;
    if(has('mag'))st.mag=Math.round(st.mag*1.5);
    if(has('ap'))st.pierce=1;
    if(has('trig'))st.cd*=.75;
  }else if(wp===1){
    st.dmg=d.dmg*lvK;st.mag=d.mag+(lv-1);st.cd=d.cd*(1-.04*(lv-1));st.rel=d.rel*(1-.05*(lv-1));
    if(has('choke')){st.spread=.45;st.range=1.25}
    if(has('dragon'))st.burn=1;
    if(has('dual'))st.pellets=7;
    if(has('pump'))st.cd*=.7;
  }else if(wp===2){
    st.dmg=d.dmg*lvK;st.mag=d.mag+(lv-1)*4;st.cd=d.cd*(1-.05*(lv-1));st.rel=d.rel*(1-.05*(lv-1));
    if(has('laser'))st.spread=.4;
    if(has('mag'))st.mag=Math.round(st.mag*1.4);
    if(has('hv'))st.dmg*=1.15;
    if(has('drum')){st.mag=Math.round(st.mag*1.8);st.rel*=1.15}
  }else{
    st.dmg=lvK;st.cd=0;st.mag=99;st.rel=0;
    if(has('shock'))st.shock=true;
    if(has('long'))st.meleeR*=1.35;
    if(has('bleed')){st.bleed=true;st.dmg*=1.15}
    if(has('combo'))st.kcd=.7;
  }
  return st;
}
function WUPGRADE(wp){
  const lv=WLV(wp);if(lv>=5)return 'max';
  const cost=WUPCOST(wp);
  if((SV.d.parts||0)<cost)return 'poor';
  SV.d.parts-=cost;
  const a=SV.d.wlv||(SV.d.wlv={});a[wp]=lv+1;SV.save();
  if(lv+1>=5&&typeof ach==='function')ach('gunsmith');
  // 全副武装：七栏武器全部 Lv3 以上
  const allW=[0,1,2,3,4,5,6].every(i=>(a[i]||1)>=3);
  if(allW)ach('fullarmory');
  return 'ok';
}
function WTOGGLE(wp,k){
  if(!WDEF[wp]||!WDEF[wp].mods[k])return 'no';
  const mods=WMODS(wp),i=mods.indexOf(k);
  if(i>=0){mods.splice(i,1);SV.save();return 'off'}
  if(mods.length>=WSLOTS(WLV(wp)))return 'full';
  mods.push(k);SV.save();return 'on';
}

/* ---------- 角色 ---------- */
const CH={
  jiaxuan:{id:'jiaxuan',name:'范家轩',c:'#4aa3ff',c2:'#2b6cb8',desc:'金盆洗手九年的劫案老手，圣洛道上公认的狠角色',
    // 外观：体型/肤色/发型/脸型/服装/特征 —— 让三人不只是换色
    look:{build:'lean',skin:'#d9a878',
      hair:{style:'slick',color:'#1a1612'},
      face:'sharp',brow:'#2a2018',
      outfit:'jacket',outfitC:'#2c3e50',outfitC2:'#1c2833',shirt:'#3a6ea5',pants:'#242831',shoe:'#15171c',
      feature:'headband',featureC:'#c03030'}},
  jiakai:{id:'jiakai',name:'杨嘉凯',c:'#ffb347',c2:'#c47a1e',desc:'九年前「死」过一次的暴脾气搭档，命硬得像蟑螂',
    look:{build:'stocky',skin:'#c88a5e',
      hair:{style:'buzz',color:'#14110d'},
      face:'square',brow:'#1c1610',
      outfit:'vest',outfitC:'#4a3a28',outfitC2:'#2f2418',shirt:'#7a4a22',pants:'#3a2f1f',shoe:'#181410',
      feature:'stubble',featureC:'#5a4030'}},
  xinbo:{id:'xinbo',name:'刘鑫博',c:'#7fe08a',c2:'#3e9e52',desc:'街头混出头的愣头青，就缺一个翻身的机会',
    look:{build:'slim',skin:'#e6bd92',
      hair:{style:'messy',color:'#1e1b16'},
      face:'soft',brow:'#241d14',
      outfit:'hoodie',outfitC:'#3d6b4a',outfitC2:'#2a4a35',shirt:'#5a9e6a',pants:'#2c3340',shoe:'#f0f0f0',
      feature:'cap',featureC:'#2a2a2a'}}
};

/* ---------- 音频 ---------- */
const AU={
  mus:null,curSrc:'',_want:null,
  // 结局曲：用户放入 音乐/ 的文件
  path:{beauty:'./音乐/beauty.mp3',g2b:'./音乐/坏结局.mp3'},
  /* 外部曲库：把同名 mp3 放进 音乐/ 目录即可替换该场景配乐（每类多首，随机轮换） */
  pools:{
    combat:['./音乐/战斗.mp3','./音乐/战斗 (2).mp3'],
    chase:['./音乐/追逐.mp3'],
    race:['./音乐/赛车.mp3'],
    stealth:['./音乐/潜行.mp3'],
    finale:[],
    menu:['./音乐/大厅.mp3'],
    ending:['./音乐/尾声.mp3']
  },
  alias:{lobby:'menu',boss:'combat',load:'menu',final:'finale',endmus:'ending',beauty:'beauty',g2b:'g2b'},
  music(key,loop=true,vol=.7){
    const k=this.alias[key]||key;
    this._want={key:k,loop,vol};
    if(!SV.d.settings.music){this.stopMusic();return}
    // 已有同一首在放：只调音量，不重头开始
    if(this.mus&&this.curSrc===k){this.mus.loop=loop;this.mus.volume=vol;if(this.mus.paused)this.mus.play().catch(()=>{});return}
    if(this.proc&&this.proc.mood===k){
      if(this.proc.master){const c=this.ctx();try{this.proc.master.gain.linearRampToValueAtTime(vol,c.currentTime+.4)}catch(e){}}
      return;
    }
    if(k==='beauty'||k==='g2b'){this.playFile(this.path[k],k,loop,vol);return}
    // 换场景：先停掉上一首外部曲目
    if(this.mus){try{this.mus.pause()}catch(e){};this.mus=null;this.curSrc=''}
    this.procMusic(k,Math.min(.9,vol*.9));
    const pool=(this.pools[k]||[]).slice();
    if(!pool.length)return;
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=pool[i];pool[i]=pool[j];pool[j]=t}
    this.tryPool(pool,k,loop,vol);
  },
  playFile(src,key,loop,vol){
    if(this.mus&&this.curSrc===key){this.mus.loop=loop;this.mus.volume=vol;if(this.mus.paused)this.mus.play().catch(()=>{});return}
    this.stopMusic();
    const a=new Audio(src);a.loop=loop;a.volume=vol;a.preload='auto';this.curSrc=key;
    a.addEventListener('error',()=>{if(this.curSrc===key){this.mus=null;this.curSrc='';this.procMusic(key,vol)}});
    a.play().catch(()=>{});
    this.mus=a;
  },
  tryPool(list,k,loop,vol,i=0){
    if(i>=list.length)return;
    const a=new Audio(list[i]);a.loop=loop;a.volume=0;a.preload='auto';
    let done=false;
    const next=()=>{if(done)return;done=true;try{a.pause()}catch(e){};this.tryPool(list,k,loop,vol,i+1)};
    a.addEventListener('error',next);
    a.addEventListener('canplay',()=>{
      if(done)return;
      if(this._want&&this._want.key!==k){done=true;return}
      done=true;this.stopProc();
      this.mus=a;this.curSrc=k;
      a.play().then(()=>{
        const t0=performance.now();
        const fade=()=>{const t=(performance.now()-t0)/700;if(this.mus!==a)return;
          a.volume=vol*Math.min(1,t);if(t<1)requestAnimationFrame(fade)};
        fade();
      }).catch(next);
    },{once:true});
    a.load();
  },
  /* ---------- 程序化配乐：分场景、多段式、带鼓组与低音 ---------- */
  proc:{mood:null,master:null,int:null},
  MOODS:{
    menu:   {bpm:86, root:57,scale:[0,2,4,5,7,9,11],kick:'x.......x.......',snare:'....x.......x...',hat:'..x...x...x...x.',bass:'x.......x.......',pad:1,lead:.3,wave:'triangle'},
    combat: {bpm:152,root:45,scale:[0,3,5,6,7,10],   kick:'x..x..x...x.x...',snare:'....x.......x..x',hat:'x.x.x.x.x.x.x.x.',bass:'x.x.x.x.x.x.x.x.',pad:0,lead:.55,wave:'square'},
    chase:  {bpm:170,root:43,scale:[0,1,3,5,6,8,10], kick:'x...x...x...x...',snare:'..x...x...x...x.',hat:'xxxxxxxxxxxxxxxx',bass:'x.xxxx.xxxx.xxxx',pad:0,lead:.45,wave:'sawtooth'},
    stealth:{bpm:98, root:41,scale:[0,1,5,6,8],      kick:'x...........x...',snare:'............x...',hat:'....x.......x...',bass:'x.......x.......',pad:1,lead:.18,wave:'sine'},
    race:   {bpm:160,root:48,scale:[0,3,5,7,10],     kick:'x...x...x...x...',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',bass:'x.x.x.x.x.x.x.x.',pad:0,lead:.5,wave:'sawtooth'},
    finale: {bpm:118,root:44,scale:[0,2,3,5,7,8,10], kick:'x.......x...x...',snare:'....x.......x...',hat:'..x...x...x...x.',bass:'x...x...x...x...',pad:1,lead:.4,wave:'triangle'},
    ending: {bpm:74, root:53,scale:[0,2,4,7,9],      kick:'x...............',snare:'',hat:'....x.......x...',bass:'x.......x.......',pad:1,lead:.3,wave:'sine'}
  },
  procMusic(mood,vol=.55){
    this.stopProc();
    if(!SV.d.settings.music)return;
    const c=this.ctx();if(!c)return;
    const M=this.MOODS[mood]||this.MOODS.menu;
    // 同一场景 3 种变调/编曲，避免一关到底只有一首
    const variant=irand(0,2);
    const root=M.root+(variant===1?2:variant===2?-3:0);
    const master=c.createGain();master.gain.value=0;
    const comp=c.createDynamicsCompressor?c.createDynamicsCompressor():null;
    if(comp){master.connect(comp);comp.connect(c.destination)}else master.connect(c.destination);
    const nb=this._noiseBuffer(c,1.2);
    const note=n=>440*Math.pow(2,(root+n-69)/12);
    const osc=(type,f,t,dur,v,lp)=>{
      const o=c.createOscillator(),g=c.createGain();
      o.type=type;o.frequency.setValueAtTime(f,t);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);
      g.gain.exponentialRampToValueAtTime(.0008,t+dur);
      if(lp){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);fl.connect(g)}else o.connect(g);
      g.connect(master);o.start(t);o.stop(t+dur+.03);
    };
    const nz=(t,dur,v,hp,lp)=>{
      const b=this._noiseBuffer(c,dur);
      const s=c.createBufferSource();s.buffer=b;
      const g=c.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
      const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;
      let tail=f;
      if(lp){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=lp;f.connect(f2);tail=f2}
      s.connect(f);tail.connect(g);g.connect(master);s.start(t);
    };
    const kick=t=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';
      o.frequency.setValueAtTime(155,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);
      g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+.2)};
    const snare=t=>{nz(t,.13,.2,1500,7000);const o=c.createOscillator(),g=c.createGain();
      o.type='triangle';o.frequency.setValueAtTime(190,t);
      g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+.12)};
    const hat=t=>nz(t,.035,.09,7000,14000);
    const stepDur=60/M.bpm/4;
    let step=0,nextT=c.currentTime+.12;
    const tick=(t,st)=>{
      const i=st%16;
      if(M.kick[i]==='x')kick(t);
      if(M.snare&&M.snare[i]==='x')snare(t);
      if(M.hat[i]==='x')hat(t);
      if(M.bass[i]==='x'){
        const n=M.scale[(st>>2)%M.scale.length];
        osc('sawtooth',note(n-12),t,stepDur*.95,.14,480);
      }
      if(M.pad&&i%8===0){
        [0,3,7].forEach((iv,k)=>osc(k===1?'sine':'triangle',note(M.scale[0]+iv),t,stepDur*7.4,.03,900+k*120));
      }
      if(M.lead&&i%2===0&&Math.random()<M.lead){
        const n=M.scale[Math.floor(Math.random()*M.scale.length)]+12*(Math.random()<.35?1:0);
        osc(M.wave,note(n),t,stepDur*1.7,.05,3400);
      }
      // 每 4 小节一次紧张 riser
      if(i===0&&st%64===0){
        const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();
        o.type='sawtooth';o.frequency.setValueAtTime(110,t);
        o.frequency.linearRampToValueAtTime(880,t+stepDur*30);
        fl.type='bandpass';fl.frequency.value=820;fl.Q.value=1.4;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+stepDur*12);
        g.gain.linearRampToValueAtTime(0,t+stepDur*30);
        o.connect(fl);fl.connect(g);g.connect(master);o.start(t);o.stop(t+stepDur*32);
      }
    };
    const sched=()=>{
      if(this.proc.mood!==mood)return;
      while(nextT<c.currentTime+.6){tick(nextT,step);nextT+=stepDur;step++}
    };
    sched();
    const int=setInterval(sched,150);
    master.gain.linearRampToValueAtTime(vol,c.currentTime+1.5);
    this.proc={mood,master,int};
  },
  stopProc(){
    const p=this.proc;
    if(p&&p.int)clearInterval(p.int);
    if(p&&p.master){
      const c=this.ctx();
      if(c){try{
        p.master.gain.cancelScheduledValues(c.currentTime);
        p.master.gain.setValueAtTime(p.master.gain.value,c.currentTime);
        p.master.gain.linearRampToValueAtTime(0,c.currentTime+.35);
      }catch(e){}}
      setTimeout(()=>{try{p.master.disconnect()}catch(e){}},480);
    }
    this.proc={mood:null,master:null,int:null};
  },
  // 浏览器手势解锁后重试播放
  unlock(){
    const c=this.ctx();
    if(c&&c.state==='suspended')c.resume();
    if(this._want&&(!this.mus||this.mus.paused))this.music(this._want.key,this._want.loop,this._want.vol);
  },
  stopMusic(){this.stopProc();if(this.mus){try{this.mus.pause()}catch(e){}this.mus=null;this.curSrc=''}},
  fadeMusic(sec=1){
    const m=this.mus;if(m){
      const st=performance.now(),v0=m.volume;
      const f=()=>{
        if(this.mus!==m)return;
        const t=(performance.now()-st)/(sec*1000);
        if(t>=1){try{m.pause()}catch(e){}if(this.mus===m){this.mus=null;this.curSrc=''}return}
        m.volume=v0*(1-t);requestAnimationFrame(f)
      };
      f();
    }
    if(this.proc&&this.proc.master){const c=this.ctx();
      const st=performance.now(),v0=this.proc.master.gain.value;
      const f=()=>{const t=(performance.now()-st)/(sec*1000);
        if(t>=1){this.stopProc();return}
        if(!this.proc.master)return;
        this.proc.master.gain.setValueAtTime(v0*(1-t),c.currentTime);requestAnimationFrame(f)};
      f();
    }
  },
  actx:null,
  ctx(){if(!this.actx){try{this.actx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}return this.actx},
  beep(f=440,dur=.08,type='square',vol=.12){
    if(!SV.d.settings.sfx)return;
    const c=this.ctx();if(!c)return;
    const o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);
    o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+dur);
  },
  noise(dur=.1,vol=.2,hp=800){
    if(!SV.d.settings.sfx)return;
    const c=this.ctx();if(!c)return;
    const b=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const s=c.createBufferSource();s.buffer=b;
    const g=c.createGain();g.gain.value=vol;
    const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;
    s.connect(f);f.connect(g);g.connect(c.destination);s.start();
  },
  _nb:null,
  _noiseBuffer(c,dur=1.2){
    const len=Math.max(1,Math.floor(c.sampleRate*dur));
    const b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    return b;
  },
  thump(f0=120,f1=45,dur=.14,vol=.3){
    if(!SV.d.settings.sfx)return;
    const c=this.ctx();if(!c)return;
    const o=c.createOscillator(),g=c.createGain();
    o.type='sine';o.frequency.setValueAtTime(f0,c.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),c.currentTime+dur);
    g.gain.setValueAtTime(vol,c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);
    o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+dur+.02);
  },
  noise(dur=.1,vol=.2,hp=800,lp=0){
    if(!SV.d.settings.sfx)return;
    const c=this.ctx();if(!c)return;
    const b=this._noiseBuffer(c,dur);
    const s=c.createBufferSource();s.buffer=b;
    const g=c.createGain();g.gain.setValueAtTime(vol,c.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);
    const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;
    let tail=f;
    if(lp){const f2=c.createBiquadFilter();f2.type='lowpass';f2.frequency.value=lp;f.connect(f2);tail=f2}
    s.connect(f);tail.connect(g);g.connect(c.destination);s.start();
  },
  /* ---------- 枪械 / 打击：低频冲击 + 中频爆裂 + 高频尖啸 ---------- */
  shot(){this.noise(.09,.4,240,3400);this.thump(210,55,.16,.34);this.beep(2400,.02,'square',.04)},
  eshot(){this.noise(.07,.2,420,2600);this.thump(165,60,.1,.13)},
  shotgun(){this.noise(.26,.5,150,2800);this.thump(150,40,.24,.42)},
  smg(){this.noise(.055,.28,650,3800);this.thump(180,60,.07,.16)},
  hit(){this.thump(145,60,.09,.26);this.noise(.05,.14,320,1800)},
  punch(){this.thump(112,50,.12,.34);this.noise(.08,.2,180,900)},
  kick(){this.thump(96,40,.17,.4);this.noise(.11,.22,150,700)},
  whoosh(){this.noise(.14,.1,700,4200)},
  swing(){this.noise(.16,.14,1200,6200);this.beep(1600,.05,'sine',.03)},
  slide(){this.noise(.3,.12,180,1300)},
  jump(){this.noise(.06,.07,900,4200);this.beep(440,.06,'sine',.05)},
  land(){this.noise(.1,.18,150,900);this.thump(82,40,.1,.2)},
  roll(){this.noise(.19,.14,250,1400)},
  reload(){
    if(!SV.d.settings.sfx)return;
    [0,95,200,320].forEach((d,i)=>setTimeout(()=>{
      this.noise(.035,.16,1800,9000);
      this.beep(680+i*240,.02,'square',.05)},d));
  },
  empty(){this.noise(.04,.13,1200,5200);this.beep(120,.04,'square',.06)},
  explosion(){this.noise(.55,.55,60,1900);this.thump(92,28,.5,.5);
    setTimeout(()=>this.noise(.32,.24,120,900),80)},
  alert(){this.beep(940,.08,'square',.09);setTimeout(()=>this.beep(710,.1,'square',.08),115)},
  passby(){this.noise(.12,.06,2400,9000)},
  shieldHit(){this.noise(.08,.2,900,5200);this.thump(230,120,.08,.14)},
  ui(){this.beep(620,.03,'sine',.05)},
  uiSelect(){this.beep(880,.04,'triangle',.07);setTimeout(()=>this.beep(1180,.05,'triangle',.05),45)},
  uiBack(){this.beep(420,.05,'triangle',.06)},
  coin(){this.beep(1320,.05,'triangle',.09);setTimeout(()=>this.beep(1760,.06,'triangle',.07),55)},
  footstep(){this.noise(.03,.05,200,750)},
  door(){this.noise(.25,.12,120,900);this.thump(120,50,.2,.15)},
  carStart(){this.thump(70,40,.3,.2);this.noise(.45,.14,90,700)},
  horn(){this.beep(392,.22,'square',.045);this.beep(311,.22,'square',.04)},
  heart(){this.thump(58,40,.18,.4);setTimeout(()=>this.thump(52,34,.2,.32),230)},
  pick(){this.beep(1100,.05,'triangle',.1);setTimeout(()=>this.beep(1660,.07,'triangle',.07),60)},
  ok(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.beep(f,.13,'triangle',.1),i*85))},
  fail(){[330,247,165].forEach((f,i)=>setTimeout(()=>this.beep(f,.18,'sawtooth',.1),i*110))}
};

/* ---------- 输入 ---------- */
const IN={keys:{},mx:0,my:0,mdown:false,mclick:false,rdown:false,wheel:0,
  bindHints:['KeyE','KeyQ','KeyF','KeyG','KeyK','KeyR','KeyP','Space','Enter','Escape'],
  init(){
    addEventListener('keydown',e=>{
      this.keys[e.code]=true;
      if(['ArrowUp','ArrowDown','Space','Tab'].includes(e.code))e.preventDefault();
      // 过滤按住不放的系统重复触发：避免跳跃/换弹/交互被连续刷爆
      if(!e.repeat&&G.onKey)G.onKey(e.code);
      if(!e.repeat&&G.mode&&G.mode.onKey)G.mode.onKey(e.code);
    });
    addEventListener('keyup',e=>{this.keys[e.code]=false});
    // 失焦/切标签页时清空按键，避免“松手了人还在跑”
    const clear=()=>{this.keys={};this.mdown=false;this.rdown=false};
    addEventListener('blur',clear);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
    // 任意手势解锁音频（修复主页音乐不播放）
    const unlock=()=>AU.unlock();
    addEventListener('pointerdown',unlock);
    addEventListener('keydown',unlock);
    addEventListener('touchstart',unlock,{passive:true});
    addEventListener('mousemove',e=>{this.mx=e.clientX;this.my=e.clientY});
    // 只有点在画布/空白处才算游戏开火，点 DOM 面板不会误射
    const onCanvas=t=>!t||t===cv||t.id==='ui';
    addEventListener('mousedown',e=>{if(e.button===2){this.rdown=true;return}
      if(!onCanvas(e.target))return;
      this.mdown=true;this.mclick=true});
    addEventListener('mouseup',e=>{if(e.button===2){this.rdown=false;return}this.mdown=false});
    addEventListener('wheel',e=>{this.wheel+=Math.sign(e.deltaY)}, {passive:true});
    addEventListener('contextmenu',e=>e.preventDefault());
  },
  axis(){if(G.modal)return{x:0,y:0};let x=0,y=0;
    if(this.keys.KeyA||this.keys.ArrowLeft)x-=1;if(this.keys.KeyD||this.keys.ArrowRight)x+=1;
    if(this.keys.KeyW||this.keys.ArrowUp)y-=1;if(this.keys.KeyS||this.keys.ArrowDown)y+=1;
    if(x&&y){x*=.707;y*=.707}return{x,y}}
};

/* ---------- 全局状态 ---------- */
const G={state:'boot',mode:null,time:0,dt:0,slow:1,modal:false,cam:{x:0,y:0,zoom:1},shake:0,onKey:null,chapter:0,
  setShake(v){this.shake=Math.max(this.shake,v)}};
const cv=document.getElementById('cv');let ctx=cv.getContext('2d');
/* 临时切换绘制上下文（用于 UI 里的角色预览小画布） */
function withCtx(c,fn){const o=ctx;ctx=c;try{return fn()}finally{ctx=o}}
function resize(){cv.width=innerWidth;cv.height=innerHeight}
addEventListener('resize',resize);resize();

/* ---------- 对话 ---------- */
const DLG={
  box:null,box2:null,timer:null,
  ensure(side){
    if(side===2){if(!this.box2){this.box2=el('<div id="dlg2"></div>');$('#ui').appendChild(this.box2)}return this.box2}
    if(!this.box){this.box=el('<div id="dlg"></div>');$('#ui').appendChild(this.box)}return this.box},
  say(who,text,opts={}){
    const side=opts.side||1;
    const b=this.ensure(side);
    const col=opts.color||(CH[who]?CH[who].c:'#d8c478');
    const nm=opts.name||(CH[who]?CH[who].name:who);
    const chip=nm?`<div class="who" style="background:${col}">${esc(nm)}</div>`:'';
    b.innerHTML=`${chip}<div class="txt">${esc(text)}</div>${opts.hint?`<div class="hint">${esc(opts.hint)}</div>`:''}`;
    b.style.display='block';
    clearTimeout(this['t'+side]);
    // dur 兼容两种写法：>=50 视为毫秒，<50 视为秒（过场脚本用秒）
    const raw=+opts.dur||0;
    const dur=raw>0?(raw<50?raw*1000:raw):Math.max(2600,text.length*130);
    if(!opts.stay)this['t'+side]=setTimeout(()=>{b.style.display='none'},dur);
    return dur},
  hide(side=1){const b=side===2?this.box2:this.box;if(b)b.style.display='none'},
  hideAll(){this.hide(1);this.hide(2)},
  shown(){return (this.box&&this.box.style.display==='block')||(this.box2&&this.box2.style.display==='block')}
};

/* ---------- 任务横幅 ---------- */
const BANNER={
  div:null,
  show(no,name,obj,cb){
    this.hide(true);
    this.div=el(`<div id="banner"><div class="b-in"><div class="b-no">${esc(no)}</div><div class="b-nm">${esc(name)}</div><div class="b-obj">${esc(obj)}</div></div></div>`);
    $('#ui').appendChild(this.div);AU.ok();
    setTimeout(()=>{if(this.div)this.div.classList.add('out')},2600);
    setTimeout(()=>{this.hide();WIPE.play(()=>cb&&cb(),'iris')},3200);
  },
  hide(now){if(this.div){this.div.remove();this.div=null}}
};
/* ---------- 阶段横幅：第一阶段 · 阶段名（任务内阶段切换） ---------- */
const PHASE={
  div:null,
  show(no,name,cb){
    this.hide(true);
    const cn=['零','一','二','三','四','五','六','七','八','九','十'][no]||no;
    this.div=el(`<div id="phase"><div class="ph-bar"></div><div class="ph-text">
      <div class="ph-no">第 ${cn} 阶 段</div>
      <div class="ph-nm">${esc(name||'')}</div></div></div>`);
    $('#ui').appendChild(this.div);AU.uiSelect();
    setTimeout(()=>{if(this.div)this.div.classList.add('out')},2200);
    setTimeout(()=>{this.hide();cb&&cb()},2800);
  },
  hide(now){if(this.div){this.div.remove();this.div=null}}
};
/* ---------- 任务结算：成功=蓝色流光全屏 / 失败=红色流光全屏 + 一层按钮 ---------- */
function missionEnd(ok,cb,fail){
  if(ok){
    const d=el(`<div id="mend" class="ok"><div class="m-flow"></div>
      <div class="m-box">
        <div class="m-t">任 务 成 功</div>
        <div class="m-en">MISSION PASSED</div>
        <div class="m-sub">下一段故事，已经在路上。</div>
      </div></div>`);
    $('#ui').appendChild(d);AU.ok();
    setTimeout(()=>{d.remove();WIPE.play(()=>cb&&cb(),'iris')},2200);
    return;
  }
  // 失败：红色流光全屏 + 一层操作按钮（含检查点续玩），不再有第二个弹窗
  AU.fail();redFlash();HUD.hide();DLG.hideAll();
  const hasCp=!!(fail&&fail.hasCp);
  const d=el(`<div id="mend" class="fail"><div class="m-flow"></div>
    <div class="m-box">
      <div class="m-t">任 务 失 败</div>
      <div class="m-en">MISSION FAILED</div>
      <div class="m-sub">${hasCp?'可从检查点继续，不必重打前面的战斗':'再试一次，或先回街头整备'}</div>
      <div class="m-btns">
        <div class="btn" data-a="retry">${hasCp?'从检查点继续':'重新开始'} <span style="opacity:.45">R</span></div>
        <div class="btn ghost" data-a="menu">返回菜单 <span style="opacity:.45">Esc</span></div>
        <div class="btn ghost" data-a="roam">${G.lastCaught?'在警局门口醒来':'在医院门口醒来'} <span style="opacity:.45">H</span></div>
      </div>
    </div></div>`);
  $('#ui').appendChild(d);
  G.modal=true;
  let closed=false;
  const close=act=>{
    if(closed)return;closed=true;
    removeEventListener('keydown',onKey);
    G.modal=false;d.remove();
    const fn=fail&&fail[act];
    WIPE.play(()=>{fn&&fn()},'iris');
  };
  d.querySelector('[data-a=retry]').onclick=()=>{AU.uiSelect();close('retry')};
  d.querySelector('[data-a=menu]').onclick=()=>{AU.uiBack();close('menu')};
  d.querySelector('[data-a=roam]').onclick=()=>{AU.uiSelect();close('roam')};
  const onKey=e=>{
    const c=e.code;
    if(c==='KeyR'||c==='Enter'||c==='Space'){e.preventDefault();close('retry')}
    else if(c==='Escape'||c==='Backspace'){e.preventDefault();close('menu')}
    else if(c==='KeyH'){e.preventDefault();close('roam')}
  };
  addEventListener('keydown',onKey);
}
function redFlash(){const f=$('#redflash')||(()=>{const d=el('<div id="redflash"></div>');$('#ui').appendChild(d);return d})();f.style.opacity=1;setTimeout(()=>f.style.opacity=0,900)}
/* ---------- 全场转场：黑场圆圈收束（章节 / 任务结算） ---------- */
const WIPE={
  busy:false,
  play(cb,style){
    if(this.busy){cb&&cb();return}
    this.busy=true;
    const d=el(`<div id="wipe" class="${style||'iris'}"></div>`);
    $('#ui').appendChild(d);
    requestAnimationFrame(()=>d.classList.add('on'));
    setTimeout(()=>{
      cb&&cb();
      d.classList.remove('on');d.classList.add('out');
      setTimeout(()=>{d.remove();this.busy=false},460);
    },420);
  }
};
/* ---------- 从黑场淡入：进入结局 / 字幕前的过渡，避免硬切 ---------- */
function fadeFromBlack(ms=1000){
  const old=$('#fadein');if(old)old.remove();
  const d=el('<div id="fadein"></div>');
  d.style.cssText=`position:absolute;inset:0;background:#000;z-index:60;pointer-events:none;opacity:1;transition:opacity ${ms}ms ease`;
  $('#ui').appendChild(d);
  requestAnimationFrame(()=>{d.style.opacity='0'});
  setTimeout(()=>{d.remove()},ms+120);
}

/* ---------- HUD ---------- */
const HUD={
  root:null,
  show(opts={}){
    this.hide();
    this.root=el(`<div id="hud">${opts.money?`<div class="money">💰 $${opts.money}</div>`:''}${opts.obj?`<div class="obj">${opts.obj}</div>`:''}${opts.hp?`<div class="hpwrap"><div class="hpbar"><i style="width:100%"></i></div><div class="hplab">生命值</div></div>`:''}${opts.ammo?`<div class="ammo"><div class="n">∞</div><div class="w">街头货</div></div>`:''}${opts.kill?`<div class="kill">击毙 <b>0</b> / ${opts.kill}</div>`:''}<div class="crosshair" style="display:${opts.cross?'block':'none'}"></div></div>`);
    $('#ui').appendChild(this.root);
    if(opts.cross)document.body.style.cursor='none';
    this._hpv=null;this._killn=null;
    this.track();
  },
  money(n){if(this.root){const m=this.root.querySelector('.money');if(m)m.textContent='💰 $'+n}},
  track(){if(!this.root)return;const c=this.root.querySelector('.crosshair');if(c){c.style.left=IN.mx+'px';c.style.top=IN.my+'px';requestAnimationFrame(()=>this.track())}},
  hp(v){if(this.root){const i=this.root.querySelector('.hpbar i');if(i){const prev=this._hpv;i.style.width=clamp(v,0,100)+'%';i.style.background=v<30?'linear-gradient(90deg,#ff4747,#ff8a5c)':'linear-gradient(90deg,#7fe08a,#b8e986)';if(prev!=null&&Math.abs(v-prev)>.5){const w=i.parentElement;w.classList.remove('pulse');void w.offsetWidth;w.classList.add('pulse')}this._hpv=v}}},
  kill(n,m){if(this.root){const k=this.root.querySelector('.kill');if(k){const prev=this._killn;k.innerHTML=`击毙 <b>${n}</b> / ${m}`;if(prev!=null&&n>prev){k.classList.remove('flash');void k.offsetWidth;k.classList.add('flash')}this._killn=n}}},
  obj(t){if(this.root){const o=this.root.querySelector('.obj');if(o)o.innerHTML=t}},
  /* 右上角常驻按键说明：按玩法切换 */
  keys(title,rows){
    if(!this._kh){this._kh=el('<div id="keyhint"></div>');$('#ui').appendChild(this._kh)}
    this._kh.innerHTML=`<div class="kh-t">${title}</div>${rows.map(r=>`<div class="kh-r"><b>${r[0]}</b><span>${r[1]}</span></div>`).join('')}`;
  },
  hideKeys(){if(this._kh){this._kh.remove();this._kh=null}},
  /* 漫游时钟：显示游戏内时间 + 昼夜 */
  clock(time){
    if(!this._clk){this._clk=el('<div id="clk"></div>');$('#ui').appendChild(this._clk)}
    const h=Math.floor(time),m=Math.floor((time-h)*60);
    const night=time<6.5||time>19.5;
    const period=time<6?'凌晨':time<11?'上午':time<13?'中午':time<18?'下午':'夜晚';
    this._clk.innerHTML=`<div class="clk-i">${night?'🌙':'☀'}</div><div class="clk-t">${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}</div><div class="clk-p">${period}</div>`;
  },
  hideClock(){if(this._clk){this._clk.remove();this._clk=null}},
  /* 追兵压力条 */
  heat(n,h){
    if(!this.root)return;
    if(!this._ht){this._ht=el('<div class="heat"><div class="h-l">追兵 <b>0</b></div><div class="h-b"><i></i></div></div>');this.root.appendChild(this._ht)}
    this._ht.querySelector('.h-l b').textContent=n;
    const i=this._ht.querySelector('.h-b i');
    i.style.width=clamp(h,0,100)+'%';
    i.style.background=h>75?'linear-gradient(90deg,#ff4747,#ff8a5c)':'linear-gradient(90deg,#d8c478,#ff8a5c)';
    this._ht.style.opacity=n>0||h>3?1:.35;
  },
  prompt(t){this.clearPrompt();const p=el(`<div class="prompt" style="position:absolute;left:50%;bottom:20vh;transform:translateX(-50%);font-size:14px;letter-spacing:3px;background:rgba(0,0,0,.55);padding:8px 18px;border:1px solid var(--line)">${t}</div>`);(this.root||$('#ui')).appendChild(p);this._p=p},
  clearPrompt(){if(this._p){this._p.remove();this._p=null}},
  weapon(wp,ammo,reloading,gren){
    if(!this._w){this._w=el('<div id="wp" style="position:absolute;left:24px;bottom:84px;color:#e9e4d6;z-index:30"></div>');$('#ui').appendChild(this._w)}
    const st=typeof WSTAT==='function'?WSTAT(wp):{name:'武器',lv:1,mods:[]};
    const cur=st.name||(['手枪','霰弹枪','冲锋枪','刀','突击步枪','狙击枪','轻机枪'][wp]);
    const a=wp===3?'∞':ammo;
    const stars='★'.repeat(st.lv)+'☆'.repeat(5-st.lv);
    const sk=typeof ARMORY!=='undefined'?ARMORY.skin(wp):null;
    const gd=typeof ARMORY!=='undefined'?ARMORY.model('g'):null;
    this._w.innerHTML=`<div style="font-size:18px;font-weight:900;letter-spacing:1px">${esc(cur)} <span style="color:#d8c478">${reloading?'换弹中…':a}</span> <span style="font-size:12px;color:#8fd0ff">Lv${st.lv}</span></div>
      <div style="font-size:10px;color:${sk?sk.c:'#d8c478'};letter-spacing:1px;margin-top:1px">${sk?esc(sk.n)+' · ':''}${stars}${st.mods.length?' · '+st.mods.length+' 改装':''}</div>
      <div style="font-size:11px;opacity:.65;margin-top:2px">${gd?esc(gd.n)+' ':'手雷 '}${gren} · 1-7 切换 · R 换弹</div>`;
  },
  hideWeapon(){if(this._w){this._w.remove();this._w=null}},
  radar(s){
    if(!this.root)return;
    if(!this._rd){
      this._rd=document.createElement('canvas');
      this._rd.width=150;this._rd.height=150;
      this._rd.style.cssText='position:absolute;right:22px;bottom:26px;width:132px;height:132px;z-index:30;border:1px solid rgba(216,196,120,.45);border-radius:50%;background:rgba(6,9,12,.62);box-shadow:0 0 18px rgba(0,0,0,.6)';
      $('#ui').appendChild(this._rd);
      this._rdc=this._rd.getContext?this._rd.getContext('2d'):null;
    }
    const c=this._rdc;if(!c)return;
    const S=150,cx=75,cy=75,R=Math.max(900,(s.worldW||2200)*.4);
    c.clearRect(0,0,S,S);
    c.save();c.beginPath();c.arc(cx,cy,72,0,7);c.clip();
    c.strokeStyle='rgba(120,150,170,.16)';c.lineWidth=1;
    for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(cx+i*30,0);c.lineTo(cx+i*30,S);c.stroke()}
    const put=(x,y,col,r)=>{const dx=clamp((x-s.p.x)/R,-1,1)*66;
      const dy=clamp((y||0)-(s.p.y||0),-520,520)/520*40;
      c.fillStyle=col;c.beginPath();c.arc(cx+dx,cy+dy+12,r,0,7);c.fill()};
    (s.pk||[]).forEach(pk=>{if(!pk.taken)put(pk.x,pk.y||0,'#ffd24d',2.2)});
    (s.es||[]).forEach(e=>{if(!e.dead)put(e.x,e.y||0,e.boss?'#ff7fb1':'#ff5c4d',e.boss?3.4:2.4)});
    c.fillStyle='#8fd0ff';c.beginPath();c.moveTo(cx,cy+26);c.lineTo(cx-4,cy+35);c.lineTo(cx+4,cy+35);c.closePath();c.fill();
    c.restore();
    c.strokeStyle='rgba(216,196,120,.55)';c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,72,0,7);c.stroke();
    c.fillStyle='rgba(216,196,120,.85)';c.font='9px sans-serif';c.textAlign='center';c.fillText('圣洛雷达',cx,12);
  },
  hide(){this.hideWeapon();this.hideKeys();this.hideClock();if(this._ht){this._ht=null}if(this._rd){this._rd.remove();this._rd=null;this._rdc=null}
    if(this.root){this.root.remove();this.root=null;document.body.style.cursor=''}}
};

/* ---------- 手机 ---------- */
const PHONE={
  div:null,open:false,cb:null,tab:'contacts',
  contacts:[
    {id:'zhu',name:'朱子轩',c:'#c58bff',sub:'军师'},
    {id:'jiakai',name:'杨嘉凯',c:'#ffb347',sub:'老伙计'},
    {id:'xinbo',name:'刘鑫博',c:'#7fe08a',sub:'跟班'},
    {id:'wuji',name:'乌鸡',c:'#ff4747',sub:'黑警'},
    {id:'ren',name:'任为华',c:'#ff7fb1',sub:'黑市大姐头'}
  ],
  // 内置短信（按剧情阶段解锁式展示）
  smsList:[
    {from:'杨嘉凯',c:'#ffb347',t:'老地方见？威士忌我请，别又放我鸽子。'},
    {from:'刘鑫博',c:'#7fe08a',t:'范家轩，那笔债我催第三轮了，人家说不给。'},
    {from:'朱子轩',c:'#c58bff',t:'方案塞储物柜了，自己拿。别他妈弄丢了。'},
    {from:'乌鸡',c:'#ff4747',t:'今晚天台。别迟到，也别耍花样。'},
    {from:'任为华',c:'#ff7fb1',t:'货备好了，钱带够。少一分我剁你手指。'}
  ],
  toggle(){this.open?this.close():this.show()},
  show(mode='contacts',cb){
    this.cb=cb;this.open=true;G.modal=true;this.tab='contacts';
    if(!this.div){this.div=el('<div id="phone"></div>');$('#ui').appendChild(this.div)}
    if(mode==='ending')this.renderEnding();else this.renderContacts();
    requestAnimationFrame(()=>this.div.classList.add('on'));
    AU.beep(1200,.05,'sine',.1);
  },
  /* 顶部 tab 切换栏（类手机 OS） */
  _tabs(){
    const tabs=[['system','系统'],['contacts','通讯录'],['sms','短信'],['camera','相机'],['album','相册']];
    return `<div class="ph-tabs">${tabs.map(([k,n])=>`<div class="ph-t ${this.tab===k?'on':''}" data-tab="${k}">${n}</div>`).join('')}</div>`;
  },
  _bindTabs(){
    this.div.querySelectorAll('.ph-t').forEach(t=>t.onclick=()=>{
      this.tab=t.dataset.tab;AU.beep(900,.04);
      if(this.tab==='contacts')this.renderContacts();
      else if(this.tab==='sms')this.renderSMS();
      else if(this.tab==='camera')this.renderCamera();
      else if(this.tab==='album')this.renderAlbum();
      else this.renderSystem();
    });
  },
  /* 约见活动选项 */
  _activities(){
    return [
      {id:'drink',n:'喝一杯',ic:'🍻',d:'去酒吧坐坐'},
      {id:'drive',n:'兜风',ic:'🚗',d:'开车绕城一圈'},
      {id:'debt',n:'收债',ic:'💰',d:'帮人上门收烂账'},
      {id:'fight',n:'帮忙打架',ic:'👊',d:'有人找麻烦，叫上兄弟'},
      {id:'race',n:'飙车',ic:'🏁',d:'夜路比一场'},
      {id:'club',n:'逛夜店',ic:'🎵',d:'放松一下'}
    ];
  },
  renderContacts(){
    this.div.innerHTML=`<div class="ph-bar"><span>圣洛通</span><span>${this._clock()}</span></div>${this._tabs()}<div class="ph-title">通讯录</div><div class="ph-list">${this.contacts.map((c,i)=>`<div class="ph-item" data-i="${i}"><div class="av" style="background:${c.c}">${c.name[0]}</div><div class="pn">${c.name}</div><div class="ps">${c.sub}</div></div>`).join('')}</div><div class="ph-foot">点击拨打 · P 收起</div>`;
    this._bindTabs();
    this.div.querySelectorAll('.ph-item').forEach(it=>it.onclick=()=>{
      const c=this.contacts[+it.dataset.i];
      // 非主角（乌鸡/任为华）直接走旧逻辑
      if(c.id==='wuji'||c.id==='ren'||c.id==='zhu'||!CH[c.id]){this.close();this.cb&&this.cb(c);return}
      // 主角：弹出约见活动选择
      this._pickActivity(c);
    });
  },
  _pickActivity(c){
    AU.beep(1100,.06);
    const acts=this._activities();
    this.div.innerHTML=`<div class="ph-bar"><span>约见 ${c.name}</span><span>${this._clock()}</span></div>${this._tabs()}<div class="ph-title" style="color:${c.c}">约 ${c.name} 出来 — 选个由头</div><div class="ph-list">${acts.map((a,i)=>`<div class="ph-item" data-a="${i}" style="justify-content:flex-start"><div class="av" style="background:${c.c};width:30px;height:30px;font-size:16px">${a.ic}</div><div style="flex:1"><div class="pn">${a.n}</div><div class="ps">${a.d}</div></div></div>`).join('')}</div><div class="ph-foot">选择活动 · ← 返回</div>`;
    this._bindTabs();
    this.div.querySelectorAll('.ph-item').forEach(it=>it.onclick=()=>{
      const a=acts[+it.dataset.a];
      this.close();
      this.cb&&this.cb(c,a.id);
    });
  },
  /* 短信箱 */
  renderSMS(){
    const list=this.smsList;
    this.div.innerHTML=`<div class="ph-bar"><span>圣洛通</span><span>${this._clock()}</span></div>${this._tabs()}<div class="ph-title">短信 (${list.length})</div><div class="ph-list">${list.map(m=>`<div class="ph-sms"><div class="av" style="background:${m.c}">${m.from[0]}</div><div><div class="pn">${m.from}</div><div class="ps">${m.t}</div></div></div>`).join('')}</div><div class="ph-foot">P 收起</div>`;
    this._bindTabs();
  },
  /* 相机：预览当前画面，快门保存到相册 */
  renderCamera(){
    if(!SV.d.photos)SV.d.photos=[];
    this.div.innerHTML=`<div class="ph-bar"><span>相机</span><span>${new Date().getHours()}:${String(new Date().getMinutes()).padStart(2,'0')}</span></div>${this._tabs()}<div class="ph-title">相机 · ${SV.d.photos.length} 张</div><canvas id="phcam" width="220" height="130" style="width:100%;border-radius:6px;background:#000"></canvas><div class="ph-foot"><button id="phshot" style="padding:8px 18px;background:#ff4747;color:#fff;border:none;border-radius:20px;font-weight:700">快门</button> · P 收起</div>`;
    this._bindTabs();
    const cv=this.div.querySelector('#phcam'),cx=cv.getContext('2d');
    const src=$('canvas#cv')||document.querySelector('canvas');
    const paint=()=>{if(!this.open)return;try{cx.drawImage(src,0,0,220,130)}catch(e){}requestAnimationFrame(paint)};
    paint();
    this.div.querySelector('#phshot').onclick=()=>{
      try{
        SV.d.photos.push(cv.toDataURL('image/png'));SV.save();
        AU.pick&&AU.pick();
        this.div.querySelector('.ph-title').textContent=`相机 · ${SV.d.photos.length} 张 ✓`;
      }catch(e){AU.empty&&AU.empty()}
    };
  },
  _clock(){return new Date().getHours()+':'+String(new Date().getMinutes()).padStart(2,'0')},
  /* 系统：类手机 OS 状态栏 */
  renderSystem(){
    const vol=SV.d.vol||70,bright=SV.d.bright||80;
    const rows=[
      ['🔋 电量',`${SV.d.charge||78}%`],
      ['📶 信号','满格 · 圣洛通 5G'],
      ['🎵 音量',vol+'%'],
      ['☀️ 亮度',bright+'%'],
      ['💰 美元','$'+(SV.d.parts||0)],
      ['💾 存档',SV.d.cur!=null?'第 '+(SV.d.cur+1)+' 章':'未开始'],
      ['🎭 角色',CH[SV.d.char]?CH[SV.d.char].name:'—']
    ];
    this.div.innerHTML=`<div class="ph-bar"><span>系统</span><span>${this._clock()}</span></div>${this._tabs()}<div class="ph-title">设备状态</div><div class="ph-list">${rows.map(r=>`<div class="ph-item" style="justify-content:space-between"><div class="pn" style="font-size:13px">${r[0]}</div><div class="ps" style="text-align:right;opacity:.85">${r[1]}</div></div>`).join('')}</div><div class="ph-foot">P 收起</div>`;
    this._bindTabs();
  },
  /* 相册：相机拍过的照片 */
  renderAlbum(){
    if(!SV.d.photos)SV.d.photos=[];
    const ph=SV.d.photos;
    const grid=ph.length?ph.map(p=>`<div class="ph-thumb" style="background-image:url(${p})"></div>`).join(''):`<div style="text-align:center;opacity:.5;padding:40px 0">还没拍过照片<br>去「相机」拍一张吧</div>`;
    this.div.innerHTML=`<div class="ph-bar"><span>相册</span><span>${this._clock()}</span></div>${this._tabs()}<div class="ph-title">相册 · ${ph.length} 张</div><div class="ph-album">${grid}</div><div class="ph-foot">P 收起</div>`;
    this._bindTabs();
  },
  renderEnding(){
    const opts=[{k:'A',t:'明智之举',s:'做掉范家轩。乌鸡的安排。'},{k:'B',t:'因果循环',s:'做掉杨嘉凯。做个了断。'},{k:'C',t:'第三条路',s:'谁都不用死。去找朱子轩。'}];
    this.div.innerHTML=`<div class="ph-bar"><span>圣洛通</span><span>未知来电</span></div><div class="ph-title" style="color:var(--red)">你的选择是什么？</div><div class="ph-selwrap">${opts.map((o,i)=>`<div class="ph-opt" data-k="${o.k}">${o.k} · ${o.t}<small>${o.s}</small></div>`).join('')}</div><div class="ph-foot">↑↓ 选择 · 回车确认（一旦确认，无法回头）</div>`;
    let sel=0;const items=[...this.div.querySelectorAll('.ph-opt')];
    const paint=()=>items.forEach((it,i)=>it.classList.toggle('sel',i===sel));
    paint();
    items.forEach((it,i)=>it.onclick=()=>pick(i));
    const pick=i=>{const k=opts[i].k;this.close();G.onKey=null;this.cb&&this.cb(k)};
    G.onKey=code=>{
      const n=opts.length;
      if(code==='ArrowUp'||code==='KeyW'){sel=(sel+n-1)%n;paint();AU.beep(700,.05)}
      if(code==='ArrowDown'||code==='KeyS'){sel=(sel+1)%n;paint();AU.beep(700,.05)}
      if(code==='Digit1'||code==='Digit2'||code==='Digit3'){const i=+code.slice(-1)-1;if(i<n)pick(i)}
      if(code==='Enter'||code==='Space')pick(sel)};
  },
  close(){G.modal=false;G.onKey=null;
    if(this.div){this.div.classList.remove('on');this.open=false;setTimeout(()=>{if(this.div&&!this.open){this.div.remove();this.div=null}},400)}}
};

/* ---------- 成就 ---------- */
/* ================= 成就系统 ================= */
const ACH_CATS={
  story:{n:'剧情',ic:'',c:'#ffd24d'},
  combat:{n:'战斗',ic:'',c:'#ff6a5c'},
  roam:{n:'漫游',ic:'',c:'#8fd0ff'},
  collect:{n:'收集',ic:'',c:'#7fe08a'},
  vehicle:{n:'载具',ic:'',c:'#c9b06a'},
  special:{n:'特殊',ic:'',c:'#c58bff'}
};
const ACHS={
  /* —— 剧情 —— */
  welcome:{cat:'story',n:'欢迎来到圣洛',d:'踏上第一条不归路'},
  yogurt:{cat:'story',n:'私酒大亨',d:'把三批私酒全灌装封瓶'},
  homework:{cat:'story',n:'收债终结者',d:'替李春雷收满三笔烂账'},
  code:{cat:'story',n:'只有你们懂的暗号',d:'听懂那句九年前的浑话'},
  cube:{cat:'story',n:'物归原主',d:'拿回被扣押九年的银怀表'},
  grave:{cat:'story',n:'埋的到底是谁',d:'亲眼看清九年前那场交易'},
  enda:{cat:'story',n:'明智之举',d:'完成结局 A'},
  endb:{cat:'story',n:'因果循环',d:'完成结局 B'},
  endc:{cat:'story',n:'第三条路',d:'完成结局 C（圆满线）'},
  /* —— 战斗 —— */
  boss:{cat:'combat',n:'篮球场清道夫',d:'在篮球场上撂倒任为华'},
  defense:{cat:'combat',n:'这叫正当防卫',d:'在高速上甩掉一整车条子'},
  redmist:{cat:'combat',n:'红雾降临',d:'一单里放倒 20 个敌人'},
  headshot:{cat:'combat',n:'一枪爆头',d:'用狙击枪完成一次远距离击杀'},
  noscope:{cat:'combat',n:'盲狙大师',d:'不开镜干掉 5 个敌人'},
  /* —— 漫游 —— */
  race:{cat:'roam',n:'圣洛街头车神',d:'赢下一场夜路飙车'},
  parkour:{cat:'roam',n:'屋顶上的疯子',d:'跑完一次屋顶竞速'},
  subway:{cat:'roam',n:'地铁通勤族',d:'坐一次地铁前往下一站'},
  sleeper:{cat:'roam',n:'圣洛好市民',d:'在公寓里睡一觉到天亮'},
  millionaire:{cat:'roam',n:'富甲一方',d:'账户里攒满 $5000'},
  gambler:{cat:'roam',n:'赌圣',d:'在酒吧赌赢一把'},
  /* —— 收集 —— */
  gunsmith:{cat:'collect',n:'军火贩子',d:'把任意一把家伙升到满级 Lv5'},
  fullarmory:{cat:'collect',n:'全副武装',d:'集齐七栏武器并全部升到 Lv3'},
  grenade9:{cat:'collect',n:'手雷收藏家',d:'手雷储备达到 9 颗'},
  /* —— 载具 —— */
  carjack:{cat:'vehicle',n:'抢车达人',d:'抢 10 辆车'},
  speed:{cat:'vehicle',n:'极速狂飙',d:'驾驶时速突破 500'},
  wreck:{cat:'vehicle',n:'马路杀手',d:'撞毁 5 辆车'},
  /* —— 特殊 —— */
  allclear:{cat:'special',n:'天生杀手',d:'解锁全部主线章节'},
  allach:{cat:'special',n:'完美主义者',d:'解锁全部成就'},
  cheater:{cat:'special',n:'作弊者',d:'使用过任意一条秘籍'},
  studio:{cat:'special',n:'工作室之魂',d:'输入 JIAXUAN 解锁家轩工作室彩蛋'},
  talent:{cat:'collect',n:'天赋觉醒',d:'通过自律考试，解锁一项天赋'}
};
function ach(id){
  const a=ACHS[id];if(!a)return;                       // 先校验，无效 id 直接丢弃，不污染存档
  if(SV.d.ach[id])return;
  SV.d.ach[id]=1;SV.save();
  const t=$('#achtoast')||el('<div id="achtoast"></div>');
  if(!t.parentNode)$('#ui').appendChild(t);
  const cat=ACH_CATS[a.cat]||ACH_CATS.special;
  t.innerHTML=`<div class="a1">成就解锁 · ${cat.n}</div><div class="a2">${a.n}</div><div class="a3">${a.d}</div>`;
  requestAnimationFrame(()=>t.classList.add('on'));
  AU.pick();setTimeout(()=>t.classList.remove('on'),3600);
  // 全成就闭环：解锁到总数时自动给「完美主义者」
  if(id!=='allach'){
    const got=Object.keys(SV.d.ach).filter(k=>ACHS[k]).length;
    if(got>=Object.keys(ACHS).length)ach('allach');
  }
}
/* 成就面板：左侧展开，纯黑→透明黑渐变，左侧分类标签 */
const ACH={
  div:null,
  panel(){
    if(this.div){this.close();return}
    const cats=Object.keys(ACH_CATS);
    const total=Object.keys(ACHS).length;
    const got=Object.keys(SV.d.ach||{}).filter(k=>ACHS[k]).length;
    const div=el(`<div id="achpanel"><div class="ap-cats"></div><div class="ap-body"><div class="ap-head"></div><div class="ap-list"></div></div></div>`);
    $('#ui').appendChild(div);this.div=div;
    // 分类标签
    const catsEl=div.querySelector('.ap-cats');
    catsEl.innerHTML=cats.map((c,i)=>{
      const cc=ACH_CATS[c];
      const cnt=Object.entries(ACHS).filter(([k,v])=>v.cat===c).length;
      const gc=Object.entries(ACHS).filter(([k,v])=>v.cat===c&&SV.d.ach[k]).length;
      return `<div class="ap-cat${i===0?' on':''}" data-c="${c}"><div class="ap-cic">${cc.ic}</div><div class="ap-cn">${cc.n}</div><div class="ap-cc">${gc}/${cnt}</div></div>`;
    }).join('')+`<div class="ap-close" data-a="close">关闭 ✕</div>`;
    const head=div.querySelector('.ap-head');
    head.innerHTML=`<div class="ap-title">成就</div><div class="ap-sub">已解锁 <b style="color:#ffd24d">${got}</b> / ${total}</div>`;
    const list=div.querySelector('.ap-list');
    const render=c=>{
      const cc=ACH_CATS[c];
      const items=Object.entries(ACHS).filter(([k,v])=>v.cat===c);
      list.innerHTML=items.map(([k,v])=>{
        const unlocked=!!SV.d.ach[k];
        return `<div class="ap-item${unlocked?' got':''}"><div class="ap-ic">${unlocked?'✓':'·'}</div>
          <div class="ap-it"><div class="ap-in" style="color:${unlocked?cc.c:'#6f7885'}">${v.n}</div>
          <div class="ap-id">${v.d}</div></div>
          <div class="ap-st">${unlocked?'已解锁':'未解锁'}</div></div>`;
      }).join('');
    };
    render(cats[0]);
    catsEl.querySelectorAll('.ap-cat').forEach(el=>{
      el.onclick=()=>{catsEl.querySelectorAll('.ap-cat').forEach(x=>x.classList.remove('on'));el.classList.add('on');render(el.dataset.c)};
    });
    catsEl.querySelector('[data-a=close]').onclick=()=>this.close();
    div.onclick=e=>{if(e.target===div)this.close()};
  },
  close(){if(this.div){this.div.remove();this.div=null}}
};

/* ---------- 歌词 ---------- */
const LYRIC={
  div:null,lines:[],t0:0,idx:-1,active:false,
  start(lines){this.lines=lines;this.t0=performance.now();this.idx=-1;this.active=true;
    if(!this.div){this.div=el('<div id="lyric"><div class="l-en"></div><div class="l-cn"></div></div>');$('#ui').appendChild(this.div)}
    this.div.style.display='block';this.div.classList.remove('off');this.tick()},
  tick(){if(!this.active)return;
    const t=(performance.now()-this.t0)/1000;
    let i=this.lines.length-1;while(i>=0&&this.lines[i].t>t)i--;
    if(i!==this.idx){
      // 旧歌词淡出滑出，再切入新歌词
      this.div.classList.add('off');
      const newIdx=i;
      setTimeout(()=>{if(!this.active)return;
        const en=this.div.querySelector('.l-en'),cn=this.div.querySelector('.l-cn');
        if(newIdx<0){en.textContent='';cn.textContent=''}
        else{en.textContent=this.lines[newIdx].en||'';cn.textContent=this.lines[newIdx].cn||''}
        this.idx=newIdx;this.div.classList.remove('off')
      },300);
    }
    requestAnimationFrame(()=>this.tick())},
  stop(){this.active=false;if(this.div){this.div.classList.add('off');setTimeout(()=>{if(this.div)this.div.style.display='none'},350)}}
};

/* ---------- 字幕 ---------- */
/* ---------- 制作组名单：与其编一堆假名字，不如老实写清楚这是谁做的 ---------- */
const CREDITS_TEAM=[
  {big:'制 作 组'},
  {role:'出品 · 制作',name:'家轩工作室'},
  {role:'总策划',name:'朱子轩'},
  {role:'剧本 · 导演',name:'家轩工作室'},
  {role:'程序 · 系统',name:'家轩工作室'},
  {role:'美术 · 角色 · 场景',name:'家轩工作室'},
  {role:'关卡 · 战斗设计',name:'家轩工作室'},
  {role:'界面 · 交互',name:'家轩工作室'},
  {role:'音效 · 混音',name:'家轩工作室'},
  {role:'测试 · 调优',name:'家轩工作室'},
  {line:'一个人，一台电脑，一座圣洛。'},
  {line:'从一份空文件，写到第九年的雨夜。'},
  {big:'演 出'},
  {role:'领衔主演',name:'范家轩 · 杨嘉凯 · 刘鑫博'},
  {role:'特别出演',name:'乌鸡 · 任为华 · 老温'},
  {role:'配角',name:'陆老板 · 朱子轩 · 分局局长'},
  {big:'音 乐'},
  {role:'主题曲',name:'Green to Blue'},
  {role:'圆满线插曲',name:'Beauty and a Beat'},
  {role:'环境音 · 音效',name:'家轩工作室'}
];

/* ---------- 结尾字幕（GTA5 式：可跳过 + 多动画背景轮播 + 节奏自适应） ---------- */
const CREDITS={
  div:null,active:false,onDone:null,_bgTimer:null,_endTimer:null,total:0,
  /* 多组动画背景：每组是一个 (ctx,w,h,t) 绘制函数，字幕期间自动轮播 */
  bgScenes:{
    rainCity:(ctx,w,h,t)=>{
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#070b12');sky.addColorStop(.55,'#0d141d');sky.addColorStop(1,'#06080b');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#0a0f16';
      for(let i=0;i<14;i++){const bw=w/14,bx=i*bw,bh=h*(.08+((i*37)%5)*.03);ctx.fillRect(bx,h*.62-bh,bw+1,bh)}
      for(let i=0;i<70;i++){const bx=(i*97+t*20)%w,by=h*.46+((i*41)%(h*.15));
        ctx.fillStyle=i%4?'rgba(255,190,110,.28)':'rgba(130,190,255,.25)';ctx.fillRect(bx,by,2,2)}
      ctx.fillStyle='#0b1119';ctx.fillRect(0,h*.62,w,h*.4);
      ctx.fillStyle='rgba(255,140,180,.05)';ctx.fillRect(0,h*.62,w,h*.4);
      const sheen=ctx.createLinearGradient(0,h*.7,0,h);sheen.addColorStop(0,'rgba(255,100,130,0)');sheen.addColorStop(.5,'rgba(255,120,160,.06)');sheen.addColorStop(1,'rgba(255,100,130,0)');
      ctx.fillStyle=sheen;ctx.fillRect(0,h*.7,w,h*.3);
      ctx.strokeStyle='rgba(160,190,220,.45)';ctx.lineWidth=1.2;
      for(let i=0;i<160;i++){const x=(i*83+t*(300+i))%w,y=((i*47+t*(500+i*1.5))%h);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke()}
    },
    sunset:(ctx,w,h,t)=>{
      const sky=ctx.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#221633');sky.addColorStop(.34,'#6a2f52');sky.addColorStop(.66,'#d8734a');sky.addColorStop(.84,'#f0b06a');sky.addColorStop(1,'#17100e');
      ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
      const sunY=h*(.4+Math.sin(t*.05)*.08);
      const glow=ctx.createRadialGradient(w*.62,sunY,10,w*.62,sunY,h*.6);
      glow.addColorStop(0,'rgba(255,235,180,.9)');glow.addColorStop(.16,'rgba(255,190,110,.42)');glow.addColorStop(1,'rgba(255,140,60,0)');
      ctx.fillStyle=glow;ctx.beginPath();ctx.arc(w*.62,sunY,h*.58,0,7);ctx.fill();
      ctx.fillStyle='#ffe8b0';ctx.shadowColor='#ffb347';ctx.shadowBlur=80;
      ctx.beginPath();ctx.arc(w*.62,sunY,44,0,7);ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle='rgba(20,10,18,.5)';
      for(let i=0;i<12;i++){const bx=i*w/12,bh=h*(.05+((i*23)%4)*.025);ctx.fillRect(bx,h*.7-bh,w/12+1,bh)}
      ctx.fillStyle='rgba(20,10,18,.35)';ctx.fillRect(0,h*.7,w,h*.3);
    },
    neonStreet:(ctx,w,h,t)=>{
      ctx.fillStyle='#0c0a1a';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#1a1428';ctx.fillRect(0,h*.65,w,h*.35);
      // 霓虹招牌
      const neonCol=['#ff3b8b','#00e5ff','#b388ff','#ffea00','#76ff03'];
      for(let i=0;i<6;i++){const bx=w*(.1+i*.15),by=h*(.2+((i*7)%3)*.08);
        ctx.fillStyle=neonCol[i%neonCol.length]+'33';ctx.fillRect(bx,by,w*.06,h*.12);
        ctx.strokeStyle=neonCol[i%neonCol.length];ctx.lineWidth=2;ctx.globalAlpha=.6+Math.sin(t*2+i)*.3;
        ctx.strokeRect(bx,by,w*.06,h*.12);ctx.globalAlpha=1}
      // 地面反光
      const ref=ctx.createLinearGradient(0,h*.65,0,h);ref.addColorStop(0,'rgba(120,80,200,.15)');ref.addColorStop(1,'rgba(60,40,100,.05)');
      ctx.fillStyle=ref;ctx.fillRect(0,h*.65,w,h*.35);
      // 雨丝
      ctx.strokeStyle='rgba(180,160,220,.3)';ctx.lineWidth=1;
      for(let i=0;i<120;i++){const x=(i*71+t*400)%w,y=((i*53+t*600)%h);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y+10);ctx.stroke()}
    },
    rooftop:(ctx,w,h,t)=>{
      const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0c1830');g.addColorStop(.5,'#2a3a55');g.addColorStop(1,'#1a2538');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#f0e8c8';for(let i=0;i<60;i++){ctx.fillRect((i*137)%w,((i*91+Math.sin(t+i)*20)%(h*.5)),2,2)}
      ctx.fillStyle='#2a3038';ctx.fillRect(0,h*.75,w,h*.25);
      // 远处楼群
      for(let i=0;i<10;i++){const bx=i*w/10,bh=h*(.1+((i*31)%5)*.04);ctx.fillStyle='#1c222a';ctx.fillRect(bx,h*.75-bh,w/10+1,bh)}
      const moonX=w*(.75+Math.sin(t*.04)*.05),moonY=h*.18;
      ctx.fillStyle='rgba(240,232,200,.9)';ctx.shadowColor='rgba(240,232,200,.5)';ctx.shadowBlur=40;
      ctx.beginPath();ctx.arc(moonX,moonY,34,0,7);ctx.fill();ctx.shadowBlur=0;
    },
    bar:(ctx,w,h,t)=>{
      ctx.fillStyle='#1a0f14';ctx.fillRect(0,0,w,h);
      const g=ctx.createRadialGradient(w*.5,h*.5,40,w*.5,h*.5,w*.8);
      g.addColorStop(0,'rgba(255,80,120,.18)');g.addColorStop(1,'rgba(80,30,50,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      // 吧台
      ctx.fillStyle='#2a1a20';ctx.fillRect(0,h*.7,w,h*.3);
      ctx.fillStyle='rgba(120,60,40,.6)';ctx.fillRect(0,h*.68,w,6);
      // 酒瓶
      const bottles=['#d8c478','#4a6fa5','#a83232','#2a8a5a','#8a5a2a'];
      for(let i=0;i<8;i++){const bx=w*(.1+i*.11),bh=h*(.1+((i*13)%3)*.03);
        ctx.fillStyle=bottles[i%bottles.length];ctx.fillRect(bx,h*.58-bh,w*.035,bh);
        ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(bx,h*.58-bh,w*.035,4)}
      // 暖光
      ctx.fillStyle='rgba(255,150,80,.12)';
      for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(w*(.25+i*.25),h*.3,60+Math.sin(t*1.5+i)*10,0,7);ctx.fill()}
    },
    ocean:(ctx,w,h,t)=>{
      const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a1838');g.addColorStop(.5,'#1e3a6a');g.addColorStop(1,'#0c2244');
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
      // 海面波纹
      ctx.strokeStyle='rgba(120,180,255,.18)';ctx.lineWidth=1;
      for(let i=0;i<20;i++){const yy=h*(.55+i*.022);ctx.beginPath();
        for(let x=0;x<=w;x+=8){ctx.lineTo(x,yy+Math.sin(x*.02+t+i)*3)}ctx.stroke()}
      // 月光反射
      ctx.fillStyle='rgba(240,232,200,.15)';
      ctx.fillRect(w*.42,h*.5,w*.16,h*.5);
      ctx.fillStyle='rgba(240,232,200,.6)';ctx.beginPath();ctx.arc(w*.5,h*.3,30,0,7);ctx.fill();
    }
  },
  start(blocks,bgs,onDone){
    if(!this.div){this.div=el('<div id="credits"><div class="roll"></div><div class="cr-skip">点击 / 空格 跳过</div></div>');$('#ui').appendChild(this.div)}
    const roll=this.div.querySelector('.roll');
    roll.innerHTML=blocks.map(b=>{
      if(b.big)return `<div class="cr-big">${esc(b.big)}</div>`;
      if(b.role)return `<div class="cr-block"><div class="cr-role">${esc(b.role)}</div><div class="cr-name">${esc(b.name||'')}</div></div>`;
      return `<div class="cr-line">${esc(b.line||'')}</div>`;
    }).join('');
    this.onDone=onDone||null;
    this.active=true;
    this.div.style.display='block';
    this.div.classList.remove('on');
    roll.style.transition='none';roll.style.transform='translateY(0)';
    // 背景轮播（GTA5 式）
    const bgList=bgs&&bgs.length?bgs:Object.keys(this.bgScenes);
    let bi=0;this._drawBg=this.bgScenes[bgList[0]];
    if(this._bgTimer)clearInterval(this._bgTimer);
    this._bgTimer=setInterval(()=>{bi=(bi+1)%bgList.length;this._drawBg=this.bgScenes[bgList[bi]]},9000);
    requestAnimationFrame(()=>{
      // 按内容高度定时长：滚动速度恒定（约 52px/秒），内容越多字幕越长
      const travel=roll.scrollHeight+innerHeight*1.15;
      const dur=Math.max(46,Math.round(travel/52));
      this.total=dur;
      this.div.classList.add('on');
      roll.style.transition=`transform ${dur}s linear`;
      roll.style.transform=`translateY(-${travel}px)`;
      if(this._endTimer)clearTimeout(this._endTimer);
      this._endTimer=setTimeout(()=>this.finish(),dur*1000+900);
    });
    // 跳过：点击 / 空格 / 回车 / Esc
    this._skipHandler=e=>{if(e.code==='Space'||e.code==='Enter'||e.code==='Escape'){e.preventDefault();this.finish()}};
    addEventListener('keydown',this._skipHandler);
    this.div.onclick=()=>this.finish();
  },
  finish(){
    if(!this.active)return;
    this.stop();
    const f=this.onDone;this.onDone=null;f&&f();
  },
  stop(){
    if(this._bgTimer){clearInterval(this._bgTimer);this._bgTimer=null}
    if(this._endTimer){clearTimeout(this._endTimer);this._endTimer=null}
    if(this._skipHandler){removeEventListener('keydown',this._skipHandler);this._skipHandler=null}
    if(this.div){this.div.style.display='none';this.div.classList.remove('on')}
    this.active=false;
  },
  // 在背景上绘制当前轮播场景（由结局 G.mode.draw 调用）
  drawBg(ctx,w,h,t){
    if(this._drawBg){try{this._drawBg(ctx,w,h,t)}catch(e){ctx.fillStyle='#0a0a14';ctx.fillRect(0,0,w,h)}}
    else{ctx.fillStyle='#0a0a14';ctx.fillRect(0,0,w,h)}
  }
};

/* ---------- 颜色工具 ---------- */
function shade(hex,amt=-.28){
  const h=hex.replace('#','');
  const n=h.length===3?h.split('').map(c=>c+c).join(''):h;
  let r=parseInt(n.slice(0,2),16),g=parseInt(n.slice(2,4),16),b=parseInt(n.slice(4,6),16);
  const f=(v)=>clamp(Math.round(v+(amt<0?v*amt:(255-v)*amt)),0,255);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
/* 颜色插值：两个 hex 之间线性插值，返回 rgb 字符串 */
function lerpColor(c1,c2,f){
  const parse=c=>{const h=c.replace('#','');const n=h.length===3?h.split('').map(x=>x+x).join(''):h;
    return [parseInt(n.slice(0,2),16),parseInt(n.slice(2,4),16),parseInt(n.slice(4,6),16)]};
  const a=parse(c1),b=parse(c2);
  return `rgb(${Math.round(a[0]+(b[0]-a[0])*f)},${Math.round(a[1]+(b[1]-a[1])*f)},${Math.round(a[2]+(b[2]-a[2])*f)})`;
}

/* ================= 横版精细小人（脚底原点） ================= */
function drawSide(x,gy,o={}){
  const h=o.h||88;
  const c=o.c||'#4aa3ff', c2=o.c2||shade(c);
  // 主角外观配置：有 char 且 CH 里有 look 就用，否则（NPC/路人）回退到 c/c2
  const look=(o.char&&CH[o.char]&&CH[o.char].look)?CH[o.char].look:null;
  const build=look?look.build:'normal';
  // 体型：slim 最瘦 / lean 偏瘦 / normal 标准 / stocky 壮硕
  const bw=build==='slim'?.9:build==='lean'?.97:build==='stocky'?1.16:1;
  const sw=build==='slim'?.86:build==='lean'?.94:build==='stocky'?1.24:1; // 肩宽倍数
  const w=h*.42*bw;
  const skin=look?look.skin:'#e8b98f';
  const shoe=look?look.shoe:'#17131c';
  const torsoC=look?look.outfitC:c;
  const torsoC2=look?look.outfitC2:c2;
  const shirtC=look?look.shirt:shade(c,-.1);
  const pant=look?look.pants:shade(c,-.18);
  const hairC=o.hair||(look?look.hair.color:shade(c,-.55));
  const hairStyle=look?look.hair.style:'normal';
  const faceShape=look?look.face:'normal';
  const browC=look?look.brow:'rgba(52,38,33,.82)';
  const feature=look?look.feature:null;
  const featureC=look?look.featureC:null;
  const face=o.face>=0?1:-1;
  const st=o.st||'idle';
  const seed=o.seed||0, T=G.time;
  const run=st==='run', walk=st==='walk', move=run||walk;
  const jump=st==='jump'||st==='fall', atk=st==='shoot'||st==='atk';
  const roll=st==='roll', hurt=st==='hurt', dead=st==='dead';
  const slide=st==='slide', kick=st==='kick', crouch=st==='crouch';
  const ph=o.ph||0;
  const firing=(o.muzzle||0)>0||!!o.firing; // 开火瞬间：咬牙 + 眯眼
  const inspect=!!o.inspect;              // 检视武器：嘴角一挑
  // 表情基调：痛苦 > 愤怒/专注 > 警觉 > 平静；说话与死亡单独处理
  const pained=hurt;
  const fierce=firing||atk||(o.aim!=null&&Math.abs(o.aim)>.25);
  const alert=jump||roll||slide;

  // 相位：跑动用步频，待机用慢呼吸（前后肢严格反相）
  const gait=move?ph*(walk?10.5:13):(slide?ph*9:0);
  const pF=gait, pB=gait+Math.PI;
  const breath=Math.sin(T*1.75+seed), sway=Math.sin(T*.9+seed*1.4);
  const sway2=Math.sin(T*.62+seed*.7);
  // 待机微动作：缓慢换重心与偶尔侧目，让静止角色不再像木桩
  const idleT=!move&&!jump&&!slide&&!crouch&&!dead&&!roll;
  const weight=idleT?Math.sin(T*.52+seed*2.1):0;
  const glance=idleT?Math.sin(T*.37+seed*1.3)*.65+Math.sin(T*1.13+seed)*.35:0;

  // 整体起伏 / 前倾
  let bob=0, lean=0;
  if(move){bob=Math.abs(Math.cos(gait))*h*(walk?.035:.05);lean=walk?.06:.10;}
  else if(jump){lean=.03;}
  else if(slide){bob=h*.13;lean=.5;}
  else if(crouch){bob=h*.11;lean=.06;}
  else if(!dead&&!roll){bob=breath*h*.007;lean=sway*.014+weight*.012;}
  if(kick)lean=.1;

  // 影子：外圈柔和 + 内圈压深，落地感更实
  const air=!!jump;
  ctx.save();
  const sy=o.shadowY!=null?o.shadowY:gy;
  const shw=w*(air?.3:.44)*((roll||crouch)?.72:1)*1.25;
  ctx.fillStyle='rgba(0,0,0,.12)';ctx.beginPath();
  ctx.ellipse(x,sy+3,shw,Math.max(3,h*.085),0,0,7);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();
  ctx.ellipse(x,sy+2,shw*.72,Math.max(2.5,h*.055),0,0,7);ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(x,gy-bob);
  if(dead){ctx.rotate(face*Math.PI*.45);ctx.translate(0,h*.16)}
  if(roll){ctx.rotate(face*ph*3);ctx.translate(0,h*.3)}
  if(slide){ctx.rotate(face*.42);ctx.translate(0,h*.34)}
  if(kick){ctx.rotate(face*.24)}
  if(crouch){ctx.scale(1,.62);ctx.translate(0,h*.3)}
  ctx.scale(face,1);
  if(hurt)ctx.translate(-w*.05,0);          // 受击后仰
  if(o.recoil>0)ctx.translate(-w*.02*Math.min(1,o.recoil),0); // 开火后坐力带动身体
  ctx.rotate(lean+sway*.015);
  ctx.lineCap='round';ctx.lineJoin='round';

  const hipY=-h*.42, shY=-h*.655, ink='rgba(0,0,0,.33)';
  const handCol=o.gun?'#262a33':skin;
  //            // 裤装略深，与上衣区分材质
  const lw=Math.max(3.2,w*.105);

  // 两节肢体（自动在关节处画球，动作有折角不生硬）
  const seg=(ax,ay,kx,ky,ex,ey,col,wd)=>{
    ctx.strokeStyle=col;ctx.lineWidth=wd;
    ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(kx,ky);ctx.stroke();
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(kx,ky,wd*.5,0,7);ctx.fill();
    ctx.lineWidth=wd*.9;
    ctx.beginPath();ctx.moveTo(kx,ky);ctx.lineTo(ex,ey);ctx.stroke();
  };

  // ---------------- 腿 ----------------
  const legU=h*.225, legL=h*.205;
  const legPose=(phase,side)=>{
    let th=Math.sin(phase)*.62, bend=Math.max(0,Math.sin(phase+2.1))*.85;
    if(air){th=side>0?-.55:.32;bend=side>0?1:.45;}
    if(kick&&side>0){th=-1.05;bend=.08;}
    if(slide||crouch){th=side>0?-.28:.3;bend=.9;}
    if(dead){th=.2;bend=.3;}
    const hipX=side*w*.09;
    const kx=hipX+Math.sin(th)*legU*.9, ky=hipY+Math.cos(th)*legU;
    const shin=th-bend;
    return {hipX,kx,ky,fx:kx+Math.sin(shin)*legL*.95,fy:ky+Math.cos(shin)*legL,shin};
  };
  const lB=legPose(pB,-1), lF=legPose(pF,1);

  // 跑动扬尘：只在落地冲刺时轻扫两团，避免小怪画面杂乱
  if(run&&!air&&h>=96){
    const dp=Math.abs(Math.sin(gait));
    ctx.fillStyle='rgba(198,204,186,.14)';
    ctx.beginPath();ctx.ellipse(lB.fx-w*.18,2,w*.14+dp*w*.1,w*.05,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(198,204,186,.08)';
    ctx.beginPath();ctx.ellipse(lB.fx-w*.34,1,w*.2+dp*w*.14,w*.06,0,0,7);ctx.fill();
  }

  // 后腿 + 后脚
  seg(lB.hipX,hipY,lB.kx,lB.ky,lB.fx,lB.fy,torsoC2,lw*.9);
  ctx.save();ctx.translate(lB.fx+w*.02,lB.fy-1);ctx.rotate(clamp(lB.shin*.28,-.3,.3));
  ctx.fillStyle=shoe;ctx.beginPath();ctx.ellipse(0,0,w*.115,w*.048,0,0,7);ctx.fill();
  ctx.restore();

  // ---------------- 后臂 ----------------
  const armPose=(phase,side)=>{
    let a=Math.sin(phase+Math.PI)*.6, eb=.45+Math.max(0,Math.sin(phase+Math.PI))*.5;
    if(air){a=side>0?-1.1:.8;}
    // 待机时手臂随呼吸轻摆，不改变原有持枪/攻击姿态
    if(!move&&!air&&!slide&&!crouch&&!kick){a+=Math.sin(T*.9+seed+side)*.05;eb+=breath*.03;}
    return {a,eb};
  };
  {
    const aB=armPose(pB,-1);
    const ex=Math.sin(aB.a)*w*.2, ey=shY+Math.cos(aB.a)*w*.2;
    const hx=ex+Math.sin(aB.a+aB.eb)*w*.2, hy=ey+Math.cos(aB.a+aB.eb)*w*.2;
    seg(0,shY,ex,ey,hx,hy,torsoC2,Math.max(2.4,w*.068));
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(hx,hy,Math.max(2,w*.055),0,7);ctx.fill();
  }

  // ---------------- 躯干 ----------------
  // 梯形躯干：肩宽腰窄，更像人而不是蛋/鸡
  const shW=w*.5*sw, wtW=w*.42*bw;       // 肩半宽 / 腰半宽
  const tTop=-h*.79, tBot=-h*.30;          // 躯干上下沿
  const bg=ctx.createLinearGradient(0,tTop,0,tBot);
  bg.addColorStop(0,torsoC);bg.addColorStop(1,torsoC2);
  ctx.fillStyle=bg;
  ctx.beginPath();
  ctx.moveTo(-shW,tTop);ctx.lineTo(shW,tTop);
  ctx.lineTo(wtW,tBot);ctx.lineTo(-wtW,tBot);ctx.closePath();ctx.fill();
  ctx.strokeStyle=ink;ctx.lineWidth=Math.max(1.2,w*.04);
  ctx.beginPath();
  ctx.moveTo(-shW,tTop);ctx.lineTo(shW,tTop);
  ctx.lineTo(wtW,tBot);ctx.lineTo(-wtW,tBot);ctx.closePath();ctx.stroke();
  // 肩部（圆润肩头，配合体型）
  ctx.fillStyle=shade(torsoC,-.12);
  ctx.beginPath();ctx.arc(shW*.72,tTop+w*.02,w*.17*sw,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(-shW*.86,tTop+w*.02,w*.16*sw,0,7);ctx.fill();
  // 领口（V 字 / 圆领 由服装决定）
  ctx.strokeStyle=shade(torsoC,-.3);ctx.lineWidth=Math.max(1,w*.03);
  if(feature==='vest'||look&&look.outfit==='vest'){
    ctx.beginPath();ctx.moveTo(-w*.18,tTop+2);ctx.lineTo(0,tTop+h*.06);ctx.lineTo(w*.18,tTop+2);ctx.stroke();
  }else{
    ctx.beginPath();ctx.moveTo(-w*.16,tTop+2);ctx.lineTo(0,tTop+h*.08);ctx.lineTo(w*.16,tTop+2);ctx.stroke();
  }
  // 胸前内搭（衬衫/TEE 露出的三角区）
  ctx.fillStyle=shirtC;
  ctx.beginPath();ctx.moveTo(-w*.12,tTop+2);ctx.lineTo(w*.12,tTop+2);ctx.lineTo(w*.06,tTop+h*.1);ctx.lineTo(-w*.06,tTop+h*.1);ctx.closePath();ctx.fill();
  // 胸前高光
  ctx.fillStyle='rgba(255,255,255,.16)';
  ctx.beginPath();ctx.roundRect(-shW*.7,tTop+h*.04,shW*.35,h*.12,w*.05);ctx.fill();
  // 服装差异：夹克门襟 / 马甲缝线 / 连帽衫抽绳
  if(look&&look.outfit==='jacket'){
    ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=Math.max(.7,w*.018);
    ctx.beginPath();ctx.moveTo(0,tTop+2);ctx.lineTo(0,tBot-h*.02);ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.2)';
    for(let b=0;b<3;b++){ctx.beginPath();ctx.arc(w*.035,tTop+h*(.1+b*.07),Math.max(.55,w*.016),0,7);ctx.fill()}
  }else if(look&&look.outfit==='vest'){
    // 马甲：无袖，露出手臂内侧，胸口袋
    ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=Math.max(1,w*.03);
    ctx.beginPath();ctx.moveTo(-shW*.8,tTop+h*.02);ctx.lineTo(-wtW*.9,tBot);ctx.stroke();
    ctx.beginPath();ctx.moveTo(shW*.8,tTop+h*.02);ctx.lineTo(wtW*.9,tBot);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.1)';
    ctx.beginPath();ctx.roundRect(-shW*.5,tTop+h*.18,shW*.4,h*.1,w*.03);ctx.stroke();
  }else if(look&&look.outfit==='hoodie'){
    // 连帽衫：口袋袋鼠兜 + 抽绳
    ctx.fillStyle=shade(torsoC2,-.06);
    ctx.beginPath();ctx.roundRect(-wtW*.7,tTop+h*.28,wtW*1.4,h*.12,w*.05);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=Math.max(1,w*.025);
    ctx.beginPath();ctx.moveTo(-w*.06,tTop+2);ctx.lineTo(-w*.06,tTop+h*.16);ctx.stroke();
    ctx.beginPath();ctx.moveTo(w*.06,tTop+2);ctx.lineTo(w*.06,tTop+h*.16);ctx.stroke();
  }
  // 腰带
  ctx.fillStyle=shade(torsoC2,-.3);ctx.fillRect(-wtW,tBot-h*.015,wtW*2,w*.06);
  ctx.fillStyle='#d8c478';ctx.fillRect(-w*.07,tBot-h*.012,w*.15,w*.05);
  // 背侧轮廓光
  ctx.strokeStyle='rgba(210,225,255,.16)';ctx.lineWidth=Math.max(1.4,w*.045);
  ctx.beginPath();ctx.moveTo(-shW*.9,tTop+h*.05);ctx.quadraticCurveTo(-shW,tTop+h*.2,-wtW*.9,tBot-h*.02);ctx.stroke();
  // 战术背带 + 弹匣扣（持枪角色）
  if(o.gun){
    ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=Math.max(2,w*.07);
    ctx.beginPath();ctx.moveTo(-shW*.5,tTop+h*.04);ctx.lineTo(wtW*.5,tBot-h*.02);ctx.stroke();
    ctx.fillStyle='rgba(216,196,120,.75)';
    for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-shW*.35+i*shW*.28,tTop+h*(.1+i*.06),Math.max(.9,w*.022),0,7);ctx.fill()}
    // 腰侧枪套
    ctx.fillStyle=shade(torsoC2,-.5);
    ctx.beginPath();ctx.roundRect(-wtW-w*.12,tBot-h*.02,w*.15,h*.15,w*.04);ctx.fill();
  }

  // ---------------- 前腿 + 前脚 ----------------
  seg(lF.hipX,hipY,lF.kx,lF.ky,lF.fx,lF.fy,pant,lw);
  // 大腿受光面：让裤料有体积
  ctx.strokeStyle='rgba(255,255,255,.10)';ctx.lineWidth=Math.max(1,w*.022);
  ctx.beginPath();ctx.moveTo(lF.hipX+w*.02,hipY+2);ctx.lineTo(lF.kx+w*.028,lF.ky);ctx.stroke();
  const fRot=clamp(lF.shin*.28,-.3,.3);
  ctx.save();ctx.translate(lF.fx,lF.fy);ctx.rotate(fRot);
  // 鞋体 / 鞋头亮面
  ctx.fillStyle=shoe;ctx.beginPath();ctx.ellipse(w*.03,-1,w*.12,w*.05,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.ellipse(w*.03,-h*.02,w*.095,w*.018,0,0,7);ctx.fill();
  // 鞋底、鞋带与车线，近景下也有清晰层次
  ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=Math.max(.6,w*.014);
  for(let lace=0;lace<3;lace++){ctx.beginPath();ctx.moveTo(-w*.025+lace*w*.035,-h*.032);ctx.lineTo(lace*w*.035+w*.005,-h*.006);ctx.stroke()}
  ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=Math.max(1,w*.022);
  ctx.beginPath();ctx.moveTo(-w*.08,w*.025);ctx.lineTo(w*.13,w*.025);ctx.stroke();
  ctx.restore();
  // 脚踝护套
  ctx.fillStyle=shade(pant,-.4);ctx.beginPath();ctx.ellipse(lF.fx,lF.fy-h*.012,w*.07,w*.03,0,0,7);ctx.fill();

  // ---------------- 前臂 / 持枪 / 换弹 / 出拳 ----------------
  const rl=clamp(o.reloadT||0,0,1);
  if(o.meleeT>0){
    const mt=clamp(o.meleeT/.2,0,1);
    const ext=Math.sin(clamp(1-mt,0,1)*Math.PI);
    const fx=w*.16+ext*w*.36,fy=shY+w*.02+ext*w*.05;
    seg(0,shY,fx*.55,shY+w*.02,fx,fy,torsoC,Math.max(2.6,w*.08));
    ctx.fillStyle=handCol;ctx.beginPath();ctx.arc(fx,fy,Math.max(2.6,w*.075),0,7);ctx.fill();
    if(ext>.35){
      ctx.strokeStyle='rgba(255,255,255,'+(ext*.45)+')';ctx.lineWidth=2;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(fx-w*.02,fy-w*.06+i*w*.06);ctx.lineTo(fx-w*.16,fy-w*.08+i*w*.07);ctx.stroke()}
    }
    if(o.gun){ctx.strokeStyle=shade(torsoC,-.15);ctx.lineWidth=Math.max(2,w*.06);
      ctx.beginPath();ctx.moveTo(-w*.12,shY+w*.04);ctx.lineTo(-w*.24,hipY+w*.06);ctx.stroke();
      ctx.fillStyle=handCol;ctx.beginPath();ctx.arc(-w*.24,hipY+w*.06,Math.max(2,w*.055),0,7);ctx.fill()}
  }else if(atk||o.gun){
    const aim=o.aim||0;
    const a=rl?1.18:(aim?-.62:-.06);
    const rec=o.recoil||0;
    const hx2=Math.sin(a)*w*.34-rec*w*.08,hy2=shY+Math.cos(a)*w*.30+rec*w*.02;
    seg(0,shY,hx2*.6,shY+w*.02,hx2,hy2,torsoC,Math.max(2.6,w*.075));
    // 枪械
    ctx.save();ctx.translate(hx2,hy2);ctx.rotate(a*.5);
    const wp=o.wp!=null?o.wp:0;
    const wsk=o.skin||(o.wp!=null&&typeof ARMORY!=='undefined'?ARMORY.skin(wp):null);
    const wc=wsk?wsk.c:'#3c424b',wc2=wsk?wsk.c2:'#24282e';
    if(wp===3){ // 刀：皮肤同时改变刃口与刀柄
      ctx.fillStyle=wc;
      ctx.beginPath();ctx.moveTo(0,-w*.03);ctx.lineTo(w*.5,-w*.09);ctx.lineTo(w*.64,0);ctx.lineTo(w*.5,w*.07);ctx.lineTo(0,w*.03);ctx.fill();
      ctx.fillStyle=wc2;ctx.fillRect(-w*.14,-w*.05,w*.18,w*.1);
      ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(w*.08,-w*.02);ctx.lineTo(w*.5,-w*.06);ctx.stroke();
    }else{
      const len=wp===5?w*.9:wp===6?w*.82:(wp===1||wp===4)?w*.76:wp===2?w*.6:w*.5;
      ctx.fillStyle=wc2;ctx.fillRect(0,-w*.055,len,w*.11);
      ctx.fillStyle=wc;ctx.fillRect(len*.25,-w*.1,len*.48,w*.06);
      ctx.fillStyle=wc2;ctx.beginPath();ctx.moveTo(-w*.02,w*.01);ctx.lineTo(w*.15,w*.01);ctx.lineTo(w*.2,w*.24);ctx.lineTo(w*.04,w*.26);ctx.closePath();ctx.fill();
      ctx.fillStyle=wc;ctx.fillRect(len,-w*.035,w*.09,w*.07);
      if(wp===2){ctx.fillStyle=wc2;ctx.fillRect(len*.55,w*.02,w*.1,w*.2);ctx.fillRect(len*.3,w*.05,w*.08,w*.16)}
      if(wp===1||wp===4){ctx.fillStyle=wc;ctx.fillRect(0,w*.03,len*.7,w*.05);ctx.fillRect(-w*.18,-w*.07,w*.22,w*.13)}
      if(wp===5){ctx.fillStyle=wc2;ctx.fillRect(len*.3,-w*.19,w*.3,w*.08);ctx.fillRect(-w*.22,-w*.06,w*.25,w*.12)}
      if(wp===6){ctx.fillStyle=wc;ctx.fillRect(len*.35,w*.03,w*.22,w*.22);ctx.fillRect(-w*.2,-w*.07,w*.24,w*.13)}
      if(wp===0){ctx.fillStyle=wc;ctx.fillRect(w*.12,-w*.1,w*.1,w*.05)}
    }
    // 枪口火光
    if(o.muzzle>0&&rl<=0){
      ctx.save();ctx.globalAlpha=Math.min(1,o.muzzle);
      const gl=ctx.createRadialGradient(w*.58,0,1,w*.58,0,w*.4*o.muzzle);
      gl.addColorStop(0,'rgba(255,250,220,.98)');gl.addColorStop(.35,'rgba(255,190,80,.85)');gl.addColorStop(1,'rgba(255,120,30,0)');
      ctx.fillStyle=gl;ctx.beginPath();ctx.arc(w*.58,0,w*.42*o.muzzle,0,7);ctx.fill();
      ctx.strokeStyle='rgba(255,230,160,.9)';ctx.lineWidth=2;
      for(let i=0;i<4;i++){const ang=i*Math.PI/2;ctx.beginPath();ctx.moveTo(w*.58,0);ctx.lineTo(w*.58+Math.cos(ang)*w*.5*o.muzzle,Math.sin(ang)*w*.5*o.muzzle);ctx.stroke()}
      ctx.restore();
    }
    // 换弹
    if(rl>0){
      const push=Math.sin(rl*Math.PI);
      ctx.fillStyle='#1a1d22';ctx.fillRect(-w*.03+push*w*.05,w*.14,w*.13,w*.26);
      ctx.fillStyle='#5a626c';ctx.fillRect(-w*.03+push*w*.05,w*.2,w*.13,w*.05);
      ctx.fillStyle='#8a94a6';ctx.fillRect(-w*.03+push*w*.05,w*.35,w*.13,w*.03);
    }
    ctx.restore();
    if(o.gun&&rl<=0){
      ctx.strokeStyle=shade(torsoC,-.1);ctx.lineWidth=Math.max(2,w*.06);
      ctx.beginPath();ctx.moveTo(-w*.18,shY+w*.12);ctx.lineTo(hx2*.82,hy2+w*.02);ctx.stroke();
      ctx.fillStyle=handCol;ctx.beginPath();ctx.arc(hx2*.82,hy2+w*.02,Math.max(2,w*.06),0,7);ctx.fill();
    }else if(o.gun&&rl>0){
      const push=Math.sin(rl*Math.PI);
      const mx2=-w*.06+push*w*.12,my2=shY+w*.34-push*w*.1;
      ctx.strokeStyle=shade(torsoC,-.1);ctx.lineWidth=Math.max(2,w*.06);
      ctx.beginPath();ctx.moveTo(-w*.2,shY+w*.1);ctx.lineTo(mx2,my2);ctx.stroke();
      ctx.fillStyle=handCol;ctx.beginPath();ctx.arc(mx2,my2,Math.max(2,w*.06),0,7);ctx.fill();
    }
  }else{
    // 自然摆臂（与前腿反相，带肘部弯曲）
    const aF=armPose(pF,1);
    const ex=Math.sin(aF.a)*w*.2, ey=shY+Math.cos(aF.a)*w*.2;
    const hx=ex+Math.sin(aF.a+aF.eb)*w*.2, hy=ey+Math.cos(aF.a+aF.eb)*w*.2;
    seg(0,shY,ex,ey,hx,hy,torsoC,Math.max(2.4,w*.075));
    ctx.fillStyle=skin;ctx.beginPath();ctx.arc(hx,hy,Math.max(2,w*.06),0,7);ctx.fill();
  }

  // ---------------- 脖子 ----------------
  ctx.fillStyle=shade(skin,-.18);
  ctx.fillRect(-w*.05,-h*.73,w*.22,h*.11);

  // ---------------- 头 ----------------
  const hy=-h*.855+(move?Math.sin(gait*.5)*h*.008:(dead?0:sway2*h*.012));
  const hx=w*.08+(dead?0:sway2*.6);
  const hr=w*.27;
  ctx.save();
  ctx.translate(hx,hy);
  ctx.rotate((move?Math.sin(gait)*.05:sway2*.03)+(hurt?.12:0));
  ctx.translate(-hx,-hy);
  // 脸型：sharp 尖下巴 / square 方下巴 / soft 圆脸（不再是正圆，避免「鸡」感）
  ctx.fillStyle=(()=>{const g=ctx.createLinearGradient(0,hy-hr,0,hy+hr);
    g.addColorStop(0,shade(skin,.12));g.addColorStop(1,shade(skin,-.16));return g;})();
  ctx.beginPath();
  if(faceShape==='sharp'){
    ctx.moveTo(hx-hr*.82,hy-hr*.35);
    ctx.quadraticCurveTo(hx-hr,hy-hr*.05,hx-hr*.7,hy+hr*.35);
    ctx.quadraticCurveTo(hx-hr*.35,hy+hr*.92,hx,hy+hr*.96);
    ctx.quadraticCurveTo(hx+hr*.35,hy+hr*.92,hx+hr*.72,hy+hr*.32);
    ctx.quadraticCurveTo(hx+hr,hy-hr*.08,hx+hr*.82,hy-hr*.38);
    ctx.quadraticCurveTo(hx,hy-hr*1.12,hx-hr*.82,hy-hr*.35);
  }else if(faceShape==='square'){
    ctx.moveTo(hx-hr*.88,hy-hr*.4);
    ctx.lineTo(hx-hr*.9,hy+hr*.3);
    ctx.quadraticCurveTo(hx-hr*.88,hy+hr*.72,hx-hr*.5,hy+hr*.82);
    ctx.lineTo(hx+hr*.5,hy+hr*.82);
    ctx.quadraticCurveTo(hx+hr*.88,hy+hr*.72,hx+hr*.9,hy+hr*.3);
    ctx.lineTo(hx+hr*.88,hy-hr*.4);
    ctx.quadraticCurveTo(hx,hy-hr*1.1,hx-hr*.88,hy-hr*.4);
  }else{
    ctx.ellipse(hx,hy,hr*.86,hr,0,0,7);
  }
  ctx.closePath();ctx.fill();
  ctx.strokeStyle=ink;ctx.lineWidth=Math.max(1,w*.03);
  ctx.stroke();
  // 耳廓 + 耳窝
  ctx.fillStyle=shade(skin,-.06);ctx.beginPath();ctx.arc(hx-hr*.92,hy+1,hr*.26,0,7);ctx.fill();
  ctx.strokeStyle='rgba(120,70,40,.32)';ctx.lineWidth=1;
  ctx.beginPath();ctx.arc(hx-hr*.92,hy+1,hr*.15,-1.1,1.6);ctx.stroke();
  // 下颌阴影，增加立体转折
  ctx.strokeStyle='rgba(100,60,30,.16)';ctx.lineWidth=Math.max(1,hr*.09);
  ctx.beginPath();ctx.arc(hx,hy,hr*.86,.4,1.35);ctx.stroke();
  // 鼻子
  ctx.fillStyle=shade(skin,-.12);ctx.beginPath();ctx.moveTo(hx+hr*.72,hy+hr*.05);ctx.lineTo(hx+hr*1.02,hy+hr*.18);ctx.lineTo(hx+hr*.7,hy+hr*.26);ctx.closePath();ctx.fill();
  // 头发：按发型区分（slick 大背头 / buzz 寸头 / messy 凌乱）
  ctx.fillStyle=hairC;
  if(hairStyle==='slick'){
    ctx.beginPath();ctx.arc(hx,hy-hr*.3,hr*.92,Math.PI*1.02,Math.PI*1.98);ctx.fill();
    ctx.beginPath();ctx.moveTo(hx-hr*.86,hy-hr*.25);ctx.quadraticCurveTo(hx-hr*1.1,hy-hr*.6,hx-hr*.5,hy-hr*.88);ctx.quadraticCurveTo(hx,hy-hr*1.08,hx+hr*.6,hy-hr*.86);ctx.quadraticCurveTo(hx+hr*1.05,hy-hr*.5,hx+hr*.8,hy-hr*.2);ctx.closePath();ctx.fill();
    ctx.strokeStyle=shade(hairC,.18);ctx.lineWidth=Math.max(1,hr*.06);
    for(let s=-2;s<=2;s++){ctx.beginPath();ctx.moveTo(hx+s*hr*.18,hy-hr*.86);ctx.quadraticCurveTo(hx+s*hr*.22,hy-hr*.5,hx+s*hr*.16,hy-hr*.18);ctx.stroke();}
  }else if(hairStyle==='buzz'){
    ctx.beginPath();ctx.ellipse(hx,hy-hr*.42,hr*.82,hr*.46,0,Math.PI,Math.PI*2);ctx.fill();
    ctx.fillStyle=shade(hairC,.1);
    for(let s=0;s<6;s++){ctx.beginPath();ctx.arc(hx-hr*.6+s*hr*.24,hy-hr*.55+((s%2)?-hr*.06:hr*.04),hr*.04,0,7);ctx.fill();}
  }else if(hairStyle==='messy'){
    ctx.beginPath();ctx.arc(hx,hy-hr*.34,hr*.9,Math.PI*1.05,Math.PI*1.95);ctx.fill();
    ctx.beginPath();ctx.moveTo(hx-hr*.8,hy-hr*.3);ctx.quadraticCurveTo(hx-hr*1.1,hy-hr*.7,hx-hr*.4,hy-hr*.92);ctx.quadraticCurveTo(hx-.1*hr,hy-hr*1.12,hx+hr*.45,hy-hr*.9);ctx.quadraticCurveTo(hx+hr*1.05,hy-hr*.7,hx+hr*.82,hy-hr*.28);ctx.closePath();ctx.fill();
    // 翘起的呆毛
    ctx.beginPath();ctx.moveTo(hx+hr*.1,hy-hr*.95);ctx.lineTo(hx+hr*.28,hy-hr*1.32);ctx.lineTo(hx+hr*.4,hy-hr*.88);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(hx-hr*.4,hy-hr*.88);ctx.lineTo(hx-hr*.62,hy-hr*1.2);ctx.lineTo(hx-hr*.2,hy-hr*.92);ctx.closePath();ctx.fill();
  }else{
    ctx.beginPath();ctx.arc(hx,hy-hr*.34,hr*.9,Math.PI*1.06,Math.PI*1.94);ctx.fill();
  }
  // 额前碎发，打散生硬的发际线
  if(hairStyle!=='buzz'){
    ctx.beginPath();ctx.ellipse(hx+hr*.58,hy-hr*.46,hr*.18,hr*.11,-.45,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(hx+hr*.16,hy-hr*.5,hr*.22,hr*.09,.2,0,7);ctx.fill();
  }
  ctx.fillStyle='rgba(255,255,255,.12)';
  ctx.beginPath();ctx.ellipse(hx+hr*.2,hy-hr*.8,hr*.36,hr*.1,-.25,0,7);ctx.fill();
  // 飘发
  const fl=move?Math.sin(ph*13)*hr*.34:sway2*hr*.2;
  ctx.strokeStyle=hairC;ctx.lineWidth=Math.max(1.6,hr*.2);
  ctx.beginPath();ctx.moveTo(hx-hr*.85,hy-hr*.5);ctx.quadraticCurveTo(hx-hr*1.35,hy-hr*.32,hx-hr*1.6,hy-hr*.08+fl);ctx.stroke();
  ctx.beginPath();ctx.moveTo(hx-hr*.6,hy-hr*.72);ctx.quadraticCurveTo(hx-hr*1.15,hy-hr*.62,hx-hr*1.4,hy-hr*.4+fl*.7);ctx.stroke();
  // 眼睛：眼白 + 虹膜 + 高光；死亡/痛苦/愤怒/警觉各有形态
  const blinkPh=((T*3.1+seed*1.7)%4.6);
  const blink=blinkPh<.1||(blinkPh>.17&&blinkPh<.24);
  const gaze=glance*hr*.09+(move?hr*.05:0);
  if(dead){
    ctx.strokeStyle='#333';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(hx+hr*.28,hy-3);ctx.lineTo(hx+hr*.7,hy+3);ctx.moveTo(hx+hr*.7,hy-3);ctx.lineTo(hx+hr*.28,hy+3);ctx.stroke();
  }else if(pained){
    // 痛苦：眼睛挤成一条褶线
    ctx.strokeStyle='#2a211d';ctx.lineWidth=1.7;
    ctx.beginPath();ctx.moveTo(hx+hr*.26,hy-hr*.05);ctx.lineTo(hx+hr*.46,hy+hr*.02);ctx.lineTo(hx+hr*.72,hy-hr*.05);ctx.stroke();
  }else if(blink){
    ctx.strokeStyle='#222';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(hx+hr*.3,hy-1);ctx.lineTo(hx+hr*.72,hy-1);ctx.stroke();
  }else{
    // 眼白
    ctx.fillStyle='rgba(255,248,240,.92)';
    ctx.beginPath();ctx.ellipse(hx+hr*.52,hy,hr*.165,hr*.118,0,0,7);ctx.fill();
    // 虹膜 + 瞳孔
    ctx.fillStyle=fierce?'#3a2a22':'#2b313b';
    ctx.beginPath();ctx.arc(hx+hr*.55+gaze,hy,Math.max(1,hr*.082),0,7);ctx.fill();
    ctx.fillStyle='#10131a';
    ctx.beginPath();ctx.arc(hx+hr*.55+gaze,hy,Math.max(.5,hr*.04),0,7);ctx.fill();
    // 眼神高光
    ctx.fillStyle='rgba(255,255,255,.92)';
    ctx.beginPath();ctx.arc(hx+hr*.58+gaze,hy-hr*.04,Math.max(.4,hr*.03),0,7);ctx.fill();
    // 上眼睑：愤怒时压低，警觉时睁大
    ctx.strokeStyle='rgba(45,32,26,.72)';ctx.lineWidth=1.2;
    ctx.beginPath();
    if(fierce){ctx.moveTo(hx+hr*.32,hy-hr*.02);ctx.lineTo(hx+hr*.72,hy-hr*.09);}
    else if(alert){ctx.moveTo(hx+hr*.33,hy-hr*.15);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.22,hx+hr*.72,hy-hr*.14);}
    else{ctx.moveTo(hx+hr*.33,hy-hr*.12);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.18,hx+hr*.71,hy-hr*.09);}
    ctx.stroke();
  }
  // 眉：形态跟随情绪（落在额头肤色上，不再压住发际线）
  ctx.strokeStyle=browC;ctx.lineWidth=Math.max(1,hr*.11);
  ctx.beginPath();
  if(pained){ctx.moveTo(hx+hr*.28,hy-hr*.26);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.36,hx+hr*.8,hy-hr*.22);}
  else if(fierce){ctx.moveTo(hx+hr*.28,hy-hr*.36);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.29,hx+hr*.82,hy-hr*.15);}
  else if(alert){ctx.moveTo(hx+hr*.3,hy-hr*.4);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.46,hx+hr*.8,hy-hr*.33);}
  else if(inspect){ctx.moveTo(hx+hr*.3,hy-hr*.37);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.42,hx+hr*.8,hy-hr*.31);}
  else{ctx.moveTo(hx+hr*.3,hy-hr*.34);ctx.quadraticCurveTo(hx+hr*.55,hy-hr*.38,hx+hr*.8,hy-hr*.27);}
  ctx.stroke();
  // 嘴：说话开合 / 痛苦咧嘴 / 咬牙 / 微笑 / 平静（st:'talk' 也驱动口型）
  const talking=(o.talkT>0||st==='talk')&&!dead;
  if(dead){
    ctx.strokeStyle='rgba(110,55,48,.9)';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(hx+hr*.38,hy+hr*.44);ctx.lineTo(hx+hr*.68,hy+hr*.42);ctx.stroke();
  }
  else if(talking){
    const open=.5+.5*Math.sin(T*22);
    ctx.fillStyle='rgba(58,24,24,.9)';
    ctx.beginPath();ctx.ellipse(hx+hr*.54,hy+hr*.44,hr*.15,hr*(.05+open*.13),0,0,7);ctx.fill();
    if(open>.32){ctx.fillStyle='rgba(245,238,228,.85)';ctx.fillRect(hx+hr*.41,hy+hr*(.39-open*.02),hr*.26,Math.max(.6,hr*.03));}
  }
  else if(pained){
    ctx.fillStyle='rgba(90,40,36,.9)';
    ctx.beginPath();ctx.ellipse(hx+hr*.53,hy+hr*.45,hr*.17,hr*.1,0,0,7);ctx.fill();
    ctx.fillStyle='rgba(245,238,228,.72)';ctx.fillRect(hx+hr*.38,hy+hr*.4,hr*.28,Math.max(.6,hr*.035));
  }
  else if(fierce){
    ctx.strokeStyle='rgba(80,40,34,.95)';ctx.lineWidth=Math.max(1.1,hr*.1);
    ctx.beginPath();ctx.moveTo(hx+hr*.38,hy+hr*.44);ctx.lineTo(hx+hr*.72,hy+hr*.4);ctx.stroke();
    ctx.strokeStyle='rgba(245,238,228,.32)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(hx+hr*.4,hy+hr*.465);ctx.lineTo(hx+hr*.7,hy+hr*.425);ctx.stroke();
  }
  else if(inspect){
    ctx.strokeStyle='rgba(110,55,48,.9)';ctx.lineWidth=Math.max(1.1,hr*.1);
    ctx.beginPath();ctx.moveTo(hx+hr*.4,hy+hr*.45);ctx.quadraticCurveTo(hx+hr*.56,hy+hr*.54,hx+hr*.72,hy+hr*.41);ctx.stroke();
  }
  else if(alert){
    ctx.fillStyle='rgba(70,30,28,.8)';
    ctx.beginPath();ctx.ellipse(hx+hr*.53,hy+hr*.46,hr*.12,hr*.1,0,0,7);ctx.fill();
  }
  else{
    ctx.strokeStyle='rgba(120,62,54,.85)';ctx.lineWidth=Math.max(1,hr*.1);
    ctx.beginPath();ctx.moveTo(hx+hr*.4,hy+hr*.44);ctx.quadraticCurveTo(hx+hr*.53,hy+hr*.49,hx+hr*.67,hy+hr*.43);ctx.stroke();
    // 下唇高光
    ctx.strokeStyle='rgba(190,120,100,.35)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(hx+hr*.45,hy+hr*.51);ctx.quadraticCurveTo(hx+hr*.55,hy+hr*.54,hx+hr*.64,hy+hr*.5);ctx.stroke();
  }
  // 特征：头带 / 胡茬 / 棒球帽（让三人一眼可辨）
  if(o.band||feature==='headband'){
    const bc=o.band||featureC||'#c03030';
    ctx.fillStyle=bc;ctx.fillRect(-w*.18,hy-w*.21,w*.56,w*.085);
    ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(-w*.18,hy-w*.21,w*.56,w*.028);
  }
  if(feature==='stubble'){
    ctx.fillStyle=featureC||'#5a4030';ctx.globalAlpha=.45;
    const sp=[[.22,.34],[.34,.38],[.46,.33],[.58,.4],[.7,.35],[.28,.46],[.4,.5],[.54,.46],[.66,.52],
              [.3,.58],[.48,.56],[.62,.6],[.4,.64],[.56,.66]];
    for(const p of sp){ctx.fillRect(hx+hr*p[0],hy+hr*p[1],Math.max(.5,w*.013),Math.max(.5,w*.013));}
    ctx.globalAlpha=1;
  }
  if(feature==='cap'){
    // 反戴棒球帽
    ctx.fillStyle=featureC||'#2a2a2a';
    ctx.beginPath();ctx.ellipse(hx,hy-hr*.55,hr*.9,hr*.4,0,Math.PI,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(hx,hy-hr*.5,hr*.82,hr*.34,0,0,7);ctx.fill();
    ctx.fillStyle=shade(featureC||'#2a2a2a',-.3);
    ctx.beginPath();ctx.ellipse(hx-hr*.85,hy-hr*.5,hr*.22,hr*.12,.4,0,7);ctx.fill();
  }
  ctx.restore();

  ctx.restore();

  // 武器火光（世界坐标）
  if(o.muzzle>0){
    ctx.save();ctx.globalAlpha=o.muzzle*.45;
    ctx.fillStyle='#ffd98a';ctx.beginPath();ctx.arc(x+face*w*.62,gy-h*.55,6,0,7);ctx.fill();
    ctx.restore();
  }
}

/* ---------- 花瓶装饰 ---------- */
function spawnVases(){
  const cols=['#ff7fb1','#4aa3ff','#7fe08a','#c58bff','#ffb347'];
  for(let i=0;i<3;i++){
    const v=el(`<div class="vase" style="right:${40+i*70}px;top:${60+ (i%2)*40}px;animation:vfloat ${3+i}s ease-in-out infinite">
      <svg width="34" height="52" viewBox="0 0 34 52"><path d="M12 4 h10 v6 c8 4 10 12 8 20 c-2 9 -6 14 -13 14 c-7 0 -11 -5 -13 -14 c-2 -8 0 -16 8 -20 z" fill="${cols[i%5]}" opacity=".85"/><rect x="10" y="2" width="14" height="5" rx="2" fill="${cols[(i+2)%5]}"/></svg></div>`);
    $('#ui').appendChild(v);setTimeout(()=>v.remove(),12000);
  }
}
