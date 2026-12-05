const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1000},reducedMotion:'reduce'});
for(const [n,v] of [['12',1],['12',5],['11',300],['10',620]]){await p.goto('file:///home/user/documents/gnss/scene/'+n+'.html');await p.evaluate(v=>{const s=document.getElementById('s');s.value=v;s.dispatchEvent(new Event('input'));},v);await p.waitForTimeout(300);await p.screenshot({path:'shots/'+n+'_'+v+'.png'});console.log(n,v,await p.textContent('#vA'),await p.evaluate(()=>[...document.querySelectorAll('.val[id]')].map(e=>e.textContent).join(' | ')));}
await b.close();})();
