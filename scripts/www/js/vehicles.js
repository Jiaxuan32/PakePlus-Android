/* ================= vehicles.js 车型选择 / 速度碰撞 / 车损 / 目击与逃逸 ================= */
'use strict';

const VEHICLES={
  models:[
    {id:'corolla',n:'Toyota Corolla',kind:'轿车',maxV:400,accel:690,brake:1450,hp:115,mass:1,truck:false},
    {id:'focus',n:'Ford Focus RS',kind:'性能轿车',maxV:455,accel:830,brake:1550,hp:105,mass:.95,truck:false},
    {id:'m4',n:'BMW M4',kind:'跑车',maxV:525,accel:960,brake:1700,hp:95,mass:.88,truck:false},
    {id:'r8',n:'Audi R8',kind:'超级跑车',maxV:580,accel:1060,brake:1800,hp:85,mass:.82,truck:false},
    {id:'g63',n:'Mercedes-AMG G 63',kind:'SUV',maxV:405,accel:650,brake:1400,hp:175,mass:1.45,truck:false},
    {id:'wrangler',n:'Jeep Wrangler',kind:'越野车',maxV:385,accel:630,brake:1380,hp:165,mass:1.38,truck:false},
    {id:'raptor',n:'Ford F-150 Raptor',kind:'皮卡',maxV:420,accel:720,brake:1420,hp:190,mass:1.55,truck:true},
    {id:'cascadia',n:'Freightliner Cascadia',kind:'重型货车',maxV:320,accel:450,brake:1200,hp:285,mass:2.5,truck:true},
    {id:'bearcat',n:'Lenco BearCat',kind:'装甲车',maxV:350,accel:510,brake:1320,hp:340,mass:3,truck:true}
  ],
  layout:[0,4,1,6,0,2,5,0,7,1,4,0,3,6,0,1,5,2,0,4,7,1,0,8],
  spec(car){
    if(!car.spec){const m=this.models[car.model==null?0:car.model]||this.models[0];car.spec=m;car.model=this.models.indexOf(m);car.mhp=car.mhp||m.hp;car.hp=car.hp==null?m.hp:car.hp;car.truck=m.truck}
    return car.spec;
  },
  decorate(s){
    if(!s||!s.cars)return;
    s.cars.forEach((car,i)=>{if(car.spec)return;const mi=this.layout[i%this.layout.length];car.model=mi;car.spec=this.models[mi];car.truck=car.spec.truck;car.mhp=car.spec.hp;car.hp=car.mhp;car.crashCd=0});
  },
  damage(s,car,amount,cause){
    if(!car||amount<=0)return;
    this.spec(car);car.hp=clamp(car.hp-amount,0,car.mhp);
    if(car.hp<=0&&!car.wrecked){car.vx=0;car.wrecked=true;
      s.floats=s.floats||[];s.floats.push({x:car.x,y:-155,t:'车辆报废 · '+(cause|| '严重损坏'),life:1.7,c:'#ff6a5c'});
      // 撞毁车辆计数 → 成就「马路杀手」
      s.wreckCount=(s.wreckCount||0)+1;
      if(s.wreckCount>=5)ach('wreck');
    }
  },
  witness(s,victim,policeOnly=false){
    if(victim&&victim.t==='巡查')return true;
    return s.npcs.some(n=>n!==victim&&!n.ko&&Math.abs(n.x-(victim?victim.x:s.p.x))<(policeOnly?340:270)&&(!policeOnly||n.t==='巡查'));
  },
  wanted(s,amount,text){
    s.wanted=Math.min(5,s.wanted+amount);s.starsFlash=.6;s.evadeT=0;
    s.floats=s.floats||[];s.floats.push({x:s.p.x,y:-175,t:text,life:1.35,c:'#ff6a5c'});AU.alert&&AU.alert();
  },
  accident(s,n,severity){
    const seen=this.witness(s,n,severity===1);
    if(seen){
      if(severity===1){if(n.t==='巡查')this.wanted(s,1,'撞倒巡查人员 · 通缉');}
      else this.wanted(s,n.t==='巡查'?2:1,n.t==='巡查'?'严重撞警 · 通缉':'严重肇事被目击 · 通缉');
    }else{
      s.trafficIncident={x:n.x,severity,t:14,escaped:false};
      s.floats=s.floats||[];s.floats.push({x:n.x,y:-155,t:'事故未被目击 · 请勿逃逸',life:1.5,c:'#ffd24d'});
    }
  },
  hitNPC(s,car,n,speed){
    if(n.lastCarHit!=null&&s.t-n.lastCarHit<.8)return;
    n.lastCarHit=s.t;
    const dir=Math.sign(car.vx)||Math.sign(n.x-car.x)||1;
    if(speed<85){
      n.dodgeT=.28;n.dodgeDir=Math.sign(n.x-car.x)||dir;n.face=n.dodgeDir;
      n.x=clamp(n.x+n.dodgeDir*16,60,this.worldW(s)-60);car.vx*=.9;
      s.floats.push({x:n.x,y:-125,t:'轻微接触 · 对方已避让',life:.75,c:'#8fd0ff'});return;
    }
    const severe=speed>=205;
    n.ko=true;n.koT=severe?4.8:1.55;n.face=dir;n.x=clamp(n.x+dir*(severe?42:18),60,this.worldW(s)-60);
    car.vx*=severe?.7:.86;
    this.damage(s,car,(speed/(car.spec.mass*90))*(severe?2.4:.7),'碰撞行人');
    for(let i=0;i<(severe?12:5);i++)s.dust.push({x:n.x,y:-25,vx:dir*rand(45,severe?240:130),vy:rand(-150,-20),life:.45,c:severe?'#c03028':'#b9a98a',sz:rand(2,4)});
    s.floats.push({x:n.x,y:-145,t:severe?'严重撞击 · 行人昏迷':'低速事故 · 短暂倒地',life:1.15,c:severe?'#ff6a5c':'#ffb347'});
    AU.punch&&AU.punch();G.setShake(severe?8:3);this.accident(s,n,severe?2:1);
  },
  worldW(s){return ROAM.world.w},
  use(s){
    if(!s||s.driving)return false;
    const cars=s.cars.filter(c=>Math.abs(s.p.x-c.x)<78).sort((a,b)=>Math.abs(s.p.x-a.x)-Math.abs(s.p.x-b.x));
    if(!cars.length)return false;
    if(cars.length===1){ROAM.stealCar(s,cars[0]);return true}
    const p=MENU.panel('附近车辆 · 选择驾驶','<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px">'+cars.map((car,i)=>{
      const m=this.spec(car),hp=Math.ceil(car.hp/car.mhp*100);
      return `<div class="card" data-car="${i}" style="cursor:pointer;padding:12px;border-color:${car.hp<=0?'#ff6a5c':'rgba(255,255,255,.16)'}"><b style="color:#e9e4d6">${m.n}</b><div style="font-size:11px;color:#8fd0ff;margin:4px 0">${m.kind} · 车况 ${hp}%</div><div style="font-size:11px;color:#9aa4ae">极速 ${Math.round(m.maxV/5)} · 耐久 ${m.hp} · ${car.driver?'有车主':'无人'}</div><div style="font-size:11px;color:${car.hp<=0?'#ff6a5c':'#7fe08a'};margin-top:7px">${car.hp<=0?'已报废':'点击上车'}</div></div>`;
    }).join('')+'</div>');
    p.querySelectorAll('[data-car]').forEach(b=>b.onclick=()=>{const car=cars[+b.dataset.car];if(car.hp<=0){AU.empty();return}p.remove();ROAM.stealCar(s,car)});
    return true;
  },
  driveUpd(s,dt,gy,ax){
    const car=s.driving,p=s.p;if(!car)return;
    const m=this.spec(car);s.floats=s.floats||[];
    s.carHitCd=Math.max(0,(s.carHitCd||0)-dt);s.vehicleCrashCd=Math.max(0,(s.vehicleCrashCd||0)-dt);
    if(car.hp<=0){this.exitWreck(s);return}
    const health=car.hp/car.mhp<.35?.68:1,maxV=m.maxV*health,inx=ax.x;
    if(inx){
      if(car.vx*inx<0)car.vx+=inx*m.brake*dt;else car.vx+=inx*m.accel*health*dt;
    }else{car.vx*=Math.max(0,1-(1.25+m.mass*.18)*dt);if(Math.abs(car.vx)<6)car.vx=0}
    car.vx=clamp(car.vx,-maxV*.45,maxV);
    car.x=clamp(car.x+car.vx*dt,80,ROAM.world.w-80);car.tilt=clamp(car.vx/5200,-.05,.05);
    p.x=car.x;p.y=0;p.vy=0;p.onG=true;p.state='drive';p.ph+=dt;
    if(inx)p.face=inx>0?1:-1;else if(car.vx)p.face=car.vx>0?1:-1;
    if(Math.abs(car.vx)>120&&Math.random()<.6)s.dust.push({x:car.x-p.face*(m.truck?46:34),y:-14,vx:-car.vx*.12+rand(-20,20),vy:-rand(6,26),life:.4,c:'rgba(150,160,150,1)',sz:rand(3,6)});
    if(health<.4&&Math.random()<dt*9)s.dust.push({x:car.x-p.face*20,y:-55,vx:rand(-15,15),vy:-rand(35,70),life:.8,c:'#4a4f55',sz:rand(4,8)});
    const speed=Math.abs(car.vx);
    if(speed>110){
      for(const n of s.npcs){
        if(n.ko||n.dodgeT>0)continue;
        const d=n.x-car.x,ad=Math.abs(d);
        if(ad<190&&Math.sign(d)===Math.sign(car.vx||1)){
          n.dodgeT=.65;n.dodgeDir=Math.sign(d)||1;n.x=clamp(n.x+n.dodgeDir*22,60,ROAM.world.w-60);n.face=n.dodgeDir;n.ph=rand(0,9);
          if(ad<110&&!n.nearMiss){n.nearMiss=true;addParts(2);s.floats.push({x:n.x,y:-130,t:'擦身而过 +2',life:.8,c:'#8fd0ff'});AU.passby&&AU.passby()}
        }
      }
    }
    if(speed>24){
      const hitR=m.truck?60:46;
      for(const n of s.npcs){if(n.ko)continue;if(n.dodgeT>0&&Math.abs(n.x-car.x)>hitR*.8)continue;if(Math.abs(n.x-car.x)<hitR)this.hitNPC(s,car,n,speed)}
    }
    if(speed>95){
      for(const pr of s.props){
        if(pr.broken||Math.abs(pr.x-car.x)> (m.truck?60:48))continue;
        pr.broken=true;const gain=pr.type==='trash'?5:3;addParts(gain);
        for(let i=0;i<10;i++)s.dust.push({x:pr.x,y:-20,vx:Math.sign(car.vx)*rand(60,190),vy:rand(-170,-10),life:.5,c:['#8a7a5a','#ffd77a','#6a6a5a'][irand(0,2)],sz:rand(2,4)});
        s.floats.push({x:pr.x,y:-120,t:'+$'+gain,life:.9,c:'#ffd24d'});this.damage(s,car,speed*.016/m.mass,'撞击路障');car.vx*=.78;
      }
    }
    if(s.vehicleCrashCd<=0){
      for(const other of s.cars){
        if(other===car)continue;
        const gap=Math.abs(other.x-car.x),range=(m.truck||this.spec(other).truck)?86:68;
        if(gap>=range)continue;
        const impact=Math.abs(car.vx-(other.vx||0));if(impact<18)continue;
        const dir=Math.sign(car.vx)||Math.sign(car.x-other.x)||1;
        car.x-=dir*10;other.x=clamp(other.x+dir*8,80,ROAM.world.w-80);
        this.damage(s,car,impact*.032/m.mass,'车辆碰撞');this.damage(s,other,impact*.022/this.spec(other).mass,'被其他车辆撞击');
        car.vx*=impact<75?.65:.25;s.vehicleCrashCd=.55;G.setShake(clamp(impact/45,2,9));AU.noise&&AU.noise(.16,.18,450);
        s.floats.push({x:car.x,y:-140,t:impact<75?'轻微剐蹭 · 未构成事故':'车辆碰撞 · 双方受损',life:1,c:impact<75?'#8fd0ff':'#ffb347'});
        if(impact>230&&!s.trafficIncident)s.trafficIncident={x:car.x,severity:1,t:12,escaped:false};
        break;
      }
    }
    const inc=s.trafficIncident;
    if(inc){inc.t-=dt;if(!inc.escaped&&Math.abs(car.x-inc.x)>540){inc.escaped=true;this.wanted(s,1,'肇事逃逸 · 已被报案')}if(inc.t<=0)s.trafficIncident=null}
  },
  exitWreck(s){
    const car=s.driving;if(!car)return;car.vx=0;ROAM.exitCar(s);HUD.prompt('车辆已报废 · 请另选一辆车');
  }
};

const VEHICLES_START=ROAM.start;
ROAM.start=function(px){const r=VEHICLES_START.call(this,px);VEHICLES.decorate(this.s);return r};
const VEHICLES_STEAL=ROAM.stealCar;
ROAM.stealCar=function(s,car){
  if(!car)return;VEHICLES.spec(car);
  if(car.hp<=0){s.floats=s.floats||[];s.floats.push({x:car.x,y:-140,t:'这辆车已经报废',life:1,c:'#ff6a5c'});AU.empty();return}
  const r=VEHICLES_STEAL.call(this,s,car);
  s.floats.push({x:car.x,y:-170,t:car.spec.n+' · '+car.spec.kind,life:1.25,c:'#8fd0ff'});return r;
};
const VEHICLES_EXIT=ROAM.exitCar;
ROAM.exitCar=function(s){
  const car=s.driving,speed=car?Math.abs(car.vx):0,r=VEHICLES_EXIT.call(this,s);
  if(car&&speed>250){const dmg=Math.round((speed-220)/11);this.hurtPlayer(s,dmg);s.p.stumble=.8;s.floats.push({x:s.p.x,y:-155,t:'高速跳车受伤 -'+dmg,life:1.2,c:'#ff6a5c'})}
  return r;
};
ROAM.driveUpd=function(s,dt,gy,ax){VEHICLES.driveUpd(s,dt,gy,ax)};
