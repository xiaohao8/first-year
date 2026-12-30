// selected 的前 dryCount 张已上晾绳，湿相纸（如有）紧跟其后。
function queueEmpty(){
  return state.dryCount>=state.selected.length;
}
function removePrint(id){
  const i=state.selected.indexOf(id);
  if(i<0)return;
  if(i<state.dryCount)state.dryCount--;
  if(state.wet?.id===id)state.wet=null;
  state.selected.splice(i,1);
  state.prints=state.selected.slice(0,state.dryCount).map(id=>({id,status:"dry"}));
  state.viewed=state.viewed.filter(n=>n!==id);
  state.layout=null;
}
function drawOrder(changed){
  const count=state.selected.length;
  const slots=Array.from({length:4},(_,i)=>{
    const id=state.selected[i],f=contact.frames[id-1];
    if(!f)return `<span class="empty-slot">${pad(i+1)}</span>`;
    const label=i<state.dryCount?"已洗":state.wet?.id===id?"显影中":pad(i+1);
    return `<button data-act="remove-print" data-n="${id}" aria-label="移除${esc(f.title)}" title="移除${esc(f.title)}">
      ${img(f)}<small>${label}</small><i>×</i></button>`;
  });
  $(".order-slip").innerHTML=`<header>冲印单 <b>${count} / 4</b></header>
    <div class="order-slots">${slots.join("")}</div>
    ${count<4?`<button data-act="pick-rest">${count?"帮我补满":"帮我选四张"} ↗</button>`:'<span class="order-ready">已选满 ✓</span>'}`;
  $(".contact-count").textContent="";
  $("#contact-link").innerHTML=count?
    `<button class="inspect-order" data-act="darkroom">灯箱看图 ↗</button>`+
      labButton("print",queueEmpty()?"看晾绳":state.wet?"继续显影":"去药水盘","ПРОЯВКА"):
    "";
  if(count&&!queueEmpty()&&!state.wet){
    setHint("直接洗「"+contact.frames[state.selected[state.dryCount]-1].title+"」 →","quick-wash");
  }else setHint(scene.dataset.mode==="erase"?"点已圈的照片取消":count?"点左侧缩略图可移除":"点喜欢的照片，一张就能洗");
  const slot=$(`.order-slots [data-n="${changed}"]`),cell=$(`.contact-cell[data-n="${changed}"]`);
  if(slot&&cell&&!reduced.matches){
    const a=cell.getBoundingClientRect(),b=slot.getBoundingClientRect();
    const flying=slot.querySelector("img").cloneNode();
    flying.className="flying-proof";stage.append(flying);
    const rect=stage.getBoundingClientRect();
    const at=(r,angle)=>({transform:`translate(${(r.left+r.width/2-rect.left)/fit-52}px,${(r.top+r.height/2-rect.top)/fit-46}px) rotate(${angle}deg) scale(${r.width/fit/104})`});
    motion(flying,[{...at(a,4),opacity:.15},{...at(b,-3),opacity:1}],360,"cubic-bezier(.24,.76,.33,1)").then(()=>flying.remove());
  }
}
function updateOrderButton(f){
  const tag=$(".frame-order");
  if(!tag)return;
  const thumbnail=tag.querySelector("img");
  thumbnail.src=f.img;thumbnail.alt=f.alt;
  tag.querySelector("small").textContent=`PRINT · ${pad(f.source)}`;
}
async function startPrinting(){
  if(busy||moving||!state.selected.length)return;
  play("paper");save();
  await go("print");
  if(state.scene==="print"&&!moving&&!state.wet&&!queueEmpty())wash();
}
async function printCurrent(id){
  if(moving||busy||!contact.frames[id-1])return;
  const at=state.selected.indexOf(id);
  if(at<0&&state.selected.length===4){chooseReplacement(id,true);return}
  state.sourcePage=null;
  state.page=Math.min(2,Math.floor((id-1)/8));
  if(at>=0&&at<state.dryCount){
    await go("print");
    if(state.scene==="print")flip(at);
    return;
  }
  // 未干的相纸不让位，新选的照片紧接着冲洗。
  if(state.wet?.id!==id){
    if(at>=0)state.selected.splice(at,1);
    state.selected.splice(state.dryCount+Number(!!state.wet),0,id);
  }
  await startPrinting();
  if(state.scene==="print"&&state.wet&&state.wet.id!==id)toolMessage("这张已排在下一张，先晾好盘里的照片");
}
function chooseReplacement(id,quick){
  const f=contact.frames[id-1];
  setModal(`<section class="replace-order paper" data-id="${id}" data-quick="${+quick}" lang="zh-CN">
    <header>${img(f)}<div><small>PRINT ORDER · 04 / 04</small><h2>「${esc(f.title)}」换下哪一张？</h2></div></header>
    <div>${selected().map((item,i)=>`<button data-act="replace" data-n="${item.id}">${img(item)}
    ${esc(item.title)}<small>${i<state.dryCount?"已晾好":state.wet?.id===item.id?"显影中":"待冲洗"}</small></button>`).join("")}</div>
    <button data-act="cancel">保留原来的四张</button></section>`,"order");
}
function confirmRemoval(id,next=0,quick=false){
  const f=contact.frames[id-1];
  const html=`<section class="replace-order paper" data-id="${next}" data-quick="${+quick}" lang="zh-CN">
    <header>${img(f)}<div><small>PRINT ORDER</small><h2>${next?"替换":"移除"}「${esc(f.title)}」？</h2></div></header>
    <p>这张的冲洗进度会清除，原图和其他照片都会保留。</p>
    <button data-act="cancel">取消</button><button data-act="confirm" data-n="${id}">确认${next?"替换":"移除"}</button></section>`;
  if(modalKind==="order"){modal.innerHTML=html;modal.focus()}else setModal(html,"order");
}
function orderAction(e){
  const panel=$(".replace-order"),b=e.target.closest("button");
  if(!panel||(!b&&panel.contains(e.target)))return;
  const id=+panel.dataset.id,quick=!!+panel.dataset.quick;
  if(!b||b.dataset.act==="cancel"){closeModal();return}
  const old=+b.dataset.n;
  if(b.dataset.act==="replace"&&(state.selected.indexOf(old)<state.dryCount||state.wet?.id===old)){
    confirmRemoval(old,id,quick);return;
  }
  clearModal();removePrint(old);
  if(quick){printCurrent(id);return}
  if(id)state.selected.push(id);
  play("paper");updateMarks(id);save();
}
function trapPhotoFocus(e){
  const items=[...modal.querySelectorAll("button:not(:disabled)")];
  const i=items.indexOf(document.activeElement);
  e.preventDefault();
  items[i<0?(e.shiftKey?items.length-1:0):(i+(e.shiftKey?-1:1)+items.length)%items.length]?.focus({preventScroll:true});
}
// 按原片的长宽比排灯箱。底片边框和放大镜共用实际位置，缩放舞台不改变取样点。
function arrangeSlides(panel){
  if(!panel.isConnected)return;
  const slides=[...panel.querySelectorAll(".slide")],n=slides.length;
  const ratios=slides.map(b=>b.firstChild.naturalWidth/b.firstChild.naturalHeight||.75);
  const gap=34,w=panel.clientWidth-76,h=panel.clientHeight-68;
  function place(i,x,y,maxW,maxH){
    const r=ratios[i],height=Math.min(maxH-36,(maxW-28)/r);
    const sw=Math.round(height*r)+28,sh=Math.round(height)+36;
    Object.assign(slides[i].style,{left:Math.round(x-sw/2)+"px",top:Math.round(y-sh/2)+"px",width:sw+"px",height:sh+"px"});
  }
  const cx=panel.clientWidth/2,cy=panel.clientHeight/2;
  if(n===1){place(0,cx,cy,w,h);return}
  if(n===3&&ratios.some(r=>r>=1)){
    const col=(w-gap)/2;
    place(0,cx-(col+gap)/2,cy,col,h);
    for(let i=1;i<3;i++)place(i,cx+(col+gap)/2,cy+(i===1?-1:1)*(h+gap)/4,col,(h-gap)/2);
    return;
  }
  const rows=n===4&&ratios.some(r=>r>=1)?2:1,cols=n/rows;
  for(let row=0;row<rows;row++){
    const sizes=ratios.slice(row*cols,(row+1)*cols);
    const rh=(h+gap)/rows-gap;
    const ih=Math.min(rh-36,(w-28*cols-gap*(cols-1))/sizes.reduce((a,b)=>a+b));
    const widths=sizes.map(r=>r*ih+28);
    let left=cx-(widths.reduce((a,b)=>a+b)+(cols-1)*gap)/2;
    widths.forEach((width,j)=>{
      place(row*cols+j,left+width/2,cy+(row-(rows-1)/2)*(rh+gap),width,rh);
      left+=width+gap;
    });
  }
}
function fullPhoto(i){
  const photos=selected();
  return `<div class="full-print" data-index="${i}">${img(photos[i])}
    <button class="close-print" aria-label="关闭大图">×</button>
    ${photos.length>1?`<button data-act="next-photo" data-d="-1" aria-label="上一张">‹</button>
    <button data-act="next-photo" data-d="1" aria-label="下一张">›</button>`:""}
    <div aria-live="polite">${esc(photos[i].title)}<small>${pad(i+1)} / ${pad(photos.length)}</small></div></div>`;
}
// 大图左右滑与箭头共用切换逻辑。拖动结束不触发“点一下收起”。
function bindFullPhoto(){
  const view=modal.querySelector(".full-print");
  let start=null,dragged=false;
  view.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest("button"))return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;
    view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(start?.id===e.pointerId&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>8){
      dragged=true;tap=null;
    }
  };
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
    if(start?.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    start=null;
    if(e.type==="pointerup"&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)){
      dragged=true;tap=null;stepPhoto(-Math.sign(dx));
    }
  };
  view.onclick=e=>{if(dragged&&e.detail&&!e.target.closest("button"))e.stopPropagation();dragged=false};
}
function stepPhoto(d){
  const i=+$(".full-print").dataset.index,n=state.selected.length;
  if(n>1){inspect((i+d+n)%n);modal.focus({preventScroll:true})}
}
function mountTools(view){
  const isSheet=view==="contact";
  const modes=isSheet?[["mark","圈选","M20 8C7 3 0 20 12 20C22 20 24 6 14 5C6 4 2 15 8 18"],["erase","擦除","M3 15L14 4L21 11L12 20H8ZM8 10L15 17M12 20H22"]]:
    [["zoom","放大","M16 10a6.5 6.5 0 1 1-13 0a6.5 6.5 0 1 1 13 0M14 15L21 22M6 10H13M9.5 6.5V13.5"],["heart","画心","M12 21C-6 10 6 0 12 7C18 0 30 10 12 21Z"]];
  scene.insertAdjacentHTML("beforeend",`<div class="mode-switch" role="group" aria-label="照片工具">${modes.map(([mode,label,path])=>`<button data-act="photo-mode" data-mode="${mode}" aria-pressed="false"><svg viewBox="0 0 24 24"><path d="${path}"/></svg>${label}</button>`).join("")}</div>`);
  selectMode(modes[0][0],true);
}
function selectMode(mode,initial=false){
  scene.dataset.mode=mode;
  for(const b of $$(".mode-switch button"))b.setAttribute("aria-pressed",b.dataset.mode===mode);
  if(initial)return;
  play("tick");
  if(state.scene==="lightbox"){lightProgress();return}
  if(mode==="erase")setHint("点已圈的照片取消");
  else drawOrder();
}
function splash(){
  if(reduced.matches)return;
  const liquid=$(".liquid");
  for(const [left,top,delay] of [[34,47,0],[65,58,115],[44,50,235]]){
    const wave=document.createElement("i");wave.className="wave";
    Object.assign(wave.style,{left:left+"%",top:top+"%"});liquid.append(wave);
    const anim=wave.animate([{scale:".12",opacity:.82},{scale:"2",opacity:0}],{duration:970,delay,fill:"both",easing:"ease-out"});
    anim.finished.then(()=>wave.remove());
  }
}
function showDeveloping(ms){
  const guide=$(".develop-guide");
  guide.hidden=false;
  guide.innerHTML=`<b>正在显影 · ${pad(state.dryCount+1)}</b><div class="wash-meter"><i></i></div>`;
  guide.querySelector("i").animate([{width:"0%"},{width:"100%"}],{duration:duration(ms),fill:"forwards"});
}
