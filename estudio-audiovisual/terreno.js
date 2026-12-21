(()=>{
'use strict';
const dlg=document.createElement('dialog');
$('jpAction').onchange=ev=>{
 const key=ev.target.value;ev.target.value='';
 if(!key)return;
 if(key==='check'){open(false);return}
 if(key==='school'){show('school');document.querySelector('[data-basics]').click();return}
 const section={noise:'#jpNoise',style:'.batch06',share:'#delivery09'}[key];
 if(!section){show(key);return}
 if(!photos07().length){show('library');toast('Primero abre tus fotos y vuelve a elegir esta opción.');return}
 if(key!=='noise'&&!selected07().length){show('library');$('libFilter').value='all';renderLibrary();toast('Marca las fotos que quieres usar y vuelve a elegir esta opción.');return}
 show('editor');const target=document.querySelector(section);target.open=true;
 requestAnimationFrame(()=>window.scrollTo(0,window.scrollY+target.getBoundingClientRect().top-document.querySelector('header').offsetHeight-12))
};
dlg.id='campoJP';dlg.setAttribute('aria-label','Aprender a revisar una foto');
dlg.innerHTML=`<style>
#campoJP{width:min(830px,97vw);max-width:97vw;max-height:95dvh;padding:0 16px 16px;background:#17201f;color:#fafaf5;border:0;overscroll-behavior:contain}
#campoJP::backdrop{background:#091515e8}body:has(#campoJP[open]){overflow:hidden}
#campoJP .top{position:sticky;top:0;background:#17201f;z-index:1;padding:8px 0;border-bottom:1px solid #566961}
#campoJP p{color:#c4d2ce;margin:9px 0}#campoJP button,#campoJP select{min-height:44px;max-width:100%}
#campoJP h2{font-size:22px;margin:12px 0}#campoJP h3{margin:16px 0 6px}
#campoJP [hidden]{display:none!important}#campoJP .split{display:grid;grid-template-columns:1fr 1fr;gap:14px}
#campoJP canvas{display:block;max-width:100%;margin:auto}
#campoJP .split>div{min-width:0;text-align:center}
#jpMini{width:100%;cursor:crosshair;touch-action:manipulation}
#jpDetail{touch-action:none;cursor:move}
#campoJP .readout{padding:10px 0;border-block:1px solid #42564e;overflow-wrap:anywhere}
#campoJP #jpAdvice{color:#e8cb9d}
#campoJP .help{background:#202f2b;padding:12px;margin-top:10px}
#campoJP #jpPick{flex:1;min-width:80px}
#campoJP .metric{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #42564e;padding:8px 0}
#campoJP .metric b{text-align:right}
@media(max-width:580px){#campoJP .split{grid-template-columns:1fr}#jpMini{width:auto;max-height:190px}#campoJP{padding-inline:10px}}
</style><div class="row between top"><strong>jotappe. · En terreno</strong><button id="jpExit">Cerrar</button></div>
<div class="row" style="margin-top:10px"><button id="jpCheck">Analizar fotos</button><button id="jpStudy">Cómo revisar en terreno</button></div>
<section id="jpClass"><h2>¿Puedo confiar en la pantalla de mi cámara?</h2>
<p>En una pantalla pequeña, muchos píxeles se combinan en uno. La foto parece limpia aunque el rostro tenga grano o las letras del dorsal estén movidas.</p>
<label>Elige un problema para comparar <select id="jpCase"><option>Ruido en las sombras</option><option>Movimiento</option><option>Foco equivocado</option><option>Demasiada luz</option><option>Muy poca luz</option></select></label>
<div class="split help"><div>Vista pequeña<canvas id="jpTiny" width="144" height="96"></canvas></div><div>Detalle ampliado<canvas id="jpBig" width="288" height="150"></canvas></div></div>
<p class="small">Ejemplo simulado del dorsal de un corredor.</p><p id="jpLessonText"></p>
<h3>¿Qué probarías en la siguiente toma?</h3><div class="row" id="jpAnswers"></div><p role="status" id="jpFeedback"></p>
<h3>Leer el histograma</h3><canvas width="420" height="85" id="jpPractice"></canvas>
<p>La izquierda representa sombras y la derecha luces. Una barra alta indica muchos píxeles de ese tono. Cambia entre «Demasiada luz» y «Muy poca luz» y observa dónde se acumulan. No necesitas centrar el gráfico.</p>
<h3>Rutina de terreno · Rebel T7</h3>
<ol><li>Fotografía a un corredor de prueba. En reproducción, pulsa DISP hasta ver los datos de toma y el histograma.</li><li>Amplía con la lupa y desplázate al ojo y al dorsal. Busca contornos dobles o arrastre. Si el fondo está más definido, revisa dónde enfocaste.</li><li>Inspecciona el cielo y una sombra uniforme. El grano se distingue mejor allí que entre hojas o pasto.</li><li>Comprueba ISO, tiempo y apertura. Cambia un solo ajuste y repite la foto. Vuelve a comprobar cuando cambie la luz.</li></ol>
<p>Las sombras muy oscuras pueden revelar ruido al aclararlas. Un blanco uniforme sin detalle en el JPEG podría conservar información en el RAW. Solo el original permite comprobarlo.</p>
<button id="jpTry" class="primary">Probar con mis fotos</button></section>
<section id="jpReal"><h2>Diagnóstico del archivo</h2>
<div class="row"><button class="primary" id="jpOpen">Elegir fotos</button><input type="file" id="jpFiles" accept="image/jpeg,image/png,image/webp" multiple hidden><button id="jpLib">Usar fotos marcadas o todas si no hay marcas</button></div>
<p class="small">JPEG, PNG o WebP · Análisis local sin subir archivos. Para CR2 usa Mis fotos y revisa la vista JPEG disponible.</p>
<div class="row"><select id="jpPick" aria-label="Foto a revisar"></select><button id="jpNextPic">Siguiente</button></div>
<p role="status" id="jpWorking"></p>
<div id="jpReport" hidden><div class="readout" id="jpInfo"></div>
<div class="split"><div><h3>Vista general</h3><canvas id="jpMini"></canvas><p class="small">Toca el rostro, el dorsal o el cielo.</p></div><div><h3>Detalle al 100 %</h3><canvas id="jpDetail"></canvas><p class="small">Arrastra para recorrer los píxeles.</p></div></div>
<p id="jpArea"></p><h3>Distribución de luz</h3><canvas id="jpHist" width="420" height="85"></canvas>
<div id="jpValues"></div><p id="jpAdvice"></p>
<p class="small">Estimación orientativa sobre la imagen decodificada antes de editar. Texturas, compresión y enfoque digital pueden alterar el resultado. Los porcentajes describen esta copia y no miden la recuperación del RAW.</p>
<h3>¿Qué ves al ampliar?</h3><div class="row" id="jpSymptoms"></div><p id="jpTip" role="status"></p>
<button id="jpEdit" class="primary">Editar esta foto</button></div></section>`;
document.body.append(dlg);
const $j=s=>dlg.querySelector('#jp'+s);
const btn=(p,title,fn)=>{const b=document.createElement('button');b.textContent=title;b.onclick=fn;p.append(b);return b};
const tips=[
['Puntitos irregulares','Prueba reducción equilibrada y compara el rostro y las letras antes de aplicar al lote. Para la próxima toma busca más luz, abre el diafragma o alarga el tiempo solo si mantienes la acción nítida.'],
['Estela en una dirección','Si solo se mueve el corredor, prueba Tv y 1/1000 s con luz suficiente. Si toda la escena tiene estela, revisa también la estabilidad de la cámara. La reducción de ruido no elimina el movimiento.'],
['Fondo más nítido','Prueba AI Servo y mantén el punto de enfoque sobre el corredor mientras se acerca. Confirma el resultado en el ojo y el dorsal.'],
['Blanco sin textura','Revisa las alertas de altas luces. Si la camiseta pierde detalle, prueba −1/3 EV en Av o Tv y repite. Un reflejo puntual puede ser normal.'],
['Rostro demasiado oscuro','Si hay margen en las luces, prueba +1/3 EV en Av o Tv. En manual revisa tiempo y apertura. Evita aclarar demasiado un JPEG oscuro.']
];
const lessons=['Puntos aleatorios sobre una superficie lisa sugieren ruido. No confundas el tejido de la camiseta con grano.','Las letras se alargan en una dirección. Durante la exposición el corredor avanzó.','El dorsal se ve suave y el fondo conserva líneas definidas. El plano enfocado quedó detrás.','Los tonos claros se juntan en el extremo derecho. Busca zonas importantes sin textura.','Los tonos se concentran a la izquierda. Aclarar después puede hacer más visible el grano.'];
function stats(d){
 const bins=new Uint32Array(256);let n=0;
 for(let i=0;i<d.length;i+=4)if(d[i+3]>128){bins[(d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722+.5)|0]++;n++}
 return {bins,n:Math.max(n,1)}
}
function chart(c,bins){
 const g=c.getContext('2d'),peak=Math.sqrt(Math.max(1,...bins));g.fillStyle='#101416';g.fillRect(0,0,420,85);
 bins.forEach((v,i)=>{g.fillStyle=i<6||i>249?'#ebb77e':'#a3cbb2';g.fillRect(5+i*1.6,63,1.7,-60*Math.sqrt(v)/peak)});
 g.fillStyle='#ddd';g.font='14px sans-serif';g.fillText('Sombras',4,81);g.fillText('Luces',375,81)
}
function lesson(){
 const idx=$j('Case').selectedIndex,c=document.createElement('canvas');c.width=864;c.height=576;
 const g=c.getContext('2d');g.fillStyle='#51726a';g.fillRect(0,0,864,576);
 for(let x=0;x<864;x+=23){g.fillStyle='#364740';g.fillRect(x,20,6,530)}
 g.filter=idx===2?'blur(5px)':'none';g.fillStyle='#963d2e';g.fillRect(235,0,394,576);
 g.fillStyle='#d7d7c6';g.fillRect(297,206,270,164);g.fillStyle='#282f30';g.font='bold 96px sans-serif';g.textAlign='center';g.fillText('062',432,319);
 const img=g.getImageData(0,0,864,576),d=img.data;
 for(let i=d.length-4;i>=0;i-=4){const noise=Math.random()*90-45;for(let j=i;j<i+3;j++){
 if(idx===0)d[j]+=noise;
 if(idx===1&&i%3456>80){let sum=0;for(let k=0;k<20;k++)sum+=d[j-k*4];d[j]=sum/20}
 if(idx===3)d[j]*=3.5;if(idx===4)d[j]*=.18
 }}
 g.putImageData(img,0,0);chart($j('Practice'),stats(d).bins);
 $j('Tiny').getContext('2d').drawImage(c,0,0,144,96);$j('Big').getContext('2d').drawImage(c,288,213,288,150,0,0,288,150);
 $j('LessonText').textContent=lessons[idx];$j('Feedback').textContent='';$j('Answers').replaceChildren();
 const options=['Captar más luz sin perder nitidez','Acortar el tiempo','Seguir al corredor con el enfoque','Reducir la exposición','Aumentar exposición si hay margen'];
 for(const i of [idx,(idx+1)%5].sort((a,b)=>a-b))btn($j('Answers'),options[i],()=>{$j('Feedback').textContent=i===idx?'Correcto. '+tips[idx][1]:'Revisa otra vez. '+lessons[idx]})
}
$j('Case').onchange=lesson;
function mode(study){
 $j('Class').hidden=!study;$j('Real').hidden=study;dlg.scrollTop=0;
 $j('Check').classList.toggle('on',!study);$j('Study').classList.toggle('on',study);
 if(study)lesson();else if(!entries.length)library();else if(pic)detail()
}
function open(study,editor=false){dlg.showModal();if(editor&&active)library(active);mode(study)}
$j('Exit').onclick=()=>dlg.close();$j('Study').onclick=()=>mode(true);$j('Try').onclick=$j('Check').onclick=()=>mode(false);
btn(document.querySelector('.jpLearn'),'Aprender a revisar una foto',()=>open(true));
btn(document.querySelector('#library .panel .row'),'Revisar ruido y luz',()=>open(false));
btn(document.querySelector('#editor .bar'),'Revisar ruido y luz',()=>open(false,true));
// Bounded read of the TIFF directory inside JPEG APP1 or WebP EXIF.
async function exif(file){
 try{
 const v=new DataView(await file.slice(0,2097152).arrayBuffer()),b=i=>v.getUint8(i),str=(i,n)=>String.fromCharCode(...new Uint8Array(v.buffer,i,n));
 let p=0;
 if(v.getUint16(0)===65496){
 for(let i=2;i+10<v.byteLength&&b(i)===255;){const len=v.getUint16(i+2);if(len<2||b(i+1)===218)break;
 if(b(i+1)===225&&str(i+4,4)==='Exif'){p=i+10;break}i+=len+2}
 }else if(str(0,4)==='RIFF'){
 for(let i=12;i+8<v.byteLength;){if(str(i,4)==='EXIF'){p=i+8;if(str(p,4)==='Exif')p+=6;break}const n=v.getUint32(i+4,true);i+=8+n+(n&1)}
 }
 if(!p)return {};
 const le=str(p,2)==='II',u=i=>v.getUint16(i,le),l=i=>v.getUint32(i,le);
 if(u(p+2)!==42)return {};
 const out={};
 function dir(o,sub=false){
 const n=Math.min(u(o),512);
 for(let i=0;i<n;i++){const a=o+2+i*12,tag=u(a),type=u(a+2),count=l(a+4),val=l(a+8);
 if(tag===34665&&!sub){dir(p+val,true);continue}
 if(tag===272&&type===2)out.model=str(count>4?p+val:a+8,Math.min(count,90)).replaceAll('\0','');
 if(![33434,33437,34855,37386].includes(tag))continue;
 const num=type===5?l(p+val)/l(p+val+4):type===3?u(a+8):type===4?val:0;
 if(Number.isFinite(num)&&num>0)out[tag]=num
 }}
 dir(p+l(p+4));return out
 }catch{return {}}
}
let entries=[],pic,seq=0,x=.5,y=.5,drag=null;
function library(m){
 const all=media.filter(a=>a.type==='image'),list=m?all:all.filter(a=>chosen.has(a.id));
 fill(list.length?list:all,m)
}
function fill(list,m){
 entries=list;$j('Pick').replaceChildren(...list.map((a,i)=>new Option((i+1)+' · '+a.file.name,i)));
 if(m)$j('Pick').selectedIndex=list.indexOf(m);
 $j('NextPic').disabled=list.length<2;inspect()
}
$j('Lib').onclick=()=>library();$j('Open').onclick=()=>$j('Files').click();
$j('Files').onchange=e=>{if(e.target.files.length)fill(Array.from(e.target.files,file=>({file})));e.target.value=''};
$j('Pick').onchange=inspect;$j('NextPic').onclick=()=>{$j('Pick').selectedIndex=($j('Pick').selectedIndex+1)%entries.length;inspect()};
function noise(d,w,h){
 const vals=[];let contrast=0,n=0,total=0;
 const lum=i=>(d[i]+2*d[i+1]+d[i+2])*.25;
 for(let r=0;r<h-2;r+=3)for(let col=0;col<w-2;col+=3){
 const i=4*(r*w+col),j=i+8*w;if(d[i+3]<200)continue;
 const a=lum(i),b=lum(i+8),c=lum(j),e=lum(j+8);
 total+=a;vals.push(Math.abs(a-b-c+e)*.5);contrast+=Math.abs(a-e)+Math.abs(b-c);n++
 }
 if(!n)return null;vals.sort((a,b)=>a-b);return {avg:total/n,sigma:vals[n>>1]*1.483,texture:contrast/(2*n)}
}
function detail(){
 if(!pic)return;const c=$j('Detail'),w=pic.width,h=pic.height,s=Math.min(320,w,h,Math.max(1,c.parentElement.clientWidth));
 c.width=c.height=s;
 const g=c.getContext('2d',{willReadFrequently:true}),i=Math.max(0,Math.min(w-s,Math.round(x*w-s/2))),j=Math.max(0,Math.min(h-s,Math.round(y*h-s/2)));
 g.drawImage(pic,i,j,s,s,0,0,s,s);
 const a=noise(g.getImageData(0,0,s,s).data,s,s);
 $j('Area').textContent=a?'Variación fina en el recorte · '+a.sigma.toFixed(1)+' sobre 255. '+(a.texture>15?'Zona con mucho detalle. Prueba una superficie lisa.':'Compara con otra zona de tono uniforme.'):'Sin muestra suficiente.'
}
$j('Mini').onclick=e=>{const b=e.target.getBoundingClientRect();x=(e.clientX-b.left)/b.width;y=(e.clientY-b.top)/b.height;detail()};
$j('Detail').onpointerdown=e=>{drag=[e.clientX,e.clientY,x,y];e.target.setPointerCapture(e.pointerId)};
$j('Detail').onlostpointercapture=()=>drag=null;
$j('Detail').onpointermove=e=>{if(!drag||!pic)return;x=Math.min(1,Math.max(0,drag[2]+(drag[0]-e.clientX)/pic.width));y=Math.min(1,Math.max(0,drag[3]+(drag[1]-e.clientY)/pic.height));detail()};
function release(){seq++;pic?.close();pic=null;$j('Report').hidden=true}
dlg.onclose=()=>{release();entries=[];$j('Pick').replaceChildren()};
async function inspect(){
 release();const token=seq,m=entries[$j('Pick').selectedIndex],msg=$j('Working');
 if(!m){msg.textContent='Elige fotos o abre la selección de Mis fotos.';return}
 msg.textContent='Analizando…';
 try{
 const tags=await exif(m.file),im=await createImageBitmap(m.file);
 if(token!==seq){im.close();return}
 pic=im;x=y=.5;const w=im.width,h=im.height,c=$j('Mini'),ratio=Math.min(1,1000/Math.max(w,h));
 c.width=Math.max(1,Math.round(w*ratio));c.height=Math.max(1,Math.round(h*ratio));
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);
 const {bins,n}=stats(g.getImageData(0,0,c.width,c.height).data);chart($j('Hist'),bins);
 const pct=(a,b)=>100*bins.slice(a,b).reduce((s,v)=>s+v,0)/n;
 const dark=pct(0,6),light=pct(250,256);
 const sample=document.createElement('canvas'),size=Math.min(96,w,h);sample.width=sample.height=size;
 const ctx=sample.getContext('2d',{willReadFrequently:true}),patches=[];
 for(const a of [.1,.3,.5,.7,.9])for(const b of [.1,.3,.5,.7,.9]){
 ctx.clearRect(0,0,size,size);ctx.drawImage(im,-Math.round((w-size)*a),-Math.round((h-size)*b));
 const p=noise(ctx.getImageData(0,0,size,size).data,size,size);if(p)patches.push(p)
 }
 const estimate=arr=>{
 if(arr.length<3)return null;
 const smooth=arr.sort((a,b)=>a.texture-b.texture).slice(0,Math.max(3,Math.ceil(arr.length*.65))).sort((a,b)=>a.sigma-b.sigma);
 return smooth[Math.floor((smooth.length-1)/2)]
 };
 const shadows=estimate(patches.filter(p=>p.avg<90)),tones=estimate(patches.filter(p=>p.avg>=90&&p.avg<180)),sky=estimate(patches.filter(p=>p.avg>=180));
 const mid=[shadows,tones,sky].filter(Boolean).sort((a,b)=>b.sigma-a.sigma)[0],sigma=mid?.sigma;
 const time=tags[33434],iso=tags[34855],ap=tags[33437],mm=tags[37386];
 const meta=[tags.model,iso&&'ISO '+iso,time&&(time<.5?'1/'+Math.round(1/time):time)+' s',ap&&'f/'+ap,mm&&mm+' mm'].filter(Boolean);
 $j('Info').textContent=m.file.name+' · '+w+' × '+h+(m.rawPreview?' · JPEG incrustado':'')+' · '+(meta.length?meta.join(' · '):'El archivo no incluye datos de la cámara');
 $j('Values').replaceChildren();
 const row=(name,value)=>{const d=document.createElement('div'),b=document.createElement('b');d.className='metric';b.textContent=value;d.append(name,b);$j('Values').append(d)};
 row('Zonas casi negras',dark.toFixed(1)+' %');row('Zonas casi blancas',light.toFixed(1)+' %');
 for(const [label,p] of [['sombras',shadows],['medios tonos',tones],['luces',sky]])row('Grano · '+label,!p?'Pocas muestras':(p.sigma>=9?'Alto':p.sigma>=4?'Moderado':'Bajo')+' · '+p.sigma.toFixed(1)+'/255');
 row('Exposición',dark>2&&light>1?'Revisar ambos extremos':dark>2?'Revisar sombras':light>1?'Revisar luces':'Sin acumulación extrema');row('Enfoque y movimiento','Revisión visual 1:1');
 const advice=[];
 if(mid&&sigma>=4)advice.push('Examina una sombra uniforme y compara la reducción equilibrada con la intensa.');
 if(mid?.texture>16)advice.push('Mucha textura incluso en las muestras más lisas. El valor puede sobreestimar el ruido.');
 if(light>1)advice.push('Comprueba si las luces pierden textura en zonas importantes.');
 if(dark>2)advice.push('Revisa el rostro antes de levantar sombras.');
 if(time>1/500)advice.push('Si querías congelar la zancada y hay arrastre, ensaya 1/1000 s con luz suficiente.');
 if(iso>=1600)advice.push('ISO elevado. Revisa las sombras antes de corregir. El ISO por sí solo no determina el ruido.');
 $j('Advice').textContent=advice.join(' ')||'Comprueba el ojo, el dorsal y una sombra antes de decidir si hace falta editar.';
 $j('Tip').textContent='';msg.textContent='Foto '+($j('Pick').selectedIndex+1)+' de '+entries.length+' · Estimación de grano en zonas de menor textura entre 25 muestras.';
 $j('Report').hidden=false;detail()
 }catch{if(token===seq)msg.textContent='No se pudo leer la imagen. Prueba con el JPEG de cámara.'}
}
for(const [label,t] of tips)btn($j('Symptoms'),label,()=>$j('Tip').textContent=t);
$j('Edit').onclick=async()=>{
 const m=entries[$j('Pick').selectedIndex];if(!m)return;
 const f=m.file,key=(f.webkitRelativePath||f.name)+'|'+f.size+'|'+f.lastModified;
 if(!media.includes(m)&&!media.some(a=>a.key===key))await addFiles([f]);
 const target=media.includes(m)?m:media.find(a=>a.key===key);
 if(target){dlg.close();openMedia(target.id);$('jpNoise').open=true}
};
})();
