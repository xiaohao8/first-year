// 俄文信封、邮票和日记装帧。邮戳用两段弧排字，避免在翻页时复制同名 SVG 路径。
function cancellation(){
  function arc(word,start,end,r,flip=0){
    return Array.from(word,(ch,i)=>{
      const angle=start+(end-start)*i/(word.length-1);
      return `<text transform="rotate(${angle}) translate(0 -${r}) rotate(${flip})">${ch}</text>`;
    }).join("");
  }
  return `<svg class="cancel" viewBox="0 0 270 160" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="2.1">
      ${[0,1,2,3,4].map(i=>`<path transform="translate(0 ${i*12})" d="M3 58c32-22 63 17 110-5"/>`).join("")}
      <circle cx="185" cy="80" r="76" stroke-width="3"/><circle cx="185" cy="80" r="70"/>
      <circle cx="185" cy="80" r="50"/><path d="M122 61H248M122 99H248"/>
    </g>
    <g fill="currentColor" text-anchor="middle" transform="translate(185 80)">
      ${arc("С ЛЮБОВЬЮ",-56,56,54)}${arc("ДЛЯ ТЕБЯ",235,125,66,180)}
      <text y="7" class="post-date">22.12.26</text>
      <path d="M0-26l-10-9c-4-7 6-12 10-5 5-7 14-2 10 5Z"/>
      <path d="M-24 33H24M-15 39H15" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="-60" r="3"/><circle cx="60" r="3"/>
    </g>
  </svg>`;
}

function winterStamp(){
  // 三色套印：新月、穹顶、河岸与倒影。
  const tower=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})">
    <path fill="#f8e9c6" d="M-11 6H11V75H-11Z"/>
    <path fill="${c}" d="M-9 6H9V75H-9Z"/>
    <path d="M-10 9C-32-12 -3-18 0-32C3-18 31-12 10 9Z" fill="${c}" stroke="#f8e9c6" stroke-width="1.6"/>
    <path d="M-12 2Q-6-6 6-10M-2 8Q2 0 15-4M-14-7L2-16M-10 14H10M-10 30H10M-6 26v-7m6 7v-7m6 7v-7" stroke="#f8e9c6" stroke-width="2" fill="none"/>
    <path d="M0-32V-45M-4-40H4" fill="none" stroke="#f7d698" stroke-width="1.5"/>
  </g>`;
  return `<div class="winter-stamp" aria-hidden="true">
    <svg viewBox="0 0 140 170" lang="ru">
      <path fill="#25485b" d="M0 0H140V170H0Z"/>
      <path d="M4 4H136V166H4Z" stroke="#f1d69b" stroke-width="1.6" fill="none"/>
      <path fill="#e6af66" d="M106 13a24 24 0 1 0 17 36a21 21 0 0 1-17-36"/>
      ${Array.from({length:44},(_,i)=>`<circle cx="${10+(i*43)%118}" cy="${9+(i*i*17+i*5)%87}" r="${i%4===0?1.5:.68}" fill="#fbe6b8"/>`).join("")}
      <path fill="#bb6844" d="M5 93L17 81L22 87L27 85L35 95L49 82L54 85L80 67L95 77L106 71L135 87V116H5Z"/>
      ${tower(21,92,.65,"#244252")}${tower(49,69,1.12,"#a5382e")}${tower(75,89,.77,"#284453")}${tower(103,91,.67,"#a5382e")}
      <path fill="#f5dfad" d="M6 112L25 108L51 111L92 106L134 112V119H6Z"/>
      <path fill="#1a3948" d="M5 118H135V164H5Z"/>
      <path d="M8 121h105l-73 4h37l-36 3h26l-18 4H28l16-2H19l11-4H9M85 124h43l-22 2h16l-19 3h-8l7-3H88" fill="#eeb579"/>
      <text fill="#fae6b8" x="11" y="157" font-size="21" letter-spacing="2">ПОЧТА</text>
      <text fill="#fae6b8" x="109" y="158" font-size="32">1</text>
    </svg>
  </div>`;
}
function airmail(){
  return `<div class="airmail" lang="ru"><svg viewBox="0 0 54 28" aria-hidden="true">
    <path fill="currentColor" d="M3 4h5l7 8h9L16 0h6l13 11 13 1 5 3-6 2H35L22 28h-6l8-11-16-1Z"/>
  </svg>АВИАПОЧТА</div>`;
}
function seal(){
  return `<div class="wax" aria-hidden="true"><div>
    <svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="40" stroke-dasharray="1.4 3"/>
      <path d="M18 45Q35 49 47 43Q68 30 62 18Q54 32 41 34L24 31L37 40ZM45 53Q53 60 69 51L83 42L73 58Q61 71 39 68L21 77L30 65L21 60Q40 60 45 53Z" fill="currentColor" stroke-width=".8"/>
    </g></svg></div></div>`;
}
function mailLink(cls,act,text,icon){
  return `<button class="${cls} mail-link" data-act="${act}"><svg viewBox="0 0 40 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">${icon}</svg>${text}</button>`;
}
// 压在相纸旁的三朵小花。用独立路径，翻页时不依赖共享的 SVG id。
function pressedFlowers(){
  const flower=(x,y,s,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
    ${Array.from({length:13},(_,j)=>`<path transform="rotate(${j*360/13}) scale(1 ${.9+(j*7%5)*.046})"
      fill="${["#fffef5","#f8f0da","#fffaf1"][j%3]}" stroke="#cfb888" stroke-width=".9"
      d="M-3 0C-10-19-10-38-5-40Q-2-43 0-40Q7-44 7-34Q9-19 2 0"/>`).join("")}
    <ellipse rx="14" ry="12" fill="#bc7128"/><ellipse rx="13" ry="10" cy="-2" fill="#efb440"/>
    ${Array.from({length:29},(_,j)=>`<circle cx="${Math.cos(j*2.4)*Math.sqrt(j)*2.1}" cy="${-2+Math.sin(j*2.4)*Math.sqrt(j)*1.6}" r="1.4" fill="${j%2?"#af6423":"#ffdf79"}"/>`).join("")}
  </g>`;
  return `<svg viewBox="0 0 193 307" class="sprig" aria-hidden="true">
    <g stroke="#737b51" fill="none" stroke-width="3.2" stroke-linecap="round">
      <path d="M52 294Q113 144 107 49M53 285Q76 183 148 123M61 290Q77 123 39 96"/>
    </g>
    <path fill="#899762" d="M69 233Q78 167 28 144Q32 192 69 233M81 193Q164 191 169 158Q121 150 81 193M104 105Q129 70 157 74Q145 98 104 105"/>
    <path fill="#697b4d" d="M96 156Q63 133 78 83Q108 124 96 156M56 262Q72 222 119 215Q110 247 56 262"/>
    <path fill="none" stroke="#e1d599" stroke-width="1.4" d="M79 199Q100 178 153 163M55 181L42 161M72 243L108 222"/>
    ${flower(106,49,1,-9)}${flower(43,98,.82,6)}${flower(149,125,.74,23)}
  </svg>`;
}
function mailCover(){
  const {to,signature,diary}=MEMORY;
  const diaryLink=mailLink("diary-token","diary",state.spread?"继续读日记":"翻开日记",'<path d="M20 9Q13 4 3 6V29Q13 27 20 32Q27 27 37 29V6Q27 4 20 9V32M8 12Q13 11 16 14M8 17Q13 16 16 19M24 14Q27 11 32 12M24 19Q27 16 32 17"/>');
  const washLink=mailLink("lab-tag","wash-entry",state.dryCount===4?"再洗照片":state.dryCount?"继续洗照片":"洗照片",'<path d="M2 12L31 4L38 28L9 35Z M7 15L28 9L32 23L11 29Z M10 25L16 18L23 21L27 17L32 21"/><circle cx="22" cy="15" r="2"/>');
  const playLink=mailLink("game-ticket","games","双人小游戏",'<path d="M3 9H37V15a4 4 0 0 0 0 8V29H3V23a4 4 0 0 0 0-8ZM26 10v18M10 17c0-5 5-4 6-1 1-3 6-4 6 1 0 3-6 7-6 7s-6-4-6-7Z"/>');
  return `<div class="fill"></div><div class="post-top">${heart}<span lang="ru">ПОЧТА ДЛЯ ДВОИХ</span><i></i><span>${esc(diary.period)}</span></div>
    <div class="under-print" aria-hidden="true">${winterStamp()}${cancellation()}</div>
    <article class="mail-cover" lang="zh-CN">
      <div class="lettering">
        <div lang="ru">Наш первый год</div>
        <h1>我们的<span>第一年${underline}</span></h1>
        <p>${esc(to)}，有一张照片，<br>我每次看，都想把手机放下。</p>
      </div>
      <button class="start" data-act="start"><svg viewBox="0 0 36 27" aria-hidden="true"><path d="M2 2L34 2L34 25L2 25ZM2 3L18 16L34 3M2 24L13 13M34 24L23 13"/></svg>拆开来信 <span>→</span></button>
      <div class="address">${esc(signature)} ${heart} ${esc(to)}</div>
    </article>
    <button class="front-print paper" data-act="story" data-n="${state.bookmark||1}" lang="zh-CN">
      ${img(contact.frames[23])}<i class="tape"></i><b lang="ru">Мы с тобой${heart}</b><span>${state.bookmark>1?"继续读故事":"照片里的故事"} ↗</span>
    </button><div class="flower-tape">${pressedFlowers()}</div>
    <nav class="mail-links" lang="zh-CN" aria-label="周年相册">${diaryLink}${washLink}${playLink}
      <button class="mail-link night-link" data-act="night" aria-haspopup="dialog"><i class="night-stamp"></i>一起看星空</button>
    </nav>`;
}
function openedMail(){
  return `<div class="open-packet">${airmail()}${cancellation()}${seal()}</div>
    <div class="loose-print paper">${img(contact.frames[0])}<span lang="ru">Рука в руке.</span></div>
    <div class="loose-print second paper">${img(contact.frames[16])}<span lang="ru">Веди меня за собой.</span><i class="tape"></i></div>
    <article class="paper letter" lang="zh-CN">
      <header><span lang="ru">Тебе, с любовью</span><time>22 · 12 · 2026</time></header>
      <h2>${esc(MEMORY.to)}：</h2>
      ${MEMORY.letter.map(line=>`<p>${esc(line)}</p>`).join("")}
      <footer><em lang="ru">Дай мне руку, любовь моя.</em><strong class="zh">${esc(MEMORY.signature)}</strong></footer>
    </article>${action("turn","去看四卷胶片 →","turn")}`;
}
function diaryBinding(front){
  if(!front)return `<div class="mail-end">${img(rolls[2].frames.at(-1))}<div><em lang="ru">До завтра, любовь моя.</em><span>明天见，亲爱的。</span></div></div>`;
  return `<div class="linen"><div class="linen-edge"></div>
    <small lang="ru">ЛИЧНЫЙ ДНЕВНИК</small>
    <h2>我们的第一年</h2><em lang="ru">Наш первый год</em>
    <div class="linen-print">${img(contact.frames[0])}<i class="tape"></i></div>
    ${pressedFlowers()}
    <div class="linen-names">${esc(MEMORY.diary.names)}</div><small>2025 · 2026</small>
  </div>`;
}
