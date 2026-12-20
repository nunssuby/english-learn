"""가상 기록으로 부모 선택 → 아이의 카드 → 진행 중 변경을 WebKit에서 확인한다."""
from common import *

B = server()
setup = LOGIN + f'await p("kid",{{kid:"unicorn",pin:"{KIDPIN}",first:true}});' + '''
localStorage.setItem("__fast","1");
for(let day=1;day<=25;day++)await p("step",{day,step:99,done:true});
return true'''
wait = '''
const z=ms=>new Promise(r=>setTimeout(r,ms));
const need=async s=>{for(let i=0;i<60;i++){
  const e=document.querySelector(s);if(e)return e;await z(100)
}throw Error(s+" "+document.body.innerText.slice(0,200))};
'''
login = wait + f'''(await need("#pin")).value="{PIN}";document.querySelector("form").requestSubmit();'''
parent = login + '''
const box=await need('[data-english="26"]');
document.querySelectorAll("nav.tabs button")[1].click();
const other=await need(".english:not([data-english])");
if(!other.innerText.includes("21회차부터")||other.querySelector(".choices"))throw Error("아직 첫 수업 전");
document.querySelectorAll("nav.tabs button")[0].click();
await need('[data-english="26"]');
if(!box.innerText.includes("아직 확인 전"))throw Error(box.innerText);
(await need('[data-choice="support"]')).click();
await need('[data-choice="support"][aria-pressed="true"]');
return "PARENT"'''
child = wait + POST + '''
await need("[data-go]");
const L=(await import("/lessons/index.js")).default;
const step=L[26].steps.findIndex(x=>x.id==="pair");
await p("english-plan",{day:26});
await p("step",{day:26,step});
return true'''
play = wait + '''
(await need("[data-go]")).click();
(await need(".tray .btn")).click();
await need(".pair-side .link");
const check=(cue,letters)=>{
  if(document.querySelector(".case-cue").innerText!==cue ||
     [...document.querySelectorAll(".cards .letter")].map(b=>b.innerText).sort().join("")!==letters)
    throw Error(document.querySelector(".tray").innerText)
};
check("O","amo");
document.querySelector(".pair-side .link").click();
await z(250);
if(document.querySelectorAll(".cards .letter").length!==2)throw Error("도움");
(await need('.letter[aria-label="o"]')).click();
(await need(".tray .btn")).click();
await need(".pair-side .link");
check("D","do");
return "CARDS"'''
after = login + '''
const box=await need('[data-english="26"]');
if(!box.innerText.includes("27회차부터"))throw Error(box.innerText);
(await need('[data-choice="base"]')).click();
await need('[data-choice="base"][aria-pressed="true"]');
if(!document.querySelector('[data-english="26"]').innerText.includes("26회차 · 두 장"))throw Error("시작한 수업");
document.querySelector("details").open=true;
return "LOCKED"'''
out = page(OUT/'adaptive.png',B+'/parent',setup,B+'/parent',parent,B+'/',child,B+'/',play,B+'/parent',after,limit=60)
print(out[-1600:])
assert all(t in out for t in ['PARENT','CARDS','LOCKED']) and 'failure' not in out

# 31회차의 첫 읽기와 조립을 이어서 풀어 본다. 먼저 들은 fox는 읽기 연습이다.
start31 = LOGIN + f'await p("kid",{{kid:"unicorn",pin:"{KIDPIN}"}});' + '''
localStorage.setItem("__fast","1");
for(let day=26;day<=30;day++)await p("step",{day,step:99,done:true});
const L=(await import("/lessons/index.js")).default;
const step=L[31].steps.findIndex(x=>x.id==="read");
await p("english-plan",{day:31});await p("step",{day:31,step});return true'''
build = wait + '''
const real=window.fetch, {toWav}=await import('/engine/mic.js');
window.__mic=async()=>({status:'speech',wav:toWav([new Float32Array(24000)],48000)});
window.fetch=(u,o)=>String(u).startsWith('/api/hear')?Promise.resolve(new Response(JSON.stringify({verdict:'yes'}))):real(u,o);
(await need("[data-go]")).click();
(await need(".tray .btn")).click();
(await need(".mic.ready")).click();
for(const ch of "ffox"){
  (await need('.letter[aria-label="'+ch+'"]')).click();
  await z(240)
}
await need(".tray .btn");
const state=await (await fetch("/api/state")).json();
return "MODEL "+state.words.fox.result'''
check31 = login + '''
await need('[data-english="31"]');
if(!document.body.innerText.includes("f 혼자 / o 도움 뒤 / x 혼자"))throw Error(document.body.innerText.slice(0,600));
return "SLOTS"'''
out = page(OUT/'adaptive-build.png',B+'/parent',start31,B+'/',build,B+'/parent',check31,limit=45)
print(out[-1400:])
sys.exit(0 if 'MODEL 연습' in out and 'SLOTS' in out and 'failure' not in out else 1)
