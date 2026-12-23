// Direction taps use gameplay time so pausing freezes the decision window.
const roadDepth=66, stepWindow=.23;
const shadowSheet=new Image();
function directionTap(r,dir){
  const old=r.directionTap;
  const count=old?.dir===dir&&r.time<=old.until?old.count+1:1;
  r.sprint=0;
  if(count===3){
    r.directionTap=null;r.sprint=dir;unlock('sprint');
  }else{
    if(count===2)beginStep(r,horizontalStep(r,dir),false);
    r.directionTap={dir,count,until:r.time+stepWindow};
  }
}
function horizontalStep(r,dir){
  const p=!r.jumps&&r.surface?.tier?r.surface:null;
  let left=Math.max(30,r.cam+25,r.arena?r.arena.left+24:0);
  let right=Math.min(r.cam+W-25,r.arena?r.arena.right-24:Infinity,r.survival?135+SURVIVAL_LENGTH:Infinity);
  if(p){left=Math.max(left,p.x+16);right=Math.min(right,p.x+p.w-16);}
  for(let x=dir>0?right:left;x>=left&&x<=right;x-=dir*4){
    if(r.platforms.some(o=>isSolid(o)&&inLane(r,o)&&x>o.x-15&&x<o.x+o.w+15&&r.y>o.y&&r.y-64<(o.baseY??street)))continue;
    return {x,y:r.y,depth:depth(r),surface:p,face:dir};
  }
}
function cardAnchor(r){
  let best=null,distance=Infinity;
  for(const a of r.anchors){
    if((a.x-r.x)*r.face<=0)continue;
    if(a.sky&&!canReachSky()||a.platform?.hp<=0||a.x<30||
       r.arena&&(a.x<r.arena.left+22||a.x>r.arena.right-22)||
       r.survival&&a.x>135+SURVIVAL_LENGTH)continue;
    const y=a.platform?.y??a.y;
    if(Math.abs(a.x-r.x)<10&&Math.abs(y-r.y)<10&&!depth(r))continue;
    const d=Math.hypot(a.x-r.x,a.y-r.y+42-depth(r));
    if(d<distance){
      best={x:a.x,y,surface:a.platform,aimY:a.y,depth:0,face:Math.sign(a.x-r.x)||r.face};
      distance=d;
    }
  }
  return best;
}
function beginStep(r,to,card){
  if(!to||r.slam||r.kneeHeld||r.crowBurst||r.flagPose||(card&&r.time<(r.stepReady||0)))return;
  r.directionTap=null;r.sprint=0;
  const delay=card ? .105 : 0;
  r.blink={x:r.x,y:r.y+depth(r)-37,to,card,start:r.time,delay};
  r.stepReady=r.time+.32;
  r.grapple=null;r.climbing=false;r.attack=null;r.vx=r.vy=r.flip=0;
  r.face=to.face;r.trail.length=0;
  sound('card');
  if(!card)tickStep(r);
}
function stunStepEnemies(r,b){
  const radius=120;
  for(const e of activeEnemies()){
    if(e.hp<=0)continue;
    const y=e.y+depth(e)-bodyHeight(e)/2;
    if(Math.hypot(e.x-b.x,y-b.y)<=radius ||
       Math.hypot(e.x-r.x,y-(r.y+depth(r)-37))<=radius){
      trackAchievement('stun');e.blinkUntil=r.time+1;
      e.paralyzed=Math.max(e.paralyzed||0,1);
    }
  }
}
function tickStep(r){
  const b=r.blink;
  if(!b)return false;
  if(r.time-b.start<b.delay)return true;
  if(!b.done){
    const t=b.to;
    Object.assign(r,{x:t.x,y:t.y,depth:t.depth,surface:t.surface||null,dropPlatform:null,
      comboJump:false,holdDown:0,crawling:false,frontCrouch:false,knee:0,vy:0,vx:0});
    r.jumps=t.surface||r.y===street?0:Math.max(1,r.jumps);
    r.lastBlink=r.time;
    trackAchievement('blink');
    if(b.card)trackAchievement('anchor');
    stunStepEnemies(r,b);
    b.done=true;r.trail.length=0;
    sound('release');
  }
  if(r.time-b.start>.45)r.blink=null;
  return false;
}
function scatterFlock(r){
  const flock=liveCrows();
  r.flyingAway=flock.map((c,i)=>{
    const a=2*Math.PI*i/flock.length-.8;
    return {x:clamp(c.x-r.cam,0,W),y:clamp(c.y-r.camY,0,H),vx:Math.cos(a)*610,vy:Math.sin(a)*610,i};
  });
  const kuro=r.flock[0];
  r.flock=[kuro];
  Object.assign(kuro,{hp:0,reviveAt:r.time+CROW_RETURN,dive:null,fire:null,nova:null});
  r.crowGuard=false;r.crowHold=null;sound('crow');
}
function tickDepartures(r,dt){
  if(!r.flyingAway?.length)return;
  r.flyingAway=r.flyingAway.filter(c=>{
    c.x+=c.vx*dt;c.y+=c.vy*dt;
    return c.x>-40&&c.x<W+40&&c.y>-40&&c.y<H+40;
  });
}
function drawShadowStep(r){
  for(const c of r.flyingAway||[])bird(c.x+r.cam,c.y+r.camY,1,false,Math.sign(c.vx)||1,false,c.i);
  const b=r.blink;
  if(!b||!shadowSheet.naturalWidth)return;
  const age=r.time-b.start,t=b.delay?Math.min(1,age/b.delay):1,tx=b.to.x,ty=b.to.aimY??b.to.y+b.to.depth-37;
  const w=shadowSheet.naturalWidth/3,h=shadowSheet.naturalHeight/3;
  function frame(i,x,y,size,alpha){
    ctx.save();ctx.globalAlpha=clamp(alpha,0,1);
    ctx.drawImage(shadowSheet,(i%3)*w,Math.floor(i/3)*h,w,h,x-size/2,y-size/2,size,size);
    ctx.restore();
  }
  ctx.save();ctx.shadowColor='#aa42ff';ctx.shadowBlur=12;
  if(age<.25){
    ctx.save();
    ctx.globalAlpha=1-Math.max(0,age-.12)/.13;
    const x=b.x+(tx-b.x)*t,y=b.y+(ty-b.y)*t;
    line('#7512c7aa',6,[b.x,b.y],[x,y]);line('#edbbff',1,[b.x,b.y],[x,y]);
    if(b.card)frame(6+Math.floor(t*5)%3,x,y,55,1);
    ctx.restore();
  }
  if(age<.3)frame(Math.min(2,Math.floor(age*11)),b.x,b.y,132,1-age*3);
  if(b.done)frame(3+Math.min(2,Math.floor((age-b.delay)*10)),tx,b.to.y+b.to.depth-36,144,1-(age-b.delay)*3);
  ctx.restore();
}

