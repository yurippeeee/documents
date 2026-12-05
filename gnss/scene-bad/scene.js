/* 図解シーンの共通部品: SVG の要素づくり・流れる光る点・前後のシーンへの移動 */
var SC=(function(){
  var NS="http://www.w3.org/2000/svg",TOTAL=19,VER="1796491000";   // VER: 版の番号。移動先の URL には、古いページが出ないように、その時の時刻を付ける
  function G(i){return document.getElementById(i);}
  function el(n,a,p,t){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;if(p)p.appendChild(e);return e;}
  function sat(p,x,y,tip,label,anchor){var g=el("g",{},p);
    el("circle",{cx:x,cy:y,r:20,fill:"transparent"},g);
    el("rect",{x:x-7,y:y-5,width:14,height:10,rx:2,class:"thin",stroke:"var(--ink)"},g);
    el("line",{x1:x-19,y1:y,x2:x-7,y2:y,stroke:"var(--ink)","stroke-width":1.2},g);
    el("line",{x1:x+7,y1:y,x2:x+19,y2:y,stroke:"var(--ink)","stroke-width":1.2},g);
    if(label)el("text",{x:x+(anchor==="end"?-24:24),y:y-22,"text-anchor":anchor||"start"},g,label);return g;}
  var still=matchMedia("(prefers-reduced-motion:reduce)").matches,flows=[],ticks=[];
  /* a から b へ流れる光る点。on() が false の間は消す */
  function flow(p,a,b,on,n,col){for(var k=0;k<(n||3);k++)flows.push({a:a,b:b,on:on||function(){return true;},ph:k/(n||3),e:el("circle",{r:3.2,fill:col||"var(--analog)"},p)});}
  function frame(t){flows.forEach(function(d){var u=still?d.ph:(t/2600+d.ph)%1,a=typeof d.a==="function"?d.a():d.a,b=typeof d.b==="function"?d.b():d.b;
      d.e.setAttribute("cx",a[0]+(b[0]-a[0])*u);d.e.setAttribute("cy",a[1]+(b[1]-a[1])*u);d.e.setAttribute("opacity",d.on()?Math.min(1,u*8,(1-u)*8):0);});
    ticks.forEach(function(f){f(t);});if(!still)requestAnimationFrame(frame);}
  function tick(f){ticks.push(f);}
  /* 数式の記号を図の中に書く。sub は下付きの文字 */
  function sym(p,a,base,sub){var o={class:"sym"};for(var k in a)o[k]=a[k];var t=el("text",o,p,base);if(sub)el("tspan",{dy:5,"font-size":"11"},t,sub);return t;}
  function sgn(v){return v>0?"+":v<0?"−":"";}
  function init(n){
    var h=document.querySelector("header"),nav=document.createElement("nav"),f=function(k){return String(k).padStart(2,"0")+".html?t="+Date.now();};
    nav.innerHTML='<a href="../../gnss.html" aria-label="目次へ"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h12M4 10h12M4 14h12"/></svg></a><a href="'+f(n-1)+'" aria-label="前の図へ" class="nx pv'+(n<=1?' off':'')+'"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l-6 6 6 6"/></svg>前へ</a><span class="pg" role="img" aria-label="'+n+' / '+TOTAL+'"><i style="width:'+(100*n/TOTAL)+'%"></i></span><a href="'+f(n+1)+'" aria-label="次の図へ" class="nx'+(n>=TOTAL?' off':'')+'">次へ<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l6 6-6 6"/></svg></a>';
    h.appendChild(nav);
    document.addEventListener("keydown",function(e){if(e.target.tagName==="INPUT")return;if(e.key==="ArrowRight"&&n<TOTAL)location.href=f(n+1);if(e.key==="ArrowLeft"&&n>1)location.href=f(n-1);});
    // スライダーをマウスや指で動かした後は、フォーカスを外す（左右のキーがページの移動に効くように）
    // スライダーが動かせることを示す: 塗りの長さを値に合わせ、触るまでつまみを光らせる（スライダーが 2 本あるページでは両方）
    Array.prototype.forEach.call(document.querySelectorAll("input[type=range]"),function(sl){var byPtr=false,mn=+sl.min,mx=+sl.max,
        fill=function(){sl.style.setProperty("--p",(100*(+sl.value-mn)/(mx-mn))+"%");};
      sl.addEventListener("pointerdown",function(){byPtr=true;});sl.addEventListener("change",function(){if(byPtr){sl.blur();byPtr=false;}});
      sl.classList.add("hint");fill();sl.addEventListener("input",fill);
      ["pointerdown","keydown"].forEach(function(ev){sl.addEventListener(ev,function(){sl.classList.remove("hint");});});});
    // 図の下の数式。KaTeX を読み込み、#fx の式と、#fl の各行（p・li）の中の $...$ を組む
    var fx=document.getElementById("fx"),fl=document.getElementById("fl");
    if(fx){var K="../html/katex/",ln=document.createElement("link");ln.rel="stylesheet";ln.href=K+"katex.min.css";document.head.appendChild(ln);
      var sc=document.createElement("script");sc.src=K+"katex.min.js";sc.onload=function(){
        katex.render(fx.getAttribute("data-tex"),fx,{displayMode:true,throwOnError:false});
        if(fl)[].forEach.call(fl.querySelectorAll("p,li"),function(b){var parts=b.textContent.split("$");b.textContent="";parts.forEach(function(q,i){if(i%2){var sp=document.createElement("span");katex.render(q,sp,{throwOnError:false});b.appendChild(sp);}else b.appendChild(document.createTextNode(q));});});};
      document.head.appendChild(sc);}
    requestAnimationFrame(frame);}
  /* 直線の上の図（4〜6 枚目）の共通の部品。1 px を 1 m として、衛星・受信機・測った距離である擬似距離の帯（紫）・そのうち誤差の分（橙）を描く。
     two: 右側にも衛星を置く。戻り値の set(bm) に距離誤差 [m] を渡すと、帯の長さを合わせる */
  function line1d(g,two,oy){var XA=150,L=440,XB=XA+L,DA=170,DB=L-DA,Y=130,XR=XA+DA,YA=181,YB=213;oy=oy==null?8:oy;
    // 擬似距離は紫の寸法線で描き、値は線の外に書く。橙の線は、そのうち距離誤差の分
    function dim(){return el("path",{fill:"none",stroke:"var(--digital)","stroke-width":1.6},g);}
    function err(y){return el("line",{y1:y+oy,y2:y+oy,x1:XR,stroke:"var(--analog)","stroke-width":5},g);}
    function dd(a,b,y){return "M"+a+","+y+"H"+b+"M"+a+","+(y-6)+"v12M"+b+","+(y-6)+"v12";}
    el("line",{x1:XA,y1:Y,x2:XB,y2:Y,stroke:"var(--line)"},g);sat(g,XA,Y);if(two)sat(g,XB,Y);
    var dg=el("g",{filter:"url(#glow)"},g);flow(dg,[XA,Y],[XR,Y]);if(two)flow(dg,[XB,Y],[XR,Y]);
    el("circle",{cx:XR,cy:Y,r:7,class:"thin",stroke:"var(--ink)",fill:"var(--bg)"},g);
    el("line",{x1:XR,y1:Y+8,x2:XR,y2:two?234:YA+Math.max(oy,0)+8,stroke:"var(--ink)","stroke-dasharray":"2 4"},g);
    var bA=dim(),oA=err(YA),tA=el("text",{x:XA-12,y:YA+5,class:"val","text-anchor":"end",style:"font-size:15px;fill:var(--digital)"},g),bB=two?dim():null,oB=two?err(YB):null,tB=two?el("text",{x:XB+12,y:YB+5,class:"val",style:"font-size:15px;fill:var(--digital)"},g):null;
    return {XA:XA,XB:XB,XR:XR,Y:Y,L:L,DA:DA,DB:DB,tA:tA,set:function(bm){var da=bm>=0?"":"4 3";
      bA.setAttribute("d",dd(XA,XR+bm,YA));oA.setAttribute("x2",XR+bm);oA.setAttribute("stroke-dasharray",da);tA.textContent="測った距離 "+(DA+bm)+" m";
      if(two){bB.setAttribute("d",dd(XR-bm,XB,YB));oB.setAttribute("x2",XR-bm);oB.setAttribute("stroke-dasharray",da);tB.textContent="レンジ "+(DB+bm)+" m";}}};}
  /* 時計誤差 [ナノ秒] と、右下の値 [m] の表示（4〜6 枚目で共通） */
  function err1d(ns,bm){G("vT").textContent=sgn(ns)+Math.abs(ns)+" ナノ秒";G("vD").textContent=sgn(bm)+Math.abs(bm)+" m";}
  /* 平面の図（10〜13 枚目）の共通の部品。8 枚目と同じ配置で、衛星 3 機と擬似距離の円（紫）を描き、
     仮の円（緑。中心 x,y と半径 b）と、3 つの円との残差（水色）を描く。半径 b は距離誤差と同じ橙で描く。距離誤差は 36 m に固定する */
  function plane(pg,cl,bl){var R=[330,340],S=[[120,250],[385,50],[660,170]],M=0.299792458/0.42,N=["①","②","③"],BP=36/M,
        rho=S.map(function(s){return Math.hypot(s[0]-R[0],s[1]-R[1])+BP;});
    // 仮の円 e=[x,y,b] から、残差 d[i] = 擬似距離 − (中心までの距離 + b) と、直す量 dx を出す
    function step(e){var A=[],d=[],u=[];S.forEach(function(s,i){var r=Math.hypot(e[0]-s[0],e[1]-s[1]);u.push([(e[0]-s[0])/r,(e[1]-s[1])/r]);A.push([u[i][0],u[i][1],1,rho[i]-(r+e[2])]);d.push(rho[i]-(r+e[2]));});
      for(var c=0;c<3;c++){var p=c;for(var r2=c+1;r2<3;r2++)if(Math.abs(A[r2][c])>Math.abs(A[p][c]))p=r2;var t=A[c];A[c]=A[p];A[p]=t;for(r2=0;r2<3;r2++)if(r2!==c){var f=A[r2][c]/A[c][c];for(var k=c;k<4;k++)A[r2][k]-=f*A[c][k];}}
      return {d:d,u:u,dx:[A[0][3]/A[0][0],A[1][3]/A[1][1],A[2][3]/A[2][2]]};}
    S.forEach(function(s,i){el("circle",{cx:s[0],cy:s[1],r:rho[i],class:"thin",stroke:"var(--digital)","stroke-width":1.5},pg);});
    var under=el("g",{},pg),gc=el("circle",{fill:"rgba(75,224,138,.08)",stroke:"var(--out)","stroke-width":2},pg),
        og=S.map(function(){return el("line",{stroke:"var(--gap)","stroke-width":3.5,"stroke-linecap":"round"},pg);});
    S.forEach(function(s,i){sat(pg,s[0],s[1]);el("text",{x:s[0]+(i===2?-26:26),y:s[1]-12,"text-anchor":i===2?"end":"start",class:"val"},pg,N[i]);});
    var dot=el("circle",{r:5,fill:"var(--out)",filter:"url(#glow)"},pg),top=el("g",{},pg);
    // 数式の記号: 残差 Δρ、仮の円の中心（cl）と半径（bl）
    var rb=el("line",{stroke:"var(--analog)","stroke-width":2.5},pg);
    var gl=S.map(function(s,i){return sym(pg,{"text-anchor":"middle",style:"fill:var(--gap)"},"Δρ",String(i+1));}),
        tc=sym(pg,{"text-anchor":"middle",style:"fill:var(--out)"},cl),tb=sym(pg,{"text-anchor":"middle",style:"fill:var(--analog)"},bl);
    function m(v){var r=Math.round(v*M);return sgn(r)+Math.abs(r);}
    return {M:M,S:S,rho:rho,E0:[520,340,25],step:step,under:under,top:top,m:m,
      gaps:function(q){return q.d.map(function(v,i){return N[i]+(m(v)||"0");}).join(" ")+" m";},
      show:function(e){var q=step(e);gc.setAttribute("cx",e[0]);gc.setAttribute("cy",e[1]);gc.setAttribute("r",Math.abs(e[2]));dot.setAttribute("cx",e[0]);dot.setAttribute("cy",e[1]);
        og.forEach(function(l,i){var a=[e[0]+q.u[i][0]*e[2],e[1]+q.u[i][1]*e[2]];l.setAttribute("x1",a[0]);l.setAttribute("y1",a[1]);l.setAttribute("x2",a[0]+q.u[i][0]*q.d[i]);l.setAttribute("y2",a[1]+q.u[i][1]*q.d[i]);
          var h=q.d[i]/2,sd=i==1?-1:1;gl[i].setAttribute("x",Math.max(30,Math.min(770,a[0]+q.u[i][0]*h-sd*q.u[i][1]*20)));gl[i].setAttribute("y",Math.max(20,Math.min(530,a[1]+q.u[i][1]*h+sd*q.u[i][0]*20+5)));});
        var b=Math.abs(e[2]);tc.setAttribute("x",e[0]);tc.setAttribute("y",e[1]-b-10);tb.setAttribute("text-anchor","start");tb.setAttribute("x",e[0]+b+8);tb.setAttribute("y",e[1]-4);rb.setAttribute("x1",e[0]);rb.setAttribute("y1",e[1]);rb.setAttribute("x2",e[0]+b);rb.setAttribute("y2",e[1]);return q;}};}
  return {G:G,el:el,sat:sat,flow:flow,tick:tick,sgn:sgn,init:init,still:still,line1d:line1d,err1d:err1d,plane:plane,sym:sym};
})();
