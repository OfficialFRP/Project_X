// Awakened attacks use simulation time. The dive leaves the camera at the launch point.
const awakenedArt=new Image(),CHAIN_TIME=.38;
const awakenedFrames=[[96,0,122,282],[397,0,176,282],[79,306,133,300],[389,337,161,221]];
function awPoint(e){return [e.x,e.y+depth(e)-bodyHeight(e)*.5];}
function awTargets(r,smash=false){
  return activeEnemies().filter(e=>{
    const [x,y]=awPoint(e);
    if(smash){
      const half=bodyHeight(e)/2;
      return e.hp>0&&x+half*.55>=r.cam&&x-half*.55<=r.cam+W&&y+half>=r.camY&&y-half<=r.camY+H;
    }
    return e.hp>0&&x>=r.cam&&x<=r.cam+W&&y>=r.camY&&y<=r.camY+H;
  });
}
function awEffect(r,type,data){
  (r.storm??=[]).push({type,at:r.time,seed:Math.random()*1000,...data});
}
function awHit(r,e,heavy,smash=false){
  if(!e||e.hp<=0)return;
  const [x,y]=awPoint(e),boss=e.boss||e.mainBoss;
  const damage=smash?e.hp+1:boss?(e.maxHp||e.kind.hp||e.hp)*(e.mainBoss?.12:.32)*(heavy?1:.4):heavy?e.hp+1:70;
  strike(e,damage/playerDamageScale(),'ranged');
  if(e.hp<=0){
    awEffect(r,'flash',{x,y,enemy:{...e,hp:1,hit:0}});
    burst(x,y,'#decfff',12);
  }
}
function awCast(r,code){
  if(code==='KeyB'){r.arcStart=r.time;return;}
  if(code==='KeyV'){
    r.skyStart=r.time;
  }
  if(code==='KeyC'){
    if(r.thunderDive){r.thunderDive.repeat=true;return;}
    r.grapple=null;r.climbing=false;r.vy=0;r.slam=r.comboJump=false;
    r.thunderDive={at:r.time,ground:street+depth(r)<=r.camY+H?street:r.camY+H-24-depth(r)};
  }
}
function awRelease(r,cancel){
  const heavy=r.time-r.arcStart>=CHAIN_TIME;
  r.arcStart=null;
  if(cancel||!silverActive(r))return;
  const list=[...new Set(awTargets(r,heavy))];
  if(heavy&&list.length>1)trackAchievement('chainArc');
  let from=[r.x,r.y+depth(r)-65],first=true;
  r.handPose=r.time+.27;
  while(list.length){
    const distance=e=>{const [x,y]=awPoint(e);return Math.hypot(x-from[0],y-from[1]);};
    list.sort((a,b)=>distance(a)-distance(b));
    const target=list.shift();
    if(!heavy&&distance(target)>(first?560:340))break;
    const to=awPoint(target);
    if(first)r.face=Math.sign(to[0]-r.x)||r.face;
    awEffect(r,'stream',{from,to,hand:first,heavy});
    awHit(r,target,heavy,heavy);
    first=false;from=to;
    if(!heavy)break;
  }
  if(first)awEffect(r,'stream',{hand:true,from,to:[r.x+260*r.face,from[1]],heavy});
  sound('charged');
}
function tickAwakened(r){
  if(!silverActive(r))r.skyStart=r.arcStart=null;
  const d=r.thunderDive;
  if(d){
    const age=r.time-d.at;
    if(age>=.105&&!d.hit){
      d.hit=true;
      const x=r.x,y=d.ground+depth(r);
      awEffect(r,'impact',{x,y,radius:crowBurstCoverage(r,x,y)});
      for(const o of r.platforms){
        if(!['crate','box'].includes(o.kind)||!(o.hp>0))continue;
        const top=o.y+depth(o),bottom=(o.baseY??street)+depth(o);
        if(o.x+o.w>=r.cam&&o.x<=r.cam+W&&bottom>=r.camY&&top<=r.camY+H)breakCrate(o,o.hp);
      }
      sound('burst');burst(x,y-5,'#b383ff',28);
      // Snapshot before boss deaths change the active encounter.
      const victims=new Set(awTargets(r,true));
      if(victims.size)trackAchievement('smash');
      for(const e of victims)awHit(r,e,true,true);
    }
    if(age>=.26){
      r.thunderDive=null;
      if(silverActive(r)&&(d.repeat||keys.has('KeyC')))awCast(r,'KeyC');
    }
  }
  if(!r.storm)return;
  for(const f of r.storm){
    if(f.type==='sky'&&!f.hit){
      f.to=awPoint(f.target);
      if(r.time-f.at>=.067){f.hit=true;awHit(r,f.target,true);}
    }
  }
  r.storm=r.storm.filter(f=>r.time-f.at<(f.type==='shower'?.7:f.type==='impact'?.56:.38));
}
function diveOffset(r){
  const d=r.thunderDive;
  if(!d)return 0;
  const age=r.time-d.at;
  const t=d.hit?clamp((age-.135)/.125,0,1):0;
  return (d.ground-r.y)*(d.hit?(1-t)**2:(age/.105)**2);
}
function drawAwPose(r){
  if(!r.thunderDive&&r.skyStart==null&&r.skyPose>r.time&&drawSkyRelease(r))return true;
  const pose=r.thunderDive?3:r.skyStart!=null||r.skyPose>r.time?2:r.arcStart!=null?0:r.handPose>r.time?1:-1;
  if(pose<0||!awakenedArt.naturalWidth)return false;
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(r.face,1);
  ctx.shadowBlur=7;ctx.shadowColor='#e3ccff';
  art(awakenedArt,awakenedFrames,pose,[0,12,0,0][pose],0,[100,100,107,78][pose]);
  if(pose===0){
    const p=clamp((r.time-r.arcStart)/CHAIN_TIME,0,1);
    silverArcs(12,-61,8+14*p,r.time,1);
    if(p===1)line('#ffffff',3,[9,-61],[18,-61]);
  }
  ctx.restore();return true;
}
// A fixed seed holds each descending bolt together as its leading edge travels.
function stormBolt(a,b,seed,progress=1,width=1,fine=false){
  const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.max(1,Math.hypot(dx,dy));
  const n=Math.ceil(dist/13)+3,points=[a],forks=[];
  const noise=i=>Math.sin(i*71+seed*26)*Math.cos(i*13+seed);
  for(let i=1;i<=Math.ceil(n*progress);i++){
    const t=Math.min(progress,i/n),bend=Math.sin(t*Math.PI)*(fine?Math.min(6,dist*.035):Math.min(32,dist*.14))*(noise(i)+.7*Math.sin(t*13+seed));
    const x=a[0]+dx*t-bend*dy/dist,y=a[1]+dy*t+bend*dx/dist;
    points.push([x,y]);
    if(!fine&&i%5===2)forks.push([[x,y],[x+noise(i+2)*24,y+9],[x+noise(i+2)*35+7,y+16],[x+noise(i+2)*51,y+31]]);
  }
  if(points.length<2)return;
  ctx.save();ctx.lineJoin=ctx.lineCap='round';
  for(const fork of forks){line('#965fffaa',3,...fork);line('#e9e0ff',.85,...fork);}
  line('#6220f54d',15*width,...points);line('#b281ff',5*width,...points);line('#fcffff',2*width,...points);
  ctx.restore();
}
function drawStorm(r){
  if(r.skyStart!=null){
    const p=clamp((r.time-r.skyStart)/SKY_CHARGE,0,1);
    const y=clamp(r.y+depth(r)+diveOffset(r)-132,r.camY+20,r.camY+H-25);
    box(r.x-47,y,94,8,'#140927','#ddbcff');
    box(r.x-45,y+2,90*p,4,p===1?'#fff':'#c48aff',null);
    label(p===1?'STORM READY':'V  '+Math.floor(p*100)+'%',r.x-37,y-4,'#fff',11);
  }
  for(const f of r.storm||[]){
    const age=r.time-f.at,t=age/.38;
    if(f.type==='shower'){drawShower(r,f,age);continue;}
    if(f.type==='impact'){drawSmashWave(f,age);continue;}
    ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*1.6);
    if(f.type==='sky'){
      stormBolt(f.from,f.to,f.seed,Math.min(1,age/.067),1.5);
      if(f.hit)stormBolt(f.to,[f.to[0]+15,r.camY+H],f.seed+1,Math.min(1,(age-.067)/.045),.7);
    }else if(f.type==='stream'){
      const origin=f.hand?[r.x+40*r.face,r.y+depth(r)-66+diveOffset(r)]:f.from;
      stormBolt(origin,f.to,f.seed+Math.floor(age*22),1,f.heavy?.76:.53,true);
    }else{
      if(age<.09){
        ctx.save();ctx.filter='brightness(0) invert(1)';ctx.translate(0,depth(f.enemy));drawEnemy(f.enemy);ctx.restore();
      }
      ctx.translate(f.x,f.y);
      const n=7;
      for(let j=0;j<n;j++){
        const angle=j*6.283/n+f.seed;
        const radius=75*Math.sqrt(t)*(.85+.15*Math.sin(j+f.seed));
        stormBolt([0,0],[radius*Math.cos(angle),radius*Math.sin(angle)],f.seed+j,1,.7);
      }
    }
    ctx.restore();
  }
}

function drawSmashWave(f,age){
  const t=clamp(age/.56,0,1),radius=8+f.radius*(1-(1-t)**2);
  ctx.save();ctx.translate(f.x,f.y);
  // Local white detonation keeps repeated hits readable without washing out the screen.
  if(age<.2){
    const size=95+age*800;
    const glow=ctx.createRadialGradient(0,0,0,0,0,size);
    glow.addColorStop(0,'#fff');glow.addColorStop(.34,'#f7faffee');
    glow.addColorStop(.65,'#af87ffaa');glow.addColorStop(1,'#722fff00');
    ctx.globalAlpha=1-age/.2;ctx.fillStyle=glow;ctx.fillRect(-size,-size,2*size,2*size);
    for(let j=0;j<14;j++){
      const a=-Math.PI*j/13,reach=size*(.72+.25*Math.sin(j*9+f.seed));
      stormBolt([0,0],[Math.cos(a)*reach,Math.sin(a)*reach],f.seed+j,1,.84);
    }
  }
  ctx.globalAlpha=1-t*t;
  ctx.shadowColor='#a850ff';ctx.shadowBlur=14;
  for(const [inset,color,width] of [[0,'#925aff99',17],[0,'#fff',4],[15,'#d6baff',2],[34,'#813fff',3]]){
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.arc(0,0,Math.max(1,radius-inset),0,Math.PI*2);ctx.stroke();
  }
  const rim=[],n=Math.ceil(radius*.32)+30;
  for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n;
    const d=radius+Math.sin(j*14.3+f.seed+Math.floor(age*32))*12+5*Math.cos(j*5);
    rim.push([Math.cos(a)*d,Math.sin(a)*d]);
  }
  rim.push(rim[0]);
  line('#6f27ff',5,...rim);line('#ecffff',1.8,...rim);
  ctx.restore();
}

const SKY_CHARGE=2;
function flyUltra(r,dt,horizontal,up,down){
  const vertical=r.thunderDive?0:Number(up)-Number(down);
  const speed=(r.sprint===horizontal&&horizontal?675:423)/Math.max(1,Math.hypot(horizontal,vertical));
  const ease=1-Math.exp(-dt*(r.thunderDive?28:14));
  r.vx+=(horizontal*speed-r.vx)*ease;
  r.vy+=(-vertical*speed-r.vy)*ease;
  if(Math.abs(r.vx)<.5)r.vx=0;
  if(Math.abs(r.vy)<.5)r.vy=0;
  if(horizontal)r.face=horizontal;
  r.x=clamp(r.x+r.vx*dt,r.arena?r.arena.left+21:30,r.arena?r.arena.right-21:Infinity);
  r.y=Math.min(street,r.y+r.vy*dt);
  if(r.y===street&&r.vy>0)r.vy=0;
  r.jumps=r.y<street?1:0;
  r.surface=r.grapple=null;
  r.climbing=r.crawling=r.comboJump=r.slam=r.kneeHeld=false;
  r.moving=!!(r.vx||r.vy);
}
function releaseSky(r,cancel){
  const full=r.time-r.skyStart>=SKY_CHARGE-.0001;
  r.skyStart=null;
  if(cancel||!silverActive(r))return;
  if(!full){
    const targets=awTargets(r).filter(e=>e.boss||e.mainBoss||!r.storm?.some(f=>f.target===e&&!f.hit));
    const target=targets[Math.floor(Math.random()*targets.length)];
    if(!target)return;
    r.castAt=r.time;r.castFace=Math.sign(target.x-r.x)||r.face;
    r.skyPose=r.time+.27;
    const [x,y]=awPoint(target);
    awEffect(r,'sky',{target,from:[x+Math.random()*140-70,r.camY-12],to:[x,y]});
    sound('charged');
    return;
  }
  r.castAt=r.time;r.castFace=r.face;
  r.skyPose=r.time+.42;
  // Keep the impact locations after strike() removes enemies or changes the boss phase.
  const targets=[...new Set(awTargets(r,true))],bolts=[];
  for(const e of targets){
    const to=awPoint(e),count=Math.random()<.5?2:3;
    for(let i=0;i<count;i++){
      bolts.push({to,from:[to[0]+rand(-135,135),r.camY-18],delay:i*.118+rand(0,.056),seed:rand(0,999)});
    }
  }
  if(targets.length)trackAchievement('shower');
  awEffect(r,'shower',{x:r.x,y:r.y+depth(r)-45,bolts,radius:crowBurstCoverage(r,r.x,r.y-45)});
  for(const e of targets)awHit(r,e,true,true);
  sound('burst');
}
function drawShower(r,f,age){
  ctx.save();
  // One short contrast pulse for the entire attack, independent of target count.
  if(age<.18){
    ctx.globalAlpha=age<.065?.52*(1-age/.065):.42*(1-(age-.065)/.115);
    ctx.fillStyle=age<.065?'white':'black';
    ctx.fillRect(r.cam,r.camY,W,H);
  }
  for(const bolt of f.bolts){
    const t=age-bolt.delay;
    if(t<0||t>.19)continue;
    ctx.globalAlpha=clamp(1-(t-.045)/.145,0,1);
    stormBolt(bolt.from,bolt.to,bolt.seed,Math.min(1,t/.044),1.15);
    if(t<.044)continue;
    const [x,y]=bolt.to,u=(t-.044)/.146;
    for(let i=0;i<11;i++){
      const a=bolt.seed+i*2.4,dx=Math.cos(a)*(18+i*4),dy=Math.sin(a)*40-21;
      const px=x+dx*u,py=y+dy*u+35*u*u;
      if(i%3===0)box(px,py,3+i%4,3,'#332044','#cdacff');
      else line(i%2?'#fff':'#d699ff',2,[px,py],[px+dx*.18,py+dy*.18]);
    }
  }
  ctx.shadowBlur=14;ctx.shadowColor='#a859ff';
  for(const delay of [0,.16]){
    const t=(age-delay)/.46;
    if(t<0||t>1)continue;
    ctx.globalAlpha=1-t*t;
    ctx.beginPath();ctx.arc(f.x,f.y,6+f.radius*(1-(1-t)**2),0,Math.PI*2);
    ctx.lineWidth=13;ctx.strokeStyle='#9446ff99';ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle='#ffffff';ctx.stroke();
  }
  ctx.restore();
}
