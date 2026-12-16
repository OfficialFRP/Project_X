const MAX_CROWS=50, CROW_BURST_HOLD=.5, CROW_BURST_CHARGE=3, CROW_BURST_SPEED=1310;
function crowLimit(){return king()?Infinity:MAX_CROWS;}
const crowBurstArt=new Image();
function availableShieldCrows(r){return r.flock.filter(bird=>bird.hp>0&&!bird.dive&&!bird.fire&&!bird.nova);}

function queueCrowBurst(r,key){
  r.crowBurstHold=key&&r.jumps>=2&&keys.has('KeyZ')&&availableShieldCrows(r).length
    ?{key,started:r.time}:null;
}
function updateCrowBurstHold(r){
  const hold=r.crowBurstHold;
  if(!hold)return;
  if(r.jumps<2||r.grapple||r.climbing||!keys.has(hold.key)||!keys.has('KeyZ')||!availableShieldCrows(r).length){
    r.crowBurstHold=null;
    return;
  }
  if(r.time-hold.started>=CROW_BURST_HOLD){
    r.crowBurstHold=null;
    startCrowBurst(r,hold.key);
  }
}
function startCrowBurst(r,key){
  if(!key||r.jumps<2||!keys.has('KeyZ')||r.flagPose||!availableShieldCrows(r).length)return;
  r.crowGuard=true;
  r.crowBurst={key,started:r.time,face:r.face};
  r.vx=0;r.vy=0;r.flip=0;r.attack=null;r.throwAnim=null;r.charge=null;r.surface=null;
  sound('charged');
}
function cancelCrowBurst(r){
  if(!r)return;
  r.crowBurstHold=null;
  if(!r.crowBurst)return;
  r.crowBurst=null;
  r.vy=Math.max(35,r.vy);
}
function crowBurstProgress(r){const elapsed=r.time-r.crowBurst.started;return elapsed>=CROW_BURST_CHARGE-.001?1:clamp(elapsed/CROW_BURST_CHARGE,0,1);}
function crowBurstCoverage(r,x,y){
  return Math.max(600,...[r.cam,r.cam+W].flatMap(edge=>[r.camY,r.camY+H].map(height=>Math.hypot(edge-x,height-y))))+32;
}
function releaseCrowBurst(r){
  if(!r.crowBurst)return false;
  const birds=availableShieldCrows(r);
  const power=crowBurstProgress(r),face=r.crowBurst.face;
  cancelCrowBurst(r);
  if(!birds.length)return false;
  const x=r.x,y=r.y-43;
  const wave={x,y,power,face,started:r.time,radius:crowBurstCoverage(r,x,y)*(.42+.58*power),hit:new Set(),echoes:[]};
  r.crowWaves??=[];
  r.crowWaves.push(wave);
  r.crowBurstPose={until:r.time+.43,face};
  r.vy=-65;
  const directions=Math.max(birds.length,8);
  for(let i=0;i<directions;i++){
    const angle=i*2*Math.PI/directions;
    const bird=birds[i]??{x,y};
    bird.nova={wave,angle,distance:0};
    bird.x=x;bird.y=y;
    if(!birds[i])wave.echoes.push(bird);
  }
  burst(x,y,'#fff1ec',28);
  burst(x,y,'#ff454c',18);
  r.notice={text:power===1?'Crow burst · Full charge':'Crow burst',t:1.6};
  sound('burst');
  return true;
}
function crowBurstEnemyHit(enemy,wave){
  if(enemy.hp<=0||wave.hit.has(enemy))return;
  wave.hit.add(enemy);
  const lethal=wave.power>=1&&!enemy.mainBoss;
  const damage=lethal?enemy.hp/Math.max(.001,playerDamageScale())+1:
    enemy.boss||enemy.mainBoss?85*8**wave.power:35+155*wave.power;
  strike(enemy,damage,'crow-bomb');
}
function updateCrowBurstWave(r,dt){
  if(r.crowBurst&&(!keys.has('KeyZ')||!availableShieldCrows(r).length))cancelCrowBurst(r);
  if(!r.crowWaves?.length)return;
  const enemies=activeEnemies();
  for(const wave of r.crowWaves){
    for(const echo of wave.echoes)if(echo.nova)updateBurstCrow(echo,dt);
    const radius=Math.min(wave.radius,Math.max(0,r.time-wave.started-.045)*CROW_BURST_SPEED);
    for(const crate of r.platforms){
      if(crate.kind!=='crate'||!(crate.hp>0))continue;
      const nearestX=clamp(wave.x,crate.x,crate.x+crate.w);
      const nearestY=clamp(wave.y,crate.y,crate.baseY??street);
      if(Math.hypot(nearestX-wave.x,nearestY-wave.y)<=radius)breakCrate(crate,crate.hp);
    }
    for(const enemy of enemies){
      const targetY=clamp(wave.y,enemy.y-bodyHeight(enemy),enemy.y);
      if(Math.hypot(enemy.x-wave.x,targetY-wave.y)<=radius)crowBurstEnemyHit(enemy,wave);
    }
  }
  r.crowWaves=r.crowWaves.filter(wave=>r.time-wave.started<wave.radius/CROW_BURST_SPEED+.1);
}
function updateBurstCrow(bird,dt){
  const nova=bird.nova,{wave,angle}=nova;
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const previous=nova.distance;
  nova.distance=Math.min(wave.radius,nova.distance+dt*(CROW_BURST_SPEED+170));
  bird.x=wave.x+dx*nova.distance;
  bird.y=wave.y+dy*nova.distance;
  for(const enemy of activeEnemies()){
    const x=enemy.x-wave.x,y=enemy.y-bodyHeight(enemy)*.5-wave.y;
    const projected=x*dx+y*dy;
    if(projected>=previous-24&&projected<=nova.distance+24&&Math.abs(x*dy-y*dx)<32)crowBurstEnemyHit(enemy,wave);
  }
  if(nova.distance>=wave.radius){bird.nova=null;bird.readyAt=run.time+.4;}
}
function burstFormation(r,index,count){
  const angle=(index/count)*Math.PI*2+r.time*1.55;
  return [r.x+Math.cos(angle)*68,r.y-43+Math.sin(angle)*58];
}
function drawCrowBurstPose(r){
  const charging=r.crowBurst;
  const releasing=r.crowBurstPose?.until>r.time;
  if(!charging&&!releasing)return false;
  const progress=charging?crowBurstProgress(r):1;
  ctx.save();
  const cx=r.x,cy=r.y-43;
  const size=charging?42+progress*47:91;
  const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,size);
  glow.addColorStop(0,charging?'#fff6f0':'#ffffff');
  glow.addColorStop(.37,'rgba(255,'+Math.round(56+192*progress)+','+Math.round(44+174*progress)+',.67)');glow.addColorStop(1,'#ff193100');
  ctx.globalAlpha=charging?.45+progress*.42:clamp((r.crowBurstPose.until-r.time)*2.4,0,1);
  ctx.fillStyle=glow;ctx.fillRect(cx-size,cy-size,size*2,size*2);
  ctx.globalAlpha=1;
  ctx.translate(cx,r.y);ctx.scale(charging?charging.face:r.crowBurstPose.face,1);
  if(charging){ctx.translate(0,-43);ctx.rotate(.19);ctx.translate(0,43);}
  ctx.shadowColor=progress>.55?'#fffdfa':'#ff263e';
  ctx.shadowBlur=8+progress*25;
  const emmy=profile.avatar==='emmy'&&emmyAvailable();
  const height=charging?56:84;
  ctx.filter='brightness('+(1+Math.pow(progress,3)*.66)+')';
  if(profile.skin<3&&crowBurstArt.naturalWidth){
    art(crowBurstArt,crowBurstFrames,(emmy?2:0)+(charging?0:1),0,charging?-13:0,height);
    if(charging&&!emmy){
      ctx.shadowBlur=0;
      line('#b66d51',3,[3,-51],[6,-50]);
      line('#4b2929',.9,[2.7,-51],[4.5,-50],[6.2,-51]);
    }
    if(r.masked){
      line('#181527',7,[4,charging?-56:-69],[15,charging?-53:-66]);
    }
  }else{
    const pose=charging?outfitMotion(profile.skin,emmy,3):armsOutJump(profile.skin,emmy);
    if(pose?.[0]?.naturalWidth)art(...pose,0,charging?-13:0,height);
    else if(crowBurstArt.naturalWidth)art(crowBurstArt,crowBurstFrames,(emmy?2:0)+(charging?0:1),0,charging?-13:0,height);
    else{ctx.restore();return false;}
  }
  ctx.restore();
  return true;
}
function drawBurstLightning(bird){
  const n=bird.nova,dx=Math.cos(n.angle),dy=Math.sin(n.angle);
  const reach=Math.min(90,n.distance);
  const points=[[bird.x,bird.y]];
  for(let i=1;i<=5;i++){
    const s=reach*i/5,a=Math.sin(clock*46+i*5+n.angle)*7*(1-i/7);
    points.push([bird.x-dx*s-dy*a,bird.y-dy*s+dx*a]);
  }
  line('#ff293cbd',7,...points);line('#ffefdd',2.1,...points);
}
function drawCrowBurstWaves(r){
  for(const wave of r.crowWaves||[]){
    for(const echo of wave.echoes){
      if(!echo.nova)continue;
      ctx.save();
      ctx.globalAlpha=.84;
      drawBurstLightning(echo);
      ctx.shadowColor='#fff0f4';ctx.shadowBlur=16;
      ctx.filter='brightness(3.7) saturate(.25)';
      bird(echo.x,echo.y,.72,true,Math.sign(Math.cos(echo.nova.angle))||1);
      ctx.restore();
    }
    const age=r.time-wave.started, radius=Math.min(wave.radius,Math.max(4,(age-.045)*CROW_BURST_SPEED));
    ctx.save();
    ctx.globalAlpha=clamp(1-radius/(wave.radius+70),.12,.9);
    ctx.shadowColor='#ff3e57';ctx.shadowBlur=16;
    for(const [offset,color,width] of [[0,'#fef7f3',4],[-17,'#ff444d',3],[-34,'#ffe7d7',1.5]]){
      ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.beginPath();ctx.arc(wave.x,wave.y,Math.max(3,radius+offset),0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
}
