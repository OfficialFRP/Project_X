const START_COUNTDOWN=3;
function tickCountdown(r,dt){
  if(!(r.countdown>0))return false;
  const section=Math.floor(r.x/760);
  for(let i=Math.max(0,section-2);i<=section+3;i++){
    if(!r.loadedSections.has(i)){build(i);r.loadedSections.add(i);}
  }
  r.countdown=Math.max(0,r.countdown-dt);
  return true;
}
function drawStartCountdown(r){
  if(mode!=='play'||!(r.countdown>0))return;
  ctx.save();
  ctx.fillStyle='#11092288';ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='900 104px system-ui';
  ctx.strokeStyle='#20132e';ctx.lineWidth=10;
  const digit=String(Math.ceil(r.countdown));
  ctx.strokeText(digit,W/2,H/2);ctx.fillStyle='#f9eaff';ctx.fillText(digit,W/2,H/2);
  ctx.restore();
}
function drawSurvivalStop(r){
  if(!r.survival)return;
  const x=135+SURVIVAL_LENGTH,y=street-66;
  if(x<r.cam-38||x>r.cam+W+38)return;
  line('#171927',8,[x,y+15],[x,street]);line('#a1acba',3,[x,y+15],[x,street]);
  ctx.save();ctx.translate(x,y);
  ctx.beginPath();
  for(let i=0;i<8;i++){
    const a=Math.PI/8+i*Math.PI/4;
    if(i===0)ctx.moveTo(Math.cos(a)*26,Math.sin(a)*26);
    else ctx.lineTo(Math.cos(a)*26,Math.sin(a)*26);
  }
  ctx.closePath();ctx.fillStyle='#b9273b';ctx.fill();ctx.strokeStyle='#fff5ec';ctx.lineWidth=3;ctx.stroke();
  ctx.font='900 13px system-ui';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText('STOP',0,0);ctx.restore();
}
function drawSovereignWingShape(enemy){
  const beat=Math.sin(clock*(sovereignRage(enemy)?8.5:6.9));
  const h=enemy.kind.height;
  ctx.save();
  ctx.translate(0,-h*.68);
  for(const side of [-1,1]){
    ctx.save();
    ctx.scale(side,1);
    ctx.rotate(side*(.07+beat*.16));
    ctx.beginPath();
    ctx.moveTo(0,16);
    ctx.bezierCurveTo(38,-57,91,-82,146,-76+beat*14);
    ctx.bezierCurveTo(123,-48,137,-11,153,15);
    ctx.quadraticCurveTo(116,-8,111,44);
    ctx.quadraticCurveTo(84,19,66,65);
    ctx.quadraticCurveTo(39,28,0,48);
    ctx.closePath();
    ctx.fillStyle=side===-1?'#190f19':'#27121c';ctx.fill();
    ctx.strokeStyle='#a53b42';ctx.lineWidth=2.7;ctx.stroke();
    for(const [x,y] of [[146,-76+beat*14],[111,44],[66,65]])
      line('#64313b',1.7,[0,24],[43,2],[x,y]);
    ctx.restore();
  }
  ctx.restore();
}
