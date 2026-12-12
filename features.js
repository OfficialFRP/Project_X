const jumpShoes=[
  {name:'Street Soles',jumps:1,chapter:0,price:0},
  {name:'Air Step',jumps:2,chapter:1,price:40},
  {name:'Skyliners',jumps:3,chapter:2,price:85},
  {name:'Roof Runners',jumps:4,chapter:3,price:140},
  {name:'Skyline Pro',jumps:5,chapter:4,price:210},
  {name:'Skyline Pro ∞',jumps:Infinity,chapter:9,price:360}
];
const extraSkins=[
  {name:'Orbiter',chapter:1,description:'Space suit and helmet'},
  {name:'Night Detective',chapter:2,description:'Long trench coat and wide-brimmed hat'},
  {name:'Harvest Haunt',chapter:3,description:'Pumpkin head, pointed brown hat and torn patchwork'},
  {name:'Floppy Ears',chapter:4,description:'Pink bunny suit with floppy ears'},
  {name:'Crowshade',chapter:4,description:'Black cloak and flapping crow wings'}
];
const rewardSkins=[
  {name:'Rooftop Runner',achievement:'distance',description:'Midnight jacket with silver runner stripes'},
  {name:'Card Duelist',achievement:'collector',description:'White and burgundy coat with diamond detailing'},
  {name:'Gilded Detective',achievement:'ledger',description:'Charcoal and gold detective armor'}
];
function achievementCash(id){
  const index=achievements.findIndex(item=>item.id===id);
  return index<0?0:35+Math.floor(index/5)*15+(rewardSkins.some(skin=>skin.achievement===id)?45:0);
}
function payAchievements(){
  let amount=0;
  for(const id of profile.achievements){
    if(profile.achievementPayouts.includes(id))continue;
    profile.achievementPayouts.push(id);
    amount+=achievementCash(id);
  }
  profile.cash+=amount;
  return {amount};
}
const extendedAchievements=[
 ['cards','Card Sharp','Defeat an enemy with a card'],
 ['fists','Close Quarters','Defeat an enemy with melee'],
 ['mask','Masked Vigil','Put on the mask'],
 ['recruit','Birds of a Feather','Recruit a crow'],
 ['flock','A Murder of Crows','Gather ten crows'],
 ['barrage','Black Rain','Launch a flock barrage'],
 ['shield','Taking Cover','Block an attack with a crow'],
 ['boss','Heavy Hitter','Defeat a mini-boss'],
 ['twenty','Street Sweeper','Defeat 20 regular enemies in one run'],
 ['fifty','Night Patrol','Defeat 50 regular enemies in one run'],
 ['core','Data Recovery','Collect a core fragment'],
 ['fourcores','Case Built','Collect four fragments toward one boss'],
 ['glass','Shattered Glass','Clear Glassworks'],
 ['iron','Break the Shipment','Clear Iron Harbor'],
 ['neon','Lights Out','Clear Neon Veil'],
 ['ledger','Books Closed','Clear Black Ledger'],
 ['shoes','Lift Off','Equip an upgraded pair of shoes'],
 ['unlimited','Sky Without End','Unlock unlimited jumps'],
 ['arsenal','Full Arsenal','Own all four melee weapons']
].map(([id,name,detail])=>({id,name,detail}));
const costumeArt=new Image(),facadeArt=new Image(),dialogueArt=new Image(),emmyArt=new Image(),rewardArt=new Image(),buildingArt=new Image();
const featureLoads=()=>[()=>preload(costumeArt,costumeAsset),()=>preload(facadeArt,facadeAsset),()=>preload(dialogueArt,dialogueAsset),()=>preload(emmyArt,emmyAsset),()=>preload(rewardArt,rewardAsset),()=>preload(buildingArt,buildingAsset)];
function chaptersCleared(){return profile.storyCleared.length;}
function shoeAvailable(i){return king()||chaptersCleared()>=jumpShoes[i].chapter&&(i!==5||profile.shoes.includes(4));}
function jumpLimit(){return jumpShoes[profile.shoe]?.jumps??1;}
function shoeShop(){
  return '<h3>Jump Shoes</h3><div class="decks">'+jumpShoes.map((pair,i)=>{
    const owned=profile.shoes.includes(i),available=shoeAvailable(i);
    const info=i===5&&!profile.shoes.includes(4)?'Requires Skyline Pro':'Clear '+pair.chapter+' chapter'+(pair.chapter===1?'':'s');
    const label=profile.shoe===i?'Equipped':owned?'Equip':available?'Buy $'+pair.price:info;
    return '<article style="--deck:#a8edff"><b>'+pair.name+'</b><small>'+(Number.isFinite(pair.jumps)?pair.jumps+' jump'+(pair.jumps===1?'':'s'):'Unlimited jumps')+'</small><button data-shoe="'+i+'" '+(profile.shoe===i||!available?'disabled':'')+'>'+label+'</button></article>';
  }).join('')+'</div>';
}
function buyShoe(i){
  const pair=jumpShoes[i];
  if(!slots[slot]){show('saves');return;}
  if(!pair||!shoeAvailable(i)||!profile.shoes.includes(i)&&profile.cash<pair.price)return;
  if(!profile.shoes.includes(i)){profile.cash-=pair.price;profile.shoes.push(i);}
  profile.shoe=i;
  if(i>0)unlock('shoes');
  if(i===5)unlock('unlimited');
  save();show(page==='pause-shop'?'pause-shop':'shop');
}
function skinList(){
  return '<div class="skin-grid">'+skins.map((skin,i)=>{
    if(skin.retired)return '';
    const unlocked=skinUnlocked(i), extra=extraSkins[i-3], reward=rewardSkins[i-8];
    const rule=reward?'Earn '+achievements.find(a=>a.id===reward.achievement).name:extra?'Clear '+extra.chapter+' chapter'+(extra.chapter===1?'':'s'):i===1?'Travel 100 m':i===2?'Own all decks':'Starter outfit';
    return '<article><button class="portrait-button" data-view-skin="'+i+'" aria-label="View '+skin.name+'"><canvas class="portrait" data-skin-portrait="'+i+'" width="144" height="138" aria-hidden="true"></canvas></button><b>'+skin.name+'</b><small>'+((extra||reward)?.description||rule)+'</small><small>'+(unlocked?'Unlocked':rule)+'</small><button data-skin="'+i+'" '+(!unlocked||profile.skin===i?'disabled':'')+'>'+(profile.skin===i?'Equipped':unlocked?'Equip':'Locked')+'</button></article>';
  }).join('')+'</div>';
}
function thumbnail(canvas,image,frames,index,filter='none'){
  if(!canvas||!image?.naturalWidth)return;
  const c=canvas.getContext('2d'), [sx,sy,sw,sh]=frames[index];
  if(!sw||!sh)return;
  const scale=Math.min((canvas.width-12)/sw,(canvas.height-10)/sh);
  const w=sw*scale,h=sh*scale;
  c.clearRect(0,0,canvas.width,canvas.height);
  c.filter=filter;c.imageSmoothingEnabled=false;
  c.drawImage(image,sx,sy,sw,sh,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
}
function skinSprite(i){
  if(i>=8)return [rewardArt,rewardFrames,i-8];
  if(i>=3)return [costumeArt,costumeFrames,i-3];
  return [combatArt,combatFrames,8,skins[i].filter];
}
function paintSkinPreviews(){
  for(const canvas of $('panel').querySelectorAll('[data-skin-portrait]'))thumbnail(canvas,...skinSprite(Number(canvas.dataset.skinPortrait)));
}
let rosterEntries=[];
function rosterSprite(index){
  const name=rosterEntries[index]?.name;
  const later=laterChapters.findIndex(c=>[c.enemy.name,c.mini,c.boss.name,c.demon].includes(name));
  if(later>=0){
    const c=laterChapters[later];
    const row=name===c.enemy.name?0:name===c.mini?1:name===c.boss.name?2:3;
    return [expansionArt,expansionFrames,later+5*row];
  }
  if(index===0)return [combatArt,combatFrames,8];
  if(index===1)return [emmyArt,emmyFrames,0];
  if(index<4)return [flockArt,flockFrames,index===2?1:4];
  const standard=foes.findIndex(e=>e.name===name);
  if(standard>=0)return [propsArt,propFrames,[0,1,2,4,3][standard]];
  const rooftop=roofFoes.findIndex(e=>e.name===name);
  if(rooftop>=0)return [roofEnemyArt,roofFoeFrames,rooftop*4];
  const i=chapters.slice(0,4).findIndex(c=>c.enemy.name===name);
  if(i>=0)return [storySpriteArt,storySpriteFrames,i];
  const mini=bosses.findIndex(b=>b.name===name);
  if(mini>=0)return [bossMotionArt,bossMotionFrames,mini*6];
  const main=chapters.slice(0,4).findIndex(c=>c.boss.name===name);
  return [storyBossArt,storyBossFrames,Math.max(0,main)];
}
function animePortrait(index){
  const name=rosterEntries[index]?.name;
  const end=['Prelate Vesper','Dr. Oren','The Drowned Voice','The Bellwing','The Red Sovereign'].indexOf(name);
  if(end>=0)return [finalIconArt,finalIconFrames,end];
  const i=laterPortraitIndex(name);
  return i>=0?[portraitArt,portraitFrames,i]:rosterSprite(index);
}
function rosterPortrait(canvas,index){thumbnail(canvas,...rosterSprite(index));}
function openSpriteViewer(name,[image,frames,index,filter='none'],smooth=false){
  if(!image.naturalWidth)return;
  const dialog=$('spriteViewer'),view=$('spriteViewport'),canvas=$('spriteArt');
  const [sx,sy,sw,sh]=frames[index];
  canvas.width=sw;canvas.height=sh;
  const c=canvas.getContext('2d');c.filter=filter;
  c.imageSmoothingEnabled=false;
  c.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
  $('spriteName').textContent=name;
  dialog.classList.toggle('anime-view',smooth);
  dialog.showModal();view.focus();
  let x=0,y=0,zoom=1,drag=null;
  const fit=()=>Math.min((view.clientWidth-24)/sw,(view.clientHeight-24)/sh);
  const render=()=>{
    const scale=fit()*zoom;
    canvas.style.transform='translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px)) scale('+scale+')';
    $('spriteZoom').textContent=Math.round(zoom*100)+'%';
  };
  const adjust=ratio=>{zoom=clamp(zoom*ratio,.4,8);render();};
  view.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y};
    view.classList.add('dragging');
  };
  view.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    x=e.clientX-drag.x;y=e.clientY-drag.y;render();
  };
  view.onlostpointercapture=()=>{drag=null;view.classList.remove('dragging');};
  view.onwheel=e=>{e.preventDefault();adjust(e.deltaY<0?1.16:1/1.16);};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      if(e.key==='ArrowLeft')x-=22;if(e.key==='ArrowRight')x+=22;
      if(e.key==='ArrowUp')y-=22;if(e.key==='ArrowDown')y+=22;
      render();
    }else if(e.key==='+'||e.key==='='){e.preventDefault();adjust(1.25);}
    else if(e.key==='-'){e.preventDefault();adjust(.8);}
    else if(e.key.toLowerCase()==='e'){e.preventDefault();dialog.close();}
  };
  dialog.onkeyup=e=>e.stopPropagation();
  $('spriteIn').onclick=()=>adjust(1.25);
  $('spriteOut').onclick=()=>adjust(.8);
  $('spriteReset').onclick=()=>{x=0;y=0;zoom=1;render();};
  $('spriteClose').onclick=()=>dialog.close();
  render();
}
const extraScenes=[
 {speaker:'Emmy',text:'I’m not asking you to forget who you were. I’m asking you what you’re going to do next.',panel:0},
 {speaker:'X',text:'She hid a freight receipt where she knew I’d look. She’s still fighting them from the inside.',panel:1},
 {speaker:'Vex',text:'Rime screened the shipment. If you want the woman, the docks have already filed her transfer.',panel:2},
 {speaker:'Calder',text:'Kiln keeps the harbor. The receipt you’re holding leads to Seraph’s theatre district.',panel:3},
 {speaker:'Seraph',text:'Emmy got people out through the service hall. Null has the last access log.',panel:4},
 {speaker:'Null',text:'Bastion locked the campus. She’s already sent the records. You’re here for her, aren’t you?',panel:5},
 {speaker:'Emmy',text:'The service door is open. Forget the servers. Let’s get out together.',panel:6},
 {speaker:'Emmy',text:'You came back. Now we get to decide what happens next.',panel:7}
];
function sceneArt(scene){
  if(scene.expansion)return '<div class="comic-image" role="img" aria-label="Comic panel" style="background-image:url('+newComicAsset+');background-size:400% 300%;background-position:'+(scene.panel%4)*100/3+'% '+Math.floor(scene.panel/4)*50+'%"></div>';
  const original=scene.original!==undefined;
  return '<div class="comic-image" role="img" aria-label="Comic panel" style="background-image:url('+(original?comicAsset:dialogueAsset)+');background-size:'+(original?'200% 200%':'400% 200%')+';background-position:'+((scene.panel%(original?2:4))*100/(original?1:3))+'% '+(Math.floor(scene.panel/(original?2:4))*100)+'%"></div>';
}
function boardPages(){
  const pages=[...openingLore,...extraScenes.slice(0,2)];
  for(const [i,c] of chapters.entries()){
    pages.push(...c.dialogue.map(line=>i<4?{speaker:line[0],text:line[1],panel:i,original:true,title:c.title}:{...campaignScene(line[0],line[1],Math.min(10,i+1)),title:c.title}));
    pages.push(i<4?{...extraScenes[i+2],title:c.title}:{...campaignScene(c.boss.name,c.arrival[0],Math.min(10,i+1)),title:c.title});
    for(const mini of [true,false])pages.push({...bossDialogue(i,mini),title:c.title});
    if(c.demonKind)pages.push({...summoningScene(i),title:c.title});
    pages.push({...transitionScene(i),title:c.title+' · Transition'});
  }
  pages.push(campaignScene('Emmy','This time we get to choose where we go.',11),{speaker:'Thank you for playing',text:'X and Emmy watch the city lights come back on.',ending:true});
  return pages;
}
let boardIndex=0;
function storyBoard(index=boardIndex){
  const pages=boardPages();
  boardIndex=clamp(index,0,pages.length-1);
  const scene=pages[boardIndex],panel=$('panel');
  mode='menu';page='board';
  panel.className='story-panel board-panel';panel.style.backgroundImage='';
  panel.innerHTML=(scene.ending?'<img src="'+endingAsset+'" alt="X and Emmy embrace beyond the burning building">':sceneArt(scene))+
    '<div class="story-copy"><p class="tag">'+(scene.title||'Project_X')+' · '+(boardIndex+1)+' / '+pages.length+'</p><h2>'+scene.speaker+'</h2><p>'+scene.text+'</p><nav><button data-board="-1" '+(boardIndex===0?'disabled':'')+'>Previous</button><button class="primary" data-board="1" '+(boardIndex===pages.length-1?'disabled':'')+'>Next</button><button data-go="menu">Back to title</button></nav></div>';
}
function speech(scene){
  const box=$('speech');
  box.innerHTML=sceneArt(scene)+'<div><b>'+scene.speaker+'</b><p>'+scene.text+'</p></div>';
  box.hidden=false;
  run.speechUntil=run.time+5;
}
function costumePose(r){
  const i=profile.skin-3, reward=i>=5, image=reward?rewardArt:costumeArt, frames=reward?rewardFrames:costumeFrames;
  if(i<0||!image.naturalWidth)return false;
  const airborne=r.jumps>0||r.grapple||r.climbing;
  const flap=i===4&&r.jumps>=1;
  const wingsFolded=flap&&Math.sin(clock*17)<-.44;
  const frame=(reward?i-5:i)+((airborne||r.attack?.landed)&&!wingsFolded?(reward?3:5):0);
  ctx.save();
  ctx.translate(r.x,r.y);
  ctx.scale(r.climbing?(Math.floor(r.step)%2?-1:1):r.face,1);
  if(r.grapple||r.climbing){
    const tint=['#d6e3ea','#25202a','#775337','#ef91bc','#201628','#283b58','#ece8ec','#b99b56'][i];
    const x=r.grapple?(ropeGrip(r).x-r.x)*r.face:9;
    line('#120e24',10,[1,-41],[x+16,-55],[x,-65]);
    line(tint,7,[1,-41],[x+16,-55],[x,-65]);
  }
  const cycle=Math.sin(r.step*Math.PI*.5);
  if(r.flip>0&&i!==4){
    ctx.translate(0,-36);
    ctx.rotate((1-r.flip/.36)*Math.PI*2*(r.flipDirection||1));
    ctx.translate(0,36);
  }else if(Math.abs(r.vx)>11&&i!==4)ctx.rotate(cycle*.065);
  if(r.crawling){ctx.translate(7,0);ctx.rotate(.3);}
  if(r.attack?.landed)ctx.translate(12,0);
  if(wingsFolded){
    const flutter=.45+Math.sin(clock*17)*.29;
    ctx.save();ctx.translate(-10,-45);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);ctx.rotate(side*flutter);
      ctx.fillStyle='#100e1d';ctx.strokeStyle='#746784';ctx.lineWidth=1.7;
      ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(25,-38,62,-26);
      ctx.lineTo(41,-3);ctx.lineTo(35,-12);ctx.lineTo(23,5);ctx.lineTo(20,-5);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  if(!airborne&&Math.abs(r.vx)<11)ctx.scale(1,1+.012*Math.sin(clock*3.5));
  const h=84;
  const costumeAction=r.attack?.type==='kick'?3:r.attack?.type==='punch'?2:airborne?1:r.sprint?0:null;
  const drawn=reward&&!r.masked&&actionArt.naturalWidth&&costumeAction!==null;
  if(drawn)art(actionArt,actionFrames,(i-5)*4+costumeAction,0,0,h);
  else if(!airborne&&Math.abs(r.vx)>35&&r.attack===null&&!r.throwAnim)kineticSprite(image,frames,frame,h,r.step*16,0,0);
  else art(image,frames,frame,0,airborne?0:-Math.abs(cycle)*2,h);
  const palette=['#bacddd','#30243d','#654832','#ef8aaf','#211b29','#384b73','#efe3df','#42363d'];
  const tint=palette[i];
  if(airborne&&[1,2,4,5,6,7].includes(i)){
    const flutter=Math.sin(clock*14)*7;
    ctx.fillStyle=tint;ctx.beginPath();ctx.moveTo(-11,-57);ctx.quadraticCurveTo(-27,-40+flutter,-46,-33+flutter);ctx.lineTo(-26,-24+flutter);ctx.lineTo(-9,-44);ctx.closePath();ctx.fill();
  }
  if(i===3&&(airborne||Math.abs(r.vx)>20)){
    const bounce=Math.sin(clock*18)*7;
    line('#6a3656',10,[-8,-69],[-20,-80+bounce],[-25,-72+bounce]);
    line('#e991b9',7,[-8,-69],[-20,-80+bounce],[-25,-72+bounce]);
  }
  if(r.throwAnim||r.attack?.type==='punch'||r.attack?.type==='kick'){
    const kick=r.attack?.type==='kick',released=r.throwAnim?.released||r.attack?.landed;
    const x=released?(kick?45:39):12,y=kick?-15:-48;
    line('#1a1124',11,[5,kick?-31:-54],[15,kick?-24:-51],[x,y]);
    line(tint,8,[5,kick?-31:-54],[15,kick?-24:-51],[x,y]);
    if(kick)line('#ece9ee',5,[x-4,y+1],[x+4,y+2]);
    else if(r.throwAnim&&!released)box(x,y-6,5,8,'#f7e8ff',null);
  }
  if(r.attack?.type==='weapon'){
    ctx.translate(18,-43);ctx.rotate(r.attack.landed?.28:-.65);
    art(propsArt,propFrames,8+r.attack.weaponIndex,19,9,r.attack.weaponIndex===3?24:13);
  }
  if(r.charge!==null){
    const charged=Math.min(1,(r.time-r.charge)/CHARGE_TIME);
    ctx.strokeStyle=decks[profile.deck].color;ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(22,-45,8+charged*6,0,charged*Math.PI*2);ctx.stroke();
  }
  ctx.restore();
  return true;
}

function sprintPose(r){
  if(!r.sprint||Math.abs(r.vx)<100||r.grapple||r.climbing||r.crawling||r.jumps||r.attack||r.throwAnim||r.masked)return false;
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(r.face,1);ctx.rotate(.16);
  art(motionArt,motionFrames,Math.floor(r.step*1.5)%4,0,0,84);
  ctx.restore();
  return true;
}
