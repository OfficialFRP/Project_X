// Source rectangles and horizontal torso anchors. Crops exclude adjacent poses.
const rangedClimb=new Image(),sentries=new Image();
const castA=new Image(),castB=new Image(),climbCast=new Image(),bailiffPortrait=new Image();
const vesperArt=new Image();
const castLoads=()=>[[vesperArt,'vesper'],[rangedClimb,'ladders'],[sentries,'sentries'],[castA,'crew-a'],[castB,'crew-b'],[climbCast,'climb-cast'],[bailiffPortrait,'bailiff']]
  .map(([image,name])=>()=>preload(image,name+'.webp'));
// Vesper: two strides and idle, staff windup, strike, cast, landing, rise, descent.
const vesperFrames=[
  [15,0,167,196,102],[228,0,161,196,85],[435,0,161,196,86],
  [7,200,184,203,86],[202,232,224,165,96],[427,200,200,203,86],
  [12,434,169,181,102],[205,405,178,201,94],[418,429,188,186,105]
];
const castRows={
  'Prelate Vesper':[vesperArt,vesperFrames],
  'Harbor Sentry':[sentries,[[25,3,135,162,62],[216,3,95,162,34],[359,4,122,161,54],[519,16,167,149,68]]],
  'Ledger Drone':[sentries,[[24,178,134,162,60],[208,178,94,164,43],[359,178,122,162,61],[520,186,166,155,69]]],
  'Switchyard Runner':[castA,[[13,8,120,149,61],[205,8,87,149,47],[380,13,138,141,64],[556,22,168,132,81]]],
  'Ledger Bailiff':[castA,[[22,181,105,156,51],[203,181,89,156,42],[360,184,133,151,64],[537,188,182,147,79]]],
  'Pump Sentinel':[castA,[[13,361,120,157,55],[201,361,106,157,45],[352,369,143,146,62],[527,378,192,139,71]]],
  'Choir Herald':[castB,[[23,14,103,134,57],[182,14,85,134,36],[317,16,112,132,58],[463,20,152,128,71]]],
  'Redline Enforcer':[castB,[[29,162,94,142,38],[184,165,88,140,36],[316,166,101,139,52],[459,168,168,135,68]]],
  'The Ash Guardian':[castB,[[14,318,120,141,55],[172,312,88,147,50],[302,318,135,141,68],[456,321,161,138,76]]],
  'Dr. Oren':[castB,[[23,468,113,148,57],[182,468,72,148,46],[309,472,115,144,55],[463,475,154,140,66]]]
};
const ladderFrames=[[75,9,115,211],[321,29,125,190],[572,9,119,209]];
const climbRows={'Harbor Sentry':0,'Ledger Drone':1,'Ledger Bailiff':2,'Choir Herald':3,'Knife Stalker':4,'Crossbow Watcher':5};
const rangedFrames=[1,147,295,443,590,738].map((y,i)=>{
  const h=[145,147,148,147,147,148][i];
  return [[43,y,91,h],[174,y+11,95,h-11],[303,y,91,h]];
});
const releaseFrames=[[66,255,137,241],[308,263,156,233],[558,263,151,233]];
function vesperPose(e){
  const phase=e.attack?.phase;
  if(phase==='strike')return 4;
  if(e.shotPose>0)return 5;
  if(phase==='windup')return 3;
  if(e.vy<0)return 7;
  if(e.vy>0)return 8;
  if(e.landedUntil>run.time||phase==='recover')return 6;
  return e.moving?[0,1,2,1][Math.floor(e.travel/20)%4]:1;
}
function drawCastMotion(e){
  if(e.kind.name==='Prelate Vesper'){
    if(!vesperArt.naturalWidth){
      const portrait=fullAnimePortrait(e.kind.name);
      if(portrait)art(...portrait,0,0,e.kind.height);
      return true;
    }
    const pose=vesperPose(e);
    const [,,w,h,pivot]=vesperFrames[pose];
    const scale=e.kind.height/196;
    const bob=pose===0||pose===2?-2:0;
    art(vesperArt,vesperFrames,pose,(w/2-pivot)*scale,bob,h*scale);
    if(pose===4||e.strikeGlow>run.time)drawBossStrike(e);
    return true;
  }
  const climbing=rangedFrames[climbRows[e.kind.name]];
  const sheet=climbing?rangedClimb:climbCast;
  if(e.climbRoute&&sheet.naturalWidth){
    const frame=[0,1,2,1][Math.floor(e.travel/14)%4];
    ctx.save();ctx.scale(e.face*(frame===2?-1:1),1);
    art(sheet,climbing||ladderFrames,frame,0,0,frame===1?83:91);
    ctx.restore();return true;
  }
  const row=castRows[e.kind.name];
  if(!row?.[0].naturalWidth)return false;
  const [image,frames]=row,phase=e.attack?.phase;
  const attack=phase==='strike'||e.shotPose>0||e.meleePose>0;
  const walking=e.moving&&!phase&&!attack;
  const step=(e.travel||0)/(e.boss?19:12);
  const pose=attack?3:phase==='windup'?0:e.vy?2:walking?[0,1,2,1][Math.floor(step)%4]:1;
  const [,,w,h,pivot]=frames[pose];
  const height=(e.boss?e.kind.height:e.kind.lesser?92:77)*h/frames[1][3];
  const bob=walking?-Math.abs(Math.sin(step*Math.PI/2))*2:0;
  ctx.rotate(phase==='windup'?-.1:attack?.045:walking?.035:0);
  art(image,frames,pose,(w/2-pivot)*height/h+(attack?5:0),bob,height);
  return true;
}
function drawSkyRelease(r){
  if(!climbCast.naturalWidth)return false;
  const elapsed=r.time-r.castAt;
  const pose=elapsed<.04?0:elapsed<.08?1:2;
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(r.castFace,1);
  ctx.shadowColor='#e9ddff';ctx.shadowBlur=8;
  art(climbCast,releaseFrames,pose,[6,10,9][pose],0,pose?101:105);
  ctx.restore();return true;
}

// Each tier connects its foot to the roof immediately above it.
function pursueLadder(e,dt){
  const r=run;
  if(e.kind.weapon&&e.home)return false;
  if(e.groundGuard&&!e.climbRoute&&(!e.home||e.home.tier===1&&r.y<=e.home.y+45))return false;
  if(e.kind.name!=='Armed bully'&&climbRows[e.kind.name]===undefined)return false;
  dt*=ENEMY_BOOST;
  let route=e.climbRoute;
  if(!route){
    if(e.vy||e.shotPose>0||e.followShot)return false;
    const home=e.home;
    const sameBuilding=home&&r.x>=home.x-30&&r.x<=home.x+home.w+30;
    if(home&&(!sameBuilding||r.y>home.y+45)){
      route={ladder:home,up:false};
    }else if(r.y<e.y-48){
      const ladder=r.platforms.find(o=>Number.isFinite(o.ladder)&&Math.abs(o.foot-e.y)<2&&
        r.x>=o.x-30&&r.x<=o.x+o.w+30&&Math.abs(e.x-o.ladder)<800);
      if(ladder)route={ladder,up:true};
    }
    if(!route||!Number.isFinite(route.ladder.ladder))return false;
    const dx=route.ladder.ladder-e.x;
    if(Math.abs(dx)>4){
      e.face=Math.sign(dx);e.alert=1;
      moveEnemy(e,clamp(dx,-145*dt,145*dt)*challenge().speed,dt);
      return true;
    }
    if(r.enemies.some(b=>b!==e&&b.climbRoute?.ladder===route.ladder&&Math.abs(b.y-e.y)<64)){
      e.moving=false;return true;
    }
    e.climbRoute=route;
  }
  const ladder=route.ladder;
  const goal=route.up?ladder.y:ladder.foot;
  const delta=clamp(goal-e.y,-142*dt,142*dt)*challenge().speed;
  const step=Math.sign(delta)*Math.min(Math.abs(delta),Math.abs(goal-e.y));
  e.x=ladder.ladder;e.depth=e.vy=0;e.y+=step;e.travel+=Math.abs(step);e.moving=true;
  if(Math.abs(e.y-goal)<.1){
    e.y=goal;e.climbRoute=null;
    e.home=route.up?ladder:r.platforms.find(o=>o.ladder&&o.y===goal&&e.x>=o.x&&e.x<=o.x+o.w)||null;
    e.patrolCenter=e.x;
  }
  return true;
}
function spaceFighters(r,dt){
  const group=activeEnemies().filter(e=>e.hp>0&&!e.climbRoute&&e.x>r.cam-120&&e.x<r.cam+W+120).sort((a,b)=>a.x-b.x);
  function shift(e,delta){
    if(e.freeze>0||e.paralyzed>0||e.attack?.phase==='strike')return;
    const home=e.home,w=e.boss?28:16;
    const left=r.arena?r.arena.left+w:home?home.x+w:r.survival||r.tutorial?135:25;
    const right=r.arena?r.arena.right-w:home?home.x+home.w-w:r.survival?135+SURVIVAL_LENGTH:r.tutorial?courseEnd:Infinity;
    const x=clamp(e.x+delta,left,right);
    if(!r.platforms.some(o=>isSolid(o)&&inLane(e,o)&&e.y>o.y+1&&e.y<=(o.baseY??street)+3&&x>o.x-w&&x<o.x+o.w+w))e.x=x;
  }
  for(let i=0;i<group.length;i++){
    const a=group[i];
    for(let j=i+1;j<group.length;j++){
      const b=group[j],dx=b.x-a.x;
      if(dx>154)break;
      const dy=Math.abs(a.y+depth(a)-b.y-depth(b));
      const large=a.boss&&b.boss;
      const gap=(large?142:a.boss||b.boss?90:54)-dy*.38;
      if(dy>(large?129:65)||dx>=gap)continue;
      const d=Math.min((large?325:165)*dt,(gap-dx)*.5);
      shift(a,-d);shift(b,d);
    }
  }
}
