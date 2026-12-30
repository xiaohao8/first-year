// 每张原片独立调色。显影进度只对应下一张待洗的相纸。
const surface="perspective(870px) rotateX(47deg) rotateZ(-5deg)";
const stocks=["原色","暖调","银盐"];
function mountLabSteps(view){
  const labels={contact:"选片",lightbox:"灯箱",print:"冲洗",wall:"照片墙"};
  const steps=Object.entries(labels).map(([key,name],i)=>
    `<li ${view===key?'aria-current="step"':""}><small>${pad(i+1)}</small>${name}</li>`);
  scene.insertAdjacentHTML("beforeend",`<ol class="lab-steps" aria-label="暗房步骤">${steps.join("")}</ol>`);
}
// 只有已冲洗的相纸可翻面；空夹子下的底片标出剩余的顺序。
function showClips(){
  const line=$("#clothesline");
  line.querySelectorAll(".queued").forEach(el=>el.remove());
  selected().forEach((f,i)=>{
    if(i<state.dryCount||i===state.dryCount&&state.wet?.amount===1)return;
    const {x,y,a}=pegPosition(i);
    line.insertAdjacentHTML("beforeend",`<div class="queued" aria-hidden="true" style="left:${x+38.5}px;top:${y}px;rotate:${a}deg">
      ${img(f)}<small>${pad(i+1)}</small><i class="peg"></i></div>`);
  });
}
function restoreLab(s){
  const wet=s.wet;
  s.manual=!!s.manual;
  s.wet=wet&&s.manual&&s.dryCount<s.selected.length&&wet.id===s.selected[s.dryCount]?
    {id:wet.id,amount:clamp(Number(wet.amount)||0,0,1)}:null;
  if(!s.tones||typeof s.tones!=="object")s.tones={};
  if(!Array.isArray(s.layout)||s.layout.length!==10||
    s.layout.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))s.layout=null;
  s.bookmark=clamp(s.bookmark|0,0,25);
}
function tone(id){
  const item=state.tones[id];
  return {ev:clamp(item?.ev|0,-2,2),stock:clamp(item?.stock|0,0,2)};
}
function printFilter(id){
  const {ev,stock}=tone(id);
  const look=[""," sepia(.43) saturate(1.25) contrast(1.04)"," grayscale(1) contrast(1.14)"][stock];
  return `brightness(${Math.pow(2,ev*.23).toFixed(3)})${look}`;
}
function printImage(f){
  return `<img alt="${esc(f.alt)}" draggable="false" src="${esc(f.img)}" style="filter:${printFilter(f.id)}">`;
}
function placeSheet(f){
  scene.insertAdjacentHTML("beforeend",`<div class="paper washing">${printImage(f)}</div>`);
  return $(".washing");
}
function mountLab(){
  scene.insertAdjacentHTML("beforeend",`<aside class="lab-card paper" lang="zh-CN" aria-label="相纸设置">
    <div class="lab-modes"><button data-act="mode" data-n="0">快速冲洗</button><button data-act="mode" data-n="1">亲手冲洗</button></div>
    <div class="proof">
      <div class="proof-img"></div>
      <div><small>TEST PRINT</small><b></b><span></span></div>
    </div>
    <label for="exposure">曝光 <output for="exposure"></output></label>
    <input type="range" min="-2" max="2" step="1" id="exposure" aria-label="曝光补偿">
    <div class="stocks">${stocks.map((name,i)=>`<button data-act="stock" data-n="${i}">${name}</button>`).join("")}</div>
    </aside>
    <div class="develop-guide" lang="zh-CN"></div>
    <div class="dry-target" hidden><i class="peg"></i>挂在这里</div>
    <button class="finish-now" data-act="finish-now" hidden>一键完成这张 →</button>`);
  const slider=$("#exposure");
  slider.oninput=()=>{
    if(busy||state.wet||state.dryCount>=4)return;
    const id=state.selected[state.dryCount];
    state.tones[id]={...tone(id),ev:+slider.value};
    showProof();play("tick");
  };
  slider.onchange=save;
  if(state.wet)placeSheet(selected()[state.dryCount]).classList.add("bath");
  bindTray();
}
function showProof(){
  const f=selected()[state.dryCount];if(!f)return;
  const {ev,stock}=tone(f.id);
  const label=(ev>0?"+":"")+(ev/2).toFixed(1)+" EV";
  const thumb=$(".proof-img");
  if(thumb.dataset.id!==String(f.id)){
    thumb.innerHTML=printImage(f);thumb.dataset.id=f.id;
    $(".proof b").textContent=f.title;
    $(".proof span").textContent=`№ ${pad(f.id)}  ·  ${pad(state.dryCount+1)} / ${pad(state.selected.length)}`;
  }
  thumb.firstChild.style.filter=printFilter(f.id);
  $(".lab-card output").textContent=label;
  const slider=$("#exposure");slider.value=ev;slider.setAttribute("aria-valuetext",label);
  $$(".stocks button").forEach((b,i)=>b.setAttribute("aria-pressed",stock===i));
}
function labAction(b){
  if(busy||queueEmpty())return;
  if(state.wet){
    if(b.dataset.act==="finish-now")hangPrint();
    return;
  }
  const n=+b.dataset.n,id=state.selected[state.dryCount];
  if(b.dataset.act==="mode")state.manual=!!n;
  else if(b.dataset.act==="stock")state.tones[id]={...tone(id),stock:n};
  play("tick");printProgress();save();
}
function refreshLab(){
  const done=queueEmpty(),wet=state.wet,ready=wet?.amount===1;
  $(".lab-card").hidden=done;
  $(".develop-guide").hidden=done||busy;
  $(".finish-now").hidden=!wet||busy;
  $(".dry-target").hidden=!ready;
  scene.classList.toggle("hand-wash",state.manual);
  scene.classList.toggle("soaking",!!wet);
  scene.classList.toggle("can-hang",ready);
  if(done)return;
  showProof();
  $$(".lab-card button,.lab-card input").forEach(el=>el.disabled=!!wet||busy);
  $$(".lab-modes button").forEach((b,i)=>b.setAttribute("aria-pressed",Number(state.manual)===i));
  if(busy)return;
  const guide=$(".develop-guide");
  const verb=ready?"夹起相纸":wet?"左右摇盘":state.manual?"放入相纸":"快速冲洗";
  $(".tray").setAttribute("aria-label",verb);
  if(!wet){
    guide.innerHTML="";
    return;
  }
  if(ready){
    const pos=pegPosition(state.dryCount);
    Object.assign($(".dry-target").style,{left:pos.x+"px",top:pos.y+"px"});
    guide.innerHTML="<b>向上拖动相纸，挂到晾绳</b>";
    setHint("夹起晾晒 ↑","wash");
  }else{
    guide.innerHTML='<b>左右拖动药水盘</b><div class="wash-meter"><i></i></div><span></span>';
    setHint("摇一下 ↔","wash");
  }
  revealSheet();
}
function revealSheet(){
  const {amount:t,id}=state.wet;
  const photo=$(".washing img"),meter=$(".wash-meter i");
  photo.style.opacity=.075+.925*t;
  photo.style.filter=`${printFilter(id)} sepia(${1-t}) brightness(${2.35-1.35*t}) blur(${(1-t)*7}px) contrast(${.4+.6*t})`;
  if(meter){
    meter.style.width=`${t*100}%`;
    $(".develop-guide span").textContent=`显影 ${Math.round(t*100)}%`;
  }
}
function agitate(amount,dx=0){
  const wet=state.wet;
  if(!wet||wet.amount===1||busy)return;
  const prev=wet.amount;
  wet.amount=Math.min(1,prev+amount);
  if(!dx||Math.floor(wet.amount*4)!==Math.floor(prev*4)){
    play("water");
    const liquid=$(".liquid");
    liquid.insertAdjacentHTML("beforeend",'<i class="wave"></i>');
    const wave=liquid.lastChild;
    wave.style.left=dx<0?"65%":"35%";
    motion(wave,[{scale:".15",opacity:.86},{scale:"2.3",opacity:0}],800).then(()=>wave.remove());
  }
  if(!reduced.matches){
    const zone=$(".tray-zone");
    if(dx)zone.style.rotate=clamp(dx*.16,-4,4)+"deg";
    else motion(zone,[{rotate:"0deg"},{rotate:"-4deg"},{rotate:"3deg"},{rotate:"0deg"}],450);
  }
  if(wet.amount===1){
    $(".tray-zone").style.rotate="";play("chime");printProgress();
  }else revealSheet();
  if(!dx||wet.amount===1)save();
}
function bindTray(){
  const zone=$(".tray-zone");
  let drag=null;
  zone.onpointerdown=e=>{
    if(!state.wet||moving||busy||modalKind||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,hang:state.wet.amount===1,moved:false};
  };
  zone.onpointermove=e=>{
    if(!drag||!state.wet||drag.id!==e.pointerId)return;
    const dx=(e.clientX-drag.x)/fit;
    if(!drag.moved&&Math.hypot(dx,(e.clientY-drag.y)/fit)<10)return;
    if(!drag.moved){zone.setPointerCapture(e.pointerId);drag.moved=true;tap=null}
    if(drag.hang)liftWithTongs(drag,e);
    else if(Math.abs(dx)>.5)agitate(Math.abs(dx)/940,dx);
    drag.x=e.clientX;
  };
  zone.onpointerup=zone.onpointercancel=zone.onlostpointercapture=e=>{
    if(!drag||e.pointerId!==drag.id||e.type==="lostpointercapture"&&e.target!==zone)return;
    const g=drag;drag=null;zone.style.rotate="";
    if(!g.moved)return;
    if(g.lifting)releaseSheet(g.atLine&&e.type==="pointerup");
    if(g.atLine&&e.type==="pointerup")hangPrint();
    else save();
  };
}
function liftWithTongs(g,e){
  if(!g.lifting&&g.type==="tongs"&&!g.target?.matches(".tray-zone"))return;
  if(!g.lifting){g.lifting=true;play("water")}
  const rect=stage.getBoundingClientRect();
  const x=clamp((e.clientX-rect.left)/fit,140,1460),y=clamp((e.clientY-rect.top)/fit,80,760);
  const sheet=$(".washing");
  sheet.classList.add("lifted");
  sheet.style.translate=`${x-800}px ${y-619+42}px`;
  g.atLine=y<385;
  $(".dry-target").classList.toggle("near",g.atLine);
}
function releaseSheet(attach){
  const sheet=$(".washing");
  if(!sheet)return;
  if(attach){
    const [x,y]=sheet.style.translate.split(" ");
    sheet.dataset.lifted=`translate(${x},${y||"0px"}) rotate(-6deg)`;
  }
  sheet.classList.remove("lifted");sheet.style.translate="";
  $(".dry-target").classList.remove("near");
}

// 记录墙上十张相纸的位置和叠放顺序，图钉、红线随相纸一起移动。
function arrangeWall(base,chain){
  const buttons=$$(".pin-photo"),pins=$$(".pin"),thread=$(".thread path");
  const defaults=()=>base.map(([x,y],i)=>[x,y,i]);
  let layout=state.layout||defaults(),grab=null;
  function redraw(){
    const points=layout.map(([x,y,z],i)=>{
      const [,,w,h,deg]=base[i],angle=deg*Math.PI/180;
      const el=buttons[i];
      el.style.setProperty("--x",x+"px");el.style.setProperty("--y",y+"px");el.style.zIndex=1+z;
      return [x+w/2+(h/2-15)*Math.sin(angle),y+h/2-(h/2-15)*Math.cos(angle)];
    });
    for(const p of pins){
      const [x,y]=points[p.dataset.index];p.style.left=x+"px";p.style.top=y+"px";
    }
    thread.setAttribute("d",chain.map((n,i)=>{
      const [x,y]=points[n];
      if(!i)return `M${x} ${y}`;
      const [px,py]=points[chain[i-1]];
      return `Q${(x+px)/2+3} ${(y+py)/2+10} ${x} ${y}`;
    }).join(" "));
    const [ax,ay]=points[7],[bx,by]=points[8];
    Object.assign($(".wall-heart").style,{left:(ax+bx)/2-31+"px",top:(ay+by)/2-31+"px"});
  }
  function move(i,x,y){
    const [,,w,h]=base[i],z=layout[i][2];
    for(const p of layout)if(p[2]>z)p[2]--;
    layout[i]=[Math.round(clamp(x,44,1556-w)),Math.round(clamp(y,91,783-h)),9];
    redraw();
  }
  function commit(){state.layout=layout;save();play("paper")}
  buttons.forEach((el,i)=>{
    let dragged=false;
    el.title="轻点读日记 · 拖动或用方向键摆放";
    el.onpointerdown=e=>{
      if(moving||!e.isPrimary||e.button!==0)return;
      dragged=false;grab={id:e.pointerId,left:layout[i][0],top:layout[i][1],x:e.clientX,y:e.clientY};
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove=e=>{
      if(!grab||grab.id!==e.pointerId)return;
      const dx=(e.clientX-grab.x)/fit,dy=(e.clientY-grab.y)/fit;
      if(!dragged&&Math.hypot(dx,dy)<12)return;
      dragged=true;tap=null;el.classList.add("lifting");
      move(i,grab.left+dx,grab.top+dy);
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      if(!grab||grab.id!==e.pointerId)return;
      grab=null;el.classList.remove("lifting");
      if(dragged)commit();
    };
    el.onclick=e=>{if(dragged&&e.detail){e.stopPropagation();e.preventDefault()}dragged=false};
    el.onkeydown=e=>{
      const dir={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!dir)return;
      e.preventDefault();e.stopPropagation();
      move(i,layout[i][0]+dir[0]*20,layout[i][1]+dir[1]*20);commit();
    };
  });
  $('[data-act="reset-wall"]').onclick=()=>{layout=defaults();redraw();commit()};
  redraw();
}
