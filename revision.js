const bossAttackArt=new Image(),enemyMotionArt=new Image(),classicMotionArt=new Image();
const xCostumeMoves=new Image(),emmyCostumeMoves=new Image(),rewardCostumeMoves=new Image();
const castArt=[new Image(),new Image(),new Image()];
const monarchArt=new Image();
const revisionLoads=()=>[
  ()=>preload(bossAttackArt,bossAttackAsset),
  ()=>preload(enemyMotionArt,enemyMotionAsset),
  ()=>preload(classicMotionArt,classicMotionAsset),
  ()=>preload(xCostumeMoves,xCostumeAsset),
  ()=>preload(emmyCostumeMoves,emmyCostumeAsset),
  ()=>preload(rewardCostumeMoves,rewardCostumeAsset),
  ()=>preload(castArt[0],castAAsset),()=>preload(castArt[1],castBAsset),()=>preload(castArt[2],castCAsset),
  ()=>preload(monarchArt,monarchAsset)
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
  if(phase<=0)return;
  ctx.save();
  ctx.globalAlpha=Math.min(1,phase*2.1);
  const scale=1.15-phase*.28;
  ctx.scale(scale,scale);
  art(bossAttackArt,bossAttackFrames,effect,enemy.kind.reach*.72,-17,enemy.kind.height*.54);
  ctx.restore();
}
const antagonistRoles=[
  'Vex runs the drug labs and moves captives through his distribution routes.',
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
  const chapter=scene.chapter;
  if(chapter===undefined){
    if(scene.frame==='receipt')return [comicAPanels,5];
    if(scene.frame==='embrace')return [comicDPanels,4];
    if(scene.frame==='dawn'||scene.ending)return [comicDPanels,5];
    return [comicAPanels,scene.prologue??0];
  }
  const c=chapters[chapter],speaker=scene.speaker.split(',')[0];
  if(speaker===chapterMini(c).name)return [miniComicPanels,chapter];
  if(scene.frame==='departure')return [transitionPanels,chapter];
  const sceneType=scene.frame||(speaker===c.demon?'demon':speaker===c.boss.name?'boss':'investigation');
  if(chapter===8){
    return [comicDPanels,({entry:0,boss:1,demon:2,ritual:2,investigation:1,departure:3,embrace:4,dawn:5})[sceneType]??3];
  }
  const position=({entry:0,boss:1,demon:2,ritual:2,investigation:chapter===2||chapter===3?1:2,departure:2})[sceneType]??1;
  if(chapter<=1)return [comicAPanels,3+chapter*3+position];
  if(chapter<=4)return [comicBPanels,(chapter-2)*3+position];
  return [comicCPanels,(chapter-5)*3+position];
}
const animeCastNames=[
  ['X','Emmy','Kuro','Recruited crow','Gangster','Armed bully','Pickpocket','Alley lookout','Feral pit bull','Knife Stalker','Crossbow Watcher','Lab Courier','Harbor Sentry','Veil Fixer','Ledger Drone'],
  ['Rime','Kiln','Relay','Bastion','Vex','Calder','Seraph','Null','Switchyard Runner','Ledger Bailiff','Pump Sentinel','Choir Herald','Redline Enforcer','Conductor Vale','Warden Knox'],
  ['Diver Harker','The Raven Acolyte','The Ash Guardian','Director Sable','Archivist Marr','Engineer Cairn','Prelate Vesper','Dr. Oren','The Drowned Voice','The Bellwing','The Red Sovereign']
];
function fullAnimePortrait(name){
  const monarch=['The Drowned Voice','The Bellwing','The Red Sovereign'].indexOf(name);
  if(monarch>=0&&monarchArt.naturalWidth)return [monarchArt,monarchFrames,monarch];
  for(const [i,names] of animeCastNames.entries()){
    const index=names.indexOf(name);
    if(index>=0&&castArt[i].naturalWidth)return [castArt[i],[castAFrames,castBFrames,castCFrames][i],index];
  }
  return null;
}
