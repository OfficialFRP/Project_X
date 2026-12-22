// Awakened attacks use simulation time. The dive leaves the camera at the launch point.
const awakenedArt=new Image(),CHAIN_TIME=.38;
const awakenedFrames=[[96,0,122,282],[397,0,176,282],[79,306,133,300],[389,337,161,221]];
function awPoint(e){return [e.x,e.y+depth(e)-bodyHeight(e)*.5];}
function awTargets(r){
  return activeEnemies().filter(e=>{
    const [x,y]=awPoint(e);
    return e.hp>0&&x>=r.cam&&x<=r.cam+W&&y>=r.camY&&y<=r.camY+H;
  });
}
function awEffect(r,type,data){
  (r.storm??=[]).push({type,at:r.time,seed:Math.random()*1000,...data});
}
function awHit(r,e,heavy){
  if(!e||e.hp<=0)return;
  const [x,y]=awPoint(e),boss=e.boss||e.mainBoss;
  const damage=boss?(e.maxHp||e.kind.hp||e.hp)*(e.mainBoss?.12:.32)*(heavy?1:.4):heavy?e.hp+1:70;
  strike(e,damage/playerDamageScale(),'ranged');
  if(e.hp<=0){
    awEffect(r,'flash',{x,y,enemy:{...e,hp:1,hit:0}});
    burst(x,y,'#decfff',12);
  }
}
function awCast(r,code){
  if(code==='KeyB'){r.arcStart=r.time;return;}
  if(code==='KeyV'){
    const targets=awTargets(r).filter(e=>e.boss||e.mainBoss||!r.storm?.some(f=>f.target===e&&!f.hit));
    const target=targets[Math.floor(Math.random()*targets.length)];
    if(!target)return;
    r.skyPose=r.time+.19;
    const [x,y]=awPoint(target);
    awEffect(r,'sky',{target,from:[x+Math.random()*140-70,r.camY-12],to:[x,y]});
    sound('charged');
  }
  if(code==='KeyC'){
    if(r.thunderDive){r.thunderDive.repeat=true;return;}
    r.grapple=null;r.climbing=false;r.vx=r.vy=0;
    r.thunderDive={at:r.time,ground:street};
  }
}
function awRelease(r,cancel){
  const heavy=r.time-r.arcStart>=CHAIN_TIME;
  r.arcStart=null;
  if(cancel||!silverActive(r))return;
  const list=awTargets(r);
  let from=[r.x,r.y+depth(r)-65],first=true;
  r.handPose=r.time+.27;
  while(list.length){
    const distance=e=>{const [x,y]=awPoint(e);return Math.hypot(x-from[0],y-from[1]);};
    list.sort((a,b)=>distance(a)-distance(b));
    const target=list.shift();
    if(distance(target)>(first?560:340))break;
    const to=awPoint(target);
    if(first)r.face=Math.sign(to[0]-r.x)||r.face;
    awEffect(r,'stream',{from,to,hand:first,heavy});
    awHit(r,target,heavy);
    first=false;from=to;
    if(!heavy)break;
  }
  if(first)awEffect(r,'stream',{hand:true,from,to:[r.x+260*r.face,from[1]],heavy});
  sound('charged');
}
function tickAwakened(r){
  if(!silverActive(r))r.arcStart=null;
  const d=r.thunderDive;
  if(d){
    const age=r.time-d.at;
    if(age>=.105&&!d.hit){
      d.hit=true;
      const x=r.x,y=d.ground+depth(r);
      awEffect(r,'impact',{x,y});
      sound('burst');burst(x,y-5,'#b383ff',28);
      for(const e of [...activeEnemies()])if(e.hp>0&&Math.hypot(e.x-x,e.y+depth(e)-y)<200)awHit(r,e,true);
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
  r.storm=r.storm.filter(f=>r.time-f.at<.38);
}
function diveOffset(r){
  const d=r.thunderDive;
  if(!d)return 0;
  const age=r.time-d.at;
  return (d.ground-r.y)*(age<.105?(age/.105)**2:Math.max(0,1-(age-.105)/.155)**3);
}
function drawAwPose(r){
  const pose=r.thunderDive?3:r.skyPose>r.time?2:r.arcStart!=null?0:r.handPose>r.time?1:-1;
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
function stormBolt(a,b,seed,progress=1,width=1){
  const dx=b[0]-a[0],dy=b[1]-a[1],dist=Math.max(1,Math.hypot(dx,dy));
  const n=Math.ceil(dist/13)+3,points=[a],forks=[];
  const noise=i=>Math.sin(i*71+seed*26)*Math.cos(i*13+seed);
  for(let i=1;i<=Math.ceil(n*progress);i++){
    const t=Math.min(progress,i/n),bend=Math.sin(t*Math.PI)*Math.min(32,dist*.14)*(noise(i)+.7*Math.sin(t*13+seed));
    const x=a[0]+dx*t-bend*dy/dist,y=a[1]+dy*t+bend*dx/dist;
    points.push([x,y]);
    if(i%5===2)forks.push([[x,y],[x+noise(i+2)*24,y+9],[x+noise(i+2)*35+7,y+16],[x+noise(i+2)*51,y+31]]);
  }
  if(points.length<2)return;
  ctx.save();ctx.lineJoin=ctx.lineCap='round';
  for(const fork of forks){line('#965fffaa',3,...fork);line('#e9e0ff',.85,...fork);}
  line('#6220f54d',15*width,...points);line('#b281ff',5*width,...points);line('#fcffff',2*width,...points);
  ctx.restore();
}
function drawStorm(r){
  for(const f of r.storm||[]){
    const age=r.time-f.at,t=age/.38;
    ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*1.6);
    if(f.type==='sky'){
      stormBolt(f.from,f.to,f.seed,Math.min(1,age/.067),1.5);
      if(f.hit)stormBolt(f.to,[f.to[0]+15,r.camY+H],f.seed+1,Math.min(1,(age-.067)/.045),.7);
    }else if(f.type==='stream'){
      const origin=f.hand?[r.x+40*r.face,r.y+depth(r)-66+diveOffset(r)]:f.from;
      stormBolt(origin,f.to,f.seed+Math.floor(age*42),1,f.heavy?1.4:1);
      stormBolt(origin,f.to,f.seed+Math.floor(age*32)+17,1,.45);
    }else{
      const ground=f.type==='impact';
      if(!ground&&age<.09){
        ctx.save();ctx.filter='brightness(0) invert(1)';ctx.translate(0,depth(f.enemy));drawEnemy(f.enemy);ctx.restore();
      }
      ctx.translate(f.x,f.y);
      if(ground){
        ctx.strokeStyle='#eddfff';ctx.lineWidth=5*(1-t);ctx.beginPath();
        ctx.ellipse(0,0,210*Math.sqrt(t),38*Math.sqrt(t),0,0,Math.PI*2);ctx.stroke();
      }
      const n=ground?12:7;
      for(let j=0;j<n;j++){
        const angle=ground?-Math.PI*j/(n-1):j*6.283/n+f.seed;
        const radius=(ground?190:75)*Math.sqrt(t)*(.85+.15*Math.sin(j+f.seed));
        stormBolt([0,0],[radius*Math.cos(angle),radius*Math.sin(angle)],f.seed+j,1,.7);
      }
    }
    ctx.restore();
  }
}
