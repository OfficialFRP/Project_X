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
  const beat=Math.sin(clock*(sovereignRage(enemy)?6.9:5.4));
  const h=enemy.kind.height;
  ctx.save();
  ctx.translate(-h*.04,-h*.67);
  for(const side of [-1,1]){
    const span=side<0?.94:.79, flare=beat*14;
    ctx.save();
    ctx.scale(side*span,1);
    ctx.rotate(-.10+beat*(side<0?.22:.16));
    const membrane=ctx.createLinearGradient(4,25,164,-85);
    membrane.addColorStop(0,'#513041b0');
    membrane.addColorStop(.36,'#824a6284');
    membrane.addColorStop(.73,'#97688e41');
    membrane.addColorStop(1,'#ffbac51a');
    ctx.fillStyle=membrane;ctx.strokeStyle='#df99b69c';ctx.lineWidth=1.7;
    ctx.shadowColor='#ee637ab1';ctx.shadowBlur=9;
    ctx.beginPath();
    ctx.moveTo(0,26);
    ctx.bezierCurveTo(20,-12,31,-42,56,-55);
    ctx.bezierCurveTo(86,-85+flare,132,-100+flare,177,-76+flare);
    ctx.quadraticCurveTo(142,-56+flare,165,-10);
    ctx.quadraticCurveTo(128,-36,128,23);
    ctx.quadraticCurveTo(100,-4,91,48);
    ctx.quadraticCurveTo(65,22,44,54);
    ctx.quadraticCurveTo(21,28,0,42);
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.shadowBlur=0;
    ctx.strokeStyle='#402135dc';ctx.lineWidth=5.6;
    ctx.beginPath();ctx.moveTo(-3,36);ctx.quadraticCurveTo(31,9,56,-55);ctx.stroke();
    ctx.strokeStyle='#e6adc396';ctx.lineWidth=2;
    const tips=[[177,-76+flare],[165,-10],[128,23],[91,48],[44,54]];
    for(const [i,[x,y]] of tips.entries()){
      ctx.beginPath();ctx.moveTo(53,-52);
      ctx.bezierCurveTo(57+i*4,-57+i*10,x*.80,y-15,x,y);ctx.stroke();
    }
    for(let i=0;i<6;i++){
      const drift=(clock*(27+i*3)+i*23)%93;
      ctx.fillStyle=i%2?'#f0b6d9':'#fb8caa';
      ctx.globalAlpha=.36*(1-drift/93);
      ctx.beginPath();ctx.arc(83+drift,-31+i*13+beat*9+drift*.24,1.4+(i%3)*.65,0,Math.PI*2);ctx.fill();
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
