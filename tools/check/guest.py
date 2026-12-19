"""임시 서버에서 체험 선택 화면을 확인한다. --full은 세 수업을 끝까지 진행한다."""
from common import *
import urllib.request
base=server()
def post(path,data,token=''):
    r=urllib.request.Request(base+'/api/'+path,json.dumps(data).encode(),{'x-shop':'1','x-parent':token,'content-type':'application/json'})
    return json.load(urllib.request.urlopen(r,timeout=10))
post('setup',{'pin':PIN})
admin="""
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const button=async label=>{
 for(let i=0;i<60;i++){
  const b=[...document.querySelectorAll('button')].find(b=>b.textContent===label)
  if(b)return b
  await wait(100)
 }
 throw Error('버튼 없음 '+label)
}
await button('열기')
document.querySelector('#pin').value='__PIN__'
;(await button('열기')).click()
;(await button('설정')).click()
for(const label of ['1~3회차 체험 공개하기','체험 닫기','1~3회차 체험 공개하기']){
 ;(await button(label)).click()
 await button(label==='체험 닫기'?'1~3회차 체험 공개하기':'체험 닫기')
}
return 'PASS'
""".replace('__PIN__',PIN)
out=page(OUT/'guest-settings.png',base+'/parent',admin,limit=30)
assert 'PASS' in out,out[-450:]
js="""
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const need=async s=>{
 for(let i=0;i<80;i++){const b=document.querySelector(s);if(b)return b;await wait(60)}
 throw Error('없음 '+s)
}
await need('[data-shop=rabbit]')
if(document.querySelectorAll('[data-shop]').length!==3)throw Error('친구 수')
document.querySelector('[data-shop=rabbit]').click()
await need('[data-guest-day]')
const check=()=>{if([...document.querySelectorAll('[data-guest-day]')].map(x=>x.dataset.guestDay).join(',')!=='1,2,3')throw Error('체험 범위')}
check()
"""
full='--full' in sys.argv
if full:
    drive=(HERE/'drive.js').read_text().strip().rstrip(';')
    js+="""
const drive=__DRIVE__, unexpected=[], original=window.fetch
window.fetch=(u,o)=>{if(String(u).includes('/api/')&&!String(u).endsWith('/api/guest'))unexpected.push(String(u));return original(u,o)}
for(const day of [3,1,2]){
 window.__step='start'
 ;(await need('[data-guest-day="'+day+'"]')).click()
 await need('.scene')
 const result=await drive('hand')
 if(!result.finished)throw Error(JSON.stringify(result))
 await need('[data-guest-day]')
 check()
}
if(unexpected.length)throw Error(unexpected.join(','))
""".replace('__DRIVE__',drive)
out=page(OUT/('guest-full.png' if full else 'guest.png'),base+'/guest','localStorage.setItem("__fast","1");return true',base+'/guest',js+'return "PASS"',limit=700 if full else 20)
print(out[-500:])
assert 'PASS' in out
