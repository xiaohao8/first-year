function gameTicket(){
  return `<button class="game-ticket" data-act="games" lang="zh-CN" aria-keyshortcuts="G">
    <span><svg viewBox="0 0 78 58" aria-hidden="true">
      <path d="M21 11Q10 10 7 24L3 42Q2 55 13 52L25 41H53L65 52Q76 55 75 42L71 24Q68 10 57 11Z"/>
      <path d="M15 27H29M22 20V34M39 11V6Q39 2 45 2H50"/>
      <circle cx="53" cy="30" r="3"/><circle cx="62" cy="22" r="3"/></svg>
      <b>双人小游戏<small>ADMIT TWO · G</small></b></span></button>`;
}

function mountGames({scene,players,frames,scores,onRecord,exitLabel,exit,blocked,play,reduced}){
  const menu=[
    {title:"屋顶同行",mode:"合作",line:"互相搭桥，带两只小猫回家",rule:"踩亮同色踏板，给对方搭桥",
      keys:[["KeyA","KeyD","KeyW"],["ArrowLeft","ArrowRight","ArrowUp"]],labels:["←","→","跳"],
      photo:23,caption:"Two little cats",note:"挤一挤，刚好住下两只猫。",color:"#963c29",tilt:-4},
    {title:"追光快门",mode:"合作",line:"一横一竖，合拍六颗飞星",rule:"一人左右，一人上下，合力对焦",
      keys:[["KeyA","KeyD"],["ArrowUp","ArrowDown"]],labels:["←","→","↑","↓"],
      photo:18,caption:"Caught in the light",note:"那一秒的风，也被我们拍下来了。",color:"#205753",tilt:1},
    {title:"月亮对拍",mode:"对战",line:"接住月亮，蓄力打个扣杀",rule:"上下接球，按住蓄力键打出重击",
      keys:[["KeyW","KeyS","KeyD"],["ArrowUp","ArrowDown","ArrowLeft"]],labels:["↑","↓","蓄力"],
      photo:8,caption:"Our little moon",note:"今晚的月亮，谁赢都分你一半。",color:"#80314a",tilt:4}
  ];
  const A=GameArt,host=document.createElement("div"),events=new AbortController();
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:events.signal});
  const find=selector=>host.querySelector(selector);
  const best=[null,null,null],hands=new Map(),pressed=new Set(),taps=new Set(),sparks=[];
  let dive=null,chapters=[1,2,3].includes(scores?.[3])?scores[3]:0;
  const saveScores=()=>onRecord([...best,chapters]);
  const printCount=()=>best.filter(v=>v!==null).length+Number(chapters===3);
  let view,index,board,ctx,backdrop,game,timer=0,frameId=0,stamp=0,accumulator=0,finished=null;
  let pads=[],output,instruction,previous="",previousHint="";
  best.forEach((_,i)=>{
    const n=scores?.[i];
    if(Number.isFinite(n)&&n>=0)best[i]=n;
  });
  host.className="arcade";host.lang="zh-CN";scene.append(host);
  scene.setAttribute("aria-label","双人小游戏");
  const outButton=text=>`<button class="go-out" data-game="back"><span>←</span>${text}</button>`;
  const action=(key,text,kind="primary")=>`<button data-game="${key}" class="${kind}">${text}</button>`;
  const timeText=t=>`${String(Math.floor(t/60)).padStart(2,"0")}:${String(Math.floor(t%60)).padStart(2,"0")}.${Math.floor(t*10)%10}`;
  const record=i=>i===2?`最长 ${best[i]} 拍`:`最快 ${timeText(best[i])}`;
  const framePhoto=n=>`<img src="${esc(frames[n-1].img)}" alt="${esc(frames[n-1].alt)}">`;
  const photo=i=>framePhoto(menu[i].photo);
  function souvenir(i,locked=false){
    return `<span class="snap">${locked?'<span class="locked">?</span>':photo(i)}<em>${menu[i].caption}</em></span>`;
  }
  function clearInput(){
    pressed.clear();taps.clear();hands.clear();
    for(const pad of pads)pad.classList.remove("on");
  }
  function stop(){
    cancelAnimationFrame(frameId);clearInput();dive?.dispose();dive=null;
    host.classList.remove("diving-cover");
  }
  function home(){
    stop();view="home";pads=[];board=game=ctx=backdrop=null;
    const resume=chapters===1||chapters===2;
    host.classList.add("diving-cover");
    host.innerHTML=`<canvas class="blue-sea" width="1600" height="900" aria-hidden="true"></canvas>`+outButton(`回到${exitLabel}`)+`
      <button class="dive-album collection-link" data-game="album"><span aria-hidden="true">▣</span> 纪念照　${printCount()} / 4</button>
      <div class="dive-lead">
        <p class="dive-kicker">双人冒险　/　${resume?`第 ${chapters+1} 幕 · ${Tide.names[chapters]}`:"全三幕"}</p>
        <h1>鲸海来信</h1><em>Whale Mail</em>
        <p>你开潜艇，我去捡回沉入海底的胶片。<br>等鲸鱼游过来，我们一起按下快门。</p>
        <button class="dive-cta lit" data-game="dive">${resume?"继续潜航":chapters===3?"再次潜航":"一起出发"}　→</button>
        ${chapters===3?`<button class="dive-recall" data-game="picture">查看合影</button>`:""}
      </div>
      <div class="short-games"><header><span>双人小游戏</span><i></i><small>PLAY FOR TWO</small></header>
        <div>${menu.map((m,i)=>`
        <button class="admit" data-game="${i}" aria-keyshortcuts="${i+1}">
          <span class="art"><canvas aria-hidden="true"></canvas></span>
          <span><small>0${i+1}　/　${m.mode}</small><strong>${m.title}</strong><span>${best[i]===null?m.line:record(i)}</span></span>
        </button>`).join("")}</div></div>`;
    host.querySelectorAll(".art canvas").forEach(A.poster);
    const c=find(".blue-sea").getContext("2d",{alpha:false}),sea=TideArt.ocean(2,reduced.matches);
    let last=-100;
    function swim(now){
      if(view!=="home")return;
      if(now-last>=33){TideArt.cover(c,sea,reduced.matches?0:now/1000);last=now}
      if(!reduced.matches)frameId=requestAnimationFrame(swim);
    }
    swim(performance.now());
  }
  function openDive(preview){
    stop();view="dive";pads=[];
    dive=Tide.launch({root:host,people:players,play,low:reduced.matches,home,photo:framePhoto,
      progress:chapters,save:n=>{chapters=n;saveScores()},preview});
  }
  function overlay(content,cls=""){
    for(const el of host.children)el.inert=true;
    host.insertAdjacentHTML("beforeend",`<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="game-head">
      <div class="slip paper ${cls}">${content}</div></div>`);
    find(".overlay .primary")?.focus({preventScroll:true});
  }
  function album(){
    view="album";cancelAnimationFrame(frameId);
    overlay(`<div class="mono">AFTER THE GAME &nbsp; / &nbsp; 04 PRINTS</div>
      <h2 id="game-head">我们的纪念照</h2>
      <div class="album"><button class="record" data-game="${chapters===3?"picture":"dive"}">
        <span class="snap">${chapters===3?framePhoto(24):'<span class="locked">?</span>'}<em>Whale Mail</em></span>
        <b>鲸海来信</b><small>${chapters===3?"查看合影 →":`已完成 ${chapters} / 3 幕`}</small></button>
      ${menu.map((m,i)=>`
        <button class="record" data-game="${i}">${souvenir(i,best[i]===null)}<b>${m.title}</b>
        <small>${best[i]===null?"完成一局解锁 →":record(i)+" · 再玩"}</small></button>`).join("")}</div>
      <div class="choices">${action("home","回到选单")}</div>`);
  }
  function padHTML(m,i){
    const player=esc(players[i]);
    const arrows={ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→"};
    return `<div class="pad p${i+1}"><span class="player"><small>${i+1}P</small>${player}</span>
      <div class="keys">${m.keys[i].map((code,j)=>{
        const title=m.labels[index===1?i*2+j:j],arrow=Object.values(arrows).includes(title);
        const key=arrows[code]||code.slice(-1);
        return `<button class="key ${title==="蓄力"?"boost":""}" data-key="${code}" aria-label="${player} ${title} ${key}" tabindex="-1">
          <span class="${arrow?"dir":""}">${title}</span><small>${code.startsWith("Arrow")?("方向"+key):key}</small></button>`;
      }).join("")}</div></div>`;
  }
  function choose(i){
    stop();view="ready";index=i;timer=0;finished=null;accumulator=0;
    const m=menu[i];
    const firstHint=navigator.maxTouchPoints?"按住方向键，向上滑也能跳":"走到爱心门前会合";
    host.innerHTML=outButton("选游戏")+`
      <div class="game-name"><h2>${m.title}</h2><p>${m.rule}</p></div>
      <button class="pause" data-game="pause" hidden>Ⅱ 暂停</button>
      <div class="screen"><canvas width="1440" height="552" role="img" aria-label="${m.line}"></canvas></div>
      ${padHTML(m,0)}${padHTML(m,1)}
      <div class="action-box">${action("play",navigator.maxTouchPoints?"开始游戏":"开始 <small>SPACE</small>")}<p>${[firstHint,"框住飞星，停留半秒","谁先得 5 分，谁赢"][i]}</p></div>`;
    board=find(".screen canvas");ctx=board.getContext("2d",{alpha:false});
    backdrop=document.createElement("canvas");backdrop.width=board.width;backdrop.height=board.height;
    A.background(backdrop.getContext("2d"),index,false);
    pads=[...host.querySelectorAll(".key")];sparks.length=0;
    game=DarkroomGames[i]({
      axis:p=>Number(down(p,1))-Number(down(p,0)),down,tap:(p,j)=>taps.has(m.keys[p][j]),
      burst,sound:play,finish:(data={})=>{finished=data},reduced:reduced.matches,
      charge:(p,value)=>pads[p*3+2].style.setProperty("--charge",value.toFixed(2))
    });
    draw();
  }
  function start(){
    if(view==="paused"){
      find(".overlay").remove();
      for(const el of host.children)el.inert=false;
    }else{
      find(".action-box").innerHTML="<output aria-live='off'></output><p></p>";
      output=find("output");instruction=find(".action-box p");
      previous=previousHint="";
    }
    find(".pause").hidden=false;
    view="playing";stamp=performance.now();status();frameId=requestAnimationFrame(loop);
  }
  function pause(){
    if(view!=="playing")return;
    stop();view="paused";
    overlay(`<div class="mono">INTERMISSION &nbsp; / &nbsp; 0${index+1}</div>
      <h2 id="game-head">暂停一下</h2><p>${menu[index].rule}</p><p>${game.hint()}</p>
      <div class="choices">${action("home","选游戏","secondary")}${action("restart","重新开始","secondary")}${action("play","继续游戏")}</div>`);
  }
  function result(){
    stop();view="result";
    const m=menu[index],duel=index===2,n=duel?finished.longest:Math.floor(timer*10)/10;
    const first=best[index]===null,better=first||(duel?n>best[index]:n<best[index]);
    if(better){
      best[index]=n;
      saveScores();
    }
    const title=duel?`${esc(players[finished.winner])} 获胜！`:index?"六颗星，都拍到了！":"两只小猫到家了！";
    const points=duel?`${finished.scores.join(" : ")}　最长对拍 ${n} 拍`:`用时 ${timeText(n)}`;
    const count=printCount();
    const summary=first?`收集进度 ${count} / 4`:better?"新纪录！":record(index);
    const next=first&&best.every(v=>v!==null)?action("complete","看纪念照 →"):action("next","下一场 →");
    play("chime");
    overlay(`${souvenir(index)}<div><div class="mono">PRINT 0${index+1} &nbsp; / &nbsp; ${first?"新纪念照":"纪念照"}</div>
      <h2 id="game-head">${title}</h2>
      <p>${points}　·　${summary}</p>
      <p class="line">${m.note}</p>
      <div class="choices">${action("home","选游戏","secondary")}${action("restart","再来一局","secondary")}${next}</div></div>`,"result");
  }
  function status(){
    const progress=game.progress(),hint=game.hint();
    const text=index===2?`<b>${progress[0]}</b>　:　<b>${progress[1]}</b>`:`${progress}　${timeText(timer)}`;
    if(previous!==text){output.innerHTML=text;previous=text}
    if(previousHint!==hint){instruction.textContent=hint;previousHint=hint}
  }
  function burst(x,y,color,n=14){
    if(reduced.matches)return;
    for(let i=0;i<n;i++){
      const angle=Math.random()*Math.PI*2,speed=Math.random()*271+56;
      sparks.push({x,y,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed-87,color,life:.32+Math.random()*.38});
    }
  }
  function draw(){
    ctx.drawImage(backdrop,0,0);
    game.draw(ctx,timer);
    for(const p of sparks)A.sparkle(ctx,p.x,p.y,p.life*16,p.color);
  }
  function loop(now){
    if(view!=="playing")return;
    const dt=Math.min(.1,Math.max(0,(now-stamp)/1000)),step=1/120;
    stamp=now;accumulator+=dt;
    while(accumulator>=step&&!finished){
      timer+=step;game.step(step);taps.clear();accumulator-=step;
    }
    for(let i=sparks.length-1;i>=0;i--){
      const p=sparks[i];p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=460*dt;p.life-=dt;
      if(p.life<=0)sparks.splice(i,1);
    }
    draw();status();
    if(finished)result();else frameId=requestAnimationFrame(loop);
  }
  function back(){
    if(view==="home")exit();
    else if(view==="playing")pause();
    else if(view==="paused")start();
    else home();
  }
  function activate(act){
    if(blocked())return;
    play("tick");
    if(act==="back")back();
    else if(act==="home")home();
    else if(act==="dive"||act==="picture")openDive(act==="picture");
    else if(act==="album")album();
    else if(act==="complete"){home();album()}
    else if(act==="pause")pause();
    else if(act==="play")start();
    else if(act==="restart"){choose(index);start()}
    else if(act==="next"){
      const choices=[(index+1)%3,(index+2)%3];
      choose(choices.find(i=>best[i]===null)??choices[0]);
    }
    else if(/^[012]$/.test(act))choose(Number(act));
  }
  // A key remains depressed until both the last touching finger and the keyboard release it.
  function held(code){
    if(pressed.has(code))return true;
    for(const v of hands.values())if(v.code===code)return true;
    return false;
  }
  function down(p,j){return held(menu[index].keys[p][j])}
  function updateKeys(){
    for(const b of pads)b.classList.toggle("on",held(b.dataset.key));
  }
  function keyDown(e){
    if(dive){dive.keyboard(e);return}
    if(view==="home"&&(e.code==="Space"||e.key==="Enter")&&!e.repeat&&!document.activeElement.matches("button")){
      e.preventDefault();activate("dive");return;
    }
    const code=e.code;
    if(pads.some(b=>b.dataset.key===code)){
      e.preventDefault();
      if(view==="playing"&&!e.repeat){
        pressed.add(code);taps.add(code);updateKeys();
      }
      return;
    }
    if(e.repeat)return;
    if(e.key==="Escape"){e.preventDefault();activate("back");return}
    if(view==="home"&&/^[123]$/.test(e.key)){activate(String(Number(e.key)-1));return}
    if(code==="KeyP"&&(view==="playing"||view==="paused")){activate(view==="playing"?"pause":"play");return}
    if((code==="Space"||e.key==="Enter")&&!document.activeElement.matches("button")){
      e.preventDefault();
      if(view==="ready"||view==="paused")activate("play");
    }
  }
  listen(window,"keyup",e=>{if(pressed.delete(e.code))updateKeys()});
  listen(host,"click",e=>{
    const button=e.target.closest("[data-game]");
    if(button&&!button.inert)activate(button.dataset.game);
  });
  listen(host,"pointerdown",e=>{
    const b=e.target.closest("[data-key]");
    if(!b||e.button!==0||blocked())return;
    e.preventDefault();
    if(view!=="playing")return;
    b.setPointerCapture(e.pointerId);
    const code=b.dataset.key;
    const jump=index===0&&e.pointerType!=="mouse"&&b.querySelector(".dir")?
      (b.closest(".p2")?"ArrowUp":"KeyW"):null;
    hands.set(e.pointerId,{code,jump,start:e.clientY,swiped:false});
    taps.add(code);updateKeys();
  });
  // Both people can run and jump with one thumb each on a small screen.
  listen(host,"pointermove",e=>{
    const hand=hands.get(e.pointerId);
    if(!hand?.jump)return;
    const distance=hand.start-e.clientY;
    if(distance<9)hand.swiped=false;
    if(distance>=22&&!hand.swiped){
      hand.swiped=true;taps.add(hand.jump);
    }
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"]){
    listen(host,type,e=>{if(hands.delete(e.pointerId))updateKeys()});
  }
  listen(host,"contextmenu",e=>e.preventDefault());
  listen(window,"blur",pause);
  listen(document,"visibilitychange",()=>{if(document.hidden)pause()});
  listen(window,"resize",()=>{if(innerWidth/innerHeight<=1.2)pause()});
  home();
  return {keyDown,destroy(){stop();events.abort()}};
}
