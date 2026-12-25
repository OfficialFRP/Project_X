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
  {name:'Pink Hopper',chapter:4,description:'Pink bunny tracksuit with floppy ears'},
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
 ['fourcores','Case Built','Collect three fragments toward one boss'],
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
    const info='Clear '+pair.chapter+' chapter'+(pair.chapter===1?'':'s')+(i===5?' and own Skyline Pro':'');
    const label=profile.shoe===i?'Equipped':owned?'Equip':available?'Buy':'Locked';
    return '<article style="--deck:#a8edff"><b>'+pair.name+'</b>'+shopSprite(i+8,pair.name)+'<small>'+(Number.isFinite(pair.jumps)?pair.jumps+' jump'+(pair.jumps===1?'':'s'):'Unlimited jumps')+' · $'+pair.price+'</small>'+(i?'<small>'+info+'</small>':'')+'<button data-shoe="'+i+'" '+(profile.shoe===i||!available?'disabled':'')+'>'+label+'</button></article>';
  }).join('')+'</div>';
}
function buyShoe(i){
  const pair=jumpShoes[i];
  if(!run?.tutorial&&!slots[slot]){show('saves');return;}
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
    const rule=reward?'Achievement · '+achievements.find(a=>a.id===reward.achievement).name:extra?'Clear '+extra.chapter+' chapter'+(extra.chapter===1?'':'s'):i===1?'Travel 100 m':i===2?'Own all decks':'Starter outfit';
    return '<article><button class="portrait-button" data-view-skin="'+i+'" aria-label="View '+skin.name+'"><canvas class="portrait" data-skin-portrait="'+i+'" width="144" height="138" aria-hidden="true"></canvas></button><b>'+skin.name+'</b><small>'+((extra||reward)?.description||rule)+'</small><small>'+(unlocked?'Unlocked · ':'')+rule+'</small><button data-skin="'+i+'" '+(!unlocked||profile.skin===i?'disabled':'')+'>'+(profile.skin===i?'Equipped':unlocked?'Equip':'Locked')+'</button></article>';
  }).join('')+'</div>';
}
function thumbnail(canvas,image,frames,index,filter='none',smooth=false){
  if(!canvas||!image?.naturalWidth)return;
  const c=canvas.getContext('2d'), [sx,sy,sw,sh]=frames[index];
  if(!sw||!sh)return;
  const scale=Math.min((canvas.width-12)/sw,(canvas.height-10)/sh);
  const w=sw*scale,h=sh*scale;
  c.clearRect(0,0,canvas.width,canvas.height);
  c.filter=filter;c.imageSmoothingEnabled=smooth;
  c.drawImage(image,sx,sy,sw,sh,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
}
function skinSprite(i){return avatarSprite(i,profile.avatar==='emmy'&&emmyAvailable());}
function paintSkinPreviews(){
  for(const canvas of $('panel').querySelectorAll('[data-skin-portrait]'))thumbnail(canvas,...skinSprite(Number(canvas.dataset.skinPortrait)));
}
let rosterEntries=[];
(() => {
  const panel=document.getElementById('panel');
  const preview=document.createElement('canvas');
  preview.width=preview.height=224;
  preview.setAttribute('aria-hidden','true');
  preview.style.cssText='position:fixed;pointer-events:none;z-index:99999;margin:0;width:min(200px,42vw,60vh);height:auto;aspect-ratio:1;box-sizing:border-box;background:radial-gradient(#392055,#100e20);border:1px solid #bf8aff;border-radius:14px;box-shadow:0 6px 24px #080313aa';
  let current=null;
  function hide(){
    current=null;
    preview.remove();
  }
  function follow(event){
    const button=event.target.closest('[data-view-roster]');
    if(!button||event.pointerType==='touch'||event.buttons)return hide();
    if(current!==button){
      hide();
      const sprite=rosterSprite(Number(button.dataset.viewRoster));
      if(!sprite?.[0]?.naturalWidth)return;
      thumbnail(preview,...sprite);
      (document.fullscreenElement||document.body).append(preview);
      current=button;
    }
    const x=event.clientX,y=event.clientY,size=preview.offsetWidth;
    const right=innerWidth-size-6;
    preview.style.left=Math.max(6,x+16<=right?x+16:x-size-16)+'px';
    preview.style.top=Math.max(6,Math.min(innerHeight-size-6,y-size/2))+'px';
  }
  panel.addEventListener('pointerover',follow);
  panel.addEventListener('pointermove',follow);
  for(const type of ['pointerout','pointercancel','pointerdown','click','keydown'])panel.addEventListener(type,hide,true);
  window.addEventListener('scroll',hide,true);
  window.addEventListener('blur',hide);
  window.addEventListener('resize',hide);
  new MutationObserver(hide).observe(panel,{childList:true});
})();
function rosterSprite(index){return namedSprite(rosterEntries[index]?.name);}
function namedSprite(name){
  if(name==='Prelate Vesper'&&!vesperArt.naturalWidth)return fullAnimePortrait(name);
  const motion=castRows[name];
  if(motion?.[0].naturalWidth)return [...motion,1];
  const campus=campusBosses[name];
  if(campus?.image?.naturalWidth)return [campus.image,campus.frames,0];
  const row=streetCastNames.indexOf(name);
  if(row>=0&&streetCastArt.naturalWidth)return [streetCastArt,streetCastFrames,row*4];
  if(name==='Kiln'&&rivalArt.naturalWidth)return [rivalArt,rivalFrames,0];
  if(name==='Archivist Marr'&&marrMotion.naturalWidth)return [marrMotion,[[0,0,209,205]],0];
  if(name===MORROW_NAME&&morrowSpriteArt.naturalWidth)return [morrowSpriteArt,morrowFrames,0];
  if(name==='The Red Sovereign')return [sovereignArt,sovereignFrames,0];
  const later=laterChapters.findIndex(c=>[c.enemy.name,c.mini,c.boss.name,c.demon].includes(name));
  if(later>=0){
    const c=laterChapters[later];
    const row=name===c.enemy.name?0:name===c.mini?1:name===c.boss.name?2:3;
    return [expansionArt,expansionFrames,later+5*row];
  }
  if(name==='X')return [combatArt,combatFrames,8];
  if(name==='Emmy')return avatarSprite(0,true);
  if(name==='Kuro'||name==='Recruited crow')return [flockArt,flockFrames,name==='Kuro'?1:4];
  if(name==='Informant')return [propsArt,propFrames,4];
  const standard=foes.findIndex(e=>e.name===name);
  if(standard>=0)return [propsArt,propFrames,[0,1,2,4,3][standard]];
  const rooftop=roofFoes.findIndex(e=>e.name===name);
  if(rooftop>=0)return [roofEnemyArt,roofFoeFrames,rooftop*4];
  const i=chapters.slice(0,4).findIndex(c=>c.enemy.name===name);
  if(i>=0)return [storySpriteArt,storySpriteFrames,i];
  const mini=bosses.findIndex(b=>b.name===name);
  if(mini>=0)return [bossMotionArt,bossMotionFrames,mini*6];
  const main=chapters.slice(0,4).findIndex(c=>c.boss.name===name);
  return main<0?null:[storyBossArt,storyBossFrames,main];
}
function animePortrait(index){
  const name=rosterEntries[index]?.name;
  const full=fullAnimePortrait(name);
  if(full)return full;
  const end=['Prelate Vesper','Dr. Oren','The Drowned Voice','The Bellwing','The Red Sovereign'].indexOf(name);
  if(end>=0)return [finalIconArt,finalIconFrames,end];
  const i=laterPortraitIndex(name);
  return i>=0?[portraitArt,portraitFrames,i]:rosterSprite(index);
}
function openSpriteViewer(name,[image,frames,index,filter='none'],smooth=false){
  if(!image.naturalWidth)return;
  const dialog=$('spriteViewer'),view=$('spriteViewport'),canvas=$('spriteArt');
  const [sx,sy,sw,sh]=frames[index];
  canvas.width=sw;canvas.height=sh;
  const c=canvas.getContext('2d');c.filter=filter;
  c.imageSmoothingEnabled=smooth;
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
 {speaker:'X',text:'Emmy circled a shipment number. I picture it and send a spark back to Kuro. Now the whole flock is looking for that crate.',panel:1},
 {speaker:'Lucian Morrow',text:'Rime screened the shipment. If you want the woman, the docks have already filed her transfer.',panel:2},
 {speaker:'Calder',text:'So you got past Kiln. Look at the receipt. That’s Seraph’s seal.',panel:3},
 {speaker:'Seraph',text:'Emmy got people out through the service hall. Null has the last access log.',panel:4},
 {speaker:'Null',text:'Bastion locked the campus. She’s already sent the records. You’re here for her, aren’t you?',panel:5},
 {speaker:'Emmy',text:'The service door is open. Forget the servers. Let’s get out together.',panel:6},
 {speaker:'Emmy',text:'You came back. Now we get to decide what happens next.',panel:7}
];
function dialoguePortrait(name){
  return fullAnimePortrait(name)||namedSprite(name);
}
function speakerLabel(speaker){
  return speaker==='Informant'?'Informant "Ci"':speaker;
}
function speakerHeadMarkup(speaker){
  const name=speaker.split(',')[0];
  if(name==='Informant')return '<img class="speaker-head" src="ci.webp" width="46" height="46" alt="">';
  if(!dialoguePortrait(name))return '';
  return '<canvas class="speaker-head" width="144" height="144" data-speaker-head="'+name+'" aria-hidden="true"></canvas>';
}
function renderSpeakerHead(canvas,name){
  const portrait=dialoguePortrait(name);
  if(!portrait?.[0].naturalWidth)return false;
  const [image,frames,index]=portrait;
  const [x,y,width,height]=frames[index];
  // Face center and crop size in the original artwork, including off-center profiles.
  const [center,portion]=({
    'The Drowned Voice':[.72,.32],
    'The Bellwing':[.68,.32],
    'The Red Sovereign':[.54,.40],
    'Warden Knox':[.535,.31],
    'Archivist Marr':[.53,.31],
    'Lucian Morrow':[.55,.31],
    'X':[.56,.32],
    'Emmy':[.56,.32],
    'Kiln':[.595,.33],
    'Rime':[.61,.34],
    'Seraph':[.56,.33],
    'Calder':[.55,.32],
    'Bastion':[.58,.34],
    'Diver Harker':[.55,.32],
    'Engineer Cairn':[.55,.32],
    'Prelate Vesper':[.55,.32],
  })[name]||[.5,.32];
  const crop=Math.min(width,Math.round(height*portion));
  const sx=x+clamp(Math.round(width*center-crop/2),0,width-crop);
  const context=canvas.getContext('2d');
  context.clearRect(0,0,canvas.width,canvas.height);
  context.imageSmoothingEnabled=true;
  context.imageSmoothingQuality='high';
  context.drawImage(image,sx,y,crop,crop,0,0,canvas.width,canvas.height);
  return true;
}
function drawDialoguePortraits(root){
  for(const canvas of root.querySelectorAll('[data-speaker-head]'))
    renderSpeakerHead(canvas,canvas.dataset.speakerHead);
  for(const canvas of root.querySelectorAll('[data-speaker-panel]')){
    const portrait=dialoguePortrait(canvas.dataset.speakerPanel);
    if(!portrait?.[0].naturalWidth)continue;
    const [image,frames,index]=portrait;
    const [x,y,width,height]=frames[index];
    canvas.width=width;canvas.height=height;
    canvas.getContext('2d').drawImage(image,x,y,width,height,0,0,width,height);
  }
}
// Key illustrations by chapter and beat so inserting slides preserves the pairing.
const storyboardArt={
  '2/comic/0':'story-29.webp',
  '1/transition/0':'story-27.webp',
  '0/clue/0':'story-11.webp',
  '0/trace/0':'story-14.webp',
  '1/clue/0':'story-21.webp',
  '1/trace/0':'story-24.webp',
  '5/mini-entry/0':'story-62.webp',
  '7/clue/0':'story-85.webp',
  '2/clue/0':'story-31.webp',
  '2/trace/0':'story-34.webp',
  '3/clue/0':'story-41.webp',
  '3/trace/0':'story-44.webp',
  '4/clue/0':'story-51.webp',
  '4/trace/0':'story-54.webp',
  '5/clue/0':'story-61.webp',
  '5/trace/0':'story-64.webp',
  '6/clue/0':'story-71.webp',
  '6/trace/0':'story-74.webp',
  '7/trace/0':'story-88.webp',
  '8/clue/0':'story-97.webp',
  '8/ending/0':'story-109.webp',
  '8/thanks/0':'story-110.webp',
  '8/trace/0':'story-100.webp',
};
function sceneArt(scene){
  const still=storyboardArt[scene.id];
  if(still)return '<img class="comic-image comic-stage" src="'+still+'" alt="'+chapters[scene.chapter].district+' · '+scene.speaker+'">';
  if(scene.art)return '<img class="comic-image comic-stage" src="'+scene.art+'" alt="'+scene.alt+'">';
  const name=scene.speaker.split(',')[0];
  const chapter=chapters[scene.chapter];
  // Illustration selection follows the dialogue, so inserted pages cannot shift the art.
  const archivePanel=scene.chapter===5&&({'mini-line':46,'boss-entry':47,'boss-line':48})[scene.beat];
  if(archivePanel)
    return '<img class="comic-image comic-stage" src="archive-'+archivePanel+'.webp'+(archivePanel<48?'?v=hostile':'')+'" alt="'+chapter.district+' · '+name+'">';
  if(name==='Warden Knox'||name==='Archivist Marr'||scene.beat==='clue'||scene.beat==='trace')
    return '<canvas class="comic-image comic-stage speaker-panel" data-speaker-panel="'+name+'" role="img" aria-label="'+name+'"></canvas>';
  const [panels,index]=comicFrame(scene);
  const caption=chapter?chapter.district+' · '+scene.speaker:scene.speaker;
  return '<img class="comic-image comic-stage" src="'+panels[index]+'" alt="'+caption+'">';
}
function prologuePanels(){
  const panels=[...openingLore,...extraScenes.slice(0,2)].map((scene,i)=>({
    ...scene,prologue:[0,1,2,1,2][i],frame:i===4?'receipt':undefined
  }));
  panels.splice(4,0,
    {speaker:'Emmy',frame:'abduction',text:'They have the door covered. If I slide the duplicate freight receipt under the threshold, X will know where to look.'},
    {speaker:'X',frame:'break-in',text:'Glassworks. I close my eyes and there’s the loading bay, seen from above. Kuro’s showing me the way in.'}
  );
  return panels;
}
function chapterEntry(chapter){
  return {chapter,speaker:'Chapter '+(chapter+1),frame:'entry',text:chapters[chapter].intro};
}
// One ordered script for the campaign, speech bubbles and the storyboard.
const chapterBeats=[
  ['One more fragment and I can read the shipment seal.','That seal stays shut. Morrow paid me to see to it.','Three more fragments will give me Morrow’s location.'],
  ['The lock on that container has a second keyhole.','Looking for the passenger list? You’ll have to get past me.','Three more fragments and I can open Calder’s warehouse.'],
  ['The card reader is still blinking. Someone used it recently.','Hand over the card, X. Seraph wants every exit sealed.','Three fragments should unlock the route to Seraph.'],
  ['Emmy, keep talking. I can hear you through the wall.','Nobody gets through this door while I’m standing.','Three more fragments and I can bypass Null’s security.'],
  ['I can hear a train below us. That platform is still in use.','Step back from the tracks. Graves wants that list destroyed.','Three more fragments will tell us where Graves signed those orders.'],
  ['Oren marked my file with a broken nest.','Close the register, X. You won’t like what you find.','Three more fragments and we can get into Marr’s vault.'],
  ['The water’s rising. We need that pump log.','Cairn sealed these tunnels. Turn back while you can.','Three more fragments will open the pump chamber.'],
  ['Those bells are a signal. The Choir is getting ready.','Vesper promised us salvation. Look what we got instead.','Three more fragments and we can reach Vesper before the last bell.'],
  ['Emmy, get everyone clear. I can feel the air changing.','Oren said you’d come back. I’ve been waiting.','Three more fragments. Then I can get through to Oren.']
];
const ritualLines=[
  'Let the chamber flood. I give my life to summon the Drowned Voice.',
  'Let the last bell toll for me. Bellwing, take my life and cross over.',
  'The last door opens with my blood. Red Sovereign, I give you my life.'
];
const breachLines=[
  'Every voice beneath this water belongs to me now.',
  'The bell has sounded, X. You cannot silence it.',
  'The Drowned Voice, the Bellwing and the Ash Guardian rise again. This time we stand together.'
];
let campaignPages;
function boardPages(){
  if(campaignPages)return campaignPages;
  const pages=[];
  function add(chapter,beat,scene,line=0){
    const id=[chapter??'opening',beat,line].join('/');
    pages.push({...scene,chapter,beat,line,id,number:pages.length+1});
  }
  prologuePanels().forEach((scene,i)=>add(undefined,'prologue',scene,i));
  chapters.forEach((c,i)=>{
    const [clue,challenge,trace]=chapterBeats[i];
    add(i,'chapter-title',chapterEntry(i));
    c.dialogue.forEach(([speaker,text],j)=>add(i,'comic',{speaker,text},j));
    add(i,'clue',{speaker:'X',text:clue});
    add(i,'mini-entry',{speaker:chapterMini(c).name,text:challenge});
    add(i,'mini-line',bossDialogue(i,true));
    add(i,'trace',{speaker:'X',text:trace});
    add(i,'boss-entry',i<4?extraScenes[i+2]:{speaker:c.boss.name,text:c.arrival[0]});
    add(i,'boss-line',bossDialogue(i,false));
    if(c.demonKind){
      add(i,'manifestation',{speaker:c.boss.name,text:ritualLines[i-6],frame:'ritual'});
      add(i,'demon',{speaker:c.demon,text:breachLines[i-6],frame:'demon'});
    }
    if(i<chapters.length-1)add(i,'transition',{...transitionScene(i),frame:'departure'});
    else{
      add(i,'reunion',{speaker:'X',art:'nest-105.webp',alt:'X directs the flock and two firefighters to the east stairwell.',text:'Wait! Kuro just showed me two people on the east stairs. Follow the crows! Kuro, take them in!'});
      add(i,'reunion',{speaker:'X',art:'nest-106.webp',alt:'Kuro watches from the rail as firefighters help two survivors down the stairs.',text:'I can see through Kuro’s eyes. The firefighters have them both. Easy, buddy. Stay on that rail until they’re down.'},1);
      add(i,'reunion',{speaker:'Emmy',art:'nest-107.webp',alt:'Emmy checks the list as an EMT bandages a survivor and police secure the street.',text:'The EMT’s wrapping her arm. Police have the street closed off. That’s the last two names on my list, X. Everyone’s out.'},2);
      add(i,'reunion',{speaker:'X',art:'nest-108.webp',alt:'X and Kuro touch foreheads, joined by a violet spark.',text:'He rests his head against mine. Three little sparks. I answer with three of my own. I’m still here, Kuro.'},3);
      add(i,'ending',{speaker:'Found You',frame:'embrace',text:'Emmy holds X close as the tower burns behind them. “You brought everyone home,” she whispers. “I’m glad you came home, too.”'});
      add(i,'thanks',{speaker:'Thank you for playing',frame:'dawn',text:c.outro});
    }
  });
  campaignPages=pages;
  return pages;
}
function campaignPanel(chapter,beat,line=0){
  return boardPages().find(p=>p.chapter===(beat==='prologue'?undefined:chapter)&&p.beat===beat&&p.line===line);
}
function campaignMarkup(scene,controls,elapsed=''){
  const c=chapters[scene.chapter],beat=scene.beat;
  const entry=beat==='chapter-title';
  const tag=entry?scene.speaker+' · '+c.district:beat==='manifestation'?'The summoning':
    beat==='transition'||beat==='reunion'?c.title+' cleared'+elapsed:c?.title||'Prologue';
  const side=entry?'<p class="story-side">Target · '+c.boss.name+' · '+antagonistRoles[scene.chapter]+'</p>':
    ['ending','thanks'].includes(beat)?'':storySide(scene);
  const rescue=beat==='transition'&&scene.chapter===3?'<p class="rescue-unlock">Emmy is now playable. Select her on the city map or in the pause menu.</p>':'';
  return sceneArt(scene)+'<div class="story-copy"><p class="tag">'+tag+'</p><h2>'+
    speakerHeadMarkup(scene.speaker)+(entry?c.title:speakerLabel(scene.speaker))+'</h2><p>'+scene.text+'</p>'+
    side+rescue+controls+'</div>'+storySlideNumber(scene);
}
let boardIndex=0;
function storyBoard(index=boardIndex){
  const pages=boardPages();
  boardIndex=clamp(index,0,pages.length-1);
  const scene=pages[boardIndex],panel=$('panel');
  mode='menu';page='board';
  panel.className='story-panel board-panel';panel.style.backgroundImage='';
  panel.style.setProperty('--chapter-color',chapters[scene.chapter??0].color);
  const controls='<nav><button data-board="-1" '+(boardIndex===0?'disabled':'')+'>Previous</button><button class="primary" data-board="1" '+(boardIndex===pages.length-1?'disabled':'')+'>Next</button><button data-go="menu">Back to title</button></nav>';
  panel.innerHTML=campaignMarkup(scene,controls);
  drawDialoguePortraits(panel);
}
function speech(scene){
  const box=$('speech');
  if(run.story&&run.bubble>0){(run.story.pendingSpeech??=[]).push(scene);return;}

  const portraitOnly=!!storyboardArt[scene.id];
  const head=run.story&&!portraitOnly?sceneArt(scene):speakerHeadMarkup(scene.speaker);
  box.innerHTML=(head||'<span aria-hidden="true"></span>')+'<div>'+(run.tutorial?'':storySlideNumber(scene))+'<b>'+(run.story&&!portraitOnly?speakerHeadMarkup(scene.speaker):'')+speakerLabel(scene.speaker)+'</b><p>'+scene.text+'</p>'+(run.tutorial?'':storySide(scene))+'<small>Space / Enter / tap to skip</small></div>';
  drawDialoguePortraits(box);
  box.hidden=false;
  run.bubble=3;
  for(const code of [...keys])release(code,true);
}
