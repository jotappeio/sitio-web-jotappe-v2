(()=>{
const topics=[
['Sensor','¿Dónde queda registrada la luz?','El lente dirige la luz hacia el sensor, una superficie que la convierte en señales eléctricas. La cámara usa esas señales para construir la foto.','Mira el recorrido de la luz.',['Escena','Lente','Sensor'],['La luz rebota en el corredor y llega a tu cámara.','El lente reúne los rayos y los dirige hacia el interior.','Millones de puntos sensibles a la luz registran la imagen.'],'¿Qué parte recibe la luz para formar la foto?',['El sensor','La tarjeta SD'],0,'La tarjeta guarda el archivo una vez creada la foto.'],
['Exposición','¿Por qué salió tan oscura?','La exposición es la cantidad de luz que llega al sensor durante una toma. Si llega muy poca, cuesta ver las sombras. Con demasiada, el cielo puede quedar blanco y perder detalle.','Compara el cielo y el sendero.',['Poca luz','Intermedia','Mucha luz'],['Apenas se distinguen las zonas oscuras.','Aquí se ven tanto el cerro como la ciudad.','Las zonas claras empiezan a perder detalle.'],'¿Dónde buscarías señales de exceso de luz?',['En el cielo blanco sin detalle','En la posición del corredor'],0,'Una foto clara puede ser intencional. Fíjate en los detalles que quieres conservar.'],
['Velocidad de obturación','¿Cómo congelo una zancada?','El obturador funciona como una cortina. La velocidad indica cuánto tiempo recibe luz el sensor. Un segundo dividido en 1.000 partes da 1/1000 s. Es menos tiempo que 1/60 s.','Con la cámara quieta, observa al corredor.',['1/30 s','1/125 s','1/1000 s'],['Durante la toma avanza bastante y deja una estela.','Hay menos arrastre, aunque las piernas pueden salir movidas.','La zancada se ve más definida. Entra menos luz si mantienes el resto igual.'],'¿Qué probarías para congelar al corredor con buena luz?',['1/30 s','1/1000 s'],1,'En la Rebel T7 puedes usar Tv para elegir el tiempo. Comprueba el resultado ampliando la foto.'],
['Apertura y diafragma','¿Cómo separo al corredor del fondo?','El diafragma es una abertura ajustable dentro del lente. Un número f pequeño significa una abertura más grande. Entra más luz y, a igual distancia y encuadre, suele verse menos fondo nítido.','Imagina tu 50 mm enfocado en el corredor.',['f/1.8','f/4','f/11'],['Abertura grande. La ciudad se difumina y acertar el enfoque importa más.','El fondo se reconoce un poco más.','Abertura pequeña. Se distingue más la ciudad, pero entra menos luz.'],'¿Qué apertura probarías si quieres reconocer Santiago?',['f/1.8','f/11'],1,'En Av eliges la apertura. Vigila que el tiempo elegido por la cámara no sea demasiado largo para la acción.'],
['ISO','¿Qué hago si falta luz?','El ISO controla cómo la cámara convierte la señal captada en brillo. Subirlo aclara la foto sin hacer entrar más luz. Con poca luz puede hacerse visible el ruido, esos puntitos de color o brillo.','Mantén el mismo tiempo y apertura.',['ISO 100','ISO 400','ISO 1600'],['En esta sombra, la imagen queda oscura.','La escena se aclara. Sigue entrando la misma luz.','Se ve más clara y el ruido es más evidente en este ejemplo.'],'Si subes el ISO sin cambiar nada más, ¿entra más luz?',['Sí','No'],1,'Para captar más luz debes abrir el diafragma, alargar el tiempo o iluminar la escena.'],
['Enfoque y profundidad de campo','¿Por qué está nítida la ciudad y no el corredor?','Enfocar es elegir a qué distancia se verá el mayor detalle. La profundidad de campo es la zona delante y detrás de esa distancia que todavía parece nítida.','Elige dónde enfocar.',['Corredor','Ciudad'],['El corredor destaca frente a la ciudad desenfocada.','El fondo queda nítido y el corredor se ve borroso.'],'¿Qué corregirías si el fondo está perfecto y el rostro borroso incluso a 1/1000 s?',['El punto de enfoque','El ISO'],0,'Prueba enfocar al corredor. Si se acerca, el enfoque continuo AI Servo de tu T7 puede seguirlo.'],
['Distancia focal','¿Cuánto paisaje cabe en la foto?','Los milímetros del lente indican su distancia focal. Desde el mismo lugar, menos milímetros muestran más entorno. Con más milímetros ves una porción más pequeña y el corredor ocupa más espacio.','Gira el zoom del 18–55 mm sin moverte.',['18 mm','35 mm','55 mm'],['El paisaje tiene mucho protagonismo.','El deportista gana espacio.','Ves un encuadre cerrado sobre la acción.'],'¿Qué elegirías para incluir más cerro y ciudad?',['55 mm','18 mm'],1,'Prueba ambos extremos desde el mismo punto antes de decidir el encuadre.']
];
function draw(c,t,v){
 const g=c.getContext('2d'),w=c.width,h=c.height;
 g.clearRect(0,0,w,h);
 if(t===0){
 g.fillStyle='#142e30';g.fillRect(0,0,w,h);
 g.strokeStyle='#f3d284';g.lineWidth=3;
 for(let y of [60,140,220]){g.beginPath();g.moveTo(93,140);g.lineTo(320,y);g.lineTo(544,140);g.stroke()}
 g.fillStyle='#f3d284';g.beginPath();g.arc(80,140,22,0,7);g.fill();
 g.fillStyle='#8fced8';g.beginPath();g.ellipse(320,140,23,100,0,0,7);g.fill();
 g.fillStyle='#add6ae';g.fillRect(540,48,18,185);
 g.textAlign='center';g.font='bold 25px system-ui';
 ['Escena','Lente','Sensor'].forEach((s,i)=>{g.fillStyle=i===v?'#f3d284':'white';g.fillText(s,[80,320,550][i],278);if(i===v)g.strokeRect([22,260,490][i],22,118,218)});return
 }
 g.save();let z=t===6?[1,1.94,3.05][v]:1;g.translate(320,156);g.scale(z,z);g.translate(-320,-156);
 const rect=(x,y,a,b,color)=>{g.fillStyle=color;g.fillRect(x,y,a,b)};
 rect(-30,-30,700,360,'#aacfd9');
 g.filter='blur('+(t===3?[9,4,0][v]:t===5&&!v?8:0)+'px)';
 g.fillStyle='#6b8e92';g.beginPath();g.moveTo(-30,95);for(let i=0;i<13;i++)g.lineTo(i*60,45+Math.sin(i*14)*32+i*3);g.lineTo(700,245);g.lineTo(-30,245);g.fill();
 for(let i=0;i<48;i++){let y=100+Math.sin(i*24)*30;rect(i*14,y,13,125,i%3?'#d6cbb6':'#f8eee0');for(let k=y+5;k<198;k+=10)rect(i*14+3,k,7,4,'#748990')}
 g.filter='none';rect(-20,198,700,130,'#466854');g.fillStyle='#c69666';g.beginPath();g.moveTo(0,244);g.lineTo(640,190);g.lineTo(640,242);g.lineTo(0,320);g.fill();
 g.filter='blur('+(t===5&&v?7:0)+'px)';
 const n=t===2?[45,12,1][v]:1;
 for(let i=n-1;i>=0;i--){
 g.save();g.translate(-i,0);g.globalAlpha=i?1/n*2:n===1?1:.48;g.lineCap='round';g.lineJoin='round';
 function line(color,b,...p){g.strokeStyle=color;g.lineWidth=b;g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.stroke()}
 line('#172938',12,270,187,296,203,314,167,345,182,359,216);
 line('#ff592e',25,314,163,329,126);line('#172938',8,302,153,290,134,319,124);line('#6a3825',9,328,131,345,151,365,125);
 g.fillStyle='#6a3825';g.beginPath();g.arc(337,100,14,0,7);g.fill();line('#172938',8,325,91,356,93);g.restore()
 }
 g.restore();
 if(t===1||t===4){let im=g.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){let a=(Math.random()-.5)*(t===4?[5,20,68][v]:0);for(let j=0;j<3;j++)d[i+j]=d[i+j]*(t===4?[.28,.62,1.18]:[.38,1,1.86])[v]+a}
 g.putImageData(im,0,0)}
}
document.addEventListener('click',event=>{
 if(!event.target.closest('[data-basics]'))return;
 const dlg=document.getElementById('baseJP'),el=k=>dlg.querySelector('#jp'+k);
 const go=i=>{
 const [label,title,def,prompt,options,answers,q,choices,right,why]=topics[i];
 el('Index').value=i;el('Title').textContent=title;el('Def').textContent=def;el('Prompt').textContent=prompt;el('Q').textContent=q;el('Feedback').textContent='';
 el('Prev').disabled=!i;el('Next').textContent=i===topics.length-1?'Terminar guía':'Siguiente →';
 el('Prev').onclick=()=>go(i-1);el('Next').onclick=()=>i===topics.length-1?dlg.close():go(i+1);
 const group=(where,items,fn)=>{let box=el(where);box.replaceChildren();items.forEach((s,j)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>{for(let other of box.children)other.setAttribute('aria-pressed',String(b===other));fn(j)};box.append(b)})};
 group('Choices',options,j=>{draw(el('Canvas'),i,j);el('Canvas').setAttribute('aria-label',label+' · '+options[j]);el('Result').textContent=answers[j]});
 el('Choices').firstChild.click();
 group('Quiz',choices,j=>{el('Feedback').textContent=j===right?'¡Correcto! '+why:'Prueba otra vez. '+why});
 dlg.scrollTop=0;
 };
 el('Index').replaceChildren(...topics.map((a,i)=>new Option((i+1)+' / 7 · '+a[0],i)));
 el('Index').onchange=e=>go(+e.target.value);el('Close').onclick=()=>dlg.close();
 dlg.showModal();go(0)
})
})();
