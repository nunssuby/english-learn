"""가상 아이의 친구, 꿈, 세계 선택과 복원."""
from common import *
base = server()
setup = LOGIN + f'await p("kid",{{kid:"dragon",pin:"{KIDPIN}",first:true}});' + """
for(let day=1;day<=5;day++)await p("step",{day,done:true,step:20})
return true"""
check = """
const wait=async s=>{for(let i=0;i<35;i++){const b=document.querySelector(s); if(b)return b;await new Promise(r=>setTimeout(r,100))}throw Error(s)}
for(const s of ['[data-journey]','[data-active=unicorn]','[data-journey]','[data-goal=rocket]','[data-journey]','[data-world="1"]']){
 (await wait(s)).click()
 await new Promise(r=>setTimeout(r,250))
}
await wait('[data-journey]')
if(document.documentElement.dataset.pet!=='unicorn'|| !document.body.innerText.includes('6회차')||!document.body.innerText.includes('별빛 로켓'))return 'FAIL'
document.querySelector('[data-journey]').click()
const rabbit=await wait('[data-active=rabbit]')
rabbit.click()
await new Promise(r=>setTimeout(r,500))
document.querySelector('[data-journey]').click()
const panel=await wait('.journey')
return panel.scrollWidth<=panel.clientWidth && document.documentElement.dataset.pet==='rabbit' && document.querySelector('[data-world="3"]').disabled?'PASS':'FAIL'
"""
result=page(OUT/'journey.png',base+'/parent',setup,base+'/',check,limit=25)
print(result[-400:])
sys.exit(0 if 'PASS' in result else 1)
