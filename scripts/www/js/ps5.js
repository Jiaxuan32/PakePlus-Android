/* ================= ps5.js 公寓里的 PS5：俄罗斯方块 / 贪吃蛇 / 记忆翻牌 ================= */
'use strict';
const TETRIS_SHAPES=[
  [[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],
  [[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]
];
const PS5={
  root:null,_cleanup:null,
  open(){
    G.modal=true;HUD.hide();DLG.hideAll();
    AU.music('menu',true,.4);
    this.root=el(`<div id="ps5" style="position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.88);display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="font-size:11px;letter-spacing:8px;color:#8a94a6;margin-bottom:6px">P L A Y S T A T I O N · 5</div>
      <div style="font-size:clamp(22px,3vw,32px);font-weight:900;letter-spacing:4px;color:#fff;margin-bottom:26px">选 择 游 戏</div>
      <div id="ps5list" style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;max-width:720px"></div>
      <div style="margin-top:28px;font-size:12px;color:#6f7885">按 <b style="color:#fff">Esc</b> 退出 · 各游戏内有操作说明</div>
    </div>`);
    document.body.appendChild(this.root);
    const list=this.root.querySelector('#ps5list');
    const games=[
      {n:'俄罗斯方块',ic:'TETRIS',d:'经典消行',fn:()=>this.tetris()},
      {n:'贪吃蛇',ic:'SNAKE',d:'吃豆变长',fn:()=>this.snake()},
      {n:'记忆翻牌',ic:'MEMORY',d:'配对相同牌',fn:()=>this.memory()}
    ];
    for(const g of games){
      const c=el(`<div class="ps5card" style="width:180px;height:200px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);border-radius:0;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:.2s">
        <div style="font-size:20px;font-weight:900;color:#d8c478;letter-spacing:3px">${g.ic}</div>
        <div style="font-size:17px;font-weight:800;color:#fff;margin-top:12px;letter-spacing:2px">${g.n}</div>
        <div style="font-size:12px;color:#8a94a6;margin-top:6px">${g.d}</div>
      </div>`);
      c.onmouseenter=()=>{c.style.background='rgba(216,196,120,.12)';c.style.borderColor='#d8c478'};
      c.onmouseleave=()=>{c.style.background='rgba(255,255,255,.04)';c.style.borderColor='rgba(255,255,255,.14)'};
      c.onclick=()=>{AU.uiSelect();g.fn()};
      list.appendChild(c);
    }
    G.onKey=code=>{if(code==='Escape'){AU.uiBack();this.close()}};
  },
  close(){
    if(this._cleanup){this._cleanup();this._cleanup=null}
    G.modal=false;G.onKey=null;
    if(this.root){this.root.remove();this.root=null}
    HUD.show({hp:true,money:SV.d.parts||0});
  },
  /* 通用游戏画布外壳 */
  _gameShell(title,cols,w,h,onReady){
    if(this.root)this.root.remove();
    this.root=el(`<div id="ps5game" style="position:fixed;inset:0;z-index:90;background:#0a0c10;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div style="display:flex;align-items:center;gap:18px;margin-bottom:12px">
        <div style="font-size:18px;font-weight:800;color:#fff;letter-spacing:3px">${title}</div>
        <div id="ps5score" style="font-size:14px;color:#d8c478">分数 0</div>
      </div>
      <canvas id="ps5cv" width="${w}" height="${h}" style="background:#14181d;border:2px solid #2a3038;border-radius:0;box-shadow:0 0 40px rgba(0,0,0,.6)"></canvas>
      <div id="ps5tip" style="margin-top:12px;font-size:12px;color:#8a94a6;text-align:center"></div>
      <div style="margin-top:8px;font-size:11px;color:#6f7885">按 <b style="color:#fff">Esc</b> 返回游戏列表</div>
    </div>`);
    document.body.appendChild(this.root);
    const cv=this.root.querySelector('#ps5cv');
    const ctx=cv.getContext('2d');
    const scoreEl=this.root.querySelector('#ps5score');
    const tipEl=this.root.querySelector('#ps5tip');
    let over=false;
    const stop={v:false};
    G.onKey=code=>{
      if(code==='Escape'){stop.v=true;this.close();return}
      if(over&&(code==='Space'||code==='Enter'||code==='KeyR')){stop.v=true;this._backToMenu()}
    };
    this._cleanup=()=>{stop.v=true};
    onReady(ctx,{w,h,score:n=>scoreEl.textContent='分数 '+n,tip:t=>tipEl.innerHTML=t,
      end:txt=>{over=true;tipEl.innerHTML=`<span style="color:#ff6a5c;font-size:15px">${txt}</span>　<span style="color:#8a94a6">按 R / 空格 重玩</span>`},
      stop});
  },
  _backToMenu(){
    if(this._cleanup){this._cleanup();this._cleanup=null}
    this.open();
  },
  /* ---------- 俄罗斯方块 ---------- */
  tetris(){
    const COLS=10,ROWS=20,S=22;
    this._gameShell('俄罗斯方块',COLS,COLS*S,ROWS*S,(ctx,g)=>{
      const COLS_=['#00e5ff','#ffea00','#b388ff','#ff6a5c','#76ff03','#ff9100','#448aff'];
      let grid=Array.from({length:ROWS},()=>Array(COLS).fill(0));
      let cur=this._randTet(),cx=3,cy=0,score=0,dropT=0,dropI=.5,over=false;
      const rot=m=>{const r=m[0].length,c=m.length;const o=Array.from({length:r},()=>Array(c).fill(0));
        for(let y=0;y<c;y++)for(let x=0;x<r;x++)o[x][c-1-y]=m[y][x];return o};
      const hit=(m,px,py)=>{for(let y=0;y<m.length;y++)for(let x=0;x<m[y].length;x++)
        if(m[y][x]){const nx=px+x,ny=py+y;if(nx<0||nx>=COLS||ny>=ROWS)return true;if(ny>=0&&grid[ny][nx])return true}return false};
      const merge=()=>{const ci=cur.ci+1;for(let y=0;y<cur.m.length;y++)for(let x=0;x<cur.m[y].length;x++)if(cur.m[y][x]&&cy+y>=0)grid[cy+y][cx+x]=ci};
      const clear=()=>{let n=0;for(let y=ROWS-1;y>=0;y--)if(grid[y].every(v=>v)){grid.splice(y,1);grid.unshift(Array(COLS).fill(0));n++;y++}
        if(n){score+=[0,100,300,500,800][n];g.score(score);AU.beep(900,.08)}};
      const spawn=()=>{cur=this._randTet();cx=3;cy=0;if(hit(cur.m,cx,cy)){over=true;g.end('游戏结束 · 最终分数 '+score)}};
      g.tip('← → 移动 · ↑ 旋转 · ↓ 加速 · 空格 硬降');
      g.score(0);
      const keyDown=e=>{if(over)return;
        if(e.code==='ArrowLeft'){if(!hit(cur.m,cx-1,cy))cx--}
        else if(e.code==='ArrowRight'){if(!hit(cur.m,cx+1,cy))cx++}
        else if(e.code==='ArrowUp'){const r=rot(cur.m);if(!hit(r,cx,cy))cur.m=r}
        else if(e.code==='ArrowDown'){dropI=.05}
        else if(e.code==='Space'){while(!hit(cur.m,cx,cy+1))cy++;merge();clear();spawn()}
        e.preventDefault()};
      const keyUp=e=>{if(e.code==='ArrowDown')dropI=.5};
      addEventListener('keydown',keyDown);addEventListener('keyup',keyUp);
      this._cleanup=()=>{removeEventListener('keydown',keyDown);removeEventListener('keyup',keyUp)};
      let last=performance.now();
      const loop=()=>{if(g.stop.v)return;
        const now=performance.now(),dt=(now-last)/1000;last=now;
        if(!over){dropT+=dt;if(dropT>=dropI){dropT=0;if(!hit(cur.m,cx,cy+1))cy++;else{merge();clear();spawn()}}}
        ctx.fillStyle='#14181d';ctx.fillRect(0,0,g.w,g.h);
        ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=1;
        for(let x=0;x<=COLS;x++){ctx.beginPath();ctx.moveTo(x*S,0);ctx.lineTo(x*S,ROWS*S);ctx.stroke()}
        for(let y=0;y<=ROWS;y++){ctx.beginPath();ctx.moveTo(0,y*S);ctx.lineTo(COLS*S,y*S);ctx.stroke()}
        for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(grid[y][x]){this._block(ctx,x*S,y*S,S,COLS_[grid[y][x]-1])}
        if(!over)for(let y=0;y<cur.m.length;y++)for(let x=0;x<cur.m[y].length;x++)if(cur.m[y][x]){this._block(ctx,(cx+x)*S,(cy+y)*S,S,COLS_[cur.ci])}
        requestAnimationFrame(loop)
      };
      requestAnimationFrame(loop);
    });
  },
  _block(ctx,x,y,s,c){ctx.fillStyle=c;ctx.fillRect(x+1,y+1,s-2,s-2);ctx.fillStyle='rgba(255,255,255,.3)';ctx.fillRect(x+1,y+1,s-2,3);ctx.strokeStyle='rgba(0,0,0,.3)';ctx.strokeRect(x+1,y+1,s-2,s-2)},
  _randTet(){const i=irand(0,7);return {m:JSON.parse(JSON.stringify(TETRIS_SHAPES[i])),ci:i}},
  /* ---------- 贪吃蛇 ---------- */
  snake(){
    const COLS=20,ROWS=20,S=18;
    this._gameShell('贪吃蛇',COLS,COLS*S,ROWS*S,(ctx,g)=>{
      let snake=[{x:10,y:10}],dir={x:1,y:0},food={x:15,y:10},score=0,stepT=0,stepI=.12,over=false;
      const place=()=>{do{food={x:irand(0,COLS-1),y:irand(0,ROWS-1)}}while(snake.some(s=>s.x===food.x&&s.y===food.y))};
      g.tip('← ↑ → ↓ 控制方向 · 吃到食物 +10');
      g.score(0);
      const keyDown=e=>{if(over)return;
        const k=e.code;
        if((k==='ArrowUp'||k==='KeyW')&&dir.y!==1)dir={x:0,y:-1};
        else if((k==='ArrowDown'||k==='KeyS')&&dir.y!==-1)dir={x:0,y:1};
        else if((k==='ArrowLeft'||k==='KeyA')&&dir.x!==1)dir={x:-1,y:0};
        else if((k==='ArrowRight'||k==='KeyD')&&dir.x!==-1)dir={x:1,y:0};
        e.preventDefault()};
      addEventListener('keydown',keyDown);
      this._cleanup=()=>removeEventListener('keydown',keyDown);
      let last=performance.now();
      const loop=()=>{if(g.stop.v)return;
        const now=performance.now(),dt=(now-last)/1000;last=now;
        if(!over){stepT+=dt;if(stepT>=stepI){stepT=0;
          const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
          if(h.x<0||h.x>=COLS||h.y<0||h.y>=ROWS||snake.some(s=>s.x===h.x&&s.y===h.y)){over=true;g.end('游戏结束 · 最终分数 '+score);return}
          snake.unshift(h);
          if(h.x===food.x&&h.y===food.y){score+=10;g.score(score);AU.beep(1000,.06);place();stepI=Math.max(.05,stepI-.003)}
          else snake.pop()
        }}
        ctx.fillStyle='#14181d';ctx.fillRect(0,0,g.w,g.h);
        for(let x=0;x<=COLS;x++){ctx.strokeStyle='rgba(255,255,255,.03)';ctx.beginPath();ctx.moveTo(x*S,0);ctx.lineTo(x*S,ROWS*S);ctx.stroke()}
        for(let y=0;y<=ROWS;y++){ctx.beginPath();ctx.moveTo(0,y*S);ctx.lineTo(COLS*S,y*S);ctx.stroke()}
        ctx.fillStyle='#ff6a5c';ctx.beginPath();ctx.arc(food.x*S+S/2,food.y*S+S/2,S/2-2,0,7);ctx.fill();
        snake.forEach((s,i)=>{ctx.fillStyle=i===0?'#7fe08a':'#3e9e52';ctx.fillRect(s.x*S+1,s.y*S+1,S-2,S-2)});
        requestAnimationFrame(loop)
      };
      requestAnimationFrame(loop);
    });
  },
  /* ---------- 记忆翻牌 ---------- */
  memory(){
    const W2=400,H2=420;
    this._gameShell('记忆翻牌',W2,W2,H2,(ctx,g)=>{
      const pairs=8;const emojis=['🍎','🍌','🍇','🍓','🍒','🥝','🍍','🥥'];
      let cards=[],flipped=[],matched=new Set(),moves=0,t=0,over=false;
      const init=()=>{const arr=[...emojis,...emojis].sort(()=>Math.random()-.5);
        cards=arr.map((e,i)=>({e,i,x:i%4,y:Math.floor(i/4),flip:false}));
        matched.clear();flipped=[];moves=0};
      init();
      g.tip('点击两张相同的牌配对 · 鼠标操作');
      g.score(0);
      const cellW=86,cellH=92,offX=(W2-4*cellW)/2,offY=(H2-4*cellH)/2;
      let mx=-1,my=-1;
      const onMove=e=>{const r=ctx.canvas.getBoundingClientRect();mx=(e.clientX-r.left)*(W2/r.width);my=(e.clientY-r.top)*(H2/r.height)};
      const onClick=()=>{if(over||flipped.length>=2)return;
        const gx=Math.floor((mx-offX)/cellW),gy=Math.floor((my-offY)/cellH);
        if(gx<0||gx>=4||gy<0||gy>=4)return;
        const idx=gy*4+gx;const c=cards[idx];
        if(matched.has(idx)||flipped.includes(idx))return;
        c.flip=true;flipped.push(idx);AU.beep(700,.05);
        if(flipped.length===2){moves++;g.score(moves);
          const [a,b]=flipped;
          if(cards[a].e===cards[b].e){matched.add(a);matched.add(b);flipped=[];AU.beep(1100,.1);
            if(matched.size===pairs*2){over=true;g.end('全部配对！用了 '+moves+' 步')}}
          else{setTimeout(()=>{cards[a].flip=false;cards[b].flip=false;flipped=[]},700)}
        }
      };
      ctx.canvas.addEventListener('mousemove',onMove);ctx.canvas.addEventListener('click',onClick);
      this._cleanup=()=>{ctx.canvas.removeEventListener('mousemove',onMove);ctx.canvas.removeEventListener('click',onClick)};
      const loop=()=>{if(g.stop.v)return;
        ctx.fillStyle='#14181d';ctx.fillRect(0,0,W2,H2);
        for(const c of cards){
          const x=offX+c.x*cellW,y=offY+c.y*cellH;
          const show=c.flip||matched.has(c.i);
          ctx.fillStyle=show?'rgba(216,196,120,.15)':'rgba(255,255,255,.06)';
          ctx.fillRect(x+4,y+4,cellW-8,cellH-8);
          ctx.strokeStyle=matched.has(c.i)?'#7fe08a':'rgba(255,255,255,.18)';ctx.lineWidth=2;ctx.strokeRect(x+4,y+4,cellW-8,cellH-8);
          if(show){ctx.font='40px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(c.e,x+cellW/2,y+cellH/2)}
          else{ctx.fillStyle='rgba(255,255,255,.2)';ctx.font='24px sans-serif';ctx.fillText('?',x+cellW/2,y+cellH/2)}
        }
        requestAnimationFrame(loop)
      };
      requestAnimationFrame(loop);
    });
  }
};
