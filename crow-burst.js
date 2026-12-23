const MAX_CROWS=50, CROW_BURST_HOLD=.25, CROW_BURST_CHARGE=1.25, CROW_BURST_SPEED=1310;
function crowLimit(){return king()?Infinity:MAX_CROWS;}
const crowBurstArt=new Image();
function availableShieldCrows(r){return silverActive(r)?[]:r.flock.filter(bird=>bird.hp>0&&!bird.dive&&!bird.fire&&!bird.nova);}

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
  if(power===1&&silverReady(r))return gatherFlock(r);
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
  trackAchievement('burstHit');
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
  const charging=r.crowBurst||r.gather;
  const dark=charging&&(r.gather||silverReady(r));
  const releasing=r.crowBurstPose?.until>r.time;
  if(!charging&&!releasing)return false;
  const progress=r.crowBurst?crowBurstProgress(r):1;
  ctx.save();
  const cx=r.x,cy=r.y-43;
  const size=charging?42+progress*47:91;
  const glow=ctx.createRadialGradient(cx,cy,2,cx,cy,size);
  if(dark&&progress>.48){
    glow.addColorStop(0,'#06020b');glow.addColorStop(.44,'#26053c');glow.addColorStop(.7,'#9436fb');glow.addColorStop(1,'#7c21ff00');
  }else{
  glow.addColorStop(0,charging?'#fff6f0':'#ffffff');
  glow.addColorStop(.37,'rgba(255,'+Math.round(56+192*progress)+','+Math.round(44+174*progress)+',.67)');glow.addColorStop(1,'#ff193100');
  }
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
    ctx.shadowColor=wave.silver?'#ac51ff':'#ff3e57';ctx.shadowBlur=16;
    if(wave.silver&&age<.32)silverArcs(wave.x,wave.y,radius,r.time,1-age/.32);
    for(const [offset,color,width] of [[0,'#fef7f3',4],[-17,wave.silver?'#932bff':'#ff444d',3],[-34,wave.silver?'#160525':'#ffe7d7',1.5]]){
      ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.beginPath();ctx.arc(wave.x,wave.y,Math.max(3,radius+offset),0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
}

// The charge, collapse and protection all use gameplay time, so pause freezes them.
const silverX=new Image(), COLLAPSE_TIME=.42;
function fullFlock(r){
  return r.flock.length>=MAX_CROWS&&r.flock.filter(b=>b.hp>0).length>=MAX_CROWS;
}
function silverReady(r){return profile.avatar!=='emmy'&&fullFlock(r);}
function silverActive(r){return r.time<r.silverUntil;}
function gatherFlock(r){
  r.gather={start:r.time,face:r.face};
  r.vx=r.vy=0;
  r.fireHold=r.crowTapAt=null;
  for(const b of r.flock)b.dive=b.fire=b.nova=null;
  return true;
}
function gatherRadius(t){
  return t<.38?1+1.15*Math.sin(t/.38*Math.PI/2):2.15*Math.cos((t-.38)/.62*Math.PI/2);
}
function updateGather(r){
  const elapsed=r.time-r.gather.start;
  if(elapsed<COLLAPSE_TIME){
    const birds=r.flock.filter(b=>b.hp>0),scale=gatherRadius(elapsed/COLLAPSE_TIME);
    birds.forEach((b,i)=>{
      const [x,y]=burstFormation(r,i,birds.length);
      b.x=r.x+(x-r.x)*scale;b.y=r.y-43+(y-r.y+43)*scale;
    });
    return;
  }
  const x=r.x,y=r.y-43;
  r.gather=null;r.silverUntil=r.time+20;
  r.crowGuard=false;r.crowHold=null;r.charge=null;r.pendingCards.length=0;
  r.comboJump=false;r.holdDown=0;
  r.crowWaves??=[];
  r.crowWaves.push({x,y,started:r.time,power:1,face:r.face,silver:true,
    radius:crowBurstCoverage(r,x,y),hit:new Set(),echoes:[]});
  for(const b of r.flock){b.x=x;b.y=y;b.readyAt=r.time+.45;}
  for(const color of ['#11051d','#ad42ff','#ffffff'])burst(x,y,color,21);
  sound('burst');
}

function silverArcs(x,y,radius,time,strength){
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha*=strength;
  const tick=Math.floor(time*23);
  for(let j=0;j<5;j++){
    const points=[];
    for(let k=0;k<8;k++){
      const angle=j*1.257+time*2+k*.112;
      const d=radius*(.9+.17*Math.sin(tick*7+j*83+k*15));
      points.push([Math.cos(angle)*d,Math.sin(angle)*d]);
    }
    line('#100619',5,...points);
    line('#a044ff',3,...points);
    line('#fff',1,...points.slice(1,6));
    const [sx,sy]=points[6];
    line(['#fff','#bc66ff','#100619'][j%3],2,[sx,sy],[sx*1.18,sy*1.18]);
  }
  ctx.restore();
}
function drawSilverCharge(r){
  const p=r.gather?1:crowBurstProgress(r),shade=clamp((p-.42)/.58,0,1);
  const x=r.x,y=r.y-43;
  if(shade)silverArcs(x,y,r.gather?Math.max(8,65*gatherRadius((r.time-r.gather.start)/COLLAPSE_TIME)):64,r.time,shade);
  if(r.gather)return;
  const top=y+79;
  ctx.save();
  ctx.shadowColor='#ab50ff';ctx.shadowBlur=7;
  box(x-49,top-1,98,9,'#0b0616','#e4c3ff');
  box(x-47,top+1,94*p,5,'#ff634b',null);
  ctx.globalAlpha=shade;
  const fill=ctx.createLinearGradient(x-47,0,x+47,0);
  fill.addColorStop(0,'#160722');fill.addColorStop(.55,'#7224cc');fill.addColorStop(1,'#d19bff');
  ctx.fillStyle=fill;ctx.fillRect(x-47,top+1,94*p,5);
  for(let i=0;i<4;i++){
    const a=x-47+((i*.25+r.time*1.4)%1)*90*p;
    line('#fff',1,[a,top+6],[a+3,top+1]);
  }
  ctx.restore();
}
function silverFlame(r){
  ctx.save();ctx.translate(r.x,r.y-42);
  const time=r.time,glow=ctx.createRadialGradient(0,-8,4,0,-8,101);
  glow.addColorStop(0,'#fff');glow.addColorStop(.44,'#ae63ffbd');glow.addColorStop(1,'#5900ff00');
  ctx.fillStyle=glow;ctx.fillRect(-101,-109,202,202);
  // Tapered flame ribbons rise at different rates around a luminous core.
  for(let i=0;i<19;i++){
    const f=i/9-1,p=(time*(1.1+.22*Math.sin(i))+i*.618)%1;
    const x=f*46,y=41-f*f*31,h=88+46*(1-f*f)+20*Math.sin(p*6.28+i);
    const tip=x*.68+13*Math.sin(time*6+i),w=10+5*Math.sin(i+time*8);
    const g=ctx.createLinearGradient(0,y,0,y-h);
    g.addColorStop(0,'#fff0');g.addColorStop(.28,'#fbf7ffed');g.addColorStop(.71,'#ab54ffac');g.addColorStop(1,'#6215f233');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-w,y);
    ctx.bezierCurveTo(x-w*2,y-h*.38,tip+f*25,y-h*.51,tip,y-h);
    ctx.bezierCurveTo(tip+f*34,y-h*.54,x+w*2,y-h*.45,x+w,y);ctx.fill();
    const sx=f*(49+15*p),sy=y-p*150;
    line('#eddfffaa',1.25,[sx,sy],[sx+f*2,sy-8]);
  }
  // Short discharges trace the outline of the flame, clear of the face.
  for(const side of [-1,1]){
    for(let j=0;j<2;j++){
      const phase=(time*2.7+j*.5+side*.14+1)%1;
      const path=[];
      for(let k=0;k<=9;k++){
        const t=phase*.72+k*.029;
        const wobble=4*Math.sin(k*8.2+side*3+Math.floor(time*17));
        path.push([side*(30+20*Math.sin(t*Math.PI)+wobble),47-140*t]);
      }
      ctx.globalAlpha=Math.sin(phase*Math.PI);
      ctx.shadowColor='#8d35ff';ctx.shadowBlur=7;
      line('#873bfa',3,...path);line('#f6faff',1.25,...path);
      const [x,y]=path[5];
      line('#d5beff',1,[x,y],[x+side*9,y-5],[x+side*7,y-9],[x+side*14,y-15]);
    }
  }
  ctx.restore();
}
function drawSilverX(r){
  silverFlame(r);
  if(drawAwPose(r))return;
  const action=r.attack||r.throwAnim||r.crawling||r.slam||r.grapple||r.climbing||r.flagPose||r.crowBurst;
  if(action||!silverX.naturalWidth){
    drawPlayer(r);
    // Preserve weapon and limb animation beneath the transformed head.
    if(silverX.naturalWidth&&(r.attack||r.throwAnim)&&!r.grapple&&!r.climbing){
      const low=r.attack?.low||r.throwAnim?.low;
      const reach=r.attack?.landed||r.throwAnim?.released;
      ctx.save();ctx.translate(r.x,r.y);ctx.scale(r.attack?.face||r.throwAnim?.face||r.face,1);
      ctx.shadowColor='#fff';ctx.shadowBlur=5;
      ctx.drawImage(silverX,0,0,192,68,(reach?5:0)-32,low?-62:-94,74,26);
      ctx.restore();
    }
  }
  else{
    ctx.save();ctx.translate(r.x,r.y-5+Math.sin(r.time*5)*3);ctx.scale(r.face,1);
    ctx.shadowColor='#fff';ctx.shadowBlur=9;
    ctx.drawImage(silverX,-37,-101,74,111);
    ctx.shadowBlur=5;
    line('#fff',1.6,[1,-81],[4,-80]);
    ctx.restore();
  }

}
