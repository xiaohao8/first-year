// Physics runs in stage pixels, independent of screen size and refresh rate.
const DarkroomGames=(()=>{
  const A=GameArt,{colors,cream}=A,W=1440,H=552;
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const side=(i,x)=>i?W-x:x;
  function label(c,x,y,text,color=cream,size=23){
    c.font=`${size}px "DM Mono",monospace`;c.textAlign="center";c.textBaseline="middle";
    const width=c.measureText(text).width+28;
    A.box(c,x-width/2,y-size*.86,width,size*1.72,9,"#170f20d9");
    c.fillStyle=color;c.fillText(text,x,y+1);
  }

  function rooftops(io){
    // [left edge, right edge, top]. The right player's route is mirrored.
    const levels=[
      {start:90,roofs:[[0,310,427]],plate:245,door:[626,427]},
      {start:83,roofs:[[0,169,477],[256,423,363]],plate:341,door:[633,256]},
      {start:632,roofs:[[553,720,473],[371,498,364],[0,287,254]],plate:209,door:[618,151]}
    ];
    let level=0,terrain,ledges,cats,buttons,centre,arrival=0;
    function setup(){
      terrain=levels[level];arrival=0;
      const [left,y]=terrain.door;
      centre={l:left,r:W-left,y};
      ledges=[centre];
      const [,edge,height]=terrain.roofs.at(-1);
      buttons=[0,1].map(i=>({x:side(i,terrain.plate),y:height,on:false,
        bridge:{l:i?W-left:edge,r:i?W-edge:left,y:height}}));
      cats=[0,1].map(i=>{
        for(const [l,r,y] of terrain.roofs)ledges.push({l:side(i,i?r:l),r:side(i,i?l:r),y});
        return {x:side(i,terrain.start),y:terrain.roofs[0][2],vy:0,dir:(i?-1:1)*(level===2?-1:1),
          ground:true,grace:.1,buffer:0,safe:false,walking:false};
      });
    }
    setup();
    const open=()=>buttons.every(b=>b.on);
    function move(p,i,dt){
      if(p.safe)return;
      const sign=io.axis(i),pad=buttons[i];
      if(io.tap(i,2))p.buffer=.14;
      if(p.ground)p.grace=.105;
      if(p.buffer>0&&p.grace>0){
        p.vy=-760;p.ground=false;p.grace=0;p.buffer=0;io.sound("hop");
      }
      p.grace-=dt;p.buffer-=dt;
      if(sign)p.dir=sign;
      p.walking=!!sign;
      p.x=clamp(p.x+sign*318*dt,24,W-24);
      const last=p.y;
      p.vy+=1840*dt;p.y+=p.vy*dt;p.ground=false;
      for(const floor of ledges){
        if(p.x>=floor.l-11&&p.x<=floor.r+11&&p.vy>=0&&last<=floor.y&&p.y>=floor.y){
          p.y=floor.y;p.vy=0;p.ground=true;
        }
      }
      if(p.y>H+90){
        p.x=pad.on?pad.x:side(i,terrain.start);
        p.y=pad.on?pad.y:terrain.roofs[0][2];p.vy=0;p.ground=true;
        io.burst(p.x,p.y-20,colors[i]);io.sound("paper");
      }
      if(!pad.on&&p.ground&&p.y===pad.y&&Math.abs(p.x-pad.x)<54){
        pad.on=true;
        const bridge=buttons[1-i].bridge;
        ledges.push(bridge);
        io.burst(pad.x,pad.y-8,colors[i]);io.burst((bridge.l+bridge.r)/2,bridge.y,colors[i]);
        io.sound("chime");
      }
      // Wait at the edge for the other player's bridge, even if a key is held.
      if(!buttons[1-i].on&&p.ground&&p.y===pad.y){
        const edge=terrain.roofs.at(-1)[1]-15;
        p.x=i?Math.max(W-edge,p.x):Math.min(edge,p.x);
      }
      if(open()&&p.ground&&p.y===centre.y&&Math.abs(p.x-720)<69){
        p.safe=true;p.x=side(i,685);p.dir=i?-1:1;p.walking=false;
        io.burst(p.x,p.y-51,colors[i]);io.sound("tick");
      }
    }
    function step(dt){
      if(arrival>0){
        arrival-=dt;
        if(arrival<=0){
          if(level===2)io.finish();else{level++;setup()}
        }
        return;
      }
      cats.forEach((p,i)=>move(p,i,dt));
      if(cats.every(p=>p.safe)){
        arrival=.88;io.sound("chime");io.burst(720,centre.y-87,cream,34);
      }
    }
    function draw(c,t){
      for(const {l,r,y} of ledges)if(!buttons.some(b=>b.bridge.l===l&&b.bridge.y===y))A.roof(c,l,y,r-l);
      buttons.forEach(({x,y,on,bridge},i)=>{
        const {l,r}=bridge,lit=buttons[1-i].on;
        const col=colors[1-i];
        if(lit){
          A.line(c,[l,y+5,r,y+5],"#342333",19);
          A.line(c,[l,y,r,y],col,8);
          for(let q=l+10;q<r;q+=20)A.box(c,q-6,y-3,13,13,2,cream);
          A.line(c,[l,y+15,(l+r)/2,y+34,r,y+15],"#291c29",4);
        }else{
          c.setLineDash([12,12]);A.line(c,[l,y,r,y],col+"b0",5);c.setLineDash([]);
        }
        A.box(c,x-51,y-10,102,14,5,"#231726");
        A.box(c,x-45,y-(on?5:15),90,on?6:12,4,colors[i]);
        if(!on){
          const h=y-61+Math.sin(t*4)*6;
          A.disc(c,x,h,28,"#211624");
          A.line(c,[x,h-16,x,h+12],colors[i],6);
          A.line(c,[x-13,h,x,h+13,x+13,h],colors[i],6);
        }else A.halo(c,x,y-12,69,colors[i]+"99");
      });
      const y=centre.y,lit=open();
      A.box(c,664,y-112,112,112,[55,55,0,0],"#302337");
      A.box(c,673,y-102,94,102,[47,47,0,0],lit?"#ffb25c":"#674055");
      if(lit)A.halo(c,720,y-71,137,"#ffb241ac");
      A.heart(c,720,y-71,lit?28+Math.sin(t*6)*3:25,lit?"#bd382d":"#f1bc93");
      for(const i of [0,1])A.disc(c,side(i,697),y-124,9,buttons[i].on?colors[i]:"#36243d");
      cats.forEach((p,i)=>{
        if(p.ground)A.box(c,p.x-29,p.y-2,58,6,4,"#180c1b77");
        A.cat(c,i,p.x,p.y,p.dir,1.15,t,p.walking,!p.ground,p.safe);
        if(!p.safe&&p.y>128)label(c,clamp(p.x,44,W-44),p.y-107,`${i+1}P`,colors[i],21);
      });
    }
    function hint(){
      if(arrival)return level===2?"一起到家啦！":"会合成功，下一站";
      if(open())return level?"跳到爱心门前会合":"一起走到爱心门前";
      if(buttons.some(b=>b.on))return `${buttons[0].on?"2P":"1P"} 踩亮踏板，接上另一座桥`;
      return ["朝中间走，踩亮同色踏板","跳上平台，互相搭桥","先向两边跳，再回到中间"][level];
    }
    return {step,draw,hint,progress:()=>`第 ${level+1} / 3 关`};
  }

  function shutter(io){
    let x=720,y=H/2,tx,ty,origin,age=0,focus=0,count=0,flash=0;
    const radius=()=>83-count*4;
    function next(){
      age=0;focus=0;flash=0;
      const rx=Math.random()*200,ry=Math.random()*58;
      origin=[x>=720?312+rx:1128-rx,y>=H/2?139+ry:413-ry];
      [tx,ty]=origin;
    }
    next();
    function step(dt){
      if(flash>0){
        flash-=dt;
        if(flash<=0){if(count===6)io.finish();else next()}
        return;
      }
      x=clamp(x+io.axis(0)*491*dt,56,W-56);
      y=clamp(y+io.axis(1)*380*dt,56,H-56);
      age+=dt;
      const speed=.86+count*.22;
      tx=origin[0]+(52+count*15)*Math.sin(age*speed);
      ty=origin[1]+(22+count*9)*Math.sin(age*speed*1.23);
      const hit=Math.hypot(tx-x,ty-y)<radius();
      focus=clamp(focus+dt*(hit?2.18:-1.55),0,1);
      if(focus>=1){
        flash=.59;count++;io.burst(tx,ty,"#ffda77",25);io.sound("lever");
      }
    }
    function draw(c,t){
      const r=radius()+13;
      for(let i=0;i<6;i++){
        const u=595+i*50;
        A.disc(c,u,34,16,"#10142490");A.sparkle(c,u,34,13,i<count?cream:"#939484");
      }
      if(!flash)A.firefly(c,tx,ty,1,t);
      A.line(c,[x,0,x,H],colors[0]+"90",2.5);A.line(c,[0,y,W,y],colors[1]+"90",2.5);
      for(const j of [-1,1]){
        A.line(c,[x-11,H/2+(H/2-14)*j,x+11,H/2+(H/2-14)*j],colors[0],11);
        A.line(c,[W/2+(W/2-13)*j,y-11,W/2+(W/2-13)*j,y+11],colors[1],11);
      }
      const aiming=focus>0;
      A.frame(c,x,y,r,aiming?"#aef5cf":cream,5);
      c.beginPath();c.arc(x,y,r-13,0,Math.PI*2);c.lineWidth=3;c.strokeStyle="#ffffff66";c.stroke();
      if(aiming){
        c.beginPath();c.arc(x,y,r-13,-Math.PI/2,Math.PI*2*focus-Math.PI/2);
        c.lineWidth=9;c.strokeStyle="#b0ffcf";c.stroke();
      }else A.disc(c,x,y,5,cream);
      if(flash>0){
        if(!io.reduced){c.fillStyle=`rgba(255,231,190,${Math.max(0,(flash-.4)*2)})`;c.fillRect(0,0,W,H)}
        label(c,x,y,`${count} / 6`,cream,33);
      }
    }
    return {step,draw,progress:()=>`合拍 ${count} / 6`,hint:()=>flash?"咔嚓！":focus?"保持对焦，等绿圈合上":"框住飞星，停留半秒"};
  }

  function moonball(io){
    const paddleX=96,face=paddleX+19,r=23,half=79;
    let x,y,vx,vy,delay,rally=0,longest=0,scorer=-1;
    const players=[0,1].map(()=>({y:H/2,score:0,cool:0,power:0,hit:0}));
    const trail=[];
    function serve(direction){
      delay=1.18;x=W/2;y=H/2;vx=direction*554;vy=(Math.random()>.5?1:-1)*(123+Math.random()*131);
      trail.length=0;rally=0;
      for(const p of players){p.cool=p.power=0}
    }
    serve(Math.random()>.5?1:-1);
    function step(dt){
      players.forEach((p,i)=>{
        p.y=clamp(p.y+io.axis(i)*541*dt,half+7,H-half-7);
        p.hit=Math.max(0,p.hit-dt);p.cool=Math.max(0,p.cool-dt);
        p.power=p.cool?0:clamp(p.power+dt*(io.down(i,2)?1.65:-4),0,1);
        io.charge(i,p.cool?1-p.cool/3:p.power);
      });
      if(delay>0){
        delay-=dt;
        if(delay<=0){
          if(scorer!==-1&&players[scorer].score===5)io.finish({winner:scorer,longest,scores:players.map(p=>p.score)});
          else io.sound("tick");
        }
        return;
      }
      if(!io.reduced){
        trail.unshift([x,y]);if(trail.length>19)trail.pop();
      }
      x+=vx*dt;y+=vy*dt;
      if(y<r+6||y>H-r-6){
        y=clamp(y,r+6,H-r-6);vy=-vy;io.sound("tick");
      }
      const i=vx<0?0:1,p=players[i],near=side(i,x);
      if(near<=face+r&&near>=face&&Math.abs(y-p.y)<=half+r*.76){
        const power=p.power,aim=clamp((y-p.y)/(half+r*.65)+io.axis(i)*.18,-1,1);
        const speed=Math.min(948,570+32*rally)+power*335;
        x=side(i,face+r);vx=(i?-1:1)*speed;
        vy=aim*speed*.88+(Math.abs(aim)<.13?vy*.48:0);
        if(power>.2){p.cool=3;p.power=0}
        p.hit=.18;rally++;longest=Math.max(rally,longest);
        io.burst(x,y,colors[i],power>.7?23:8);io.sound(power>.7?"boost":"bounce");
      }
      if(x<-r||x>W+r){
        scorer=1-i;players[scorer].score++;io.sound("chime");io.burst(side(i,42),y,colors[scorer],35);
        serve(i?1:-1);
      }
    }
    function draw(c,t){
      players.forEach((p,i)=>{
        const u=side(i,paddleX);
        A.paddle(c,i,u,p.y,p.power>.91||p.hit>0);
        const meter=side(i,44);
        A.box(c,meter-4,p.y-66,8,132,4,"#120b20b3");
        const h=(p.cool?1-p.cool/3:p.power)*132;
        if(h>0)A.box(c,meter-4,p.y+66-h,8,h,4,p.cool?"#ffefcb88":colors[i]);
      });
      for(let k=trail.length-1;k>=0;k--)A.disc(c,...trail[k],r*(1-k/21),"#ffcd703d");
      A.moon(c,x,y,r);
      if(delay>0){
        if(scorer!==-1)label(c,720,165,`${scorer+1}P  +1`,colors[scorer],44);
        const d=Math.sign(vx);
        for(let k=0;k<3;k++){
          const u=x+d*(47+k*19);
          A.line(c,[u,y-12,u+d*11,y,u,y+12],cream,5);
        }
      }else if(rally>1)label(c,720,56,`RALLY  ${rally}`);
    }
    return {step,draw,progress:()=>players.map(p=>p.score),hint:()=>delay&&scorer!==-1?`${scorer+1}P 得分！`:"先得 5 分获胜 · 按住蓄力"};
  }
  return [rooftops,shutter,moonball];
})();
