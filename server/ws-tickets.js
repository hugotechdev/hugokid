const {randomBytes}=require('node:crypto');
const A=require('./auth');
const {childFor,fail}=require('./router');
const tickets=new Map();
const ttl=30000;
function identity(token,childId) {
  const linked=require('./child-devices').socketChild(token,childId);
  if(linked) return {user:{id:'child:'+linked.id},child:{id:linked.id},owner:linked.parent};
  const user=A.userFromToken(token);
  if(!user || user.must_change || A.accessStatus(user)!=='active') return null;
  if(childId==null) return {user,child:null};
  if(user.role!=='parent') return null;
  try {return {user,child:childFor(user,childId)};} catch {return null;}
}
function issue(token,childId) {
  if(childId!=null && (!Number.isSafeInteger(childId) || childId<1)) fail(400,'Select a valid child.');
  if(!identity(token,childId)) fail(403,'WebSocket access denied.');
  const now=Date.now();
  let outstanding=0;
  for(const [key,record] of tickets) {
    if(record.expires<=now) tickets.delete(key);
    else if(record.token===token) outstanding++;
  }
  if(outstanding>=8 || tickets.size>=2000) fail(429,'Too many pending connections.');
  const ticket=randomBytes(24).toString('base64url');
  tickets.set(ticket,{token,childId,expires:now+ttl});
  return {ticket,expiresIn:ttl/1000};
}
function consume(ticket,now=Date.now()) {
  const record=tickets.get(ticket);
  if(!record) return null;
  tickets.delete(ticket);
  return record.expires>now?record:null;
}
module.exports={identity,issue,consume};
