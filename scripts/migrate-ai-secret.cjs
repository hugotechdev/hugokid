const {db,q}=require('../server/db');
const {seal,open,available}=require('../server/ai-secrets');
const {securityEvent}=require('../server/security-events');
try {
  const row=q.get("SELECT value FROM settings WHERE key='ai'");
  if(!row) {console.log('No dashboard AI settings to migrate.');process.exit(0);}
  const {key,sealedKey,...settings}=JSON.parse(row.value);
  const envOnly=process.argv[2]==='--env-only';
  if(envOnly && !process.env.AI_KEY) throw Error('Set the new provider key in AI_KEY before deleting the stored credential.');
  if(!envOnly && !available()) throw Error('Set AI_SETTINGS_SECRET before migrating.');
  const value=key || open(sealedKey) || open(sealedKey,process.env.AI_SETTINGS_PREVIOUS_SECRET||'');
  if(!envOnly && sealedKey && !value) throw Error('Could not decrypt stored settings. Supply AI_SETTINGS_PREVIOUS_SECRET securely.');
  if(!envOnly && value) settings.sealedKey=seal(value);
  const changes=q.run("UPDATE settings SET value=? WHERE key='ai' AND value=?",JSON.stringify(settings),row.value).changes;
  if(changes!==1) throw Error('Settings changed concurrently. Retry after pausing dashboard edits.');
  securityEvent('ai_secret_migrated',{reason:envOnly?'environment':'encrypted'});
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
} finally {db.close();}
