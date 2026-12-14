const sovereignArt=new Image(), polishEffects=new Image(), runnerPolishArt=new Image(),rewardPolishArt=new Image();
const polishLoads=()=>[
  ()=>preload(sovereignArt,sovereignAsset),
  ()=>preload(polishEffects,polishEffectsAsset),
  ()=>preload(runnerPolishArt,runnerPolishAsset),
  ()=>preload(rewardPolishArt,rewardPolishAsset)
];
function isSovereign(enemy){return enemy?.kind.name==='The Red Sovereign';}
function sovereignRage(enemy){return isSovereign(enemy)&&enemy.hp<=enemy.maxHp/2;}
function tuneFinalChapter(){
  const kind=chapters[8].demonKind;
  kind.hp*=2;
  kind.height=246;
  kind.reach=156;
  kind.desc='An obsidian demon wreathed in crimson fire. Its second health bar unleashes faster attacks.';
  chapters[6].dialogue=[
    ['Emmy','These carvings show sacrifices and summonings. The syndicate built its pumps right over the ritual chamber.'],
    ['X','Then we get whoever’s still down here out. We’ll keep moving, but check every door before we pass it.']
  ];
  chapters[7].dialogue=[
    ['Emmy','This office is where they kept the experiment logs. They altered your blood, rewrote your DNA, then wiped your memory.'],
    ['X','They don’t get to do that again. Call the rescue crew. We’re getting everyone out.'],
    ['Emmy','They call your DNA purer than any unaltered human’s. The records say sacrificing you would bring through an exceptionally powerful demon.'],
    ['X','And the other subjects were meant to summon an army. Get the names to the rescue crew. Nobody gets left here.']
  ];
}
function revisedComicFrame(scene){
  const n=scene.chapter, who=scene.speaker.split(',')[0];
  const line=chapters[n]?.dialogue?.findIndex(([name,text])=>name===scene.speaker&&text===scene.text);
  if(n===2&&who==='Seraph')return [polishStory,scene.text.startsWith('She never')?1:0];
  if(n===4&&who==='Director Graves')return [polishStory,2];
  if(n===6){
    if(scene.frame==='entry')return [polishStory,9];
    if(line===0||line===1)return [polishStory,3+line];
    if(scene.frame==='ritual')return [polishStory,5];
    if(who==='Engineer Cairn')return [polishStory,scene.text.startsWith('Listen')?11:10];
    if(who==='The Drowned Voice')return [polishStory,12];
  }
  if(n===7&&line>=0)return [polishStory,line===0?6:line===1?7:8];
  return null;
}
function flockDestination(r,index,guardIndex,count){
  if(r.crowGuard&&guardIndex>=0){
    const full=count>=6;
    const angle=full?guardIndex/count*Math.PI*2+r.time*.54:
      (r.face===1?0:Math.PI)+(count===1?0:(guardIndex/(count-1)-.5)*Math.PI*.84);
    return [r.x+Math.cos(angle)*62,r.y-42+Math.sin(angle)*56];
  }
  const space=clamp((-r.y-610)/840,0,1);
  const seed=index*2.399963;
  const nearX=r.x+Math.cos(seed)*((index%7)*18+44)+Math.sin(r.time*1.8+seed)*24;
  const nearY=r.y-94+Math.sin(seed)*((index%5)*10+28);
  const farX=clamp(r.x+(Math.cos(seed+r.time*(.19+index%5*.05))*(145+index%4*54)),r.cam+32,r.cam+W-32);
  const farY=clamp(r.y-65+Math.sin(seed+r.time*(.27+index%6*.04))*(75+index%5*24),r.camY+25,r.camY+H-30);
  return [nearX+(farX-nearX)*space,nearY+(farY-nearY)*space];
}
function drawCrowBarrier(r,birds){
  const guards=birds.filter(b=>!b.dive&&!b.fire);
  if(!r.crowGuard||!guards.length)return;
  ctx.save();
  ctx.strokeStyle='#b8b9ffb0';ctx.lineWidth=2;ctx.shadowColor='#8c83ff';ctx.shadowBlur=11;
  ctx.beginPath();
  if(guards.length>=6){
    ctx.ellipse(r.x,r.y-42,61,55,0,0,Math.PI*2);
  }else{
    const direction=r.face===1?0:Math.PI;
    ctx.ellipse(r.x,r.y-42,61,55,0,direction-1.35,direction+1.35);
  }
  ctx.stroke();
  ctx.restore();
}
function drawPolishedRope(r){
  const {x,y}=ropeGrip(r), g=r.grapple;
  const from=[g.x,g.y],to=[x,y];
  line('#10101c',8,from,to);
  line('#52657d',5,from,to);
  line('#9bb8c9',2.4,from,to);
  const dx=x-g.x,dy=y-g.y,length=Math.hypot(dx,dy);
  const nx=-dy/(length||1),ny=dx/(length||1);
  for(let d=4;d<length;d+=5){
    const fx=g.x+dx*d/length,fy=g.y+dy*d/length;
    line(d%2===0?'#e0f8fc':'#283b53',1,[fx-nx*2,fy-ny*2],[fx+nx*2+dx/length*2,fy+ny*2+dy/length*2]);
  }
  ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.hookAngle??0);
  if(!art(polishEffects,polishEffectFrames,0,0,11,24))art(propDetailArt,detailFrames,5,0,8,17);
  ctx.restore();
}
function drawSovereign(enemy){
  if(!isSovereign(enemy)||!sovereignArt.naturalWidth)return false;
  const attack=enemy.attack?.phase, rage=sovereignRage(enemy);
  const frame=enemy.cast?(enemy.cast.released?7:6):enemy.airStrikeUntil>run.time?7:attack==='strike'?7:attack==='windup'?6:enemy.skyFlight?Math.sin(clock*6)>0?4:5:enemy.vy<0?4:enemy.vy>0?5:
    enemy.moving?2+Math.floor(enemy.travel/24)%2:rage?1:0;
  const bob=enemy.moving&&enemy.vy===0?Math.sin(enemy.travel/7)*2:0;
  ctx.save();
  if(rage){ctx.shadowColor='#fa292d';ctx.shadowBlur=12+8*Math.sin(clock*8);}
  if(enemy.skyFlight&&enemy.y<street-4)drawSovereignWingShape(enemy);
  art(sovereignArt,sovereignFrames,frame,0,bob,enemy.kind.height);
  ctx.restore();
  return true;
}
function showBossMeters(boss){
  const first=$('bossHealth'),second=$('bossHealthPhase2'),dual=isSovereign(boss);
  second.hidden=!dual;
  first.classList.toggle('sovereign-first',dual);
  if(!boss)return;
  first.max=dual?boss.maxHp/2:boss.maxHp;
  first.value=dual?Math.max(0,boss.hp-first.max):boss.hp;
  if(dual){second.max=first.max;second.value=Math.min(second.max,boss.hp);}
}
function polishedHazard(h){
  if(!polishEffects.naturalWidth)return false;
  if(isSovereign(h.owner)&&h.left>0)return drawSovereignWarning(h);
  const active=h.left<=0, phase=active?clamp(h.hot*1.8,0,1):0;
  const pattern=isSovereign(h.owner)?4:h.owner.kind.demon?5:1+h.owner.kind.weakness%4;
  const color=h.owner.kind.color;
  const glow=ctx.createRadialGradient(h.x,h.y-4,3,h.x,h.y-4,h.width);
  glow.addColorStop(0,color+(active?'99':'47'));glow.addColorStop(1,color+'00');
  box(h.x-h.width,h.y-32,h.width*2,52,glow,null);
  ctx.save();
  ctx.strokeStyle=color;ctx.lineWidth=active?3:2;
  for(const radius of [1,.78+.13*Math.sin(clock*8)]){
    ctx.beginPath();ctx.ellipse(h.x,h.y-3,h.width*radius,20*radius,0,0,Math.PI*2);ctx.stroke();
  }
  if(isSovereign(h.owner)){
    const pulse=active?1+(.58-h.hot)*.9:Math.max(.2,1-h.left);
    ctx.globalAlpha=active?.58:.66;
    ctx.strokeStyle='#ffd0a0';
    ctx.lineWidth=active?2.6:1.4;
    ctx.setLineDash([8,5]);
    ctx.beginPath();ctx.ellipse(h.x,h.y-3,h.width*pulse,17*pulse,0,clock*4,clock*4+Math.PI*2);ctx.stroke();
    ctx.setLineDash([]);
  }
  if(active&&!blastArt.naturalWidth){
    ctx.globalAlpha=clamp(phase+.22,0,1);
    art(polishEffects,polishEffectFrames,pattern,h.x,h.y+6,h.width*(1.12+.18*Math.sin(clock*28)));
  }
  ctx.restore();
  return true;
}
function renderBossHead(canvas,name){
  const portrait=fullAnimePortrait(name);
  if(!portrait)return;
  const [image,frames,i]=portrait;
  const [x,y,w,h]=frames[i], crop=Math.min(w*.65,h*.42);
  canvas.getContext('2d').drawImage(image,x+(w-crop)/2,y,crop,crop,0,0,48,48);
}
function positionBossPreview(marker,clientX,clientY){
  const popup=marker.nextElementSibling;
  if(!popup?.classList.contains('map-boss-popup'))return;
  popup.style.setProperty('--tip-x',Math.max(8,Math.min(clientX+16,innerWidth-popup.offsetWidth-8))+'px');
  popup.style.setProperty('--tip-y',Math.max(8,Math.min(clientY+14,innerHeight-popup.offsetHeight-8))+'px');
}
function rewardMotionFrame(skin,emmy,pose){
  if(skin<8||skin>10)return null;
  if(skin===8)return [runnerPolishArt,runnerPolishFrames,runnerPolishGrips,(emmy?4:0)+pose];
  return [rewardPolishArt,rewardPolishFrames,rewardPolishGrips,(skin-9)*8+(emmy?4:0)+pose];
}
