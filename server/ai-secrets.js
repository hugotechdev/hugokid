const {createCipheriv,createDecipheriv,randomBytes}=require('node:crypto');
const key=value=>typeof value==='string' && /^[a-f0-9]{64}$/i.test(value)?Buffer.from(value,'hex'):null;
function seal(value,secret=process.env.AI_SETTINGS_SECRET,purpose='') {
  const bytes=key(secret);
  if (!bytes) throw new Error('Missing or invalid encryption key.');
  const iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',bytes,iv);
  if(purpose) cipher.setAAD(Buffer.from(purpose));
  const encrypted=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
  return [iv,cipher.getAuthTag(),encrypted].map(part=>part.toString('base64')).join('.');
}
function open(value,secret=process.env.AI_SETTINGS_SECRET,purpose='') {
  const bytes=key(secret);
  if (!value || !bytes) return '';
  try {
    const [iv,tag,encrypted]=value.split('.').map(part=>Buffer.from(part,'base64'));
    const cipher=createDecipheriv('aes-256-gcm',bytes,iv);
    if(purpose) cipher.setAAD(Buffer.from(purpose));
    cipher.setAuthTag(tag);
    return Buffer.concat([cipher.update(encrypted),cipher.final()]).toString('utf8');
  } catch {return '';}
}
module.exports={seal,open,available:()=>!!key(process.env.AI_SETTINGS_SECRET)};
