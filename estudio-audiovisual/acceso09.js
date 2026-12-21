(async()=>{
'use strict';
const id=x=>document.getElementById(x),base='https://tzapvtumjtempgczwdyz.supabase.co',key='sb_publishable_zW0ZD2IXnB_7CpSvckth-A_3Ey2k1l0';
const button=(parent,title,action)=>{const b=document.createElement('button');b.textContent=title;b.onclick=action;parent.append(b);return b};
const note=t=>id('msg09').textContent=t;
const token=location.hash.slice(1);
if(token){
 id('login09').remove();id('gate09').className='gallery09';
 const request=async index=>{
 const res=await fetch(base+'/functions/v1/jp-entrega09',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,index}),cache:'no-store'});
 if(!res.ok)throw Error();return res};
 try{
 const {title,count}=await(await request()).json();id('title09').textContent=title;
 note(count+' fotografías · Toca una foto para ampliarla');
 const grid=id('grid09');
 const cover=document.createElement('img');cover.className='cover09';cover.alt='Portada del álbum';grid.before(cover);
 const toolbar=document.createElement('div');toolbar.className='galleryTools09';cover.after(toolbar);
 const label=document.createElement('span');label.textContent='Fotografías del álbum';toolbar.append(label);
 const selected=new Set();const links=[];
 button(toolbar,'Seleccionar todas',()=>{for(const input of grid.querySelectorAll('input[type=checkbox]')){input.checked=true;selected.add(Number(input.dataset.index))}});
 button(toolbar,'Descargar selección',()=>{if(!selected.size)return note('Selecciona las fotografías que deseas descargar.');for(const i of selected)links[i]?.click();note('Descargas solicitadas. El navegador puede pedir autorización para varios archivos.')});
 for(let i=0;i<count;i++){
 const cell=document.createElement('figure'),im=new Image(),a=document.createElement('a');
 grid.append(cell);const controls=document.createElement('div');controls.className='photoTools09';cell.append(im,controls);const check=document.createElement('input');check.type='checkbox';check.dataset.index=i;check.setAttribute('aria-label','Seleccionar fotografía '+(i+1));check.onchange=()=>check.checked?selected.add(i):selected.delete(i);controls.append(check,a);im.alt='Fotografía '+(i+1);
 try{const url=URL.createObjectURL(await(await request(i)).blob());im.src=url;links[i]=a;if(i===0){cover.src=url;document.body.style.setProperty('--album-bg','url("'+url+'")');document.body.classList.add('albumDelivery09')}
 im.onclick=()=>{id('large09').src=url;id('zoom09').showModal()};
 a.href=url;a.download='JP-'+String(i+1).padStart(3,'0')+'.jpg';a.textContent='Descargar '+(i+1)}
 catch{cell.textContent='Foto no disponible'}
 }
 }catch{note('Este enlace no está disponible. Verifica la dirección o solicita un enlace nuevo.')}
 return
}
let session=JSON.parse(sessionStorage.getItem('jpSession09')||'null'),renew;
async function auth(kind,body){
 const r=await fetch(base+'/auth/v1/token?grant_type='+kind,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw Error('No se pudo iniciar sesión. Comprueba tus datos o vuelve a ingresar.');
 session=await r.json();sessionStorage.setItem('jpSession09',JSON.stringify(session))
}
async function api(path,opts={}){
 if(session.expires_at<Date.now()/1000+90){
 if(!renew)renew=auth('refresh_token',{refresh_token:session.refresh_token}).finally(()=>renew=null);
 await renew}
 const r=await fetch(base+path,{...opts,cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+session.access_token,...opts.headers}});
 if(!r.ok)throw Error('Operación pendiente. Comprueba la conexión, el espacio disponible o vuelve a iniciar sesión.');
 return r
}
const table='/rest/v1/jp_estudio09?id=eq.1',bucket='/storage/v1/object/jp-studio',prefix='estudio01_';
const keys=['done','plan','eqCompare','eqNotes','eqBudget04','photoEdits05','production06','gear06','collections07','originals09','albums09'];
const snapshot=()=>JSON.stringify(Object.fromEntries(keys.map(k=>[k,localStorage.getItem(prefix+k)])));
const write=(k,o)=>localStorage.setItem(prefix+k,JSON.stringify(o));
const read=k=>JSON.parse(localStorage.getItem(prefix+k)||'[]');
let rev,last,loading=false,pending=false,blocked=false,ready=false;
const status=t=>id('status09').textContent=t;
const message=t=>id('deliveryStatus09').textContent=t;
const dirty=()=>localStorage.setItem('jpDirty09','1');
const readRow=async()=>{const [row]=await(await api(table)).json();if(!row)throw Error('Cuenta sin acceso al estudio personal.');return row};
async function sync(force=false){
 if(!ready||pending||blocked)return;
 const s=snapshot();if(s===last){if(force)status('Sin cambios pendientes');return}
 pending=true;dirty();status('Guardando…');
 try{
 const rows=await(await api(table+'&rev=eq.'+rev,{method:'PATCH',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({rev:rev+1,updated:new Date().toISOString(),payload:JSON.parse(s)})})).json();
 if(!rows.length){blocked=true;status('Hay cambios en otro equipo. Recarga para elegir qué versión conservar.');return}
 rev=rows[0].rev;localStorage.setItem('jpRev09',rev);last=s;
 if(snapshot()===s)localStorage.removeItem('jpDirty09');status('Guardado · '+new Date().toLocaleTimeString('es-CL'))
 }catch(e){status('Pendiente de sincronizar · '+e.message)}finally{pending=false}
}
const load=src=>new Promise((ok,fail)=>{let s=document.createElement('script');s.onload=ok;s.onerror=fail;s.src='/estudio-audiovisual/'+src;document.body.append(s)});
async function start(){
 const row=await readRow();rev=row.rev;
 const old=localStorage.getItem('jpRev09'),local=keys.some(k=>localStorage.getItem(prefix+k)!==null);
 let keep=rev===0||old===String(rev);
 if(!keep&&local&&(!old||localStorage.getItem('jpDirty09'))){
 const choice=prompt('Hay dos versiones. Escribe NUBE para cargar la del otro equipo o LOCAL para reemplazarla con la de este navegador. Cancelar conserva ambas sin abrir el proyecto.');
 if(!['NUBE','LOCAL'].includes(choice))throw Error('No se modificaron los proyectos.');
 keep=choice==='LOCAL'
 }
 if(keep&&rev>0&&old!==String(rev))dirty();
 if(!keep){for(const k of keys){const v=row.payload[k];if(typeof v==='string')localStorage.setItem(prefix+k,v);else localStorage.removeItem(prefix+k)}
 localStorage.removeItem('jpDirty09')}
 localStorage.setItem('jpRev09',rev);last=keep&&(!rev||old!==String(rev)||localStorage.getItem('jpDirty09'))?'':snapshot();
 id('gate09').remove();document.body.append(id('workspace09').content);
 await load('app.js');await load('campo07.js');await load('ruido.js');await load('terreno.js').catch(()=>toast('No cargó el diagnóstico. Recarga para reintentar.'));
 const lessonList=id('lessonCards');
 function tidy(){for(const el of lessonList.querySelectorAll('.small'))if(el.textContent.startsWith('Lección ·'))el.hidden=true}
 new MutationObserver(tidy).observe(lessonList,{childList:true});tidy();
 document.querySelector('nav').addEventListener('click',e=>{if(e.target.matches('button'))e.target.scrollIntoView({block:'nearest',inline:'nearest'})});
 ready=true;status('Sesión recuperada');renderAlbums();
 id('save09').onclick=()=>{save05();sync(true)};
 id('exit09').onclick=async()=>{
 save05();await sync();
 if((pending||snapshot()!==last)&&!confirm('Hay cambios locales pendientes. ¿Cerrar igualmente?'))return;
 sessionStorage.removeItem('jpSession09');fetch(base+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+session.access_token},keepalive:true}).catch(()=>{});location.reload()};
 id('send09').onclick=()=>task(publish);id('backup09').onclick=()=>task(backup);id('restore09').onclick=()=>task(restore);
 id('share09').onclick=()=>task(share);
 setInterval(()=>sync(),5000);addEventListener('online',()=>sync());
 addEventListener('pagehide',()=>{if(snapshot()!==last)dirty()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(snapshot()!==last)dirty();sync()}});
 await sync()
}
async function enter(credentials){
 if(loading)return;loading=true;note('Comprobando acceso…');
 try{if(credentials)await auth('password',credentials);await start()}
 catch(e){if(id('gate09')){sessionStorage.removeItem('jpSession09');note(e.message)}else{alert('No se pudo cargar el estudio. Recarga la página.')}}
 finally{loading=false}
}
id('login09').onsubmit=e=>{e.preventDefault();const password=id('pass09').value;id('pass09').value='';enter({email:id('email09').value.trim(),password})};
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
const upload=(path,body)=>api(bucket+'/'+path,{method:'POST',headers:{'Content-Type':body.type||'application/octet-stream'},body});
const remove=paths=>api(bucket,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:paths})});
const link=t=>location.origin+'/estudio-audiovisual#'+t;
let busy=false;
async function task(fn){
 if(busy)return;
 busy=true;
 try{await fn()}catch(e){message(e.name==='AbortError'?'Operación cancelada':e.message)}finally{busy=false}
}
function list(){
 const photos=selected07();
 if(!photos.length||busy05||importBusy07)throw Error('Selecciona fotos y espera a que termine el procesado.');
 return photos
}
function renderAlbums(){
 const div=id('albums09');div.replaceChildren();
 for(const a of read('albums09')){
 const d=document.createElement('div');d.className='row';div.append(d);
 const anchor=document.createElement('a');anchor.href=link(a.token);anchor.target='_blank';anchor.rel='noopener noreferrer';anchor.textContent=a.title+' · '+a.count+' fotos'+(a.expiresAt?' · '+(Date.parse(a.expiresAt)<=Date.now()?'Caducado':'Vence '+new Date(a.expiresAt).toLocaleString('es-CL')):' · Sin caducidad');d.append(anchor);
 button(d,'Copiar enlace',async()=>{try{await navigator.clipboard.writeText(anchor.href);message('Enlace copiado')}catch{prompt('Copia este enlace',anchor.href)}});
 if(navigator.share)button(d,'Compartir',()=>navigator.share({url:anchor.href,title:a.title}).catch(()=>{}));
 button(d,'Revocar',()=>task(async()=>{
 if(!confirm('¿Desactivar el enlace y eliminar las copias de esta entrega?'))return;
 const dir='entregas/'+a.token+'/';
 await remove([dir+'album.json']);
 write('albums09',read('albums09').filter(x=>x.token!==a.token));renderAlbums();await sync();
 message('Enlace revocado. Las descargas anteriores se conservan.');
 await remove(Array.from({length:a.count},(_,i)=>dir+i+'.jpg'))
 }))
 }
}
async function publish(){
 if(blocked)throw Error('Primero resuelve el conflicto de sincronización.');
 const photos=list(),title=id('name09').value.trim(),s={...exportSettings07(),type:'image/jpeg',ext:'jpg'};
 if(!title||photos.length>100)throw Error('Escribe un título y elige entre 1 y 100 fotos.');
 if(!confirm('Subir '+photos.length+' JPEG editados a JOTAPPE. Quien reciba el enlace podrá verlos, descargarlos y reenviar el enlace. ¿Crear entrega?'))return;
 const days=prompt('Vigencia del enlace en días (1 a 365). Escribe 0 para mantenerlo hasta revocación.','7');
 if(days===null)return;
 if(!/^\d{1,3}$/.test(days)||Number(days)>365)throw Error('Vigencia inválida.');
 const expiresAt=Number(days)?new Date(Date.now()+Number(days)*86400000).toISOString():undefined;
 const token=random(),dir='entregas/'+token+'/',paths=[];
 try{
 for(const [i,m] of photos.entries()){
 message('Subiendo foto '+(i+1)+' de '+photos.length);
 const path=dir+i+'.jpg';await upload(path,await encode07(m,s));paths.push(path)}
 const a={title,count:photos.length,token,expiresAt};
 await upload(dir+'album.json',new Blob([JSON.stringify({title,count:a.count,expiresAt})],{type:'application/json'}));paths.push(dir+'album.json');
 write('albums09',[a,...read('albums09')])
 }catch(e){if(paths.length)await remove(paths).catch(()=>{});throw e}
 renderAlbums();message('Entrega creada. Abre la galería para revisarla antes de compartir.');await sync()
}
async function share(){
 const photos=list(),s={...exportSettings07(),type:'image/jpeg'};
 if(photos.length>20||!navigator.canShare)throw Error('Para compartir desde el teléfono elige hasta 20 fotos en un navegador compatible.');
 const files=[];
 for(const [i,m] of photos.entries()){message('Preparando JPEG '+(i+1));files.push(new File([await encode07(m,s)],'JP-'+Date.now()+'-'+(i+1)+'.jpg',{type:'image/jpeg'}))}
 if(!navigator.canShare({files}))throw Error('Este navegador no permite compartir estos archivos. Usa la exportación ZIP.');
 message('Archivos preparados.');button(id('deliveryStatus09'),'Abrir menú para compartir',()=>navigator.share({files}).then(()=>message('Archivos enviados al menú del dispositivo')).catch(()=>{}))
}
async function backup(){
 const photos=list(),all=read('originals09'),items=photos.filter(m=>!all.some(x=>x.key===m.key));
 if(!items.length)return message('Estos archivos ya están respaldados.');
 if(items.some(m=>m.rawPreview||m.file.size>31457280))throw Error('Selecciona imágenes de hasta 30 MB sin vistas previas RAW.');
 if(!confirm('Respaldar '+items.length+' imágenes en el espacio privado de JOTAPPE ('+Math.ceil(items.reduce((s,m)=>s+m.file.size,0)/1048576)+' MB). No incluye RAW asociados.'))return;
 for(const [i,m] of items.entries()){
 message('Respaldando '+(i+1)+' de '+items.length);
 const path='originales/'+random();await upload(path,m.file);
 all.push({path,key:m.key,name:m.file.name,type:m.file.type,time:m.file.lastModified,rel:m.file.webkitRelativePath});write('originals09',all)}
 await sync();message('Respaldo privado terminado')
}
async function restore(){
 const items=read('originals09').filter(a=>!media.some(m=>m.key===a.key));
 if(!items.length)return message('Sin archivos pendientes de recuperar.');
 if(!confirm('¿Descargar '+items.length+' imágenes respaldadas a esta sesión?'))return;
 const files=[];
 for(const [i,a] of items.entries()){
 message('Recuperando '+(i+1)+' de '+items.length);
 const blob=await(await api('/storage/v1/object/authenticated/jp-studio/'+a.path)).blob();
 const f=new File([blob],a.name,{type:a.type,lastModified:a.time});if(a.rel)Object.defineProperty(f,'webkitRelativePath',{value:a.rel});files.push(f)}
 await addFiles(files);message('Imágenes recuperadas en Biblioteca')
}
addEventListener('pageshow',e=>{if(e.persisted&&ready&&!sessionStorage.getItem('jpSession09'))location.reload()});
if(session)enter()
})();
