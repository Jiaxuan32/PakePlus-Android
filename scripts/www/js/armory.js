/* ================= armory.js 真实武器型号 / 独立皮肤库存 / 美元抽卡 ================= */
'use strict';

const ARMORY={
  COST:45,
  categories:['手枪','霰弹枪','冲锋枪','刀','突击步枪','狙击枪','轻机枪'],
  skins:[
    {n:'原厂标准',c:'#4a5159',c2:'#24282e',r:0},
    {n:'沙漠迷彩',c:'#c9b06a',c2:'#665537',r:1},
    {n:'丛林迷彩',c:'#63805a',c2:'#293e2b',r:1},
    {n:'都市数码',c:'#8a9bab',c2:'#354454',r:2},
    {n:'赤红警戒',c:'#d9544d',c2:'#681f25',r:3},
    {n:'黄金典藏',c:'#f1cf64',c2:'#8a5b20',r:4,glow:true}
  ],
  models:{
    0:[
      {id:'glock17',n:'Glock 17',cost:0,dmg:32,cd:.14,mag:17,rel:1.25,speed:1150},
      {id:'m1911a1',n:'M1911A1',cost:80,dmg:40,cd:.19,mag:7,rel:1.3,speed:1100},
      {id:'92fs',n:'Beretta 92FS',cost:95,dmg:31,cd:.125,mag:15,rel:1.2,speed:1180},
      {id:'deagle',n:'Desert Eagle .50 AE',cost:180,dmg:62,cd:.34,mag:7,rel:1.65,speed:1350,pierce:1},
      {id:'p226',n:'SIG Sauer P226',cost:120,dmg:36,cd:.155,mag:15,rel:1.2,speed:1200},
      {id:'cz75',n:'CZ 75',cost:110,dmg:34,cd:.135,mag:16,rel:1.28,speed:1170}
    ],
    1:[
      {id:'r870',n:'Remington 870',cost:0,dmg:22,cd:.62,mag:6,rel:1.5,speed:760,pellets:5},
      {id:'m500',n:'Mossberg 500',cost:110,dmg:23,cd:.58,mag:7,rel:1.55,speed:780,pellets:5},
      {id:'m4s90',n:'Benelli M4 Super 90',cost:190,dmg:19,cd:.34,mag:7,rel:1.7,speed:820,pellets:5},
      {id:'ksg',n:'Kel-Tec KSG',cost:170,dmg:21,cd:.5,mag:12,rel:2.05,speed:790,pellets:6},
      {id:'spas12',n:'SPAS-12',cost:155,dmg:25,cd:.68,mag:8,rel:1.75,speed:800,pellets:5},
      {id:'aa12',n:'AA-12',cost:240,dmg:15,cd:.19,mag:12,rel:2.2,speed:760,pellets:5}
    ],
    2:[
      {id:'mp5a3',n:'MP5A3',cost:0,dmg:22,cd:.075,mag:30,rel:1.2,speed:1250},
      {id:'uzi',n:'Uzi',cost:90,dmg:20,cd:.065,mag:32,rel:1.35,speed:1180},
      {id:'mp9',n:'B&T MP9',cost:120,dmg:18,cd:.052,mag:30,rel:1.1,speed:1260},
      {id:'p90',n:'FN P90',cost:170,dmg:20,cd:.058,mag:50,rel:1.65,speed:1390,pierce:1},
      {id:'bizon',n:'PP-19 Bizon',cost:145,dmg:21,cd:.068,mag:53,rel:1.9,speed:1210},
      {id:'vector',n:'Vector .45 ACP',cost:190,dmg:25,cd:.05,mag:25,rel:1.35,speed:1280}
    ],
    3:[
      {id:'kabar',n:'Ka-Bar USMC',cost:0,dmg:1,range:1,kcd:1},
      {id:'m9bayonet',n:'M9 Bayonet',cost:70,dmg:1.08,range:1.03,kcd:.96},
      {id:'fs',n:'Fairbairn–Sykes',cost:95,dmg:1.16,range:.94,kcd:.9},
      {id:'karambit',n:'Karambit',cost:120,dmg:1.04,range:.9,kcd:.72},
      {id:'bowie',n:'Bowie Knife',cost:110,dmg:1.22,range:1.15,kcd:1.1},
      {id:'gerber',n:'Gerber Mark II',cost:135,dmg:1.14,range:1.06,kcd:.88}
    ],
    4:[
      {id:'ak47',n:'AK-47',cost:0,dmg:34,cd:.105,mag:30,rel:1.7,speed:1370},
      {id:'m4a1',n:'M4A1',cost:180,dmg:29,cd:.083,mag:30,rel:1.5,speed:1450},
      {id:'hk416',n:'HK416',cost:210,dmg:31,cd:.086,mag:30,rel:1.45,speed:1480},
      {id:'scarl',n:'FN SCAR-L',cost:195,dmg:30,cd:.092,mag:30,rel:1.55,speed:1430},
      {id:'auga3',n:'Steyr AUG A3',cost:205,dmg:32,cd:.09,mag:30,rel:1.75,speed:1500},
      {id:'qbz95',n:'QBZ-95',cost:190,dmg:30,cd:.087,mag:30,rel:1.6,speed:1460}
    ],
    5:[
      {id:'l96a1',n:'L96A1 / AWP',cost:0,dmg:118,cd:.92,mag:5,rel:2.2,speed:2000,pierce:2},
      {id:'m82a1',n:'Barrett M82A1',cost:290,dmg:155,cd:.68,mag:10,rel:2.8,speed:2200,pierce:3},
      {id:'m24',n:'M24 SWS',cost:220,dmg:112,cd:.86,mag:5,rel:2.05,speed:1980,pierce:2},
      {id:'svd',n:'SVD Dragunov',cost:240,dmg:86,cd:.36,mag:10,rel:2.15,speed:1900,pierce:2},
      {id:'m200',n:'CheyTac M200',cost:320,dmg:142,cd:1.05,mag:7,rel:2.5,speed:2300,pierce:3},
      {id:'kar98k',n:'Kar98k',cost:180,dmg:126,cd:1.02,mag:5,rel:2.3,speed:1950,pierce:2}
    ],
    6:[
      {id:'m249',n:'M249 SAW',cost:0,dmg:25,cd:.083,mag:100,rel:3.1,speed:1370},
      {id:'pkm',n:'PKM',cost:230,dmg:32,cd:.095,mag:100,rel:3.4,speed:1420,pierce:1},
      {id:'rpk',n:'RPK',cost:190,dmg:31,cd:.098,mag:75,rel:2.65,speed:1380},
      {id:'m60e4',n:'M60E4',cost:250,dmg:36,cd:.11,mag:100,rel:3.5,speed:1450,pierce:1},
      {id:'mg3',n:'MG3',cost:275,dmg:27,cd:.055,mag:120,rel:3.6,speed:1480},
      {id:'qbb95',n:'QBB-95',cost:205,dmg:29,cd:.08,mag:80,rel:2.8,speed:1430}
    ],
    g:[
      {id:'m67',n:'M67 Frag Grenade',cost:0,dmg:82,radius:155,type:'frag',life:2.2},
      {id:'m26',n:'M26 Grenade',cost:90,dmg:76,radius:170,type:'frag',life:2.35},
      {id:'rgd5',n:'RGD-5',cost:105,dmg:88,radius:150,type:'frag',life:2.1},
      {id:'f1',n:'F1 Grenade',cost:120,dmg:96,radius:145,type:'frag',life:2.4},
      {id:'m84',n:'M84 Stun Grenade',cost:135,dmg:8,radius:205,type:'stun',stun:4,life:1.65},
      {id:'anm14',n:'AN/M14 Incendiary',cost:155,dmg:42,radius:135,type:'fire',burn:6,life:2.15}
    ]
  },
  ensure(){
    const a=SV.d.armory||(SV.d.armory={version:1,pity:0,draws:0});
    a.owned=a.owned&&typeof a.owned==='object'?a.owned:{};
    a.cur=a.cur&&typeof a.cur==='object'?a.cur:{};
    a.skins=a.skins&&typeof a.skins==='object'?a.skins:{};
    a.equipped=a.equipped&&typeof a.equipped==='object'?a.equipped:{};
    a.pity=clamp(Number(a.pity)||0,0,9);a.draws=Math.max(0,Number(a.draws)||0);
    for(const cat of [0,1,2,3,4,5,6,'g']){
      const count=this.models[cat].length;
      let owned=Array.isArray(a.owned[cat])?a.owned[cat]:[0];
      owned=[...new Set(owned.filter(i=>Number.isInteger(i)&&i>=0&&i<count))];
      if(!owned.includes(0))owned.unshift(0);a.owned[cat]=owned;
      if(!owned.includes(a.cur[cat]))a.cur[cat]=owned[0];
      a.skins[cat]=a.skins[cat]&&typeof a.skins[cat]==='object'?a.skins[cat]:{};
      a.equipped[cat]=a.equipped[cat]&&typeof a.equipped[cat]==='object'?a.equipped[cat]:{};
      for(const mi of owned){
        let sk=Array.isArray(a.skins[cat][mi])?a.skins[cat][mi]:[0];
        sk=[...new Set(sk.filter(i=>Number.isInteger(i)&&i>=0&&i<this.skins.length))];
        if(!sk.includes(0))sk.unshift(0);a.skins[cat][mi]=sk;
        if(!sk.includes(a.equipped[cat][mi]))a.equipped[cat][mi]=0;
      }
    }
    return a;
  },
  model(cat,mi){const a=this.ensure(),i=mi==null?a.cur[cat]:mi;return this.models[cat][i]||this.models[cat][0]},
  modelIndex(cat){return this.ensure().cur[cat]},
  skin(cat,mi){
    const a=this.ensure(),m=mi==null?a.cur[cat]:mi;
    const owned=a.skins[cat]&&a.skins[cat][m]||[0];
    const si=owned.includes(a.equipped[cat]&&a.equipped[cat][m])?a.equipped[cat][m]:0;
    return Object.assign({index:si},this.skins[si]);
  },
  buy(cat,mi){
    const a=this.ensure(),m=this.models[cat]&&this.models[cat][mi];if(!m)return 'no';
    if(a.owned[cat].includes(mi)){a.cur[cat]=mi;SV.save();return 'equipped'}
    if((SV.d.parts||0)<m.cost)return 'poor';
    SV.d.parts-=m.cost;a.owned[cat].push(mi);a.cur[cat]=mi;
    a.skins[cat][mi]=[0];a.equipped[cat][mi]=0;SV.save();return 'ok';
  },
  equipSkin(cat,mi,si){
    const a=this.ensure();if(!a.owned[cat].includes(mi)||!(a.skins[cat][mi]||[]).includes(si))return false;
    a.cur[cat]=mi;a.equipped[cat][mi]=si;SV.save();return true;
  },
  draw(){
    const a=this.ensure();if((SV.d.parts||0)<this.COST)return null;
    const pool=[];
    for(const cat of [0,1,2,3,4,5,6,'g'])for(const mi of a.owned[cat])for(let si=1;si<this.skins.length;si++){
      pool.push({cat,mi,si,fresh:!(a.skins[cat][mi]||[]).includes(si),weight:[0,32,28,21,13,6][si]});
    }
    if(!pool.length)return null;
    SV.d.parts-=this.COST;a.draws++;
    let choices=pool;
    if(a.pity>=9&&pool.some(x=>x.fresh))choices=pool.filter(x=>x.fresh);
    let total=choices.reduce((n,x)=>n+x.weight,0),roll=Math.random()*total,pick=choices[0];
    for(const x of choices){roll-=x.weight;if(roll<=0){pick=x;break}}
    const fresh=pick.fresh,rarity=this.skins[pick.si].r,refund=fresh?0:[0,8,10,14,20,30][rarity];
    if(fresh){a.skins[pick.cat][pick.mi].push(pick.si);a.pity=0}else{a.pity=Math.min(9,a.pity+1);addParts(refund)}
    SV.save();
    return {cat:pick.cat,mi:pick.mi,si:pick.si,fresh,refund,model:this.models[pick.cat][pick.mi].n,skin:this.skins[pick.si].n,rarity};
  },
  statText(cat){
    if(cat==='g'){const g=this.model('g');return `${g.n} · ${g.type==='stun'?'范围眩晕':g.type==='fire'?'燃烧区域':'爆炸伤害 '+g.dmg} · 半径 ${g.radius}`}
    const st=WSTAT(cat);return cat===3?`${st.name} · 近战 ×${st.dmg.toFixed(2)} · 范围 ×${st.meleeR.toFixed(2)}`:`${st.name} · 伤害 ${Math.round(st.dmg)} · 弹匣 ${st.mag} · 换弹 ${st.rel.toFixed(2)}s`;
  },
  panel(tab='models',onclose){
    this.ensure();
    const fromMenu=typeof onclose==='function';
    const state={tab,cat:0,sm:{},results:[]};
    const cats=[0,1,2,3,4,5,6,'g'];
    const p=MENU.panel('圣洛军械库 · 型号 / 皮肤抽卡','',onclose);
    p.style.width='min(1120px,96vw)';p.style.maxHeight='94vh';
    const body=p.querySelector('.p-body');body.style.overflowY='auto';
    const toast=(t,c='#ffd98a')=>{const d=el(`<div style="position:sticky;left:0;bottom:0;padding:8px 12px;text-align:center;background:rgba(0,0,0,.92);color:${c};border:1px solid ${c};z-index:5;font-size:12px">${esc(t)}</div>`);body.appendChild(d);setTimeout(()=>d.remove(),1700)};
    const resultHTML=()=>{
      if(!state.results.length)return '';
      return `<div style="margin:8px 0;padding:9px;border:1px solid rgba(216,196,120,.35);background:rgba(0,0,0,.28);font-size:12px;line-height:1.75">${state.results.map(r=>`<div><b style="color:${r.fresh?'#7fe08a':'#c9b06a'}">${r.fresh?'新皮肤':'重复折算'}</b> · ${esc(r.model)} · <span style="color:${ARMORY.skins[r.si].glow?'#ffd24d':'#e9e4d6'}">${esc(r.skin)}</span>${r.refund?` · +$${r.refund}`:''}</div>`).join('')}</div>`;
    };
    const render=()=>{
      const a=this.ensure(),cat=state.cat,isG=cat==='g',models=this.models[cat];
      const title=isG?'手雷 / 特殊投掷物':this.categories[cat];
      let h=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><div style="color:#ffd98a">美元 <b style="font-size:20px">$${SV.d.parts||0}</b></div><div style="font-size:11px;color:#9aa4ae">抽卡 $${this.COST}/次 · ${Math.max(1,10-a.pity)} 次内必得新皮肤 · 仅使用游戏内美元</div></div>`;
      h+=`<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px">${cats.map(c=>`<button class="upg-btn" data-cat="${c}" style="padding:5px 9px;font-size:11px;${c===cat?'border-color:#d8c478;color:#ffd98a':''}">${c==='g'?'手雷':this.categories[c]}</button>`).join('')}</div>`;
      h+=`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px"><button class="upg-btn" data-tab="models" style="padding:6px 15px;${state.tab==='models'?'background:rgba(216,196,120,.2)':''}">型号购买 / 装备</button><button class="upg-btn" data-tab="skins" style="padding:6px 15px;${state.tab==='skins'?'background:rgba(197,139,255,.18)':''}">皮肤库存 / 抽卡</button><button class="upg-btn" data-legacy style="padding:6px 15px">等级升级 / 改装</button></div>`;
      if(state.tab==='models'){
        h+=`<div style="font-size:16px;font-weight:900;color:#e9e4d6;margin:6px 0">${title} <span style="font-size:11px;color:#8fd0ff">当前：${esc(this.model(cat).n)}</span></div>`;
        h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:8px">';
        models.forEach((m,mi)=>{
          const own=a.owned[cat].includes(mi),cur=a.cur[cat]===mi,sk=this.skin(cat,mi);
          const spec=isG?(m.type==='stun'?`眩晕 ${m.stun}s · 半径 ${m.radius}`:m.type==='fire'?`爆炸 ${m.dmg} · 燃烧 ${m.burn}s`:`爆炸 ${m.dmg} · 半径 ${m.radius}`):(cat===3?`伤害 ×${m.dmg.toFixed(2)} · 范围 ×${m.range.toFixed(2)} · 连击 ×${m.kcd.toFixed(2)}`:`伤害 ${m.dmg} · 射速 ${(1/m.cd).toFixed(1)}/s · 弹匣 ${m.mag}`);
          h+=`<div class="card" style="padding:11px;border-color:${cur?'#7fe08a':'rgba(255,255,255,.14)'}"><div style="display:flex;justify-content:space-between;gap:8px"><b style="color:${cur?'#7fe08a':'#e9e4d6'}">${esc(m.n)}</b><span style="font-size:10px;color:${sk.c}">${own?esc(sk.n):'未解锁'}</span></div><div style="font-size:11px;color:#9aa4ae;line-height:1.65;margin:6px 0">${spec}</div><button class="upg-btn" data-model="${mi}" style="width:100%;padding:6px;${!own&&(SV.d.parts||0)<m.cost?'opacity:.45':''}">${cur?'已装备':own?'装备此型号':`解锁并装备 · $${m.cost}`}</button></div>`;
        });
        h+='</div>';
        if(isG)h+=`<div style="margin-top:10px;padding:10px;background:rgba(0,0,0,.28);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span>当前投掷物储备 <b style="color:#c58bff">${SV.d.grenades==null?3:SV.d.grenades}</b> / 9</span><button class="upg-btn" data-ammo style="padding:6px 14px">补充 1 枚 · $30</button></div>`;
      }else{
        if(state.sm[cat]==null||!a.owned[cat].includes(state.sm[cat]))state.sm[cat]=a.cur[cat];
        const mi=state.sm[cat],ownedSkins=a.skins[cat][mi]||[0];
        h+=`<div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap"><button class="upg-btn" data-draw="1" style="padding:8px 18px;color:#ffd98a">抽取 1 次 · $${this.COST}</button><button class="upg-btn" data-draw="10" style="padding:8px 18px;color:#c58bff">抽取 10 次 · $${this.COST*10}</button><span style="font-size:11px;color:#9aa4ae">基础款默认拥有，其余每款皮肤均由抽卡获得；重复自动折算。</span></div>${resultHTML()}`;
        h+=`<div style="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0">${a.owned[cat].map(i=>`<button class="upg-btn" data-smodel="${i}" style="padding:5px 9px;font-size:11px;${i===mi?'border-color:#8fd0ff;color:#8fd0ff':''}">${esc(models[i].n)}</button>`).join('')}</div>`;
        h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px">';
        this.skins.forEach((sk,si)=>{
          const own=ownedSkins.includes(si),eq=(a.equipped[cat][mi]||0)===si;
          h+=`<div class="card" data-skin="${si}" style="cursor:${own?'pointer':'default'};padding:9px;border-color:${eq?sk.c:'rgba(255,255,255,.12)'};opacity:${own?1:.48}"><div style="height:25px;border-radius:3px;background:linear-gradient(120deg,${sk.c2},${sk.c});box-shadow:${sk.glow?'0 0 12px '+sk.c:'none'}"></div><div style="font-size:12px;font-weight:800;margin-top:6px">${esc(sk.n)}</div><div style="font-size:10px;color:${eq?'#7fe08a':'#8a94a6'};margin-top:3px">${eq?'已装备':own?'点击装备':si===0?'基础款':'抽卡获取'}</div></div>`;
        });
        h+='</div>';
      }
      body.innerHTML=h;
      body.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{state.cat=b.dataset.cat==='g'?'g':+b.dataset.cat;AU.ui();render()});
      body.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;AU.ui();render()});
      const legacy=body.querySelector('[data-legacy]');if(legacy)legacy.onclick=()=>{p.remove();if(fromMenu)MENU.weaponsPanel();else if(ARMORY.legacyShop)ARMORY.legacyShop.call(ROAM);else MENU.weaponsPanel()};
      body.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{
        const mi=+b.dataset.model,r=this.buy(cat,mi);
        if(r==='poor'){AU.empty();toast('钱不够','#ff6a5c')}else{AU.uiSelect();toast(r==='ok'?'型号已解锁并装备':'已装备','#7fe08a')}render();
      });
      body.querySelectorAll('[data-smodel]').forEach(b=>b.onclick=()=>{state.sm[cat]=+b.dataset.smodel;AU.ui();render()});
      body.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{const si=+b.dataset.skin;if(this.equipSkin(cat,state.sm[cat],si)){AU.uiSelect();render()}});
      body.querySelectorAll('[data-draw]').forEach(b=>b.onclick=()=>{
        const n=+b.dataset.draw,results=[];
        for(let i=0;i<n;i++){const r=this.draw();if(!r)break;results.push(r)}
        state.results=results;
        if(!results.length){AU.empty();toast('钱不够，无法抽卡','#ff6a5c')}else{AU.ok();if(results.length<n)toast('钱不够，已提前停止','#ff8a5c')}render();
      });
      const ammo=body.querySelector('[data-ammo]');if(ammo)ammo.onclick=()=>{
        if(SV.d.grenades==null)SV.d.grenades=3;
        if(SV.d.grenades>=9){AU.empty();toast('储备已满')}else if((SV.d.parts||0)<30){AU.empty();toast('钱不够','#ff6a5c')}else{SV.d.parts-=30;SV.d.grenades++;SV.save();AU.uiSelect();toast('投掷物 +1','#7fe08a')}render();
      };
    };
    render();return p;
  }
};

/* 新栏位的升级数据；型号倍率在旧等级/改装结果上叠加，旧存档无需迁移。 */
Object.assign(WDEF,{
  4:{n:'突击步枪',cost:[0,110,220,360,520],dmg:34,cd:.105,mag:30,rel:1.7,mods:{ap:{n:'穿甲弹',d:'额外穿透一名敌人'},mag:{n:'扩容弹匣',d:'弹匣容量 +35%'},hv:{n:'高速弹',d:'伤害 +12%，弹速 +10%'},trig:{n:'竞赛扳机',d:'射速 +18%'}}},
  5:{n:'狙击枪',cost:[0,140,280,440,650],dmg:118,cd:.92,mag:5,rel:2.2,mods:{ap:{n:'钨芯弹',d:'额外穿透一名敌人'},mag:{n:'扩容弹匣',d:'弹匣容量 +40%'},hv:{n:'高速弹',d:'伤害 +12%，弹速 +10%'},trig:{n:'精密扳机',d:'射击间隔 -15%'}}},
  6:{n:'轻机枪',cost:[0,130,260,420,600],dmg:25,cd:.083,mag:100,rel:3.1,mods:{ap:{n:'穿甲弹链',d:'额外穿透一名敌人'},mag:{n:'大容量弹箱',d:'弹匣容量 +35%'},hv:{n:'高速弹',d:'伤害 +12%，弹速 +10%'},trig:{n:'轻量枪机',d:'射速 +18%'}}}
});
const ARMORY_BASE_STAT=WSTAT;
WSTAT=function(wp){
  const a=ARMORY.ensure(),m=ARMORY.model(wp);
  if(wp>=0&&wp<=3){
    const st=ARMORY_BASE_STAT(wp),d=WDEF[wp];
    st.name=m.n;st.model=m.id;st.skin=ARMORY.skin(wp);st.speed=m.speed||900;
    if(wp===3){st.dmg*=m.dmg;st.meleeR*=m.range;st.kcd*=m.kcd;return st}
    st.dmg*=m.dmg/d.dmg;st.cd*=m.cd/d.cd;st.mag=Math.max(1,Math.round(st.mag*m.mag/d.mag));st.rel*=m.rel/d.rel;
    if(m.pellets)st.pellets=m.pellets+(st.pellets-5);st.pierce=Math.max(st.pierce,m.pierce||0);return st;
  }
  const d=WDEF[wp],lv=WLV(wp),mods=WMODS(wp),has=k=>mods.includes(k),lvK=1+.14*(lv-1);
  const st={name:m.n,model:m.id,skin:ARMORY.skin(wp),lv,mods,spread:1,pierce:m.pierce||0,pellets:1,range:1,burn:0,shock:false,bleed:false,meleeR:1,kcd:1,
    dmg:m.dmg*lvK,mag:m.mag+(lv-1)*(wp===6?10:wp===4?3:1),cd:m.cd*(1-.035*(lv-1)),rel:m.rel*(1-.045*(lv-1)),speed:m.speed};
  if(has('ap'))st.pierce++;
  if(has('mag'))st.mag=Math.round(st.mag*(wp===5?1.4:1.35));
  if(has('hv')){st.dmg*=1.12;st.speed*=1.1}
  if(has('trig'))st.cd*=wp===5?.85:.82;
  return st;
};
ARMORY.ensure();
ARMORY.legacyShop=ROAM.shopPanel;
ROAM.shopPanel=function(){ARMORY.panel('models')};
