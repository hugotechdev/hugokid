const fs=require('node:fs');
if(!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error('Use a private interactive terminal to provision an authenticator.');
  process.exit(1);
}
const userId=Number(process.argv[2]);
if(!Number.isSafeInteger(userId) || userId<1) {
  console.error('Usage: node scripts/enroll-admin-mfa.cjs <admin-user-id>');
  process.exit(1);
}
process.stdout.write('This replaces the authenticator and signs the admin out. Type ENROLL to continue: ');
const answer=Buffer.alloc(64);
const count=fs.readSync(0,answer);
if(answer.toString('utf8',0,count).trim()!=='ENROLL') process.exit(1);
try {
  const seed=require('../server/mfa').enroll(userId);
  console.log('Add a time-based account to your authenticator using this setup key: '+seed);
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
