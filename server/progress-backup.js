const strings=(value,max)=>Array.isArray(value)?value.filter(x=>typeof x==='string'&&x.length<=64).slice(0,max):[];
const text=(value,max)=>typeof value==='string'?value.slice(0,max):undefined;
function backup(input={}) {
  const source=input?.profile;
  if (!source || typeof source!=='object' || Array.isArray(source)) return {};
  const profile={
    religion:['values','islam','christian'].includes(source.religion)?source.religion:undefined,
    faithOn:typeof source.faithOn==='boolean'?source.faithOn:undefined,
    grade:text(source.grade,60), lang:text(source.lang,12), avatar:text(source.avatar,32),
    needs:strings(source.needs,4).filter(x=>['vision','hearing','dyslexia','attention'].includes(x)),
    modeOverride:['toddler','beginner','explorer','advanced'].includes(source.modeOverride)?source.modeOverride:undefined,
  };
  return {profile};
}
module.exports={backup};
