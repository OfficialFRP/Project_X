const emmyUltra=new Image();
const ultraCells=[[101,6,87,235],[327,6,88,232],[551,6,143,235],
  [83,257,96,240],[307,266,152,229],[541,285,141,190]];
function stormStance(r){
  if(r.thunderDive)return 5;
  if(r.skyStart!=null)return 3;
  if(r.skyPose>r.time)return 4;
  if(r.arcStart!=null)return 1;
  if(r.handPose>r.time)return 2;
  return 0;
}
function dressedStorm(r){
  const emmy=profile.avatar==='emmy'&&emmyAvailable();
  if(!emmy&&profile.skin<3)return false;
  const pose=stormStance(r);
  if(pose===0&&(r.attack||r.throwAnim||r.grapple||r.climbing||r.flagPose||r.crawling||r.slam)){
    drawPlayer(r);return true;
  }
  if(profile.skin>=3||!emmyUltra.naturalWidth||r.masked)return dressedPose(r,pose);
  ctx.save();
  ctx.translate(r.x,r.y+(pose?0:Math.sin(r.time*5)*3));
  ctx.scale(pose===4?r.castFace||r.face:r.face,1);
  ctx.shadowColor='#e3ccff';ctx.shadowBlur=7;
  art(emmyUltra,ultraCells,pose,[0,0,12,0,10,0][pose],0,[100,100,100,107,101,78][pose]);
  if(pose===1)silverArcs(11,-61,8+14*clamp((r.time-r.arcStart)/CHAIN_TIME,0,1),r.time,1);
  ctx.restore();return true;
}
// Centerline, head height, belt height and face position on 180-unit shop portraits.
const tailoring=[
  [100,42,92,18,27],[108,54,96,16,32],[105,48,91,10,34],[102,68,98,12,49],
  [104,60,108,13,44],[123,52,92,10,35],[94,37,85,12,23],[98,36,83,13,22],[102,37,87,11,23],
  [103,40,83,11,27],[106,46,84,9,30],[107,43,86,11,30],[104,44,84,10,30],
  [105,53,93,14,37],[111,40,84,11,27],[111,41,83,9,27],[105,40,83,10,27],[108,42,86,10,29]
];
// Jacket, sleeve, trousers, trim, footwear.
const fabrics={
  0:['#282334','#e4ddec','#39344f','#9891ac','#241f32'],
  3:['#dadfee','#e3e4f2','#c2c6dc','#60def6','#f4eafa'],
  4:['#33283d','#48364c','#272132','#b07a56','#2c2130'],
  5:['#86412d','#984124','#5e403a','#f7bb59','#673327'],
  6:['#ef80b3','#f389bd','#ec76ab','#ffeff6','#ffb5d2'],
  7:['#2a203c','#392d50','#261d35','#816599','#271e31'],
  8:['#26274c','#383669','#2b2850','#c39657','#29213d'],
  9:['#83173e','#892143','#361b3b','#ffcb7d','#45182b'],
  10:['#282035','#392947','#302539','#f4b446','#362331']
};
function dressedPose(r,storm=-1){
  const emmy=profile.avatar==='emmy'&&emmyAvailable(),s=profile.skin;
  if(!emmy&&s<3)return false;
  const [im,frames,j]=avatarSprite(s,emmy);
  if(!im?.naturalWidth)return false;
  const [ix,iy,iw,ih]=frames[j];
  const row=(emmy?9:0)+(s>=3?s-2:0);
  if(storm<0&&r.grapple){drawRopePlayer(r);return true}
  if(storm<0&&r.flagPose&&onMoon(r)&&contactArt.naturalWidth){
    const elapsed=r.time-r.flagPose.start;
    ctx.save();
    ctx.translate(r.x,r.y);
    ctx.scale(r.face,1);
    if(elapsed<.32)drawContact(row,2,92,33,0);
    else if(elapsed<.79)drawContact(row,3,70,33,0);
    else{
      drawLunarFlag({x:33,y:0});
      art(im,frames,j,0,0,84,0);
    }
    ctx.restore();
    return true;
  }
  if(!r.flagPose&&illustratedPose(r,storm,row))return true;
  const punch=costumeAction(s,emmy,0),kick=costumeAction(s,emmy,1);
  const sleeveY=[0,69,72,80,72,73,69,70,73,0,63,65,72,65,60,62,63,65][row];
  const kneeY=[0,99,100,106,101,98,103,99,100,0,85,85,92,83,85,85,87,88][row];
  const toe=[0,137,143,137,137,154,132,134,141,133,132,137,132,137,145,143,137,138][row];
  // Sample a horizontal piece of the costume's extended limb and place it
  // between two animated joints. Keep each cuff and glove on its own side.
  function cloth(source,a,b,right,length,center,depth,width,overlap){
    if(!source)return;
    const [sheet,rects,id]=source,[sx,sy,sw,sh]=rects[id],k=sh/180;
    ctx.save();ctx.translate(...a);
    ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
    ctx.drawImage(sheet,sx+sw-(right+length)*k,sy+(center-10-depth/2)*k,length*k,depth*k,
      -1,-width/2,Math.hypot(b[0]-a[0],b[1]-a[1])+overlap,width);
    ctx.restore();
  }
  const [cx,head,belt,eyeX,eyeY]=tailoring[(emmy?9:0)+(s>=3?s-2:0)];
  const [coat,sleeve,pants,trim,boot]=fabrics[s]||fabrics[0];
  const ink='#160f24',skin=emmy?'#efad90':'#b86a46',glove=s===3||s===6?boot:s===5?skin:'#342638';
  const t=r.time,ultra=storm>=0||silverActive(r);
  const flag=r.flagPose&&onMoon(r)?t-r.flagPose.start:-1;
  const rope=storm<0&&r.grapple, climb=storm<0&&!rope&&r.climbing;
  const atk=r.attack,cast=r.throwAnim,air=r.jumps>0;
  const low=r.crawling||atk?.low||cast?.low;
  const charging=r.crowBurst||r.gather,burst=r.crowBurstPose?.until>t;
  const moving=(r.depthWalk||Math.abs(r.vx)>15)&&!air&&!atk&&!cast;
  const fast=r.sprint===r.face&&Math.abs(r.vx)>=305;
  const phase=r.step*Math.PI/2, stride=Math.sin(phase),lift=Math.cos(phase);
  const flip=r.flip>0&&!cast&&!climb&&!rope&&storm<0;
  const face=storm===4?r.castFace:cast?.face||atk?.face||charging?.face||(burst&&r.crowBurstPose.face)||r.face;
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(face||r.face,1);
  if(charging)ctx.translate(0,-12);
  ctx.lineJoin='round';ctx.lineCap='round';ctx.imageSmoothingEnabled=false;
  if(r.inv>0&&!r.respawn&&Math.floor(clock*22)%2)ctx.globalAlpha*=.5;
  const stroke=(color,w,...a)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();for(const [x,y] of a)ctx.lineTo(x,y);ctx.stroke()};
  const shape=(fill,...a)=>{ctx.beginPath();for(const [x,y] of a)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=ink;ctx.stroke()};
  const dot=(x,y,size,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()};
  // Hip and shoulder centers; limbs use knee/ankle and elbow/wrist pairs.
  let x=0,y=-40,u=1,v=-58+Math.sin(t*4)*.55;
  let legs=[[12,-22,16,-4],[-7,-21,-15,-4]],arms=[[13,-42,20,-54],[-12,-42,4,-49]];
  let flagY=0;
  if(rope){
    const h=ropeGrip(r);
    ctx.translate((h.x-r.x)*r.face,h.y-r.y);ctx.rotate(h.angle*r.face);
    const swing=clamp(-r.vx*r.face/460,-1,1);
    ctx.rotate(-swing*.53);ctx.translate(0,78);
    x=-6;y=-35;u=-3;v=-55;
    legs=[[12,-30,1,-12],[-1,-17,-17,-8]];
    arms=[[6,-66,0,-78],[-10,-67,0,-76]];
    if(cast)arms[1]=[10,-44,cast.released?31:14,-51];
  }else if(climb){
    const a=Math.sin(r.step*Math.PI);
    y+=2*a;v+=2*a;u=0;
    legs=[[-13,-23+7*a,-9,-10+8*a],[13,-23-7*a,9,-10-8*a]];
    arms=[[-17,-60-10*a,-14,-72-13*a],[17,-60+10*a,14,-72+13*a]];
  }else if(flag>=0){
    const plant=clamp((flag-.28)/.28,0,1),bend=plant*clamp((1.1-flag)/.4,0,1);
    flagY=-24*(1-plant);y+=10*bend;u=6+8*bend;v+=13*bend;
    legs=[[17,-24,18,-4],[-6,-18,-19,-4]];
    arms=flag<.94?[[20,v+6,33,-42+flagY],[20,v+13,33,-29+flagY]]:[[14,-41,20,-36],[-10,-41,-6,-30]];
  }else if(storm>=0){
    const float=Math.sin(t*5)*3;
    y=-48+float;v=y-18;u=0;
    legs=[[15,y+11,6,y+30],[-2,y+21,-9,y+42]];
    arms=[[12,v+12,16,v+23],[-13,v+12,-18,v+22]];
    if(storm===1)arms=[[11,v+13,13,-61],[-6,v+10,9,-61]];
    if(storm===2)arms=[[20,-65,40,-66],[17,-60,38,-61]];
    if(storm===3)arms[0]=[7,-81,10,-103];
    if(storm===4){u=6;arms[0]=[21,-59,42,-52]}
    if(storm===5){y=-42;u=14;v=-50;legs=[[20,-32,4,-14],[-12,-26,-16,-11]];arms=[[-10,-60,-25,-46],[14,-26,14,-4]]}
  }else if(charging||flip||r.kneeHeld||r.knee>t||r.slam){
    if(flip)rotatePlayerPose(flipRotation(r));
    y=-31;u=7;v=-43;
    legs=[[18,-39,5,-18],[10,-30,-9,-14]];arms=[[20,-39,16,-29],[-3,-24,9,-23]];
    if(r.slam){y=-45;v=-60;legs=[[11,-24,12,-3],[-4,-24,-4,-3]];arms=[[9,-73,0,-89],[-9,-73,0,-89]]}
  }else if(low){
    const rise=r.crouchLift??(moving?1:0),a=moving?stride:0;
    y=-16-rise*6;u=9;v=y-11;
    legs=[[15+a*5,y-2,9+a*11,-4],[-6-a*7,-8,-14-a*10,-4]];
    arms=[[22,v+5,25,v+18],[-4,v+11,4,-5]];
  }else if((air&&!atk&&!cast)||burst){
    rotatePlayerPose(airLean(r));y=-36;v=-52;
    legs=[[20,-36,1,-17],[9,-29,-8,-13]];arms=[[20,-51,39,-50],[-19,-52,-37,-55]];
  }else if(moving){
    const reach=fast?23:17;
    y-=Math.abs(stride)*(fast?3:2);u=fast?12:5;v=y-(fast?15:18);
    for(let i=0;i<2;i++){
      const k=i?-1:1,a=k*stride,b=Math.max(0,k*lift);
      legs[i]=[4+a*10+b*9,y+19-b*(fast?14:6),a*reach-b*8,-4-b*(fast?17:8)];
      arms[i]=[u-a*14,v+14-Math.abs(a)*3,u+9-a*16,v+(fast?3:10)+a*7];
    }
  }
  const free=storm<0&&!burst&&!climb&&!rope&&!flip&&!charging&&flag<0&&!r.slam;
  const equipped=free&&!atk&&!cast&&!air&&!low&&!moving&&r.weapon>=0;
  const held=equipped?{weaponIndex:r.weapon,elapsed:0,weapon:{windup:.12,delay:.4}}:atk;
  const weapon=free&&(equipped||atk?.type==='weapon');
  if(free&&(held||cast)){
    const hit=held?.landed||cast?.released;
    if(atk?.type==='kick'){
      legs[0]=hit?[23,low?-18:-39,45,low?-15:-43]:[16,y-6,12,y+13];
      u=-5;arms[1]=[-18,v+12,-27,v+9];
    }else if(!weapon){
      const target=low?-22:-53;
      arms[1]=hit?[21,target,42,target]:[-12,v+15,10,v+6];
      u+=hit?6:0;
    }else{
      const {reach}=weaponStroke(held);
      arms[1]=[7+reach*10,v+12,13+19*reach,low?-24:-48];
    }
  }
  // Back layer: flexible tails, scarf and wings follow movement, not collision bounds.
  if(!ultra&&!moving&&!low&&!air&&!atk&&!cast&&!rope&&!climb&&!charging&&!burst&&flag<0&&storm<0&&!r.masked&&r.charge==null&&!r.slam&&!r.kneeHeld&&!(r.knee>t)&&!(r.weapon>=0)){
    art(im,frames,j,0,0,84+Math.sin(clock*3)*.9);
    ctx.restore();return true;
  }
  const trail=moving?9+5*stride:air?12:1;
  if(s===7){
    const flap=air&&r.jumps>1?Math.sin((t-(r.wingStart??0))*22):.4;
    for(const side of climb?[-1,1]:[-1]){
      for(let i=0;i<6;i++){
        const dx=side*(29+trail-i*3),dy=flap*21+i*5;
        shape(i%2?'#483b66':'#30284d',[u,v],[u+dx*.64,v-10+i*4],[u+dx,v+dy],[u+dx*.5,v+dy-3],[x,y]);
      }
    }
  }
  if([4,5,7,9,10].includes(s)){
    const end=Math.min(-7,y+(low?11:30));
    shape(coat,[u-7,v],[x+8,y],[x+1,end],[x-8,end-5],[x-15-trail,end],[x-24-trail,end-4],[x-10,y]);
    stroke(trim,1,[x-23-trail,end-5],[x-15-trail,end-1],[x-8,end-6]);
    if(s===10||s===9)dot(x-13-trail,end-6,1.7,trim);
  }
  if(s===8&&emmy)shape('#414785',[u,v],[u-21,v-3],[u-35-trail,v+6],[u-19,v+2],[u,v+6]);
  if(s===3)shape('#abaabe',[u-13,v-5],[u-4,v-6],[x-6,y],[x-14,y-2]);
  if(s===6){dot(x-10,y+2,5,ink);dot(x-10,y+2,4,'#fff1ef')}
  function segment(a,b,w,col){
    stroke(ink,w+2,a,b);stroke(col,w,a,b);
    stroke('#0004',w*.32,[a[0]-w*.27,a[1]],[b[0]-w*.27,b[1]]);
    stroke('#fff3',w*.17,[a[0]+w*.22,a[1]],[b[0]+w*.22,b[1]]);
  }
  function band(a,b,k,w,color){
    const dx=b[0]-a[0],dy=b[1]-a[1],scale=w/(Math.hypot(dx,dy)||1);
    const px=a[0]+dx*k,py=a[1]+dy*k;
    stroke(color,1.6,[px-dy*scale,py+dx*scale],[px+dy*scale,py-dx*scale]);
  }
  function leg(i){
    const [kx,ky,ax,ay]=legs[i],hip=[x+(i?-4:4),y],k=[kx,ky],ankle=[ax,ay];
    const w=emmy?8:10;
    segment(hip,k,w,pants);segment(k,ankle,w-1,s===10||s===9?boot:pants);
    if([0,3,8,10].includes(s)){dot(kx,ky,4.5,ink);dot(kx,ky,3.6,coat);stroke(trim,1,[kx,ky-2],[kx+2,ky-2])}
    if(s!==6&&s!==9&&s!==5){
      cloth(kick,hip,k,39,20,kneeY+4,19,w+1,2);
      cloth(kick,k,ankle,23,19,kneeY,18,w,1);
    }
    if(s===5){
      for(let k=-2;k<=2;k++)stroke(trim,1.3,[ax+k*1.6,ay-6],[ax+k*2.6,ay-2+Math.abs(k)%2]);
      band(hip,[kx,ky],.55,3,'#c34426');
    }
    if(s===6&&emmy)stroke('#ffe2f0',1.2,[hip[0]+2,y],k,ankle);
    band(k,ankle,.74,4,s===5||s===10||s===3?trim:ink);
    ctx.save();ctx.translate(ax,ay);
    if(atk?.type==='kick'&&!i&&atk.landed)ctx.rotate(-1.3);
    else if(rope||storm>=0||air)ctx.rotate(.52);
    shape(boot,[-4,-4],[3,-4],[5,-1],[9,0],[10,3],[-4,3]);
    stroke(s===8||s===0||s===3||s===6?'#eee4ee':ink,1.4,[-3,3],[9,3]);
    stroke(trim,1,[2,-2],[5,-1]);
    if(row===13){stroke('#fff',2,[0,0],[4,-2]);stroke('#ffdfec',2,[-3,3],[9,3])}else patch(toe-17,166,34,24,-6,-7,17,11);
    ctx.restore();
  }
  function arm(i){
    const [ex,ey,wx,wy]=arms[i],shoulder=[u+(i?-5:5),v],elbow=[ex,ey],hand=[wx,wy];
    segment(shoulder,elbow,emmy?6:8,s===0?coat:sleeve);
    segment(elbow,hand,emmy?5:7,s===8&&emmy?skin:sleeve);
    band(elbow,hand,.77,3.3,trim);
    dot(wx,wy,4.6,ink);dot(wx,wy,3.5,glove);stroke('#fff6',1,[wx-1,wy-2],[wx+1,wy-2]);
    if(punch&&!(s===6&&!emmy)){
      const wide=s===5?29:23;
      cloth(punch,shoulder,elbow,37,20,sleeveY+3,wide,emmy?8:10,2);
      cloth(punch,elbow,hand,0,41,sleeveY,wide,emmy?9:11,5);
    }
    if(s===6&&!emmy){dot(wx,wy,4,'#fff1ee');band(shoulder,elbow,.55,3,'#ffcadd')}
    if(!s){band(elbow,hand,.65,2,'#aaa4bf');stroke('#665677',1,[wx-1,wy-1],[wx+2,wy+1])}
    if((storm===4&&!i)||storm===2||cast?.released&&i){
      for(let n=-1;n<=1;n++)stroke(glove,1.6,[wx,wy+n],[wx+6,wy+n*2+(storm===4?2:0)]);
    }
    if(storm===3&&!i)stroke(glove,2.4,[wx,wy],[wx,wy-8]);
  }
  if(flag>=0)drawLunarFlag({x:33,y:flagY});
  if(!climb&&(!weapon||held.weaponIndex<2))arm(0);
  leg(1);leg(0);
  shape(coat,[u-9,v-4],[u+8,v-4],[x+9,y+3],[x-9,y+3]);
  // Source windows use the 200x200 preview coordinate system.
  function patch(l,top,w,h,dx,dy,dw,dh){
    const scale=ih/180;
    const sx=ix+iw/2+(l-100)*scale,sy=iy+(top-10)*scale;
    const left=Math.max(ix,sx),right=Math.min(ix+iw,sx+w*scale);
    if(right>left)ctx.drawImage(im,left,sy,right-left,h*scale,dx+(left-sx)*dw/(w*scale),dy,dw*(right-left)/(w*scale),dh);
  }
  if(!climb){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(u-x,y-v));
    patch(cx-16,head+10,32,belt-head,-8,-Math.hypot(u-x,y-v)-3,16,Math.hypot(u-x,y-v)+4);
    ctx.restore();
  }else stroke(trim,1,[u,v],[x,y]);
  stroke(ink,3,[x-8,y],[x+8,y]);stroke(trim,2,[x+2,y],[x+5,y]);
  if(s===10||s===4||s===9){
    for(let i=0;i<3;i++)dot(x+(u-x)*(i+1)/4,y+(v-y)*(i+1)/4,1,trim);
    stroke(trim,1,[x-9,y],[x-14-trail*.6,Math.min(-8,y+20)]);
  }
  if(s===9){shape('#f3e8db',[x-9,y],[x+2,y+4],[x-14,y+19]);dot(x-7,y+7,2,'#a51c42')}
  const size=s===6?.44:s===5&&!emmy?.42:s===3?.48:.54;
  const headY=v+3-head*size;
  ctx.save();ctx.translate(u,headY);
  if(s===6)ctx.rotate(.055*Math.sin(phase*2));
  if(ultra){ctx.shadowBlur=5;ctx.shadowColor='white';ctx.filter='brightness(1.24)'}
  if(climb){
    const cap=s===3?'#d6d9f2':s===6?'#ed82ac':s===7?coat:emmy?'#e3ae72':'#231928';
    dot(0,head*size-7,10,ink);dot(0,head*size-7,9,cap);
    
    if(s!==3&&punch){
      const [src,fr,id]=costumeAction(s,emmy,3),[a,b,w,h]=fr[id];
      const left=[0,0,66,56,42,64,74,74,65,0,0,62,59,48,72,65,71,61][row];
      const span=[0,0,66,74,95,68,48,49,67,0,0,58,56,84,46,47,46,58][row];
      const start=emmy?21:13;
      ctx.drawImage(src,a+w/2+(left-100)*h/180,b+(start-10)*h/180,span*h/180,(58-start)*h/180,
        -span*.235,head*size-(58-start)*.46,span*.47,(58-start)*.46);
      ctx.drawImage(src,a+w/2-21*h/180,b+48*h/180,36*h/180,40*h/180,-9,head*size-1,18,19);
    }
    if(!s&&emmy){
      for(let i=-7;i<=7;i+=3){
        const base=head*size-Math.abs(i)*.35;
        stroke(i%2?'#f9ce89':'#c18e6e',2.6,[i*.7,head*size-12],[i,base-3]);
        stroke('#597abd',2.6,[i,base-4],[i-2,base-1]);
      }
    }
    if(s===3){
      shape('#cad3e4',[-10,head*size+1],[9,head*size+1],[9,head*size+19],[-10,head*size+19]);
      stroke('#797797',6,[-5,head*size+8],[4,head*size+8]);
      dot(2,head*size+8,1.5,trim);
    }
    if(s===3)stroke(trim,2,[-7,head*size-6],[7,head*size-6]);
  }else{
    const span=s===3?31:s===7?34:58;
    patch(cx-span,10,span*2,head,-span*size,0,span*2*size,head*size);
    if(ultra&&([8,9].includes(s)||emmy&&(!s||s===7))){
      ctx.save();ctx.filter='grayscale(1) brightness(3.4)';
      patch(cx-span,10,span*2,eyeY-5,-span*size,-1,span*2*size,(eyeY-5)*size+1);
      ctx.restore();
    }
    if(r.masked){stroke(ink,6,[eyeX*size-6,eyeY*size+5],[eyeX*size+2,eyeY*size+4]);stroke('#655781',1,[eyeX*size-5,eyeY*size+4],[eyeX*size,eyeY*size+4])}
    if(ultra){ctx.filter='none';stroke('#fff',1.8,[eyeX*size-2,eyeY*size],[eyeX*size+1,eyeY*size])}
  }
  ctx.restore();
  if(climb)arm(0);
  if(!weapon||held.weaponIndex<2)arm(1);
  if(weapon)drawWeaponStroke(held,sleeve,glove,(i,elbow,hx,hy)=>{
    arms[i]=[...elbow,hx,hy];arm(i);
  });
  if(cast&&!cast.released)box(arms[1][2],arms[1][3]-6,6,9,'#f7e8ff',null);
  if(storm===1)silverArcs(12,-61,8+14*clamp((t-r.arcStart)/CHAIN_TIME,0,1),t,1);
  if(r.charge!=null&&flag<0){
    ctx.strokeStyle=decks[profile.deck].color;ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(20,-46,10,0,clamp((t-r.charge)/CHARGE_TIME,0,1)*Math.PI*2);ctx.stroke();
  }
  ctx.restore();return true;
}

const poseWindows=[null,[[26,3,108,154,0.454,0.702,0.19],[204,3,72,154,0.473,0.859,0.17],[345,3,109,154,0.496,0.751,0.2],[524,3,71,154,0.472,0.857,0.19],[3,174,154,143,0.453,0.781,0.18],[189,163,101,154,0.384,0.899,0.18],[323,170,154,147,0.487,0.838,0.18],[507,163,106,154,0.357,0.857,0.18],[9,323,142,154,0.5,0.907,0.27],[163,326,154,151,0.5,0.902,0.27],[323,332,154,145,0.519,0.683,0.19],[522,323,76,154,0.118,0.57,0.28],[14,483,131,154,0.336,0.579,0.19],[166,483,148,154,0.243,0.891,0.19],[360,483,79,154,0.5,0.846,0.18],[484,483,152,154,0.375,0.637,0.19]],[[23,3,113,154,0.456,0.733,0.19],[192,3,95,154,0.511,0.84,0.17],[339,3,121,154,0.471,0.701,0.2],[519,3,81,154,0.439,0.788,0.19],[3,173,154,144,0.507,0.852,0.18],[170,163,140,154,0.449,0.892,0.18],[323,188,154,129,0.478,0.83,0.18],[495,163,129,154,0.46,0.882,0.18],[3,340,154,137,0.5,0.899,0.27],[163,345,154,132,0.5,0.875,0.27],[323,339,154,138,0.429,0.704,0.19],[521,323,78,154,0.205,0.57,0.28],[8,483,144,154,0.403,0.624,0.19],[171,483,137,154,0.263,0.408,0.19],[360,483,80,154,0.5,0.873,0.18],[488,483,144,154,0.361,0.902,0.19]],[[25,3,109,154,0.454,0.714,0.24],[200,3,80,154,0.425,0.836,0.22],[349,3,102,154,0.471,0.714,0.25],[520,3,79,154,0.418,0.783,0.24],[3,179,154,138,0.507,0.808,0.23],[187,163,106,154,0.413,0.866,0.23],[323,173,154,144,0.49,0.787,0.23],[505,163,109,154,0.416,0.879,0.23],[5,323,150,154,0.5,0.886,0.32],[163,339,154,138,0.5,0.847,0.32],[323,323,154,154,0.481,0.726,0.24],[523,323,73,154,0.219,0.57,0.33],[14,483,132,154,0.348,0.628,0.24],[175,483,129,154,0.295,0.479,0.24],[361,483,78,154,0.5,0.793,0.23],[493,483,134,154,0.448,0.663,0.24]],[[28,3,104,154,0.38,0.806,0.24],[191,3,97,154,0.402,0.875,0.22],[348,3,104,154,0.399,0.72,0.25],[509,3,102,154,0.392,0.714,0.24],[3,177,154,140,0.414,0.847,0.23],[183,163,114,154,0.297,0.902,0.23],[323,176,154,141,0.396,0.827,0.23],[505,163,109,154,0.264,0.888,0.23],[3,327,154,150,0.5,0.909,0.32],[163,330,154,147,0.5,0.916,0.32],[323,332,154,145,0.448,0.781,0.24],[506,323,108,154,0.352,0.57,0.33],[17,483,125,154,0.312,0.591,0.24],[166,483,147,154,0.34,0.475,0.24],[351,483,98,154,0.5,0.825,0.23],[490,483,140,154,0.421,0.627,0.24]],[[11,3,138,154,0.46,0.738,0.19],[185,3,110,154,0.532,0.88,0.17],[331,3,138,154,0.46,0.731,0.2],[504,3,111,154,0.554,0.872,0.19],[3,179,154,138,0.432,0.834,0.18],[163,163,154,154,0.45,0.908,0.18],[323,180,154,137,0.456,0.867,0.18],[487,163,146,154,0.42,0.896,0.18],[3,370,154,107,0.5,0.914,0.27],[163,363,154,114,0.5,0.86,0.27],[323,351,154,126,0.416,0.779,0.19],[504,323,111,154,0.369,0.57,0.28],[3,486,154,151,0.344,0.623,0.19],[163,483,153,154,0.314,0.47,0.19],[347,483,106,154,0.5,0.81,0.18],[483,489,154,148,0.325,0.65,0.19]],[[26,3,107,154,0.393,0.55,0.19],[212,3,55,154,0.255,0.579,0.17],[345,3,109,154,0.381,0.531,0.2],[532,3,56,154,0.358,0.676,0.19],[3,174,154,143,0.397,0.677,0.18],[197,163,85,154,0.21,0.728,0.18],[323,171,154,146,0.407,0.709,0.18],[513,163,93,154,0.305,0.783,0.18],[17,323,125,154,0.5,0.799,0.27],[163,346,154,131,0.5,0.784,0.27],[323,339,154,138,0.506,0.614,0.19],[525,323,70,154,0.171,0.57,0.28],[17,483,125,154,0.408,0.719,0.19],[169,483,141,154,0.27,0.318,0.19],[365,483,69,154,0.5,0.824,0.18],[499,483,122,154,0.418,0.917,0.19]],[[24,3,112,154,0.424,0.588,0.19],[204,3,72,154,0.473,0.72,0.17],[341,3,118,154,0.441,0.592,0.2],[529,3,61,154,0.509,0.784,0.19],[3,172,154,145,0.385,0.716,0.18],[188,163,104,154,0.455,0.893,0.18],[323,185,154,132,0.432,0.738,0.18],[499,163,121,154,0.416,0.809,0.18],[3,328,154,149,0.5,0.922,0.27],[163,347,154,130,0.5,0.784,0.27],[323,339,154,138,0.448,0.652,0.19],[522,323,76,154,0.237,0.57,0.28],[14,483,131,154,0.397,0.518,0.19],[172,483,135,154,0.304,0.932,0.19],[365,483,70,154,0.5,0.855,0.18],[493,483,133,154,0.398,0.916,0.19]],[[16,3,127,154,0.477,0.613,0.19],[196,3,87,154,0.627,0.849,0.17],[342,3,115,154,0.535,0.677,0.2],[521,3,78,154,0.629,0.857,0.19],[3,174,154,143,0.404,0.716,0.18],[173,163,134,154,0.454,0.85,0.18],[323,192,154,125,0.459,0.753,0.18],[499,163,121,154,0.47,0.883,0.18],[3,350,154,127,0.5,0.831,0.27],[163,340,154,137,0.5,0.776,0.27],[323,359,154,118,0.396,0.651,0.19],[514,323,92,154,0.283,0.57,0.28],[12,483,136,154,0.375,0.565,0.19],[175,483,129,154,0.31,0.906,0.19],[360,483,79,154,0.5,0.859,0.18],[485,483,149,154,0.362,0.925,0.19]],[[25,3,110,154,0.396,0.562,0.19],[217,3,46,154,0.316,0.714,0.17],[352,3,95,154,0.448,0.619,0.2],[535,3,50,154,0.371,0.737,0.19],[10,163,140,154,0.445,0.742,0.18],[202,163,76,154,0.294,0.827,0.18],[323,169,154,148,0.457,0.728,0.18],[515,163,89,154,0.251,0.762,0.18],[4,323,151,154,0.5,0.88,0.27],[163,346,154,131,0.5,0.823,0.27],[323,326,154,151,0.513,0.74,0.19],[529,323,62,154,0.113,0.57,0.28],[17,483,125,154,0.4,0.543,0.19],[173,483,133,154,0.195,0.909,0.19],[369,483,61,154,0.5,0.801,0.18],[492,483,136,154,0.368,0.918,0.19]],[[25,3,110,154,0.441,0.653,0.19],[210,3,60,154,0.409,0.847,0.17],[349,3,102,154,0.461,0.685,0.2],[530,3,59,154,0.407,0.794,0.19],[3,176,154,141,0.455,0.743,0.18],[190,163,99,154,0.337,0.827,0.18],[324,163,151,154,0.436,0.747,0.18],[504,163,111,154,0.381,0.809,0.18],[12,323,135,154,0.5,0.858,0.27],[163,326,154,151,0.5,0.772,0.27],[323,324,154,153,0.481,0.72,0.19],[521,323,77,154,0.143,0.57,0.28],[14,483,132,154,0.409,0.597,0.19],[169,483,141,154,0.27,0.339,0.19],[367,483,66,154,0.5,0.831,0.18],[495,483,129,154,0.395,0.797,0.19]],[[24,3,112,154,0.429,0.579,0.19],[201,3,77,154,0.507,0.738,0.17],[341,3,118,154,0.449,0.592,0.2],[525,3,70,154,0.45,0.683,0.19],[3,171,154,146,0.423,0.735,0.18],[181,163,118,154,0.486,0.863,0.18],[323,168,154,149,0.459,0.799,0.18],[505,163,110,154,0.38,0.808,0.18],[3,351,154,126,0.5,0.844,0.27],[163,362,154,115,0.5,0.801,0.27],[323,338,154,139,0.409,0.905,0.19],[521,323,78,154,0.256,0.57,0.28],[16,483,127,154,0.433,0.526,0.19],[170,483,140,154,0.307,0.313,0.19],[367,483,66,154,0.5,0.831,0.18],[492,483,135,154,0.407,0.925,0.19]],[[28,3,104,154,0.395,0.566,0.24],[204,3,72,154,0.382,0.623,0.22],[345,3,109,154,0.386,0.54,0.25],[523,3,73,154,0.363,0.601,0.24],[3,169,154,148,0.47,0.715,0.23],[183,163,114,154,0.433,0.779,0.23],[326,163,147,154,0.492,0.754,0.23],[505,163,110,154,0.385,0.771,0.23],[3,340,154,137,0.5,0.841,0.32],[163,353,154,124,0.5,0.831,0.32],[323,324,154,153,0.532,0.662,0.24],[520,323,80,154,0.25,0.57,0.33],[17,483,125,154,0.424,0.871,0.24],[169,483,141,154,0.255,0.921,0.24],[361,483,78,154,0.5,0.742,0.23],[495,483,130,154,0.415,0.914,0.24]],[[31,3,97,154,0.346,0.648,0.24],[204,3,71,154,0.409,0.843,0.22],[348,3,103,154,0.36,0.639,0.25],[524,3,71,154,0.402,0.829,0.24],[3,165,154,152,0.459,0.798,0.23],[189,163,102,154,0.366,0.881,0.23],[323,172,154,145,0.486,0.826,0.23],[501,163,117,154,0.422,0.862,0.23],[19,323,122,154,0.5,0.884,0.32],[163,339,154,138,0.5,0.847,0.32],[324,323,151,154,0.49,0.694,0.24],[520,323,79,154,0.392,0.57,0.33],[20,483,120,154,0.392,0.799,0.24],[167,483,146,154,0.329,0.91,0.24],[367,483,66,154,0.5,0.801,0.23],[500,483,119,154,0.454,0.906,0.24]],[[14,3,132,154,0.508,0.658,0.19],[199,3,82,154,0.598,0.852,0.17],[338,3,123,154,0.472,0.617,0.2],[516,3,87,154,0.627,0.837,0.19],[3,177,154,140,0.391,0.769,0.18],[168,163,144,154,0.481,0.895,0.18],[323,190,154,127,0.405,0.727,0.18],[497,163,125,154,0.419,0.855,0.18],[3,362,154,115,0.5,0.821,0.27],[163,356,154,121,0.5,0.884,0.27],[323,339,154,138,0.442,0.711,0.19],[507,323,106,154,0.387,0.57,0.28],[7,483,146,154,0.356,0.855,0.19],[167,483,145,154,0.345,0.882,0.19],[358,483,84,154,0.5,0.796,0.18],[484,483,152,154,0.349,0.927,0.19]],[[21,3,117,154,0.355,0.64,0.19],[196,3,87,154,0.472,0.849,0.17],[342,3,116,154,0.349,0.637,0.2],[515,3,89,154,0.467,0.83,0.19],[3,185,154,132,0.335,0.738,0.18],[180,163,120,154,0.298,0.84,0.18],[323,187,154,130,0.314,0.719,0.18],[506,163,108,154,0.29,0.869,0.18],[3,342,154,135,0.5,0.887,0.27],[163,370,154,107,0.5,0.803,0.27],[323,333,154,144,0.539,0.69,0.19],[508,323,103,154,0.417,0.57,0.28],[9,483,142,154,0.451,0.534,0.19],[163,490,154,147,0.351,0.91,0.19],[362,483,75,154,0.5,0.798,0.18],[491,483,137,154,0.453,0.867,0.19]],[[24,3,112,154,0.442,0.597,0.19],[205,3,70,154,0.536,0.798,0.17],[343,3,114,154,0.421,0.569,0.2],[525,3,70,154,0.465,0.712,0.19],[3,180,154,137,0.459,0.718,0.18],[178,163,124,154,0.458,0.821,0.18],[323,175,154,142,0.476,0.736,0.18],[514,163,92,154,0.4,0.846,0.18],[3,358,154,119,0.5,0.839,0.27],[163,359,154,118,0.5,0.807,0.27],[323,331,154,146,0.429,0.657,0.19],[519,323,81,154,0.296,0.57,0.28],[13,483,134,154,0.425,0.551,0.19],[174,483,132,154,0.311,0.885,0.19],[364,483,72,154,0.5,0.803,0.18],[502,483,116,154,0.405,0.912,0.19]],[[26,3,108,154,0.445,0.6,0.19],[205,3,69,154,0.471,0.722,0.17],[345,3,109,154,0.436,0.586,0.2],[528,3,64,154,0.438,0.701,0.19],[3,177,154,140,0.479,0.743,0.18],[185,163,109,154,0.471,0.852,0.18],[323,177,154,140,0.514,0.769,0.18],[509,163,102,154,0.439,0.842,0.18],[3,332,154,145,0.5,0.845,0.27],[163,343,154,134,0.5,0.809,0.27],[323,323,154,154,0.474,0.687,0.19],[521,323,78,154,0.231,0.57,0.28],[12,483,136,154,0.419,0.58,0.19],[173,483,134,154,0.284,0.327,0.19],[366,483,68,154,0.5,0.806,0.18],[495,483,129,154,0.388,0.906,0.19]]];
// Atlas order matches the shop. Sprite body and hand anchors are measured
// at export so a long coat, wing, or extended arm never sets the pivot.
const gaitImages=poseWindows.map(()=>new Image());
const contactArt=new Image();
// Shop order. Columns are hang, reach, carry and plant.
// Final coordinate is the hand or shaft offset in units of frame height.
const contactFrames=[[[6,6,87.4719,180,0.3152],[198,6,159.2839,180,0.8248],[390,6,127.5377,180,0.4899],[582,6,180,175.7015,0.7584]],[[6,198,116,180,0.4268],[198,198,165,180,0.8589],[390,198,141.5578,180,0.5653],[582,198,180,168.6533,0.7982]],[[6,390,106.5922,180,0.4166],[198,390,163.9695,180,0.8509],[390,390,137.0352,180,0.5377],[582,390,180,172.1053,0.7737]],[[6,582,124.5763,180,0.4938],[198,582,158.0153,180,0.8143],[390,582,149.2462,180,0.608],[582,582,180,171.6035,0.7798]],[[6,774,126.7669,180,0.6137],[198,774,146.9118,180,0.7665],[390,774,151.8224,180,0.6519],[582,774,180,160.3279,0.8742]],[[6,966,83.1522,180,0.3488],[198,966,142.8501,180,0.7456],[390,966,114.3925,180,0.4463],[582,966,180,176.2162,0.773]],[[6,1158,97.7005,180,0.433],[198,1158,137.3333,180,0.7129],[390,1158,114.8131,180,0.4463],[582,1158,180,174.6429,0.773]],[[6,1350,116.3298,180,0.5032],[198,1350,137.6471,180,0.7155],[390,1350,127.0093,180,0.5117],[582,1350,180,171.5789,0.7914]],[[6,1542,72.931,180,0.207],[198,1542,133.5338,180,0.6885],[390,1542,130.3302,180,0.5071],[582,1542,164.4828,180,0.6523]],[[6,1734,79.8305,180,0.2484],[198,1734,145.736,180,0.7524],[390,1734,126.8852,180,0.5035],[582,1734,173.7931,180,0.7069]],[[6,1926,90.9524,180,0.2979],[198,1926,129.5285,180,0.666],[390,1926,132.7869,180,0.5386],[582,1926,180,175.4749,0.7536]],[[6,2118,95.625,180,0.3737],[198,2118,135.2261,180,0.6946],[390,2118,131.5222,180,0.5222],[582,2118,174.8424,180,0.6963]],[[6,2310,98.7744,180,0.3764],[198,2310,136.087,180,0.7046],[390,2310,123.0657,180,0.4915],[582,2310,175.0909,180,0.7273]],[[6,2502,103.6228,180,0.431],[198,2502,141.8978,180,0.7349],[390,2502,143.4719,180,0.6039],[582,2502,180,159.7319,0.8822]],[[6,2694,131.831,180,0.5569],[198,2694,139.9511,180,0.7248],[390,2694,135.3285,180,0.5547],[582,2694,174.5289,180,0.7234]],[[6,2886,106.4063,180,0.4008],[198,2886,135.2195,180,0.6994],[390,2886,128.7591,180,0.5207],[582,2886,180,177.2973,0.7744]],[[6,3078,99.878,180,0.3975],[198,3078,143.76,180,0.7512],[390,3078,122.5424,180,0.5099],[582,3078,180,172.5673,0.8146]]];
function drawContact(row,column,size,x,y){
  const [sx,sy,w,h,anchor]=contactFrames[row-1][column];
  ctx.drawImage(contactArt,sx,sy,w,h,x-anchor*size,y-(column<2?size*.05:size),w*size/h,size);
}
const poseLoads=()=>[()=>preload(contactArt,'contacts.webp'),...gaitImages.slice(1).map((im,i)=>()=>preload(im,'motion-'+(i+1)+'.webp'))];
function illustratedPose(r,storm,row){
  const sheet=gaitImages[row];
  if(!sheet?.naturalWidth)return false;
  const t=r.time,attack=r.attack,cast=r.throwAnim;
  const low=r.crawling||attack?.low||cast?.low;
  const air=r.jumps>0, rope=r.grapple;
  const charging=r.crowBurst||r.gather,burst=r.crowBurstPose?.until>t;
  const flip=r.flip>0&&!cast&&!r.climbing&&!rope&&storm<0;
  const walking=(r.depthWalk||Math.abs(r.vx)>15)&&!air;
  const planting=r.flagPose&&onMoon(r)?t-r.flagPose.start:-1;
  const step=r.step||0,cycle=Math.floor(step)%4,phase=step*Math.PI/2;
  // Precision contact poses still use the articulated outfit renderer.
  if(storm===3||storm===5||r.slam||attack?.type==='weapon'||low&&(attack||cast)||rope&&cast)return false;
  let i=0,h=84,y=0,x=0,angle=0;
  if(storm>=0){
    i=storm===2||storm===4?15:10;
    h=i===10?73:84;y=-10+Math.sin(t*5)*2;
    if(storm===4)angle=.31;
    if(storm===1||storm===0)return false;
  }else if(charging||r.kneeHeld||r.knee>t){
    i=8;h=55;y=charging?-14:0;angle=charging?.1:0;
  }else if(burst){i=10;h=75}
  else if(r.climbing){i=14;h=91;y=Math.sin(step*Math.PI)*1.8}
  else if(flip){i=8;h=61;y=-8}
  else if(attack||cast){
    const hit=attack?.landed||cast?.released;
    i=hit?(cast?15:attack.type==='kick'?13:12):3;
    x=hit?5:0;
    if(!hit)angle=-.055;
  }else if(low){
    const rise=r.crouchLift??(walking?1:0);
    i=walking&&rise>.12&&cycle%2?9:8;
    h=47+rise*(8+2*Math.abs(Math.sin(phase)));
  }else if(air){i=10;h=76;angle=airLean(r)}
  else if(walking){
    const sprint=r.sprint===r.face&&Math.abs(r.vx)>=305;
    const gait=playerGait(r);
    i=(sprint?4:0)+gait.frame;
    h=sprint?(gait.frame%2?79:73):84;
    y=sprint?(gait.frame%2?0:-4):gait.bob;
  }else return false;
  const [sx,sy,w,height,pivot,fx,fy]=poseWindows[row][i],width=w*h/height;
  const face=(storm===4?r.castFace:null)||cast?.face||attack?.face||charging?.face||(burst&&r.crowBurstPose.face)||r.face;
  ctx.save();
  {
    ctx.translate(r.x,r.y);ctx.scale(r.climbing&&storm<0?(Math.floor(step)%2?-1:1):face,1);
  }
  if(r.inv>0&&!r.respawn&&Math.floor(clock*22)%2)ctx.globalAlpha*=.5;
  if(flip)rotatePlayerPose(flipRotation(r));
  else if(angle)rotatePlayerPose(angle);
  const left=x-width*pivot,top=y-h;
  ctx.imageSmoothingEnabled=true;
  const ultra=storm>=0||silverActive(r);
  if(ultra){ctx.shadowColor='#ebdfff';ctx.shadowBlur=6;ctx.filter='brightness(1.22)'}
  ctx.drawImage(sheet,sx,sy,w,height,left,top,width,h);
  const ex=left+width*fx,ey=top+h*fy;
  if(i!==14){
    if(r.masked){
      ctx.lineCap='round';
      line('#211b30',5,[ex-5,ey+4],[ex+1,ey+4]);
      line('#544b6c',1,[ex-4,ey+3],[ex+1,ey+3]);
    }
    if(ultra)line('#fff',1.8,[ex-1,ey],[ex+2,ey]);
  }
  if(cast&&!cast.released)box(14,-50,6,9,'#f7e8ff',null);
  if(r.charge!=null&&planting<0){
    ctx.strokeStyle=decks[profile.deck].color;ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(20,-46,10,0,clamp((t-r.charge)/CHARGE_TIME,0,1)*Math.PI*2);ctx.stroke();
  }
  ctx.restore();return true;
}
