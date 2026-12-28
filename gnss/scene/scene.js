/* 図解シーンの共通部品: SVG の要素づくり・流れる光る点・前後のシーンへの移動 */
var SC=(function(){
  var NS="http://www.w3.org/2000/svg",TOTAL=41,VER="1796937930";   // VER: 版の番号。移動先の URL には、古いページが出ないように、その時の時刻を付ける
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
    if(fx||fl){var K="../html/katex/",ln=document.createElement("link");ln.rel="stylesheet";ln.href=K+"katex.min.css";document.head.appendChild(ln);
      var sc=document.createElement("script");sc.src=K+"katex.min.js";sc.onload=function(){
        if(fx)katex.render(fx.getAttribute("data-tex"),fx,{displayMode:true,throwOnError:false});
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
    el("line",{x1:XA,y1:Y,x2:XB,y2:Y,stroke:"var(--line)"},g);sat(g,XA,Y,null,"衛星","end");if(two)sat(g,XB,Y,null,"衛星");el("text",{x:XR,y:Y-18,"text-anchor":"middle"},g,"受信機");
    var dg=el("g",{filter:"url(#glow)"},g);flow(dg,[XA,Y],[XR,Y]);if(two)flow(dg,[XB,Y],[XR,Y]);
    el("circle",{cx:XR,cy:Y,r:7,class:"thin",stroke:"var(--ink)",fill:"var(--bg)"},g);
    el("line",{x1:XR,y1:Y+8,x2:XR,y2:two?234:YA+Math.max(oy,0)+8,stroke:"var(--ink)","stroke-dasharray":"2 4"},g);
    var bA=dim(),oA=err(YA),tA=el("text",{x:XA-12,y:YA+5,class:"val","text-anchor":"end",style:"font-size:15px;fill:var(--digital)"},g),bB=two?dim():null,oB=two?err(YB):null,tB=two?el("text",{x:XB+12,y:YB+5,class:"val",style:"font-size:15px;fill:var(--digital)"},g):null,eA=two?el("text",{y:YA+oy+5,style:"fill:var(--analog)"},g,"距離誤差"):null,eB=two?el("text",{y:YB+oy+5,"text-anchor":"end",style:"fill:var(--analog)"},g,"距離誤差"):null;
    return {XA:XA,XB:XB,XR:XR,Y:Y,L:L,DA:DA,DB:DB,tA:tA,set:function(bm){var da=bm>=0?"":"4 3";
      bA.setAttribute("d",dd(XA,XR+bm,YA));oA.setAttribute("x2",XR+bm);oA.setAttribute("stroke-dasharray",da);tA.textContent="擬似距離 "+(DA+bm)+" m";
      if(two){eA.setAttribute("x",XR+Math.max(bm,0)+12);eB.setAttribute("x",XR-Math.max(bm,0)-12);bB.setAttribute("d",dd(XR-bm,XB,YB));oB.setAttribute("x2",XR-bm);oB.setAttribute("stroke-dasharray",da);tB.textContent="擬似距離 "+(DB+bm)+" m";}}};}
  /* 時計誤差 [ナノ秒] と、右下の値 [m] の表示（4〜6 枚目で共通） */
  function err1d(ns,bm){G("vT").textContent=sgn(ns)+Math.abs(ns)+" ナノ秒";G("vD").textContent=sgn(bm)+Math.abs(bm)+" m";}
  /* 平面の図（10〜20 枚目）の共通の部品。8 枚目と同じ配置で、衛星 3 機と擬似距離の円（紫）を描き、
     仮の円（緑。中心 x,y と半径 b）と、3 つの円との残差（水色）を描く。半径 b は距離誤差と同じ橙で描く。距離誤差は 36 m に固定する */
  function plane(pg,cl,bl,zm){zm=zm||{k:1,c:[0,0],o:[0,0]};   // zm: 図を拡大するときの倍率 k と、中心にする点 c、それを置く画面の位置 o
    function mp(p){return [(p[0]-zm.c[0])*zm.k+zm.o[0],(p[1]-zm.c[1])*zm.k+zm.o[1]];}
    var R=mp([330,340]),S=[[120,250],[385,50],[660,170]].map(mp),M=0.299792458/0.42/zm.k,N=["①","②","③"],BP=36/M,E0=mp([312,362]).concat(14*zm.k),
        rho=S.map(function(s){return Math.hypot(s[0]-R[0],s[1]-R[1])+BP;});
    // 仮の円 e=[x,y,b] から、残差 d[i] = 擬似距離 − (中心までの距離 + b) と、直す量 dx を出す
    function step(e){var A=[],d=[],u=[];S.forEach(function(s,i){var r=Math.hypot(e[0]-s[0],e[1]-s[1]);u.push([(e[0]-s[0])/r,(e[1]-s[1])/r]);A.push([u[i][0],u[i][1],1,rho[i]-(r+e[2])]);d.push(rho[i]-(r+e[2]));});
      for(var c=0;c<3;c++){var p=c;for(var r2=c+1;r2<3;r2++)if(Math.abs(A[r2][c])>Math.abs(A[p][c]))p=r2;var t=A[c];A[c]=A[p];A[p]=t;for(r2=0;r2<3;r2++)if(r2!==c){var f=A[r2][c]/A[c][c];for(var k=c;k<4;k++)A[r2][k]-=f*A[c][k];}}
      return {d:d,u:u,dx:[A[0][3]/A[0][0],A[1][3]/A[1][1],A[2][3]/A[2][2]]};}
    var cs=S.map(function(s,i){return el("circle",{cx:s[0],cy:s[1],r:rho[i],class:"thin",stroke:"var(--digital)","stroke-width":1.5},pg);});
    var under=el("g",{},pg),gc=el("circle",{fill:"rgba(75,224,138,.08)",stroke:"var(--out)","stroke-width":2},pg),
        og=S.map(function(){return el("line",{stroke:"var(--gap)","stroke-width":3.5,"stroke-linecap":"round"},pg);});
    S.forEach(function(s,i){sat(pg,s[0],s[1]);el("text",{x:s[0]+(i===2?-26:26),y:s[1]-12,"text-anchor":i===2?"end":"start",class:"val"},pg,"衛星 "+N[i]);});
    var dot=el("circle",{r:5,fill:"var(--out)",filter:"url(#glow)"},pg),top=el("g",{},pg);
    // 数式の記号: 残差 Δρ、仮の円の中心（cl）と半径（bl）
    var rb=el("line",{stroke:"var(--analog)","stroke-width":2.5},pg);
    var gl=S.map(function(s,i){return sym(pg,{"text-anchor":"middle",style:"fill:var(--gap)"},"Δρ",String(i+1));}),
        tc=el("text",{class:"bl"},pg,cl),tcl=el("line",{stroke:"var(--out)","stroke-opacity":.7},pg),tb=sym(pg,{"text-anchor":"middle",style:"fill:var(--analog)"},bl);
    function m(v){var r=Math.round(v*M);return sgn(r)+Math.abs(r);}
    // 仮の円 e での連立方程式を [m] で返す。17〜20 枚目に出す筆算と同じ順に、出す桁に丸めながら解く。g[i], h[i]: 中心を右・上へ 1 m 動かしたときの r_i の変化量。d[i]: 残差。dx, dy, db: 解
    function lin(e){var q=step(e),r2=function(v){return Math.round(v*100)/100;},g=q.u.map(function(u){return r2(u[0]);}),h=q.u.map(function(u){return r2(-u[1]);}),d=q.d.map(function(v){return Math.round(v*M);}),
          a1=r2(g[0]-g[1]),b1=r2(h[0]-h[1]),c1=d[0]-d[1],a2=r2(g[2]-g[1]),b2=r2(h[2]-h[1]),c2=d[2]-d[1],a3=r2(a1/b1),c3=Math.round(c1/b1),a4=r2(a2/b2),c4=Math.round(c2/b2),a5=r2(a3-a4),c5=c3-c4,
          dx=Math.round(c5/a5),dy=Math.round(c3-a3*dx),db=Math.round(d[0]-g[0]*dx-h[0]*dy);
      return {g:g,h:h,d:d,a1:a1,b1:b1,c1:c1,a2:a2,b2:b2,c2:c2,a3:a3,c3:c3,a4:a4,c4:c4,a5:a5,c5:c5,dx:dx,dy:dy,db:db};}
    // 接線: 擬似距離の円の上で、仮の円の中心にいちばん近い点 T を通り、衛星への線に直角な直線。戻り値に仮の円 e を渡すと描き直し、[{T, u}] を返す
    function lines(par){var ls=S.map(function(){return el("line",{stroke:"var(--digital)","stroke-width":2.2},par);}),ds=S.map(function(){return el("circle",{r:4.5,fill:"var(--digital)"},par);}),
          ts=S.map(function(s,i){return el("text",{"text-anchor":"middle",class:"tl"},par,i==2?"接線":"");});
      return function(e){return S.map(function(s,i){var r=Math.hypot(e[0]-s[0],e[1]-s[1]),u=[(e[0]-s[0])/r,(e[1]-s[1])/r],T=[s[0]+u[0]*rho[i],s[1]+u[1]*rho[i]],sd=i==0?-1:1;
        ls[i].setAttribute("x1",T[0]-u[1]*1200);ls[i].setAttribute("y1",T[1]+u[0]*1200);ls[i].setAttribute("x2",T[0]+u[1]*1200);ls[i].setAttribute("y2",T[1]-u[0]*1200);ds[i].setAttribute("cx",T[0]);ds[i].setAttribute("cy",T[1]);
        ts[i].setAttribute("x",T[0]+sd*u[1]*105+u[0]*20);ts[i].setAttribute("y",T[1]-sd*u[0]*105+u[1]*20+6);return {T:T,u:u};});};}
    // 左上の小さい図: 全体。衛星 3 機と仮の円の中心、選んだ衛星から中心までの距離 r（白）、擬似距離 ρ（紫の寸法線）、大きい図に描いた範囲（枠）。戻り値に衛星の番号 i、仮の円 e、ρ も描くかを渡す
    function ov(par){var g=el("g",{},par),K=0.3,RS=[[120,250],[385,50],[660,170]];function im(p){return [16+(p[0]-90)*K,10+(p[1]-25)*K];}function un(p){return [(p[0]-zm.o[0])/zm.k+zm.c[0],(p[1]-zm.o[1])/zm.k+zm.c[1]];}
      el("rect",{x:8,y:6,width:204,height:132,rx:8,fill:"var(--bg)","fill-opacity":.92,stroke:"var(--line)"},g);var f0=im(un([0,0])),f1=im(un([800,440])),US=RS.map(im);
      el("rect",{x:f0[0],y:f0[1],width:f1[0]-f0[0],height:f1[1]-f0[1],fill:"none",stroke:"var(--dim)","stroke-dasharray":"3 3"},g);
      var ip=el("path",{class:"thin",stroke:"var(--digital)","stroke-width":1.3},g),il=el("line",{stroke:"var(--ink)","stroke-width":1.6},g),iR=sym(g,{"text-anchor":"middle",style:"font-size:16px"},"r","1"),iP=sym(g,{"text-anchor":"middle",style:"font-size:16px;fill:var(--digital)"},"ρ","1");
      US.forEach(function(s,i){el("rect",{x:s[0]-5,y:s[1]-3.5,width:10,height:7,rx:1.5,class:"thin",stroke:"var(--ink)"},g);el("text",{x:s[0]+(i==2?-9:9),y:s[1]+(i==1?4:-7),"text-anchor":i==2?"end":"start",style:"font-size:12px"},g,"衛星"+N[i]);});
      var ic=el("circle",{r:3.5,fill:"var(--out)"},g),it=el("text",{"text-anchor":"end",style:"font-size:12px;fill:var(--out)"},g,"中心");
      return function(i,e,wr){var c=im(un(e)),s=US[i],d=Math.hypot(c[0]-s[0],c[1]-s[1]),u=[(c[0]-s[0])/d,(c[1]-s[1])/d],n=[-u[1],u[0]],sd=i==1?-1:1;
        il.setAttribute("x1",s[0]);il.setAttribute("y1",s[1]);il.setAttribute("x2",c[0]);il.setAttribute("y2",c[1]);ic.setAttribute("cx",c[0]);ic.setAttribute("cy",c[1]);it.setAttribute("x",c[0]-8);it.setAttribute("y",c[1]+(wr?16:4));
        iR.setAttribute("x",(s[0]+c[0])/2-n[0]*11*sd);iR.setAttribute("y",(s[1]+c[1])/2-n[1]*11*sd+5);iR.lastChild.textContent=String(i+1);
        ip.setAttribute("display",wr?"":"none");iP.setAttribute("display",wr?"":"none");if(wr){var L=rho[i]/zm.k*K,a=[s[0]+n[0]*7*sd,s[1]+n[1]*7*sd],b=[a[0]+u[0]*L,a[1]+u[1]*L];
          ip.setAttribute("d","M"+a+"L"+b+"M"+[b[0]-n[0]*4,b[1]-n[1]*4]+"L"+[b[0]+n[0]*4,b[1]+n[1]*4]+"M"+[a[0]-n[0]*4,a[1]-n[1]*4]+"L"+[a[0]+n[0]*4,a[1]+n[1]*4]);
          iP.setAttribute("x",a[0]*0.65+b[0]*0.35+n[0]*12*sd);iP.setAttribute("y",a[1]*0.65+b[1]*0.35+n[1]*12*sd+5);iP.lastChild.textContent=String(i+1);}};}
    return {ov:ov,only:function(k){og.forEach(function(l,i){l.setAttribute("display",i==k?"":"none");gl[i].setAttribute("display",i==k?"":"none");});},lines:lines,dim:function(o){cs.forEach(function(c){c.setAttribute("stroke-opacity",o);});},M:M,S:S,rho:rho,E0:E0,R:R,px:function(x){return mp([x,0])[0];},at:function(x){return [x,R[1]+(R[0]-x)*22/18];},step:step,lin:lin,under:under,top:top,m:m,
      gaps:function(q){return q.d.map(function(v,i){return N[i]+(m(v)||"0");}).join(" ")+" m";},
      show:function(e){var q=step(e);gc.setAttribute("cx",e[0]);gc.setAttribute("cy",e[1]);gc.setAttribute("r",Math.abs(e[2]));dot.setAttribute("cx",e[0]);dot.setAttribute("cy",e[1]);
        og.forEach(function(l,i){var a=[e[0]+q.u[i][0]*e[2],e[1]+q.u[i][1]*e[2]];l.setAttribute("x1",a[0]);l.setAttribute("y1",a[1]);l.setAttribute("x2",a[0]+q.u[i][0]*q.d[i]);l.setAttribute("y2",a[1]+q.u[i][1]*q.d[i]);
          var h=q.d[i]/2,sd=i==1?-1:1;gl[i].setAttribute("opacity",Math.abs(q.d[i])<26?0:1);gl[i].setAttribute("x",Math.max(30,Math.min(770,a[0]+q.u[i][0]*h-sd*q.u[i][1]*20)));gl[i].setAttribute("y",Math.max(20,Math.min(530,a[1]+q.u[i][1]*h+sd*q.u[i][0]*20+5)));});
        var b=Math.abs(e[2]);if(b>60){tc.setAttribute("text-anchor","middle");tc.setAttribute("x",e[0]);tc.setAttribute("y",e[1]-b+24);tcl.setAttribute("display","none");}else{tc.setAttribute("text-anchor","end");tc.setAttribute("x",e[0]-b-34);tc.setAttribute("y",e[1]-12);tcl.setAttribute("display",cl?"":"none");tcl.setAttribute("x1",e[0]-b-30);tcl.setAttribute("y1",e[1]-16);tcl.setAttribute("x2",e[0]-b*0.96);tcl.setAttribute("y2",e[1]-b*0.28);}tb.setAttribute("text-anchor","start");tb.setAttribute("x",e[0]+b+8);tb.setAttribute("y",e[1]-4);rb.setAttribute("x1",e[0]);rb.setAttribute("y1",e[1]);rb.setAttribute("x2",e[0]+b);rb.setAttribute("y2",e[1]);return q;}};}
  /* 平面の図に、衛星 8 機まで・擬似距離のノイズ・最小二乗法を加えたもの（26〜29 枚目）。配置と縮尺は 10〜20 枚目と同じ。
     ノイズは決まった乱数の列から作るので、開くたびに同じ値になる。EPS[k][i]: k 回目の測定で衛星 i に乗るノイズ [px] */
  function sky(pg){var R=[330,340],S=[[120,250],[385,50],[660,170],[720,470],[470,520],[20,90],[800,300],[560,60]],M=0.299792458/0.42,BP=36/M,N=["①","②","③","④","⑤","⑥","⑦","⑧"],SG=5/M,sd=7,EPS=[];
    function rnd(){sd=(sd*1103515245+12345)%2147483648;return sd/2147483648;}
    function gs(){return Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());}
    for(var k=0;k<40;k++)EPS.push(S.map(function(){return gs()*SG;}));
    function rho(k){return S.map(function(s,i){return Math.hypot(s[0]-R[0],s[1]-R[1])+BP+EPS[k][i];});}
    function res(e,rh,n){var d=[];for(var i=0;i<n;i++)d.push(rh[i]-Math.hypot(e[0]-S[i][0],e[1]-S[i][1])-e[2]);return d;}
    // 残差の二乗の合計が最も小さい円 [x,y,b] を、13 枚目と同じ直し方のくり返しで求める
    function solve(rh,n){var e=[R[0],R[1],BP];for(var it=0;it<10;it++){var A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],i,a,c;
        for(i=0;i<n;i++){var dx=e[0]-S[i][0],dy=e[1]-S[i][1],r=Math.hypot(dx,dy),g=[dx/r,dy/r,1],d=rh[i]-r-e[2];for(a=0;a<3;a++){for(c=0;c<3;c++)A[a][c]+=g[a]*g[c];A[a][3]+=g[a]*d;}}
        for(c=0;c<3;c++){var p=c,r2;for(r2=c+1;r2<3;r2++)if(Math.abs(A[r2][c])>Math.abs(A[p][c]))p=r2;var t=A[c];A[c]=A[p];A[p]=t;for(r2=0;r2<3;r2++)if(r2!==c){var f=A[r2][c]/A[c][c];for(var q=c;q<4;q++)A[r2][q]-=f*A[c][q];}}
        e=[e[0]+A[0][3]/A[0][0],e[1]+A[1][3]/A[1][1],e[2]+A[2][3]/A[2][2]];}return e;}
    var cs=S.map(function(s){return el("circle",{cx:s[0],cy:s[1],class:"thin",stroke:"var(--digital)","stroke-width":1.5},pg);}),under=el("g",{},pg),dg=el("g",{},pg),
        gc=el("circle",{fill:"rgba(75,224,138,.08)",stroke:"var(--out)","stroke-width":2},pg),rb=el("line",{stroke:"var(--analog)","stroke-width":2.5},pg),
        og=S.map(function(){return el("line",{stroke:"var(--gap)","stroke-width":3.5,"stroke-linecap":"round"},pg);}),
        sg=S.map(function(s,i){var g=el("g",{},pg),L=(i==2||i==3||i==6);sat(g,s[0],s[1]);el("text",{x:s[0]+(L?-26:26),y:s[1]-12,"text-anchor":L?"end":"start",class:"val"},g,"衛星 "+N[i]);return g;});
    el("circle",{cx:R[0],cy:R[1],r:6,class:"thin",stroke:"var(--ink)","stroke-width":1.6},pg);   // 白い輪: 正しい位置
    var dot=el("circle",{r:5,fill:"var(--out)",filter:"url(#glow)"},pg),tg=el("text",{"text-anchor":"end",class:"bl",style:"font-size:21px"},pg,"求めた円"),lg=el("g",{},pg.parentNode);
    el("rect",{x:596,y:8,width:196,height:56,rx:8,fill:"var(--bg)","fill-opacity":.86},lg);el("circle",{cx:612,cy:24,r:5,class:"thin",stroke:"var(--ink)","stroke-width":1.6},lg);el("text",{x:626,y:29},lg,"受信機の位置");el("circle",{cx:612,cy:48,r:4.5,fill:"var(--out)"},lg);el("text",{x:626,y:53},lg,"擬似距離から求めた位置");
    return {S:S,R:R,M:M,N:N,EPS:EPS,rho:rho,res:res,solve:solve,under:under,
      circles:function(rh,n){cs.forEach(function(c,i){c.setAttribute("r",rh[i]);c.setAttribute("display",i<n?"":"none");sg[i].setAttribute("display",i<n?"":"none");});},
      show:function(e,rh,n){var d=res(e,rh,n);gc.setAttribute("cx",e[0]);gc.setAttribute("cy",e[1]);gc.setAttribute("r",Math.abs(e[2]));dot.setAttribute("cx",e[0]);dot.setAttribute("cy",e[1]);
        tg.setAttribute("x",e[0]-Math.abs(e[2])*0.75-6);tg.setAttribute("y",e[1]-Math.abs(e[2])*0.75-4);rb.setAttribute("x1",e[0]);rb.setAttribute("y1",e[1]);rb.setAttribute("x2",e[0]+e[2]);rb.setAttribute("y2",e[1]);
        og.forEach(function(l,i){l.setAttribute("display",i<n?"":"none");if(i<n){var r=Math.hypot(e[0]-S[i][0],e[1]-S[i][1]),u=[(e[0]-S[i][0])/r,(e[1]-S[i][1])/r],a=[e[0]+u[0]*e[2],e[1]+u[1]*e[2]];
          l.setAttribute("x1",a[0]);l.setAttribute("y1",a[1]);l.setAttribute("x2",a[0]+u[0]*d[i]);l.setAttribute("y2",a[1]+u[1]*d[i]);}});return d;},
      dots:function(list){dg.textContent="";list.forEach(function(e){el("circle",{cx:e[0],cy:e[1],r:3.5,fill:"var(--out)","fill-opacity":.5},dg);});},
      off:function(e){return Math.hypot(e[0]-R[0],e[1]-R[1])*M;},
      fmt:function(d){return d.map(function(v,i){var r=Math.round(v*M);return N[i]+sgn(r)+Math.abs(r);}).join(" ")+" m";}};}
  /* 衛星ごとの値を横棒で並べる欄（26〜28 枚目）。戻り値に、値 [m]・衛星の数・1 m の長さ [px] を渡す */
  function bars(par,x,y,word,sy,col){var g=el("g",{},par);el("rect",{x:x-8,y:y-20,width:206,height:200,rx:8,fill:"var(--bg)","fill-opacity":.86},g);
    var t=el("text",{x:x,y:y},g,word+" "),rows=[];el("tspan",{class:"sym"},t,sy);
    for(var i=0;i<8;i++){var r=el("g",{},g),yy=y+24+i*21;el("text",{x:x,y:yy+5,class:"val",style:"font-size:14px"},r,"①②③④⑤⑥⑦⑧".charAt(i));
      el("line",{x1:x+136,x2:x+136,y1:yy-9,y2:yy+9,stroke:"var(--line)"},r);rows.push([r,el("rect",{y:yy-5,height:10,rx:2,fill:col},r),el("text",{x:x+72,y:yy+5,"text-anchor":"end",class:"val",style:"font-size:14px;fill:"+col},r)]);}
    return function(v,n,sc){rows.forEach(function(q,i){q[0].setAttribute("display",i<n?"":"none");if(i<n){var w=Math.max(-56,Math.min(56,v[i]*sc));q[1].setAttribute("x",x+136+Math.min(0,w));q[1].setAttribute("width",Math.abs(w));q[2].textContent=(sgn(v[i])||"")+Math.abs(v[i])+" m";}});};}
  /* 矢印を 1 本作る。戻り値に始点と終点を渡すと描き直す */
  function arrow(par,col,w,dash){var p=el("path",{class:"thin",stroke:col,"stroke-width":w||2.4,"stroke-linejoin":"round","stroke-dasharray":dash||""},par);
    return function(a,b){var L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/(L||1),(b[1]-a[1])/(L||1)];
      p.setAttribute("d",L<3?"":"M"+a+"L"+b+"M"+[b[0]-11*u[0]+6*u[1],b[1]-11*u[1]-6*u[0]]+"L"+b+"L"+[b[0]-11*u[0]-6*u[1],b[1]-11*u[1]+6*u[0]]);};}
  /* 筆算（17〜20 枚目）。rows の要素: {l: 左の語, t: [Δx の係数, Δy の係数, Δb の係数], r: 右辺, k: "res" で結果の行} は式を桁をそろえて 1 行に、
     "-" は引き算の線、"" は空き、それ以外の文字列はそのまま 1 行に出す */
  function hs(box,rows){var NM=['<b class="g">Δx</b>','<b class="g">Δy</b>','<b class="o">Δb</b>'],h="";
    rows.forEach(function(r){if(r==="-")h+='<i class="ln"></i>';else if(r==="")h+='<i class="gp"></i>';else if(typeof r==="string")h+='<span class="f">'+r+"</span>";
      else{var first=true,c=r.k?' class="'+r.k+'"':"";h+='<span class="l">'+r.l+"</span>";
        r.t.forEach(function(v,i){if(!v){h+="<span></span>";return;}var a=Math.abs(v);h+="<span"+c+">"+(v<0?"− ":first?"":"+ ")+(a===1?"":a.toFixed(2)+" × ")+NM[i]+"</span>";first=false;});
        h+="<span"+c+">=</span><span"+c+">"+(r.r<0?"−":"")+Math.abs(r.r)+"</span>";}});
    box.innerHTML=h;}
  return {hs:hs,sky:sky,bars:bars,arrow:arrow,G:G,el:el,sat:sat,flow:flow,tick:tick,sgn:sgn,init:init,still:still,line1d:line1d,err1d:err1d,plane:plane,sym:sym};
})();
