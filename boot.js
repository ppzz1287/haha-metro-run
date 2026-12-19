(function(){
'use strict';
const el=id=>document.getElementById(id), label=el('status'), retry=el('retry'), start=el('start');
const host=window.xhs,api=host&&host.miniTool;
const test=document.createElement('div');
test.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
test.append(document.createElement('div'),document.createElement('div'));
document.body.append(test);
if(test.scrollHeight!==1)document.body.classList.add('noGap');
test.remove();
let version=0,done=false,failed=false,resizeTimer,bootTimer;
function rect(info){
 if(!info)return;
 const b=info.menuButtons||{},valid=r=>r&&r.width>0&&r.height>0;
 const rs=version>=9550&&valid(b.capsule)?[b.capsule]:[b.me,b.share,b.back].filter(valid);
 const ratio=info.windowWidth?innerWidth/info.windowWidth:1;
 const top=rs.reduce((n,r)=>Math.max(n,r.bottom||r.top+r.height||0),info.safeArea&&info.safeArea.top||0)*ratio;
 if(top>0)document.documentElement.style.setProperty('--top',Math.ceil(top)+'px')
}
async function metrics(){
 if(!api||version<9490||typeof api.getWindowInfo!=='function')return;
 try{rect(await api.getWindowInfo())}catch(e){}
}
const cache=Object.create(null);
async function attach(){
 try{
  if(!api){
   for(const key of ['metroBest','haha.revival.v1']){
    const value=localStorage.getItem(key);
    if(value!==null)cache[key]=value;
   }
   return;
  }
  let opts=host.launchOptions;
  if(!(opts&&opts.miniToolEnv&&opts.miniToolEnv.buildVersion)&&typeof api.getLaunchOptions==='function')opts=await api.getLaunchOptions();
  const env=opts&&opts.miniToolEnv;
  if(!env||!/^[1-9]\d{6,}$/.test(String(env.buildVersion)))return;
  version=Math.floor(Number(env.buildVersion)/1000);
  if(version>=9490){rect(env.windowInfo);metrics()}
  if(version<9460||typeof api.getStorage!=='function')return;
  await Promise.all(['metroBest','haha.revival.v1'].map(async key=>{
   try{
    const result=await api.getStorage({key});
    if(!done&&result&&typeof result.data==='string')cache[key]=result.data;
   }catch(e){}
  }))
 }catch(e){}
}
addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(metrics,150)});
const wait=attach();
const bridge=window.runnerBoot={
 cache,
 save(key,data){
  cache[key]=String(data);
  if(!api)try{localStorage.setItem(key,cache[key])}catch(e){}
  if(api&&version>=9460&&typeof api.setStorage==='function'){
   try{api.setStorage({key,data:cache[key]}).catch(()=>{})}catch(e){}
  }
 },
 keep(on){
  if(api&&version>=9550&&typeof api.setKeepScreenOn==='function'){
   try{api.setKeepScreenOn({keepScreenOn:on}).catch(()=>{})}catch(e){}
  }
 },
 get stopped(){return failed},
 ready(){
  if(failed||done)return;
  clearTimeout(bootTimer);done=true;start.disabled=false;
  document.body.classList.add('ready')
 },
 fail(){
  if(done||failed)return;
  failed=true;clearTimeout(bootTimer);label.textContent='列车还没准备好，请重新加载';retry.hidden=false
 }
};
retry.addEventListener('click',()=>{retry.disabled=true;location.reload()});
addEventListener('error',e=>{if(!done&&e.message)bridge.fail()});
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...nodes){this.textContent='';this.append(...nodes)};
if(window.CanvasRenderingContext2D&&!CanvasRenderingContext2D.prototype.roundRect){
 CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()
 }
}
bootTimer=setTimeout(bridge.fail,25000);
requestAnimationFrame(()=>requestAnimationFrame(async()=>{
 await Promise.race([wait,new Promise(ok=>setTimeout(ok,800))]);
 if(failed)return;
 label.textContent='正在准备海滨轨道…';
 const script=document.createElement('script');
 script.src='./game.js';script.onerror=bridge.fail;document.body.append(script)
}));
})();
