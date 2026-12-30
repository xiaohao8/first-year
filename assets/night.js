// The sky sits above the album, leaving the current page, prints and notes in place.
const starryNight=(()=>{
  const dialog=document.getElementById("starry-night");
  const icon=paths=>`<svg aria-hidden="true" viewBox="0 0 24 24">${paths}</svg>`;
  const note=icon('<path d="M8 17V6l12-3v11M8 9l12-3"/><ellipse cx="5" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>');
  const pause=icon('<path d="M8 5v14M16 5v14" stroke-width="2.6"/>');
  const resume=icon('<path d="M6 4l13 8-13 8z"/>');
  const frame=icon('<path d="M3 9V4h6M15 4h6v5M21 15v5h-6M9 20H3v-5"/>');
  const glint=icon('<path fill="currentColor" stroke="none" d="M10 2Q11 12 20 13Q11 14 10 24Q9 14 0 13Q9 12 10 2M20 0Q20 5 24 5Q20 6 20 10Q19 6 15 5Q19 5 20 0"/>');
  const active=()=>dialog.open;
  const inside=s=>dialog.querySelector(s);
  let artPromise,session;

  // Load the full texture only when the viewer is opened. The little postage
  // stamp on the album doubles as a placeholder while it decodes.
  function painting(){
    if(!artPromise)artPromise=new Promise((resolve,reject)=>{
      const tag=document.createElement("script");
      tag.src="assets/night-paint.js";
      tag.onerror=reject;
      tag.onload=async()=>{
        try{
          const art=new Image(),flow=new Image();
          art.src=nightPaint.art;flow.src=nightPaint.flow;
          await Promise.all([art.decode(),flow.decode()]);
          resolve({art,flow,stars:nightPaint.stars});
        }catch(error){reject(error)}
      };
      document.head.append(tag);
    });
    return artPromise;
  }

  // The red and green channels encode the direction of each brushstroke.
  // Two overlapping passes let the paint continue moving without a hard loop.
  function paintRenderer(canvas,images){
    const gl=canvas.getContext("webgl",{alpha:false,antialias:false,depth:false});
    if(!gl)return null;
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec2 vertex;
      varying vec2 uv;
      void main(){
        uv = vertex*vec2(.5,-.5)+.5;
        gl_Position = vec4(vertex,0.,1.);
      }`);
    attach(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform sampler2D art, flow;
      uniform vec4 crop;
      uniform float time;
      void main(){
        vec2 p = crop.xy + uv*crop.zw;
        vec3 m = texture2D(flow,p).rgb;
        vec2 wind = (m.rg*255.-128.)/124.*vec2(.023,.02875);
        float phase = time*.24 + .22*sin(13.*p.x+7.*p.y) + p.y;
        float a = fract(phase);
        float b = fract(phase+.5);
        vec3 paint = mix(texture2D(art,p-wind*(a-.5)).rgb,
                         texture2D(art,p-wind*(b-.5)).rgb,
                         smoothstep(0.,1.,abs(a*2.-1.)));
        float pulse = .5+.5*sin(1.26*time + p.x*32. + p.y*16.);
        paint += m.b * vec3(.19,.14,.04) * (.4+pulse);
        gl_FragColor = vec4(paint,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const vertex=gl.getAttribLocation(program,"vertex");
    gl.enableVertexAttribArray(vertex);
    gl.vertexAttribPointer(vertex,2,gl.FLOAT,false,0,0);
    for(const [unit,name] of ["art","flow"].entries()){
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[name]);
      gl.uniform1i(gl.getUniformLocation(program,name),unit);
    }
    const clock=gl.getUniformLocation(program,"time"),crop=gl.getUniformLocation(program,"crop");
    return {
      draw(time,box){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform4f(crop,-box.x/box.w,-box.y/box.h,box.vw/box.w,box.vh/box.h);
        gl.uniform1f(clock,time);
        gl.drawArrays(gl.TRIANGLES,0,3);
      },
      dispose(){gl.getExtension("WEBGL_lose_context")?.loseContext()}
    };
  }

  function lightLayer(canvas){
    const ctx=canvas.getContext("2d");
    const motes=Array.from({length:190},()=>({
      x:Math.random(),y:Math.random(),r:.35+Math.random()**4*1.4,
      phase:Math.random()*6.28,speed:.35+Math.random()*1.15
    }));
    const glow=document.createElement("canvas");
    glow.width=glow.height=128;
    const g=glow.getContext("2d"),gradient=g.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,"#fffacd");
    gradient.addColorStop(.11,"#ffe295a1");
    gradient.addColorStop(.48,"#ffc3513d");
    gradient.addColorStop(1,"#ffa52a00");
    g.fillStyle=gradient;g.fillRect(0,0,128,128);
    function halo(x,y,r,alpha){
      ctx.globalAlpha=alpha;
      ctx.drawImage(glow,x-r,y-r,2*r,2*r);
    }
    function sparkle(x,y,r,alpha){
      halo(x,y,r*3,alpha*.72);
      ctx.globalAlpha=alpha;
      ctx.fillStyle="#fff7cc";
      ctx.beginPath();
      ctx.moveTo(x,y-r);
      ctx.quadraticCurveTo(x,y,x+r*.76,y);
      ctx.quadraticCurveTo(x,y,x,y+r);
      ctx.quadraticCurveTo(x,y,x-r*.76,y);
      ctx.quadraticCurveTo(x,y,x,y-r);
      ctx.fill();
    }
    const wishes=[];
    function wish(x,y,time,still){
      if(wishes.length===7)wishes.shift();
      wishes.push({x,y,born:time-(still?2:0),side:x<.5?1:-1});
    }
    function constellation(t,w,h,unit){
      let previous;
      for(const point of wishes){
        const age=t-point.born;
        if(age>=16)continue;
        const x=point.x*w,y=point.y*h,opacity=Math.min(1,(16-age)/4);
        if(age<1){
          // A trail of warm light lands exactly where the viewer touched.
          const along=1-(1-age)**1.6,tail=Math.max(0,along-.48),d=point.side*Math.min(w*.63,h*.93);
          const px=u=>x+(1-u)*d,py=u=>y-(1-u)*Math.abs(d)*.48;
          const trail=ctx.createLinearGradient(px(tail),py(tail),px(along),py(along));
          trail.addColorStop(0,"#ffd47300");trail.addColorStop(.72,"#ffc96588");trail.addColorStop(1,"#fffdd8");
          ctx.strokeStyle=trail;ctx.lineWidth=2*unit;
          ctx.globalAlpha=Math.min(1,(1-age)*5);ctx.beginPath();
          ctx.moveTo(px(tail),py(tail));ctx.lineTo(px(along),py(along));ctx.stroke();
          for(let j=0;j<24;j++){
            const u=along-.019*j;
            halo(px(u),py(u)+Math.sin(17*j)*j*.38,unit*(8+(j%5)),.33*(1-j/24)*(1-age));
          }
          sparkle(px(along),py(along),unit*13,1);
          continue;
        }
        if(previous){
          ctx.globalAlpha=.6*Math.min(opacity,previous.opacity,(age-1)*2);
          ctx.strokeStyle="#ffe9ae";ctx.lineWidth=unit;
          ctx.beginPath();ctx.moveTo(previous.x,previous.y);ctx.lineTo(x,y);ctx.stroke();
        }
        previous={x,y,opacity};
        const flare=Math.exp(-(age-1)*3);
        halo(x,y,unit*(34+55*flare),opacity*(.38+.55*flare));
        sparkle(x,y,unit*(10+14*flare+Math.cos(age*2)),opacity);
      }
    }
    function draw(t,box,stars){
      const {vw:w,vh:h,x,y,w:pw,h:ph}=box;
      const unit=clamp(Math.min(w,h)/760,.78,1.6);
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation="lighter";
      for(const [sx,sy,r] of stars){
        const cx=x+sx*pw/1400,cy=y+sy*ph/1120;
        const intensity=.5+.5*Math.sin(t*1.32+sx*3.2);
        const radius=r*pw/1400;
        halo(cx,cy,radius*(1.32+.18*intensity),.25+.21*intensity);
        if(r<120)sparkle(cx,cy,Math.max(4,radius*.27),.47+.37*intensity);
      }
      for(const p of motes){
        const shimmer=.5+.5*Math.sin(t*p.speed+p.phase);
        const px=p.x*w+Math.sin(.28*t+p.phase)*8,py=p.y*h+Math.cos(.19*t+p.phase)*6;
        const a=(.14+.74*shimmer**2)*(py>y+.62*ph ? .42 : 1);
        if(p.r>1.52)sparkle(px,py,p.r*unit*3,a);
        else{
          ctx.fillStyle="#ffefc8";ctx.globalAlpha=a;
          ctx.beginPath();ctx.arc(px,py,unit*p.r,0,Math.PI*2);ctx.fill();
        }
      }
      constellation(t,w,h,unit);
    }
    return {draw,wish};
  }

  function open(){
    if(active()||busy||held||modalKind||arcade||bookDrag||inkStroke)return;
    if(moving&&state.scene!=="boot"&&state.scene!=="title")return;
    dialog.innerHTML=`
      <div class="night-haze"></div>
      <div class="night-picture">
        <img src="assets/bg/night.webp" alt="梵高《星月夜》，深蓝云涡与明黄的星月，柏树下是沉睡的小镇。">
        <canvas class="night-flow" hidden></canvas>
      </div>
      <div class="night-shade"></div>
      <canvas class="night-light" aria-hidden="true"></canvas>
      <nav class="night-tools" aria-label="星空">
        <button data-sky="back" autofocus>${icon('<path d="M21 12H3m8-8-8 8 8 8"/>')}返回相册</button>
        <button data-sky="music">${note}</button>
        <button data-sky="motion"></button>
        <button data-sky="art" title="只看画，轻点返回" aria-label="只看画，轻点返回">${frame}</button>
      </nav>
      <div class="night-caption">
        <h2>${esc(MEMORY.to)}，一起看星星吧。</h2>
        <button data-sky="wish">${glint}轻点夜空，许个愿</button>
      </div>
      <div class="night-credit"><em>Vincent van Gogh</em><span>星月夜&nbsp; · &nbsp;1889</span></div>
      <button data-sky="restore" aria-label="返回动态星空" hidden></button>`;
    const control=id=>inside(`[data-sky="${id}"]`);
    const still=inside(".night-picture img"),flow=inside(".night-flow"),dust=inside(".night-light");
    const lights=lightLayer(dust);
    const events=new AbortController(),options={signal:events.signal};
    let renderer,box,projection,stars=[],time=0,last=0,raf=0,clean=false,playing=!reduced.matches;
    const current=()=>!events.signal.aborted;
    function draw(){
      if(!clean){
        renderer?.draw(time,projection);
        lights.draw(time,box,stars);
      }
    }
    function resize(){
      const {clientWidth:vw,clientHeight:vh}=dialog;
      if(!vw||!vh)return;
      const fit=clean||vw<=vh;
      const w=fit?Math.min(vw,vh*1.25):Math.max(vw,vh*1.25),h=w*.8;
      const x=(vw-w)*.5,y=fit?(vh-h)*.5:(vh-h)*.16;
      box={vw,vh,x,y,w,h};
      projection=fit?{x:0,y:0,w,h,vw:w,vh:h}:box;
      Object.assign(still.style,{left:x+"px",top:y+"px",width:w+"px",height:h+"px"});
      const fw=projection.vw,fh=projection.vh;
      Object.assign(flow.style,{left:(fit?x:0)+"px",top:(fit?y:0)+"px",width:fw+"px",height:fh+"px"});
      const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2350000/(vw*vh)));
      dust.width=Math.round(vw*scale);dust.height=Math.round(vh*scale);
      flow.width=Math.round(fw*scale);flow.height=Math.round(fh*scale);
      flow.hidden=clean||!renderer;
      draw();
    }
    function tick(now){
      raf=requestAnimationFrame(tick);
      if(now-last<1000/32)return;
      if(last)time+=Math.min((now-last)/1000,.1);
      last=now;
      draw();
    }
    function schedule(){
      cancelAnimationFrame(raf);last=0;
      if(playing&&!clean&&!document.hidden)raf=requestAnimationFrame(tick);
      control("motion").innerHTML=playing?pause:resume;
      label("motion",playing?"暂停星空":"播放星空");
    }
    function label(id,text){
      control(id).title=text;
      control(id).setAttribute("aria-label",text);
    }
    function musicState(){
      label("music",music.paused?"播放音乐":"暂停音乐");
      control("music").setAttribute("aria-pressed",String(!music.paused));
    }
    function showArt(on){
      clean=on;
      dialog.classList.toggle("only-art",on);
      control("restore").hidden=!on;
      resize();schedule();
      control(on?"restore":"art").focus({preventScroll:true});
    }
    function makeWish(x,y){
      lights.wish(x,y,time,!playing);draw();
      unlock();play("chime");
    }
    dialog.addEventListener("click",e=>{
      if(clean){showArt(false);return}
      const action=e.target.closest("[data-sky]")?.dataset.sky;
      if(action==="back")close();
      else if(action==="motion"){playing=!playing;schedule()}
      else if(action==="art")showArt(true);
      else if(action==="music"){
        if(music.paused)music.play().catch(musicState);
        else music.pause();
      }else if(action==="wish")makeWish(.25+Math.random()*.5,.2+Math.random()*.35);
      else makeWish(e.clientX/box.vw,e.clientY/box.vh);
    },options);
    dialog.addEventListener("cancel",e=>{
      e.preventDefault();
      if(clean)showArt(false);else close();
    },options);
    window.addEventListener("resize",resize,options);
    document.addEventListener("visibilitychange",schedule,options);
    music.addEventListener("play",musicState,options);
    music.addEventListener("pause",musicState,options);
    reduced.addEventListener("change",()=>{playing=!reduced.matches;schedule()},options);
    flow.addEventListener("webglcontextlost",()=>{renderer=null;flow.hidden=true},options);
    session=()=>{
      events.abort();cancelAnimationFrame(raf);
      renderer?.dispose();
      if(state.scene!=="diary")music.pause();
      dialog.classList.remove("only-art");
      dialog.replaceChildren();
    };
    dialog.showModal();
    resize();schedule();musicState();
    painting().then(images=>{
      if(!current())return;
      still.src=images.art.src;
      stars=images.stars;
      renderer=paintRenderer(flow,images);
      resize();
    }).catch(()=>{flow.hidden=true});
  }
  function close(){
    if(!active())return;
    dialog.close();session();session=null;
    if(location.hash==="#/stars")updateUrl();
  }
  return {open,close,active};
})();
