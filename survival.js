const SURVIVAL_LENGTH=300*12, SURVIVAL_ROUNDS=12;
const blastArt=new Image();
const survivalLoads=()=>[()=>preload(blastArt,blastAsset)];

function chapterOpponents(chapter){
  const roster=[{kind:chapterMini(chapter),role:'Mini-boss',main:false,demon:false},
    {kind:chapter.boss,role:'Main boss',main:true,demon:false}];
  if(chapter.demonKind)roster.push({kind:chapter.demonKind,role:'Summoned boss',main:true,demon:true});
  return roster;
}
function startingCrowLimit(){return king()?100:MAX_CROWS;}
function canReplayBoss(index){
  return Boolean(slots[slot]&&(king()||profile.storyCleared.includes(index))&&storyUnlocked(index));
}
function openBossPicker(){
  const index=run?.story?.index;
  if(page!=='chapter-title'||!canReplayBoss(index))return;
  const dialog=$('bossPicker');
  const count=$('crowReplayCount');
  count.max=startingCrowLimit();
  count.value=clamp(count.valueAsNumber||10,1,startingCrowLimit());
  $('bossPickList').innerHTML=chapterOpponents(chapters[index]).map(({kind,role},i)=>
    '<button data-boss-pick="'+i+'"><canvas width="48" height="48" aria-hidden="true"></canvas><span>'+role+'<br><strong>'+kind.name+'</strong></span></button>').join('');
  for(const [i,button] of Array.from($('bossPickList').querySelectorAll('[data-boss-pick]')).entries())
    renderBossHead(button.querySelector('canvas'),chapterOpponents(chapters[index])[i].kind.name);
  dialog.showModal();
}
function replayChapterBoss(choice,count=10){
  const r=run, index=r?.story?.index;
  if(page!=='chapter-title'||!canReplayBoss(index))return false;
  const pick=chapterOpponents(chapters[index])[choice];
  if(!pick)return false;
  const birds=Number.isFinite(count)?clamp(Math.round(count),1,startingCrowLimit()):10;
  r.flock=[r.flock[0],...Array.from({length:birds-1},(_,i)=>makeCrow(false,r.x-35-(i%3)*16,r.y-78-Math.floor(i/3)*19))];
  r.story.section=3;
  enterStoryBoss(pick.main,pick.demon);
  resume();
  return true;
}
function startSurvival(){
  if(slots[slot]&&!survivalAvailable()){show('survival-locked');return false;}
  if(!slots[slot]){
    pendingSurvival=true;
    show('saves');return;
  }
  pendingSurvival=false;
  play();
  run.survival={wave:0,next:run.time,hazards:[]};
  run.notice={text:'Survival · '+SURVIVAL_LENGTH/12+' m arena',t:2.6};
}
function survivalBounds(r){
  if(!r.survival)return;
  r.x=clamp(r.x,135,135+SURVIVAL_LENGTH);
  if(r.grapple&&(r.grapple.x<135||r.grapple.x>135+SURVIVAL_LENGTH))r.grapple=null;
}
function spawnSurvivalWave(r,number){
  const pool=chapters.flatMap(chapterOpponents), final=number===SURVIVAL_ROUNDS;
  const bossList=final?pool:pool.slice(Math.max(0,number-4)*2,Math.max(0,number-4)*2+Math.max(0,number-3));
  const regulars=final?challenge().extra*2:Math.ceil(challenge().wave*Math.max(8+number,4+number*2));
  const count=regulars+bossList.length;
  const spacing=(SURVIVAL_LENGTH-460)/Math.max(1,count-1);
  function spawnX(i){
    const x=135+230+((i+number-1)%count)*spacing;
    return clearStreetPosition(x,x-120,x+120);
  }
  const occupiedRoofs=new Set();
  for(let i=0;i<regulars;i++){
    const base=i%3===0?foes[i%foes.length]:chapters[(i+number)%chapters.length].enemy;
    const x=spawnX(i);
    const section=Math.floor(x/760);
    if(!r.loadedSections.has(section)){build(section);r.loadedSections.add(section);}
    const roof=i%3===1?r.platforms.find(o=>o.kind==='roof'&&o.tier===3&&!occupiedRoofs.has(o)&&o.x+o.w*.57>=135&&o.x+o.w*.57<=135+SURVIVAL_LENGTH&&Math.floor(o.x/760)===section):null;
    if(roof)occupiedRoofs.add(roof);
    const fighter=makeEnemy(base,roof?roof.x+roof.w*.57:x,Boolean(base.gun),roof);
    fighter.hp=fighter.maxHp=Math.round(base.hp*(1+number*.065));
    fighter.alert=Infinity;
    r.enemies.push(fighter);
  }
  for(const [i,{kind,main,demon}] of bossList.entries()){
    const x=spawnX(i+regulars), enemy=makeEnemy(kind,x,true);
    Object.assign(enemy,{boss:true,mainBoss:main,demon,maxHp:kind.hp,areaAt:r.time+2.5+(i%7)*.65,nextShot:r.time+1.5+(i%8)*.5});
    r.enemies.push(enemy);
  }
  r.survival.wave=number;r.survival.next=null;
  r.notice={text:final?'Final wave · Every boss':'Survival · Wave '+number+' / '+SURVIVAL_ROUNDS,t:2.8};
  sound('charged');
}
function updateSurvival(r){
  const s=r.survival;
  if(r.enemies.some(e=>e.hp>0))return;
  if(s.wave===SURVIVAL_ROUNDS){
    if(s.completedAt===undefined){
      s.completedAt=r.time;s.lootUntil=r.time+7;
      r.enemyShots.length=0;s.hazards.length=0;
      recordRun(r,'Survival complete');
    }else if(r.time>=s.lootUntil)finish('Survival complete');
    return;
  }
  if(s.next===null){
    s.next=r.time+3;
    spawnLoot(r.x+34,r.y,'health');spawnLoot(r.x-32,r.y,'cards');
    r.enemyShots.length=0;s.hazards.length=0;
    r.notice={text:'Wave '+s.wave+' clear · Restock before the next wave',t:2.9};
  }
  if(r.time>=s.next)spawnSurvivalWave(r,s.wave+1);
}
function runHazards(r){return r.story?.hazards||r.survival?.hazards||r.arena?.hazards;}

function updateSovereignShock(enemy,dt){
  if(!isSovereign(enemy))return;
  const r=run;
  if(!enemy.retreating&&!sovereignAttackBusy(enemy)&&r.time>=(enemy.shockAt??(enemy.shockAt=r.time+4))){
    enemy.shock={x:enemy.x,y:enemy.y-92,time:0,hit:false};
    enemy.shockAt=r.time+(sovereignRage(enemy)?6.4:8.6);
    r.notice={text:'Sovereign shockwave · Hold Z to block',t:1.45};
    sound('charged');
  }
  const wave=enemy.shock;
  if(!wave)return;
  const prev=Math.max(0,wave.time-.42)*1090;
  wave.time+=dt;
  if(wave.time<.42)return;
  const radius=(wave.time-.42)*1090;
  const distance=Math.hypot(r.x-wave.x,r.y-47-wave.y);
  if(!wave.hit&&distance>=prev-50&&distance<=radius+50){
    wave.hit=true;
    damageX(sameSovereignDamage(enemy),enemy.x,true);
  }
  if(radius>1430)enemy.shock=null;
}
function drawSovereignShock(enemy){
  const wave=enemy.shock;
  if(!wave)return;
  const radius=wave.time<.42?22+wave.time*95:(wave.time-.42)*1090;
  ctx.save();
  ctx.shadowColor='#ff422f';ctx.shadowBlur=15;
  ctx.globalAlpha=clamp(1-radius/1630,.12,.92);
  for(const [offset,width,color] of [[0,7,'#ff442e'],[-10,3,'#ffe2a2'],[-24,2,'#c62455']]){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    ctx.arc(wave.x,wave.y,Math.max(1,radius+offset),0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}
function drawBlast(effect){
  if(!blastArt.naturalWidth)return false;
  const progress=clamp(1-effect.t/.48,0,.99);
  const frame=effect.blast*4+Math.floor(progress*4);
  const height=effect.size*[.2,.61,1,1.09][frame%4];
  ctx.save();ctx.globalAlpha=clamp(effect.t*7,0,1);
  art(blastArt,blastFrames,frame,effect.x,effect.y+(effect.centered?height*.45:0),height);
  ctx.restore();
  return true;
}

function survivalStatus(r){
  const s=r.survival;
  const meters=clamp(Math.floor((r.x-135)/12),0,SURVIVAL_LENGTH/12)+' / '+SURVIVAL_LENGTH/12+' m';
  if(s.lootUntil!==undefined)return meters+' · Collect loot · '+Math.max(0,Math.ceil(s.lootUntil-r.time))+' s';
  const left=r.enemies.filter(e=>e.hp>0);
  const target=left.reduce((best,e)=>!best||Math.abs(e.x-r.x)<Math.abs(best.x-r.x)?e:best,null);
  const guide=target&&Math.abs(target.x-r.x)>440?' · '+(target.x<r.x?'←':'→')+' '+Math.round(Math.abs(target.x-r.x)/12)+' m':'';
  return 'Wave '+Math.max(1,s.wave)+' / '+SURVIVAL_ROUNDS+' · '+left.length+' left'+guide+' · '+meters;
}

function survivalResultTime(r){
  const seconds=r.survival?.completedAt;
  if(!Number.isFinite(seconds))return '';
  const parts=[seconds/3600,seconds/60%60,seconds%60];
  return '<p>Time '+parts.map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')+'</p>';
}
