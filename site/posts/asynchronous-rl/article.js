(() => {
  const colors = ["#15644e","#ae5714","#245da0","#864084","#576668"];
  const fmt = n => Number(n.toFixed(4)).toString();
  function plot(host, series, xmin, xmax, xlabel, band, cursor) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox","0 0 540 192");
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label",series.map(s=>s.name).join(", ")+" by "+xlabel);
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
    2:[["A","Advantage",-2,2,.1,1],["e","Clip width",.05,.4,.01,.2],["r","Ratio",.2,2.5,.01,1]],
    9:[["c","Trace coefficient",0,1,.01,.97],["g","Discount",0,1,.01,.99],["l","GAE lambda",0,1,.01,.95],["h","Horizon",0,200,1,40],["hz","Control frequency (Hz)",1,200,1,50]],
    14:[["b","Worker probability",.001,1,.001,.5],["p","Target probability",.001,1,.001,.01],["u","Current probability",.001,1,.001,.02],["rho","Truncation",1,10,.1,2]],
    18:[["k","Snapshot interval",1,25,1,10],["beta","EWMA retention",0,.99,.01,.9]],
    20:[["lw","Historical weight (w)",-2,1,"any",Math.log10(1.5)],["r","Proximal ratio",.2,2,.01,1.1],["A","Advantage",-2,2,.1,1],["e","Clip width",.05,.4,.01,.2],["rho","IMPACT threshold",1,10,.1,2]]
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
    if(id===9){const check=document.createElement("input"), label=document.createElement("label");check.type="checkbox";label.append(check,"Include discount and GAE lambda");controls.append(label);check.oninput=()=>{combined=check.checked;draw();};inputs.push(()=>{check.checked=false;combined=false;});}
    let play;
    if([4,15,24].includes(id)){
      const limit=id===15?16:7;
      const stop=()=>{clearInterval(timer);timer=null;play.textContent="Play";};
      function advance(){step=step===limit?0:step+1;draw();if(step===limit)stop();}
      play=button("Play",()=>{if(timer){stop();return;}if(step===limit)step=0;play.textContent="Pause";timer=setInterval(advance,850);draw();});
      button("Step",()=>{stop();advance();});inputs.push(()=>{stop();step=0;});
    }
    button("Reset",()=>{inputs.forEach(fn=>fn());draw();});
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
        plot(chart,[{name:"Unclipped",f:x=>x*A},{name:"PPO",f:x=>surrogate(x,A,e).value}],.2,2.5,"Probability ratio",A>0?[1+e,2.5]:A<0?[.2,1-e]:[.2,2.5],r);
        result.value="Objective "+fmt(s.value)+" · slope "+(s.boundary?"undefined at the kink":fmt(s.slope));
      } else if(id===9){
        const weights=[1,.98,.95,.9,c].map((v,i)=>({name:(i===4?"Selected ":"")+"c = "+v,f:x=>((combined?g*l:1)*v)**x}));
        plot(chart,weights,0,200,"Horizon (steps)",null,h);result.value="Remaining weight "+fmt(weights[4].f(h))+" at "+h+" steps ("+fmt(h/hz)+" s)";
      } else if(id===14){
        const floor=b/rho,den=Math.max(p,floor);result.value="Learner / worker: "+fmt(u/b)+"   ·   Learner / target: "+fmt(u/p)+"\nWorker floor: "+fmt(floor)+"   ·   Selected denominator: "+fmt(den)+" ("+(p===floor?"tie":p>floor?"target":"worker floor")+")\nIMPACT ratio: "+fmt(u/den);
      } else if(id===18){
        const path=Array.from({length:61},(_,t)=>.035*t+.32*Math.sin(t/5)),avg=[path[0]];
        for(let i=1;i<path.length;i++)avg[i]=beta*avg[i-1]+(1-beta)*path[i];
        plot(chart,[{name:"Learner",f:t=>path[Math.floor(t)]},{name:"Snapshot",f:t=>path[k*Math.floor(t/k)]},{name:"EWMA",f:t=>avg[Math.floor(t)]}],0,60,"Optimizer step");
      } else if(id===20){
        const w=10**lw;
        result.value=[["PPO",r*w,1],["IMPACT",r*Math.min(1,rho*w),1],["Decoupled PPO",r,w]].map(([name,x,scale])=>{
          const s=surrogate(x,A,e);return name+"   ·   ratio "+fmt(x)+"   ·   objective "+fmt(scale*s.value)+"   ·   log-probability gradient "+(s.boundary?"undefined":fmt(scale*x*s.slope))+"   ·   "+(s.boundary?"at kink":s.flat?"saturated":"inside active region");
        }).join("\n");
      } else if(id===15){
        const slots=[0,1,2,3].map(i=>{const uses=Math.floor((step+3-i)/4);const cycle=Math.max(0,Math.floor((uses-1)/2));return (step>0&&(step-1)%4===i?"▶ ":"")+"Slot "+(i+1)+" · batch "+(i+4*cycle+1)+" · V"+(i+4*cycle)+" · uses "+(uses?1+(uses-1)%2:0)+"/2";});lanes([["Buffer",slots.map(s=>s.split(" · ").slice(1).join(" · "))]],(step+3)%4);result.value=slots.join("\n");
      } else if(id===24){
        const versions=Array.from({length:step+1},(_,i)=>Math.floor(i/2));
        const seq=Array.from({length:8},(_,i)=>"V"+Math.floor(i/2));lanes([["Fixed",seq.map(()=>"V0")],["In-flight",seq],["Learner",seq]],step);
        result.value="Token: "+(step+1)+"   ·   Learner: V"+versions.at(-1)+"\nFixed rollout: "+versions.map(()=>"V0").join(" → ")+"   ·   lag "+versions.at(-1)+"\nIn-flight refresh: "+versions.map(v=>"V"+v).join(" → ")+"   ·   lag 0";
      } else {
        const v=Math.floor(step/4)*3,phase=step%4;
        const ticks=Array.from({length:8},(_,i)=>i);
        lanes([["PPO actor",ticks.map(i=>i%4?"Idle":"V"+Math.floor(i/4)*3)],["PPO learner",ticks.map(i=>i%4?"V"+(i-Math.floor(i/4)):"Idle")],["IMPALA worker",ticks.map(i=>"V"+(i-i%3))],["IMPALA learner",ticks.map(i=>"V"+i)]],step);
        result.value="Tick "+step+"\nPPO actor: "+(phase?"waiting":"collect V"+v)+"   ·   learner: "+(phase?"update V"+(v+phase):"waiting for batch")+"\nIMPALA learner: V"+step+"   ·   collecting workers: "+[2,3,4].map(period=>"V"+(step-step%period)).join(" / ");
      }
    }
    draw();
    function track(){window.gtag?.("event","demo_interaction",{demo_name:"async-rl-figure-"+id});box.removeEventListener("input",track);box.removeEventListener("click",click);}
    function click(event){if(event.target.closest("button"))track();}
    box.addEventListener("input",track);box.addEventListener("click",click);
  }
})();
