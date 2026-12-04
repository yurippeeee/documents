/* 図解シーンの共通部品: SVG の要素づくり・ホバーの説明・流れる光る点・前後のシーンへの移動 */
var SC=(function(){
  var NS="http://www.w3.org/2000/svg",TOTAL=19,VER="1796433000";   // VER: 古いページが出ないように、移動先の URL に付ける版の番号
  function G(i){return document.getElementById(i);}
  function el(n,a,p,t){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;if(p)p.appendChild(e);return e;}
  function sat(p,x,y,tip,label,anchor){var g=el("g",{class:"hit","data-tip":tip},p);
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
  function sgn(v){return v>0?"+":v<0?"−":"";}
  function init(n){
    var h=document.querySelector("header"),nav=document.createElement("nav"),f=function(k){return String(k).padStart(2,"0")+".html?v="+VER;};
    nav.innerHTML='<a href="../../gnss.html" aria-label="目次へ" data-tip="GNSS シリーズの目次へ戻る"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h12M4 10h12M4 14h12"/></svg></a><a href="'+f(n-1)+'" aria-label="前の図へ" data-tip="前の図へ戻る" class="nx pv'+(n<=1?' off':'')+'"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l-6 6 6 6"/></svg>前へ</a><span class="pg" role="img" aria-label="'+n+' / '+TOTAL+'" data-tip="全 '+TOTAL+' 枚のうち '+n+' 枚目"><i style="width:'+(100*n/TOTAL)+'%"></i></span><a href="'+f(n+1)+'" aria-label="次の図へ" data-tip="次の図へ進む" class="nx'+(n>=TOTAL?' off':'')+'">次へ<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l6 6-6 6"/></svg></a>';
    h.appendChild(nav);
    // いま全体のどの部分にいるかを、見出しの上に出す
    var PARTS=[[2,"目的と手順"],[4,"時計が正しい場合"],[6,"受信機の時計の誤差"],[10,"時計誤差も一緒に求める"],[13,"計算で解く"],[14,"空間に広げる"],[18,"緯度・経度・高さに直す"],[19,"衛星の数"]];
    for(var pi=0;pi<PARTS.length;pi++)if(n<=PARTS[pi][0]){var pe=document.createElement("p");pe.className="part";pe.textContent=(pi+1)+" / "+PARTS.length+"　"+PARTS[pi][1];h.parentNode.insertBefore(pe,h);break;}
    var tip=document.createElement("div");tip.id="tip";tip.setAttribute("role","tooltip");document.body.appendChild(tip);
    function show(e){var q=e.target.closest&&e.target.closest("[data-tip]");if(!q){tip.classList.remove("on");return;}
      tip.textContent=q.getAttribute("data-tip");tip.classList.add("on");
      var x=Math.min(e.clientX+14,innerWidth-tip.offsetWidth-8),y=e.clientY+18;if(y+tip.offsetHeight>innerHeight-8)y=e.clientY-tip.offsetHeight-12;
      tip.style.left=Math.max(8,x)+"px";tip.style.top=Math.max(8,y)+"px";}
    document.addEventListener("pointermove",show);document.addEventListener("pointerdown",show);
    document.addEventListener("keydown",function(e){if(e.target.tagName==="INPUT")return;if(e.key==="ArrowRight"&&n<TOTAL)location.href=f(n+1);if(e.key==="ArrowLeft"&&n>1)location.href=f(n-1);});
    // スライダーをマウスや指で動かした後は、フォーカスを外す（左右のキーがページの移動に効くように）
    var sl=document.getElementById("s"),byPtr=false;
    if(sl){sl.addEventListener("pointerdown",function(){byPtr=true;});sl.addEventListener("change",function(){if(byPtr){sl.blur();byPtr=false;}});}
    // スライダーが動かせることを示す: 塗りの長さを値に合わせ、触るまでつまみを光らせ、開いた直後に 1 回だけ自動で少し動かして戻す
    if(sl){var mn=+sl.min,mx=+sl.max,st=+sl.step||1,demo=false,used=false,
        fill=function(){sl.style.setProperty("--p",(100*(+sl.value-mn)/(mx-mn))+"%");},
        setv=function(v){demo=true;sl.value=v;sl.dispatchEvent(new Event("input"));demo=false;};
      sl.classList.add("hint");fill();
      sl.addEventListener("input",function(){fill();if(!demo&&!used){used=true;}});
      ["pointerdown","keydown"].forEach(function(ev){sl.addEventListener(ev,function(){used=true;sl.classList.remove("hint");});});
      if(!still)setTimeout(function(){if(used)return;var v0=+sl.value,d=Math.max(st,(mx-mn)*0.1);d=Math.round(d/st)*st;if(v0+d>mx)d=-d;var t0=null,DUR=(mx-mn)/st<=8?1800:1500;
        (function go(t){if(used){return;}if(t0==null)t0=t;var u=Math.min(1,(t-t0)/DUR),w=Math.sin(Math.PI*u);setv(Math.round((v0+d*w)/st)*st);if(u<1)requestAnimationFrame(go);else setv(v0);})(performance.now());},900);}
    // 図の下の数式。KaTeX を読み込み、#fx の式と、#fl の各行（p・li）の中の $...$ を組む
    var fx=document.getElementById("fx"),fl=document.getElementById("fl");
    if(fx){var K="../html/katex/",ln=document.createElement("link");ln.rel="stylesheet";ln.href=K+"katex.min.css";document.head.appendChild(ln);
      var sc=document.createElement("script");sc.src=K+"katex.min.js";sc.onload=function(){
        katex.render(fx.getAttribute("data-tex"),fx,{displayMode:true,throwOnError:false});
        if(fl)[].forEach.call(fl.querySelectorAll("p,li"),function(b){var parts=b.textContent.split("$");b.textContent="";parts.forEach(function(q,i){if(i%2){var sp=document.createElement("span");katex.render(q,sp,{throwOnError:false});b.appendChild(sp);}else b.appendChild(document.createTextNode(q));});});};
      document.head.appendChild(sc);}
    requestAnimationFrame(frame);}
  return {G:G,el:el,sat:sat,flow:flow,tick:tick,sgn:sgn,init:init,still:still};
})();
