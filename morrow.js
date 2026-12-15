const MORROW_NAME='Lucian Morrow';
const morrowSpriteArt=new Image(),morrowPortraitArt=new Image(),morrowComicArt=new Image(),sovereignLeatherArt=new Image();
const morrowComicPanels=['morrow-comic.webp'];

function morrowLoads(){
  return [
    ()=>preload(morrowSpriteArt,'morrow-sprites.webp'),
    ()=>preload(morrowPortraitArt,'morrow-portrait.webp'),
    ()=>preload(morrowComicArt,morrowComicPanels[0]),
    ()=>preload(sovereignLeatherArt,'sovereign-leather.webp')
  ];
}

function drawLucianMorrow(enemy){
  if(enemy.kind.name!==MORROW_NAME||!morrowSpriteArt.naturalWidth)return false;
  const attack=enemy.attack;
  const attacking=attack?.phase==='strike'||enemy.shotPose>0;
  const step=enemy.moving?1+Math.floor(enemy.travel/15)%2:0;
  const frame=attacking?3:step;
  const breath=Math.sin(clock*3.3+enemy.bodyPhase);
  const lean=attacking?.12:enemy.vy<0?.12:enemy.vy>0?-.09:attack?.phase==='windup'?-.12:0;
  ctx.save();
  ctx.rotate(lean);
  ctx.scale(1,1+breath*.014);
  art(morrowSpriteArt,morrowFrames,frame,attacking?13:0,step?-Math.abs(Math.sin(enemy.travel*.22))*4:0,enemy.kind.height);
  ctx.restore();
  return true;
}

const morrowFrames=[[0, 0, 87, 187], [87, 0, 138, 187], [225, 0, 124, 187], [349, 0, 202, 187]];
