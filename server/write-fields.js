const writes = {
  'POST /api/ws/ticket':'child_id',
  'POST /api/register':'kind terms name phone email password school',
  'POST /api/login':'login password otp portal', 'POST /api/login/mfa-setup':'setup otp',
  'POST /api/login/passkey/options':'', 'POST /api/admin/announce':'audience subject message email', 'POST /api/login/passkey':'id clientDataJSON authenticatorData signature userHandle',
  'POST /api/admin/passkeys/options':'', 'POST /api/admin/passkeys':'id clientDataJSON authenticatorData publicKey algorithm label', 'POST /api/logout':'', 'POST /api/password':'old new',
  'POST /api/password/forgot':'email', 'POST /api/password/reset':'token password',
  'PUT /api/registration':'children name region district levels studentCount complete',
  'PUT /api/school':'name region district levels',
  'POST /api/classes':'level stream teacher_id', 'PUT /api/classes/:id':'level stream teacher_id',
  'POST /api/teachers':'name phone email', 'POST /api/teachers/:id/reset':'',
  'POST /api/classes/:id/students':'names name birth', 'PUT /api/students/:id':'name class_id',
  'POST /api/children':'local_id name birth color', 'POST /api/children/link':'code child_id local_id color birth',
  'PUT /api/children/:id':'name birth color allow_audio allow_video',
  'PUT /api/children/:id/progress':'progress name birth color',
  'PUT /api/children/:id/curriculum':'progress', 'POST /api/children/:id/invite':'',
  'POST /api/children/:id/friends':'code', 'POST /api/children/:id/device-code':'bedtime',
  'POST /api/children/:id/device-time':'minutes', 'POST /api/device/link':'code',
  'POST /api/device/status':'learn game request',
  'POST /api/homework':'class_id title subject kind instructions pages questions attachments max_score due',
  'POST /api/children/:id/submit':'homework_id pages answers attachments',
  'POST /api/submissions/:id/review':'status score feedback marked',
  'POST /api/submissions/:id/ai':'',
  'POST /api/subjects':'name', 'POST /api/classes/:id/attendance':'day present',
  'POST /api/announcements':'audience title body', 'POST /api/children/:id/messages':'body',
  'POST /api/children/:id/report/ai':'',
  'POST /api/billing/:id/pay':'reference method payment_type provider account_name receipt',
  'PUT /api/admin/plans':'school_student_term parent_month pay_info',
  'POST /api/admin/invoices':'amount school_id parent_id plan period',
  'POST /api/admin/invoices/:id/status':'status',
  'PUT /api/admin/ai':'provider model key', 'PUT /api/parent/ai':'provider key model', 'PUT /api/admin/tts':'region enabled key',
  'POST /api/admin/schools/:id/status':'status', 'POST /api/admin/parents/:id/status':'status',
  'POST /api/admin/users/:id/reset':'', 'POST /api/admin/customers/action':'ids kind action message',
  'POST /api/customer/notices/read':'through',
  'POST /api/ai/generate':'task level subject topic count lang',
  'POST /api/ai/assist':'text instructions images history maxTokens',
};
const allowed = fields => new Set(fields.split(' ').filter(Boolean));
const schemas = new Map(Object.entries(writes).map(([route,fields]) => [route,allowed(fields)]));
const nested = new Map([
  ['POST /api/register', {school:'name region district levels'}],
  ['PUT /api/registration', {children:'name age birth grade avatar religion faithOn needs'}],
  ['POST /api/homework', {pages:'bg w h questions',questions:'type q points options answer pairs',attachments:'file mime label'}],
  ['POST /api/children/:id/submit', {attachments:'file mime label'}],
  ['POST /api/ai/assist',{history:'role text'}],
]);
function hasOnly(value,fields) {
  return !!fields && !!value && typeof value==='object' && !Array.isArray(value) && Object.keys(value).every(key=>fields.has(key));
}
function validBody(method,pattern,value) {
  const route=method+' '+pattern;
  if (!hasOnly(value,schemas.get(route))) return false;
  for (const [key,fields] of Object.entries(nested.get(route)||{})) {
    if (value[key]==null) continue;
    const records=Array.isArray(value[key])?value[key]:[value[key]];
    if (!records.every(item=>hasOnly(item,allowed(fields)))) return false;
  }
  return true;
}
module.exports={schemas,validBody,hasOnly};
