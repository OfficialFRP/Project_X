const SOVEREIGN_RETREAT_LINE=CLOUD_LINE+125;
const SOVEREIGN_FLIGHT_LIMIT=CLOUD_LINE+200;
const SOVEREIGN_WAIT_ALTITUDE=CLOUD_LINE+440;
const SOVEREIGN_FIRE_RADIUS=18;

function sovereignAttackBusy(enemy){
  const r=run;
  return Boolean(enemy.cast||enemy.shock||r.time<(enemy.approachUntil??0)||
    runHazards(r)?.some(h=>h.owner===enemy&&h.hot>0)||
    r.enemyShots.some(shot=>shot.owner===enemy&&shot.t>0));
}
function sovereignGroundAt(r,x){
  let ground=street;
  for(const o of r.platforms){
    if(!(o.hp<=0)&&x>=o.x&&x<=o.x+o.w&&o.y>=r.y-14&&o.y<ground)ground=o.y;
  }
  return ground;
}

function drawSovereignWingShape(enemy){
  const phase=clock*(sovereignRage(enemy)?6.5:5.1);
  const beat=Math.sin(phase);
  const h=enemy.kind.height;
  ctx.save();
  ctx.translate(-h*.09,-h*.69);
  ctx.scale(h/175,h/175);
  for(const side of [-1,1]){
    ctx.save();
    ctx.scale(side*(side<0?.95:.77)*(1+beat*.10),.90+beat*.11);
    ctx.rotate(-.12+beat*.24);
    const lift=Math.sin(phase-.65)*14;
    const wrist=[68,-60];
    const tips=[[186,-81+lift],[171,-12+lift*.5],[133,27],[91,49],[44,45]];
    const cloth=ctx.createLinearGradient(8,32,159,-73);
    cloth.addColorStop(0,'#2b1427ed');
    cloth.addColorStop(.48,'#461525cb');
    cloth.addColorStop(.78,'#781f31a8');
    cloth.addColorStop(1,'#a72b4350');
    ctx.beginPath();
    ctx.moveTo(0,37);
    ctx.bezierCurveTo(12,2,32,-48,...wrist);
    ctx.bezierCurveTo(110,-92+lift,153,-99+lift,...tips[0]);
    ctx.quadraticCurveTo(143,-56,...tips[1]);
    ctx.quadraticCurveTo(133,-42,...tips[2]);
    ctx.quadraticCurveTo(101,1,...tips[3]);
    ctx.quadraticCurveTo(65,24,...tips[4]);
    ctx.quadraticCurveTo(23,34,0,45);
    ctx.closePath();
    ctx.fillStyle=cloth;ctx.fill();
    ctx.strokeStyle='#ee526d88';ctx.lineWidth=1.2;ctx.stroke();
    ctx.save();
    ctx.clip();
    if(sovereignLeatherArt.naturalWidth){
      ctx.globalCompositeOperation='soft-light';
      ctx.globalAlpha=.76;
      ctx.drawImage(sovereignLeatherArt,-5,-103,205,163);
    }
    ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=.36;
    const sheen=ctx.createLinearGradient(21,-9+beat*20,136,-46-beat*17);
    sheen.addColorStop(0,'#2d142400');
    sheen.addColorStop(.48,'#ad5366');
    sheen.addColorStop(1,'#4b192d00');
    ctx.fillStyle=sheen;ctx.fillRect(-6,-105,209,166);
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-3,40);
    ctx.bezierCurveTo(18,11,24,-25,...wrist);
    ctx.strokeStyle='#230e1a';ctx.lineWidth=7;ctx.stroke();
    ctx.strokeStyle='#8e3e50';ctx.lineWidth=2.2;ctx.stroke();
    for(const [index,[x,y]] of tips.entries()){
      ctx.beginPath();
      ctx.moveTo(...wrist);
      ctx.bezierCurveTo(79+index*2,-66+index*11,x*.83,y-26,x,y);
      ctx.strokeStyle='#2e1122bc';ctx.lineWidth=4-index*.52;ctx.stroke();
      ctx.strokeStyle='#de5d7664';ctx.lineWidth=1.1;ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawSovereignProjectile(b){
  if(b.weapon==='sovereign-fire'){
    const size=53,length=Math.max(8,Math.min(110,b.travel??0));
    const tail=ctx.createLinearGradient(-length,0,4,0);
    tail.addColorStop(0,'#f92b1500');tail.addColorStop(.45,'#fb4a298c');tail.addColorStop(1,'#ffd277');
    ctx.fillStyle=tail;
    ctx.beginPath();ctx.moveTo(-length,Math.sin(clock*22)*7);
    ctx.bezierCurveTo(-length*.54,-10,-length*.31,-20,4,-13);
    ctx.quadraticCurveTo(16,0,4,13);
    ctx.bezierCurveTo(-length*.23,21,-length*.53,7,-length,Math.sin(clock*22)*7);
    ctx.fill();
    for(let i=1;i<8;i++){
      const phase=(clock*3.9+i/8)%1, x=-phase*length;
      box(x,Math.sin(i*5+clock*12)*10*(1+phase),4*(1-phase)+1,2,i%2?'#ff9c46':'#ff4a31',null);
    }
    ctx.shadowColor='#ff5721';ctx.shadowBlur=19;
    art(blastArt,blastFrames,2,0,size*.48,size);
    return true;
  }
  if(b.weapon!=='sovereign-javelin')return false;
  ctx.shadowColor='#ff443b';ctx.shadowBlur=18;
  const vibrate=Math.sin(clock*40)*3;
  const shaft=[[-113,0],[-87,-vibrate],[-57,vibrate*.65],[-19,-1],[0,0]];
  line('#d82137',12,...shaft);
  line('#ff8c54',5,...shaft);
  line('#fff2ce',2,...shaft);
  ctx.fillStyle='#fff0c4';ctx.beginPath();ctx.moveTo(3,0);ctx.lineTo(-22,-9);ctx.lineTo(-12,0);ctx.lineTo(-22,9);ctx.closePath();ctx.fill();
  for(let i=0;i<5;i++){
    const x=-19-i*19, sign=i%2===0?1:-1;
    line(i%2?'#ff5952':'#ffc483',i<2?2.5:1.4,[x,0],[x-9,sign*(8+vibrate)],[x-17,sign*5],[x-29,sign*(15+vibrate)]);
  }
  return true;
}

function drawSovereignWarning(h){
  const p=clamp(1-h.left/(h.windup||1),0,1);
  const w=h.width,height=19;
  ctx.save();ctx.translate(h.x,h.y-2);
  const floorGlow=ctx.createRadialGradient(0,0,3,0,0,w);
  floorGlow.addColorStop(0,'#ef3e43aa');floorGlow.addColorStop(1,'#ff4a1b00');
  ctx.globalAlpha=.5+p*.4;
  ctx.fillStyle='#4512226b';ctx.beginPath();ctx.ellipse(0,0,w,height,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=floorGlow;ctx.fillRect(-w,-35,w*2,45);
  ctx.shadowColor='#ff432f';ctx.shadowBlur=7+p*12;
  ctx.strokeStyle=p>.8?'#ffe0a5':'#ff7954';ctx.lineWidth=2.3+p;
  ctx.beginPath();ctx.ellipse(0,0,w,height,0,0,Math.PI*2);ctx.stroke();
  const spread=.23+p*.64;
  ctx.strokeStyle='#ff9b6c';ctx.lineWidth=1.6;
  for(const dir of [-1,1]){
    ctx.beginPath();ctx.ellipse(0,0,w*spread,height*spread,0,dir*clock*4,dir*clock*4+Math.PI*1.35);ctx.stroke();
  }
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7;
    line(i%2?'#f76b57':'#ffc78e',1.2,[Math.cos(a)*w*.87,Math.sin(a)*height*.87],[Math.cos(a)*w*.98,Math.sin(a)*height*.98]);
  }
  for(let i=0;i<9;i++){
    const t=(clock*(1.6+p)+i*.19)%1, x=Math.cos(i*2.4)*w*(1-t*.72);
    ctx.globalAlpha=(1-t)*(.25+p*.75);
    line('#ff9567',1.2,[x,Math.sin(i*2)*height*.65-t*(14+44*p)],[x+2,Math.sin(i*2)*height*.65-t*(14+44*p)-4]);
  }
  ctx.restore();
  return true;
}
