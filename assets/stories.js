// 每个细节的位置以原图左上角为原点，按宽高的百分比记录。
const stories=[
  ["认得你的袖口","这张照片连脸都没拍到。挑封面的时候，我把它缩得很小很小，还是一眼就认出了你。","指缝","看那几根手指，一根一根，刚好有地方放。",49,53],
  ["先留一点空白","开头这一页，想多留一点天。要是把这一年里的小事都写上去，这么大一片灰白也不够。","细枝","从画面边上伸出来的那一笔，像一句话的开头。",46,41],
  ["第一次来找你","这扇校门你走过很多次，我是第一次来。站在这儿，眼睛却先跑去看那辆车。","那辆车","把周围遮住一点，灰天里就只剩这一小块晴天。",52,60],
  ["等一下再吃","有的照片能看出拍照的人坐在哪儿。这一张，我就坐在你对面，隔着一桌子好吃的。","你的手","饭还没吃完，这个耶倒是比得很认真。",57,35],
  ["再近一点","前一张还装得下餐盘，这一张，镜头里快只剩你了。我喜欢这两张挨在一起。","嘴角","就这里，还有一点点酱。",50,49],
  ["画里的海","你站在墙前面，跟钢琴、浴缸和海待在同一幅画里。我隔着屏幕，偷偷给这幅画加了个名字。","背影","画名就叫《看画的人》。",50,58],
  ["小小的乐队","一把吉他，一套鼓。光看照片，仿佛伸出一根手指，就能拨响一整间屋子。","小乐器","这里先轻轻弹一下。到第三卷，再把音量开大。",50,50],
  ["把月亮挂在屋里","后来拍过亮得多的舞台。可翻到这里，我还是想在这一小团暖光旁边多待一会儿。","月亮灯","原来月亮也可以离喜欢的歌这么近。",57,44],
  ["门那边是海","这一卷想从蓝色讲起。还没看见鱼，海的颜色已经从门口一直铺过来了。","入口","顺着这道门往里走，下一张就是水底。",50,45],
  ["你看鱼，我看你","鱼群一转弯，你的头也跟着转。我明明是来拍鱼的，最后留下的又是一张你的背影。","水缸前","试着挡住你，看看这张照片还剩下多少我想拍的东西。",50,63],
  ["等我们老了","翻到这里，我总要停下来比一比。要是以后真长成这个样子，你还认得出哪一个是我吗？","两把胡子","蓝帽子底下，两个人好像偷偷约好了表情。",52,53],
  ["留两个座位","这一张里没有我们。我却很想在那一排橙色里，给我们俩挑两个挨在一起的位置。","看台","要坐近一点看水，还是往后一点，看看整个场子？",54,42],
  ["灯暗了","封面上的手，到了这里变成了蓝色。我在这一卷里，悄悄把同一个动作又拍了一遍。","牵着的手","光线变了，握住的地方没变。",50,57],
  ["下一站","那么大一片蓝，最舍不得裁掉的却只有那么小一点。得把手机凑近，才看得清。","那枚戒指","你捏住它，我按下快门。两个人都得稳一点。",50,53],
  ["天蓝回来了","第一卷那扇校门口，天灰得要靠一辆黄车来提亮。到这里，整片天都是亮的。","门里","从石门中间往远处看，下一张照片已经露了个头。",50,50],
  ["再借一分钟","沿着台阶数上去，眼睛就落到了钟楼上。走得慢一点吧，我还想跟你多待一会儿。","钟楼","一张照片有个小小的好处，里面的分针真的可以不动。",50,30],
  ["换你牵我","我很喜欢这张照片的边缘。你明明走在前面，却把手伸到了这边，像是要把我也拉进画里。","伸过来的手","顺着你的手往画面外面找，最边上就是我。",50,72],
  ["风也入镜了","拍照的时候总想等风停。这一张还好没等。头发和水面的碎光，一起把那一秒留了下来。","风里的笑","闭着眼睛，也看得出你在笑。",52,40],
  ["把音量开大","还记得第一卷里那面专辑墙吗？从那间小小的屋子到这里，一首歌忽然多了好多人的声音。","舞台的光","天还没完全黑，橙色已经先亮了。",50,51],
  ["合唱里的一句","如果把这两张照片并起来，左边是我们来听的歌，右边是我听歌时忍不住想看的人。","看台上的我们","这一回，我们俩都在镜头里面。",50,46],
  ["晴天有了字迹","天晴是什么样子，前面已经拍过了。原来晴天还有另一种样子，可以拿在手里，夹在花中间。","卡片","再读一次那行字：我做你的晴天。",50,49],
  ["蛋糕先别切","火锅和蛋糕已经够热闹了，偏偏还有两只小猫。再留它们一会儿吧，反正照片里的蛋糕不会化。","两只小猫","数到二。下一张里，还有两只。",52,55],
  ["又是两只","上一张趴在蛋糕上，这一张躲进了猫耳朵里。怎么挤一挤，我们就刚好都装得下。","猫耳朵","这个小小的框，倒比正经的相框更像我们。",50,48],
  ["差一点的封面","这张差一点就成了封面。最后我把它放在快翻完的地方，想等你看了那么多背影，再好好看一眼我们。","脸边的心","就在脸边上，那么小一颗。我看了好久。",54,44],
  ["落日之后","这一年写到这里，最后一个标点，交给你比在天上。下次再到水边，手机先收起来吧。","最后一个耶","两只手都空出来了。走吧，这一回换我牵你。",53,37]
];

// 老版本各卷顺序不同。按原片迁移显影标记，保留第四卷的圈选与所有冲洗进度。
function migrateRolls(s){
  const old={
    mature:[24,1,13,17,20,23,11,18,5,4,21,22,6,8,7,19,10,9,12,14,15,16,3,25],
    slowdays:[5,4,8,7,6,3,2,13,21,22,23,24,1,11,20,19,9,10,12,14,17,18,16,25],
    faraway:[18,17,15,16,9,10,11,12,13,14,19,20,3,6,7,8,4,5,21,22,23,24,1,25]
  };
  const done=new Set();
  for(const [id,order] of Object.entries(old)){
    for(const i of s.developed?.[id]||[])done.add(order[i-1]);
  }
  s.developed={};
  for(const r of rolls.slice(0,3)){
    s.developed[r.id]=r.frames.filter(f=>done.has(f.source)).map(f=>f.id);
    const prev=old[r.id][r.player==="viewer"?s.viewer:(s.pull?.[r.id]||1)-1];
    const next=r.frames.findIndex(f=>f.source===prev);
    if(r.player==="viewer")s.viewer=Math.max(0,next);
    else (s.pull??={})[r.id]=Math.max(1,next+1);
  }
}

function showStory(number){
  if(moving||busy||held||bookDrag||arcade)return;
  const n=clamp(number|0,1,stories.length);
  const r=rolls.slice(0,3).find(c=>c.frames.some(f=>f.source===n)),frame=r.frames.find(f=>f.source===n);
  const [title,line,detail,aside,fx,fy]=stories[n-1];
  const page=`
    <article class="photo-story" lang="zh-CN" data-photo="${n}">
      <button class="story-close" data-act="close-story" aria-label="关闭故事">×</button>
      <button class="story-print paper" aria-label="放大或还原照片" data-act="focus-story" aria-pressed="false">
        <span class="story-window"><span class="story-image" style="--fx:${fx}%;--fy:${fy}%">${img(frame)}<i></i></span></span>
        <span class="story-caption">${esc(frame.title)} ${heart}</span><small>№ ${pad(n)} / 25</small>
      </button>
      <section class="story-copy">
        <nav aria-label="故事章节">${rolls.slice(0,3).map(c=>`<button data-act="read-at" data-n="${c.frames[0].source}" ${c===r?'aria-current="true"':""}>${c.chapter}</button>`).join("")}</nav>
        <h2>${esc(title)}</h2>
        <p aria-live="polite">${esc(line)}</p>
        <span class="story-vow" lang="ru">${esc(frame.ru)}</span>
        <span class="story-gloss">${esc(frame.back)}</span>
        <button class="detail-link" data-act="focus-story" aria-pressed="false"><i></i><span>看细节 · ${esc(detail)}</span></button>
        <div class="story-actions">
          <button data-act="read-at" data-n="${n-1}" ${n===1?"disabled":""} aria-label="上一张">←</button>
          <button data-act="read-at" data-n="${n===25?1:n+1}">${n===25?"从头再读":n===8||n===16?"下一卷 →":"下一张 →"}</button>
          ${n===25?'<button data-act="cover-end">封底</button>':""}
          <button data-act="locate-frame">洗这张 ↗</button>
        </div>
      </section>
    </article>`;
  const entered=modalKind!=="film";
  if(entered)setModal(page,"film");
  else modal.innerHTML=page;
  modal.setAttribute("aria-label",title);
  state.bookmark=n;
  const cover=$(".front-print");
  if(cover){cover.dataset.n=n;cover.querySelector("span").textContent=n>1?"继续读故事 ↗":"照片里的故事 ↗"}
  if(state.rollId===r.id&&r.player==="strip"){
    const cell=$$(".frame")[frame.id-1];
    cell.classList.add("positive");
    if(!state.developed[r.id].includes(frame.id))state.developed[r.id].push(frame.id);
    snapFilm(frame.id);
  }else{
    if(state.rollId===r.id&&r.player==="viewer"){state.viewer=frame.id-1;viewerFrame()}
    save();
  }
  const sheet=$(".photo-story"),photo=sheet.querySelector("img");
  function measure(){
    if(!photo.naturalWidth)return;
    const ratio=photo.naturalWidth/photo.naturalHeight;
    photo.parentNode.style.aspectRatio=String(ratio);
    photo.parentNode.classList.toggle("wide",ratio>=1);
    photo.parentNode.classList.toggle("narrow",ratio<.65);
    photo.parentNode.classList.add("loaded");
  }
  photo.onload=measure;measure();
  sheet.toggleZoom=()=>{
    const active=sheet.classList.toggle("detail");
    photo.parentNode.style.setProperty("--fx",fx+"%");
    photo.parentNode.style.setProperty("--fy",fy+"%");
    sheet.querySelectorAll("[data-act=focus-story]").forEach(b=>b.setAttribute("aria-pressed",active));
    sheet.querySelector(".detail-link span").textContent=active?"回到全图":"看细节 · "+detail;
    sheet.querySelector("p").textContent=active?aside:line;
    play(active?"click":"paper");
  };
  storyGestures(sheet,n);
  if(!entered)play("paper");
  modal.scrollTop=0;
  modal.focus({preventScroll:true});
}

// 整图左右翻，放大后仍可拖动查看其余部分。
function storyGestures(sheet,n){
  const print=sheet.querySelector(".story-print"),image=sheet.querySelector(".story-image");
  let swipe=null,swallowed=false;
  print.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const rect=sheet.querySelector(".story-window").getBoundingClientRect();
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY,w:rect.width,h:rect.height,
      fx:parseFloat(image.style.getPropertyValue("--fx")),fy:parseFloat(image.style.getPropertyValue("--fy"))};
    swallowed=false;print.setPointerCapture(e.pointerId);
  };
  print.onpointermove=e=>{
    if(!swipe||swipe.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    if(Math.hypot(dx,dy)<8&&!swallowed)return;
    swallowed=true;tap=null;
    if(sheet.classList.contains("detail")){
      sheet.classList.add("panning");
      image.style.setProperty("--fx",clamp(swipe.fx-dx*100/(1.08*swipe.w),0,100)+"%");
      image.style.setProperty("--fy",clamp(swipe.fy-dy*100/(1.08*swipe.h),0,100)+"%");
    }
  };
  print.onpointerup=print.onpointercancel=print.onlostpointercapture=e=>{
    if(!swipe||swipe.id!==e.pointerId)return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;
    sheet.classList.remove("panning");
    if(e.type==="pointerup"&&!sheet.classList.contains("detail")&&Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy))showStory(n-Math.sign(dx));
  };
  print.onclick=e=>{if(swallowed&&e.detail){e.stopPropagation();swallowed=false}};
}
function storyClick(e){
  const b=e.target.closest("button"),act=b?.dataset.act;
  if(act==="focus-story")$(".photo-story").toggleZoom();
  else if(act==="read-at")showStory(+b.dataset.n);
  else if(act==="cover-end"){
    clearModal();
    if(state.scene==="diary")turnBook(16);else openDiary(16);
  }else if(act==="locate-frame"){
    clearModal();printCurrent(state.bookmark);
  }else if(!e.target.closest(".photo-story")||act==="close-story")closeModal();
}
function storyKey(e){
  const k=e.key;
  if(k==="Tab"){
    const items=$$(".photo-story button:not(:disabled)"),i=items.indexOf(document.activeElement);
    e.preventDefault();
    items[(i<0?(e.shiftKey?items.length-1:0):(i+items.length+(e.shiftKey?-1:1))%items.length)].focus();
  }else if(k==="ArrowLeft"||k==="ArrowRight"){
    e.preventDefault();showStory(state.bookmark+(k==="ArrowLeft"?-1:1));
  }else if(k==="Escape"){e.preventDefault();closeModal()}
  else if((k===" "||k==="Enter")&&document.activeElement===modal){e.preventDefault();$(".photo-story").toggleZoom()}
}
function initStories(){
  $("#portrait-story").onclick=()=>{
    if(!moving&&!busy&&!modalKind&&!arcade)showStory(state.bookmark||1);
  };
  for(const [i,size] of [3,2,4,2,4,3,3,5,2,3,4,2,3,5,2,4,2,3,2,3].entries()){
    const dust=document.createElement("i");
    dust.style.cssText=`left:${(i*83+9)%100}%;top:${(i*47+3)%100}%;width:${size}px;height:${size}px;animation-delay:${-i*.83}s;animation-duration:${9+i%5*3}s`;
    $(".stage-light").append(dust);
  }
  stage.addEventListener("pointermove",e=>{
    if(!reduced.matches&&e.pointerType==="mouse"&&!arcade){
      const light=$(".stage-light");
      light.style.setProperty("--ray-x",`${(e.clientX/innerWidth-.5)*110}px`);
      light.style.setProperty("--ray-y",`${(e.clientY/innerHeight-.5)*55}px`);
    }
  });
}
