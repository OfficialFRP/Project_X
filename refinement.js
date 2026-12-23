const cardRadius=[100,110,125,135];
const rivalArt=new Image();
const refinementLoads=()=>[()=>preload(rivalArt,rivalAsset)];
function chargedCardImpact(shot,x,y,direct){
  const deck=shot.deck??profile.deck, radius=cardRadius[deck];
  const targets=activeEnemies().filter(e=>e.hp>0&&(e===direct||Math.hypot(e.x-x,clamp(y,e.y-bodyHeight(e),e.y)-y)<=radius));
  if(targets.length){trackAchievement('chargeHit');run.cardHitAt=run.time;}
  if(targets.length>1)trackAchievement('spread');
  for(const enemy of targets){
    const weak=enemy.kind.weakness===deck;
    if(weak)trackAchievement('weak');
    strike(enemy,weak?95:enemy===direct?44:32);
    if(enemy.hp<=0)continue;
    if(weak)run.notice={text:'Weakness hit · '+decks[deck].power,t:1.45};
    if(deck===0)enemy.burn=3;
    if(deck===1)enemy.freeze=4;
    if(deck===2)enemy.paralyzed=3;
    if(deck===3)enemy.shellshock=4;
  }
  if(deck===3)for(const crate of run.platforms){
    if(crate.kind==='crate'&&Math.hypot(clamp(x,crate.x,crate.x+crate.w)-x,crate.y-y)<=radius)breakCrate(crate,60);
  }
}
function aimCard(r,cast){
  const x=r.x,y=r.y-(cast.low?25:49);
  let target=null, nearest=1080;
  for(const e of activeEnemies()){
    if(e.hp<=0||!aligned(r,e))continue;
    const distance=Math.hypot(e.x-x,e.y-bodyHeight(e)*.52-y);
    if(distance<nearest){nearest=distance;target=e;}
  }
  const dx=target?target.x-x:cast.face,dy=target?target.y-bodyHeight(target)*.52-y:0;
  const length=Math.hypot(dx,dy)||1,speed=cast.charged?790:660;
  if(target)cast.face=Math.sign(dx)||cast.face;
  return {x:x+dx/length*19,y:y+dy/length*10,vx:dx/length*speed,vy:dy/length*speed,charged:cast.charged,deck:cast.deck,t:1.45,launchSurface:r.surface};
}
function updateCardProjectile(shot,dt){
  const steps=Math.max(1,Math.ceil(Math.hypot(shot.vx,shot.vy||0)*dt/10));
  for(let i=0;i<steps;i++){
    const oldY=shot.y;
    shot.x+=shot.vx*dt/steps;shot.y+=(shot.vy||0)*dt/steps;
    const target=activeEnemies().find(e=>aligned(e,shot)&&e.hp>0&&Math.abs(e.x-shot.x)<(e.boss?35:26)&&shot.y<=e.y&&shot.y>=e.y-bodyHeight(e));
    const crate=run.platforms.find(o=>inLane(shot,o)&&o!==shot.launchSurface&&o.kind==='crate'&&o.hp>0&&shot.x>o.x&&shot.x<o.x+o.w&&shot.y>=o.y+(shot.vy>0?0:-7)&&shot.y<(o.baseY??street));
    if(target||crate||oldY<=street&&shot.y>street){
      if(crate)breakCrate(crate,shot.charged?50:26);
      impact(shot,shot.x,shot.y,target);
      shot.t=0;
      return;
    }
  }
  shot.t-=dt;
  if(shot.t<=0&&shot.charged)impact(shot,shot.x,shot.y);
}
function shellshockAI(enemy,dt){
  let target=null,distance=Infinity;
  for(const e of activeEnemies()){
    if(e===enemy||e.hp<=0)continue;
    const dist=Math.hypot(e.x-enemy.x,e.y-enemy.y);
    if(dist<distance){distance=dist;target=e;}
  }
  enemy.attack=null;
  enemy.shock=null;
  if(!target){moveEnemy(enemy,0,dt);return;}
  const dx=target.x-enemy.x, reach=enemy.kind.reach??45;
  enemy.face=Math.sign(dx)||enemy.face;
  if(distance<reach+22&&run.time>=(enemy.confusionAt??0)){
    enemy.confusionAt=run.time+.7;
    enemy.shotPose=.24;
    strike(target,enemy.kind.hit??15,'confusion');
    burst(target.x,target.y-25,'#ffac74',9);
  }
  moveEnemy(enemy,Math.abs(dx)>reach*.7?enemy.face*enemy.kind.speed*dt:0,dt);
  if(Math.abs(dx)<150&&target.y<enemy.y-48&&enemy.vy===0)enemy.vy=-510;
}
function drawRival(enemy){
  const row=enemy.kind.name==='Kiln'?0:enemy.kind.name==='Calder'?1:-1;
  if(row<0||!rivalArt.naturalWidth)return false;
  if(row===0){
    const phase=enemy.attack?.phase;
    const punch=phase==='strike'||enemy.shotPose>.14;
    const walking=enemy.moving&&!phase&&!enemy.vy&&!punch;
    const step=enemy.travel/15;
    const pose=punch?3:walking?[1,0,2,0][Math.floor(step)%4]:0;
    ctx.save();
    ctx.rotate(phase==='windup'?-.09:punch?.07:phase==='recover'?.035:0);
    art(rivalArt,rivalFrames,pose,punch?12:0,walking?-Math.abs(Math.sin(step*Math.PI))*2:0,enemy.kind.height);
    ctx.restore();
    if(phase==='strike')drawBossStrike(enemy);
    return true;
  }
  const pose=enemy.attack?.phase==='strike'||enemy.shotPose>.14?3:enemy.moving?1+Math.floor(enemy.travel/15)%2:0;
  art(rivalArt,rivalFrames,row*4+pose,0,enemy.moving?-Math.abs(Math.sin(enemy.travel/10))*2:0,enemy.kind.height);
  if(enemy.attack?.phase==='strike')drawBossStrike(enemy);
  return true;
}
function sameSovereignDamage(enemy){return Math.round(enemy.kind.hit*1.25);}
function flightLimits(enemy,r){
  if(r.y<=SOVEREIGN_RETREAT_LINE)enemy.retreating=true;
  else if(r.y>SOVEREIGN_RETREAT_LINE+150)enemy.retreating=false;
  if(enemy.retreating)enemy.approachUntil=0;
}
function updateBellwing(e,dt){
  const r=run;
  flightLimits(e,r);
  e.skyFlight=true;e.depth=0;
  const dx=r.x-e.x;
  e.face=Math.sign(dx)||e.face;
  if(!e.retreating){
    if(r.time>=e.nextShot&&Math.abs(dx)<850){
      fireEnemy(e);e.nextShot=r.time+enemyShotInterval(3);
    }
    mainBossHazard(e,dt);
    if(r.time>=(e.swoopAt??(e.swoopAt=r.time+3.7))){
      e.approachUntil=r.time+1.05;e.swoopAt=r.time+6.4;e.swoopHit=false;
    }
  }
  const dive=e.approachUntil>r.time;
  const sovereign=r.story?.finalGroup?.find(isSovereign);
  const local=r.x-r.cam;
  const side=local<200?1:local>W-200?-1:sovereign?Math.sign(r.x-sovereign.x)||1:local>W*.45?-1:1;
  const x=clamp(r.x+side*(dive?56:308),r.cam+48,r.cam+W-48);
  const y=e.retreating?SOVEREIGN_WAIT_ALTITUDE:clamp(r.y-(dive?32:177+25*Math.sin(r.time*3)),SOVEREIGN_FLIGHT_LIMIT,street);
  const speed=dive?690:535;
  e.x+=clamp((x-e.x)*4,-speed,speed)*dt;
  e.y=clamp(e.y+clamp((y-e.y)*5,-690,665)*dt,SOVEREIGN_FLIGHT_LIMIT,street);
  if(dive&&!e.swoopHit&&Math.hypot(r.x-e.x,r.y-e.y)<85){
    e.swoopHit=true;damageX(e.kind.hit,e.x);
  }
}
function updateRangedSovereign(enemy,dt){
  dt*=ENEMY_BOOST;
  const r=run, rage=sovereignRage(enemy),dx=r.x-enemy.x, dy=r.y-enemy.y;
  flightLimits(enemy,r);
  enemy.skyFlight=r.y<street-120||enemy.y<street-6;
  enemy.face=Math.sign(dx)||enemy.face;
  if(enemy.retreating){
    enemy.approachUntil=0;
    if(enemy.cast&&!enemy.cast.released)enemy.cast=null;
  }
  updateSovereignShock(enemy,dt);
  if(!enemy.retreating&&!sovereignAttackBusy(enemy))mainBossHazard(enemy,dt);
  if(enemy.approachAt===undefined)enemy.approachAt=r.time+6.5;
  if(!enemy.retreating&&r.time>=enemy.approachAt&&!sovereignAttackBusy(enemy)){
    enemy.approachAt=r.time+(rage?8.1:10.1);
    enemy.approachUntil=r.time+1.25;
    enemy.approachHit=false;
  }
  const close=r.time<(enemy.approachUntil??0);
  if(close)enemy.airStrikeUntil=Math.max(enemy.airStrikeUntil??0,r.time+.08);
  const space=enemy.retreating?316:close?72:rage?212:252;
  const gap=close?42:75;
  const side=enemy.face===1&&r.x<r.cam+space+65?-1:enemy.face===-1&&r.x>r.cam+W-space-65?1:enemy.face;
  const xGoal=clamp(r.x-side*space,Math.max(45,r.cam+64),Math.min(r.cam+W-64,r.survival?135+SURVIVAL_LENGTH:Infinity));
  const yGoal=enemy.retreating?SOVEREIGN_WAIT_ALTITUDE:r.y>=street-120?street:clamp(r.y-Math.sin(r.time*1.25)*32-gap,SOVEREIGN_FLIGHT_LIMIT,street);
  const speed=close?(enemy.skyFlight?690:460):enemy.skyFlight?535:rage?260:225;
  const vel=clamp((xGoal-enemy.x)*2.2,-speed,speed);
  enemy.steerX=(enemy.steerX??0)+(vel-(enemy.steerX??0))*Math.min(1,dt*4.5);
  if(enemy.skyFlight){
    const yVel=clamp((yGoal-enemy.y)*2.7,-690,665);
    enemy.steerY=(enemy.steerY??0)+(yVel-(enemy.steerY??0))*Math.min(1,dt*5);
    enemy.x+=enemy.steerX*dt;enemy.y=clamp(enemy.y+enemy.steerY*dt,SOVEREIGN_FLIGHT_LIMIT,street);
    enemy.travel+=Math.abs(enemy.steerX*dt);
    if(yGoal===street&&enemy.y>street-8)enemy.y=street;
  }else moveEnemy(enemy,enemy.steerX*dt,dt);
  if(close&&!enemy.approachHit&&Math.hypot(dx,dy)<167*ENEMY_BOOST){
    enemy.approachHit=true;enemy.airStrikeUntil=r.time+.35;
    damageX(sameSovereignDamage(enemy),enemy.x);
    r.fx.push({x:r.x,y:r.y-40,t:.48,blast:3,size:105,centered:true});
  }
  if(!enemy.retreating&&!sovereignAttackBusy(enemy)&&r.time>=enemy.nextShot&&Math.hypot(dx,dy)<1350){
    enemy.cast={at:r.time,kind:(enemy.castCount??0)%2,released:false};
    enemy.castCount=(enemy.castCount??0)+1;
    enemy.nextShot=r.time+(rage?2.5:3.25)/ENEMY_BOOST;
  }
  if(enemy.cast&&r.time-enemy.cast.at>.39&&!enemy.cast.released){
    enemy.cast.released=true;
    fireEnemy(enemy,null,enemy.cast.kind===0?'sovereign-fire':'sovereign-javelin');
  }
  if(enemy.cast&&r.time-enemy.cast.at>.81)enemy.cast=null;
}
function survivalAvailable(){return Boolean(slots[slot]&&(king()||chapters.every((_,i)=>profile.storyCleared.includes(i))));}
const RUN_RECORDS_KEY='project_x_leaderboards';
function readRunRecords(){
  try{
    const data=JSON.parse(localStorage.getItem(RUN_RECORDS_KEY));
    return {free:Array.isArray(data?.free)?data.free:[],survival:Array.isArray(data?.survival)?data.survival:[]};
  }catch{return {free:[],survival:[]};}
}
function recordRun(r,reason){
  if(r.recorded||r.story||r.survival&&(!Number.isFinite(r.survival.completedAt)||reason!=='Survival complete'))return;
  const records=readRunRecords(),name=profile.name,kills=r.defeated+r.bossDefeated;
  if(r.survival){records.survival.push({name,time:r.survival.completedAt,kills});records.survival.sort((a,b)=>a.time-b.time||b.kills-a.kills);}
  else{records.free.push({name,distance:r.distance,kills,reason});records.free.sort((a,b)=>b.distance-a.distance||b.kills-a.kills);}
  records.free=records.free.slice(0,10);records.survival=records.survival.slice(0,10);
  try{localStorage.setItem(RUN_RECORDS_KEY,JSON.stringify(records));r.recorded=true;}catch{}
}
function escapeText(value){
  return String(value).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[a]);
}
function leaderboardPanel(){
  const {free,survival}=readRunRecords();
  function list(title,rows,isSurvival){
    const detail=r=>isSurvival?formatRunTime(r.time)+'.'+Math.floor(r.time*100%100).toString().padStart(2,'0'):r.distance+' m';
    return '<article class="score-table"><h3>'+title+'</h3>'+(rows.length?'<ol>'+rows.map(r=>'<li><b>'+escapeText(r.name)+'</b><span>'+detail(r)+' · '+r.kills+' KOs'+(r.reason?' · '+escapeText(r.reason):'')+'</span></li>').join('')+'</ol>':'<p>No runs recorded yet.</p>')+'</article>';
  }
  return '<h2>Leaderboard</h2><p>Records on this browser across all save files</p><div class="score-boards">'+list('Top 10 Free Runs',free,false)+list('Fastest 10 Survival Clears',survival,true)+'</div><button data-go="options">Back</button>';
}
function saveSlotLabel(entry,i){return entry?'Save '+(i+1)+' · '+escapeText(entry.name):'Save '+(i+1)+' · Empty';}
function menuPlayerSummary(){
  const name=slots[slot]?profile.name:'Choose save';
  return '<aside class="menu-profile"><span>Best '+profile.best+' m</span><span>Wallet $'+profile.cash+'</span><details><summary>'+escapeText(name)+'</summary><div>'+slots.map((entry,i)=>'<button data-slot="'+i+'">'+saveSlotLabel(entry,i)+'</button>').join('')+'</div></details></aside>';
}
