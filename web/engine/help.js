import { api } from './api.js'
import { listen } from './mic.js'
import { isPaused, setPaused } from './clock.js'
import { hush, decode, playBuffer } from './audio.js'

export function installHelp(k, again) {
  const history = []
  const log = type => { history.push({type,time:Date.now()}); if(history.length>20) history.shift() }
  const click = e => {
    if (isPaused()) return
    if (e.target.closest('.card')) log('card')
    else if (e.target.closest('.mic')) log('mic')
    else if (e.target.closest('.draw')) log('draw')
    else if (e.target.closest('button')) log('button')
  }
  const audioError = () => log('audio-error')
  window.addEventListener('shop-audio-error', audioError)
  const error = () => log('error')
  document.addEventListener('click',click,true)
  window.addEventListener('error',error)
  function open() {
    if (isPaused()) return
    const at = Date.now(), data = {at, key:crypto.randomUUID(), day:k.day, step:k.scene ? k.scene() : window.__step || 'start', again,
      version:document.documentElement.dataset.voice,events:history.filter(x=>at-x.time<=30000).map(x=>x.type)}
    setPaused(true); k.interrupt?.(); hush()
    const d = document.createElement('dialog')
    d.className='helpbox'
    d.innerHTML='<h2>어디가 이상했어?</h2><div class="row"></div><p role="status">말하지 않아도 돼.</p><button class="btn plain" data-talk>말로 설명하기</button> <button class="btn plain" data-playback hidden>다시 듣기</button> <button class="btn" data-send>알리기</button> <button class="btn plain" data-cancel>돌아가기</button>'
    document.body.append(d); d.showModal()
    const find = s=>d.querySelector(s), msg=find('p'), send=find('[data-send]'), talk=find('[data-talk]')
    let ctl, wav, busy=false
    data.kind='모르겠어'
    for(const kind of ['소리','내 말','화면','그리기','모르겠어']){
      const b=document.createElement('button'); b.className='btn plain'; b.textContent=kind
      b.onclick=()=>{ data.kind=kind; for(const x of find('.row').children) x.setAttribute('aria-pressed',String(x===b)) }
      find('.row').append(b)
    }
    const replay=find('[data-playback]')
    replay.onclick=async()=>{
      if (!wav) return
      try { const buf=await decode(await wav.arrayBuffer()); if(d.open && wav) await playBuffer(buf,{duringHelp:true}) }
      catch { msg.textContent='다시 듣기가 안 돼. 목소리를 빼고 다시 말해도 돼.' }
    }
    const close=()=>{ if(busy)return; hush(); if(ctl){ctl.stopped=true;ctl.end?.()} d.close(); d.remove(); setPaused(false) }
    find('[data-cancel]').onclick=close
    d.oncancel=e=>{e.preventDefault();close()}
    talk.onclick=async()=>{
      if(ctl){ctl.finish?.();return}
      if(wav){hush();replay.hidden=true;wav=null;talk.textContent='말로 설명하기';msg.textContent='목소리를 뺐어.';return}
      if(k.listening){msg.textContent='수업 마이크가 꺼지면 다시 눌러 줘.';return}
      ctl={}; send.disabled=true; talk.textContent='녹음 멈추기'; msg.textContent='마이크를 준비하고 있어.'
      const r=await listen({ctl,max:20000,quiet:2200,onStart:()=>msg.textContent='녹음 중 · 무슨 일이 있었어?'})
      ctl=null; wav=r.wav; replay.hidden=!wav; send.disabled=false
      talk.textContent=wav?'목소리 빼기':'말로 설명하기'
      msg.textContent=wav?'목소리도 함께 알릴게.':'목소리 없이도 알릴 수 있어.'
    }
    send.onclick=async()=>{
      busy=true; hush(); for(const b of d.querySelectorAll('button')) b.disabled=true
      msg.textContent='알리는 중이야.'
      try {
        await api('POST','issue',data)
        if(wav) void api('POST','explain?key='+data.key,wav).catch(()=>{})
        d.innerHTML='<h2>잘 알려 줬어!</h2><button class="btn" data-resume>계속하기</button>'
        find('[data-resume]').onclick=close
      } catch {
        msg.textContent='접수를 확인하지 못했어. 연결되면 다시 눌러 줘.'
        for(const b of d.querySelectorAll('button')) b.disabled=false
      } finally { busy=false }
    }
  }
  const button = () => {
    const b=document.createElement('button')
    b.className='btn plain help'; b.dataset.help=''; b.textContent='✋ 도와줘'; b.onclick=open; return b
  }
  const root=k.root || document.querySelector('.hud')
  root.prepend(button())
  const draws=new MutationObserver(()=>{
    const header=document.querySelector('.draw header, .album .top')
    if(header&&!header.querySelector('[data-help]')) header.append(button())
  })
  draws.observe(document.body,{childList:true})
  return ()=>{draws.disconnect();window.removeEventListener('shop-audio-error',audioError);document.removeEventListener('click',click,true);window.removeEventListener('error',error)}
}
