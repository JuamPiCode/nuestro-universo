const decode = value => Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')), character=>character.charCodeAt(0));
const format = new Intl.DateTimeFormat('en-GB',{
  timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',
});
function timeParts(date) {
  return Object.fromEntries(format.formatToParts(date).filter(part=>part.type!=='literal').map(part=>[part.type,Number(part.value)]));
}
const civilUTC = p => Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
function zonedTime(p) {
  const desired=civilUTC(p);
  let guess=desired;
  for(let i=0;i<3;i++) guess+=desired-civilUTC(timeParts(new Date(guess)));
  return guess;
}
function calendarElapsed(from, until=new Date()) {
  const start=new Date(from), a=timeParts(start), b=timeParts(until);
  let months=Math.max(0,(b.year-a.year)*12+b.month-a.month);
  function anchor(offset) {
    const index=a.month-1+offset;
    const year=a.year+Math.floor(index/12), month=index%12+1;
    const day=Math.min(a.day,new Date(Date.UTC(year,month,0)).getUTCDate());
    return zonedTime({...a,year,month,day});
  }
  if(months && anchor(months)>+until) months--;
  let seconds=Math.max(0,Math.floor((+until-anchor(months))/1000));
  const days=Math.floor(seconds/86400);seconds%=86400;
  const hours=Math.floor(seconds/3600);seconds%=3600;
  const minutes=Math.floor(seconds/60);seconds%=60;
  return [Math.floor(months/12),months%12,days,hours,minutes,seconds];
}
async function openStory() {
  const match=location.hash.match(/^#k=([A-Za-z0-9_-]{43})$/);
  if(location.hash.startsWith('#k')) history.replaceState(null,'',location.pathname+location.search);
  if(!match) return null;
  if(!globalThis.crypto?.subtle) throw new Error('Web Crypto requiere HTTPS o localhost.');
  const key=await crypto.subtle.importKey('raw',decode(match[1]),'AES-GCM',false,['decrypt']);
  async function decrypt(id) {
    if(!/^[0-9a-f]{2}$/.test(id)) throw new Error('Recurso inválido.');
    const response=await fetch('datos/'+id+'.bin',{cache:'no-store'});
    if(!response.ok) throw new Error('No se pudo abrir el recurso.');
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(bytes.length<29) throw new Error('Recurso incompleto.');
    return crypto.subtle.decrypt({
      name:'AES-GCM',iv:bytes.subarray(0,12),additionalData:new TextEncoder().encode('libro-v1:'+id)
    },key,bytes.subarray(12));
  }
  const data=JSON.parse(new TextDecoder().decode(await decrypt('00')));
  if(data.version!==1 || data.memories.length!==8 || data.chapters.length!==8) throw new Error('Versión incompatible.');
  const images=new Map();
  function picture(id,type) {
    if(!images.has(id)) {
      const pending=decrypt(id).then(bytes=>URL.createObjectURL(new Blob([bytes],{type}))).catch(error=>{
        images.delete(id);throw error;
      });
      images.set(id,pending);
    }
    return images.get(id);
  }
  return {data,picture};
}
export {openStory, calendarElapsed};

