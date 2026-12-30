// Paint the water and distant reefs once per dive. Moving creatures share the same stage coordinates.
const TideArt=(()=>{
  const {disc,box,line,halo,sparkle,cat}=GameArt;
  const gold="#ffd275",cyan="#7effed",navy="#062439",milk="#fff4ce",pi=Math.PI;
  const palettes=[
    ["#55dcd4","#097d99","#083454","#04192e","#062e45","#2aadb1"],
    ["#7caff1","#4358a4","#232a63","#100f32","#191a41","#6764c3"],
    ["#65cedd","#176495","#13345d","#070f30","#081b39","#2c8eb6"]
  ];
  function path(c,d,fill,edge,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
  }
  function oval(c,x,y,w,h,col,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,2*pi);c.fillStyle=col;c.fill();
  }
  function grad(c,x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g;
  }
  function canvas(w=1600,h=900){
    const image=document.createElement("canvas");image.width=w;image.height=h;return image;
  }
  function random(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function coral(c,r,l,d,color){
    if(d===0)return;
    c.save();c.rotate((r()-.5)*.48);
    const x=(r()-.5)*l*.73;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-x*.4,-l*.61,x,-l);
    c.lineCap="round";c.strokeStyle=color;c.lineWidth=1.2+d*1.95;c.stroke();
    c.translate(x,-l);
    if(d===1)disc(c,0,0,2+r()*1.6,"#ffe8ad99");
    c.rotate(-.34);coral(c,r,l*.76,d-1,color);c.rotate(.81);coral(c,r,l*.65,d-1,color);
    c.restore();
  }
  function seabed(c,id,r){
    const p=palettes[id];
    if(id===1){
      for(const [x,y,s] of [[-22,163,1.15],[878,245,.84],[1045,129,1.14],[386,402,.51]]){
        c.save();c.translate(x,y);c.scale(s,s);c.rotate(.11);c.lineJoin="round";
        path(c,"M0 600V200A188 188 0 0 1 376 200V600H307V203A119 119 0 0 0 69 203V600Z","#1718427a","#a0c9fa36",4);
        for(let j=0;j<2;j++){
          const u=j*307;box(c,u-11,192,91,33,3,"#17184288");
          for(let z=1;z<4;z++)line(c,[u+z*17,230,u+z*17,600],"#9dbbee24",5);
          for(let z=0;z<6;z++)line(c,[u,z*63+238,u+67,z*63+235],"#0b133844",2);
        }
        c.restore();
      }
    }
    for(let i=0;i<3;i++){
      const base=635+i*99;
      c.beginPath();c.moveTo(0,900);
      for(let x=-15;x<1650;x+=36){
        const y=base+57*Math.sin(x*.009+i*5)+r()*42-150*(Math.abs(x-800)/800)**4;
        c.lineTo(x,y);
      }
      c.lineTo(1600,900);c.closePath();c.fillStyle=p[4]+["64","aa","fe"][i];c.fill();
    }
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(1600,0);c.scale(-1,1)}
      for(let k=0;k<15;k++){
        const x=r()*549,y=632+x*.42+r()*69;
        c.save();c.translate(x,y);c.rotate(r()*.8-.45);
        for(let q=0;q<10;q++){
          c.rotate(.39);
          const h=47+r()*117;
          path(c,`M0 0 Q-35 ${-h*.54} 4 ${-h} Q21 ${-h*.52} 0 0`,[p[5]+"50",p[4],"#041b33"][q%3]);
        }
        c.restore();
      }
      for(const [x,y,s,col] of [[36,738,76,p[5]],[193,887,64,id===1?"#b85f98":"#af5577"],[332,948,54,p[5]],[10,893,100,"#06172b"]]){
        c.save();c.translate(x,y);coral(c,r,s,6,col);c.restore();
      }
      c.restore();
    }
  }
  function backdrop(id){
    const image=canvas(),c=image.getContext("2d"),p=palettes[id],r=random(828+id);
    c.fillStyle=grad(c,0,-88,0,904,...p.slice(0,4));c.fillRect(0,0,1600,900);
    halo(c,959,-80,748,"#b9fffc63");
    for(let i=0;i<45;i++){
      const x=200+r()*1500,w=r()*60+2,d=(x-1780)*.39;
      path(c,`M${x} -20h${w}l${d+58} 880h${-w*3}Z`,grad(c,0,-50,0,840,"#cefff514","#c9fcff00"));
    }
    for(let i=0;i<300;i++){
      const x=r()*1600,y=r()**3*96;
      oval(c,x,y,3+r()*94,.3+r()*4,r()>.8?"#b7fff643":"#cefafa15",r()*.09-.045);
    }
    seabed(c,id,r);
    for(let j=0;j<1250;j++){
      const x=r()*1600,y=r()*900;
      disc(c,x,y,r()*1.8+.4,j%5?"#ccffff4f":"#fbeab691");
      if(j%31===0)halo(c,x,y,r()*35,"#c9f9e91c");
    }
    c.fillStyle=grad(c,0,0,0,204,"#020e2899","#01162e00");c.fillRect(0,0,1600,204);
    c.fillStyle=grad(c,0,670,0,900,"#010a2100","#020e27e6");c.fillRect(0,670,1600,230);
    return image;
  }
  function leviathan(){
    const image=canvas(1000,500),c=image.getContext("2d"),r=random(438);
    c.translate(24,24);c.lineJoin="round";c.lineCap="round";
    const body="M42 198 C77 68 314 78 478 154 S774 318 808 123 Q811 85 751 69 Q718 56 691 12 Q793 12 831 63 Q864 16 957 17 Q925 71 874 82 Q842 95 842 140 C830 372 612 292 472 300 C336 308 183 339 90 286 Q9 243 42 198Z";
    path(c,"M359 161 Q413 100 495 93 L470 138 L519 190Z","#2d77a5","#74e4ec",3);
    path(c,body,grad(c,320,93,312,323,"#61cdd8","#2677ab","#1a4e8c","#142c68"),"#99eee9",3);
    c.save();c.clip(new Path2D(body));
    for(let i=0;i<184;i++){
      const x=r()*926,y=30+r()*254;
      oval(c,x,y,r()*10+1,r()*4+1,"#affdf65c",-.2);
    }
    for(let i=0;i<17;i++){
      const x=164+r()*497,y=125+r()*98;
      halo(c,x,y,16,"#9ff9ef80");sparkle(c,x,y,3+r()*8,"#d2ffff");
    }
    const chin="M17 209 Q173 326 418 247 T775 246 Q568 366 176 355 Q28 319 17 209Z";
    path(c,chin,grad(c,30,274,683,302,"#fff3c4","#a2e1e0","#4a9dc7"));
    c.clip(new Path2D(chin));
    for(let j=0;j<16;j++){
      const x=j*27;
      path(c,`M${x} 229 Q${x+71} 310 ${x+240} 345`,null,"#368bae87",3);
    }
    c.restore();
    path(c,"M49 226 Q109 273 201 275",null,"#0a3762",4);
    path(c,"M296 227 C428 214 492 360 622 404 C479 427 339 340 296 227Z",grad(c,387,222,355,395,"#154484","#378bb4","#9ce9e7"),"#88e7e7",3);
    path(c,"M315 249 Q419 362 587 399",null,"#a3f8f584",3);
    for(let i=0;i<19;i++){const x=i*11;disc(c,339+x,252+x*.63,1.2+r()*3.4,"#96eff5ad")}
    for(const [x,y] of [[165,172],[222,152],[278,177],[329,142],[384,174],[444,183],[496,214]]){
      halo(c,x,y,29,"#b6ffff75");sparkle(c,x,y,10);
    }
    path(c,"M165 172L222 152L278 177L329 142L384 174L444 183L496 214",null,"#e9ffffb3",1.7);
    disc(c,161,222,14,"#082347");disc(c,158,218,5,milk);disc(c,169,228,2,"#a6cdf8");
    path(c,"M138 209 Q152 199 170 205",null,"#114370",4);
    return image;
  }
  function ocean(id,lowMotion){
    const bg=backdrop(id),whale=id===2?leviathan():null,r=random(792);
    const specks=Array.from({length:92},()=>[r()*1600,r()*940,1+r()*5,r()*19]);
    function sea(c,t,cover=false){
      t=lowMotion?0:t;
      c.drawImage(bg,0,0);
      c.save();c.lineJoin="round";c.lineCap="round";
      for(let j=0;j<39;j++){
        const x=(j*35+t*37+Math.sin(j*17)*180+1600)%1850-125;
        const y=367+Math.sin(x*.005+t*.6)*122+Math.sin(j*13.6)*72,s=.35+(j%8)*.09;
        c.save();c.translate(x,y);c.scale(s,s);
        path(c,"M-12 0Q-2 -10 14 0 Q1 9 -12 0 L-20 6 L-20 -6Z","#06284075");c.restore();
      }
      if(whale){
        c.save();c.translate(cover?1138:747,(cover?298:388)+15*Math.sin(t*.76));
        if(cover)c.rotate(-.16+Math.sin(t*.57)*.035);
        else{c.translate(Math.cos(t*.31)*143,Math.sin(t*.67)*39);c.globalAlpha=.76;c.rotate(-.11+Math.cos(t*.72)*.05)}
        const scale=cover?1.03:1.13;c.scale(scale,scale);
        c.drawImage(whale,-500,-250);c.restore();
      }
      for(const [x0,y0,k,s] of specks){
        const y=930-((y0+t*(22+s))%968),x=x0+19*Math.cos(s+t*.55);
        if(k>=4.9){
          c.strokeStyle="#c7ffff67";c.lineWidth=1.2;c.beginPath();c.arc(x,y,k,0,2*pi);c.stroke();
          disc(c,x-k*.35,y-k*.5,1.4,"#e7fffcbb");
        }else if(k>3.8)sparkle(c,x,y,4+Math.sin(s+t*2)*3,"#e3ffffcb");
        else disc(c,x,y,k*.65,"#adffe489");
      }
      c.restore();
    }
    return sea;
  }
  function sub(c,x,y,t,dir=1,s=1,lit=true){
    c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(.028*Math.sin(t*3));
    c.lineJoin="round";c.lineCap="round";
    if(lit){
      path(c,"M77 3L422 -78L422 90L77 23Z",grad(c,74,0,380,0,"#ffed9699","#ffe39900"));
      halo(c,98,12,79,"#ffdf5e80");
    }
    for(let i=0;i<6;i++){
      const u=(i/6+t*.73)%1;
      disc(c,-100-u*92,10+15*Math.sin(i*31)-u*32,5-u*4,"#ebfffa80");
    }
    box(c,-95,-4,50,27,6,navy);box(c,-91,2,44,14,4,"#7693a1");
    oval(c,-94,11,8,13+17*Math.abs(Math.sin(t*15)),gold);
    disc(c,-94,11,9,navy);disc(c,-94,11,5,"#f39944");
    path(c,"M-58 5 Q-64 -71 -34 -74 H-23",null,navy,16);
    path(c,"M-58 5 Q-64 -71 -34 -74 H-23",null,gold,8);
    disc(c,-23,-74,9,navy);disc(c,-21,-74,5,milk);
    disc(c,7,-11,59,navy);disc(c,7,-11,54,grad(c,0,-70,0,22,"#bffbff","#317492","#153752"));
    cat(c,0,9,12,1,.98,t,false,false,true);
    path(c,"M-35 -32Q-24 -55 -4 -55 M9 -56L15 -55",null,"#f7fffcdd",7);
    path(c,"M-80 -4Q-32 -12 63 -8C107 0 89 50 44 55L-36 55 Q-83 54 -80 -4Z",
      grad(c,0,-12,0,58,"#ffefae","#ffc14c","#e37c31","#ab3f24"),navy,5);
    path(c,"M-72 6Q-8 1 60 4",null,milk,3);
    for(let u=-43;u<=36;u+=37){
      disc(c,u,26,12,navy);disc(c,u,26,8,"#19879c");disc(c,u-2,24,4,"#9bedee");
    }
    disc(c,79,12,18,navy);disc(c,79,12,13,gold);disc(c,81,12,9,milk);
    c.restore();
  }
  function diver(c,x,y,t,dir=-1,s=1,stunned=false){
    c.save();c.translate(x,y);c.scale(dir*s,s);c.rotate(stunned?.46:Math.sin(t*2)*.07);
    for(let a=0;a<2;a++){
      c.save();c.translate(-14,27);c.rotate(.29*Math.sin(t*7+a*pi)+(a?.4:-.22));
      path(c,"M0 0L-31 0L-52 14L-41 22L4 12Z",a?"#3785a0":cyan,navy,3);c.restore();
    }
    box(c,-34,-1,37,36,8,navy);box(c,-31,2,22,30,7,gold);
    box(c,-21,-3,41,43,13,navy);box(c,-17,1,33,34,11,"#37b9b6");
    disc(c,4,-10,43,navy);disc(c,4,-10,39,grad(c,0,-51,0,32,"#97faf8","#218b99","#136580"));
    c.save();c.beginPath();c.arc(4,-10,36,0,2*pi);c.clip();cat(c,1,3,26,1,1,t,false,false,!stunned);c.restore();
    path(c,"M-26 -25 Q-15 -45 1 -42",null,"#f3fffcca",6);
    box(c,-22,21,53,11,4,navy);box(c,-18,22,45,5,3,cyan);
    disc(c,32,20,10,navy);disc(c,32,20,7,cyan);
    if(stunned){
      c.rotate(-.46);for(let k=0;k<3;k++)sparkle(c,Math.cos(t*4+2*pi*k/3)*32,-66+9*Math.sin(t*4+2*pi*k/3),12,gold);
    }
    c.restore();
  }
  function cable(c,a,b,t,danger=false){
    const len=Math.hypot(a.x-b.x,a.y-b.y),sag=Math.max(4,(420-len)*.19);
    const d=`M${a.x} ${a.y} Q${(a.x+b.x)/2} ${(a.y+b.y)/2+sag} ${b.x} ${b.y}`;
    path(c,d,null,"#082238ba",8);path(c,d,null,danger?"#ff8276":"#fee6a8",4);
    c.save();c.setLineDash([2,39]);c.lineDashOffset=-t*62;path(c,d,null,milk,7);c.restore();
  }
  function jelly(c,x,y,t,s=1){
    c.save();c.translate(x,y);c.scale(s,s);
    halo(c,0,0,93,"#ff3f9db3");c.lineCap="round";
    for(let k=-2;k<=2;k++){
      const a=Math.sin(t*5+k)*12;
      path(c,`M${k*14} 0 q${a+10} 13 ${a} 27 t${-a} ${k%2?18:33}`,null,k%2?"#ff73ac":"#ffb1bf",4);
    }
    c.scale(1+.07*Math.sin(t*4),1);
    path(c,"M-45 4 C-45 -66 45 -66 45 4 Q32 18 21 5 Q9 17 -2 5 Q-11 17 -21 5 Q-33 17 -45 4Z",grad(c,0,-52,0,15,"#ffd3d7","#ff76a3","#a11e73"),"#ffe4df",2.5);
    path(c,"M4 -38L-11 -17H-2L-7 0L12 -23H3L9 -38Z",milk);
    c.restore();
  }
  function cover(c,sea,t){
    sea(c,t,true);
    c.fillStyle=grad(c,32,0,956,0,"#011631ef","#042744bf","#031c3900");c.fillRect(0,0,970,900);
    c.fillStyle=grad(c,0,514,0,883,"#04192f00","#041121c9","#040f21");c.fillRect(0,514,1600,386);
    const a={x:875+Math.sin(t*.97)*21,y:510+13*Math.cos(t)},b={x:1220+31*Math.cos(t*.79),y:466+28*Math.sin(t*1.4)};
    cable(c,a,b,t);sub(c,a.x,a.y,t,1,1.33);diver(c,b.x,b.y,t,-1,1.42);
    halo(c,1092,482,105,"#ffce5c7a");GameArt.heart(c,1092,482+Math.sin(t*2)*7,20,"#ffd68b");
    for(let j=0;j<3;j++)sparkle(c,1065+j*27,456+(j%2? -9:0),7+Math.cos(t*3+j)*3);
  }
  return {ocean,cover,sub,diver,cable,jelly,grad,canvas,path,oval,navy,gold,cyan,milk};
})();
