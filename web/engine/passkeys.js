import {api} from './api.js'
const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const encoded=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')

export async function passkey(register,invite){
  const {id,options}=await api('POST',register?'register':'authenticate',{invite:invite?.trim()})
  options.challenge=bytes(options.challenge)
  if(register)options.user.id=bytes(options.user.id)
  for(const k of options.allowCredentials||options.excludeCredentials||[])k.id=bytes(k.id)
  const key=await navigator.credentials[register?'create':'get']({publicKey:options})
  const r=key.response, response={clientDataJSON:encoded(r.clientDataJSON)}
  for(const field of ['attestationObject','authenticatorData','signature','userHandle'])if(r[field])response[field]=encoded(r[field])
  await api('POST','verify',{id,response:{id:key.id,rawId:encoded(key.rawId),type:key.type,response,clientExtensionResults:key.getClientExtensionResults()}})
}
