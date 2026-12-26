const emmyOutfits=new Image(), emmyMoves=new Image(),emmyRopeArt=new Image();
const avatarLoads=()=>[
  ()=>preload(emmyOutfits,emmyOutfitAsset),
  ()=>preload(emmyMoves,emmyMoveAsset),
  ()=>preload(emmyRopeArt,emmyRopeAsset)
];
function emmyAvailable(){return king()||profile.storyCleared.includes(3);}
function avatarPicker(){
  const choice=(id,name,locked=false)=>'<button data-avatar="'+id+'" aria-pressed="'+(profile.avatar===id)+'" '+(locked?'disabled':'')+'>'+name+(locked?' · Rescue in Black Ledger':'')+'</button>';
  return '<nav class="avatar-picker" aria-label="Playable character">'+choice('x','X')+choice('emmy','Emmy',!emmyAvailable())+'</nav>';
}
function avatarSprite(skin,emmy=false){
  if(skin===6&&emmy&&emmyCostumeMoves.naturalWidth)return outfitMotion(skin,true,0);
  if(emmy&&emmyOutfits.naturalWidth){
    const frame=skin>=3?skin-1:0;
    return [emmyOutfits,emmyOutfitFrames,frame];
  }
  if(skin===6&&!emmy)return [costumeArt,costumeFrames,3];
  if(skin>=8)return [rewardArt,rewardFrames,skin-8];
  if(skin>=3)return [costumeArt,costumeFrames,skin-3];
  return emmy?[emmyArt,emmyFrames,0]:[combatArt,combatFrames,8];
}
function playerGait(r){
  const sprint=r.sprint===r.face&&Math.abs(r.vx)>=305;
  const phase=r.step+(sprint?.18:0);
  const frame=Math.floor(phase)%4;
  const stride=Math.sin(phase*Math.PI*.5);
  return {frame,bob:-Math.abs(stride)*(sprint?3.2:2),tilt:sprint?.15+stride*.022:.07+stride*.018};
}
function flipRotation(r){
  return (1-clamp(r.flip/.34,0,1))*Math.PI*2*(r.flipDirection||1);
}
function airLean(r){
  return clamp(r.vy/2600,-.10,.12)+clamp(Math.abs(r.vx)/4500,0,.07);
}
function rotatePlayerPose(angle){
  ctx.translate(0,-39);
  ctx.rotate(angle);
  ctx.translate(0,39);
}
function costumeGrip(skin,emmy){
  const grips=emmy?emmyMotionGrips:xMotionGrips;
  return grips[skin-3];
}
function avatarPose(r){
  const emmy=profile.avatar==='emmy'&&emmyAvailable(), skin=profile.skin;
  if(r.grapple||!emmy&&skin<3)return false;
  const [image,frames,index]=avatarSprite(skin,emmy);
  if(!image.naturalWidth)return false;
  const attack=r.attack, cast=r.throwAnim;
  const twoHanded=attack?.type==='weapon'&&attack.weaponIndex>=2;
  const speed=Math.abs(r.vx), air=r.jumps>0;
  const running=(r.depthWalk||speed>15)&&!air&&!r.climbing&&!r.crawling&&!attack&&!cast;
  const gait=playerGait(r);
  const flip=r.flip>0&&skin!==7&&!cast&&!r.climbing;
  const low=r.crawling||attack?.low||cast?.low;
  const poseRow=r.climbing?3:cast?.released?2:attack?.landed?(attack.type==='kick'?1:0):null;
  const action=poseRow===null||flip||low?null:costumeAction(skin,emmy,poseRow);
  const palette=['#f0edf5','#30243d','#654832','#ef8aaf','#211b29','#384b73','#782a45','#42363d'];
  const color=palette[skin-3]||'#ece6e8';
  let frame=0;
  if(low)frame=5;
  else if(running)frame=[1,2,3,2][gait.frame];
  else if(r.climbing)frame=10;
  else if(cast)frame=cast.released?8:0;
  else if(flip)frame=11;
  else if(attack?.landed)frame=attack.type==='kick'?7:6;
  else if(air)frame=4;
  const fullEmmy=emmy&&skin===0&&emmyMoves.naturalWidth;
  const flap=skin===7&&r.jumps>=2;
  const pace=running?gait.frame%2:null;
  const movement=outfitMotion(skin,emmy,low?2:running?pace:3);
  const useMovement=movement?.[0].naturalWidth&&(low||flip||!(attack||cast||r.climbing))&&(low||running||air);
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(cast?.face||attack?.face||r.face,1);
  if(flip)rotatePlayerPose(flipRotation(r));
  else if(running)rotatePlayerPose(gait.tilt);
  else if(air)rotatePlayerPose(airLean(r));
  if(low&&!fullEmmy&&!useMovement&&!action){ctx.translate(4,0);ctx.scale(1.05,.69);}
  if(frame===0)ctx.scale(1,1+Math.sin(clock*4)*.015);

  if(attack?.type==='weapon'&&attack.weaponIndex===3)ctx.rotate(weaponStroke(attack).reach*.075);
  const bodyShift=attack?.landed&&!low?8:0;
  const refined=running?rewardMotionFrame(skin,emmy,gait.frame%2):null;
  const jumpPose=air&&!flip&&!attack&&!cast&&!r.climbing&&armsOutJump(skin,emmy);
  if(!low&&flap&&useMovement&&crowshadeMotion.naturalWidth){
    drawCrowshadeFlap(r,emmy);
  }else if(!low&&jumpPose?.[0]?.naturalWidth){
    art(...jumpPose,0,0,76);
  }else if(refined?.[0].naturalWidth){
    const [image,frames,,frame]=refined;
    art(image,frames,frame,0,gait.bob,84);
  }else if(fullEmmy){
    const movementHeight=frame===11?61:frame===5?55:frame===4?76:84;
    art(emmyMoves,emmyMoveFrames,frame,0,running?gait.bob:0,movementHeight,bodyShift);
  }else if(action){
    const size=r.climbing?91:cast?(cast.low?54:84):attack.low?47:84;
    if(r.climbing&&Math.floor(r.step)%2===1)ctx.scale(-1,1);
    drawAlignedCostume(action,r.climbing?Math.sin(r.step*Math.PI)*1.8:0,size);
  }else if(useMovement){
    drawAlignedCostume(movement,running?gait.bob:0,low?47:flip?61:air?76:84);
  }else if(running)kineticSprite(image,frames,index,84,r.step*15,gait.bob);
  else{
    const reward=skin>=8&&actionArt.naturalWidth&&!emmy;
    if(reward&&(frame===6||frame===7||frame===4)){
      art(actionArt,actionFrames,(skin-8)*4+(frame===6?2:frame===7?3:1),0,0,84,bodyShift);
    }else art(image,frames,index,0,0,84,bodyShift);
  }
  if(!action&&r.climbing&&!fullEmmy){
    const grip=8;
    const reach=Math.sin(r.step*Math.PI)*10;
    line('#171221',10,[5,-48],[grip+11,-62],[grip,-77+reach]);
    line(color,6,[5,-48],[grip+11,-62],[grip,-77+reach]);
  }
  if(!twoHanded&&!action&&!flip&&(attack||cast)&&(!fullEmmy||low)){
    const kicking=attack?.type==='kick', release=cast?.released||attack?.landed;
    const x=release?(kicking?42:36):16, y=low?(kicking?-14:-26):kicking?-21:-50;
    const armStart=[7,low?-31:kicking?-36:-56];
    const elbow=[17,low?-23:kicking?-28:-50];
    line('#171221',11,armStart,elbow,[x,y]);
    line(color,7,armStart,elbow,[x,y]);
    if(kicking)line('#f5f1ef',4,[x-3,y+2],[x+5,y+2]);
  }
  if(cast&&!cast.released)box(15,low?-31:-56,6,9,'#f7e8ff',null);
  if(!flip&&attack?.type==='weapon'){
    if(attack.weaponIndex===1){
      ctx.save();ctx.translate(15,low?-24:-48);ctx.rotate(attack.landed?.35:-.72);
      art(propsArt,propFrames,9,18,10,18);ctx.restore();
    }else drawWeaponStroke(attack,color,emmy?'#e6b18d':'#b97654');
  }
  if(r.masked&&!r.climbing){
    const shift=bodyShift+(running?2:0);
    const y=flip?-52:low?-41:air?-63:-70;
    ctx.fillStyle='#231d30';
    ctx.beginPath();
    ctx.moveTo(shift-7,y);ctx.lineTo(shift+13,y);ctx.lineTo(shift+11,y+9);ctx.lineTo(shift-4,y+9);
    ctx.closePath();ctx.fill();
    line('#5a5368',2,[shift-3,y+2],[shift+11,y+2]);
  }
  if(r.charge!==null){
    ctx.strokeStyle=decks[profile.deck].color;ctx.lineWidth=2;
    const charge=clamp((r.time-r.charge)/CHARGE_TIME,0,1);
    ctx.beginPath();ctx.arc(20,-46,8+charge*6,0,charge*Math.PI*2);ctx.stroke();
  }
  ctx.restore();
  return true;
}

function updatePatrol(enemy,dt){
  const r=run, dx=r.x-enemy.x, dy=Math.abs(r.y-enemy.y);
  const level=challenge();
  const sight=(enemy.gun?650:360)*ENEMY_BOOST*level.sight*(activeOrb(r)==='green'?1.24:1);
  const height=enemy.gun&&!enemy.home?360:enemy.home?118:105;
  if(r.survival||Math.abs(dx)<sight&&dy<height)enemy.alert=1.35*level.sight;
  else enemy.alert=Math.max(0,enemy.alert-dt);
  const targeting=enemy.alert>0;
  let direction=0, speed=0;
  if(targeting){
    enemy.face=Math.sign(dx)||enemy.face;
    const reach=enemy.kind.reach;
    if(enemy.gun&&r.time>=enemy.nextShot&&dy<height&&Math.abs(dx)<sight){
      fireEnemy(enemy);enemy.nextShot=r.time+enemyShotInterval(3)*level.interval;
    }
    if(aligned(enemy,r)&&Math.abs(dx)<reach&&dy<43&&enemy.cool<=0){
      if(damageX(enemy.kind.hit,enemy.x))r.cash=Math.max(0,r.cash-(enemy.kind.steal||0));
      enemy.meleePose=.24;
      enemy.cool=level.interval/ENEMY_BOOST;
    }
    direction=Math.abs(dx)>(enemy.gun?enemy.preferredRange:reach-9)?enemy.face:0;
    speed=enemy.kind.speed*level.speed*enemy.pace;
  }else{
    const crow=enemy.kind.weapon&&liveCrows().find(bird=>Math.hypot(bird.x-enemy.x,bird.y-enemy.y+42)<435);
    if(crow&&r.time>=enemy.nextShot){
      enemy.face=Math.sign(crow.x-enemy.x)||enemy.face;
      fireEnemy(enemy,crow);enemy.nextShot=r.time+enemyShotInterval(2.65)*level.interval;
    }
    const xMin=enemy.home?enemy.home.x+22:Math.max(25,enemy.patrolCenter-92);
    const xMax=enemy.home?enemy.home.x+enemy.home.w-22:enemy.patrolCenter+92;
    if((enemy.x<=xMin&&enemy.patrolFace<0)||(enemy.x>=xMax&&enemy.patrolFace>0)){
      enemy.patrolFace*=-1;
      enemy.patrolWait=.25+rand(0,.44);
    }
    enemy.patrolWait=Math.max(0,enemy.patrolWait-dt);
    if(enemy.patrolWait===0&&enemy.shotPose<=0){
      direction=enemy.face=enemy.patrolFace;
      speed=enemy.kind.speed*.52;
    }
  }
  if(enemy.shotPose>.19||enemy.cool>.86*level.interval)direction=0;
  moveEnemy(enemy,direction*speed*dt,dt);
}
