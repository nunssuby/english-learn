import {randomBytes,randomInt,createHash} from 'node:crypto'
import {generateRegistrationOptions,generateAuthenticationOptions,verifyRegistrationResponse,verifyAuthenticationResponse} from '@simplewebauthn/server'

const nonce=()=>randomBytes(32).toString('base64url')
const hash=s=>createHash('sha256').update(s).digest('hex')
export function privateHome({origin,inviteHash,auth,body,send,cookie,setCookie}){
  const rpID=new URL(origin).hostname, ttl=180000
  if(new URL(origin).origin!==origin||!origin.startsWith('https://'))throw Error('HTTPS 주소 필요')
  const account=auth.s.home??={keys:[],devices:[],owner:nonce()}
  const sessions=new Map(), challenges=new Map(), pairs=new Map()
  const device=req=>account.devices.find(d=>d.digest===hash(cookie(req).device||'')&&d.until>Date.now())
  const parent=req=>sessions.get(cookie(req).guardian)>Date.now()
  const deny=res=>send(res,403,{error:'승인을 확인해 주세요.'})
  const need=res=>send(res,401,{error:'부모 인증이 필요해요.'})
  const secure=(req,name,val,time)=>setCookie(req,name,val,time)+'; Secure'
  const routes={
    'POST pair':async(req,res)=>{
      if(pairs.size>=100)return deny(res)
      let code
      do{code=String(randomInt(100000000,1000000000))}while(pairs.has(code))
      const ticket=nonce()
      pairs.set(code,{ticket,until:Date.now()+ttl})
      send(res,200,{code,ticket})
    },
    'POST approve':async(req,res)=>{
      if(!parent(req))return need(res)
      const {code,kids}=JSON.parse(await body(req,512)), pair=pairs.get(code)
      if(!pair||pair.until<=Date.now()||!Array.isArray(kids)||!kids.length||!kids.every(k=>['unicorn','dragon'].includes(k)))return deny(res)
      pair.kids=kids
      send(res,200,{ok:true})
    },
    'POST claim':async(req,res)=>{
      const {ticket}=JSON.parse(await body(req,512))
      for(const [code,p] of pairs)if(p.ticket===ticket&&p.kids&&p.until>Date.now()){
        pairs.delete(code)
        const key=nonce()
        account.devices.push({id:nonce(),digest:hash(key),kids:p.kids,until:Date.now()+15552000000})
        auth.save()
        return send(res,200,{ok:true},{'Set-Cookie':secure(req,'device',key,15552000)})
      }
      deny(res)
    },
    'POST revoke':async(req,res)=>{
      if(!parent(req))return need(res)
      const {id}=JSON.parse(await body(req,512))
      account.devices=account.devices.filter(d=>d.id!==id)
      auth.save();send(res,200,{ok:true})
    },
    'GET devices':async(req,res)=>parent(req)?send(res,200,account.devices.map(({id,kids,until})=>({id,kids,until}))):need(res),
    'POST logout':async(req,res)=>{
      sessions.delete(cookie(req).guardian)
      send(res,200,{ok:true},{'Set-Cookie':secure(req,'guardian','',0)})
    },
    'POST register':(req,res)=>begin(req,res,true),
    'POST authenticate':(req,res)=>begin(req,res,false),
    'POST verify':async(req,res)=>{
      const {id,response}=JSON.parse(await body(req,32000)), c=challenges.get(id)
      challenges.delete(id)
      if(!c||c.until<=Date.now())return deny(res)
      const opts={response,expectedOrigin:origin,expectedRPID:rpID,expectedChallenge:c.challenge,requireUserVerification:true}
      try{
        if(c.register){
          const r=await verifyRegistrationResponse(opts)
          if(!r.verified||!r.registrationInfo?.userVerified|| (account.keys.length&&!parent(req)) || c.count!==account.keys.length)return deny(res)
          const {credential:k}=r.registrationInfo
          if(account.keys.some(x=>x.id===k.id))return deny(res)
          account.keys.push({id:k.id,counter:k.counter,publicKey:Buffer.from(k.publicKey).toString('base64url')})
        }else{
          const k=account.keys.find(x=>x.id===response.id)
          if(!k)return deny(res)
          const r=await verifyAuthenticationResponse({...opts,credential:{...k,publicKey:Buffer.from(k.publicKey,'base64url')}})
          if(!r.verified||!r.authenticationInfo.userVerified)return deny(res)
          k.counter=r.authenticationInfo.newCounter
        }
      }catch{return deny(res)}
      auth.save()
      sessions.delete(cookie(req).guardian)
      const key=nonce()
      sessions.set(key,Date.now()+600000)
      send(res,200,{ok:true},{'Set-Cookie':secure(req,'guardian',key,600)})
    }
  }
  async function begin(req,res,register){
    const {invite}=JSON.parse(await body(req,512))
    if(challenges.size>=256)return deny(res)
    const keys=account.keys.map(({id})=>({id}))
    if(register?(keys.length?!parent(req):(!inviteHash||typeof invite!=='string'||hash(invite)!==inviteHash)):!keys.length)return deny(res)
    const options=register?await generateRegistrationOptions({rpName:'그림 가게',rpID,userID:Buffer.from(account.owner),userName:'parent',excludeCredentials:keys,authenticatorSelection:{userVerification:'required',residentKey:'preferred'}}):await generateAuthenticationOptions({rpID,allowCredentials:keys,userVerification:'required'})
    const id=nonce()
    challenges.set(id,{challenge:options.challenge,register,count:keys.length,until:Date.now()+ttl})
    send(res,200,{options,id})
  }
  function clean(){
    for(const map of [sessions,challenges,pairs])for(const [id,x] of map)if((x.until??x)<=Date.now())map.delete(id)
  }
  return {parent,device,routes,clean,ready:()=>!!account.keys.length}
}
