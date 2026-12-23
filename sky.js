const CLOUD_LINE=-1550;
const MOON_ALTITUDE=-2460;
const SPACE_CEILING=-3510;
const MOON_INTERVAL=12000;
const skyTerrain=new Image();
const moonFlagArt=new Image();
const skyOrbColors={gold:'#ffcf61',red:'#ff577f',blue:'#60bcff',green:'#8df598'};

function canReachSky(){return jumpLimit()===Infinity;}

function addSkyPlatform(r,section,id,kind,x,y,w,frame){
  const platform={id,kind,x:x-w/2,y,w,frame,skySection:section};
  r.platforms.push(platform);
  r.anchors.push({x,y:y-26,platform,sky:kind,skySection:section});
  return platform;
}

function buildSkySection(r,section){
  if(!canReachSky())return;
  r.skySections??=new Set();
  if(r.skySections.has(section))return;
  r.skySections.add(section);
  const left=section*760;
  const moonX=r.story?435:r.survival?135+SURVIVAL_LENGTH/2:135+Math.max(0,Math.ceil((left-135)/MOON_INTERVAL))*MOON_INTERVAL;
  if(moonX>=left&&moonX<left+760)
    addSkyPlatform(r,section,'moon-'+moonX,'moon',moonX,MOON_ALTITUDE,164,2);

  const offsets=[145,532,270,605,330];
  const widths=[200,126,242,148,222];
  const types=['gold','red','blue','green'];
  const shift=(section%3-1)*48;
  for(let row=0;row<offsets.length;row++){
    const x=left+offsets[row]+shift;
    const y=CLOUD_LINE-row*171+Math.sin(section*6+row*2)*33;
    const id='cloud-'+section+'-'+row;
    const width=widths[(section+row)%widths.length];
    addSkyPlatform(r,section,id,'cloud',x,y,width,width>180?0:1);
    if(row===1||row===4){
      const key=id+'-loot';
      if(!r.collectedSky?.has(key))r.loot.push({
        x,y:y-32,type:row===1?'health':'sky-orb',orb:types[section%types.length],
        expiry:Infinity,phase:section+row,skySection:section,key
      });
    }
  }

  for(let i=0;i<4;i++){
    const x=left+95+i*190;
    const y=MOON_ALTITUDE-270-(i%2)*155-Math.sin(section+i*2)*44;
    function star(x,y){
      const key='crow-'+section+'-'+x;
      r.anchors.push({x,y,sky:'star',skySection:section,orbKey:key});
      if(!r.collectedSky?.has(key))r.loot.push({x,y,key,skySection:section,type:'crow-orb',expiry:Infinity,phase:i});
    }
    star(x,y);
    if(i%2===0)star(x+103,y-440);
  }
}

function constrainSky(r){
  const limit=canReachSky()?SPACE_CEILING:-1080;
  if(!canReachSky()){
    if(r.grapple?.sky)r.grapple=null;
    if(r.surface?.skySection!==undefined)r.surface=null;
    r.flagPose=null;
  }
  if(r.y<limit){r.y=limit;r.vy=Math.max(0,r.vy);}
}

function skyAnchor(r){
  if(!canReachSky()||r.y>CLOUD_LINE+500)return null;
  let nearest=null,best=490;
  for(const a of r.anchors){
    if(!a.sky||(a.x-r.x)*r.face<0||a.y>r.y+(a.sky==='star'?-12:-34))continue;
    const distance=Math.hypot(a.x-r.x,a.y-(r.y-64));
    if(distance<best){best=distance;nearest=a;}
  }
  return nearest;
}

function onMoon(r){
  return canReachSky()&&r.surface?.kind==='moon'&&!r.grapple&&Math.abs(r.y-r.surface.y)<1;
}

function tryPlantMoonFlag(r){
  if(!onMoon(r)||r.charge===null||r.time-r.charge<CHARGE_TIME)return false;
  const moon=r.surface;
  r.charge=null;
  r.attack=null;
  r.throwAnim=null;
  r.vx=0;
  r.flagPose={start:r.time,moon};
  r.notice={text:'Moon landing!',t:2.4};
  sound('pickup');
  return true;
}

function updateMoonFlag(r){
  if(keys.has('KeyB'))tryPlantMoonFlag(r);
  if(!r.flagPose)return;
  const elapsed=r.time-r.flagPose.start;
  if(elapsed>=.56){
    r.moonFlags??=new Map();
    r.moonFlags.set(r.flagPose.moon.id,{x:r.x+r.face*33,y:r.y});
  }
  if(elapsed>=1.42||!onMoon(r))r.flagPose=null;
}

function skyOrbReady(r,item){
  return !(r.skyOrbTimers?.get(item.key)>r.time);
}
function collectSkyLoot(r,item){
  if(item.skySection===undefined)return true;
  if(!canReachSky())return false;
  if(item.type==='crow-orb'){
    if(r.flock.length>=crowLimit()||r.gather||silverActive(r)||item.used||r.collectedSky?.has(item.key))return false;
    r.flock.push(makeCrow(false,item.x,item.y));
    unlock('recruit');if(liveCrows().length>=10)unlock('flock');
    r.notice={text:'Crow Orb · +1 crow',t:1.4};
  }
  if(item.type==='sky-orb'){
    if(!skyOrbReady(r,item)||orbStock(item.orb)>=MAX_ORBS)return false;
    trackAchievement('cloudOrb');
    r.skyOrbTimers??=new Map();
    r.skyOrbTimers.set(item.key,r.time+3);
    setOrbStock(item.orb,orbStock(item.orb)+1);
    save();
    r.notice={text:orbSpecs[item.orb].name+' collected',t:2};
    return true;
  }
  r.collectedSky??=new Set();
  r.collectedSky.add(item.key);
  return true;
}

function skyColor(altitude){
  const stops=[
    [300,[106,57,99]], [760,[128,74,135]], [1250,[51,47,105]],
    [1750,[22,25,67]], [2450,[10,13,42]], [3450,[5,7,26]]
  ];
  const high=stops.findIndex(([height])=>altitude<=height);
  if(high<=0)return 'rgb('+stops[high===0?0:stops.length-1][1].join(',')+')';
  const [lowY,lowColor]=stops[high-1], [highY,highColor]=stops[high];
  const t=(altitude-lowY)/(highY-lowY);
  return 'rgb('+lowColor.map((c,i)=>Math.round(c+(highColor[i]-c)*t)).join(',')+')';
}

function drawUpperSky(r){
  if(r.camY>-440)return;
  ctx.save();
  const backdrop=ctx.createLinearGradient(0,0,0,H);
  backdrop.addColorStop(0,skyColor(-r.camY));
  backdrop.addColorStop(.58,skyColor(-r.camY-H*.58));
  backdrop.addColorStop(1,skyColor(-r.camY-H));
  ctx.globalAlpha=clamp((-r.camY-440)/525,0,1);
  ctx.fillStyle=backdrop;
  ctx.fillRect(0,0,W,H);
  const first=Math.floor(r.cam*.24/82);
  const top=Math.floor(r.camY/66);
  for(let i=first;i<=first+Math.ceil(W/82)+1;i++){
    for(let j=top;j<=top+Math.ceil(H/66);j++){
      const n=(Math.sin(i*38.7+j*7.3)*4719)%1;
      const x=i*82+Math.abs(n)*66-r.cam*.24;
      const worldY=j*66+Math.abs(Math.sin(i*4+j))*61;
      const y=worldY-r.camY;
      const visibility=clamp((-worldY-850)/780,0,1);
      if(!visibility)continue;
      const big=worldY<MOON_ALTITUDE-145&&Math.abs(n)>.58;
      const pulse=.62+.34*Math.sin(clock*(2.2+Math.abs(n))+i+j);
      ctx.globalAlpha=visibility*pulse;
      if(big)drawSkyStar(x,y,3+Math.abs(n)*4,'#e7ddff');
      else box(x,y,1+Math.abs(n)*1.5,1+Math.abs(n)*1.5,'#d7ddff',null);
    }
  }
  ctx.restore();
}

function drawSkyStar(x,y,radius,color){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(x,y-radius);
  ctx.lineTo(x+radius*.22,y-radius*.22);
  ctx.lineTo(x+radius,y);
  ctx.lineTo(x+radius*.22,y+radius*.22);
  ctx.lineTo(x,y+radius);
  ctx.lineTo(x-radius*.22,y+radius*.22);
  ctx.lineTo(x-radius,y);
  ctx.lineTo(x-radius*.22,y-radius*.22);
  ctx.closePath();
  ctx.fill();
}

function drawSkyPlatform(o){
  if(!canReachSky()||o.y>run.camY+H+65||o.y+320<run.camY||o.x>run.cam+W+150||o.x+o.w<run.cam-150)return;
  const [sx,sy,sw,sh]=skyTerrainFrames[o.frame];
  const x=o.x+o.w/2;
  const moon=o.kind==='moon';
  const width=moon?284:o.w;
  const height=width*sh/sw;
  const y=moon?o.y-35:o.y-5;
  if(skyTerrain.naturalWidth)ctx.drawImage(skyTerrain,sx,sy,sw,sh,x-width/2,y,width,height);
  else {
    ctx.fillStyle=moon?'#b9c7ed':'#a19adc';
    ctx.beginPath();ctx.ellipse(x,y+height/2,width/2,height/2,0,0,Math.PI*2);ctx.fill();
  }
  if(!moon)return;
  line('#eaf1ff96',2,[o.x,o.y+1],[o.x+o.w,o.y+1]);
  const flag=run.moonFlags?.get(o.id);
  if(flag&&!(run.flagPose?.moon===o&&run.time-run.flagPose.start<1.42))drawLunarFlag(flag);
}

function drawLunarFlag({x,y}){
  line('#221026',5,[x,y],[x,y-58]);
  line('#f0bdd4',2,[x,y],[x,y-58]);
  ctx.fillStyle='#773cc5';
  ctx.beginPath();ctx.moveTo(x,y-57);ctx.lineTo(x+28,y-52+Math.sin(clock*3)*3);
  ctx.lineTo(x+26,y-36);ctx.lineTo(x,y-40);ctx.closePath();ctx.fill();
  line('#f4daff',1.5,[x+8,y-52],[x+17,y-42]);
  line('#f4daff',1.5,[x+17,y-51],[x+8,y-43]);
}

function drawMoonFlagPose(r){
  if(!r.flagPose||!onMoon(r)||!moonFlagArt.naturalWidth)return false;
  const elapsed=r.time-r.flagPose.start;
  const frame=(profile.avatar==='emmy'?3:0)+(elapsed<.32?0:elapsed<.69?1:2);
  ctx.save();
  ctx.translate(r.x,r.y);
  ctx.scale(r.face,1);
  art(moonFlagArt,moonFlagFrames,frame,0,0,109,10);
  ctx.restore();
  return true;
}

function drawSkyAnchors(r){
  if(!canReachSky()||r.camY>-800)return;
  const target=r.grapple?null:skyAnchor(r);
  for(const a of r.anchors){
    if(!a.sky||a.x<r.cam-25||a.x>r.cam+W+25||a.y<r.camY-25||a.y>r.camY+H+25)continue;
    const star=a.sky==='star', active=a===target;
    ctx.save();
    ctx.globalAlpha=active?1:.76+.22*Math.sin(clock*3+a.x*.11);
    drawSkyStar(a.x,a.y,star?10:5,active?'#fbffb5':star?'#a5eaff':'#dbd5ff');
    ctx.strokeStyle=active?'#fbffb5':'#b7ceff99';
    ctx.lineWidth=active?2:1;
    ctx.beginPath();ctx.arc(a.x,a.y,star?13:8,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
}

function drawSkyOrb(item,y){
  const color=skyOrbColors[item.orb];
  const glow=ctx.createRadialGradient(item.x,y,1,item.x,y,23);
  glow.addColorStop(0,color);glow.addColorStop(1,color+'00');
  box(item.x-23,y-23,46,46,glow,null);
  ctx.fillStyle=color;
  ctx.strokeStyle='#fff3fd';
  ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(item.x,y,9,0,Math.PI*2);ctx.fill();ctx.stroke();
  drawSkyStar(item.x-3,y-3,4,'#fff');
}
