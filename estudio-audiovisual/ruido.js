(()=>{
'use strict';
const panel=document.createElement('details');
const css=document.createElement('style');css.textContent=`
#jpNoise{padding:8px 0;margin:8px 0;min-width:0}#jpNoise summary{font-size:16px}
#nrBadge{font-size:13px;color:var(--accent)}#jpNoise button,#jpNoise select{min-height:44px}
#nrZoom{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;font-size:13px}
#nrZoom canvas{display:block;max-width:100%;touch-action:none;cursor:move;margin:6px auto}
#nrSliders{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,195px),1fr));gap:12px}
#jpNoise button[hidden]{display:none!important}
`;document.head.append(css);
panel.id='jpNoise';panel.className='panel';
panel.innerHTML=`<summary>Reducción de ruido · <span id="nrBadge">Sin aplicar</span></summary>
<p>Elige la intensidad y luego indica qué fotos quieres corregir. Se mide el ruido de cada una por separado.</p>
<div class="row"><select id="nrLevel" aria-label="Intensidad automática"><option value=".75">Suave</option><option value="1" selected>Equilibrada</option><option value="1.55">Intensa</option><option value="2.2">Máxima</option></select><button id="nrOne" class="primary">Reducir en esta foto</button><button id="nrBatch">Reducir en las marcadas</button><button id="nrStop" hidden>Detener</button></div>
<p id="nrState" role="status"></p>
<div id="nrSliders"></div>
<div class="row"><button id="nrOff">Quitar reducción de esta foto</button><button id="nrUndo">Deshacer última corrección en grupo</button></div>
<p class="small">Lupa 1:1 · Toca la foto principal para elegir una zona. Arrastra en la lupa para recorrerla. La vista general es aproximada.</p>
<div id="nrZoom"><div>Sin reducción<canvas id="nrLeft"></canvas></div><div>Con reducción<canvas id="nrRight"></canvas></div></div>
<p class="small">Revisa ojos, pelo y números del dorsal. Si pierden textura, sube «Conservar detalle» o baja «Grano». En CR2 se procesa el JPEG incrustado.</p>`;
$('photoCanvas').parentElement.after(panel);
const params={nrY:'Grano claro y oscuro',nrC:'Manchas de color',nrD:'Conservar detalle'};
const clean=cleanEdit05;
cleanEdit05=function(e){const out=clean(e);for(const k in params)if(Number.isFinite(e?.[k]))out[k]=Math.max(0,Math.min(100,e[k]));return out};
const clamp=x=>Math.max(0,Math.min(100,Math.round(x)));
let focusX=.5,focusY=.5,photo,seq=0,stop=false,last=[],timer;
const state=t=>$('nrState').textContent=t;
const pause=()=>new Promise(r=>setTimeout(r,0));
// Estimate noise from robust high-frequency residuals in nine native-resolution patches.
function estimate(im){
 const c=document.createElement('canvas'),w=c.width=Math.min(112,im.naturalWidth),h=c.height=Math.min(112,im.naturalHeight);
 const g=c.getContext('2d',{willReadFrequently:true}),ys=[],cs=[];
 for(const x of [.15,.5,.85])for(const y of [.15,.5,.85]){
 g.clearRect(0,0,w,h);g.drawImage(im,-Math.round((im.naturalWidth-w)*x),-Math.round((im.naturalHeight-h)*y));
 const d=g.getImageData(0,0,w,h).data,A=[],B=[],s=w*4;
 for(let j=0;j<h-2;j+=3)for(let i=j*s;i<(j+1)*s-8;i+=12){
 const delta=k=>(d[k]-d[k+8]-d[k+2*s]+d[k+2*s+8])*.5;
 const r=delta(i),v=delta(i+1),b=delta(i+2);
 A.push(Math.abs((r+2*v+b)/4));B.push((Math.abs(r-v)+Math.abs(b-v))*.5)
 }
 const med=a=>(a.sort((p,q)=>p-q)[a.length>>1]||0)*1.483;
 ys.push(med(A));cs.push(med(B))
 }
 const pick=a=>a.sort((p,q)=>p-q)[3];
 return [pick(ys),pick(cs)]
}
// Undecimated multiscale shrinkage. Keep high-contrast coefficients, suppress small ones.
function shrink(a,w,h,strength,protect,chroma,tmp,low,sum){
 if(!strength)return;
 sum.fill(0);
 const threshold=strength*(chroma ? .62 : .43)*(1.3-protect*.006);
 for(const step of [1,2,4,8]){
 const range=threshold*(chroma?[1,.75,.52,.31]:[1,.5,.26,.12])[Math.log2(step)];
 const t=range*range;
 for(let y=0;y<h;y++){
 const row=y*w;
 for(let x=0;x<w;x++){
 const i=row+x;
 tmp[i]=(a[x>=step?i-step:i]+2*a[i]+a[x+step<w?i+step:i])*.25
 }}
 for(let y=0;y<h;y++){
 const up=y>=step?step*w:0,dn=y+step<h?step*w:0;
 for(let i=y*w,end=i+w;i<end;i++){
 const l=(tmp[i-up]+2*tmp[i]+tmp[i+dn])*.25,d=a[i]-l,u=d*d;
 const edge=chroma?0:Math.max(0,Math.min(1,(Math.abs(tmp[i-up]-tmp[i+dn])+Math.abs(tmp[i%w>=step?i-step:i]-tmp[i%w+step<w?i+step:i])-75)/70));low[i]=l;sum[i]+=d*(edge+(1-edge)*u*u/(u*u+t*t))
 }}
 a.set(low)
 }
 for(let i=0;i<a.length;i++)a[i]+=sum[i]
}
function filter(g,w,h,e,scale=1){
 const Y=(e.nrY||0)*scale,C=(e.nrC||0)*scale,D=e.nrD??50;
 if(!Y&&!C)return;
 const im=g.getImageData(0,0,w,h),d=im.data,n=w*h,plane=()=>new Float32Array(n);
 const a=plane(),b=plane(),c=plane(),tmp=plane(),low=plane(),sum=plane();
 for(let i=0,j=0;i<n;i++,j+=4){
 const r=d[j],v=d[j+1],blue=d[j+2];a[i]=(r+2*v+blue)*.25;b[i]=r-v;c[i]=blue-v
 }
 shrink(a,w,h,Y,D,false,tmp,low,sum);shrink(b,w,h,C,D,true,tmp,low,sum);shrink(c,w,h,C,D,true,tmp,low,sum);
 for(let i=0,j=0;i<n;i++,j+=4){const v=a[i]-(b[i]+c[i])*.25;d[j]=v+b[i];d[j+1]=v;d[j+2]=v+c[i]}
 g.putImageData(im,0,0)
}
function paint(im,c,e,x,y,w,h,scale,filtered){
 c.width=w;c.height=h;
 const g=c.getContext('2d',{willReadFrequently:true}),r=e.rotation||0;
 const W=Math.max(1,Math.round(im.naturalWidth*scale)),H=Math.max(1,Math.round(im.naturalHeight*scale));
 g.save();g.translate((r%180?H:W)/2-x,(r%180?W:H)/2-y);g.rotate(r*Math.PI/180);g.drawImage(im,-W/2,-H/2,W,H);g.restore();
 if(filtered)filter(g,w,h,e,Math.sqrt(scale));applyPixels(g,w,h,e)
}
const originalDraw=drawPhoto;
drawPhoto=async function(m,canvas,max=1200,original=false){
 const e={...m.edit};
 if(original||(!e.nrY&&!e.nrC))return originalDraw(m,canvas,max,original);
 const im=await getImage(m),rot=e.rotation%180,s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
 const w=canvas.width=Math.max(1,Math.round((rot?im.naturalHeight:im.naturalWidth)*s)),h=canvas.height=Math.max(1,Math.round((rot?im.naturalWidth:im.naturalHeight)*s));
 const g=canvas.getContext('2d'),tile=document.createElement('canvas'),token=renderToken;
 // Overlap by the filter and edge detection radius to avoid seams.
 for(let y=0;y<h;y+=512)for(let x=0;x<w;x+=768){
 if(canvas===$('photoCanvas')&&token!==renderToken)return;
 const l=Math.min(x,32),t=Math.min(y,32),bw=Math.min(768,w-x),bh=Math.min(512,h-y);
 paint(im,tile,e,x-l,y-t,Math.min(w-x,bw+32)+l,Math.min(h-y,bh+32)+t,s,true);
 g.drawImage(tile,l,t,bw,bh,x,y,bw,bh);
 if(w*h>1600000)await pause()
 }
 tile.width=1
};
async function zoom(override){
 const m=active,id=++seq;if(!panel.open||!m)return;
 try{
 const im=await getImage(m);if(id!==seq||active!==m)return;
 const e=override||m.edit,rot=e.rotation%180,w=rot?im.naturalHeight:im.naturalWidth,h=rot?im.naturalWidth:im.naturalHeight;
 const size=Math.max(1,Math.min(w,h,Math.floor($('nrZoom').clientWidth/2)-6,350));
 const x=Math.max(0,Math.min(w-size,Math.round(focusX*w-size/2))),y=Math.max(0,Math.min(h-size,Math.round(focusY*h-size/2)));
 const left=Math.min(x,32),top=Math.min(y,32),tile=document.createElement('canvas');
 for(const k of ['nrLeft','nrRight']){
 const c=$(k);c.width=c.height=size;
 paint(im,tile,e,x-left,y-top,Math.min(w-x,size+32)+left,Math.min(h-y,size+32)+top,1,k==='nrRight');
 c.getContext('2d').drawImage(tile,-left,-top)
 }
 }catch(err){state(err.message)}
}
function refresh(){
 if(photo!==active){photo=active;focusX=focusY=.5;state('')}
 const e=active?.edit||{};
 for(const k in params){$(k).value=e[k]??(k==='nrD'?50:0);$(k+'Out').textContent=$(k).value}
 $('nrBadge').textContent=e.nrY||e.nrC?'Grano '+(e.nrY||0)+' · Color '+(e.nrC||0):'Sin aplicar';
 $('nrUndo').disabled=!last.length;
 $('nrBatch').textContent='Reducir en las marcadas ('+selected07().length+')';
 clearTimeout(timer);timer=setTimeout(zoom,60)
}
const redraw=drawEditor;drawEditor=function(){refresh();return redraw()};
function set(m,p){
 m.history.push({...m.edit});if(m.history.length>50)m.history.shift();
 Object.assign(m.edit,p);m.reviewed=false
}
function finish(){before=false;save05();renderEditor();renderLibrary()}
for(const [k,name] of Object.entries(params)){
 const el=document.createElement('div');el.className='control';el.innerHTML='<label for="'+k+'">'+name+' <output id="'+k+'Out"></output></label><input type="range" min="0" max="100" id="'+k+'">';
 $('nrSliders').append(el);
 $(k).oninput=()=>{if(active){$(k+'Out').textContent=$(k).value;zoom({...active.edit,[k]:+$(k).value})}};
 $(k).onchange=()=>{if(!active)return;set(active,{[k]:+$(k).value});finish()}
}
$('nrOff').onclick=()=>{if(active){set(active,{nrY:0,nrC:0});finish()}};
panel.ontoggle=refresh;
$('photoCanvas').addEventListener('click',ev=>{
 if(!panel.open||!active)return;
 const b=ev.currentTarget.getBoundingClientRect();focusX=(ev.clientX-b.left)/b.width;focusY=(ev.clientY-b.top)/b.height;
 if(before){for(let i=0;i<active.edit.rotation/90;i++) [focusX,focusY]=[1-focusY,focusX]}
 zoom()
});
let drag;
for(const c of [$('nrLeft'),$('nrRight')]){
 c.onpointerdown=ev=>{if(!active?.img)return;drag=[ev.clientX,ev.clientY,focusX,focusY];c.setPointerCapture(ev.pointerId)};
 c.onlostpointercapture=()=>drag=null;
 c.onpointermove=ev=>{if(!drag||!active?.img)return;const im=active.img,r=active.edit.rotation%180;
 focusX=Math.max(0,Math.min(1,drag[2]+(drag[0]-ev.clientX)/(r?im.height:im.width)));
 focusY=Math.max(0,Math.min(1,drag[3]+(drag[1]-ev.clientY)/(r?im.width:im.height)));zoom()}
}
async function run(batch){
 if(busy05||exporting07||importBusy07)return toast('Espera a que termine el proceso actual');
 const list=batch?selected07():active?[active]:[],level=+$('nrLevel').value;
 if(!list.length)return state('Elige una foto o selecciona un lote en Biblioteca.');
 if(batch&&!confirm('¿Recalcular la reducción de ruido de '+list.length+' fotos? Se conservan los demás ajustes.'))return;
 busy05=true;stop=false;$('nrStop').hidden=false;
 if(batch)last=[];
 let ok=0,fail=0;
 try{
 for(const m of list){
 if(stop)break;
 state('Midiendo '+(ok+fail+1)+' de '+list.length);await pause();
 try{
 const [y,c]=estimate(await getImage(m));
 const p={nrY:clamp(Math.max(0,y-1)*4*level),nrC:clamp(Math.max(0,c-.5)*5*level),nrD:55};
 if(batch)last.push([m,{nrY:m.edit.nrY||0,nrC:m.edit.nrC||0,nrD:m.edit.nrD??50}]);
 set(m,p);ok++
 }catch{fail++}
 if((ok+fail)%10===0)save05()
 }
 }finally{busy05=false;$('nrStop').hidden=true;finish();state((stop?'Detenido · ':'')+ok+' de '+list.length+' analizadas'+(fail?' · '+fail+' con error':''))}
}
$('nrOne').onclick=()=>run(false);$('nrBatch').onclick=()=>run(true);$('nrStop').onclick=()=>stop=true;
$('nrUndo').onclick=()=>{if(busy05||!last.length||!confirm('¿Recuperar los niveles de ruido anteriores del último lote?'))return;for(const [m,p] of last)if(media.includes(m))set(m,p);last=[];finish();state('Reducción del lote deshecha')};
const clear=clearLibrary;clearLibrary=function(){clear();if(!media.length){last=[];photo=null;for(const k of ['nrLeft','nrRight'])$(k).width=1;refresh()}};
refresh()
})();
