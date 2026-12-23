const bossAttackArt=new Image(),enemyMotionArt=new Image(),classicMotionArt=new Image();
const xCostumeMoves=new Image(),emmyCostumeMoves=new Image(),rewardCostumeMoves=new Image();
const castArt=[new Image(),new Image(),new Image()];
const monarchArt=new Image(),relayPortraitArt=new Image();
const revisionLoads=()=>[
  ()=>preload(bossAttackArt,bossAttackAsset),
  ()=>preload(enemyMotionArt,enemyMotionAsset),
  ()=>preload(classicMotionArt,classicMotionAsset),
  ()=>preload(xCostumeMoves,xCostumeAsset),
  ()=>preload(emmyCostumeMoves,emmyCostumeAsset),
  ()=>preload(rewardCostumeMoves,rewardCostumeAsset),
  ()=>preload(castArt[0],castAAsset),()=>preload(castArt[1],castBAsset),()=>preload(castArt[2],castCAsset),
  ()=>preload(monarchArt,monarchAsset),()=>preload(relayPortraitArt,relayPortraitAsset)
];
function shopSprite(i,name){
  return '<img class="shop-sprite" src="'+shopItemUrls[i]+'" alt="'+name+'" width="112" height="84">';
}
function outfitMotion(skin,emmy,row){
  if(skin<3)return null;
  if(skin>=8)return [rewardCostumeMoves,rewardCostumeFrames,(emmy?3:0)+skin-8+6*row];
  return [emmy?emmyCostumeMoves:xCostumeMoves,emmy?emmyCostumeFrames:xCostumeFrames,skin-3+5*row];
}
function swingSprite(r){
  const emmy=profile.avatar==='emmy'&&emmyAvailable();
  const skin=profile.skin;
  if(skin>=3)return outfitMotion(skin,emmy,4);
  return emmy?[emmyMoves,emmyMoveFrames,9]:null;
}
function bossEffectIndex(enemy){
  const kind=enemy.kind;
  if(kind.demon)return 18+kind.mainSprite-6;
  if(kind.mainSprite!==undefined)return 9+kind.mainSprite;
  return kind.newSprite===undefined?bosses.indexOf(kind):4+kind.newSprite;
}
function drawBossStrike(enemy){
  if(!bossAttackArt.naturalWidth)return;
  const effect=bossEffectIndex(enemy);
  if(effect<0)return;
  const phase=clamp((enemy.strikeGlow-run.time)/.22,0,1);
  if(!(phase>0))return;
  if(drawBlast({x:enemy.kind.reach*.72,y:-17,t:.12+phase*.22,blast:enemy.kind.weakness,size:enemy.kind.height*.68}))return;
  ctx.save();
  ctx.globalAlpha=Math.min(1,phase*2.1);
  const scale=1.15-phase*.28;
  ctx.scale(scale,scale);
  art(bossAttackArt,bossAttackFrames,effect,enemy.kind.reach*.72,-17,enemy.kind.height*.54);
  ctx.restore();
}
const antagonistRoles=[
  'Lucian Morrow runs the drug labs and moves captives through his distribution routes.',
  'Calder smuggles weapons through the docks and shields the syndicate’s human cargo.',
  'Seraph directs the trafficking operation from the theatre district.',
  'Null launders the syndicate’s money and controls access to its records.',
  'Sable used the abandoned line to move captives without leaving a record.',
  'Marr hid the records of the experiments that altered X.',
  'Cairn diverted the water to hide a chamber where captives were sacrificed.',
  'Vesper leads the Inner Choir and clears the way for its ritual.',
  'Oren led the experiments on X and is trying to open the final breach.'
];
function storySide(scene){
  const name=scene.speaker.split(',')[0];
  if(['X','Emmy','Informant'].includes(name))return '';
  const chapter=chapters[scene.chapter];
  if(!chapter)return '';
  const mini=chapterMini(chapter).name===name;
  const demon=chapter.demon===name;
  const reason=mini?name+' enforces '+chapter.boss.name+'’s orders and is hunting the fragments.':
    demon?name+' was summoned through the breach. Defeat it to stop it spreading into the city.':antagonistRoles[scene.chapter];
  return '<p class="story-side">'+(demon?'Hostile entity':'Syndicate antagonist')+' · '+reason+'</p>';
}
function comicFrame(scene){
  if(scene.speaker.split(',')[0]===MORROW_NAME||scene.chapter===0&&scene.frame==='boss')return [morrowComicPanels,0];
  const revised=revisedComicFrame(scene);
  if(revised)return revised;
  const chapter=scene.chapter;
  if(chapter===undefined){
    if(scene.frame==='abduction'||scene.frame==='break-in')return [abductionPanels,scene.frame==='abduction'?0:1];
    if(scene.frame==='receipt')return [comicAPanels,5];
    if(scene.frame==='embrace')return [comicDPanels,4];
    if(scene.frame==='dawn'||scene.ending)return [comicDPanels,5];
    return [comicAPanels,scene.prologue??0];
  }
  const c=chapters[chapter],speaker=scene.speaker.split(',')[0];
  if(chapter===2&&speaker==='Seraph')return [seraphPanels,0];
  if(speaker===chapterMini(c).name){
    if(chapter===0)return [abductionPanels,2];
    if(chapter===2)return [correctedPanels,0];
    return [miniComicPanels,chapter];
  }
  if(scene.frame==='departure')return [transitionPanels,chapter];
  const sceneType=scene.frame||(speaker===c.demon?'demon':speaker===c.boss.name?'boss':'investigation');
  if(chapter===8){
    return [comicDPanels,({entry:0,boss:1,demon:2,ritual:2,investigation:1,departure:3,embrace:4,dawn:5})[sceneType]??3];
  }
  const position=({entry:0,boss:1,demon:2,ritual:2,investigation:chapter===2||chapter===3?1:2,departure:2})[sceneType]??1;
  if(chapter<=1)return [comicAPanels,3+chapter*3+position];
  if(chapter===3&&position===1)return [correctedPanels,1];
  if(chapter<=4)return [comicBPanels,(chapter-2)*3+position];
  return [comicCPanels,(chapter-5)*3+position];
}
const animeCastNames=[
  ['X','Emmy','Kuro','Recruited crow','Gangster','Armed bully','Pickpocket','Alley lookout','Feral pit bull','Knife Stalker','Crossbow Watcher','Lab Courier','Harbor Sentry','Veil Fixer','Ledger Drone'],
  ['Rime','Kiln','Relay','Bastion','Lucian Morrow','Calder','Seraph','Null','Switchyard Runner','Ledger Bailiff','Pump Sentinel','Choir Herald','Redline Enforcer','Conductor Vash','Warden Knox'],
  ['Diver Harker','The Raven Acolyte','The Ash Guardian','Director Graves','Archivist Marr','Engineer Cairn','Prelate Vesper','Dr. Oren','The Drowned Voice','The Bellwing','The Red Sovereign']
];
function fullAnimePortrait(name){
  if(name==='Ledger Bailiff'&&bailiffPortrait.naturalWidth)
    return [bailiffPortrait,[[0,0,bailiffPortrait.naturalWidth,bailiffPortrait.naturalHeight]],0];
  if(name===MORROW_NAME&&morrowPortraitArt.naturalWidth)
    return [morrowPortraitArt,[[0,0,morrowPortraitArt.naturalWidth,morrowPortraitArt.naturalHeight]],0];
  if(name==='The Red Sovereign'&&sovereignArt.naturalWidth)return [sovereignArt,sovereignFrames,1];
  if(name==='Relay'&&relayPortraitArt.naturalWidth)return [relayPortraitArt,relayPortraitFrames,0];
  const monarch=['The Drowned Voice','The Bellwing','The Red Sovereign'].indexOf(name);
  if(monarch>=0&&monarchArt.naturalWidth)return [monarchArt,monarchFrames,monarch];
  for(const [i,names] of animeCastNames.entries()){
    const index=names.indexOf(name);
    if(index>=0&&castArt[i].naturalWidth)return [castArt[i],[castAFrames,castBFrames,castCFrames][i],index];
  }
  return null;
}

function dropBossLoot(enemy){
  const pickups=enemy.mainBoss?
    ['health','bills','cards','health','bills','cards','bills']:
    ['health','bills','health','cards','bills'];
  const surfaces=run.platforms.filter(platform=>!(platform.hp<=0)&&platform.w>=48&&platform.y>=enemy.y-7&&
    enemy.x>=platform.x&&enemy.x<=platform.x+platform.w);
  const floor=surfaces.reduce((nearest,platform)=>!nearest||platform.y<nearest.y?platform:nearest,null);
  const spacing=floor?Math.min(30,(floor.w-32)/(pickups.length-1)):30;
  const minimum=floor?floor.x+16:34;
  const maximum=floor?floor.x+floor.w-16:Infinity;
  const first=clamp(enemy.x-spacing*(pickups.length-1)/2,minimum,maximum-spacing*(pickups.length-1));
  pickups.forEach((type,i)=>spawnLoot(first+i*spacing,floor?.y??street,type));
}

const orbSpecs={
  gold:{label:'Gold',name:'Invulnerability Orb',seconds:8,color:'#ffe4a1',description:'Blocks damage for 8 seconds'},
  red:{label:'Red',name:'Red Assault Orb',seconds:10,color:'#ff535d',description:'+50% damage · Crow KOs recruit'},
  blue:{label:'Blue',name:'Blue Slow Orb',seconds:10,color:'#7edaff',description:'Slows enemies · Enemies take half damage'},
  green:{label:'Green',name:'Green Recovery Orb',seconds:10,color:'#a2ff80',description:'Full heal and 10 HP/s · Enemies get stronger'}
};
const orbKeys=Object.keys(orbSpecs);
const supplies={
  cards:{name:'Deck of Cards',amount:52,price:50,description:'+52 cards for this run',art:0},
  doubles:{name:'Two Decks',amount:104,price:100,description:'+104 cards for this run',art:1},
  health:{name:'Health Pack',amount:50,price:250,description:'+50 HP, including reserve',art:2},
  restore:{name:'Full Restoration',price:500,description:'Fill both health bars',art:3},
  ...Object.fromEntries(orbKeys.map((id,i)=>[id,{...orbSpecs[id],price:1000,art:4+i,orb:true}]))
};
function normalizeOrbs(){
  const normalize=n=>clamp(Math.floor(Number(n)||0),0,MAX_ORBS);
  profile.orbs=normalize(profile.orbs);
  profile.elementOrbs=Object.fromEntries(orbKeys.slice(1).map(id=>[id,normalize(profile.elementOrbs?.[id])]));
  if(!orbKeys.includes(profile.orbChoice))profile.orbChoice='gold';
}
function orbStock(id){return id==='gold'?profile.orbs:profile.elementOrbs[id]||0;}
function setOrbStock(id,value){if(id==='gold')profile.orbs=value;else profile.elementOrbs[id]=value;}
function isHealing(id){return id==='health'||id==='restore';}
function orbActive(r){return r.time<r.orbUntil;}
function activeOrb(r){return orbActive(r)?r.orbKind||'gold':null;}
function playerDamageScale(){
  const kind=activeOrb(run);
  return kind==='red'?1.5:kind==='blue'?.5:1;
}
function enemyTempo(){const kind=activeOrb(run);return kind==='blue'?.48:kind==='green'?1.3:1;}
function enemyShotInterval(seconds){
  seconds/=ENEMY_BOOST;
  const kind=activeOrb(run);
  return kind==='green'?seconds/1.5:kind==='blue'?seconds*1.6:seconds;
}
function cycleOrb(){
  profile.orbChoice=orbKeys[(orbKeys.indexOf(profile.orbChoice)+1)%orbKeys.length];
  run.notice={text:orbSpecs[profile.orbChoice].name+' · '+orbStock(profile.orbChoice),t:1.8};
  save();
}
function useOrb(id=profile.orbChoice){
  if(!run||!(mode==='play'||mode==='paused'&&page==='pause-shop')||!orbKeys.includes(id)||!orbStock(id)||orbActive(run))return false;
  const orb=orbSpecs[id];
  setOrbStock(id,orbStock(id)-1);
  profile.orbChoice=id;
  run.orbKind=id;
  run.orbUntil=run.time+orb.seconds;
  trackAchievement('orb');
  if(id==='green')healPlayer(MAX_HEALTH+MAX_RESERVE);
  run.notice={text:orb.name+' · '+orb.seconds+' seconds',t:2};
  burst(run.x,run.y-44,orb.color,18);
  sound('pickup');
  save();
  return true;
}
function suppliesShop(paused){
  const total=profile.cash+(paused?run.cash:0);
  const free=king();
  return '<div class="supply-stock"><h3>'+(paused?'Supplies':'Power-ups')+'</h3>'+
    (paused?'<p>Available $'+total+' · Run cash is used first.</p>':'')+'<div class="decks">'+
    Object.entries(supplies).filter(([,item])=>paused||item.orb).map(([id,item])=>{
      const full=item.orb?orbStock(id)>=MAX_ORBS:isHealing(id)&&run.hp>=MAX_HEALTH&&run.reserve>=MAX_RESERVE;
      const use=item.orb&&paused?'<button data-use-orb="'+id+'" '+(!orbStock(id)||orbActive(run)?'disabled':'')+'>Use '+item.label+' orb</button>':'';
      const icon=item.art<=4?supplyIcons[item.art]:elementOrbIcons[item.art-5];
      return '<article style="--deck:#92daff"><b>'+item.name+'</b><img class="shop-sprite" src="'+icon+'" alt="'+item.name+'">'+
        '<small>'+item.description+' · $'+item.price+'</small>'+(item.orb?'<small>Carrying '+orbStock(id)+'/'+MAX_ORBS+'</small>':'')+
        '<button data-supply="'+id+'" '+(full||!free&&total<item.price?'disabled':'')+'>'+
        (full?(item.orb?'Inventory full':'Health full'):free?(item.orb?'Take orb':'Use free'):(item.orb?'Buy':'Buy & Use'))+'</button>'+use+'</article>';
    }).join('')+'</div></div>';
}
function buySupply(id){
  const paused=mode==='paused'&&page==='pause-shop';
  if(!Object.hasOwn(supplies,id))return;
  const item=supplies[id];
  if(!paused&&!(item.orb&&mode==='menu'&&page==='shop'))return;
  if(!run?.tutorial&&!slots[slot]){show('saves');return;}
  const cash=paused?run.cash:0;
  const price=king()?0:item.price;
  if(profile.cash+cash<price||item.orb&&orbStock(id)>=MAX_ORBS||
    isHealing(id)&&run.hp>=MAX_HEALTH&&run.reserve>=MAX_RESERVE)return;
  const paidFromRun=Math.min(cash,price);
  if(paused)run.cash-=paidFromRun;
  profile.cash-=price-paidFromRun;
  if(item.orb)setOrbStock(id,orbStock(id)+1);
  else if(isHealing(id))healPlayer(id==='restore'?MAX_HEALTH+MAX_RESERVE:item.amount);
  else run.ammo+=item.amount;
  if(paused)run.notice={text:item.name+(item.orb?' acquired':' used'),t:2.6};
  sound('pickup');
  save();
  show(paused?'pause-shop':'shop');
}
function formatRunTime(seconds){
  const whole=Math.max(0,Math.floor(seconds));
  return Math.floor(whole/60)+':'+String(whole%60).padStart(2,'0');
}
function sampleTrail(r){
  const powered=orbActive(r);
  const moving=Math.hypot(r.vx,r.vy)>24||r.climbing||r.grapple;
  r.trail=r.trail.filter(p=>r.time-p.at<(powered?.55:.24));
  if(!moving||!powered&&!r.grapple&&Math.abs(r.vx)<220)return;
  const last=r.trail.at(-1),y=r.y-(r.crawling?22:42);
  if(!last||r.time-last.at>=.024)r.trail.push({x:r.x,y,at:r.time});
}
function drawPlayerAura(r){
  const kind=activeOrb(r), powered=Boolean(kind), duration=powered?.55:.24;
  const orbColor=kind?orbSpecs[kind].color:'#ffe099';
  if(r.trail.length>1){
    ctx.save();
    ctx.lineCap='round';
    for(let i=1;i<r.trail.length;i++){
      const a=r.trail[i-1],b=r.trail[i],fade=clamp(1-(r.time-b.at)/duration,0,1);
      ctx.globalAlpha=fade*(powered?.64:.36);
      const color=powered?orbColor:'#b8b3ff';
      line(color,(powered?12:7)*fade,[a.x,a.y],[b.x,b.y]);
      if(powered)line('#fff9ce',2*fade,[a.x,a.y],[b.x,b.y]);
    }
    ctx.restore();
  }
  ctx.save();
  if(powered){
    ctx.shadowColor=orbColor;
    ctx.shadowBlur=16+Math.sin(clock*11)*5;
    if(kind==='red'||kind==='green')ctx.globalAlpha=.76+.24*(1+Math.sin(clock*16))/2;
  }
  drawPlayer(r);
  ctx.restore();
  if(!powered)return;
  for(let i=0;i<7;i++){
    const angle=clock*(2.8+i*.11)+i*2.399;
    const x=r.x+Math.cos(angle)*(26+i*2),y=r.y-43+Math.sin(angle)*(29+i);
    const size=1.8+1.75*(1+Math.sin(clock*13+i))*.5;
    line(orbColor,1.35,[x-size,y],[x+size,y]);
    line('#fff6d5',1.2,[x,y-size],[x,y+size]);
  }
}

const skinActionsX=new Image(),skinActionsEmmy=new Image(),crowshadeMotion=new Image();
const skinActionLoads=()=>[
  ()=>preload(skinActionsX,skinActionXAsset),
  ()=>preload(skinActionsEmmy,skinActionEmmyAsset),
  ()=>preload(crowshadeMotion,crowshadeWingAsset)
];
function costumeAction(skin,emmy,row){
  const image=emmy?skinActionsEmmy:skinActionsX;
  if(skin<3||!image.naturalWidth)return null;
  const frames=emmy?skinActionEmmyFrames:skinActionXFrames;
  return [image,frames,skin-3+8*row];
}
function drawCrowshadeFlap(r,emmy){
  const elapsed=Math.max(0,r.time-(r.wingStart??r.time));
  const downstroke=Math.sin(elapsed*22)<0;
  const frame=(downstroke?2:0)+(emmy?1:0);
  const [x,y,w,h]=crowshadeWingFrames[frame];
  const [center,feet,body]=crowshadeWingAnchors[frame];
  const scale=69/(h*body);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(crowshadeMotion,x,y,w,h,-w*scale*center,-h*scale*feet,w*scale,h*scale);
}

function drawAlignedCostume([image,frames,index],y,height){
  let anchors;
  if(image===skinActionsX)anchors=skinActionXCenters;
  else if(image===skinActionsEmmy)anchors=skinActionEmmyCenters;
  else if(image===xCostumeMoves)anchors=xCostumeCenters;
  else if(image===emmyCostumeMoves)anchors=emmyCostumeCenters;
  else anchors=rewardCostumeCenters;
  const [x,top,w,h]=frames[index],width=height*w/h;
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,x,top,w,h,-width*anchors[index],y-height,width,height);
  ctx.restore();
}

const bossPoses=[new Image(),new Image(),new Image(),new Image(),new Image()];
const streetEnemyArt=new Image(),jumpHeroArt=new Image(),jumpXArt=new Image(),jumpEmmyArt=new Image();
function bossPoseLoads(){
  const assets=[bossOldMiniAsset,bossNewMiniAsset,bossOldMainAsset,bossNewMainAsset,bossDemonAsset];
  return [...bossPoses.map((image,i)=>()=>preload(image,assets[i])),
    ()=>preload(streetEnemyArt,streetEnemyAsset),()=>preload(jumpHeroArt,jumpHeroAsset),
    ()=>preload(jumpXArt,jumpXAsset),()=>preload(jumpEmmyArt,jumpEmmyAsset)];
}
function animatedBoss(e){
  if(e.kind===bosses[0]||e.kind===bosses[2])return null;
  const n=bossEffectIndex(e);
  if(n<0)return null;
  const group=n<4?0:n<9?1:n<13?2:n<18?3:4;
  const ends=[0,4,9,13,18],columns=[4,5,4,5,3];
  const image=bossPoses[group];
  if(!image.naturalWidth)return null;
  const phase=e.attack?.phase;
  const row=phase==='strike'||phase==='recover'?3:e.vy!==0?2:e.moving?Math.floor(e.travel/15)%2:null;
  if(row===null)return null;
  const frames=[bossOldMiniFrames,bossNewMiniFrames,bossOldMainFrames,bossNewMainFrames,bossDemonFrames][group];
  return [image,frames,row*columns[group]+n-ends[group]];
}
function drawBossFrame([image,frames,index],y,height){
  const [x,top,w,h]=frames[index];
  const width=height*w/h;
  const centers=[bossOldMiniCenters,bossNewMiniCenters,bossOldMainCenters,bossNewMainCenters,bossDemonCenters];
  const center=centers[bossPoses.indexOf(image)][index];
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(image,x,top,w,h,-width*center,y-height,width,height);
}
function armsOutJump(skin,emmy){
  if(skin<3)return [jumpHeroArt,jumpHeroFrames,emmy?1:0];
  return [emmy?jumpEmmyArt:jumpXArt,emmy?jumpEmmyFrames:jumpXFrames,skin-3];
}

function storySlideNumber(scene){
  const slides=boardPages();
  const matches=slides.findIndex(panel=>panel.chapter===scene.chapter&&panel.frame===scene.frame&&panel.text===scene.text);
  const approximate=slides.findIndex(panel=>panel.chapter===scene.chapter&&panel.speaker===scene.speaker);
  const index=matches>=0?matches:approximate;
  return index>=0?'<span class="story-slide-number">'+(index+1)+' / '+slides.length+'</span>':'';
}
