// Original illustrations shared by the printed tickets and the live playfields.
const GameArt=(()=>{
  const colors=["#ff7959","#53d4e2"],ink="#281c2b",cream="#ffe7b4";
  function disc(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  function box(c,x,y,w,h,r,fill){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  }
  function path(c,d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function line(c,points,color,width=1){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function sky(c,h,palette){
    const g=c.createLinearGradient(0,0,0,h);
    palette.forEach((color,i)=>g.addColorStop(i/(palette.length-1),color));
    c.fillStyle=g;c.fillRect(0,0,1440,h);
  }
  function halo(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");
    disc(c,x,y,r,g);
  }
  function sparkle(c,x,y,r,color=cream){
    c.save();c.translate(x,y);c.scale(r*.75,r);
    path(c,"M0 -1 Q.12 -.1 1 0 Q.12 .12 0 1 Q-.1 .12 -1 0 Q-.1 -.15 0 -1",color);
    c.restore();
  }
  function heart(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r/24,r/24);
    path(c,"M0 21 Q-31 1 -21 -13 Q-12 -26 0 -12 Q12 -26 21 -13 Q31 1 0 21",color);
    c.restore();
  }
  function seed(n){
    return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  }
  function stars(c,w,h,rng,count){
    for(let i=0;i<count;i++){
      const x=rng()*w,y=rng()*h;
      if(i%12===0)sparkle(c,x,y,3+5*rng(),"#ffefc9cf");
      else disc(c,x,y,.45+1.45*rng(),i%4?"#ffe4b285":"#fffadf");
    }
  }
  function cat(c,i,x,y,dir,scale,t,walking=false,flying=false,happy=false){
    const fur=i?"#89ced4":"#ffab69",shade=i?"#387a95":"#d75638",white="#ffedc7";
    const step=walking?Math.sin(18*t)*3.5:0,bob=walking?Math.abs(step):Math.sin(t*3)*.75;
    c.save();c.translate(x,y);c.scale(dir*scale,scale);c.lineCap="round";c.lineJoin="round";
    // Curled tail, tiny boots and a scarf blowing behind the runner.
    c.save();c.translate(-12,-14);c.rotate(Math.sin(t*5)*.11+(flying?-.3:0));
    const tail="M-1 0 Q-20 3 -22 -13 Q-23 -22 -29 -19";
    path(c,tail,null,ink,12);path(c,tail,null,fur,7);disc(c,-29,-19,3.7,white);c.restore();
    for(const j of [-1,1]){
      const px=j*10+(flying?j*5:step*j),py=flying?j*3:Math.min(0,step*j);
      box(c,px-7,py-15,15,15,6,ink);box(c,px-4,py-12,9,9,4,white);
    }
    c.translate(0,-bob);
    path(c,"M-14 -34 Q-25 -7 -11 -6 L12 -6 Q22 -9 13 -33 Z",fur,ink,3);
    disc(c,5,-17,9,white);
    path(c,`M-9 -31 Q-25 ${-25+step} -36 ${-34-step} L-32 -28 L-37 -23 Q-18 -17 -9 -25Z`,shade,ink,2.5);
    box(c,-18,-34,36,11,5,ink);box(c,-15,-32,30,7,4,shade);
    disc(c,7,-26,4.4,ink);disc(c,7,-26,3,"#ffda59");
    c.translate(0,flying?-2:0);c.rotate(flying?.09:0);
    path(c,"M-23 -48 L-23 -67 Q-23 -70 -19 -68 L-7 -59 Q1 -61 9 -59 L21 -68 Q24 -70 24 -66 L24 -47 Q31 -27 2 -28 Q-30 -27 -23 -48Z",fur,ink,3);
    path(c,"M-19 -63 L-12 -57 L-19 -54Z M20 -63 L14 -57 L20 -54Z",shade);
    path(c,"M-19 -36 Q-12 -43 -6 -39 Q1 -37 8 -40 Q16 -42 21 -36 Q16 -29 2 -29 Q-15 -29 -19 -36Z",white);
    path(c,"M-6 -58 L-4 -52 L-1 -58 M2 -58 L4 -52 L7 -58",shade);
    for(const a of [-1,1]){
      const ex=3+a*10;
      if(happy)path(c,`M${ex-3} -44 q3 -5 6 0`,null,ink,2.5);
      else{disc(c,ex,-44,3,ink);disc(c,ex+.7,-45,.9,"#fff9d9")}
      line(c,[a*20,-40,a*28,-42],ink,1.6);line(c,[a*20,-38,a*27,-36],ink,1.6);
      line(c,[a*15,-40,a*17,-40],"#e37268",3);
    }
    path(c,"M1 -40 L5 -40 L3 -37Z",ink);path(c,"M-1 -36 Q1 -35 3 -38 Q5 -35 7 -36",null,ink,1.5);
    c.restore();
  }
  function roofs(c,w,h,card,rng){
    sky(c,h,["#39304c","#b85a5b","#fa975e","#ffcf80"]);
    const sunX=w*(card?.5:.71),sunY=h*.39,sunR=h*(card?.36:.267);
    halo(c,sunX,sunY,sunR*1.9,"#ffca6ba6");disc(c,sunX,sunY,sunR,"#ffdf96");
    stars(c,w,h*.32,rng,card?38:110);
    for(let i=0;i<(card?9:23);i++){
      const x=rng()*w,y=h*(.2+rng()*.47),length=h*(.1+.28*rng());
      box(c,x,y,length,2+rng()*5,3,"#fff6cb4f");
      box(c,x-length*.31,y+8,length*.54,2,1,"#fff6cb42");
    }
    for(let l=0;l<3;l++){
      const color=["#a84f53","#66364b","#35253a"][l];
      let x=-20;
      while(x<w){
        const width=27+rng()*(card?41:84),y=h*(.45+.14*l+rng()*.23);
        c.fillStyle=color;c.fillRect(x,y,width+1,h-y);
        if(rng()>.55){
          c.fillRect(x+width*.7,y-22,width*.14,25);
          line(c,[x+width/2,y,x+width/2,y-40],color,2);
          line(c,[x+width/2-11,y-32,x+width/2+10,y-35],color,2);
        }else path(c,`M${x-5} ${y}l${width*.5+5} -22 l${width*.5+5} 22Z`,color);
        for(let u=9;u<width-7;u+=17)for(let v=y+10;v<h;v+=22){
          if(rng()>.65){c.fillStyle=rng()<.5?"#ffbc6890":"#ffd88c4d";c.fillRect(x+u,v,7,11)}
        }
        x+=width;
      }
    }
    // Two festoons at the edges leave the centre of the sky clear.
    const length=card?w*.48:417;
    for(let side=0;side<2;side++){
      c.save();if(side){c.translate(w,0);c.scale(-1,1)}
      path(c,`M0 9 Q${length*.5} ${card?82:140} ${length} -15`,null,ink,2);
      for(let i=1;i<=9;i++){
        const f=i/10,x=f*length,y=(1-f)**2*9+2*f*(1-f)*(card?82:140)-15*f*f;
        line(c,[x,y,x,y+9],ink,3);halo(c,x,y+10,15,"#ffba37aa");disc(c,x,y+10,card?3:4.6,"#fff2b5");
      }
      c.restore();
    }
  }
  function roof(c,x,y,w){
    c.save();c.translate(x,y);
    box(c,4,7,w-8,552,2,"#251b2d");
    box(c,5,18,w-10,14,0,"#180f22");
    for(let u=24;u<w-28;u+=47)for(let v=42;v<552-y;v+=61){
      c.fillStyle=(u*v%13)<4?"#df8356":"#473042";
      c.fillRect(u,v,22,34);
      line(c,[u+11,v,u+11,v+35],ink,3);line(c,[u,v+12,u+22,v+12],ink,3);
    }
    box(c,-4,0,w+8,19,4,ink);
    box(c,-3,1,w+6,11,3,"#ad4d38");
    for(let u=0;u<w-5;u+=23)box(c,u,0,7,14,3,"#d16a47");
    line(c,[-2,1,w+2,1],cream,4);
    c.restore();
  }
  function lake(c,w,h,card,rng){
    const y=h*.7;
    sky(c,h,["#101833","#1b4658","#479293","#153952"]);stars(c,w,y,rng,card?73:245);
    const mx=w*.2,my=h*.22,r=card?19:42;
    halo(c,mx,my,r*3,"#e2efc955");disc(c,mx,my,r,"#f7ecc0");disc(c,mx+r*.38,my-r*.18,r*.87,"#1b3b50");
    for(let l=0;l<3;l++){
      const col=["#396978","#25495e","#162d43"][l];
      let x=-20;
      while(x<w){
        const span=(.38+rng()*.43)*h,peak=h*(.22+rng()*.17-l*.08);
        path(c,`M${x} ${y+5} l${span*.53} ${-peak} l${span*.47} ${peak}Z`,col);
        if(!l)path(c,`M${x+span*.53} ${y+5-peak} l${span*.14} ${peak*.3} l${-span*.12} ${-peak*.13} l${-span*.09} ${peak*.15}Z`,"#a0d6c551");
        x+=span*.46;
      }
    }
    c.fillStyle="#142e41";c.fillRect(0,y,w,h-y);
    for(let k=0;k<(card?95:450);k++){
      const x=rng()*w,v=rng()*(h-y);
      line(c,[x,y+v,x+rng()*46+2,y+v],Math.abs(x-mx)<v*.36+12?"#f6e3a08c":"#64c4c452",1+rng()*2);
    }
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(w,0);c.scale(-1,1)}
      path(c,`M0 ${h*.72} L${w*.45} ${h} H0Z`,"#0b222d");
      for(let i=23;i>=0;i--){
        const x=w*i*.012,top=h*(.23+.025*i+rng()*.13),tall=h-top,rad=tall*.14;
        for(let n=0;n<5;n++){
          const b=rad*(.35+.18*n);
          path(c,`M${x} ${top+n*tall*.13}l${b} ${tall*.33}l${-b} ${-tall*.05}l${-b} ${tall*.05}Z`,"#0b222d");
        }
      }
      c.restore();
    }
    for(let j=0;j<(card?20:73);j++){
      const x=rng()*w,v=h*(.56+rng()*.44);
      halo(c,x,v,9,"#ffe58075");disc(c,x,v,1.55,"#ffe09a");
    }
  }
  function firefly(c,x,y,s,t){
    c.save();c.translate(x,y);c.scale(s,s);
    halo(c,0,0,99,"#ffbe3a9e");
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.rotate(Math.sin(t*14)*.21);
      path(c,"M13 -7 C53 -41 60 -11 40 -7 C53 0 38 11 20 8Z","#ffefc9","#714122",2);
      c.restore();
    }
    c.rotate(Math.sin(t*4)*.11);
    path(c,"M-6 -26 Q0 -39 6 -26 L13 -14 L27 -11 Q39 -9 29 1 L19 11 L20 25 Q21 34 9 28 L0 23 L-13 29 Q-23 33 -21 20 L-19 11 L-30 0 Q-40 -11 -24 -12 L-13 -14Z","#ffd14d","#fff4b8",4);
    disc(c,-9,1,3,ink);disc(c,9,1,3,ink);path(c,"M-4 5Q0 10 4 5",null,ink,2.3);
    c.restore();
  }
  function frame(c,x,y,r,color,width){
    const a=r*.52;
    for(let i=0;i<4;i++){
      c.save();c.translate(x,y);c.rotate(Math.PI*.5*i);
      line(c,[-r,-a,-r,-r,-a,-r],color,width);c.restore();
    }
  }
  function cosmos(c,w,h,card,rng){
    sky(c,h,["#191b3d","#59354e","#c5534c","#e3874e"]);
    stars(c,w,h,rng,card?86:370);
    const r=card?69:155,cx=w*.5,cy=h*(card?.71:.66);
    halo(c,cx,cy,r*1.7,"#ff9b5366");
    c.save();disc(c,cx,cy,r,card?"#ffc372":"#f2916766");c.clip();
    for(let i=-4;i<=9;i++){
      c.fillStyle="#852e435e";c.fillRect(cx-r,cy+r*i*.1,2*r,Math.max(1,(i+6)*r*.005));
    }
    c.restore();
    const base=h*.77;
    c.fillStyle=card?"#44223c":"#48233e99";c.fillRect(0,base,w,h-base);
    for(let i=0;i<=24;i++){
      const dx=w*(i/24-.5);
      line(c,[w/2+dx*.65,base,w/2+dx*2,h],"#f49c715e",1.4);
    }
    for(let i=0;i<10;i++)line(c,[0,base+(h-base)*(i/10)**2,w,base+(h-base)*(i/10)**2],"#f49c715e",1.4);
    if(card)return;
    c.strokeStyle="#ffdeb771";c.lineWidth=3;c.setLineDash([11,14]);
    c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.setLineDash([]);
    c.beginPath();c.arc(w/2,h/2,103,0,Math.PI*2);c.stroke();
    line(c,[15,4,w-15,4],"#fee3ac",5);line(c,[15,h-4,w-15,h-4],"#fee3ac",5);
    for(const x of [18,w-18])line(c,[x,19,x,h-19],"#ffddb972",4);
  }
  function paddle(c,i,x,y,charged){
    const col=colors[i];
    c.save();c.translate(x,y);if(i)c.scale(-1,1);
    if(charged){halo(c,0,0,134,col+"cc");box(c,-23,-89,49,178,20,cream)}
    box(c,-21,-82,42,164,18,ink);box(c,-16,-77,33,154,12,col);
    box(c,7,-73,8,146,5,"#ffefcf");
    for(let v=-42;v<=42;v+=14)line(c,[-14,v,-2,v-8],ink+"77",3);
    if(charged)for(const u of [34,51])line(c,[u,-20,u+15,0,u,20],cream,5);
    c.restore();
  }
  function moon(c,x,y,r){
    halo(c,x,y,r*2.5,"#ffc366bb");disc(c,x,y,r,"#fff4c7");
    disc(c,x-.33*r,y+.38*r,r*.32,"#f6cc82");disc(c,x-.53*r,y-.27*r,r*.17,"#f6cc82");disc(c,x+.29*r,y+.12*r,r*.16,"#f6cc82");
  }
  function background(c,id,card){
    const w=card?365:1440,h=card?263:552;
    c.save();c.lineJoin="round";c.lineCap="round";
    [roofs,lake,cosmos][id](c,w,h,card,seed(267+id));
    c.restore();
  }
  function poster(canvas,i){
    canvas.width=730;canvas.height=526;
    const c=canvas.getContext("2d");c.scale(2,2);background(c,i,true);
    if(i===0){
      roof(c,-20,222,145);roof(c,240,222,156);
      cat(c,0,110,197,1,1.57,0,false,true);cat(c,1,255,197,-1,1.57,0,false,true);
      heart(c,183,91,24,"#c63a32");sparkle(c,154,76,10);sparkle(c,212,97,7);
    }else if(i===1){
      frame(c,184,131,89,"#ffefd2ce",3);
      firefly(c,184,129,1.74,1.2);
      for(const [x,y] of [[107,64],[249,165],[143,195],[232,82]])sparkle(c,x,y,12);
    }else{
      for(let k=13;k>0;k--)disc(c,203-k*7,109+k*5,29-1.63*k,"#ffbc6499");
      moon(c,203,109,35);sparkle(c,249,71,17);sparkle(c,137,113,11);
      for(let side=0;side<2;side++){
        c.save();c.translate(side?307:58,side?105:158);c.rotate(-.25);c.scale(.82,.82);paddle(c,side,0,0,false);c.restore();
      }
    }
  }
  return {poster,background,disc,box,line,halo,heart,cat,roof,sparkle,firefly,frame,paddle,moon,colors,cream};
})();
