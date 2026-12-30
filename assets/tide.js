// A shared submarine and a free-swimming photographer. Positions are in stage pixels.
const Tide=(()=>{
  const T=TideArt,{gold,cyan,milk,navy}=T,A=GameArt;
  const chapters=[
    {name:"浅海拾光",intro:"潜水员捡起发光的胶片，带回潜艇。",sub:"开到胶片附近",dive:"拾取后游回来",memory:"潜进海底的那天，鱼群从我们头顶游过。"},
    {name:"沉城的锁",intro:"潜艇停在金环里供电，潜水员去打开贝壳。",sub:"停在金色圆环",dive:"取出贝壳里的胶片",memory:"把灯留给你，也把回来的路照亮。"},
    {name:"鲸背留影",intro:"跟着鲸鱼移动，各自留在同色取景框里。",sub:"跟住金色取景框",dive:"跟住蓝色取景框",memory:"那一刻，海里多了一张我们的合照。"}
  ];
  const keys=[["KeyA","KeyD","KeyW","KeyS"],["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]];
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const at=([x,y])=>({x,y});
  const shots=[
    [[535,244],[1270,501],[885,205]],
    [[665,402,946,241],[1162,294,1372,548],[703,532,399,383]],
    [[441,292,740,404],[1005,486,1280,328],[718,386,1012,364]]
  ];
  const names=chapters.map(c=>c.name);
  function scene(level,io){
    const sub={x:245,y:428,vx:0,vy:0,dir:1},dive={x:429,y:461,vx:0,vy:0,dir:1};
    let done=0,carry=false,power=false,stun=0,safe=0,meter=0,seal=0,ended=false,snap=0;
    let rescue=0,toast="",ttl=0,far=false,phase=0;
    const sea=T.ocean(level,io.low);
    function targets(){
      const p=shots[level][done];
      if(!level)return {b:at(p)};
      const a=at(p),b=at(p.slice(2));
      if(level===2){
        const speed=phase*(.61+done*.15);
        const dx=Math.sin(speed)*105,dy=Math.sin(speed*1.43)*65;
        a.x+=dx;a.y+=dy;
        b.x+=dx+19*Math.sin(speed*1.57);b.y+=dy+38*Math.cos(speed*1.32);
      }
      return {a,b};
    }
    function hazards(){
      const pts=level===0?[[846,392,59,137,.91]]:level===1?
        [[796,322,61,145,1.16],[1191,435,101,83,1.53],[422,477,144,45,.87]]:
        [[653,399,198,108,1.02],[1041,389,164,175,.9],[1338,466,64,130,1.43]];
      return pts.map(([x,y,w,h,f],j)=>({x:x+Math.sin(phase*f+j)*w,y:y+Math.cos(phase*f*.76+j*4)*h}));
    }
    function say(text,seconds=1.7){toast=text;ttl=seconds}
    function move(p,index,dt,speed){
      const [u,v]=io.vector(index);
      const f=1-Math.exp(-dt*(index?13:8));
      p.vx+=(u*speed-p.vx)*f;p.vy+=(v*speed-p.vy)*f;
      if(Math.abs(u)>.16)p.dir=Math.sign(u);
      p.x=clamp(p.x+p.vx*dt,index?61:108,index?1539:1492);
      p.y=clamp(p.y+p.vy*dt,index?159:175,index?661:651);
    }
    function success(){
      seal=1.08;io.play(level===2?"lever":"chime");
      io.burst(sub.x,sub.y-20,gold);io.burst(dive.x,dive.y-30,cyan);
      snap=.35;
    }
    function step(dt){
      if(ended)return;
      ttl-=dt;snap-=dt;safe-=dt;
      if(seal>0){
        seal-=dt;
        if(seal<=0){
          if(done===2){ended=true;io.finish(rescue);return}
          done++;carry=power=false;meter=0;safe=1.2;far=false;ttl=0;
        }
        return;
      }
      phase+=dt;
      move(sub,0,dt,329);
      if(stun<=0)move(dive,1,dt,400);
      let span=dist(sub,dive);
      far=span>=424;
      if(span>432){
        dive.x=sub.x+(dive.x-sub.x)*432/span;
        dive.y=sub.y+(dive.y-sub.y)*432/span;
      }
      if(stun>0){
        stun=Math.max(0,stun-dt);
        if(span<149||stun===0){
          if(span<149){rescue++;say("接住你了！");io.play("chime")}
          else say("恢复啦，避开粉色水母");
          stun=0;safe=3;io.burst(dive.x,dive.y,cyan);
        }
        return;
      }
      if(safe<=0&&span>150&&hazards().some(j=>dist(dive,j)<60&&dist(sub,j)>162)){
        stun=4.2;io.play("bounce");io.burst(dive.x,dive.y,"#ff83b1");dive.vx=dive.vy=0;
        return;
      }
      const {a,b}=targets();
      const live=!a||dist(sub,a)<(level===2?90:86),near=dist(dive,b)<(level===2?84:73);
      if(level&&live!==power&&live&&!carry){io.play("tick");io.burst(a.x,a.y,gold,9)}
      power=live;
      if(level===2){
        meter=clamp(meter+dt*(live&&near?.66:-.42),0,1);
        if(meter>=1)success();
      }else if(carry){
        if(dist(sub,dive)<126)success();
      }else if(live&&near){
        carry=true;ttl=0;
        io.burst(b.x,b.y,cyan);io.play("water");
      }
    }
    function hint(){
      if(seal>0)return level===2?"快门已按下，拍到了！":"胶片已送回潜艇！";
      if(stun>0)return "潜水员触电了！开近一点救援";
      if(carry)return "拿到胶片了！靠近彼此交接";
      if(ttl>0)return toast;
      if(far)return "缆绳绷紧了，潜艇再靠近一些";
      if(level===1)return power?"贝壳打开了，快去取胶片":"潜艇停进金环，潜水员去贝壳旁";
      if(level===2)return meter>0?"稳住，等取景圈合上":"各自跟住同色取景框";
      return done?"潜艇护航，别让水母碰到潜水员":"潜水员去捡胶片，再带回潜艇";
    }
    function ring(c,p,r,col,held,t,square){
      c.save();c.translate(p.x,p.y);
      A.halo(c,0,0,r*1.69,col+(held?"91":"43"));
      A.disc(c,0,0,r,held?col+"48":"#03193461");
      if(square)A.frame(c,0,0,r,col,6);
      else{c.rotate(t*.32);c.setLineDash([21,8])}
      c.lineWidth=held?7:4;c.strokeStyle=col;
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
      c.restore();
    }
    function film(c,x,y,t){
      c.save();c.translate(x,y+Math.sin(t*3)*6);c.rotate(.17*Math.cos(t*2));
      A.halo(c,0,0,105,"#ffdf60a8");
      A.box(c,-40,-29,80,58,5,navy);A.box(c,-36,-25,72,50,3,gold);
      A.box(c,-24,-16,48,32,3,"#863f36");A.heart(c,0,0,13,milk);
      for(let j=-3;j<=3;j++)for(const k of [-1,1])A.box(c,j*9-3,k*21-2,5,4,1,navy);
      A.sparkle(c,41,-24,13+4*Math.cos(t*3),milk);A.sparkle(c,-41,22,9);
      c.restore();
    }
    function tag(c,p,text,w,col,dy){
      const x=clamp(p.x,14+w/2,1586-w/2),y=p.y+dy<110?p.y+94:p.y+dy;
      A.box(c,x-w/2,y-20,w,40,19,"#03182ceb");
      c.font='600 23px "Noto Serif SC",serif';c.textAlign="center";c.textBaseline="middle";c.fillStyle=col;c.fillText(text,x,y);
    }
    function draw(c,t){
      sea(c,t);
      c.save();c.lineCap="round";c.lineJoin="round";
      const {a,b}=targets(),moving=level===2;
      if(a&&!carry){
        c.save();c.setLineDash([6,15]);c.lineDashOffset=-t*56;
        A.line(c,[a.x,a.y,b.x,b.y],power?milk:"#fff2b672",4);c.restore();
        ring(c,a,86,gold,power,t,moving);
        if(!power&&dist(sub,a)>140){
          T.sub(c,a.x,a.y,t,1,.55,false);
          tag(c,a,"潜艇",92,gold,-111);
        }
      }
      if(!carry){
        if(moving){
          ring(c,b,84,cyan,dist(dive,b)<84,t,true);
          if(dist(dive,b)>126){T.diver(c,b.x,b.y,t,-1,.67);tag(c,b,"潜水员",110,cyan,-109)}
        }else if(level===1&&!power){
          c.save();c.translate(b.x,b.y);
          A.halo(c,0,0,106,"#65fffc75");
          T.path(c,"M-14 37Q-93 -6 -42 -30Q-32 -59 -7 -45Q11 -67 30 -43Q68 -45 62 -10Q63 11 16 37Z",
            T.grad(c,0,-50,0,39,"#caffef","#45ccd1","#374eac"),milk,3);
          for(let j=-2;j<=2;j++)A.line(c,[0,34,j*19,-36+Math.abs(j)*7],"#2a589e88",4);
          A.box(c,-17,-9,34,30,5,navy);T.path(c,"M-10 -8V-17A10 10 0 0 1 10 -17V-8",null,navy,6);
          A.disc(c,0,3,4,milk);c.restore();
        }else{
          ring(c,b,66,cyan,false,t,false);film(c,b.x,b.y,t);
        }
      }else ring(c,sub,118,gold,true,t,false);
      for(const j of hazards()){
        c.save();if(dist(sub,j)<=162)c.globalAlpha=.34;
        T.jelly(c,j.x,j.y,t);c.restore();
      }
      const span=dist(sub,dive);
      T.cable(c,sub,dive,t,far||stun>0);
      T.sub(c,sub.x,sub.y,t,sub.dir,.91);
      if(safe>0||stun>0)ring(c,dive,62,stun>0?"#ff91bc":cyan,true,t,false);
      T.diver(c,dive.x,dive.y,t,dive.dir,1,stun>0);
      if(carry){c.save();c.translate(dive.x-37*dive.dir,dive.y+24);c.scale(.65,.65);film(c,0,0,t);c.restore()}
      if(span<126){
        tag(c,sub,"靠在一起",130,milk,-94);
      }else{
        tag(c,sub,io.names[0],95,gold,-93);
        tag(c,dive,stun>0?`救我 ${Math.ceil(stun)}`:io.names[1],stun>0?123:95,stun>0?"#ffa6ac":cyan,-84);
      }
      if(moving&&meter>0){
        for(const p of [a,b]){
          c.beginPath();c.arc(p.x,p.y,100,-Math.PI*.5,2*Math.PI*meter-Math.PI*.5);
          c.strokeStyle=milk;c.lineWidth=9;c.stroke();
        }
      }
      if(snap>0&&!io.low){c.fillStyle=`rgba(255,245,204,${snap*1.38})`;c.fillRect(0,0,1600,900)}
      c.restore();
    }
    return {step,draw,hint,count:()=>done+(seal>0?1:0)};
  }

  // Recreate the anniversary print from the crew and the whale, without external assets.
  function postcard(image,people){
    image.width=1600;image.height=1040;
    const c=image.getContext("2d"),sea=T.ocean(2,false);
    c.fillStyle="#faeacd";c.fillRect(0,0,1600,1040);c.save();
    c.translate(36,36);c.scale(.955,.955);sea(c,3.6);
    A.frame(c,797,401,330,"#ffedc734",2);
    T.sub(c,676,657,1,1,1.7);T.diver(c,967,649,1,-1,1.95);
    A.heart(c,855,547,36,"#ff8e7f");A.sparkle(c,809,523,16);A.sparkle(c,907,568,13);
    c.restore();c.fillStyle="#6c372a";c.textBaseline="middle";
    c.font='600 65px "Caveat",cursive';c.fillText("Somewhere under the same sea",63,961);
    c.textAlign="right";c.font='600 41px "Noto Serif SC",serif';c.fillText(`${people[0]}  &  ${people[1]}   ·   鲸海来信`,1532,963);
  }

  function launch({root,people,play,low,progress,save,home,photo,preview=false}){
    const events=new AbortController(),listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
    const q=sel=>root.querySelector(sel),held=new Set(),touch=[null,null],sparkles=[];
    let mode,stage,swapped=false,sim,raf,clock,stamp,lag,ctx,pads,words,marks,finished;
    const btn=(id,text,solid="")=>`<button class="dive-cta ${solid}" data-tide="${id}">${text}</button>`;
    const clear=()=>{held.clear();touch.fill(null);pads?.forEach(p=>p.lastElementChild.style.transform="")};
    const stop=()=>{cancelAnimationFrame(raf);clear()};
    function dispose(){stop();events.abort();root.classList.remove("deep")}
    function namesByRole(){return swapped?[people[1],people[0]]:people}
    function vector(role){
      const i=swapped?1-role:role;
      if(touch[i])return touch[i].dir;
      const [l,r,u,d]=keys[i],dx=Number(held.has(r))-Number(held.has(l)),dy=Number(held.has(d))-Number(held.has(u));
      const len=Math.hypot(dx,dy)||1;
      return [dx/len,dy/len];
    }
    function controls(i){
      const role=swapped?1-i:i;
      return `<div class="dive-controls set-${i}" data-stick="${i}" style="--tint:${role?cyan:gold}">
        <div class="joy"><span>${i?"↑":"W"}</span><span>${i?"←":"A"}</span><span>${i?"↓":"S"}</span><span>${i?"→":"D"}</span><i></i></div>
        <div><strong>${esc(people[i])} · ${role?"潜水员":"潜艇"}</strong><p>${role?chapters[stage].dive:chapters[stage].sub}</p></div>
      </div>`;
    }
    function setup(n){
      stop();stage=n;mode="ready";clock=lag=0;finished=false;sparkles.length=0;
      const info=chapters[n];
      root.innerHTML=`<canvas class="blue-sea" width="1600" height="900" aria-label="${info.intro}"></canvas>
        <button class="go-out" data-tide="back">← 选游戏</button>
        <div class="tide-level"><small>0${stage+1} / 03</small>${info.name}<span class="marks"></span></div>
        <button class="pause" data-tide="pause" hidden>Ⅱ 暂停</button>
        ${controls(0)}${controls(1)}
        <div class="tide-task"><p>${info.intro}</p><div>${btn("swap","交换角色")}${btn("go","出发 →","lit")}</div></div>`;
      pads=[q(".set-0 .joy"),q(".set-1 .joy")];words=q(".tide-task p");marks=q(".marks");
      ctx=q("canvas").getContext("2d",{alpha:false});
      sim=scene(stage,{names:namesByRole(),play,low,vector,finish:r=>{finished={rescue:r}},
        burst:(x,y,col,n=26)=>{
          if(low)return;
          for(let j=0;j<n;j++)sparkles.push({x,y,col,dx:Math.random()*412-206,dy:Math.random()*390-260,life:.4+Math.random()*.44});
        }});
      paint(0);
    }
    function paint(dt){
      sim.draw(ctx,clock);
      const count=String(sim.count());
      if(marks.dataset.n!==count){
        marks.dataset.n=count;
        marks.innerHTML=[0,1,2].map(i=>`<i class="${i<+count?"got":""}"></i>`).join("");
      }
      if(mode==="run"){
        if(words.textContent!==sim.hint())words.textContent=sim.hint();
        for(let i=0;i<2;i++){
          const [dx,dy]=vector(swapped?1-i:i);
          pads[i].lastElementChild.style.transform=`translate(${dx*49}px,${dy*49}px)`;
        }
      }
      for(let j=sparkles.length-1;j>=0;j--){
        const s=sparkles[j];s.x+=dt*s.dx;s.y+=dt*s.dy;s.life-=dt;
        if(s.life<=0){sparkles.splice(j,1);continue}
        A.sparkle(ctx,s.x,s.y,16*s.life,s.col);
      }
    }
    function loop(now){
      if(mode!=="run")return;
      const dt=clamp((now-stamp)/1000,0,.09);lag+=dt;stamp=now;
      while(lag>=1/90&&!finished){clock+=1/90;sim.step(1/90);lag-=1/90}
      paint(dt);
      if(finished){complete();return}
      raf=requestAnimationFrame(loop);
    }
    function start(){
      const layer=q(".under-glass");
      if(layer){layer.remove();for(const node of root.children)node.inert=false}
      q(".tide-task>div")?.remove();q(".pause").hidden=false;
      mode="run";stamp=performance.now();raf=requestAnimationFrame(loop);
    }
    function panel(content,cls=""){
      for(const node of root.children)node.inert=true;
      root.insertAdjacentHTML("beforeend",`<div role="dialog" aria-modal="true" class="under-glass">
        <div class="dive-panel ${cls}">${content}</div></div>`);
      q(".under-glass .lit")?.focus({preventScroll:true});
    }
    function pause(){
      if(mode!=="run")return;
      stop();mode="pause";
      panel(`<small>ＩＩ　 /　 0${stage+1}</small><h2>${chapters[stage].name}</h2><p>${chapters[stage].intro}</p>
        <p>粉色水母会电晕潜水员。潜艇靠近可以保护或救回对方。</p>
        <p>键盘用 WASD 和方向键，触屏拖动下方两侧的摇杆。</p>
        <nav>${btn("home","选游戏")}${btn("restart","重来本幕")}${btn("go","继续 →","lit")}</nav>`);
    }
    function picture(fresh=false){
      mode="picture";
      root.innerHTML=`<div class="tide-memory${fresh?" fresh":""}"><canvas aria-label="两只猫和鲸鱼的合影"></canvas>
        <figure class="snap">${photo(24)}<figcaption>Us, in the same frame.</figcaption></figure>
        <div><small>03 / 03　 ·　 WHALE MAIL</small><h2>我们拍到鲸鱼了！</h2><p>你在镜头里，鲸鱼在我们身后。</p>
        <nav>${btn("home","回到选单")}${btn("replay","再潜一次")}${location.protocol==="file:"?btn("save","保存插画","lit"):""}</nav></div></div>`;
      postcard(q("canvas"),people);
    }
    // The shutters can be tapped up to two seconds apart, including on a single mouse.
    let shutter=[-Infinity,-Infinity];
    function pose(){
      mode="pose";shutter=[-Infinity,-Infinity];
      root.innerHTML=`<div class="tide-pose"><button class="go-out" data-tide="back">← 选游戏</button>
        <canvas aria-label="潜艇和潜水员在鲸鱼面前合影"></canvas>
        <div class="shot-controls">
          ${btn("leftLens",`${esc(people[0])}　F`)}
          <div><h2>一起按下快门</h2><p role="status">两秒内，各按一下自己的快门</p></div>
          ${btn("rightLens",`J　${esc(people[1])}`)}
        </div></div>`;
      postcard(q("canvas"),people);
      const buttons=[q("[data-tide=leftLens]"),q("[data-tide=rightLens]")],msg=q(".shot-controls p");
      function wait(now){
        if(mode!=="pose")return;
        const armed=shutter.map(t=>now-t<2000);
        buttons.forEach((b,i)=>{
          b.classList.toggle("lit",armed[i]);
          b.style.setProperty("--remain",clamp((shutter[i]+2000-now)/2000,0,1));
        });
        const text=armed.some(Boolean)?`${people[armed[0]?1:0]}，快按快门！`:"两秒内，各按一下自己的快门";
        if(msg.textContent!==text)msg.textContent=text;
        raf=requestAnimationFrame(wait);
      }
      wait(performance.now());
    }
    function shoot(i){
      if(mode!=="pose")return;
      shutter[i]=performance.now();
      if(shutter[i]-shutter[1-i]<=2000){
        cancelAnimationFrame(raf);play("lever");progress=3;save(progress);picture(true);
      }
    }
    function complete(){
      stop();mode="next";play("chime");
      if(stage===2){pose();return}
      progress=Math.max(progress,stage+1);save(progress);
      const rescue=finished.rescue?`　·　救援 ${finished.rescue} 次`:"";
      panel(`<figure class="snap">${photo(stage===0?10:13)}<figcaption>${["Into the blue","Hold my hand"][stage]}</figcaption></figure>
        <div><small>第 ${stage+1} 幕　·　收回 3 张胶片${rescue}</small><h2>${chapters[stage].name}</h2>
        <p>${chapters[stage].memory}</p><nav>${btn("home","稍后继续")}${btn("next",`下一幕 · ${chapters[stage+1].name} →`,"lit")}</nav></div>`,"with-print");
    }
    function action(id){
      play("tick");
      if(id==="home"){dispose();home()}
      else if(id==="back"){
        if(mode==="run")pause();
        else if(mode==="pause")start();
        else{dispose();home()}
      }else if(id==="pause")pause();
      else if(id==="swap"){swapped=!swapped;setup(stage)}
      else if(id==="go"&&(mode==="pause"||mode==="ready"))start();
      else if(id==="restart"){setup(stage);start()}
      else if(id==="next")setup(stage+1);
      else if(id==="leftLens"||id==="rightLens")shoot(id==="leftLens"?0:1);
      else if(id==="replay")setup(0);
      else if(id==="save"){
        const link=document.createElement("a");
        link.href=q("canvas").toDataURL("image/jpeg",.95);link.download="鲸海来信.jpg";link.click();
      }
    }
    function keyboard(e){
      const code=e.code;
      if(keys.some(group=>group.includes(code))){
        e.preventDefault();if(mode==="run"&&!e.repeat)held.add(code);return;
      }
      if(e.repeat)return;
      if(mode==="pose"&&(code==="KeyF"||code==="KeyJ")){e.preventDefault();action(code==="KeyF"?"leftLens":"rightLens")}
      else if(e.key==="Escape"){e.preventDefault();action("back")}
      else if(code==="KeyP"&&(mode==="run"||mode==="pause")){e.preventDefault();action(mode==="run"?"pause":"go")}
      else if((code==="Space"||code==="Enter")&&!document.activeElement.matches("button")){
        e.preventDefault();if(mode==="ready")action("go");else if(mode==="next")action("next");
      }
    }
    root.classList.add("deep");
    listen(root,"click",e=>{
      const b=e.target.closest("[data-tide]");
      if(b&&!b.closest("[inert]"))action(b.dataset.tide);
    });
    listen(window,"keyup",e=>held.delete(e.code));
    listen(window,"blur",pause);
    listen(window,"resize",()=>{if(innerWidth/innerHeight<=1.2)pause()});
    listen(document,"visibilitychange",()=>{if(document.hidden)pause()});
    function slide(e){
      const i=touch.findIndex(v=>v?.id===e.pointerId);if(i<0)return;
      const rect=pads[i].getBoundingClientRect();
      const dx=e.clientX-rect.x-rect.width/2,dy=e.clientY-rect.y-rect.height/2;
      const len=Math.hypot(dx,dy),norm=Math.max(len,rect.width*.32);
      touch[i].dir=len<rect.width*.06?[0,0]:[dx/norm,dy/norm];
    }
    listen(root,"pointerdown",e=>{
      const target=e.target.closest("[data-stick]");
      if(!target||mode!=="run"||e.button!==0)return;
      const i=Number(target.dataset.stick);if(touch[i])return;
      e.preventDefault();target.setPointerCapture(e.pointerId);
      touch[i]={id:e.pointerId};slide(e);
    });
    listen(root,"pointermove",slide);
    for(const type of ["pointerup","pointercancel","lostpointercapture"])listen(root,type,e=>{
      const i=touch.findIndex(v=>v?.id===e.pointerId);if(i>=0)touch[i]=null;
    });
    if(preview)picture();else setup(progress<3?progress:0);
    return {keyboard,dispose};
  }
  return {launch,names};
})();
