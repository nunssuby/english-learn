"""임시 가게에서 신고, 부모 전용 조회와 성장 기록을 시험한다."""
from common import *
B = server()
setup = LOGIN + f'await p("kid",{{kid:"dragon",pin:"{KIDPIN}",first:true}}); return true'
check = POST + '''await p('observe',{day:1,step:'jars',area:'듣기',target:'red',result:'혼자'});await p('observe',{day:1,step:'say',area:'말하기',target:'red',result:'미확인'});const wait=async s=>{for(let i=0;i<50;i++){let e=document.querySelector(s);if(e)return e;await new Promise(r=>setTimeout(r,100))}throw Error(s)};
await wait('[data-go]'); if(!document.querySelector('[data-help]'))throw Error('home help'); (await wait('[data-go]')).click();
(await wait('[data-help]')).click();
await wait('[data-playback]'); (await wait('[data-send]')).click();
await wait('[data-resume]');
return true'''
parent = f'''await new Promise(r=>setTimeout(r,1200));document.querySelector("#pin").value="{PIN}";document.querySelector("form").requestSubmit();''' + '''
await new Promise(r=>setTimeout(r,1000));document.querySelectorAll(".tabs button")[1].click()
await new Promise(r=>setTimeout(r,800));return document.body.innerText.includes("도움 요청")&&document.body.innerText.includes("모르겠어")&&document.body.innerText.includes("첫 시도 1/1")&&document.body.innerText.includes("미확인 1")?"PASS":"FAIL"'''
out=page(OUT/'family.png',B+'/parent',setup,B+'/',check,B+'/parent',parent,limit=45)
print(out[-500:])
sys.exit(0 if 'PASS' in out and 'failure' not in out else 1)
