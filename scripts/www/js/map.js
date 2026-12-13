/* ================= map.js 校园地图 + 主菜单 + 故事选关 ================= */
'use strict';
/* 开发者选项状态：开启后弹出高危重置确认 */
let DEV_OPT_ON=false;
/* 全屏选人：左侧漫画式脸部特写（每个角色不同表情动作）
   三个动作：范家轩吐舌头、杨嘉凯玩枪、刘鑫博耸肩 —— 重做，确保动作正确自然 */
function drawComicFace(c,id,t,w,h){
  const mc=CH[id],cx=w*.5,cy=h*.5,R=Math.min(w*.42,h*.32);
  // 耸肩幅度（刘鑫博专用）：双肩上下起伏
  const shr=id==='xinbo'?Math.abs(Math.sin(t*2.4))*R*.14:0;
  // 肩膀 / 衣服（耸肩时双肩抬起）
  c.fillStyle=mc.c2;
  c.beginPath();c.ellipse(cx,cy+R*2.1-shr,R*1.7,R*1.15,0,0,7);c.fill();
  c.fillStyle=mc.c;
  c.beginPath();c.moveTo(cx-R*1.05,cy+R*2.3-shr);c.lineTo(cx-R*.36,cy+R*1.18-shr);c.lineTo(cx+R*.36,cy+R*1.18+shr);c.lineTo(cx+R*1.05,cy+R*2.3+shr);c.closePath();c.fill();
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.moveTo(cx,cy+R*1.2);c.lineTo(cx+R*.36,cy+R*1.2+shr);c.lineTo(cx+.2*R,cy+R*2.3+shr);c.closePath();c.fill();
  // 脖子
  c.fillStyle='#c99a72';c.fillRect(cx-R*.23,cy+R*.62-shr*.5,R*.46,R*.6+shr*.5);
  // 耸肩时的斜方肌隆起
  if(id==='xinbo'){
    c.fillStyle=mc.c;
    c.beginPath();c.ellipse(cx-R*.7,cy+R*1.1-shr,R*.32,R*.22,0,0,7);c.fill();
    c.beginPath();c.ellipse(cx+R*.7,cy+R*1.1+shr,R*.32,R*.22,0,0,7);c.fill();
  }
  // 刘鑫博耸肩：双手摊开在肩膀两侧
  if(id==='xinbo'){
    const hy=cy+R*1.0-shr*1.6;
    // 前臂（从肩到手掌）
    c.strokeStyle=mc.c;c.lineWidth=R*.16;c.lineCap='round';
    c.beginPath();c.moveTo(cx-R*.55,cy+R*1.12-shr);c.quadraticCurveTo(cx-R*1.0,hy,cx-R*1.18,hy-R*.1);c.stroke();
    c.beginPath();c.moveTo(cx+R*.55,cy+R*1.12+shr);c.quadraticCurveTo(cx+R*1.0,hy,cx+R*1.18,hy-R*.1);c.stroke();
    // 手掌（摊开，掌心朝前）
    c.fillStyle='#d9ad84';
    c.beginPath();c.ellipse(cx-R*1.2,hy-R*.1,R*.16,R*.2,-.3,0,7);c.fill();
    c.beginPath();c.ellipse(cx+R*1.2,hy-R*.1,R*.16,R*.2,.3,0,7);c.fill();
    // 问号 / 省略号气泡
    c.fillStyle='rgba(143,208,255,.85)';c.font='900 '+Math.round(R*.55)+'px "PingFang SC",sans-serif';c.textAlign='center';
    c.fillText('?',cx-R*1.45,hy-R*.5);
  }
  // 耳朵
  c.fillStyle='#d9ad84';
  c.beginPath();c.ellipse(cx-R*.76,cy+R*.18,R*.15,R*.24,0,0,7);c.fill();
  c.beginPath();c.ellipse(cx+R*.76,cy+R*.18,R*.15,R*.24,0,0,7);c.fill();
  // 脸
  const fg=c.createRadialGradient(cx-R*.2,cy-R*.2,R*.2,cx,cy,R);
  fg.addColorStop(0,'#f0d3b0');fg.addColorStop(1,'#c99a72');
  c.fillStyle=fg;
  c.beginPath();c.ellipse(cx,cy,R*.8,R,0,0,7);c.fill();
  // 下颌阴影
  c.fillStyle='rgba(120,70,40,.18)';
  c.beginPath();c.ellipse(cx,cy+R*.58,R*.5,R*.24,0,0,7);c.fill();
  // 头发（三种风格）
  c.fillStyle=id==='xinbo'?'#2a2a2a':id==='jiakai'?'#4a3524':'#1f1a17';
  if(id==='jiaxuan'){
    c.beginPath();c.arc(cx,cy-R*.22,R*.86,Math.PI*1.02,Math.PI*1.98);c.lineTo(cx+R*.7,cy-R*.4);c.lineTo(cx+R*.3,cy-R*.55);c.lineTo(cx-R*.1,cy-R*.42);c.lineTo(cx-R*.5,cy-R*.62);c.closePath();c.fill();
    // 红色头带
    c.fillStyle='#c03030';c.fillRect(cx-R*.76,cy-R*.36,R*1.52,R*.13);
  }else if(id==='jiakai'){
    c.beginPath();c.moveTo(cx-R*.82,cy-R*.1);c.lineTo(cx-R*.5,cy-R*1.05);c.lineTo(cx-R*.1,cy-R*.7);c.lineTo(cx+R*.2,cy-R*1.12);c.lineTo(cx+R*.55,cy-R*.72);c.lineTo(cx+R*.82,cy-R*.2);c.lineTo(cx+R*.6,cy-R*.38);c.lineTo(cx-R*.6,cy-R*.34);c.closePath();c.fill();
  }else{
    c.beginPath();c.ellipse(cx,cy-R*.42,R*.86,R*.62,0,Math.PI,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(cx-R*.86,cy-R*.38);c.lineTo(cx-R*.62,cy+R*.12);c.lineTo(cx-R*.42,cy-R*.42);c.closePath();c.fill();
  }
  // 眉毛
  const browY=cy-R*.26;
  c.strokeStyle=id==='xinbo'?'#4a4a4a':'#2a211a';c.lineWidth=Math.max(2,R*.055);c.lineCap='round';
  if(id==='jiakai'){
    c.beginPath();c.moveTo(cx-R*.42,browY-R*.04);c.lineTo(cx-R*.14,browY-R*.12);c.stroke();
    c.beginPath();c.moveTo(cx+R*.14,browY-R*.12);c.lineTo(cx+R*.42,browY-R*.02);c.stroke();
  }else{
    c.beginPath();c.moveTo(cx-R*.44,browY);c.lineTo(cx-R*.16,browY-R*.05);c.stroke();
    c.beginPath();c.moveTo(cx+R*.16,browY-R*.05);c.lineTo(cx+R*.44,browY);c.stroke();
  }
  // 眼睛
  const blink=(t*1.7)%5>4.75;
  const eyeY=cy-R*.06,eyeDX=R*.3;
  const drawEye=(ex)=>{
    if(blink){c.strokeStyle='#2a211a';c.lineWidth=3;c.beginPath();c.moveTo(ex-R*.11,eyeY);c.lineTo(ex+R*.11,eyeY);c.stroke();return}
    c.fillStyle='#fff';c.beginPath();c.ellipse(ex,eyeY,R*.13,R*.09,0,0,7);c.fill();
    c.fillStyle=id==='jiakai'?'#8a5a2a':'#2a3a4a';
    c.beginPath();c.arc(ex,eyeY,R*.055,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(ex-R*.02,eyeY-R*.02,R*.018,0,7);c.fill();
  };
  if(id==='jiakai'&&t%4<2){ // 单眼眨
    c.strokeStyle='#2a211a';c.lineWidth=3;c.beginPath();c.moveTo(cx-eyeDX-R*.11,eyeY);c.lineTo(cx-eyeDX+R*.11,eyeY);c.stroke();
    drawEye(cx+eyeDX);
  }else{drawEye(cx-eyeDX);drawEye(cx+eyeDX)}
  // 鼻子
  c.strokeStyle='rgba(120,70,40,.55)';c.lineWidth=Math.max(2,R*.04);
  c.beginPath();c.moveTo(cx+R*.02,eyeY+R*.16);c.quadraticCurveTo(cx+R*.09,eyeY+R*.3,cx-R*.02,eyeY+R*.34);c.stroke();
  // ===== 嘴 / 表情动作（重做）=====
  const my=cy+R*.44;
  if(id==='jiaxuan'){
    // 吐舌头：张嘴 + 舌头从嘴里伸出，配合坏笑眯眼
    const wig=Math.sin(t*5)*R*.03;
    // 张开的嘴（深色口腔）
    c.fillStyle='#3a1414';
    c.beginPath();c.ellipse(cx+R*.05,my,R*.2,R*.12,0,0,7);c.fill();
    // 舌头（从口腔内向下伸出，舌尖圆润）
    c.fillStyle='#d96a6a';
    c.beginPath();
    c.moveTo(cx-R*.06,my-R*.02);
    c.quadraticCurveTo(cx-R*.04,my+R*.22+wig,cx+R*.08,my+R*.2+wig);
    c.quadraticCurveTo(cx+R*.18,my+R*.18+wig,cx+R*.14,my-R*.02);
    c.closePath();c.fill();
    // 舌中缝
    c.strokeStyle='#a84545';c.lineWidth=1.5;
    c.beginPath();c.moveTo(cx+R*.04,my-R*.01);c.lineTo(cx+R*.06,my+R*.16+wig);c.stroke();
    // 上唇（盖在舌头上沿）
    c.strokeStyle='#7a3a3a';c.lineWidth=2.5;
    c.beginPath();c.moveTo(cx-R*.16,my-R*.08);c.quadraticCurveTo(cx+R*.02,my-R*.14,cx+R*.2,my-R*.08);c.stroke();
  }else if(id==='jiakai'){
    // 玩枪：手里转一把手枪，枪随旋转，咧嘴坏笑
    c.strokeStyle='#5a2a2a';c.lineWidth=Math.max(2,R*.045);
    c.beginPath();c.arc(cx+R*.02,my-R*.02,R*.22,.15,Math.PI-.15);c.stroke();
    c.fillStyle='#fff';c.fillRect(cx-R*.12,my,R*.2,R*.06);
    // 手（在脸侧，握枪）
    const gx=cx+R*.62, gy=cy+R*.34;
    const spin=Math.sin(t*4)*.7;         // 枪旋转角度
    c.save();c.translate(gx,gy);c.rotate(spin);
    // 手掌
    c.fillStyle='#d9ad84';
    c.beginPath();c.ellipse(0,0,R*.16,R*.2,0,0,7);c.fill();
    // 手枪（在手中，旋转）
    c.fillStyle='#2a2d33';
    c.fillRect(-R*.06,-R*.12,R*.14,R*.3);       // 握把
    c.fillRect(-R*.02,-R*.34,R*.3,R*.1);         // 枪管
    c.fillStyle='#4a4f58';
    c.fillRect(-R*.02,-R*.3,R*.08,R*.06);        // 准星/滑套
    c.fillStyle='#1a1d22';
    c.fillRect(R*.06,-R*.06,R*.05,R*.04);        // 扳机护圈
    c.restore();
    // 旋转残影
    c.strokeStyle='rgba(255,210,90,'+(.3+.3*Math.abs(Math.sin(t*4)))+')';c.lineWidth=1.5;
    c.beginPath();c.arc(gx,gy,R*.34,-.8+spin,.8+spin);c.stroke();
  }else{
    // 耸肩：无奈歪嘴 + 双手已在上面画出，嘴呈「不知道」的撇嘴
    c.strokeStyle='#5a2a2a';c.lineWidth=Math.max(2,R*.04);
    c.beginPath();c.moveTo(cx-R*.18,my+R*.03);c.quadraticCurveTo(cx,my-R*.04,cx+R*.2,my+R*.02);c.stroke();
    // 汗滴（无奈）
    const sy=cy-R*.55+Math.sin(t*3)*R*.04;
    c.fillStyle='rgba(143,208,255,.75)';c.beginPath();c.ellipse(cx+R*.52,sy,R*.04,R*.07,0,0,7);c.fill();
  }
  // 漫画排线阴影
  c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=1;
  for(let i=0;i<7;i++){c.beginPath();c.moveTo(cx-R*.62+i*R*.04,cy+R*.2);c.lineTo(cx-R*.72+i*R*.04,cy+R*.5);c.stroke()}
  // 拟声 / 表情符号
  c.textAlign='center';
  if(id==='jiaxuan'&&t%6<1.2){c.fillStyle='rgba(255,210,90,.8)';c.font='900 24px "PingFang SC",sans-serif';c.fillText('嘿嘿',cx+R*.82,cy-R*.7)}
  if(id==='jiakai'&&t%6>3&&t%6<4.4){c.fillStyle='rgba(255,179,71,.8)';c.font='900 22px "PingFang SC",sans-serif';c.fillText('咔哒',cx+R*.92,cy-R*.5)}
  if(id==='xinbo'&&t%7<1.4){c.fillStyle='rgba(143,208,255,.8)';c.font='900 22px "PingFang SC",sans-serif';c.fillText('唉……',cx+R*.9,cy-R*.66)}
}
const MAP={
  W:1680,H:1040,
  locs:[
    {id:'chaoxi',n:'范家轩的修车行',x:300,y:240,w:180,h:120,c:'#4aa3ff',d:'范家轩藏了九年的破车行'},
    {id:'canteen',n:'老仓库',x:1230,y:720,w:220,h:140,c:'#a3121c',d:'九年前那场劫案'},
    {id:'storage',n:'地下保险库',x:880,y:250,w:190,h:120,c:'#d8c478',d:'被扣押的赃物都锁在这'},
    {id:'lichun',n:'李春雷典当行',x:470,y:600,w:190,h:120,c:'#7fe08a',d:'刘鑫博跑腿讨债的地方'},
    {id:'zhengjiao',n:'警局分局',x:1330,y:240,w:200,h:130,c:'#ff4747',d:'乌鸡的地盘'},
    {id:'playground',n:'篮球场',x:760,y:820,w:340,h:170,c:'#7fe08a',d:'盯梢与追逐'},
    {id:'home',n:'杨嘉凯的安全屋',x:180,y:850,w:170,h:120,c:'#ffb347',d:'看着安稳的窝'},
    {id:'cliff',n:'后山断崖',x:1490,y:880,w:150,h:120,c:'#c58bff',d:'结局之路'},
    {id:'grave',n:'老仓库后冢',x:1100,y:910,w:120,h:80,c:'#80796d',d:'「杨嘉凯」的墓碑'}
  ],
  focus:{x:840,y:520,z:1},cur:{x:840,y:520,z:1},
  setFocus(id,z=1.6){const l=this.locs.find(l=>l.id===id);if(!l)return;this.focus={x:l.x+l.w/2,y:l.y+l.h/2,z};this.curLoc=l;
    const p=$('#locplate');if(p){p.querySelector('.ln').textContent=l.n;p.querySelector('.ld').textContent=l.d}},
  reset(){this.focus={x:840,y:520,z:1};this.curLoc=null;const p=$('#locplate');if(p){p.querySelector('.ln').textContent='圣洛全景';p.querySelector('.ld').textContent='选择左侧菜单开始'}},
  update(){this.cur.x=lerp(this.cur.x,this.focus.x,.06);this.cur.y=lerp(this.cur.y,this.focus.y,.06);this.cur.z=lerp(this.cur.z,this.focus.z,.06)},
  draw(){
    const w=W(),h=H();
    ctx.fillStyle='#0d1210';ctx.fillRect(0,0,w,h);
    this.update();
    const z=this.cur.z*(Math.min(w,h)/900);
    ctx.save();
    ctx.translate(w/2,h/2);ctx.scale(z,z);ctx.translate(-this.cur.x,-this.cur.y);
    // 草地底（柔和提亮，避免沉闷）
    ctx.fillStyle='#18241c';ctx.fillRect(-400,-400,this.W+800,this.H+800);
    // 草地纹理色块（细腻质感）
    for(let i=0;i<130;i++){const tx=(i*211)%1700-40,ty=(i*157)%1080-40;
      ctx.fillStyle=i%2?'rgba(255,255,255,.012)':'rgba(0,0,0,.05)';
      ctx.beginPath();ctx.arc(tx,ty,30+(i%5)*16,0,7);ctx.fill()}
    // 道路
    ctx.strokeStyle='#2c2c26';ctx.lineWidth=34;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(390,300);ctx.lineTo(880,310);ctx.lineTo(1330,305);ctx.stroke();
    ctx.beginPath();ctx.moveTo(565,600);ctx.lineTo(880,370);ctx.stroke();
    ctx.beginPath();ctx.moveTo(565,660);ctx.lineTo(760,850);ctx.lineTo(1100,830);ctx.lineTo(1340,790);ctx.stroke();
    ctx.beginPath();ctx.moveTo(265,910);ctx.lineTo(565,660);ctx.stroke();
    ctx.beginPath();ctx.moveTo(1160,950);ctx.lineTo(1340,860);ctx.lineTo(1490,940);ctx.stroke();
    ctx.beginPath();ctx.moveTo(1430,370);ctx.lineTo(1440,790);ctx.stroke();
    // 道路中线（细节）
    ctx.strokeStyle='rgba(216,200,150,.26)';ctx.lineWidth=2;ctx.setLineDash([16,22]);
    ctx.beginPath();ctx.moveTo(390,300);ctx.lineTo(880,310);ctx.lineTo(1330,305);ctx.stroke();
    ctx.beginPath();ctx.moveTo(565,660);ctx.lineTo(760,850);ctx.lineTo(1100,830);ctx.lineTo(1340,790);ctx.stroke();
    ctx.setLineDash([]);
    // 公路（底部）
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=56;ctx.beginPath();ctx.moveTo(-100,1010);ctx.lineTo(1780,1010);ctx.stroke();
    ctx.strokeStyle='#d8c478';ctx.lineWidth=3;ctx.setLineDash([26,30]);ctx.beginPath();ctx.moveTo(-100,1010);ctx.lineTo(1780,1010);ctx.stroke();ctx.setLineDash([]);
    // 树木
    for(let i=0;i<40;i++){const tx=(i*173)%1600+20,ty=(i*257)%900+30;
      ctx.fillStyle=i%3?'#1e3325':'#24402c';ctx.beginPath();ctx.arc(tx,ty,12+(i%4)*4,0,7);ctx.fill()}
    // 彩色花坛（花瓶意象）
    const vc=['#ff7fb1','#4aa3ff','#7fe08a','#c58bff','#ffb347'];
    for(let i=0;i<12;i++){ctx.fillStyle=vc[i%5];ctx.beginPath();ctx.arc(620+i*36,470+Math.sin(i)*14,6,0,7);ctx.fill()}
    // 建筑
    for(const l of this.locs){
      // 地面投影
      ctx.fillStyle='rgba(0,0,0,.38)';ctx.fillRect(l.x-2,l.y+l.h,l.w+14,10);
      ctx.fillStyle='#14161a';ctx.fillRect(l.x-5,l.y-5,l.w+10,l.h+10);
      const g=ctx.createLinearGradient(l.x,l.y,l.x,l.y+l.h);
      g.addColorStop(0,l.c+'44');g.addColorStop(1,l.c+'18');
      ctx.fillStyle=g;ctx.fillRect(l.x,l.y,l.w,l.h);
      // 屋顶高光
      ctx.fillStyle='rgba(255,255,255,.10)';ctx.fillRect(l.x,l.y,l.w,5);
      // 窗户（暖光，错落点亮）
      for(let wy=l.y+16;wy<l.y+l.h-14;wy+=24)for(let wx=l.x+12;wx<l.x+l.w-12;wx+=26){
        const lit=((wx*7+wy*13)%5)<2;
        ctx.fillStyle=lit?'rgba(255,214,150,.5)':'rgba(255,255,255,.06)';
        ctx.fillRect(wx,wy,12,14);
      }
      ctx.strokeStyle=l.c;ctx.lineWidth=2;ctx.strokeRect(l.x,l.y,l.w,l.h);
      ctx.strokeStyle=l.c+'44';ctx.beginPath();ctx.moveTo(l.x,l.y+l.h*.35);ctx.lineTo(l.x+l.w,l.y+l.h*.35);ctx.stroke();
      const hot=this.curLoc===l;
      ctx.font=`900 ${hot?26:20}px "PingFang SC","Microsoft YaHei",sans-serif`;
      ctx.textAlign='center';ctx.fillStyle=hot?'#fff':l.c;
      ctx.shadowColor=l.c;ctx.shadowBlur=hot?22:8;
      ctx.fillText(l.n,l.x+l.w/2,l.y+l.h/2+8);ctx.shadowBlur=0;
      if(hot){const p=(Math.sin(performance.now()/280)+1)/2;ctx.strokeStyle=`rgba(255,255,255,${.3+p*.5})`;ctx.lineWidth=3;ctx.strokeRect(l.x-8,l.y-8,l.w+16,l.h+16)}
    }
    // 操场跑道
    ctx.strokeStyle='#a3121c88';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(930,905,190,90,0,0,7);ctx.stroke();
    ctx.restore();
    // 暗角
    const vg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.9);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  },
  // 过场对话时的背景：按章节切换到不同场景（不再是同一张旧操场）
  drawBackdrop(){SCENES.draw(SCENES.byChapter(G.chapter))}
};

/* ================= 过场场景：每章独立背景 + 车辆/道具 ================= */
const SCENES={
  ids:['canteen','chaoxi','lichun','storage','playground','storage','storage','grave','zhengjiao','cliff'],
  byChapter(i){return this.ids[clamp(i||0,0,this.ids.length-1)]},
  car(x,y,c,flip=1,scale=1){
    ctx.save();ctx.translate(x,y);ctx.scale(flip*scale,scale);
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(0,20,62,10,0,0,7);ctx.fill();
    ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-70,-8,140,36,10);ctx.fill();
    ctx.beginPath();ctx.moveTo(-44,-8);ctx.lineTo(-26,-30);ctx.lineTo(30,-30);ctx.lineTo(48,-8);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(150,200,230,.55)';ctx.fillRect(-26,-26,54,16);
    ctx.fillStyle='#0d0d0d';[-42,36].forEach(wx=>{ctx.beginPath();ctx.arc(wx,26,10,0,7);ctx.fill()});
    ctx.fillStyle='#ffeaa0';ctx.fillRect(64,2,8,7);
    ctx.fillStyle='#ff4747';ctx.fillRect(-72,2,6,7);
    ctx.restore();
  },
  draw(id){
    const w=W(),h=H(),t=performance.now()/1000;
    const cam=Math.sin(t*.18)*10;
    ctx.save();ctx.translate(cam,0);
    if(id==='canteen'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#241a16');g.addColorStop(.55,'#1a1310');g.addColorStop(1,'#0d0908');
      ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 后墙瓷砖
      ctx.strokeStyle='rgba(120,90,60,.18)';ctx.lineWidth=1;
      for(let x=0;x<w;x+=64){ctx.beginPath();ctx.moveTo(x,h*.62);ctx.lineTo(x,0);ctx.stroke()}
      for(let y=0;y<h*.62;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
      // 月亮窗
      ctx.fillStyle='#0d1a28';ctx.fillRect(w*.66,h*.10,w*.22,h*.30);
      ctx.fillStyle='rgba(180,210,240,.9)';ctx.beginPath();ctx.arc(w*.74,h*.21,26,0,7);ctx.fill();
      ctx.fillStyle='rgba(180,210,240,.08)';ctx.beginPath();ctx.arc(w*.74,h*.21,60,0,7);ctx.fill();
      // 窗外的警车
      this.car(w*.78,h*.255,'#1d3550',-1,1.5);
      // 吊灯
      for(const lx of [w*.25,w*.5,w*.8]){
        ctx.strokeStyle='#3a2a1e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx,h*.12);ctx.stroke();
        const lg=ctx.createRadialGradient(lx,h*.14,4,lx,h*.14,110);
        lg.addColorStop(0,'rgba(255,190,110,.35)');lg.addColorStop(1,'rgba(255,190,110,0)');
        ctx.fillStyle=lg;ctx.beginPath();ctx.arc(lx,h*.14,110,0,7);ctx.fill();
        ctx.fillStyle='#ffcf8a';ctx.beginPath();ctx.arc(lx,h*.14,6,0,7);ctx.fill();
      }
      // 长桌
      for(let i=0;i<3;i++){
        const ty=h*.48+i*70;
        ctx.fillStyle='#3a2a1e';ctx.fillRect(w*.12,ty,w*.5,12);
        ctx.fillStyle='#2a1e15';ctx.fillRect(w*.15,ty+12,10,54);ctx.fillRect(w*.58,ty+12,10,54);
        // 酸奶瓶
        for(let k=0;k<4;k++){ctx.fillStyle='rgba(240,240,235,.75)';ctx.fillRect(w*.2+k*46,ty-22,12,22);
          ctx.fillStyle='#c03030';ctx.fillRect(w*.2+k*46,ty-14,12,5)}
      }
      // 蒸汽
      for(let i=0;i<18;i++){
        const sy=(h*.5+Math.sin(t*.7+i)*30+((t*26+i*37)%(h*.5)));
        ctx.fillStyle=`rgba(255,240,220,${.05+((i%3)*.02)})`;
        ctx.beginPath();ctx.arc(w*.3+Math.sin(t+i)*20,sy,8+(i%4)*3,0,7);ctx.fill();
      }
    }else if(id==='chaoxi'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#1b2430');g.addColorStop(.6,'#131a24');g.addColorStop(1,'#0a0e13');
      ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 大窗 + 城市
      ctx.fillStyle='#0a111b';ctx.fillRect(w*.55,h*.12,w*.38,h*.44);
      ctx.fillStyle='#0e1522';
      for(let i=0;i<9;i++){const bx=w*.55+i*w*.045;ctx.fillRect(bx,h*.28+((i*37)%60),w*.03,h*.3)}
      ctx.fillStyle='rgba(255,200,120,.5)';
      for(let i=0;i<26;i++){const bx=w*.56+((i*71)%(w*.35)),by=h*.3+((i*53)%(h*.22));ctx.fillRect(bx,by,3,3)}
      // 雨
      ctx.strokeStyle='rgba(160,200,240,.18)';ctx.lineWidth=1;
      for(let i=0;i<40;i++){const rx=(i*97+t*160)%w,ry=(i*61+t*300)%h*.5;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-4,ry+18);ctx.stroke()}
      // 办公桌 + 电脑
      for(let i=0;i<3;i++){
        const dx=w*.08+i*w*.24;
        ctx.fillStyle='#2b333d';ctx.fillRect(dx,h*.62,w*.2,14);
        ctx.fillStyle='#1c232b';ctx.fillRect(dx+8,h*.66,10,h*.2);
        ctx.fillStyle='#0d1117';ctx.fillRect(dx+w*.05,h*.5,w*.1,h*.12);
        ctx.fillStyle='rgba(90,180,255,.25)';ctx.fillRect(dx+w*.055,h*.505,w*.09,h*.11);
        ctx.fillStyle='#d8c478';ctx.fillRect(dx+w*.02,h*.6,w*.04,h*.03);
      }
      // 酸奶架子
      ctx.fillStyle='#3a4250';ctx.fillRect(w*.05,h*.2,26,h*.3);
      for(let k=0;k<5;k++){ctx.fillStyle='rgba(235,235,225,.8)';ctx.fillRect(w*.05+3,h*.22+k*26,20,18)}
      // 吊灯
      ctx.fillStyle='rgba(200,225,255,.09)';ctx.beginPath();ctx.arc(w*.45,0,h*.4,0,7);ctx.fill();
    }else if(id==='lichun'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#20242a');g.addColorStop(1,'#0e1013');ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 黑板
      ctx.fillStyle='#1c3328';ctx.fillRect(w*.06,h*.14,w*.5,h*.42);
      ctx.strokeStyle='#5a4a30';ctx.lineWidth=6;ctx.strokeRect(w*.06,h*.14,w*.5,h*.42);
      ctx.strokeStyle='rgba(230,240,230,.35)';ctx.lineWidth=2;
      for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(w*.1+i*10,h*.2+i*26);ctx.lineTo(w*.3+i*14,h*.2+i*26);ctx.stroke()}
      ctx.beginPath();ctx.arc(w*.45,h*.3,26,0,7);ctx.stroke();
      // 窗外黑车
      ctx.fillStyle='#0b0d12';ctx.fillRect(w*.64,h*.14,w*.3,h*.34);
      this.car(w*.8,h*.36,'#15171c',-1,1.3);
      // 办公桌
      ctx.fillStyle='#4a3a28';ctx.fillRect(w*.12,h*.66,w*.55,18);
      ctx.fillStyle='#2e2418';ctx.fillRect(w*.16,h*.7,14,h*.24);ctx.fillRect(w*.62,h*.7,14,h*.24);
      // 作业本
      for(let i=0;i<7;i++){ctx.fillStyle=['#e8e2d0','#d8c478','#c9c2b2'][i%3];
        ctx.save();ctx.translate(w*.2+i*26,h*.62-i*3);ctx.rotate((i%3-1)*.06);ctx.fillRect(0,0,34,8);ctx.restore()}
      // 椅子
      ctx.fillStyle='#20262c';ctx.fillRect(w*.4,h*.78,w*.12,h*.1);
    }else if(id==='storage'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#191c22');g.addColorStop(1,'#0b0d10');ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 货架
      for(let i=0;i<3;i++){
        const sx=w*.08+i*w*.3;
        ctx.fillStyle='#3a4048';ctx.fillRect(sx,h*.18,18,h*.62);
        ctx.fillStyle='#4a5159';ctx.fillRect(sx,h*.24,w*.22,10);ctx.fillRect(sx,h*.44,w*.22,10);ctx.fillRect(sx,h*.64,w*.22,10);
        for(let k=0;k<4;k++){
          ctx.fillStyle=['#8a6a3a','#6a7a8a','#8a8a6a'][(i+k)%3];
          ctx.fillRect(sx+10+k*34,h*.18+6,26,20);
          ctx.fillRect(sx+14+k*34,h*.38+6,24,18);
          ctx.fillRect(sx+8+k*34,h*.58+6,28,20);
        }
      }
      // 保险柜 + 魔方
      ctx.fillStyle='#2c3138';ctx.fillRect(w*.72,h*.56,w*.14,h*.24);
      ctx.fillStyle='#3c424b';ctx.fillRect(w*.735,h*.58,w*.11,h*.2);
      ctx.strokeStyle='#d8c478';ctx.lineWidth=3;ctx.beginPath();ctx.arc(w*.79,h*.69,14,0,7);ctx.stroke();
      // 魔方发光
      const mg=ctx.createRadialGradient(w*.79,h*.65,2,w*.79,h*.65,60);
      mg.addColorStop(0,'rgba(120,220,255,.35)');mg.addColorStop(1,'rgba(120,220,255,0)');
      ctx.fillStyle=mg;ctx.beginPath();ctx.arc(w*.79,h*.65,60,0,7);ctx.fill();
      // 灯泡
      ctx.strokeStyle='#3a3a3a';ctx.beginPath();ctx.moveTo(w*.45,0);ctx.lineTo(w*.45,h*.1);ctx.stroke();
      ctx.fillStyle='rgba(255,220,150,.9)';ctx.beginPath();ctx.arc(w*.45,h*.12,8,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,220,150,.10)';ctx.beginPath();ctx.arc(w*.45,h*.12,150,0,7);ctx.fill();
    }else if(id==='playground'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#2b3a4a');g.addColorStop(.5,'#3d4a54');g.addColorStop(1,'#1a1d18');ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 教学楼
      ctx.fillStyle='#22282e';ctx.fillRect(w*.05,h*.16,w*.55,h*.34);
      ctx.fillStyle='rgba(255,220,140,.28)';
      for(let i=0;i<8;i++)for(let j=0;j<3;j++)ctx.fillRect(w*.07+i*w*.065,h*.2+j*w*.055,w*.04,w*.035);
      // 跑道
      ctx.fillStyle='#5a2a24';ctx.fillRect(0,h*.62,w,h*.38);
      ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=3;
      for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(w*.5,h*.82,w*.42,h*.13,0,0,7);ctx.stroke()}
      // 球门
      ctx.strokeStyle='#d8d8d8';ctx.lineWidth=5;
      ctx.strokeRect(w*.78,h*.62,w*.1,h*.12);
      // 校车
      this.car(w*.2,h*.58,'#e0b030',1,1.6);
      // 树 + 围栏
      for(let i=0;i<14;i++){ctx.fillStyle='#1c2a1e';ctx.fillRect(i*w*.08,h*.5,6,h*.1);
        ctx.fillStyle='#243a28';ctx.beginPath();ctx.arc(i*w*.08+3,h*.5,18,0,7);ctx.fill()}
    }else if(id==='grave'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#0b1020');g.addColorStop(.7,'#141a1a');g.addColorStop(1,'#080a08');ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 月
      ctx.fillStyle='rgba(220,230,245,.9)';ctx.beginPath();ctx.arc(w*.76,h*.14,34,0,7);ctx.fill();
      ctx.fillStyle='rgba(220,230,245,.08)';ctx.beginPath();ctx.arc(w*.76,h*.14,90,0,7);ctx.fill();
      // 枯树
      for(let i=0;i<9;i++){
        const tx=i*w*.12+20,th=h*(.18+(i%3)*.06);
        ctx.strokeStyle='#161a16';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(tx,h*.7);ctx.lineTo(tx,h*.7-th);ctx.stroke();
        ctx.lineWidth=3;
        for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(tx,h*.7-th*.6);ctx.lineTo(tx+(k%2?42:-42),h*.7-th*.6-k*22);ctx.stroke()}
      }
      // 坟 + 墓碑
      ctx.fillStyle='#201a14';ctx.beginPath();ctx.ellipse(w*.46,h*.76,110,26,0,0,7);ctx.fill();
      ctx.fillStyle='#4a4a48';ctx.fillRect(w*.43,h*.55,w*.06,h*.2);
      ctx.fillStyle='#6a6a66';ctx.fillRect(w*.43,h*.534,w*.06,10);
      ctx.fillStyle='#2a2a28';ctx.font='700 12px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('杨 凯',w*.46,h*.62);ctx.fillText('之墓',w*.46,h*.66);
      // 铲子
      ctx.strokeStyle='#7a5a3a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(w*.56,h*.7);ctx.lineTo(w*.6,h*.5);ctx.stroke();
      // 远处车灯
      ctx.fillStyle='rgba(255,240,180,.7)';ctx.beginPath();ctx.arc(w*.86,h*.55,5,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,240,180,.12)';ctx.beginPath();ctx.arc(w*.86,h*.55,40,0,7);ctx.fill();
      // 雾
      ctx.fillStyle='rgba(160,180,190,.05)';ctx.fillRect(0,h*.62,w,h*.24);
    }else if(id==='zhengjiao'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#2a1616');g.addColorStop(1,'#100b0b');ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 红旗 + 标语
      ctx.fillStyle='#8a1a1a';ctx.fillRect(w*.06,h*.1,w*.36,60);ctx.fillRect(w*.5,h*.1,w*.3,60);
      ctx.fillStyle='#ffe9a0';ctx.font='900 26px "PingFang SC",sans-serif';ctx.textAlign='center';
      ctx.fillText('警 局 分 局',w*.22,h*.12+40);ctx.fillText('有 牌 无 罪',w*.65,h*.12+40);
      // 窗外的黑色面包车
      ctx.fillStyle='#0b0b0d';ctx.fillRect(w*.62,h*.3,w*.33,h*.3);
      this.car(w*.78,h*.53,'#101216',1,1.5);
      // 办公桌
      ctx.fillStyle='#3a2420';ctx.fillRect(w*.1,h*.66,w*.6,18);
      ctx.fillStyle='#241615';ctx.fillRect(w*.12,h*.7,16,h*.22);ctx.fillRect(w*.66,h*.7,16,h*.22);
      // 档案
      for(let i=0;i<8;i++){ctx.fillStyle=['#c9b88a','#a89a70','#d8c8a0'][i%3];
        ctx.fillRect(w*.34+i*18,h*.6,14,10)}
      // 吊灯
      ctx.fillStyle='rgba(255,180,140,.08)';ctx.beginPath();ctx.arc(w*.4,h*.25,200,0,7);ctx.fill();
    }else if(id==='jewel'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#231a2c');g.addColorStop(.55,'#17121e');g.addColorStop(1,'#0b090e');
      ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 天花与吊灯
      ctx.fillStyle='#120e18';ctx.fillRect(0,0,w,h*.16);
      for(const lx of [w*.2,w*.42,w*.64,w*.86]){
        ctx.strokeStyle='#4a3a2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx,h*.14);ctx.stroke();
        const lg=ctx.createRadialGradient(lx,h*.16,2,lx,h*.16,90);
        lg.addColorStop(0,'rgba(255,230,170,.45)');lg.addColorStop(1,'rgba(255,230,170,0)');
        ctx.fillStyle=lg;ctx.beginPath();ctx.arc(lx,h*.16,90,0,7);ctx.fill();
        ctx.fillStyle='#ffe9b0';ctx.beginPath();ctx.arc(lx,h*.16,5,0,7);ctx.fill();
      }
      // 后墙展柜
      ctx.fillStyle='#1e1712';ctx.fillRect(w*.04,h*.2,w*.92,h*.3);
      for(let i=0;i<5;i++){
        const sx=w*.08+i*w*.18;
        ctx.fillStyle='rgba(120,200,220,.10)';ctx.fillRect(sx,h*.24,w*.14,h*.2);
        ctx.strokeStyle='rgba(216,196,120,.45)';ctx.lineWidth=2;ctx.strokeRect(sx,h*.24,w*.14,h*.2);
        for(let k=0;k<3;k++){
          ctx.fillStyle=['#9fe8ff','#ff9fd0','#ffe9a0'][(i+k)%3];
          ctx.beginPath();ctx.arc(sx+w*.04+k*w*.03,h*.31+(k%2)*10,4,0,7);ctx.fill();
        }
      }
      // 地面大理石反光
      ctx.fillStyle='#0f0c12';ctx.fillRect(0,h*.5,w,h*.5);
      ctx.fillStyle='rgba(216,196,120,.05)';
      for(let i=0;i<8;i++){ctx.beginPath();ctx.ellipse(w*.06+i*w*.13,h*.62,44,14,0,0,7);ctx.fill()}
      // 玻璃展台
      for(let i=0;i<3;i++){
        const cx=w*.18+i*w*.3;
        ctx.fillStyle='#241d16';ctx.fillRect(cx-40,h*.6,80,h*.16);
        ctx.fillStyle='rgba(160,220,255,.08)';ctx.fillRect(cx-38,h*.54,76,h*.1);
        ctx.strokeStyle='rgba(216,196,120,.4)';ctx.lineWidth=2;ctx.strokeRect(cx-38,h*.54,76,h*.1);
        ctx.fillStyle=['#9fe8ff','#ff9fd0','#ffe9a0'][i];ctx.beginPath();ctx.arc(cx,h*.59,6,0,7);ctx.fill();
      }
      // 警报灯
      const alarm=Math.sin(t*4)>0;
      ctx.fillStyle=alarm?'rgba(255,60,60,.55)':'rgba(255,60,60,.14)';
      ctx.beginPath();ctx.arc(w*.5,h*.18,10,0,7);ctx.fill();
      if(alarm){ctx.fillStyle='rgba(255,60,60,.06)';ctx.fillRect(0,0,w,h)}
    }else if(id==='dock'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#0a1626');g.addColorStop(.5,'#12222e');g.addColorStop(1,'#070c10');
      ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 海面与月光
      ctx.fillStyle='#0b1a26';ctx.fillRect(0,h*.58,w,h*.42);
      for(let i=0;i<26;i++){ctx.fillStyle=`rgba(150,200,240,${.04+(i%4)*.02})`;ctx.fillRect((i*97)%w,h*.6+((i*31)%(h*.36)),60,3)}
      ctx.fillStyle='rgba(220,235,255,.9)';ctx.beginPath();ctx.arc(w*.8,h*.16,26,0,7);ctx.fill();
      ctx.fillStyle='rgba(220,235,255,.07)';ctx.beginPath();ctx.arc(w*.8,h*.16,80,0,7);ctx.fill();
      // 吊机
      ctx.strokeStyle='#2b3a44';ctx.lineWidth=10;
      ctx.beginPath();ctx.moveTo(w*.14,h*.62);ctx.lineTo(w*.14,h*.18);ctx.lineTo(w*.5,h*.18);ctx.stroke();
      ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.44,h*.18);ctx.lineTo(w*.44,h*.36);ctx.stroke();
      ctx.fillStyle='#1e2a32';ctx.fillRect(w*.41,h*.36,26,14);
      // 集装箱
      for(let i=0;i<4;i++){
        const cx=w*.58+i*w*.11,cy=h*.62-(i%2)*40;
        ctx.fillStyle=['#a3121c','#1e4a58','#6a5a2a','#3a4a3a'][i];
        ctx.fillRect(cx,cy,w*.1,h*.12);
        ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=2;
        for(let k=1;k<4;k++){ctx.beginPath();ctx.moveTo(cx+k*w*.025,cy);ctx.lineTo(cx+k*w*.025,cy+h*.12);ctx.stroke()}
      }
      // 码头灯光
      for(let i=0;i<4;i++){
        const lx=w*.2+i*w*.24;
        ctx.fillStyle='rgba(255,200,120,.12)';ctx.beginPath();ctx.arc(lx,h*.3,50,0,7);ctx.fill();
        ctx.fillStyle='#2d2a33';ctx.fillRect(lx-2,h*.3,4,h*.18);
        ctx.fillStyle='#ffd98a';ctx.beginPath();ctx.arc(lx,h*.3,3,0,7);ctx.fill();
      }
      // 押运车
      this.car(w*.3,h*.66,'#2a3038',1,1.8);
      // 地面
      ctx.fillStyle='#0a0d10';ctx.fillRect(0,h*.72,w,h*.28);
      ctx.strokeStyle='rgba(216,196,120,.18)';ctx.lineWidth=3;ctx.setLineDash([26,30]);
      ctx.beginPath();ctx.moveTo(0,h*.82);ctx.lineTo(w,h*.82);ctx.stroke();ctx.setLineDash([]);
    }else if(id==='home'){
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#241d18');g.addColorStop(.6,'#191410');g.addColorStop(1,'#0c0907');
      ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 窗外城市灯火
      for(const wx of [w*.08,w*.72]){
        ctx.fillStyle='#0a1520';ctx.fillRect(wx,h*.12,w*.2,h*.26);
        for(let i=0;i<16;i++){
          ctx.fillStyle=i%3?'rgba(255,190,110,.55)':'rgba(140,200,255,.5)';
          ctx.fillRect(wx+((i*37)%Math.round(w*.18)),h*.16+((i*23)%Math.round(h*.18)),2,2);
        }
        ctx.strokeStyle='#3a2c22';ctx.lineWidth=3;ctx.strokeRect(wx,h*.12,w*.2,h*.26);
      }
      // 沙发
      ctx.fillStyle='#3a2b26';ctx.fillRect(w*.06,h*.58,w*.34,h*.16);
      ctx.fillStyle='#4a372f';ctx.fillRect(w*.06,h*.54,w*.34,h*.08);
      ctx.fillStyle='#2a1f1a';ctx.fillRect(w*.04,h*.62,w*.04,h*.2);ctx.fillRect(w*.38,h*.62,w*.04,h*.2);
      // 茶几与酒瓶
      ctx.fillStyle='#2a1c14';ctx.fillRect(w*.14,h*.76,w*.26,h*.03);
      ctx.fillStyle='#0f0b09';ctx.fillRect(w*.16,h*.79,6,h*.12);ctx.fillRect(w*.36,h*.79,6,h*.12);
      ctx.fillStyle='#6a8a5a';ctx.fillRect(w*.25,h*.69,10,22);
      // 台灯暖光
      ctx.fillStyle='rgba(255,180,110,.10)';ctx.beginPath();ctx.arc(w*.52,h*.5,170,0,7);ctx.fill();
      ctx.strokeStyle='#4a3a2a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(w*.52,h*.72);ctx.lineTo(w*.52,h*.5);ctx.stroke();
      ctx.fillStyle='#ffcf8a';ctx.beginPath();ctx.arc(w*.52,h*.49,9,0,7);ctx.fill();
      // 墙上照片（中间一张是伪人）
      for(let i=0;i<5;i++){
        const px=w*.64+i*w*.06,py=h*.34+(i%2)*18;
        ctx.fillStyle=i===2?'#d8c478':'#c9b88a';ctx.fillRect(px,py,34,42);
        ctx.fillStyle=i===2?'#2a3a4a':'#3a3026';ctx.fillRect(px+4,py+4,26,30);
      }
    }else{ // cliff
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#070b16');g.addColorStop(.55,'#101826');g.addColorStop(1,'#05070a');ctx.fillStyle=g;ctx.fillRect(-20,0,w+40,h);
      // 星
      for(let i=0;i<60;i++){ctx.fillStyle=`rgba(220,235,255,${.2+(i%5)*.1})`;ctx.fillRect((i*137)%w,(i*83)%(h*.45),1.5,1.5)}
      // 远处城市灯
      for(let i=0;i<70;i++){const bx=(i*97)%w,by=h*.48+((i*53)%(h*.2));
        ctx.fillStyle=i%3?'rgba(255,190,110,.5)':'rgba(140,200,255,.5)';ctx.fillRect(bx,by,2,2)}
      // 山崖
      ctx.fillStyle='#0c0f12';ctx.beginPath();ctx.moveTo(0,h*.5);ctx.lineTo(w*.3,h*.46);ctx.lineTo(w*.55,h*.6);ctx.lineTo(w,h*.52);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fill();
      // 盘山公路
      ctx.strokeStyle='#1c1c1c';ctx.lineWidth=90;ctx.beginPath();ctx.moveTo(-40,h*.78);ctx.quadraticCurveTo(w*.4,h*.62,w+40,h*.7);ctx.stroke();
      ctx.strokeStyle='#d8c478';ctx.lineWidth=3;ctx.setLineDash([30,26]);
      ctx.beginPath();ctx.moveTo(-40,h*.78);ctx.quadraticCurveTo(w*.4,h*.62,w+40,h*.7);ctx.stroke();ctx.setLineDash([]);
      // 护栏
      ctx.strokeStyle='#3a4048';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(-40,h*.72);ctx.quadraticCurveTo(w*.4,h*.56,w+40,h*.64);ctx.stroke();
      for(let i=0;i<10;i++){const gx=i*w*.11;ctx.beginPath();ctx.moveTo(gx,h*.72+Math.sin(i)*4);ctx.lineTo(gx,h*.78+Math.sin(i)*4);ctx.stroke()}
      // 油罐车
      this.car(w*.62,h*.66,'#c9ccd2',-1,2.1);
      ctx.fillStyle='#9aa3ae';ctx.beginPath();ctx.roundRect(w*.62-40,h*.66-46,84,30,10);ctx.fill();
      // 轿车
      this.car(w*.3,h*.73,'#1a1c22',1,1.6);
      // 崖边
      ctx.fillStyle='#05070a';ctx.beginPath();ctx.moveTo(w*.9,h*.55);ctx.lineTo(w,h*.58);ctx.lineTo(w,h);ctx.lineTo(w*.86,h);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    // 统一暗角
    const vg=ctx.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,h*.95);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,w,h);
  }
};

/* ---------- 主菜单 ---------- */
const MENU={
  root:null,items:[],
  show(){
    G.state='menu';HUD.hide();DLG.hideAll();AU.music('lobby',true,.5);AU.unlock();SV.save();
    document.querySelectorAll('#mmenu').forEach(e=>e.remove());
    document.querySelectorAll('.panel').forEach(e=>e.remove());
    spawnVases();
    this.root=el(`<div id="mmenu"><div class="logo">天生<br>杀手</div><div class="logo-sub">BORN TO BE · 圣洛三部曲 · 叁</div><div class="mlist"></div></div>`);
    const list=this.root.querySelector('.mlist');
    const chapters=STORY.chapters;
    const done=SV.d.unlocked;
    const broken=SV.d.broken,roamLocked=broken&&!SV.d.roamUnlocked;
    this.items=[
      {nm:'故事模式',no:'01',tip:done>0?`进度 ${Math.min(done,chapters.length)}/${chapters.length}`:'新的冒险',loc:'canteen',fn:()=>this.storyPanel()},
      {nm:'自由漫游',no:'02',tip:roamLocked?'已关闭':'圣洛生活 · 派活 · 好感度',loc:'playground',fn:roamLocked?null:()=>ROAM.start()},
      {nm:'支线任务',no:'03',tip:`${Object.keys(SV.d.sides||{}).length}/${(STORY.side||[]).length} 已完成`,loc:'lichun',fn:broken?null:()=>this.sidePanel()},
      {nm:'生涯',no:'04',tip:'角色 · 天赋 · 训练 · 改装',loc:'home',fn:broken?null:()=>this.careerPanel()},
      {nm:'档案',no:'05',tip:`成就 ${Object.keys(SV.d.ach).length}/${Object.keys(ACHS).length} · 剧情回顾`,loc:'zhengjiao',fn:()=>this.archivePanel()},
      {nm:'秘籍',no:'06',tip:'输入代码 · 改变世界',loc:'chaoxi',fn:()=>this.cheatPanel()},
      {nm:'设置',no:'07',tip:'主题 · 解锁 · 存档',loc:'chaoxi',fn:()=>this.setPanel()}
    ];
    list.innerHTML='';
    for(const it of this.items){
      const d=el(`<div class="mitem ${it.fn?'':'off'}"><span class="no">${it.no}</span><span class="nm">${it.nm}</span><span class="tip">${it.tip}</span></div>`);
      d.onmouseenter=()=>{MAP.setFocus(it.loc,1.5);AU.ui()};
      d.onclick=()=>{if(it.fn){AU.uiSelect();it.fn()}};
      list.appendChild(d);
    }
    // 键盘导航（↑↓/W S 选择，回车确认，Esc 关面板）
    this.sel=0;
    const paint=()=>{[...list.children].forEach((c,i)=>c.classList.toggle('hover',i===this.sel))};
    paint();
    this._key=code=>{
      const panel=document.querySelector('.panel');
      if(panel){if(code==='Escape'){const x=panel.querySelector('.x-btn');if(x)x.click()}return}
      const n=this.items.length;
      if(code==='ArrowUp'||code==='KeyW'){this.sel=(this.sel+n-1)%n;paint();AU.ui();MAP.setFocus(this.items[this.sel].loc,1.5)}
      if(code==='ArrowDown'||code==='KeyS'){this.sel=(this.sel+1)%n;paint();AU.ui();MAP.setFocus(this.items[this.sel].loc,1.5)}
      if(code==='Enter'||code==='Space'||code==='KeyE'){const it=this.items[this.sel];if(it&&it.fn){AU.uiSelect();it.fn()}}
    };
    G.onKey=this._key;
    $('#ui').appendChild(this.root);
    if(!$('#locplate'))$('#ui').appendChild(el('<div id="locplate"><div class="ln">圣洛全景</div><div class="ld">选择左侧菜单开始</div></div>'));
    MAP.reset();
  },
  hide(){if(G.onKey===this._key)G.onKey=null;
    if(this.root){this.root.remove();this.root=null}
    document.querySelectorAll('#mmenu').forEach(e=>e.remove());
    document.querySelectorAll('#locplate').forEach(e=>e.remove())},
  /* 一键通关：解锁全部章节/成就，武器满级，资源充足（入口在设置里） */
  oneClickClear(back){
    const n=STORY.chapters.length;const COST=1500;
    const ret=()=>{if(back)back();else this.show()};
    const apply=()=>{
      SV.d.unlocked=n;
      SV.d.friend=100;
      SV.d.parts=Math.max(SV.d.parts||0,2000);
      SV.d.grenades=9;
      SV.d.wlv=SV.d.wlv||{};
      for(let wp=0;wp<7;wp++)SV.d.wlv[wp]=5;
      SV.d.ach=SV.d.ach||{};
      for(const k in ACHS)SV.d.ach[k]=1;
      SV.d.bestCraft=Math.max(SV.d.bestCraft||0,3);
      SV.d.cleared=true;
      SV.save();
    };
    const have=SV.d.parts||0;
    const p=this.panel('一键通关',
      `<div style="font-size:13px;line-height:1.9;color:#c9c2b2">
        将直接达成以下状态：<br>
        · 解锁全部 <b style="color:#d8c478">${n}</b> 章剧情任务<br>
        · 七个武器栏位全部升到满级 Lv5<br>
        · $2000+ · 手雷 9 颗 · 全成就解锁<br>
        <span style="color:#8a94a6;font-size:12px">（不会影响漫游与自由世界）</span>
      </div>
      <div style="margin-top:14px;padding:10px 12px;background:rgba(255,210,77,.08);border:1px solid rgba(255,210,77,.25);border-radius:6px">
        <div style="font-size:12px;color:#9aa4ae">通关费用</div>
        <div style="font-size:20px;font-weight:800;color:${have>=COST?'#ffd24d':'#ff6a5c'}">$${COST} <span style="font-size:12px;font-weight:400;color:#9aa4ae">（当前 ${have}）</span></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:18px">
        <div class="btn ${have>=COST?'':'ghost'}" data-a="go" style="flex:1">确认通关</div>
        <div class="btn ghost" data-a="end" style="flex:1">${have>=COST?'通关并看终幕':'钱不够'}</div>
      </div>`,ret);
    const tryPay=after=>{
      if((SV.d.parts||0)<COST){AU.fail();
        const t=el(`<div style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);background:rgba(40,0,0,.92);border:1px solid #ff6a5c;padding:9px 20px;font-size:13px;color:#ff9b8a;z-index:90;border-radius:5px">钱不够，还需 ${COST-(SV.d.parts||0)} 个</div>`);
        $('#ui').appendChild(t);setTimeout(()=>t.remove(),2200);return}
      SV.d.parts-=COST;SV.save();apply();p.remove();after()};
    p.querySelector('[data-a=go]').onclick=()=>{
      AU.uiSelect();tryPay(()=>{
        const t=el(`<div style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);background:rgba(0,0,0,.9);border:1px solid #d8c478;padding:9px 20px;font-size:13px;color:#ffd98a;z-index:90;border-radius:5px">已通关 · 全部内容已解锁</div>`);
        $('#ui').appendChild(t);setTimeout(()=>t.remove(),2200);
        ret();
      })};
    p.querySelector('[data-a=end]').onclick=()=>{
      AU.uiSelect();tryPay(()=>{this.hide();STORY.start(n-1)})};
  },
  panel(title,bodyHTML,onclose){
    const p=el(`<div class="panel"><div class="p-head"><div class="p-title">${title}</div><button class="x-btn">✕</button></div><div class="p-body">${bodyHTML}</div></div>`);
    p.querySelector('.x-btn').onclick=()=>{p.remove();onclose&&onclose()};
    $('#ui').appendChild(p);return p;
  },
  /* 主页同款二级菜单：左侧竖排列表 + 右侧内容区，背景沿用圣洛地图 */
  hub(cfg){
    this.hide();
    document.querySelectorAll('#hubpage,.panel').forEach(e=>e.remove());
    const root=el(`<div id="hubpage">
      <div class="hub-nav">
        <div class="hub-title">${esc(cfg.title||'')}</div>
        <div class="hub-sub">${esc(cfg.sub||'')}</div>
        <div class="hub-list"></div>
        <div class="hub-back">返回 <b>Esc</b></div>
      </div>
      <div class="hub-body"></div>
    </div>`);
    $('#ui').appendChild(root);
    const list=root.querySelector('.hub-list'),body=root.querySelector('.hub-body');
    const items=cfg.items||[];
    let sel=clamp(cfg.sel||0,0,Math.max(0,items.length-1));
    const api={root,body,list,
      close(){root.remove();G.onKey=null},
      setBody(html){body.innerHTML=html;body.scrollTop=0},
      paint(){draw()}};
    const draw=()=>{
      [...list.children].forEach((c,i)=>c.classList.toggle('hover',i===sel));
      const it=items[sel];
      if(cfg.renderBody)api.setBody(cfg.renderBody(sel,it,api));
      else api.setBody(it&&it.html?it.html:'');
      if(it&&it.loc)MAP.setFocus(it.loc,1.7);
      if(cfg.onSel)cfg.onSel(sel,it,api);
    };
    items.forEach((it,i)=>{
      const d=el(`<div class="hub-item ${it.off?'off':''}"><span class="no">${it.no||''}</span><span class="nm">${esc(it.nm||'')}</span><span class="tip">${esc(it.tip||'')}</span></div>`);
      d.onmouseenter=()=>{sel=i;draw();AU.ui()};
      d.onclick=()=>{if(it.off){AU.empty();return}AU.uiSelect();sel=i;draw();if(it.fn)it.fn(api)};
      list.appendChild(d);
    });
    const close=()=>{api.close();this.show()};
    root.querySelector('.hub-back').onclick=()=>{AU.uiBack();close()};
    G.onKey=code=>{
      if(code==='Escape'||code==='Backspace'){AU.uiBack();close();return}
      if(code==='ArrowUp'||code==='KeyW'){sel=(sel+items.length-1)%items.length;draw();AU.ui()}
      if(code==='ArrowDown'||code==='KeyS'){sel=(sel+1)%items.length;draw();AU.ui()}
      if(code==='Enter'||code==='Space'||code==='KeyE'){const it=items[sel];if(!it)return;
        if(it.off){AU.empty();return}AU.uiSelect();if(it.fn)it.fn(api)}
    };
    draw();
    return api;
  },
  /* 故事模式选关 */
  storyPanel(roamX){
    const done=SV.d.unlocked,chs=STORY.chapters;
    const items=chs.map((c,i)=>({no:String(i+1).padStart(2,'0'),nm:c.n,tip:i>done?'未解锁':c.no,loc:c.loc,off:i>done,
      fn:a=>{a.close();this.hide();STORY.start(i,roamX)}}));
    this.hub({title:'故事模式',sub:`主线章节 · ${Math.min(done,chs.length)}/${chs.length}`,items,
      renderBody:i=>{
        const c=chs[i],lock=i>done;
        const cast=(c.cast||[]).map(([n,r])=>`<div style="font-size:11px;padding:4px 9px;border:1px solid rgba(255,255,255,.16);border-radius:4px;background:rgba(255,255,255,.04)"><b style="color:#e9e4d6">${esc(n)}</b><span style="opacity:.55;margin-left:5px">${esc(r)}</span></div>`).join('');
        return `<div style="font-size:10px;letter-spacing:4px;color:#d8c478">${esc(c.no)}</div>
          <div style="font-size:clamp(22px,2.6vw,30px);font-weight:900;letter-spacing:3px;margin:7px 0 12px">${esc(c.n)}</div>
          <div style="font-size:13px;line-height:1.85;color:#c9c2b2">${esc(c.brief||c.d).replace(/\n/g,'<br>')}</div>
          <div style="font-size:10px;letter-spacing:3px;color:#d8c478;margin:18px 0 7px">关 键 人 物</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">${cast}</div>
          <div style="font-size:10px;letter-spacing:3px;color:#d8c478;margin:16px 0 7px">本 章 目 标</div>
          <div style="font-size:12px;line-height:1.8;border-left:3px solid #d8c478;padding-left:10px;color:#e9e4d6">${c.obj||''}</div>
          ${lock?`<div style="margin-top:18px;font-size:12px;color:#ffd98a">未解锁 · 先完成前面的章节</div>`
            :`<div class="btn" id="hubgo" style="margin-top:18px">开始任务 <span style="opacity:.45">Enter</span></div>`}`;
      },
      onSel:(i,it,a)=>{
        const go=a.body.querySelector('#hubgo');
        if(go)go.onclick=()=>{AU.uiSelect();a.close();this.hide();STORY.start(i,roamX)};
      }});
  },
  /* 支线任务选单：五票脏活，按主线进度解锁 */
  sidePanel(roamX){
    const done=SV.d.unlocked||0;
    const cleared=SV.d.sides||(SV.d.sides={});
    const sides=STORY.side||[];
    const doneN=sides.filter(c=>cleared[c.id]).length;
    const items=sides.map((c,i)=>({no:String(i+1).padStart(2,'0'),nm:c.n,
      tip:done<(c.req||0)?'未解锁':(cleared[c.id]?'已完成':c.no),loc:c.loc,off:done<(c.req||0),
      fn:a=>{a.close();this.hide();STORY.startSide(i,roamX)}}));
    this.hub({title:'支线任务',sub:`朱子轩的私活 · ${doneN}/${sides.length}`,items,
      renderBody:i=>{
        const c=sides[i],lock=done<(c.req||0),ok=!!cleared[c.id];
        return `<div style="font-size:10px;letter-spacing:4px;color:#d8c478">${esc(c.no)}</div>
          <div style="font-size:clamp(22px,2.6vw,30px);font-weight:900;letter-spacing:3px;margin:7px 0 12px">${esc(c.n)}</div>
          <div style="font-size:13px;line-height:1.85;color:#c9c2b2">${esc(c.d)}</div>
          <div style="font-size:10px;letter-spacing:3px;color:#d8c478;margin:16px 0 7px">本 单 目 标</div>
          <div style="font-size:12px;line-height:1.8;border-left:3px solid #d8c478;padding-left:10px;color:#e9e4d6">${esc(c.obj||'')}</div>
          <div style="margin-top:14px;font-size:12px;color:${ok?'#7fe08a':'#8a94a6'}">${ok?'✔ 已完成，可重复挑战':'未完成'}</div>
          ${lock?`<div style="margin-top:12px;font-size:12px;color:#ffd98a">完成主线第 ${c.req} 章后解锁</div>`
            :`<div class="btn" id="hubgo" style="margin-top:16px">开始支线 <span style="opacity:.45">Enter</span></div>`}`;
      },
      onSel:(i,it,a)=>{
        const go=a.body.querySelector('#hubgo');
        if(go)go.onclick=()=>{AU.uiSelect();a.close();this.hide();STORY.startSide(i,roamX)};
      }});
  },
  /* ===== 全屏漫画式选人 ===== */
  charPanel(){
    this.hide();
    const ids=['jiaxuan','jiakai','xinbo'];
    const ST={jiaxuan:[.8,.72,.78,.82],jiakai:[.66,.92,.88,.76],xinbo:[.96,.8,.8,.9]};
    const LB=['生命','速度','火力','灵活'];
    let sel=SV.d.char;
    const opts=ids.map(id=>{
      const c=CH[id];const cur=id===sel;
      return `<div class="cs-opt ${cur?'on':''}" data-c="${id}" style="--cc:${c.c}">
        <div class="cs-opt-name">${c.name}</div>
        <div class="cs-opt-sub">${c.desc}</div>
        <div class="cs-opt-bar"><i style="width:${Math.round(ST[id][2]*100)}%;background:${c.c}"></i></div>
      </div>`;
    }).join('');
    const root=el(`<div id="charsel">
      <div class="cs-head">选择主角<span>三人三命 · 三种活法</span></div>
      <div class="cs-left">${opts}</div>
      <div class="cs-stage">
        <canvas id="csCanvas"></canvas>
        <div class="cs-divider"></div>
        <div class="cs-tag cs-tag-l">表情特写</div>
        <div class="cs-tag cs-tag-r">动作演出</div>
        <div class="cs-info" id="csInfo"></div>
        <button class="cs-confirm" id="csConfirm">确认选择 · Enter</button>
      </div>
      <button class="cs-back" id="csBack">返回 · Esc</button>
    </div>`);
    $('#ui').appendChild(root);
    const cv=root.querySelector('#csCanvas'),c2d=cv.getContext('2d');
    const info=root.querySelector('#csInfo');
    const refresh=()=>{
      root.querySelectorAll('.cs-opt').forEach(o=>o.classList.toggle('on',o.dataset.c===sel));
      const c=CH[sel],sk=SKILLS[sel];
      info.innerHTML=`<b style="color:${c.c}">${c.name}</b><span>${c.desc}</span>
        <span class="cs-skill">技能 · ${sk.n}</span><span style="opacity:.6">${sk.desc}</span>`;
    };
    refresh();
    root.querySelectorAll('.cs-opt').forEach(o=>{
      o.onmouseenter=()=>{sel=o.dataset.c;AU.ui();refresh()};
      o.onclick=()=>{sel=o.dataset.c;AU.uiSelect();refresh()};
    });
    root.querySelector('#csConfirm').onclick=()=>confirmSel();
    root.querySelector('#csBack').onclick=()=>{root.remove();G.onKey=null;this.show()};
    const confirmSel=()=>{
      if(!CH[sel])return;
      SV.d.char=sel;SV.save();AU.ok();
      removeEventListener('resize',resize);G.onKey=null;
      // 选人 UI 平滑向上/向左退出，再交给漫游做「地图放大定位 → 短过场」过渡
      root.classList.add('cs-exit');
      setTimeout(()=>{root.remove();ROAM.enterWithTransition(sel)},560);
    };
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const resize=()=>{
      const r=cv.getBoundingClientRect();
      cv.width=Math.max(300,r.width*dpr);cv.height=Math.max(240,r.height*dpr);
      c2d.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();
    addEventListener('resize',resize);
    G.onKey=code=>{
      if(code==='Escape'){root.remove();removeEventListener('resize',resize);G.onKey=null;this.show();return}
      if(code==='ArrowUp'||code==='KeyW'){const i=ids.indexOf(sel);sel=ids[(i+2)%3];AU.ui();refresh()}
      if(code==='ArrowDown'||code==='KeyS'){const i=ids.indexOf(sel);sel=ids[(i+1)%3];AU.ui();refresh()}
      if(code==='Enter'||code==='Space'){AU.uiSelect();confirmSel()}
    };
    const T0=performance.now();
    const tick=()=>{
      if(!root.isConnected){removeEventListener('resize',resize);return}
      const t=(performance.now()-T0)/1000;
      const w=cv.width/dpr,h=cv.height/dpr;
      c2d.clearRect(0,0,w,h);
      const split=w*.54;
      // 左半：漫画式脸部特写底色
      const lg=c2d.createLinearGradient(0,0,split,0);
      lg.addColorStop(0,'#141a20');lg.addColorStop(1,'#20242a');
      c2d.fillStyle=lg;c2d.fillRect(0,0,split,h);
      const rg=c2d.createLinearGradient(split,0,w,0);
      rg.addColorStop(0,'#0d1114');rg.addColorStop(1,shade(CH[sel].c,-.55));
      c2d.fillStyle=rg;c2d.fillRect(split,0,w-split,h);
      // 漫画网点
      c2d.fillStyle='rgba(255,255,255,.03)';
      for(let y=0;y<h;y+=9)for(let x=(y/9%2)*9;x<w;x+=18)c2d.fillRect(x,y,2,2);
      // 左右装饰竖线
      c2d.strokeStyle='rgba(255,255,255,.06)';c2d.lineWidth=1;
      for(let i=0;i<8;i++){c2d.beginPath();c2d.moveTo(split*.1+i*split*.1,0);c2d.lineTo(split*.1+i*split*.1,h);c2d.stroke()}
      // 左侧脸部
      drawComicFace(c2d,sel,t,split,h);
      // 右侧全身动作
      const seq=t%5.2;
      const st=seq<1.2?'idle':seq<2.3?'run':seq<3.6?'shoot':'kick';
      const fire=st==='shoot'?Math.max(0,Math.sin(t*22)):0;
      const bx=split+(w-split)*.5;
      c2d.fillStyle='rgba(255,255,255,.10)';c2d.beginPath();c2d.ellipse(bx,h*.88,(w-split)*.22,10,0,0,7);c2d.fill();
      withCtx(c2d,()=>drawSide(bx,h*.9,{c:CH[sel].c,c2:CH[sel].c2,char:sel,h:h*.6,st,ph:t*1.7,
        face:1,seed:sel.length,gun:st==='shoot',wp:2,recoil:fire*.75,muzzle:fire,
        band:sel==='jiaxuan'?'#c03030':null}));
      // 动作线 / 拟声字
      if(st==='run'||st==='kick'){
        c2d.strokeStyle='rgba(255,255,255,.18)';c2d.lineWidth=2;
        for(let i=0;i<5;i++){const y=h*(.55+i*.06);c2d.beginPath();c2d.moveTo(split+18,y);c2d.lineTo(split+70+i*12,y);c2d.stroke()}
      }
      if(st==='shoot'){
        c2d.fillStyle='rgba(255,210,90,'+(.5+fire*.4)+')';c2d.font='900 26px "PingFang SC",sans-serif';c2d.textAlign='center';
        c2d.fillText('BANG!',bx+(w-split)*.28,h*.32);
      }
      if(st==='kick'){
        c2d.fillStyle='rgba(143,208,255,.75)';c2d.font='900 20px "PingFang SC",sans-serif';c2d.textAlign='center';
        c2d.fillText('KICK',bx+(w-split)*.3,h*.4);
      }
      // 中间黑线
      c2d.fillStyle='#000';c2d.fillRect(split-3,0,6,h);
      c2d.fillStyle='rgba(255,255,255,.08)';c2d.fillRect(split-1,0,1,h);
      // 上下黑边
      c2d.fillStyle='rgba(0,0,0,.85)';c2d.fillRect(0,0,w,10);c2d.fillRect(0,h-10,w,10);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },
  /* ===== 天赋面板：只能靠自律考试提升 ===== */
  talentPanel(){
    const ids=['jiaxuan','jiakai','xinbo'];
    const items=ids.map((id,i)=>({no:String(i+1).padStart(2,'0'),nm:CH[id].name,
      tip:id===SV.d.char?'当前角色':SKILLS[id].n,loc:'canteen'}));
    this.hub({title:'天赋',sub:'自律考试 · 技能成长',items,
      renderBody:i=>{
        const id=ids[i],c=CH[id],sk=SKILLS[id];
        const rows=TALENT.defs[id].map(t=>{
          const lv=TALENT.lv(id,t.id);
          const stars='★'.repeat(lv)+'☆'.repeat(5-lv);
          return `<div class="tal-row" style="border-color:rgba(255,255,255,.1)">
            <div class="tal-main"><b>${t.n}</b><span>${t.d}</span></div>
            <div class="tal-lv" style="color:${c.c}">${stars}</div>
            <button class="btn small" data-exam="${id}|${t.id}" ${lv>=5?'disabled':''}>${lv>=5?'已满级':'参加自律考试'}</button>
          </div>`;
        }).join('');
        return `<div style="display:flex;justify-content:space-between;align-items:center">
            <div style="font-size:clamp(20px,2.4vw,27px);font-weight:900;letter-spacing:3px;color:${c.c}">${c.name}</div>
            <span style="font-size:10px;opacity:.6;letter-spacing:2px">${id===SV.d.char?'当前角色':''}</span>
          </div>
          <div style="font-size:12px;line-height:1.8;color:#9aa4ae;margin:6px 0 14px">技能 · <b style="color:${c.c}">${sk.n}</b> · ${sk.desc}</div>
          ${rows}
          <div style="margin-top:16px;font-size:11px;line-height:1.8;color:#6f7885">天赋不能花钱购买。参加自律考试，按顺序敲对屏幕上的按键，通过一次天赋 +1。</div>`;
      },
      onSel:(i,it,a)=>{
        a.body.querySelectorAll('[data-exam]').forEach(b=>b.onclick=()=>{
          const [cid,tid]=b.dataset.exam.split('|');
          AU.uiSelect();a.close();this.hide();
          EXAM.start(cid,tid,ok=>{this.show();setTimeout(()=>this.talentPanel(),200)});
        });
      }});
  },
  /* ===== 训练：靶场 / 破锁 ===== */
  trainPanel(){
    const items=[
      {no:'01',nm:'靶场',tip:'35 秒限时',loc:'storage',desc:'35 秒限时打靶。命中越多、连击越高，结算美元越多。',fn:a=>{a.close();this.hide();RANGE.start({time:35},()=>this.show())}},
      {no:'02',nm:'破锁训练',tip:'随机锁型',loc:'storage',desc:'随机练习一种保险箱破锁：摩斯码、计时、键盘、剪线、转盘、激光。成功有美元。',fn:a=>{
        a.close();this.hide();
        const types=['timing','morse','keypad','wires','dial','laser'];
        ROBBERY.start({type:types[irand(0,5)],obj:'破锁训练',rounds:3},r=>{
          const gain=r.win?60:0;if(gain)addParts(gain);SV.save();
          this.show();
          const q=this.panel('破锁训练',`<div style="text-align:center;padding:10px 0">
            <div style="font-size:26px;font-weight:900;color:${r.win?'#7fe08a':'#ff6a5c'}">${r.win?'开锁成功':'锁死了'}</div>
            <div class="sub" style="margin-top:8px">${r.win?'$'+gain:'再试一次'}</div>
            <div class="btn" data-a="back" style="margin-top:16px">返回训练</div></div>`);
          q.querySelector('[data-a=back]').onclick=()=>{q.remove();this.trainPanel()};
        });
      }}
    ];
    this.hub({title:'训练',sub:'靶场 · 破锁',items,renderBody:(i,it)=>this.hubInfo(it,'训练')});
  },
  /* ===== 秘籍面板：只提供输入框，秘籍代码写在游戏目录的 秘籍.txt ===== */
  cheatPanel(){
    const items=[{no:'01',nm:'输入秘籍',tip:'键入代码生效',loc:'chaoxi'}];
    this.hub({title:'秘籍',sub:'手动输入 · 代码见 秘籍.txt',items,
      renderBody:()=>`<div style="font-size:11px;letter-spacing:3px;color:#d8c478">秘 籍 代 码</div>
        <div style="font-size:12px;line-height:1.8;color:#9aa4ae;margin:7px 0 14px">
          所有秘籍代码已写在游戏目录下的 <b style="color:#ffd24d">秘籍.txt</b> 中，请自行查阅。<br>
          在下方输入代码并回车，或在游戏中直接连续键入均可生效。
        </div>
        <input id="cheatInput" maxlength="12" placeholder="输入代码，如 BIGGUN" autocomplete="off"
          style="width:100%;padding:13px 16px;font-size:16px;letter-spacing:4px;font-weight:800;color:#ffd24d;
          background:rgba(0,0,0,.35);border:1.5px solid rgba(255,210,77,.5);border-radius:6px;outline:none;font-family:inherit">
        <div id="cheatHint" style="margin-top:10px;font-size:12px;color:#7fe08a;min-height:18px"></div>
        <div class="keys" style="margin-top:18px"><b>回车</b>确认 · 代码不分大小写</div>`,
      onSel:(i,it,a)=>{
        const inp=a.body.querySelector('#cheatInput');
        const hint=a.body.querySelector('#cheatHint');
        if(inp){setTimeout(()=>inp.focus(),50);
          inp.onkeydown=e=>{
            if(e.key==='Enter'){
              const code=(inp.value||'').trim().toUpperCase();
              const hit=CHEATS.list.find(c=>c.k===code);
              if(hit){CHEATS.apply(code);hint.textContent='✓ '+hit.n+' 已生效';hint.style.color='#7fe08a';inp.value=''}
              else{hint.textContent='✗ 代码无效，请查阅 秘籍.txt';hint.style.color='#ff6a5c'}
              AU.beep(hit?1200:500,.08);
            }
          };
        }
      }});
  },
  /* 成就 */
  achPanel(){
    ACH.panel();
  },
  /* 剧情回顾：随时回看前情提要 / 关键人物 / 目标 / 结局 */
  storyRecap(){
    const chs=STORY.chapters;
    const items=chs.map((c,i)=>({no:String(i+1).padStart(2,'0'),nm:c.n,tip:c.no,loc:c.loc}));
    this.hub({title:'剧情回顾',sub:'前情 · 人物 · 目标',items,
      renderBody:i=>{
        const c=chs[i];
        const cast=(c.cast||[]).map(([n,r])=>`<div style="font-size:11px;padding:4px 9px;border:1px solid rgba(255,255,255,.16);border-radius:4px;background:rgba(255,255,255,.04)"><b style="color:#e9e4d6">${esc(n)}</b><span style="opacity:.55;margin-left:5px">${esc(r)}</span></div>`).join('');
        return `<div style="font-size:10px;letter-spacing:4px;color:#d8c478">${esc(c.no)}</div>
          <div style="font-size:clamp(22px,2.6vw,30px);font-weight:900;letter-spacing:3px;margin:7px 0 12px">${esc(c.n)}</div>
          <div style="font-size:13px;line-height:1.9;color:#c9c2b2">${esc(c.brief||c.d).replace(/\n/g,'<br>')}</div>
          <div style="font-size:10px;letter-spacing:3px;color:#d8c478;margin:18px 0 7px">关 键 人 物</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px">${cast}</div>
          <div style="font-size:10px;letter-spacing:3px;color:#d8c478;margin:16px 0 7px">本 章 目 标</div>
          <div style="font-size:12px;line-height:1.8;border-left:3px solid #d8c478;padding-left:10px;color:#e9e4d6">${c.obj||''}</div>
          ${c.recap?`<div style="font-size:10px;letter-spacing:3px;color:#d8c478;margin:16px 0 7px">本 章 结 局</div><div style="font-size:12px;line-height:1.85;color:#9aa4ae">${esc(c.recap)}</div>`:''}`;
      }});
  },
  /* 武器改装：左侧武器列表，右侧改装详情 */
  weaponsPanel(){
    const items=[0,1,2,3,4,5,6].map(wp=>({no:'0'+(wp+1),nm:WDEF[wp].n,tip:'Lv'+WLV(wp),loc:'storage'}));
    this.hub({title:'武器改装',sub:`$${SV.d.parts||0}`,items,
      renderBody:wp=>this.weaponBody(wp),
      onSel:(wp,it,a)=>{
        const toast=t=>{const d=el(`<div style="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:rgba(0,0,0,.88);border:1px solid rgba(255,255,255,.2);padding:8px 18px;font-size:12px;color:#ffd98a;z-index:90;white-space:nowrap">${t}</div>`);document.body.appendChild(d);setTimeout(()=>d.remove(),1600)};
        const refresh=()=>{
          const tipEl=a.list.children[wp]&&a.list.children[wp].querySelector('.tip');
          if(tipEl)tipEl.textContent='Lv'+WLV(wp);
          a.paint();
        };
        a.body.querySelectorAll('.wup').forEach(b=>b.onclick=()=>{
          if(b.disabled)return;
          const r=WUPGRADE(+b.dataset.w);
          if(r==='ok'){AU.ok();refresh()}
          else if(r==='poor'){AU.empty();toast('钱不够，去多打几个')}
          else AU.uiBack();
        });
        a.body.querySelectorAll('.wmod').forEach(m=>m.onclick=()=>{
          const r=WTOGGLE(+m.dataset.w,m.dataset.k);
          if(r==='full'){AU.empty();toast('改装槽已满，升级到 Lv5 解锁第三槽')}
          else if(r==='on'||r==='off'){AU.uiSelect();refresh()}
        });
      }});
  },
  weaponBody(wp){
    const parts=SV.d.parts||0,d=WDEF[wp],lv=WLV(wp),st=WSTAT(wp),cost=WUPCOST(wp),mods=WMODS(wp);
    const stars='★'.repeat(lv)+'☆'.repeat(5-lv);
    const stat=wp===3
      ?`近战伤害 ×${st.dmg.toFixed(2)} · 范围 ×${st.meleeR.toFixed(2)}`
      :`伤害 ${Math.round(st.dmg)} · 弹匣 ${st.mag} · 射速 ${(1/st.cd).toFixed(1)}/s · 换弹 ${st.rel.toFixed(2)}s`;
    const modHtml=Object.entries(d.mods).map(([k,m])=>{
      const on=mods.includes(k);
      return `<div class="wmod" data-w="${wp}" data-k="${k}" style="cursor:pointer;padding:7px 9px;border:1px solid ${on?'#8fd0ff':'rgba(255,255,255,.14)'};background:${on?'rgba(80,150,255,.16)':'rgba(255,255,255,.03)'};border-radius:4px">
        <div style="font-size:12px;color:${on?'#8fd0ff':'#e9e4d6'}">${on?'◆':'◇'} ${m.n}</div>
        <div style="font-size:10px;opacity:.55;margin-top:2px;line-height:1.35">${m.d}</div></div>`;
    }).join('');
    return `<div style="display:flex;justify-content:space-between;align-items:center">
        <b style="font-size:clamp(18px,2.2vw,25px);letter-spacing:1px">${st.name||d.n} <span style="font-size:13px;color:#8fd0ff">Lv${lv}</span></b>
        <span style="color:#d8c478;letter-spacing:3px;font-size:11px">${stars}</span>
      </div>
      <div style="font-size:12px;opacity:.62;margin:6px 0 12px">${stat} · 改装槽 ${mods.length}/${WSLOTS(lv)} · 美元 <b style="color:#d8c478">$${parts}</b></div>
      ${lv<5
        ?`<button class="btn small wup" data-w="${wp}" ${parts<cost?'disabled':''}>升级 Lv${lv+1} · $${cost}</button>`
        :`<span style="font-size:12px;color:#7fe08a">◆ 已满级</span>`}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px">${modHtml}</div>
      <div style="margin-top:16px;font-size:11px;line-height:1.8;color:#6f7885">击杀敌人或完成任务获得美元。升级到 Lv5 解锁第三个改装槽。</div>`;
  },
  /* 二级菜单通用正文渲染 */
  hubInfo(it,title){
    return `<div style="font-size:10px;letter-spacing:4px;color:#d8c478">${esc(title||'')}</div>
      <div style="font-size:clamp(22px,2.6vw,30px);font-weight:900;letter-spacing:3px;margin:8px 0 14px">${esc(it.nm||'')}</div>
      <div style="font-size:13px;line-height:1.9;color:#c9c2b2">${it.desc||''}</div>
      <div style="margin-top:22px;font-size:11px;color:#6f7885;letter-spacing:1px">↑↓ 选择 · Enter 进入 · Esc 返回</div>`;
  },
  /* 生涯：角色、天赋、训练、改装统一入口 */
  careerPanel(){
    const items=[
      {no:'01',nm:'切换角色',tip:CH[SV.d.char].name,loc:'home',desc:'在三位主角之间切换。确认后地图会放大到出生点，并播放一段漫游短过场。',fn:a=>{a.close();this.charPanel()}},
      {no:'02',nm:'天赋',tip:'自律考试',loc:'canteen',desc:'天赋不能花钱购买。参加自律考试，按提示完成动作测试，通过一次天赋 +1。',fn:a=>{a.close();this.talentPanel()}},
      {no:'03',nm:'训练',tip:'靶场 · 破锁',loc:'storage',desc:'35 秒限时打靶，或随机练习保险箱破锁。稳定获得美元。',fn:a=>{a.close();this.trainPanel()}},
      {no:'04',nm:'屋顶跑酷',tip:'断档 · 滑铲',loc:'playground',desc:'在屋顶之间断档、滑铲并甩开追兵。',fn:a=>{a.close();this.hide();PARKOUR.start({obj:'屋顶竞速 · 甩开身后的追兵'},r=>this.show())}},
      {no:'05',nm:'武器改装',tip:`$${SV.d.parts||0}`,loc:'storage',desc:'用美元升级七栏武器，升级到 Lv5 解锁第三个改装槽。',fn:a=>{a.close();this.weaponsPanel()}},
      {no:'06',nm:'军械库与抽卡',tip:'真实型号 · 皮肤',loc:'storage',desc:'购买并装备真实武器型号，用游戏内美元抽取各型号独立皮肤。',fn:a=>{a.close();ARMORY.panel('models',()=>this.show())}}
    ];
    this.hub({title:'生涯',sub:'角色养成 · 日常训练',items,renderBody:(i,it)=>this.hubInfo(it,'生涯')});
  },
  /* 档案：成就与剧情回顾统一入口 */
  archivePanel(){
    const items=[
      {no:'01',nm:'成就',tip:`${Object.keys(SV.d.ach).length}/${Object.keys(ACHS).length}`,loc:'zhengjiao',desc:'查看所有成就与达成条件。已达成会以实心标记。',fn:a=>{a.close();this.achPanel()}},
      {no:'02',nm:'剧情回顾',tip:'前情 · 人物 · 目标',loc:'canteen',desc:'回看每一章的前情提要、关键人物、任务目标和结局记录。',fn:a=>{a.close();this.storyRecap()}}
    ];
    this.hub({title:'档案',sub:'达成记录 · 故事线',items,renderBody:(i,it)=>this.hubInfo(it,'档案')});
  },
  /* 所有菜单玩法是否已开放（章节全解锁且不被结局限制） */
  allUnlocked(){
    return !SV.d.broken&&(SV.d.unlocked||0)>=STORY.chapters.length;
  },
  /* 设置 */
  setPanel(){
    const s=SV.d.settings;
    const soundTip=s.music&&s.sfx?'全开':(s.music?'仅音乐':(s.sfx?'仅音效':'静音'));
    const items=[
      {no:'01',nm:'界面主题',tip:SV.d.ui==='gta5'?'GTA5':'经典',loc:'chaoxi'},
      {no:'02',nm:'声音',tip:soundTip,loc:'chaoxi'},
      {no:'03',nm:'自动瞄准',tip:s.aim?'开':'关',loc:'chaoxi'},
      {no:'04',nm:'解锁与进度',tip:this.allUnlocked()?'已解锁':'可解锁',loc:'chaoxi'},
      {no:'05',nm:'秘籍',tip:'输入代码',loc:'chaoxi'},
      {no:'06',nm:'存档',tip:'清空存档',loc:'chaoxi'},
      {no:'07',nm:'开发者选项',tip:DEV_OPT_ON?'已开启':'关闭',loc:'chaoxi'}
    ];
    const head=(t,d)=>`<div style="font-size:10px;letter-spacing:4px;color:#d8c478">${t}</div><div style="font-size:12px;line-height:1.8;color:#9aa4ae;margin:7px 0 16px">${d}</div>`;
    const row=(t,d,right)=>`<div class="setrow"><div><div class="sl">${t}</div><div class="sd">${d}</div></div>${right}</div>`;
    this.hub({title:'设置',sub:'界面 · 声音 · 进度',items,
      renderBody:i=>{
        const ui=SV.d.ui==='gta5'?'gta5':'tideness';
        if(i===0)return head('界 面 主 题','切换整套界面视觉，不影响玩法与存档。')+
          `<div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn small ${ui==='tideness'?'gold':'ghost'}" data-ui="tideness">Tideness 经典</button>
            <button class="btn small ${ui==='gta5'?'gold':'ghost'}" data-ui="gta5">GTA5</button></div>`;
        if(i===1)return head('声 音','背景配乐与游戏音效。')+
          row('音乐','背景配乐开关',`<div class="tog ${s.music?'on':''}" data-k="music"><i></i></div>`)+
          row('音效','枪声、心跳、提示音',`<div class="tog ${s.sfx?'on':''}" data-k="sfx"><i></i></div>`);
        if(i===2)return head('自 动 瞄 准','枪战时辅助锁定最近目标，可在设置里随时关闭。')+
          row('自动瞄准','开启后更容易命中移动目标',`<div class="tog ${s.aim?'on':''}" data-k="aim"><i></i></div>`);
        if(i===3)return head('解 锁 与 进 度',this.allUnlocked()?'全部章节与菜单玩法均已开放。':'解除结局限制，开放全部章节、自由漫游、支线与训练玩法。')+
          row('全部玩法解锁',this.allUnlocked()?'当前已全部开放':'开放全部章节与所有菜单玩法',
            `<button class="btn small ${this.allUnlocked()?'ghost':'gold'}" id="unlockall" style="flex:0 0 auto">${this.allUnlocked()?'已解锁':'解锁'}</button>`)+
          row('一键通关','解锁全部剧情 · 满级武器 · 全成就','<button class="btn small gold" id="clearone" style="flex:0 0 auto">进入</button>');
        if(i===4)return head('秘 籍','代码见游戏目录下的 秘籍.txt，在此输入即可生效。')+
          `<input id="setCheat" maxlength="12" placeholder="输入代码，如 BIGGUN" autocomplete="off"
            style="width:100%;padding:12px 14px;font-size:15px;letter-spacing:4px;font-weight:800;color:#ffd24d;
            background:rgba(0,0,0,.35);border:1.5px solid rgba(255,210,77,.5);border-radius:6px;outline:none;font-family:inherit">
           <div id="setCheatHint" style="margin-top:9px;font-size:12px;min-height:18px"></div>`;
        if(i===6)return head('开 发 者 选 项','仅用于测试。开启后可执行高危操作，后果自负。')+
          row('开发者模式','开启后弹出高危重置确认',`<div class="tog ${DEV_OPT_ON?'on':''}" id="devtog"><i></i></div>`)+
          (DEV_OPT_ON?`
          <div id="devreset" style="margin-top:18px;padding:16px;background:rgba(60,0,0,.55);border:1.5px solid #ff3b30;border-radius:8px">
            <div style="font-size:15px;font-weight:800;color:#ff5a4d;letter-spacing:2px;margin-bottom:10px">⚠ 是否回归初始状态</div>
            <div style="font-size:12.5px;line-height:1.85;color:#e8b4ad">这是高危险的选项，选择之后所有游戏的进度，包括你所有拥有的东西将会重新归零。</div>
            <label style="display:flex;align-items:center;gap:9px;margin:14px 0 16px;cursor:pointer;user-select:none">
              <input type="checkbox" id="devagree" style="width:18px;height:18px;accent-color:#ff3b30;cursor:pointer">
              <span style="font-size:13.5px;color:#e9e4d6">我愿意</span>
            </label>
            <button id="devconfirm" disabled style="width:100%;padding:13px;font-size:15px;font-weight:800;letter-spacing:3px;color:#fff;
              background:linear-gradient(180deg,#ff5a4d,#c81e1e);border:1.5px solid #ff3b30;border-radius:7px;cursor:not-allowed;opacity:.55;transition:opacity .3s">
              确 定 <span id="devcd" style="font-weight:600">· 5s</span>
            </button>
          </div>`:'');
        return head('存 档','清空后一切从头开始，无法恢复。')+
          `<button class="btn ghost small" id="resetbtn">清空存档，从头开始</button>
           <div class="keys" style="margin-top:20px"><b>WASD</b>移动 <b>鼠标</b>瞄准 <b>左键</b>射击 <b>E</b>互动/进门 <b>P</b>手机 <b>Shift</b>奔跑 <b>Esc</b>退出任务/漫游</div>`;
      },
      onSel:(i,it,a)=>{
        a.body.querySelectorAll('[data-ui]').forEach(b=>b.onclick=()=>{
          SV.d.ui=b.dataset.ui==='gta5'?'gta5':'tideness';SV.save();applyUI();AU.uiSelect();
          const t=a.list.children[0]&&a.list.children[0].querySelector('.tip');
          if(t)t.textContent=SV.d.ui==='gta5'?'GTA5':'经典';
          a.paint();
        });
        a.body.querySelectorAll('.tog').forEach(t=>{if(t.id==='devtog')return;t.onclick=()=>{
          const k=t.dataset.k;SV.d.settings[k]=SV.d.settings[k]?0:1;SV.save();
          if(k==='music'){SV.d.settings.music?AU.music('lobby',true,.5):AU.stopMusic()}
          AU.beep(800,.05);a.paint();
        }});
        const ub=a.body.querySelector('#unlockall');
        if(ub)ub.onclick=()=>{
          if(this.allUnlocked()){AU.ui();return}
          SV.d.broken=false;SV.d.roamUnlocked=true;
          SV.d.unlocked=Math.max(SV.d.unlocked||0,STORY.chapters.length);
          SV.d.cleared=true;SV.save();AU.ok();
          const t=a.list.children[3]&&a.list.children[3].querySelector('.tip');
          if(t)t.textContent='已解锁';
          a.paint();
        };
        const cb=a.body.querySelector('#clearone');
        if(cb)cb.onclick=()=>{a.close();this.oneClickClear(()=>this.setPanel())};
        const rb=a.body.querySelector('#resetbtn');
        if(rb)rb.onclick=()=>{if(confirm('确定清空存档？一切都会从头开始。'))SV.reset()};
        const sc=a.body.querySelector('#setCheat');
        const sch=a.body.querySelector('#setCheatHint');
        if(sc){setTimeout(()=>sc.focus(),50);
          sc.onkeydown=e=>{
            if(e.key==='Enter'){
              const code=(sc.value||'').trim().toUpperCase();
              const hit=CHEATS.list.find(c=>c.k===code);
              if(hit){CHEATS.apply(code);sch.textContent='✓ '+hit.n+' 已生效';sch.style.color='#7fe08a';sc.value=''}
              else{sch.textContent='✗ 代码无效，请查阅 秘籍.txt';sch.style.color='#ff6a5c'}
              AU.beep(hit?1200:500,.08);
            }
          };
        }
        // 开发者选项：开关、5 秒倒计时、我愿意勾选、高危重置
        const devtog=a.body.querySelector('#devtog');
        if(devtog)devtog.onclick=()=>{
          DEV_OPT_ON=!DEV_OPT_ON;AU.uiSelect();
          const t=a.list.children[6]&&a.list.children[6].querySelector('.tip');
          if(t)t.textContent=DEV_OPT_ON?'已开启':'关闭';
          a.paint();
        };
        const devagree=a.body.querySelector('#devagree');
        const devconfirm=a.body.querySelector('#devconfirm');
        const devcd=a.body.querySelector('#devcd');
        if(devconfirm&&devcd){
          let remain=5,agree=false,timer=null;
          const refresh=()=>{
            const ok=agree&&remain<=0;
            devconfirm.disabled=!ok;
            devconfirm.style.opacity=ok?1:.55;
            devconfirm.style.cursor=ok?'pointer':'not-allowed';
          };
          if(devagree)devagree.onchange=()=>{
            agree=devagree.checked;
            if(agree&&!timer){
              AU.beep(600,.05);
              timer=setInterval(()=>{
                remain--;devcd.textContent=remain>0?`· ${remain}s`:'';
                refresh();
                if(remain<=0){clearInterval(timer);timer=null;AU.beep(1000,.1)}
              },1000);
            }
            refresh();
          };
          devconfirm.onclick=()=>{
            if(devconfirm.disabled)return;
            AU.fail();
            devconfirm.textContent='正 在 归 零 …';
            setTimeout(()=>SV.reset(),400);
          };
          refresh();
        }
      }});
  }
};
