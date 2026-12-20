(() => {
  const chinese = document.documentElement.lang.startsWith("zh");
  const labelFor = (en, zh) => chinese ? zh : en;
  const colors = ["#15644e","#ae5714","#245da0","#864084","#576668"];
  const fmt = n => Number(n.toFixed(4)).toString();
  function plot(host, series, xmin, xmax, xlabel, band, cursor) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox","0 0 540 192");
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label",series.map(s=>s.name).join(", ")+labelFor(" by ", "，横轴为 ")+xlabel);
    function add(tag, attrs, label) {
      const el=document.createElementNS(ns,tag);
      for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
      if(label!==undefined) el.textContent=label;
      svg.append(el);
    }
    const xs=Array.from({length:201},(_,i)=>xmin+(xmax-xmin)*i/200);
    const ys=series.flatMap(s=>xs.map(s.f));
    const lo=Math.min(0,...ys), hi=Math.max(lo+0.01,...ys);
    const px=x=>52+465*(x-xmin)/(xmax-xmin), py=y=>150-133*(y-lo)/(hi-lo);
    if(band) add("rect",{x:px(band[0]),y:16,width:px(band[1])-px(band[0]),height:134,fill:"#f6e8da"});
    add("path",{d:"M52 16 V150 H517",fill:"none",stroke:"#788580"});
    for(const y of [lo,hi]) add("text",{x:48,y:py(y)+4,"text-anchor":"end","font-size":12},fmt(y));
    for(const x of [xmin,xmax]) add("text",{x:px(x),y:169,"text-anchor":"middle","font-size":12},fmt(x));
    add("text",{x:285,y:185,"text-anchor":"middle","font-size":13},xlabel);
    series.forEach((s,i)=>add("polyline",{points:xs.map(x=>px(x)+","+py(s.f(x))).join(" "),stroke:colors[i%5],fill:"none","stroke-width":2.5,"stroke-dasharray":i===1?"6 3":"none"}));
    if(cursor!==undefined) add("line",{x1:px(cursor),x2:px(cursor),y1:16,y2:150,stroke:"#333","stroke-dasharray":"2 3"});
    const legend=document.createElement("div");
    series.forEach((s,i)=>{const key=document.createElement("span");key.style.color=colors[i%5];key.textContent="━ "+s.name+"　";legend.append(key);});
    host.replaceChildren(svg,legend);
  }
  function surrogate(x,a,e) {
    const edge=a>0?1+e:1-e;
    const boundary=a!==0 && Math.abs(x-edge)<1e-10;
    const flat=!boundary && (a>0?x>edge:a<0 && x<edge);
    return {value:Math.min(x*a,Math.max(1-e,Math.min(1+e,x))*a),slope:flat?0:a,flat,boundary};
  }
  const settings={
    2:[["A",labelFor("Advantage", "优势值 A"),-2,2,.1,1],["e",labelFor("Clip width", "裁剪宽度"),.05,.4,.01,.2],["r",labelFor("Ratio", "概率比"),.2,2.5,.01,1]],
    9:[["c",labelFor("Trace coefficient", "迹系数"),0,1,.01,.97],["g",labelFor("Discount", "折扣因子"),0,1,.01,.99],["l",labelFor("GAE lambda", "GAE λ"),0,1,.01,.95],["h",labelFor("Horizon", "步数"),0,200,1,40],["hz",labelFor("Control frequency (Hz)", "控制频率（Hz）"),1,200,1,50]],
    14:[["b",labelFor("Worker probability", "Worker 概率"),.001,1,.001,.5],["p",labelFor("Target probability", "Target 概率"),.001,1,.001,.01],["u",labelFor("Current probability", "当前概率"),.001,1,.001,.02],["rho",labelFor("Truncation", "截断阈值"),1,10,.1,2]],
    18:[["k",labelFor("Snapshot interval", "快照更新间隔"),1,25,1,10],["beta",labelFor("EWMA retention", "EWMA 保留系数"),0,.99,.01,.9]],
    20:[["lw",labelFor("Historical weight (w)", "历史权重 w"),-2,1,"any",Math.log10(1.5)],["r",labelFor("Proximal ratio", "Proximal 比例"),.2,2,.01,1.1],["A",labelFor("Advantage", "优势值 A"),-2,2,.1,1],["e",labelFor("Clip width", "裁剪宽度"),.05,.4,.01,.2],["rho",labelFor("IMPACT threshold", "IMPACT 阈值"),1,10,.1,2]]
  };
  for(const box of document.querySelectorAll(".rl-demo")){
    const id=Number(box.dataset.figure);
    const state={};
    const chart=document.createElement("div"), result=document.createElement("output");
    const controls=document.createElement("div");box.append(controls,chart,result);
    const inputs=[];
    let combined=false, step=0, timer=null;
    function button(label,action){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=action;controls.append(b);return b;}
    for(const [key,name,min,max,inc,start] of settings[id]||[]){
      const label=document.createElement("label"), value=document.createElement("span"), input=document.createElement("input");
      Object.assign(input,{type:"range",min,max,step:inc,value:start});label.append(value,input);controls.append(label);
      function update(){state[key]=Number(input.value);value.textContent=name+" · "+fmt(key==="lw"?10**state[key]:state[key]);}
      update();input.oninput=()=>{update();draw();};inputs.push(()=>{input.value=start;update();});
    }
    if(id===9){const check=document.createElement("input"), label=document.createElement("label");check.type="checkbox";label.append(check,labelFor("Include discount and GAE lambda", "计入折扣因子和 GAE λ"));controls.append(label);check.oninput=()=>{combined=check.checked;draw();};inputs.push(()=>{check.checked=false;combined=false;});}
    let play;
    if([4,15,24].includes(id)){
      const limit=id===15?16:7;
      const stop=()=>{clearInterval(timer);timer=null;play.textContent=labelFor("Play", "播放");};
      function advance(){step=step===limit?0:step+1;draw();if(step===limit)stop();}
      play=button(labelFor("Play", "播放"),()=>{if(timer){stop();return;}if(step===limit)step=0;play.textContent=labelFor("Pause", "暂停");timer=setInterval(advance,850);draw();});
      button(labelFor("Step", "前进一步"),()=>{stop();advance();});inputs.push(()=>{stop();step=0;});
    }
    button(labelFor("Reset", "重置"),()=>{inputs.forEach(fn=>fn());draw();});
    function lanes(rows,active) {
      chart.replaceChildren();
      for(const [label,cells] of rows){
        const row=document.createElement("div"), heading=document.createElement("strong");
        row.className="rl-lane";heading.textContent=label;row.append(heading);
        cells.forEach((text,i)=>{
          const cell=document.createElement("span");cell.textContent=text;
          if(i===active)cell.classList.add("current");
          if(i>active && id!==15)cell.classList.add("future");
          if(text.includes("V"))cell.style.borderBottomColor=colors[Number(text.match(/V(\d+)/)?.[1]||0)%5];
          row.append(cell);
        });
        chart.append(row);
      }
    }
    function draw(){
      const {A,e,r,c,g,l,h,hz,b,p,u,rho,k,beta,lw}=state;
      if(id===2){
        const s=surrogate(r,A,e);
        plot(chart,[{name:labelFor("Unclipped", "未裁剪"),f:x=>x*A},{name:"PPO",f:x=>surrogate(x,A,e).value}],.2,2.5,labelFor("Probability ratio", "动作概率比"),A>0?[1+e,2.5]:A<0?[.2,1-e]:[.2,2.5],r);
        result.value=labelFor("Objective ", "目标值 ")+fmt(s.value)+labelFor(" · slope ", " · 斜率 ")+(s.boundary?labelFor("undefined at the kink", "拐点处不可导"):fmt(s.slope));
      } else if(id===9){
        const weights=[1,.98,.95,.9,c].map((v,i)=>({name:(i===4?labelFor("Selected ", "选定值 "):"")+"c = "+v,f:x=>((combined?g*l:1)*v)**x}));
        plot(chart,weights,0,200,labelFor("Horizon (steps)", "时间跨度（步）"),null,h);result.value=labelFor("Remaining weight ", "剩余权重 ")+fmt(weights[4].f(h))+labelFor(" at ", "，第 ")+h+labelFor(" steps (", " 步（")+fmt(h/hz)+labelFor(" s)", " 秒）");
      } else if(id===14){
        const floor=b/rho,den=Math.max(p,floor);result.value=labelFor("Learner / worker: ", "Learner / Worker：")+fmt(u/b)+labelFor("   ·   Learner / target: ", "   ·   Learner / Target：")+fmt(u/p)+labelFor("\nWorker floor: ", "\nWorker 下限：")+fmt(floor)+labelFor("   ·   Selected denominator: ", "   ·   实际分母：")+fmt(den)+" ("+(p===floor?labelFor("tie", "相等"):p>floor?labelFor("target", "目标概率"):labelFor("worker floor", "Worker 下限"))+labelFor(")\nIMPACT ratio: ", ")\nIMPACT 比例：")+fmt(u/den);
      } else if(id===18){
        const path=Array.from({length:61},(_,t)=>.035*t+.32*Math.sin(t/5)),avg=[path[0]];
        for(let i=1;i<path.length;i++)avg[i]=beta*avg[i-1]+(1-beta)*path[i];
        plot(chart,[{name:labelFor("Learner", "学习器"),f:t=>path[Math.floor(t)]},{name:labelFor("Snapshot", "定期快照"),f:t=>path[k*Math.floor(t/k)]},{name:"EWMA",f:t=>avg[Math.floor(t)]}],0,60,labelFor("Optimizer step", "优化步数"));
      } else if(id===20){
        const w=10**lw;
        result.value=[["PPO",r*w,1],["IMPACT",r*Math.min(1,rho*w),1],["Decoupled PPO",r,w]].map(([name,x,scale])=>{
          const s=surrogate(x,A,e);return name+labelFor("   ·   ratio ", "   ·   比例 ")+fmt(x)+labelFor("   ·   objective ", "   ·   目标值 ")+fmt(scale*s.value)+labelFor("   ·   log-probability gradient ", "   ·   对数概率梯度 ")+(s.boundary?labelFor("undefined", "不可导"):fmt(scale*x*s.slope))+"   ·   "+(s.boundary?labelFor("at kink", "拐点"):s.flat?labelFor("saturated", "已饱和"):labelFor("inside active region", "有效区间"));
        }).join("\n");
      } else if(id===15){
        const slots=[0,1,2,3].map(i=>{const uses=Math.floor((step+3-i)/4);const cycle=Math.max(0,Math.floor((uses-1)/2));return (step>0&&(step-1)%4===i?"▶ ":"")+labelFor("Slot ", "槽位 ")+(i+1)+labelFor(" · batch ", " · 批次 ")+(i+4*cycle+1)+" · V"+(i+4*cycle)+labelFor(" · uses ", " · 已用 ")+(uses?1+(uses-1)%2:0)+"/2";});lanes([[labelFor("Buffer", "缓冲区"),slots.map(s=>s.split(" · ").slice(1).join(" · "))]],(step+3)%4);result.value=slots.join("\n");
      } else if(id===24){
        const versions=Array.from({length:step+1},(_,i)=>Math.floor(i/2));
        const seq=Array.from({length:8},(_,i)=>"V"+Math.floor(i/2));lanes([[labelFor("Fixed", "固定权重"),seq.map(()=>"V0")],[labelFor("In-flight", "中途刷新"),seq],[labelFor("Learner", "学习器"),seq]],step);
        result.value=labelFor("Token: ", "Token：")+(step+1)+labelFor("   ·   Learner: V", "   ·   学习器：V")+versions.at(-1)+labelFor("\nFixed rollout: ", "\n固定权重：")+versions.map(()=>"V0").join(" → ")+labelFor("   ·   lag ", "   ·   落后版本数 ")+versions.at(-1)+labelFor("\nIn-flight refresh: ", "\n中途同步：")+versions.map(v=>"V"+v).join(" → ")+labelFor("   ·   lag 0", "   ·   落后版本数 0");
      } else {
        const v=Math.floor(step/4)*3,phase=step%4;
        const ticks=Array.from({length:8},(_,i)=>i);
        lanes([["PPO actor",ticks.map(i=>i%4?labelFor("Idle", "等待"):"V"+Math.floor(i/4)*3)],["PPO learner",ticks.map(i=>i%4?"V"+(i-Math.floor(i/4)):labelFor("Idle", "等待"))],["IMPALA worker",ticks.map(i=>"V"+(i-i%3))],["IMPALA learner",ticks.map(i=>"V"+i)]],step);
        result.value=labelFor("Tick ", "时刻 ")+step+"\nPPO actor: "+(phase?labelFor("waiting", "等待"):labelFor("collect V", "采样 V")+v)+labelFor("   ·   learner: ", "   ·   学习器：")+(phase?labelFor("update V", "更新至 V")+(v+phase):labelFor("waiting for batch", "等待数据"))+"\nIMPALA learner: V"+step+labelFor("   ·   collecting workers: ", "   ·   采样中的 worker：")+[2,3,4].map(period=>"V"+(step-step%period)).join(" / ");
      }
    }
    draw();
    function track(){window.gtag?.("event","demo_interaction",{demo_name:"async-rl-figure-"+id});box.removeEventListener("input",track);box.removeEventListener("click",click);}
    function click(event){if(event.target.closest("button"))track();}
    box.addEventListener("input",track);box.addEventListener("click",click);
  }
})();
