"""자동 학생이 1회차부터 마지막 회차까지 끝내고, 다시 하기까지 해 본다.

사용: python3 tools/check/student.py [unicorn|dragon] [good|silent|wrong|korean|hand|junk]
소리는 건너뛰고, 음성 인식 답은 흉내 낸다. 모두 finished:true 이고 "기록 그대로 true" 이면 통과다.
"""
from common import *

kid = sys.argv[1] if len(sys.argv) > 1 else 'unicorn'
mode = sys.argv[2] if len(sys.argv) > 2 else 'good'
B = server()
setup = 'localStorage.setItem("__fast","1"); ' + LOGIN + f'const q=await p("kid",{{kid:"{kid}",pin:"{KIDPIN}",first:true}}); return r.status+" "+q.status'
start_day = int(sys.argv[3]) if len(sys.argv)>3 else 1
setup = setup.replace('return r.status', 'for(let day=1;day<'+str(start_day)+';day++)await p("step",{day,step:99,done:true}); return r.status')
drive = (HERE / 'drive.js').read_text().strip().rstrip(';')
js = '''const z=ms=>new Promise(r=>setTimeout(r,ms)), st=async()=>(await fetch("/api/state")).json(), out=[];
const need=async s=>{ for(let i=0;i<150;i++){ const e=document.querySelector(s); if(e) return e; await z(200) } throw Error("없음 "+s+" | "+out.join(" | ")+" | "+document.body.innerText.slice(0,200)) };
await need("[data-go]"); const DRV=__DRIVE__;
const one=async (name,go)=>{ window.__step="start"; await go(); await z(400); const r=await DRV("__MODE__"); await z(1200); out.push(name+": "+JSON.stringify(r)); if(!r.finished) throw Error(out.join(" | ")) };
const L=(await import("/lessons/index.js")).default, ns=Object.keys(L).map(Number), last=Math.max(...ns);
for(const n of ns.filter(n=>n>=__FIRST__)){
 if(__FIRST__===21 && [26,31,36].includes(n)){
   const post=async(path,b,extra={})=>fetch('/api/'+path,{method:'POST',headers:{'x-shop':'1',...extra},body:JSON.stringify(b)});
   const {token}=await (await post('login',{pin:'__PIN__',parent:true})).json();
   const choice=({good:'challenge',hand:'support',korean:'auto'})['__MODE__']||'base';
   const res=await post('english-choice',{kid:'__KID__',block:n,choice},{'x-parent':token});
   if(!res.ok)throw Error('부모 설정 '+n);
 }
 await one(n+"회차",async()=>(await need("[data-go]")).click());
 if(n>=21 && n<=40 && (await st()).observations.filter(r=>r.standard&&r.day===n&&r.result!=='미확인').length!==1)
   throw Error('첫 짝짓기 저장 '+n+' '+JSON.stringify((await st()).observations.slice(-4)));
}
if(last>=10 && last%5===0){
 const week=end=>Array.from({length:5},(_,i)=>end-4+i).join(","); const stones=()=>Array.from(document.querySelectorAll(".stone"),x=>+x.dataset.n).join(",");
 if(stones()!==week(last)) throw Error(stones());
 (await need("[data-prev]")).click();
 if(stones()!==week(last-5)) throw Error(stones());
 (await need(`.stone[data-n="${last-6}"]`)).click();
 (await need(".parts [data-close]")).click();
 (await need("[data-current]")).click();
 out.push("지난주와 이번 주 이동 성공");
}
const a=await st(); out.push("코인 "+a.coins+", 그림 "+a.drawings.length+", 꾸미기 "+a.items.length);
for(let i=0;i<L[last].parts.length;i++){ (await need(`.stone[data-n="${last}"]`)).click(); await need(`.parts [data-i="${i}"]`); await z(300); await one(`다시 ${last}회차 ${i+1}번째 부분`,()=>document.querySelector(`.parts [data-i="${i}"]`).click()) }
const b=await st(), cut=x=>JSON.stringify([x.words,x.coins,x.observations,Object.entries(x.days).map(([k,d])=>({...d,again:0}))]);
out.push("기록 그대로 "+(cut(a)===cut(b))); return out.join("\\n")'''.replace('__FIRST__', str(start_day)).replace('__KID__',kid).replace('__PIN__',PIN).replace('__DRIVE__', drive).replace('__MODE__', mode)
out = page(OUT / f'student-{kid}-{mode}.png', B + '/parent', setup, B + '/', js, limit=1500)
print(kid, mode)
print(out.split('js: ')[-1])
sys.exit(0 if '기록 그대로 true' in out else 1)
