// Collections store file identifiers only. Originals must be reopened after reload.
const labels07={manual:'Mi selección',press:'Destacadas',race:'Por dorsal'};
const state07=getStore('collections07',{mode:'manual',manual:[],press:[],race:[]});
let scoped07=false;
const photos07=()=>media.filter(m=>m.type==='image');
const selected07=()=>photos07().filter(m=>chosen.has(m.id));
function persist07(){
 try{localStorage.setItem('estudio01_collections07',JSON.stringify(state07))}
 catch{toast('Sin espacio para guardar la selección')}
}
function switch07(mode,items){
 if(items)state07[mode]=items.map(m=>m.key);
 state07.mode=mode;
 const keys=new Set(state07[mode]);
 chosen=new Set(media.filter(m=>keys.has(m.key)).map(m=>m.id));
 scoped07=true;
 persist07();renderLibrary();renderProd06();
}
function manual07(){
 state07.mode='manual';state07.manual=media.filter(m=>chosen.has(m.id)).map(m=>m.key);
 persist07();counts07()
}
const importField07=addFiles;
addFiles=async function(files){
 await importField07(files);
 switch07(state07.mode);
 if($('editor').classList.contains('active'))renderEditor()
};
const toggleField07=toggleSelect,allField07=selectAll;
toggleSelect=function(id,x){toggleField07(id,x);manual07()};
selectAll=function(x){allField07(x);manual07()};
person06=function(bib){
 const group=photos07().filter(m=>meta06(m).bib.includes(bib));
 if(!group.length)return toast('Sin fotografías asociadas');
 switch07('manual',group);$('libFilter').value='selected';show('library')
};
pick06=function(){
 const group=photos07().filter(m=>meta06(m).rating>0).sort((a,b)=>score06(b)-score06(a)).slice(0,10);
 switch07('press',group);
 toast(group.length?group.length+' destacadas · revisa antes de compartir':'Primero pon una nota de 1 a 5 a tus fotos')
};
const coverageField07=cover06;
cover06=function(){coverageField07();switch07('race',selected07())};
function counts07(){
 const n=selected07().length;
 document.querySelectorAll('.count07').forEach(e=>e.textContent=labels07[state07.mode]+' · '+n+' de '+photos07().length+' fotos marcadas');
 document.querySelectorAll('[data-mode07]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode07===state07.mode));
 document.querySelectorAll('[onclick="exportBatch()"]').forEach(e=>{e.disabled=!n;e.textContent=n?'Descargar '+n+(n===1?' foto':' fotos')+' (ZIP)':'Sin fotos marcadas'})
}
const gridField07=renderLibrary;
renderLibrary=function(){gridField07();counts07()};
const prodField07=renderProd06;
renderProd06=function(){
 prodField07();counts07();
 const list=photos07();
 Array.from($('photos06').children).forEach((el,i)=>{
 const m=list[i],a=meta06(m),yes=chosen.has(m.id);
 el.classList.toggle('selected',yes);
 const filter=$('filter07').value;
 el.hidden=filter==='chosen'&&!yes||filter==='bib'&&!!a.bib.length||filter==='rating'&&!!a.rating;
 const button=document.createElement('button');
 button.textContent=yes?'✓ Quitar de la selección':'Seleccionar foto';
 button.onclick=()=>{toggleSelect(m.id,!yes);renderProd06()};
 el.append(button)
 });
 $('missing07').textContent=prod06.people.filter(p=>!list.some(m=>meta06(m).bib.includes(p.bib))).map(p=>p.bib+' · '+p.name).join(' / ')||'Sin pendientes en el listado cargado'
};
function reveal07(){
 const first=selected07()[0];if(!first)return toast('Selecciona fotos primero');
 scoped07=true;openMedia(first.id)
}
const editorField07=renderEditor;
renderEditor=function(){
 const list=photos07();
 if(active&&!chosen.has(active.id))scoped07=false;
 editorField07();counts07();
 Array.from($('strip').children).forEach((el,i)=>el.hidden=scoped07&&!chosen.has(list[i]?.id));
 $('scope07').textContent=scoped07?'Ver todas':'Ver solo las marcadas';
 $('step07').textContent=active?(scoped07?selected07():list).indexOf(active)+1+' / '+(scoped07?selected07():list).length:'';
};
function step07(delta){
 const list=scoped07?selected07():photos07();
 const next=list[list.indexOf(active)+delta];if(next)openMedia(next.id)
}
const zipField07=exportBatch;
exportBatch=async function(){
 const n=selected07().length;
 if(!n||exporting07||importBusy07||busy05||rankBusy06)return toast('Comprueba la selección y espera a que finalicen los procesos');
 if(confirm(labels07[state07.mode]+' · ¿Descargar '+n+' fotos en ZIP?'))await zipField07()
};
counts07();
