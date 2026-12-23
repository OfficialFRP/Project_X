const skillTracks=[
  ['blink','Vanishing Act',[3,10],n=>'Teleport '+n+' times'],
  ['anchor','Express Route',[1,4],n=>'Teleport to an anchor '+n+' times'],
  ['stun','Lights Out',[2,6],n=>'Stun '+n+' enemies by teleporting'],
  ['surprise','Blind Side',[1,3],n=>'Land '+n+' melee hits on teleport-stunned enemies'],
  ['stepKO','Gone in a Flash',[1,4],n=>'Score '+n+' KOs within 2 seconds of teleporting'],
  ['double','Second Wind',[2,7],n=>'Double jump '+n+' times'],
  ['airKO','Hang Time',[1,4],n=>'Score '+n+' KOs while airborne'],
  ['punchkick','One Two',[1,3],n=>'Follow a punch hit with a kick hit within 3 seconds, '+n+' times'],
  ['kickpunch','Reverse Combo',[1,3],n=>'Follow a kick hit with a punch hit within 3 seconds, '+n+' times'],
  ['finish','Steel Finish',[1,3],n=>'Follow an unarmed hit with a weapon hit within 4 seconds, '+n+' times'],
  ['low','Ankle Breaker',[2,5],n=>'Land '+n+' crouching melee hits'],
  ['flurry','Crowd Control',[2,6],n=>'Score '+n+' follow-up KOs within 3 seconds of another KO'],
  ['chargeHit','Stacked Deck',[2,6],n=>'Hit enemies with '+n+' charged cards'],
  ['spread','Split Hand',[1,3],n=>'Hit multiple enemies with one charged card '+n+' times'],
  ['weak','Read the Room',[1,3],n=>'Exploit '+n+' elemental weaknesses'],
  ['mix','Sleight of Hand',[1,3],n=>'Land a melee hit within 4 seconds of a charged card hit '+n+' times'],
  ['wing','Wingman',[1,4],n=>'Score '+n+' direct crow dive KOs'],
  ['burstHit','Feather Storm',[2,6],n=>'Hit '+n+' enemies with Crow Burst'],
  ['roof','High Stakes',[2,6],n=>'Defeat '+n+' Knife Stalkers or Crossbow Watchers'],
  ['gunner','Disarmed',[2,5],n=>'Defeat '+n+' Armed Bullies'],
  ['climber','No Way Up',[1,3],n=>'Hit climbing enemies '+n+' times'],
  ['cloudOrb','Cloud Bank',[1,3],n=>'Collect '+n+' cloud orbs'],
  ['chainArc','Live Circuit',[1,3],n=>'Hit multiple targets with charged B '+n+' times'],
  ['shower','Cloudburst',[1,3],n=>'Hit enemies with '+n+' charged V storms'],
  ['smash','Thunder Landing',[1,3],n=>'Hit enemies with '+n+' Electric Smashes']
];
const achievementTracks=[
  ['regular','Street Sweep',[5,15,35,75,150],n=>'Defeat '+n+' regular enemies'],
  ['ranged','Card Hunter',[3,10,25,50,100],n=>'Defeat '+n+' enemies with cards'],
  ['melee','Close Combat',[3,10,25,50,100],n=>'Defeat '+n+' enemies in melee'],
  ['grapple','Cable Route',[3,10,25,50,100],n=>'Use the grappling hook '+n+' times'],
  ['crate','Break and Enter',[2,5,10,20,40],n=>'Break '+n+' crates'],
  ['loot','Street Collector',[3,10,25,50,100],n=>'Collect '+n+' pickups'],
  ['fire','Red Flight',[2,5,12,25,50],n=>'Hit enemies with '+n+' flaming crow strikes'],
  ['rain','Crimson Rain',[2,5,10,20,40],n=>'Hit '+n+' enemies with crow rain (repeat hits count)'],
  ['orb','Orb Tactician',[1,3,5,8,12],n=>'Activate '+n+' orbs'],
  ['boss','Boss Hunter',[1,2,4,6,12],n=>'Defeat '+n+' bosses']
];
achievementTracks.push(...skillTracks);
function meleeMilestones(r,attack,enemy){
  const now=r.time,move=attack.type;
  if(attack.low)trackAchievement('low');
  if(enemy.blinkUntil>now)trackAchievement('surprise');
  if(now-r.cardHitAt<=4){trackAchievement('mix');delete r.cardHitAt;}
  if(attack.counted)return;
  attack.counted=true;
  const last=r.lastMove;
  if(last&&last.move!=='weapon'){
    if(move==='weapon'&&now-last.time<=4)trackAchievement('finish');
    else if(move!=='weapon'&&move!==last.move&&now-last.time<=3)trackAchievement(last.move+move);
  }
  r.lastMove={move,time:now};
}
function combatMilestones(r,e,source){
  if(e.climbRoute)trackAchievement('climber');
  if(e.hp>0)return;
  if(r.time-r.lastKO<=3)trackAchievement('flurry');
  r.lastKO=r.time;
  if(r.time-r.lastBlink<=2)trackAchievement('stepKO');
  if(r.jumps>0&&!r.climbing)trackAchievement('airKO');
  if(source==='crow')trackAchievement('wing');
  if(e.kind.weapon)trackAchievement('roof');
  if(e.kind===foes[1])trackAchievement('gunner');
}
const encoreAchievements=achievementTracks.flatMap(([id,name,steps,detail])=>steps.map((n,i)=>({
  id:'encore-'+id+'-'+n,name:name+' '+['I','II','III','IV','V'][i],detail:detail(n)+' in one run'
})));
function trackAchievement(id,count=1){
  run.achievementCounts??={};
  const total=run.achievementCounts[id]=(run.achievementCounts[id]||0)+count;
  const track=achievementTracks.find(([key])=>key===id);
  for(const milestone of track[2])if(total>=milestone)unlock('encore-'+id+'-'+milestone);
}
function achievementCards(){
  return '<ul class="achievement-list">'+achievements.map(a=>{
    const earned=profile.achievements.includes(a.id);
    return '<li class="'+(earned?'earned':'locked')+'"><b>'+a.name+'</b><span>'+a.detail+'</span><small>'+(earned?'Earned':'Locked')+' · $'+achievementCash(a.id)+'</small></li>';
  }).join('')+'</ul>';
}

function bossPreview(chapter,index){
  const bosses=[['Mini-boss',chapterMini(chapter)],['Main boss',chapter.boss]];
  if(chapter.demonKind)bosses.push(['Summoned boss',chapter.demonKind]);
  return '<div class="map-boss-popup" id="boss-preview-'+index+'" role="tooltip" style="--boss-tip-color:'+chapter.color+'" data-side="'+(cityLandmarks[index][0]>50?'left':'right')+'">'+bosses.map(([role,boss])=>{
    const damage=[boss.hit+' melee',(boss.ranged??21)+' ranged',boss.area?boss.area+' area':''].filter(Boolean);
    return '<div class="boss-preview-row"><canvas width="48" height="48" data-boss-head="'+boss.name+'" aria-hidden="true"></canvas><span class="boss-preview-stats"><strong>'+boss.name+'</strong><small>'+role+' · '+boss.hp+' HP</small><small>Damage '+damage.join(' / ')+'</small><small>Weak to '+decks[boss.weakness].power+'</small></span></div>';
  }).join('')+'</div>';
}

const FIRE_HOLD=.23, FIRE_RADIUS=104;
function isFireKey(code){return code==='ShiftLeft'||code==='ShiftRight';}
function fireBirds(r){
  return r.flock.filter(b=>b.hp>0&&!b.fire&&!b.nova&&(!b.dive||!b.dive.bomb));
}
function readyFireBirds(r){
  return fireBirds(r).filter(b=>!b.dive&&!(b.readyAt>r.time));
}
function fireTargets(r){
  return activeEnemies().filter(e=>e.hp>0&&e.x>=r.cam-40&&e.x<=r.cam+W+40&&e.y>=r.camY&&e.y-bodyHeight(e)<=r.camY+H+30)
    .sort((a,b)=>Math.hypot(a.x-r.x,a.y-r.y)-Math.hypot(b.x-r.x,b.y-r.y));
}
function startFireHold(r){
  if(!r.fireHold)r.fireHold={start:r.time,raised:false};
}
function raiseFireFlock(r){
  if(!r.fireHold||r.fireHold.raised||r.time-r.fireHold.start<FIRE_HOLD)return;
  r.fireHold.raised=true;
  const flock=readyFireBirds(r);
  for(const [i,bird] of flock.entries()){
    bird.dive=null;
    bird.fire={phase:'hover',slot:i,count:flock.length,trail:[]};
  }
  if(flock.length)sound('charged');
}
function fireLaunch(r,bird,target,rain,slot=0){
  bird.dive=null;
  bird.readyAt=r.time+CROW_COOLDOWN;
  bird.fire={phase:'flight',target,rain,slot,age:0,trail:bird.fire?.trail||[],
    pierce:rain&&slot%2===1,x:target?.x??(rain?clamp(bird.x,r.cam+20,r.cam+W-20):bird.x+r.face*570),y:target?target.y-bodyHeight(target)*.42:rain?street:bird.y};
}
function releaseFireHold(r,cancelled=false){
  if(!r?.fireHold)return;
  if(!cancelled)raiseFireFlock(r);
  const hold=r.fireHold;
  r.fireHold=null;
  const targets=cancelled?[]:fireTargets(r);
  if(hold.raised){
    const hovering=r.flock.filter(b=>b.fire?.phase==='hover');
    for(const [i,bird] of hovering.entries()){
      if(cancelled){bird.fire=null;continue;}
      bird.fire.rainTarget=targets[i%targets.length];
      bird.fire.rainSlot=i;
      bird.fire.phase='rise';
    }
    if(hovering.length&&!cancelled)sound('burst');
  }else if(!cancelled){
    const birds=readyFireBirds(r);
    const bird=birds.find(b=>!b.primary)||birds[0];
    if(bird){fireLaunch(r,bird,targets[0],false);sound('crow');}
  }
}
function explodeFireBird(r,bird,hit){
  const d=bird.fire;
  const {x,y}=bird;
  bird.fire=null;
  burst(x,y,'#ff592e',20);
  burst(x,y,'#ffbc61',10);
  r.fx.push({x,y,t:.4,color:'#ff5d43',ring:d.rain?FIRE_RADIUS:28});
  if(d.rain){
    const targets=activeEnemies().filter(e=>e.hp>0&&Math.hypot(e.x-x,clamp(y,e.y-bodyHeight(e),e.y)-y)<FIRE_RADIUS);
    if(targets.length)trackAchievement('rain',targets.length);
    for(const enemy of targets)strike(enemy,104,'crow-bomb');
    for(const o of r.platforms){
      if(o.kind==='crate'&&Math.hypot(clamp(x,o.x,o.x+o.w)-x,o.y-y)<FIRE_RADIUS)breakCrate(o,85);
    }
  }else if(hit){
    trackAchievement('fire');
    strike(hit,bird.primary?58:44,'crow');
    unlock('crow');
  }
  sound('burst');
}
function updateFireBird(r,bird,dt){
  const d=bird.fire;
  if(d.phase==='hover'||d.phase==='rise'){
    const spread=clamp(d.count*43,100,W-74);
    const x=r.cam+W/2+(d.count===1?0:(d.slot/(d.count-1)-.5)*spread)+Math.sin(r.time*3+d.slot)*18;
    const y=r.camY+45+(d.slot%3)*19+Math.sin(r.time*4+d.slot)*10;
    bird.x+=(x-bird.x)*Math.min(1,dt*12);
    bird.y+=(y-bird.y)*Math.min(1,dt*12);
    if(d.phase==='rise'&&Math.abs(y-bird.y)<28)fireLaunch(r,bird,d.rainTarget,true,d.rainSlot);
  }else{
    d.age+=dt;
    let target=d.target;
    if(!target||target.hp<=0||!activeEnemies().includes(target)){
      target=fireTargets(r)[d.slot]||fireTargets(r)[0];
      d.target=target;
    }
    if(target){d.x=target.x;d.y=target.y-bodyHeight(target)*.42;}
    const dx=d.x-bird.x,dy=d.y-bird.y,dist=Math.hypot(dx,dy);
    const travel=Math.min(dist,dt*(d.rain?960:1050)),steps=Math.max(1,Math.ceil(travel/9));
    d.face=Math.sign(dx)||r.face;
    for(let i=0;i<steps;i++){
      const oldY=bird.y;
      bird.x+=dx/(dist||1)*travel/steps;
      bird.y+=dy/(dist||1)*travel/steps;
      const hit=activeEnemies().find(e=>e.hp>0&&Math.abs(e.x-bird.x)<(e.boss?33:21)&&bird.y>=e.y-bodyHeight(e)&&bird.y<=e.y);
      const terrain=d.rain&&(bird.y>=street||!d.pierce&&r.platforms.some(o=>!(o.hp<=0)&&bird.x>=o.x&&bird.x<=o.x+o.w&&
        (isSolid(o)?bird.y>=o.y&&bird.y<=(o.baseY??street):oldY<=o.y&&bird.y>=o.y)));
      if(hit||terrain){explodeFireBird(r,bird,hit);return;}
    }
    if(travel>=dist||d.age>3){explodeFireBird(r,bird,null);return;}
  }
  d.trail.unshift({x:bird.x,y:bird.y});
  if(d.trail.length>11)d.trail.pop();
}
function drawFireTrail(bird){
  const points=bird.fire.trail;
  for(let i=points.length-1;i>0;i--){
    ctx.globalAlpha=(1-i/points.length)*.8;
    line(i<4?'#ffaa60':'#ff302d',Math.max(1,9-i*.65),[points[i].x,points[i].y],[points[i-1].x,points[i-1].y]);
  }
  ctx.globalAlpha=1;
  ctx.shadowColor='#ff301e';ctx.shadowBlur=17;
  ctx.filter='brightness(1.65) sepia(1) saturate(8) hue-rotate(321deg)';
}
