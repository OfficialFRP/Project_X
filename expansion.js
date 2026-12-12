const laterChapters=[
 {title:'Last Train',district:'Abandoned rail terminal',color:'#a89ac6',activity:'Covert transit and disappearances',enemy:'Switchyard Runner',mini:'Conductor Vale',boss:'Director Sable',
 intro:'The building burns behind X and Emmy. She has a copy of the syndicate’s records, including a cancelled train that ran every night for years.',
 scenes:[['Emmy','The people they moved are still listed as passengers. We can find where the train went.'],['X','I used to cut across those tracks. There’s a bricked-up platform under the terminal.']],
 arrival:['My orders were to move people without questions. The signatures you’re looking for are in the city archive.'],
 outro:'Emmy copies the passenger list and takes it to the survivors. X follows the official stamp to the archive.'},
 {title:'The Unwritten',district:'Municipal archive',color:'#efc27b',activity:'Erased records and illegal experiments',enemy:'Ledger Bailiff',mini:'Warden Knox',boss:'Archivist Marr',
 intro:'The archive contains two versions of the city’s records. One copy lists X as a missing child. The other calls him a successful trial.',
 scenes:[['X','They put a number where my name should be. That’s why the falls and the broken bones never caught up with me.'],['Emmy','They altered what your body can do. What you chose to do with it was yours.']],
 arrival:['You were meant to come back when the project was ready. Nobody expected you to come back with evidence.'],
 outro:'A maintenance drawing places the next installation under the old pump district.'},
 {title:'Below the Waterline',district:'Flooded pumping station',color:'#7fddbd',activity:'The first occult breach',enemy:'Pump Sentinel',mini:'Diver Harker',boss:'Engineer Cairn',demon:'The Drowned Voice',
 intro:'The pumps have been diverting water from the oldest part of the city. Cairn is using the empty chambers for something beyond the original experiments.',
 scenes:[['Emmy','There are names carved into the wall from before the syndicate existed. They treated people as offerings.'],['X','Then we get whoever’s still down here out before we touch the machinery.']],
 arrival:['The work never ended. You were the only subject who could withstand what came through.'],
 outro:'A recovered recording names the basilica as the next meeting place. Emmy sends the extraction route to the rescue teams.'},
 {title:'Hollow Bells',district:'Abandoned basilica',color:'#d79df1',activity:'The Inner Choir',enemy:'Choir Herald',mini:'The Raven Acolyte',boss:'Prelate Vesper',demon:'The Bellwing',
 intro:'Behind the basilica is a route used to transport captives. Inside, the Inner Choir waits for a signal from the biomedical tower.',
 scenes:[['Emmy','I found the earlier experiments. They were trying to make someone who could survive contact with these things.'],['X','They aren’t getting another subject. Bring the rescue team around the north side.']],
 arrival:['The syndicate served the Choir long before you knew its name. I can still open the way.'],
 outro:'The basilica falls quiet. In the surviving files, one address links the occult leader to X’s childhood records.'},
 {title:'The Last Door',district:'Biomedical tower',color:'#ff939c',activity:'The origin of Project X',enemy:'Redline Enforcer',mini:'The Ash Guardian',boss:'Dr. Oren',demon:'The Red Sovereign',
 intro:'Emmy waits at the tower service exit with the evacuation crews. X enters the complex where the experiments began.',
 scenes:[['Dr. Oren','I signed the papers that erased your name. I know exactly what you can carry across that threshold.'],['X','My name is X. You don’t get to decide what that means.']],
 arrival:['I thought I’d need you to open it. The Choir will have my life instead.'],
 outro:'At dawn, the last evacuees reach the street. Emmy takes X’s hand, and they walk away from the tower together.'}
];
for(const [i,c] of laterChapters.entries()){
  const theme=c.color;
  c.miniKind={name:c.mini,hp:545+i*72,hit:28+i*4,ranged:22+i*2,speed:122+i*6,reach:77,height:135,color:theme,weakness:i%4,newSprite:i,windup:.37,strikeTime:.23,recovery:.43,lunge:252+i*10,desc:'A gatekeeper in '+c.district+'.'};
  c.enemy={name:c.enemy,hp:129+i*15,hit:21+i*3,speed:114+i*7,reach:48,color:theme,weakness:(i+1)%4,gun:i%2===1,newSprite:i,desc:'An enforcer in '+c.district+'.'};
  c.boss={name:c.boss,hp:920+i*115,hit:38+i*4,ranged:25+i*2,area:39+i*4,speed:135+i*8,reach:86,height:152,color:theme,weakness:(i+2)%4,mainSprite:i+4,newMain:true,windup:.39,strikeTime:.22,recovery:.48,lunge:260+i*12,desc:'Directs the syndicate’s work in '+c.district+'.'};
  c.demonKind=c.demon?{...c.boss,name:c.demon,hp:1180+i*130,hit:51+i*3,area:53+i*4,weakness:(i+3)%4,demon:true,height:169,desc:'The entity summoned after '+c.boss.name+' sacrifices himself.'}:null;
  c.dialogue=c.scenes;
}
const expansionCashAchievements=[
 ['train','Last Train Home','Clear Last Train'],['files','The Lost Record','Clear The Unwritten'],['water','Below the Surface','Clear Below the Waterline'],['bells','No More Bells','Clear Hollow Bells'],['door','Close the Last Door','Clear The Last Door'],
 ['sprint','Fast Footwork','Sprint'],['burst','Quick Draw','Throw a charged card'],['rooftop2','Above the Signs','Reach an upper roof'],['chain','Heavy Machinery','Defeat a foe with the chainsaw'],['kick','High Step','Defeat a foe with a kick'],
 ['fiftycash','Pocket Change','Carry $50 during a run'],['hoard','Payday','Carry $200 during a run'],['climber','Fire Escape','Climb a ladder'],['noair','Skyline Motion','Use four jumps before landing'],['specials','Elemental Kit','Switch between three decks in one run'],
 ['rescue','A Witness Gets Out','Reach the end of Neon Veil'],['protocol','Trial Subject','See the archive revelations'],['vessel','Break the Vessel','Defeat a human occult boss who summons a demon'],['demon','Demon Breaker','Defeat a summoned demon'],['threeDemons','Three Doors Closed','Clear all three summoning chapters'],
 ['century','City Sweep','Defeat 100 enemies in one run'],['tenboss','Night Shift','Defeat 10 bosses in one run'],['hooker','Skyline Route','Grapple five times in one run'],['survive','Still Standing','Respawn during a run'],['fiftycores','Data Vault','Collect 50 story fragments across runs']
].map(([id,name,detail])=>({id,name,detail}));
const finalIconArt=new Image(),expansionArt=new Image(),directionArt=new Image(),portraitArt=new Image(),actionArt=new Image(),newComicArt=new Image(),miniWalkArt=new Image();
const additionsLoads=()=>[()=>preload(expansionArt,expansionAsset),()=>preload(directionArt,directionAsset),()=>preload(portraitArt,portraitAsset),()=>preload(actionArt,actionAsset),()=>preload(newComicArt,newComicAsset),()=>preload(miniWalkArt,miniWalkAsset),()=>preload(finalIconArt,finalIconAsset)];
const campaignAwards=['glass','iron','neon','ledger','train','files','water','bells','door'];
function chapterMini(c){return c.miniKind||bosses[c.mini];}
function campaignScene(speaker,text,index){return {speaker,text,expansion:true,panel:index};}
const openingLore=[
 campaignScene('X','Back then, I thought getting away with it meant no one got hurt. I still remember every window I climbed through.',0),
 campaignScene('Emmy','You don’t owe me a better version of yourself. You owe the people you hurt an honest effort to make it right.',1),
 campaignScene('X','I left the keepsake where the family would find it. That was the first job I finished without taking anything.',2)
];
function transitionScene(index){
  const c=chapters[index];
  return campaignScene(index===3?'Emmy':'X',index===3?'Null’s records include a train that officially stopped running years ago. The rescue list is still incomplete.':c.outro,Math.min(11,3+index));
}
function laterPortraitIndex(name){
  const shared=['X','Emmy','Primary crow','Recruited crow','Gangster','Armed bully','Pickpocket','Alley lookout','Feral pit bull','Knife Stalker','Crossbow Watcher','Lab Courier','Harbor Sentry','Veil Fixer','Ledger Drone','Rime','Kiln','Relay','Bastion','Vex','Calder','Seraph','Null'];
  const direct=shared.indexOf(name);
  if(direct>=0)return direct;
  const group=laterChapters.findIndex(c=>[c.enemy.name,c.mini,c.boss.name,c.demon].includes(name));
  if(group<0)return -1;
  const c=laterChapters[group];
  return c.enemy.name===name?23+group:c.mini===name?28+group:33+Math.min(group,2);
}
const chapterBossLines=[
  ['You used to pick these locks. Why start caring who’s behind them?','Emmy kept a duplicate of the manifest. You’re already too late.'],
  ['The manifests say cargo. They’ve said cargo for years.','You’re looking for her in the wrong building. The stage crew signed the transfer.'],
  ['The woman with blue hair memorized every service exit. I should have seen it coming.','She never asked me to bargain. She wanted the others to get out first.'],
  ['Bastion was told to keep the server room locked. Then the woman opened it from inside.','The money trail is public now. You still don’t know where the train went.'],
  ['She’s reading the passenger names over the radio. I recognize every one.','The archive erased every arrival. The station logs are the only copies.'],
  ['You were a child when they brought you in. I was there when they took your name off the register.','I kept the original file. Oren thought I’d burned it.'],
  ['The missing people were taken through these pipes. The pump logs show where each crew went.','Listen to the water, X. It has been asking for you by name.'],
  ['I’ve seen the Choir mark its own members for sacrifice. You won’t find any loyalty here.','Oren built his lab on the first doorway. Tonight he intends to reopen it.'],
  ['They told me you could feel the pressure change near a doorway. Did you think everyone could?','You spent years trying to see what you were made for. I can show you.']
];
function bossDialogue(index,mini){
  const c=chapters[index];
  const speaker=mini?chapterMini(c).name:c.boss.name;
  const text=chapterBossLines[index][mini?0:1];
  return index<4?{speaker,text,panel:index,original:true}:campaignScene(speaker,text,Math.min(10,index+2));
}
function summoningScene(index){
  const c=chapters[index];
  return campaignScene(c.boss.name,c.arrival[0]+' I offer my life to bring '+c.demon+' through.',[7,9,10][index-6]);
}
