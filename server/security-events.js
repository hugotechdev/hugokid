const { randomUUID }=require('node:crypto');

const events=new Map();
const cooldown=300000;
function securityEvent(event,{severity='notice',actor,requestId,reason}={}) {
  const record={type:'security',event,severity,at:new Date().toISOString(),
    ...(Number.isSafeInteger(actor)?{actor}:{}),...(requestId?{requestId}:{}),...(reason?{reason}:{})};
  console.log(JSON.stringify(record));
  if(severity!=='alert' || !process.env.SECURITY_ALERT_URL) return;
  const now=Date.now();
  if((events.get(event)||0)>now-cooldown) return;
  events.set(event,now);
  let url;
  try { url=new URL(process.env.SECURITY_ALERT_URL); } catch { return alertFailure(event); }
  if(url.protocol!=='https:' || url.username || url.password) return alertFailure(event);
  fetch(url,{method:'POST',redirect:'error',headers:{'content-type':'application/json',
    ...(process.env.SECURITY_ALERT_TOKEN?{authorization:'Bearer '+process.env.SECURITY_ALERT_TOKEN}:{})},
    signal:AbortSignal.timeout(5000),body:JSON.stringify(record)})
    .then(response=>{ if(!response.ok) alertFailure(event); return response.body?.cancel(); })
    .catch(()=>alertFailure(event));
}
function alertFailure(event) {
  console.log(JSON.stringify({type:'security',event:'alert_delivery_failed',severity:'alert',relatedEvent:event,at:new Date().toISOString()}));
}
module.exports={securityEvent,requestId:randomUUID};
