'use strict';
(()=>{
const $=id=>document.getElementById(id), K='jotappe.rufus.qa.v1';
const fresh=()=>({id:crypto.randomUUID(),event:'',classes:[],rows:{},pending:{},seen:[],log:[],revision:0,last:0,ack:0,remoteTime:null});
let s=JSON.parse(localStorage.getItem(K)||'null')||fresh(),handle=null,timer,epoch=0,reading=false,active=false,busy=false;
const isWeb=location.protocol==='https:'&&location.hostname.endsWith('.vercel.app');
const runnerKey=r=>r.distancia+' / '+r.dorsal;
const ms=t=>t.split(':').reduce((a,x)=>a*60+Number(x),0)*1000;
const sex=x=>({mujer:'F',hombre:'M',hmobre:'M',home:'M',m:'M',f:'F'})[x.toLowerCase()];
const must=(x,m)=>{if(!x)throw Error(m)};
const digest=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data))),v=>v.toString(16).padStart(2,'0')).join('');
function parse(raw){
 const lines=raw.replace(/^\uFEFF/,'').split(/\r?\n/);
 const event=lines.shift().trim();must(/^\d+\|[^|]+$/.test(event),'Cabecera de evento inválida.');
 let dist='',header=null;const classes=[],rows={},normalized=[];
 for(const line of lines){
  if(!line.trim())continue;
  const a=line.split('|').map(x=>x.trim());
  if(/^;\d+$/.test(a[0])){
   must(header!==null||!dist,'Falta encabezado de prueba.');
   must(a.length===2&&a[1]&&!classes.includes(a[1]),'Distancia inválida o repetida.');
   classes.push(dist=a[1]);header=null;continue;
  }
  if(!header){
   must(dist&&a.join('|')===';SEXO|NOMBRE|CHIP|DORSAL|MODALIDAD|CATEGORIA|TIEMPO|POSICION|POS.SEX.|POS.CAT.|RITMO','Estructura de Rufus no reconocida.');
   header=a;continue;
  }
  const [sx,name,,bib,mode,cat,t]=a;
  must(a.length===header.length&&a[10]&&mode===dist&&name&&/^\d+$/.test(bib)&&/^\d{1,3}:[0-5]\d:[0-5]\d\.\d{2,3}$/.test(t)&&ms(t)>0,'Llegada incompleta o inválida en '+dist+'.');
  must(['F','M'].includes(sex(sx)),'Revisar sexo del dorsal '+bib);
  if(['hmobre','home'].includes(sx.toLowerCase()))normalized.push(bib);
  const r={distancia:dist,dorsal:bib,tiempo:t,sexo:sex(sx),categoria:cat};
  must(!rows[runnerKey(r)],'Dorsal repetido en el mismo corte: '+runnerKey(r));rows[runnerKey(r)]=r;
 }
 must(header&&Object.keys(rows).length,'Corte vacío o incompleto. Se conserva la clasificación anterior.');
 return {event,classes,rows,normalized};
}
function ranked(st){
 const counts=new Map(),next=k=>{const v=(counts.get(k)||0)+1;counts.set(k,v);return String(v)};
 return Object.values(st.rows).sort((a,b)=>st.classes.indexOf(a.distancia)-st.classes.indexOf(b.distancia)||ms(a.tiempo)-ms(b.tiempo)).map(r=>{
  let d=r.distancia;return {...r,nombre:'Prueba '+r.dorsal,posicion:next(JSON.stringify([d])),posicion_sexo:next(JSON.stringify([d,r.sexo])),posicion_categoria:r.categoria?next(JSON.stringify([d,r.sexo,r.categoria])):''};
 });
}
function store(n){
 const old=JSON.parse(localStorage.getItem(K)||'null');
 must((!old&&!s.revision)||(old&&old.id===s.id&&old.revision===s.revision&&old.ack===s.ack),'Hay cambios en otra pestaña. Recarga antes de continuar.');
 localStorage.setItem(K,JSON.stringify(n));s=n;render();
}
function commit(n,msg){
 const altas=Object.values(n.rows).filter(r=>!s.rows[runnerKey(r)]);
 const cambios=Object.values(n.rows).filter(r=>s.rows[runnerKey(r)]&&s.rows[runnerKey(r)].tiempo!==r.tiempo);
 n.revision++;n.log.push({altas,cambios,pendientes:{...n.pending},huella:n.seen.at(-1),fecha:new Date().toISOString(),revision:n.revision,detalle:msg,aceptados:Object.keys(n.rows).length});
 store(n);$('msg').textContent=msg;if(active)sync();
}
async function loadFile(file,gen){
 must(file.name.toLowerCase().endsWith('.racecheck')&&file.size>0&&file.size<=20*1024*1024,'Elige un .racecheck de hasta 20 MB.');
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()),c=parse(raw);
 const hash=await digest(JSON.stringify(c));if(gen!==epoch)return;
 if(s.seen.includes(hash)){$('msg').textContent='Corte ya procesado. Sin cambios.';return}
 must(!s.event||(s.event===c.event&&JSON.stringify(s.classes)===JSON.stringify(c.classes)),'Evento o distancias distintos. Se rechazó el corte.');
 must(file.lastModified>=s.last,'Corte anterior al último aceptado. No se aplicó.');
 const n=structuredClone(s);let added=0,changed=0;const audit=[];
 for(const id of Object.keys(n.rows))must(c.rows[id],'Faltan llegadas anteriores. Se rechazó el corte completo.');
 for(const [id,r] of Object.entries(c.rows)){
  const prev=n.rows[id];
  if(!prev){n.rows[id]=r;added++;continue}
  must(prev.sexo===r.sexo&&prev.categoria===r.categoria,'Cambió la identificación deportiva de '+id+'. Revisar origen.');
  if(Math.round(ms(prev.tiempo))!==Math.round(ms(r.tiempo))){
   n.pending[id]=r.tiempo;changed++;audit.push(id+' '+prev.tiempo+' → '+r.tiempo);
  }else delete n.pending[id];
 }
 n.last=file.lastModified;n.event=c.event;n.classes=c.classes;n.seen.push(hash);
 commit(n,added+' nuevas · '+changed+' por revisar.'+(audit.length?' '+audit.join(', '):'')+(c.normalized.length?' Sexo normalizado en '+c.normalized.join(', '):''));
}
function decide(id,yes){
 try{
 const n=structuredClone(s),v=n.pending[id],old=n.rows[id].tiempo;must(v,'Cambio ya resuelto.');
 if(yes&&!confirm('¿Reemplazar '+old+' por '+v+' en '+id+'?'))return;
 if(yes)n.rows[id].tiempo=v;
 delete n.pending[id];commit(n,id+' · '+(yes?'Aprobado':'Descartado')+' · '+old+' → '+v);
 }catch(e){$('msg').textContent=e.message}
}
function stop(){epoch++;handle=null;clearInterval(timer);$('stop').hidden=true;$('watch').disabled=false}
async function inspect(f,g){try{await loadFile(f,g)}catch(e){$('msg').textContent=e.message}}
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;stop();e.target.value='';await inspect(f,epoch)};
$('stop').onclick=()=>{stop();$('msg').textContent='Lectura detenida. Se conservan los datos.'};
$('watch').disabled=!window.showOpenFilePicker;
$('watch').onclick=async()=>{
 try{
 const [h]=await window.showOpenFilePicker({types:[{description:'Rufus',accept:{'application/octet-stream':['.racecheck']}}]});
 stop();handle=h;const gen=epoch;let previous='',done='';
 $('stop').hidden=false;$('watch').disabled=true;$('msg').textContent='Leyendo dos veces para comprobar estabilidad…';
 const poll=async()=>{if(reading||gen!==epoch)return;reading=true;
 try{const f=await handle.getFile();must(f.size<=20*1024*1024,'Archivo demasiado grande.');const mark=f.size+'-'+f.lastModified+'-'+await digest(await f.text());if(mark===previous&&mark!==done){await loadFile(f,gen);done=mark}previous=mark}
 catch(e){$('msg').textContent='Lectura pausada por error. '+e.message+' Se reintentará.'}finally{reading=false}};
 timer=setInterval(poll,1500);poll()
 }catch(e){if(e.name!=='AbortError')$('msg').textContent=e.message}
};
function el(p,tag,t){const a=document.createElement(tag);a.textContent=t;p.append(a);return a}
function render(){
 $('title').textContent=s.event?s.event.split('|')[1]:'Rufus Desktop · Archivo .racecheck';
 const rows=ranked(s);$('stats').replaceChildren();el($('stats'),'b',rows.length+' llegadas');
 for(const d of s.classes)el($('stats'),'b',d+' · '+rows.filter(r=>r.distancia===d).length);
 $('warning').hidden=!Object.keys(s.pending).length;$('conflicts').replaceChildren();
 for(const [id,t] of Object.entries(s.pending)){
 const box=el($('conflicts'),'div','');el(box,'strong',id);el(box,'p','Aceptado '+s.rows[id].tiempo+'   →   Recibido '+t);
 el(box,'button','Conservar anterior').onclick=()=>decide(id,false);
 const btn=el(box,'button','Aprobar cambio');btn.className='alt';btn.onclick=()=>decide(id,true);
 }
 $('rows').replaceChildren();for(const r of rows){const tr=el($('rows'),'tr','');for(const k of ['distancia','posicion','dorsal','tiempo','sexo','categoria'])el(tr,'td',r[k])}
 $('log').replaceChildren();for(const x of s.log.slice(-10).reverse())el($('log'),'li',new Date(x.fecha).toLocaleString('es-CL')+' · '+x.detalle);
 $('csv').disabled=$('backup').disabled=!rows.length;
 $('online').hidden=!isWeb;$('link').hidden=!s.ack;$('link').href='/resultados/piloto-rufus-'+s.id;
 $('net').textContent=isWeb?(active?'Sincronización activa. ':'Sincronización en pausa. ')+'Revisión local '+s.revision+' · confirmada en servidor '+s.ack+'.':'Modo local. Sin conexión a producción. Usa el CSV para una prueba manual privada.';
 $('sync').disabled=!rows.length||active;$('pause').disabled=!active;
}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('backup').onclick=()=>download('piloto-'+s.id+'.json',JSON.stringify(s,null,2),'application/json');
$('csv').onclick=()=>{const rows=ranked(s),keys=Object.keys(rows[0]);const quote=x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"';download('piloto-'+s.revision+'.csv','\uFEFF'+[keys.join(','),...rows.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n'),'text/csv')};
$('reset').onclick=()=>{if(busy||!confirm('¿Descargar el respaldo y comenzar otra simulación? La ficha remota se conservará.'))return;if(s.revision)$('backup').click();stop();active=false;store(fresh());$('msg').textContent='Nueva simulación.'};
const base='https://tzapvtumjtempgczwdyz.supabase.co',key='sb_publishable_zW0ZD2IXnB_7CpSvckth-A_3Ey2k1l0';
async function api(path,method='GET',body){
 const token=sessionStorage.getItem('jotappe_access');must(token,'Ingresa en administración en esta pestaña y vuelve con Atrás.');
 const r=await fetch(base+'/rest/v1/'+path,{method,headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(13000),cache:'no-store'});
 must(r.ok,'El servidor no confirmó la operación ('+r.status+'). Revisa la sesión.');return r.json();
}
async function sync(){
 if(!isWeb||!active||busy||!s.revision||s.ack===s.revision)return;
 if(!navigator.onLine){$('net').textContent='Sin conexión. Cambios guardados en este navegador.';return}
 busy=true;const snap=structuredClone(s),slug='piloto-rufus-'+snap.id;
 try{
 must(/^[0-9a-f-]{36}$/.test(snap.id),'Identificador inválido.');
 must((await api('jotappe_admins?select=user_id')).length===1,'Se requiere una sesión administrativa.');
 const endpoint='jotappe_events?slug=eq.'+slug;
 const found=await api(endpoint+'&select=slug,visibility,details,updated_at,results');
 const rows=ranked(snap);
 let result=found[0];
 if(!active)return;
 if(result){
  must(result.visibility==='private'&&result.details?.pilot_id===snap.id,'Destino incorrecto. No se modificó.');
  if(result.details.pilot_revision!==snap.revision){
   must(result.updated_at===snap.remoteTime&&result.details.pilot_revision===snap.ack,'Versión remota distinta. Se detuvo la escritura.');
   const body={details:{...result.details,pilot_revision:snap.revision,results_updated_at:new Date().toISOString()},results:rows,updated_at:new Date().toISOString()};
   result=(await api(endpoint+'&visibility=eq.private&updated_at=eq.'+encodeURIComponent(result.updated_at),'PATCH',body))[0];
  }
 }else{
  must(!snap.ack,'La réplica dejó de existir. Revisa el destino.');
  result=(await api('jotappe_events','POST',{slug,updated_at:new Date().toISOString(),title:'TEST — PILOTO RUFUS '+snap.id.slice(0,8),visibility:'private',details:{pilot_id:snap.id,pilot_revision:snap.revision,distances:snap.classes,result_status:'provisional',results_updated_at:new Date().toISOString(),award_rules:{confirmed:false,general:3,category:3,exclude_general:true}},results:rows}))[0];
 }
 must(result?.slug===slug&&result.visibility==='private'&&result.details.pilot_revision===snap.revision&&result.results.length===rows.length&&rows.every((r,i)=>Object.keys(r).every(k=>r[k]===result.results[i][k])),'No se verificó la réplica. Se mantuvo el corte local.');
 store({...s,ack:snap.revision,remoteTime:result.updated_at});
 }catch(e){if(navigator.onLine&&!['TimeoutError','TypeError'].includes(e.name))active=false;render();$('net').textContent+=' '+e.message+' Se mantiene la copia local.'}
 finally{busy=false}
}
$('sync').onclick=()=>{if(!isWeb||!confirm('¿Sincronizar solo esta simulación con una ficha privada de JOTAPPE?'))return;active=true;render();sync()};
$('pause').onclick=()=>{active=false;render()};
window.addEventListener('online',sync);setInterval(sync,12000);render();
})();
