// Supabase keeps the administrative viewer private. The demo RPC serves only reviewed files in No listado mode.
const BASE='https://tzapvtumjtempgczwdyz.supabase.co';
const KEY='sb_publishable_zW0ZD2IXnB_7CpSvckth-A_3Ey2k1l0';
const SLUG='navarino-trail-2027', PREFIX='/resultados/'+SLUG;
const COOKIE='jotappe_nt_preview';
const MIME={'index.html':'text/html','config.json':'application/json','route-profile.js':'application/javascript','route-profiles.json':'application/json','route-segment-data.json':'application/json','awards-core.js':'application/javascript','awards.css':'text/css','navarino-theme.css':'text/css','photos-demo.js':'application/javascript','simulation/data.json':'application/json','events/navarino-trail-2027/routes/navarino-trail-2021-25k.gpx':'application/gpx+xml','events/navarino-trail-2027/routes/circuito-dientes-de-navarino-50-k.gpx':'application/gpx+xml'};
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data: blob: https://www.navarinotrail.com https://*.tile.openstreetmap.org https://*.tile.opentopomap.org https://server.arcgisonline.com https://unpkg.com; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'";
function isJWT(t){return typeof t==='string'&&t.length<3800&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(t);}
function cookie(req){const c=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='));return c?c.slice(COOKIE.length+1):'';}
function setCookie(res,t,max){res.setHeader('Set-Cookie',COOKIE+'='+t+'; Path='+PREFIX+'; HttpOnly; Secure; SameSite=Strict; Max-Age='+max);}
function escape(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function rest(path,token){const headers={apikey:KEY};if(token)headers.Authorization='Bearer '+token;const r=await fetch(BASE+'/rest/v1/'+path,{headers,cache:'no-store',signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error('consulta no disponible');return r.json();}
async function admin(token){if(!isJWT(token))return false;try{const a=await rest('jotappe_admins?select=user_id&limit=1',token);if(a.length!==1)return false;const e=await rest('jotappe_events?slug=eq.'+SLUG+'&select=slug',token);return e.length===1;}catch{return false;}}
function landing(e){return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Resultados deportivos | JOTAPPE</title><link rel="stylesheet" href="/timing.css"><script src="/navarino-access.js" defer></script><main><header><a href="/resultados">JOTAPPE.COM · Resultados deportivos</a></header><h1>'+ (e?escape(e.title):'Evento no disponible')+'</h1><p id="navarino-access-status">'+(e?'24 de enero de 2027 · Puerto Williams · 25K y 50K. El seguimiento y los resultados oficiales aún no están disponibles.':'Este evento no se encuentra publicado o requiere acceso autorizado.')+'</p><p><a href="/ROAC1666">Acceso administrador</a></p><p><a href="/resultados">Volver a resultados</a></p></main></html>';}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',CSP);
 const file=typeof req.query.file==='string'?req.query.file:'index.html';
 if(file==='_session'){
   if(req.method==='DELETE'){setCookie(res,'',0);return res.status(204).end();}
   if(req.method!=='POST')return res.status(405).end();
   const token=String(req.headers.authorization||'').replace(/^Bearer /i,'');
   if(!await admin(token))return res.status(403).json({error:'Acceso no autorizado'});
   setCookie(res,token,3600);return res.status(204).end();
 }
 if(req.method!=='GET')return res.status(405).end();
 const token=cookie(req),isAdmin=await admin(token);
 const mime=MIME[file]||(/^demo-portraits\/(?:[1-9]|[1-9]\d|1[01]\d|120)\.svg$/.test(file)?'image/svg+xml':null);
 if(!mime)return res.status(404).end();
 try{
   let rows;
   if(isAdmin){
     rows=await rest('jotappe_tracking_preview_assets?event_slug=eq.'+SLUG+'&path=eq.'+encodeURIComponent(file)+'&select=content,mime',token);
   }else{
     rows=await rest('rpc/jotappe_navarino_demo_asset?asset_path='+encodeURIComponent(file));
     if(rows.length===0&&file==='index.html'){
       const events=await rest('jotappe_events_web?slug=eq.'+SLUG+'&select=title,visibility');
       const event=events.length===1&&events[0].visibility==='public'?events[0]:null;
       res.setHeader('Content-Type','text/html; charset=utf-8');
       return res.status(event?200:404).send(landing(event));
     }
   }
   if(rows.length!==1||rows[0].mime!==mime)return res.status(404).end();
   res.setHeader('Content-Type',mime+'; charset=utf-8');
   let content=rows[0].content;
   if(file==='index.html' && typeof content==='string' && /<\/head>/i.test(content)){
     content=content.replace(/<\/head>/i,'<style>@media screen{body{background-color:#132327!important;color:#f5f8f6}body table{background:rgba(15,30,34,.88)!important;color:#fff}body table th{background:#20363b!important;color:#fff!important}body table td{border-bottom:1px solid rgba(255,255,255,.25)!important}body table tr:nth-child(even){background:rgba(255,255,255,.045)}body table td a{color:#fff}body table td button{color:inherit}body table td:last-child{font-variant-numeric:tabular-nums}body :is(h1,h2,h3){letter-spacing:-.025em}}</style></head>');
   }
   return res.status(200).send(content);
 }catch{return res.status(503).send('Vista temporalmente no disponible.');}
};
