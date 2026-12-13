/* ================= mobile.js 安卓手机横屏触屏适配（915×412 等） =================
   仅触屏设备启用；桌面键鼠逻辑完全不受影响。
   做法：在屏幕上叠加虚拟摇杆 + 瞄准/开火区 + 动态操作按钮，
   按钮通过合成真实的 KeyboardEvent / MouseEvent 驱动原有输入系统，
   因此无需改动任何玩法代码。 */
'use strict';
(function(){
  const ua=navigator.userAgent||'';
  const isMobile=/Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(ua);
  const coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  if(!isMobile&&!(coarse&&navigator.maxTouchPoints>0&&innerWidth<1200))return;
  document.body.classList.add('touch-device');

  /* ---------- 输入合成 ---------- */
  const pressed={};
  function keyName(code){
    if(code.indexOf('Key')===0)return code.slice(3).toLowerCase();
    if(code.indexOf('Digit')===0)return code.slice(5);
    if(code==='Space')return ' ';
    if(code==='ShiftLeft')return 'Shift';
    if(code==='ControlLeft')return 'Control';
    return code;
  }
  function keyDown(code){
    if(!code||pressed[code])return; pressed[code]=1;
    try{window.dispatchEvent(new KeyboardEvent('keydown',{code,key:keyName(code),bubbles:true,cancelable:true}))}
    catch(e){IN.keys[code]=true;if(G.onKey)G.onKey(code);if(G.mode&&G.mode.onKey)G.mode.onKey(code)}
  }
  function keyUp(code){
    if(!code||!pressed[code])return; delete pressed[code];
    try{window.dispatchEvent(new KeyboardEvent('keyup',{code,key:keyName(code),bubbles:true,cancelable:true}))}
    catch(e){IN.keys[code]=false}
  }
  function mouseDown(btn){
    if(btn===2)IN.rdown=true;else{IN.mdown=true;IN.mclick=true}
    try{cv.dispatchEvent(new MouseEvent('mousedown',{button:btn,bubbles:true,cancelable:true}))}catch(e){}
  }
  function mouseUp(btn){
    if(btn===2)IN.rdown=false;else IN.mdown=false;
    try{window.dispatchEvent(new MouseEvent('mouseup',{button:btn,bubbles:true,cancelable:true}))}catch(e){}
  }

  const LBL={Space:'跳跃',ShiftLeft:'冲刺',ControlLeft:'蹲下',KeyE:'交互',KeyQ:'技能',KeyV:'检视',KeyF:'近战',KeyK:'翻滚',KeyS:'滑铲',KeyR:'换弹',KeyG:'手雷',KeyC:'视角',KeyP:'手机',Escape:'菜单',Enter:'确认',KeyJ:'J'};
  const CODE={'空格':'Space','Shift':'ShiftLeft','Ctrl':'ControlLeft','E':'KeyE','Q':'KeyQ','V':'KeyV','F':'KeyF','K':'KeyK','G':'KeyG','S':'KeyS','R':'KeyR','C':'KeyC','P':'KeyP','J':'KeyJ','Esc':'Escape','Enter':'Enter'};

  const clamp=(v,a,b)=>v<a?a:v>b?b:v;

  const TOUCH={
    root:null,joy:null,knob:null,btns:null,aim:null,
    rows:[],rowsVer:0,sig:'',shown:false,
    joyId:null,joyDir:0,joyCodes:{l:'KeyA',r:'KeyD'},
    aimId:null,aimActive:false,padFire:false,
    fireDown:false,aimPad:false,showJoy:false,
    active:[],

    init(){
      this.root=el(`<div id="touchui">
        <div id="taim"><div class="taim-hint">拖动瞄准</div></div>
        <div id="tjoy"><div class="tbase"></div><div class="tknob"></div></div>
        <div id="tbtns"></div>
        <div id="tedit" title="自定义键位">布局</div>
      </div>`);
      document.body.appendChild(this.root);
      this.joy=this.root.querySelector('#tjoy');
      this.knob=this.root.querySelector('.tknob');
      this.btns=this.root.querySelector('#tbtns');
      this.aim=this.root.querySelector('#taim');
      this.editBtn=this.root.querySelector('#tedit');
      this.editBtn.onclick=()=>this.toggleCustomize();
      // 加载自定义键位
      try{this.btnPos=JSON.parse(localStorage.getItem('touch_btnpos')||'{}')}catch(e){this.btnPos={}}
      this.bindJoy();
      this.bindAim();
      // 点画布任意处也同步准星坐标（靶场等按点击位置判定）
      cv.addEventListener('pointerdown',e=>{IN.mx=e.clientX;IN.my=e.clientY},{passive:true});
      // 接管 HUD 的按键提示：按当前玩法自动生成对应按钮
      const _keys=HUD.keys.bind(HUD);
      HUD.keys=function(title,rows){_keys(title,rows);TOUCH.setRows(rows)};
      const onResize=()=>{
        const portrait=innerHeight>innerWidth;
        document.body.classList.toggle('portrait',portrait);
        if(portrait)this.releaseAll();
      };
      addEventListener('resize',onResize);
      addEventListener('orientationchange',()=>setTimeout(onResize,180));
      document.addEventListener('visibilitychange',()=>{if(document.hidden)this.releaseAll()});
      onResize();
      requestAnimationFrame(()=>this.tick());
    },

    setRows(rows){this.rows=Array.isArray(rows)?rows:[];this.rowsVer++},

    /* ---------- 虚拟摇杆 ---------- */
    bindJoy(){
      const j=this.joy;
      j.addEventListener('pointerdown',e=>{
        e.preventDefault();e.stopPropagation();
        if(this.joyId!=null)return;
        this.joyId=e.pointerId;
        try{j.setPointerCapture(e.pointerId)}catch(_){}
        this.moveJoy(e);
      });
      j.addEventListener('pointermove',e=>{if(e.pointerId===this.joyId)this.moveJoy(e)});
      const end=e=>{
        if(e.pointerId!==this.joyId)return;
        this.joyId=null;this.pressJoy(0);
        this.knob.style.transform='translate(-50%,-50%)';
      };
      j.addEventListener('pointerup',end);
      j.addEventListener('pointercancel',end);
      j.addEventListener('lostpointercapture',end);
    },
    moveJoy(e){
      const r=this.joy.getBoundingClientRect();
      let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      const R=r.width*.34,len=Math.hypot(dx,dy);
      if(len>R){dx=dx/len*R;dy=dy/len*R}
      this.knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;
      this.pressJoy(dx>14?1:dx<-14?-1:0);
    },
    pressJoy(dir){
      if(dir===this.joyDir)return;
      const was=this.joyDir;this.joyDir=dir;
      if(was===-1)keyUp(this.joyCodes.l);
      if(was===1)keyUp(this.joyCodes.r);
      if(dir===-1)keyDown(this.joyCodes.l);
      if(dir===1)keyDown(this.joyCodes.r);
    },

    /* ---------- 右侧瞄准/开火区 ---------- */
    bindAim(){
      const a=this.aim;
      a.addEventListener('pointerdown',e=>{
        e.preventDefault();e.stopPropagation();
        if(this.aimId!=null)return;
        this.aimId=e.pointerId;this.aimActive=true;
        try{a.setPointerCapture(e.pointerId)}catch(_){}
        this.setAim(e.clientX,e.clientY);
        if(this.aimPad){mouseDown(0);this.padFire=true;this.fireDown=true}
      });
      a.addEventListener('pointermove',e=>{
        if(e.pointerId!==this.aimId)return;
        e.preventDefault();this.setAim(e.clientX,e.clientY);
      });
      const end=e=>{
        if(e.pointerId!==this.aimId)return;
        this.aimId=null;this.aimActive=false;
        if(this.padFire){mouseUp(0);this.padFire=false;this.fireDown=false}
      };
      a.addEventListener('pointerup',end);
      a.addEventListener('pointercancel',end);
      a.addEventListener('lostpointercapture',end);
    },
    setAim(x,y){IN.mx=x;IN.my=y},

    /* ---------- 按钮（支持二合一：轻点主功能 / 长按副功能 / 自定义拖拽） ---------- */
    addBtn(label,def){
      const b=document.createElement('div');
      b.className='tbtn'+(def.primary?' primary':'');
      b.textContent=label;
      if(def.sub)b.dataset.sub=def.sub;
      b._label=label;
      // 恢复自定义位置
      const pos=this.btnPos&&this.btnPos[label];
      if(pos){b.style.position='absolute';b.style.left=pos.x+'px';b.style.top=pos.y+'px'}
      const down=e=>{
        e.preventDefault();e.stopPropagation();
        // 自定义模式：拖拽移动，不触发动作
        if(this.customize){
          b._drag=true;b.classList.add('drag');
          try{b.setPointerCapture(e.pointerId)}catch(_){}
          b._sx=e.clientX;b._sy=e.clientY;
          b._ox=parseFloat(b.style.left)||0;b._oy=parseFloat(b.style.top)||0;
          return;
        }
        if(b._held)return;
        b._held=true;b.classList.add('on');
        try{b.setPointerCapture(e.pointerId)}catch(_){}
        if(def.longPress){
          b._long=false;
          b._timer=setTimeout(()=>{
            b._long=true;
            if(def.wheel)IN.wheel=(IN.wheel||0)+1;
            else if(def.holdCode)keyDown(def.holdCode);
          },330);
          this.active.push({b,def});
          return;
        }
        if(def.mouse!=null){
          this.autoAim(true);
          mouseDown(def.mouse);
          if(def.mouse===0)this.fireDown=true;
        }else if(def.joyAlt){
          const s=G.mode&&G.mode.s,p=s&&s.p;
          const code=(this.joyDir!==0&&p&&p.onG)?'KeyS':'KeyK';
          b._altCode=code;
          this.autoAim(true);keyDown(code);
        }else if(def.code==='Cycle'){
          this.autoAim(true);
          IN.wheel=(IN.wheel||0)+1;
        }else if(def.code){
          this.autoAim(true);
          keyDown(def.code);
        }
        this.active.push({b,def});
      };
      const up=()=>{
        if(!b._held)return;
        b._held=false;b.classList.remove('on');
        if(b._timer){clearTimeout(b._timer);b._timer=null}
        if(def.longPress){
          if(b._long){if(def.holdCode)keyUp(def.holdCode)}
          else if(def.code){ // 轻点：主功能
            this.autoAim(true);keyDown(def.code);keyUp(def.code);
          }
        }else if(def.mouse!=null){mouseUp(def.mouse);if(def.mouse===0)this.fireDown=false}
        else if(def.joyAlt){if(b._altCode){keyUp(b._altCode);b._altCode=null}}
        else if(def.code&&def.code!=='Cycle')keyUp(def.code);
        const i=this.active.findIndex(a=>a.b===b);
        if(i>=0)this.active.splice(i,1);
      };
      b.addEventListener('pointerdown',down);
      b.addEventListener('pointerup',up);
      b.addEventListener('pointercancel',up);
      b.addEventListener('lostpointercapture',up);
      b.addEventListener('contextmenu',e=>e.preventDefault());
      // 拖拽移动（自定义模式）
      b.addEventListener('pointermove',e=>{
        if(!b._drag)return;
        const dx=e.clientX-b._sx,dy=e.clientY-b._sy;
        b.style.left=(b._ox+dx)+'px';b.style.top=(b._oy+dy)+'px';
      });
      this.btns.appendChild(b);
    },
    /* ---------- 键位自定义：拖拽布局 ---------- */
    toggleCustomize(){
      this.customize=!this.customize;
      this.btns.classList.toggle('customize',this.customize);
      if(this.customize){
        this.btnPos=this.btnPos||{};
        // 给所有按钮一个可拖拽起点
        this.btns.querySelectorAll('.tbtn').forEach(b=>{
          if(!b.style.position){
            const r=b.getBoundingClientRect(),pr=this.btns.getBoundingClientRect();
            b.style.position='absolute';
            b.style.left=(r.left-pr.left)+'px';b.style.top=(r.top-pr.top)+'px';
          }
        });
      }else{
        // 保存位置
        this.btnPos={};
        this.btns.querySelectorAll('.tbtn').forEach(b=>{
          this.btnPos[b._label]={x:parseFloat(b.style.left)||0,y:parseFloat(b.style.top)||0};
        });
        try{localStorage.setItem('touch_btnpos',JSON.stringify(this.btnPos))}catch(e){}
        AU.ok&&AU.ok();
      }
    },
    releaseAll(){
      this.pressJoy(0);
      if(this.padFire){mouseUp(0);this.padFire=false;this.fireDown=false}
      for(const a of this.active.slice()){
        try{
          const b=a.b,def=a.def;
          if(b._timer){clearTimeout(b._timer);b._timer=null}
          b._held=false;b.classList.remove('on');
          if(def.mouse!=null){mouseUp(def.mouse);if(def.mouse===0)this.fireDown=false}
          else if(def.longPress){if(b._long&&def.holdCode)keyUp(def.holdCode)}
          else if(def.joyAlt){if(b._altCode){keyUp(b._altCode);b._altCode=null}}
          else if(def.code&&def.code!=='Cycle')keyUp(def.code);
        }catch(e){}
      }
      this.active=[];
      mouseUp(0);mouseUp(2);
    },

    /* ---------- 按模式重建按钮 ---------- */
    rebuild(){
      const st=typeof G!=='undefined'?G.state:'';
      this.releaseAll();
      this.btns.innerHTML='';
      this.aimPad=false;this.showJoy=false;
      this.customize=false;this.btns.classList.remove('customize');
      this.joyCodes={l:'KeyA',r:'KeyD'};
      this.aim.classList.remove('on');
      this.joy.classList.remove('on');

      if(st==='cut'){ // 过场里的互动 QTE（结局 MV 等无按键处理的过场不显示）
        if(!(G.mode&&G.mode.onKey))return;
        this.addBtn('J',{code:'KeyJ'});
        this.addBtn('G',{code:'KeyG'});
        return;
      }
      if(st==='exam'){ // 自律考试：敲键
        ['A','S','D','F','J','K','L'].forEach(k=>this.addBtn(k,{code:'Key'+k}));
        this.addBtn('空格',{code:'Space',primary:true});
        this.addBtn('放弃',{code:'Escape'});
        return;
      }
      if(st==='rob'){this.buildRob();return}

      const rows=this.rows||[];
      let hasAD=false,hasWS=false,hasAim=false,hasFire=false;
      const seen={};
      const items=[]; // 先收集，主按钮最后追加，保证落在右下角
      for(const r of rows){
        const label=String((r&&r[0])||''),desc=String((r&&r[1])||'');
        if(/A\s*\/\s*D/.test(label)){hasAD=true;continue}
        if(/W\s*\/\s*S/.test(label)){hasWS=true;continue}
        if(/鼠标/.test(label)){hasAim=true;continue}
        if(/左键/.test(label)){hasFire=true;continue}
        if(/右键/.test(label)){hasAim=true;if(!seen.aimHold){seen.aimHold=1;items.push(['瞄准',{mouse:2}])}continue}
        if(/1-4\s*\/\s*数字/.test(label)){[1,2,3,4].forEach(d=>{if(!seen['D'+d]){seen['D'+d]=1;items.push([String(d),{code:'Digit'+d}])}});continue}
        if(/1-(?:4|7)/.test(label)){if(!seen.cycle){seen.cycle=1;items.push(['换枪',{code:'Cycle'}])}continue}
        // 支持「空格 / E」这类组合键提示，拆成多个按钮
        const toks=label.replace(/按住/g,'').split('/').map(s=>s.trim()).filter(Boolean);
        for(const tok of toks){
          const code=CODE[tok];
          if(!code||seen[code])continue;
          // 手机上砍掉纯观感/低频按键，只留真正要操作的，避免屏幕挤满按钮
          if(code==='KeyV'||code==='KeyC'||code==='ControlLeft')continue;
          seen[code]=1;
          let lab=LBL[code]||tok;
          if(code==='Space'){
            if(/手刹/.test(desc))lab='手刹';
            else if(/继续/.test(desc))lab='继续';
            else if(/按下|时机|指针|准确/.test(desc))lab='确定';
          }
          if(code==='ShiftLeft'&&/氮气/.test(desc))lab='氮气';
          if(code==='KeyE'&&/挖/.test(desc))lab='挖掘';
          if(code==='KeyF'&&/揍/.test(desc))lab='揍人';
          items.push([lab,{code,primary:code==='Space'}]);
        }
      }
      if(hasFire&&!seen.fire){seen.fire=1;items.push(['开火',{mouse:0,primary:true}])}
      // 兜底
      if(!items.length){items.push(['跳跃',{code:'Space',primary:true}],['交互',{code:'KeyE'}])}
      // —— 二合一合并，减少键位 ——
      const pick=code=>{const i=items.findIndex(it=>it[1]&&it[1].code===code);return i<0?null:items.splice(i,1)[0]};
      const c1=pick('KeyC'),v1=pick('KeyV');
      if(c1&&v1)items.push(['视角',{code:'KeyC',holdCode:'KeyV',longPress:true,sub:'长按检视'}]);
      else{if(c1)items.push(c1);if(v1)items.push(v1)}
      const k1=pick('KeyK'),s1=pick('KeyS');
      if(k1&&s1)items.push(['闪避',{code:'KeyK',joyAlt:true,sub:'移动时滑铲'}]);
      else{if(k1)items.push(k1);if(s1)items.push(s1)}
      const r1=pick('KeyR'),w1=pick('Cycle');
      if(r1&&w1)items.push(['换弹',{code:'KeyR',wheel:true,longPress:true,sub:'长按切枪'}]);
      else{if(r1)items.push(r1);if(w1)items.push(w1)}
      // 互动(E) + 揍人(F) 二合一
      const e1=pick('KeyE'),f1=pick('KeyF');
      if(e1&&f1)items.push(['互动',{code:'KeyE',holdCode:'KeyF',longPress:true,sub:'长按揍人'}]);
      else{if(e1)items.push(e1);if(f1)items.push(f1)}
      // 菜单(Esc) + 手机(P) 二合一
      const p1=pick('KeyP'),esc1=pick('Escape');
      if(p1&&esc1)items.push(['菜单',{code:'Escape',holdCode:'KeyP',longPress:true,sub:'长按手机'}]);
      else{if(p1)items.push(p1);if(esc1)items.push(esc1)}
      // 主按钮放最后
      items.sort((a,b)=>(a[1].primary?1:0)-(b[1].primary?1:0));
      for(const it of items)this.addBtn(it[0],it[1]);

      if(hasWS){this.joyCodes={l:'KeyW',r:'KeyS'};this.showJoy=true}
      else if(hasAD||st==='roam'){this.joyCodes={l:'KeyA',r:'KeyD'};this.showJoy=true}
      this.aimPad=hasAim||hasFire;
      if(this.aimPad)this.aim.classList.add('on');
      if(this.showJoy)this.joy.classList.add('on');
    },

    buildRob(){
      const s=(G.mode&&G.mode.s)||{};
      const type=s.type||'';
      if(type==='keypad'){
        for(let i=1;i<=9;i++)this.addBtn(String(i),{code:'Digit'+i});
        this.addBtn('0',{code:'Digit0'});
        this.addBtn('放弃',{code:'Escape'});
        return;
      }
      if(type==='morse'||type==='wires'){
        [1,2,3,4].forEach(i=>this.addBtn(String(i),{code:'Digit'+i}));
        this.addBtn('放弃',{code:'Escape'});
        return;
      }
      // timing / dial / laser
      this.addBtn(type==='timing'?'卡准':'确定',{code:'Space',primary:true});
      this.addBtn('放弃',{code:'Escape'});
      const rows=this.rows||[];
      if(rows.some(r=>/A\s*\/\s*D/.test(String((r&&r[0])||'')))){
        this.joyCodes={l:'KeyA',r:'KeyD'};this.showJoy=true;
        this.joy.classList.add('on');
      }
    },

    /* ---------- 自动瞄准（触屏无鼠标时朝面向方向，开火时吸附敌人） ---------- */
    autoAim(force){
      if(this.aimActive||!this.aimPad)return;
      if(typeof G==='undefined'||G.state!=='play')return;
      const m=G.mode,s=m&&m.s;
      if(!s||!s.p||s.camX==null)return;
      const p=s.p;
      if(this.fireDown||force){
        let best=null,bd=700;
        for(const e of (s.es||[])){
          if(!e||e.dead)continue;
          const dx=e.x-p.x;
          if(dx*(p.face||1)<=-40)continue; // 只吸面前的敌人
          const d=Math.abs(dx);
          if(d<bd){bd=d;best=e}
        }
        if(best){
          IN.mx=clamp(best.x-(s.camX||0),10,W()-10);
          IN.my=clamp(H()*.8+(best.y||0)-56,10,H()-10);
          return;
        }
      }
      IN.mx=clamp(p.x-(s.camX||0)+(p.face||1)*230,10,W()-10);
      IN.my=clamp(H()*.8+(p.y||0)-64,10,H()-10);
    },

    /* ---------- 显隐与节拍 ---------- */
    shouldShow(){
      if(typeof G==='undefined')return false;
      if(G.modal||document.querySelector('.panel,#hubpage,#mmenu,#charsel'))return false;
      const st=G.state;
      return st==='play'||st==='roam'||st==='rob'||st==='exam'||st==='cut';
    },
    signature(){
      const st=typeof G!=='undefined'?G.state:'';
      let s=st;
      if(G.mode&&G.mode.s&&G.mode.s.type)s+='|'+G.mode.s.type;
      return s+'|'+this.rowsVer;
    },
    tick(){
      requestAnimationFrame(()=>this.tick());
      if(!this.root)return;
      const show=this.shouldShow()&&!document.body.classList.contains('portrait');
      if(show!==this.shown){
        this.shown=show;
        this.root.classList.toggle('on',show);
        if(!show)this.releaseAll();
        else this.sig='';
      }
      if(!show)return;
      const sig=this.signature();
      if(sig!==this.sig){this.sig=sig;this.rebuild()}
      this.autoAim();
    }
  };

  window.TOUCH=TOUCH;
  TOUCH.init();

  /* ---------- 竖屏提示 ---------- */
  if(!document.getElementById('rotatehint')){
    const tip=el(`<div id="rotatehint"><div class="rh-ico">▭</div><div class="rh-t">请横屏游玩</div><div class="rh-s">天生杀手 · 安卓横屏适配</div></div>`);
    document.body.appendChild(tip);
  }
})();
