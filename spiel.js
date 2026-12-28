'use strict';
// Deliverance, Vollversion. Welt: 639 x 295 Spielpunkte, je 4 Bildpunkte gross. Menues rechnen in 1704 x 786, gezeigt wird in 2556 x 1179 (iPhone 15).
const VERSION='3.3',HUB=235,NACH=.5,LEER=.1;   // Auftrieb nach Treffer in der Luft, Dauer, Strafzeit nach Hieb ins Leere
const BW=1704,BH=786,W=639,H=295,PX=150,G0=258,KS=1.5,WS=8/3,BV=.75,EB=[33,103,173],BPS=318,M_JE=36,Z='a/';
const CV=document.getElementById('c'),X=CV.getContext('2d'),SV=document.createElement('canvas');SV.width=W;SV.height=H;const S=SV.getContext('2d');
CV.width=BW*KS;CV.height=BH*KS;X.imageSmoothingEnabled=false;S.imageSmoothingEnabled=false;
const TV=document.createElement('canvas');TV.width=320;TV.height=230;const TX=TV.getContext('2d');TX.imageSmoothingEnabled=false;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,gl=v=>{v=cl(v,0,1);return v*v*(3-2*v)},rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),wahl=a=>a[Math.random()*a.length|0],sin=Math.sin,cos=Math.cos,PI=Math.PI;
// ---------------------------------------------------------------- Inhalte (Texte, Preise, Werte kommen aus inhalt.json)
let IN,FIG=[],WAF=[],WELT=[],TIER=[],LIED=[],GEH=[],WD;
const ZAU=[{id:'blut',n:'Blutopfer',t:'Kostet 1 Herz. Jeder Hieb schießt Blut auf alle drei Ebenen.',s:'Es fließt, also gehört es dir.',dau:8.2,cd:50,p:0},{id:'haende',n:'Die Zuständigen',t:'Halten drei Treffer für dich aus.',s:'Drei sind zuständig. Danach ist niemand mehr zuständig.',dau:18,cd:40,p:0},{id:'glocke',n:'Glockenschlag',t:'Zerstört dreimal alle Geschosse.',s:'',dau:3.5,cd:35,p:1200},{id:'hebung',n:'Die Hebung',t:'Zwei weitere hohe Sprünge in der Luft, auch über Löchern.',s:'Du wirst weiter oben gebraucht.',dau:6,cd:25,p:1500},{id:'anruf',n:'Der Anruf',t:'Zieht Gegner der Mitte und oben weg.',s:'Es ist für sie.',dau:5,cd:35,p:2000},{id:'tauben',n:'Taubengericht',t:'30 Tauben treffen Gegner auf allen Ebenen.',s:'Raben waren aus. Es wurden Tauben geschickt.',dau:5.6,cd:40,p:2500},{id:'orgel',n:'Totenorgel',t:'Orgelpfeifen stoßen sechsmal aus dem Boden, treffen Boden und Mitte.',s:'',dau:5.4,cd:45,p:2800},{id:'gardero',n:'Die Garderobe',t:'Jeder besiegte Gegner gibt doppelte Münzen.',s:'Sie dürfen abgeben, was sie nicht mehr brauchen.',dau:11,cd:45,p:3000},{id:'uhr',n:'Totenstunde',t:'Gegner und Geschosse laufen nur mit 30 % Tempo.',s:'Bitte warten.',dau:4.5,cd:55,p:3500},{id:'gedeck',n:'Das Gedeck',t:'Fängt Geschosse und wirft sie auf Gegner zurück.',s:'Es wird gegessen, was geworfen wird.',dau:7,cd:45,p:4000},{id:'tinte',n:'Tintenfluch',t:'Die nächsten 28 Hiebe schießen je einen Raben auf deiner Ebene.',s:'Das ist ein Rabe. Es gibt mehrere Möglichkeiten.',dau:26,cd:45,p:4500},{id:'echo',n:'Du, aus dem Gedächtnis',t:'Wiederholt 40 Sekunden lang, was du zuletzt getan hast.',s:'Das hast du vorhin gemacht. Es wurde aufgehoben.',dau:40,cd:90,p:5000},
 {id:'gefesselt',n:'Die Gefesselten',t:'Gefesselte Riesenarme aus hundert Händen greifen neunmal zu.',s:'Gabe der Höheren',dau:5.2,cd:90,p:-1,gabe:1,auf:'Alle zehn geheimen Bosse besiegen'},{id:'falten',n:'Die Faltung',t:'Die Welt vor dir wird viermal wie Papier gefaltet.',s:'Gabe der Höheren',dau:4.4,cd:80,p:-1,gabe:1,auf:'Irem schaffen'},{id:'wort',n:'Das geschwärzte Wort',t:'Gegner werden der Reihe nach geschwärzt und fehlen dann.',s:'Gabe der Höheren',dau:4.6,cd:85,p:-1,gabe:1,auf:'1.000 Treffer mit Zaubern'},{id:'rad',n:'Das Rad, das dich ansieht',t:'Ein Rad aus Augen rollt über alle Ebenen hin und zurück.',s:'Gabe der Höheren',dau:4.8,cd:85,p:-1,gabe:1,auf:'Sphären der Räder schaffen'},{id:'leben',n:'Deine ungelebten Leben',t:'Sechs andere Figuren laufen mit dir und schlagen zu.',s:'Gabe der Höheren',dau:5.4,cd:90,p:-1,gabe:1,auf:'30 Figuren freischalten'},{id:'meer',n:'Das Meer über dir',t:'Der Himmel wird Meer. Fangarme fegen über alle Ebenen.',s:'Gabe der Höheren',dau:5.2,cd:90,p:-1,gabe:1,auf:'Neu Jerusalem schaffen'}];
const IKO={gardero:'Die Garderobe'};
// ---------------------------------------------------------------- Speichern
const KEY='deliverance-1',ALT='deliverance-test-1';
const NEU={v:2,m:0,tok:0,fig:0,skin:{},waf:0,zau:0,tier:-1,frei:{f:[0,36,37],s:{},w:[0,1],z:[0,1],t:[],l:[0]},stufe:{},best:{m:0,k:0,b:0,hm:0},mus:.6,ger:.8,wack:1,links:0,stumm:0,bonus:0,intro:0,laeufe:0,lauf:null,lied:-1,
 st:{m:0,tote:0,t0:0,t1:0,t2:0,boss:0,urn:0,loch:0,mz:0,zau:0,doppelt:0,tode:0,brief:0,sieg:0,tage:0,sauber:0},b:{},g:{},erf:[],busse:{a:[0,1,2],n:3,f:0,z:{}},plane:0,welt:0,frueh:0,siegf:[],geh:{},pech:0,red:0,tag:'',neu:[]};
let SP=JSON.parse(JSON.stringify(NEU)),speicherOk=true;
function laden(){try{const q=localStorage.getItem(KEY);if(q)uebernimm(JSON.parse(q));else{const a=localStorage.getItem(ALT);if(a){const o=JSON.parse(a);SP.m=o.m||0;SP.intro=o.intro||0;SP.best.m=o.best&&o.best.m||0;SP.best.k=o.best&&o.best.k||0;for(const k of['mus','ger','wack','links','stumm'])if(k in o)SP[k]=o[k];SP.frueh=1;const f=o.frei||{};if((f.f||[]).includes(3))SP.frei.f.push(43);if((f.f||[]).includes(4))SP.frei.f.push(54);const w={2:5,3:6};for(const i of f.w||[])if(w[i])SP.frei.w.push(w[i]);for(const i of f.z||[]){const n={2:5,3:2,4:11}[i];if(n!==undefined)SP.frei.z.push(n)}}}}catch(e){speicherOk=false}}
function uebernimm(q){const n=JSON.parse(JSON.stringify(NEU)),f=(a,b)=>{for(const k in b)if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))f(a[k],b[k]);else a[k]=b[k]};f(n,q);SP=n}
function sichern(){try{localStorage.setItem(KEY,JSON.stringify(SP));speicherOk=true}catch(e){speicherOk=false}}
const skinVon=(f=SP.fig)=>SP.skin[f]??FIG[f].s[0][0],hatF=i=>SP.frei.f.includes(i),hatS=(i,k)=>{const q=FIG[i].s.find(x=>x[0]===k);return !!q&&(k===FIG[i].s[0][0]||!!SP.frei.s[i+'_'+k]||(q[2]===0&&!skinSperre(i,k)))};
// ---------------------------------------------------------------- Bilder
// Beim ersten Start werden die Pakete einmal ausgepackt und auf dem Handy abgelegt. Danach kommt jede Datei einzeln von dort
let LAGER=null;const FEHLT=new Set();
async function hol(n){if(LAGER){const r=await LAGER.match('a/'+n);if(r)return r.blob()}const r=await fetch(Z+n);if(!r.ok)throw n;return r.blob()}
async function auspacken(p,fort){const r=await fetch(p.n+'?v='+p.v,{cache:'no-store'});if(!r.ok)throw p.n;const b=await r.arrayBuffer(),k=new DataView(b).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k)));let i=0;for(const [f,t,o,l] of I){await LAGER.put('a/'+f,new Response(new Blob([new Uint8Array(b,4+k+o,l)],{type:t}),{headers:{'content-type':t}}));if(++i%12===0)fort(i/I.length)}await LAGER.put('fertig/'+p.n,new Response(p.v))}
async function offenePakete(){const o=[];for(const p of window.PAKETE){const r=await LAGER.match('fertig/'+p.n);if(!r||await r.text()!==p.v)o.push(p)}return o}
const BI={};let D={},U,HA,WV;
function bild(n){return BI[n]||(BI[n]=hol(n+'.webp').then(b=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(b);i.onload=()=>{BI[n]=i;URL.revokeObjectURL(u);ok(i)};i.onerror=()=>{delete BI[n];URL.revokeObjectURL(u);no(n)};i.src=u})).catch(e=>{delete BI[n];throw e}))}
const da=n=>{const i=BI[n];return i&&!(i instanceof Promise)?i:null},gern=n=>{const i=BI[n];if(!i)bild(n).catch(()=>{});return da(n)};
const js=n=>hol(n+'.json').then(b=>b.text()).then(JSON.parse);
const FJ={},FR_=[];
// Figur mit Waffe: Koerper laden, Waffe hineinsetzen, die letzten vier Paare bleiben im Speicher
const paar=(f,k,w)=>`${f}_${k}_${w}`,WI={};
async function wpixel(w){const v=WV[WAF[w].n];if(WI[w])return WI[w];const i=await bild('wa'+v.i);return WI[w]=pixel(i)}
async function figur(f=SP.fig,w=SP.waf,k=skinVon(f)){const n=paar(f,k,w);if(FJ[n]){if(FJ[n] instanceof Promise)await FJ[n];return n}
  FJ[n]=(async()=>{const ich_=f===55&&k===0||f===56,q=ich_?'k_54_0':f===0&&k===0?gesBlatt():`k_${f}_${k}`,[J0,b]=await Promise.all([js(q),hol(q+'.webp').then(b=>new Promise((o,e)=>{const i=new Image(),u=URL.createObjectURL(b);i.onload=()=>{URL.revokeObjectURL(u);o(i)};i.onerror=e;i.src=u}))]),bl=WAF[w].n==='Hundert Hände'||WAF[w].hand,V1=WV[WAF[w].n],[J,EB_]=ich_?await duellFigur(J0,'r_'+(bl?'tief':HALTE[V1.h]||'tief'),f):[J0,null],fa=(SP.wan||{})[w],V0=WV[WAF[w].n],WP0=bl?null:await wpixel(w),V=fa===undefined?V0:Object.assign({},V0,{pal:V0.pal.map(p=>wfarbe(p,fa))}),WP=fa===undefined||!WP0?WP0:umfarbe(WP0,fa),E=setzeZusammen(J,EB_?EB_:f===0&&k===0&&gesAn()?gesFarbe(pixel(b)):pixel(b),bl?null:V,WP);E.reich=WAF[w].hand?44:Math.round(.5*V.r*J.sc+.5*[40,56,72,96,122][WAF[w].s[2]-1]);BI['F'+n]=E.bild;delete E.bild;FJ[n]=E;FR_.push(n);while(FR_.length>4){const a=FR_.shift();if(a!==n&&!(R&&R.FN===a)){delete FJ[a];const c=BI['F'+a];if(c)c.width=c.height=0;delete BI['F'+a]}else FR_.push(a)}})();
  try{await FJ[n]}catch(e){delete FJ[n];throw e}return n}
function spr(c,img,q,x,y,fl){if(!img||!q)return;x=Math.round(x-q[4]);y=Math.round(y-q[5]);if(fl){c.save();c.translate(x+q[4]*2|0,0);c.scale(-1,1);c.drawImage(img,q[0],q[1],q[2],q[3],0,y,q[2],q[3]);c.restore()}else c.drawImage(img,q[0],q[1],q[2],q[3],x,y,q[2],q[3])}
const teil=(n,a,i)=>{const d=D[n],e=d&&d.a[a];if(!e)return null;return d.t[e[0]+((i|0)%e[1]+e[1])%e[1]]};
function dreh(img,q,x,y,w,g=1){if(!q||!img)return;S.save();S.translate(Math.round(x),Math.round(y));S.rotate(w);S.scale(g,g);S.drawImage(img,q[0],q[1],q[2],q[3],-Math.round(q[4]),-Math.round(q[5]),q[2],q[3]);S.restore()}
// Geschoss einer Welt oder eines geheimen Bosses
function gsch(n,i){for(const b of R.GB||[]){const q=teil(b,n,i);if(q)return [da(b),q]}return [null,null]}
// ---------------------------------------------------------------- Ton
let AC=null,gM,gG,quelle=null,liedN='';const TO={};
function tonAn(){if(AC){if(AC.state!=='running')AC.resume().catch(()=>{});if(liedN&&!quelle&&!(TO[liedN+'.mp3'] instanceof Promise)){const l=liedN;liedN='';musik(l)}return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{AC=new A();gM=AC.createGain();gG=AC.createGain();gM.connect(AC.destination);gG.connect(AC.destination);laut();AC.resume().catch(()=>{});for(const n of GER)puffer('g_'+n+'.wav');if(liedN){const l=liedN;liedN='';musik(l)}}catch(e){AC=null}}
const GER='hieb0 hieb1 hieb2 treffer bosstreffer muenze sprung doppel landung schmerz urne glocke siegel pauke taube blut knopf kerze hebel walze gewinn tod warnung schild'.split(' ');
function laut(){try{if(navigator.audioSession)navigator.audioSession.type=SP.stumm?'playback':'ambient'}catch(e){}if(AC){gM.gain.value=SP.mus*.9;gG.gain.value=SP.ger*.8}}
function puffer(n){return TO[n]||(TO[n]=hol(n).then(b=>b.arrayBuffer()).then(b=>new Promise((o,e)=>AC.decodeAudioData(b,o,e))).then(b=>TO[n]=b).catch(()=>{delete TO[n]}))}
function ton(n,v=1,r=1){if(!AC||!SP.ger)return;const b=TO['g_'+n+'.wav'];if(!(b instanceof AudioBuffer))return;const q=AC.createBufferSource(),g=AC.createGain();q.buffer=b;q.playbackRate.value=r;g.gain.value=v;q.connect(g);g.connect(gG);q.start()}
function musik(n){if(liedN===n)return;liedN=n;if(!AC)return;const alt=quelle;quelle=null;if(alt){alt.g.gain.setTargetAtTime(0,AC.currentTime,.25);setTimeout(()=>{try{alt.q.stop()}catch(e){}},1200)}if(!n)return;Promise.resolve(puffer(n+'.mp3')).then(b=>{if(liedN!==n||!(b instanceof AudioBuffer))return;const q=AC.createBufferSource(),g=AC.createGain();q.buffer=b;q.loop=true;g.gain.value=0;g.gain.setTargetAtTime(1,AC.currentTime,.3);q.connect(g);g.connect(gM);q.start();quelle={q,g}})}
// ---------------------------------------------------------------- Schrift und Tafeln
const ZE_={ß:'ß'},rein=t=>String(t).replace(/ ?%/g,' Prozent').replace(/[„“”]/g,'').replace(/·/g,'-').replace(/[^\x00-\x7fäöüÄÖÜß‹›]/g,c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'')||c);
function text(t,x,y,g=34,{f='#fff4d0',lo='#e0a860',a='left',o=Math.max(3,g*.1),al=1}={}){t=rein(t);X.save();X.globalAlpha=al;X.font=g+'px Deliverance, serif';X.textAlign=a;X.textBaseline='alphabetic';X.lineJoin='round';X.lineWidth=o*2;X.strokeStyle='#140a1c';X.strokeText(t,x,y+2);const v=X.createLinearGradient(0,y-g*.75,0,y);v.addColorStop(0,f);v.addColorStop(.55,f);v.addColorStop(1,lo);X.fillStyle=v;X.fillText(t,x,y);X.restore()}
const breit=(t,g)=>{X.font=g+'px Deliverance, serif';return X.measureText(rein(t)).width};
function zeilen(t,g,b){const L=[];let z='';for(const w of t.split(' ')){const n=z?z+' '+w:w;if(breit(n,g)>b&&z){L.push(z);z=w}else z=n}L.push(z);return L}
function tafel(x,y,w,h,{f='#241c52',r='#f0b83c',i='#38b0a8',al=.93,e=1}={}){x|=0;y|=0;w|=0;h|=0;X.save();X.globalAlpha=al;const v=X.createLinearGradient(0,y,0,y+h);v.addColorStop(0,heller(f,1.18));v.addColorStop(1,heller(f,.78));X.fillStyle=v;X.fillRect(x,y,w,h);X.globalAlpha=1;X.lineWidth=3;for(const [k,c] of [[1.5,'#160c22'],[4.5,r],[7.5,heller(r,.62)],[10.5,'#160c22']]){X.strokeStyle=c;X.strokeRect(x+k,y+k,w-2*k,h-2*k)}if(e&&w>120&&h>70)for(const sx of[0,1])for(const sy of[0,1])[30,21,12].forEach((l,k)=>{X.fillStyle=k%2?r:i;X.fillRect(sx?x+w-12-l:x+12,sy?y+h-18-k*6:y+12+k*6,l,6)});X.restore()}
const heller=(c,k)=>{const n=parseInt(c.slice(1),16);return `rgb(${cl((n>>16)*k,0,255)|0},${cl((n>>8&255)*k,0,255)|0},${cl((n&255)*k,0,255)|0})`};
let KN=[];     // sichtbare Knoepfe: x,y,w,h,Funktion
function knopf(t,x,y,w,h,fn,{f='#d8443c',g=34,aus=0}={}){tafel(x-w/2,y-h/2,w,h,{f:aus?'#3a3458':f,r:aus?'#8a7ab8':'#ffd860',al:1,e:0});text(t,x,y+g*.34,g,{a:'center',f:aus?'#b0a8c8':'#fff4d0',lo:aus?'#8a80a8':'#ffd890'});if(fn)KN.push([x-w/2,y-h/2,w,h,fn])}
function ui(n,x,y,g=3,a=.5,b=.5,al=1,sil){const i=da('u_'+n);if(!i)return;const w=i.width*g,h=i.height*g;X.save();X.globalAlpha=al;if(sil)X.filter='brightness(.25)';X.drawImage(i,x-w*a|0,y-h*b|0,w,h);X.restore()}
function ding(n,x,y,g=3,i=0,buch='dinge'){const q=D[buch].a?teil(buch,n,i):0,m=da(buch);if(q&&m)X.drawImage(m,q[0],q[1],q[2],q[3],x-q[2]*g/2|0,y-q[3]*g/2|0,q[2]*g,q[3]*g)}
function dunkel(a=.55){X.fillStyle=`rgba(10,5,20,${a})`;X.fillRect(0,0,BW,BH)}
const zahl=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'.'),zeit=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
// ---------------------------------------------------------------- Zustand
let ST='lade',T=0,ZT=0,lade=0,R=null,fehl='',tab=0,meld='',meldT=0;
function geh(s){ST=s;ZT=0;KN=[]}
function sage(t){meld=t;meldT=2.4}
// ---------------------------------------------------------------- Figur und Waffe zusammensetzen
// Koerper und vorderer Arm liegen ohne Waffe vor. Hier kommt die Waffe Bild fuer Bild in die Hand, danach der dunkle Rand
const HALTE={tief:'tief',hoch:'tief',schulter:'schulter',lanze:'lanze',aufrecht:'aufrecht',bogen:'aufrecht',schleif:'schleif',peitsche:'schleif',umgekehrt:'umgekehrt',scheide:'umgekehrt',schwebt:'aufrecht',ruecken:'schulter'};
function pixel(i,b,h){const c=document.createElement('canvas');c.width=b||i.width;c.height=h||i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height);c.width=c.height=0;return d}
const farbe=(v,P)=>{let b=0,e=1e9;for(let i=0;i<P.length;i++){const p=P[i],d=(p[0]-v[0])**2+(p[1]-v[1])**2+(p[2]-v[2])**2;if(d<e){e=d;b=i}}return P[b]};
// J: Bogen-Daten, K: Bogen-Pixel, V: Waffe (Daten), WP: Waffenpixel oder null (blosse Haende)
function setzeZusammen(J,K,V,WP,nur){
  const n=J.n,A={},L=[],hl='r_'+(V?HALTE[V.h]||'tief':'tief');A.lauf=[0,0];
  for(const k in J.a){if(k[1]==='_'&&k!==hl)continue;const nm=k===hl?'lauf':k;if(nur&&!nur.includes(nm))continue;A[nm]=[L.length,J.a[k][1]];for(let i=0;i<J.a[k][1];i++)L.push(J.a[k][0]+i)}
  const F=[],s0=V?V.s*J.sc/.8:1,gy0=V?390-V.g*.8:0;let fl=0;
  for(const i of L){const u=J.t[i],o=J.t[n+i],w=J.w[i],m=w[4],a=w[2]*Math.PI/180,c=cos(a),s=sin(a),kl=Math.max(.05,w[3]);
    let x0=-u[4],y0=-u[5],x1=x0+u[2],y1=y0+u[3];const mit=(a,b,c,d)=>{x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,d)};if(o[2]>1)mit(-o[4],-o[5],-o[4]+o[2],-o[5]+o[3]);
    let wx0=0,wy0=0,wx1=0,wy1=0;const gx=m?-w[0]:w[0],gy=-w[1];
    if(WP){wx0=wy0=1e9;wx1=wy1=-1e9;for(const [px,py] of [[V.x,V.y],[V.x+WP.width,V.y],[V.x,V.y+WP.height],[V.x+WP.width,V.y+WP.height]]){const p=(px-115)*s0,q=(py-gy0)*s0*kl,X_=gx+c*p-s*q,Y_=gy+s*p+c*q;wx0=Math.min(wx0,X_);wx1=Math.max(wx1,X_);wy0=Math.min(wy0,Y_);wy1=Math.max(wy1,Y_)}wx0=Math.floor(wx0)-1;wy0=Math.floor(wy0)-1;wx1=Math.ceil(wx1)+1;wy1=Math.ceil(wy1)+1;if(m)mit(-wx1,wy0,-wx0,wy1);else mit(wx0,wy0,wx1,wy1)}
    x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;x1=Math.ceil(x1)+1;y1=Math.ceil(y1)+1;const b=x1-x0,h=y1-y0,Q=new Uint8ClampedArray(b*h*4);
    const lege=q=>{for(let y=0;y<q[3];y++)for(let x=0;x<q[2];x++){const p=((q[1]+y)*K.width+q[0]+x)*4;if(K.data[p+3]<128)continue;const z=((y-q[5]-y0)*b+x-q[4]-x0)*4;Q[z]=K.data[p];Q[z+1]=K.data[p+1];Q[z+2]=K.data[p+2];Q[z+3]=255}};
    lege(u);
    if(WP){const si=1/s0,sk=1/(s0*kl),D=WP.data,ww=WP.width,wh=WP.height;for(let y=wy0;y<wy1;y++)for(let x=wx0;x<wx1;x++){let r=0,g=0,bl=0,z=0;for(let k=0;k<9;k++){const dx=x+(k%3+.5)/3-gx,dy=y+((k/3|0)+.5)/3-gy,sx=Math.floor((c*dx+s*dy)*si+115.5-V.x),sy=Math.floor((-s*dx+c*dy)*sk+gy0+.5-V.y);if(sx<0||sy<0||sx>=ww||sy>=wh)continue;const p=(sy*ww+sx)*4;if(D[p+3]>127){r+=D[p];g+=D[p+1];bl+=D[p+2];z++}}
      if(z<4)continue;const xx=m?-x-1:x,kx=(sin(x*12.9+y*78.2)*43758.5),j=1+(kx-Math.floor(kx)-.5)*.34,f=farbe([r/z*j,g/z*j,bl/z*j],V.pal),q=((y-y0)*b+xx-x0)*4;if(xx<x0||xx>=x1||y<y0||y>=y1)continue;Q[q]=f[0];Q[q+1]=f[1];Q[q+2]=f[2];Q[q+3]=255}}
    if(o[2]>1)lege(o);
    const R_=new Uint8ClampedArray(Q);for(let y=0;y<h;y++)for(let x=0;x<b;x++){const z=(y*b+x)*4;if(Q[z+3])continue;let r=0,g=0,bl=0,k=0;for(const [a,e] of [[1,0],[-1,0],[0,1],[0,-1]]){const X_=x+a,Y_=y+e;if(X_<0||Y_<0||X_>=b||Y_>=h)continue;const p=(Y_*b+X_)*4;if(Q[p+3]){r+=Q[p];g+=Q[p+1];bl+=Q[p+2];k++}}if(k){R_[z]=r/k*.17+6;R_[z+1]=g/k*.15+6;R_[z+2]=bl/k*.23+14;R_[z+3]=255}}
    F.push([R_,b,h,-x0,-y0]);fl+=(b+1)*(h+1)}
  // Bogen packen, hoechstens 2040 breit
  const I=F.map((_,i)=>i).sort((a,b)=>F[b][2]-F[a][2]),B=Math.min(2040,Math.max(Math.ceil(Math.sqrt(fl)*1.12),...F.map(f=>f[1]+2))),t=[];let x=0,y=0,h=0;for(const i of I){const f=F[i];if(x+f[1]+1>B){x=0;y+=h+1;h=0}t[i]=[x,y,f[1],f[2],f[3],f[4]];x+=f[1]+1;h=Math.max(h,f[2])}
  const c=document.createElement('canvas');c.width=B;c.height=y+h+1;const g=c.getContext('2d');F.forEach((f,i)=>g.putImageData(new ImageData(f[0],f[1],f[2]),t[i][0],t[i][1]));
  return {t,a:A,kz:J.kz?L.map(i=>J.kz[i]):null,cyl:J.cyl,nm:5,st:J.st,reich:V?Math.round(V.r*J.sc*10)/10:34,bild:c}}
// ================================================================ LAUF
const WR=()=>WELT[R.w],teile_=w=>WELT[w].m*M_JE/2048*(R&&R.auf?.55:1);
function neuerLauf(ab){
  const l=ab||{};R={mod:l.mod||'sp',auf:l.auf||0,aufN:l.aufN||0,kreis:l.kreis||0,w:l.w||0,D:0,L:[],PK:[],start:0,bis:900,E:[],P:[],V:[],PT:[],HF:[],MZ:[],PG:[],GR:[],SP_:[],y:0,vy:0,rel:0,jt:9,jp:0,hy0:0,serie:0,serT:-9,wirb:0,wirA:0,wirN:0,rt:0,jb:0,ja:'sprung',BR:[],halt:0,sw:0,spr:0,dopp:0,herz:3,max:3,halb:0,muenz:l.muenz||0,ks:l.ks||[0,0,0],toete:l.toete||0,zt:l.zt||0,met:l.met||0,kombo:0,kt:0,hk:l.hk||0,brief:l.brief||0,bosse:l.bosse||0,kerze:l.kerze||0,inv:0,an:null,at:-9,ai:-1,puf:0,phase:0,luftT:0,wack:0,stop:0,boss:null,zu:-99,zakt:null,zb:0,rec:[],ende:0,urn:l.urn||0,tief:0,blitz:0,titelT:3.2,bonus:SP.bonus,schritt:0,lehr:0,fig:SP.fig,waf:SP.waf,tz:0,kz:0,gel:l.gel||[],tok:l.tok||0,neu_:[],bm:l.bm||[],rv:l.rv||0,gold:0,goldM:0,oT:0,sauber:1,welten0:l.welten0??(l.w||0)};
  if(R.bonus&&!ab){SP.bonus=0}
  R.zw=ZAU[SP.zau];R.FN=paar(SP.fig,skinVon(),SP.waf);R.F=FJ[R.FN];R.N=R.F;R.WA=WAF[SP.waf];R.reich=R.F.reich;R.lehr=SP.intro?0:1;kraefte(l);if(l.herz!==undefined)R.herz=Math.min(R.max,l.herz);R.GB=['q'+R.w,'ql'+R.w].filter(n=>D[n]).concat(GXB);abschnitt();SP.lauf=null;sichern();musik(LW_(R.w));geh('lauf')}
const LW_=(w,b)=>{const l=SP.lied>=0?SP.lied+1:WELT[w].l;return (b?'mb':'ml')+l};
async function starte(ab){geh('warte');ST_vor='';try{await figur();if(SP.tier>=0)await bild('t_'+D.tiere[TIER[SP.tier].n].i);await weltLaden(ab?ab.w||0:0);if(ZAU[SP.zau].gabe||ZAU[SP.zau].id==='orgel')await bild('sz_'+ZAU[SP.zau].id);neuerLauf(ab)}catch(e){console.warn(e);sage(nachT?'Das lädt noch im Hintergrund. Gleich noch einmal.':'Laden hat nicht geklappt. Bitte noch einmal.');geh('home')}}
const WGEL={};
async function weltLaden(w){if(WGEL[w])return;const J=await js('welt'+w);D['w'+w]=J.welt;for(const k in J)if(k!=='welt'&&k!=='gn')D[k]=J[k];await Promise.all(weltBilder(w));WGEL[w]=1;for(const v in WGEL)if(+v!==w&&(!R||+v!==R.w)){delete WGEL[v];for(const n in BI)if(new RegExp('^(w|g|b|q|ql)'+v+'(_|$)').test(n))delete BI[n];delete BO[v]}}
function weltBilder(w){const q=D['w'+w],L=q.l.map(q=>bild(q[0].slice(0,-5)));for(const p of q.p)L.push(bild(p[0].slice(0,-5)));for(const j of[0,1,2])L.push(bild(`g${w}_${j}`));for(const b of[0,1])if(D[`b${w}_${b}`])L.push(bild(`b${w}_${b}`));for(const n of['q'+w,'ql'+w])if(D[n])L.push(bild(n));return L}
const anteil=()=>(R.D-R.start)/2048;
// ---------------------------------------------------------------- Streckenbauer
// Jede Strecke entsteht neu. st = Stufe: Welt 1 hat 0, jede weitere Welt 1 mehr, Higher Planes beginnen bei 9. Im Lauf einer Welt steigt sie um fast 1
const vWelt=()=>WR().v*(1+.05*Math.min(1,anteil()/teile_(R.w)))*(1+.04*R.kreis)*(hatG('eile')?1.05:1),tempo=()=>BPS*vWelt(),stufe=()=>(R.st??(WR().st+3*R.kreis+(hatG('sturm')?1.2:0)))+.9*Math.min(1,anteil()/teile_(R.w));
function loecherBauen(x0,L,s){const P=[],dicht=Math.min(3.2,.95+.2*s);let x=x0+rnd(260,900);
  let weit=s>=10.2&&rnd()<.5?1:0;while(x<x0+L-330){let b=Math.round(rnd()<.3?rnd(82,104):rnd(98,118+3.4*Math.min(s,11)));if(weit&&x>x0+500&&x<x0+L-700){weit=0;b=Math.round(rnd(318,345))}P.push([Math.round(x),b]);x+=b+(rnd()<Math.min(.26,.02+.02*s)?rnd(Math.max(190,300-9*s),430):rnd(720,Math.max(1000,3500/dicht)))}return P}
// Uebungslaeufer: rennt, springt und schlaegt nach Lust und Laune. Wo sein Hieb trifft, steht spaeter ein Gegner
function uebung(P,x0,T,v,s){const dt=1/60,H=[],Y=[];let y=0,vy=0,jt=9,jp=0,h=0,sw=0,spr=0,lh=-1,gap=.4,pend=-1,takt='',rest=0;const dich=1-.018*Math.min(s,10);
  const neuTakt=()=>{if(rest--<=0){const z=rnd();takt=z<.4+.03*s?'salve':z<.84?'normal':'pause';rest=takt==='salve'?2+rnd(5)|0:takt==='pause'?0:1+rnd(3)|0}gap=(takt==='salve'?rnd(.4,.46):takt==='normal'?rnd(.43,.62):rnd(.7,1.15))*(takt==='salve'?1:dich)},
   luft=(y,vy)=>{let u=0;while(y>0&&u<2){vy-=(vy>0?1700:2200)*dt;y+=vy*dt;u+=dt}return u};
  for(let f=0;f<T*60;f++){const t=f*dt,X=x0+v*t;let n=null,in_=0;for(const p of P){if(p[0]+p[1]>X-4){n=p;break}}if(n&&X>n[0]+5&&X<n[0]+n[1]-5)in_=1;
    if(pend>=0&&t>=pend){if(y>0){vy=Math.max(HUB,vy*.55);sw=NACH;jp=0}pend=-1}
    if(y<=0&&vy<=0){spr=0;if(in_)return null;const d=n?n[0]-X:1e9;
      if(d>=0&&d<8+spring){const luftz=(n[1]+d+36)/v;h=Math.max(.02,(luftz-.48)/1.08)+rnd(.0,.16);vy=715;jt=0;jp=1;spr=1;spring=rnd(6,46)}
      else if(d>300&&t>.35&&t<T-1.4&&rnd()<.045+.03*(takt==='salve')){h=rnd(.02,.44);vy=715;jt=0;jp=1;spr=1}}
    else if(vy<0&&spr===1&&sw<=0){const XL=X+v*luft(y,vy);let im=0;for(const p of P)if(XL>p[0]-6&&XL<p[0]+p[1]+14)im=1;if(im&&(y<56||rnd()<.04)||!im&&y>30&&rnd()<.03){vy=560;jt=0;jp=2;h=rnd(.02,.2);spr=2}}
    if(t>.35&&t<T-.3&&t-lh>gap&&(vy<=0||jt>=h||rnd()<.1)){let q=-1;for(let j=0;j<3;j++)if(Math.abs(EB[j]-y-33)<25)q=j;
      if(q>=0){let ok=1;const Xh=X+.1*v;if(q===0){if(y>14)ok=0;for(const p of P)if(Xh+112>p[0]&&Xh-12<p[0]+p[1])ok=0}if(ok){H.push([Xh,q]);lh=t;pend=t+.1;neuTakt()}}}
    if(y>0||vy>0){sw-=dt;const g=sw>0&&vy<=HUB?1150:vy<=0?2000+200*Math.min(1,-vy/200):kurve(jp,jt,h,vy);vy=Math.max(vy-g*dt,-900);y+=vy*dt;jt+=dt;if(y<=0){y=0;vy=0}if(y>180&&vy>0)vy*=.86;if(y>186){y=186;vy=Math.min(vy,0)}}
    Y.push(y)}
  if(y>0)return null;const z=[0,0,0];for(const q of H)z[q[1]]++;return {H,Y,z}}
let spring=20;
function abschnitt(){        // haengt den naechsten Abschnitt an, jedes Mal anders lang
  const x0=R.bis,ende=R.start+teile_(R.w)*2048,L=Math.min(rnd(1250,2700),ende-x0);
  if(L<700||R.gold>0||(R.lehr&&x0-R.start<3300)){R.bis=x0+Math.max(700,L);return}
  const s=stufe(),v=tempo(),T=L/v,soll=Math.min(2.5,2.05+.07*s)*T;let P=[],K=[];
  for(let a=0;a<8&&K.length<4;a++){P=loecherBauen(x0,L,s);if(a>4)P=P.filter((q,i)=>i%2);K=[];for(let k=0;k<44;k++){const e=uebung(P,x0,T,v,s);if(e)K.push(e)}}
  if(!K.length){R.bis=x0+L;return}
  for(const e of K){const n=e.H.length;e.w=-Math.abs(n-soll)*1.1+Math.min(...e.z)*1.4-(Math.max(...e.z)-n/3)*.35+rnd(2.2)}K.sort((a,b)=>b.w-a.w);
  const e=K[0];let H=e.H;for(const p of P)H=falle(H,p,x0,v,s,P);
  // Lockvoegel: fliegen dort, wo man gerade nicht ist. Man muss sie nicht treffen, sie verleiten aber zum Springen
  const y=X=>e.Y[cl((X-x0)/v*60|0,0,e.Y.length-1)]||0;let lock=Math.round(rnd(.5,1.2)*(1.6+.6*s)*T/6.4);for(let k=0;k<120&&lock>0;k++){const X=x0+rnd(260,L-120),l=1+(rnd(2)|0);if([-.2,-.1,0,.1,.2].every(d=>Math.abs(EB[l]-y(X+d*v)-33)>54)&&H.every(q=>Math.abs(q[0]-X)>(q[1]===l?.3:.07)*v)){H.push([X,l]);lock--}}
  // Paare: zwei Gegner uebereinander, die ein Hieb genau zwischen zwei Hoehen beide trifft
  for(const q of [...H])if(rnd()<.16+.03*s){const h=y(q[0]),l=q[1]===0?1:q[1]===2?1:EB[1]<h+33?2:0;if(l&&Math.abs(EB[l]-h-33)<42&&Math.abs(EB[q[1]]-h-33)<42)H.push([q[0]+rnd(-6,6),l])}
  R.lang_=L;H=gefahren(P,H,x0,v);for(const p of P)R.L.push(p);for(const [d,l] of H)if(s>.25||rnd()>.2)R.E.push({l,d,ph:rnd(9),z:0});
  let u=L/2048*.62*(R.tn==='Hugin'?1.6:1);while(u>0){if(rnd()<u)for(let k=0;k<14;k++){const x=x0+rnd(200,L-60);if(P.every(p=>x<p[0]-150||x>p[0]+p[1]+80)&&H.every(q=>q[1]||Math.abs(q[0]-x)>125)&&R.V.every(q=>Math.abs(q.d-x)>200)){R.V.push({d:x,a:'urne'});break}}u--}
  let bal=L/2048*(1.05+.03*Math.min(s,10))*(R.tn==='Hugin'?1.4:1);while(bal>0){if(rnd()<bal)for(let k=0;k<40;k++){const x=x0+rnd(220,L-80),l=1+(rnd(2)|0);if(Math.abs(EB[l]-y(x)-33)<30&&H.every(q=>Math.abs(q[0]-x)>(q[1]===l?120:46))&&R.V.every(q=>Math.abs(q.d-x)>170)&&R.PK.every(q=>Math.abs(q.d-x)>240)){R.V.push({d:x,a:'urne',l,ph:rnd(9),f:rnd(4)|0});break}}bal--}
  R.bis=x0+L}
// Fallen vor Loechern, jedes Mal anders: Trefferketten, die zu frueh enden, knapp hinueber tragen oder zwischen den Hoehen springen, und Waechter am Rand
function falle(H,[x,b],x0,v,s,P){if(rnd()>Math.min(.75,.4+.045*s)||(s<.2))return H;const z=rnd();
  if(z<.2){const X=x+b+rnd(52,110);return P.some(p=>X+112>p[0]&&X<p[0])||H.some(q=>Math.abs(q[0]-X)<.4*v)?H:H.concat([[X,0]])}   // Waechter genau dort, wo man landet
  const l0=rnd()<.6?1:2,zick=rnd()<.35,traegt=rnd()<.28,n=(traegt?5:3)+(rnd(4)|0);let l=l0,e=traegt?x+b-rnd(30,80):x+b*rnd(.35,.7)-(l===1?195:228)*v/BPS,L=[];
  for(let k=0;k<n&&e>x0+220;k++){L.push([e,l]);e-=v*rnd(.4,k%3===2?.5:.44);if(zick&&rnd()<.45)l=3-l}
  if(L.length<3)return H;const a=L[L.length-1][0];return H.filter(q=>q[0]<a-.42*v||q[0]>x+b+.4*v).concat(L)}
const loch=d=>{for(const p of R.L)if(d>p[0]+7&&d<p[0]+p[1]-7)return p;return null};
// Boden: geschlossener Streifen, aus dem die Loecher mit zackigem Rand geschnitten werden
const BO={};
function bodenBild(w){if(BO[w])return BO[w];const q=D['w'+w],l=q.l.find(z=>z[1]===1),i=da(l[0].slice(0,-5));if(!i||q.p.some(p=>!da(p[0].slice(0,-5))))return null;const c=document.createElement('canvas');c.width=2048;c.height=67;const x=c.getContext('2d');x.drawImage(i,0,l[2]-326);for(const p of q.p)x.drawImage(da(p[0].slice(0,-5)),p[1],p[2]-326);return BO[w]=c}
function boden(w,cam){const c=bodenBild(w);if(!c)return;const zug=(a,e,y,h)=>{a=Math.round(a);e=Math.round(e);while(a<e){const s=((a%2048)+2048)%2048,n=Math.min(e-a,2048-s);X.drawImage(c,s,y,n,h,(a-cam)*2,(326+y)*2,n*2,h*2);a+=n}};cam=Math.round(cam);
  let a=cam;const P=R.L.filter(p=>p[0]<cam+870&&p[0]+p[1]>cam-20),z=(p,k)=>((p[0]*7+k*13)%11+((p[0]+k*5)%4))*.55|0;
  // Jedes Loch ist ein Abhang: Die Erde wird zur Kante hin rissig, haengt ueber, darunter faellt der Fels in Stufen ab. Vor und hinter der Kante stehen Reste eines Zauns
  for(const p of P){const e=p[0]+p[1],o=(p[0]*3|0),mi=(p[0]+e)/2,tf=Math.min(1,p[1]/240),g=X.createLinearGradient(0,690,0,786);g.addColorStop(0,'rgba(10,7,14,.30)');g.addColorStop(.45,'rgba(6,4,10,.80)');g.addColorStop(1,'rgba(2,1,4,1)');X.fillStyle=g;X.fillRect((p[0]-6-cam)*2,686,(p[1]+12)*2,100);
    zug(a,p[0]-10,0,67);
    for(let k=0;k<14;k++){const y=k?15+(k-1)*4:0,h=k?Math.min(4,67-y):15;if(h<=0)break;const u=k/13,st=(k/3|0),ein=k?Math.round(-3+st*4.4+u*7+((o+k*7)%4)):-4+((o>>2)%3),aus=k?Math.round(-3+st*4.4+u*7+((o+k*5+3)%4)):-4+((o>>3)%3),l=Math.min(p[0]+Math.min(ein,p[1]*.3),mi),r=Math.max(e-Math.min(aus,p[1]*.3),mi);
      zug(p[0]-10,l,y,h);zug(r,e+10,y,h);
      if(k){const d=.16+.62*u;X.fillStyle=`rgba(6,3,8,${d})`;for(const [z,b] of[[-9,6],[-3,0]]){X.globalAlpha=.55;X.fillRect((p[0]+z-cam)*2,(326+y)*2,Math.max(0,l-p[0]-z)*2,h*2);X.fillRect((r-cam)*2,(326+y)*2,Math.max(0,e-z-r)*2,h*2)}X.globalAlpha=1;
        if(k%3===1){X.fillStyle=`rgba(255,246,230,${.30*(1-u)})`;X.fillRect((l-5-cam)*2,(326+y)*2,10,2);X.fillRect((r-cam)*2,(326+y)*2,10,2)}X.fillStyle='rgba(6,3,8,.85)';X.fillRect((l-1-cam)*2,(326+y)*2,2,h*2);X.fillRect((r-cam)*2,(326+y)*2,2,h*2)}}
    a=e+10;abhang(p,cam,o)}
  zug(a,Math.max(a,cam+854),0,67)}
// Kantenzeichen: umgeknickte Zaunpfaehle, gerissenes Seil, Risse im Boden, Steine, die in die Tiefe fallen
function abhang(p,cam,o){const e=p[0]+p[1],Y=688,q=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round((x-cam)*2),Math.round(y),w,h)},pfahl=(x,h,n,d)=>{const W_=i=>i>h-5?5:i>h-9?8:11;for(let i=0;i<h+2;i+=2){const v=n*(i/h)**1.4;q(x+v-1,Y-i,W_(i)+4,3,'#0c080c')}for(let i=0;i<h;i+=2){const v=n*(i/h)**1.4,w=W_(i);q(x+v,Y-i,w,2,(i+o)%16<2?'#4a382a':'#7a6048');q(x+v,Y-i,3,2,'#a88a68');q(x+v+(w-3)/2,Y-i,3,2,'#4c3a2c')}q(x-3,Y-2,20,6,'#0c080c');q(x-2,Y-3,16,4,'#5a4a3c');return [x+n*d**1.4+3,Y-h*d]};
  const kl=p[1]<96,A=pfahl(p[0]-27,54,7,.8),B=pfahl(p[0]-62,46,-3,.8),C=pfahl(e+20,50,-7,.8);
  const seil=(a,b,t)=>{const n=16;for(let i=0;i<=n;i++){const u=i/n;q(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+t*4*u*(1-u),5,4,i%2?'#2a2018':'#8a7050')}};seil(B,A,9);const w=3*sin(T*1.8+o);seil(A,[p[0]+5+w*.5,Y+34],16);if(!kl)seil(C,[e-6+w*.4,Y+22],12);
  for(const [x,d] of[[p[0]-3,-1],[e+3,1]])for(let r=0;r<3;r++){let X0=x+d*r*9,y=Y+4;for(let k=0;k<4+(o+r)%3;k++){q(X0,y,3,5,'rgba(8,4,8,.8)');X0+=d*(((o>>r)+k)%3-.4)*1.6;y+=5}}
  for(let k=0;k<3;k++){const u=(T*(.55+.12*k)+((o*13+k*37)%100)/100)%1;if(u<.75){const L=k%2,x=L?e-5-4*u*6:p[0]+4+5*u*6,z=6-k%2*2;q(x,Y+10+150*u*u,z+2,z+2,'#0c080c');q(x+.5,Y+10+150*u*u,z,z,'#7a6c60')}}}
function blut(x,y,n=26,c){for(let i=0;i<n;i++){const a=rnd(6.28),v=rnd(30,230);R.PT.push({x,y:y+rnd(-10,10),vx:cos(a)*v+60,vy:sin(a)*v-60,l:rnd(.3,.75),c:c||wahl(['#4a0a12','#7c1018','#ac1a22','#d23a34'])})}}
function wackel(s){if(SP.wack)R.wack=Math.max(R.wack,s)}
function kombo(k=1){R.kombo+=k;R.kt=ktVoll();R.hk=Math.max(R.hk,R.kombo);if(R.kombo%10===0)geld(PX+30,G0-R.y-40,0,1);komboKraft()}
// Muenzen und Ablassbriefe zaehlen sofort, was danach zur Figur fliegt, ist nur Anzeige
// Kupfer 1, Silber 10, Gold 100. Der Wert zaehlt sofort, die fliegenden Muenzen sind nur Schmuck
const WERT=[1,10,100];
function geld(x,y,k,si=0,g=0){[k,si,g].forEach((n,a)=>{if(!n)return;const f=geldMal();n=Math.floor(n*f)+(rnd()<n*f%1?1:0);R.ks[a]+=n;R.muenz+=n*WERT[a];if(R.gold>0)R.goldM+=n*WERT[a];for(let i=0;i<Math.min(n,3);i++)funkel(x,y,a)});R.mt=.15;ton('muenze',g?.8:si?.5:.25,g?.8:si?1:1.2)}
const funkel=(x,y,a)=>R.MZ.push({x,y,vx:rnd(20,110),vy:rnd(-190,-100),t:rnd(.14,.24),p:rnd(8),a});
const gegnerGeld=(x,y)=>rnd()<.12?geld(x,y,0,1):geld(x,y,1);
function urneGeld(x,y){const z=rnd();z<.09?geld(x,y,0,0,1):z<.35?geld(x,y,0,2):geld(x,y,0,1)}
function brief(x){R.brief++;SP.st.brief++;ton('gewinn',.5,1.3);funkel(x,G0-24,3)}
// Muenzbilder: das Weltgeld in Kupfer, Silber und Gold eingefaerbt
const MB={};
function metall(w,a,i){const k=w+'_'+a+'_'+i;if(MB[k])return MB[k];const m=da('geld');if(!m)return null;const q=teil('geld','muenze'+w,i),c=document.createElement('canvas');c.width=q[2];c.height=q[3];const x=c.getContext('2d'),f=['#b8562c','#a8b4c8','#ffb400'][a],z=()=>x.drawImage(m,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);z();x.globalCompositeOperation='color';x.fillStyle=f;x.fillRect(0,0,q[2],q[3]);if(a){x.globalCompositeOperation='soft-light';x.globalAlpha=a===1?.75:.6;x.fillStyle='#ffffff';x.fillRect(0,0,q[2],q[3]);x.globalAlpha=1}x.globalCompositeOperation='destination-in';z();return MB[k]=c}
function muenze(c,a,x,y,g=1,i=0){const m=metall(R?R.w:0,a,((i|0)%8+8)%8);if(m)c.drawImage(m,Math.round(x-m.width*g/2),Math.round(y-m.height*g/2),m.width*g,m.height*g)}
const ex=e=>e.x!==undefined?e.x:PX+30+(e.d-R.D)/BPS*(e.l?445:275);
function toete(e,sch=0,hieb){if(e.z)return;e.z=1;const x=ex(e),y=G0-EB[e.l],n=`g${R.w}_${e.l}`,q=D[n].t[(T*15+e.ph*3|0)%12];broesel(n,q,x,e.l?y:G0,sch);blut(x,y,14);R.gold>0?geld(x,y,0,rnd()<.8?1:0,rnd()<.12?1:0):gegnerGeld(x,y);R.toete++;R.kz++;R.kette=(R.kette||0)+1;R.ketteM=Math.max(R.ketteM||0,R.kette);if(R.zakt&&R.zakt.id==='gardero')R.zakt.S++;gesehen(e.l,1);if(!hieb&&R.zakt)SP.st.zau++;kombo(killZahl(hieb));ton('treffer',.8,rnd(.92,1.1));wackel(.5);if(hieb){R.hat=1;R.serie=R.zt-R.serT<.62?R.serie+1:1;R.serT=R.zt;if(R.serie>=3&&!R.wirb)wirbelStart();R.stop=.028;R.hebT=(R.hebT||0);trefferKraft(e);if(R.y>3){R.vy=Math.max(HUB*R.hub,R.vy*.55);R.sw=NACH;R.rel=1;R.jp=0}}}
// Gegner zerfaellt in Stuecke: erst dort, wo der Hieb traf, dann laeuft der Zerfall durch den ganzen Koerper
function broesel(n,q,x,y,sch=0,dauer=.26){const g=Math.max(5,Math.ceil(Math.sqrt(q[2]*q[3]/150))),Z=[],x0=Math.round(x-q[4]),y0=Math.round(y-q[5]),my=rnd(.3,.6)*q[3];for(let b=0;b<q[3];b+=g)for(let a=0;a<q[2];a+=g){const e=Math.hypot(a,(b-my)*1.2)/Math.hypot(q[2],q[3]);Z.push({sx:q[0]+a,sy:q[1]+b,w:Math.min(g,q[2]-a),h:Math.min(g,q[3]-b),x:x0+a,y:y0+b,t:-e*dauer-rnd(.05),vx:rnd(-20,95)*(1.2-e)+sch,vy:rnd(-150,10)*(1.15-e),l:rnd(.55,1.05)})}R.BR.push({n,Z,t:0,x0,y0,w:q[2],h:q[3],my})}
function broeselSchritt(dt){for(const b of R.BR){b.t+=dt;for(const z of b.Z){z.t+=dt;if(z.t<0){z.x-=60*dt;continue}z.x+=(z.vx-90)*dt;z.y+=z.vy*dt;z.vy+=760*dt;if(z.y>G0-3){z.y=G0-3;z.vy*=-.28;z.vx=z.vx*.4-110}}b.Z=b.Z.filter(z=>z.t<z.l&&z.x>-12)}R.BR=R.BR.filter(b=>b.Z.length)}
function broeselBild(){for(const b of R.BR){const i=da(b.n);if(!i)continue;for(const z of b.Z){const u=z.t<0?0:z.t/z.l;if(u<.55)S.drawImage(i,z.sx,z.sy,z.w,z.h,z.x|0,z.y|0,z.w,z.h);else{const g=Math.max(1,Math.round(z.w*(1-u)*1.1));S.fillStyle=z.sx%3?'#4a3a3c':'#2a1e24';S.fillRect(z.x+1|0,z.y+1|0,g,g)}}if(b.t<.07){S.fillStyle='#fff0dc';for(let k=0;k<b.w+16;k+=2)S.fillRect(b.x0-8+k|0,b.y0+b.my+(k/b.w-.5)*-16|0,2,b.t<.035?3:1)}}}
// Sprungkurve nach dem Vorbild gemessen: fester schneller Absprung (95 hoch), danach steigt man nur weiter, solange der Finger haelt,
// stufenlos bis 175. Der zweite Sprung ist ein normaler Sprung (etwa 75), Halten macht dort fast nichts aus
// Eine einzige weiche Kurve ohne Stufen: beim Halten traegt es in der Mitte am meisten, Loslassen bremst weich ab
const TS=.52;function kurve(jp,t,rt,vy){const los=t<rt?0:Math.min(1,(t-rt)/.05),weich=v=>1900+1400*Math.min(1,v/260);
  if(jp===1){const h=t<TS?1400+600*cos(2*PI*t/TS):2000;return h+(weich(vy)-h)*los}
  if(jp===2)return t<.24?2150-250*(1-los):2150;return 1700}
function schwere(){if(R.sw>0&&R.vy<=HUB*R.hub)return 1150;if(R.vy<=0)return (2000+200*Math.min(1,-R.vy/200))*(R.fk==='gleiten'&&R.halt&&R.gleit>0?.32:1);return kurve(R.jp,R.jt,R.rel?R.rt:9,R.vy)}
function springe(){if(R.ende)return;if(R.boss&&R.boss.ph==='nah'&&offen(R.boss))R.boss.sprF=1;const l=loch(R.D);if(R.y<=0&&(!l||R.y>-10)&&!R.spr){R.vy=715*(R.fk==='riese'?1.07:1)*(R.fx.v1||1);if(l)R.ueber=R.ueber||0;R.jp=1;R.rt=0;R.jt=0;R.ja='sprung';R.y=Math.max(R.y,.1);R.spr=1;R.halt=1;R.rel=0;R.sw=0;ton('sprung',.7);R.PT.push(...staub(6))}else if(R.zakt&&R.zakt.id==='hebung'&&R.zakt.n>0&&(R.y>0||l)&&(R.dopp||l)){R.zakt.n--;hebe()}else if((!R.dopp||(R.tn==='Pegasus'&&!R.drei))&&!(R.fk==='riese')&&(R.y>0||l)){if(R.dopp)R.drei=1;R.vy=560*(R.fx.dj||1);R.jp=2;R.rt=0;R.jt=0;R.ja='dopp';if(R.y<.1)R.y=.1;R.dopp=1;R.spr=1;R.halt=1;R.rel=0;R.sw=0;R.ring={t:0,y:R.y};ton('doppel',.7)}else if(R.boss&&R.boss.haft&&R.y>0){R.vy=430;R.halt=0;R.rel=1;R.jp=0;R.sw=0;ton('doppel',.4,1.2)}else R.jb=.12;if(R.lehr===1)R.lehr=2}
const staub=n=>Array.from({length:n},()=>({x:PX+rnd(-14,14),y:G0-2,vx:rnd(-90,10),vy:rnd(-70,-15),l:rnd(.15,.4),c:wahl(['#6a5c50','#8a7a68','#4a4038'])}));
function losgelassen(){if(R&&R.halt){R.halt=0;if(!R.rel){R.rel=1;R.rt=R.jt}}}
const wartet=()=>R.WA.cd+(R.hat?0:LEER);
function schlage(){if(R.ende)return;if(R.at>=0&&R.at<wartet()){if(wartet()-R.at<.17)R.puf=1;return}
  if(R.wirb&&R.hat)R.wirb=DAUER;   // nur ein weiterer schneller Schlag nach einem Treffer haelt den Dauerhieb am Leben, die Kombo zaehlt nicht
  R.hat=0;R.hy0=R.y;
  R.ai=(R.at>=0&&R.at<.95&&R.ai>=0)?(R.ai+1)%R.F.nm:0;R.at=0;R.puf=0;R.an={k:(R.y>3?'l':'b')+R.ai,f:R.ai?1:3,neu:1};R.tr=new Set();R.hiebe=(R.hiebe||0)+1;ton('hieb'+(R.ai%3),.55,rnd(.92,1.08));R.rec.schlag=1;
  if(R.zakt&&R.zakt.id==='blut')R.zakt.J.push({t:0,y:R.y+38});if(R.zakt&&R.zakt.id==='tinte')tinteHieb();if(R.hh){const f=HA.folge[(R.hiebe*5+(rnd(3)|0))%HA.folge.length];R.hand={t:0,u:f[0],f:f[1]}}if(R.lehr===3)R.lehr=4}
function zaubere(){const z=R.zw;if(hatG('stille')){sage('Du hast Stille gelobt');return}if(R.ende||R.zakt||(R.zu>=0&&R.zu<zcd()))return;if(z.id==='blut'){if(R.herz<2){sage('Dafür brauchst du mindestens 2 Herzen');return}R.herz--;wackel(1.6);ton('blut');blut(PX,G0-R.y-40,70)}
  R.zakt={id:z.id,t:0,J:[],h:3,V:[],ringe:0,rec:null,bt:0,tr:new Set()};R.zu=0;R.zn=2.6;const k=R.zakt;R.zGew=1;zauberStart(k);
  if(z.id==='tauben'){for(let i=0;i<30;i++)k.V.push({l:i%3,t:.2+.115*i,k:(i*3+1)%4,z:0,r:rnd(),i});ton('taube')}
  if(z.id==='haende')ton('schild');if(z.id==='echo'){k.rec=R.rec.slice(-2400);while(k.rec.length<2400)k.rec=k.rec.concat(zufall(2400-k.rec.length));ton('kerze',.8,.7)}}
function zufall(n){const L=[];let y=0,v=0,h=0,f=0,at=0,ai=0;for(let i=0;i<n;i++){if(y<=0&&rnd()<.012){v=wahl([430,560,714])}if(v||y>0){v-=(v>0?1700:2200)/60;y=Math.max(0,y+v/60);if(!y)v=0}let s=0;if(at<=0&&rnd()<.05){at=15;ai=(ai+1)%R.F.nm;s=1}let fr;if(at>0){fr=R.F.a[(y>3?'l':'b')+ai][0]+Math.min(R.F.a.b0[1]-1,15-at);at--}else{f+=24/(R.F.cyl*60);fr=y>3?R.F.a[v>0?'sprung':'fall'][0]+(f/2|0)%10:R.F.a.lauf[0]+(f/2|0)%12}L.push([y,fr,s])}return L}
function verletzt(n=1,wo){R.getr=(R.getr||0)+1;if(R.inv>0||R.ende||(R.zakt&&R.zakt.id==='blut'&&R.zakt.t>6.3))return false;const z=R.zakt;if(z&&z.id==='haende'&&z.h>0){z.h--;R.inv=.7;ton('schild');wackel(.8);blut(PX+40,G0-R.y-40,34,'#c8b4ac');if(!z.h)z.t=Math.max(z.t,17.6);return true}
  if(schutz(n,wo))return true;if(R.fk==='horn'&&!R.einW){R.einW=1;raeume();R.inv=1.2;meldeK('Hornstoß!');return true}
  if(R.herz<=n&&R.fk==='stern'&&!R.einW){R.einW=1;raeume();R.inv=2;R.herz=1;R.blitz=.2;meldeK('Morgenstern!');return true}
  R.herz-=n;R.inv=1.5;if(R.wn!=='Durendal'||R.dur===R.w)R.kombo=0;else R.dur=R.w;R.oT=0;R.rach=1;R.wirb=0;R.serie=0;R.blitz=.25;if(R.fx.verl)R.muenz=Math.floor(R.muenz*(1-R.fx.verl));if(R.boss)R.boss.heil=0;wackel(1.8);ton('schmerz');blut(PX,G0-R.y-36,30);if(R.herz<=0){R.herz=0;if(R.rv<rettungen()){R.rv++;R.herz=1;R.inv=2.6;R.kombo=0;raeume();meldeK(R.fk==='schwan'?'Als Schwan zurück':R.fk==='kopflos'?'Noch nicht':'Zurückgeholt');ton('kerze');return true}stirb('herz')}return true}
// Er stirbt nicht schnell: taumelt, bricht in die Knie, faellt, kriecht noch ein Stueck und bleibt liegen
function sterben(dt){const u=R.ts;if(!u)return;const x=PX+(u<1?4:22),tief=u<.75?40:u<1.35?26:8;if(Math.random()<(u<1.4?.55:.12))R.PT.push({x:x+rnd(-5,9),y:G0-tief,vx:rnd(70,130),vy:rnd(-50,20),l:rnd(.3,.7),c:wahl(['#4a0a12','#7c1018','#ac1a22'])});
  [[.02,'pauke',.5,1],[.82,'landung',1,.8],[1.45,'landung',1,.6],[1.5,'pauke',.35,.6],[2.35,'pauke',.25,.5]].forEach(([t,n,v,w])=>{if(u-dt<t&&u>=t){ton(n,v,w);wackel(v);if(n==='landung'){R.PT.push(...staub(10));blut(x,G0-10,16)}}});if(u>1.5)R.lachT=Math.min(1,(R.lachT||0)+dt/1.6)}
function stirb(a){if(R.ende)return;R.ende=.001;R.ts=0;R.lachT=0;R.an=null;R.tod=a;ton('tod',.9);musik('');if(a==='loch')R.herz=0}
// Abwechslung in den hohen Welten: Brocken im breiten Loch, Fontaenen im Takt, seltene Pendelklinge. Dazu drei Stimmungen je Welt
const FONT={6:['#2a6a8a','#7ac8e0','#f0fcff'],8:['#4a5a3a','#9ab87a','#eef8d0'],9:['#6a1808','#e0601a','#ffd87a'],10:['#0e5a5a','#4ac0b0','#e0fff4'],11:['#5a1420','#b83040','#ffb0a0'],12:['#8a5a1a','#e0a848','#fff0c0'],14:['#1a3a6a','#5a9ad8','#e8f6ff'],15:['#4a2a8a','#a88af0','#f8f0ff'],16:['#3a4a7a','#90a8e0','#ffffff'],17:['#5a0a0a','#e04018','#ffc860'],18:['#8a7430','#f0d880','#fffcea'],19:['#2c1c50','#7a60b0','#e0ccff'],21:['#6a1408','#e85c18','#ffe08a'],22:['#0c0a14','#3a3450','#9a90b8'],23:['#5a0c1c','#c83848','#ffb0a8'],24:['#8a6420','#e8b850','#fff4c8'],25:['#30303c','#8c8c98','#ffffff'],26:['#2a5a58','#8cc8b8','#fffce0'],27:['#205070','#70c0d8','#f4ffff'],28:['#2c3420','#7c9050','#e0ecb0']},
 PENDEL=[8,14,15,16,17,18,20,21,24,26,28],TAKT=1.25,FHOCH=58;
function gefahren(P,H,x0,v){const w=R.w;
  for(const p of P){if(p[1]>300&&(w===7||w>8&&(p[0]|0)%2)){const b=74;p.br={a:p[0]+p[1]/2-b/2,b,t:-1,y:0}}else if(FONT[w]&&rnd()<(w>8?.34:.42)&&p[1]<200)p.fo=rnd()}
  if(PENDEL.includes(w)&&x0-(R.pAb===undefined?-9e9:R.pAb)>30*v&&rnd()<.75)for(let k=0;k<40;k++){const x=x0+rnd(400,Math.max(500,R.lang_-400));if(P.every(p=>x<p[0]-210||x>p[0]+p[1]+190)){R.pAb=x;R.PK.push({d:x,ph:rnd(6.28)});return H.filter(q=>Math.abs(q[0]-x)>(q[1]?170:40))}}
  return H}
const fHoehe=p=>{const u=((T/TAKT+p.fo)%1+1)%1;return u<.3?FHOCH*gl(u/.12)*(1+.04*sin(T*40)):u<.46?FHOCH*(1-gl((u-.3)/.16)):0},
 pWinkel=q=>.82*sin(T*1.9+q.ph);
function gefahrSchritt(dt){const s=d=>PX+(d-R.D)*BV;
  for(const p of R.L){if(p.br){const b=p.br;if(b.t<0&&R.y<=0&&R.D>b.a-4&&R.D<b.a+b.b+4&&!R.ende){b.t=0;ton('bruch',.4);R.PT.push(...staub(6))}if(b.t>=0){b.t+=dt;if(b.t>.34)b.y+=(40+b.t*520)*dt}}
    if(p.fo!==undefined){const x=s(p[0]+p[1]/2);if(x<PX+17&&x>PX-17&&R.y>-5&&R.y<fHoehe(p)-14&&R.gold<=0)verletzt(1,'f')}}
  for(const q of R.PK){const a=pWinkel(q),x=s(q.d)+206*sin(a),y=258-(206*cos(a)-6);if(!q.zu&&q.d<R.D-40){q.zu=1;if(!q.tr)R.pend=(R.pend||0)+1}if(!q.tr&&R.gold<=0&&Math.abs(x-PX)<30&&Math.abs(R.y+34-(y+4))<36&&R.y>16){q.tr=1;verletzt(1,'f')}}
  R.PK=R.PK.filter(q=>q.d>R.D-420)}
const traegt=d=>{for(const p of R.L)if(p.br&&(p.br.t<.36)&&d>p.br.a&&d<p.br.a+p.br.b)return true;return false};
function gefahrBild(){const s=d=>PX+(d-R.D)*BV,f=FONT[R.w];
  for(const p of R.L){if(p.br&&p.br.y<90){const b=p.br,x=Math.round(s(b.a)),w=Math.round(b.b*BV),y=Math.round(G0+b.y+(b.t<0?1.5*sin(T*2+p[0]):b.t<.36?((T*30|0)%2):0)),c=bodenBild(R.w);if(c){const o=(p[0]*3|0)%1400;for(let i=0;i<w;i++){const h=12+((i*7+p[0])%5|0)*.9+((i/6|0)*5%4)*2+15*sin(PI*(i+.5)/w)|0;S.drawImage(c,o+i*1.33|0,2,1.33,h*1.33,x+i,y,1,h);S.fillStyle='rgba(8,4,10,.6)';S.fillRect(x+i,y+h-1,1,2)}S.fillStyle='rgba(255,240,210,.55)';S.fillRect(x,y,w,1);S.fillStyle='rgba(8,4,10,.7)';S.fillRect(x-1,y,1,13);S.fillRect(x+w,y,1,13)}}
    if(p.fo!==undefined&&f){const x=s(p[0]+p[1]/2);if(x<-40||x>W+40)continue;const h=fHoehe(p),u=((T/TAKT+p.fo)%1+1)%1;if(h>2){for(let y=0;y<h+30;y+=2){const k=y/(h+30),b=8+1.6*sin(y*.3-T*26)+1.2*sin(y*.13+T*17)+(k>.72?9*(k-.72)*3.5:0);S.fillStyle=f[0];S.fillRect(x-b|0,G0+30-y|0,2*b,2);S.fillStyle=f[1];S.fillRect(x-b*.6|0,G0+30-y|0,1.2*b,2);S.fillStyle=f[2];S.fillRect(x-b*.22|0,G0+30-y|0,Math.max(1,.44*b),2)}
        for(let k=0;k<9;k++){const z=(T*2.6+k*.37)%1,r=(k%2?1:-1)*(4+18*z)*(1+k%3*.3);S.fillStyle=f[1+k%2];S.fillRect(x+r|0,G0-h+22*z*z-7*sin(z*PI)|0,2,2)}}
      else if(u>.72)for(let k=0;k<6;k++){const z=(T*4+k*.31)%1;S.fillStyle=f[1+k%2];S.fillRect(x-9+k*3.4|0,G0+16-14*z*(u-.5)|0,2,2)}}}
  for(const q of R.PK){const x0=s(q.d);if(x0<-240||x0>W+240)continue;const a=pWinkel(q),dx=sin(a),dy=cos(a),L=206,px=x0+L*dx,py=L*dy-6;
    for(let r=0;r<L-16;r+=6){const k=(r/6|0)%2;S.fillStyle='#120c12';S.fillRect(x0+r*dx-2|0,r*dy-7|0,5,6);S.fillStyle=k?'#6e6672':'#4a4450';S.fillRect(x0+r*dx-1|0,r*dy-6|0,k?3:2,k?3:5)}
    S.save();S.translate(Math.round(px),Math.round(py));S.rotate(-a);const B=(c,r,e)=>{S.fillStyle=c;for(let i=-r;i<=r;i++){const t=i/r,u=15-e+(e?0:1)-13*t*t,o=-12+e-(e?0:1)+16*Math.pow(Math.abs(t),1.6)*-.55+22*Math.pow(Math.abs(t),3)*.35;if(u+4*(1-t*t)>o)S.fillRect(i,o|0,1,(u+4*(1-t*t)-o)|0)}};B('#0e0a10',37,0);B('#4c4854',35,1);B('#7c7886',30,4);S.fillStyle='#34303c';S.fillRect(-14,-3,28,2);S.fillRect(-9,2,18,1);S.fillStyle='#6a1219';for(let i=-22;i<23;i+=3)S.fillRect(i,8-13*(i/35)*(i/35)|0,2,3+(i*i%5));S.fillStyle='#f0ecf2';for(let i=-34;i<=34;i++){const t=i/35;S.fillRect(i,(14-13*t*t+4*(1-t*t))-2|0,1,2)}S.fillStyle='#0e0a10';S.fillRect(-6,-24,12,17);S.fillStyle='#a8843e';S.fillRect(-5,-23,10,4);S.fillRect(-5,-12,10,4);S.fillStyle='#5a4a34';S.fillRect(-4,-19,8,7);S.restore()}}
// Stimmungen: wie im Plan (0), Daemmerung (1), Wetter der Welt (2)
const WETTER=['regen','regen','nebel','schnee','asche','glut','schnee','sand','asche','glut','blasen','regen','sand','regen','sterne','schnee','glut','staub'],WET=w=>w>18?['sterne','staub','glut','staub','blasen','sterne','sterne','staub','schnee','schnee'][w-19]:w<4?WETTER[w]:w===4?'schnee':w===5?'glut':w===6?'schnee':w===7?'sand':w===8?'asche':WETTER[w-1]||'staub',
 WF_={regen:['rgba(150,180,215,.5)',70],schnee:['rgba(235,244,255,.85)',60],asche:['rgba(150,140,140,.75)',46],glut:['rgba(255,150,60,.9)',34],sand:['rgba(230,190,120,.55)',60],blasen:['rgba(190,255,240,.55)',26],sterne:['rgba(220,230,255,.8)',26],staub:['rgba(255,240,190,.7)',34],nebel:['rgba(150,180,140,.10)',7]};
function stimmung(){if(R.stW!==R.w){R.stW=R.w;R.stim=Math.random()*3|0}if(R.gold>0)return;
  if(R.stim===1){const g=X.createLinearGradient(0,0,0,BH);g.addColorStop(0,'rgba(14,10,52,.52)');g.addColorStop(1,'rgba(30,14,50,.20)');X.fillStyle=g;X.fillRect(-9,0,BW+18,BH)}
  else if(R.stim===2){X.fillStyle='rgba(20,24,34,.20)';X.fillRect(-9,0,BW+18,BH)}}
function wetter(){if(R.stim!==2||R.gold>0)return;const a=WET(R.w),[c,n]=WF_[a];S.fillStyle=c;const z=R.D*BV;
  for(let i=0;i<n;i++){const r=(i*127.1)%1000/1000,q=(i*311.7)%1000/1000,t=.6+q*.8,m=(p,l)=>((p%l)+l)%l;
    if(a==='nebel'){const x=m(r*1200-z*(.5+q)-T*14,1100)-240,y=120+q*130;for(let k=0;k<9;k++)S.fillRect(x+k*9,y+2*Math.abs(k-4),230-k*18,3);continue}
    let x=m(r*W*1.3-z*(.6+q*.5),W+20)-10,y;
    if(a==='regen'){y=m(q*H+T*620*t,H);S.fillRect(m(x-y*.25,W)|0,y|0,1,9)}
    else if(a==='sand'){S.fillRect(m(x-T*330*t,W)|0,H*q+5*sin(T*3+i)|0,5+3*q,1)}
    else if(a==='glut'||a==='blasen'){y=H-m(r*999+T*46*t,H);S.fillRect(x+7*sin(T*1.6+i)|0,y|0,a==='blasen'?3:2,a==='blasen'?3:2)}
    else if(a==='sterne'){S.fillRect(m(r*W*7+i*41-z*.12,W)|0,q*150|0,(T*3+i|0)%5?1:2,1)}
    else{y=m(q*H+T*52*t,H);S.fillRect(x+9*sin(T*1.2+i)|0,y|0,1+i%2,1+i%2)}}}

// ---- Urnen am Ballon: genaehte Tierblase mit Netz, die Urne haengt am Seil. Platzt mit der Urne zusammen
const BALF=[['#5a1a20','#9c3a34','#cc7058'],['#3a3448','#6c6280','#a89cb8'],['#5c4a2c','#987c48','#d0b478'],['#26404a','#4a7480','#8cb4b8']],balH=u=>4*sin(T*1.7+u.ph);
function ballon(u,i){const F=BALF[u.f],x=Math.round(u.x+2*sin(T*1.1+u.ph)),y=Math.round(G0-EB[u.l]+14+balH(u)),q=teil('dinge','urne',0),by=y-q[3]-34;
  for(let r=-19;r<=17;r++){const t=(r+1)/19,b=Math.round((r<4?16.5*Math.sqrt(Math.max(0,1-t*t)):16.5*Math.sqrt(Math.max(0,1-((r-3)/19)**2))*(1-.028*(r-3)))),Y=by+r;if(b<1)continue;S.fillStyle='#120a12';S.fillRect(x-b-1,Y,2*b+2,1);S.fillStyle=F[0];S.fillRect(x-b,Y,2*b,1);S.fillStyle=F[1];S.fillRect(x-b+1,Y,Math.max(1,Math.round(b*1.35)),1);if(r<2&&r>-14){S.fillStyle=F[2];S.fillRect(x-Math.round(b*.62),Y,Math.max(1,Math.round(b*.3)),1)}for(const k of[-.52,.06,.6]){if((r+40)%4!==0){S.fillStyle='rgba(18,10,18,.55)';S.fillRect(x+Math.round(b*k),Y,1,1)}}}
  S.fillStyle='#120a12';S.fillRect(x-14,by+2,28,1);S.fillRect(x-3,by+17,6,3);S.fillStyle='#8a6a44';S.fillRect(x-2,by+18,4,2);for(const k of[-1,1])for(let r=0;r<16;r++){S.fillStyle=r%3?'#8a6a44':'#4a3624';S.fillRect(Math.round(x+k*(1+r*.42)),by+20+r,1,1)}
  spr(S,i,q,x,y+1)}
function ballonPlatz(u){const F=BALF[u.f],y=G0-EB[u.l]-34;ton('landung',.7,1.9);ton('doppel',.4,1.6);for(let k=0;k<26;k++){const a=rnd(6.28),v=rnd(60,230);R.PT.push({x:u.x+10*cos(a),y:y+12*sin(a),vx:cos(a)*v+30,vy:sin(a)*v-40,l:rnd(.25,.7),c:F[k%3]})}if(R.y>3){R.vy=Math.max(HUB*R.hub,R.vy*.55);R.sw=NACH;R.rel=1;R.jp=0}}
// ---------------------------------------------------------------- Ebenen 11 bis 20: jede hat ihr eigenes Gesetz
const GESETZ=['Nur dein Licht','Alles hängt an Fäden','Die Mühle dreht sich','Tinte läuft herab','Ein fremder Puls','Nur noch Schatten','Blut fällt nach oben','Die Zeit stockt','Die Welt kippt um','Alles ist verkehrt herum'],EBL=20;
const gs_=()=>R&&R.w>=19&&!R.wechsel&&!(R.gold>0)?R.w-19:-1;
const naechsteW=()=>R.auf?(R.w+1<9+Math.min(EBL,SP.plane+1)?R.w+1:9):(R.w+1)%9;
const welle_=(p,an)=>{const u=(R.zt+2)%p;return u>p-an?Math.min(1,(u-(p-an))/.35,(p-u)/.35):0};
const gespiegelt=()=>gs_()===9&&!R.boss&&!R.ende&&R.zt>6&&((R.zt-6)%18)<9;
const aufwaerts=()=>gs_()===6?-1:1;
function gesetzSchritt(dt){const g=gs_();if(g<0||R.ende)return;
  if(R.gsT===undefined&&R.titelT<2){R.gsT=3.4}if(R.gsT>0)R.gsT-=dt;
  if(g===2&&!R.boss){R.gsM=(R.gsM||0)-dt;if(R.gsM<0){R.gsM=2.6;wackel(.45);ton('pauke',.22,.6)}}
  if(g===4){const k=R.zt%1.15;if(k<dt)ton('pauke',.16,.5)}
  if(g===7){const u=R.zt%4;if(u<dt&&R.zt>2){R.stop=Math.max(R.stop,.06);R.gsZ=.5;ton('muenze',.25,.5)}if(R.gsZ>0)R.gsZ-=dt}
  if(g===9){const s=gespiegelt();if(s!==!!R.gsS){R.gsS=s;R.inv=Math.max(R.inv,1.1);R.gsF=.45;ton('glocke',.4,.7)}if(R.gsF>0)R.gsF-=dt}}
// zwischen Boden und Figuren
function gesetzHinten(){const g=gs_();if(g===1){const x=PX*WS+10;for(const [q,b,a] of[[x,230,.13],[x,150,.10]]){X.fillStyle=`rgba(255,226,170,${a})`;X.beginPath();X.moveTo(q-34,0);X.lineTo(q+34,0);X.lineTo(q+b,(G0+4)*WS);X.lineTo(q-b,(G0+4)*WS);X.fill()}}
  if(g===5){const a=welle_(15,5);if(a>0){const v=X.createLinearGradient(0,0,0,BH);v.addColorStop(0,`rgba(120,40,30,${.75*a})`);v.addColorStop(.6,`rgba(240,150,50,${.85*a})`);v.addColorStop(1,`rgba(255,220,130,${.9*a})`);X.fillStyle=v;X.fillRect(-9,0,BW+18,(G0+1)*WS)}}}
// auf der Figurenebene, bevor sie aufs Bild kommt
function gesetzFiguren(){const g=gs_();
  if(g===1){S.fillStyle='rgba(240,228,210,.55)';const f=(x,y)=>{for(let k=0;k<y;k+=1)S.fillRect(x+1.6*sin(k*.03+T*2)|0,k,1,1)};for(const e of R.E)if(!e.z){const x=ex(e);if(x<W+30&&x>-20){const y=(e.l?G0-EB[e.l]:G0-44)-16;f(x-8,y);f(x+7,y+4)}}if(!R.ende){f(PX-9,G0-R.y-48);f(PX+8,G0-R.y-40)}if(R.boss&&R.boss.ph!=='karte'&&!R.boss.tot)for(const q of[-40,-14,12,38])f(R.boss.x+q,Math.max(0,G0-R.boss.z-120))}
  if(g===5){const a=welle_(15,5);if(a>0){S.globalCompositeOperation='source-atop';S.fillStyle=`rgba(10,5,14,${.95*a})`;S.fillRect(0,0,W,H);S.globalCompositeOperation='source-over'}}}
// ueber allem ausser den Anzeigen
const TINT=[];function gesetzVorn(){const g=gs_();if(g<0)return;const px=PX*WS,py=(G0-34-(R.boss?30:R.y*.6))*WS;
  if(g===0){const r=(R.boss?820:470)+14*sin(T*7)+8*sin(T*17),v=X.createRadialGradient(px+130,py,r*.28,px+130,py,r);v.addColorStop(0,'rgba(4,2,12,0)');v.addColorStop(.55,'rgba(4,2,12,.42)');v.addColorStop(1,`rgba(4,2,12,${R.boss?.62:.90})`);X.fillStyle=v;X.fillRect(0,0,BW,BH);for(const e of R.E)if(!e.z){const x=ex(e);if(x>PX+130&&x<W+10){const y=e.l?G0-EB[e.l]:G0-44;X.fillStyle='#ff5a38';X.fillRect(x*WS-9,y*WS-4,6,6);X.fillRect(x*WS+5,y*WS-4,6,6)}}}
  if(g===2){X.fillStyle=`rgba(255,90,20,${.05+.05*sin(T*2.4)})`;X.fillRect(0,0,BW,BH)}
  if(g===3){const u=(R.zt+3)%8,n=(R.zt+3)/8|0;if(u<3.4&&n>0){const a=Math.min(1,u/.12)*Math.min(1,(3.4-u)/.9);X.fillStyle=`rgba(8,6,14,${.9*a})`;for(let k=0;k<9;k++){const q=((n*37+k*53)%97)/97,p=((n*61+k*29)%89)/89,x=Math.round((900+q*620)/6)*6,y=Math.round((40+p*250)/6)*6,r=40+60*((k*7%5)/5);for(let j=-r;j<=r;j+=6){const w=Math.round(Math.sqrt(r*r-j*j)*(1+.12*sin(j*.2+k))/6)*6;X.fillRect(x-w,y+j,2*w,6)}const l=Math.round(Math.min(230,u*90*(.5+p))/6)*6;X.fillRect(x-6,y,12,r+l);X.fillRect(x-12,y+r+l-12,24,18)}}}
  if(g===4){const k=R.zt%1.15,b=Math.max(0,1-k/.3)+.6*Math.max(0,1-Math.abs(k-.3)/.16),v=X.createRadialGradient(BW/2,BH/2,380,BW/2,BH/2,1050);v.addColorStop(0,'rgba(120,0,16,0)');v.addColorStop(1,`rgba(120,0,16,${.28+.42*b})`);X.fillStyle=v;X.fillRect(0,0,BW,BH)}
  if(g===7&&R.gsZ>0){const a=R.gsZ/.5;X.save();X.translate(BW/2,BH*.42);X.globalAlpha=.30*a;X.strokeStyle='#fff2c0';X.lineWidth=10;X.beginPath();X.arc(0,0,300,0,7);X.stroke();for(let i=0;i<12;i++){X.save();X.rotate(i*PI/6);X.fillStyle='#fff2c0';X.fillRect(-5,-292,10,i%3?26:48);X.restore()}X.rotate((R.zt/4|0)*PI/6);X.fillRect(-7,-240,14,270);X.restore()}
  if(g===8){const a=welle_(14,4.5);if(a>0){X.globalCompositeOperation='difference';const c=Math.round(255*a);X.fillStyle=`rgb(${c},${c},${c})`;X.fillRect(0,0,BW,BH);X.globalCompositeOperation='source-over'}}
  if(g===9&&R.gsF>0){X.fillStyle=`rgba(230,226,200,${R.gsF/.45*.8})`;X.fillRect(0,0,BW,BH)}
  if(R.gsT>0&&!R.boss)text('Gesetz: '+GESETZ[g],BW/2,392,40,{a:'center',f:'#e8e0ff',lo:'#a890e0',al:cl(Math.min(R.gsT/.5,(3.4-R.gsT)/.4),0,1)})}
// Dein Doppelgaenger laeuft auf der letzten Ebene hinter dir her
function doppel(n){if(gs_()!==9||R.ende)return;(R.dpp=R.dpp||[]).push([n,R.y]);if(R.dpp.length>16)R.dpp.shift();const d=R.dpp[0],[i,q]=bogenVon(d[0]);farbig(S,i,q,PX-34,G0-d[1],'#0a0610',.92)}
// ================================================================ KRAEFTE von Waffen, Figuren, Haustieren und Geluebden
const GXB=Array.from({length:10},(_,i)=>'qx'+i);
const ZERSCHL={Kusanagi:1,'Klöppel der Ertrunkenen':1,'Flammenschwert des Cherubs':1,'Rad des Ophan':1,Urumi:1};
const FXF={9:{h:2},34:{h:2},14:{h:5},49:{h:5},15:{heil:0},30:{heil:.5},37:{heil:.5},11:{verl:.1},12:{zl:.5},2:{zl:.75},23:{zl:.75},18:{geld:.8},13:{ab:4},31:{ab:6},10:{dj:.86},33:{kt:-.25},32:{dm:.9},19:{bhp:1.1},26:{btf:1.1},40:{v1:.97},29:{gs:2}};
const GEL=[{id:'gier',n:'Gier',p:'Doppelte Münzen',m:'Ein Herz weniger'},{id:'blut',n:'Blut',p:'40 % mehr Schaden am Boss',m:'Geschosse fliegen schneller'},{id:'eile',n:'Eile',p:'Kombos halten länger',m:'Du rennst schneller'},{id:'fasten',n:'Fasten',p:'Zauber laden doppelt so schnell',m:'Urnen geben keine Herzen'},{id:'eisen',n:'Eisen',p:'Ein Treffer je Welt prallt ab',m:'30 % weniger Münzen'},{id:'demut',n:'Demut',p:'Sofort alle Herzen zurück',m:'Bosse haben 20 % mehr Leben'},{id:'stille',n:'Stille',p:'Jeder Boss gibt 2 Token mehr',m:'Kein Zauber mehr'},{id:'sturm',n:'Sturm',p:'Lufttreffer heben dich höher',m:'Mehr Gegner und Löcher'},{id:'glas',n:'Glas',p:'60 % mehr Schaden am Boss',m:'Höchstens 2 Herzen'}];
const hatG=i=>!!R&&R.gel.includes(i),geluebdeWahl=()=>{const o=GEL.filter(g=>!hatG(g.id)),L=[];while(L.length<3&&o.length)L.push(o.splice(rnd(o.length)|0,1)[0]);return L};
function nimmGeluebde(g){R.gel.push(g.id);maxHerz();if(g.id==='demut')R.herz=R.max;SP.st.gel=Math.max(SP.st.gel||0,R.gel.length)}
function maxHerz(){let m=R.fx.h||3;if(R.fx.ab!==undefined&&R.w>=R.fx.ab&&R.mod==='sp')m--;if(R.tn==='Cat Sìth')m++;if(hatG('gier'))m--;if(hatG('glas'))m=Math.min(m,2);R.max=Math.max(1,m);R.herz=Math.min(R.herz,R.max)}
function kraefte(l){R.fk=FIG[SP.fig].k;R.fx=FXF[SP.fig]||{};R.wn=WAF[SP.waf].n;R.tn=SP.tier>=0?TIER[SP.tier].n:'';R.hh=R.wn==='Hundert Hände';R.hub=(R.fk==='auftrieb'?1.12:1)*(R.tn==='Quetzalcoatl'?1.14:1)*(hatG('sturm')?1.1:1);
  maxHerz();R.herz=R.max;R.sch2=R.fk==='schild2'?2:0;if(R.fk==='orakel'&&!l.w&&!l.brief)R.brief=1;if(!l.w&&!l.brief&&SP.briefe>0){SP.briefe--;R.brief=(R.brief||0)+1}R.tp=[];R.ty=[];const p=WV[R.wn].pal,h=q=>'rgb('+q.map(v=>v|0).join(',')+')',o=[...p].sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);R.wf=WV[R.wn].bo?(b=>[1,2,4].map(i=>'#'+b[i]))(WV[R.wn].bo.split(' ')):[h(o[4]),h(o[13]),h(o[20])];R.schweif=!!WV[R.wn].bo;weltKraft()}
function weltKraft(){R.schW=(R.fk==='schildW'?1:0)+(hatG('eisen')?1:0)+(R.tn==='Der Sündenbock'?1:0);R.einW=0;R.maduT=0;maxHerz();R.luftW=R.luftG||0;R.einsF=R.herz<=1?1:0;if(R.w)R.sauberW=(R.sauberW||0)+(R.sauber?1:0);R.sauber=1}
const rettungen=()=>(['schwan','kopflos'].includes(R.fk)?1:0)+(R.wn==='Mwindos Zepter'?1:0);
const ktVoll=()=>Math.max(.7,(1.5+(R.wn==='Langes Messer'?.5:0)+(R.fk==='kerze'?.5:0)+(R.tn==='Alebrije'?.4:0)+(hatG('eile')?.6:0)+(R.fx.kt||0)+(R.wn==='Thyrsosstab'&&R.kombo>=20?.5:0))-(R.kombo>=175?.7:R.kombo>=130?.5:R.kombo>=90?.3:0));
const geldMal=()=>(R.bonus?2:1)*(R.tn==='Kitsune'?1.2:1)*(R.tn==='Goldenes Kalb'?2:1)*(R.fk==='muenze'?1.25:1)*(R.fx.geld||1)*(hatG('gier')?2:1)*(hatG('eisen')?.7:1)*(R.zakt&&R.zakt.id==='gardero'?2:1);
const herzChance=()=>R.gold>0||hatG('fasten')?0:Math.min(.12,.04*(R.fk==='herz'?3:1));
function heile(n){const h=R.fx.heil;if(h===0||(R.fk==='rausch'&&R.herz===1))return;if(h===.5)return halbes();if(R.fk==='busse'&&SP.fig===1&&R.herz>=2)return;R.herz=Math.min(R.max,R.herz+n)}
function halbes(){R.halb++;if(R.halb>1){R.halb=0;if(R.herz<R.max){R.herz++;ton('gewinn',.5,1.3);meldeK('Ein Herz geheilt')}}}
const meldeK=(t,d=1.3)=>{R.mk=t;R.mkT=d};
function schaden(s,hieb){let f=1;const w=R.wn,B=R.boss,lv=SP.stufe[SP.waf]||0;f*=1+.1*lv;if(R.fk==='busse')f*=1+.2*(R.max-R.herz);if(R.fk==='menge')f*=1+Math.min(.5,R.kombo*.01);if(R.fk==='erster'&&R.bosse===0)f*=1.3;if(R.fk==='rausch'&&R.herz===1)f*=1.4;f*=R.fx.dm||1;if(hatG('blut'))f*=1.4;if(hatG('glas'))f*=1.6;
  if(w==='Gram')f*=1.5;if(w==='Schamschir'&&/drache|dämon|Tiamat|Pazuzu|Hel|Camazotz|Marid|Wizaresch|Abaddon|Tier/i.test(B.d.name))f*=2;if(w==='Mimung')f*=1.2;if(w==='Tyrfing')f*=1+Math.min(.5,(R.kz||0)*.01);if(w==='Klinge der Brücke'&&R.kombo>=30)f*=2;
  if(hieb){if(w==='Goldenes Messrohr')f*=1+Math.min(.6,Math.max(0,B.x-PX-40)/160);if(R.rach&&w==='Geißel der Erinnyen'){f*=3;R.rach=0}if(R.dop){f*=2;R.dop=0;meldeK('Doppelt!')}if(w==='Kora'&&R.landK){f*=2;R.landK=0}if(w==='Fragarach'&&R.zt-(R.gewT||-9)<1.2)f*=1.8;if(w==='Bastardschwert'&&(R.tz+1)%6===0)f*=2}
  return s*f}
const reich_=()=>R.reich*(R.wn==='Ruyi Jingu Bang'&&R.kombo>=30?1.45:R.wn==='Klinge der Brücke'&&R.kombo>=30?1.15:1);
// Waffen, die auch eine Bahn hoeher treffen
function extraHoehe(l,y,x){const w=R.wn;if(w==='Gungnir')return x<PX+reich_()+30;if(['Hellebarde','Zhua','Angelhaken von Longbo','Flammenschwert des Cherubs','Zweihänder'].includes(w)){const m=y<46?0:y<106?1:2;return l===m+1}return false}
const killZahl=h=>{let n=1;if(R.fk==='landung'&&h&&R.landK1){n=2;R.landK1=0}if(R.wn==='Sodegarami'&&h)n++;if(R.fk==='rausch'&&R.herz===1)n*=3;return n};
const naechste=(n=1,a=PX-10,b=W+10,ohne)=>R.E.filter(e=>!e.z&&e!==ohne&&ex(e)>a&&ex(e)<b).sort((p,q)=>ex(p)-ex(q)).slice(0,n);
function raeume(ls=[0,1,2],b=W+20){for(const e of R.E)if(!e.z&&ls.includes(e.l)&&ex(e)>-20&&ex(e)<b)toete(e,60)}
const bossNah=(d,x)=>{const B=R.boss;if(offen(B)){bossTreffer(d,cl(x??B.x,20,W-20),G0-B.z-60);return 1}return 0};
function schiess(a,ls,o={}){R.PG.push(Object.assign({a,x:PX+24,y:G0-R.y-36,vx:620,ls,d:1,n:99,t:0},o))}
function bahn(){let b=0,d=1e9;EB.forEach((e,i)=>{const q=Math.abs(e-R.y-33);if(q<d){d=q;b=i}});return b}
// Jeder verbundene Hieb zaehlt. Viele Waffen loesen beim n-ten Treffer etwas aus
function trefferKraft(e,B){R.tz++;const n=R.tz,w=R.wn,m=bahn();if(e){R.luftK=R.y>3?(R.luftK||0)+1:0;R.lkMax=Math.max(R.lkMax||0,R.luftK);if(e.l===1)R.reiheM=(R.reiheM||0)+1;else R.reiheM=0;R.rmMax=Math.max(R.rmMax||0,R.reiheM);if(R.at===R.letztAt&&R.letztL!==undefined&&R.letztL!==e.l){SP.st.doppelt++;R.dop2=(R.dop2||0)+1}R.letztAt=R.at;R.letztL=e.l;const s='t'+e.l;SP.st[s]++}
  const alle=k=>n%k===0;
  if(w==='Balmung'&&alle(5))schiess('welle',[m]);if(w==='Falchion'&&e)for(const q of naechste(1,PX,PX+reich_()+130,e))if(q.l===e.l)toete(q,40);
  if(w==='Klöppel der Ertrunkenen'&&alle(5)){schiess('welle',[0,1,2],{gr:3});ton('glocke',.7);if(R.boss)R.boss.O=[]}
  if(w==='Vajra'&&R.zt-(R.blT||-9)>.7){R.blT=R.zt;const L=naechste(3,PX,W-60,e);if(L.length)R.GR.push({a:'blitz',t:0,d:.22,P:[[PX+30,G0-R.y-40],...L.map(q=>[ex(q),G0-EB[q.l]])]});L.forEach(q=>toete(q,20));if(B)bossNah(.3)}
  if(w==='Xiuhcoatl'&&e){const q=naechste(1,PX,PX+260,e)[0];if(q)R.GR.push({a:'brand',t:0,d:.3,e:q})}
  if(w==='Mjölnir'&&alle(5))schiess('wurf',[m],{vx:560,rueck:1,d:1.5});if(w==='Rad des Ophan'&&alle(5))schiess('wurf',[0,1,2],{vx:520,rueck:1,d:1.2});if(w==='Kpinga'&&alle(6)){const q=naechste(1,PX+40,W,e).find(q=>q.l);schiess('wurf',[q?q.l:1],{y:G0-EB[q?q.l:1],n:1,vx:680})}
  if((w==='Failnaught'&&alle(4))||(R.fk==='pfeil'&&R.kombo%10===9)){const q=naechste(1,PX+60,W,e)[0];schiess('pfeil',[q?q.l:m],{y:G0-EB[q?q.l:m],vx:900,n:2})}
  if(w==='Radschloss-Streitkolben'&&alle(8)){schiess('kugel',[m],{vx:1200,d:2.5,n:3});ton('treffer',1,.5);wackel(1);R.PT.push(...staub(8).map(p=>(p.x+=50,p.y=G0-R.y-40,p)))}
  if(w==='Schaddads Säulenkeule'&&alle(6))R.GR.push({a:'saeule',t:0,d:.7,x:PX+150,l:[0,1,2],b:46,n:'stabsaeule'});
  if(w==='Skofnung'&&alle(12)){for(let i=0;i<6;i++)schiess('geist',[i%3],{x:PX-30-i*26,y:G0-EB[i%3],vx:460});ton('kerze',.8,.6);meldeK('Zwölf Berserker')}
  if(w==='Klinge der sieben Male'&&alle(7)){for(const q of naechste(9,PX-60,PX+230))toete(q,60);R.GR.push({a:'ring',t:0,d:.35,x:PX+60,y:G0-R.y-40});halbes();bossNah(1);wackel(1.2);ton('siegel',.5,1.4)}
  if(w==='Obsidianzahn'&&R.kombo>=20&&R.kombo%10===0)halbes();if(w==='Schlüssel des Abgrunds'&&alle(7)){raeume([0]);wackel(1.6);ton('pauke',.8,.6);R.GR.push({a:'riss',t:0,d:.6});bossNah(1)}
  if(w==='Blutrichter'&&alle(8)||w==='Siegelhammer'&&alle(6))R.dop=1;if(w==='Dreißig Silberlinge'&&alle(10))geld(PX+40,G0-R.y-50,0,1);
  if(B){if(w==='Dainsleif')B.blut_=Math.min(5,(B.blut_||0)+1);if(w==='Gáe Bulg'||w==='Haizahnschwert')R.GR.push({a:'nach',t:0,d:.35,s:R.WA.d*.3})}
  const z=rnd(),M=(p,f)=>{if(z<p&&!R.GR.some(g=>g.big))f()};
  if(w==='Ruyi Jingu Bang')M(.19,()=>{const r=z<.04;R.GR.push({a:'stab',t:0,d:r?1.2:.6,l:r?[m,Math.min(2,m+1)]:[m],y:G0-EB[m]-(r?34:0),h:r?62:26,big:1});ton('hieb2',1,.6);wackel(r?2:1)});
  if(w==='Lügennase')M(.09,()=>R.GR.push({a:'stab',holz:1,t:0,d:.9,l:[m],y:G0-EB[m],h:14,big:1}));
  if(w==='Wurzelzange')M(.08,()=>R.GR.push({a:'biss',t:0,d:.8,x:PX+170,l:[0,1],b:120,big:1}));
  if(w==='Mörserstößel')M(.09,()=>[0,1,2].forEach(i=>R.GR.push({a:'fuss',t:-.35*i,d:.5,x:PX+90+i*110,l:[0,1],b:46,n:'huhnfuss',big:1})));
  if(w==='Kettenrute')M(.09,()=>{const L=naechste(4,PX,W);L.forEach(q=>toete(q,-160));schiess('roll',[0],{x:PX+40,y:G0-20,n:99,vx:420,q:'schelle'});ton('hebel')});
  if(w==='Rückgratpeitsche')M(.10,()=>schiess('roll',[0],{x:PX+20,y:G0-26,vx:480,q:'kuerbis',rueckM:1}));
  if(w==='Lehmfaust'&&R.kombo>=15)M(.08,()=>{R.stampf=2;meldeK('Emet!');wackel(1.6)});
  if(w==='Naginata der Köpfe')M(.07,()=>{R.GR.push({a:'schnitt',t:0,d:.45,l:[0,1],big:1});R.stop=.12});
  if(w==='Fadenspindel')M(.06,()=>{const L=naechste(6,PX,W);R.GR.push({a:'faden',t:0,d:.4,P:L.map(q=>[ex(q),G0-EB[q.l]]),E:L,big:1})});
  if(w==='Völlergabel')M(.06,()=>{let k=0;for(const q of R.E)if(!q.z&&ex(q)<W){k++;toete(q,-120)}R.fr=(R.fr||0)+k;if(R.fr>=6){R.fr-=6;halbes()}R.GR.push({a:'sog',t:0,d:.6,big:1});ton('pauke',.8,.5)});
}
function komboKraft(){const k=R.kombo,f=R.fk;if(!k)return;const g=(n)=>k%n===0;if(f==='reissen'&&g(12)){const q=naechste(1)[0];if(q){R.GR.push({a:'kralle',t:0,d:.25,x:ex(q),y:G0-EB[q.l]});toete(q,30)}else bossNah(1)}
  if(f==='klang'&&g(10)){schiess('welle',[0,1,2],{gr:3,weite:300});ton('glocke',.3,1.8)}if(f==='stein'&&g(15))versteinere(6);if(f==='boden'&&g(20)){raeume([0]);wackel(1);ton('pauke',.6,.9)}if(SP.fig===36&&g(15)){R.kt+=1.5;R.blitz2=.2}}
function versteinere(n){for(const q of naechste(n,PX+30,W+80))q.st=3;ton('schild',.6,.6)}
function schutz(n,wo){if(R.fk==='parade'&&R.at>=0&&R.at<.17||R.wn==='Nagelring'&&R.at>=0&&R.at<.17){R.inv=.7;ton('schild',1);wackel(.6);blut(PX+26,G0-R.y-40,18,'#ffe8a0');meldeK('Abgewehrt!');return 1}
  if(R.schW>0){R.schW--;R.inv=1;ton('schild');wackel(.8);blut(PX+10,G0-R.y-40,24,'#d8c890');meldeK('Abgeprallt');return 1}if(R.sch2>0){R.sch2--;R.inv=1;ton('schild');wackel(.8);blut(PX+10,G0-R.y-40,24,'#ffd070');meldeK('Abgeprallt');return 1}
  if(R.wn==='Madu'&&(R.maduT||0)<=0){R.maduT=20;R.inv=.8;ton('schild');meldeK('Abgefangen');return 1}if(R.stampf>0||R.alb>0)return 1;return 0}
function landeKraft(){R.landK=1;R.landK1=1;if(R.fk==='riese'&&R.luftT>.75){wackel(1.1);ton('pauke',.5,1.1);for(const e of R.E)if(!e.z&&!e.l&&ex(e)<PX+130&&ex(e)>PX-20)toete(e,40)}if(R.tn==='Qilin')for(const e of R.E)if(!e.z&&!e.l&&ex(e)<PX+110&&ex(e)>PX-20){toete(e,20);R.PT.push({x:PX+40,y:G0-4,vx:120,vy:-90,l:.4,c:'#ffd060'})}}
function urneKraft(u){if(R.tn==='Alberich')R.alb=1;if(R.gold<=0&&!R.boss&&R.mod!=='tag'&&!R.goldWar&&rnd()<.035)goldland()}
// ---- Goldland: 22 Sekunden ohne Loecher, jeder Gegner ist Geld. Ein Treffer fuehrt zurueck
function goldland(){R.gold=22;R.goldM=0;R.goldWar=1;R.L=R.L.filter(p=>p[0]<R.D);R.E=R.E.filter(e=>ex(e)<W);R.bis=Math.max(R.D+700,R.bis);meldeK('Goldland',2.2);ton('gewinn');const v=tempo(),x0=R.D+700;for(let t=0;t<19;t+=rnd(.4,.7))R.E.push({l:rnd()<.45?0:rnd()<.6?1:2,d:x0+t*v,ph:rnd(9),z:0});R.V=R.V.filter(u=>u.d<R.D+400);R.bis=x0+20*v}
function goldEnde(){R.gold=0;R.inv=1.6;R.E=R.E.filter(e=>ex(e)<PX+40);R.blitz2=.3;meldeK('Zurück zur Urne');SP.st.gold=(SP.st.gold||0)+R.goldM;ton('urne');return true}
function kraftSchritt(dt){const B=R.boss;R.mkT-=dt;R.blitz2-=dt;if(R.gold>0){R.gold-=dt;if(R.gold<=0)goldEnde()}if(R.alb>0){R.alb-=dt;if(Math.random()<.4)R.PT.push({x:PX+rnd(-20,20),y:G0-R.y-rnd(70),vx:0,vy:-60,l:.4,c:'#ffd860'})}if(R.maduT>0)R.maduT-=dt;R.gleit=R.y>0&&R.vy<0?(R.gleit??.9)-(R.halt?dt:0):.9;
  for(const p of R.L)if(!p[2]&&p[0]+p[1]<R.D){p[2]=1;R.lo=(R.lo||0)+1;SP.st.loch++;if(!R.dopp)R.lo1=(R.lo1||0)+1;if(p[1]>140){R.breit=(R.breit||0)+1;if(!p.br||p.br.t<0)R.breitO=(R.breitO||0)+1}}
  if(B&&B.blut_&&!B.tot&&B.ph!=='karte'){B.bt_=(B.bt_||0)+dt;if(B.bt_>1){B.bt_=0;B.hp-=.22*B.blut_;blut(B.x,G0-B.z-60,6);if(B.hp<=0)bossTreffer(.1,B.x,G0-B.z-50)}}
  if(R.fk==='leber'){R.leb=(R.leb||0)+dt;if(R.leb>60){R.leb=0;if(R.herz<R.max){R.herz++;ton('gewinn',.4,1.3)}}}
  if(R.stampf>0){R.stampf-=dt;for(const e of R.E)if(!e.z&&e.l<2&&ex(e)>PX-40&&ex(e)<PX+90)toete(e,60)}
  if(R.wn==='Kladenez'&&!R.an&&R.at>.5&&R.at<900||R.wn==='Kladenez'&&R.at<0){const q=naechste(1,PX,PX+reich_()+16)[0];if(q&&Math.abs(EB[q.l]-R.y-33)<34&&!R.kl_){R.kl_=q;if(rnd()<.5)schlage()}else if(!q)R.kl_=0}
  // Haustier
  const t=R.tn;if(t){R.ty.push(R.y);if(R.ty.length>10)R.ty.shift();R.tt=(R.tt||0)+dt;if(t==='Kerberos'&&R.tt>9){const q=naechste(1,PX,W-100)[0];if(q){R.tt=0;R.GR.push({a:'kralle',t:0,d:.25,x:ex(q),y:G0-EB[q.l]});toete(q,20)}}if(t==='Basilisk'&&R.tt>14){R.tt=0;versteinere(3)}if(t==='Baku'&&R.tt>9&&B){const o=B.O.find(o=>['flug','rollt','boden','bume'].includes(o.a)&&o.x<PX+190&&o.x>PX);if(o){R.tt=0;o.weg=1;ton('landung',.8,.7);blut(o.x,o.y,14,'#c0a0ff')}}if(t==='Phönix'&&R.kz-(R.ph_||0)>=3){R.ph_=R.kz;const q=naechste(1,PX,PX+300)[0];if(q)R.GR.push({a:'brand',t:0,d:.3,e:q})}}
  // Eigene Geschosse
  for(const o of R.PG){o.t+=dt;o.x+=o.vx*dt;if(o.rueck&&o.x>PX+380){o.vx=-o.vx;o.rueck=0;o.zu=1}if(o.rueckM&&o.x>W-40){o.vx=-460;o.rueckM=0;o.ls=[1];o.y=G0-EB[1];o.zu=1}if(o.weite&&o.x>PX+o.weite||o.x>W+50||(o.zu&&o.x<PX))o.weg=1;
    for(const e of R.E)if(!o.weg&&!e.z&&o.ls.includes(e.l)&&Math.abs(ex(e)-o.x)<20){toete(e,o.vx*.1);if(--o.n<=0)o.weg=1}if(o.a==='zurueck'){for(const e of R.E)if(!e.z&&Math.abs(ex(e)-o.x)<18&&Math.abs(G0-EB[e.l]-o.y)<30){toete(e,40);o.weg=1}}if(!o.b&&offen(B)&&Math.abs(o.x-B.x)<34){o.b=1;bossTreffer(o.d,o.x,o.y);if(o.n<9||o.a==='zurueck')o.weg=1}}
  R.PG=R.PG.filter(o=>!o.weg);
  for(const g of R.GR){const a=g.t;g.t+=dt;if(g.t<0)continue;const u=g.t/g.d;if(a<=0&&g.t>0&&['saeule','fuss','biss'].includes(g.a)){ton('pauke',.5,1.1);wackel(1.1)}
    if(g.a==='brand'){if(g.e.z&&!g.z)g.t=g.d;else if(u>=1&&!g.z){g.z=1;toete(g.e,10)}}
    if(['saeule','fuss','biss'].includes(g.a)&&(g.a!=='biss'||u>.45)&&u<.8){for(const e of R.E)if(!e.z&&g.l.includes(e.l)&&Math.abs(ex(e)-g.x)<g.b)toete(e,20);if(!g.bz&&offen(B)&&Math.abs(B.x-g.x)<g.b+50){g.bz=1;bossTreffer(g.a==='fuss'?1.2:2.4,g.x,G0-60)}}
    if(g.a==='stab'){const x1=PX+30+(W-PX)*Math.min(1,g.t/.12);g.x1=x1;for(const e of R.E)if(!e.z&&g.l.includes(e.l)&&ex(e)<x1&&ex(e)>PX)toete(e,60);if(!g.bz&&offen(B)&&B.x<x1){g.bz=1;bossTreffer(2.6,B.x,g.y)}if(R.y>3)R.vy=Math.max(R.vy,20)}
    if(g.a==='schnitt'&&!g.z){g.z=1;raeume(g.l);bossNah(2.6)}if(g.a==='faden'&&u>.7&&!g.z){g.z=1;g.E.forEach(q=>toete(q,0));bossNah(2)}if(g.a==='nach'&&u>=1&&!g.z){g.z=1;if(offen(B))bossTreffer(g.s,B.x-10,G0-B.z-60)}}
  R.GR=R.GR.filter(g=>g.t<g.d)}
function hebe(){R.vy=690;R.jp=2;R.jt=0;R.rt=0;R.ja='dopp';if(R.y<1)R.y=1;R.dopp=1;R.spr=1;R.halt=1;R.rel=0;R.sw=0;R.hebT_=.8;ton('doppel',.8,.8)}
// ---- Zeichnen der Kraefte (auf der Spielflaeche S)
function kraftBild(){for(const o of R.PG){const x=o.x,y=o.y;if(o.a==='welle'){for(const l of o.ls){const Y=o.ls.length>1?G0-EB[l]:y;for(const [c,b] of[[R.wf[0],8],[R.wf[1],5],[R.wf[2],2]]){S.strokeStyle=c;S.lineWidth=b;S.beginPath();S.ellipse(x-14,Y,16,28,0,-1.2,1.2);S.stroke()}}}
    else if(o.a==='wurf'){const v=WV[R.wn],i=da('wa'+v.i);if(i){S.save();S.translate(x|0,y|0);S.rotate(o.t*22);const g=.3;S.drawImage(i,-i.width*g/2,-i.height*g/2,i.width*g,i.height*g);S.restore()}}
    else if(o.a==='pfeil'){S.fillStyle='#6a4a18';S.fillRect(x-22|0,y-1|0,24,3);S.fillStyle='#ffd860';S.fillRect(x-20|0,y|0,26,1);S.fillStyle='#fff4c0';S.fillRect(x+2|0,y-2|0,6,5)}
    else if(o.a==='kugel'){S.fillStyle='#ffe0a0';S.fillRect(x-14|0,y-1|0,18,3)}
    else if(o.a==='geist'){const q=neuGeist(o);S.globalAlpha=.7;S.fillStyle='#9ad8d0';S.beginPath();S.ellipse(x,y,9,12,0,0,7);S.fill();S.fillStyle='#e8fff8';S.beginPath();S.ellipse(x+1,y-2,6,7,0,0,7);S.fill();S.fillStyle='#143034';S.fillRect(x-2|0,y-4|0,3,3);S.fillRect(x+3|0,y-4|0,3,3);S.fillRect(x|0,y+2|0,4,1);for(let k=0;k<4;k++){S.fillStyle='#9ad8d0';S.fillRect(x-14-k*7|0,y-4+k*3+3*sin(o.t*20+k)|0,8,2)}S.globalAlpha=1}
    else if(o.a==='roll'||o.a==='zurueck'){const [i,q]=gsch(o.q||o.n,T*18);spr(S,i,q,x,y)}}
  for(const g of R.GR){if(g.t<0)continue;const u=g.t/g.d;if(g.a==='blitz'){const P=g.P;for(const [c,b] of[['#3a5ac8',5],['#a8d0ff',3],['#ffffff',1]]){S.strokeStyle=c;S.lineWidth=b;S.beginPath();P.forEach(([x,y],i)=>{if(!i)S.moveTo(x,y);else{const [a,d]=P[i-1];S.lineTo((a+x)/2+rnd(-9,9),(d+y)/2+rnd(-12,12));S.lineTo(x,y)}});S.stroke()}}
    else if(g.a==='brand'&&!g.e.z){const x=ex(g.e),y=G0-EB[g.e.l];for(let k=0;k<9;k++){S.fillStyle=['#d8541c','#ffa030','#fff0a0'][k%3];S.fillRect(x+rnd(-14,14)|0,y+rnd(-26,14)|0,3,4)}}
    else if(g.a==='saeule'||g.a==='fuss'){const [i,q]=gsch(g.n,0),h=g.a==='fuss'?1:Math.min(1,u*5,(1-u)*4);if(i&&q){if(g.a==='fuss'){const y=G0+4-160*(1-gl(u*4))-120*gl((u-.7)/.3);S.drawImage(i,q[0],q[1],q[2],q[3],g.x-q[2]*.8|0,y-q[3]*1.6|0,q[2]*1.6|0,q[3]*1.6|0)}else{const b=q[2]*1.3,H_=q[3]*2*h|0;S.drawImage(i,q[0],q[1],q[2],q[3]*h,g.x-b/2|0,G0+4-H_,b|0,H_)}}}
    else if(g.a==='biss'){const z=u<.45?gl(u/.45):1-gl((u-.7)/.3),n=9;for(const s of[0,1]){const y0=s?G0+6:G0-150,d=s?-1:1;S.fillStyle='#8a2c3a';S.fillRect(g.x-g.b|0,s?y0-26*z:y0-40+40*z|0,g.b*2,s?30*z:14);S.fillStyle='#c85a64';S.fillRect(g.x-g.b|0,s?y0-26*z:y0-30+40*z|0,g.b*2,4);for(let k=0;k<n;k++){const x=g.x-g.b+(k+.5)*g.b*2/n,h=(26+(k%3)*7)*z,y=s?y0-24*z:y0+12*z+40*(z-1);S.fillStyle=k%4===1?'#c8b078':'#f0e6cc';S.beginPath();S.moveTo(x-10,y);S.lineTo(x+10,y);S.lineTo(x+3,y+d*h*1.9);S.lineTo(x-3,y+d*h*1.9);S.fill()}}}
    else if(g.a==='stab'){const z=Math.min(1,(1-u)*6),h=g.h*z,y=g.y-h/2;[[g.holz?'#4a3020':'#17141c',1],[g.holz?'#8a5c34':'#3c3844',.72],[g.holz?'#b88850':'#6a6474',.3]].forEach(([c,k])=>{S.fillStyle=c;S.fillRect(PX+20,y+h*(1-k)/2|0,g.x1-PX-20,Math.max(1,h*k|0))});S.fillStyle=g.holz?'#4a7a3a':'#e0a838';for(let x=PX+30;x<g.x1;x+=g.holz?46:90)S.fillRect(x|0,y-2|0,g.holz?5:14,h+4|0);if(!g.holz)S.fillRect(g.x1-18|0,y-3|0,18,h+6|0)}
    else if(g.a==='ring'){S.strokeStyle='#ffb050';S.lineWidth=5*(1-u);S.beginPath();S.arc(g.x,g.y,30+170*u,0,7);S.stroke()}
    else if(g.a==='riss'){S.fillStyle='#0a0408';for(let x=PX-20;x<W;x+=14)S.fillRect(x,G0-4-(10+((x*7)%13))*sin(u*PI)|0,12,16);S.fillStyle='#e8541c';for(let x=PX;x<W;x+=22)S.fillRect(x,G0+2,9,3)}
    else if(g.a==='schnitt'){S.strokeStyle='#fff';S.lineWidth=5*(1-u);S.beginPath();S.moveTo(PX,G0-8);S.lineTo(W,G0-140);S.stroke();S.fillStyle=`rgba(20,8,30,${.4*(1-u)})`;S.fillRect(0,0,W,H)}
    else if(g.a==='faden'){S.strokeStyle='#f4f0e8';S.lineWidth=1.5;S.beginPath();for(const p of g.P){S.moveTo(PX+20,G0-R.y-40);S.lineTo(lerp(p[0],PX+180,gl(u*1.4-.4)),p[1])}S.stroke()}
    else if(g.a==='sog'){for(let k=0;k<5;k++){S.strokeStyle=['#1a0a24','#4a2a6a','#8a5ab0'][k%3];S.lineWidth=5;S.beginPath();S.arc(PX+10,G0-R.y-36,(1-((u+k*.2)%1))*330,0,7);S.stroke()}}
    else if(g.a==='kralle'){S.strokeStyle='#fff0dc';S.lineWidth=3*(1-u);for(const d of[-9,0,9]){S.beginPath();S.moveTo(g.x-16,g.y-20+d);S.lineTo(g.x+18,g.y+12+d);S.stroke()}}}}
const neuGeist=()=>0;
function tierBild(){if(!R.tn)return;const q=D.tiere[R.tn];if(!q)return;const i=da('t_'+q.i);if(!i)return;const fl=['Hugin','Phönix','Quetzalcoatl','Alebrije','Pegasus'].includes(R.tn),l=loch(R.D-90),y=fl?26+(R.ty[0]||0)*.8+4*sin(T*3):Math.max(R.ty[0]||0,l?34*sin(cl((R.D-90-l[0])/l[1],0,1)*PI)+6:0),t=q.t[(T*q.tk*16|0)%16];if(R.ende&&R.tod!=='sieg'&&R.ts>1)return;spr(S,i,t,PX-74,G0-y);glocke(t,PX-74,G0-y)}
// ---------------------------------------------------------------- Boss
function bossStart(bb){let n=null,b=bb??(rnd()<.5?0:1),g=-1;
  if(R.mod==='sp'&&R.gehN!==undefined){g=R.gehN;n='x'+g}else {if(!D[`b${R.w}_${b}`])b=0;n=`b${R.w}_${b}`}const d=D[n];R.E=R.E.filter(e=>e.z);
  R.boss={n,d,g,b,w:R.w,hp:0,x:840,z:0,ph:'karte',t:0,rund:0,k:-1,s:0,O:[],vz:0,treff:0,blitz:0,stoss:0,haft:0,siegel:d.ns,q:[],heil:1,h0:R.herz,t0:R.zt,sb:0};
  R.boss.max=Math.round((g>=0?Math.max(26,Math.min(GEH[g].hp,WR().hp*1.1)):WR().hp)*(1+.45*R.kreis)*(R.fx.bhp||1)*(hatG('demut')?1.2:1));R.boss.hp=R.boss.max;R.GB=(g>=0?['q'+n]:[]).concat(['q'+R.w,'ql'+R.w],GXB).filter(n=>D[n]);musik(LW_(R.w,1));ton('pauke')}
// Vor dem Boss wird gelost, ob sich ein geheimer Boss dazwischenschiebt
function geheimLos(){R.gehN=undefined;if(R.mod!=='sp')return;const p=.03+.005*SP.pech;if(rnd()<p){SP.pech=0;const o=GEH.map((q,i)=>i).filter(i=>!SP.geh[i]),i=o.length&&rnd()<.85?wahl(o):rnd(GEH.length)|0;js('x'+i).then(J=>{for(const k in J)if(J[k])D[k]=J[k];return Promise.all([bild('x'+i),D['qx'+i]?bild('qx'+i):0])}).then(()=>{if(R&&!R.boss)R.gehN=i}).catch(()=>{})}else SP.pech++}
const RX=500,TF_=()=>{const w=R.mod==='sp'?R.w:R.w-1;return Math.min(1.3,(.64+.055*w)*(1+.08*R.kreis))*(R.fk==='warnung'?.86:1)*(R.fx.btf||1)*(hatG('blut')?1.15:1)*(R.zakt&&R.zakt.id==='uhr'?.3:1)};   // Tempo der Geschosse, hoehere Welten schneller
function bossTreffer(sch,x,y,hieb){const B=R.boss;if(!B||B.tot)return;sch=schaden(sch,hieb);B.hp-=sch;if((R.fk==='henker'&&B.hp<B.max*.08)||(B.hp<B.max*(R.wn==='Harpe'?.1:R.wn==='Ngulu'?.08:0)))B.hp=0;if(!hieb&&R.zakt)SP.st.zau++;B.blitz=.06;B.stoss=8;B.letzt=T;ton('bosstreffer',.75,rnd(.9,1.1));blut(x,y,22);wackel(.7);kombo(B.hp<=0&&R.fk==='verrat'?5:1);if(hieb)trefferKraft(null,B);const s=Math.ceil(B.hp/B.max*B.d.ns);B.letztS=0;if(s<B.siegel&&B.hp>0){B.siegel=s;B.letztS=1;B.bruch=1.1;ton('siegel');wackel(1.6);for(let i=0;i<46;i++){const a=i*.1366;R.PT.push({x,y,vx:cos(a)*rnd(120,320),vy:sin(a)*rnd(120,280)-60,l:rnd(.5,1),c:'#ffe28c'})}geld(x,y,0,1)}
  if(B.hp<=0){B.tot=.001;R.O=[];B.O=[];ton('siegel',1,.7);musik('');wackel(2.4);R.stop=.12;R.inv=9}}
// Der Boss ist in jeder Phase verwundbar, sobald er im Bild ist. Ob etwas trifft, entscheidet nur die Reichweite
const offen=B=>!!B&&!B.tot&&B.ph!=='karte'&&B.x>-60&&B.x<W-20&&B.z>-60;
const ersatz=()=>{for(const g of R.GB){const a=D[g]&&Object.keys(D[g].a);if(a&&a.length)return [a[0]]}return ['feuer']};
function schuss(o){R.boss.O.push(Object.assign({t:0,r:16,b:0,hz:R.mod==='hp'&&['rollt','boden','strahl','faellt','waechst'].includes(o.a)?2:1},o))}
function fern(B,dt){        // drei Fernangriffe, jeder mit eigenem Bild
  const k=B.k,art=B.d.art[k][0],s=B.s,p=B.s-dt,n=B.d.s[k].length?B.d.s[k]:ersatz(),bei=t=>p<t&&s>=t,q=B.d.q[k],sx=B.x-q[0],sy=G0-B.z+q[1];
  const f=TF_();
  const ziel=()=>{let l=0;if(R.fk==='spaet'&&rnd()<.5)return rnd(3)|0;EB.forEach((e,i)=>{if(Math.abs(e-R.y-33)<Math.abs(EB[l]-R.y-33))l=i});return l};
  if(art==='geschoss'||art==='wechsel')for(let i=0;i<(art==='wechsel'?4:3);i++)if(bei(.05+i*(art==='wechsel'?.46:.56))){let l=ziel();if(rnd()<.35)l=rnd(3)|0;if(l===B.ll&&rnd()<.5)l=(l+1)%3;B.ll=l;schuss({n:n[i%n.length],x:sx,y:sy,sy,sx,l,vx:-(art==='wechsel'?440:400)*f,a:'flug'});ton('warnung',.5,1.4)}
  if(art==='welle')for(const t of[0,.95])if(bei(t)){schuss({n:n[0],x:sx-20,y:G0-14,vx:-400*f,a:'boden',r:20,h:30});wackel(1);ton('pauke',.5)}
  if(art==='felsen')for(const t of[0,.85])if(bei(t)){schuss({n:n[0],x:sx-30,y:G0-18,vx:-330*f-20,a:'rollt',r:16,h:30});ton('pauke',.4,1.3)}
  // Haende und Saeulen laufen als eine Reihe auf dich zu. Nur die unter dir trifft, ein Sprung genuegt
  if((art==='griff'||art==='saeulen')&&bei(-.45))for(let i=0;i<7;i++)schuss({n:n[0],x:PX+240-i*48,y:G0,a:'waechst',w:.6/f+i*.13,d:.28,r:14,h:30,ph:i*3});
  if(art==='bumerang'&&bei(0)){schuss({n:n[0],x:sx,y:sy,sx,sy,a:'bume',r:18,f});ton('hieb0')}
  if(art==='meteor'||art==='regen'){const L=art==='meteor'?[-.45,.45]:[-.45,.65];L.forEach((t,i)=>{if(bei(t))schuss({n:n[0],x:PX+(art==='meteor'?150:120+40*(i%2)),y:-30,a:'faellt',w:.6/f,l2:B.d.l[k]&&B.d.l[k]!=='steckt'?B.d.l[k]:n[0],r:18,h:34,sch:art==='meteor'?250:40})})}
  if(art==='ring')for(const t of[0,.95])if(bei(t)){schuss({n:n[0],x:sx-20,y:G0-14,vx:-390*f,a:'boden',r:20,h:30});ton('glocke',.35,1.5)}
  if(art==='ring')for(const t of[.48,1.43])if(bei(t))schuss({n:n[n.length-1],x:sx,y:sy,sy,sx,l:2,vx:-390*f,a:'flug'});
  if(art==='bodenbruch'&&(bei(-.45)||bei(1.4)))for(let i=0;i<6;i++)schuss({n:n[0],x:PX+230-i*48,y:G0,a:'waechst',w:.6/f+i*.12,d:.28,r:14,h:30,ph:i*3});
  if(art==='schrift'){const o=B.ord&&B.or===B.rund+'_'+k?B.ord:(B.or=B.rund+'_'+k,B.ord=[0,1,2].sort(()=>rnd()-.5));[0,.5,1].forEach((t,i)=>{if(bei(t)){schuss({n:n[i%n.length],x:sx,y:sy,sy,sx,l:o[i],vx:-420*f,a:'flug'});ton('warnung',.4,1.2+i*.2)}})}
  if(art==='maeuler')for(const t of[0,1])if(bei(t)){const l=rnd(3)|0;for(const q of[0,1,2])if(q!==l)schuss({n:n[q%n.length],x:sx,y:sy,sy,sx,l:q,vx:-360*f,a:'flug'});wackel(.7);ton('pauke',.4,1.3)}
  if(art==='spiegel'){B.sp=s>-.5&&s<1.6?1:0;[0,.55,1.1].forEach((t,i)=>{if(bei(t)){const l=rnd()<.6?ziel():rnd(3)|0;schuss({n:n[i%n.length],x:sx-40*(i%2),y:sy,sy,sx,l,vx:-400*f,a:'flug'});ton('warnung',.5,1.5)}})}else B.sp=0;
  if(art==='ruf')[[0,1],[.55,0],[1.1,2],[1.5,0]].forEach(([t,l])=>{if(bei(t)){R.E.push({l,x:W+40,d:0,vx:-360*f,ph:rnd(9),z:0});ton('taube',.4,.6)}});
  if(art==='strahlh'&&bei(-.55)){const l=1+(rnd(2)|0);schuss({a:'strahl',x:sx,y:G0-EB[l],l,w:.6/f,d:.34,n:n[0],n2:n[n.length-1]});ton('warnung')}
  if(art==='horde')[[.0,0],[.42,1],[.9,2],[1.35,1],[1.6,0]].forEach(([t,l])=>{if(bei(t))R.E.push({l,x:W+50,d:0,vx:-390*f,ph:rnd(9),z:0})});
  if(art==='strahlt'&&bei(-.55)){schuss({a:'strahl',x:sx,y:G0-28,w:.6/f,d:.3,n:n[0],n2:n[1]});ton('warnung')}
}
// Ein Angriff beginnt erst, wenn vom letzten nichts mehr unterwegs ist: keine gerufenen Gegner, keine Geschosse
const besetzt=B=>R.E.some(e=>!e.z&&ex(e)>PX-34&&ex(e)<W+90)||B.O.some(o=>!o.weg&&(['waechst','strahl','bume'].includes(o.a)||(o.xx??o.x)>PX-26));
function bossSchritt(dt){const B=R.boss,F=B.d;B.t+=dt;B.blitz-=dt;B.stoss*=.86;if(B.bruch>0)B.bruch-=dt;B.haft=0;
  if(B.tot){B.tot+=dt;if(B.tot>.25&&Math.random()<.5)blut(B.x+rnd(-60,60),G0-B.z-rnd(20,130),10);if(B.tot>1.7&&!B.lohn){B.lohn=1;broesel(B.n,B.d.t[B.d.a.ruhe[0]+(T*13|0)%12],B.x,G0-B.z,0,.7);ton('urne',1,.6);geld(B.x>400?400:B.x,G0-80,0,3+Math.min(12,R.w),2+Math.min(9,R.w));heile(1);R.bosse++;bossSieg(B);ton('gewinn');wackel(1.5)}if(B.tot>3.4)weiter();return}
  if(B.ph==='karte'){if(B.t>2.5){B.ph='rein';B.t=0}return}
  if(B.ph==='rein'){B.x=lerp(840,RX,gl(B.t/1));B.z=24*F.flug;if(B.t>1.2){B.ph='fern';B.k=0;B.s=-.75;B.sag=1.6}return}
  if(B.ph==='fern'){const halt=(B.s<=-.74||B.s>=2.29)&&besetzt(B)&&(B.wz=(B.wz||0)+dt)<4;if(!halt){B.s+=dt;B.wz=0}B.sag-=dt;const hz=24*F.flug+(F.flug?4*sin(T*3):0);B.z+=(hz-B.z)*.1;B.x+=(RX-B.x)*.1;fern(B,dt);if(B.s>1.75){if(B.k<2){B.k++;B.s=-.75;B.sag=1.6}else if(B.s>2.3){B.ph='nah';B.k=-1;B.t=0;B.i=0;plan(B)}}return}
  // Nahphase: Anlaeufe, dann haengt man an ihm
  const q=B.q[B.i];if(!q){B.ph='rein';B.t=.2;B.x=840;B.rund++;return}
  if(B.t===dt||B.neu!==B.i){B.neu=B.i;B.gt=0;if(q.a==='sturm'){ton('pauke',.7,.9);B.warn=.0}}
  const u=B.t/q.d;q.p(B,u,dt);B.nahkampf=q.a!=='weg';if(q.a==='haft')B.haft=1;if(u>=1){if(q.a==='haft'&&B.letztS)R.siegelL=1;B.letztS=0;B.i++;B.t=0}
}
function plan(B){const F=B.d,NX=PX+F.nah,hoe=F.flug?[0,38,72]:F.weg==='seil'?[0,30,60]:[0,0,0],oben=F.weg==='sturz'||F.weg==='decke',tele=F.weg==='tele',v=1+B.rund*.08,P=[];
  const sturm=(e,von,nach,d)=>P.push({a:'sturm',d:d/v,p:(b,u)=>{const h=hoe[e];b.x=lerp(von,nach,u);b.z=F.weg==='sprung'?150*sin(u*PI)*(e===2?1:0):F.weg==='seil'?90*Math.abs(cos(u*PI)):h;if(Math.random()<.5&&b.z<8)R.PT.push({x:b.x+rnd(-50,50),y:G0-2,vx:rnd(-90,40),vy:rnd(-120,-40),l:.4,c:wahl(['#6a5c50','#8a7a68','#4a4038'])});if(u<.5)wackel(.25)}}),weg=d=>P.push({a:'weg',d,p:b=>{b.x=-900}});
  P.push({a:'holt',d:.55,p:(b,u)=>{b.x=RX+26*gl(u);b.sag=0}});
  sturm(F.flug?2:F.weg==='sprung'?0:1,RX+26,-210,.95);weg(.75);sturm(1,-190,W+170,1.5);weg(.5);
  if(oben)P.push({a:'auf',d:.55,p:(b,u)=>{b.x=NX+30;b.z=300*(1-gl(u));if(u>.93&&!b.kn){b.kn=1;wackel(1.4);ton('pauke',.6,.8);R.PT.push(...staub(14).map(p=>(p.x+=110,p)))}}});else if(tele)P.push({a:'auf',d:.4,p:(b,u)=>{b.x=NX+20;b.z=F.flug?20:0;b.fl=1-u}});else if(F.weg==='taucht')P.push({a:'auf',d:.45,p:(b,u)=>{b.x=NX+40;b.z=-190*(1-gl(u))}});else P.push({a:'kommt',d:1.05,p:(b,u)=>{b.x=lerp(W+170,NX+10,1-(1-u)**2);b.z=F.flug?lerp(60,8,u):0}});
  P.push({a:'haft',d:3.1,p:(b,u,dt)=>{b.x=NX+10*u+22*sin(u*9)*Math.min(1,u*5);b.z=(F.flug||F.weg==='seil'||F.weg==='taucht'?56:26)*gl((u-.25)/.6);b.haft=1}});
  P.push({a:'rueck',d:.7,p:(b,u)=>{b.x=lerp(NX+10,W+200,u*u);b.z=lerp(b.z,24*F.flug,.1)}});B.q=P}
function weiter(){if(R.einsF)R.einsOk=1;       // Geluebde waehlen, naechste Welt oder geschafft
  R.MZ=[];R.PG=[];R.GR=[];R.boss=null;R.inv=2.5;R.zakt=null;if(R.auf){R.aufN++;SP.best.auf=Math.max(SP.best.auf||0,R.aufN);R.wahl=geluebdeWahl();geh('geluebde');return}if(R.mod==='hp'){R.geschafft=1;R.ende=.001;R.tod='sieg';return}
  if(R.w===8){if(R.kreis===0||!R.weiterK){geh('erloesung');return}}
  R.wahl=geluebdeWahl();geh('geluebde')}
function naechsteWelt(){const w=naechsteW();if(w===(R.auf?9:0))R.kreis++;R.gsT=undefined;R.wechsel=.001;R.weiterK=0;geh('lauf');weltLaden(w).then(()=>{R.w=w;R.GB=['q'+w,'ql'+w].filter(n=>D[n]).concat(GXB);R.start=R.D;R.bis=R.D+1000;R.L=[];R.PK=[];R.E=[];R.V=[];R.gesch_=0;weltKraft();abschnitt();R.wechsel=0;R.titelT=3.2;R.gehT=0;musik(LW_(w));if(!R.auf){SP.welt=Math.max(SP.welt,w);if(R.kreis>=2)SP.kreis3=1}merkeLauf();pruefeAlles()}).catch(()=>{R.wechsel=0;sage('Die nächste Welt fehlt noch. Bitte online einmal ganz laden.');R.tod='sieg';R.ende=.001})}
// ---------------------------------------------------------------- ein Sechzigstel
function schritt(dt){
  if(R.stop>0){R.stop-=dt;return}
  if(R.wechsel)return;
  R.zt+=R.ende?0:dt;R.titelT-=dt;R.zn-=dt;R.blitz-=dt;if(R.inv>0)R.inv-=dt;
  const B=R.boss,v=vWelt();
  if(R.ende){R.ende+=dt;if(R.tod==='loch'){R.y+=R.vy*dt;R.vy-=2200*dt}else if(R.tod==='herz'){if(R.y>0){R.vy-=2000*dt;R.y=Math.max(0,R.y+R.vy*dt)}R.ts=R.y>2?0:(R.ts||0)+dt;const sv=R.ts?Math.max(0,1-R.ts/.95):Math.max(.35,1-R.ende);R.D+=BPS*dt*sv*.8;sterben(dt)}else R.D+=BPS*dt;teilchen(dt);if(R.ende>(R.tod==='sieg'?.8:R.tod==='herz'?3.3:1.6)){if(R.tod!=='sieg'&&!R.kerze&&R.mod!=='tag'){R.kt2=5;geh('kerze');ton('kerze')}else fertig()}return}
  if(R.herz>1)R.einsF=0;angriffWacht(B);R.jt+=dt;R.jb-=dt;R.D+=BPS*v*dt;R.met+=BPS*v*dt/M_JE;R.oT+=BPS*v*dt/M_JE;
  while(R.D+1900>R.bis)abschnitt();while(R.L.length&&R.L[0][0]+R.L[0][1]<R.D-400)R.L.shift();
  if(!B&&!R.gehT&&anteil()>teile_(R.w)*.55){R.gehT=1;geheimLos()}
  if(!B&&R.gold<=0&&anteil()>=teile_(R.w)&&R.E.every(e=>e.z||ex(e)<-40)){bossStart()}
  gesetzSchritt(dt);
  // Sprung
  if(R.y>0||R.vy>0){R.sw-=dt;const g=schwere();R.vy=Math.max(-900,R.vy-g*dt);R.y+=R.vy*dt;if(R.y>180&&R.vy>0)R.vy*=.86;if(R.y>186){R.y=186;R.vy=Math.min(0,R.vy)}R.luftT+=dt;R.lmax=Math.max(R.lmax||0,R.luftT)}
  const L=traegt(R.D)?null:loch(R.D);gefahrSchritt(dt);
  if(R.y<=0){if(L&&!(B)){R.vy=Math.min(R.vy,-60);R.y+=R.vy*dt;R.vy-=2200*dt;if(R.y<-26){if(R.zakt&&R.zakt.id==='hebung'&&R.zakt.n>0){R.zakt.n--;hebe();return}R.vy=-260;stirb('loch');return}}else{if(R.spr&&R.luftT>.1){ton('landung',.5);R.PT.push(...staub(5))}if(R.y<-3&&!L){}if(R.luftT>.1){landeKraft();if(R.ueber!==undefined&&R.D>R.ueber+0){SP.st.loch+=R.ueberN||0;R.lo=(R.lo||0)+(R.ueberN||0);if(!R.dopp)R.lo1=(R.lo1||0)+(R.ueberN||0)}R.ueber=undefined}R.y=0;R.vy=0;R.spr=0;R.dopp=0;R.drei=0;R.luftT=0;R.luftK=0;R.sw=0;if(R.jb>0){R.jb=0;springe();if(!Object.keys(FI).length)losgelassen()}}}
  // Hieb
  if(R.at>=0){R.at+=dt;if(R.puf&&R.at>=wartet())schlage()}
  if(R.an){R.an.f+=dt*(R.WA.cd<.25?76:R.WA.cd<.3?68:60);if(R.at<HIEB_Z)hiebTrifft();if(R.an.f>=15+16||(R.an.f>=22&&R.y>3))R.an=null}
  if(R.wirb)wirbeln(dt);
  if(R.kombo&&!(B&&B.ph!=='nah')){R.kt-=dt;if(R.kt<=0)R.kombo=0}
  R.phase=(R.phase+dt/R.F.cyl*12*(R.F.cyl>1?Math.min(v,1.1):v))%12;
  kraftSchritt(dt);
  // Gegner
  const uhr=R.zakt&&R.zakt.id==='uhr'?.3:1;if(uhr<1)for(const e of R.E)if(!e.vx&&!e.z)e.d+=BPS*v*dt*(1-uhr)*.8;
  for(const e of R.E){if(e.vx)e.x+=e.vx*dt*uhr;if(e.z)continue;const x=ex(e);if(x<-90){e.z=2;R.sauber=0;R.reiheM=0;R.kette=0;continue}if(x<W+20)gesehen(e.l,0);if(e.st>0){e.st-=dt;continue}if(x<PX+13&&x>PX-13&&!e.b&&(e.l===2?R.y>105&&R.y<159:e.l?R.y>44&&R.y<95:R.y<28)){e.k=(e.k||0)+1;if(R.at>=0&&R.at<HIEB_Z+.04&&!R.ende&&!R.hh){toete(e,0,1);continue}if(e.k>(R.at<0||R.at>=wartet()-.05?4:2)&&(R.gold>0?goldEnde():verletzt(1,'g')))e.b=1}else e.k=0}
  R.E=R.E.filter(e=>!e.z&&ex(e)>-95);
  for(const u of R.V){const x=PX+(u.d-R.D)*BV;u.x=x;if(u.a==='herz'&&Math.abs(x-PX)<18&&R.y<34&&!R.ende){u.weg=1;if(R.herz<R.max)heile(1);else geld(PX,G0-40,0,2);ton('gewinn',.6)}}
  R.V=R.V.filter(u=>!u.weg&&(u.x===undefined||u.x>-60));
  if(B){bossSchritt(dt);if(R.boss===B&&!R.wechsel)bossDinge(dt)}
  if(R.zakt)zauberSchritt(dt);else if(R.zu>=0)R.zu+=dt;
  teilchen(dt);R.wack*=.86;
  R.rec.push([R.y,bildnr(),R.rec.schlag?1:0]);R.rec.schlag=0;if(R.rec.length>2400)R.rec.shift();
  if(R.lehr)lehre(dt)
}
function lehre(dt){R.lt=(R.lt||0)+dt;if(R.lehr===2&&R.lt>2.5&&R.y<=0){R.lehr=3;R.lt=0}if(R.lehr===4&&R.lt>1.2){R.lehr=5;R.lt=0}if(R.lehr===5&&(R.dopp||R.lt>7)){R.lehr=0;SP.intro=1;sichern()}}
// Dauerhieb: drei schnelle Treffer hintereinander, dann dreht er sich mit der Klinge und trifft kurz alles um sich
const DAUER=.52,WFARB=[['#6a3a28','#c08a64','#f4e4cc'],['#4a5464','#a8b4c4','#ffffff'],['#4a4038','#b8a078','#fff4d8'],['#4a3a44','#a898a8','#fdf6ff'],['#4a0a12','#ac1a22','#ff9a88'],['#5a3a34','#c89a88','#ffe8dc']];
function wirbelStart(){R.wirb=DAUER;R.wirA=0;R.wirN=0;R.wirB=0;ton('doppel',.8,.7);ton('hieb2',.8,.8);wackel(.8)}
function wirbeln(dt){R.wirb-=dt;R.wirA+=dt;R.wirN-=dt;R.wirB-=dt;if(R.wirb<=0){R.wirb=0;R.serie=0;R.serT=-9;return}
  if(R.wirN<=0){R.wirN=.15;ton('hieb'+(R.wirA*7%3|0),.4,1.25)}
  const x1=PX+38+Math.max(26,reich_());for(const e of R.E)if(!e.z){const x=ex(e);if(x>PX-64&&x<x1&&Math.abs(EB[e.l]-R.y-33)<46)toete(e,30,1)}
  const B=R.boss;if(offen(B)&&R.wirB<=0&&B.x<PX+B.d.nah+46+R.reich*.4&&B.x>PX-70&&R.y<B.z+135&&R.y>B.z-75){R.wirB=.24;bossTreffer(R.WA.d*.4,PX+62,G0-R.y-34)}}
function wirbelBild(vorn){if(!R.wirb)return;const g=Math.min(1,R.wirA/.07,R.wirb/.12),cx=PX+6,cy=G0-R.y-35,rx=Math.max(52,R.reich+34)*g,ry=17*g,ph=R.wirA*19,F=R.wf;for(let i=0;i<270;i++){const a=ph-i*.018,u=1-i/270,si=sin(a);if(si>0!==vorn)continue;const co=cos(a),b=Math.max(1,(11*u*(.55+.45*Math.abs(co)))|0);for(let k=0;k<b;k+=2){const f=1-k/(b+9)*.62,x=cx+co*rx*f,y=cy+si*ry*f-co*7*g;S.fillStyle=k<2&&u>.35?F[2]:k<b*.55&&u>.2?F[1]:F[0];S.globalAlpha=Math.min(1,.25+u*1.1);S.fillRect(x|0,y|0,2,2)}}S.globalAlpha=1}
// Gleichstand geht an den Hieb: Er trifft sofort, auf der Hoehe, auf der man gerade ist, und wer ihn beruehrt, stirbt
const HIEB_Z=.2;
const trifftHoehe=(l,y)=>l===2?y>100&&y<176:l?y>34&&y<106:y<46;
function hiebTrifft(){const hy=cl(R.y,R.hy0-34,R.hy0+34),r=reich_()*(R.hh?0:1),x1=PX+30+r*1.0,hinten=['Haladie','Urumi','Flammenschwert des Cherubs'].includes(R.wn)?78:18;for(const e of R.E){if(e.z)continue;const x=ex(e);if(x>PX-hinten&&x<x1+8&&(trifftHoehe(e.l,hy)||trifftHoehe(e.l,R.y)||extraHoehe(e.l,hy,x)))toete(e,0,1)}
  if(R.hand){const re=HA.rei[R.hand.f];for(const e of R.E)if(!e.z){const x=ex(e);if(x>PX-18&&x<PX+Math.min(150,re[1]*.72)&&re[0].some(l=>Math.abs(EB[e.l]-R.y-33-(l?60:0))<40))toete(e,0,1)}}
  for(const u of R.V)if(u.a==='urne'&&u.x<x1+(u.l?14:6)&&u.x>PX-(u.l?26:20)&&(u.l?trifftHoehe(u.l,hy)||trifftHoehe(u.l,R.y):R.y<34)){const uy=u.l?EB[u.l]-14:0;if(u.l)ballonPlatz(u);u.a='';u.weg=1;R.hat=1;R.urn++;urneKraft(u);ton('urne');for(let i=0;i<9;i++)R.HF.push({n:'dinge',q:teil('dinge','scherbe'+(i%4),0),x:u.x,y:G0-14-uy,vx:rnd(-40,170),vy:rnd(-230,-60),h:2,w:rnd(6),dw:rnd(-9,9),t:0});const z=rnd();urneGeld(u.x,G0-20-uy);if(z<herzChance())R.V.push({d:u.d+230,a:'herz'});else if(z<.42)brief(u.x)}
  const B=R.boss;const HR=R.hand?Math.min(150,HA.rei[R.hand.f][1]*.72)-40:0;if(offen(B)&&B.x<PX+B.d.nah+46+Math.max(r*.3,HR)&&B.x>PX-70&&!R.tr.has(B)&&R.y<B.z+135&&R.y>B.z-75){R.tr.add(B);R.hat=1;bossTreffer(R.WA.d,PX+62,G0-R.y-34,1);R.hebT=0;if(R.y>3||B.haft){R.vy=B.haft?Math.max(R.vy,190):HUB*R.hub;R.sw=NACH;R.rel=1;R.jp=0;if(R.y<=0)R.y=.1;if(B.haft)R.dopp=0,R.spr=1}}}
function bossDinge(dt){const B=R.boss,h=R.y,ze=ZERSCHL[R.wn]&&R.at>.02&&R.at<.2;for(const o of B.O){o.t+=dt*(o.f||1)*(R.zakt&&R.zakt.id==='uhr'?.3:1);if(ze&&['flug','bume','faellt'].includes(o.a)&&!o.weg){const x=o.xx??o.x;if(x>PX-20&&x<PX+40+reich_()&&Math.abs(G0-o.y-h-33)<44){o.weg=1;ton('schild',.6,1.3);kombo();blut(x,o.y,14,'#ffe0a0');if(R.wn==='Kusanagi')R.PG.push({a:'zurueck',n:o.n,x,y:o.y,vx:520,ls:[],d:.8,t:0});continue}}let tr=0;
    if(o.a==='flug'){o.x+=o.vx*dt;const b=cl((o.x-PX-60)/Math.max(40,o.sx-PX-60),0,1)**1.6;o.y=(G0-EB[o.l])*(1-b)+o.sy*b+(o.n==='kerze'?2.5*sin(o.x/60):-10*sin(Math.min(1,Math.abs(o.x-PX)/260)*PI)*(o.x>PX));tr=Math.abs(o.x-PX-4)<14&&Math.abs(EB[o.l]-h-33)<24}
    else if(o.a==='boden'||o.a==='rollt'){o.x+=o.vx*dt;if(o.a==='rollt')o.y=G0-18-Math.abs(sin(o.t*6))*8;tr=Math.abs(o.x-PX)<16&&h<o.h}
    else if(o.a==='waechst'){const u=(o.t-o.w)/o.d;o.g=u<0?0:Math.min(1,u*5,(1-u)*4);tr=o.g>.4&&Math.abs(o.x-PX)<o.r&&h<o.h;if(o.t>o.w+o.d)o.weg=1;if(u>=0&&!o.k){o.k=1;ton('urne',.25,.7)}}
    else if(o.a==='bume'){if(o.t<.62){const b=Math.max(0,1-o.t/.2);o.x=lerp(o.sx,-60,o.t/.62);o.y=(G0-EB[1])*(1-b)+o.sy*b;tr=Math.abs(o.x-PX)<16&&Math.abs(EB[1]-h-33)<26}else if(o.t>1){o.x=-60+(o.t-1)*520;o.y=G0-22;tr=Math.abs(o.x-PX)<16&&h<32}if(o.t>2.4)o.weg=1}
    else if(o.a==='faellt'){if(o.t<o.w){const u=o.t/o.w;o.X=o.x;o.xx=o.x+(1-u)*o.sch;o.y=-30+u*(G0+12);if(u>.93&&!o.k){o.k=1;wackel(.9);ton('pauke',.45,1.2);for(let i=0;i<10;i++)R.PT.push({x:o.x,y:G0-3,vx:rnd(-90,90),vy:rnd(-160,-50),l:.4,c:wahl(['#ffb040','#d85a20','#8a3018'])})}}else{o.xx=o.x-(o.t-o.w)*238;o.g=Math.min(1,(o.t-o.w)*9,(o.w+1.0-o.t)*5);tr=Math.abs(o.xx-PX)<15&&h<o.h&&o.g>.4;if(o.t>o.w+1)o.weg=1}}
    else if(o.a==='strahl'){const u=o.t-o.w;o.an=u>=0&&u<o.d;tr=o.an&&u>.06&&(o.l?Math.abs(EB[o.l]-h-33)<30:h<25);if(o.an)wackel(.35);if(u>o.d)o.weg=1}
    if(tr&&!o.tr){if(verletzt((o.hz||1)*(R.fx.gs||1),'p'))o.tr=1}if(o.x<-90)o.weg=1}
  B.O=B.O.filter(o=>!o.weg);
  if(B.ph!=='nah')B.nahkampf=false}
function teilchen(dt){if(R.BR.length)broeselSchritt(dt);for(const p of R.PT){p.x+=(p.vx-90)*dt;p.y+=p.vy*dt;p.vy+=520*dt*aufwaerts();p.l-=dt;if(p.y>G0+3){p.y=G0+3;p.vy=0}}R.PT=R.PT.filter(p=>p.l>0&&p.x>-5);if(R.PT.length>500)R.PT.splice(0,R.PT.length-500);
  for(const h of R.HF){h.t+=dt;h.x+=(h.vx-170)*dt;h.y+=h.vy*dt;h.vy+=620*dt*(aufwaerts()<0?.12:1);if(h.w!==undefined)h.w+=h.dw*dt}R.HF=R.HF.filter(h=>h.y<H+90&&h.x>-120);
  for(const m of R.MZ){m.t-=dt;if(m.t>0){m.x+=(m.vx-60)*dt;m.y+=m.vy*dt;m.vy+=620*dt;if(m.y>G0-6){m.y=G0-6;m.vy*=-.45}}else{const u=Math.min(1,-m.t/.16);m.x+=(PX-m.x)*u*.5;m.y+=(G0-cl(R.y,0,170)-36-m.y)*u*.5;if(u>=1)m.weg=1}}R.MZ=R.MZ.filter(m=>!m.weg);R.mt-=dt;if(R.ring){R.ring.t+=dt;if(R.ring.t>.28)R.ring=null}if(R.hand){R.hand.t+=dt;if(R.hand.t>.46)R.hand=null}}
function fertig(){const neu={m:R.met>SP.best.m,k:R.hk>SP.best.k,t:0,b:R.bosse>SP.best.b};if(R.mod==='hp')SP.best.hm=Math.max(SP.best.hm,Math.floor(R.met));else SP.best.m=Math.max(SP.best.m,Math.floor(R.met));SP.best.k=Math.max(SP.best.k,R.hk);SP.best.b=Math.max(SP.best.b,R.bosse);if(R.mod==='hp')neu.m=0;SP.m+=R.muenz;SP.laeufe++;SP.lauf=null;R.neu=neu;const s=SP.st;s.mz+=R.muenz;s.m+=R.met-(R.metG||0);R.metG=R.met;s.tote+=R.toete;s.urn+=R.urn;if(R.tod!=='sieg')s.tode++;
  if(R.mod==='tag'&&SP.tag!==heute()){SP.tag=heute();s.tage++;SP.m+=500;R.neu_.push('Tagesbuße erfüllt: 500 Münzen')}
  if(R.tod==='sieg'){if(R.mod==='hp'){}else siegLauf()}
  pruefeAlles(1);sichern();if(R.brief>0){AU={z:R.brief,w:[0,1,2],t:-1,l:null,g:[]};geh('automat')}else geh('abrechnung');musik(HOME_())}
function wiederbeleben(sanft){R.kerze=sanft?R.kerze:1;R.ende=0;R.ts=0;R.lachT=0;R.herz=sanft||2;R.inv=2.4;R.an=null;R.at=-9;R.kombo=0;R.vy=0;R.y=0;R.zakt=null;const l=loch(R.D);if(l)R.D=l[0]+l[1]+14;R.spr=0;R.dopp=0;for(const e of R.E)if(ex(e)<PX+170)e.z=2;if(R.boss)R.boss.O=[];blut(PX,G0-30,40,'#ffd070');ton('kerze');ton('gewinn',.4);musik(LW_(R.w,R.boss?1:0));geh('lauf')}
let AU=null;
function zauberSchritt(dt){const z=R.zakt,Q=R.zw,B=R.boss;z.t+=dt;const alle=(l,a,b,n=99)=>{let c=0;for(const e of R.E)if(!e.z&&e.l===l&&c<n){const x=ex(e);if(x>=a&&x<=b&&x<W+6){toete(e,60);c++}}return c},bt=(x,y)=>{if(offen(B)&&z.bt<6){z.bt++;bossTreffer(Q.gabe?2.2:1,x,y);return 1}return 0};z.bt_=bt;
  if(z.id==='blut'){for(const j of z.J){j.t+=dt;if(j.t>.06&&j.t<.95){const x=PX+18+(j.t-.06)*820;for(let l=0;l<3;l++)alle(l,x-26,x+18);if(B&&!j.b&&x>B.x-20&&bt(B.x,G0-B.z-60))j.b=1}}z.J=z.J.filter(j=>j.t<1.1);if(z.t>6.3){const e=z.t-6.3,f=PX-34+60*e+430*e*e;for(let l=0;l<3;l++)alle(l,f-90,f+34);if(offen(B)&&!z.eb&&f>B.x&&B.x>0){z.eb=1;bossTreffer(2,B.x,G0-60)}if(!z.la){z.la=1;ton('blut',1,.8)}wackel(.6)}}
  if(z.id==='tauben')for(const v of z.V){const a=z.t-v.t;if(v.z===0&&a>0){v.x=-50+a*380;v.y=G0-EB[v.l]+16*sin(a*5+v.i)*(1-gl((v.x-PX)/80))-10*(1-gl((v.x-PX)/100));if(alle(v.l,v.x-8,v.x+26,1)||(offen(B)&&v.x>B.x-30&&v.x<B.x+20&&EB[v.l]<B.z+150&&EB[v.l]>B.z-20&&bt(v.x,v.y))){v.z=1;v.vy=-120;v.a=0;blut(v.x,v.y,12,'#b0b2c0')}else if(v.x>W+60)v.z=3;if(v.i%9===0&&!v.g){v.g=1;ton('taube',.5,rnd(.8,1.2))}}else if(v.z===1){v.vy+=760*dt;v.y+=v.vy*dt;v.x+=30*dt;v.a-=(4+3*v.r)*dt;if(v.y>G0-8){v.y=G0-8;v.z=2;v.a=(v.r-.5)*.3}}else if(v.z===2)v.x-=238*dt}
  if(z.id==='glocke')[.45,1.45,2.45].forEach((t,i)=>{if(z.t>=t&&z.ringe<=i){z.ringe=i+1;z.rt=0;ton('glocke',.9,1+i*.03);wackel(1.2)}});
  if(z.id==='glocke'&&z.ringe){z.rt+=dt;const r=z.rt*620;if(B)for(const o of B.O){const x=o.xx??o.x;if(Math.hypot(x-PX-110,(o.y||G0)-64)<r){o.weg=1;blut(x,o.y||G0-20,16,'#c8b090')}}}
  if(z.id==='echo'){z.i=Math.min(2399,z.t*60|0);const q=z.rec[z.i];z.q=q;if(q[2])z.ht=.2;if(z.ht>0){z.ht-=dt;for(const e of R.E)if(!e.z){const x=ex(e);if(x>PX+74&&x<PX+122+R.reich&&Math.abs(EB[e.l]-q[0]-33)<36)toete(e,40)}if(offen(B)&&B.x>PX+20&&B.x<PX+100+R.reich+B.d.nah&&z.bt<12&&z.hl!==z.i&&!(z.hs>0)){z.hs=.25;z.bt++;bossTreffer(1,B.x-20,G0-q[0]-40)}}z.hs-=dt}
  zauberNeu(z,Q,B,dt,alle);
  const dau=Q.dau;if(R.zakt&&(z.t>=dau||z.aus)){R.zakt=null;R.zu=0}}

const SZ_=id=>D.szenen&&D.szenen['sz_'+id];
function zauberStart(k){if(k.id==='hebung'){k.n=2;hebe();k.n=1}if(k.id==='tinte'){k.n=28;k.R=[]}if(k.id==='anruf'){k.F=[];k.na=.15}if(k.id==='gedeck'){k.y=G0-80;k.f=0;k.W=[]}if(k.id==='wort'){k.B=[];k.na=.35}if(k.id==='gardero')k.S=0;if(R.zw.gabe){wackel(1.8);ton('siegel',.9,.6);ton('glocke',.4,.5)}else if(!['blut','tauben','haende','echo'].includes(k.id))ton('kerze',.8,k.id==='uhr'?.5:.8);k.tr0=0}
function tinteHieb(){const k=R.zakt;if(k.n<=0)return;k.n--;const l=bahn();k.R.push({x:PX+34,y:G0-R.y-40,l,k:k.n%4,t:0});ton('taube',.25,1.6);if(k.n===0)k.aus=0}
function zauberNeu(z,Q,B,dt,alle){const bt=z.bt_,id=z.id,sz=SZ_(id);
  if(sz&&id!=='wort'){while(z.tr0<sz.tr.length&&sz.tr[z.tr0][0]<=z.t){const [,l,a,b]=sz.tr[z.tr0++];const c=alle(l,a,b);if(c&&Math.random()<.4)wackel(1);if(B&&B.x>a-40&&B.x<b+40&&z.t-(z.bz||-9)>.45&&bt(B.x,G0-B.z-60))z.bz=z.t}if(id!=='falten'&&id!=='leben'&&z.t>1&&z.t<4.6&&Math.random()<.05)wackel(.8)}
  if(id==='wort'){z.na-=dt;if(z.t>.35&&z.t<4&&z.na<=0){const e=naechste(1,PX+6,W-20).find(e=>!z.B.some(b=>b.e===e));z.na=.11;if(e)z.B.push({e,t:0,x:0,y:0});else if(offen(B)&&!z.bn){z.bn=1;z.B.push({b:1,t:0,x:B.x,y:G0-60})}}for(const b of z.B){b.t+=dt;if(b.e&&b.t<.3){b.x=ex(b.e);b.y=G0-(b.e.l?EB[b.e.l]:34)}else b.x-=120*dt;if(b.t>.26&&!b.z){b.z=1;if(b.e)toete(b.e,0);else{bt(b.x,b.y);z.bn=0}}}z.B=z.B.filter(b=>b.t<.9)}
  if(id==='tinte'){for(const v of z.R){v.t+=dt;v.x+=560*dt;v.yy=v.y+(G0-EB[v.l]-v.y)*gl(v.t/.12)+4*sin(v.t*30);if(alle(v.l,v.x-10,v.x+30,1)||(offen(B)&&v.x>B.x-20&&bt(v.x,v.yy))){v.w=1;blut(v.x+18,v.yy,14,'#22243e')}}z.R=z.R.filter(v=>!v.w&&v.x<W+60);if(z.n<=0&&!z.R.length)z.aus=1}
  if(id==='anruf'){z.na-=dt;if(z.t<4.4&&z.na<=0){const e=R.E.find(e=>!e.z&&e.l&&ex(e)>PX+20&&ex(e)<W-20&&!e.ruf);z.na=.22;if(e){e.ruf=1;z.F.push({e,t:0})}else if(offen(B)&&z.bt<6&&(B.z>10||B.d.flug)){z.F.push({b:1,t:0,x:B.x});z.na=.7}}for(const f of z.F){f.t+=dt;if(f.t<.26)f.x=f.e?ex(f.e):B?B.x:f.x;else f.x-=70*dt;f.y0=G0-(f.e?EB[f.e.l]:90)-14;if(f.t>.26&&!f.z){f.z=1;ton('hebel',.3,1.8);if(f.e)toete(f.e,0);else bt(f.x,f.y0)}}z.F=z.F.filter(f=>f.t<1.2)}
  if(id==='gedeck'){z.f-=dt;if(B)for(const o of B.O){const x=o.xx??o.x;if(!o.weg&&o.a!=='strahl'&&Math.abs(x-PX-112)<52){o.weg=1;z.f=.35;z.W.push({t:.3,n:o.n});ton('schild',.5,1.6)}}for(const e of R.E)if(!e.z&&Math.abs(ex(e)-PX-112)<40&&z.t-(z.ge||-9)>.5){z.ge=z.t;z.f=.35;toete(e,0)}for(const w of z.W){w.t-=dt;if(w.t<=0){w.w=1;const q=naechste(1,PX+120,W)[0],l=q?q.l:1;R.PG.push({a:'zurueck',n:w.n,x:PX+120,y:G0-EB[l],vx:560,ls:[],d:1.2,t:0});SP.st.zau++}}z.W=z.W.filter(w=>!w.w);const zy=R.y>60?G0-130:G0-80;z.y+=(zy-z.y)*.08}
  if(id==='hebung'&&z.n<=0&&R.y<=0)z.aus=1}
function szeneBild(id,t){const s=SZ_(id),i=da('sz_'+id);if(!s||!i)return;const f=Math.min(s.t.length-1,Math.max(0,t*s.fps|0));spr(S,i,s.t[f],PX,G0)}
function zauberNeuBild(vorn){const z=R.zakt;if(!z)return;const id=z.id,i=da('zauber2'),q=(n,k)=>teil('zauber2',n,k);
  if(!vorn){if(SZ_(id)){S.save();if(z.t>R.zw.dau-.5)S.globalAlpha=Math.max(0,(R.zw.dau-z.t)/.5);szeneBild(id,id==='orgel'?z.t*.72:z.t);S.restore()}
   if(id==='uhr'){const a=gl(z.t/.35)*(1-gl((z.t-3.9)/.5));for(let k=0;k<8;k++){const b=cl(a*1.6-.08*k,0,1);if(b>0)spr(S,i,q('sitz',0),112+k*66,66-(1-b)*170+2*sin(T*.9+k*.5))}if(a>.5){S.fillStyle='#78685a';S.fillRect(PX+130,118,58,28);S.fillStyle='#120e10';S.fillRect(PX+133,121,52,22)}}
   if(id==='gardero'){const a=gl(z.t/.4)*(1-gl((z.t-10.5)/.4)),n=Math.min(6,z.S|0);if(a>.05)dreh(i,q('mantel'+n,T*7),PX-62+4*sin(T*2),G0-92-R.y*.6,-.07*sin(T*1.7),a)}
   if(id==='hebung'){const h=R.y,a=R.vy>-120?1:Math.max(0,1+(R.vy+120)/300);if(h>8&&a>0)for(let k=0;k<9;k++){const x0=PX-34+k*9,ho=Math.max(0,(h+6-8*Math.abs(k-4))*a+8*sin(T*9+k));if(ho<10)continue;S.strokeStyle='#140e12';S.lineWidth=9;S.beginPath();S.moveTo(x0,G0+6);S.quadraticCurveTo(x0+8*sin(T*5+k),G0-ho*.5,PX+(k-4)*5,G0-ho);S.stroke();S.strokeStyle=k%2?'#96827e':'#7c7876';S.lineWidth=6;S.stroke();S.strokeStyle=k%2?'#c4b0a6':'#aca69e';S.lineWidth=2;S.stroke();spr(S,i,q('hebh'+k%3,0),PX+(k-4)*5,G0-ho-5)}}
   if(id==='tinte'&&z.t<30){const a=gl(z.t/.35);spr(S,i,q('finger',T*9),PX-52,G0-82-R.y*.6-(1-a)*90)}
   if(id==='wort'){}
  }else{
   if(id==='tinte')for(const v of z.R)spr(S,i,q('rabt'+v.k,T*20),v.x,v.yy??v.y);
   if(id==='anruf')for(const f of z.F){const y=f.t<.26?-20+(f.y0+20)*gl(f.t/.24):f.y0-((f.t-.26)**2)*420;if(y<4)continue;S.fillStyle='#100e12';for(let k=0;k<y-24;k+=2)S.fillRect(f.x+4.4*sin(k*1.15)+5*sin(k*.03+T*5)-1|0,k,4,2);S.fillStyle='#585256';for(let k=0;k<y-24;k+=2)S.fillRect(f.x+4.4*sin(k*1.15)+5*sin(k*.03+T*5)|0,k,2,1);spr(S,i,q('hoerer',0),f.x,y-8)}
   if(id==='gedeck'){const a=gl(z.t/.4)*(1-gl((z.t-6.6)/.35)),t=q('tisch'+(z.f>0?1:0),T*6);if(t&&a>.05)dreh(i,t,PX+112+5*sin(T*1.7),Math.min(z.y+4,G0-52),0,a)}
   if(id==='wort')for(const b of z.B){const w=36*gl(b.t/.07),h=33*(b.t<.5?1:Math.max(0,1-(b.t-.5)/.35)**2);S.fillStyle=b.t<.12?'#ece8f0':'#3c101c';S.fillRect(b.x-w-1|0,b.y-h-1|0,w*2+2,h*2+2);S.fillStyle='#060509';S.fillRect(b.x-w|0,b.y-h|0,w*2,h*2);if(b.t>.08){S.fillStyle='#d21830';S.fillRect(b.x-w-9|0,b.y-1|0,w*2+18,3)}}}}
// Bild als Ganzes: Totenstunde nimmt die Farbe, die Faltung faltet die Welt
function zauberSchirm(){const z=R.zakt;if(!z)return;if(z.id==='uhr'){const a=gl(z.t/.35)*(1-gl((z.t-3.9)/.5));X.save();X.globalCompositeOperation='saturation';X.globalAlpha=.9*a;X.fillStyle='#808080';X.fillRect(0,0,BW,BH);X.restore();if(a>.5)text('003',(PX+159)*WS,140*WS,46,{a:'center',f:'#ff5040',lo:'#c02018'})}
  if(z.id==='falten'){let q=0;for(const a of[.55,1.65,2.75]){const u=z.t-a;if(u>0&&u<.66)q=Math.max(q,u<.34?gl(u/.2):1-gl((u-.34)/.3))}if(q>.02){const x0=PX*WS+190,b=BW-x0,n=9,f=1-.76*q,sb=b/n;TV2.width=BW;TV2.height=BH;TV2X.drawImage(CV,0,0,CV.width,CV.height,0,0,BW,BH);X.fillStyle='#d8cce8';X.fillRect(x0,0,b,BH);X.fillStyle='#8a78a8';for(let k=0;k<14;k++)X.fillRect(x0+k*b/14,0,3,BH);for(let k=0;k<n;k++){const y=(k%2?-1:1)*46*q;X.drawImage(TV2,x0+k*sb,0,sb,BH,x0+k*sb*f,y,sb*f+1,BH);if(k%2){X.fillStyle=`rgba(20,10,40,${.5*q})`;X.fillRect(x0+k*sb*f,y,sb*f+1,BH)}}}}}
const TV2=document.createElement('canvas'),TV2X=TV2.getContext('2d');
// ================================================================ ZEICHNEN
function hintergrund(w,cam){const L=D['w'+w].l;for(const [f,k,y,h] of L){if(k===1)continue;const i=da(f.slice(0,-5));if(!i)continue;let x=Math.round(cam*k+(k<1?260:0))%2048;if(x<0)x+=2048;const a=Math.min(852,2048-x);X.drawImage(i,x,0,a,h,0,y*2,a*2,h*2);if(a<852)X.drawImage(i,0,0,852-a,h,a*2,y*2,(852-a)*2,h*2)}}
const bogenVon=n=>[da('F'+R.FN),R.F.t[n]];
function neuBild(a,i){const e=R.F.a[a];return e[0]+cl(i|0,0,e[1]-1)}
const hiebBild=f=>{const s=R.F.st;let k=0;while(k<s.length-1&&s[k+1]<=f)k++;return k};
function bildnr(){const a=R.F.a;if(R.wirb&&!R.ende){const e=a[(R.y>3?'l':'b')+((R.wirA/.2|0)%R.F.nm)];return e[0]+hiebBild(3+(R.wirA%.2)/.2*9)}if(R.an){const e=a[R.an.k];return e[0]+Math.min(e[1]-1,hiebBild(R.an.f))}
  if(R.y>3){if(R.vy<-90&&R.jt>.3)return neuBild('fall',(T*11|0)%12);const n=10,i=R.jt*21|0;return neuBild(R.ja,i<n?i:n-1-((x=>x<3?x:6-x)(((R.jt-n/21)*8|0)%6)))}return a.lauf[0]+(R.phase/12*a.lauf[1]|0)%a.lauf[1]}
// Bild eingefaerbt zeichnen (versteinert, vergoldet, Schatten)
function farbig(c,i,q,x,y,f,al,op='source-atop'){if(!i||!q)return;TX.globalCompositeOperation='source-over';TX.clearRect(0,0,320,230);TX.drawImage(i,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);TX.globalCompositeOperation=op;TX.globalAlpha=al;TX.fillStyle=f;TX.fillRect(0,0,q[2],q[3]);TX.globalAlpha=1;TX.globalCompositeOperation='source-over';c.drawImage(TV,0,0,q[2],q[3],Math.round(x-q[4]),Math.round(y-q[5]),q[2],q[3])}
function halb(h){const i=da(h.n);if(!i)return;const q=h.q;if(h.h===2){dreh(i,[q[0],q[1],q[2],q[3],q[2]/2,q[3]/2],h.x,h.y,h.w);return}const x=Math.round(h.x-q[4]),y=Math.round(h.y-q[5]),w=q[2],b=q[3],m=y+b*.5,s=h.s*.3*b;S.save();S.beginPath();if(h.h===0){S.moveTo(x,m-s);S.lineTo(x+w,m+s);S.lineTo(x+w,y-2);S.lineTo(x,y-2)}else{S.moveTo(x,m-s);S.lineTo(x+w,m+s);S.lineTo(x+w,y+b+2);S.lineTo(x,y+b+2)}S.clip();S.drawImage(i,q[0],q[1],w,b,x,y,w,b);S.restore()}
function wachs(i,q,x,g,y=G0+4){const h=Math.max(1,q[3]*g|0);S.drawImage(i,q[0],q[1],q[2],h,Math.round(x-q[2]/2),Math.round(y-h),q[2],h)}
function zeichneBoss(){const B=R.boss,n=B.n,i=da(n),A=B.d.a,t=B.d.t;if(!i||B.ph==='karte'||B.x<-400)return;let k='ruhe',f=T*13|0;if(B.ph==='fern'){const s=B.s;if(s>-.6&&s<.9)k=s<-.32||s>.62?'v'+B.k:'a'+B.k}else if(B.nahkampf)k='nah';const e=A[k],q=t[e[0]+f%e[1]],x=B.x+B.stoss,y=G0-B.z;
  S.save();let hell=0;if(B.tot){if(B.tot>1.7){S.restore();return}hell=(T*20|0)%2?3:0}else if(B.blitz>0)hell=2;else if(B.ph==='fern'&&B.s>-.55&&B.s<-.05&&(T*16|0)%2)hell=.4;if(B.fl>0){S.globalAlpha=1-B.fl;B.fl-=.02}if(B.sp)for(const k of[0,1]){S.globalAlpha=.4;spr(S,i,q,x-70-k*66,y-(k?70:-0)*1);S.globalAlpha=1}if(B.d.weg==='taucht'){S.beginPath();S.rect(0,0,W,G0+4);S.clip()}const sf=B.ph==='nah'&&B.q[B.i]&&B.i===3;spr(S,i,q,x,y,sf);if(hell){S.globalCompositeOperation='lighter';for(let k=0;k<hell;k++){S.globalAlpha=Math.min(1,hell-k);spr(S,i,q,x,y,sf)}}S.restore();if(oben_(B)){S.fillStyle='rgba(10,4,10,.6)';S.beginPath();S.ellipse(B.x,G0+2,60*(1-B.z/320),6,0,0,7);S.fill()}
  if(B.d.weg==='seil'&&B.ph==='nah'&&B.nahkampf){S.strokeStyle='#96744c';S.lineWidth=2;S.beginPath();S.moveTo(PX+60,0);S.lineTo(x,y-118);S.stroke()}}
const oben_=B=>B.ph==='nah'&&B.q[B.i]&&B.q[B.i].a==='auf'&&(B.d.weg==='sturz'||B.d.weg==='decke');
function zeichneDinge(){const B=R.boss;for(const o of B.O){const f=T*15+(o.ph||0)|0;
    if(o.a==='waechst'){const u=o.t-o.w;if(u<0){S.fillStyle='rgba(20,8,14,.75)';S.beginPath();S.ellipse(o.x,G0+1,8+12*(o.t/o.w),4,0,0,7);S.fill();if((T*14|0)%2){S.strokeStyle='#ff8a4c';S.lineWidth=1;S.stroke()}}else {const [i,q]=gsch(o.n,f);if(q)wachs(i,q,o.x,o.g)}}
    else if(o.a==='faellt'){if(o.t<o.w){const u=o.t/o.w;S.fillStyle='rgba(12,6,12,.7)';S.beginPath();S.ellipse(o.x,G0+2,4+16*u,3.5,0,0,7);S.fill();{const [i,q]=gsch(o.n,f);spr(S,i,q,o.xx,o.y)}}else {let [i,q]=gsch(o.l2,f);if(!q)[i,q]=gsch(o.n,f);if(q)wachs(i,q,o.xx,o.g)}}
    else if(o.a==='strahl'){if(!o.an){if((T*20|0)%3){S.fillStyle='#a0e0ff';S.fillRect(0,o.y|0,o.x,1)}}else{const u=o.t-o.w,w=18*Math.min(1,u/.05,(o.d-u)/.08);for(let x=0;x<o.x;x+=4){const z=2.4*sin(x*.09+T*60)+1.6*sin(x*.23-T*47);[['#123c5c',1],['#2878a8',.8],['#68c0dc',.5],['#d8f8ff',.24]].forEach(([c,g])=>{S.fillStyle=c;S.fillRect(x,Math.round(o.y-w*g+z),4,Math.round(2*w*g))})}for(let k=0;k<7;k++){const x=o.x-((k*61+T*760)%(o.x+60));{const [i,q]=gsch(k%2?o.n2:o.n,f+k);spr(S,i,q,x,o.y+7*sin(k*2.3+T*9))}}}}
    else{const [i,q]=gsch(o.n,o.a==='bume'?T*26:f);if(o.hz>1&&q){S.globalAlpha=.5+.4*sin(T*12);S.fillStyle='#ff5030';S.beginPath();S.ellipse(o.x,o.y-(o.a==='boden'?8:0),q[2]*.55,q[3]*.5,0,0,7);S.fill();S.globalAlpha=1}spr(S,i,q,o.x,o.y)}}}
function echoBild(q,x){const [i,t]=bogenVon(q[1]);if(!i||!t)return;TX.clearRect(0,0,320,230);spr(TX,i,t,160,200);const y=G0-Math.round(q[0]),z=(sy,h,dy,m,dx=0)=>{S.save();S.translate(Math.round(x+dx+2*sin(T*2.4+dy*.05)),0);if(m)S.scale(-1,1);S.drawImage(TV,60,sy,200,h,-100,y-dy-h,200,h);S.restore()};S.globalAlpha=.94;z(110,40,74,1,-18);z(166,38,-4,0);z(146,20,34,0);z(146,20,54,1);z(108,38,74,0);S.globalAlpha=1}
function zeichneZauberHinten(){const z=R.zakt;if(!z)return;zauberNeuBild(false);if(z.id==='blut'){const i=da('blut'),A=D.blut.a,t=D.blut.t;if(z.t<6.3){const a=gl(z.t/.7),q=t[A.welle[0]+(z.t*24|0)%36];S.save();S.translate(Math.round(-(1-a)*190),G0);S.scale(1.125,1.125);spr(S,i,q,PX,0);S.restore()}else{const f=(z.t-6.3)*30|0;if(f<A.ende[1]){S.save();S.translate(0,G0);S.scale(1.125,1.125);spr(S,i,t[A.ende[0]+f],PX,0);S.restore()}}}
  if(z.id==='tauben'){const i=da('zauber');for(const v of z.V)if(v.z===1||v.z===2)dreh(i,mitte(teil('zauber','x'+v.k,0)),v.x,v.y,v.a)}
  if(z.id==='glocke'){const i=da('zauber'),q=teil('zauber','glocke',0),y=-70+66*gl(z.t/.35)*(1-gl((z.t-3)/.45)),a=.55*sin((z.t-.45)*3.14*2)*(z.t>.1);S.save();S.translate(PX+110,y);S.rotate(-a);S.drawImage(i,q[0],q[1],q[2],q[3],-q[2]/2|0,0,q[2],q[3]);S.restore();if(z.ringe&&z.rt<.8){S.globalAlpha=1-z.rt/.8;for(const [c,d,w] of [['#ffe296',0,4],['#d6a046',12,3],['#825a2c',24,2]]){S.strokeStyle=c;S.lineWidth=w;S.beginPath();S.arc(PX+110,64,Math.max(1,z.rt*620-d),0,7);S.stroke()}S.globalAlpha=1}}
  if(z.id==='echo'&&z.q){if(z.t<39.6||(T*20|0)%2)echoBild(z.q,PX+92)}}
const mitte=q=>[q[0],q[1],q[2],q[3],q[2]/2,q[3]/2];
function zeichneZauberVorn(vor){const z=R.zakt;if(!z)return;if(vor)zauberNeuBild(true);
  if(z.id==='haende'){const i=da('zauber');for(let k=0;k<z.h;k++){const a=z.t*3.4+k*2.094;if((sin(a)>0)!==vor)continue;const g=gl(z.t/.4)*(z.t>17?((T*12|0)%2?.6:1):1);dreh(i,mitte(teil('zauber','hand',T*9+k*4)),PX+4+50*cos(a),G0-38-R.y+26*sin(a),.25*sin(T*7+k*2),.78*g)}}
  if(!vor)return;
  if(z.id==='tauben'){const i=da('zauber');for(const v of z.V)if(v.z===0&&v.x>-60&&v.x!==undefined)dreh(i,mitte(teil('zauber','t'+v.k,T*22+v.r*8)),v.x,v.y,.07*sin(T*8+v.i))}
  if(z.id==='blut'){const i=da('strahl');for(const j of z.J){if(j.t<.06)continue;const kopf=PX+18+(j.t-.06)*820;for(let l=0;l<3;l++){const q=D.strahl.t[(T*22+l*3|0)%8],y0=G0-j.y,y1=G0-EB[l];for(let s=0;s<q[2];s+=6){const x=kopf-q[2]+s;if(x<PX+14||x>W)continue;const y=y0+(y1-y0)*gl((x-PX-18)/80);S.drawImage(i,q[0]+s,q[1],Math.min(6,q[2]-s),q[3],Math.round(x),Math.round(y-q[5]),Math.min(6,q[2]-s),q[3])}}}}}
function zeichneHand(){const h=R.hand;if(!h)return;const i=da('haendchen'),F=HA.fo[h.f],u=HA.urs[h.u],b=h.t,z=b<.26?gl(b/.1):1-gl((b-.26)/.2),x0=PX+u[0],y0=G0-R.y+u[1],zu=gl((b-.1)/.06),dy=h.f==='speer'||h.f==='hand'?-34-u[1]:0;for(let j=0;j<F.length;j+=F.length>90?1.4:1){const J=j|0;let [px,py,an]=F[J];const v=Math.max(0,Math.min(1,z*1.5-.5*(J%7)/7));if(v<.03)continue;let x=px,y=py+dy*Math.min(1,px/80);if(h.f==='kiefer')y=py*(1-.72*zu);if(h.f==='faust'||h.f==='sichel'){const a=(h.f==='faust'?-58*(1-zu)+34*zu:-40+80*gl(b/.22))*PI/180;x=px*cos(a)-py*sin(a);y=px*sin(a)+py*cos(a);an-=a*180/PI}x=x0+x*.86*v+1.6*sin(T*40+J);y=Math.min(G0-3,y0+y*.86*v+1.6*cos(T*37+J*2));const q=HA.t[(J%3)*24+((Math.round(an/15)%24)+24)%24];spr(S,i,q,x,y)}}
function bogen(){const u=(R.at-.025)/.125,d=R.ai%2?-1:1,r=R.reich+14,cx=PX+10,cy=G0-R.y-34,a1=d*lerp(-1.5,1.15,gl(u*1.5)),a0=d*lerp(-1.5,.9,gl(u*1.5-.5));S.globalAlpha=1-u*u;for(const [c,w] of [[R.waf?R.wf[0]:'#8a6a54',R.waf?13:9],[R.waf?R.wf[1]:'#e8d4b8',R.waf?8:5],[R.waf?R.wf[2]:'#fffaf0',R.waf?3:2]]){S.strokeStyle=c;S.lineWidth=w*(1-u*.6);S.beginPath();S.ellipse(cx,cy,r,r*.72,0,Math.min(a0,a1),Math.max(a0,a1));S.stroke()}S.globalAlpha=1}
function lauf(){
  const B=R.boss,cam=R.D-PX/BV;const wk=R.wack>.06?Math.round(sin(T*150)*R.wack*2)*2:0;X.save();const zo=R.ende&&R.tod==='herz'?1+.32*gl(R.ts/2.2):1;if(zo>1){const zx=(PX+14)*WS,zy=(G0+6)*WS;X.translate(zx+(BW*.36-zx)*(zo-1),zy);X.scale(zo,zo);X.translate(-zx,-zy)}X.translate(wk,0);if(gespiegelt()){X.translate(BW,0);X.scale(-1,1)}hintergrund(R.w,cam);
  stimmung();boden(R.w,cam);gesetzHinten();
  S.clearRect(0,0,W,H);
  if(R.zakt&&R.zakt.id==='blut'&&R.zakt.t<7.6){X.fillStyle='rgba(90,0,10,.16)';X.fillRect(-9,0,BW+18,BH)}
  zeichneZauberHinten();
  for(const u of R.V){if(u.x===undefined||u.x>W+50)continue;const i=da('dinge');if(u.a==='urne'&&u.l)ballon(u,i);else if(u.a==='urne')spr(S,i,teil('dinge','urne',0),u.x,G0+1);else if(u.a==='herz')spr(S,i,mitte(teil('dinge','herzgross',0)),u.x,G0-26+3*sin(T*5));}
  if(B)zeichneBoss();
  for(const e of R.E){const x=ex(e);if(x>W+90)continue;const n=`g${R.w}_${e.l}`,q=D[n].t[(e.st>0?e.ph*3:T*15+e.ph*3|0)%12|0],y=e.l?G0-EB[e.l]+3*sin(T*4+e.ph):G0;if(e.st>0)farbig(S,da(n),q,x,y,'#8a8890',.78);else if(R.gold>0)farbig(S,da(n),q,x,y,'#f0b020',.55);else spr(S,da(n),q,x,y)}
  gefahrBild();if(B)zeichneDinge();
  zeichneZauberVorn(false);
  tierBild();broeselBild();for(const h of R.HF)halb(h);
  if(R.ring){const a=R.ring.t/.28;S.fillStyle='#fff0be';for(let q=0;q<6.28;q+=.3)S.fillRect(PX+cos(q)*(8+34*a)-60*a|0,G0-R.ring.y+4+sin(q)*(3+7*a)|0,2,2)}
  kerzeHinten(T-(KEZ.z??T));KEZ.z=T;if(!(R.inv>0&&!R.ende&&(T*18|0)%2)&&!(R.tod==='loch'&&R.y<-120)){let n=bildnr();if(R.ende&&R.tod!=='sieg'){if(R.tod==='herz')n=R.y>2?neuBild('fall',(T*11|0)%12):neuBild('tod',R.ts*10.4);else if(R.tod==='loch')n=neuBild('fall',(T*14|0)%12)}const [i,q]=bogenVon(n);if(R.tod==='loch'&&R.ende){const w=Math.min(.9,R.ende*1.6);dreh(i,[q[0],q[1],q[2],q[3],q[4],q[5]-34],PX+4*sin(T*40),G0-R.y-34,w)}else if(R.ende&&R.tod==='herz'&&!R.N){const a=Math.min(1,R.ende/.45);dreh(i,q,PX+8*a,G0-R.y-6*a,-1.45*a)}else{wirbelBild(false);doppel(n);spr(S,i,q,PX,G0-R.y,R.wirb&&(R.wirA/.1|0)%2)}KEZ.n=n}if(R.fk==='kerze')kerzeVorn(KEZ.n);
  wirbelBild(true);if((R.waf===0||R.schweif)&&!R.wirb&&R.at>.025&&R.at<.15&&R.an)bogen();
  if(R.lachT){const a=R.lachT;S.fillStyle='#4a0a12';S.beginPath();S.ellipse(PX+26,G0+2,8+34*a,2+2.5*a,0,0,7);S.fill();S.fillStyle='#7c1018';S.beginPath();S.ellipse(PX+24,G0+1.5,5+24*a,1+1.5*a,0,0,7);S.fill()}
  if(R.stampf>0){S.fillStyle='rgba(255,150,60,.25)';S.fillRect(PX-40,G0-140,130,142)}zeichneHand();kraftBild();zeichneZauberVorn(true);weissesFeuer();
  for(const p of R.PT){S.fillStyle=p.c;S.fillRect(p.x|0,p.y|0,p.l>.3?2:1,p.l>.3?2:1)}
  for(const m of R.MZ){if(m.a===3)spr(S,da('dinge'),mitte(teil('dinge','brief',0)),m.x,m.y);else muenze(S,m.a,m.x,m.y,1,T*9+m.p)}
  gesetzFiguren();wetter();X.drawImage(SV,0,0,W,H,0,0,W*WS,H*WS);X.restore();if(wk)X.drawImage(CV,(wk>0?wk:BW+wk-3)*KS,0,2,BH*KS,wk>0?0:BW+wk,0,Math.abs(wk),BH);
  gesetzVorn();zauberSchirm();if(R.gold>0){X.fillStyle='rgba(255,176,30,.16)';X.fillRect(0,0,BW,BH)}if(R.fk==='kopflos'&&SP.fig===20){const v=X.createRadialGradient(BW*.4,BH*.6,300,BW*.4,BH*.6,1100);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.75)');X.fillStyle=v;X.fillRect(0,0,BW,BH)}if(R.blitz2>0){X.fillStyle=`rgba(255,236,180,${R.blitz2*2})`;X.fillRect(0,0,BW,BH)}
  if(R.blitz>0){X.fillStyle=`rgba(180,10,20,${R.blitz*1.3})`;X.fillRect(0,0,BW,BH)}
  if(B&&B.tot&&B.tot<1.7){X.fillStyle=`rgba(0,0,0,${Math.min(.45,B.tot)})`;X.fillRect(0,0,BW,BH)}
  if(R.ende&&R.tod==='herz'){const a=gl(R.ts/2),v=X.createRadialGradient(BW*.3,BH*.78,120,BW*.36,BH*.7,1150);v.addColorStop(0,`rgba(20,0,6,${.12*a})`);v.addColorStop(.45,`rgba(14,0,6,${.62*a})`);v.addColorStop(1,`rgba(6,0,4,${.94*a})`);X.fillStyle=v;X.fillRect(0,0,BW,BH)}
  if(!R.ende||R.tod==='sieg'||ST==='kerze')hud();if(R.wechsel){dunkel(1);text(WELT[naechsteW()].n,BW/2,410,60,{a:'center'})}
}
function hud(){const B=R.boss;X.save();X.translate(RANDX,0);ui('muenze',72,44,2.6);text(zahl(R.muenz),106,60+(R.mt>0?-3:0),42,{f:'#ffe28a',lo:'#f0902c'});for(let i=0;i<R.max;i++)ding(i<R.herz?'herz':'herzleer',72+i*50,104,3);if(R.brief){ding('brief',70,158,2.4);text('x '+R.brief,100,170,30)}X.restore();
  text(Math.floor(R.met)+' m',BW-62-RANDX,60,42,{a:'right',f:'#f0f6ff',lo:'#a8d0f0'});
  // Pause
  X.fillStyle='rgba(20,12,34,.55)';X.beginPath();X.arc(BW/2,52,34,0,7);X.fill();X.lineWidth=4;X.strokeStyle='#d8b060';X.stroke();X.fillStyle='#fff0c0';X.fillRect(BW/2-13,37,9,30);X.fillRect(BW/2+4,37,9,30);
  // Zauber
  const zx=BW-116-RANDX,zy=166,z=R.zakt,c=R.zw,v=z?1-z.t/c.dau:R.zu<0?1:Math.min(1,R.zu/zcd());X.fillStyle='rgba(20,12,24,.85)';X.beginPath();X.arc(zx,zy,54,0,7);X.fill();ding(c.n,zx,zy,3,0,'ikonen2');if(!z&&v<1){X.fillStyle='rgba(12,6,18,.62)';X.beginPath();X.arc(zx,zy,46,0,7);X.fill();text(Math.ceil(zcd()-R.zu),zx,zy+16,44,{a:'center'})}X.lineWidth=9;X.strokeStyle='#46362c';X.beginPath();X.arc(zx,zy,53,0,7);X.stroke();X.strokeStyle=z?'#e2463a':v>=1?((T*3|0)%2?'#fff0b0':'#f0c460'):'#f0c460';X.beginPath();X.arc(zx,zy,53,-PI/2,-PI/2+v*2*PI);X.stroke();if(z&&z.id==='echo')text(Math.ceil(40-z.t),zx,zy+100,34,{a:'center'});
  if(R.kombo>1&&!(B&&B.bruch>0)&&!(B&&B.sag>0&&B.ph==='fern')){const y=B?178:142;text('Kombo '+R.kombo,BW/2,y,R.kt>ktVoll()-.12?48:40,{a:'center',lo:'#ff8a4c'});if(!(B&&B.ph!=='nah')){const w=150*cl(R.kt/ktVoll(),0,1);X.fillStyle='#140a1c';X.fillRect(BW/2-78,y+10,156,8);X.fillStyle='#ffb050';X.fillRect(BW/2-75,y+12,w,4)}}
  if(R.zn>0){const a=Math.min(1,R.zn/.4);text(R.zw.n,BW/2,250,54,{a:'center',lo:'#ffc070',al:a});if(R.zw.s)text(R.zw.s,BW/2,744,32,{a:'center',f:'#f4ecd8',lo:'#c8bca0',al:a})}
  if(R.mkT>0)text(R.mk,BW/2,300,56,{a:'center',lo:'#ffc040',al:Math.min(1,R.mkT*3)});if(R.gold>0)text(Math.ceil(R.gold)+' s Goldland',BW/2,B?214:178,34,{a:'center',f:'#ffe890',lo:'#f0a020'});if(R.schW+R.sch2>0)for(let k=0;k<R.schW+R.sch2;k++){const x=72+RANDX+R.max*50+k*38;X.fillStyle='#140a1c';X.fillRect(x-15,88,30,34);X.fillStyle='#d8b060';X.fillRect(x-11,92,22,18);X.beginPath();X.moveTo(x-11,109);X.lineTo(x+11,109);X.lineTo(x,121);X.fill()}
  if(R.titelT>0&&!B&&!R.lehr)text(WR().n,BW/2,330,breit(WR().n,76)>1300?58:76,{a:'center',lo:'#ffc070',al:cl(Math.min(R.titelT/.5,(3.2-R.titelT)/.4),0,1)});
  if(B&&B.ph!=='karte'&&!(B.tot>2)){const x0=452,x1=1252,n=B.d.ns,b=(x1-x0)/n;X.fillStyle='rgba(10,4,10,.8)';X.fillRect(x0-6,100,x1-x0+12,24);for(let k=0;k<n;k++){const a=x0+k*b+(k?3:0),e=x0+(k+1)*b-(k<n-1?3:0),f=cl(B.hp/B.max*n-k,0,1);X.fillStyle='#2e0e12';X.fillRect(a,105,e-a,14);X.fillStyle='#a82822';X.fillRect(a,105,(e-a)*f,14);X.fillStyle='#d6543a';X.fillRect(a,105,(e-a)*f,4)}
    if(B.bruch>0)text('Siegel gebrochen!',BW/2,220,56,{a:'center',lo:'#ffc040'});else if(B.sag>0&&B.ph==='fern'&&B.k>=0)text(B.d.art[B.k][1],BW/2,176,46,{a:'center',f:'#ffd0b0',lo:'#ff5c38'});else if(B.ph==='nah'&&(B.i===1||B.haft&&B.t<1.4))text('Jetzt zuschlagen!',BW/2,250,44,{a:'center',lo:'#ffc040'})}
  if(B&&B.ph==='karte'){const t=B.t,a=gl(t/.35)*(1-gl((t-2.2)/.3)),i=da(B.n),q=B.d.t[0];X.save();X.globalAlpha=a;X.fillStyle='rgba(8,4,14,.62)';X.fillRect(0,0,BW,BH);X.translate((1-gl(t/.35))*300,0);tafel(180,190,1344,400,{f:'#2a1430',r:'#c83c3c',i:'#7a2030',al:1});X.save();X.beginPath();X.rect(200,206,620,368);X.clip();const g=Math.min(2.6,600/q[2]*1,350/q[3]);X.imageSmoothingEnabled=false;X.drawImage(i,q[0],q[1],q[2],q[3],510-q[2]*g/2|0,560-q[3]*g|0,q[2]*g,q[3]*g);X.restore();const nm=B.d.name.split(', ');text(nm[0],860,370,breit(nm[0],72)>620?50:72,{lo:'#ffb468'});if(nm[1])text(nm[1],862,430,36,{f:'#e8c8c0',lo:'#c89088'});text(B.g>=0?'Geheimer Boss':'Boss von '+WR().n,862,496,28,{f:'#c0a8d0',lo:'#9080b0'});X.restore()}
  if(R.lehr&&ST==='lauf')lehrBild();
  if(R.zakt&&R.zakt.id==='haende')for(let k=0;k<R.zakt.h;k++){X.fillStyle='#d8c0b8';X.beginPath();X.arc(RANDX+(R.brief?210+k*26:64+k*26),R.brief?158:150,8,0,7);X.fill()}
}
function lehrBild(){const l=SP.links,sp=l?BW*.75:BW*.25,hi=l?BW*.25:BW*.75;const b=(x,t,u)=>{X.fillStyle=`rgba(255,240,200,${.10+.05*sin(T*6)})`;X.fillRect(x-BW/4,0,BW/2,BH);text(t,x,430,64,{a:'center'});text(u,x,486,34,{a:'center',f:'#f0e8ff',lo:'#c0b4e8'})};if(R.lehr<=2)b(sp,'Hier tippen: Sprung','Länger halten springt höher');else if(R.lehr<=4)b(hi,'Hier tippen: Hieb','Jeder Treffer in der Luft hält dich oben');else b(sp,'Zweimal tippen','Doppelsprung, der zweite mitten in der Luft')}
// ================================================================ MENUES
let SC=0,SCm=0,SCx=0,wahl_=-1,filter=0,laden_=0,seite=0,BUCHW=0,BUCHS=0,erfT=0;
const homeBild=()=>{const i=gern('bg'+(SP.bg||0));if(i)X.drawImage(i,0,0,BW,BH);else{X.fillStyle='#2a1a4c';X.fillRect(0,0,BW,BH)}};
const HOME_=()=>{const l=SP.lied>=0?SP.lied+1:6;return 'ml'+l};
function portraet(x,y,g){const n=paar(SP.fig,skinVon(),SP.waf),F=FJ[n];if(!F||F instanceof Promise){if(!F)figur().catch(()=>{});return}const i=da('F'+n),e=F.a.steh,tz=TANZ>T&&ST==='home',a2=F.a[(TANZ-T)%1.6>.8?'dopp':'b0']||e,q=tz?F.t[a2[0]+((T*13|0)%a2[1])]:F.t[e[0]+(T*7|0)%e[1]];if(!i)return;if(tz&&((TANZ-T)*2.5|0)%2){X.save();X.translate(2*x,0);X.scale(-1,1);X.imageSmoothingEnabled=false;X.drawImage(i,q[0],q[1],q[2],q[3],x-q[4]*g|0,y-q[5]*g|0,q[2]*g,q[3]*g);X.restore();return}X.fillStyle='rgba(20,10,40,.5)';X.beginPath();X.ellipse(x,y-2,26*g,4*g,0,0,7);X.fill();X.imageSmoothingEnabled=false;X.drawImage(i,q[0],q[1],q[2],q[3],x-q[4]*g|0,y-q[5]*g|0,q[2]*g,q[3]*g)}
function zname(x,y,g,a='center'){const i=da('u_zensiert');if(!i)return;const k=(T*7|0)%6,b=g/64;X.drawImage(i,0,k*130,420,130,a==='center'?x-190*b:x-62*b,y-92*b,420*b,130*b)}
const passt=(t,g,b)=>{while(breit(t,g)>b&&g>12)g-=1;return g};
const ZN=i=>i===54;
function ntext(i,x,y,g,b,o={}){if(ZN(i))zname(x,y,g*1.25,o.a||'left');else text(FIG[i].n,x,y,passt(FIG[i].n,g,b),o)}
const FAR={};
// Kleines Bild aus einem Sammelbogen, auf Wunsch als Schatten
function mini(buch,k,x,y,mb,mh,dunkelB,gmax=4){const P=D[buch],i=da(buch);if(!P||!i||!P[k])return;const q=P[k],g=Math.min(gmax,mb/q[2],mh/q[3]),w=q[2]*g|0,h=q[3]*g|0;X.imageSmoothingEnabled=g<1;if(dunkelB){const n=buch+k;if(!FAR[n]){const c=document.createElement('canvas');c.width=q[2];c.height=q[3];const z=c.getContext('2d');z.drawImage(i,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);z.globalCompositeOperation='source-atop';z.fillStyle='rgba(20,12,40,.8)';z.fillRect(0,0,q[2],q[3]);FAR[n]=c}X.drawImage(FAR[n],x-w/2|0,y-h|0,w,h)}else X.drawImage(i,q[0],q[1],q[2],q[3],x-w/2|0,y-h|0,w,h);X.imageSmoothingEnabled=false}
function tierM(n,x,y,g,dk){const q=D.tiere[n];if(!q)return;const i=gern('t_'+q.i);if(!i)return;const t=q.t[(T*q.tk*12|0)%16];if(dk){X.save();farbM(i,t,x-t[4]*g,y-t[5]*g,g);X.restore()}else X.drawImage(i,t[0],t[1],t[2],t[3],x-t[4]*g|0,y-t[5]*g|0,t[2]*g,t[3]*g)}
function farbM(i,q,x,y,g,f='#140c28',al=.8){TV.width=Math.max(320,q[2]);TV.height=Math.max(230,q[3]);TX.imageSmoothingEnabled=false;TX.drawImage(i,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);TX.globalCompositeOperation='source-atop';TX.globalAlpha=al;TX.fillStyle=f;TX.fillRect(0,0,q[2],q[3]);TX.globalAlpha=1;TX.globalCompositeOperation='source-over';X.drawImage(TV,0,0,q[2],q[3],x|0,y|0,q[2]*g,q[3]*g)}
const kopf=(tok)=>{X.save();if(!ENG)X.translate(RANDX,0);ui('muenze',50,44,2.6);text(zahl(SP.m),84,60,42,{f:'#ffe28a',lo:'#f0902c'});if(tok){const x=120+breit(zahl(SP.m),42);ui('token',x+20,44,2.4);text(zahl(SP.tok),x+54,60,42,{f:'#e8d8ff',lo:'#a888e0'})}X.restore()};
const zurueck=(z='home')=>knopf('Zurück',1560-(ENG?0:RANDX*.8),52,230,72,()=>{ton('knopf');SC=0;wahl_=-1;geh(z)},{g:36});
const hinweis=(x,y,n)=>{if(n<=0)return;X.fillStyle='#280a18';X.beginPath();X.arc(x,y,23,0,7);X.fill();X.fillStyle='#d83a2c';X.beginPath();X.arc(x,y,19,0,7);X.fill();text(String(n),x,y+10,28,{a:'center'})};
const kaufbarW=i=>{const w=WAF[i];if(w.pl>=0||w.eig>=0||w.n==='Dreißig Silberlinge')return false;if(w.b>=0&&!SP.b[w.b+'_0']&&!SP.b[w.b+'_1'])return false;return true};
const sperreW=i=>{const w=WAF[i];if(w.pl>=0)return WELT[9+w.pl].n+' schaffen';if(w.eig>=0)return ZN(w.eig)?'Gehört nur ihm':'Gehört '+FIG[w.eig].n;if(w.n==='Dreißig Silberlinge')return '50 Bußen erfüllen';if(w.b>=0&&!kaufbarW(i))return 'Erst einen Boss von '+WELT[w.b].n+' besiegen';return ''};
const hatW=i=>SP.frei.w.includes(i)||(WAF[i].gott!==undefined?!!SP.frei.s['55_'+(WAF[i].gott+1)]:WAF[i].eig>=0&&hatF(WAF[i].eig));
const tragbar=(i,f=SP.fig)=>hatW(i)&&(WAF[i].n!=='Hundert Hände'||f===54);
const NS=[0,1,2,3,4,5,6,7,8,9,11,15,18];
function skinSperre(i,k){if(k==='b')return alleW()>=95?'':'Kompendium vollständig';if(i===55)return k&&!SP.frei.s['55_'+k]?'Im Ritterduell besiegen, am Ende einer Reise':'';if(i!==0)return '';if(k>=1&&k<=13){const w=NS[k-1];return SP.b[w+'_0']||SP.b[w+'_1']?'':'Einen Boss von '+WELT[w].n+' besiegen'}if(k[0]==='a')return SP.frei.s['0_'+k]?'':'Gibt es für einen Erfolg';if(k===14)return SP.red>=1000?'':'1.000 Bosse mit dem Namenlosen';return ''}
const neuW=()=>{let n=0;for(let w=19;w<WELT.length;w++){for(let l=0;l<3;l++)if(SP.g[w*3+l])n++;if(SP.b[w+'_0'])n++}return n};
const alleW=()=>{let n=0;for(let w=0;w<19;w++){for(let l=0;l<3;l++)if(SP.g[w*3+l])n++;for(const b of[0,1])if(SP.b[w+'_'+b])n++}return n};
// ---- Raster zum Scrollen: Liste L, Spalten, Zeilenhoehe
function raster(L,x0,y0,w,h,sp,zh,mal,tipp){const b=w/sp,ges=Math.ceil(L.length/sp)*zh;SCm=Math.max(0,ges-h);SC=cl(SC,0,SCm);X.save();X.beginPath();X.rect(x0,y0,w,h);X.clip();L.forEach((q,i)=>{const x=x0+(i%sp)*b,y=y0+(i/sp|0)*zh-SC;if(y>y0+h||y+zh<y0)return;mal(q,x+6,y+6,b-12,zh-12);KN.push([x+6,Math.max(y0,y+6),b-12,Math.min(zh-12,y0+h-Math.max(y0,y+6)),()=>tipp(q)])});X.restore();if(SCm>0){X.fillStyle='rgba(20,10,36,.6)';X.fillRect(x0+w+4,y0,8,h);X.fillStyle='#d8b060';const k=h*h/ges;X.fillRect(x0+w+4,y0+(h-k)*SC/SCm,8,k)}}
function reiter(L,akt,fn,y=112,x0=32,w=1640,g=28){const n=L.length>9?9:L.length,b=w/n,y0=y;L.forEach((t,i)=>{const an=i===akt,j=i;y=y0+(i/n|0)*52;i=i%n;X.fillStyle=an?'#c8483c':'rgba(36,28,82,.92)';X.fillRect(x0+i*b+3,y,b-6,46);X.strokeStyle=an?'#ffe28a':'#7a6ab0';X.lineWidth=3;X.strokeRect(x0+i*b+3,y,b-6,46);text(t,x0+(i+.5)*b,y+33,passt(t,g,b-16),{a:'center',f:an?'#fffbe0':'#c8bce8',lo:an?'#ffd890':'#9a8cc8'});KN.push([x0+i*b,y-3,b,52,()=>{ton('knopf');SC=0;fn(j)}])})}
function werte(x,y,w){[['Schaden',w.s[0],'#f05a3c'],['Tempo',w.s[1],'#f0c040'],['Reichweite',w.s[2],'#58b0f0']].forEach(([n,v,c],k)=>{text(n,x,y+k*38,28,{f:'#e8e0ff',lo:'#c0b4e8'});for(let z=0;z<5;z++){X.fillStyle=z<v?c:'#3a2f70';X.fillRect(x+160+z*25,y-20+k*38,20,20)}})}
const KULT=['Alle','Mittelalter','Germanien','Norden','Kelten','Britannien','Franken','Griechen','Rus','Persien','Sumer','Indien','China','Japan','Kongo','Azteken','Seltsames','Jenseits','Eigene Waffen','Higher Planes'];
const kaufe=(p,fn,tok)=>{const k=tok?'tok':'m';if(SP[k]<p){ton('warnung',.6);sage(`Dir fehlen noch ${zahl(p-SP[k])} ${tok?'Token':'Münzen'}`);return}SP[k]-=p;fn();ton('gewinn');pruefeAlles();sichern()};
const nimmF=i=>{SP.fig=i;if(!tragbar(SP.waf))SP.waf=0;const e=WAF.findIndex((w,j)=>w.eig===i&&hatW(j));if(e>=0&&(WAF[SP.waf].eig>=0||SP.waf===0))SP.waf=e;SP.lauf=null;sichern();figur().catch(()=>{})};
const MALE={
 lade(){X.fillStyle='#160c22';X.fillRect(0,0,BW,BH);text('Deliverance',BW/2,360,110,{a:'center',lo:'#ff8a3c'});X.fillStyle='#3a2a50';X.fillRect(552,440,600,16);X.fillStyle='#f0b83c';X.fillRect(552,440,600*lade,16);text(fehl||ladeT,BW/2,520,30,{a:'center'});if(fehl)knopf('Noch einmal',BW/2,620,360,76,()=>location.reload(),{f:'#2c9a8a'})},
 warte(){X.fillStyle='#160c22';X.fillRect(0,0,BW,BH);text('Einen Moment',BW/2,400,60,{a:'center'})},
 titel(){const i=da('titel');if(i)X.drawImage(i,0,0,BW,BH);losgesprochen();if(sin(T*3)>-.5)text('Tippen zum Beginnen',BW/2,770,38,{a:'center',lo:'#ffc070'});KN.push([0,0,BW,BH,()=>{tonAn();musik(HOME_());geh('home')}])},
 home(){homeBild();kopf(1);text('Bestlauf '+zahl(SP.best.m)+' m',BW-150,58,38,{a:'right',f:'#f0f6ff',lo:'#a8d0f0'});ui('zahnrad',BW-66,50,2.6);KN.push([BW-130,0,130,110,()=>{ton('knopf');geh('einst')}]);portraet(852,530-(TANZ>T?Math.abs(sin((TANZ-T)*9))*46:0),3.6);if(SP.tanz)KN.push([740,300,224,128,()=>{TANZ=T+3.2;ton('gewinn',.4,1.4)}]);
  tafel(612,548,480,140,{f:'#e0483c',r:'#ffd860',i:'#ffd860',al:1});text('Play',852,650,104,{a:'center',lo:'#ffc860'});KN.push([600,430,504,262,()=>{ton('knopf');geh('play')}]);
  ui('truhe',290,500,4.6);text('Inventar',290,650,50,{a:'center',lo:'#ffb868'});KN.push([130,400,320,280,()=>{ton('knopf');SC=0;wahl_=-1;tab=0;geh('inv')}]);
  ui('turm',1414,496,4.6);text('Stadt',1414,650,50,{a:'center',lo:'#ffb868'});KN.push([1254,390,320,290,()=>{ton('knopf');SCx=0;geh('stadt')}]);
  ui('buch',160,200,3);text('Bußbuch',160,300,36,{a:'center',lo:'#ffb868'});hinweis(222,146,busseFertig());KN.push([60,110,200,210,()=>{ton('knopf');SC=0;geh('busse')}]);
  ui('auge',390,200,3);text('Kompendium',390,300,36,{a:'center',lo:'#ffb868'});KN.push([280,110,220,210,()=>{ton('knopf');BUCHS=0;geh('buch')}]);
  ui('kelch',1500,206,3);text('Erfolge',1500,300,36,{a:'center',lo:'#ffb868'});hinweis(1562,146,erfOffen().length);KN.push([1390,110,220,210,()=>{ton('knopf');SC=0;geh('erfolge')}]);
  ui('noten',1270,206,3.4);text('Hintergrund',1270,300,36,{a:'center',lo:'#ffb868'});KN.push([1160,110,220,210,()=>{ton('knopf');SP.bg=((SP.bg||0)+1)%(SP.abgrund?10:9);sichern()}]);
  const z=[ZN(SP.fig)?'Der Zensierte':FIG[SP.fig].s.find(q=>q[0]===skinVon())?.[1]||FIG[SP.fig].n,WAF[SP.waf].n,ZAU[SP.zau].n];if(SP.tier>=0)z.push(TIER[SP.tier].n);const t=z.join('  ·  ');text(t,852,742,passt(t,32,1200),{a:'center'});
  if(SP.bonus)text('Bonus aktiv: doppelte Münzen im nächsten Lauf',852,96,30,{a:'center',f:'#ffe28a',lo:'#f0a040'});if(!speicherOk)text('Achtung: Speichern geht hier gerade nicht',852,130,32,{a:'center',f:'#ffb0a0',lo:'#e05040'});if(nachT)text(nachT,1660,776,24,{a:'right',f:'#d8d0f0',lo:'#a8a0d0'});
  if(SP.neu.length)neuKarte()},
 play(){homeBild();dunkel(.5);zurueck();text('Wohin?',852,86,64,{a:'center',lo:'#ffb868'});const auf=SP.st.sieg>0;
  const tor=(x,b,n,u,an,fn)=>{const w=516,h=440,y=150;tafel(x,y,w,h,{f:'#1c1440',r:an?'#ffe28a':'#6a5a90',al:1});const i=gern('wb'+b);if(i){X.save();X.beginPath();X.moveTo(x+90,y+320);X.lineTo(x+90,y+150);X.quadraticCurveTo(x+w/2,y-60,x+w-90,y+150);X.lineTo(x+w-90,y+320);X.clip();X.drawImage(i,x+60,y+30,w-120,300);if(!an){X.fillStyle='rgba(10,5,24,.75)';X.fillRect(x,y,w,h)}X.restore()}if(!an)ui('schloss',x+w/2,y+190,4);text(n,x+w/2,y+376,passt(n,50,w-40),{a:'center',lo:'#ffb868'});text(u,x+w/2,y+416,passt(u,28,w-50),{a:'center',f:'#e8e0ff',lo:'#c0b4e8'});if(an)KN.push([x,y,w,h,fn]);else KN.push([x,y,w,h,()=>{ton('warnung',.5);sage('Erst den Salvation Path schaffen')}])};
  tor(48,8,'Salvation Path','Neun Welten bis Helheim',1,()=>{ton('knopf');starte({mod:'sp'})});tor(594,18,'Higher Planes',auf?`${Math.min(EBL,SP.plane)} von ${EBL} geschafft`:'Öffnet nach dem Salvation Path',auf,()=>{ton('knopf');SC=0;geh('planes')});tor(1140,0,'Ritterduell',SP.duell&&SP.duell.v>1?`${Object.values(SP.duell.fz||{}).reduce((a,b)=>a+b,0)} von 346 Kapiteln`:'28 Reisen durch die Welt',1,()=>{ton('knopf');duellAuf()});
  const t=heute()===SP.tag;knopf(t?'Tagesbuße erledigt':'Tagesbuße: 500 Münzen',1194,672,480,80,()=>{if(t)return;const s=tagWahl();SP.vorT={fig:SP.fig,waf:SP.waf,zau:SP.zau,tier:SP.tier};SP.fig=s[0];SP.waf=s[1];starte({mod:'tag'}).then(()=>{})},{f:t?'#4a4070':'#8a4a9a',g:34});
  if(SP.lauf)knopf(`Lauf fortsetzen: ${WELT[SP.lauf.w].n}`,510,672,620,80,()=>{const l=SP.lauf;SP.fig=l.fig;SP.waf=l.waf;SP.zau=l.zau;if(l.skin!==undefined)SP.skin[l.fig]=l.skin;starte(l)},{f:'#2c9a8a',g:passt(`Lauf fortsetzen: ${WELT[SP.lauf.w].n}`,34,570)});else text('Jeder Lauf beginnt in Welt 1',510,684,32,{a:'center',f:'#e8e0ff',lo:'#c0b4e8'})},
 planes(){homeBild();dunkel(.6);zurueck('play');text('Higher Planes',60,76,60,{lo:'#ffb868'});const L=Array.from({length:EBL},(_,i)=>i);if(SP.plane>0)knopf(SP.best.auf?`Aufstieg: Rekord ${SP.best.auf}`:'Aufstieg durch alle',980,56,560,80,()=>{ton('knopf');starte({mod:'hp',w:9,auf:1})},{f:'#8a4a9a',g:36});raster(L,32,112,1630,650,4,322,(i,x,y,w,h)=>{const an=i<=SP.plane;tafel(x,y,w,h,{f:'#1c1440',r:i<SP.plane?'#8ae0d8':an?'#ffe28a':'#5a4a80',al:1,e:0});const m=gern('wb'+(9+i));if(m){X.drawImage(m,x+12,y+12,w-24,h-124);if(!an){X.fillStyle='rgba(10,5,24,.78)';X.fillRect(x+12,y+12,w-24,h-124);ui('schloss',x+w/2,y+100,3.4)}}const n=WELT[9+i].n;text(`${i+1}. ${an?n:'Verschlossen'}`,x+w/2,y+h-76,passt(`${i+1}. ${n}`,32,w-30),{a:'center',lo:'#ffb868'});const u=i<SP.plane?'Geschafft':an?(i<10?'Waffe: '+WAF.find(q=>q.pl===i).n:'Gesetz: '+GESETZ[i-10]):'Erst Ebene '+i+' schaffen';text(u,x+w/2,y+h-38,passt(u,25,w-30),{a:'center',f:i<SP.plane?'#8ae0d8':'#e8e0ff',lo:'#c0b4e8'})},i=>{if(i>SP.plane){ton('warnung',.5);return}ton('knopf');starte({mod:'hp',w:9+i})})},
 inv(){homeBild();dunkel(.5);kopf();zurueck();['Figuren','Waffen','Zauber','Tiere','Musik'].forEach((n,i)=>{const x=440+i*206;tafel(x-98,14,196,76,{f:i===tab?['#d8443c','#e08a28','#2c7ac8','#3a9a5a','#8a4a9a'][i]:'#2c2458',r:i===tab?'#ffe28a':'#8a7ab8',al:1,e:0});text(n,x,64,34,{a:'center',f:i===tab?'#fffbe0':'#c0b4e0',lo:i===tab?'#ffd890':'#9080c0'});KN.push([x-100,4,200,98,()=>{tab=i;SC=0;wahl_=-1;ton('knopf')}])});
  [invF,invW,invZ,invT,invM][tab]()},
 stadt(){const s=gern('bg3'),i=gern('stadtl');if(s)X.drawImage(s,0,0,BW,BH);SCm=2048*2-BW;SCx=cl(SCx,0,SCm);if(i)X.drawImage(i,-SCx|0,0,4096,786);kopf(1);zurueck();const N=['Eisenhalle','Gewandbasar','Reliquienkrämer','Käfighof','Kopfgeldzelt'],P=[250,660,1060,1440,1820];P.forEach((p,k)=>{const x=p*2-SCx;tafel(x-150,120+10*sin(T*1.5+k),300,66,{f:'#3a1c44',r:'#ffd860',al:.95,e:0});text(N[k],x,165+10*sin(T*1.5+k),passt(N[k],36,270),{a:'center',lo:'#ffb868'});KN.push([x-230,110,460,600,()=>{ton('knopf');laden_=k;SC=0;wahl_=-1;filter=0;geh('laden')}])});if(ZT<4)text('Wische zur Seite und tippe auf ein Haus',BW/2,760,32,{a:'center',al:Math.min(1,4-ZT)})},
 laden(){const s=gern('bg3');if(s)X.drawImage(s,0,0,BW,BH);dunkel(.72);kopf(1);zurueck('stadt');text(['Eisenhalle','Gewandbasar','Reliquienkrämer','Käfighof','Kopfgeldzelt'][laden_],852,72,54,{a:'center',lo:'#ffb868'});const h=gern('hd'+laden_);[ladW,ladF,ladZ,ladT,ladK][laden_](h)},
 busse(){homeBild();dunkel(.6);zurueck();text('Bußbuch',60,76,60,{lo:'#ffb868'});text(`${SP.busse.f} von 100`,852,76,44,{a:'center',f:'#ffe28a',lo:'#f0a040'});SP.busse.a.forEach((b,i)=>{const y=120+i*134;if(b===undefined||b===null||b>99){tafel(60,y,1584,120,{f:'#241c52',al:.9});text('Keine Buße mehr offen',852,y+72,34,{a:'center'});return}const f=SP.busse.z[b];tafel(60,y,1584,120,{f:f?'#2c5a3a':'#3a1c28',r:f?'#a8f0a0':'#ffd860'});text(IN.busse[b],110,y+56,passt(IN.busse[b],40,1080));text(`Belohnung: ${zahl(bussLohn(b))} Münzen`,110,y+96,28,{f:'#ffe28a',lo:'#f0902c'});if(f)knopf('Abholen',1480,y+60,260,74,()=>{SP.m+=bussLohn(b);SP.busse.f++;delete SP.busse.z[b];SP.busse.a[i]=SP.busse.n<100?SP.busse.n++:100;ton('gewinn');bussMarke();pruefeAlles();sichern()},{f:'#2c9a8a',g:36});else text('offen',1480,y+72,32,{a:'center',f:'#c0b0b8',lo:'#908088'})});
  text('Meilensteine',60,574,40,{lo:'#ffb868'});[[10,'1.000 Münzen'],[25,'10 Token'],[50,'Waffe: Dreißig Silberlinge'],[75,'5.000 Münzen'],[100,'Haustier: Der Sündenbock']].forEach(([n,t],i)=>{const x=60+i*318,an=SP.busse.f>=n;tafel(x,600,306,130,{f:an?'#2c5a3a':'#241c52',r:an?'#a8f0a0':'#8a7ab8',e:0});text(String(n),x+153,654,44,{a:'center'});text(t,x+153,698,passt(t,26,280),{a:'center',f:'#e8e0ff',lo:'#c0b4e8'})})},
 erfolge(){homeBild();dunkel(.6);zurueck();text('Erfolge',60,76,60,{lo:'#ffb868'});text(`${SP.erf.length} von ${IN.erf.length}`,852,76,44,{a:'center',f:'#ffe28a',lo:'#f0a040'});const G=[...new Set(IN.erf.map(e=>e[0]))];reiter(G,filter,i=>filter=i);const L=IN.erf.map((e,i)=>[e,i]).filter(([e])=>e[0]===G[filter]);raster(L,32,172,1630,596,2,118,([e,i],x,y,w,h)=>{const da_=SP.erf.includes(i),q=erfStand(e[2]),ok=q[0]>=q[1];tafel(x,y,w,h,{f:da_?'#2c4a3a':ok?'#6a4a18':'#241c52',r:da_?'#8ae0a8':ok?'#ffe28a':'#7a6ab0',e:0});text(e[1],x+26,y+44,34,{lo:'#ffb868'});text(e[2],x+26,y+80,passt(e[2],24,w-330),{f:'#e8e0ff',lo:'#c0b4e8'});const l=erfLohn(i).t;text(l,x+w-26,y+42,passt(l,26,280),{a:'right',f:'#ffe28a',lo:'#f0902c'});text(da_?'Abgeholt':ok?'Tippen zum Abholen':`${zahl(Math.min(q[0],q[1]))} / ${zahl(q[1])}`,x+w-26,y+80,24,{a:'right',f:ok?'#fff4d0':'#b0a4d8',lo:ok?'#ffd890':'#8a80b0'})},([e,i])=>{const q=erfStand(e[2]);if(SP.erf.includes(i)||q[0]<q[1])return;SP.erf.push(i);erfLohn(i).f();ton('gewinn');pruefeAlles();sichern()})},
 buch(){homeBild();dunkel(.6);zurueck();text('Kompendium',60,76,56,{lo:'#ffb868'});text(`${alleW()+neuW()} / ${95+(WELT.length-19)*4}`,900,76,46,{a:'center',f:'#ffe28a',lo:'#f0a040'});const w=BUCHW,W_=WELT[w];tafel(32,108,1640,66,{f:'#241c52',e:0});text('‹',90,156,56,{a:'center',f:'#ffe28a'});text('›',1614,156,56,{a:'center',f:'#ffe28a'});KN.push([32,100,300,86,()=>{BUCHW=(BUCHW+WELT.length-1)%WELT.length;BUCHS=0;ton('knopf')}],[1372,100,300,86,()=>{BUCHW=(BUCHW+1)%WELT.length;BUCHS=0;ton('knopf')}]);text(W_.n,852,156,42,{a:'center',lo:'#90e0d0'});text(`Welt ${w+1} von ${WELT.length}`,350,154,26,{f:'#a89cd0',lo:'#8a80b8'});
  if(BUCHS>2+W_.b.length)BUCHS=0;for(let j=0;j<3+W_.b.length;j++){const x=32+j*216,g=j<3?SP.g[w*3+j]:SP.b[w+'_'+(j-3)]||(SP.gs||{})[w+'_'+(j-3)]?1:0,an=!!g,s=j===BUCHS;tafel(x,184,206,300,{f:an?'#3c2f7a':'#1c1642',r:s?'#ffe28a':j<3?'#7a6ab0':'#c84a40',e:0,al:.97});wesen(w,j,x+103,420,180,210,!an);const n=an?(j<3?W_.g[j].n:W_.b[j-3].n.split(',')[0]):'Unbekannt';text(n,x+103,462,passt(n,26,190),{a:'center',f:an?'#fff4d0':'#8a80b8'});KN.push([x,184,206,300,()=>{BUCHS=j;ton('knopf')}])}
  const j=BUCHS,sieg=j<3?(SP.g[w*3+j]||0)>1:!!SP.b[w+'_'+(j-3)],q=j<3?W_.g[j]:W_.b[j-3];tafel(1120,184,552,572,{f:'#241c52'});const da_=j<3?SP.g[w*3+j]:sieg;text(da_?q.n.split(',')[0]:'Unbekannt',1150,240,passt(q.n.split(',')[0],42,490),{lo:'#ffb868'});let y=284;const z=(t,g,f,lo)=>{for(const l of zeilen(t,g,490)){text(l,1150,y,g,{f,lo:lo||f});y+=g+8}};if(!da_)z('Noch nicht begegnet.',28,'#a89cd0');else if(!sieg)z('Die Geschichte erscheint beim ersten Sieg.',28,'#a89cd0');else{z(q.t,27,'#e8e0ff','#c8bcf0');if(j>2){y+=10;q.a.concat(q.na).forEach(a=>{X.fillStyle='#ff6e46';X.beginPath();X.arc(1160,y-9,7,0,7);X.fill();text(a,1182,y,passt(a,25,460),{f:'#ffc8a8',lo:'#e09878'});y+=34});y+=6;z(q.w,24,'#c8e8e0','#90c0b8');text(`Besiegt: ${SP.b[w+'_'+(j-3)]}-mal`,1150,732,26,{f:'#8ae0d8'})}else text(`Besiegt: ${zahl(SP.g[w*3+j]-1)}`,1150,732,26,{f:'#8ae0d8'})}
  tafel(32,496,1076,112,{f:'#241c52',e:0});text('Fundstück',58,542,30,{f:'#ffe28a',lo:'#f0a040'});const vf=[0,1,2].every(l=>SP.g[w*3+l])&&W_.b.every((_,k)=>SP.b[w+'_'+k]);text(vf?W_.f:'Erst alle Wesen dieser Welt entdecken',58,584,28,{f:'#e8e0ff',lo:'#c0b4e8'});tafel(32,620,1076,136,{f:'#3a1c28',r:'#ffe28a',e:0});text('Welt 1 bis 19 entdeckt: Weltenbummler für jede Figur',58,672,34,{lo:'#ffb868'});const gh=Object.keys(SP.geh).length;text(gh?`Geheime Bosse gefunden: ${gh} von 10`:'Man sagt, es gibt noch andere.',58,718,28,{f:'#c8b0d8',lo:'#a088b8'})},
 einst(){homeBild();dunkel(.5);tafel(332,60,1040,690);text('Version '+VERSION,1330,130,26,{a:'right',f:'#c0b4e8',lo:'#9080c0'});text('Einstellungen',852,132,56,{a:'center',lo:'#ffb868'});
  [['Musik','mus'],['Geräusche','ger']].forEach(([n,k],i)=>{const y=196+i*72;text(n,392,y+14,40);for(let z=0;z<=10;z++){const v=z/10,x=720+z*56;X.fillStyle=v<=SP[k]+.01&&(z>0||SP[k]===0)?(z?'#f0b83c':'#e05040'):'#3a2f70';X.fillRect(x,y-20,44,44);if(!z)text('0',x+22,y+14,30,{a:'center'});KN.push([x-6,y-34,56,72,()=>{SP[k]=v;laut();sichern();ton('muenze')}])}});
  [['Ton bei Stumm','stumm',['Aus','An']],['Bildwackeln','wack',['Aus','An']],['Springen mit','links',['Links','Rechts']]].forEach(([n,k,o],i)=>{const y=340+i*72;text(n,392,y+14,40);o.forEach((t,j)=>knopf(t,820+j*230,y,210,62,()=>{SP[k]=j;laut();sichern();ton('knopf')},{f:SP[k]===j?'#2c9a8a':'#3a3070',g:34}))});
  knopf('Spielstand sichern',600,574,420,66,()=>{ton('knopf');fenster(1)},{f:'#2c7ac8'});knopf('Spielstand laden',1104,574,420,66,()=>{ton('knopf');fenster(2)},{f:'#2c7ac8'});knopf('Einführung wiederholen',600,654,420,62,()=>{SP.intro=0;sichern();ton('knopf');sage('Kommt beim nächsten Lauf')},{f:'#5a4a90',g:28});knopf(R&&ST_vor==='pause'?'Zurück':'Fertig',1104,654,420,62,()=>{ton('knopf');const v=ST_vor;ST_vor='';geh(v||'home')})},
 foto(){lauf()},
 lauf(){lauf();KN.push([BW/2-70,0,140,104,pause])},
 pause(){lauf();dunkel(.5);tafel(532,110,640,570,{al:.97});text('Pause',852,190,68,{a:'center',lo:'#ffb868'});if(R.gel.length){const t='Gelübde: '+R.gel.map(i=>GEL.find(g=>g.id===i).n).join(', ');text(t,852,230,passt(t,26,580),{a:'center',f:'#ffe28a',lo:'#f0902c'})}knopf('Weiter',852,300,480,80,()=>{ton('knopf');geh('drei')},{f:'#2c9a8a',g:42});knopf('Neu starten',852,400,480,80,()=>{SP.lauf=null;starte({mod:R.mod,w:R.mod==='hp'?R.w:0})},{f:'#5a4a90',g:38});knopf('Einstellungen',852,500,480,80,()=>{ST_vor='pause';geh('einst')},{f:'#5a4a90',g:38});knopf('Zum Home-Bildschirm',852,600,480,80,()=>{merkeLauf();tagZurueck();R=null;musik(HOME_());geh('home')},{g:36})},
 drei(){lauf();text(String(Math.max(1,Math.ceil(3-ZT*1.4))),BW/2,470,220,{a:'center',lo:'#ff8a4c'});if(ZT*1.4>=3)geh('lauf')},
 geluebde(){lauf();dunkel(.7);text('Wähle ein Gelübde',852,130,68,{a:'center',lo:'#ffb868'});text(`${WR().n} ist geschafft. Es gilt bis zum Ende des Laufs.`,852,182,32,{a:'center',f:'#e8e0ff',lo:'#c0b4e8'});R.wahl.forEach((g,i)=>{const x=112+i*504,w=472;tafel(x,220,w,380,{f:'#3a1c44',r:'#ffe28a',al:1});text(g.n,x+w/2,310,60,{a:'center',lo:'#ffb868'});zeilen(g.p,32,w-60).forEach((z,k)=>text(z,x+w/2,390+k*38,32,{a:'center',f:'#a8f0b0',lo:'#60b070'}));zeilen(g.m,30,w-60).forEach((z,k)=>text(z,x+w/2,498+k*36,30,{a:'center',f:'#ffb0a0',lo:'#e06050'}));KN.push([x,220,w,380,()=>{if(ZT<.5)return;ton('siegel',.6,1.2);nimmGeluebde(g);naechsteWelt()}])});knopf('Kein Gelübde',852,684,380,76,()=>{if(ZT<.5)return;ton('knopf');naechsteWelt()},{f:'#5a4a60',g:36})},
 erloesung(){lauf();dunkel(.72);text('Helheim liegt hinter dir',852,200,72,{a:'center',lo:'#ffb868'});zeilen('Du kannst die Erlösung annehmen und den Lauf beenden. Oder du beginnst den nächsten Kreis. Er ist schwerer, und er hört nicht auf.',36,1100).forEach((z,k)=>text(z,852,290+k*48,36,{a:'center',f:'#e8e0ff',lo:'#c0b4e8'}));knopf('Erlösung annehmen',560,560,520,96,()=>{if(ZT<.6)return;R.geschafft=1;R.ende=.001;R.tod='sieg';geh('lauf')},{f:'#2c9a8a',g:42});knopf('Weiterlaufen',1150,560,440,96,()=>{if(ZT<.6)return;if(R.kreis===0)siegLauf();R.weiterK=1;R.wahl=geluebdeWahl();geh('geluebde')},{f:'#a83a3a',g:42})},
 kerze(){lauf();dunkel(.62);const v=1-ZT/5,x=852,h=230*v;text('Rastkerze',x,150,76,{a:'center',lo:'#ffc070'});text('Einmal pro Lauf darfst du weiterspielen',x,204,34,{a:'center',f:'#f0e8d0',lo:'#c8b890'});X.fillStyle='#e8dcc0';X.fillRect(x-48,560-h,96,h);X.fillStyle='#c8b890';X.fillRect(x+16,560-h,32,h);X.fillStyle='#fff4dc';X.fillRect(x-48,560-h,18,h);for(let i=0;i<4;i++){X.fillStyle='#f4ead0';X.fillRect(x-44+i*26,556-h,12,20+((i*37)%40)*v)}X.fillStyle='#3a2a20';X.fillRect(x-4,540-h,8,22);for(const [c,b,g] of [['#d8541c',34,96],['#ffa030',24,72],['#fff0a0',12,42]]){X.fillStyle=c;X.beginPath();X.moveTo(x-b+4*sin(T*13),548-h);X.quadraticCurveTo(x-b*1.2,520-h-g*.3,x+6*sin(T*9),548-h-g);X.quadraticCurveTo(x+b*1.2,520-h-g*.3,x+b,548-h);X.fill()}X.fillStyle='#6a4a28';X.fillRect(x-120,560,240,26);X.fillStyle='#8a6438';X.fillRect(x-120,560,240,8);knopf('Weiterspielen',x,650,440,86,()=>wiederbeleben(),{f:'#2c9a8a',g:46});knopf('Lauf beenden',1480,700,330,68,()=>{fertig()},{f:'#5a4a60',g:32});if(ZT>5)fertig()},
 automat(){homeBild();dunkel(.6);automat()},
 abrechnung(){homeBild();dunkel(.55);tafel(232,40,1240,706);text(R.geschafft?(R.mod==='hp'?WR().n+' geschafft':'Erlöst'):R.auf?`Aufstieg: ${R.aufN} ${R.aufN===1?'Ebene':'Ebenen'}`:'Abrechnung',852,120,62,{a:'center',lo:'#ffb868'});const e=cl(ZT/1.4,0,1),L=[['Zurückgelegte Meter',zahl(Math.floor(R.met)*e)+' m',R.neu.m],['Wert der Münzen',zahl(R.muenz*e),0],['Gegner getötet',zahl(R.toete*e),0],['Zeit',zeit(R.zt*e),0],['Höchste Kombo',zahl(R.hk*e),R.neu.k],['Besiegte Bosse',R.bosse+'',R.neu.b],['Urnen zerschlagen',zahl(R.urn*e),0]];L.forEach(([n,v,k],i)=>{const y=184+i*50;text(n,274,y,36,{f:'#e8e0ff',lo:'#c0b4e8'});text(v,820,y,38,{a:'right',f:'#ffe28a',lo:'#f0902c'});if(k&&ZT>1.4)text('Neuer Rekord',842,y,30,{f:'#8ae0d8',lo:'#40b0a0'})});
  // Gold, Silber und Kupfer werden zu Wolfsmuenzen
  text('Dein Fund',1300,190,34,{a:'center'});['Gold','Silber','Kupfer'].forEach((n,i)=>{const a=2-i,y=250+i*66,d=cl((ZT-1.5-i*.18)*2.2,0,1);X.save();X.translate(1158,y);X.scale(Math.max(.08,Math.abs(cos(d*PI))),1);if(d<.5)muenze(X,a,0,0,3.4);else ding('wolf',0,0,2.7);X.restore();text(zahl(R.ks[a]*e)+' '+n,1204,y+12,32);text(zahl(R.ks[a]*WERT[a]*gl(d)),1440,y+12,30,{a:'right',f:'#ffe28a',lo:'#f0902c'})});X.fillStyle='#8a7ab8';X.fillRect(1140,418,300,3);text('+ '+zahl(R.muenz)+' Wolfsmünzen',1290,464,30,{a:'center',f:'#ffe28a',lo:'#f0902c'});text('Gesamt '+zahl(SP.m),1300,506,30,{a:'center'});if(ZT>1.6&&!R.kl){R.kl=1;ton('gewinn',.7)}
  R.neu_.slice(0,2).forEach((t,i)=>text(t,1290,556+i*34,passt(t,26,330),{a:'center',f:'#8ae0d8',lo:'#40b0a0'}));
  knopf('Neue Runde',500,660,400,92,()=>{ton('knopf');neueRunde()},{f:'#2c9a8a',g:46});knopf('Inventar',900,660,320,92,()=>{ton('knopf');SC=0;wahl_=-1;tab=0;geh('inv')},{f:'#5a4a90',g:42});knopf('Home',1240,660,300,92,()=>{ton('knopf');geh('home')},{g:42})}
};
// Bild eines Wesens im Kompendium
const BUCHJ={};
function wesen(w,j,x,y,mb,mh,dk){const n=j<3?`g${w}_${j}`:`b${w}_${j-3}`,i=gern(n);if(!BUCHJ[w]){BUCHJ[w]=1;js('welt'+w).then(J=>BUCHJ[w]=J).catch(()=>delete BUCHJ[w])}const J=BUCHJ[w];if(!i||!J||J===1)return;const d=J[n],e=d.a?d.a.ruhe:[0,12],q=d.t[e[0]+(dk?0:(T*11|0)%e[1])],g=Math.min(3,mb/q[2],mh/q[3]);if(dk)farbM(i,q,x-q[2]*g/2,y-q[3]*g,g,'#1a1234',.88);else X.drawImage(i,q[0],q[1],q[2],q[3],x-q[2]*g/2|0,y-q[3]*g|0,q[2]*g,q[3]*g)}
// ---- Inventar
const detail=()=>tafel(1116,112,556,654,{f:'#241c52',al:.97});
function kachel(x,y,w,h,an,s,hat){tafel(x,y,w,h,{f:an?'#4a3490':hat?'#2c2260':'#1a1438',r:s?'#ffffff':an?'#ffe28a':hat?'#b8903c':'#5a4c80',al:.96,e:0})}
function invF(){const L=FIG.map((f,i)=>i).sort((a,b)=>hatF(b)-hatF(a)||a-b);if(wahl_<0)wahl_=SP.fig;raster(L,32,112,1060,654,6,206,(i,x,y,w,h)=>{const h_=hatF(i);kachel(x,y,w,h,i===SP.fig,i===wahl_,h_);mini('blick',i+'_'+FIG[i].s[0][0],x+w/2,y+h-40,w-20,h-54,!h_,2);if(ZN(i))zname(x+w/2,y+h-14,26);else text(FIG[i].n,x+w/2,y+h-14,passt(FIG[i].n,23,w-16),{a:'center',f:h_?'#fff4d0':'#8a80b8',lo:h_?'#e0a860':'#6a60a0'})},i=>{wahl_=i;SK=0;ton('knopf')});
  const i=wahl_,f=FIG[i],h=hatF(i);detail();ntext(i,1146,170,44,500,{lo:'#ffb868'});text(f.h,1146,204,25,{f:'#8ae0d8',lo:'#58b8c8'});const k=skinVon(i);mini('blick',i+'_'+k,1240,452,180,230,!h,2.7);let y=250;for(const z of zeilen(f.t,24,290).slice(0,5)){text(z,1350,y,24,{f:'#a8f0b0',lo:'#70c080'});y+=30}if(f.sch)for(const z of zeilen(f.sch,24,290).slice(0,4)){text(z,1350,y,24,{f:'#ffb0a0',lo:'#e07060'});y+=30}
  // Kostueme
  text('Kostüme',1146,494,28,{lo:'#ffb868'});const S_=f.s,b=Math.min(76,508/S_.length);const nz=S_.length>20?3:S_.length>7?2:1,sp=Math.ceil(S_.length/nz),bb=512/sp;S_.forEach((q,n)=>{const x=1140+(n%sp)*bb,yy=508+(n/sp|0)*(nz>2?55:nz>1?82:120),hh=nz>2?51:nz>1?78:116,hs=hatS(i,q[0]);X.fillStyle=q[0]===k?'#6a4aa8':hs?'#3a2f74':'#1a1438';X.fillRect(x+2,yy,bb-4,hh);X.strokeStyle=q[0]===k?'#ffe28a':'#7a6ab0';X.lineWidth=2;X.strokeRect(x+2,yy,bb-4,hh);mini('blick',i+'_'+q[0],x+bb/2,yy+hh-4,bb-8,hh-8,!hs,1.6);KN.push([x,yy,bb,hh,()=>{if(!hs){const s=skinSperre(i,q[0]);sage(s?`${q[1]}: ${s}`:`${q[1]}: ${zahl(q[2])} Münzen im Gewandbasar`);ton('warnung',.4);return}SP.skin[i]=q[0];ton('knopf');sichern();if(i===SP.fig)figur().catch(()=>{});meld=q[1];meldT=1.2}])});
  if(i===0&&k===0)knopf('Gesicht ändern',1534,718,230,70,()=>{ton('knopf');if(SP.fig!==0)nimmF(0);geh('gesicht')},{f:'#8a5a1c',g:28});if(h)knopf(i===SP.fig?'Gewählt':'Nehmen',i===0&&k===0?1270:1394,718,i===0&&k===0?270:300,70,()=>{if(i!==SP.fig){ton('knopf');nimmF(i)}},{f:i===SP.fig?'#5a4a90':'#2c9a8a',g:36});else{const t=f.p?`Im Gewandbasar: ${zahl(f.p)} Münzen`:f.auf||'Noch verschlossen';text(t,1394,728,passt(t,30,510),{a:'center',f:'#ffe28a',lo:'#f0902c'})}}
let SK=0;
function invW(){const L=WAF.map((w,i)=>i).filter(i=>hatW(i)||WAF[i].eig<0||hatF(WAF[i].eig)).sort((a,b)=>hatW(b)-hatW(a)||a-b);if(wahl_<0)wahl_=SP.waf;raster(L,32,112,1060,654,6,190,(i,x,y,w,h)=>{const h_=hatW(i);kachel(x,y,w,h,i===SP.waf,i===wahl_,h_);(WAF[i].hand?faustBild:mini)('wblick',WV[WAF[i].n].i,x+w/2,y+h-42,w-30,h-60,!h_,1.2);text(WAF[i].n,x+w/2,y+h-14,passt(WAF[i].n,22,w-16),{a:'center',f:h_?'#fff4d0':'#8a80b8',lo:h_?'#e0a860':'#6a60a0'})},i=>{wahl_=i;ton('knopf')});waffeDetail(wahl_,1);const i=wahl_,h=hatW(i);if(h){const an=i===SP.waf,tr=tragbar(i);knopf(an?'Gewählt':tr?'Nehmen':'Nur für ihn',1394,718,300,70,()=>{if(an||!tr)return;SP.waf=i;SP.lauf=null;ton('knopf');sichern();figur().catch(()=>{})},{f:an||!tr?'#5a4a90':'#2c9a8a',g:36})}else{const t=sperreW(i)||`In der Eisenhalle: ${zahl(WAF[i].p)} Münzen`;text(t,1394,728,passt(t,28,510),{a:'center',f:'#ffe28a',lo:'#f0902c'})}}
function waffeDetail(i){const w=WAF[i];detail();text(w.n,1146,170,passt(w.n,44,500),{lo:'#ffb868'});text(w.k,1146,204,25,{f:'#8ae0d8',lo:'#58b8c8'});(w.hand?faustBild:mini)('wblick',WV[w.n].i,1250,400,190,180,0,1.3);werte(1372-10,262,{s:w.s});const lv=SP.stufe[i]||0;if(hatW(i)){text('Stufe '+(lv+1),1362,386,28,{f:'#ffe28a',lo:'#f0902c'});for(let z=0;z<5;z++){X.fillStyle=z<=lv?'#f0b83c':'#3a2f70';X.fillRect(1522+z*25,366,20,20)}}let y=452;for(const z of zeilen(w.t,28,496).slice(0,4)){text(z,1146,y,28,{f:'#fff4d0',lo:'#e8c890'});y+=36}y+=8;for(const z of zeilen(w.a,23,496).slice(0,3)){text(z,1146,y,23,{f:'#c8bce8',lo:'#a098c8'});y+=29}}
const hatZ=i=>SP.frei.z.includes(i);
function invZ(){const L=ZAU.map((z,i)=>i);if(wahl_<0)wahl_=SP.zau;raster(L,32,112,1060,654,6,216,(i,x,y,w,h)=>{const h_=hatZ(i);kachel(x,y,w,h,i===SP.zau,i===wahl_,h_);zikon(i,x+w/2,y+76,3.2,!h_);const Q=zeilen(ZAU[i].n,22,w-14);Q.forEach((z,k)=>text(z,x+w/2,y+h-14-(Q.length-1-k)*24,passt(z,22,w-14),{a:'center',f:h_?'#fff4d0':'#8a80b8',lo:h_?'#e0a860':'#6a60a0'}))},i=>{wahl_=i;ton('knopf')});zauDetail(wahl_);const i=wahl_,h=hatZ(i),z=ZAU[i];if(h)knopf(i===SP.zau?'Gewählt':'Nehmen',1394,718,300,70,()=>{if(i===SP.zau)return;SP.zau=i;SP.lauf=null;ton('knopf');sichern()},{f:i===SP.zau?'#5a4a90':'#2c9a8a',g:36});else{const t=z.gabe?z.auf:`Beim Reliquienkrämer: ${zahl(z.p)} Münzen`;text(t,1394,728,passt(t,28,510),{a:'center',f:'#ffe28a',lo:'#f0902c'})}}
function zikon(i,x,y,g,dk){const q=teil('ikonen2',ZAU[i].n,0),m=da('ikonen2');if(!q||!m)return;if(dk)farbM(m,q,x-q[2]*g/2,y-q[3]*g/2,g);else X.drawImage(m,q[0],q[1],q[2],q[3],x-q[2]*g/2|0,y-q[3]*g/2|0,q[2]*g,q[3]*g)}
function zauDetail(i){const z=ZAU[i];detail();text(z.n,1146,170,passt(z.n,42,500),{lo:z.gabe?'#b090ff':'#ffb868'});if(z.gabe)text('Gabe der Höheren',1146,204,25,{f:'#d8c8ff',lo:'#8a5ad8'});zikon(i,1394,316,6);let y=452;for(const q of zeilen(z.t,28,496)){text(q,1146,y,28,{f:'#fff4d0',lo:'#e8c890'});y+=36}y+=6;text(`Wirkt ${Math.round(z.dau)} s, lädt ${z.cd} s`,1146,y,26,{f:'#8ae0d8',lo:'#58b8c8'});y+=40;if(z.s&&!z.gabe)for(const q of zeilen('„'+z.s+'“',24,496)){text(q,1146,y,24,{f:'#c8bce8',lo:'#a098c8'});y+=30}}
const hatT=i=>SP.frei.t.includes(i);
function invT(){const L=TIER.map((t,i)=>i);if(wahl_<0)wahl_=Math.max(0,SP.tier);raster(L,32,112,1060,654,4,218,(i,x,y,w,h)=>{const h_=hatT(i);kachel(x,y,w,h,i===SP.tier,i===wahl_,h_);tierM(TIER[i].n,x+w/2,y+h-46,1.5,!h_);text(TIER[i].n,x+w/2,y+h-14,passt(TIER[i].n,25,w-16),{a:'center',f:h_?'#fff4d0':'#8a80b8'})},i=>{wahl_=i;ton('knopf')});tierDetail(wahl_);const i=wahl_;if(hatT(i))knopf(i===SP.tier?'Zuhause lassen':'Mitnehmen',1394,718,340,70,()=>{SP.tier=i===SP.tier?-1:i;SP.lauf=null;ton('knopf');sichern()},{f:i===SP.tier?'#5a4a90':'#2c9a8a',g:36});else{const t=tierSperre(i)||`Im Käfighof: ${zahl(TIER[i].p)} Münzen`;text(t,1394,728,passt(t,28,510),{a:'center',f:'#ffe28a',lo:'#f0902c'})}}
const TA=['5 Urnen zerschlagen','40er-Kombo','1.500 Meter in einem Lauf','300 Gegner besiegen','5.000 Münzen sammeln','5 Bosse besiegen','600 Gegner besiegen','Die Zwergenmine erreichen','Den Frostfjord erreichen','20 Bosse besiegen','30er-Kombo','Im Goldland 1.000 Münzen sammeln','100.000 Münzen sammeln','Alle 100 Bußen erfüllen'];
const TAF=[()=>SP.st.urn>=5,()=>SP.best.k>=40,()=>SP.best.m>=1500,()=>SP.st.tote>=300,()=>SP.st.mz>=5000,()=>SP.st.boss>=5,()=>SP.st.tote>=600,()=>SP.welt>=5,()=>SP.welt>=6,()=>SP.st.boss>=20,()=>SP.best.k>=30,()=>(SP.st.gold||0)>=1000,()=>SP.st.mz>=100000,()=>SP.busse.f>=100];
const TN=['Hugin','Cat Sìth','Kerberos','Kitsune','Basilisk','Phönix','Qilin','Pegasus','Quetzalcoatl','Baku','Alebrije','Alberich','Goldenes Kalb','Der Sündenbock'],tierSperre=i=>{const k=TN.indexOf(TIER[i].n);return k>=0&&!TAF[k]()?'Aufgabe: '+TA[k]:''};
function tierDetail(i){const t=TIER[i];detail();text(t.n,1146,170,44,{lo:'#ffb868'});text(t.g,1146,204,25,{f:'#8ae0d8',lo:'#58b8c8'});tierM(t.n,1400,430,2.8);let y=510;for(const q of zeilen(t.n==='Cat Sìth'?'Bringt ein viertes Herz mit':t.t[0].toUpperCase()+t.t.slice(1),30,496)){text(q,1146,y,30);y+=38}}
const hatL=i=>SP.frei.l.includes(i);
function liedL(kauf){const L=[-1,...LIED.map((l,i)=>i)];raster(L,32,kauf?172:112,1060,kauf?594:654,2,92,(i,x,y,w,h)=>{const h_=i<0||hatL(i),an=SP.lied===i;kachel(x,y,w,h,an,0,h_);text(i<0?'Je Welt ein eigenes Stück':`${i+1}. ${LIED[i].n}`,x+24,y+50,i<0?30:32,{f:h_?'#fff4d0':'#8a80b8'});if(i>=0){const t=h_?(liedN==='ml'+(i+1)?'läuft':''):LIED[i].p>0?zahl(LIED[i].p):LIED[i].auf;text(t,x+w-20,y+48,passt(t,23,210),{a:'right',f:'#ffe28a',lo:'#f0902c'})}},i=>{if(i<0||hatL(i)){SP.lied=i;sichern();musik(HOME_());ton('knopf')}else if(LIED[i].p>0)kaufe(LIED[i].p,()=>SP.frei.l.push(i));else{sage(LIED[i].auf);ton('warnung',.4)}})}
function invM(){liedL();detail();text('Musik',1146,180,48,{lo:'#ffb868'});let y=240;for(const q of zeilen('Tippe auf ein Stück, um es zu hören und für alle Läufe zu wählen. Jedes Stück hat einen ruhigen Teil für unterwegs und einen harten für den Boss.',28,496)){text(q,1146,y,28,{f:'#e8e0ff',lo:'#c0b4e8'});y+=38}ui('noten',1394,560,7)}
// ---- Laeden
const preisK=(t,p,fn,tok,aus)=>{knopf(aus||`${t}: ${zahl(p)}`,1394,718,430,72,()=>{if(aus){ton('warnung',.4);return}kaufe(p,fn,tok)},{f:aus?'#4a4070':SP[tok?'tok':'m']>=p?'#d8843c':'#5a4a60',g:passt(aus||`${t}: ${zahl(p)}`,34,400)})};
function haendlerB(h){if(h){const g=.9;X.drawImage(h,1680-h.width*3*g|0,790-h.height*3*g|0,h.width*3*g,h.height*3*g)}}
function ladW(h){reiter(KULT.slice(0,18),filter,i=>{filter=i;wahl_=-1},112,32,1060,22);const L=WAF.map((w,i)=>i).filter(i=>WAF[i].pl<0&&WAF[i].eig<0&&(filter===0||WAF[i].k===KULT[filter])).sort((a,b)=>WAF[a].p-WAF[b].p);if(!L.includes(wahl_))wahl_=L[0]??-1;raster(L,32,222,1060,544,6,190,(i,x,y,w,hh)=>{const h_=hatW(i),s=sperreW(i);kachel(x,y,w,hh,0,i===wahl_,h_||!s);(WAF[i].hand?faustBild:mini)('wblick',WV[WAF[i].n].i,x+w/2,y+hh-62,w-30,hh-76,s&&!h_,1.2);text(WAF[i].n,x+w/2,y+hh-38,passt(WAF[i].n,22,w-16),{a:'center'});text(h_?'Gekauft':s?'Verschlossen':zahl(WAF[i].p),x+w/2,y+hh-12,22,{a:'center',f:h_?'#8ae0a8':s?'#a090b8':SP.m>=WAF[i].p?'#ffe28a':'#ff9a80',lo:'#b08040'})},i=>{wahl_=i;ton('knopf')});if(wahl_<0)return;const i=wahl_,w=WAF[i];waffeDetail(i);if(!hatW(i)){const s=sperreW(i);preisK('Kaufen',w.p,()=>SP.frei.w.push(i),0,s)}else{const lv=SP.stufe[i]||0;if(lv<4)preisK('Schärfen, 10 % mehr',Math.round((400+w.p*.22)*(lv+1)/50)*50,()=>SP.stufe[i]=lv+1);else preisK('',0,0,0,'Schärfer geht es nicht')}}
function ladF(h){reiter(['Figuren','Alle Kostüme','Nur für meine Figuren'],filter,i=>{filter=i;wahl_=-1},112,32,1060);const L=filter===0?FIG.map((f,i)=>[i,f.s[0][0]]).filter(([i])=>FIG[i].p>0||hatF(i)):FIG.flatMap((f,i)=>f.s.filter(q=>q[2]>0&&i!==55).map(q=>[i,q[0]])).filter(([i])=>filter===1||hatF(i));if(filter===0)L.sort((a,b)=>hatF(a[0])-hatF(b[0])||FIG[a[0]].p-FIG[b[0]].p);if(wahl_<0||!L.some(q=>q[0]+'_'+q[1]===wahl_))wahl_=L.length?L[0][0]+'_'+L[0][1]:-1;raster(L,32,172,1060,594,6,210,([i,k],x,y,w,hh)=>{const q=FIG[i].s.find(s=>s[0]===k),h_=filter?hatS(i,k):hatF(i),p=filter?q[2]:FIG[i].p,n=filter?q[1]:FIG[i].n;kachel(x,y,w,hh,0,i+'_'+k===wahl_,1);mini('blick',i+'_'+k,x+w/2,y+hh-62,w-20,hh-74,0,2);if(!filter&&ZN(i))zname(x+w/2,y+hh-36,26);else text(n,x+w/2,y+hh-38,passt(n,22,w-14),{a:'center'});text(h_?'Gekauft':zahl(p),x+w/2,y+hh-12,22,{a:'center',f:h_?'#8ae0a8':SP.m>=p?'#ffe28a':'#ff9a80',lo:'#b08040'})},q=>{wahl_=q[0]+'_'+q[1];ton('knopf')});if(wahl_===-1)return;const [a,b]=wahl_.split('_'),i=+a,k=b==='b'?'b':+b,f=FIG[i],q=f.s.find(s=>s[0]===k);detail();if(filter){text(q[1],1146,170,passt(q[1],42,500),{lo:'#ffb868'});text('Kostüm für '+(ZN(i)?'den Zensierten':f.n),1146,206,26,{f:'#8ae0d8',lo:'#58b8c8'})}else{ntext(i,1146,170,44,500,{lo:'#ffb868'});text(f.h,1146,204,25,{f:'#8ae0d8',lo:'#58b8c8'})}mini('blick',i+'_'+k,filter?1394:1250,filter?620:470,filter?400:200,filter?370:250,0,filter?4.4:3);if(!filter){let y=250;for(const z of zeilen(f.t,25,280)){text(z,1366,y,25,{f:'#a8f0b0',lo:'#70c080'});y+=31}y+=6;if(f.sch)for(const z of zeilen(f.sch,25,280)){text(z,1366,y,25,{f:'#ffb0a0',lo:'#e07060'});y+=31}y=Math.max(y+14,520);if(f.e)for(const z of zeilen(f.e,25,496)){text(z,1146,y,25,{f:'#c8bce8',lo:'#a098c8'});y+=32}if(hatF(i))preisK('',0,0,0,'Gehört dir');else preisK('Kaufen',f.p,()=>{SP.frei.f.push(i);nimmF(i)})}else{if(!hatF(i))text('Tragen erst mit der Figur',1394,664,26,{a:'center',f:'#ffb0a0',lo:'#e07060'});if(hatS(i,k))preisK('',0,0,0,'Gehört dir');else preisK('Kaufen',q[2],()=>{SP.frei.s[i+'_'+k]=1;if(hatF(i))SP.skin[i]=k})}}
function ladZ(h){const R_=()=>reiter(['Zauber','Musik'],filter,i=>{filter=i;wahl_=-1},112,32,1060);R_();if(filter){liedL(1);detail();text('Musik',1146,230,48,{lo:'#ffb868'});let y=290;for(const q of zeilen('Gesperrte Stücke mit Preis kaufst du durch Antippen. Die anderen bekommst du für Bosse und Erfolge.',28,496)){text(q,1146,y,28,{f:'#e8e0ff',lo:'#c0b4e8'});y+=38}return}const L=ZAU.map((z,i)=>i).filter(i=>!ZAU[i].gabe);if(!L.includes(wahl_))wahl_=0;raster(L,32,172,1060,594,4,216,(i,x,y,w,hh)=>{const h_=hatZ(i);kachel(x,y,w,hh,0,i===wahl_,1);zikon(i,x+w/2,y+76,3.4);text(ZAU[i].n,x+w/2,y+hh-40,passt(ZAU[i].n,26,w-14),{a:'center'});text(h_?'Gekauft':zahl(ZAU[i].p),x+w/2,y+hh-12,23,{a:'center',f:h_?'#8ae0a8':SP.m>=ZAU[i].p?'#ffe28a':'#ff9a80',lo:'#b08040'})},i=>{wahl_=i;ton('knopf')});const i=wahl_;zauDetail(i);if(hatZ(i))preisK('',0,0,0,'Gehört dir');else preisK('Kaufen',ZAU[i].p,()=>SP.frei.z.push(i))}
function ladT(h){const G=['Alle','Klein','Mittel','Groß','Riesig'];reiter(G,filter,i=>{filter=i;wahl_=-1},112,32,1060);const L=TIER.map((t,i)=>i).filter(i=>!filter||TIER[i].g===G[filter]);if(!L.includes(wahl_))wahl_=L[0];raster(L,32,172,1060,594,4,218,(i,x,y,w,hh)=>{const h_=hatT(i),s=tierSperre(i);kachel(x,y,w,hh,0,i===wahl_,1);tierM(TIER[i].n,x+w/2,y+hh-64,1.4,!!s&&!h_);text(TIER[i].n,x+w/2,y+hh-38,passt(TIER[i].n,25,w-14),{a:'center'});const t=h_?'Gehört dir':TIER[i].p>0?zahl(TIER[i].p):'Nur durch Aufgabe';text(t,x+w/2,y+hh-12,22,{a:'center',f:h_?'#8ae0a8':'#ffe28a',lo:'#b08040'})},i=>{wahl_=i;ton('knopf')});const i=wahl_,t=TIER[i],s=tierSperre(i);tierDetail(i);if(s)text(s,1394,654,passt(s,26,510),{a:'center',f:'#ffb0a0',lo:'#e07060'});if(hatT(i))preisK('',0,0,0,'Gehört dir');else if(t.p>0)preisK('Kaufen',t.p,()=>{SP.frei.t.push(i);SP.tier=i},0,s?'Erst die Aufgabe':'');else preisK('',0,0,0,'Nicht käuflich')}
const WS_=[['Karfreitag','Bastardschwert',40,'#a01820','#e0c0a0'],['Pestglocke','Kriegsflegel',50,'#3a6a3a','#c8d060'],['Winternacht','Skofnung',60,'#1c3a6a','#c8f0ff'],['Blutmond','Gungnir',75,'#6a0818','#ff8a50'],['Rabenbanner','Zweihänder',85,'#14141c','#8a90b8'],['Goldene Bulle','Balmung',100,'#7a4a08','#ffe890'],['Erstes Licht','Excalibur',110,'#8a6ab0','#ffffff'],['Apokalypse','Dainsleif',120,'#2a0a3a','#ff40a0']];
function ladK(h){const L=WS_.map((w,i)=>i).filter(i=>WS_[i][2]>0||(SP.wskin||{})[i]);if(!L.includes(wahl_))wahl_=0;raster(L,32,112,1060,654,4,320,(i,x,y,w,hh)=>{const s=WS_[i],an=(SP.wskin||{})[i];kachel(x,y,w,hh,0,i===wahl_,1);waffeFarb(i,x+w/2,y+190,170);text(s[0],x+w/2,y+hh-76,passt(s[0],30,w-14),{a:'center',lo:'#ffb868'});text(s[1],x+w/2,y+hh-46,passt(s[1],23,w-14),{a:'center',f:'#c8bce8',lo:'#a098c8'});text(an?'Gehört dir':s[2]+' Token',x+w/2,y+hh-14,24,{a:'center',f:an?'#8ae0a8':'#e8d8ff',lo:'#a888e0'})},i=>{wahl_=i;ton('knopf')});const i=wahl_,s=WS_[i],hat=(SP.wskin||{})[i];detail();text(s[0],1146,170,44,{lo:'#ffb868'});text('Waffen-Kostüm für '+s[1],1146,206,25,{f:'#8ae0d8',lo:'#58b8c8'});waffeFarb(i,1394,520,330);text('Ändert nur das Aussehen',1394,610,26,{a:'center',f:'#c8bce8',lo:'#a098c8'});if(!hat)preisK('Eintauschen, Token',s[2],()=>{SP.wskin=SP.wskin||{};SP.wskin[i]=1;SP.wan=SP.wan||{};SP.wan[WAF.findIndex(w=>w.n===s[1])]=i;leereFJ()},1);else{const wi=WAF.findIndex(w=>w.n===s[1]),an=(SP.wan||{})[wi]===i;knopf(an?'Ablegen':'Anlegen',1394,718,300,72,()=>{SP.wan=SP.wan||{};if(an)delete SP.wan[wi];else SP.wan[wi]=i;ton('knopf');leereFJ();sichern()},{f:an?'#5a4a90':'#2c9a8a',g:36})}}
const leereFJ=()=>{for(const k in FJ)if(!(R&&R.FN===k)){delete FJ[k];delete BI['F'+k]}FR_.length=0;figur().catch(()=>{})};
// Waffen-Kostuem: Helligkeit bleibt, die Farbe laeuft von dunkel nach hell
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function wfarbe(p,i){const a=hex(WS_[i][3]),b=hex(WS_[i][4]),l=(p[0]*.35+p[1]*.45+p[2]*.2)/255;return [0,1,2].map(k=>Math.min(255,l<.5?a[k]*l*1.8:lerp(a[k]*.9,b[k],Math.min(1,(l-.5)*2.4))))}
function waffeFarb(i,x,y,g){const P=D.wblick,m=da('wblick'),k=WV[WS_[i][1]].i,n='wf'+i;if(!P||!m)return;const q=P[k];if(!FAR[n]){const c=document.createElement('canvas');c.width=q[2];c.height=q[3];const z=c.getContext('2d');z.drawImage(m,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);const d=z.getImageData(0,0,q[2],q[3]);for(let j=0;j<d.data.length;j+=4)if(d.data[j+3]){const v=wfarbe([d.data[j],d.data[j+1],d.data[j+2]],i);d.data[j]=v[0];d.data[j+1]=v[1];d.data[j+2]=v[2]}z.putImageData(d,0,0);FAR[n]=c}const f=g/Math.max(q[2],q[3]);X.drawImage(FAR[n],x-q[2]*f/2|0,y-q[3]*f|0,q[2]*f,q[3]*f)}
// ---- Karte: etwas Neues freigeschaltet
function neuKarte(){const n=SP.neu[0];dunkel(.6);tafel(452,200,800,360,{f:'#3a1c44',r:'#ffe28a',al:1});text('Freigeschaltet',852,280,52,{a:'center',lo:'#ffb868'});text(n,852,380,passt(n,46,720),{a:'center'});KN=[];knopf('Schön',852,490,280,76,()=>{SP.neu.shift();ton('knopf');sichern()},{f:'#2c9a8a',g:38})}
let ST_vor='';
// ================================================================ FORTSCHRITT: Wesen, Bosse, Erfolge, Bussen, Freischaltungen
const zcd=()=>R.zw.cd/(R.fx.zl||1)/(hatG('fasten')?2:1);
const umfarbe=(W,i)=>{const d=new Uint8ClampedArray(W.data);for(let j=0;j<d.length;j+=4)if(d[j+3]){const v=wfarbe([d[j],d[j+1],d[j+2]],i);d[j]=v[0];d[j+1]=v[1];d[j+2]=v[2]}return new ImageData(d,W.width,W.height)};
function gesehen(l,tot){const k=R.w*3+l;if(tot)SP.g[k]=Math.max(1,SP.g[k]||0)+1;else if(!SP.g[k])SP.g[k]=1}
const heute=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function tagWahl(){let h=7;for(const c of heute())h=(h*31+c.charCodeAt(0))>>>0;const f=h%55,W_=WAF.map((w,i)=>i).filter(i=>WAF[i].eig<0&&i<69);return [FIG[f].s?f:0,W_[(h>>>8)%W_.length]]}
function tagZurueck(){if(SP.vorT){SP.fig=SP.vorT.fig;SP.waf=SP.vorT.waf;SP.zau=SP.vorT.zau;SP.tier=SP.vorT.tier;delete SP.vorT;sichern()}}
function neueRunde(){tagZurueck();starte({mod:R&&R.mod==='hp'?'hp':'sp',w:R&&R.mod==='hp'?(R.auf?9:R.w):0,auf:R&&R.auf||0})}
const melde=t=>{SP.neu.push(t);R&&R.neu_&&R.neu_.push('Neu: '+t)};
function freiF(i){if(!hatF(i)){SP.frei.f.push(i);melde('Figur: '+(ZN(i)?'Der Zensierte':FIG[i].n));const e=WAF.findIndex(w=>w.eig===i);if(e>=0)R&&R.neu_.push('Mit eigener Waffe')}}
function freiW(i){if(!SP.frei.w.includes(i)){SP.frei.w.push(i);melde('Waffe: '+WAF[i].n)}}
function freiL(i){if(!hatL(i)){SP.frei.l.push(i);melde('Musik: '+LIED[i].n)}}
function freiZ(id){const i=ZAU.findIndex(z=>z.id===id);if(!hatZ(i)){SP.frei.z.push(i);melde('Gabe: '+ZAU[i].n)}}
function bossSieg(B){const k=B.g>=0?'x'+B.g:R.w+'_'+B.b,neu=!SP.b[k];SP.b[k]=(SP.b[k]||0)+1;SP.st.boss++;if(SP.fig===0)SP.red++;const dauer=R.zt-B.t0;
  R.bm.push({w:R.w,g:B.g,b:B.b,ohne:B.heil&&R.herz>=1&&B.heil===1,voll:R.herz>=R.max,eins:R.herz<=1||R.max===1,waf:SP.waf,dauer,spr:!!B.sprF,fen:B.rund+1});if(B.rund<=1)SP.st.kurz=(SP.st.kurz||0)+1;if(B.g<0&&R.w===3&&B.b===1&&!B.spT)R.perchta=1;SP.st.reihe=B.heil?(SP.st.reihe||0)+1:0;SP.st.reiheB=Math.max(SP.st.reiheB||0,SP.st.reihe);if(R.w>=6&&B.heil)SP.st.u7=1;
  const t=B.g>=0?8:WR().tk+2*R.kreis;SP.tok+=t+(hatG('stille')?2:0);R.tok+=t;R.neu_.push(`${t} Token`);
  if(B.g>=0){SP.geh[B.g]=1;freiF(GEH[B.g].fig)}
  if(neu&&B.g<0){const n=NS.indexOf(R.w);if(n>=0&&!SP.b[R.w+'_'+(1-B.b)])melde('Kostüm: '+FIG[0].s.find(s=>s[0]===n+1)[1])}
  if(R.mod==='hp'){const p=R.w-9;if(SP.plane===p){SP.plane=p+1;if(p>9){SP.m+=5000;SP.tok+=20;R.neu_.push('Ebene '+(p+1)+': 5.000 Münzen, 20 Token');if(p%2)R.neu_.push('Neuer Schmuck im Ritterduell')}}const w=WAF.findIndex(q=>q.pl===p);if(w>=0)freiW(w);if(!R.kerze)SP.st.ohneK=1}
  SP.welt=Math.max(SP.welt,R.mod==='sp'?R.w:0);pruefeAlles();sichern()}
function siegLauf(){const s=SP.st;s.sieg++;if(!SP.siegf.includes(SP.fig))SP.siegf.push(SP.fig);if(SP.tier<0)s.ohneT=1;if(R.waf===0)s.rost=1;if(WAF[R.waf].hand)s.faust=1;if(WAF[R.waf].k==='Mittelalter')s.mittel=1;if(R.max===1||R.herz===1)s.eins=1;if(s.sieg===1)SP.neu.push('Higher Planes');pruefeAlles();sichern()}
const ORT={'Stadt der Kathedrale':1,Totenmoor:2,'Wilden Jagd':3,Beinhaus:4,Zwergenmine:5,Frostfjord:6,Babylon:7,Helheim:8},PLA={'Berg der Läuterung':0,Kitesch:1,Eden:2,Irem:3,Xibalba:4,Guixu:5,'Sphären':6,Tschinwat:7,'letzten Tag':8,'Neu Jerusalem':9};
const BNA={Roggenmuhme:'0_1',Valtin:'0_0',Gargouille:'1_1',Bischof:'1_0','Grendels Mutter':'2_0',Grendel:'2_1',Perchta:'3_1',Jagdherrn:'3_0',Totentanz:'4_0','drei Toten':'4_1',Fafnir:'5_0',Regin:'5_1',Garm:'6_0',Hrym:'6_1',Tiamat:'7_0',Pazuzu:'7_1','Nidhöggr':'8_0',Hel:'8_1'};
const zz=t=>{const m=t.match(/\d[\d.]*/);return m?+m[0].replace(/\.(?=\d{3})/g,''):1};
// Ist diese Busse im laufenden Spiel erfuellt?
function bussOk(t){if(!R)return false;const n=zz(t),b=R.bm,s=SP.st;if(R.mod==='tag'&&/Higher|Schaffe/.test(t))return false;if(/Pendelk/.test(t))return (R.pend||0)>=5;if(/letzten Hieb des Fensters/.test(t))return !!R.siegelL;if(/ohne Sprung in seinen/.test(t))return b.some(q=>!q.spr);if(/Trugbilder/.test(t))return !!R.perchta;if(/ohne eine Lücke/.test(t))return (R.ketteM||0)>=n;if(/in der Luft in einer Welt/.test(t))return (R.luftG||0)-(R.luftW||0)>=n;if(/Bumerang/.test(t))return !!R.ausBume;if(/Zeichen-Angriff/.test(t))return !!R.ausSchrift;if(/Durchquere eine Welt/.test(t))return !!R.einsOk;if(/ohne Brocken/.test(t))return (R.breitO||0)>=1;if(/höchstens 2 Fenstern/.test(t))return (s.kurz||0)>=n;if(/bloßen Händen/.test(t))return !!s.faust;if(/Lege alle Waffen/.test(t))return !!WAF[R.waf].hand&&R.met>=n;if(/rostigen Waffe/.test(t))return b.filter(q=>q.waf===0).length>=3;
  if(/Meter ohne Treffer/.test(t))return (R.oTm||0)>=n;if(/er-Kombo/.test(t))return R.hk>=n;if(/Gegner in der Luft hinter|ohne zu landen/.test(t))return (R.lkMax||0)>=n;if(/in der Luft in einem Lauf/.test(t))return (R.luftG||0)>=n;if(/oberen Höhe/.test(t))return (R.obG||0)>=n;if(/mittleren Höhe/.test(t))return (R.rmMax||0)>=n;if(/Gegner in einem Lauf/.test(t))return R.toete>=n;if(/Goldland/.test(t))return (s.gold||0)+(R.gold>0?R.goldM:0)>=n;if(/Münzen in einem Lauf/.test(t))return R.muenz>=n;
  if(/breite Löcher/.test(t))return (R.breit||0)>=n;if(/breites Loch/.test(t))return (R.breit||0)>=1;if(/ohne Doppelsprung/.test(t))return (R.lo1||0)>=n;if(/Springe über/.test(t))return (R.lo||0)>=n;if(/Urnen/.test(t))return R.urn>=n;if(/Meter mit dem Rost/.test(t))return R.waf===0&&R.met>=n;if(/Meter in einem/.test(t))return R.met>=n;if(/zwei Höhen/.test(t))return (R.dop2||0)>=n;if(/Sekunden in der Luft/.test(t))return (R.lmax||0)>=n;if(/Ablassbrief/.test(t))return R.brief>=1;if(/Zauber im Boss/.test(t))return !!(R.boss&&R.zakt);if(/ohne Zauber bis/.test(t))return R.w>=2&&!R.zGew;if(/Gelübde/.test(t))return R.gel.length>=3;
  if(/Boss 1 ohne/.test(t))return b.some(q=>q.w===0&&q.ohne);if(/Boss 2 mit vollem/.test(t))return b.some(q=>q.w===1&&q.voll);if(/ab Welt 2 ohne/.test(t))return b.some(q=>q.w>=1&&q.ohne);if(/Bosse in Folge/.test(t))return (s.reiheB||0)>=n;if(/Bosse in einem Lauf ohne/.test(t))return b.filter(q=>q.ohne).length>=n;if(/drei Bosse/.test(t))return b.filter(q=>WAF[q.waf].k==='Mittelalter').length>=3;if(/Startwaffe/.test(t))return b.some(q=>WAF[q.waf].k==='Mittelalter');if(/Experimental/.test(t))return b.some(q=>WAF[q.waf].k==='Seltsames');if(/nur einem Herzen$/.test(t)&&/Boss mit/.test(t))return b.some(q=>q.eins);if(/unter 40/.test(t))return b.some(q=>q.dauer<40);
  if(/Beende den Salvation/.test(t))return /Haustier/.test(t)?!!s.ohneT:/Rostigen/.test(t)?!!s.rost:/Herzen/.test(t)?!!s.eins:s.sieg>0;if(/beide Bosse jeder/.test(t))return [...Array(9)].every((_,w)=>SP.b[w+'_0']&&SP.b[w+'_1']);if(/ohne Rastkerze/.test(t))return !!s.ohneK;
  if(/^Erreiche/.test(t))for(const k in ORT)if(t.includes(k))return SP.welt>=ORT[k];if(/^Schaffe/.test(t))for(const k in PLA)if(t.includes(k))return SP.plane>PLA[k];if(/^Besiege/.test(t))for(const k in BNA)if(t.includes(k))return !!SP.b[BNA[k]];return false}
const bussLohn=b=>100+b*20,busseFertig=()=>SP.busse.a.filter(b=>SP.busse.z[b]).length;
function bussMarke(){const f=SP.busse.f;if(f===10)SP.m+=1000;if(f===25)SP.tok+=10;if(f===50)freiW(WAF.findIndex(w=>w.n==='Dreißig Silberlinge'));if(f===75)SP.m+=5000;if(f===100){const i=TIER.findIndex(t=>t.n==='Der Sündenbock');if(!hatT(i)){SP.frei.t.push(i);melde('Haustier: Der Sündenbock')}}}
// Erfolge: [Stand, Ziel]
function erfStand(t){const s=SP.st,n=zz(t),b=k=>SP.b[k]?1:0,g=(a,e)=>{let z=0;for(let i=a*3;i<e*3;i++)if((SP.g[i]||0)>1)z++;return z},bo=(a,e)=>{let z=0;for(let w=a;w<e;w++)z+=b(w+'_0')+b(w+'_1');return z},waffen=WAF.filter((w,i)=>hatW(i)).length;
  if(/er-Kombo/.test(t))return [SP.best.k,n];if(/zwei Höhen/.test(t))return [s.doppelt,n];if(/Sekunden in/.test(t))return [Math.floor(s.lmax||0),n];if(/Lufttreffer/.test(t))return [s.lk||0,n];if(/Meter gesamt/.test(t))return [Math.floor(s.m),n];if(/Meter in einem/.test(t))return [SP.best.m,n];if(/Löcher/.test(t))return [s.loch,n];
  if(/Roggenmuhme/.test(t))return [b('0_1'),1];if(/Grendel und/.test(t))return [b('2_0')+b('2_1'),2];if(/Perchta/.test(t))return [b('3_1'),1];if(/Fafnir/.test(t))return [b('5_0')+b('5_1'),2];if(/Tiamat/.test(t))return [b('7_0')+b('7_1'),2];if(/Alle 18/.test(t))return [bo(0,9),18];if(/Alle 20 Bosse/.test(t))return [bo(9,19),20];if(/Bosse besiegt/.test(t))return [s.boss,n];if(/ab Welt 7/.test(t))return [s.u7||0,1];
  if(/Alle 27/.test(t))return [g(0,9),27];if(/Alle 30/.test(t))return [g(9,19),30];if(/am Boden/.test(t))return [s.t0,n];if(/in der Mitte/.test(t))return [s.t1,n];if(/Gegner oben/.test(t))return [s.t2,n];if(/Eine Welt/.test(t))return [s.sauber||0,1];if(/Fünf Welten/.test(t))return [s.sauber||0,5];if(/Gegner besiegt/.test(t))return [s.tote,n];
  if(/Münzen ges/.test(t))return [s.mz,n];if(/15 Waffen/.test(t))return [waffen,15];if(/Alle Waffen/.test(t))return [waffen,WAF.length];if(/5 Haustiere/.test(t))return [SP.frei.t.length,5];if(/Alle Haust/.test(t))return [SP.frei.t.length,TIER.length];if(/10 Sound/.test(t))return [SP.frei.l.length,10];if(/Alle 20 Sound/.test(t))return [SP.frei.l.length,20];if(/Urnen/.test(t))return [s.urn,n];if(/Alberich/.test(t))return [hatT(TIER.findIndex(q=>q.n==='Alberich'))?1:0,1];
  if(/Higher Planes gesch/.test(t))return [SP.plane,10];if(/rostiger/.test(t))return [s.rost||s.mittel||0,1];if(/ohne Waffe/.test(t))return [s.faust||0,1];if(/einem Herzen/.test(t))return [s.eins||0,1];if(/mit 5 Fig/.test(t))return [SP.siegf.length,5];if(/mit 20 Fig/.test(t))return [SP.siegf.length,20];if(/Dritter Kreis/.test(t))return [SP.kreis3||0,1];if(/Tagesb/.test(t))return [s.tage,30];if(/Bußbuch/.test(t))return [SP.busse.f,100];if(/geschafft/.test(t))return [Math.min(1,s.sieg),1];return [0,1]}
function erfLohn(i){const l=IN.erf[i][3],n=zz(l);if(/Münzen/.test(l))return {t:l,f:()=>SP.m+=n};if(/Token/.test(l))return {t:l,f:()=>SP.tok+=n};if(/^Soundtrack/.test(l)){const k=LIED.findIndex(q=>l.includes(q.n));return {t:'Musik: '+LIED[k].n,f:()=>freiL(k)}}if(/Ablass/.test(l))return lohnBesonders(l);if(/Higher Planes öffnen/.test(l))return {t:'2.000 Münzen',f:()=>SP.m+=2000};const b=lohnBesonders(l);return b||{t:'2.500 Münzen',f:()=>SP.m+=2500}}
const erfOffen=()=>IN.erf.map((e,i)=>i).filter(i=>!SP.erf.includes(i)&&(q=>q[0]>=q[1])(erfStand(IN.erf[i][2])));
function pruefeAlles(ende){const s=SP.st,g=Object.keys(SP.geh).length;if(R){s.lmax=Math.max(s.lmax||0,R.lmax||0);s.lk=Math.max(s.lk||0,R.lkMax||0);SP.best.k=Math.max(SP.best.k,R.hk);R.oTm=Math.max(R.oTm||0,R.oT);if(ende&&R.sauberW)s.sauber+=R.sauberW}
  const bed={1:s.tode>=1,2:s.boss>=10,3:SP.best.k>=50,4:s.urn>=50,5:s.boss>=25,6:SP.best.m>=5000,7:s.tote>=1000,8:s.sieg>=1,54:g>=10};for(const k in bed)if(bed[k])freiF(+k);
  if(g>=10)freiZ('gefesselt');if(s.zau>=1000)freiZ('wort');if(SP.frei.f.length>=30)freiZ('leben');if(SP.plane>3)freiZ('falten');if(SP.plane>6)freiZ('rad');if(SP.plane>9)freiZ('meer');
  [[14,1],[15,3],[16,4],[17,5],[18,6],[19,7],[20,9]].forEach(([l,p])=>{if(SP.plane>p)freiL(l-1)});
  for(const [n,k] of[['Alberich',11],['Goldenes Kalb',12]]){const i=TIER.findIndex(t=>t.n===n);if(!hatT(i)&&TAF[k]()){SP.frei.t.push(i);melde('Haustier: '+n)}}
  if(alleW()>=95&&!SP.wb){SP.wb=1;melde('Weltenbummler für jede Figur')}
  if(R&&!R.zu_)for(const b of SP.busse.a)if(b<100&&!SP.busse.z[b]&&bussOk(IN.busse[b])){SP.busse.z[b]=1;meldeK('Buße erfüllt',1.8);ton('gewinn',.5,1.2);R.neu_.unshift('Buße erfüllt: '+IN.busse[b])}}
let pruefT=0;function pruefTakt(dt){pruefT+=dt;if(pruefT>1){pruefT=0;R.oTm=Math.max(R.oTm||0,R.oT);for(const b of SP.busse.a)if(b<100&&!SP.busse.z[b]&&bussOk(IN.busse[b])){SP.busse.z[b]=1;meldeK('Buße erfüllt',1.8);ton('gewinn',.5,1.2);R.neu_.unshift('Buße erfüllt: '+IN.busse[b])}}}
// ---------------------------------------------------------------- Ablassmaschine
const SY=[{n:'Geld',z:()=>['muenze','u'],w:5},{n:'Bonus',z:()=>['herzgross','d'],w:3},{n:'Token',z:()=>['token','u'],w:3},{n:'Waffe',z:()=>['w3','u'],w:2}];
function zieh(){const s=SY.reduce((a,q)=>a+q.w,0);let r=rnd(s);for(let i=0;i<SY.length;i++)if((r-=SY[i].w)<0)return i;return 0}
function automat(){const A=AU;tafel(452,36,800,714,{f:'#5a1c2c',r:'#ffd860',i:'#f0b83c',al:1});text('Ablassmaschine',852,116,62,{a:'center',lo:'#ffb868'});text('Ablassbriefe: '+A.z,852,166,36,{a:'center',f:'#f4ecd8',lo:'#c8bca0'});const dreht=A.t>=0;if(dreht)A.t+=1/60;
  for(let i=0;i<3;i++){const x=572+i*196,y=196;X.fillStyle='#120a14';X.fillRect(x-8,y-8,184,276);const v=X.createLinearGradient(0,y,0,y+260);v.addColorStop(0,'#8a7a58');v.addColorStop(.5,'#f4ead0');v.addColorStop(1,'#8a7a58');X.fillStyle=v;X.fillRect(x,y,168,260);X.save();X.beginPath();X.rect(x,y,168,260);X.clip();const halt=.9+i*.45,rest=dreht?Math.max(0,halt-A.t):0,off=rest*9,k=Math.floor(off);if(dreht){if(k!==A['k'+i]){A['k'+i]=k;if(rest>0)ton('walze',.5)}}for(let q=-1;q<=1;q++){const s=SY[(((A.w[i]+k+q)%4)+4)%4],yy=y+130-(q-(off-k))*130*-1*-1;const [n,a]=s.z(),py=y+130+(q-(off-k))*130;if(a==='u')ui(n,x+84,py,n==='w3'?1.5:4);else ding(n,x+84,py,3.4)}X.restore();X.strokeStyle='#ffd860';X.lineWidth=5;X.strokeRect(x,y,168,260)}
  X.fillStyle='#e02c2c';X.fillRect(552,323,8,8);X.fillRect(1148,323,8,8);
  if(dreht&&A.t>2.0){A.t=-1;const w=A.w,n=[0,0,0,0];w.forEach(q=>n[q]++);let t='Nichts. Der Himmel schweigt.',m=0;const mx=Math.max(...n),q=n.indexOf(mx);if(mx===3){if(q===0){m=500;t='Dreimal Geld: 5 Goldmünzen!'}if(q===1){SP.bonus=1;m=60;t='Bonus: doppelte Münzen im nächsten Lauf!'}if(q===2){SP.tok+=3;t='Dreimal Token: 3 Boss-Token!'}if(q===3){const f=WAF.map((w,i)=>i).filter(i=>!SP.frei.w.includes(i)&&kaufbarW(i)&&WAF[i].p>0&&WAF[i].p<=8000);if(f.length){const i=wahl(f);SP.frei.w.push(i);t='Neue Waffe: '+WAF[i].n+'!'}else{m=2000;t='Alle Waffen da: 20 Goldmünzen!'}}ton('gewinn')}else if(mx===2){m=[60,40,50,80][q];t=`Zweimal ${SY[q].n}: ${m/10} Silbermünzen`;ton('muenze')}else ton('landung');SP.m+=m;A.l=t;sichern()}
  if(A.l&&A.t<0)text(A.l,852,530,breit(A.l,40)>720?32:40,{a:'center',f:'#ffe28a',lo:'#f0902c'});
  if(A.t<0&&A.z>0)knopf('Hebel ziehen',852,622,420,90,()=>{A.z--;A.t=0;A.w=[zieh(),zieh(),zieh()];if(rnd()<.32)A.w[1]=A.w[0];if(rnd()<.22)A.w[2]=A.w[1];A.l=null;ton('hebel')},{g:46});if(A.t<0)knopf(A.z?'Überspringen':'Zur Abrechnung',852,706,A.z?260:420,A.z?52:80,()=>geh('abrechnung'),{f:'#5a4a60',g:A.z?28:40})}
// ================================================================ Gesichts-Werkstatt, Erfolgs-Kostueme und besondere Belohnungen
const MASK_=['Eisenmaske','Pestschnabel','Totenschädel','Theatermaske','Steingesicht','Kopfkorb','Augenbinde','Spiegel','Stahlhelm','Hörner','Schleier'],
 FMA=[['Knochen',0],['Gold','#f0c850'],['Kupfer','#d88850'],['Blut','#d84848'],['Jade','#68c898'],['Himmel','#88b8f0'],['Nacht','#6a6480'],['Rosa','#f0a8c8']],
 FCO=[['Schatten',0],['Rostrot','#8a3a20',1],['Moos','#3c5a34'],['Tiefsee','#20407a'],['Wein','#6a1c3c'],['Asche','#74747c'],['Ocker','#8a6824'],['Schnee','#d0d0d8']],
 FZI=[['Silber',0],['Gold','#f0c850'],['Blut','#e04848'],['Gift','#88e060'],['Glut','#ff9040'],['Violett','#b078f0'],['Türkis','#50d8d0'],['Rosa','#f890c0']];
const gesD=()=>SP.ges||(SP.ges={m:0,a:0,b:0,c:0}),gesAn=()=>{const g=SP.ges;return !!g&&(g.m||g.a||g.b||g.c)};
// Farben der Zeichnung erkennen: warmes Hell = Maske, dunkles Violett = Mantel, kuehles Hell = Zierrand
function gesFarbe(W){const g=gesD(),z=[FMA[g.a][1],FCO[g.b][1],FZI[g.c][1]].map(c=>c?hex(c):null),d=new Uint8ClampedArray(W.data),M=new Map();for(let j=0;j<d.length;j+=4){if(!d[j+3])continue;const k=d[j]<<16|d[j+1]<<8|d[j+2];let v=M.get(k);if(v===undefined){const r=d[j],q=d[j+1],b=d[j+2],mx=Math.max(r,q,b),mn=Math.min(r,q,b),s=mx?(mx-mn)/mx:0,l=(r*.35+q*.45+b*.2);v=null;let c=null,ref=1;if(r>=b+4&&r>=q&&s<.34&&l>88){c=z[0];ref=215}else if(b>=q&&b>r-6&&l<112&&s>.08){c=z[1];ref=74}else if(b>=r&&l>=112&&s<.45){c=z[2];ref=196}if(c){const f=l/ref;v=[0,1,2].map(i=>Math.min(255,f<1?c[i]*f:lerp(c[i],255,Math.min(1,(f-1)*.8))))}M.set(k,v)}if(v){d[j]=v[0];d[j+1]=v[1];d[j+2]=v[2]}}return new ImageData(d,W.width,W.height)}
const gesBlatt=()=>gesAn()&&gesD().m?'k_0_m'+gesD().m:'k_0_0';
MALE.gesicht=function(){homeBild();dunkel(.55);zurueck('inv');text('Gesicht des Namenlosen',852,84,56,{a:'center',lo:'#ffb868'});const g=gesD();if(SP.fig===0&&skinVon(0)===0)portraet(300,640,4.4);else text('Nimm zuerst den Namenlosen im Grundkostüm',300,400,24,{a:'center'});tafel(560,130,1110,620,{f:'#241c52',al:.97});
  const setz=(k,v)=>{g[k]=v;ton('knopf');sichern();leereFJ()};
  text('Maske',590,184,34,{lo:'#ffb868'});MASK_.forEach((n,i)=>{const x=590+(i%4)*266,y=202+(i/4|0)*74;kachel(x,y,254,64,g.m===i,g.m===i,1);text(n,x+127,y+43,passt(n,28,230),{a:'center'});KN.push([x,y,254,64,()=>setz('m',i)])});
  [['Maskenfarbe','a',FMA],['Mantel','b',FCO],['Zierrand','c',FZI]].forEach(([t,k,L],r)=>{const y=470+r*96;text(t,590,y,28,{lo:'#ffb868'});L.forEach((q,i)=>{const x=590+i*133,zu=q[2]&&!SP.rostrot;X.fillStyle=g[k]===i?'#ffe28a':'#5a4c80';X.fillRect(x,y+10,122,52);X.fillStyle=q[1]||['#e8e4d8','#34304a','#c8d4dc'][r];X.fillRect(x+5,y+15,112,42);if(zu){X.fillStyle='rgba(10,5,24,.72)';X.fillRect(x+5,y+15,112,42);ui('schloss',x+61,y+36,1.4)}KN.push([x,y+10,122,52,()=>{if(zu){ton('warnung',.4);sage('Rostrot gibt es für den Erfolg Erste Münze');return}setz(k,i);meld=q[0];meldT=1}])})})};
// ---- Belohnungen der Erfolge
const ERFK=['Kerzenträger','Federkleid','Pilgerkutte','Der Ruhelose','Der Zweigesichtige','Der Gefallene','Totengräber','Der Reine','Geldwechsler','Der Dirigent','Der Vollendete','Asket','Der Vielgestaltige','Kalendermönch'];
WS_.push(['Kettenglut','Kriegsflegel',-1,'#8a2408','#ffc860'],['Richtschwert','Zweihänder',-1,'#50080c','#f0d8d0'],['Museumsglanz','Durendal',-1,'#4a5a78','#ffffff'],['Edelrost','Rostiges Kurzschwert',-1,'#7a3810','#ffb060']);
function lohnBesonders(l,still){const nn=l.replace(/^[^:]*: /,''),m=t=>{if(!still)melde(t)};
  if(/^Skin/.test(l)){const j=ERFK.indexOf(nn);if(j>=0)return {t:'Kostüm: '+nn,f:()=>{SP.frei.s['0_a'+j]=1;m('Kostüm: '+nn)}}}
  if(/^Waffen-Skin/.test(l)){const j=WS_.findIndex(w=>w[0]===nn);if(j>=0)return {t:'Waffen-Kostüm: '+nn,f:()=>{SP.wskin=SP.wskin||{};SP.wskin[j]=1;m('Waffen-Kostüm: '+nn+' für '+WS_[j][1])}}}
  if(/^Zauber-Farbe/.test(l))return {t:'Weißes Feuer für Zauber',f:()=>{SP.weiss=1;m('Weißes Feuer beim Zaubern')}};if(/^Farbe/.test(l))return {t:'Mantelfarbe: Rostrot',f:()=>{SP.rostrot=1;m('Mantelfarbe Rostrot')}};if(/^Hintergrund/.test(l))return {t:'Hintergrund: Der Abgrund',f:()=>{SP.abgrund=1;m('Hintergrund: Der Abgrund')}};
  if(/^Haustier-K/.test(l))return {t:'Halsglocken für Haustiere',f:()=>{SP.glocke=1;m('Halsglocken für alle Haustiere')}};if(/^Tanz/.test(l))return {t:'Tanz auf der Startseite',f:()=>{SP.tanz=1;m('Tanz: Tippe auf deine Figur')}};if(/^Titelbild/.test(l))return {t:'Titelbild: Losgesprochen',f:()=>{SP.titelL=1;m('Titelbild: Losgesprochen')}};if(/Ablass/.test(l))return {t:'3 Ablassbriefe',f:()=>{SP.briefe=(SP.briefe||0)+3}};return null}
// Wer Erfolge schon abgeholt hat, bekommt die neuen Belohnungen nach
function nachholen(){if(SP.nachg===1)return;SP.nachg=1;for(const i of SP.erf){const l=IN.erf[i][3];if(/Münzen|Token|Soundtrack|Ablass|Higher/.test(l))continue;const b=lohnBesonders(l);if(b)b.f()}}
// ---- Kleine Schaustuecke
function weissesFeuer(){if(!SP.weiss||!R.zakt||R.ende)return;for(let i=0;i<9;i++){const u=(T*1.6+i*.137)%1,x=PX+((i*47)%46-23)*(1-.4*u)+5*sin(T*7+i),y=G0-R.y-70*u,g=5*(1-u)+1;S.fillStyle=u<.35?'#ffffff':u<.7?'#d8f0ff':'#90b8ff';S.globalAlpha=.85*(1-u);S.fillRect(x-g/2|0,y-g|0,g|0||1,g*1.6|0||1)}S.globalAlpha=1}
function glocke(q,x,y){if(!SP.glocke)return;const w=q[2],gx=Math.round(x-q[4]+w*.72),gy=Math.round(y-q[5]+q[3]*.56+1.5*sin(T*11));for(const [a,b,c,d,f] of[[-3,-4,7,7,'#3a2408'],[-2,-3,5,5,'#e8b030'],[-2,-3,2,3,'#fff0a0'],[-3,2,7,2,'#a87018'],[-1,4,2,2,'#3a2408']]){S.fillStyle=f;S.fillRect(gx+a,gy+b,c,d)}}
function losgesprochen(){if(!SP.titelL)return;X.save();X.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const a=-1.25+i*.31+.03*sin(T*.7+i),g=X.createLinearGradient(852,40,852+900*sin(a),40+900*cos(a));g.addColorStop(0,'rgba(255,220,130,.34)');g.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=g;X.beginPath();X.moveTo(852,20);X.lineTo(852+980*sin(a-.06),20+980*cos(a-.06));X.lineTo(852+980*sin(a+.06),20+980*cos(a+.06));X.fill()}X.restore();for(let i=0;i<40;i++){const u=(T*.06+i*.0731)%1;X.fillStyle=`rgba(255,232,160,${.8*sin(u*PI)})`;X.fillRect((i*397%1704)+20*sin(T+i),786*(1-u),5,5)}text('Losgesprochen',852,690,44,{a:'center',f:'#fff4c0',lo:'#f0b030'})}
let TANZ=0;
// Bei Zeichen und Bumerang mitzaehlen, ob man den ganzen Angriff unverletzt uebersteht
function angriffWacht(B){const a=B&&!B.tot&&B.ph==='fern'?B.d.art[B.k][0]+B.k+'_'+B.rund:'';if(a===R.wa_)return;if(R.wa_&&R.wg===(R.getr||0)&&R.boss===R.wb){if(R.wa_.startsWith('schrift'))R.ausSchrift=1;if(R.wa_.startsWith('bumerang'))R.ausBume=1}if(R.wa_&&R.wa_.startsWith('spiegel')&&R.wg!==(R.getr||0)&&B)B.spT=1;R.wa_=a;R.wg=R.getr||0;R.wb=B}
function faustBild(_,__,x,y,w,h,dk){const g=Math.min(w,h)/17|0,F=['..XXXXXXX...','.XabXabXabX.','XaabaabaabaX','XabbabbabbaX','XaaaaaaaaaaX','XbXXXXaaaabX','XaaaaaXaaabX','.XbbbbXaabX.','..XXXXXabX..','....XaabbX..','....XabbbX..','....XXXXXX..'],P={X:'#1a0e14',a:dk?'#3a3058':'#e0a880',b:dk?'#2a2248':'#a86a50'};F.forEach((z,j)=>[...z].forEach((c,i)=>{if(P[c]){X.fillStyle=P[c];X.fillRect(x-6*g+i*g|0,y-12*g+j*g|0,g+1,g+1)}}))}
// ================================================================ Ritterduell. Eigenes Modul mit eigener Zeichenflaeche
const DUELL=HOST=>{
// Faerbt die farblosen Teile ein: Metall und Stoff haben eigene Helligkeitsstufen, Schatten kippen ins Blaue, Licht ins Warme
const hls=c=>{const n=parseInt(c.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,a=Math.max(r,g,b),i=Math.min(r,g,b),l=(a+i)/2;if(a===i)return [0,l,0];const d=a-i,s=l<=.5?d/(a+i):d/(2-a-i);let h=r===a?(g-b)/d:g===a?2+(b-r)/d:4+(r-g)/d;return [((h/6)%1+1)%1,l,s]};
const rgb=(h,l,s)=>{const m2=l<=.5?l*(1+s):l+s-l*s,m1=2*l-m2,v=h=>{h=((h%1)+1)%1;return h<1/6?m1+(m2-m1)*h*6:h<.5?m2:h<2/3?m1+(m2-m1)*(2/3-h)*6:m1};return s?[v(h+1/3),v(h),v(h-1/3)].map(x=>Math.round(255*x)):[l,l,l].map(x=>Math.round(255*x))};
const RAMPE={},rampe=(c,me)=>RAMPE[c+me]||(RAMPE[c+me]=(()=>{const [h,l,s]=hls(c),T=me?[.30,.48,.68,.88,1.06,1.28,1.55]:[.42,.60,.78,.94,1.06,1.18,1.30],o=T.map((t,i)=>{let d=(i<3?.62-h:.11-h);d=((d+.5)%1+1)%1-.5;return rgb(h+d*Math.abs(i-3)*.035,Math.min(.96,l*t),Math.max(0,Math.min(1,s*(1.12-.05*i))))});return [[14,10,16],...o]})());
// Haut wird im Schatten nicht orange, sondern nur dunkler und etwas kuehler
const HRAMPE={},hautRampe=c=>HRAMPE[c]||(HRAMPE[c]=(()=>{const [h,l,s]=hls(c);return [[14,10,16],...[.50,.66,.81,.94,1.04,1.13,1.22].map((t,i)=>rgb(((h+(i<3?-.012*(3-i):.004*(i-3)))%1+1)%1,Math.min(.95,l*t),Math.max(0,Math.min(1,s*(i<3?.92-.05*(2-i):.95-.05*(i-3))))))]})());
function faerbe(bild,farben,TP){const c=document.createElement('canvas');c.width=bild.width;c.height=bild.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bild,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){if(a[i+3]<128){a[i+3]=0;continue}const k=a[i],s=k>>1,me=k&1,f=s>=20?TP.fx[s-20]:farben[TP.sn[s]]||'#888888',q=(s===7?hautRampe(f):rampe(f,me))[Math.round(a[i+1]/30)];a[i]=q[0];a[i+1]=q[1];a[i+2]=q[2];a[i+3]=255}x.putImageData(d,0,0);return c}
// Duell mit echten Gegenstaenden: Klingen sind Stangen mit Masse und Schwung, jeder Koerperteil ist fest. Nicht Teil des Spiels.
const CV=typeof HOST!=='undefined'?HOST.cv:document.getElementById('c'),X=CV.getContext('2d'),Q=.3125,U=1/Q,W=1136,H=524,G=462,LW=1900,S0=document.createElement('canvas');S0.width=Math.ceil(W*Q);S0.height=Math.ceil(H*Q);const S=S0.getContext('2d');
let sd=7;const rnd=(a=1,b)=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;const r=((t^t>>>14)>>>0)/4294967296;return b===undefined?r*a:a+r*(b-a)};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,gl=v=>{v=cl(v,0,1);return v*v*(3-2*v)},R_=Math.PI/180,wr=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI},hyp=Math.hypot,wahl_=a=>a.length?a[rnd(a.length)|0]:null;
const LOG=[];let vt=0,A=null,TP,BILD={},WL=[],spiele=null;const TZ={};let ton=(n,v=1,r=1)=>{if(vt-(TZ[n]||-9)<.05)return;TZ[n]=vt;if(spiele)spiele(n,v,r);else LOG.push([+vt.toFixed(3),n,v,r])};
const kopie=i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c};
const TEIL={kopf:150,hals:62,brust:125,bauch:105,oarm1:78,uarm1:62,hand1:36,oarm2:78,uarm2:62,hand2:36,osch1:128,usch1:98,osch2:128,usch2:98};
const NAME={kopf:'Kopf',hals:'Hals',brust:'Brust',bauch:'Bauch',oarm1:'Oberarm',uarm1:'Unterarm',hand1:'Handgelenk',oarm2:'Oberarm',uarm2:'Unterarm',hand2:'Handgelenk',osch1:'Oberschenkel',usch1:'Schienbein',osch2:'Oberschenkel',usch2:'Schienbein'};
const BILDT={kopf:'he',hals:'he',brust:'ru',bauch:'ru',oarm1:'oa1',uarm1:'ua1',hand1:'ua1',oarm2:'oa2',uarm2:'ua2',hand2:'ua2',osch1:'os1',usch1:'us1',osch2:'os2',usch2:'us2'};
const dk_=(c,f)=>{const [h,l,s]=hls(c),q=rgb(h,Math.min(1,l*f),s);return '#'+q.map(x=>x.toString(16).padStart(2,'0')).join('')};
function farben(c,g){return {platte:c[0],zier:c[1],aermel:c[2],unter:dk_(c[2],.8),rock:c[2],hose:dk_(c[2],.6),schuh:'#5a4032',haut:GHAUT[g.s]||'#d8a888',haar:GHAAR[g.hf]||'#2a1c18',klinge:hls(c[0])[1]<.3?'#8a90a0':'#b8bcc4',griff:'#5a3020'}}
let FK={},FKn=0,BOGEN=null;const tb_=n=>BILD['t_'+n]||(BILD['t_'+n]=(()=>{const [x,y,w,h]=TP.at[n],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(BOGEN,x,y,w,h,0,0,w,h);return c})());
function stueck(n,F,schl){const k=n+schl;if(!FK[k]){if(++FKn>260){FK={};FKn=1}FK[k]=faerbe(tb_(n),F,TP)}return kopie(FK[k])}
const STIL0={hub:1,br:1,ti:0,sp:0,le:0,ga:1},W0_=[0,0,0,0,0];
class Kaempfer{constructor(L,name,x,f){Object.assign(this,{L,k:name,x,f,gr:L.gr||1,vx:0,ph:0,lean:0,lv:0,duck:0,hx:46,hy:-34,phi:28*R_,phiZ:28*R_,sx:0,sy:0,geh:0,bl:0,st:100,blut:100,rate:0,tot:0,puls:rnd(9),knie:0,knT:0,kn:0,kv:0,ben:0,tritt:-1,trittP:0,W:[],druck:{},ax:0,ay:0,fuehr:1,zieh:0,lunge:1,blind:0,schwung:0,hb:null,holt:0,off:0,hart:.35});
  this.fs=SCHULEN[L.fs]||SCHULEN.strasse;if(L.gott!==undefined){this.P={};this.M={};this.FC={};gottBau(this,L);return}const t=L.t,K=L.k||{},g=L.g||{s:2,hf:1,f:0,h:1,b:0,z:0,a:0,p:0},P=this.P={},M=this.M={},FC=this.FC={},grund=t.ru?zerl(t.ru).o:'N';
  const hol=(k,n,o)=>{const F=farben(FARB(o),g);P[k]=stueck(n,F,o+'_'+g.s+'_'+g.hf);M[k]=TP.m[n];FC[k]=F},sicht=(s,leer)=>{const v=K[s]||t[s];if(!v||v==='-')return leer?[leer,grund]:null;const z=zerl(v);return [spriteVon(z.s,z.k),z.o]};
  let v=sicht('ru','ru5');hol('ru',...v);v=sicht('ro','ro4');hol('ro',...v);v=sicht('oa','oa3');hol('oa1',...v);hol('oa2',...v);v=sicht('ua','ua2');hol('ua1',...v);hol('ua2',...v);v=sicht('be','os2');const be=v[0].replace(/^be/,'os');hol('os1',be,v[1]);hol('os2',be,v[1]);const us=be.replace(/^os/,'us');hol('us1',us,v[1]);hol('us2',us,v[1]);
  P.ko=kopfBild(g);M.ko=TP.m.kf0;v=sicht('he');this.hz=v?1:0;if(v)hol('he',...v);else{P.he=P.ko;M.he=M.ko}v=sicht('ma');if(v)hol('ma',...v);if(t.sc)hol('sc',...sicht('sc'));v=t.wa?sicht('wa'):['wa_kurz','N'];hol('wa',...v);this.wn_=t.wa?zerl(t.wa).k:'kurz';M.wa=Object.assign({},TP.m['wa_'+this.wn_],{x:TP.m[v[0]].x,y:TP.m[v[0]].y,bl:TP.m[v[0]].l});if(K.guert){const z=zerl(K.guert);hol('gw','wa_'+z.k,z.o);P.do=P.gw;M.do=Object.assign({},TP.m['wa_'+z.k],{l:Math.min(96,TP.m['wa_'+z.k].l)})}else hol('do','wa_dolch',grund);if(K.rueck){const z=zerl(K.rueck);hol('rw','wa_'+z.k,z.o)}if(K.rschild){const z=zerl(K.rschild);hol('rs_','sc_'+z.k,z.o)}
  gewand(this,sicht);const ti=s=>t[s]?teilD(t[s]).t:0,W_=werte(t);this.last=W_.gew;this.T={};for(const q in TEIL)this.T[q]={v:TEIL[q],f:TEIL[q],r:0,ab:0};const T=this.T,set=(n,r)=>{T[n].r=T[n].m=r},hr=s=>t[s]?(()=>{const q=ti(s),i=Math.min(5,q|0);return lerp(HR[s][i],HR[s][i+1],q-i)})()*MATF[ruArt(teilD(t[s]).b)]:0;set('kopf',hr('he'));set('hals',t.he&&teilD(t.he).zu?.8:0);set('brust',hr('ru'));set('bauch',hr('ru')*.7+ti('ro')*.12);for(const s of[1,2]){set('oarm'+s,hr('oa'));set('uarm'+s,hr('ua'));set('hand'+s,ti('ua')>=4?1:ti('ua')*.22);set('osch'+s,hr('be')+ti('ro')*.06);set('usch'+s,hr('be'))}if(t.sc)this.sch={r:2.2+.7*ti('sc')};
  this.waffe('wa')}
 waffe(k){const q=this.M[k],L=q.l,kopfl=k!=='do'&&KOPFL.includes(this.wn_),c=L*(q.schaft?.42:kopfl?.62:.36);this.wk=k;this.wf={L,c,m:q.m,I:q.m*L*L/10.5,s:q.s,d:q.d,stich:q.stich||1,schaft:q.schaft||0,kopfl,x:0,y:0,vx:0,vy:0,th:this.f*this.phi,om:0,neu:1}}
 // ---- Koerperhaltung
 kann(a){return !this.T['oarm'+a].ab&&!this.T['uarm'+a].ab&&!this.T['hand'+a].ab}
 griffig(a){const T=this.T;return this.kann(a)&&T['hand'+a].f>T['hand'+a].v*.42&&T['uarm'+a].f>T['uarm'+a].v*.25&&T['oarm'+a].f>T['oarm'+a].v*.18}
 bein(a){const T=this.T;return T['osch'+a].ab||T['usch'+a].ab?0:.35+.65*Math.min(T['osch'+a].f/T['osch'+a].v,T['usch'+a].f/T['usch'+a].v)}
 get kraft(){const T=this.T,a=this.fuehr||1,q=n=>T[n+a].f/T[n+a].v;return (.35+.65*Math.max(0,Math.min(q('oarm'),q('uarm'))))*(.55+.45*this.st/100)*(.45+.55*Math.min(1,this.blut/65))*(this.ben>0?.38:1)*(this.off>0?.6:1)*(this.fuehr===2?.8:1)*(this.gen?.55+.55*this.gen.k:1)*(!this.sch&&this.fuehr===1&&this.kann(2)?1.12:.92)}
 pose(){const F=this,w=F.ph,s=Math.sin,g=Math.abs(F.vx)>12?1:0,am=F.am=(F.am||0)+((g?Math.min(1,Math.abs(F.vx)/110):0)-(F.am||0))*.05,ri=Math.sign(F.vx*F.f)||1,kn=F.knie,gr=F.gr;
  const fs=F.gott===undefined&&F.fs&&!F.tot?F.fs:STIL0,hb=fs.hub,wp=F.gott===undefined&&F.wp_||W0_,hp=F.hopp>0?Math.sin(F.hopp/.34*Math.PI)*26*Math.max(fs.sp,F.hs||0):0,u1=Math.max(0,s(w))*20*am*hb,u2=Math.max(0,s(w+Math.PI))*20*am*hb;const au=F.au||0;let fx=36*fs.br+au*52+Math.cos(w)*34*am*ri-6*am,fy=-u1*(1-au)-hp,bx=-36*fs.br-au*16+Math.cos(w+Math.PI)*34*am*ri+2*am;
  if(F.tritt>=0){const t=F.tritt,k=t<.13?gl(t/.13):t<.26?1:1-gl((t-.26)/.22),e=t<.13?0:t<.2?gl((t-.13)/.07):t<.28?1:1-gl((t-.28)/.15);fx=lerp(fx,lerp(44,142,e),k);fy=lerp(fy,lerp(-52,F.trittH,e),k)}
  const gg=F.gg,lg=F.lg||1;let by=-u2*(1-au)-hp,Hh=134*lg,fw=null;if(gg&&F.tritt<0){const [H_,a_,b_]=gehG(w/6.2832,am,60*gr*lg,82*gr*lg),z_=1-am;Hh=H_/gr;fx=lerp(a_[0]+15*z_,96,au);fy=lerp(a_[1]-H_,-9,au);bx=lerp(b_[0]-13*z_,-46,au);by=lerp(b_[1]-H_,-9,au);fw=[a_[2]*(1-au),b_[2]*(1-au)];F.lag=[a_[3]*(1-au)+au*14,b_[3]*(1-au)+au*8]}const hy=lerp(-Hh+au*24+F.duck*30+(gg?0:3)*Math.abs(s(w))*am+1.5*s(vt*2.4)*(2-F.st/100)+fs.ti*30*(1-au*.35)+wp[3]*(1-au)-hp,-66,kn)*gr,hip=[F.lean*-.12-(F.tritt>=0?10:0),hy],le=(F.lean+6+(gg?gg.le-5+au*7:0))*R_,hals=[hip[0]+Math.sin(le)*86*gr,hip[1]-Math.cos(le)*86*gr],sh=[hip[0]+Math.sin(le)*70*gr+4,hip[1]-Math.cos(le)*70*gr],T=F.T;
  const bein=(x,y,n)=>{const a=[hip[0],hip[1]+4],L1=60*gr*lg,L2=82*gr*lg,ab=T['osch'+n].ab||T['usch'+n].ab===2;if(kn>.02&&(ab||n===(F.T.osch1.ab||F.T.usch1.ab===2?1:2))){const k=[lerp(x*.4,a[0]-6,kn),lerp(hy+58,-7,kn)];return [a,k,[k[0]-62,k[1]+3]]}if(kn>.02)x=lerp(x,x>0?74:-74,kn);let dx=x-a[0],dy=y-a[1],d=Math.min(hyp(dx,dy),L1+L2-1);const u=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),b=Math.atan2(dx,dy),an=b+u,k=[a[0]+Math.sin(an)*L1,a[1]+Math.cos(an)*L1],q=Math.atan2(x-k[0],y-k[1]);return [a,k,[k[0]+Math.sin(q)*L2,k[1]+Math.cos(q)*L2]]};
  const B1=bein(fx,fy,1),B2=bein(bx,by,2),hand=[sh[0]+F.hx,sh[1]+F.hy],wd=[Math.sin(F.phi),-Math.cos(F.phi)];
  const arm=(o,h)=>{const L1=46*gr,L2=68*gr;let dx=h[0]-o[0],dy=h[1]-o[1],d=hyp(dx,dy);if(d>L1+L2-2){const q=(L1+L2-2)/d;dx*=q;dy*=q;d=L1+L2-2}const b=Math.atan2(dx,dy),u=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*Math.max(d,24)),-1,1)),an=b-u;return [o,[o[0]+Math.sin(an)*L1,o[1]+Math.cos(an)*L1],[o[0]+dx,o[1]+dy]]};
  const st=(o,p)=>{const a=.22+.16*s(vt*7+p)-F.lean*.012;return [o,[o[0]+Math.sin(a)*46*gr,o[1]+Math.cos(a)*46*gr],[o[0]+Math.sin(a+.25)*112*gr,o[1]+Math.cos(a+.25)*112*gr]]};
  const o1=[sh[0]-6,sh[1]],o2=[sh[0]+12,sh[1]+2],h2=[hand[0]-wd[0]*26,hand[1]-wd[1]*26];let A1,A2;if(F.fuehr===1){A1=arm(o1,hand);A2=!F.kann(2)?st(o2,0):F.sch?arm(o2,F.schH||[sh[0]+58,sh[1]+14]):F.zieh>0?st(o2,0):arm(o2,h2)}else if(F.fuehr===2){A1=st(o1,1);A2=arm(o2,hand)}else{A1=st(o1,1);A2=F.sch&&F.kann(2)?arm(o2,F.schH||[sh[0]+58,sh[1]+14]):st(o2,0)}
  const kw=((F.gg?F.gg.ko:0)+F.lean*.6+F.kn+(F.ben>0?8*s(vt*6):0))*R_;return F.N={fw,hip,hals,kopf:[hals[0]+Math.sin(kw)*70*gr,hals[1]-Math.cos(kw)*70*gr],sh,B1,B2,A1,A2,hand,wd}}
 welt(p){return [this.x+p[0]*this.f,G+p[1]]}
 // ---- feste Koerperteile als Kapseln, vorne liegende zuerst
 koerper(){const N=this.N,w=p=>this.welt(p),T=this.T,g=this.gr,o=[],k=(n,a,b,r)=>o.push({n,a:w(a),b:w(b),r:r*g}),m=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
  if(this.sch){const c=N.A2[2],h=this.M.sc.l*.9;o.push({n:'sch',a:w([c[0]+12,c[1]-h]),b:w([c[0]+12,c[1]+h]),r:9})}
  const arm=(A,s)=>{if(T['oarm'+s].ab)return;k('oarm'+s,m(A[0],A[1],.25),A[1],13);if(T['uarm'+s].ab)return;k('uarm'+s,m(A[1],A[2],.12),m(A[1],A[2],.68),11);if(!T['hand'+s].ab)k('hand'+s,m(A[1],A[2],.86),A[2],9)};arm(N.A1,1);
  if(!T.kopf.ab){const c=m(N.hals,N.kopf,.64);k('kopf',m(N.hals,N.kopf,.5),m(N.hals,N.kopf,.82),25);k('hals',m(N.hals,N.kopf,-.02),m(N.hals,N.kopf,.14),8)}
  k('brust',m(N.hip,N.hals,.6),m(N.hip,N.hals,.86),33);k('bauch',m(N.hip,N.hals,.08),m(N.hip,N.hals,.38),31);
  for(const s of[1,2]){const B=N['B'+s];if(!T['osch'+s].ab){k('osch'+s,m(B[0],B[1],.25),B[1],17);if(!T['usch'+s].ab)k('usch'+s,m(B[1],B[2],.12),m(B[1],B[2],.95),13)}}arm(N.A2,2);return o}
 // ---- Waffe in der Hand: die Hand zieht mit begrenzter Kraft, der Rest ist Schwung
 get hw(){const w=this.wf;return [w.x-Math.sin(w.th)*w.c,w.y+Math.cos(w.th)*w.c]}
 punkt(s){const w=this.wf;return [w.x+Math.sin(w.th)*s,w.y-Math.cos(w.th)*s]}
 tempo(s){const w=this.wf;return [w.vx+w.om*s*Math.cos(w.th),w.vy+w.om*s*Math.sin(w.th)]}
 stoss(s,jx,jy){const w=this.wf;w.vx+=jx/w.m;w.vy+=jy/w.m;w.om+=s*(jx*Math.cos(w.th)+jy*Math.sin(w.th))/w.I;w.om=cl(w.om,-30,30)}
 lager(s,nx,ny){const w=this.wf,l=s*(nx*Math.cos(w.th)+ny*Math.sin(w.th));return 1/w.m+l*l/w.I}
 hieb(art,y=0){const F=this;if(F.tot||!F.fuehr||!F.wf||F.tritt>=0||F.st<5||F.off>0||A.fecht)return false;if(F.hb&&F.hb.t<F.hb.ta+F.hb.tz+.05)return false;const L=LINIE[art],w=F.wf,z=Math.sqrt(Math.max(.6,w.m))*(1.35-.35*Math.min(1.1,F.kraft)),st=F.holt>0?1:0,rip=F.rip>0?.68:1;if(rip<1){F.rip=0;sage('Riposte!','#c8f0ff')}F.holt=0;F.hb={art,t:0,t0:A.t,y,ta:L.ta*z*(F.hb?.8:1)*(st?.75:1)*rip,tz:L.tz*z*(rip<1?.85:1),st,von:[F.hx,F.hy,F.phi]};F.st-=5.5*w.m;return true}
 finte(){const h=this.hb;if(h&&h.t<h.ta+h.tz*.35){this.hb=null;this.fi=.12;this.st+=2;return true}return false}
 arm_(dt){const F=this,w=F.wf,N=F.N,e=Math.min(1,dt*26);F.ax+=(F.sx-F.ax)*e;F.ay+=(F.sy-F.ay)*e;if(F.holt>0)F.holt-=dt;if(F.rip>0)F.rip-=dt;if(F.sx<-.55)F.holt=.4;let zx,zy,pz,hart=1;
  if(F.ben>0&&!F.gen){F.ax+=Math.sin(vt*9)*dt*3;F.ay+=Math.cos(vt*7)*dt*3}
  if(F.ben>.35)F.hb=null;const h=F.hb,bd=A.fecht&&A.start<=0;
  if(bd){const q=bindHaltung(F);zx=q[0];zy=q[1];pz=q[2];hart=2.1}
  else if(F.off>0){zx=44;zy=-52;pz=-34*R_;hart=.9}
  else if(h){h.t+=dt;const L=LINIE[h.art],hy=h.art==='stich'?h.y*44:h.y*14,hp=h.art==='stich'?h.y*16:0,A_=L.a,Z_=L.z,u=h.t<h.ta?gl(h.t/h.ta):1,v=cl((h.t-h.ta)/h.tz,0,1);const a=[lerp(h.von[0],A_[0],u),lerp(h.von[1],A_[1]+hy*.4,u),lerp(h.von[2]/R_,A_[2]+hp,u)];zx=lerp(a[0],Z_[0],v);zy=lerp(a[1],Z_[1]+hy,v);pz=lerp(a[2],Z_[2]+hp,v)*R_;hart=1.95+(h.st?.35:0);if(!h.los&&h.t>h.ta){h.los=1;ton('hieb'+(rnd(3)|0),.8,h.art==='stich'?.85:.62);ton('hieb2',.35,.55);if(F.knie<.4)F.vx+=F.f*(h.art==='stich'?185:90)}if(h.t>h.ta+h.tz+.09){F.hb=null}}
  else if(F.bl){const v=cl(F.ay*1.4,-1,1),B=v<0?[[60,40,-92],[4,74,-12]]:[[4,74,-12],[156,66,30]],t=v<0?v+1:v;pz=lerp(B[0][0],B[1][0],t)*R_;zx=lerp(B[0][1],B[1][1],t)+16*Math.max(0,F.ax);zy=lerp(B[0][2],B[1][2],t);hart=1.35}
  else{const v=cl(F.ay*1.25,-1,1),x=cl(F.ax*1.25,-1,1);zx=54+(x>0?26:44)*x;zy=-24+62*v;pz=(v<0?lerp(44,38,-v):lerp(44,112,v))*R_-(x<0?-x*34*R_:0);hart=1.15}
  const k=F.kraft*hart,sh=F.welt(N.sh),tx=sh[0]+zx*F.f*F.gr,ty=sh[1]+zy*F.gr;if(w.neu){w.neu=0;w.th=F.f*F.phi;w.x=sh[0]+F.hx*F.f+Math.sin(w.th)*w.c;w.y=sh[1]+F.hy-Math.cos(w.th)*w.c;w.vx=w.vy=w.om=0}
  const g=F.hw,gv=F.tempo(-w.c);const KH=h||bd?1500:760,DH=h||bd?62:50;let fx=(tx-g[0])*KH-(gv[0]-F.vx)*DH,fy=(ty-g[1])*KH-gv[1]*DH;const f=hyp(fx,fy),fm=25000*k;if(f>fm){fx*=fm/f;fy*=fm/f}F.st=Math.max(0,F.st-Math.min(f,fm)*dt*.00012*w.m);F.stoss(-w.c,fx*dt,fy*dt);
  const d=wr(F.f*pz-w.th);let al=h||bd?d*900-w.om*44:d*420-w.om*38;const am=470*k/Math.max(.55,w.m**.8);al=cl(al,-am,am);w.om+=al*dt;w.vy+=260*dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.th+=w.om*dt;
  const hh=F.hw;let ax=(hh[0]-sh[0]),ay=hh[1]-sh[1];const R=111*F.gr,q=hyp(ax,ay);if(q>R){const nx=ax/q,ny=ay/q;w.x-=nx*(q-R);w.y-=ny*(q-R);const v=F.tempo(-w.c),vn=(v[0]-F.vx)*nx+v[1]*ny;if(vn>0){const j=vn/F.lager(-w.c,nx,ny);F.stoss(-w.c,-nx*j,-ny*j)}}
  const lo=F.punkt(w.L-w.c);if(lo[1]>G+4){w.y-=(lo[1]-G-4)*.5;const v=F.tempo(w.L-w.c);if(v[1]>0)F.stoss(w.L-w.c,0,-v[1]/F.lager(w.L-w.c,0,1)*1.1)}
  const z=F.hw;F.hx=(z[0]-sh[0])*F.f;F.hy=z[1]-sh[1];F.phi=F.f*w.th;F.schwung=hyp(...F.tempo(w.L-w.c))}
 // ---- Koerper
 schritt(dt){const F=this,Z=A.F[A.F[0]===F?1:0],T=F.T;for(const k in F.druck)F.druck[k]-=dt;if(F.ben>0)F.ben-=dt;if(F.knT>0)F.knT-=dt;if(F.trittP>0)F.trittP-=dt;if(F.off>0)F.off-=dt;
  F.st=Math.min(100,F.st+(A.vb||F.stP>A.t?4:F.bl?7:15)*(1.12-.45*F.last)*dt*F.lunge*(.35+.65*F.blut/100));
  if(F.tritt>=0){const t0=F.tritt;F.tritt+=dt;if(!F.traf&&F.tritt>.17&&F.tritt<.3)trittTrifft(F,Z);if(F.tritt>.5){F.tritt=-1;if(!F.traf)F.lv+=60}}
  const b1=F.bein(1),b2=F.bein(2),kn=!b1||!b2||F.knT>0?1:0;F.knie+=(kn-F.knie)*Math.min(1,dt*(kn?7:4));const bf=Math.min(b1,b2),hink=bf<.75?.6+.4*Math.sin(F.ph):1;
  if(F.hopp>0)F.hopp-=dt;const v=(kn?22:(124-20*F.last)*(F.gg?1.32:F.fs&&F.fs.ga||1))*F.geh*(kn?1:(.3+.7*bf)*hink)*(.55+.45*Math.min(1,F.blut/60))*(F.bl?.62:1)*(F.ben>0?.4:1)*(F.tritt>=0?.2:1)*(F.geh*F.f<0?.86:1)*(A.fecht?.35:1);F.vx+=(v-F.vx)*Math.min(1,dt*(F.ben>0?4:9));F.x+=F.vx*dt;F.x=cl(F.x,130,LW-130);F.ph+=F.gg?(Math.abs(F.vx)>12?dt*5.7*Math.sign(F.vx*F.f):0):dt*Math.abs(F.vx)*.062;
  F.duck+=((F.bl&&F.ay>.3?1:Math.max(0,F.ay-.45)*1.2)-F.duck)*Math.min(1,dt*8);const lz=(F.wf?cl(F.hx/106,-1,1)*13:-6)+(F.tritt>=0?-16:0)+(F.blut<45?Math.sin(vt*2.1)*(45-F.blut)*.35:0)-(T.bauch.f<50?-14:0)+(F.gott===undefined&&F.fs?F.fs.le+(F.wp_?F.wp_[4]:0):0);F.lv+=(-(F.lean-lz)*60-F.lv*10)*dt;F.lean=cl(F.lean+F.lv*dt,-36,38);F.kn+=F.kv*dt*10;F.kv*=.988;F.kn*=.988;F.pose();
  if(F.sch&&F.kann(2)){const sh=F.N.sh,zy=F.bl?cl(F.ay,-1,1)*62-6:12+F.ay*22,zx=F.bl?84:52;F.schH=F.schH||[sh[0]+52,sh[1]+12];F.schH[0]+=(sh[0]+zx-F.schH[0])*Math.min(1,dt*13);F.schH[1]+=(sh[1]+zy-F.schH[1])*Math.min(1,dt*13)}
  if(F.sch&&!F.kann(2)){wirf(F,'sc',F.welt(F.N.A2[1]),-F.f*60,-120);F.sch=null}
  if(F.fuehr&&F.wf)F.arm_(dt);if(F.fuehr&&!F.griffig(F.fuehr))lasse(F,Z);
  if(F.zieh>0){F.zieh-=dt;if(F.zieh<=0){F.zieh=0;const a=F.griffig(1)?1:F.griffig(2)?2:0;if(a){if(a===2&&F.sch){wirf(F,'sc',F.welt(F.N.A2[2]),-F.f*80,-140);F.sch=null}F.fuehr=a;F.hx=30;F.hy=60;F.phi=2.4;F.waffe('do');ton('hebel',.6,1.4);if(!F.gen)sage('Dolch gezogen')}else F.fuehr=0}}
  // Blutung
  if(F.rate>0){F.blut=Math.max(0,F.blut-F.rate*(F.zaeh||.72)*dt);F.puls+=dt*(5.5+F.rate*.3);const sch=Math.max(0,Math.sin(F.puls))**3;for(const q of F.W){if(q.r<.35)continue;const p=F.welt(wo(F,q.t,q.k));if(q.spritz&&rnd()<sch*dt*150){blut(p[0],p[1],1,q.dx*rnd(60,230)*sch,-90*sch*q.r*.4)}else if(rnd()<q.r*dt*3.2)A.PT.push(tropf(p[0],p[1],rnd(-14,14),rnd(0,30)));if(rnd()<q.r*dt*7)rinne(F,q)}if(F.lunge<1&&rnd()<dt*1.6){const m=F.welt([lerp(F.N.hals[0],F.N.kopf[0],.45)+24,lerp(F.N.hals[1],F.N.kopf[1],.45)]);blut(m[0],m[1],3,F.f*70,-30)}
   if(F.blut<=0)tod(F,Z,'Verblutet');else if(F.blut<26&&F.knT<=0&&rnd()<dt*.5)F.knT=.8}}
}
// ---- Gerade Hiebe und Stiche: kurz anziehen, dann auf direkter Linie ins Ziel und zurueck in die Deckung. [Hand x, Hand y, Klingenwinkel]
const LINIE={kopf:{a:[14,-66,4],z:[98,-46,96],ta:.19,tz:.11},scheitel:{a:[-10,-94,-34],z:[96,-26,100],ta:.27,tz:.13},stich:{a:[4,14,90],z:[112,24,92],ta:.18,tz:.10},bein:{a:[-26,36,182],z:[98,56,112],ta:.21,tz:.12},unter:{a:[-18,40,172],z:[104,16,72],ta:.20,tz:.12}};
const richtung=(x,y)=>{const a=Math.atan2(-y,x)/R_;return a>112||a<-140?null:a>72?'scheitel':a>20?'kopf':a>-22?'stich':a>-72?'bein':'unter'};
const wo=(F,t,k=.5)=>{const N=F.N,m=(a,b,q)=>[lerp(a[0],b[0],q),lerp(a[1],b[1],q)],s=t.slice(-1),AB=F.T;if(t==='kopf')return m(N.hals,N.kopf,.45+.35*k);if(t==='hals')return m(N.hals,N.kopf,.08);if(t==='brust')return m(N.hip,N.hals,.6+.26*k);if(t==='bauch')return m(N.hip,N.hals,.1+.28*k);const a=N[(t[1]==='s'?'B':'A')+s];return t.startsWith('oarm')||t.startsWith('osch')?m(a[0],a[1],.3+.7*k):t.startsWith('hand')?m(a[1],a[2],.86):m(a[1],a[2],.1+.65*k)};
// ---- Blut: spritzt, tropft, laeuft an der Ruestung herunter und bleibt kleben
const BF=['#5a0a10','#8a121a','#b01c22','#d02c2c'],tropf=(x,y,vx,vy)=>({x,y,vx,vy,l:rnd(.6,1.7),s:rnd()<.3?2*U:U,c:BF[rnd(4)|0],b:1,a:0}),blut=(x,y,n,vx=0,vy=0)=>{for(let i=0;i<n&&A.PT.length<700;i++)A.PT.push(tropf(x,y,vx*rnd(.2,1.2)+rnd(-80,80),vy+rnd(-240,60)))};
const funken=(x,y,n)=>{for(let i=0;i<n;i++)A.PT.push({x,y,vx:rnd(-420,420),vy:rnd(-420,120),l:rnd(.15,.45),s:rnd()<.3?2*U:U,c:['#fff4c8','#ffd070','#ff9a3c'][rnd(3)|0]})},wackel=s=>A.wk=Math.max(A.wk,s);
function sage(t,f){A.tx={t,z:1.1,f}}let zettel=(p,s,g)=>{if(A.Z.length<4||g){let y=p[1]-30;for(const z of A.Z)if(z.t<.7&&Math.abs(z.x-p[0])<130&&Math.abs(z.y-y)<22)y=z.y-26;A.Z.push({x:p[0]+rnd(-14,14),y,t:0,s,g})}};
const anker=q=>[(q.x-1.1)*Q+1.5,(q.y-1.1)*Q+1.5];
function lokal(F,k,p){const an=F.AN&&F.AN[k];if(!an||!F.P[k])return null;const lx=(p[0]-F.x)*F.f-an[0],ly=p[1]-G-an[1],c=Math.cos(-an[2]),s=Math.sin(-an[2]),a=anker(F.M[k]);return [(lx*c-ly*s)*Q/(F.nat?1:F.gr)+a[0],(lx*s+ly*c)*Q/(F.nat?1:F.gr)+a[1]]}
function klecks(F,k,p,g,hieb){const s=sd;klecks_(F,k,p,g,hieb);sd=s*31+7|0}
function klecks_(F,k,p,g,hieb){const q=lokal(F,k,p);if(!q)return;const z=F.P[k].getContext('2d');z.globalCompositeOperation='source-atop';for(let i=0;i<g*1.7;i++){const r=rnd()**1.5*g*.55,w=rnd(6.28);z.fillStyle=BF[rnd(3)|0];z.fillRect(q[0]+Math.cos(w)*r|0,q[1]+Math.sin(w)*r*1.25|0,rnd()<.3?2:1,1+(rnd()<.3?rnd(4)|0:0))}if(hieb!==undefined){const n=5+g*.2;for(let i=-n;i<n;i++){z.fillStyle=Math.abs(i)<n*.7?'#2a0408':'#7c1018';z.fillRect(q[0]+i*Math.cos(hieb)|0,q[1]+i*Math.sin(hieb)|0,1,2);if(Math.abs(i)<n*.5){z.fillStyle='#d84a3a';z.fillRect(q[0]+i*Math.cos(hieb)|0,q[1]+i*Math.sin(hieb)+1|0,1,1)}}}z.globalCompositeOperation='source-over'}
function rinne(F,w){const s=sd;rinne_(F,w);sd=s*31+7|0}
function rinne_(F,w){const k=w.b;if(!F.P[k])return;if(w.q===undefined){const q=lokal(F,k,F.welt(wo(F,w.t,w.k)));if(!q)return;w.q=q;w.l=0;w.lx=rnd(-3,3)}const z=F.P[k].getContext('2d');z.globalCompositeOperation='source-atop';z.fillStyle=BF[rnd(3)|0];z.fillRect(w.q[0]+w.lx|0,w.q[1]+w.l|0,1,2);z.globalCompositeOperation='source-over';w.l+=rnd(.6,1.6);if(rnd()<.12)w.lx+=rnd()<.5?1:-1;if(w.l>26){w.l=0;w.lx=rnd(-5,5)}}
// ---- Geometrie
function naechst(a,b,c,d){// kuerzester Abstand zweier Strecken: [Abstand, Anteil auf ab, Anteil auf cd]
 const ux=b[0]-a[0],uy=b[1]-a[1],vx=d[0]-c[0],vy=d[1]-c[1],wx=a[0]-c[0],wy=a[1]-c[1],D=ux*vy-uy*vx;if(Math.abs(D)>1e-6){const t=(vx*wy-vy*wx)/D,s=(ux*wy-uy*wx)/D;if(t>=0&&t<=1&&s>=0&&s<=1)return [0,t,s]}
 const pt=(p,q,r)=>{const x=r[0]-q[0],y=r[1]-q[1],l=x*x+y*y,t=l?cl(((p[0]-q[0])*x+(p[1]-q[1])*y)/l,0,1):0;return [hyp(p[0]-q[0]-t*x,p[1]-q[1]-t*y),t]};let m=pt(a,c,d),o=[m[0],0,m[1]];m=pt(b,c,d);if(m[0]<o[0])o=[m[0],1,m[1]];m=pt(c,a,b);if(m[0]<o[0])o=[m[0],m[1],0];m=pt(d,a,b);if(m[0]<o[0])o=[m[0],m[1],1];return o}
const klinge=F=>{const w=F.wf,a=(w.schaft||w.kopfl?16:20)-w.c,b=w.L-w.c;return [F.punkt(a),F.punkt(b),a,b]};
// ---- Klinge gegen Klinge
function klingen(P,Z,dt){if(A.fecht){A.bind=null;return}if(!P.wf||!Z.wf||!P.fuehr||!Z.fuehr||P.tot||Z.tot){A.bind=null;return}const [a,b,sa,sb]=klinge(P),[c,d,ta,tb]=klinge(Z),q=naechst(a,b,c,d),sp=lerp(sa,sb,q[1]),sz=lerp(ta,tb,q[2]);let B=A.bind;
 if(!B){if(A.bz>0){A.bz-=dt;return}if(q[0]>3||q[1]>.97&&q[2]>.97)return;const c0=P.hb,c1=Z.hb;if((c0||c1)&&!(c0&&c0.sicher)&&!(c1&&c1.sicher)){const m=P.punkt(sp),reif=h=>h&&h.t>h.ta*.35;if(P.off>0||Z.off>0){A.bz=.3;return}if(reif(c0)&&reif(c1)){const spz=c0.t0>c1.t0?P:Z,fr=spz===P?Z:P;if(Math.abs(c0.t0-c1.t0)>.03&&(DECKT[fr.hb.art]||[]).includes(spz.hb.art)){versetze(spz,fr,m);return}binde(P,Z,m);return}if(c0&&!c1&&c0.t>c0.ta*.8||c1&&!c0&&c1.t>c1.ta*.8){binde(P,Z,m);return}return}if(c0||c1){A.bz=.1;return}const v=P.tempo(sp),u=Z.tempo(sz);let nx=v[0]-u[0],ny=v[1]-u[1],n=hyp(nx,ny);if(n<30){nx=Math.cos(P.wf.th);ny=Math.sin(P.wf.th);const r=nx*(Z.x-P.x);if(r<0){nx=-nx;ny=-ny}}else{nx/=n;ny/=n}
  const j=1.32*Math.max(n,0)/(P.lager(sp,nx,ny)+Z.lager(sz,nx,ny));P.stoss(sp,-nx*j,-ny*j);Z.stoss(sz,nx*j,ny*j);A.bind={sp,sz,nx,ny,t:0};P.vx-=nx*j*.045;Z.vx+=nx*j*.045;const p=P.punkt(sp);if(n>420){const s=cl(n/2600,.15,1);ton('schild',.35+.65*s,rnd(.85,1.15));if(s>.4){blitzK(p,s*.6);wackel(2*s);A.stop=.03*s}A.klirr=(A.klirr||0)+1}else ton('schild',.12,1.5);if(n>2300){for(const [F,s] of[[P,sp],[Z,sz]])if(F.kraft<.42&&!F.bl&&rnd()<.35){entwaffnet(F)}}return}
 B.t+=dt;const p=P.punkt(B.sp),z=Z.punkt(B.sz),t=(p[0]-z[0])*B.nx+(p[1]-z[1])*B.ny;if(t<-7||q[0]>9||B.t>1.6){A.bind=null;A.bz=.05;return}const v=P.tempo(B.sp),u=Z.tempo(B.sz),vn=(v[0]-u[0])*B.nx+(v[1]-u[1])*B.ny,f=Math.max(0,t*1500+vn*36)*dt;P.stoss(B.sp,-B.nx*f,-B.ny*f);Z.stoss(B.sz,B.nx*f,B.ny*f);if(rnd()<dt*8&&Math.abs(vn)>120)funken(p[0],p[1],2);B.sp+=(sp-B.sp)*dt*3;B.sz+=(sz-B.sz)*dt*3}
// ---- Klinge gegen Koerper
function trifft(F,Z,dt){if(!F.wf||!F.fuehr||Z.tot||F.tot)return;if(A.fecht||F.off>0){F.kon={};return}if(F.hb&&F.hb.t<F.hb.ta*.92){F.kon={};return}const w=F.wf,[a,b,sa,sb]=klinge(F),C=F.kon||(F.kon={});for(const k in C){C[k].z-=dt;C[k].d=0}const K=Z.koerper();let neu=0;
 for(const p of K){const q=naechst(a,b,p.a,p.b);let c=C[p.n];if(q[0]>p.r){if(c&&c.z<=0)delete C[p.n];else if(c)c.fest=0;continue}const s=lerp(sa,sb,q[1]),pt=F.punkt(s),v=F.tempo(s),vx=v[0]-Z.vx,vy=v[1];
  if(!c||c.z<=0&&!c.fest){if(neu)continue;const sp=hyp(vx,vy)||1,ux=Math.sin(w.th),uy=-Math.cos(w.th),vt_=vx*ux+vy*uy,vn=Math.abs(vx*Math.cos(w.th)+vy*Math.sin(w.th)),st=q[1]>.9&&vt_>.75*vn&&vt_>240,nx=vx/sp,ny=vy/sp,me=1/F.lager(s,nx,ny);let wu=.78*(st?Math.sqrt(Math.min(1.6,w.m*1.15))*vt_/1000*1.55*w.stich:Math.sqrt(me)*vn/1000*(w.kopfl?(q[1]>(w.L<156?.5:.72)?1.2:.35):1));c=C[p.n]={z:.24,fest:1,nx,ny};if(wu>.3){neu=1;if(p.n!=='sch'&&abwehr(Z,F,p))return;const durch=wunde(F,Z,p,wu,st,pt,[nx,ny]);if(!F.wf||F.wf!==w)return;if(durch){c.z=.4;c.durch=1;w.vx*=.62;w.vy*=.62;w.om*=.62}else{const j=1.22*sp*me;F.stoss(s,-nx*j,-ny*j);Z.vx+=nx*j*.09;Z.lv-=j*.05*(p.n==='kopf'||p.n==='brust'?1:.3);if(p.n==='kopf')Z.kv-=cl(j*.012,0,26)}}}
  if(c.durch&&c.z>0)continue;c.fest=1;c.z=Math.max(c.z,.05);const ax=[lerp(p.a[0],p.b[0],q[2]),lerp(p.a[1],p.b[1],q[2])];let nx=pt[0]-ax[0],ny=pt[1]-ax[1],n=hyp(nx,ny);if(n<2||nx*c.nx+ny*c.ny>0){nx=-c.nx;ny=-c.ny}else{nx/=n;ny/=n}const vn=vx*nx+vy*ny,f=Math.max(0,Math.min(18,p.r-q[0])*900-vn*20)*dt;F.stoss(s,nx*f,ny*f);Z.vx-=nx*f*.05}}
// ---- Wunden: Panzer, Fleisch, Sehnen, Adern, Organe
// Ein Stich gegen Eisen sucht die Luecken: Achsel, Hals, Visier, Ellenbeuge, Kniekehle. Schlanke Spitzen passen besser hinein, und wer gerade pariert, benommen oder oft getroffen ist, deckt sie schlechter
const LUECKE={kopf:'Durch das Visier',hals:'Unter den Helm',brust:'In die Achsel',bauch:'Unter den Rand',oarm:'In die Achsel',uarm:'In die Ellenbeuge',hand:'In den Handschuh',osch:'Über die Beinplatte',usch:'In die Kniekehle'},
 lueckeP=(F,Z,T,W,w,n)=>w<.45?0:cl(.16+.32*Math.max(0,W.stich-.9)+.09*(n-1)+(F.rip>0?.22:0)+(F.eigS?.16:0)+(Z.off>0||Z.ben>.3?.2:0)+(Z.st<22?.12:0)-.05*Math.max(0,(T.m||0)-1.3)-(W.schaft?.12:0),.05,.88);
// ---- Waffenarten: jede schlaegt zwei andere und unterliegt zwei anderen. ru: Wirkung gegen Stoff und Leder, Kette und Schuppen, Platte
const ART={schwert:{n:'Schwert',p:'Schwerter',vor:['hieb','axt'],ru:[1.02,1,.96],hi:1.17,st:1.17,e:'Kann alles, hält jeder Klinge stand'},
hieb:{n:'Krummschwert',p:'Krummschwerter',vor:['stich','kurz'],ru:[1.28,.92,.8],hi:1.18,st:1.14,e:'Schneidet tief, gleitet an Eisen ab'},
stich:{n:'Stoßklinge',p:'Stoßklingen',vor:['wucht','gross'],ru:[1.04,.9,1.14],hi:1.1,st:1.14,e:'Schnell und lang, findet Lücken im Eisen'},
gross:{n:'Großschwert',p:'Großschwerter',vor:['stange','axt'],ru:[1.06,1.02,.94],hi:.85,st:.9,e:'Schlägt Schäfte beiseite, ist aber träge'},
stange:{n:'Stangenwaffe',p:'Stangenwaffen',vor:['schwert','hieb'],ru:[1.04,1.1,.9],hi:.68,st:.86,e:'Hält Klingen auf Abstand'},
wucht:{n:'Wuchtwaffe',p:'Wuchtwaffen',vor:['schwert','gross'],ru:[.82,1,1.13],hi:.62,st:.72,e:'Zerdrückt Platte, weicher Stoff federt'},
axt:{n:'Axt',p:'Äxte',vor:['wucht','kurz'],ru:[1.04,1.2,.86],hi:.57,st:.68,e:'Spaltet Kettenringe, hakt sich ein'},
kurz:{n:'Kurzwaffe',p:'Kurzwaffen',vor:['stange','stich'],ru:[1.2,.92,1.02],hi:1.3,st:1.26,e:'Schnell und eng am Mann'}},
 ARTX={hammer:'wucht',kolben:'wucht',stern:'wucht',kanabo:'wucht',streithammer:'wucht',pernach:'wucht',knute:'wucht',goedendag:'wucht',rabenschnabel:'wucht',senklot:'wucht',marotte:'wucht',axt:'axt',daene:'axt',baertig:'axt',tabar:'axt',szakrament:'axt',mordaxt:'axt',henker:'gross',richt:'gross',spaten:'axt',nagelkeule:'wucht',knobkerrie:'wucht',kugelkeule:'wucht',sternkeule:'wucht',eispickel:'wucht',paddelkeule:'wucht',tomahawk:'axt',wurfeisen:'axt',iklwa:'kurz',ngulu:'hieb',machete:'hieb',urumi:'hieb',hakenschwert:'hieb',haizahn:'hieb',haladie:'hieb',ida:'schwert',feder:'schwert',shinai:'schwert',rhomphaia:'gross',falx:'gross',plasma:'schwert',loescher:'wucht'},
 artK=k=>{const m=TP.m['wa_'+k];return ARTX[k]||(!m?'schwert':m.schaft||k==='speer'?'stange':m.l<=126?'kurz':m.stich>=1.4?'stich':m.m>=1.14&&m.l>=178?'gross':m.s>=1.19?'hieb':'schwert')},
 artF=F=>F.wk==='do'?'kurz':F.art_||(F.art_=artK(F.wn_)),vorteil=(a,b)=>ART[a].vor.includes(b)?1:ART[b].vor.includes(a)?-1:0,
 RUA=['Stoff','Kette','Platte'],ruArt=t=>t<=2?0:t<=4?1:2,RUS={he:'he',ru:'ru',oa1:'oa',oa2:'oa',ua1:'ua',ua2:'ua',os1:'be',os2:'be',us1:'be',us2:'be'},
 ruVon=(Z,t)=>{if(!Z.L||!Z.L.t||!Z.T[t]||Z.T[t].r<=0)return 0;const v=Z.L.t[RUS[BILDT[t]]];return v?ruArt(teilD(v).b):0},
 klasse_=(F,Z,t)=>{const a=ART[artF(F)],m=a.ru[ruVon(Z,t)]*(1+.14*(Z.wf?vorteil(artF(F),artF(Z)):0));return {hi:a.hi*m,st:a.st*m}};
function wunde(F,Z,p,w,st,pt,n){const t=p.n,W=F.wf;if(t==='sch'){Z.sch.r-=w*W.d*(W.kopfl?1.1:.7);funken(pt[0],pt[1],16);ton('urne',.6*cl(w,.3,1),1.1);wackel(1.6);Z.lv-=w*30;Z.vx+=n[0]*w*60;Z.st-=w*7;if(Z.sch.r<=0){splitter(Z,pt,F.f,['#5a3426','#8a5a34','#c8ccd4']);Z.sch=null;ton('urne',1,.7);sage('Schild zerbrochen')}return 0}
 const T=Z.T[t],bk=t==='kopf'||t==='hals'?(Z.hz?'he':'ko'):BILDT[t],lk=t.slice(0,-1);let g=w,luecke=0;A.stop=.02+.045*Math.min(1,w);wackel(1+2.4*w);F.spur=.6;
 const kl_=klasse_(F,Z,t),neu_=T.hits=(T.hits||0)+1;w*=st?kl_.st:kl_.hi;w*=(F.rip>0||Z.off>0?1.32:1)*cl(1.05-.14*((F.hf||1)-1),.66,1);g=w;if(T.r>0){const p=st?lueckeP(F,Z,T,W,w,neu_):W.s>1&&!W.kopfl?cl(.05+.05*neu_+(Z.ben>.3||Z.off>0?.1:0),0,.3):0;if(rnd()<p){luecke=1;g=w*(st?.86:.6);if(st)zettel(pt,LUECKE[t]||LUECKE[lk]||'Durch die Lücke')}else if(st&&(T.m||T.r)<1.3&&!W.kopfl){T.r-=w*.16;g=w*cl(.28+.24*W.stich-(T.m||T.r)*.22,.12,.62);luecke=2;ton('schild',.35,1.2)}}
 if(T.r>0&&!luecke){const e=Math.max(w*W.d*(st?.8:1)*(W.kopfl||W.schaft?.62:1),w*(st?.24+.1*W.stich:.3));T.r-=e*.9;const tr=Math.max(0,w*W.m*(W.kopfl?1.1:.55)-.35);ton('schild',cl(w,.3,1),rnd(.62,.8));funken(pt[0],pt[1],10+18*w|0);if(t==='kopf'){Z.ben=Math.max(Z.ben,cl((tr+w*.25)*1.1,0,1.7));if(tr>.55)zettel(pt,'Benommen')}if(t==='brust'&&tr>.7){T.f-=tr*18;Z.lunge=Math.min(Z.lunge,.6);zettel(pt,'Rippen gebrochen')}else if(lk==='uarm'&&tr>.6||lk==='usch'&&tr>.6){T.f-=tr*26;zettel(pt,'Knochen gebrochen');ton('knopf',1,.5)}else T.f-=tr*14;Z.st-=w*9;
  if(T.r<=0){T.r=0;bruch(Z,t,pt,F.f);g=w*.45}else{if(w>.7){klecks(Z,bk,pt,5);if(tr>.4)wund(Z,t,.35,0,n,p,pt)}if(Z.T[t].f<=0)T.f=4;if(!Z.griffig(Z.fuehr||1)&&Z.fuehr)lasse(Z,F);return 0}}
 if(t==='kopf'&&Z.hz&&T.r<=0&&g>.35)helmAb(Z,pt,F.f);const scharf=st?Math.max(.8,W.s*.8):W.s,d=(g*scharf*(st?74:66)+(W.kopfl?g*26:0))*.74;T.f-=d;const tief=d>44||T.f<T.v*.4;
 ton('treffer',cl(.4+w*.5,.4,1),rnd(.7,.95));ton('blut',cl(w*.7,.2,.9),rnd(.9,1.3));blut(pt[0],pt[1],Math.min(80,14+d*.8|0),n[0]*(st?-160:260),n[1]*150-60);klecks(Z,bk,pt,10+d*.32,st?undefined:F.f*Z.f*(W.th*Z.f)+1.57);klecks(F,F.wk==='do'?'do':'wa',pt,16+d*.15);if(rnd()<.6)klecks(F,'ua'+(F.fuehr||1),F.welt(F.N.hand),5);
 let r=d*.028*({hals:3.2,osch:1.7,hand:1.4,bauch:1.25,kopf:.8,uarm:1.1}[t]||{osch:1.7,hand:1.4,uarm:1.1}[lk]||1);wund(Z,t,r,tief,n,p,pt);Z.st-=d*.2;Z.ben=Math.max(Z.ben,tief?.28:.1);
 const wa=(s,x)=>zettel(pt,s,x);
 // Glieder
 const glied=/[12]$/.test(t),haut=!st&&W.s>.6;if(glied){if(T.f<=0||haut&&d>T.v*1.2){if(haut||W.s<=.6&&T.f<-30&&rnd()<.4){trenne(F,Z,t,pt,n);return 1}T.f=1;wa('Knochen zertrümmert',1)}else if(tief)wa({hand:'Sehnen durch',uarm:'Unterarm offen',oarm:'Muskel durch',osch:'Beinschlagader',usch:'Sehne durch'}[lk],1);else wa(NAME[t]);if(lk==='osch'&&tief)Z.knT=Math.max(Z.knT,.5);if(lk==='usch'&&tief)Z.knT=Math.max(Z.knT,.7);if(Z.fuehr&&!Z.griffig(Z.fuehr))lasse(Z,F);return st&&d>50?1:0}
 if(t==='hals'){if(!st&&W.s>.6&&(T.f<=0||d>50)){trenne(F,Z,'kopf',pt,n);tod(Z,F,'Enthauptet');return 1}if(T.f<=0){tod(Z,F,st?'Kehle durchbohrt':'Genick gebrochen');return 0}wa('Halsschlagader',1);return 0}
 if(t==='kopf'){Z.ben=Math.max(Z.ben,.5+w*.4);if(T.f<=0){if(haut&&w>1.25&&rnd()<.45){trenne(F,Z,'kopf',pt,n);tod(Z,F,'Enthauptet');return 1}tod(Z,F,st?'Durch den Schädel':'Schädel gespalten');return 0}if(!Z.blind&&rnd()<.4){Z.blind=1;wa('Auge verloren',1)}else wa(tief?'Schädel offen':'Gesicht zerschnitten',tief);return 0}
 if(t==='brust'){if(T.f<=0){tod(Z,F,st?'Herz durchstochen':'Brust aufgerissen');return st}if(st||tief){Z.lunge=.3;wa('Lunge getroffen',1)}else wa('Brust');return st&&w>1?1:0}
 if(T.f<=0){Z.rate+=9;Z.knT=9;Z.darm=1;wa('Bauch aufgeschlitzt',1);ton('blut',1,.7);T.f=1;if(st||w>1.5)tod(Z,F,'Ausgeweidet');return 0}wa(tief?'Tiefer Bauchschnitt':'Bauch',tief);return st&&w>1?1:0}
function wund(Z,t,r,tief,n,p,pt){Z.rate+=r;Z.W.push({t,r,k:rnd(.1,.9),b:t==='kopf'||t==='hals'?(Z.hz?'he':'ko'):BILDT[t],spritz:tief&&r>1.2,dx:-n[0]});if(Z.W.length>16){Z.W.sort((a,b)=>b.r-a.r);Z.W.length=16}}
const splitter=(Z,p,f,c)=>{for(let i=0;i<11;i++)A.PT.push({x:p[0],y:p[1],vx:f*rnd(-60,300),vy:rnd(-340,-60),l:1.4,s:2*U,c:wahl_(c),st:1})};
const wirf=(F,k,p,vx,vy,z={})=>A.D.push({P:F.P[k],M:F.M[k],g:F.gr,k,x:p[0],y:p[1],vx,vy,w:0,dw:rnd(-7,7),f:F.f,...z});
function helmAb(Z,p,f){if(!Z.hz)return;wirf(Z,'he',p,f*rnd(180,320),-420);Z.hz=0;Z.T.hals.r=0;sage('Helm ab!')}
function bruch(Z,t,p,f){const r=rampe(Z.FC.ru.platte,1);splitter(Z,p,f,[2,4,6].map(i=>`rgb(${r[i]})`));ton('urne',.7,1.2);const s=t.slice(-1),neu=(k,n)=>{const q=Z.P[k];Z.P[k]=stueck(n,Z.FC[k],'b'+JSON.stringify(Z.FC[k]));Z.M[k]=TP.m[n];klecks(Z,k,p,6)};
 if(t==='kopf'||t==='hals'){if(t==='hals'&&Z.T.kopf.r>0)return zettel(p,'Halsschutz ab');helmAb(Z,p,f);return}
 if(t.startsWith('uarm')||t.startsWith('hand')){if(Z.T['hand'+s].r>.3)Z.T['hand'+s].r=.3;Z.T['uarm'+s].r=Math.min(Z.T['uarm'+s].r,.3);neu('ua'+s,'ua1');zettel(p,'Armschiene ab')}else if(t.startsWith('oarm')){neu('oa'+s,'oa3');zettel(p,'Schulter frei')}else if(t.startsWith('osch')){neu('os'+s,'os1');zettel(p,'Beinschutz ab')}else if(t.startsWith('usch')){neu('us'+s,'us1');zettel(p,'Beinschiene ab')}else zettel(p,'Panzer durch')}
// ---- Waffe verlieren
function wegwerfen(F,vx,vy){const w=F.wf;if(!w)return;const p=F.punkt(0);A.D.push({P:F.P[F.wk],M:F.M[F.wk],g:F.gr,k:'wa',x:p[0],y:p[1],vx:w.vx*.4+vx,vy:w.vy*.3+vy,w:w.th,dw:w.om*.5+rnd(-4,4),f:1,c:w.c,sp:F.f<0});F.wf=null;A.bind=null}
function lasse(F,Z){const v=F.wk;wegwerfen(F,-F.f*40,-140);F.fuehr=0;if(!F.zieh){sage(F===A.F[0]?'Deine Waffe fällt!':'Waffe verloren!','#ffd0a0');ton('hebel',.8,.8)}if(v!=='do'||F.griffig(1)||F.griffig(2))F.zieh=v==='do'&&F.dolche?0:.9;if(v==='do')F.dolche=1}
function entwaffnet(F){wegwerfen(F,-F.f*160,-420);F.fuehr=0;F.zieh=.9;sage('Entwaffnet!','#ffd0a0');ton('hebel',.8,.8)}
function schneid(c,y,unten){const n=kopie(c),z=n.getContext('2d');if(unten)z.clearRect(0,0,n.width,y);else z.clearRect(0,y,n.width,99);return n}
function trenne(F,Z,t,pt,n){ton('blut',1,.85);ton('tod',.3,1.35);A.zeit=.32;A.zl=.4;wackel(4.2);blut(pt[0],pt[1],90,n[0]*220,-170);const s=t.slice(-1),T=Z.T,ab=(P,M,z={})=>A.D.push({P,M,g:Z.gr,k:'gl',x:pt[0],y:pt[1],vx:n[0]*170+rnd(-40,40),vy:-rnd(300,480),w:0,dw:F.f*rnd(4,9),f:Z.f,spritz:1.7,...z}),ay=k=>anker(Z.M[k])[1];
 if(t==='kopf'){T.kopf.ab=1;Z.kopflos=1;ab(Z.P[Z.hz?'he':'ko'],Z.M[Z.hz?'he':'ko'],{k:'ko',vy:-520});return}
 const L=t.slice(0,-1);let txt;if(L==='hand'){T[t].ab=1;const y=ay('ua'+s)+52*Q;ab(schneid(Z.P['ua'+s],y,1),Z.M['ua'+s],{my:62});Z.P['ua'+s]=schneid(Z.P['ua'+s],y);txt='Hand ab!'}
 else if(L==='uarm'){T[t].ab=2;T['hand'+s].ab=1;ab(Z.P['ua'+s],Z.M['ua'+s],{my:34});txt='Unterarm ab!'}else if(L==='oarm'){T[t].ab=3;T['uarm'+s].ab=2;T['hand'+s].ab=1;ab(Z.P['ua'+s],Z.M['ua'+s],{my:34});ab(schneid(Z.P['oa'+s],ay('oa'+s)+16*Q,1),Z.M['oa'+s],{my:28});Z.P['oa'+s]=schneid(Z.P['oa'+s],ay('oa'+s)+18*Q);txt='Arm ab!'}
 else if(L==='usch'){T[t].ab=2;ab(Z.P['us'+s],Z.M['us'+s],{my:44});txt='Bein ab!'}else{T[t].ab=3;T['usch'+s].ab=2;ab(Z.P['us'+s],Z.M['us'+s],{my:44});ab(schneid(Z.P['os'+s],ay('os'+s)+24*Q,1),Z.M['os'+s],{my:40});Z.P['os'+s]=schneid(Z.P['os'+s],ay('os'+s)+26*Q);txt='Bein ab!'}
 T[t].f=0;Z.rate+={hand:3.2,uarm:4.6,oarm:6.5,usch:5.2,osch:8.5}[L];Z.W=Z.W.filter(q=>q.t!==t);Z.W.push({t:L==='hand'?'uarm'+s:L==='uarm'?'oarm'+s:L==='usch'?'osch'+s:t,r:4,k:L==='hand'?.98:L==='oarm'||L==='osch'?.2:1,b:BILDT[t],spritz:1,dx:n[0]});Z.ben=Math.max(Z.ben,.7);sage(txt,'#ff9a88');if(Z.fuehr&&!Z.griffig(Z.fuehr))lasse(Z,F)}
// ---- Tritt
function tritt(F){if(F.tot||F.tritt>=0||F.trittP>0||F.knie>.3||F.st<10||!F.bein(1)||!F.bein(2)||F.ben>.3)return;F.druck.k=.2;F.tritt=0;F.traf=0;F.trittP=1.05;F.st-=9;F.trittH=F.sy>.5?-46:-118;ton('hieb1',.5,.6)}
function trittTrifft(F,Z){const p=F.welt(F.N.B1[2]);for(const k of Z.koerper()){const q=naechst(p,p,k.a,k.b);if(q[0]<k.r+15&&k.n!=='hand1'&&k.n!=='uarm1'){F.traf=1;const tief=/sch/.test(k.n),sc=k.n==='sch',st=sc?.45:1;Z.ben=Math.max(Z.ben,(tief?.7:1.05)*st);Z.vx+=F.f*340*st;Z.lv-=190*st;Z.st=Math.max(0,Z.st-16);if(tief||Z.st<18)Z.knT=.85;if(Z.wf)Z.stoss(20,F.f*120,-80);A.bind=null;ton('landung',1,.6);ton('bosstreffer',.8,.7);wackel(2.6);blutPlatz(Z);sage(sc?'Schild weggetreten':'Tritt!','#ffe0b0');F.vx-=F.f*60;return}}}
const blutPlatz=Z=>{for(const q of Z.W)if(q.r>.8){const p=Z.welt(wo(Z,q.t,q.k));blut(p[0],p[1],7,0,-60)}};
function tod(Z,F,wie){if(Z.tot)return;A.fecht=null;const N=Z.pose();Z.tot=.001;Z.geh=0;A.ende={z:0,wie,sieger:F};const v=wie==='Verblutet';A.zeit=v?.6:.22;A.zl=v?.4:.42;ton('pauke',1,.7);ton('tod',.8,.9);wackel(v?1:5);F.bl=0;F.geh=0;F.sx=F.sy=0;wegwerfen(Z,F.f*90,-240);if(Z.sch){wirf(Z,'sc',Z.welt(N.A2[2]),F.f*80,-160);Z.sch=null}Z.fuehr=0;
 const P={hip:N.hip,hals:N.hals,kopf:N.kopf,sh:N.sh,e1:N.A1[1],h1:N.A1[2],e2:N.A2[1],h2:N.A2[2],k1:N.B1[1],f1:N.B1[2],k2:N.B2[1],f2:N.B2[2]};Z.V={};const d0=1/180;const st=v?-.4:(Z.lean<-6||rnd()<.6?1:-.7);for(const k in P){const o=-(P[k][1])/300;Z.V[k]={x:P[k][0],y:P[k][1],px:P[k][0]+(210*o+30)*st*d0,py:P[k][1]+60*o*d0}}
 const L=(a,b,k=1)=>[a,b,Math.max(8,hyp(P[a][0]-P[b][0],P[a][1]-P[b][1])),k];for(const k in Z.V){const p=Z.V[k],m=k==='kopf'||k==='hip'||k==='sh'?-30:k==='hals'?-26:k[0]==='f'?0:-13;if(p.y>m){p.py-=p.y-m;p.y=m}}Z.C=[L('hip','hals'),L('hals','kopf'),L('hip','sh'),L('hals','sh'),L('sh','e1'),L('e1','h1'),L('sh','e2'),L('e2','h2'),L('hip','k1'),L('k1','f1'),L('hip','k2'),L('k2','f2'),['hip','kopf',128,.12],['k1','k2',46,.03]]}
function puppe(F,dt){F.acc=(F.acc||0)+dt;while(F.acc>1/180){F.acc-=1/180;puppe_(F,1/180)}}
function puppe_(F,dt){F.tot+=dt;const V=F.V,qd=1;for(const k in V){const p=V[k],vx=cl((p.x-p.px)*.996,-5,5),vy=cl((p.y-p.py)*.997,-3.2,9);p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+1500*dt*dt;const r=k==='kopf'?-30:k==='hals'?-26:k==='hip'?-30:k==='sh'?-30:k[0]==='f'?0:-13;if(p.y>r){p.y=r;if(p.py>r)p.py=r;p.px=p.x-(p.x-p.px)*.86;if(vy/dt>300&&!p.l){p.l=1;ton('landung',.9,.6);wackel(1.6)}}}
 for(let i=0;i<5;i++)for(const [a,b,l,s] of F.C){const p=V[a],q=V[b],dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy)||1,z=(d-l)/d*.5*s;p.x+=dx*z;p.y+=dy*z;q.x-=dx*z;q.y-=dy*z}
 const g=k=>[V[k].x,V[k].y],o=F.N;F.N={hip:g('hip'),hals:g('hals'),kopf:g('kopf'),sh:g('sh'),A1:[g('sh'),g('e1'),g('h1')],A2:[g('sh'),g('e2'),g('h2')],B1:[g('hip'),g('k1'),g('f1')],B2:[g('hip'),g('k2'),g('f2')],hand:g('h1'),wd:o.wd};F.vx=0;
 if(F.tot<3.2){const n=Math.max(0,Math.sin(F.tot*13))**2*(1-F.tot/3.2);if(F.kopflos&&rnd()<n*dt*220){const q=F.welt(g('hals')),r=g('kopf'),h=g('hals');blut(q[0],q[1],2,(r[0]-h[0])*F.f*5*n,(r[1]-h[1])*6*n)}for(const q of F.W)if(q.r>1.2&&rnd()<n*dt*50){const p=F.welt(wo(F,q.t,q.k));blut(p[0],p[1],1,rnd(-70,70),-110*n)}}
 if(F.tot>.9){const c=F.welt(g('hals'));A.lache=Math.min(1,A.lache+dt*.35);A.lx=c[0]}}
// ---- Schritt
function schritt(dt0){const n=8;for(let i=0;i<n;i++)klein(dt0/n)}
function klein(dt0){vt+=dt0;if(A.stop>0){A.stop-=dt0;return}if(A.zl>0)A.zl-=dt0;else A.zeit+=(1-A.zeit)*dt0*7;const dt=dt0*A.zeit;A.t+=dt;if(A.tx){A.tx.z-=dt0;if(A.tx.z<0)A.tx=null}A.wk*=1-dt0*7.5;while(A.L.length&&A.t>=A.L[0][0])A.L.shift()[1]();
 const [P,Z]=A.F;if(A.start>0){A.start-=dt;for(const F of A.F){F.pose();if(F.wf)F.arm_(dt)}}else{for(const F of A.F){const O=F===P?Z:P;if(F.gen)denke(F,O,dt);if(F.tot)puppe(F,dt);else F.schritt(dt)}if(!P.tot&&!Z.tot){fechtSchritt(dt);klingen(P,Z,dt);trifft(P,Z,dt);trifft(Z,P,dt)}}
 if(!P.tot&&!Z.tot){const m0=A.fecht?(A.fecht.d=Math.min(236,(A.fecht.d||Math.max(150,Z.x-P.x))+dt*210)):176*(P.gr+Z.gr)*.5,ab=Z.x-P.x;if(ab<m0){const m=(P.x+Z.x)/2,v=(P.vx+Z.vx)/2;P.x=m-m0/2;Z.x=m+m0/2;if(P.vx>Z.vx){P.vx=v;Z.vx=v}}}
 for(const p of A.PT){p.l-=dt;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.b){p.a+=dt;if(p.a>.05&&rnd()<dt*9)for(const F of A.F){if(!F.AN||Math.abs(p.x-F.x)>48||p.y<G-250)continue;const y=p.y-G,k=y>-60?wahl_(['us1','us2']):y>-120?'ro':y>-205?wahl_(['ru','ru','oa1','ua1']):F.T.kopf.ab?null:F.hz?'he':'ko';if(k&&F.P[k]){klecks(F,k,[p.x,p.y],1.2);p.weg=1;break}}}if(p.y>G+2){if(p.st){p.vy*=-.3;p.y=G+1;p.vx*=.5}else{p.weg=1;if(p.b&&A.BO.length<1100)A.BO.push([p.x,G+rnd(-3,16),p.s+rnd(5),p.c])}}if(p.l<0)p.weg=1}A.PT=A.PT.filter(p=>!p.weg);
 for(const d of A.D){if(d.spritz>0){d.spritz-=dt;if(rnd()<dt*60)blut(d.x,d.y,1,0,-60)}if(d.liegt)continue;d.vy+=1250*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.w+=d.dw*dt;const u=d.k==='he'||d.k==='ko'?G-22:d.k==='sc'?G-12:G-7;if(d.y>u){d.y=u;if(Math.abs(d.vy)>150){d.vy*=-.36;d.vx*=.6;d.dw*=.5;ton(d.k==='ko'||d.k==='gl'?'landung':'schild',.4,.6)}else{d.liegt=1;if(d.k==='wa'||d.k==='gl'||d.k==='sc')d.w=Math.round(d.w/Math.PI-.5)*Math.PI+Math.PI/2}}}
 for(const z of A.Z)z.t+=dt0;A.Z=A.Z.filter(z=>z.t<1.1);if(A.ende){A.ende.z+=dt0;if(A.ende.z>1.3&&!A.ende.g){A.ende.g=1;ton('gewinn');sage(A.ende.wie+'!','#ff9a88');A.tx.z=1.7}}
 const m=(P.x+Z.x)/2;A.cam+=(cl(m-W/2,0,LW-W)-A.cam)*dt0*5.5;A.zo+=((A.fecht?1.2:A.zeit<.8?1.18:cl(520/(Math.abs(Z.x-P.x)+290),.9,1.06))-A.zo)*dt0*5;if(P.wf&&rnd()<dt*((P.spur||0)*4)){const p=P.punkt(P.wf.L-P.wf.c);A.PT.push(tropf(p[0],p[1],0,10))}for(const F of A.F)if(F.spur>0)F.spur-=dt*.12}
// ================================================================ Fechten: Ein Hieb ist zugleich die Abwehr. Treffen sich die Klingen, bleiben sie in der Bindung,
// und es zaehlt, was man an der Klinge fuehlt: Drueckt der andere hart, windet oder wechselt man; ist er weich, drueckt man durch oder schneidet nach den Haenden.
const DECKT={scheitel:['scheitel','kopf'],kopf:['kopf','scheitel'],stich:['kopf','unter','bein','scheitel'],bein:['bein','unter'],unter:['unter','bein','scheitel']};
Object.assign(LINIE,{ochs:{a:[62,-98,106],z:[112,-86,106],ta:.13,tz:.11},haende:{a:[66,6,46],z:[106,-2,82],ta:.10,tz:.10},nachstoss:{a:[60,-6,84],z:[114,4,90],ta:.07,tz:.10}});
const LHOCH={scheitel:-.9,kopf:-.8,stich:0,bein:.85,unter:.4},lhoch=h=>h.art==='stich'?h.y*.7:LHOCH[h.art]??0;
const mitte_=(P,Z)=>{const a=P.punkt(P.wf.L*.35),b=Z.punkt(Z.wf.L*.35);return [(a[0]+b[0])/2,(a[1]+b[1])/2]};
function klang(p,s){funken(p[0],p[1],14+30*s|0);ton('schild',.5+.5*s,rnd(.85,1.15));ton('bosstreffer',.4*s,1.5);A.bl=.06;A.bx=p;wackel(1+1.4*s);A.stop=.035*s;A.klirr=(A.klirr||0)+1}
// Der spaetere Hieb schlaegt den frueheren aus der Linie und laeuft selbst weiter ins Ziel
function versetze(F,Z,p){klang(p,1);Z.hb=null;Z.off=.5;Z.lv-=60;const w=Z.wf;if(w){w.om=-Z.f*9;w.vx-=Z.f*260;w.vy-=140}F.st=Math.min(100,F.st+12);F.rip=.95;A.bind=null;A.bz=.32;A.zeit=.45;A.zl=.12;A.versetzt=(A.versetzt||0)+1;sage('Versetzt!','#ffe9a0')}
function binde(P,Z,p){if(A.fecht)return;klang(p,.8);const hi=(P.hb?lhoch(P.hb):P.ay*.8)*.5+(Z.hb?lhoch(Z.hb):Z.ay*.8)*.5;P.hb=Z.hb=null;P.bl=P.gen?0:P.bl;A.bind=null;A.fecht={t:0,bal:0,y:cl(hi,-.75,.55),x:0,n:(A.bn=(A.bn||0)+1)};P.hart=P.gen?.5:.35;Z.hart=Z.gen?.5:.35;P.kon={};Z.kon={}}
function loese(t=.16){A.fecht=null;A.bind=null;A.bz=t}
const ART_={oben:'Winden!',unten:'In die Hände!',wechsel:'Durchgewechselt!',druck:'Durchgedrückt!'};
function gewinnt(F,Z,art){loese(.34);Z.off=art==='druck'?.42:.58;Z.lv-=art==='druck'?110:40;if(art==='druck'){Z.vx+=F.f*150;Z.st=Math.max(0,Z.st-10)}if(art==='wechsel'){Z.vx+=Z.f*150;Z.lv+=90}ton('hieb1',.6,.7);F.hb=null;const l={oben:'ochs',unten:'haende',wechsel:wahl_(['kopf','bein']),druck:'nachstoss'}[art];if(F.hieb(l,0))F.hb.sicher=1;A.fw=(A.fw||0)+1;sage(ART_[art],'#ffe9a0')}
function aktion(F,art){const B=A.fecht;if(!B||B.t<.12||F.off>0)return false;const [P,Z]=A.F,O=F===P?Z:P,h=O.hart;F.druck.w=.3;const ok=art==='oben'?h>.46:art==='wechsel'?h>.6:h<=.5;if(ok)gewinnt(F,O,art);else{gewinnt(O,F,h>.5?'druck':'oben');if(F===P)sage(h>.5?'Er war hart!':'Er war weich!','#ffb0a0')}return true}
function fechtSchritt(dt){const B=A.fecht;if(!B)return;const [P,Z]=A.F;if(P.tot||Z.tot||!P.fuehr||!Z.fuehr||!P.wf||!Z.wf||P.ben>.3||Z.ben>.3||P.tritt>.17||Z.tritt>.17||Math.abs(P.x-Z.x)>292){loese();return}
 B.t+=dt;for(const F of[P,Z]){const z=F.gen?F.gen.hz??.5:F.bl?1:cl(.18+Math.max(0,F.sx)*.95,.1,1);F.hart+=(z-F.hart)*Math.min(1,dt*9);F.st=Math.max(0,F.st-F.hart*9*dt)}
 const k=F=>F.kraft*(.45+.9*F.hart)*Math.sqrt(Math.max(.6,F.wf.m));B.bal+=(k(P)-k(Z))*dt*2.1;B.bal*=1-dt*.35;const p=mitte_(P,Z);if(rnd()<dt*14)funken(p[0],p[1],1);if(rnd()<dt*5)ton('schild',.10+.1*Math.abs(B.bal),rnd(1.5,2));
 if(Math.abs(B.bal)>1){const F=B.bal>0?P:Z,O=F===P?Z:P;gewinnt(F,O,'druck');return}
 if(B.t>2.3){loese(.25);P.vx-=170;Z.vx+=170;P.lv-=50;Z.lv-=50;ton('schild',.5,.8)}}
// Haltung in der Bindung: gestreckte Arme, Klingen kreuzen sich vor den Koerpern
function bindHaltung(F){const B=A.fecht,[P,Z]=A.F,s=F===P?1:-1,d=Math.abs(P.x-Z.x),b=B.bal*s,zit=Math.sin(vt*31+s)*1.6*(P.hart+Z.hart);const hy=(P.N.sh[1]+Z.N.sh[1])/2-24+52*B.y;return [cl((d-92)/2,36,100)+b*17,cl(hy-F.N.sh[1],-104,64)-6*F.hart+zit*.4+(b<0?-b*8:0),(54+b*18+B.y*15+zit*.5)*R_]}
// Wird ein Treffer abgewehrt? Ein passender Gegenhieb versetzt, eine Deckung auf der richtigen Hoehe bindet
function abwehr(Z,F,p){const h=F.hb;if(!h||h.sicher||Z.off>0||Z.ben>.25||!Z.fuehr||!Z.wf||Z.tot||A.fecht)return false;const g=Z.hb;if(g){if(g.sicher)return false;if(g.t0>h.t0+.02&&g.t>g.ta*.12&&(DECKT[h.art]||[]).includes(g.art)){versetze(Z,F,mitte_(F,Z));return true}if(g.t>g.ta*.35&&Math.abs(lhoch(g)-lhoch(h))<.95){binde(A.F[0],A.F[1],mitte_(F,Z));return true}return false}
 if(Math.abs(lhoch(h)-cl(Z.ay*1.25,-1,1))<(Z.bl?.9:.52)){binde(A.F[0],A.F[1],mitte_(F,Z));return true}return false}
// ---- Rechner in der Bindung: fuehlt den Druck und antwortet, je nach Koennen richtig oder falsch
function fechtDenken(F,Z,g,dt){const B=A.fecht;F.bl=0;F.sx=.4;F.sy=B.y*.6;if(g.bn!==B.n){g.bn=B.n;g.hz=rnd()<.5?.95:.15;g.fr=rnd(.55,1.25)-.45*g.k;g.wz=rnd(.35,.8)}g.wz-=dt;if(g.wz<=0){g.wz=rnd(.35,.9);g.hz=rnd()<.5?rnd(.75,1):rnd(.08,.3)}F.geh=0;g.p=null;g.w=null;if(F.trittP<=0&&F.st>25&&rnd()<dt*.1*(.4+g.k)){tritt(F);return}
 g.fr-=dt;if(g.fr<=0){const h=Z.hart,recht=rnd()<.42+.5*g.k,hartZ=recht?h>.52:h<=.52;g.fr=rnd(.3,.7);aktion(F,hartZ?wahl_(['oben','oben','wechsel']):wahl_(['unten','unten','druck']))}}
// Gegner: sieht nur, was vor einem Augenblick war, liest Schwung und Finte und fuehrt denselben Stock wie der Spieler
function denke(F,Z,dt){const g=F.gen;if(F.tot||Z.tot){F.geh=0;F.bl=0;F.sx=F.sy=0;return}
 if(A.fecht){fechtDenken(F,Z,g,dt);return}if(F.off>0){F.geh=-F.f*.8;F.bl=0;return}
 // verzoegerte Wahrnehmung
 g.H=g.H||[];g.ht=(g.ht||0)-dt;if(g.ht<=0){g.ht=1/60;const w=Z.wf;g.H.push({t:A.t,x:Z.x,sx:Z.ax,sy:Z.ay,p:w&&Z.fuehr?Z.punkt(w.L-w.c):null,v:w&&Z.fuehr?Z.tempo(w.L-w.c):[0,0],tr:Z.tritt,ben:Z.ben,hb:Z.hb?Z.hb.art:null,hy:Z.hb?Z.hb.y:0});if(g.H.length>40)g.H.shift()}
 const vz=(.34-.24*g.k)*(F.blind?1.4:1)*(F.ben>0?1.8:1),s=g.H[Math.max(0,g.H.length-1-(vz*60|0))];if(!s)return;const d=Math.abs(Z.x-F.x),reich=(F.wf?F.wf.L:0)+88*F.gr,L=Z.wf?Z.wf.L+88*Z.gr:60;
 g.t=(g.t??rnd(.6,1.2))-dt;
 if(F.ben>.15){F.sx=.4*Math.sin(vt*8+g.k);F.sy=-.3+.4*Math.cos(vt*6);F.bl=0;F.geh=-F.f*.6;g.p=null;return}
 if(!F.fuehr){F.geh=d<184&&F.trittP<=0?0:-F.f;if(d<184&&rnd()<dt*4)tritt(F);F.bl=0;return}
 // laufender Hieb: Abstand halten, eigene Finte im rechten Augenblick wegziehen und auf eine andere Linie wechseln
 if(F.hb){F.bl=0;F.geh=d>reich-58?F.f:d<150?-F.f*.5:0;if(g.fi&&F.hb.t>F.hb.ta*.85){g.fi=0;const a=F.hb.art;if(F.finte()){g.nach=wahl_(a==='bein'||a==='unter'?['kopf','stich','kopf']:['bein','unter','stich','bein']);g.nt=.05}}g.lief=1;return}
 if(g.nach){g.nt-=dt;if(g.nt<=0){const a=g.nach;g.nach=null;F.hieb(a,a==='stich'?rnd(-.5,.5):0)}return}
 if(g.lief){g.lief=0;g.t=rnd(.3,1.1)+1.5*(1-g.k)**1.6-.15;if(rnd()<.2+.45*g.k&&g.n<3){g.t=.02;g.n++}else{g.n=0;g.zur=rnd(.25,.7)}}
 // Gefahr lesen: kommt die Klinge wirklich, oder wird sie wieder weggezogen?
 const kommt=s.p?s.v[0]*F.f<0?-s.v[0]*F.f:0:0,nah=s.p?Math.abs(s.p[0]-F.x):999,holt=!!s.hb&&d<L+70,droht=s.p&&(kommt>620&&nah<190||holt),echt=kommt>850;
 if(droht&&!g.w&&!(g.pause>0)){const r=rnd();g.w=s.hb&&r<.34+.46*g.k?'konter':r<.56+.4*g.k?'block':r<.6+.39*g.k?'weg':'nix';g.wt=0}
 if(g.pause>0)g.pause-=dt;
 if(g.w){g.wt+=dt;if(g.w==='konter'){F.bl=0;F.geh=0;if(!s.hb&&!Z.hb){g.w=null;return}if(g.wt>.02+.05*(1-g.k)){g.w=null;const a=s.hb||'kopf',l=DECKT[a]||['kopf'];F.hieb(rnd()<.55+.45*g.k?wahl_(l):wahl_(['kopf','bein','unter','stich']),0);g.fi=0}return}if(g.w==='block'){const y=s.p?s.p[1]+s.v[1]*.07:G-150,sh=G+F.N.sh[1];let zy=cl((y-sh-10)/85,-1,1);if(holt)zy=lerp(zy,{kopf:-.75,scheitel:-.8,stich:-.05+s.hy*.5,bein:.8,unter:.45}[s.hb]??0,.75);const e=Math.min(1,dt*(9+9*g.k));F.sy+=(zy-F.sy)*e;F.sx+=(.6-F.sx)*e;F.bl=1;F.geh=d<165?-F.f*.5:0;
   // Finte erkannt: Klinge kam nicht, also hinein in die Luecke
   if(g.wt>.3&&!echt&&kommt<200&&rnd()<dt*(1.5+9*g.k)){g.w=null;g.pause=.4;F.bl=0;angriff(F,Z,g,d);return}}
  else if(g.w==='weg'){F.geh=-F.f;F.bl=0;F.sx=.4;F.sy=-.2}else F.geh=0;
  if(!droht&&g.wt>.22||g.wt>1.1){g.w=null;F.bl=0;g.pause=rnd(.05,.3);if(rnd()<.35+.5*g.k&&d<reich+20)angriff(F,Z,g,d)}return}
 F.bl=0;g.ws=(g.ws||0)-dt;if(g.ws<=0){g.ws=rnd(.25,.8);g.hx=rnd(.05,.55);g.hy=rnd(-.75,.25)}F.sx+=(g.hx-F.sx)*Math.min(1,dt*5);F.sy+=(g.hy-F.sy)*Math.min(1,dt*5);
 if(d<172&&F.trittP<=0&&rnd()<dt*(.4+.7*g.k)&&F.st>30){tritt(F);g.t=.45;return}
 if(F.rip>0&&d<reich+40&&F.off<=0){angriff(F,Z,g,d);return}
 if(g.zur>0){g.zur-=dt;F.geh=-F.f*.9;return}
 const wd=reich+(g.t>.25?46:-26);F.geh=F.st<22?-F.f*.7:d>wd+16?F.f*(d>360?1:.8):d<wd-34?-F.f*.6:0;
 if((s.ben>.2||Z.knie>.5||!Z.fuehr||Z.off>0)&&g.t<.9)g.t=Math.min(g.t,.05);if(g.t<=0&&d<reich+26&&F.st>16)angriff(F,Z,g,d)}
function angriff(F,Z,g,d){const T=Z.T,W=F.wf;if(!W||F.hb)return;const L=[],off=(a,n)=>{for(let i=0;i<n;i++)L.push(a)};off('kopf',2);off('scheitel',1);off('unter',3);off('bein',4);off('stich',W.kopfl?1:W.schaft||W.stich>1.2?8:5);if(g.k>.3){if(T.kopf.r<=0)off('kopf',1);if(T.bauch.r<=0)off('unter',2);if(T.usch1.r<=.2)off('bein',2);if(Z.bl||Z.ay<-.3)off('bein',2);if(Z.ay>.3)off('kopf',2)}const a=wahl_(L);g.w=null;F.bl=0;g.fi=rnd()<.1+.32*g.k?1:0;F.hieb(a,a==='stich'?rnd(-.35,.8):0)}
// ================================================================ Feldzuege: lange Turniere durch alle Erdteile. Jedes Kapitel hat Jahr, Ort, eigene Kulisse, drei Gegner und einen Anfuehrer
// Volk: he|ru|oa|ua|be|ro|wa|ma|Herkunft der Gesichter|Farben (Metall Zier Stoff, mehrere mit /)|Namen
const VOELKER={};`heian:kabuto kabuto jingasa hachigane|6 do 6|sode|kote bandage|suneate sandale|kusazuri hakama|tachi naginata tachi odachi|ma2 -|7|#6c4038 #d8b050 #a83c2c/#3c4c5c #d8c068 #4c6c8c/#4c5c40 #c8a048 #d8d0b8|Yoshisada Kagetoki Munemori Naozane Tadanori Arinaga
yuan:mongole mongole zisch|6 4 nagelrock|1 2|kettenarm lederschiene|reitstiefel fellstiefel|1 schoss|mongolensaebel dadao speer mongolensaebel|ma2 -|7|#7c6848 #d0a048 #2c5c7c/#64646c #c08840 #8c3420|Batu Kadan Orda Chagatai Temur Bayan
samurai:mempo kabuto hasenkabuto geweihkabuto|do 6 nanban|sode|kote|suneate|kusazuri hakama|katana yari nodachi odachi naginata kanabo|ma8 ma6 -|7|#8c2824 #e0b850 #2c2830/#2c3848 #d8b050 #5c2c4c/#3c4c38 #d0b060 #c8b890/#5c5c64 #e0c060 #1c4c5c|Kansuke Toramasa Kagekatsu Morichika Nobutsuna Jinpachi
edo:hachigane stroh jingasa -|kutte do|3 sode|bandage kote|sandale suneate|hakama|katana wakizashi katana yari|-|7|#4c4c58 #d8d0b8 #3c4c6c/#3a3a40 #c8b890 #6c3c34/#5c5448 #d8c890 #38503c|Kanbei Tetsuo Isami Gengo Heihachi Jubei
bakuma:hachigane hachigane schlapphut|feldrock kutte do|feldarm rockarm|bandage kote|sandale reitstiefel|hakama|gunto katana gunto|-|7|#40485c #e8e0d0 #3c78a8/#3a3a44 #d8c8a0 #2c2c38|Shinpachi Heisuke Hajime Sanosuke Kai Ryoma
german:wolf - horn spangen|8 5 kette|2 3|goldreif bandage|fellstiefel 1|3 kilt fransen|spatha latene speer sax|ma1 -|0|#7c7468 #c89848 #4c5c34/#6c6458 #b88840 #6c4428|Segimer Ingomar Catumer Aldrik Theudo Gunnar
rom:galea montefortino|segmentata kette 4|reifen loewenkopf|lederschiene bandage|sandale beinschiene|pteruges|gladius spatha gladius speer|ma2 -|1|#a0a0a8 #d0a040 #a02c28/#8c8c94 #c89038 #8c3428|Marcus Gaius Titus Vorenus Quintus Flavius
hunne:mongole wolf spangen|6 8 kette|2 1|lederschiene goldreif|fellstiefel reitstiefel|3 1|saebel spatha speer sax|ma1 -|5|#7c6c54 #d0a048 #6c3428/#5c5c5c #c08840 #3c4c54|Onegesius Ellak Edeko Rua Hormidac Uldin
franken:nasal spangen maskenhelm|kette 4 herold|kettenaermel 3|kettenarm lederschiene|kettenbein 1|2 0 kettenrock|ringschwert ulfberht speer|ma0 -|0|#94908c #e0b850 #2c4c8c/#8c8c90 #c8a048 #8c2c2c|Olivier Turpin Gerin Ogier Haimon Berengar
eidgen:eisenhut barett kettenhaube|gambeson brigantine koller|3 puffaermel|stulpe 1|1 pluderhose|0|hellebarde goedendag langschwert mordaxt|-|0|#8c8c90 #c8c0b0 #a82c28/#80807c #b89850 #5c6c38|Uli Werni Hensli Konrad Jost Ruedi
hundertj:klappvisier grossbascinet hund barbuta|0 2 brigantine kastenbrust|0 gotikschulter 1|0 faustling|0 gotikbein|tassetten kettenrock 0|stechschwert langschwert mordaxt hammer zwei glefe rabenschnabel|ma2 -|0|#a8acb8 #d8b050 #1c3c8a/#8c9098 #c8a048 #8a1c28|Guichard Raoul Thibaut Etienne Gaspard Poton
bauer:stroh gugel eisenhut kettenhaube|gambeson 8 koller|3|bandage 1|1 fellstiefel|0 3|sense goedendag kriegsgabel dussack messer|-|0|#7c6c54 #a88848 #5c6c3c/#6c5c4c #b89850 #8c4428|Jäcklein Velten Kunz Barthel Lienhart Klaus
lands:barett sturmhaube morion frosch|riefel kastenbrust gotik koller|puffaermel reifen|sanduhr faustling stulpe|pluderhose 0|tonlet tassetten schoss|bidenhaender katzbalger flamberge hellebarde parierstange estoc richt|ma0 -|0|#9a9ca4 #e8b838 #c83c20/#a8a098 #48a0b0 #d0a020/#8c8c94 #d8a040 #3c6c3c|Jörg Caspar Endres Wolf Balthasar Hans
musketier:federhut federhut morion|kasack kasack koller 0|rockarm puffaermel|manschette stulpe|reitstiefel pluderhose|schoss 0|musketier degen rapier schiavona|ma2 -|0|#7c7c88 #e0c878 #24408a/#8c8478 #e0d0a0 #8a1c24|Bernajoux Jussac Cahusac Rochefort Grimaud Planchet
napoleon:tschako tschako dreispitz|dolman justau 0|epaulette|manschette stulpe|reitstiefel|schoss|husarensaebel pallasch|ma2 -|0|#8c8c98 #f0c850 #24408a/#707078 #e0b848 #1c4a34|Fournier Marbot Curely Lepic Gerard Ziethen
student:zylinder - pickelhaube|justau frack|rockarm|manschette stulpe|reitstiefel 1|schoss|schlaeger stockdegen galanterie|-|0|#5c5c68 #c8a050 #24242e/#6c6058 #d0b070 #4a1c2c|Kuno Egon Theobald Adalbert Hasso Otto
graben:stahlhelm tellerhelm gasmaske pickelhaube|feldrock sappen feldrock|feldarm|stulpe bandage|wickel reitstiefel|feldrock|spaten nagelkeule bajonett spaten|ma10 -|0|#6c7060 #a89868 #6c7058/#5c6474 #b0a070 #5c7088/#6c6850 #a08c58 #8c7c50|Karl Jules Tom Emil Henri Albert
krieg:stahlhelm tellerhelm barett|feldrock feldrock parka|feldarm|stulpe|wickel reitstiefel|feldrock|spaten bajonett claymore dolch|ma10 -|0|#5c6458 #8c8c78 #5c6450/#4c5450 #908868 #7c6c4c|Knut Alfie Finn Walter Reidar Bill
heute:fechtmaske fechtmaske|hemajacke fechtjacke trainings|rockarm|fechthand|turnschuh fechthose|jackensaum|feder florett shinai feder|-|0|#8c8c94 #c8c8d0 #26262e/#7c8088 #e0b040 #2c5cb8/#8c8c94 #d8d8dc #a82c30|Torben Jule Malte Ayse Kevin Sabine
osman:boerk turban kulah deli|spiegelpanzer kette kaftan|kettenaermel 1|kettenarm manschette|reitstiefel|schoss kettenrock|yatagan kilic kilic schamschir|ma11 -|5|#90887c #e0b040 #a01c28/#8c9498 #d8c060 #1c5a4a/#7c7c80 #e8c050 #2c4c8c|Kasim Iskender Turahan Evrenos Yunus Balaban
walach:pelzmuetze barbuta zisch kettenhaube|kaftan kette brigantine 0|kettenaermel 1|kettenarm stulpe|reitstiefel kettenbein|schoss 0|kilic langschwert bastard stern falchion|ma1 ma0 -|1|#8c8c90 #d0a848 #7c1c20/#6c6c74 #c89840 #2c2c34/#7c7468 #c8a050 #3c4c3c|Stoica Neagoe Radoslav Mircea Bogdan Dragomir
ungarn:klappvisier zisch hund|0 brigantine kette|1 0|faustling 0|0 kettenbein|tassetten schoss|langschwert szabla streithammer partisane|ma1 -|0|#a0a0a8 #e0b840 #3c2c5c/#8c8c90 #c89840 #7c2430|Laszlo Miklos Zoltan Imre Gergely Pal
shang:maskenhelm horn -|ichcahuipilli 4 linothorax|3 loewenkopf|bandage goldreif|sandale beinschiene|4 pteruges|qinjian ji axt sax|-|7|#a8803c #6cb098 #6c3428/#8c7440 #d0a850 #3c4c44|Fei Lian E Lai Wu Geng Zi Qi Zhou Ba Yi Yin
qin:- zisch|4 6 4|1|bandage lederschiene|sandale reitstiefel|1 2|qinjian ji qinjian speer|-|7|#6c6c5c #b89848 #3c3c44/#5c5c54 #a88c48 #7c3428|Bai Meng Li Xin Wang Jian Ying Tian Zhang Han
han:tanghelm zisch mongole|6 4 shanwen|1 drachenkopf|kote lederschiene|suneate reitstiefel|kusazuri 1|ji jian guandao dadao|ma9 ma2 -|7|#8c8478 #d8b048 #a03028/#6c747c #d0a848 #2c5c4c/#7c6c54 #e0b850 #3c4c7c|Zhang Liao Gao Shun Xu Chu Pang De Wei Yan Ma Dai
shaolin:- - stroh|kutte 5|3|bandage|sandale|hakama|moenchsspaten kanabo dadao speer|-|7|#8c7c5c #d8b048 #d88c28/#7c6c5c #c8a050 #a8682c|Tanzong Huiyang Jingxuan Lingxian Pusheng Mingsong
tang:tanghelm tanghelm mongole|shanwen 6 spiegelpanzer|drachenkopf 1|kote kettenarm|suneate reitstiefel|kusazuri 1|tangdao guandao jian|ma9 ma2|7|#a8843c #e8c850 #a02428/#7c808c #d8b040 #1c5a5a|Pei Min Xue Li Gao Xianzhi Li Siye Shi Siming Cui Gan
ming:tanghelm kulah mongole|nagelrock shanwen 6|drachenkopf 1|kettenarm kote|reitstiefel|1 kusazuri|miaodao dadao moenchsspaten hakenschwert|ma9 -|7|#8c8c94 #d8a840 #a82c28/#6c6c74 #e0c060 #2c4c7c/#7c7058 #d0a848 #6c4c2c|Hu Shouren Lou Nan Yu Dayou Chen Di Wang Ruyong Ding Bangyan
qing:kopftuch stroh -|kutte koller federhemd|3|bandage stulpe|sandale 1|schoss|dadao hakenschwert dadao speer|-|7|#6c6c70 #c89840 #a82c28/#5c5c64 #b8a068 #2c3c5c|Zhao Sanduo Li Lin Cao Futian Zhang Hung Yang Er Liu San
goryeo:mongole zisch hoernerreif|6 brigantine nagelrock|1 loewenkopf|kote kettenarm|reitstiefel suneate|1 schoss|hwando ssangsu hwando guandao|ma2 -|7|#6c4a34 #e0b048 #2c5a9a/#808490 #d0a040 #a82c30|Im Kkeok Park Seong Kim Tong Choe Yun Han Seok Jang Bo
skythe:phrygisch wolf zisch|4 6 8|2 3|goldreif lederschiene|fellstiefel reitstiefel|3 fransen|tabar sica speer kopis|ma1 -|5|#a88038 #e8c050 #7c3428/#8c7448 #d8b048 #3c5c4c|Skopasis Taxakis Ariapeithes Oktamasades Skyles Saulios
parther:kulah spangen chalkidisch|4 6 spiegelpanzer|1 kettenaermel|kettenarm goldreif|kettenbein reitstiefel|1 schoss|sassanide spatha speer|ma0 -|5|#a89868 #e0b850 #6c2c5c/#8c8c90 #d8b048 #8c3428|Vologases Orodes Pakoros Mihran Suren Gotarzes
mongol:mongole mongole fellkapuze|6 nagelrock 8|1 2|kettenarm lederschiene|reitstiefel fellstiefel|1 schoss|mongolensaebel mongolensaebel pernach saebel|ma1 -|7|#8a7450 #d8a840 #2c4a7a/#7c7c80 #c09040 #7a2c1c|Jebe Muqali Boorchu Jelme Chagan Boroqul
kosak:pelzmuetze pelzmuetze -|kaftan 8 kette|3 2|stulpe lederschiene|reitstiefel|schoss|schaschka szabla schaschka pernach|ma2 -|0|#7c7468 #d0a048 #3c3c48/#6c6c70 #c89038 #8c2428|Ostap Taras Nestor Jemeljan Hryhorij Danylo
hindu:turban turban kulah|5 kette falkenkragen spiegelpanzer|reifen 3|goldreif kettenarm|barfuss sandale|4 schoss sarong|khanda talwar tabar katar haladie|-|6|#a89058 #f0b838 #c84818/#8c8c94 #e8c050 #8a1c4a/#a07c48 #e0b048 #2c6c5c|Vikram Arjan Bhim Govind Chandra Harihar
mogul:kulah turban deli|spiegelpanzer nagelrock kette|kettenaermel 1|kettenarm faustling|kettenbein reitstiefel|schoss kettenrock|talwar pata katar talwar khanda|ma2 -|6|#9c9478 #e8c050 #2c6c4c/#8c8c94 #e0b848 #a83428|Man Singh Asaf Jaswant Rustam Baji Yesaji
kerala:- turban|5 falkenkragen|perlenband 3|goldreif|barfuss|sarong 4|urumi katar talwar urumi|-|6|#a88848 #e8c050 #c83028/#8c7848 #e0b850 #f0e8d0|Aromal Chandu Kannan Othenan Payyampalli Ambu
gurkha:schlapphut barett|kaftan koller feldrock|3 feldarm|bandage|sandale 1|sarong schoss|kukri kora kukri|-|6|#6c6c5c #c8a048 #3c5c3c/#5c5c60 #b89848 #2c3c4c|Balbhadra Amar Ranjor Bhim Damodar Ram
sikh:turban turban kulah|spiegelpanzer kette kaftan|kettenaermel 1|kettenarm goldreif|kettenbein reitstiefel|schoss|talwar khanda tabar|ma2 -|6|#8c8c98 #f0c050 #2c3c8c/#a89868 #e8b838 #d87c1c|Ranjit Sham Dhian Akali Gurdit Jodh
sumer:assyrer - maskenhelm|linothorax 4 leopard|3 loewenkopf|goldreif bandage|sandale|4 fransen|khopesh axt speer sica|-|5|#b08038 #e0b850 #2c4c7c/#9c7840 #d0a848 #8c3c28|Iddin Naram Belshun Ashur Kubau Lugal
assur:assyrer assyrer|4 6 linothorax|loewenkopf 3|goldreif lederschiene|sandale beinschiene|fransen 1|khopesh speer spatha kolben|-|5|#a88c50 #d8b048 #5c2c6c/#8c8c8c #c8a048 #2c4c7c|Tukulti Nabu Shamshi Rimush Adad Bel
perser:turban phrygisch -|4 kaftan 4|3 loewenkopf|goldreif|sandale reitstiefel|schoss fransen|kopis speer kopis tabar|-|5|#b89848 #e8c050 #2c5c8c/#a08c58 #d8b048 #6c2c6c/#8c7c50 #e0b850 #c86c28|Bardiya Farnak Artaban Tissaphernes Bagoas Darab
sassani:krone kulah spangen maskenhelm|6 4 spiegelpanzer kette|1 kettenaermel|kettenarm goldreif|kettenbein|kettenrock 1|sassanide sassanide pernach|ma0 -|5|#b0a078 #e8c050 #2c3c8a/#8c8c98 #d8b048 #8a1c3c|Mihran Narseh Zarmihr Shahin Kavadh Rustam
safawi:kulah turban|spiegelpanzer kette kaftan|kettenaermel 1|kettenarm|reitstiefel kettenbein|schoss|schamschir tabar schamschir khandschar|ma2 -|5|#9c9c98 #e0b848 #a82c30/#8c8c90 #d8b050 #1c5c5c|Farhad Alikuli Bairam Tahmasp Khosrow Zaman
agypt:nemes - khepresh|falkenkragen linothorax 5 4|3 perlenband|goldreif|barfuss sandale|4 pteruges|khopesh axt speer khopesh|-|3|#b88c40 #e8c050 #f0e8d0/#a87838 #d8b048 #2c5c8c|Ahmose Senbi Hori Nakht Khaemwaset Djau
seevolk:horn federhut chalkidisch|linothorax 4 5|3 reifen|goldreif bandage|sandale beinschiene|pteruges fransen|naue xiphos speer|-|1|#b08444 #d8b050 #8c2c28/#a08050 #c89848 #2c4c6c|Shardan Peleset Tjekker Weshesh Danu Lukka
kusch:- hoernerreif leopardkappe|leopard falkenkragen 5|perlenband kuhschweif|goldreif perlen|barfuss sandale|leopard 4|khopesh speer sica takoba|ma11 -|3|#a87c3c #e8c050 #c83c28/#8c6c40 #d8b048 #2c6c5c|Piye Kaschta Akinidad Arqamani Tanyid Harsi
mamluk:turban kulah mongole|spiegelpanzer kette 6|kettenaermel 1|kettenarm|reitstiefel kettenbein|schoss kettenrock|kilic tabar pernach kilic|ma2 -|5|#9c9c98 #e0c050 #d8a020/#8c8c90 #d0a848 #1c5c4c|Qutuz Aibak Qalawun Lajin Sungur Baktasch
hadendo:- turban tagelmust|boubou 5|3|goldreif|barfuss sandale|sarong 2|takoba ida shotel|-|3|#8c7c60 #c89848 #f0e8d0/#7c6c50 #d0a050 #c8b080|Musa Hamid Tahir Adam Idris Hamdan
aksum:loewe turban -|boubou 8 leopard|3 2|goldreif|barfuss sandale|2 leopard|shotel speer shotel|ma11 ma1 -|3|#9c8450 #e8c050 #f0e8d0/#8c7c58 #d8b048 #3c6c3c|Kaleb Tewodros Mikael Gebeyehu Mangascha Abebe
mali:tagelmust turban kulah|boubou kette nagelrock|3 kettenaermel|goldreif|sandale reitstiefel|2 schoss|takoba ida speer|ma2 -|2|#a8843c #f0c850 #2c4c8c/#8c7c58 #e0b850 #f0e8d0|Fakoli Tiramakhan Kamandjan Sassouma Mansa Bala
simba:leopardkappe straussen -|leopard 5|kuhschweif perlenband|perlen goldreif|barfuss kuhbein|leopard schweife|knobkerrie speer iklwa wurfeisen|-|2|#8c6c48 #d8a848 #c84c28/#7c6440 #e0b850 #3c5c3c|Matope Chikura Tendai Farai Rudo Nehanda
benin:korallen korallen leopardkappe|bronzebenin leopard 5|perlenband loewenkopf|goldreif perlen|barfuss|2 leopard|ida ida speer|-|2|#a87838 #d8a848 #c83c28/#8c6c3c #e0b050 #7c2c5c|Ezomo Osaren Iyare Aruan Ologbo Eghosa
zulu:straussen straussen -|leopard 5|kuhschweif|perlen|kuhbein|schweife leopard|iklwa knobkerrie iklwa|-|2|#8c7c64 #d8a848 #f0e8d0/#7c6c58 #c89848 #3c3438|Mehlokazulu Dabulamanzi Zibhebhu Sihayo Mavumengwana Nkosi
kongo:leopardkappe straussen -|5 leopard|perlenband 3|perlen goldreif|barfuss|bast schweife|ngulu wurfeisen speer|-|2|#8c7050 #d0a048 #8c3c28/#7c6448 #c8984c #3c4c38|Kabasa Ngola Lukeni Mbemba Ndongo Kimpa
dahome:hoernerreif kopftuch|5 boubou leopard|3 perlenband|goldreif|barfuss|2 sarong|machete ida machete|-|2|#8c8c90 #d8b050 #2c4c7c/#7c7c80 #e0c060 #a83428|Nansica Ahouna Yewa Dossi Adjoua Zinsa
norden:nasal wiking spangen fluegel wolf|kette 8 gambeson|2 kettenaermel|lederschiene kettenarm|fellstiefel 1|3 fransen|ulfberht baertig daene speer sax|ma1 -|0|#8898a8 #c8d4e0 #2c4460/#6c7480 #b89048 #6a2c28/#7c7c74 #c8a050 #3c4c3c|Hakon Ulfr Skarde Thorgrim Bjarni Ketill Orm Eyvind
sachsen:maskenhelm nasal kettenhaube|kette gambeson|kettenaermel 3|kettenarm bandage|1 kettenbein|0 kettenrock|ulfberht daene sax speer|ma0 -|0|#8c8c8c #d0a850 #3c5c3c/#7c7c80 #c8a048 #8c3428|Wulfstan Aelfric Godric Leofwin Osric Edmund
byzanz:spangen kettenhaube kulah|6 4 kette|1 loewenkopf|kettenarm goldreif|kettenbein beinschiene|pteruges 1|spatha kolben sassanide|ma0 -|1|#a89c80 #e8c050 #6c1c5c/#9c9c98 #d8b048 #2c3c6c|Bardas Nikephoros Leon Manuel Theophilos Isaak
rus:nasal kulah zisch|kette 6 4|kettenaermel 1|kettenarm lederschiene|reitstiefel fellstiefel|kettenrock 1|ulfberht szakrament baertig saebel pernach|ma0 -|0|#7a9098 #c8a848 #1c4a50/#8a9490 #d0b050 #7a2830|Dobrynja Ratmir Oleg Mstislaw Borislaw Wsewolod
orden:topf eisenhut klappvisier|herold kette 2 0|0 kettenaermel|faustling kettenarm|kettenbein 0|2 0|ordensschwert mordaxt bastard kolben|ma0 -|0|#a8a8ac #2c2c30 #e8e4d8/#98989c #c8a848 #e0dcd0|Konrad Dietrich Hermann Kuno Werner Friedrich
husaria:zisch zisch pelzmuetze|husarpl kette husarpl|1 kettenaermel|kettenarm stulpe|reitstiefel|schoss|szabla ahlspiess pallasch szabla|ma7 ma7 ma11|0|#a0a0a8 #e0b848 #a82430/#8c8c94 #d8b050 #2c3c6c|Kazimierz Mikolaj Stanislaw Bartosz Janusz Krzysztof
kaukas:pelzmuetze kulah|kaftan spiegelpanzer|kettenaermel 3|kettenarm stulpe|reitstiefel|schoss|schaschka kindschal schaschka|ma2 -|5|#7c7c80 #d0a848 #2c2c34/#8c8478 #c89848 #6c3c30|Aslan Beslan Murid Dzhambulat Osman Uzdiar
bronze:eberzahn chalkidisch korinth|panoplie muskel linothorax|reifen loewenkopf|goldreif lederschiene|beinschiene sandale|pteruges 4|naue xiphos speer|-|1|#b8803c #e0c070 #8a2c24/#a87434 #d0a050 #2c4a6a|Teukros Deiphobos Glaukos Sarpedon Aineias Pandaros
hellas:korinth chalkidisch phrygisch|muskel linothorax 4|loewenkopf reifen|lederschiene goldreif|beinschiene|pteruges|xiphos kopis speer|ma2 -|1|#b88840 #e0c070 #9c2424/#a88c58 #d8b860 #2c4c7c/#b0844c #e8c868 #f0e8d8|Lykaon Kleitos Dienekes Alpheos Maron Philotas
karthago:phrygisch montefortino chalkidisch|linothorax kette 4|3 reifen|lederschiene goldreif|beinschiene sandale|pteruges|falcata xiphos speer falcata|ma2 -|1|#a8885c #e0b850 #6a1c4a/#8c8c90 #c8a050 #d8c8a8|Mago Hanno Maharbal Adherbal Gisko Bomilkar
gallier:montefortino horn fluegel -|kette 5 4|2 kettenaermel|goldreif bandage|1 fellstiefel|kilt 3|latene speer latene|ma1 -|0|#7c8088 #c89848 #2c5a3c/#8a7450 #d8b058 #6a3020|Brennus Ambiorix Litaviccus Commios Dumnorix Convictolitavis
arena:murmillo galea chalkidisch|5 segmentata|reifen loewenkopf|bandage lederschiene|beinschiene sandale|4 pteruges|gladius sica speer|-|1|#a89068 #d8a840 #9a2820/#8a8a8c #c89038 #4a3a2c|Priscus Verus Flamma Syrus Oenomaus Spiculus
daker:phrygisch - wolf|4 5 8|2|goldreif|fellstiefel sandale|3 fransen|falx rhomphaia sica falx|ma1 -|1|#8c8468 #c89848 #5c3c2c/#7c7c74 #b88c48 #3c5c4c|Bicilis Vezina Diegis Scorilo Duras Natoporus
goten:spangen maskenhelm|kette 4 6|2 kettenaermel|goldreif kettenarm|kettenbein fellstiefel|kettenrock 3|ringschwert spatha speer|ma1 -|0|#8c8478 #d8b050 #3a2c5a/#7c7468 #c8a048 #7a2430|Totila Teja Athaulf Sarus Witiges Gainas
olmek:jaguar -|5 leopard federhemd|federschulter|goldreif bandage|barfuss|4 leopard|macua sternkeule knobkerrie|ma11 -|9|#6c8c6c #3cb090 #a84828/#7c6c48 #d0a048 #2c6c5c|Ixtl Oxom Tlatil Popoc Cuix Yotl
maya:quetzal jaguar schaedel|ichcahuipilli federhemd 5|federschulter|goldreif|barfuss sandale|4 leopard|macua speer tepoztopilli|ma3 ma11|9|#7a6a3c #30a070 #a83020/#5a4a3c #e0a838 #1c6a5a|Nakal Kan Ek Chak Tok Yaxun Ixbalan Balam
azteke:adler jaguar quetzal|ichcahuipilli federhemd|federschulter|goldreif bandage|sandale barfuss|4|macua tepoztopilli macua|ma3 ma11 -|9|#6c5c3c #e0b040 #1c7c6c/#7c6440 #e8c050 #a82c28|Tlacotzin Ecatzin Motelchiuh Temilotzin Yaotl Tecuani
anden:halbmond -|unku ichcahuipilli|federschulter 3|goldreif|sandale|4 fransen|sternkeule kolben axt speer|ma2 -|9|#b08c40 #f0c850 #a82c28/#8c6c40 #e0b840 #6c3c6c|Quizquiz Ruminawi Huayna Atoc Mayta Apu
mapuche:- kopftuch|unku 5 koller|3|bandage goldreif|barfuss 1|4 schurzlang|knobkerrie speer paddelkeule|ma2 -|9|#7c7c74 #c8c0b0 #2c3c5c/#6c6458 #c89848 #8c3428|Galvarino Colocolo Tucapel Rengo Lincoyan Peteguelen
amazonas:federkrone -|5 zahnkragen|perlenband federschulter|perlen goldreif|barfuss|bast|speer paddelkeule machete|-|9|#7c6440 #e0a838 #c83c28/#6c5c40 #30a070 #d8b048|Iracema Jaci Moema Aracy Potira Jurema
palmares:kopftuch -|5 boubou|3|goldreif bandage|barfuss|schurzlang|machete machete speer|-|2|#7c7468 #d0a048 #f0e8d0/#6c6458 #c89038 #a83c28|Ganga Acotirene Dandara Andalaquituche Osenga Toculo
gaucho:schlapphut kopftuch|unku koller feldrock|3|stulpe bandage|reitstiefel|schoss|bowie saebel bowie|ma2 -|9|#7c7c80 #c8a050 #a83028/#6c645c #b89848 #2c4c6c|Segundo Cruz Vizcacha Picardia Facundo Juan
cahokia:adler federkrone -|zahnkragen leopard 5|federschulter perlenband|perlen|barfuss leggings|schurzlang|kugelkeule sternkeule speer|ma3 -|9|#a86c3c #d8b050 #a83c28/#7c6448 #c89848 #3c5c4c|Chunkey Rothorn Morgenstern Langnase Falke Muschel
prarie:federkrone federkrone -|knochenbrust 5|perlenband 3|fransenarm perlen|leggings|schurzlang|kugelkeule tomahawk speer tomahawk|-|9|#8c8c90 #d8a848 #2c5c8c/#7c7468 #c89848 #a83428|Windhose Graubär Zwei Monde Schneller Hirsch Eisenfeder Rauch
grenze:schlapphut dreispitz -|koller justau feldrock|rockarm feldarm|stulpe fransenarm|leggings reitstiefel|schoss|bowie saebel tomahawk stockdegen|-|0|#7c7c80 #c8a050 #3c5068/#6c645c #b89848 #6c4c34|Jedediah Silas Amos Caleb Rezin Virgil
rotrock:dreispitz tschako|justau feldrock|epaulette rockarm|manschette|reitstiefel|schoss|saebel bajonett stockdegen|ma10 -|0|#8c8c94 #e8d8a0 #b82828/#7c7c84 #e0c878 #2c4470|William Percy Nathaniel Alan Charles Hugh
karibik:kopftuch dreispitz kopftuch|justau koller 5|rockarm 3|manschette stulpe|reitstiefel pluderhose|schoss fransen|entermesser machete entermesser saebel|-|4|#6c5a48 #d8a840 #8a2420/#5c6470 #c8a050 #1c3c4a|Israel Calico Bartholo Ned Black Tom Jeremy
haiti:dreispitz kopftuch|justau 5 feldrock|epaulette 3|bandage|barfuss reitstiefel|schoss|machete saebel machete|-|2|#7c7c84 #e0b848 #2c3c7c/#6c6c70 #d0a048 #a82c2c|Capois Belair Sanite Macaya Moyse Clervaux
insel:turban kopftuch -|5 falkenkragen kaftan|3 perlenband|goldreif|barfuss|sarong|kris kampilan kris speer|-|8|#8c7c58 #e0b848 #6c2c5c/#7c7058 #d0a848 #2c5c5c|Jebat Lekir Kasturi Lekiu Awang Tuah
viet:stroh zisch jingasa|6 kutte 4|1 3|bandage kote|sandale|kusazuri schoss|jian dadao guandao miaodao|-|7|#7c6c50 #d0a848 #a83028/#6c6c60 #c8a050 #3c5c4c|Dinh Kieu Pham Do Le Hoan Ly
khmer:krone hoernerreif -|5 falkenkragen 4|reifen perlenband|goldreif|barfuss|sarong|speer dadao kampilan kora|-|8|#a88c48 #e8c850 #a83c28/#8c7840 #d8b048 #2c5c6c|Vidya Sangrama Rajendra Indra Kambu Suriya
siam:krone jingasa zisch|spiegelpanzer 5 6|3 reifen|goldreif|barfuss sandale|sarong|dadao guandao dadao|ma2 -|8|#a08c58 #e8c050 #a82430/#8c7c58 #d8b048 #3c4c7c|Ekathotsarot Phraya Khun Rong Wisut Saen
maori:maorifeder maorifeder|korowai zahnkragen 5|perlenband 3|tatau|tatauhose|piupiu|taiaha patu taiaha|-|10|#5c4c3c #c8b080 #6c2c24/#6c5c44 #3c9c78 #2c2c2c|Te Rauparaha Tamati Wiremu Hone Ruatara Te Kooti
hawaii:korinth maorifeder|korowai zahnkragen|federschulter 3|tatau|tatauhose barfuss|bast sarong|haizahn paddelkeule speer|ma3 -|10|#a83028 #e8b838 #c83c28/#8c6c40 #f0c848 #8c2c28|Keoua Kalani Ka'iana Keaweheulu Kekuhaupio Kiwala
kiri:kugelfisch kugelfisch|kokos kokos|3|bandage|barfuss|bast|haizahn haizahn speer|-|10|#a88850 #d8c088 #7c5c38/#8c7448 #c8b078 #5c4430|Tem Teng Kaitu Uakeia Tanentoa Bakoa
rapa:maorifeder -|5 zahnkragen|perlenband|tatau|tatauhose|bast|paddelkeule patu knobkerrie|-|10|#6c5c4c #c8b088 #7c3c2c/#5c5450 #c8a878 #4c5c4c|Hotu Ororoina Tuu Kaituoe Rokoroko Ngaara
yidin:- maorifeder|zahnkragen 5|perlenband|perlen|barfuss|schurzlang|paddelkeule kugelkeule|-|10|#5c4434 #e0c8a0 #a84c28/#6c4c38 #f0e0c0 #c8a050|Gulmbira Yamani Djaban Ngadjon Warrama Bana
eis:fellkapuze pelzmuetze|parka parka|parkaarm|faeustling|pelzstiefel|feldrock|eispickel knochenschwert spaten|ma10|0|#7c8088 #c8a858 #3c5470/#6c7078 #d0c0a0 #7c4030|Birdie Titus Olav Tryggve Crean Cherry
oedland:gasmaske gasmaske taucher schaedel|schrott schrott 7|4 2|faustling bandage|0 fellstiefel|fransen 3|schrott schrott eispickel dadao|ma4 -|3|#7c6450 #c87830 #4a4038/#5c646c #d0a030 #5a2c20|Rost Dosenmarie Achtzig Mutter Teer Filter Kabel
strom:visier visier frosch|neon neon|scheibe gotikschulter|sanduhr|gotikbein|tassetten|strom strom tangdao katana|-|7|#3c4458 #40d8f0 #1c1c30/#4c4860 #f050b8 #241c3c|K7 Nullnull Echo Vektor Delta Lux
raum:raumhelm raumhelm|raumanzug|raumarm|raumhand|raumbein|jackensaum|plasma plasma eispickel|ma10|6|#a0a4b0 #e0a030 #d8d8dc/#8c94a4 #40c8e0 #d86c28|Kosmo Wega Rigel Luna Orion Mira`.split('\n').concat(neueVoelker().split('\n')).forEach(z=>{const i=z.indexOf(':'),k=z.slice(0,i),[he,ru,oa,ua,be,ro,wa,ma,o,c,N]=z.slice(i+1).split('|'),L=s=>s.split(' ').filter(Boolean),n=[];{const W_=N.split(' ');if(['shang','qin','han','tang','ming','qing','goryeo','viet','siam','prarie'].includes(k))for(let j=0;j<W_.length;j+=2)n.push(W_[j]+(W_[j+1]?' '+W_[j+1]:''));else n.push(...W_)}VOELKER[k]={he:L(he),ru:L(ru),oa:L(oa),ua:L(ua),be:L(be),ro:L(ro),wa:L(wa),ma:L(ma),sc:[],o:+o,c:c.split('/').map(q=>q.split(' ')),n}});
// Kapitel: Jahr|Ort|Kulisse|Volk|Gegner1, Gegner2|Anfuehrer (~w Frau)|Stuecke|Stil|Satz
const FELDZUG=[
{id:'europa',n:'Vom Schwarzwald in die Turnhalle',e:'Europa',c:'#3c5c8c',gott:0,wa:'spatha',k:`9|Teutoburger Wald|regen|wald|tanne*6 eiche*2|totbaum fels eiche|matsch|regen|german|Späher, Speerwerfer|Arminius|he=-,ru=kette,wa=spatha,ma=ma1|norden|Drei Legionen gehen in den Wald.
74|Schwarzwald, Kinzigtal|morgen|berg:#4c5c5c wald|tanne*5 palisade|wachturm tanne banner:#a02c28|laub|nebel|rom|Legionär, Optio|Zenturio der Elften|he=galea,ru=segmentata,wa=gladius|gladius|Rom baut eine Straße durch die Berge.
357|Straßburg|abend|huegel|heer|fahnenrot fels|gras||german|Lanzenreiter, Gefolgsmann|Chnodomar|he=fluegel,ru=kette,wa=ringschwert,ma=ma1|norden|Ein König so groß, dass sein Pferd ächzt.
451|Katalaunische Felder|blut|huegel|heer jurte*2|zelt karren|trocken|asche|hunne|Reiter, Bogner|Attila|he=mongole,ru=6,wa=spatha,ma=ma1|mamluk|Die Geißel kommt aus dem Osten.
778|Roncesvalles|nebel|schneeberg berg|kiefer*3|fels*3 kiefer|stein|nebel|franken|Paladin, Bannerträger|Roland|he=krone,ru=herold,wa=ringschwert|kloster|Er bläst das Horn zu spät.
1386|Sempach|tag|schneeberg huegel|fachwerk heer|gestruepp banner:#a82c28|gras|pollen|eidgen|Spießer, Älpler|Arnold von Winkelried|he=eisenhut,ru=brigantine,wa=hellebarde|bajonett|Der Freiheit eine Gasse.
1415|Azincourt|regen|wald|heer palisade|fels banner karren|matsch|regen|hundertj|Bogenschütze, Waffenknecht|Jean de Boucicaut|he=klappvisier,ru=gotik,wa=stechschwert|fiore|Der Schlamm hält die Schwersten fest.
1429|Orleans|morgen|burg|bruecke fachwerk*3|banner:#2c4c8c fass|pflaster||hundertj|Armbruster, Sergeant|La Hire|he=barbuta,ru=0,wa=mordaxt,ma=ma2|liecht|Der Zorn hat einen Namen.
1525|Weinsberg|brand|huegel burg|hausbrand*2 fachwerk|heu zelt|erde|funken|bauer|Sensenmann, Tagelöhner|Florian Geyer|he=sturmhaube,ru=kastenbrust,wa=bidenhaender|glocke|Der schwarze Haufen zieht durchs Tal.
1632|Lützen|nebel|heer|muehle totbaum|kanone banner totbaum|matsch|nebel|lands|Pikenier, Doppelsöldner|Graf Pappenheim|he=zisch,ru=0,wa=degen|meyer|Hundert Narben und kein Ende.
1640|Paris|abend|altstadt:#6c6478|kathedrale fachwerk*3|laterne fass karren|pflaster|laub|musketier|Raufbold, Gardist|D’Artagnan|he=federhut,ru=kasack,wa=musketier,ma=ma2|capo|Einer für alle, alle gegen dich.
1687|Insel Sainte-Marguerite|gruft||verlies|fass gestell|platten||musketier|Wärter, Schließer|Der Gefangene ohne Namen|eis=0|capo|Niemand darf sein Gesicht sehen.
1703|Bastille, Paris|gruft||verlies|fass*2|platten||musketier|Kerkermeister, Büttel|Der andere Bruder|eis=1|paris|Er starb hier. Offiziell.
1805|Austerlitz|schnee|huegel|heer kirche|kanone birke*2|schnee|schnee|napoleon|Husar, Kürassier|Joachim Murat|he=tschako,ru=dolman,wa=husarensaebel,ma=ma1|husar|Die Sonne kommt durch den Nebel.
1890|Heidelberg|innen||bibliothek|fass thron:#3c2c2c kronleuchter|parkett||student|Fuchs, Sekundant|Der Senior|he=-,ru=justau,wa=schlaeger|mensur|Nicht zurückweichen. Das ist die einzige Regel.
1916|Verdun|brand|totbaum*5|graben|draht*2 totbaum|matsch|asche|graben|Meldegänger, Minenwerfer|Der Grabenräumer|he=stahlhelm,ru=sappen,wa=nagelkeule|graben|Zehn Monate für ein paar Hügel.
1917|Flandern|regen|totbaum*4|graben|trichter*2 panzer draht|matsch|regen|graben|Pionier, Stoßtrupp|Sergeant ohne Gesicht|he=gasmaske,ru=feldrock,wa=spaten,ma=ma10|bajonett|Unter dem Gas hört man nur den eigenen Atem.
1941|Vagsøy, Norwegen|brand|schneeberg meer|fabrik isba|fass*2 karren|schnee|asche|krieg|Wachposten, Funker|Jack Churchill|he=barett,ru=feldrock,wa=claymore|hochland|Wer ohne Schwert in den Krieg geht, ist falsch angezogen.
heute|Turnhalle, Donnerstag, 19 Uhr|halle||turnhalle|wandbank matten korb kasten|parkett||heute|Anfänger, Studentin|Dieter vom Schwertverein|he=fechtmaske,ru=hemajacke,wa=feder|liecht|Danach geht es noch in die Pizzeria.`},
{id:'japan',n:'Vom Kaiserhof zum Schwertverbot',e:'Asien',c:'#a82c38',wa:'tachi',k:`939|Kanto-Ebene|morgen|berg:#5c6c78 huegel|halleost kiefer*2|schilf*2 kiefer|gras|nebel|heian|Pferdeknecht, Bogner|Taira no Masakado|he=kabuto,ru=6,wa=tachi|bonguk|Er nennt sich den neuen Kaiser.
995|Berg Oe|vollmond|karst|totbaum bambus|torii laterne totbaum|stein|nebel|heian|Räuber, Trinker|Shuten-doji|he=horn,ru=8,wa=kanabo,c=#8c3028 #e0b050 #c84028|trunken|Ein Dämon, der zu viel Sake mag.
1180|Uji, die Brücke|abend|huegel wald|bruecke kirsche|kiefer nobori|kies|blueten|heian|Kriegermönch, Reiter|Tsutsui Jomyo|he=kapuze,ru=do,wa=naginata|miao|Ein Mönch hält die Brücke.
1184|Awazu|schnee|berg|kiefer*2 heer|nobori kiefer|schnee|schnee|heian|Gefolgsmann, Lanzenträger|Tomoe Gozen~w|he=-,ru=6,wa=tachi,ma=ma2|kendo|Eine gegen dreihundert.
1185|Dan-no-ura|sturm|meer|dschunke*2|fass banner:#a82c28|planken|regen|heian|Ruderer, Hofherr|Taira no Noritsune|he=kabuto,ru=do,wa=odachi|eskrima|Das Meer nimmt das Schwert des Kaisers.
1274|Bucht von Hakata|brand|meer|dschunke*3 brennend|palisade fahnenrot|strand|funken|yuan|Plänkler, Trommler|Liu Fuxiang|he=mongole,ru=nagelrock,wa=mongolensaebel|dao|Die Fremden werfen Donner.
1281|Takashima|sturm|meer|dschunke*3|wrack fass|strand|sturm|yuan|Schiffbrüchiger, Hundertschaft|Hong Dagu|he=zisch,ru=6,wa=dadao|mamluk|Der göttliche Wind räumt auf.
1336|Minato-Fluss|schwuel|huegel|fluss heer kiefer|nobori:#e8e0d0 schilf|gras|pollen|samurai|Ashigaru, Bergkrieger|Kusunoki Masashige|he=kabuto,ru=do,wa=tachi|itto|Er weiß, dass er verliert, und kommt trotzdem.
1467|Kyoto, Onin-Krieg|brand|pagode|brennend halleost|torii laterne|asche|asche|samurai|Brandstifter, Plünderer|Der Hauptmann der Hosokawa|he=mempo,ru=do,wa=nodachi|jodan|Elf Jahre, bis von der Stadt nichts bleibt.
1561|Kawanakajima|nebel|berg|heer schilf*2|nobori:#e8e0d0 kiefer|gras|nebel|samurai|Speerträger, Berittener|Uesugi Kenshin|he=kapuze,ru=do,wa=tachi,ma=ma6|jigen|Er reitet allein ins feindliche Zelt.
1582|Honno-ji, Kyoto|brand||halleost pagode|laterne*2|holz|funken|samurai|Verräter, Tempelwache|Oda Nobunaga|he=geweihkabuto,ru=nanban,wa=katana,ma=ma1|raqs|Fünfzig Jahre lebt der Mensch.
1600|Sekigahara|grau|berg huegel|heer|nobori*2 kanone|matsch|regen|samurai|Musketenschütze, Lanzer|Shima Sakon|he=hasenkabuto,ru=6,wa=yari,ma=ma8|bajonett|Ein Vormittag entscheidet für 250 Jahre.
1612|Insel Ganryu|morgen|meer insel|kiefer*2|auslegerboot kiefer|strand||edo|Schüler, Schiedsmann|Sasaki Kojiro|he=-,ru=do,wa=nodachi,c=#5a4a78 #e0c068 #c84860|iai|Der andere kommt absichtlich zu spät.
1638|Shimabara|abend|meer|burgjp heer|palisade kreuze|erde|asche|samurai|Belagerer, Steinwerfer|Miyamoto Musashi|he=-,ru=kutte,wa=katana,c=#3a3438 #a8803c #5a2c24|kage|Sechzig Duelle, keins verloren.
1703|Edo, eine Winternacht|vollmond||halleost kiefer|laterne torii|schnee|schnee|edo|Torwache, Ronin|Horibe Yasubei|he=hachigane,ru=kutte,wa=yari|kendo|47 Männer haben zwei Jahre gewartet.
1864|Ikedaya, Kyoto|innen||dojo|gestell laterne|tatami||bakuma|Verschwörer, Streife|Okita Soji|he=hachigane,ru=kutte,wa=gunto|tennen|Er hustet, dann sticht er dreimal.
1868|Aizu|brand|schneeberg|burgjp brennend|nobori fass|erde|asche|bakuma|Füsilier, Weißer Tiger|Nakano Takeko~w|he=-,ru=kutte,wa=naginata,c=#4a3c58 #e8d8c0 #a83848|miao|Die Frauen haben niemanden um Erlaubnis gefragt.
1876|Kumamoto, Schwertverbot|nacht|burgjp|halleost|laterne*2 torii|kies|regen|bakuma|Rekrut, Polizist|Otaguro Tomoo|he=-,ru=do,wa=odachi|jigen|Ab heute darf niemand mehr ein Schwert tragen.
1877|Shiroyama|blut|vulkan huegel|heer palisade|kirsche totbaum|gras|blueten|bakuma|Letzter Samurai, Artillerist|Saigo Takamori|he=-,ru=feldrock,wa=katana,ma=ma2|jigen|Fünfhundert gegen dreißigtausend.`},
{id:'vlad',n:'Der Sohn des Drachen',e:'Europa',c:'#7c1c20',wa:'falchion',k:`1442|Festung Egrigöz|staub|berg:#8c7458|burg|basar fass|stein|staub|osman|Wärter, Lehrer|Der Waffenmeister|he=boerk,ru=kette,wa=yatagan|mamluk|Zwei Jungen als Pfand für ihren Vater.
1444|Edirne, am Hof|innen||saal:#8c7c5c|thron:#1c5c4c saeule*2|teppich||osman|Page, Palastwache|Aga der Novizen|he=turban,ru=spiegelpanzer,wa=kilic,ma=ma11|dao|Hier lernt er alles, was er später gegen sie verwendet.
1448|Targoviste, zwei Monate Fürst|grau|berg|zwiebel fachwerk:#c8b898*2|karren fass|pflaster|regen|walach|Torwächter, Söldner|Hauptmann Radoslav|he=barbuta,ru=brigantine,wa=stern|enter|Der Thron ist noch warm.
1456|Targoviste, Rückkehr|abend|berg wald|heer kirche|banner:#7c1c20 totbaum|gras||walach|Gefolgsmann, Bogenschütze|Vladislav II.|he=krone,ru=0,wa=langschwert,ma=ma1|liecht|Ein Zweikampf um ein ganzes Land.
1457|Poenari|sturm|schneeberg berg|burg tanne*2|fels*2 karren|stein|regen|walach|Fronarbeiter, Aufseher|Bojar Albu|he=pelzmuetze,ru=kaftan,wa=bastard,ma=ma1|glocke|In Festtagskleidern bauen sie ihm eine Burg.
1460|Kronstadt|nacht|berg|kathedrale fachwerk*2|laterne grabsteine|pflaster|nebel|ungarn|Stadtknecht, Zöllner|Dan der Thronanwärter|he=hund,ru=brigantine,wa=langschwert|ochs|Er muss sein eigenes Grab schaufeln.
1462|Giurgiu an der Donau|schnee|eisberg wald|palisade wachturm|fluss banner:#a01c28|eis|schnee|osman|Grenzreiter, Brückenwache|Hamza Pascha|he=turban,ru=spiegelpanzer,wa=kilic,ma=ma2|mamluk|Auf Türkisch befiehlt er: Öffnet das Tor.
1462|Der Nachtangriff|brand|berg|zelt*5|zelt:#a83c34 fanal*2|gras|funken|osman|Leibwache, Fackelträger|Mahmud Pascha|he=kulah,ru=spiegelpanzer,wa=tabar|gatka|Er sucht nur ein Zelt und findet das falsche.
1462|Der Wald der Pfähle|blut|berg|pfaehle*4|pfaehle*2 totbaum|blut|asche|osman|Vorhut, Janitschar|Ali Bey Mihaloglu|he=deli,ru=kette,wa=kilic,ma=ma11|husar|Selbst der Sultan kehrt um.
1462|Arefu, am Fluss|vollmond|schneeberg|burg tanne*2|fluss fels tanne|stein|nebel|osman|Verfolger, Überläufer|Radu der Schöne|he=turban,ru=kaftan,wa=kilic,c=#c8c0b0 #f0d070 #2c6c7c|raqs|Der eigene Bruder.
1463|Visegrad, zwölf Jahre Haft|gruft||verlies|fass gestell|platten||ungarn|Kerkerknecht, Hellebardier|Jan Jiskra|he=armet,ru=gotik,wa=kolben|fiore|Ein gefälschter Brief genügt.
1476|Bukarest|schnee|wald|kirche hausbrand heer|banner:#7c1c20 karren|schnee|schnee|walach|Söldner, Bojarensohn|Basarab Laiota|he=zisch,ru=0,wa=falchion,ma=ma1|meyer|Zum dritten Mal Fürst.
1476|Sümpfe bei Snagov|nebel|wald|schilf*3 kirche|totbaum*2 schilf|matsch|nebel|osman|Meuchler, Janitschar|Mehmed der Eroberer|he=turban,ru=spiegelpanzer,wa=kilic,ma=ma1,c=#b8b0a0 #f0c850 #8c1c28|jodan|Sein Kopf soll nach Konstantinopel. Es sei denn, du gewinnst.`},
{id:'china',n:'Reiche der Mitte',e:'Asien',c:'#a83c1c',wa:'jian',k:`1046 v. Chr.|Muye|blut|huegel|heer zelt:#5c3c2c|fanal banner|trocken|staub|shang|Sklavensoldat, Wagenlenker|Di Xin von Shang|he=maskenhelm,ru=4,wa=axt|henker|Seine Sklaven drehen die Speere um.
227 v. Chr.|Xianyang, Audienzsaal|innen||saal:#4c3c3c|thron:#2c2c34 saeule*2|teppich||qin|Hofbeamter, Schwertträger|Der erste Kaiser|he=krone,ru=6,wa=qinjian|kloster|Das Schwert ist zu lang, um es schnell zu ziehen.
202 v. Chr.|Gaixia|vollmond|berg|heer zelt*2|fahnenrot fanal|gras|nebel|qin|Überläufer, Lanzer|Xiang Yu|he=tanghelm,ru=shanwen,wa=ji|jaguar|Von allen Seiten singen sie seine Heimatlieder.
199|Xiapi|regen|huegel|torcn|fluss fahnenrot|matsch|regen|han|Reiter, Torwache|Lü Bu|he=tanghelm,ru=shanwen,oa=drachenkopf,wa=ji,ma=ma9,c=#5c3c34 #f0b830 #8a1420|bonguk|Unter Menschen Lü Bu, unter Pferden Roter Hase.
208|Changban|staub|berg|heer bruecke|weide schilf|gras|staub|han|Schwertträger, Hauptmann|Zhao Yun|he=tanghelm,ru=shanwen,wa=speer,ma=ma2,c=#b0b4c0 #e8e0c0 #3c6a8a|gatka|Mit einem Kind im Arm durch ein ganzes Heer.
621|Shaolin-Kloster|morgen|karst|pagode halleost|kiefer laterne buddha|platten|nebel|shaolin|Novize, Stockmönch|Mönch Zhicao|he=-,ru=kutte,wa=moenchsspaten|trunken|Dreizehn Mönche retten einen Prinzen.
755|Chang’an|abend|pagode|torcn halleost|lampion*2 laterne|platten|blueten|tang|Palastwache, Goldgardist|An Lushan|he=tanghelm,ru=shanwen,wa=guandao,ma=ma1|glocke|Der dickste General des Reichs will mehr.
1140|Yancheng|grau|huegel|heer|fahnenrot kiefer|gras|staub|yuan|Panzerreiter, Fußvolk|Wanyan Wuzhu|he=mongole,ru=6,wa=pernach|mamluk|Eisenpferde, je drei zusammengekettet.
1279|Yamen|sturm|meer|dschunke*4|fass fahnenrot|planken|sturm|ming|Matrose, Bannermann|Zhang Shijie|he=kulah,ru=nagelrock,wa=miaodao|miao|Tausend Schiffe, mit Ketten verbunden.
1363|Poyang-See|brand|meer|dschunke*4|fass lampion|planken|funken|ming|Enterer, Feuerwerker|Chen Youliang|he=tanghelm,ru=shanwen,wa=dadao|enter|Die größte Schlacht, die je ein See gesehen hat.
1561|Küste von Taizhou|tag|meer|dschunke*2 palisade|bambus fahnenrot|strand||ming|Pirat, Säbelschüler|Qi Jiguang|he=kulah,ru=nagelrock,wa=miaodao,ma=ma9|miao|Er schreibt das Buch über das lange Schwert.
1644|Pass am Meer|staub|berg|mauercn torcn|heer fahnenrot|stein|staub|ming|Rebell, Grenzer|Li Zicheng|he=schlapphut,ru=nagelrock,wa=dadao|dao|Vierzig Tage Kaiser.
1853|Nanjing|brand|pagode|torcn brennend|kanone lampion|pflaster|funken|qing|Langhaariger, Trommler|Shi Dakai|he=kopftuch,ru=kaftan,wa=hakenschwert|gatka|Das Himmlische Reich des Großen Friedens führt Krieg.
1900|Peking|abend|altstadt:#7c6458|torcn|lampion*2 karren|pflaster|staub|qing|Boxer, Rote Laterne~w|Großes Schwert Wang Wu|he=-,ru=kutte,wa=dadao|dao|Sie glauben, Kugeln könnten ihnen nichts tun.
1933|Xifengkou, Große Mauer|vollmond|schneeberg|mauercn|graben fahnenrot|schnee|schnee|qing|Nachtkämpfer, Melder|Feldwebel der 29. Armee|he=stahlhelm,ru=feldrock,wa=dadao|meyer|Ihre Gewehre sind leer. Die Schwerter nicht.
heute|Himmelstempel-Park, 6 Uhr früh|morgen|stadt|weide*2 halleost|weide laterne|platten|blueten|heute|Rentner, Tai-Chi-Schüler|Großmutter Lin~w|he=-,ru=trainings,wa=jian|wudang|Achtzig Jahre alt und du triffst sie nicht.`},
{id:'korea',n:'Land der Morgenstille',e:'Asien',c:'#2c5a9a',wa:'hwando',k:`612|Salsu-Fluss|morgen|berg huegel|fluss heer|kiefer fahnenrot|kies||goryeo|Flusswächter, Bogner|Eulji Mundeok|he=hoernerreif,ru=6,wa=hwando|bonguk|Er schickt dem Feind vorher ein Gedicht.
660|Hwangsanbeol|abend|huegel|heer|fahnenrot*2|gras|laub|goryeo|Todesmutiger, Fahnenträger|Gyebaek|he=mongole,ru=brigantine,wa=ssangsu|jigen|Fünftausend, die nicht nach Hause wollen.
1231|Kuju|schnee|schneeberg|burg:#8c8478|kanone kiefer|schnee|schnee|yuan|Belagerer, Mineur|Saritai|he=mongole,ru=nagelrock,wa=mongolensaebel|mamluk|Dreißig Tage Sturm auf eine kleine Festung.
1592|Nakdong-Fluss|nebel|berg|schilf*3 kiefer|weide fahnenrot|matsch|nebel|goryeo|Freiwilliger, Mönch|Gwak Jae-u|he=schlapphut,ru=kaftan,wa=hwando,c=#a82c28 #e8c060 #c83028|husar|Der General im roten Mantel.
1597|Myeongnyang|sturm|meer|dschunke*3|fass lampion|planken|sturm|samurai|Enterer, Steuermann|Kurushima Michifusa|he=geweihkabuto,ru=do,wa=nodachi,ma=ma8|kage|Dreizehn Schiffe gegen hundertdreiunddreißig.
1790|Suwon, Kaserne|tag|huegel|torcn halleost|nobori weide|platten|blueten|goryeo|Gardist, Fechtschüler|Baek Dong-soo|he=mongole,ru=kaftan,wa=ssangsu|bonguk|Er zeichnet jede Haltung in ein Buch.
1871|Ganghwa|brand|meer|burg:#8c8478 brennend|kanone fahnenrot|stein|asche|goryeo|Tigerjäger, Kanonier|Eo Jae-yeon|he=mongole,ru=nagelrock,wa=hwando|itto|Als das Pulver aus ist, werfen sie Sand.
1899|Diamantberge|schnee|schneeberg karst|kiefer*3|kiefer fels|schnee|schnee|goryeo|Treiber, Fallensteller|Der Tigerjäger|he=pelzmuetze,ru=8,wa=ssangsu,ma=ma11,c=#8a5a2c #f0b040 #2a2430|bonguk|Der letzte Tiger ist er selbst.`},
{id:'steppe',n:'Reiter ohne Grenzen',e:'Asien',c:'#8c6c28',gott:1,wa:'saebel',k:`513 v. Chr.|Skythien|wueste|huegel|jurte*3|steinkreis karren|trocken|staub|skythe|Goldreiter, Bogner|Idanthyrsos|he=phrygisch,ru=4,wa=tabar|mamluk|Der Großkönig jagt ein Volk ohne Städte.
53 v. Chr.|Carrhae|wueste|duenen|heer|zelt fahnenrot|sand|staub|parther|Pferdebogner, Panzerreiter|Surena|he=kulah,ru=6,wa=sassanide|raqs|Der reichste Römer trifft den schönsten Parther.
441|An der Donau|abend|huegel|jurte*2 brennend|lagerfeuer zelt|gras|asche|hunne|Plünderer, Dolmetscher|Bleda|he=spangen,ru=6,wa=spatha|norden|Attilas Bruder lebt nicht mehr lange.
552|Altai|polar|schneeberg|jurte*3|steinkreis lagerfeuer|schnee|schnee|mongol|Schmied, Wolfsreiter|Bumin Kagan|he=wolf,ru=6,wa=saebel|jaguar|Aus Eisenschmieden wird ein Reich.
1206|Am Onon|morgen|huegel|jurte*4|banner:#e8e0d0 lagerfeuer|gras|pollen|mongol|Eidbruder, Zehnerführer|Jamukha|he=mongole,ru=nagelrock,wa=mongolensaebel|kosak|Einst Bruder des großen Khans.
1221|Am Indus|staub|berg|fluss heer|fels palme|sand|staub|parther|Leibgardist, Bogner|Dschalal ad-Din|he=kulah,ru=spiegelpanzer,wa=schamschir|gatka|Er springt mit dem Pferd in den Strom.
1241|Liegnitz|nebel|wald|heer kirche|totbaum banner|gras|nebel|orden|Bergknappe, Templer|Heinrich der Fromme|he=topf,ru=herold,wa=ordensschwert|templer|Rauch, der schreien kann.
1260|Ain Dschalut|wueste|berg:#b08c58|heer palme|zelt palme|trocken|staub|mongol|Vorreiter, Trommler|Kitbuqa|he=mongole,ru=nagelrock,wa=pernach,ma=ma1|mamluk|Hier bleiben sie zum ersten Mal stehen.
1402|Ankara|blut|berg|heer burg|zelt:#a83c34 fahnenrot|trocken|staub|mongol|Elefantenführer, Garde|Timur|he=kulah,ru=spiegelpanzer,wa=schamschir,ma=ma1|glocke|Er hinkt und hat noch nie verloren.
1670|Wolga|abend|huegel|fluss zwiebel|fass schilf|gras||kosak|Flusspirat, Bauer|Stenka Rasin|he=pelzmuetze,ru=kaftan,wa=szabla|enter|Eine Prinzessin wirft er über Bord.
1851|Kaukasus|sturm|schneeberg|burg:#7c7468 kiefer|fels*2|stein|regen|kaukas|Bergjäger, Reiter|Hadschi Murat|he=pelzmuetze,ru=kaftan,wa=schaschka|kosak|Er wechselt die Seiten, nie die Klinge.
1916|Letzter Ritt am Kuban|blut|huegel|heer birke*2|karren birke|gras|laub|kosak|Kundschafter, Ordonnanz|Der letzte Ataman|he=pelzmuetze,ru=kaftan,wa=schaschka,ma=ma2|kosak|Hinter ihm kommen schon die Motoren.`},
{id:'indien',n:'Tausend Klingen',e:'Asien',c:'#d87c1c',wa:'talwar',k:`326 v. Chr.|Am Hydaspes|regen|wald|fluss heer|palme schilf|matsch|regen|hindu|Elefantentreiber, Bogner|König Poros|he=krone,ru=spiegelpanzer,wa=khanda|glocke|Zwei Meter groß, auf dem größten Elefanten.
261 v. Chr.|Kalinga|blut|huegel|stupa heer|palme banner|blut|asche|hindu|Schwertträger, Tempelwache|General von Kalinga|he=turban,ru=kette,wa=khanda|jodan|Danach schwört der Sieger dem Krieg ab.
1192|Tarain|staub|huegel|heer burgin|palme fahnenrot|trocken|staub|hindu|Rajputenreiter, Speerträger|Prithviraj Chauhan|he=kulah,ru=spiegelpanzer,wa=khanda,ma=ma2|gatka|Angeblich trifft er mit verbundenen Augen.
1565|Vijayanagara|brand|berg|torindien*2 brennend|palme laterne|platten|funken|hindu|Palastwache, Reiter|Rama Raya|he=turban,ru=spiegelpanzer,wa=pata|henker|Achtzig Jahre und noch immer vorneweg.
1576|Haldighati|staub|berg:#a88c58|burgin fels|fels akazie fahnenrot|rot|staub|hindu|Bhil-Bogner, Rana-Garde|Maharana Pratap|he=kulah,ru=kette,wa=khanda|gurkha|Gelbe Erde wie Kurkuma.
1600|Kerala, Arena|schwuel|urwald|pfahlhaus palme*3|palme laterne|erde|pollen|kerala|Kalari-Schüler, Lehrmeister|Unniyarcha~w|he=-,ru=falkenkragen,wa=urumi|urumi|Vor ihr laufen ganze Banden davon.
1659|Pratapgad|nebel|berg|burgin zelt|zelt:#3c6c4c fels|stein|nebel|mogul|Leibwächter, Ringer|Afzal Khan|he=kulah,ru=nagelrock,wa=katar|raqs|Eine Umarmung mit Messer.
1670|Sinhagad|vollmond|berg|burgin|fels*2 fanal|stein||mogul|Bergkletterer, Wache|Tanaji Malusare|he=turban,ru=kette,wa=pata|kalari|Mit einer zahmen Echse die Felswand hinauf.
1799|Srirangapatna|brand|palme*4|burgin brennend|kanone palme|erde|asche|mogul|Raketenwerfer, Tigergardist|Tipu Sultan|he=turban,ru=kaftan,wa=talwar,c=#a88c48 #f0b838 #d88c28|dao|Lieber ein Tag als Tiger.
1815|Nepal, Deothal|schnee|schneeberg|stupa tanne*2|steinkreis tanne|stein|schnee|gurkha|Bergläufer, Träger|Bhakti Thapa|he=barett,ru=kaftan,wa=kukri|gurkha|Vierundsiebzig, ein Messer in jeder Hand.
1837|Jamrud|wueste|berg:#a08058|burgin|zelt kanone|stein|staub|sikh|Nihang, Lanzer|Hari Singh Nalwa|he=turban,ru=spiegelpanzer,wa=talwar,ma=ma2|gatka|Mütter drohen Kindern mit seinem Namen.
1858|Gwalior|blut|burgin|heer kuppel|palme banner:#c8942c|trocken|staub|sikh|Aufständischer, Husar|Rani Lakshmibai~w|he=turban,ru=kette,wa=talwar,c=#c8c0b0 #f0c850 #d85c28|gatka|Die Zügel zwischen den Zähnen, ein Säbel in jeder Hand.`},
{id:'persien',n:'Zwischen Euphrat und Persepolis',e:'Asien',c:'#2c4c8c',wa:'sica',k:`Um 2700 v. Chr.|Uruk|wueste|duenen|zikkurat palme*2|palme fanal|sand|staub|sumer|Ziegelträger, Stadtwache|Gilgamesch|he=krone,ru=leopard,wa=axt|jaguar|Zu zwei Dritteln Gott, zu einem Drittel stur.
Sagenzeit|Grenze zu Turan|abend|berg|zelt*3|fahnenrot fels|trocken|staub|perser|Held, Herold|Sohrab|he=phrygisch,ru=kette,wa=kolben|mamluk|Er sucht seinen Vater auf der falschen Seite.
645 v. Chr.|Ninive|wueste|zikkurat|ischtar|palme koloss|platten|staub|assur|Belagerer, Löwenjäger|Assurbanipal|he=assyrer,ru=6,wa=khopesh,ma=ma0|jodan|Er sammelt Bücher und Köpfe.
539 v. Chr.|Babylon|nacht||ischtar*2|fanal*2 palme|platten||assur|Torwache, Priester|Belsazar|he=krone,ru=linothorax,wa=khopesh|trunken|An der Wand erscheint eine Schrift.
401 v. Chr.|Kunaxa|wueste|duenen|heer palme|streitwagen fahnenrot palme|sand|staub|perser|Sichelwagen, Zehntausender|Kyros der Jüngere|he=-,ru=4,wa=kopis|kendo|Ich sehe ihn! Seine letzten Worte.
330 v. Chr.|Persische Pforte|schnee|schneeberg|persien|fels*3|stein|schnee|perser|Unsterblicher, Schleuderer|Ariobarzanes|he=turban,ru=4,wa=kopis|fiore|Ein ganzes Heer steckt in seiner Schlucht.
260|Edessa|staub|berg|heer persien|zelt:#6c2c5c fahnenrot|trocken|staub|sassani|Panzerreiter, Bogner|Schapur|he=krone,ru=6,wa=sassanide,ma=ma0|raqs|Ein Kaiser als Trittbrett.
589|Herat|sturm|berg|heer|fels fahnenrot|gras|staub|sassani|Grenzreiter, Unsterblicher|Bahram Tschobin|he=kulah,ru=6,wa=sassanide|kosak|Der General hätte selbst gern den Thron.
837|Burg Babak|nebel|berg wald|burg:#8c7458|fels*2 tanne|stein|nebel|perser|Rotgekleideter, Bergbauer|Babak|he=turban,ru=kette,wa=saebel,c=#8c8c90 #d8b048 #c82828|silat|Er schminkt sich mit seinem Blut.
1092|Alamut|vollmond|schneeberg|burg:#7c6c58|fels fanal|stein|nebel|safawi|Wächter, Bote|Der Fidai|he=tagelmust,ru=kaftan,wa=khandschar|kage|Er wartet jahrelang auf einen einzigen Stich.
1514|Tschaldiran|staub|huegel|heer|kanone*2 fahnenrot|trocken|staub|safawi|Kizilbasch, Lanzenreiter|Schah Ismail|he=kulah,ru=spiegelpanzer,wa=schamschir|dao|Er dichtet auch.
1747|Lager bei Quchan|nacht|berg|zelt*4|zelt:#a83c34 fanal|sand||safawi|Leibgarde, Verschwörer|Nader Schah|he=kulah,ru=spiegelpanzer,wa=tabar,ma=ma1,c=#a8a090 #f0c850 #2c3c7c|mamluk|Auf seinem Pfauenthron schläft er schlecht.`},
{id:'nil',n:'Der lange Fluss',e:'Afrika',c:'#c89838',gott:2,wa:'khopesh',k:`Um 3100 v. Chr.|Hierakonpolis|morgen|duenen|fluss palme*3|schilf obelisk|sand||agypt|Fischer, Standartenträger|Narmer|he=nemes,ru=falkenkragen,wa=kolben|jodan|Zwei Länder, eine Krone.
1550 v. Chr.|Avaris|brand|palme*4|tempelnil brennend|fanal palme|erde|asche|agypt|Bogner, Streitaxtträger|Chamudi|he=horn,ru=linothorax,wa=khopesh|jaguar|Der letzte der fremden Könige.
1457 v. Chr.|Megiddo|tag|berg:#a89060|heer zelt|akazie fahnenrot|trocken|staub|agypt|Kundschafter, Wagenkämpfer|Thutmosis III.|he=khepresh,ru=4,wa=khopesh|gladius|Er nimmt den schmalen Weg, weil es niemand glaubt.
1274 v. Chr.|Kadesch|staub|huegel|heer|zelt*2 streitwagen|trocken|staub|agypt|Wagenlenker, Garde|Ramses II.|he=khepresh,ru=falkenkragen,wa=khopesh,c=#c89840 #f0c850 #2c5c9c|bonguk|Beide Seiten feiern den Sieg.
1177 v. Chr.|Nildelta|abend|meer|galeere*2|schilf*2 galeere|matsch||seevolk|Ruderer, Hörnerhelm|Der Schardana-Häuptling|he=horn,ru=linothorax,wa=naue|norden|Kein Land hielt ihnen stand.
690 v. Chr.|Napata|wueste|tafel:#a87048|pyrnubien*2|palme koloss|sand|staub|kusch|Bogner, Löwenträger|Taharqa|he=hoernerreif,ru=leopard,wa=khopesh,ma=ma11|zulu|Schwarzer Pharao über beide Länder.
30 v. Chr.|Alexandria|abend|meer|tempelgr obelisk|galeere palme|marmor||rom|Legionär, Prätorianer|Marcus Antonius|he=-,ru=muskel,wa=gladius,ma=ma2|gladius|Er hat einen Brief bekommen. Der war gelogen.
24 v. Chr.|Meroe|blut|duenen|pyrnubien*3|akazie fanal|sand|staub|kusch|Elefantenführer, Speerträgerin~w|Amanirenas~w|he=hoernerreif,ru=falkenkragen,wa=speer,c=#b08c40 #f0c850 #c83c28|zulu|Einäugig. Unter ihrer Schwelle liegt der Kopf des Augustus.
1250|Al-Mansura|vollmond||moschee basar|fass fanal|pflaster||mamluk|Straßenkämpfer, Bahri-Reiter|Baibars|he=kulah,ru=spiegelpanzer,wa=kilic|mamluk|Er lässt sie hinein und schließt das Tor.
1517|Kairo|brand|moschee|basar moschee|kanone fass|pflaster|asche|mamluk|Beduine, Emirsgarde|Tuman Bey|he=turban,ru=spiegelpanzer,wa=tabar|raqs|Der letzte Sultan der Mamluken.
1798|Pyramiden|wueste|pyramide*2|heer pyramide|palme zelt|sand|staub|mamluk|Reiter, Diener|Murad Bey|he=turban,ru=kaftan,wa=kilic,ma=ma2|dao|Vierzig Jahrhunderte schauen auf euch herab.
1884|El Teb, am Roten Meer|staub|berg:#8c6448|heer akazie|fels akazie|trocken|staub|hadendo|Fuzzy, Speerwerfer|Osman Digna|he=-,ru=boubou,wa=takoba|raqs|Er durchbricht das britische Karree.`},
{id:'afrika',n:'Königreiche unter der Sonne',e:'Afrika',c:'#c84c28',gott:4,wa:'iklwa',k:`330|Aksum|tag|berg|stelen*2|akazie fels|stein||aksum|Händler, Lanzenträger|König Ezana|he=krone,ru=boubou,wa=speer,ma=ma11|gladius|Er stellt Türme aus einem einzigen Stein auf.
1235|Kirina|staub|huegel|baobab*2 rundhuette*2|baobab fanal|trocken|staub|mali|Schmiedekrieger, Bogner|Sumanguru|he=schaedel,ru=nagelrock,wa=takoba,c=#5c5458 #d8a848 #2c2430|savanne|Der Zauberkönig fürchtet nur den Sporn eines Hahns.
1450|Groß-Simbabwe|abend|huegel|simbabwe|baobab simbabwe|erde||simba|Goldwäscher, Hirte|Nyatsimba Mutota|he=leopardkappe,ru=leopard,wa=wurfeisen,ma=ma11|savanne|Mauern ohne einen Tropfen Mörtel.
1468|Timbuktu|wueste|duenen|lehm*2|palme lehm|sand|staub|mali|Bücherwache, Reiter|Sonni Ali|he=turban,ru=kette,wa=takoba|raqs|Nie besiegt. Bis er ertrinkt.
1550|Stadt Benin|schwuel|urwald|palastbenin|palme statue tiki|rot|pollen|benin|Bronzegießer, Königinnenwache|Oba Ehengbuda|he=korallen,ru=bronzebenin,wa=ida,c=#c08838 #f0b850 #c83c28|jodan|Hinter ihm hängen tausend Bronzeplatten.
1580|Zazzau|tag|huegel|lehm rundhuette*2|baobab lehm|erde|staub|mali|Reiterin~w, Schildträger|Königin Amina~w|he=kulah,ru=kette,wa=takoba,ma=ma2|gurkha|Jedes Jahr ein Krieg, vierunddreißig Jahre lang.
1591|Tondibi|staub|duenen|heer|akazie kanone|sand|staub|mamluk|Büchsenschütze, Überläufer|Judar Pascha|he=turban,ru=spiegelpanzer,wa=kilic|enter|Er treibt tausend Rinder vor sich her.
1647|Matamba|schwuel|urwald|kral palme*2|tiki palme|erde|pollen|kongo|Imbangala, Bogenschützin~w|Königin Nzinga~w|he=leopardkappe,ru=leopard,wa=axt,ma=ma11|savanne|Ihr Stuhl war ein Mensch.
1700|Oyo|abend|huegel|palastbenin baobab|baobab banner|erde|staub|benin|Eso-Reiter, Trommler|Der Kakanfo|he=korallen,ru=leopard,wa=ida|jaguar|Verliert er, darf er nie wieder heim.
1851|Abeokuta|regen|fels|lehm palme*2|palme palisade|matsch|regen|dahome|Agojie~w, Elefantenjägerin~w|Seh-Dong-Hong-Beh~w|he=hoernerreif,ru=5,wa=machete|enter|Sechstausend Frauen klettern über Dornen.
1879|Isandlwana|blut|tafel|heer kral|zelt*2 akazie|gras|staub|zulu|Büffelhorn, Jungkrieger|Ntshingwayo|he=straussen,ru=leopard,wa=iklwa|zulu|Die Sonne wird schwarz, mitten in der Schlacht.
1880|Hoggar-Gebirge|wueste|vulkan duenen|jurte:#a84c38 dromedar akazie|fels zelt:#2c3c6c|sand|staub|hadendo|Karawanenräuber, Salzhändler|Der verschleierte Amenokal|he=tagelmust,ru=boubou,wa=takoba,c=#8c7c60 #c8a050 #24407c|raqs|Blau von Kopf bis Fuß.
1890|Azande-Land|schwuel|urwald|rundhuette*2 palme|tiki palme|erde|pollen|kongo|Wurfeisenträger, Jäger|Gbudwe|he=straussen,ru=5,wa=wurfeisen|savanne|Eine Waffe mit vier Klingen, alle für dich.
1896|Adua|morgen|berg:#8c7458|felskirche heer|akazie fahnenrot|rot|staub|aksum|Schwertträger, Trommler|Ras Alula|he=loewe,ru=boubou,wa=shotel,ma=ma11|jaguar|Ein Land, das sich nicht nehmen lässt.
1900|Kumasi|abend|urwald|palastbenin palisade|palme fass|rot|asche|dahome|Goldschmied, Kriegerin~w|Yaa Asantewaa~w|he=korallen,ru=boubou,wa=machete,c=#b88838 #f8c850 #c87c20|jodan|Wenn ihr Männer nicht geht, gehen wir.`},
{id:'norden',n:'Lied der Langschiffe',e:'Europa',c:'#4c6c8c',wa:'ulfberht',k:`520|Heorot|nacht|wald|langhaus|runenstein fanal|gras|nebel|norden|Hallenwache, Skalde|Beowulf|he=maskenhelm,ru=kette,wa=ringschwert,ma=ma1|norden|Dem Monster reißt er den Arm ab. Dir vielleicht auch.
793|Lindisfarne|sturm|meer|kirche drachenboot|kreuze grabsteine|gras|regen|norden|Ruderer, Plünderer|Der Erste aus dem Nebel|he=wiking,ru=8,wa=baertig|jaguar|An diesem Tag beginnt eine neue Zeit.
845|Paris|abend|altstadt:#6c6468|fluss drachenboot*2|palisade hausbrand|matsch|asche|norden|Enterer, Fackelträger|Ragnar Lodbrok|he=spangen,ru=8,wa=ulfberht,ma=ma1|meyer|Zottelhosen und siebentausend Pfund Silber.
878|Edington|nebel|huegel|heer|banner:#c8942c eiche|gras|nebel|norden|Huskarl, Axtträger|Guthrum|he=nasal,ru=kette,wa=daene|glocke|Hinterher lässt er sich taufen.
937|Brunanburh|grau|huegel|heer wald|runenstein banner|matsch|regen|sachsen|Fyrd-Bauer, Königswache|Egil Skallagrimsson|he=-,ru=8,wa=ulfberht,ma=ma1|jaguar|Er beißt dir die Kehle durch und dichtet darüber.
1000|Svolder|blut|meer|drachenboot*3|fass banner|planken||norden|Bugmann, Bogner|Olaf Tryggvason|he=fluegel,ru=kette,wa=speer,ma=ma0|eskrima|Von der Langen Schlange springt er ins Meer.
1010|Vinland|morgen|wald meer|langhaus birke*2|drachenboot birke|laub|laub|cahokia|Fremder, Kanufahrer|Freydis Eiriksdottir~w|he=-,ru=kette,wa=ulfberht,c=#8898a8 #c8d4e0 #7c3428|norden|Hochschwanger jagt sie ein ganzes Dorf davon.
1014|Clontarf|sturm|meer|heer drachenboot|runenstein banner|strand|regen|norden|Söldner, Inselkrieger|Brodir von Man|he=wiking,ru=kette,wa=daene|glocke|So lange Haare, dass er sie in den Gürtel steckt.
1030|Stiklestad|grau|berg|heer kirche|birke fels|gras||norden|Bauernkrieger, Hofmann|Thorir Hund|he=wolf,ru=8,wa=speer|bajonett|Sein Rentierfell hält jede Klinge auf.
1038|Miklagard|abend|meer|kirche:#c8a888 aquaedukt|saeule fanal|marmor||byzanz|Palastgarde, Eunuch|Der Akoluth der Waräger|he=spangen,ru=6,wa=daene,ma=ma0|henker|Die Axt des Kaisers.
1066|Stamford Bridge|tag|huegel|bruecke fluss|weide schilf|gras|pollen|sachsen|Housecarl, Bogenschütze|Harald Hardrade|he=fluegel,ru=kette,wa=ulfberht,ma=ma1,c=#8898a8 #e0c860 #2c4c8c|meyer|Sieben Fuß englische Erde, oder etwas mehr.`},
{id:'nebel',n:'Nebelinsel',e:'Europa',c:'#3c6c4c',wa:'ritterschwert',k:`60|Britannien|brand|huegel|steinkreis hausbrand|eiche banner|gras|asche|gallier|Wagenlenker, Druide|Boudicca~w|he=-,ru=kette,wa=latene,c=#8a8c94 #e0b050 #a83a24|hochland|Drei Städte brennen.
500|Mons Badonicus|nebel|huegel|steinkreis heer|eiche runenstein|gras|nebel|sachsen|Schildmaid~w, Reiter|Artus|he=krone,ru=kette,wa=ulfberht,ma=ma0|templer|Vielleicht gab es ihn nie. Tut trotzdem weh.
1066|Hastings|abend|meer huegel|heer palisade|banner eiche|gras||sachsen|Normannenreiter, Huskarl|Harold Godwinson|he=nasal,ru=kette,wa=daene|glocke|Pass auf die Pfeile auf.
1297|Stirling|regen|berg|bruecke burg|banner:#2c4c8c weide|matsch|regen|sachsen|Hochländer, Lanzer|William Wallace|he=-,ru=8,wa=claymore|meyer|Das Schwert ist länger als mancher Mann.
1403|Shrewsbury|grau|huegel|heer|zelt banner|trocken||hundertj|Langbogner, Ritter|Heißsporn Percy|he=klappvisier,ru=gotik,wa=mordaxt|kendo|Er macht das Visier auf. Fehler.
1485|Bosworth|abend|huegel wald|heer|dornen banner:#a82c28|matsch||hundertj|Königsritter, Überläufer|Richard III.|he=krone,ru=gotik,wa=bastard,ma=ma0|ochs|Ein Königreich für ein Pferd.
1599|London|morgen|altstadt:#7c6c60|fachwerk*3|fass karren laterne|pflaster||musketier|Lehrling, Raufbold|George Silver|he=-,ru=koller,wa=korbschwert,c=#84888c #c8a050 #2c5a34|hochland|Er hasst Italiener und lange Rapiere.
1719|London, Amphitheater|innen||tribuene|fass saeule|holz||rotrock|Preiskämpfer, Boxer|James Figg|he=-,ru=5,wa=korbschwert|mensur|270 Kämpfe, einmal verloren. Da war er krank.
1746|Culloden|regen|huegel|heer|grabsteine fels|matsch|sturm|rotrock|Rotrock, Grenadier|Gillies MacGillivray|he=barett,ru=koller,wa=korbschwert,ro=kilt|hochland|Der letzte Angriff der Clans.
1815|Waterloo|staub|huegel|heer muehle|kanone heu|matsch|asche|napoleon|Kürassier, Grenadier|Der Eiserne Korporal|he=pickelhaube,ru=0,wa=pallasch|bajonett|Der Regen hat den Kaiser aufgehalten.
1888|London, Whitechapel|nebel|altstadt:#4c4c58|fachwerk:#7c6c64*3|laterne*2 fass|pflaster|nebel|student|Kutscher, Konstabler|Der Baron ohne Schatten|he=zylinder,ru=justau,wa=stockdegen,ma=ma2|capo|Er grüßt höflich, bevor er zieht.`},
{id:'antike',n:'Marmor und Bronze',e:'Europa',c:'#b8843c',wa:'xiphos',k:`1300 v. Chr.|Mykene|abend|berg:#a88c60|burg:#b89c70|zypresse saeule|stein||bronze|Palastwache, Wagenlenker|Der Wanax|he=eberzahn,ru=panoplie,wa=naue|jodan|Am Tor sitzen zwei Löwinnen.
1250 v. Chr.|Troja|blut|meer|burg:#c0a478 heer|galeere fanal|strand|staub|bronze|Trojaner, Myrmidone|Achilleus|he=chalkidisch,ru=muskel,wa=naue,ma=ma0,c=#c89848 #f8e090 #1c3c5a|zulu|Ziel auf die Ferse.
490 v. Chr.|Marathon|tag|meer berg|heer|zypresse galeere|strand||perser|Seesoldat, Bogner|Datis|he=turban,ru=4,wa=kopis|raqs|Zweiundvierzig Kilometer bis zur guten Nachricht.
480 v. Chr.|Thermopylen|staub|meer berg|heer|klippe fels|stein|staub|hellas|Spartaner, Thespier|Leonidas|he=korinth,ru=muskel,wa=xiphos,ma=ma0,c=#b8843c #e0c070 #9a1c1c|gladius|Komm und hol sie dir.
331 v. Chr.|Gaugamela|staub|huegel|heer|fahnenrot fels|trocken|staub|hellas|Phalangit, Gefährte|Alexander|he=loewe,ru=linothorax,wa=kopis,ma=ma2|bonguk|Mit zwanzig König, mit dreißig fertig.
279 v. Chr.|Asculum|morgen|berg|heer zypresse|zelt banner|gras||hellas|Elefantenreiter, Lanzer|Pyrrhos|he=horn,ru=muskel,wa=xiphos|meyer|Noch so ein Sieg, und er ist verloren.
216 v. Chr.|Cannae|staub|huegel|heer|fahnenrot olive|trocken|staub|karthago|Numider, Iberer|Hannibal|he=phrygisch,ru=muskel,wa=falcata,ma=ma0,c=#9a7a48 #e8c050 #5a1840|jaguar|Er lässt sie kommen, dann macht er zu.
73 v. Chr.|Vesuv|brand|vulkan|zypresse*3|fels lagerfeuer|asche|asche|arena|Entlaufener, Hirte|Spartacus|he=murmillo,ru=5,wa=sica,c=#8c8478 #c89840 #7a2018|gladius|Seile aus wilden Reben, den Berg hinunter.
52 v. Chr.|Alesia|grau|huegel|palisade wachturm*2|karren banner|matsch|regen|gallier|Reiter, Belagerter|Vercingetorix|he=fluegel,ru=kette,wa=latene,ma=ma1|hochland|Eine Mauer um die Stadt, noch eine um die Mauer.
106|Sarmizegetusa|sturm|schneeberg wald|steinkreis palisade|totbaum fanal|stein|regen|daker|Mützenträger, Sichelmann|Decebalus|he=phrygisch,ru=4,wa=falx|jaguar|Seinetwegen bekommen Helme ein Kreuz aus Eisen.
192|Kolosseum|tag||tribuene kolosseum:#c8b08c|saeule fanal|sand|staub|arena|Netzkämpfer, Tierhetzer|Kaiser Commodus|he=loewe,ru=muskel,wa=gladius,ma=ma11,c=#c89c50 #f8d060 #8c1c5c|gladius|Er hält sich für Herkules. Widersprich nicht.
410|Rom|brand|kolosseum|tempelgr aquaedukt|saeule ruine|marmor|funken|goten|Plünderer, Torwächter|Alarich|he=maskenhelm,ru=kette,wa=ringschwert,ma=ma1|liecht|Die ewige Stadt hat drei Tage geöffnet.
1453|Konstantinopel, Theodosianische Mauer|brand|moschee|burg:#a89078|kanone banner:#6c1c5c|stein|funken|osman|Kanonier, Sturmläufer|Ulubatli Hasan|he=deli,ru=kette,wa=kilic,ma=ma11|dao|Er trägt die Fahne als Erster hinauf.
1453|Konstantinopel, der letzte Morgen|morgen|kuppel|kirche:#c8a888 brennend|saeule ruine|marmor|asche|byzanz|Söldner, Mönch|Konstantin XI.|he=-,ru=6,wa=spatha,ma=ma0,c=#c8b078 #f8d860 #6c1c5c|templer|Er wirft den Purpur ab und geht hinein.`},
{id:'iber',n:'Klingen von Iberien',e:'Europa',c:'#a83c1c',gott:6,wa:'kurz',k:`139 v. Chr.|Lusitanien|tag|berg:#8c7c58|langhaus eiche*2|fels eiche|trocken||karthago|Hirte, Schleuderer|Viriathus|he=montefortino,ru=linothorax,wa=falcata|jaguar|Rom muss Mörder kaufen, um ihn loszuwerden.
133 v. Chr.|Numantia|brand|huegel|palisade hausbrand|totbaum fanal|asche|asche|karthago|Verhungernder, Wachposten|Rhetogenes|he=chalkidisch,ru=kette,wa=falcata|enter|Lieber Asche als Sklaven.
711|Guadalete|staub|huegel|heer fluss|palme fahnenrot|trocken|staub|goten|Gote, Leibwächter|König Roderich|he=krone,ru=kette,wa=ringschwert,ma=ma0|kloster|Von ihm findet man nur einen Schuh.
1094|Valencia|abend|meer|burg:#c8a878 palme|zelt palme|sand||franken|Ritter, Pfadfinder|El Cid|he=nasal,ru=kette,wa=ritterschwert,ma=ma0,c=#a09c90 #e0b848 #7a1c1c|templer|Reitet angeblich noch als Toter.
1212|Las Navas de Tolosa|wueste|berg|heer|zelt:#a83c34 karren fahnenrot|trocken|staub|orden|Kreuzritter, Knappe|Sancho der Starke|he=topf,ru=herold,wa=mordaxt|henker|Zwei Meter zwanzig. Man hat nachgemessen.
1492|Granada, Alhambra|abend|schneeberg|moschee:#c86c4c zypresse|saeule*2 brunnen|marmor|blueten|mamluk|Sarazene, Torwache|Der letzte Ritter der Alhambra|he=turban,ru=spiegelpanzer,wa=saebel,c=#a8a098 #e8c860 #1c5c4c|raqs|Der letzte Seufzer gehört dem Sultan.
1582|Sevilla|innen||salon:#6c4430|bueste*2 kronleuchter|marmor||musketier|Schüler, Notar|Jeronimo de Carranza|he=barett,ru=frack,wa=rapier,c=#4c4c54 #e8d088 #1c1c24|destreza|Er berechnet dich.
1605|La Mancha|tag|huegel|muehle*3|heu muehle|trocken||bauer|Schafhirte, Barbier|Don Quijote|he=morion,ru=kastenbrust,wa=speer,c=#8c8878 #b09050 #5a4030|narr|Er hält dich für einen Riesen.
1608|Madrid, bei Nacht|nacht|altstadt:#4c4458|fachwerk:#c8a884*2 kirche|laterne*2 fass|pflaster||musketier|Nachtwächter, Student|Francisco de Quevedo|he=federhut,ru=justau,wa=rapier,ma=ma2,c=#5c5c68 #d8d0b8 #24242c|destreza|Dichter. Kurzsichtig. Lebensgefährlich.
1811|Sierra, Guerilla|staub|berg|eiche*2 kirche|fels*2 karren|stein|staub|napoleon|Dragoner, Kurier|El Empecinado|he=kopftuch,ru=koller,wa=saebel|enter|Der Dickkopf aus Castrillo.`},
{id:'rus',n:'Schnee und Zwiebeltürme',e:'Europa',c:'#5c8c9c',wa:'saebel',k:`971|Dorostolon|sturm|wald|fluss palisade|banner:#1c4a50 schilf|matsch|regen|rus|Warjag, Ruderer|Swjatoslaw|he=-,ru=kette,wa=ulfberht,c=#a0a4a8 #e0c060 #e8e4d8|norden|Kahl, ein Ohrring, eine einzige Locke.
1242|Peipussee|schnee|wald|heer|eisberg banner:#e8e4d8|eis|schnee|orden|Kreuzritter, Knecht|Andreas von Felben|he=topf,ru=herold,wa=ordensschwert,ma=ma0|templer|Das Eis hält. Noch.
1380|Kulikowo|morgen|huegel|heer|banner:#a82c28 birke|gras|nebel|mongol|Steppenreiter, Tatar|Tschelubej|he=mongole,ru=6,wa=pernach|mamluk|Vor jeder großen Schlacht kämpfen zwei allein.
1410|Tannenberg|abend|wald|heer kirche|banner:#e8e4d8*2|gras||orden|Halbbruder, Gast aus Burgund|Ulrich von Jungingen|he=klappvisier,ru=gotik,wa=bastard,ma=ma0,c=#a0a0a8 #2c2c30 #e0dcd0|ochs|Er schickt dem Feind zwei Schwerter. Geschenkt.
1552|Kasan|brand|zwiebel|burg:#c8b898 hausbrand|kanone fass|matsch|asche|mongol|Tatarenreiter, Sappeur|Fürst Japantscha|he=kulah,ru=spiegelpanzer,wa=saebel|kosak|Jeden Tag ein Ausfall aus dem Wald.
1610|Kluschino|morgen|wald|heer isba|birke*2 karren|gras|nebel|husaria|Flügelhusar, Lanzenträger|Hetman Zolkiewski|he=zisch,ru=husarpl,wa=szabla,ma=ma7|husar|Man hört die Flügel, bevor man sie sieht.
1612|Moskau|schnee|zwiebel|zwiebel burg:#a84c3c|kanone laterne|schnee|schnee|rus|Bürgerwehr, Strelitze|Dmitri Poscharski|he=zisch,ru=spiegelpanzer,wa=saebel|liecht|Ein Metzger und ein Fürst retten das Land.
1651|Berestetschko|regen|huegel|heer palisade|karren schilf|matsch|regen|kosak|Saporoger, Pikenier|Iwan Bohun|he=pelzmuetze,ru=kaftan,wa=szabla|kosak|Dreihundert halten den Damm.
1683|Kahlenberg bei Wien|abend|altstadt:#7c7468|zelt*4 heer|zelt:#3c6c4c banner|gras|staub|husaria|Vorreiter, Dragoner|Jan Sobieski|he=zisch,ru=husarpl,wa=pallasch,ma=ma7,c=#b0b0b8 #f0c850 #a82430|bonguk|Der größte Reiterangriff der Geschichte.
1709|Poltawa|staub|huegel|heer|kanone kirche|trocken|asche|rotrock|Karoliner, Trabant|Karl XII.|he=dreispitz,ru=justau,wa=pallasch,c=#8c8c94 #e8c050 #2c4c8c|bajonett|Mit durchschossenem Fuß auf der Trage.
1774|Kasan, Aufstand|brand|wald|isba*2 hausbrand|karren fanal|matsch|funken|kosak|Leibeigener, Baschkire|Jemeljan Pugatschow|he=pelzmuetze,ru=kaftan,wa=schaschka|meyer|Er sagt, er sei der tote Zar.
1812|Moskau brennt|brand|zwiebel|zwiebel hausbrand*2|kanone laterne|schnee|funken|kosak|Partisan, Dragoner|Ataman Platow|he=pelzmuetze,ru=dolman,wa=schaschka,ma=ma2|kosak|General Winter und seine Reiter.`},
{id:'sonne',n:'Unter der gefiederten Schlange',e:'Südamerika',c:'#1c7c5c',gott:3,wa:'macua',k:`900 v. Chr.|La Venta|schwuel|urwald|erdhuegel palme*2|steinkopf palme|erde|pollen|olmek|Gummisammler, Priester|Der Herr der Steinköpfe|he=jaguar,ru=leopard,wa=sternkeule|jaguar|Niemand weiß, wie sie die Köpfe bewegten.
300|Huaca de la Luna|wueste|berg:#a87850|stufen:#c08858|kaktus fanal|sand|staub|anden|Läufer, Opferdiener|Der Herr von Sipan|he=halbmond,ru=unku,wa=sternkeule,c=#c89838 #f8d050 #a83c28|anden|Gold vom Scheitel bis zur Sohle.
378|Tikal|schwuel|urwald|stufen*2 urwald|palme tiki|erde|pollen|maya|Ballspieler, Schreiber|Siyaj K’ak’|he=quetzal,ru=ichcahuipilli,wa=tepoztopilli|jodan|Feuer ist geboren. So heißt er wirklich.
738|Quirigua|regen|urwald|stelen:#a08c70 stufen|palme farnbaum|matsch|regen|maya|Fallensteller, Trompeter|K’ak’ Tiliw|he=jaguar,ru=federhemd,wa=macua,ma=ma3|jaguar|Er köpft seinen eigenen Oberherrn.
987|Tula|abend|berg|stufen|steinkopf kaktus|trocken|staub|azteke|Federträger, Wächter|Topiltzin|he=quetzal,ru=federhemd,wa=macua,c=#50a080 #e0c050 #e8e0c8|raqs|Er verspricht wiederzukommen.
1438|Cusco|morgen|schneeberg|terrassen|sonnentor fels|gras||anden|Chanka, Schleuderer|Astu Huaraca|he=halbmond,ru=ichcahuipilli,wa=sternkeule|anden|Selbst die Steine stehen auf und kämpfen.
1470|Chan Chan|staub|meer|lehm:#c89c64*2|pueblo kaktus|sand|staub|anden|Fischer, Palastläufer|Minchancaman|he=halbmond,ru=unku,wa=axt,c=#d0a848 #f0d060 #7c3c6c|dao|Die größte Stadt aus Lehm.
1500|Tlaxcala, der Opferstein|blut|vulkan|stufen|fanal*2 kaktus|stein|asche|azteke|Adlerkrieger, Jaguarkrieger|Tlahuicole|he=-,ru=ichcahuipilli,wa=macua,c=#6c5c3c #e8e0d0 #c83c28|jaguar|Angebunden, Waffe ohne Klingen, acht Tote.
1520|Tenochtitlan|vollmond|vulkan meer|stufen*2|fanal auslegerboot|stein|regen|azteke|Kanukrieger, Pfeilregen|Cuitlahuac|he=adler,ru=federhemd,wa=macua,ma=ma3|jaguar|Die traurige Nacht.
1536|Sacsayhuaman|brand|schneeberg|burg:#8c8878|kaktus fels*2|stein|asche|anden|Sturmtrupp, Steinroller|Cahuide|he=halbmond,ru=0,wa=sternkeule,ma=ma2|henker|Ein Hüne auf dem letzten Turm.
1542|Amazonas|schwuel|urwald|pfahlhaus urwald|farnbaum auslegerboot|matsch|pollen|amazonas|Bogenschützin~w, Flussläuferin~w|Conori~w|he=federkrone,ru=zahnkragen,wa=speer|zulu|Wegen ihr heißt der Fluss so.
1557|Mataquito|regen|schneeberg|farnbaum heer|farnbaum fels|gras|regen|mapuche|Keulenträger, Reiter|Lautaro|he=-,ru=unku,wa=speer,ma=ma2|bajonett|Er war einmal ihr Stallbursche.
1694|Palmares|abend|berg urwald|palisade rundhuette|palme*2 fanal|erde||palmares|Wächterin~w, Späher|Zumbi|he=-,ru=5,wa=machete,c=#6c6458 #d8a848 #f0e8d0|ginga|Eine freie Stadt im Wald.
1824|Junin|sturm|schneeberg|heer|fels fahnenrot|gras||napoleon|Lancero, Husar|Oberst Necochea|he=tschako,ru=dolman,wa=saebel|husar|Kein einziger Schuss fällt. Nur Säbel.
1872|Pampa|abend|huegel|schilf*3 eiche|lagerfeuer karren|gras|pollen|gaucho|Viehtreiber, Wirt|Martin Fierro|he=schlapphut,ru=unku,wa=bowie,c=#7c7c80 #d0a850 #8c2c28|ginga|Der Poncho um den linken Arm, das Messer im rechten.`},
{id:'norda',n:'Von Cahokia bis Brooklyn',e:'Nordamerika',c:'#3c5c8c',wa:'tomahawk',k:`1150|Cahokia|abend|huegel|erdhuegel|mais*2 fanal|gras|staub|cahokia|Chunkey-Spieler, Muschelhändler|Der Falkentänzer|he=adler,ru=zahnkragen,wa=sternkeule,ma=ma3|savanne|Eine Pyramide aus Körben voll Erde.
1250|Mesa Verde|staub||felswohnung|kaktus fass|rot|staub|cahokia|Kletterer, Maisbauer|Wächter der Felsen|he=-,ru=8,wa=kugelkeule|fiore|Der Regen kommt schon lange nicht mehr.
1450|Onondaga|nebel|wald|irokesen*2|birke lagerfeuer|laub|nebel|prarie|Clankrieger, Läufer|Tadodaho|he=hoernerreif,ru=8,wa=kugelkeule|jaguar|Schlangen im Haar, bis jemand sie auskämmt.
1668|Portobelo|brand|meer|burg:#a89078 galeone|kanone fass palme|sand|funken|karibik|Bukanier, Feuerwerker|Henry Morgan|he=dreispitz,ru=justau,wa=entermesser|enter|Pirat, später Gouverneur.
1718|Ocracoke|morgen|meer|galeone*2|fass schaedelfahne|planken|nebel|karibik|Maat, Schiffskoch|Blackbeard|he=dreispitz,ru=justau,wa=entermesser,c=#3c3430 #c89038 #5a1418|enter|Brennende Lunten im Bart.
1720|Negril, Jamaika|nacht|meer insel|galeone palme|fass*2 palme|planken||karibik|Betrunkener, Bootsmann|Anne Bonny~w|he=kopftuch,ru=koller,wa=entermesser,c=#5c4c44 #e0a840 #9a2c2c|enter|Sie kämpft, während die Männer unter Deck schnarchen.
1763|Fort Detroit|grau|wald|palisade wachturm|tipi birke|gras|laub|prarie|Ottawa-Krieger, Waldläufer|Pontiac|he=maorifeder,ru=knochenbrust,wa=tomahawk|gurkha|Ein Ballspiel, bei dem der Ball ins Fort fliegt.
1781|Cowpens|morgen|wald|heer eiche*2|karren eiche|gras|nebel|rotrock|Dragoner, Milizionär|Banastre Tarleton|he=dreispitz,ru=dolman,wa=saebel,c=#8c8c94 #e8c868 #2c6c3c|husar|Bloody Ban verliert heute seinen Hut.
1803|Vertieres, Haiti|blut|berg|burg:#c8b898 palme*2|kanone palme|erde|asche|haiti|Freigelassener, Grenadier|Jean-Jacques Dessalines|he=dreispitz,ru=justau,wa=machete|ginga|Aus einer Fahne reißt er das Weiße heraus.
1827|Sandbank bei Natchez|abend|wald|fluss dampfer|weide schilf|sand||grenze|Sekundant, Bankier|Jim Bowie|he=schlapphut,ru=koller,wa=bowie|graben|Angeschossen, durchbohrt und immer noch sauer.
1845|New Orleans, unter den Eichen|nebel||eiche*3|eiche laterne|gras|nebel|grenze|Pflanzer, Fechtlehrer|Pepe Llulla|he=schlapphut,ru=frack,wa=stockdegen|paris|Er besitzt einen eigenen Friedhof für seine Gegner.
1876|Am Greasy Grass|staub|huegel|tipi*4|fahnenrot tipi|trocken|staub|prarie|Lakota-Reiter, Cheyenne|Crazy Horse|he=maorifeder,ru=knochenbrust,wa=kugelkeule,c=#8c8c90 #d8c8a0 #2c5c8c|ginga|Kein Foto, kein Grab, das jemand kennt.
1881|Tombstone|abend|tafel|saloon*3|karren kaktus|erde|staub|grenze|Kartenspieler, Hilfssheriff|Der Mann mit der Prothese|he=schlapphut,ru=feldrock,wa=bowie|capo|Sein Colt ist im Pfandhaus.
heute|New York, auf dem Dach|neon|stadt|hochbahn stadt|fass laterne|platten|regen|heute|Fahrradkurier, Türsteher|Die Fechterin aus Brooklyn~w|he=fechtmaske,ru=fechtjacke,wa=florett,c=#8c8c94 #f0c040 #f0f0f0|sport|Um sieben muss sie wieder an der Kasse sitzen.`},
{id:'suedsee',n:'Feuerring und Südsee',e:'Ozeanien',c:'#1c7c8c',gott:5,wa:'kris',k:`856|Borobudur|morgen|vulkan urwald|candi*2|buddha palme|stein|nebel|khmer|Steinmetz, Tempelwache|Balaputra|he=krone,ru=falkenkragen,wa=kris|wudang|Zwei Millionen Steine, ohne Mörtel.
938|Bach Dang|nebel|karst|dschunke*2 totbaum*2|schilf*2 bambus|matsch|nebel|viet|Bootsmann, Reisbauer|Ngo Quyen|he=zisch,ru=6,wa=dadao|kage|Unter dem Wasser warten Pfähle aus Eisen.
1181|Angkor|schwuel|urwald|prasat|palme buddha|platten|pollen|khmer|Cham, Elefantenreiter|Jayavarman VII.|he=krone,ru=4,wa=guandao,ma=ma2|glocke|Überall in der Stadt lächelt sein Gesicht.
1293|Majapahit|abend|vulkan|candi rumah|palme fanal|erde|asche|insel|Bergkrieger, Matrose|Raden Wijaya|he=turban,ru=falkenkragen,wa=kris|silat|Er lädt die Mongolen ein und dann wieder aus.
1511|Malakka|brand|meer|dschunke pfahlhaus|fass palme|holz|funken|insel|Söldner, Hafenwache|Hang Tuah|he=turban,ru=kaftan,wa=kris,c=#a08c58 #f0c850 #3c7c4c|silat|Sein Kris fliegt von selbst zu ihm zurück.
1521|Mactan|tag|meer insel|pfahlhaus palme*3|auslegerboot palme|strand||insel|Speerwerfer, Watender|Lapu-Lapu|he=kopftuch,ru=5,wa=kampilan,c=#7c7058 #e8b838 #a82c30|eskrima|Hier endet die erste Reise um die Welt.
1593|Nong Sarai|staub|wald|heer stupa|palme fahnenrot|trocken|staub|siam|Mahout, Garde|König Naresuan|he=krone,ru=spiegelpanzer,wa=guandao,c=#b8a060 #f8d050 #2c2c34|bonguk|Ein Duell auf Elefanten.
1680|Rapa Nui, Poike|sturm|meer vulkan:#5c6c4c|moai|moai fels|gras|sturm|rapa|Steinhauer, Fischer|Häuptling der Langohren|he=maorifeder,ru=zahnkragen,wa=paddelkeule|lua|Die Statuen schauen weg.
1790|Hawai'i|schwuel|vulkan meer|pfahlhaus palme*2|tiki auslegerboot|strand|pollen|hawaii|Speerfänger, Kanumann|Kamehameha|he=korinth,ru=korowai,wa=haizahn,ma=ma3,c=#a83028 #f0c848 #c83c28|lua|Er fängt sechs Speere mit bloßen Händen.
1830|Regenwald, Queensland|regen|urwald|farnbaum*3|farnbaum fels|erde|regen|yidin|Fährtenleser, Schildträger|Der Schwertträger vom Mulgrave|he=-,ru=zahnkragen,wa=paddelkeule|henker|Ein Holzschwert, so lang wie er selbst.
1835|Uluru, Steppe|rost|uluru|akazie*3|akazie fels|rot|staub|yidin|Spurenleser, Läufer|Der Alte vom Wasserloch|he=-,ru=5,wa=kugelkeule|trunken|Er war schon hier, bevor die Zeit anfing.
1841|Kiribati|tag|meer|pfahlhaus palme*3|palme auslegerboot|strand||kiri|Kokosmann, Kugelfischhelm|Uakeia|he=kugelfisch,ru=kokos,wa=haizahn|lua|Rüstung aus Kokosnuss, Schwert aus Zähnen.
1864|Orakau, Aotearoa|grau|schneeberg wald|wharenui palisade|farnbaum fanal|gras|regen|maori|Taua-Krieger, Verteidigerin~w|Rewi Maniapoto|he=maorifeder,ru=korowai,wa=taiaha,c=#5c4c3c #e8d8b0 #8c2c20|taiaha|Wir kämpfen weiter, immer und immer.`},
{id:'morgen',n:'Hinter dem Ende der Karte',e:'Antarktis und weiter',c:'#5c4c9c',gott:7,wa:'eispickel',k:`1912|Antarktis, Rossinsel|polar|schneeberg|polarhuette eisberg|pinguine fass|schnee|schnee|eis|Schlittenführer, Meteorologe|Der Koch der Südpolhütte|he=fellkapuze,ru=parka,wa=eispickel|eis|Der letzte Kontinent. Der letzte Pudding.
1912|Antarktis, Gletscherspalte|schnee|eisberg*4|eisberg*2|pinguine eisberg|eis|sturm|eis|Hundeführer, Geologe|Der, der nicht umkehren wollte|he=pelzmuetze,ru=parka,wa=knochenschwert,ma=ma10|bajonett|Seine Spur geht nur in eine Richtung.
Jahr 90 danach|Ödland|rost|ruine*4|stadt:#5c4438 wrack|wrack fass*2|asche|asche|oedland|Kratzer, Filterträger|Die letzte Hüterin~w|he=gasmaske,ru=schrott,wa=schrott,ma=ma4|oedland|Sie bewacht einen einzigen Apfelbaum.
2190|Neu-Nürnberg|neon|neonstadt|neonstadt hochbahn|laterne fass|stahl|regen|strom|Störer, Klingenbrecher|Die Klinge ohne Bediener|he=visier,ru=neon,wa=strom,c=#2c3044 #f050b8 #141424|strom|Wer hält sie eigentlich fest?
2240|Raumstation, Deck 9|all||station|fass gestell|stahl||raum|Techniker, Sicherheitsdienst|Der Hausmeister|he=raumhelm,ru=raumanzug,wa=plasma,ma=ma10|schwebe|Er hat hier alles geputzt. Auch dich.
2301|Mare Tranquillitatis, Mond|all|huegel:#8c8c94|kuppelall rakete|krater fahnenrot|mond|sterne|raum|Kolonistin~w, Bohrmann|Der letzte Ritter|he=turm,ru=raumanzug,wa=plasma,c=#a0a4b0 #f0d060 #2c3c8c|templer|Von hier aus sieht man alle Schlachtfelder auf einmal.`}].concat(neueFeldzuege());
FELDZUG.forEach((f,fi)=>{f.k=f.k.split('\n').map((z,ki)=>{const T=z.split('|');let i=2;const n=T.length;// Kulisse hat 6 Felder
 const sz=T.slice(2,8).join('|');const [volk,typ,boss,g,stil,satz]=T.slice(8);const G_={};let c=null,eis=null;for(const q of (g||'').split(',')){const [a,b]=q.split('=');if(a==='c')c=b.split(' ');else if(a==='eis')eis=+b;else if(a)G_[a]=b}
 return {j:/^\d{1,3}$/.test(T[0])?T[0]+' n. Chr.':T[0],o:T[1],sz,v:volk,t:typ.split(',').map(q=>q.trim()),b:boss.replace('~w',''),w:/~w/.test(boss)?1:0,g:G_,c,eis,fs:stil,s:satz,f:fi,i:ki}})});
const KAPS=FELDZUG.reduce((a,f)=>a+f.k.length,0);
// ================================================================ Ausruestung: jedes Teil ist ein Text "Platz:Form:Herkunft". Herkunft bestimmt die Farben.
const LI_=(s)=>Object.fromEntries(s.trim().split('\n').map(z=>{const [k,n,t,x]=z.trim().split('|');return [k,{n,t:+t,zu:x==='!'}]}));
const TEILE={
he:LI_(`stroh|Strohhut|1
gugel|Gugel|1
kapuze|Kapuze|1
busse|Büßerhaube|1
barett|Landsknechtbarett|1
lorbeer|Lorbeerkranz|1
narr|Narrenkappe|1
karneval|Venezianische Maske|1
wolf|Wolfshaube|2
baer|Bärenhaube|2
pest|Schnabelmaske mit Hut|2
jaguar|Jaguarhelm|2
adler|Adlerhelm|2
nemes|Nemes mit Goldmaske|2
schaedel|Schädelhelm|2|!
jingasa|Jingasa|2
kettenhaube|Kettenhaube|3|!
eisenhut|Eisenhut|3
nasal|Nasalhelm|3|!
wiking|Brillenhelm|3|!
horn|Hörnerhelm|3|!
montefortino|Montefortino-Helm|3
chalkidisch|Chalkidischer Helm|3
phrygisch|Phrygischer Helm|3
galea|Römische Galea|3
turban|Turbanhelm|3
mongole|Steppenhelm mit Fellrand|3
spangen|Spangenhelm|3|!
kulah|Kulah Khud|4|!
kabuto|Kabuto|4
mempo|Zunari-Kabuto mit Mempo|4|!
morion|Morion|4
murmillo|Murmillo-Helm|4|!
korinth|Korinthischer Helm|4|!
maskenhelm|Königlicher Maskenhelm|4|!
barbuta|Barbuta|4|!
fluegel|Flügelschaller|4|!
hirsch|Hirschhelm|4|!
topf|Topfhelm|5|!
schaller|Schaller mit Bart|5|!
sturmhaube|Sturmhaube|5
zisch|Zischägge|5
hund|Hundsgugel|5|!
klappvisier|Klappvisier-Bascinet|5|!
widder|Widderhelm|5|!
rabe|Rabenhelm|5|!
taucher|Glockenhelm|5|!
turm|Turmhelm|5|!
krone|Kronenhelm|5|!
aegis|Strahlenhelm|5|!
drache|Drachenhelm|5|!
grossbascinet|Großes Bascinet|6|!
armet|Armet|6|!
frosch|Stechhelm|6|!`),
ru:LI_(`5|Nackte Brust|0
kutte|Mönchskutte|1
narrenwams|Narrenwams|1
frack|Festrock|1
federhemd|Federhemd|1
8|Fellweste|1
gambeson|Gambeson|2
ichcahuipilli|Ichcahuipilli|2
linothorax|Linothorax|2
koller|Lederkoller|2
1|Ledermantel mit Bruststück|2
7|Knochenwams|2
kette|Kettenhemd|3
herold|Wappenrock über Kette|3
4|Schuppenpanzer|3
muskel|Muskelpanzer|3
9|Schädelrock|3
3|Geteilter Waffenrock|3
do|Do aus Lackplatten|4
6|Lamellenpanzer|4
segmentata|Lorica segmentata|4
spiegelpanzer|Spiegelpanzer|4
brigantine|Brigantine|4
2|Wappenrock über Platte|5
0|Plattenküriss|5
nanban|Nanban-do|5
kastenbrust|Kastenbrust|5
gotik|Gotischer Küriss|6
riefel|Riefelharnisch|6`),
oa:LI_(`3|Schulterkappen|1
schellen|Schellenkragen|1
puffaermel|Puffärmel|1
epaulette|Fransenschultern|1
federschulter|Federschultern|1
2|Fellschultern|2
kettenaermel|Kettenärmel|3
sode|Sode|3
loewenkopf|Löwenkopfschultern|4
1|Geschiebeschultern|4
reifen|Reifenschultern|4
0|Plattenschultern|5
4|Stachelschultern|5
scheibe|Schultern mit Schwebescheiben|5
gotikschulter|Gotische Schultern|6`),
ua:LI_(`2|Armreif|0
bandage|Armwickel|1
narrenarm|Narrenärmel|1
goldreif|Goldene Armreife|1
1|Lederarmschienen|2
lederschiene|Geschnürte Armschienen|2
stulpe|Stulpenhandschuhe|2
kettenarm|Kettenhandschuhe|3
kote|Kote|3
faustling|Panzerfäustlinge|4
0|Plattenarme|5
sanduhr|Sanduhr-Handschuhe|6`),
be:LI_(`2|Geschnürte Schuhe|0
sandale|Riemensandalen|1
narrenbein|Narrenschuhe|1
1|Wollbeinlinge|1
pluderhose|Pluderhose|1
fellstiefel|Fellstiefel|2
reitstiefel|Reitstiefel|2
suneate|Suneate|3
kettenbein|Kettenbeinlinge|3
beinschiene|Bronzene Beinschienen|4
0|Plattenbeine|5
gotikbein|Gotische Plattenbeine|6`),
ro:LI_(`4|Lendentuch|0
narrenrock|Schellenrock|1
0|Waffenrock|1
2|Langer Rock|1
hakama|Hakama|1
kilt|Kilt|1
schoss|Offener Mantelschoß|1
3|Fellrock|2
fransen|Fransengürtel|2
pteruges|Pteruges|2
1|Lamellenschurz|3
kusazuri|Kusazuri|3
kettenrock|Kettenschurz|3
tassetten|Bauchreifen mit Beintaschen|5
tonlet|Reifrock aus Stahl|5`),
ma:LI_(`ma0|Zerfetzter Umhang|0
ma1|Umhang mit Pelzkragen|0
ma2|Kurzer Mantel|0
ma3|Bänder und Federn|0`),
sc:LI_(`buckler|Buckler|1
rund|Rundschild|2
adarga|Adarga|2
dreieck|Dreiecksschild|3
wappen|Wappenschild|3
tartsche|Tartsche|3
mandel|Mandelschild|4
sonne|Sonnenschild|4
aspis|Aspis|5
scutum|Scutum|5`),wa:{}};
const WALT={bastard:['Bastardschwert','Deutschland, um 1450'],zwei:['Kriegsschwert','England, um 1350'],kurz:['Kurzschwert','Italien, um 1400'],rapier:['Rapier','Toledo, um 1590'],saebel:['Säbel','Ungarn, um 1600'],katana:['Katana','Japan, um 1600'],axt:['Streitaxt','Dänemark, um 1100'],daene:['Dänenaxt','England, 1066'],hammer:['Kriegshammer','Burgund, um 1450'],kolben:['Streitkolben','Deutschland, um 1480'],stern:['Morgenstern','Schweiz, um 1450'],speer:['Speer','Überall, zu jeder Zeit'],glefe:['Glefe','Frankreich, um 1350'],khopesh:['Chepesch','Ägypten, um 1300 v. Chr.'],macua:['Macuahuitl','Aztekenreich, um 1450'],sense:['Kriegssense','Bauernkrieg, 1525'],richt:['Richtschwert','Nürnberg, um 1600'],dolch:['Dolch','Überall, um 1400']};
const KOPFL=['axt','daene','hammer','kolben','stern','mordaxt','hellebarde','rabenschnabel','kanabo','baertig','tabar','streithammer','pernach','szakrament','goedendag','knute'];
function waffenListe(){for(const k in WALT)TEILE.wa[k]={n:WALT[k][0],e:WALT[k][1]};for(const k in TP.wn)TEILE.wa[k]={n:TP.wn[k][0],e:TP.wn[k][1]};for(const k in TEILE.wa){const m=TP.m['wa_'+k];TEILE.wa[k].t=0;TEILE.wa[k].klein=m.l<=100;TEILE.wa[k].dolch=m.l<=84}}
const HR={he:[0,.3,.55,.85,1.15,1.45,1.7],ru:[0,.55,.9,1.25,1.6,1.95,2.2],oa:[.1,.35,.6,.85,1.05,1.3,1.45],ua:[.05,.3,.5,.75,.95,1.15,1.3],be:[.05,.25,.5,.8,1,1.25,1.4]},GEW={he:.5,ru:2.4,oa:.7,ua:.45,be:1,ro:.5};
const DAZU=(s,l)=>Object.assign(TEILE[s],LI_(l));
DAZU('he',`fechtmaske|Fechtmaske|2|!
federkrone|Federhaube|1
quetzal|Federkrone aus Quetzalfedern|1
kugelfisch|Kugelfischhelm|2
straussen|Kopfschmuck aus Straußenfedern|1
korallen|Haube aus Korallenperlen|2
loewe|Löwenmähne|1
tagelmust|Tagelmust|1
hoernerreif|Hörnerreif|2
leopardkappe|Leopardenkappe|1
maorifeder|Haarknoten mit Huia-Federn|0
schlapphut|Schlapphut|1
pelzmuetze|Fellmütze|1
fellkapuze|Polarkapuze|2
vladhut|Fürstenhut mit Perlenband|1
khepresh|Blaue Krone|2
assyrer|Assyrischer Spitzhelm|3
halbmond|Goldener Halbmond|3
deli|Leopardenhelm der Deli|3
tanghelm|Generalshelm mit Federbusch|4
stahlhelm|Stahlhelm|5
tellerhelm|Tellerhelm|5
pickelhaube|Pickelhaube|2
geweihkabuto|Geweih-Kabuto|5
hasenkabuto|Hasenohren-Kabuto|5
raumhelm|Raumhelm|6|!`);
DAZU('ru',`trainings|Trainingsjacke|0
unku|Schachbrett-Hemd der Inka|1
boubou|Boubou|1
knochenbrust|Brustpanzer aus Knochenröhren|2
zahnkragen|Haizahnkragen|1
falkenkragen|Falkenkragen|1
leopard|Leopardenfell|1
fechtjacke|Fechtjacke|1
hemajacke|Gepolsterte Fechtjacke|2
feldrock|Feldrock|1
kaftan|Kaftan|1
parka|Parka|2
korowai|Federmantel Korowai|2
kokos|Panzer aus Kokosfasern|3
bronzebenin|Bronzemaske der Obas|4
nagelrock|Rock der tausend Nägel|4
shanwen|Bergmusterpanzer|4
sappen|Grabenpanzer|6
husarpl|Harnisch der Flügelhusaren|5
raumanzug|Raumanzug|5`);
DAZU('oa',`feldarm|Uniformschultern|1
kuhschweif|Kuhschweife|1
perlenband|Perlenbänder|0
parkaarm|Gesteppte Ärmel|2
drachenkopf|Drachenkopfschultern|5
raumarm|Druckschultern|5`);
DAZU('ua',`perlen|Perlenreife|0
tatau|Tätowierte Arme|0
fransenarm|Fransenärmel|1
fechthand|Fechthandschuh|2
faeustling|Fellfäustlinge|2
raumhand|Druckhandschuhe|5`);
DAZU('be',`barfuss|Barfuß mit Goldreif|0
tatauhose|Tätowierte Beine|0
turnschuh|Turnschuhe|0
kuhbein|Kuhschweif-Stulpen|1
fechthose|Fechthose|1
leggings|Fransenleggings|1
wickel|Wickelgamaschen|2
pelzstiefel|Pelzstiefel|2
raumbein|Druckstiefel|5`);
DAZU('ro',`jackensaum|Jackensaum|0
schurzlang|Langer Lendenschurz|0
bast|Bastrock|0
piupiu|Piupiu aus Flachs|1
sarong|Sarong|1
schweife|Schurz aus Tierschweifen|1
leopard|Leopardenschurz|1
feldrock|Mantelschöße|1`);
DAZU('ma',`ma6|Horo, der Pfeilfang|0
ma7|Flügel der Husaren|0
ma8|Sashimono-Banner|0
ma9|Generalsfahnen|0
ma10|Tornister|0
ma11|Leopardenfell|0
ma12|Wachsumhang|0
ma13|Kurzer Überwurf|0
ma14|Sternenmantel|0
ma15|Reisemantel mit Pelz|0`);
DAZU('he',`kerze|Kerzenhelm|4|!
bienenkorb|Bienenkorbhelm|2|!
glocke|Glockenhelm|4|!
muschel|Muschelhelm|3
wurzelkrone|Wurzelkrone|0
sonnenmaske|Sonnenmaske|3|!
turmkrone|Turmkrone|3
eulenmaske|Eulenmaske|1|!`);
DAZU('ru',`kerze|Brust des Kerzenordens|4
rinde|Rindenpanzer|2
muschel|Muschelpanzer|3
bernstein|Bernsteinpanzer|3
sternrock|Sternenrock|0
zunft|Schürze der Zunft|1`);
DAZU('oa',`kerze|Betropfte Schultern|3
rinde|Rindenschultern|2
muschel|Muschelschultern|2`);
DAZU('ua',`kerze|Handschuhe des Kerzenordens|4
rinde|Rindenschienen|2`);
DAZU('be',`kerze|Kniekugeln und Stiefel|3
rinde|Rindenbeine|2`);
DAZU('ro',`kerze|Betropfter Rock|0
sternrock|Langer Sternenschoß|0`);
KOPFL.push('wurzelkeule','glockenhammer','laternenkeule','nagelkeule','knobkerrie','kugelkeule','sternkeule','tomahawk','eispickel','paddelkeule','spaten');
const PLATZ={he:'Helm',ru:'Brust',oa:'Schultern',ua:'Arme',be:'Beine',ro:'Schurz',ma:'Umhang',sc:'Schild',wa:'Waffe',rueck:'Rücken',guert:'Gürtel',rschild:'Schild am Rücken'};
const ART_P=s=>({rueck:'wa',guert:'wa',rschild:'sc'})[s]||s,zerl=t=>{const [s,k,o,q]=t.split(':');return {s,k,o,q}},teilD=t=>{const {s,k,q}=zerl(t),T=TEILE[s][k]||{n:'?',t:0};return Object.assign({},T,{b:T.t,t:q===undefined?eigStufe():+q})};
const spriteVon=(s,k)=>({he:'he_'+k,wa:'wa_'+k,sc:'sc_'+k,ma:k})[s]||(/^\d$/.test(k)?s+k:s+'_'+k);
// ---- Wechselturniere: jeden Tag ein anderer Herausforderer mit einer Prachtausruestung, die nur schmueckt
const ROT=[
 {n:'Der Narrenkönig',c:['#c8a040','#e8c040','#a01c5a'],he:'narr',ru:'narrenwams',oa:'schellen',ua:'narrenarm',be:'narrenbein',ro:'narrenrock',ma:'ma2',wa:'flamberge',kl:'marotte',w:4},
 {n:'Der Schwarze Prinz',c:['#2c2e38','#c8a040','#1c1c28'],he:'krone',ru:'gotik',oa:'gotikschulter',ua:'sanduhr',be:'gotikbein',ro:'schoss',ma:'ma1',wa:'langschwert',kl:'rondel',w:1},
 {n:'Die Goldene Löwin',c:['#d8a838','#f0e0a0','#a83420'],he:'chalkidisch',ru:'muskel',oa:'loewenkopf',ua:'goldreif',be:'beinschiene',ro:'pteruges',ma:'ma0',wa:'kopis',kl:'xiphos',sc:'aspis',w:7},
 {n:'Der Rote Tod',c:['#a81c24','#e8d8c0','#7a1018'],he:'schaedel',ru:'9',oa:'4',ua:'kettenarm',be:'0',ro:'2',ma:'ma0',wa:'sense',kl:'stilett',w:17},
 {n:'Der Doge',c:['#e0dccc','#d8b040','#6a1c7a'],he:'karneval',ru:'frack',oa:'puffaermel',ua:'stulpe',be:'pluderhose',ro:'schoss',ma:'ma2',wa:'schiavona',kl:'parierdolch',w:1},
 {n:'Der Drachenritter',c:['#2c7a50','#e0b040','#1c4a34'],he:'drache',ru:'4',oa:'gotikschulter',ua:'0',be:'0',ro:'tassetten',ma:'ma1',wa:'bidenhaender',kl:'basilard',sc:'dreieck',w:5},
 {n:'Der Winterkönig',c:['#b8d0e8','#e8f4ff','#3c6a9a'],he:'wolf',ru:'herold',oa:'2',ua:'0',be:'fellstiefel',ro:'3',ma:'ma1',wa:'claymore',kl:'sax',sc:'mandel',w:6},
 {n:'Der Sonnenpriester',c:['#e8b020','#30b090','#c83c18'],he:'adler',ru:'federhemd',oa:'federschulter',ua:'goldreif',be:'sandale',ro:'4',ma:'ma3',wa:'macua',kl:'khandschar',sc:'sonne',w:13},
 {n:'Der Rabenfürst',c:['#3c3848','#8878b0','#201c2c'],he:'rabe',ru:'kastenbrust',oa:'federschulter',ua:'faustling',be:'reitstiefel',ro:'schoss',ma:'ma3',wa:'rabenschnabel',kl:'misericord',w:8},
 {n:'Der Blumenritter',c:['#e8e0d0','#e87898','#6aa050'],he:'barbuta',ru:'riefel',oa:'scheibe',ua:'sanduhr',be:'0',ro:'tonlet',ma:'ma2',wa:'degen',kl:'ohrendolch',w:11},
 {n:'Der Mondsamurai',c:['#4a5a9a','#e8e4f8','#2a2c54'],he:'mempo',ru:'do',oa:'sode',ua:'kote',be:'suneate',ro:'kusazuri',ma:'ma2',wa:'odachi',kl:'tanto',w:14},
 {n:'Der Kupferkönig',c:['#c87038','#50c0a8','#5a2c1c'],he:'taucher',ru:'segmentata',oa:'reifen',ua:'faustling',be:'beinschiene',ro:'1',ma:'ma0',wa:'pernach',kl:'gladius',sc:'scutum',w:5},
 {n:'Die Totenbraut',c:['#d0c8d8','#a82848','#e8e4ec'],he:'schaedel',ru:'gambeson',oa:'puffaermel',ua:'bandage',be:'1',ro:'2',ma:'ma0',wa:'henker',kl:'ohrendolch',w:4},
 {n:'Der Khan',c:['#8a6a40','#e0b048','#a02820'],he:'mongole',ru:'spiegelpanzer',oa:'1',ua:'kettenarm',be:'reitstiefel',ro:'schoss',ma:'ma1',wa:'schamschir',kl:'kindschal',sc:'adarga',w:16}];
ROT[8].kl='stilett';
// Herkunft: Feldzug.Kapitel.Farbe, b ist der Anfuehrer. N Buendel, S Namenloser, M Gefangene, G Goetter, R Tagesboss, L Liga
const KAP=(f,k)=>FELDZUG[f]&&FELDZUG[f].k[k],kapO=o=>{const m=/^(\d+)\.(\d+)\.(b|\d)$/.exec(o);return m?[KAP(+m[1],+m[2]),m[3]]:null},bossF=K=>K.c||(()=>{const c=VOELKER[K.v].c,a=c[0],z=c[c.length-1];return [a[0],'#e8c050',K.i%2?a[2]:z[2]]})();
const FARB=o=>{if(o[0]==='L')return [1,7,13].map(i=>'#'+o.slice(i,i+6));if(o[0]==='M')return EIS[+o[1]].c;if(o[0]==='G')return GOTT[+o[1]].c;if(o==='N')return ['#8a8c92','#b09868','#4a4450'];if(o==='S')return ['#78828f','#c8ced8','#2f2936'];if(o[0]==='R')return ROT[+o.slice(1)].c;const q=kapO(o);if(!q||!q[0])return ['#8a8c92','#b09868','#4a4450'];return q[1]==='b'?bossF(q[0]):VOELKER[q[0].v].c[+q[1]]||VOELKER[q[0].v].c[0]},
 HERK=o=>{if(o[0]==='L')return 'Liga der Meister';if(o[0]==='M')return EIS[+o[1]].n;if(o[0]==='G')return GOTT[+o[1]].n+', '+GOTT[+o[1]].w;if(o==='N')return 'Aus deinem Bündel';if(o==='S')return 'Der Namenlose';if(o[0]==='R')return ROT[+o.slice(1)].n;const q=kapO(o);return q&&q[0]?(q[1]==='b'?q[0].b:q[0].o+', '+q[0].j):'?'};
// ---- Guete: Jede Tracht gibt es von geflickt bis legendaer. Das Material bleibt: Stoff ist leicht und schuetzt weniger, Platte schwer
const MATF=[.8,1,1.14];
const HEW={heian:7};
// Ein Kaempfer aus einem Volk. st: 0 bis 6, wie gut sein Zeug ist
const steht=(st)=>cl(Math.round(st+rnd(-.9,.7)),0,6);
const RGR={1:1.02,2:.88,3:1.08,5:1.05,11:.92,12:1.1,7:1.03};function wuerfle(K,st,boss,frau){const V=VOELKER[K.v],w=a=>a[rnd(a.length)|0],c=boss?'b':rnd(V.c.length)|0,o=`${K.f}.${K.i}.${c}`,q=boss?.6:0,t={};for(const s of['he','ru','oa','ua','be','ro']){let k=K.g[s]&&boss?K.g[s]:w(V[s]);if(boss&&s==='he'&&!K.g.he&&k==='-')k=V.he.find(a=>a!=='-')||'-';t[s]=k==='-'?null:`${s}:${k}:${o}:${steht(st+q)}`}
 let wk=boss&&K.g.wa||w(V.wa);t.wa=`wa:${wk}:${o}:${steht(st+q)}`;const mk=boss&&K.g.ma||(boss||rnd()<.45?w(V.ma.length?V.ma:['-']):'-');t.ma=mk==='-'?null:`ma:${mk}:${o}:0`;t.sc=null;
 if(boss&&K.eis!==null){for(const v of eisSatz(K.eis))t[zerl(v).s]=v+':'+steht(st+.6);t.wa=`wa:${EWAF[K.eis]}:M${K.eis}:${steht(st+.6)}`}
 if(boss&&K.g.spiegel){const q=ich();return {t:Object.assign({},q.t),k:Object.assign({},q.k),g:Object.assign({},q.g,{l:4,a:8}),gr:q.gr,fs:q.fs}}const rasse=boss&&K.g.volk!==undefined?+K.g.volk:V.o>=100?V.o-100:0,g=Object.assign(herkunft(rasse?100+rasse:V.o>=100?0:V.o),rasse?{}:{z:rnd()<.12?rnd(15)|0:0});if(boss&&K.g.l)g.l=+K.g.l;if(frau)Object.assign(g,{f:1,b:0,h:w([2,4,7,10,11,15])});return {t,k:{},g,gr:(boss?1.05:.95+rnd(.1))*(RGR[rasse]||1),fs:boss?K.fs:stilVon(K,st)}}
// Welcher Stil zu welchem Volk gehoert
const STILV=Object.fromEntries('heian:bonguk jigen itto|yuan:mamluk dao|samurai:kendo itto jodan kage jigen iai|edo:kendo iai itto|bakuma:tennen kendo jigen|german:norden ochs|rom:gladius|hunne:mamluk norden|franken:norden templer|eidgen:meyer liecht bajonett|hundertj:fiore ochs liecht|bauer:strasse enter glocke|lands:meyer glocke liecht|musketier:capo paris destreza|napoleon:husar bajonett|student:mensur capo|graben:graben bajonett|krieg:graben bajonett|heute:sport kendo liecht|osman:mamluk dao husar|walach:liecht glocke husar|ungarn:fiore husar|shang:glocke jaguar|qin:itto gladius|han:dao wudang|shaolin:trunken dao wudang|tang:dao wudang|ming:miao dao|qing:dao gatka trunken|goryeo:bonguk miao|skythe:mamluk norden|parther:mamluk raqs|mongol:mamluk dao kosak|kosak:kosak husar|hindu:gatka kalari mamluk|mogul:gatka mamluk dao|kerala:kalari urumi|gurkha:gurkha|sikh:gatka|sumer:jodan gladius|assur:gladius jodan|perser:raqs gladius|sassani:mamluk raqs|safawi:mamluk dao|agypt:gladius jodan raqs|seevolk:norden gladius|kusch:zulu raqs|mamluk:mamluk raqs|hadendo:raqs savanne|aksum:savanne raqs|mali:raqs savanne|simba:savanne zulu|benin:savanne jaguar|zulu:zulu|kongo:savanne|dahome:enter savanne|norden:norden glocke|sachsen:norden templer|byzanz:gladius templer|rus:norden husar|orden:templer ochs|husaria:husar|kaukas:kosak raqs|bronze:gladius jodan|hellas:gladius|karthago:gladius jaguar|gallier:hochland norden|arena:gladius jaguar|daker:jaguar norden|goten:norden|olmek:jaguar|maya:jaguar jodan|azteke:jaguar|anden:anden|mapuche:anden bajonett|amazonas:zulu savanne|palmares:ginga|gaucho:ginga enter|cahokia:savanne jaguar|prarie:savanne gurkha|grenze:enter graben|rotrock:hochland bajonett|karibik:enter|haiti:ginga enter|insel:silat eskrima|viet:miao dao|khmer:silat dao|siam:eskrima glocke|maori:taiaha|hawaii:lua|kiri:lua|rapa:lua taiaha|yidin:henker lua|eis:eis graben|oedland:oedland strasse|strom:strom|raum:schwebe'.split('|').map(z=>{const [k,l]=z.split(':');return [k,l.split(' ')]}));
const stilVon=(K,st)=>st<1.1&&rnd()<.4?'strasse':wahl_(STILV[K.v]||['strasse']);
const rotBoss=(j,st=4)=>{const t={};for(const s of['he','ru','oa','ua','be','ro','ma','wa'])t[s]=ROT[j][s]?`${s}:${ROT[j][s]}:R${j}:${Math.round(st)}`:null;return {t,k:{},g:gesichtZufall(),gr:1.05,fs:ROT_S[j]}};
// ---- Eigenarten: was eine Waffe wirklich anders macht
const EIG={biegt:['Biegt sich','Jede zweite Parade geht ins Leere'],haken:['Hakt ein','Wer pariert, reißt dem anderen die Klinge weg'],saege:['Reißt auf','Wunden bluten doppelt so stark'],bricht:['Zerbeult','Rüstung hält viel weniger aus'],spitz:['Findet Lücken','Sticht oft durch den Panzer'],flink:['Schnell zurück','Sofort wieder bereit und kaum ermüdend'],doppel:['Zwei Enden','Oft trifft die andere Seite gleich mit'],stumpf:['Betäubt','Kaum Blut, aber der Kopf dröhnt'],heiss:['Glüht','Brennt durch Eisen und lähmt'],lang:['Riesig','Schiebt jeden Treffer durch, macht aber müde'],scharf:['Rasiermesser','Auf nacktem Fleisch verheerend']},EIGW={};
`biegt:urumi knute zwilling
haken:hakenschwert shotel khopesh falx ji hellebarde goedendag baertig szakrament kora parierdolch wurfstock
saege:graetenschwert ketzerklinge haizahn macua flamberge kris tepoztopilli wurfeisen schrott
bricht:wurzelkeule nagelkeule kolben hammer stern kanabo pernach streithammer mordaxt knobkerrie sternkeule kugelkeule spaten daene senklot tabar
spitz:mammutzahn katar estoc ahlspiess stechschwert rabenschnabel eispickel stilett bajonett iklwa nadel yari khandschar
flink:florett galanterie bowie patu degen musketier rapier dolch wakizashi tanto kukri kurz rondel
doppel:mondsichel taiaha moenchsspaten haladie glefe guandao
stumpf:glockenhammer laternenkeule feder shinai paddelkeule marotte loescher schlaeger
heiss:plasma strom
lang:bidenhaender nodachi odachi miaodao zwei claymore ssangsu richt henker langschwert
scharf:reichsgladius sonnenlaeufer lotusklinge wuestenmond bernsteinklinge katana gunto tachi schamschir kilic talwar yatagan tangdao mongolensaebel schaschka saebel szabla husarensaebel machete dadao ida ngulu kopis falcata sica rhomphaia hwando`.split('\n').forEach(z=>{const [e,l]=z.split(':');l.split(' ').forEach(k=>EIGW[k]=e)});
const eigF=F=>F.wk==='do'?null:EIGW[F.wn_];
// ---- Gesicht
const GHAUT=['#e8c8b4','#deb698','#d8a27c','#c48a62','#ac7048','#8e5836','#6c4028','#4c2c1e','#362018','#c8a878','#b8b0b4'],GHAAR=['#302a30','#3c2a22','#5a3420','#7a2c1c','#a8602c','#c8a868','#e0d0a0','#8a8688','#dcd8d4','#34508a','#7a1c28','#2c6a48','#5a3478'],GAUGE=['#4a2c1a','#4a90d0','#48a058','#98a0a8','#e0a020','#d02020','#a050e0','#20c8c0','#f0f0ff'],GFARB=['#a82028','#2850a0','#e8e4d8','#1c1a20','#d0a030','#2c8a60','#7a3a9a','#d86a20'],
 GNAM={f:['Kantig','Schmal','Kräftig','Adlernase','Volle Lippen','Hohe Wangen','Hohe Stirn','Falkenprofil','Wuchtig','Edel'],e:['Ruhig','Streng','Mandelform','Müde','Wach','Kajal','Glühend','Flammenblick','Blind','Schwarz','Schlange','Blutträne','Lichtstreif','Raserei','Kerbe in der Braue'],h:['Kahl','Kurz','Lang','Irokese','Zopf','Wild','Kriegerknoten','Bob','Stoppeln','Dreads lang','Mähne','Pferdeschwanz','Dreads kurz','Dreads gebunden','Dreads als Knoten','Dreads wild','Rastamütze mit Dreads','Afro','Cornrows','Undercut','Wikingerzopf','Strähne im Gesicht','Stirnband','Locken'],b:['Ohne','Vollbart','Langer Bart','Schnurrbart','Kinnbart','Kinnriemen','Geflochten','Gezwirbelt','Dreitagebart','Kurz und sauber','Bart mit Dreads','Ziegenbart','Koteletten'],z:['Ohne','Narbe','Augenklappe','Krallen','Augenstreif','Kriegsbemalung','Viele Narben','Mundtuch','Schmuck','Linien','Punkte','Halbe Bemalung','Breiter Streif','Schwünge','Rune']},
 // Herkunft: ein stimmiger Anfang, danach laesst sich alles frei aendern. [Gesichter, Haut, Haarfarben, Frisuren, Augenformen]
 GHER=[['Nordeuropa',[0,2,9,1],[0,1],[5,6,4,2],[1,2,4,19,20,10],[0,1,4]],['Mittelmeer',[0,3,9],[1,2,3],[0,1,2],[1,5,23,19,2],[0,1,4]],['Westafrika',[4,8,6],[5,6,7,8],[0,1],[8,9,12,14,17,18],[0,1,4]],['Ostafrika',[6,9,4],[5,6,7],[0,1],[8,12,13,17,18],[0,4,1]],['Karibik',[4,6,9],[4,5,6,7],[0,1,2],[9,12,13,15,16,18],[0,3,1]],['Naher Osten',[3,7,9],[2,3,4],[0,1],[1,5,23,22,2],[1,5,0]],['Südasien',[3,9,6],[3,4,5,6],[0,1],[1,2,6,23],[5,0,4]],['Ostasien',[5,9,1],[0,1,2,9],[0,1],[2,6,7,11,21,1],[2,1]],['Südostasien',[5,4,9],[2,3,4],[0,1],[1,5,11,22],[2,0]],['Mittel- und Südamerika',[7,5,3],[3,4,5],[0,1],[2,7,11,22],[1,0,2]],['Polynesien',[8,4,2],[4,5],[0,1],[10,6,23,2],[1,0]]];
let herkunft=i=>{const [n,f,s,hf,h,e]=GHER[i],w=a=>a[rnd(a.length)|0];return {f:w(f),h:w(h),b:rnd()<.55?rnd(13)|0:0,z:rnd()<.3?rnd(15)|0:0,s:w(s),hf:w(hf),a:rnd()<.8?(i<1?1+(rnd(3)|0):0):4,p:rnd(8)|0,e:rnd()<.12?5+(rnd(10)|0):w(e),o:i}},gesichtZufall=()=>herkunft(rnd(GHER.length)|0);
const KC={};function kopfBild(g){g=Object.assign({f:0,h:1,b:0,z:0,s:1,hf:1,a:0,p:0,e:0},g);const k=JSON.stringify(g);if(KC[k])return kopie(KC[k]);const F={haut:GHAUT[g.s]||GHAUT[2],haar:GHAAR[g.hf]||GHAAR[1],zier:GAUGE[g.a]||GAUGE[0],platte:'#888888'},c=stueck('kf'+g.f,F,'k'+g.s+'_'+g.hf+'_'+g.a),x=c.getContext('2d'),F2=Object.assign({},F,{zier:GFARB[g.p]||GFARB[0]}),q=(n,f,u)=>x.drawImage(stueck(n,f,'k'+g.s+'_'+g.hf+'_'+u),0,0),deckt=g.z===2;if(g.z&&!deckt)q('nb'+g.z,F2,'p'+g.p);q('ey'+(g.e||0),F,g.a);if(g.b&&g.z!==7)q('bt'+g.b,F,g.a);if(deckt)q('nb2',F2,'p'+g.p);if(g.h)q('hr'+g.h,F,g.a);KC[k]=c;return kopie(c)}
const werte=t=>{let g=0,sch=0;for(const s of['he','ru','oa','ua','be','ro'])if(t[s]){const d=teilD(t[s]);g+=GEW[s]*d.b;sch+=d.t*MATF[ruArt(d.b)]*({he:1.4,ru:2,oa:.7,ua:.7,be:1,ro:.5}[s])}return {gew:g/33,schutz:sch/37.8}};

const artZeile=(L,f)=>L.map(f).join(' und '),artVor=k=>ART[artK(k)].vor.map(a=>ART[a].p),artNach=k=>Object.keys(ART).filter(a=>ART[a].vor.includes(artK(k))).map(a=>ART[a].p),artRu=k=>{const r=ART[artK(k)].ru,g=r.indexOf(Math.max(...r)),l=r.indexOf(Math.min(...r));return [RUA[g],RUA[l]]};
const zweihand=k=>{const m=TP.m['wa_'+k];return k!=='speer'&&k!=='gitter'&&k!=='zwilling'&&(m.l>=175||!!m.schaft)};
// ================================================================ Szenen: jede Kulisse wird aus Bauteilen aller Kulturen gemalt, Pixel fuer Pixel, ohne Bilddateien
// Beschreibung: "Licht|fern|mitte|nah|Boden|Wetter". Bauteile mit *n mehrfach, mit :farbe eingefaerbt
const LICHTER={ // oben, mitte, Horizont, Umgebungslicht, Gestirn [Art,x,y], Dunst
tag:['#4a7ab0','#8ab0cc','#d8dcc8','#f4f0e4',['sonne',290,26],.55],
morgen:['#4a5a90','#c08a98','#f4cca0','#f0dcd0',['sonne',70,92],.6],
abend:['#3a2c5c','#b04c4c','#f8a850','#f0c0a0',['sonne',250,96],.55],
blut:['#2a1220','#7a1e24','#e0602c','#e0a090',['sonne',180,88],.5],
nacht:['#0c1024','#1c2848','#3c4a68','#6c7ca8',['mond',280,30],.55],
vollmond:['#0a1230','#243c68','#6c88a0','#7c90b8',['mond',180,52,15],.6],
sturm:['#2a3038','#4c5660','#8c9490','#a8b0b4',null,.6],
regen:['#5c6870','#8c989c','#b8bcb0','#bcc4c4',null,.66],
grau:['#6c747c','#949a9c','#c0c0b8','#d0d0cc',null,.68],
nebel:['#8c9498','#a8aeac','#c8cac0','#ccd0cc',['sonne',220,60,7],.8],
schnee:['#8494a8','#b0bcc8','#dce0e4','#d8e0ec',null,.7],
wueste:['#5c88a8','#b8b894','#ecd098','#fcecc8',['sonne',240,22],.55],
staub:['#8c6c48','#c09860','#e8c888','#f4d8a8',['sonne',200,40,9],.7],
schwuel:['#3c6c70','#80a48c','#d0d8a0','#e0ecc8',['sonne',110,30],.65],
polar:['#081428','#143448','#4c8490','#90b0d0',['polar'],.6],
brand:['#140c10','#4a1a14','#c8501c','#d09078',null,.5],
neon:['#0a0820','#2a1450','#8c2c80','#8c80c8',['mond',70,30,8],.6],
rost:['#3c1c1c','#8c4428','#dc9048','#e8b898',['sonne',120,60,12],.65],
all:['#02030c','#050818','#0c1230','#a8b4d8',['erde',250,56],.35],
innen:['#1a1218','#241a1e','#2c2024','#d8b898',null,.25],
halle:['#2c2c30','#3c3c40','#4a4a4c','#f0ece0',null,.25],
gruft:['#0c0c12','#141620','#1c202c','#8490a8',null,.3]};
let ZC=null,ZX=0,ZY=0,ZS=1,ZL=null,ZF=null,ZR=1,ZT=0;
const tn_=(c,k)=>{const n=parseInt(c.slice(1),16),q=[n>>16,n>>8&255,n&255].map(v=>cl(Math.round(k>0?v+(255-v)*k:v*(1+k)),0,255));return '#'+q.map(v=>v.toString(16).padStart(2,'0')).join('')},mi_=(a,b,t)=>{const A_=parseInt(a.slice(1),16),B_=parseInt(b.slice(1),16),m=s=>Math.round((A_>>s&255)*(1-t)+(B_>>s&255)*t);return '#'+[16,8,0].map(s=>m(s).toString(16).padStart(2,'0')).join('')};
const pz=(c,...v)=>{ZC.fillStyle=c;ZC.beginPath();for(let i=0;i<v.length;i+=2)ZC[i?'lineTo':'moveTo'](ZX+v[i]*ZS,ZY+v[i+1]*ZS);ZC.fill()},rz=(c,x,y,w,h)=>{ZC.fillStyle=c;const a=Math.round(ZX+x*ZS),b=Math.round(ZY+y*ZS);ZC.fillRect(a,b,Math.max(1,Math.round(ZX+(x+w)*ZS)-a),Math.max(1,Math.round(ZY+(y+h)*ZS)-b))},ez=(c,x,y,a,b=a)=>{ZC.fillStyle=c;ZC.beginPath();ZC.ellipse(ZX+x*ZS,ZY+y*ZS,Math.max(.6,a*ZS),Math.max(.6,b*ZS),0,0,7);ZC.fill()},lz=(c,w,...v)=>{ZC.strokeStyle=c;ZC.lineWidth=Math.max(1,w*ZS);ZC.beginPath();for(let i=0;i<v.length;i+=2)ZC[i?'lineTo':'moveTo'](ZX+v[i]*ZS,ZY+v[i+1]*ZS);ZC.stroke()},lichtz=(x,y,q=14,c='#ffb050')=>ZL.push([ZX+x*ZS,ZY+y*ZS,q*Math.max(.6,ZS),c]),flammez=(x,y,q=1)=>{ZF.push([ZX+x*ZS,ZY+y*ZS,Math.max(.7,q*ZS)]);lichtz(x,y,22*q)};
const jz=(a=1,b)=>b===undefined?rnd(-a,a):rnd(a,b),nz=(n,f)=>{for(let i=0;i<n;i++)f(i,n>1?i/(n-1):0)};
const laub=(c,x,y,a,b,n=26)=>{ez(tn_(c,-.35),x,y+b*.12,a,b);nz(n,()=>{const w=rnd(6.28),q=Math.sqrt(rnd()),u=x+Math.cos(w)*a*q,v=y+Math.sin(w)*b*q;ez(tn_(c,v<y-b*.25?.18:v<y+b*.2?0:-.22),u,v,rnd(a*.13,a*.24),rnd(b*.1,b*.18))})};
const fensterz=(x,y,w,h,an=0,bo=1)=>{rz(an?'#ffc860':'#1c1820',x-w/2,y,w,h);if(bo)ez(an?'#ffc860':'#1c1820',x,y,w/2,w/2);if(an)lichtz(x,y+h/2,w*1.3)};
const quader=(c,x,y,w,h,r_=.3)=>{rz(c,x,y,w,h);rz(tn_(c,-r_),ZR>0?x:x+w*.62,y,w*.38,h);rz(tn_(c,.14),x,y,w,1.6);const n=h*w/130;nz(n,()=>{rz(tn_(c,jz(.16)-.06),x+rnd(w-6),y+rnd(h-3),rnd(3,7),2)})};
const dachO=(c,y,w,h,x=0)=>{pz(tn_(c,-.32),x-w/2,y-2,x+w/2,y-2,x+w*.42,y+3,x-w*.42,y+3);pz(c,x-w/2-6,y-6,x-w*.34,y-1.5-h*.32,x-w*.2,y-h,x+w*.2,y-h,x+w*.34,y-1.5-h*.32,x+w/2+6,y-6,x+w/2,y,x-w/2,y);nz(Math.max(3,w/8|0),(i,u)=>lz(tn_(c,-.22),.9,x+(u-.5)*w*.38,y-h+1,x+(u-.5)*w*.96,y-1));rz(tn_(c,.2),x-w*.22,y-h-2,w*.44,2.4);pz(tn_(c,.2),x-w*.22,y-h-1,x-w*.26,y-h-6,x-w*.19,y-h-2);pz(tn_(c,.2),x+w*.22,y-h-1,x+w*.26,y-h-6,x+w*.19,y-h-2)};
const satteld=(c,x,y,w,h)=>{pz(c,x-w/2-4,y,x,y-h,x+w/2+4,y);pz(tn_(c,-.3),x,y-h,x+(ZR>0?-1:1)*(w/2+4),y,x,y);nz(4,i=>lz(tn_(c,-.18),.8,x-(w/2+3)*(1-(i+1)/5),y-h*(i+1)/5,x+(w/2+3)*(1-(i+1)/5),y-h*(i+1)/5))};
const zinnen=(c,x,y,w,b=6,h=6)=>{for(let i=x;i<x+w-1;i+=b*2)rz(c,i,y-h,Math.min(b,x+w-i),h+1)};
const kuppelz=(c,x,y,a,h,z=0)=>{ZC.fillStyle=c;const P=[];nz(21,(i,u)=>{const w=(u-.5)*2,q=z?Math.sin((1-Math.abs(w))*Math.PI*.5+.0):1;P.push(x+w*a*(z?1.12-.12*Math.abs(w):1),y-h*Math.pow(1-w*w,z?.8:.5)-(z?h*.45*Math.pow(Math.max(0,1-Math.abs(w)*3.2),1.4):0))});pz(c,...P);ez(tn_(c,.35),x+ZR*a*.4,y-h*.62,a*.14,h*.2);const D=[x-ZR*a*.2,y];nz(8,(i,u)=>{const w=-ZR*(.25+u*.75);D.push(x+w*a,y-h*Math.pow(Math.max(0,1-w*w),z?.8:.5))});pz(tn_(c,-.25),...D)};
const grate=(c,F,sch)=>{// Bergkamm ueber die ganze Breite
 const w=ZC.canvas.width+20,P=[],n=Math.ceil(w/7);for(let i=0;i<=n;i++)P.push(i*7-10-ZX,-F(i*7-10)/1);const s=ZS;ZS=1;pz(c,-ZX-10,30,...P,w-ZX,30);for(let i=0;i<n;i++){const a=P[i*2],b=P[i*2+1],e=P[i*2+2],f=P[i*2+3],st=(f-b)*ZR;pz(tn_(c,st<0?.12:-.2),a,b,e,f,e-6,f+16+rnd(26),a-3,b+10+rnd(22));if(sch&&-b>sch)pz(st<0?'#f4f6fa':'#b8c4dc',a,b,e,f,e-3,f+(-f-sch)*.55+rnd(4),a,b+(-b-sch)*.5+rnd(4))}ZS=s};
const kamm=(h,q,o=0,sp=1)=>{const a=rnd(99),b=rnd(99),c=rnd(99);return x=>{const t=x*q,z=v=>1-Math.abs(((v%2)+2)%2-1);return o+h*(.55*(sp?z(t*.013+a):.5+.5*Math.sin(t*.04+a))+.28*(sp?z(t*.034+b):.5+.5*Math.sin(t*.09+b))+.17*z(t*.09+c))}};
const welleb=(c,F,d)=>{const w=ZC.canvas.width;for(const [k,v] of[[1,0],[.62,.1],[.34,-.06]]){const o=rnd(400);for(let x=0;x<w;x++){const h=F(x+o)*k,n=F(x+o+3)*k;ZC.fillStyle=tn_(c,v+(n-h)*ZR*(d?.09:.05));ZC.fillRect(x,Math.round(ZY-h),1,h+30);if(d&&n<h&&ZR>0||d&&n>h&&ZR<0){ZC.fillStyle=tn_(c,v-.16);ZC.fillRect(x,Math.round(ZY-h),1,h*.45)}}}};
const BAU={
// ---- Landschaft
berg:c=>grate(c||'#5c6478',kamm(74,1)),schneeberg:c=>grate(c||'#6c7488',kamm(92,1),46),huegel:c=>welleb(c||'#5c7048',kamm(34,.8,6,0)),duenen:c=>welleb(c||'#d0a868',kamm(38,.7,4,0),1),
karst(c){c=c||'#5c7468';const w=ZC.canvas.width;for(let x=-ZX;x<w-ZX;x+=rnd(26,52)){const h=rnd(38,96),b=rnd(11,20);pz(c,x-b,8,x-b*.8,-h*.6,x-b*.4,-h*.94,x,-h,x+b*.5,-h*.9,x+b*.85,-h*.5,x+b*1.1,8);pz(tn_(c,-.25),x-b,8,x-b*.8,-h*.6,x-b*.4,-h*.94,x-b*.1,-h*.7,x-b*.3,8);nz(7,()=>ez(tn_(c,rnd(-.2,.12)),x+jz(b*.5),-h*rnd(.5,1),rnd(3,6),rnd(2,4)))}},
tafel(c){c=c||'#a8583c';const w=ZC.canvas.width;for(let x=-ZX+rnd(30);x<w-ZX;x+=rnd(80,150)){const h=rnd(40,76),b=rnd(22,46);pz(c,x-b*1.7,8,x-b*1.05,-h*.42,x-b,-h,x+b,-h-2,x+b*1.05,-h*.42,x+b*1.7,8);nz(5,(i,u)=>rz(tn_(c,i%2?-.16:.1),x-b*1.02,-h+u*h*.5,b*2.04,3));pz(tn_(c,-.24),x-b*1.7,8,x-b*1.05,-h*.42,x-b,-h,x-b*.4,-h,x-b*.3,8)}},
vulkan(c){c=c||'#5c4c50';pz(c,-95,8,-20,-84,-8,-80,8,-82,20,-86,105,8);pz(tn_(c,-.25),-95,8,-20,-84,-8,-80,-14,8);nz(9,i=>ez(tn_('#9c8c8c',jz(.2)),6+i*7,-94-i*7+jz(4),7+i*2,5+i*1.3));lichtz(0,-84,16,'#ff5020');rz('#ff7030',-6,-83,12,2)},
klippe(c){c=c||'#8a8070';pz(c,-70,6,-62,-60,-40,-84,-6,-88,20,-70,34,-40,60,-30,80,6);nz(30,()=>{const x=rnd(-58,40),y=rnd(-70,0);pz(tn_(c,jz(.25)),x,y,x+rnd(6,14),y-3,x+9,y+rnd(4,10))})},
insel(c){c=c||'#4c6c54';ez(c,0,2,60,14);ez(tn_(c,-.2),-20,2,34,20);nz(4,()=>{const x=jz(40);lz('#4c3c30',2,x,-6,x+6,-24);laub('#4c7c44',x+6,-25,9,5,9)})},
eisberg(c){c=c||'#c0dcec';pz(c,-40,6,-34,-30,-12,-52,4,-44,18,-62,36,-20,46,6);pz(tn_(c,-.22),-40,6,-34,-30,-12,-52,-16,6);pz(tn_(c,.4),18,-62,36,-20,22,-24)},
meer(c){c=c||'#3c6478';const w=ZC.canvas.width;rz(c,-ZX/ZS,-16,w/ZS,60);nz(110,()=>rz(tn_(c,rnd(-.18,.35)),-ZX/ZS+rnd(w/ZS),-15+rnd(1)**1.6*34,rnd(4,16),1))},
fluss(c){c=c||'#54788c';const w=ZC.canvas.width;rz(c,-ZX/ZS,-3,w/ZS,30);nz(60,()=>rz(tn_(c,rnd(-.1,.45)),-ZX/ZS+rnd(w/ZS),-2+rnd(18),rnd(4,14),1))},
wald(c){c=c||'#3c5440';const w=ZC.canvas.width;for(let x=-ZX/ZS-5;x<(w-ZX)/ZS+10;x+=rnd(5,10)){const h=rnd(18,34);pz(tn_(c,jz(.16)),x-7,6,x-5,-h*.4,x-3,-h*.45,x,-h,x+3,-h*.45,x+5,-h*.4,x+7,6)}},
hain(c){c=c||'#4c6c3c';const w=ZC.canvas.width;for(let x=-ZX/ZS-5;x<(w-ZX)/ZS+10;x+=rnd(9,17))laub(tn_(c,jz(.12)),x,-14-rnd(9),rnd(9,14),rnd(9,15),12)},
urwald(c){c=c||'#2c5c3c';const w=ZC.canvas.width;for(let x=-ZX/ZS-10;x<(w-ZX)/ZS+20;x+=rnd(14,26)){const h=rnd(26,58);lz('#4c4038',2.4,x,6,x+jz(4),-h);laub(tn_(c,jz(.2)),x,-h,rnd(13,20),rnd(8,13),12);if(rnd()<.6)lz(tn_(c,-.2),1,x+7,-h,x+9,-h+rnd(12,30))}},
// ---- Baeume
tanne(c){c=c||'#2c4c3c';rz('#3c2c24',-2.5,-16,5,17);nz(7,(i,u)=>{const y=-12-i*13,b=27-i*3.5;pz(tn_(c,-.12+u*.14),-b,y,-b*.45,y-11,0,y-24,b*.45,y-11,b,y);pz(tn_(c,.16),ZR*b,y,ZR*b*.45,y-11,0,y-22,ZR*b*.3,y-3)})},
eiche(c){c=c||'#4c6c34';pz('#4c382c',-6,1,-4,-34,-16,-52,-12,-54,0,-42,10,-58,14,-56,6,-34,8,1);laub(c,0,-76,38,25,44);laub(c,-20,-60,22,15,20);laub(c,22,-62,22,15,20)},
birke(c){c=c||'#a0a848';for(const d of[-9,8]){rz('#dcd8cc',d-2,-78,4,79);nz(9,()=>rz('#383038',d-2+rnd(2),-rnd(76),2,1.6));laub(c,d,-80,17,21,20)}},
palme(c){c=c||'#4c8438';const P=[];nz(9,(i,u)=>P.push(18*u*u,-u*76));lz('#7c5c3c',4.6,...P);nz(8,i=>lz('#5c4430',1,18*(i/8)**2-2,-i*9.4,18*(i/8)**2+3,-i*9.4));nz(9,(i,u)=>{const a=-3.4+u*3.65,q=[];nz(6,(j,v)=>q.push(18+Math.cos(a)*34*v,-76+Math.sin(a)*22*v+20*v*v));lz(tn_(c,i%2?.12:-.18),4,...q);nz(6,(j,v)=>lz(tn_(c,-.1),1,q[j*2],q[j*2+1],q[j*2]+jz(2),q[j*2+1]+7))});ez('#6c4428',16,-73,3);ez('#6c4428',21,-73,3)},
bambus(c){c=c||'#5c8c44';nz(9,i=>{const x=-26+i*6.4+jz(2),h=rnd(84,140),n=jz(7);nz(9,(j,u)=>{lz(tn_(c,i%3?.02:-.22),2.8,x+n*u*u,-h*u,x+n*((j+1)/8)**2,-h*(j+1)/8+1);rz(tn_(c,.3),x+n*u*u-1.5,-h*u,3,1)});nz(9,()=>{const u=rnd(.45,1);lz(tn_(c,rnd(-.2,.2)),1.6,x+n*u*u,-h*u,x+n*u*u+jz(13),-h*u+rnd(1,7))})})},
kirsche(c){c=c||'#f0a4bc';pz('#3c2c30',-5,1,-3,-30,-22,-52,-18,-55,0,-40,18,-60,22,-57,5,-32,6,1);laub(c,-24,-62,24,15,34);laub(c,22,-68,26,17,38);laub(c,0,-82,26,14,30)},
kiefer(c){c=c||'#2c5444';lz('#5c4034',5,0,1,6,-24,-4,-46,8,-70);lz('#5c4034',3,2,-32,26,-44);lz('#5c4034',3,-2,-48,-26,-56);for(const [x,y,a] of[[28,-48,19],[-28,-60,20],[8,-74,24],[-4,-92,14]]){ez(tn_(c,-.3),x,y+3,a,5);laub(c,x,y,a,6.5,18)}},
akazie(c){c=c||'#7c8c3c';lz('#5c4430',4,0,1,2,-30,-18,-56);lz('#5c4430',3,2,-30,20,-58);lz('#5c4430',2.4,1,-34,3,-60);laub(c,0,-64,46,8,44);laub(c,8,-71,28,5,20)},
baobab(c){c=c||'#7c8c4c';pz('#8c7460',-17,1,-14,-46,-30,-66,-24,-68,-8,-54,-4,-74,2,-74,6,-54,24,-70,28,-66,14,-44,17,1);pz('#6c5848',-17,1,-14,-46,-6,-46,-7,1);for(const [x,y] of[[-28,-70],[-2,-79],[27,-72]])laub(c,x,y,13,7,14)},
zypresse(c){c=c||'#2c4834';ez(tn_(c,-.25),0,-44,9,46);laub(c,0,-44,8,46,40);rz('#4c3828',-1.5,-3,3,4)},
totbaum(c){c=c||'#4c4040';lz(c,6,0,1,-2,-34,6,-62);lz(c,3.4,-2,-34,-24,-56,-30,-74);lz(c,3,2,-46,24,-66);lz(c,2,-20,-52,-36,-58);lz(c,1.8,6,-62,-2,-84);lz(c,1.8,6,-62,18,-82);lz(c,1.4,24,-66,34,-66)},
weide(c){c=c||'#6c8c4c';pz('#4c3c30',-6,1,-5,-42,-14,-56,0,-50,12,-58,6,-40,7,1);laub(c,0,-68,32,14,26);nz(26,()=>{const x=jz(33);lz(tn_(c,jz(.2)),1.6,x,-64,x+jz(3),-rnd(12,40))})},
farnbaum(c){c=c||'#4c8c4c';lz('#4c3830',5,0,1,2,-50);nz(11,(i,u)=>{const a=-3.3+u*3.5,q=[];nz(6,(j,v)=>q.push(2+Math.cos(a)*32*v,-51+Math.sin(a)*15*v+15*v*v));lz(tn_(c,i%2?.15:-.15),3,...q)})},
kaktus(c){c=c||'#4c7c4c';rz(c,-4,-58,8,59);rz(tn_(c,-.25),-4,-58,3,59);lz(c,5.5,-4,-26,-16,-28,-16,-44);lz(c,5.5,4,-34,16,-36,16,-52)},
mais(c){c=c||'#8c9c3c';nz(8,i=>{const x=-28+i*8;lz(tn_(c,-.2),2,x,1,x+jz(2),-44);nz(5,j=>lz(tn_(c,jz(.2)),2,x,-8-j*8,x+(j%2?11:-11),-14-j*8));ez('#d8b048',x+3,-25,2.4,5)})},
schilf(c){c=c||'#8c9450';nz(24,()=>{const x=jz(26),h=rnd(14,36);lz(tn_(c,jz(.25)),1.4,x,2,x+jz(6),-h);if(rnd()<.35)ez('#5c3c28',x+2,-h,1.7,4.5)})},
gestruepp(c){c=c||'#5c6c3c';laub(c,0,-6,18,9,22);laub(c,16,-4,12,6,12)},
fels(c){c=c||'#7c786c';pz(c,-20,2,-16,-14,-4,-20,10,-17,20,-4,22,2);pz(tn_(c,-.28),-20,2,-16,-14,-4,-20,-6,2);pz(tn_(c,.2),-4,-20,10,-17,2,-11)},
// ---- Ostasien
pagode(c){c=c||'#7c3428';nz(5,i=>{const y=-8-i*25,b=52-i*7;rz('#4c2c24',-b*.36,y-19,b*.72,20);rz(tn_('#e0d4bc',-.1),-b*.33,y-16,b*.66,13);nz(4,(j,u)=>rz(c,-b*.36+u*b*.68,y-18,b*.045+1,18));rz('#2c1c1c',-b*.07,y-14,b*.14,12);if(i<3)lichtz(0,y-8,8);dachO('#3c4450',y-18,b*1.12,9)});rz('#8c8070',-26,-8,52,9);lz('#c8a048',2,0,-140,0,-166);ez('#c8a048',0,-150,3,1.4);ez('#c8a048',0,-156,2.4,1.2)},
torii(c){c=c||'#c03c24';rz(tn_(c,-.1),-29,-72,6,73);rz(tn_(c,-.1),23,-72,6,73);rz(tn_(c,.25),ZR>0?-24.5:-29,-72,1.5,73);rz(tn_(c,.25),ZR>0?27.5:23,-72,1.5,73);rz(c,-36,-60,72,5);pz(c,-46,-80,0,-75,46,-80,44,-72,-44,-72);pz('#2c2428',-47,-84,0,-79,47,-84,46,-79,0,-75,-46,-79);rz('#2c2428',-30,-5,8,6);rz('#2c2428',22,-5,8,6);rz('#e8d8a8',-5,-72,10,12)},
burgjp(c){pz('#8c8478',-62,1,-48,-34,48,-34,62,1);nz(50,()=>{const x=jz(50),y=-rnd(32);rz(tn_('#8c8478',jz(.2)),x,y,rnd(4,8),2.6)});nz(4,i=>{const y=-34-i*24,b=88-i*18;rz('#e8e4d8',-b*.42,y-18,b*.84,19);rz('#c4c0b8',ZR>0?-b*.42:b*.14,y-18,b*.28,19);nz(5-i,(j,u)=>rz('#2c2830',(u-.5)*b*.6-2,y-13,4,8));dachO('#40505c',y-17,b,10);if(i===1||i===0)pz('#40505c',-13,y-17,0,y-33,13,y-17)});ez('#d8b048',-9,-133,2.4,4);ez('#d8b048',9,-133,2.4,4)},
halleost(c){c=c||'#9c3428';rz('#8c8478',-58,-8,116,9);rz('#5c3028',-50,-44,100,37);nz(8,(i,u)=>rz(c,-50+u*96,-44,4.4,37));nz(7,(i)=>{rz(i===3?'#1c1418':'#d8c498',-44+i*13.7,-40,8.6,31);if(i!==3)nz(3,j=>rz('#5c3028',-44+i*13.7,-33+j*9,8.6,1))});rz('#2c6c5c',-52,-49,104,5);nz(9,(i,u)=>rz('#d8b048',-49+u*94,-48,3,3));dachO('#6c5c3c',-48,128,22);lichtz(0,-22,18)},
mauercn(c){c=c||'#9c9078';const w=ZC.canvas.width/ZS;nz(Math.ceil(w/110)+1,i=>{const x=-ZX/ZS+i*110+10,y=-14-(i%2)*10,y2=-14-((i+1)%2)*10;pz(c,x,6,x,y,x+112,y2,x+112,6);pz(tn_(c,-.2),x,6,x,y+9,x+112,y2+9,x+112,6);nz(14,j=>rz(c,x+j*8,lerp(y,y2,j/14)-4,4.4,5));quader(tn_(c,.04),x-14,y-26,28,46);zinnen(tn_(c,.04),x-15,y-25,31,4,5);fensterz(x,y-15,4,7);fensterz(x+8,y-15,4,7);fensterz(x-8,y-15,4,7)})},
torcn(c){quader('#8c7c68',-72,-52,144,53);rz('#1c1418',-11,-34,22,35);ez('#1c1418',0,-34,11,11);zinnen('#8c7c68',-73,-52,146,5,5);rz('#9c3428',-46,-78,92,27);nz(8,(i,u)=>rz('#5c1c1c',-46+u*89,-78,3,27));nz(7,i=>rz('#d8b878',-41+i*12.7,-73,7,14));dachO('#c09030',-76,118,17);rz('#9c3428',-32,-104,64,14);dachO('#c09030',-102,88,15)},
jurte(c){c=c||'#e0d8c4';pz(c,-32,1,-32,-24,32,-24,32,1);pz(tn_(c,-.1),-35,-23,-8,-45,8,-45,35,-23);pz(tn_(c,-.28),ZR>0?-32:32,1,ZR>0?-32:32,-24,ZR*-8,-44,ZR*-13,1);rz('#a83c28',-32,-25,64,3);rz('#a83c28',-33,-12,66,1.6);rz('#a8582c',-8,-21,16,22);rz('#d8a840',-1,-21,2,22);rz('#4c4038',-8,-47,16,3);nz(3,i=>ez('#a8a4a0',2+i*3,-52-i*8,3+i,3+i))},
laterne(c){rz('#7c7870',-3,-22,6,23);rz('#8c887c',-8,-27,16,5);rz('#ffc868',-5,-37,10,10);rz('#8c887c',-6,-38,2,11);rz('#8c887c',4,-38,2,11);pz('#6c6860',-13,-37,0,-46,13,-37);lichtz(0,-32,18)},
lampion(c){c=c||'#d83c28';lz('#2c2028',1.4,-34,-96,34,-92);nz(4,i=>{const x=-26+i*17;ez(c,x,-84+(i%2)*2,6,7);ez(tn_(c,.4),x+1,-84+(i%2)*2,3,5);rz('#d8a840',x-3,-92+(i%2)*2,6,2);rz('#d8a840',x-1,-77,2,5);lichtz(x,-84,15,'#ff7038')})},
buddha(c){c=c||'#8c7c5c';pz(c,-44,1,-40,-14,-24,-20,-26,-48,-10,-56,10,-56,26,-48,24,-20,40,-14,44,1);ez(c,0,-68,13,15);ez(tn_(c,-.25),0,-80,7,5);pz(tn_(c,-.25),-44,1,-40,-14,-24,-20,-26,-48,-10,-56,-6,1);rz(tn_(c,-.5),-7,-68,5,1.6);rz(tn_(c,-.5),3,-68,5,1.6);lz(tn_(c,-.3),1.4,-16,-44,0,-30,16,-46);ez(tn_(c,.2),0,-12,11,5)},
dschunke(c){c=c||'#a84c28';pz('#5c3c28',-48,-2,-40,-13,30,-13,46,-22,50,-22,40,2,-40,2);for(const [x,h,b] of[[-22,46,20],[8,62,26]]){rz('#3c2c24',x-1,-h-14,2,h+4);pz(c,x-b*.5,-14-h*.9,x+b*.6,-14-h,x+b*.8,-18,x-b*.6,-17);nz(5,i=>lz(tn_(c,-.35),1.2,x-b*.55,-18-i*h*.18,x+b*.7,-20-i*h*.19))}},
// ---- Suedasien und Orient
kuppel(c){c=c||'#e8e0d0';rz(tn_(c,-.12),-74,-9,148,10);quader(c,-44,-48,88,40,.16);pz(tn_(c,-.1),-13,-9,-13,-34,0,-44,13,-34,13,-9);pz('#4c4450',-9,-9,-9,-32,0,-40,9,-32,9,-9);for(const x of[-31,31]){pz('#5c5460',x-6,-31,x-6,-39,x,-44,x+6,-39,x+6,-31);pz('#5c5460',x-6,-12,x-6,-20,x,-25,x+6,-20,x+6,-12)}rz(tn_(c,-.08),-17,-56,34,9);kuppelz(c,0,-55,20,24,1);lz('#d8a840',1.6,0,-88,0,-98);for(const x of[-32,32]){rz(c,x-7,-54,14,7);kuppelz(c,x,-54,8,9,1)}for(const x of[-68,68]){rz(c,x-4,-74,8,66);rz(tn_(c,-.2),ZR>0?x-4:x+1,-74,3,66);for(const y of[-30,-52,-74])rz(tn_(c,.1),x-6,y,12,2.4);kuppelz(c,x,-75,5,7,1)}},
moschee(c){c=c||'#c8b494';const d=ZT?'#3c8494':'#4c9aa4';quader(c,-52,-40,104,41,.2);nz(5,i=>{const x=-40+i*20;pz('#2c2430',x-6,1,x-6,-20,x,-28,x+6,-20,x+6,1);rz(d,x-8,-34,16,3)});rz(tn_(c,-.1),-22,-49,44,10);kuppelz(d,0,-48,23,25,0);lz('#d8a840',1.6,0,-72,0,-82);ez('#d8a840',0,-84,2.6);for(const x of[-60,60]){rz(c,x-4,-92,8,93);rz(tn_(c,-.24),ZR>0?x-4:x+1,-92,3,93);rz(tn_(c,.16),x-6.5,-72,13,4);rz(d,x-4,-60,8,3);pz(d,x-5,-92,x,-110,x+5,-92)}},
basar(c){quader('#b8986c',-46,-50,92,51);nz(3,i=>{const x=-30+i*30;pz('#3c2820',x-10,1,x-10,-22,x,-32,x+10,-22,x+10,1);pz(['#a83028','#2c6c84','#c88c28'][i],x-13,-24,x+13,-24,x+17,-15,x-17,-15);nz(4,j=>ez(['#d8a030','#c84028','#6c8c38'][(i+j)%3],x-7+j*4.6,-2,3))});zinnen('#b8986c',-46,-50,92,4,5)},
torindien(c){c=c||'#b8683c';nz(8,i=>{const y=-34-i*11,b=70-i*7.4;rz(tn_(c,i%2?-.08:.08),-b/2,y-11,b,12);rz(tn_(c,-.32),-b/2,y-1,b,2);nz(7,(j,u)=>{const x=(u-.5)*b*.86;ez(['#d8b048','#4c8c84','#d8c8a8','#a83c3c'][(i+j)%4],x,y-6,2.4,3.8)})});quader('#a89070',-40,-34,80,35);rz('#1c1418',-10,-26,20,27);rz('#d8b048',-12,-126,24,4);nz(5,(i,u)=>pz('#d8b048',-12+u*22,-125,-10.5+u*22,-134,-9+u*22,-125))},
burgin(c){c=c||'#c08450';quader(c,-74,-46,148,47);for(const x of[-66,-22,22,66]){quader(tn_(c,.05),x-13,-62,26,63);ez(tn_(c,.05),x,-60,14,4);rz(tn_(c,.15),x-15,-70,30,8);kuppelz(tn_(c,.1),x,-70,11,11,0);fensterz(x,-50,5,8)}zinnen(c,-74,-46,148,4,6);pz('#2c1c1c',-9,1,-9,-24,0,-34,9,-24,9,1)},
stupa(c){c=c||'#c09c5c';rz(tn_(c,-.2),-44,-8,88,9);rz(tn_(c,-.06),-36,-16,72,9);nz(13,(i,u)=>{const b=30*(1-u)**1.15+1.4;rz(tn_(c,(i%2?-.1:.06)),-b,-18-i*6,b*2,6.4)});pz(tn_(c,.3),-3,-94,0,-122,3,-94);for(const x of[-40,40])pz(c,x-6,-8,x,-34,x+6,-8)},
prasat(c){c=c||'#8c8470';rz(tn_(c,-.15),-78,-8,156,9);quader(c,-70,-24,140,17);nz(12,(i,u)=>rz('#2c2828',-66+u*128,-20,4,12));for(const [x,h,b] of[[-56,56,15],[56,56,15],[-30,66,17],[30,66,17],[0,96,22]])nz(9,(i,u)=>{const q=b*Math.pow(1-u*.92,.62);ez(tn_(c,(i%2?-.14:.06)),x,-22-(h-22)*u,q,(h-22)/11);rz(tn_(c,-.3),x-q*.9,-20-(h-22)*u,q*1.8,1)});pz('#1c1c1c',-6,-8,-6,-24,0,-31,6,-24,6,-8)},
candi(c){c=c||'#6c685c';nz(6,i=>{const y=-i*11,b=130-i*18;quader(tn_(c,i%2?.04:-.06),-b/2,y-11,b,12);nz(6-i,(j,u)=>{const x=((6-i)>1?u-.5:0)*b*.8;ez(tn_(c,.1),x,y-14,4.4,5);lz(tn_(c,.1),1.4,x,-19+y,x,y-23)})});ez(tn_(c,.08),0,-72,13,13);lz(tn_(c,.08),4,0,-84,0,-100)},
pfahlhaus(c){for(const x of[-26,-9,9,26])rz('#5c4430',x-1.6,-24,3.2,26);rz('#8c6c44',-32,-46,64,23);nz(12,(i,u)=>rz('#6c5034',-32+u*62,-46,1.4,23));rz('#2c2020',-6,-42,12,18);pz('#a08850',-46,-42,-22,-84,22,-84,46,-42);pz('#7c6838',-46,-42,-22,-84,ZR*-4,-84,ZR*-6,-42);pz('#a08850',-22,-84,-32,-96,-14,-84);pz('#a08850',22,-84,32,-96,14,-84);nz(6,i=>lz('#7c6838',1,-42+i*4,-48-i*6,42-i*4,-48-i*6))},
rumah(c){pz('#8c3c24',-64,-76,-30,-46,30,-46,64,-76,34,-58,0,-52,-34,-58);pz('#5c4030',-60,-73,-30,-44,30,-44,60,-73,30,-52,-30,-52);rz('#a06c3c',-27,-46,54,26);nz(5,i=>{rz(['#a83028','#e8d8a8','#2c2428'][i%3],-25+i*10.6,-42,7,16)});for(const x of[-24,-8,8,24])rz('#4c3428',x-2,-20,4,21)},
persien(c){c=c||'#c8b088';rz(tn_(c,-.12),-90,-10,180,11);nz(8,(i,u)=>{const x=-80+u*156,h=i===3?44:i===5?60:88;rz(c,x-3.4,-10-h,7,h);rz(tn_(c,-.26),ZR>0?x-3.4:x+.8,-10-h,2.6,h);rz(tn_(c,.1),x-5,-14,10,4);if(h>80){pz(tn_(c,.08),x-9,-104,x-7,-98,x+7,-98,x+9,-104,x+5,-110,x-5,-110)}});pz(c,-30,-10,-30,-46,-14,-46,-14,-38,14,-38,14,-46,30,-46,30,-10,14,-10,14,-32,-14,-32,-14,-10)},
zikkurat(c){c=c||'#b08c5c';nz(4,i=>{const y=-i*20,b=170-i*38;pz(tn_(c,i%2?.05:-.05),-b/2,y,-b/2+5,y-20,b/2-5,y-20,b/2,y);nz(12-i*2,(j,u)=>rz(tn_(c,-.2),(u-.5)*b*.9,y-18,3,17))});rz('#2c5c8c',-20,-96,40,17);rz('#d8b048',-20,-97,40,2.6);rz('#1c1c28',-5,-92,10,13);pz(tn_(c,.2),-12,0,-6,-80,6,-80,12,0);nz(16,(i,u)=>rz(tn_(c,-.05),-11+u*5,-u*78,22-u*10,1.2))},
ischtar(c){for(const x of[-46,24])quader('#2c5494',x,-86,24,87,.24);rz('#2c5494',-24,-70,50,26);zinnen('#2c5494',-47,-86,26,3,6);zinnen('#2c5494',23,-86,26,3,6);zinnen('#2c5494',-24,-70,50,3,5);pz('#1c1420',-14,1,-14,-34,-9,-43,0,-47,9,-43,14,-34,14,1);nz(3,i=>{for(const x of[-41,29]){rz('#d8a848',x,-72+i*21,13,5);rz('#d8a848',x+11,-75+i*21,4,4)}});nz(2,i=>rz('#e8d8a8',-47,-80+i*42,96,2))},
// ---- Mittelmeer und Nil
pyramide(c){c=c||'#d0b078';pz(c,-90,3,0,-86,90,3);pz(tn_(c,-.3),0,-86,ZR*-90,3,ZR*14,3);nz(16,i=>{const u=(i+1)/17,b=90*u;lz(tn_(c,-.1),.8,-b,-86+u*89,b,-86+u*89)});pz(tn_(c,.35),-8,-78,0,-86,8,-78)},
sphinx(c){c=c||'#c8a468';pz(c,-52,1,-50,-22,-30,-34,14,-34,20,-26,58,-14,60,1);pz(c,-2,-30,-4,-58,4,-70,22,-70,30,-58,30,-30);pz('#4c7494',1,-32,-4,-58,4,-70,10,-66,8,-34);nz(4,i=>rz('#d8b048',-2,-60+i*7,10,2));rz(tn_(c,-.4),16,-58,4,2);rz(tn_(c,-.4),24,-58,4,2);rz(tn_(c,-.4),18,-47,9,1.4)},
obelisk(c){c=c||'#c89c78';pz(c,-7,1,-5,-94,0,-104,5,-94,7,1);pz(tn_(c,-.28),-7,1,-5,-94,0,-104,-1,1);pz('#e8c860',-5,-94,0,-104,5,-94);nz(13,i=>rz(tn_(c,-.35),-2+jz(1),-88+i*6.6,3,3))},
tempelnil(c){c=c||'#c8a46c';for(const s of[-1,1]){pz(c,s*16,1,s*18,-74,s*52,-74,s*62,1);pz(tn_(c,-.22),s*(s*ZR>0?18:52),-74,s*(s*ZR>0?24:44),-74,s*(s*ZR>0?24:52),1,s*(s*ZR>0?16:62),1);rz(tn_(c,.15),s>0?16:-54,-78,38,5);nz(5,i=>{rz(['#a84c2c','#2c6c8c','#4c7c4c'][i%3],s>0?26+i*5:-48+i*5,-60+(i%2)*16,3,11)});rz('#6c4c34',s*38-1,-108,2,40);pz('#c83c28',s*38,-108,s*38+13,-104,s*38,-99)}rz(tn_(c,-.08),-16,-44,32,46);rz('#1c1418',-9,-36,18,37);rz('#2c6c8c',-16,-46,32,4)},
koloss(c){c=c||'#b89468';rz(tn_(c,-.2),-24,-10,48,11);pz(c,-18,-10,-18,-46,-22,-52,-16,-76,16,-76,22,-52,18,-46,18,-10);ez(c,0,-86,9,11);pz('#4c7494',-13,-74,-11,-94,0,-100,11,-94,13,-74,8,-76,8,-88,-8,-88,-8,-76);rz(tn_(c,-.35),-2,-46,3,36);lz(tn_(c,-.3),2,-14,-70,-8,-48,-6,-46)},
tempelgr(c){c=c||'#e0d8c8';nz(3,i=>rz(tn_(c,-.06*i),-60-i*4,-10+i*3.4,120+i*8,4));rz('#4c4450',-52,-56,104,46);nz(8,(i,u)=>{const x=-52+u*104;rz(c,x-4,-56,8,46);rz(tn_(c,-.25),ZR>0?x-4:x+1,-56,3,46);rz(tn_(c,.1),x-5.4,-58,10.8,3)});rz(c,-60,-66,120,9);nz(9,(i,u)=>rz(tn_(c,-.24),-56+u*108,-64,4,5));pz(tn_(c,-.05),-63,-66,0,-88,63,-66);pz('#a8584c',-50,-68,0,-84,50,-68);nz(5,(i,u)=>ez(c,-28+u*56,-70.5-(1-Math.abs(u-.5)*2)*5,3,4))},
kolosseum(c){c=c||'#c8b08c';const w=ZC.canvas.width/ZS;nz(3,j=>{const y=-j*32;rz(tn_(c,-.05*j),-ZX/ZS,y-32,w,33);rz(tn_(c,.18),-ZX/ZS,y-32,w,3);for(let x=-ZX/ZS+4;x<w-ZX/ZS;x+=22){rz('#3c2c2c',x+3,y-18,12,18);ez('#3c2c2c',x+9,y-18,6,6);rz(tn_(c,.1),x-2.4,y-30,4,30)}})},
tribuene(c){const w=ZC.canvas.width/ZS,F=['#a83c30','#d8c8a0','#4c6c8c','#c88c3c','#6c4c6c','#4c6c4c'];nz(5,j=>{const y=-6-j*15;rz(tn_('#a08c70',-.12*(j%2)),-ZX/ZS,y-12,w,16);for(let x=-ZX/ZS+(j%2)*4;x<w-ZX/ZS;x+=rnd(6,9)){if(rnd()<.12)continue;const f=tn_(F[rnd(6)|0],jz(.2));rz(f,x,y-9,6,7);ez(tn_('#c8987c',jz(.35)),x+3,y-12,2.4,2.6);if(rnd()<.14)lz('#c8987c',1.4,x+1,y-8,x-1,y-17)}})},
aquaedukt(c){c=c||'#b8a488';const w=ZC.canvas.width/ZS;for(const [y,h,b] of[[-44,48,30],[-68,24,15]]){rz(c,-ZX/ZS,y-7,w,8);for(let x=-ZX/ZS;x<w-ZX/ZS+30;x+=b){rz(c,x-3,y,6,h);pz(c,x+3,y,x+b-3,y,x+b-3,y+7,x+b*.72,y+2.4,x+b*.28,y+2.4,x+3,y+7);rz(tn_(c,-.24),ZR>0?x-3:x+1,y,2.4,h)}}},
galeere(c){c=c||'#c84c30';pz('#6c4430',-62,-14,-54,-9,46,-9,58,-28,64,-26,52,1,-50,1);nz(12,i=>lz('#a88458',1.2,-40+i*7,-5,-47+i*7,8));rz('#4c3428',-1,-64,2.4,56);pz(c,-26,-58,26,-58,30,-22,20,-17,-20,-17,-30,-22);nz(3,i=>rz('#e8dcc0',-18+i*14,-58,6,40));ez('#e8e0d0',50,-17,2)},
fanal(c){rz('#4c3c30',-2,-52,4,53);pz('#5c4c3c',-9,-60,9,-60,5,-50,-5,-50);flammez(0,-60,1.4)},
// ---- Europa
palisade(c){c=c||'#7c5c40';const w=ZC.canvas.width/ZS;for(let x=-ZX/ZS;x<w-ZX/ZS;x+=6){const h=30+jz(2.4),f=tn_(c,jz(.16));pz(f,x,3,x,-h,x+3,-h-6,x+6,-h,x+6,3);rz(tn_(f,-.3),ZR>0?x:x+4,-h,1.6,h+3)}rz(tn_(c,-.35),-ZX/ZS,-22,w,2.4)},
wachturm(c){c=c||'#7c5c40';for(const x of[-14,12])rz(c,x,-50,3,51);lz(tn_(c,-.2),2,-13,-2,13,-44);lz(tn_(c,-.2),2,13,-2,-13,-44);rz(tn_(c,-.1),-19,-62,38,13);nz(6,(i,u)=>rz(tn_(c,-.35),-19+u*36,-62,1.4,13));rz('#2c2020',-15,-74,30,12);satteld('#8c7044',0,-73,42,17)},
langhaus(c){c=c||'#7c5c3c';pz(tn_(c,-.1),-58,1,-58,-18,58,-18,58,1);nz(16,(i,u)=>rz(tn_(c,jz(.2)-.1),-58+u*110,-18,5,19));pz('#8c7c4c',-68,-10,-50,-50,-16,-56,16,-56,50,-50,68,-10);nz(60,()=>{const u=rnd(),y=-14-u*36;rz(tn_('#8c7c4c',jz(.22)),jz(60-u*24),y,rnd(4,9),1.4)});lz('#5c3c28',3,-68,-10,-46,-64);lz('#5c3c28',3,68,-10,46,-64);pz('#c8903c',-46,-64,-54,-70,-48,-58);pz('#c8903c',46,-64,54,-70,48,-58);rz('#2c1c1c',-8,-17,16,18);lichtz(0,-9,14)},
runenstein(c){c=c||'#8c8c88';pz(c,-15,2,-17,-34,-8,-50,8,-52,17,-36,15,2);pz(tn_(c,-.25),-15,2,-17,-34,-8,-50,-7,2);lz('#a83828',1.8,-9,-4,-10,-32,-3,-43,6,-42,10,-32,8,-8);nz(6,i=>lz('#a83828',1.2,-5+(i%2)*6,-34+i*4.4,-2+(i%2)*6,-31+i*4.4))},
drachenboot(c){c=c||'#c03c30';pz('#5c3c28',-58,-28,-54,-10,-36,-6,36,-6,54,-10,58,-30,54,-32,46,1,-46,1,-62,-26);ez('#5c3c28',59,-32,4,3);nz(9,i=>{ez(['#c8a038','#a83028','#2c4c6c'][i%3],-32+i*8,-8,4.2);ez('#d0d0c8',-32+i*8,-8,1.2)});rz('#4c3428',-1.2,-66,2.4,60);pz(c,-26,-62,26,-62,28,-24,-28,-24);nz(3,i=>rz('#e8dcc4',-21+i*17,-62,7,38))},
steinkreis(c){c=c||'#8c8c84';nz(4,i=>{const x=-60+i*30;quader(tn_(c,jz(.1)),x,-52-jz(3),12,54);if(i%2===0)quader(tn_(c,.06),x-3,-62,46,10)});quader(tn_(c,-.1),66,-34,11,35)},
burg(c){c=c||'#8c8880';quader(c,-62,-44,124,45);zinnen(c,-62,-44,124,5,6);for(const [x,h,b] of[[-62,72,26],[62,66,26],[0,98,34]]){quader(tn_(c,.04),x-b/2,-h,b,h+1);zinnen(tn_(c,.04),x-b/2-2,-h,b+4,4.4,6);fensterz(x,-h+16,4,9,rnd()<.4);fensterz(x,-h+40,4,9,rnd()<.4)}pz('#5c3a34',-79,-77,-62,-104,-45,-77);pz('#1c1418',-8,1,-8,-20,0,-28,8,-20,8,1);rz('#3c2c28',-1,-116,1.6,18);pz('#a8282c',0,-116,16,-112,0,-107)},
ruine(c){c=c||'#8c887c';pz(c,-50,2,-50,-52,-44,-60,-38,-50,-30,-54,-26,-38,-14,-34,-10,-20,6,-16,10,2);nz(26,()=>rz(tn_(c,jz(.22)),-48+rnd(30),-rnd(44),rnd(4,8),2.4));fensterz(-38,-34,7,14);pz(c,30,2,30,-40,36,-44,40,-34,46,2);nz(9,()=>ez(tn_(c,jz(.2)),jz(50),1,rnd(3,7),rnd(2,4)))},
kathedrale(c){c=c||'#8c8890';quader(c,-26,-86,52,87);for(const x of[-38,26]){quader(tn_(c,.03),x,-104,14,105);pz(tn_('#5c6470',.0),x-2,-104,x+7,-146,x+16,-104);fensterz(x+7,-88,5,16);fensterz(x+7,-54,5,18)}satteld('#5c6470',0,-86,50,26);ez('#2c2434',0,-66,13);nz(8,i=>ez(['#d84c4c','#4c8cd8','#e8b840','#58b070'][i%4],Math.cos(i*.785)*8,-66+Math.sin(i*.785)*8,2.8));lichtz(0,-66,16,'#c08cd8');pz('#1c141c',-10,1,-10,-20,0,-32,10,-20,10,1);for(const x of[-20,17])fensterz(x+1.6,-40,4,20);nz(3,i=>{for(const s of[-1,1])lz(c,3,s*40,-60+i*14,s*(54+i*3),-34+i*14)})},
fachwerk(c){const f=c||wahl_(['#d8ccb0','#c8a884','#d0c4a8']);const h=56+jz(8);rz(f,-26,-h,52,h+1);rz(tn_(f,-.18),ZR>0?-26:8,-h,18,h+1);nz(4,(i,u)=>rz('#4c3028',-26+u*49,-h,3,h+1));nz(4,(i,u)=>rz('#4c3028',-26,-h+u*(h-4),52,3));lz('#4c3028',2.4,-25,-h+18,-10,-h+34);lz('#4c3028',2.4,25,-h+18,10,-h+34);satteld('#8c4430',0,-h,56,34);nz(2,i=>{for(const x of[-15,15])fensterz(x,-h+9+i*20,8,9,rnd()<.5,0)});rz('#4c3028',-6,-20,12,21);fensterz(0,-h-14,6,8,0,0)},
muehle(c){pz('#c8c0ac',-17,1,-12,-52,12,-52,17,1);pz('#a09884',ZR>0?-17:17,1,ZR>0?-12:12,-52,ZR*-3,-52,ZR*-4,1);kuppelz('#6c4c38',0,-52,13,12,0);fensterz(0,-30,5,8,0,0);rz('#4c3428',-4,-14,8,15);nz(4,i=>{const a=.5+i*1.571,x=Math.cos(a)*40,y=Math.sin(a)*40;lz('#4c3428',2,0,-54,x,-54+y);const n=[-Math.sin(a)*8,Math.cos(a)*8];pz('#d8ccb0',x*.2,-54+y*.2,x,-54+y,x+n[0],-54+y+n[1],x*.2+n[0],-54+y*.2+n[1])})},
zelt(c){c=c||wahl_(['#c8b898','#a83c34','#3c5c84','#d0c4a0']);pz(c,-34,1,-22,-30,0,-52,22,-30,34,1);nz(3,i=>{const a=-24+i*20;pz(tn_(c,-.24),a,1,a*.66,-30,0,-52,a*.66+6,-30,a+10,1)});pz('#2c2020',-7,1,0,-30,7,1);rz('#4c3828',-1,-62,2,12);pz('#d8a840',1,-62,14,-58,1,-54)},
banner(c){c=c||wahl_(['#a82c28','#2c4c84','#c8942c','#3c6c44']);rz('#4c3828',-1.4,-88,2.8,89);pz(c,1.4,-86,22,-82,20,-66,24,-52,1.4,-52);pz(tn_(c,.4),6,-76,14,-74,14,-62,6,-62)},
nobori(c){c=c||wahl_(['#e8e0d0','#a82c28','#2c3c6c']);nz(3,i=>{const x=-22+i*22;rz('#3c2c28',x-1,-92,2,93);rz(c,x+1,-90,11,54);ez(tn_(c,-.6),x+6.5,-78,3.6);rz(tn_(c,-.4),x+3,-68,7,2);rz(tn_(c,-.4),x+3,-60,7,2)})},
fahnenrot(c){c=c||wahl_(['#a82c28','#a82c28','#c8882c','#2c4c7c','#3c6c44','#6c2c5c','#d8d0bc']);nz(4,i=>{const x=-36+i*24;rz('#3c2c28',x,-78-i%2*8,1.8,79+i%2*8);pz(c,x+2,-77-i%2*8,x+18,-70-i%2*8,x+2,-62-i%2*8)})},
kirche(c){quader('#d8d0c0',-34,-32,60,33,.16);satteld('#5c4440',-6,-32,64,22);rz('#d8d0c0',18,-62,18,63);rz('#b0a898',ZR>0?18:29,-62,7,63);pz('#5c4440',15,-62,27,-96,39,-62);lz('#d8a840',1.6,27,-96,27,-106);lz('#d8a840',1.6,23.6,-102,30.4,-102);fensterz(27,-52,5,9);nz(3,i=>fensterz(-24+i*14,-22,4.6,12,1))},
zwiebel(c){quader(c||'#e8e0d4',-40,-50,80,51,.18);nz(4,i=>{const x=-30+i*20;pz('#3c3440',x-4,-10,x-4,-26,x,-31,x+4,-26,x+4,-10)});const f=['#d8a838','#3c7c9c','#4c8c5c','#d8a838','#a83c3c'];[[-30,14],[30,14],[0,34],[-15,24],[15,24]].forEach(([x,h],i)=>{const b=i===2?10:7;rz('#e0d8cc',x-b*.7,-50-h,b*1.4,h+1);rz('#3c3440',x-1.4,-46-h+6,3,h*.4);kuppelz(f[i],x,-50-h,b*1.1,b*1.5,1);const y=-50-h-b*2.4;lz('#e8c858',1.4,x,y+4,x,y-9);lz('#e8c858',1.2,x-3,y-5,x+3,y-5)})},
isba(c){rz('#6c4c34',-30,-32,60,33);nz(6,i=>{rz(tn_('#6c4c34',-.3),-32,-31+i*5.6,64,1.2);ez('#8c6c4c',-31,-28+i*5.6,2.4)});satteld('#5c5450',0,-32,66,30);for(const x of[-15,12]){rz('#e8dcc0',x-7,-26,14,14);fensterz(x,-24,8,10,1,0)}lz('#c8a058',2,-35,-30,0,-64,35,-30)},
hafen(c){nz(5,i=>rz('#4c3828',-50+i*24,-14,4,20));rz('#6c5038',-56,-17,112,5);nz(3,i=>{const x=-34+i*30;ez('#8c6440',x,-23,6,6.4);rz('#4c3828',x-6,-26,12,1.4);rz('#4c3828',x-6,-21,12,1.4)})},
galeone(c){c=c||'#e0d8c0';pz('#5c3c28',-62,-34,-56,-14,34,-14,50,-26,62,-30,52,4,-46,4);rz('#a8803c',-58,-24,14,2);nz(8,i=>rz('#1c1418',-38+i*10,-9,5,4));for(const [x,h] of[[-34,58],[0,74],[30,56]]){rz('#4c3428',x-1.2,-14-h,2.4,h);nz(3,i=>{const b=17-i*3.4,y=-24-i*h*.27;pz(c,x-b,y-h*.2,x+b,y-h*.2,x+b*1.12+3,y,x-b*.9,y);pz(tn_(c,-.2),x-b,y-h*.2,x-b*.2,y-h*.2,x-b*.2,y,x-b*.9,y)})}pz('#1c1820',0,-92,16,-88,0,-84);lz('#4c3428',2,48,-28,76,-42)},
schaedelfahne(c){rz('#3c2c24',-1.4,-94,2.8,95);pz('#141018',1.4,-92,34,-89,33,-68,1.4,-68);ez('#e8e0d0',16,-83,4.4,4);rz('#e8e0d0',13.6,-80,5,3.4);rz('#141018',13.6,-84,1.8,1.8);rz('#141018',17,-84,1.8,1.8);lz('#e8e0d0',1.4,9,-75,24,-71);lz('#e8e0d0',1.4,9,-71,24,-75)},
bruecke(c){c=c||'#9c9080';const w=ZC.canvas.width/ZS;rz(c,-ZX/ZS,-26,w,12);rz(tn_(c,.16),-ZX/ZS,-34,w,3);for(let x=-ZX/ZS;x<w-ZX/ZS;x+=9)rz(tn_(c,-.08),x,-32,4,7);for(let x=-ZX/ZS;x<w-ZX/ZS+50;x+=52){rz(c,x-6,-16,12,30);pz(c,x+6,-15,x+46,-15,x+46,-2,x+38,-10,x+26,-13,x+14,-10,x+6,-2)}},
kreuze(c){nz(9,i=>{const x=-58+i*14.6,h=rnd(15,23);rz('#5c4c40',x-1.2,-h,2.4,h+2);rz('#5c4c40',x-5,-h*.78,10,2.2)})},
grabsteine(c){c=c||'#7c8088';nz(5,i=>{const x=-44+i*22,h=rnd(14,24);rz(tn_(c,jz(.1)),x-7,-h,14,h+2);ez(tn_(c,.05),x,-h,7,6);rz(tn_(c,-.35),x-4,-h+4,8,1.2);rz(tn_(c,-.35),x-4,-h+8,8,1.2)})},
pfaehle(c){nz(16,i=>{const x=-66+i*8.8+jz(2),h=rnd(38,78);lz('#4c3830',2.4,x,2,x+jz(3),-h);pz('#4c3830',x-2,-h,x+jz(1),-h-8,x+2,-h);if(i%5===2){lz('#2c2028',1.6,x,-h+9,x+12,-h+13);pz('#7c2428',x+1,-h+9,x+13,-h+13,x+11,-h+29,x+6,-h+22,x+2,-h+30)}if(i%6===4){ez('#141018',x+1,-h-8,3.4,2.4);pz('#141018',x+4,-h-9,x+8,-h-8,x+4,-h-7)}})},
galgen(c){rz('#4c3828',-20,-84,4,85);rz('#4c3828',-20,-84,44,4);lz('#4c3828',2.4,-17,-66,-2,-82);lz('#a88c60',1.4,17,-80,17,-58);ZC.strokeStyle='#a88c60';ZC.lineWidth=1;ZC.beginPath();ZC.ellipse(ZX+17*ZS,ZY-53*ZS,3.4*ZS,5*ZS,0,0,7);ZC.stroke()},
kanone(c){pz('#3c3c44',-10,-17,30,-25,31,-19,-8,-9);ez('#3c3c44',-10,-13,5);ez('#5c4430',0,-8,10);ez('#2c2020',0,-8,7);nz(4,i=>lz('#5c4430',1.6,Math.cos(i*.785)*9,-8+Math.sin(i*.785)*9,-Math.cos(i*.785)*9,-8-Math.sin(i*.785)*9));nz(3,i=>ez('#28282e',26+i*7,-2,3.4));ez('#28282e',33,-7,3.4)},
karren(c){rz('#6c4c34',-24,-22,44,12);nz(5,i=>rz('#4c3428',-24+i*10,-22,1.6,12));ez('#5c4030',-12,-8,9);ez('#2c2020',-12,-8,6);ez('#5c4030',12,-8,9);ez('#2c2020',12,-8,6);lz('#6c4c34',2.4,18,-14,42,-4);laub('#c8a858',-2,-26,19,7,16)},
lagerfeuer(c){lz('#4c3428',3.4,-10,0,9,-5);lz('#4c3428',3.4,10,0,-9,-5);flammez(0,-3,1.6);nz(7,(i,u)=>ez('#6c6860',-13+u*26,2,2.8,2))},
// ---- Neuzeit
graben(c){const w=ZC.canvas.width/ZS;rz('#5c4a38',-ZX/ZS,-30,w,36);for(let x=-ZX/ZS;x<w-ZX/ZS;x+=9){rz(tn_('#6c5440',jz(.18)),x,-27,8,32);if(rnd()<.18)rz('#4c3828',x,-30,3,36)}for(let j=0;j<3;j++)for(let x=-ZX/ZS+j*5;x<w-ZX/ZS;x+=13){ez(tn_('#a89470',jz(.14)-.05),x,-31-j*4.4,7,3);rz('#5c4c38',x+5,-32-j*4.4,1.4,3)}},
draht(c){nz(5,i=>{const x=-64+i*32;lz('#4c3c30',2.4,x-6,2,x+6,-24);lz('#4c3c30',2.4,x+6,2,x-6,-24)});nz(3,j=>{const P=[];nz(44,(i,u)=>P.push(-72+u*144,-6-j*7+Math.sin(i*1.4+j)*3.4));lz('#7c7470',1,...P)});nz(26,()=>rz('#a09890',jz(70),-4-rnd(18),1.6,1.6))},
trichter(c){ez('#2c241c',0,2,34,5);ez('#54605c',0,3,24,2.6);nz(9,()=>ez('#5c4c38',jz(38),jz(3),rnd(3,7),2))},
panzer(c){pz('#4c4c40',-54,-6,-46,-28,-18,-36,28,-36,54,-20,58,-8,46,2,-42,2);nz(9,i=>ez('#2c2c28',-40+i*10,-3,4.6));lz('#38382f',3.4,-44,3,48,3);rz('#5c5c4c',-10,-48,26,13);rz('#38382f',14,-44,26,4);nz(6,i=>rz('#2c2c28',-32+i*11,-25,1.6,1.6))},
fabrik(c){quader('#8c5444',-58,-38,116,39);nz(4,i=>pz('#5c4c4c',-58+i*29,-38,-58+i*29,-52,-29+i*29,-38));nz(8,i=>fensterz(-50+i*14.3,-27,8,13,rnd()<.6,0));for(const x of[-40,34]){pz('#7c4a3c',x-5,-38,x-3.4,-104,x+3.4,-104,x+5,-38);nz(6,i=>ez(tn_('#6c6468',jz(.15)),x+i*8,-110-i*6,6+i*2,4+i*1.4))}},
stadt(c){const w=ZC.canvas.width/ZS;for(let x=-ZX/ZS;x<w-ZX/ZS;x+=rnd(18,30)){const h=rnd(40,100),b=rnd(17,27),f=tn_(c||'#5c6474',jz(.14));rz(f,x,-h,b,h+8);rz(tn_(f,-.25),ZR>0?x:x+b*.65,-h,b*.35,h+8);for(let a=x+3;a<x+b-3;a+=5)for(let y=-h+4;y<0;y+=7)rz(rnd()<.45?'#ffd880':tn_(f,-.45),a,y,2.4,3.4)}},
neonstadt(c){const w=ZC.canvas.width/ZS,N=['#40e8ff','#ff50c0','#ffe050','#80ff90'];for(let x=-ZX/ZS;x<w-ZX/ZS;x+=rnd(15,28)){const h=rnd(56,130),b=rnd(14,25);rz(tn_('#241c3c',jz(.2)),x,-h,b,h+8);for(let a=x+2;a<x+b-2;a+=4)for(let y=-h+4;y<0;y+=5)if(rnd()<.42)rz(tn_(N[rnd(4)|0],-.35),a,y,1.8,2);if(rnd()<.6){const n=N[rnd(4)|0],y=-rnd(h*.4,h*.9),k=rnd()<.5;rz(n,x+b*.2,y,k?4:b*.6,k?20:5);lichtz(x+b*.4,y+5,20,n)}}},
turnhalle(c){const w=ZC.canvas.width/ZS,x0=-ZX/ZS;rz('#c8b48c',x0,-120,w,122);rz('#a8703c',x0,-44,w,46);for(let x=x0;x<x0+w;x+=7){rz(tn_('#a8703c',(x*7%3)*.05-.05),x,-44,6,46)}for(let x=x0+12;x<x0+w;x+=92){rz('#5c6c7c',x,-108,56,34);nz(4,i=>rz('#d8e8f0',x+2+i*13.6,-106,11.6,30));lichtz(x+28,-92,34,'#c8e0f0')}for(let x=x0+70;x<x0+w;x+=184){nz(9,i=>rz('#8c5c30',x,-40+i*4.6,30,2));rz('#6c4424',x-2,-44,3,46);rz('#6c4424',x+30,-44,3,46)}},
korb(c){rz('#e8e8e0',-20,-104,40,25);rz('#c83c28',-8,-94,16,1.6);rz('#c83c28',-8,-94,1.6,9);rz('#c83c28',7,-94,1.6,9);rz('#d85c28',-9,-80,18,2.4);nz(5,(i,u)=>lz('#e8e8e8',1,-8+u*16,-78,-5+u*10,-66));rz('#6c7078',-2,-130,4,26)},
matten(c){rz('#2c5c9c',-38,-7,76,8);rz('#4c7cbc',-38,-8,76,2);rz('#2c4c84',-32,-13,64,6);nz(3,i=>rz('#e8e8e8',-20+i*18,-6,2,6))},
kasten(c){pz('#a87440',-20,1,-15,-30,15,-30,20,1);nz(3,i=>rz('#7c5028',-19+i*1.4,-8-i*7.6,38-i*2.8,1.4));rz('#8c4c34',-17,-38,34,8);rz('#b87c5c',-17,-38,34,2)},
wandbank(c){const F=['#2c3c6c','#a83c30','#4c4c54','#e8e4d8','#3c6c4c'];rz('#8c5c30',-54,-15,108,3);rz('#5c3c24',-48,-12,3,13);rz('#5c3c24',45,-12,3,13);nz(6,i=>{const x=-42+i*16.6,f=F[(i*3)%5];rz(f,x-5,-33,10,18);ez(tn_('#d8a888',jz(.3)),x,-38,4.2,4.8);rz(['#3c2c24','#a8804c','#1c1820'][i%3],x-4,-43,8,4);rz('#38343c',x-5,-15,4,14);rz('#38343c',x+1,-15,4,14)});nz(2,i=>{lz('#c8ccd4',1.4,30+i*9,-16,26+i*12,-50)})},
station(c){const w=ZC.canvas.width/ZS,x0=-ZX/ZS;rz('#4c5464',x0,-118,w,20);rz('#5c6474',x0,-24,w,26);for(let x=x0;x<x0+w;x+=74){rz('#6c7484',x,-118,13,120);rz('#8c94a4',x+(ZR>0?10:0),-118,3,120);rz('#40d8f0',x+5,-90,2.4,40);lichtz(x+6,-70,16,'#40d8f0')}rz('#40d8f0',x0,-26,w,1.6)},
kuppelall(c){ZC.strokeStyle='#8c94a8';ZC.lineWidth=2;for(const q of[1,.6,.22]){ZC.beginPath();ZC.ellipse(ZX,ZY,78*q*ZS,78*ZS,0,Math.PI,0);ZC.stroke()}rz('#5c6478',-84,-6,168,8);laub('#4c9c5c',-30,-10,18,9,16);laub('#4c9c5c',24,-12,22,11,16);lichtz(0,-20,40,'#80ffb0')},
rakete(c){pz('#d8d8dc',-10,1,-10,-80,0,-108,10,-80,10,1);pz('#a0a0a8',ZR>0?-10:10,1,ZR>0?-10:10,-80,0,-108,0,1);pz('#c83c30',-10,-18,-24,4,-10,0);pz('#c83c30',10,-18,24,4,10,0);ez('#2c4c6c',0,-72,4.4);rz('#c83c30',-10,-42,20,5)},
krater(c){c=c||'#8c8c94';ez(c,0,2,46,7);ez(tn_(c,-.4),0,1,37,4);ez(tn_(c,-.15),0,3,34,3)},
wrack(c){pz('#6c4c3c',-52,2,-46,-24,-18,-30,-8,-44,26,-42,38,-24,54,-18,52,2);nz(20,()=>rz(tn_('#8c5434',jz(.3)),jz(44),-rnd(24),rnd(4,9),2.4));ez('#241c1c',-28,-2,9);ez('#241c1c',30,-2,9);pz('#1c1c24',-5,-28,1,-39,21,-38,28,-27)},
hochbahn(c){const w=ZC.canvas.width/ZS;rz('#3c4048',-ZX/ZS,-74,w,9);for(let x=-ZX/ZS+20;x<w-ZX/ZS;x+=84){rz('#4c5058',x,-65,9,68);lz('#3c4048',3,x+4,-50,x+28,-66);lz('#3c4048',3,x+4,-50,x-20,-66)}},
// ---- Afrika
rundhuette(c){c=c||'#b0804c';rz(c,-22,-24,44,25);rz(tn_(c,-.28),ZR>0?-22:8,-24,14,25);nz(6,(i,u)=>rz(i%2?'#e0d0a8':'#5c3424',-22+u*38,-16,6,3));rz('#2c1c1c',-6,-18,12,19);pz('#a08c4c',-34,-19,0,-58,34,-19);pz('#7c6c38',0,-58,ZR*-34,-19,ZR*2,-19);nz(4,i=>lz('#7c6c38',1,-29+i*7,-24-i*8,29-i*7,-24-i*8));lz('#5c4430',2,0,-56,0,-66)},
lehm(c){c=c||'#c08c54';quader(c,-56,-42,112,43);for(const [x,h] of[[-44,66],[0,86],[44,66]]){pz(tn_(c,.05),x-13,1,x-9,-h,x-4,-h-9,x+4,-h-9,x+9,-h,x+13,1);pz(tn_(c,-.25),ZR>0?x-13:x+13,1,ZR>0?x-9:x+9,-h,x-ZR*2,-h-7,x-ZR*2,1);nz(4,i=>{for(const d of[-8,0,8])rz('#4c3020',x+d-2,-14-i*15,5,1.8)});ez('#e8e0d0',x,-h-11,2.4,3.4)}nz(11,(i,u)=>pz(c,-56+u*106,-41,-53+u*106,-50,-50+u*106,-41));rz('#3c2418',-6,-20,12,21)},
simbabwe(c){c=c||'#9c8c74';const w=132;pz(c,-66,2,-62,-34,-30,-42,30,-42,62,-34,66,2);nz(130,()=>{const x=jz(60),y=-rnd(38);rz(tn_(c,jz(.2)),x,y,rnd(4,7),1.8)});nz(26,(i,u)=>lz('#5c4c3c',1.2,-54+u*106,-36,-52+u*106,-40));pz(tn_(c,.05),-34,-30,-29,-86,-19,-86,-12,-30);nz(20,i=>rz(tn_(c,-.2),-32+i%3*5,-34-i*2.5,4,1));pz('#2c201c',-4,2,-3,-24,6,-24,8,2)},
palastbenin(c){c=c||'#a84c30';quader(c,-68,-34,136,35);nz(18,(i,u)=>rz(tn_(c,-.24),-66+u*128,-32,3,33));pz('#8c7440',-78,-32,-60,-52,60,-52,78,-32);quader(tn_(c,.05),-15,-60,30,61);pz('#8c7440',-22,-58,0,-96,22,-58);nz(4,i=>rz('#c89838',-12+(i%2)*13,-48+(i>>1)*17,10,13));lz('#c89838',2.4,-8,-78,0,-90,8,-78);rz('#2c1818',-5,-16,10,17);ez('#c89838',0,-99,4,3);lz('#c89838',2,0,-99,12,-108)},
felskirche(c){c=c||'#a8583c';quader(tn_(c,-.35),-66,-14,132,16);pz(c,-14,2,-14,-52,14,-52,14,2);quader(c,-36,-40,72,42);quader(tn_(c,.06),-15,-54,30,56);rz(tn_(c,-.4),-2.4,-49,5,15);rz(tn_(c,-.4),-7,-44,14,5);for(const x of[-27,26]){rz('#2c1818',x-3,-30,6,8);rz('#2c1818',x-3,-15,6,8)}rz('#2c1818',-5,-14,10,16)},
stelen(c){c=c||'#8c8880';for(const [x,h] of[[-30,62],[0,104],[26,44]]){pz(c,x-6,2,x-4.6,-h,x,-h-6,x+4.6,-h,x+6,2);pz(tn_(c,-.26),x-6,2,x-4.6,-h,x,-h-6,x-1,2);nz(h/9|0,i=>{rz(tn_(c,-.35),x-3.6,-8-i*8.6,2.6,3);rz(tn_(c,-.35),x+1.4,-8-i*8.6,2.6,3)})}},
dau(c){pz('#5c3c28',-46,-16,-32,-6,30,-6,50,-20,42,3,-32,3);lz('#4c3428',2.4,-4,-4,2,-54);pz(c||'#e8e0cc',-32,-22,34,-78,20,-12)},
pyrnubien(c){c=c||'#a8704c';for(const [x,h,b] of[[-54,52,22],[0,70,27],[52,44,20]]){pz(c,x-b,2,x-3,-h,x+3,-h,x+b,2);pz(tn_(c,-.3),x,-h,x-ZR*b,2,x+ZR*4,2);nz(9,i=>lz(tn_(c,-.14),.8,x-b*(i+1)/10,-h+h*(i+1)/10,x+b*(i+1)/10,-h+h*(i+1)/10));quader(tn_(c,.08),x+b*.4,-15,14,17)}},
kral(c){nz(26,(i,u)=>{const x=-66+u*132;lz(tn_('#6c4c34',jz(.2)),2.4,x,2,x+jz(5),-rnd(19,30))});nz(3,i=>{const x=-42+i*42;pz('#a08c4c',x-24,-3,x-20,-26,x-9,-38,x+9,-38,x+20,-26,x+24,-3);pz('#7c6c38',x-24,-3,x-20,-26,x-9,-38,x-4,-38,x-5,-3);rz('#2c1c1c',x-5,-14,10,13)})},
// ---- Amerika
stufen(c){c=c||'#a09078';nz(6,i=>{const y=-i*15,b=160-i*22;pz(tn_(c,i%2?.04:-.05),-b/2,y,-b/2+7,y-15,b/2-7,y-15,b/2,y);rz(tn_(c,.2),-b/2+7,y-15,b-14,1.6);nz(9,(j,u)=>rz(tn_(c,-.16),(u-.5)*b*.8,y-10,6,3))});pz(tn_(c,.14),-17,0,-13,-90,13,-90,17,0);nz(24,(i,u)=>rz(tn_(c,-.12),-16+u*3.4,-u*88,32-u*7,1.3));quader('#a84030',-22,-112,44,23);rz('#1c1418',-6,-106,12,17);rz('#e0d0a8',-26,-120,52,9);nz(5,(i,u)=>rz('#2c7c74',-22+u*40,-118,4,5))},
sonnentor(c){c=c||'#9c8c78';quader(c,-34,-52,68,53);rz('#241c1c',-9,-32,18,33);rz(tn_(c,-.2),-34,-46,68,2);ez(tn_(c,.25),0,-41,7,6);nz(12,(i,u)=>lz(tn_(c,.25),1.4,Math.cos(3.4+u*2.6)*7,-41+Math.sin(3.4+u*2.6)*6,Math.cos(3.4+u*2.6)*12,-41+Math.sin(3.4+u*2.6)*10));nz(8,i=>rz(tn_(c,-.3),(i<4?-30+i*5:14+(i-4)*5),-42,3,7))},
terrassen(c){c=c||'#7c8c54';const w=ZC.canvas.width/ZS;nz(8,i=>{const y=-i*10;pz(tn_(c,-.05*i),-ZX/ZS,y+4,-ZX/ZS,y-6-Math.sin(i)*3,w*.5-ZX/ZS,y-10,w-ZX/ZS,y-5,w-ZX/ZS,y+4);lz('#8c8478',3,-ZX/ZS,y-2,w*.5-ZX/ZS,y-7,w-ZX/ZS,y-1)});nz(7,()=>{const x=-ZX/ZS+rnd(w),y=-rnd(16,74);rz('#a09480',x-8,y-9,16,10);pz('#8c7444',x-10,y-9,x,y-20,x+10,y-9);rz('#241c1c',x-2,y-6,4,7)})},
moai(c){c=c||'#7c786c';for(const [x,s] of[[-44,.9],[0,1.1],[44,.95]]){const v=ZS;ZS*=s;const X_=x/s;pz(c,X_-14,2,X_-15,-24,X_-11,-34,X_-13,-62,X_-9,-74,X_+9,-74,X_+13,-62,X_+11,-34,X_+15,-24,X_+14,2);pz(tn_(c,-.28),X_-14,2,X_-15,-24,X_-11,-34,X_-13,-62,X_-9,-74,X_-4,-74,X_-5,2);rz(tn_(c,-.5),X_-10,-62,20,4);pz(tn_(c,.18),X_-3,-60,X_-5,-44,X_+5,-44,X_+3,-60);rz(tn_(c,-.5),X_-6,-38,12,2);rz('#a8543c',X_-10,-86,20,12);ZS=v}rz(tn_(c,-.15),-66,-3,132,6)},
tipi(c){c=c||'#d8c4a0';pz(c,-26,1,-3,-60,3,-60,26,1);pz(tn_(c,-.25),ZR*-26,1,ZR*-3,-60,0,-60,ZR*-4,1);nz(5,i=>lz('#5c4030',1.6,0,-58,-9+i*4.5,-76));pz('#a83c28',-20,-14,20,-14,18,-20,-18,-20);nz(4,(i,u)=>pz('#2c4c6c',-15+u*24,-22,-11.6+u*24,-30,-8+u*24,-22));pz('#2c1c1c',-6,1,0,-22,6,1);lichtz(0,-8,16)},
irokesen(c){pz('#7c6444',-56,1,-56,-26,-46,-42,-24,-50,24,-50,46,-42,56,-26,56,1);nz(70,()=>rz(tn_('#7c6444',jz(.24)),jz(52),-rnd(44),rnd(5,10),2.4));nz(9,(i,u)=>rz('#5c4830',-54+u*106,-34,2,35));rz('#241818',-7,-20,14,21);nz(3,i=>ez('#a8a4a0',-20+i*20,-56,4,6))},
pueblo(c){c=c||'#c08858';for(const [x,y,b,h] of[[-56,0,46,24],[-8,0,38,20],[32,0,34,28],[-42,-24,34,22],[4,-20,30,30],[-28,-46,22,24]]){quader(tn_(c,jz(.08)),x,y-h,b,h+1);rz('#3c2418',x+b*.3,y-h*.62,5,7);nz(4,(i,u)=>rz('#5c3c28',x+4+u*(b-10),y-h+3,2,2.4))}lz('#5c3c28',1.4,-2,0,3,-24);lz('#5c3c28',1.4,3,0,8,-24);nz(5,i=>lz('#5c3c28',1.2,-1+i,-4-i*4,4+i,-4-i*4))},
felswohnung(c){c=c||'#b87848';const w=ZC.canvas.width/ZS;rz(c,-ZX/ZS,-130,w,136);nz(60,()=>rz(tn_(c,jz(.2)),-ZX/ZS+rnd(w),-rnd(126),rnd(12,40),2.4));ZX+=w*ZS*.42;pz('#4c2c24',-86,0,-92,-38,-70,-72,0,-84,70,-72,92,-38,86,0);const v=ZS;BAU.pueblo('#c89868');ZS=v},
erdhuegel(c){c=c||'#6c8c4c';pz(c,-96,3,-60,-38,-26,-40,-20,-58,22,-58,28,-40,62,-38,98,3);pz(tn_(c,-.22),-96,3,-60,-38,-26,-40,-20,-58,-14,-58,-20,3);rz('#8c6c44',-13,-72,26,15);satteld('#a08c54',0,-72,30,17);rz('#a08c64',-6,-56,12,58)},
blockhaus(c){BAU.isba()},
saloon(c){rz('#a87c54',-40,-58,80,59);nz(10,i=>rz(tn_('#a87c54',-.2),-40,-54+i*6,80,1));rz('#8c5c3c',-44,-68,88,13);rz('#e8d8b0',-26,-65,52,7);for(const x of[-26,26])fensterz(x,-46,12,14,1,0);rz('#5c3c28',-46,-30,92,4);for(const x of[-44,-15,15,43])rz('#5c3c28',x-1.6,-28,3.2,29);rz('#2c1c1c',-7,-22,14,23);rz('#a8683c',-7,-17,6,10);rz('#a8683c',1,-17,6,10)},
dampfer(c){pz('#e8e4d8',-60,-4,-58,-16,52,-16,64,-4,58,3,-56,3);rz('#e8e4d8',-48,-30,88,14);rz('#d8d4c8',-40,-42,70,12);nz(12,(i,u)=>rz('#5c4c54',-44+u*80,-28,2,11));for(const x of[-12,2]){rz('#2c2428',x,-68,5,27);nz(4,i=>ez(tn_('#7c7478',jz(.1)),x-i*8,-74-i*5,5+i*2,4+i))}ez('#a83c30',-56,-12,13);nz(4,i=>lz('#e8d8b8',1.6,-56+Math.cos(i*.785)*12,-12+Math.sin(i*.785)*12,-56-Math.cos(i*.785)*12,-12-Math.sin(i*.785)*12))},
// ---- Ozeanien
wharenui(c){c=c||'#8c2c20';pz('#6c5838',-52,-22,0,-66,52,-22);rz('#c8a878',-42,-26,84,27);pz(c,-56,-20,0,-68,56,-20,50,-14,0,-57,-50,-14);nz(9,(i,u)=>{const x=-46+u*92,y=-20-(1-Math.abs(u-.5)*2)*40;ez('#e8dcc0',x,y,1.8);});rz(c,-48,-20,7,21);rz(c,41,-20,7,21);rz('#241414',-6,-19,12,20);rz('#241414',14,-17,12,10);ez(c,0,-74,5,6);rz('#e8dcc0',-3,-75,2,2);rz('#e8dcc0',2,-75,2,2);nz(5,i=>rz(i%2?'#241414':c,-36+i*5.4,-22,4,22))},
auslegerboot(c){pz('#5c3c28',-52,-12,-42,-4,42,-4,54,-16,46,2,-42,2);pz('#5c3c28',-38,4,34,4,30,7,-34,7);lz('#5c3c28',1.6,-20,-6,-20,5);lz('#5c3c28',1.6,16,-6,16,5);pz(c||'#c8a868',-6,-5,-20,-62,-8,-60,24,-22)},
tiki(c){c=c||'#5c3c28';rz(c,-9,-60,18,61);ez(c,0,-60,11,10);ez('#e8dcc0',-4.4,-60,3);ez('#e8dcc0',4.4,-60,3);rz('#241414',-5,-60,1.8,1.8);rz('#241414',4,-60,1.8,1.8);rz('#a83028',-7,-51,14,5);nz(4,i=>rz('#e8dcc0',-6+i*3.6,-51,1.6,2));nz(4,i=>rz(tn_(c,-.4),-9,-40+i*9,18,2))},
uluru(c){c=c||'#b84c2c';pz(c,-120,3,-104,-32,-76,-48,-30,-54,30,-52,78,-46,108,-28,122,3);nz(22,(i,u)=>lz(tn_(c,-.18),1.6,-106+u*212,-10,-98+u*196,-34-Math.sin(u*3.1)*12))},
// ---- Innenraeume: fuellen die ganze Wand
saal(c){c=c||'#7c6c60';const w=ZC.canvas.width/ZS,x0=-ZX/ZS;rz(c,x0,-150,w,152);nz(w/2.6|0,()=>rz(tn_(c,jz(.12)),x0+rnd(w),-rnd(144),rnd(7,13),2.4));for(let x=x0+16;x<x0+w;x+=88){quader(tn_(c,.1),x,-150,13,152);rz(tn_(c,.2),x-3,-92,19,5);pz(tn_(c,.1),x+13,-120,x+88,-120,x+88,-88,x+74,-108,x+50,-116,x+27,-108,x+13,-88);if(((x-x0)/88|0)%2)fensterz(x+50,-84,20,46,0);else{rz('#8c2428',x+36,-92,28,54);rz('#d8a840',x+36,-92,28,3);ez('#d8a840',x+50,-68,7);pz('#8c2428',x+36,-38,x+50,-28,x+64,-38)}flammez(x+6,-62,.8)}},
kirchein(c){c=c||'#54505c';const w=ZC.canvas.width/ZS,x0=-ZX/ZS,F=['#d84c4c','#4c8ce0','#e8b840','#58b070','#a868d0'];rz(c,x0,-150,w,152);for(let x=x0+6;x<x0+w;x+=74){quader(tn_(c,.14),x,-150,10,152);for(const d of[-3,11])rz(tn_(c,.05),x+d,-150,2.4,152);pz('#141018',x+22,-34,x+22,-104,x+42,-134,x+62,-104,x+62,-34);nz(34,i=>{const a=x+25+(i%5)*7.4,y=-104+(i/5|0)*10;rz(F[(i*7+(i/5|0))%5],a,y,5.4,8)});pz(F[1],x+30,-108,x+42,-126,x+54,-108);lichtz(x+42,-80,34,'#a890e0')}for(let x=x0+30;x<x0+w;x+=37){rz('#5c3c2c',x-12,-12,24,3);rz('#5c3c2c',x-12,-22,3,24);rz('#5c3c2c',x+9,-22,3,24)}},
dojo(c){const w=ZC.canvas.width/ZS,x0=-ZX/ZS;rz('#d8c8a4',x0,-150,w,152);rz('#4c3428',x0,-108,w,6);for(let x=x0+8;x<x0+w;x+=60){rz('#4c3428',x,-150,6,152);rz('#f0e8d0',x+9,-100,48,84);nz(3,i=>rz('#6c4c38',x+9+i*16,-100,1.4,84));nz(5,i=>rz('#6c4c38',x+9,-100+i*17,48,1.4));lichtz(x+33,-60,30,'#fff0d0')}rz('#6c4830',x0,-16,w,18);for(let x=x0+92;x<x0+w;x+=180){rz('#e8e0cc',x-9,-98,18,60);rz('#241c20',x-3,-88,6,8);rz('#241c20',x-5,-76,9,3);rz('#241c20',x-3,-68,6,12);rz('#4c3428',x-11,-100,22,3);rz('#4c3428',x-11,-39,22,3)}},
gestell(c){rz('#4c3428',-24,-40,3,41);rz('#4c3428',21,-40,3,41);nz(3,i=>{rz('#4c3428',-26,-34+i*11,52,2);lz(['#a82c28','#241c24','#2c4c6c'][i],2.6,-22,-37+i*11,12,-38+i*11,20,-40+i*11);lz('#d8b048',2.6,-22,-37+i*11,-19,-37+i*11)})},
verlies(c){c=c||'#5c5860';const w=ZC.canvas.width/ZS,x0=-ZX/ZS;rz(c,x0,-150,w,152);for(let y=0;y<13;y++)for(let x=x0-(y%2)*9;x<x0+w;x+=18)rz(tn_(c,jz(.12)),x,-150+y*12,17,11);for(let x=x0+36;x<x0+w;x+=112){rz('#0c0a10',x,-100,26,30);nz(4,i=>rz('#3c3840',x+3+i*6.4,-100,2,30));lichtz(x+13,-86,26,'#8ca0c8');lz('#8c8890',1.6,x+52,-84,x+50,-58);lz('#8c8890',1.6,x+64,-84,x+67,-52);flammez(x+84,-66,.9)}},
bibliothek(c){const w=ZC.canvas.width/ZS,x0=-ZX/ZS,F=['#7c2c28','#2c4c3c','#3c3c5c','#8c6c34','#5c3c2c'];rz('#4c3224',x0,-150,w,152);nz(8,j=>{const y=-8-j*18;rz('#6c4830',x0,y,w,3);for(let x=x0;x<x0+w;x+=rnd(3,6))if(rnd()<.93)rz(tn_(F[rnd(5)|0],jz(.2)),x,y-rnd(11,15),rnd(2.6,4.6),15)});for(let x=x0+40;x<x0+w;x+=96){rz('#6c4830',x,-150,8,152);lichtz(x+4,-70,30,'#ffc070')}},
salon(c){c=c||'#5c2c38';const w=ZC.canvas.width/ZS,x0=-ZX/ZS;rz(c,x0,-150,w,152);for(let x=x0;x<x0+w;x+=11)rz(tn_(c,.1),x,-150,4,152);rz('#e0d0a8',x0,-34,w,3);rz(tn_(c,-.3),x0,-31,w,33);for(let x=x0+34;x<x0+w;x+=118){rz('#d8a840',x-3,-106,40,54);rz('#4c5c64',x,-103,34,48);pz('#2c3c44',x,-55,x+12,-80,x+24,-66,x+34,-78,x+34,-55);rz('#c8a058',x+66,-118,24,86);rz('#e8f0f8',x+69,-115,18,80);lz('#a8bcd0',2,x+71,-60,x+84,-108);nz(3,i=>flammez(x+57-3+i*3,-86,.35))}},
kronleuchter(c){lz('#c8a048',1.4,0,-150,0,-122);lz('#c8a048',2,-22,-114,-10,-106,10,-106,22,-114);nz(5,(i,u)=>{rz('#e8e0d0',-23+u*44,-121,3,7);flammez(-21.6+u*44,-122,.5)});lichtz(0,-114,60,'#ffd898')},
thron(c){pz(c||'#8c2c30',-20,1,-20,-62,-13,-76,0,-82,13,-76,20,-62,20,1);rz('#d8a840',-23,-62,5,63);rz('#d8a840',18,-62,5,63);ez('#d8a840',0,-80,5);rz(tn_(c||'#8c2c30',.2),-15,-28,30,8);nz(3,i=>rz(tn_('#8c8478',-.1*i),-32-i*6,-6+i*3,64+i*12,4))},
bueste(c){rz('#a09888',-9,-34,18,35);rz('#b8b0a0',-12,-37,24,4);pz('#d8d0c4',-10,-37,-8,-46,8,-46,10,-37);ez('#d8d0c4',0,-54,6.4,8)},
saeule(c){c=c||'#c8bca4';rz(c,-7,-150,14,152);rz(tn_(c,-.28),ZR>0?-7:2,-150,5,152);rz(tn_(c,.18),-10,-4,20,6);nz(2,i=>rz(tn_(c,-.14),-1+i*4,-150,1,146))},
kessel(c){ez('#38343c',0,-14,15,11);rz('#38343c',-16,-22,32,4);flammez(0,-1,1)},
fass(c){for(const x of[-10,10]){ez('#7c5434',x,-12,9,13);rz('#3c342c',x-9,-18,18,2);rz('#3c342c',x-9,-8,18,2)}ez('#8c6440',0,-33,9,10);rz('#3c342c',-9,-37,18,2)},
heu(c){laub('#c8a850',0,-11,21,14,34);laub('#d8b860',14,-5,14,8,16)},
menge(c){const F=['#6c4c3c','#8c3c34','#4c5c6c','#a88c54','#5c5c44','#6c4c5c'];nz(11,i=>{const x=-52+i*10.4+jz(2),h=rnd(36,45),f=tn_(F[rnd(6)|0],jz(.18));pz(f,x-6,2,x-5,-h*.66,x+5,-h*.66,x+6,2);ez(tn_('#c8906c',jz(.4)),x,-h*.8,3.8,4.6);if(rnd()<.6)ez(tn_(f,-.4),x,-h*.9,4.6,2.6);if(rnd()<.18)lz(tn_('#c8906c',-.1),2,x+4,-h*.6,x+7,-h*1.12)})},
heer(c){c=c||'#5c5460';const w=ZC.canvas.width/ZS;for(let x=-ZX/ZS;x<w-ZX/ZS;x+=rnd(4,7)){const h=rnd(15,19);rz(tn_(c,jz(.2)),x,-h+5,4,h);ez(tn_(c,.15),x+2,-h+4,2.2,2.4);if(rnd()<.45)lz(tn_(c,-.35),1,x+4,0,x+5,-h-rnd(9,20));if(rnd()<.05){rz(tn_(c,-.35),x,-h-28,1.4,28);pz(wahl_(['#a83028','#c89030','#3c5c84']),x+1,-h-28,x+13,-h-24,x+1,-h-18)}}},
hausbrand(c){BAU.fachwerk('#4c3c38');flammez(-12,-40,1.6);flammez(12,-50,1.9);flammez(0,-84,1.7)},
brennend(c){const f='#3c2c28';for(const x of[-30,-12,10,28])pz(f,x-2,2,x-1+jz(3),-rnd(26,52),x+3+jz(3),-rnd(26,50),x+3,2);lz(f,3.4,-34,-28,14,-46);lz(f,3.4,-14,-44,34,-24);pz(tn_(f,.1),-38,2,-26,-14,-4,-10,12,-18,36,-6,40,2);for(const [x,y,q] of[[-26,-12,1.7],[-6,-18,2.2],[14,-22,1.9],[30,-10,1.5],[2,-44,1.3]])flammez(x,y,q);nz(5,i=>ez(tn_('#4c4448',jz(.1)),jz(10)+i*7,-66-i*11,9+i*3,6+i*2))},
altstadt(c){const w=ZC.canvas.width/ZS;for(let x=-ZX/ZS;x<w-ZX/ZS;x+=rnd(12,20)){const h=rnd(22,44),b=rnd(14,22),f=tn_(c||'#7c7068',jz(.14));rz(f,x,-h,b,h+8);rz(tn_(f,-.2),ZR>0?x:x+b*.6,-h,b*.4,h+8);pz(tn_('#6c4c44',jz(.15)),x-2,-h,x+b/2,-h-rnd(9,18),x+b+2,-h);if(rnd()<.4)rz(tn_(f,-.3),x+b*.7,-h-14,2.6,8);for(let y=-h+5;y<0;y+=9)for(let a=x+3;a<x+b-3;a+=6)rz(rnd()<.35?'#ffd070':tn_(f,-.45),a,y,2.2,3.4);if(rnd()<.09){rz(tn_(f,.06),x+b*.3,-h-34,8,36);pz('#5c5058',x+b*.3-1,-h-34,x+b*.3+4,-h-54,x+b*.3+9,-h-34)}}},
streitwagen(c){ez('#6c4c34',0,-11,12);ez('#2c2020',0,-11,8.4);nz(4,i=>lz('#6c4c34',1.6,Math.cos(i*.785)*10,-11+Math.sin(i*.785)*10,-Math.cos(i*.785)*10,-11-Math.sin(i*.785)*10));pz('#c89838',-14,-14,-13,-38,2,-40,8,-14);pz('#a83c28',-10,-18,-9,-33,0,-34,4,-18);lz('#6c4c34',2.4,6,-15,44,-22);lz('#5c4030',3,42,-28,46,-14)},
statue(c){BAU.bueste(c)},dromedar(c){c=c||'#b08c5c';for(const x of[-14,-8,10,16])lz(tn_(c,x<0?-.1:.02),3,x,-20,x+1,1);ez(c,0,-25,20,9);ez(c,0,-36,9,9);lz(c,5,18,-26,28,-30,31,-46);ez(c,35,-48,6,3.6);rz('#a83c30',-8,-42,16,12);lz(tn_(c,-.3),1.4,-20,-26,-24,-14)},
dornen(c){nz(7,i=>{const x=-26+i*8;lz('#4c3c34',1.8,x,2,x+jz(8),-rnd(14,28),x+jz(16),-rnd(20,34))});nz(20,()=>rz('#6c5444',jz(30),-rnd(28),2,1))},olive(c){pz('#6c5c48',-5,1,-8,-22,-3,-26,2,-20,8,-28,6,1);laub(c||'#7c8c64',0,-36,24,13,30)},
brunnen(c){c=c||'#c8bca4';ez(tn_(c,-.1),0,0,30,6);rz(c,-30,-10,60,11);ez('#5c8ca0',0,-10,28,5);rz(c,-3,-34,6,26);ez(c,0,-34,12,4);nz(6,(i,u)=>lz('#d8f0f8',1,-9+u*18,-34,-14+u*28,-11))},
steinkopf(c){c=c||'#7c746c';ez(c,0,-26,29,29);rz(tn_(c,-.2),-29,-44,58,11);nz(5,i=>ez(tn_(c,.12),-20+i*10,-42,3));ez(tn_(c,-.4),-10,-27,5,3);ez(tn_(c,-.4),12,-27,5,3);pz(tn_(c,.14),-4,-26,-8,-14,10,-14,5,-26);ez(tn_(c,-.35),1,-7,12,4)},
kaktusf(c){BAU.kaktus(c)},
schneemann(c){ez('#e8f0f8',0,-10,12,11);ez('#e8f0f8',0,-26,8,8)},
polarhuette(c){rz('#6c4c38',-36,-26,72,28);nz(5,i=>rz('#4c3428',-36,-24+i*5.6,72,1.2));pz('#e8f0f8',-44,-24,0,-46,44,-24,40,-21,-40,-21);fensterz(-18,-20,9,9,1,0);rz('#3c2820',4,-19,13,21);rz('#3c3840',20,-48,5,16);nz(4,i=>ez('#b8bcc4',24+i*6,-54-i*5,4+i,3+i));rz('#4c3428',42,-52,2,54);pz('#a83030',44,-52,60,-48,44,-43)},
pinguine(c){nz(7,i=>{const x=-42+i*14+jz(3);ez('#1c2028',x,-9,4.4,9);ez('#e8e8ec',x+1.6*ZR,-8,2.8,6.6);ez('#1c2028',x,-19,3,3.2);rz('#e8a030',x+(ZR>0?2.4:-5),-19,3,1.2)})}};
const VOLLB=new Set('berg schneeberg huegel duenen karst tafel meer fluss wald hain urwald mauercn kolosseum tribuene aquaedukt palisade bruecke graben stadt altstadt neonstadt turnhalle station hochbahn terrassen felswohnung saal kirchein dojo verlies bibliothek salon heer'.split(' '));
// Boeden: [Farbe, Koernung, Art]
const BODEN={gras:['#5c6c38','halme'],trocken:['#a08c50','halme'],erde:['#6c543c','stein'],sand:['#d0b078','rippel'],schnee:['#dce4ec','rippel'],eis:['#a8c8d8','risse'],matsch:['#54442f','pfuetze'],platten:['#8c8478','platten'],stein:['#7c7870','platten'],marmor:['#c8c0b0','platten'],holz:['#7c5434','dielen'],tatami:['#a8a060','matten'],parkett:['#b8803c','dielen'],planken:['#6c4c34','dielen'],kies:['#8c8880','stein'],laub:['#7c5430','stein'],blut:['#5c2c24','pfuetze'],stahl:['#4c5460','gitter'],mond:['#8c8c94','stein'],rot:['#a85434','rippel'],teppich:['#7c2430','matten'],asche:['#4c4448','stein'],strand:['#dcc490','rippel'],pflaster:['#6c6864','kopf']};
function bodenz(c,name,x){const [f,a]=BODEN[name]||BODEN.erde,w=c.width,h=c.height,y0=130;const g=x.createLinearGradient(0,y0,0,h);g.addColorStop(0,tn_(f,-.12));g.addColorStop(.35,f);g.addColorStop(1,tn_(f,-.4));x.fillStyle=g;x.fillRect(0,y0,w,h-y0);const r=(k,a,b,e,d)=>{x.fillStyle=tn_(f,k);x.fillRect(Math.round(a),Math.round(b),Math.max(1,Math.round(e)),Math.max(1,Math.round(d)))},v=()=>y0+rnd()**1.4*(h-y0);
 if(a==='halme'){nz(w*1.1,()=>{const y=v(),q=1+(y-y0)/12;r(jz(.28)-.05,rnd(w),y,1,q*rnd(.6,1.6))});nz(w*.9,()=>r(rnd(-.2,.25),rnd(w),y0-rnd(4),1,5))}
 if(a==='stein'){nz(w*.8,()=>{const y=v(),q=(y-y0)/16;r(jz(.24),rnd(w),y,1+rnd(3)*q,1+rnd(1.4)*q)});nz(w*.12,()=>r(rnd(.05,.2),rnd(w),y0-rnd(2),rnd(2,6),3))}
 if(a==='rippel'){nz(w*.5,()=>{const y=v();r(jz(.13),rnd(w),y,rnd(5,24),1)});nz(w*.2,()=>r(.08,rnd(w),y0-1,rnd(5,16),2))}
 if(a==='risse'){nz(w*.3,()=>{const y=v();r(rnd(-.1,.4),rnd(w),y,rnd(5,26),1)});x.strokeStyle=tn_(f,-.3);x.lineWidth=1;nz(w/26|0,()=>{let a=rnd(w),y=v();x.beginPath();x.moveTo(a,y);nz(4,()=>x.lineTo(a+=jz(12),y+=jz(5)));x.stroke()})}
 if(a==='pfuetze'){nz(w*.8,()=>r(jz(.2),rnd(w),v(),rnd(1,5),1));nz(w/46|0,()=>{const y=v();x.fillStyle=tn_(f,-.35);x.beginPath();x.ellipse(rnd(w),y,rnd(8,24),1+(y-y0)/12,0,0,7);x.fill();x.fillStyle='rgba(200,210,220,.25)';x.fillRect(rnd(w),y,rnd(5,12),1)})}
 if(a==='platten'||a==='matten'||a==='gitter'||a==='dielen'||a==='kopf'){const R_=[130,132,135,139,145,153,164];for(let i=0;i<6;i++){r(a==='dielen'?-.25:-.3,0,R_[i],w,1);const b=(a==='kopf'?5:a==='dielen'?46:a==='gitter'?16:22)*(1+i*.34);for(let q=-((i*37)%b);q<w;q+=b){r(jz(.1),q+1,R_[i]+1,b-1,R_[i+1]-R_[i]-1);r(-.3,q,R_[i],1,R_[i+1]-R_[i])}}if(a==='dielen'||a==='matten')nz(w*.4,()=>r(jz(.1),rnd(w),v(),rnd(6,20),1))}}
// Rohes Bild in Pixelkunst verwandeln: harte Kanten, Kantenlicht, Korn, wenige Toene
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function koernen(c,dunst,um,q,rand=1){const x=c.getContext('2d',{willReadFrequently:true}),w=c.width,h=c.height,D=x.getImageData(0,0,w,h),a=D.data,z=n=>[n>>16,n>>8&255,n&255],d=z(parseInt(dunst.slice(1),16)),u=z(parseInt(um.slice(1),16)).map(v=>v/255);let s=sd|1;
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){const o=(y*w+i)*4;if(a[o+3]<118){a[o+3]=0;continue}a[o+3]=255;s=Math.imul(s,1103515245)+12345|0;let k=((s>>>16&255)/255-.5)*.09+(BAY[(y&3)*4+(i&3)]/16-.47)*.06;if(rand&&y>0&&a[o-w*4+3]===0)k+=.17;if(rand&&i>0&&i<w-1){if(a[o-4+3]===0)k-=.14*ZR;}for(let j=0;j<3;j++){let v=a[o+j]*(1+k)*u[j];v=v*(1-q)+d[j]*q;a[o+j]=cl(Math.round(v/9)*9,0,255)}}x.putImageData(D,0,0)}
function himmelz(L,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true}),[a,b,e,,g]=L,G_=x.createLinearGradient(0,0,0,136);G_.addColorStop(0,a);G_.addColorStop(.55,b);G_.addColorStop(1,e);x.fillStyle=G_;x.fillRect(0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data;for(let y=0;y<h;y++)for(let i=0;i<w;i++){const o=(y*w+i)*4,k=BAY[(y&3)*4+(i&3)]-7.5;for(let j=0;j<3;j++)d[o+j]=Math.round((d[o+j]+k*.9)/12)*12}x.putImageData(D,0,0);
 const art=g&&g[0],hell=parseInt(a.slice(1,3),16)+parseInt(a.slice(3,5),16)+parseInt(a.slice(5,7),16);if(hell<140&&g&&!0||hell<140&&!['#1a1218','#2c2c30','#0c0c12'].includes(a))nz(90,()=>{const y=rnd(100);x.fillStyle=`rgba(230,236,255,${rnd(.2,1)*(1-y/120)})`;x.fillRect(rnd(w)|0,y|0,1,1)});
 if(art==='sonne'||art==='mond'){const r=g[3]||(art==='sonne'?11:10),k=x.createRadialGradient(g[1],g[2],r*.5,g[1],g[2],r*6);k.addColorStop(0,art==='sonne'?'rgba(255,236,190,.6)':'rgba(190,210,250,.4)');k.addColorStop(1,'rgba(255,230,180,0)');x.fillStyle=k;x.fillRect(0,0,w,h);x.fillStyle=art==='sonne'?'#fff0c8':'#e8ecf4';for(let y=-r;y<=r;y++){const b_=Math.round(Math.sqrt(r*r-y*y));x.fillRect(g[1]-b_,g[2]+y,b_*2,1)}if(art==='mond'){x.fillStyle='#b8c0d4';for(const [p,q,s] of[[-.3,-.3,.24],[.3,.1,.3],[-.2,.45,.18]]){x.fillRect(g[1]+p*r|0,g[2]+q*r|0,Math.ceil(s*r),Math.ceil(s*r))}}}
 if(art==='polar')nz(4,i=>{for(let q=0;q<w;q++){const y=36+i*9+Math.sin(q*.024+i*1.7)*13,l=22+12*Math.sin(q*.06+i);for(let j=0;j<l;j+=1){x.fillStyle=`rgba(${i%2?140:70},${230-i*22},${i%2?210:150},${.13*(1-j/l)})`;x.fillRect(q,y-j|0,1,1)}}});
 if(art==='erde'){const r=26;for(let y=-r;y<=r;y++)for(let i=-r;i<=r;i++){if(i*i+y*y>r*r)continue;const n=Math.sin(i*.21+y*.13)+Math.sin(y*.3-i*.08+1),s=i-y*.4>r*.35?.35:1,m=n>.5?[88,140,70]:n<-1.3?[230,236,240]:[50,96,170];x.fillStyle=`rgb(${m.map(v=>v*s|0)})`;x.fillRect(g[1]+i,g[2]+y,1,1)}}
 return [c,x]}
function wolkenz(x,w,L,n,dicht){const [,b,e]=L;nz(n,()=>{const y=rnd(8,dicht?90:70),W_=rnd(30,90),X_=rnd(w),f=mi_(e,'#ffffff',.2);nz(W_/5|0,()=>{const q=jz(1);x.globalAlpha=dicht?.35:.5;x.fillStyle=rnd()<.5?f:mi_(b,e,.6);const k=W_*.16*(1-Math.abs(q)*.8);x.fillRect(X_+q*W_*.5-k|0,y-rnd(k*.9)|0,k*2|0,Math.max(1,k*.35)|0)});x.globalAlpha=1})}
// ---- Zusammensetzen
let SZ=null;const SZW=S0.width,SZH=S0.height,SZR=Math.ceil((LW-W)*Q);
function szeneBau(spec,seed=1,W_){const alt=sd;sd=seed*7919+13;const [li,f,m,n,bo,we]=spec.split('|').map(q=>q.trim()),L=LICHTER[li]||LICHTER.tag;ZR=L[4]&&L[4][1]<178?-1:1;ZT=seed%2;const [hc,hx]=himmelz(L,SZW,SZH),innen=['innen','halle','gruft','all'].includes(li);if(!innen&&li!=='polar')wolkenz(hx,SZW,L,li==='sturm'||li==='grau'||li==='schnee'||li==='brand'?26:li==='neon'||li==='nacht'?4:9,['sturm','grau','schnee','brand','nebel'].includes(li));const aus={spec,S:[[hc,0,[]]],w:we,li};
 const schicht=(s,k,base,sk,q,boden)=>{const w=SZW+Math.ceil(SZR*k)+2,c=document.createElement('canvas');c.width=w;c.height=SZH;ZC=c.getContext('2d',{willReadFrequently:true});ZL=[];ZF=[];const V=[],E=[];for(const t of (s||'').split(' ').filter(Boolean)){const m_=/^([a-z]+)((?:[*:][#\w]+)*)$/.exec(t)||[t,t,''],a=m_[1],z=(/\*(\d+)/.exec(m_[2])||[])[1],fa=(/:(#\w+)/.exec(m_[2])||[])[1];if(!BAU[a]){console.warn('Kein Bauteil: '+t);continue}if(VOLLB.has(a))V.push([a,fa]);else for(let i=0;i<(+z||1);i++)E.push([a,fa])}
  ZX=0;ZY=base;ZS=sk;V.forEach(([a,fa],i)=>{ZY=base-(V.length-1-i)*2;ZX=0;ZS=sk;BAU[a](fa)});if(boden)bodenz(c,boden,ZC);const n=E.length;E.forEach(([a,fa],i)=>{ZX=w*(i+.5)/n+jz(w/n*.17);ZY=base+(boden?rnd(0,3):0);ZS=sk*(1+jz(.06));BAU[a](fa)});
  koernen(c,L[2],L[3],innen?q*.3:q*L[5]/.6);ZC.globalCompositeOperation='lighter';const dun=li==='nacht'||li==='vollmond'||li==='brand'||li==='neon'||innen?1:li==='tag'||li==='wueste'||li==='schwuel'?.25:.6;for(const [x,y,r,cc] of ZL){const g=ZC.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cc+'70');g.addColorStop(.5,cc+'24');g.addColorStop(1,cc+'00');ZC.globalAlpha=dun;ZC.fillStyle=g;ZC.globalCompositeOperation='source-atop';ZC.fillRect(x-r,y-r,2*r,2*r)}ZC.globalAlpha=1;aus.S.push([c,k,ZF])};
 schicht(f,.12,121,.62,.62);schicht(m,.36,128,.84,.36);schicht(n,1,136,1.18,.06,bo||'erde');ZC=null;sd=alt;return aus}
const SZC={};function szeneAn(spec,seed){const N=Object.keys(SZC);if(N.length>4)delete SZC[N[0]];const k=spec+'#'+seed;if(!SZ||SZ.k!==k){SZ=SZC[k]||(SZC[k]=szeneBau(spec,seed));SZ.k=k}return SZ}
function szeneMal(cam){if(!SZ)return;S.setTransform(1,0,0,1,0,0);S.imageSmoothingEnabled=false;for(const [c,k,F] of SZ.S){const x=-Math.round(cam*Q*k);S.drawImage(c,x,0);for(const [a,b,s] of F){const u=vt*9+a*1.7;for(let i=0;i<9;i++){const p=(u*.13+i*.111+((i*37)%11)*.09)%1,h=p*13*s,w=(1-p)*4*s*(.7+.3*Math.sin(u+i));S.fillStyle=p<.25?'#fff0a0':p<.5?'#ffc040':p<.78?'#f07020':'#a03018';S.fillRect(Math.round(x+a-w/2+Math.sin(u*.7+i*2.1)*1.4*s),Math.round(b-h),Math.max(1,Math.round(w)),Math.max(1,Math.round(1.6*s)))}}}
 S.setTransform(Q,0,0,Q,0,0)}
// Wetter vor den Kaempfern
const WETTER={schnee:['#f4f8ff',60,14,40,1],regen:['#c8d4e8',46,-70,420,1,4],blueten:['#ffb8d0',26,26,22,1],laub:['#c87030',18,30,26,2],asche:['#a8a0a0',40,14,16,1],funken:['#ff9040',30,18,-34,1],staub:['#e8d0a0',34,64,5,1],pollen:['#fff0b0',22,6,-6,1],sturm:['#e8f0fc',90,170,60,1,1],nebel:null,sterne:null};
function wetterMal(cam){if(!SZ||!SZ.w)return;for(const w of SZ.w.split(' ')){if(w==='nebel'){S.setTransform(1,0,0,1,0,0);for(let i=0;i<5;i++){S.globalAlpha=.10;S.fillStyle='#d8dcdc';const y=104+i*9,x=Math.sin(vt*.14+i*2)*30-30;S.fillRect(x,y+Math.sin(vt*.3+i)*2|0,SZW+90,7+i*2)}S.globalAlpha=1;S.setTransform(Q,0,0,Q,0,0);continue}const q=WETTER[w];if(!q)continue;const [c,n,vx,vy,s,l]=q;S.setTransform(1,0,0,1,0,0);S.fillStyle=c;S.globalAlpha=w==='regen'?.35:.8;for(let i=0;i<n;i++){const r=.6+((i*53)%40)/50,x=(((i*83.7+vt*vx*r+Math.sin(vt*1.4+i)*(l?0:5)-cam*Q*r)%SZW)+SZW)%SZW,y=(((i*47.3+vt*vy*r)%SZH)+SZH)%SZH;S.fillRect(x|0,y|0,s,l||s)}S.globalAlpha=1;S.setTransform(Q,0,0,Q,0,0)}}
// In die Weltzeichnung einhaengen: Kulisse statt Bilddateien
function weltGrund(cam){szeneMal(cam);S.fillStyle='rgba(24,14,18,.14)';S.fillRect(0,0,W,G-40)}
// ================================================================ Reisen durch eine Geschichte, die es nie gab: neun Feldzuege, neue Voelker und Kulissen
function neueVoelker(){return `kerzen:kerze topf kapuze eisenhut|kerze herold kette|kerze 1|kerze kettenarm|kerze 0|kerze 2|kerzenschwert bastard kolben glefe|ma12 ma0 ma15|0|#8c8a84 #b08c48 #3c4c42/#74726c #c8a860 #5a2c28/#9c9a90 #d8c080 #2c2a34|Wenzel Odo Ruprecht Adelhard Meinolf Tile
glockner:glocke glocke eisenhut kettenhaube|zunft kette 0|3 kettenaermel|stulpe faustling|kettenbein 1|0 2|glockenhammer goedendag langschwert|ma13 -|0|#9c8c5c #d8b050 #5c3c24/#8c8478 #c89840 #2c3c54|Hannes Joost Klaas Pieter Wilm Bertram
nachtwache:laternenlos eisenhut barett schlapphut|zunft koller brigantine|3 1|stulpe bandage|reitstiefel 1|schoss 0|laternenkeule hellebarde katzbalger|ma15 ma13|0|#8c8c88 #d0a848 #2c3448/#7c7468 #c89840 #4c2c2c|Jakub Matej Prokop Vit Zdenek Bohus
ratten:kapuze gugel - eisenhut|kutte koller gambeson|3 1|bandage lederschiene|fellstiefel barfuss|3 fransen|mammutzahn messer kriegsgabel stilett|ma0 ma4 -|111|#6c645c #a88c50 #3c3430/#5c5c60 #b89850 #4c3c2c|Nagezahn Kellerfürst Schnurr Krume Wispel Moder
goblin:turmkrone gugel wurzelkrone -|zunft koller 8 schrott|2 3|bandage lederschiene|fellstiefel barfuss|3 fransen 1|schrott laternenkeule sax axt|ma0 ma13 -|102|#7c7460 #c8a040 #6c3c24/#5c6458 #d0a848 #3c4c2c/#8c7450 #b88c38 #5a2c3c|Grix Zottel Nubbin Schrapp Quengel Mieks
orks:wolf horn eisenhut -|kastenbrust 8 7 brigantine|2 scheibe|faustling lederschiene|1 fellstiefel|3 1|wurzelkeule daene kanabo hammer|ma1 ma11|103|#6c6c68 #a89060 #5c3428/#5c5850 #b08c40 #3c4438|Grombak Urzog Drakhar Morgal Brannok Skarg
elfen:wurzelkrone fluegel lorbeer -|rinde sternrock linothorax|rinde federschulter|rinde goldreif|rinde beinschiene|sternrock 2|lotusklinge eisfjord wurzelkeule rapier|ma14 ma2 ma3|101|#8ca08c #d8d0a0 #2c5c4c/#a0a4ac #e0d8b0 #3c4c7c/#b0a888 #e8d8a0 #6c3c5c|Elidyr Nimue Caradoc Ysolde Maelor Branwen
katzen:nemes khepresh - turban|falkenkragen linothorax sternrock|perlenband 3|goldreif perlen|sandale barfuss|4 sarong sternrock|khopesh wuestenmond schamschir|ma2 ma14|104|#b89040 #e8c860 #2c5c7c/#a88848 #f0d070 #8c2c4c/#8c8470 #e0b850 #3c3c5c|Nefermiu Tamiu Bubastor Mihos Samtpfote Pachet
loewen:krone sonnenmaske loewe -|muskel 4 falkenkragen|loewenkopf 3|goldreif|beinschiene sandale|pteruges leopard|khopesh kopis wuestenmond speer|ma0 ma11|105|#c09038 #f0d070 #a83c24/#a88040 #e8c050 #5c2c4c|Apedemak Maahes Arnekha Shorkar Natak Dedun
hunde:kettenhaube spangen -|kette 6 brigantine|kettenaermel 1|kettenarm|kettenbein reitstiefel|kettenrock schoss|spatha bastard kolben|ma0 ma1|106|#8c8c88 #d0a848 #5a1c2c/#7c7c80 #e0c060 #2c3c6c|Argos Kerberos Hylax Laelaps Theron Lykas
woelfe:- wolf spangen nasal|8 kette 7|2|lederschiene bandage|fellstiefel|3 fransen|eisfjord baertig daene sax|ma1 ma0|107|#74787c #b8b0a0 #3c4450/#6c6460 #b89860 #4c2c24|Fenrulf Skoll Hati Geri Freki Varg
fuechse:- jingasa kapuze stroh|kutte do sternrock|sode 3|kote bandage|sandale suneate|hakama kusazuri|katana lotusklinge naginata|ma14 ma2|108|#5c4c54 #e0c070 #a83c1c/#6c6c74 #e8d8b0 #3c2c4c|Kuzunoha Genkuro Tamamo Inari Hakuzo Myobu
raben:- kapuze eulenmaske|sternrock kutte federhemd|federschulter|bandage lederschiene|1 reitstiefel|2 sternrock|mondsichel rabenschnabel rapier|ma3 ma14|110|#54505c #a898c0 #28242c/#4c5058 #c8b070 #34283c|Corvin Bran Hugin Munin Morrigan Kolk
echsen:- quetzal jaguar halbmond|ichcahuipilli federhemd bernstein|federschulter|goldreif|barfuss sandale|4 leopard|macua haizahn tepoztopilli|ma3 ma11|109|#6c8c5c #e0b040 #a83c24/#4c7c74 #d8b850 #6c2c5c|Itzamna Kukul Chaak Balam Votan Xic
stiere:- horn krone|panoplie muskel 5|reifen loewenkopf|goldreif lederschiene|beinschiene sandale|pteruges 4|glockenhammer daene labrysaxt axt|-|112|#b08440 #e0c070 #7c2420/#9c8454 #d8b048 #2c3c4c|Asterion Taurek Minotas Ariston Labyr Knossos
teufel:halbmond krone - turban|spiegelpanzer sternrock kaftan|1 loewenkopf|goldreif kettenarm|reitstiefel sandale|schoss sternrock|wuestenmond flamberge kilic zweihaender_|ma14 ma0|113|#7c5c54 #e0a840 #6c1c24/#5c545c #d89838 #3c1c3c|Iblan Marid Shaitar Zawba Qandisa Dalhan
untote:maskenhelm spangen eisen1 topf|kette 9 gotik|gotikschulter 1|kettenarm bandage|gotikbein kettenbein|kettenrock 2|henker spatha ulfberht stern|ma0 ma4|114|#7c8078 #a89868 #3c3438/#6c7470 #98a078 #2c3c34|Aurelian Theodora Gebein Moros Leander Hohlauge
ewigrom:galea montefortino sonnenmaske|segmentata muskel bernstein|loewenkopf reifen|faustling lederschiene|beinschiene sandale|pteruges|reichsgladius reichsgladius spatha speer|ma0 ma2|1|#a8a49c #e0b040 #9c2430/#b89c5c #f0d070 #5c1c4c/#8c8c94 #d8b048 #2c4c7c|Marcellus Livia Drusus Cassian Octavia Varro
inkaflotte:halbmond adler sonnenmaske|unku ichcahuipilli bernstein|federschulter 3|goldreif|sandale|4 fransen|sonnenlaeufer sternkeule kolben|ma2 ma3|9|#b89040 #f0c850 #a82c28/#a07c40 #f0d060 #2c5c7c/#8c6c40 #e8c050 #5c2c5c|Rumi Cusi Amaru Illari Sayri Wayra
sahara:turban tagelmust hoernerreif|boubou falkenkragen sternrock|3 perlenband|goldreif perlen|sandale barfuss|2 sarong|wuestenmond ida takoba|ma2 ma14|3|#9c8450 #e8c860 #2c6c4c/#8c7c60 #f0d070 #2c4c8c/#a88848 #e0b850 #a83c28|Tin Hinan Amastan Itri Dassine Kaya Aghal
seekhmer:krone hoernerreif muschel|falkenkragen muschel 4|reifen perlenband|goldreif|barfuss|sarong|lotusklinge kampilan speer|ma2 -|8|#b08c48 #e8c850 #8c2c5c/#6c8c84 #e0d090 #2c5c6c|Sovann Bopha Rithy Chanda Vichea Kunthea
druiden:wurzelkrone fluegel hirsch kapuze|rinde kutte 8|rinde 2|rinde goldreif|rinde fellstiefel|kilt 3|wurzelkeule latene rapier|ma15 ma0|0|#7c7c5c #c8a048 #3c5c34/#6c7468 #b89850 #5c3c2c|Cathbad Dallan Mog Ruith Tadg Oisin Fedelm
bernstein:mongole pelzmuetze spangen|bernstein kette gambeson|kettenaermel 3|kettenarm goldreif|reitstiefel fellstiefel|3 kettenrock|bernsteinklinge ulfberht baertig|ma15 ma1|0|#a08858 #e8a030 #2c4c5c/#8c8c84 #e0a838 #6c3428|Herkus Glande Auktume Diwan Skomand Nameda
dogger:muschel hirsch -|muschel 7 5|muschel perlenband|bandage perlen|barfuss fellstiefel|fransen bast|graetenschwert mammutzahn wurzelkeule|ma11 ma3 -|0|#8c9490 #e0d0b0 #2c5c64/#a89c88 #e8e0c8 #4c4434|Anu Skell Morwa Tarn Ebba Wrack
katharer:kapuze topf -|herold kette kutte|0 kettenaermel|kettenarm|kettenbein 1|2 0|ketzerklinge langschwert bastard|ma0 ma2|0|#9c9ca0 #d8c890 #2c5a44/#8c8478 #c8b070 #d8d0c0|Esclarmonde Raimon Aimeric Guilhabert Peire Azalais
weltkhan:mongole mongole kulah maskenhelm|6 nagelrock spiegelpanzer|1 2|kettenarm lederschiene|reitstiefel|1 schoss|mongolensaebel sonnenlaeufer pernach guandao|ma1 ma15|7|#8c7448 #e0b040 #2c4c7c/#7c7c84 #d0a040 #8c2c1c/#6c5c4c #e8c050 #3c5c4c|Temulin Khasar Sorkan Bayan Altan Nergui
astronom:turban kulah sonnenmaske|sternrock kaftan spiegelpanzer|1 3|goldreif manschette|sandale reitstiefel|sternrock schoss|mondsichel schamschir wuestenmond|ma14 ma2|5|#8c8468 #e8d070 #2c3c7c/#7c7c84 #e0c860 #4c2c6c|Al-Biruni Zarqali Mariam Ibn Yunus Sutaita Thabit`.replace('laternenlos ','').replace(' zweihaender_','').replace(' labrysaxt','')}
function neueFeldzuege(){return [
{id:'kerze',gott:2,n:'Als die Sonne ausblieb',e:'Falsche Geschichte',c:'#5a6c4c',wa:'kerzenschwert',k:`1347|Kaffa am Schwarzen Meer|nacht|meer|galeere burg|fass grabsteine|strand|nebel|ratten|Schiffsratte, Kielkriecher|Die Rattenkönigin~w|he=krone,ru=kutte,wa=mammutzahn,ma=ma4,l=2|capo|Mit ihr kam das Schiff, das niemand gerudert hat.
1348|Venedig ohne Morgen|nacht|kirche:#4c4c5c|kerzenwald altstadt:#5c4c54|fass laterne|pflaster|nebel|nachtwache|Laternenträger, Türklopfer|Der Doge der Dunkelheit|he=karneval,ru=sternrock,wa=stilett,ma=ma14|fiore|Der letzte Sonnenaufgang wurde versteigert.
1348|Kloster Sankt Wachs|gruft||kirchein|kerzenwald kronleuchter|platten||kerzen|Novize, Dochtschneider|Abt Lucernarius|he=kapuze,ru=kerze,wa=glefe,ma=ma12|liecht|Hier wird die Zeit in Kerzen gemessen.
1349|Die Stadt ohne Schlaf|nacht|glockenturm*2|altstadt:#5c5048 glockenturm|laterne fass|pflaster|asche|glockner|Glöckner, Seilzieher|Meisterin Dreizehn~w|he=glocke,ru=zunft,wa=glockenhammer|glocke|Wenn die Glocke schweigt, schläft die ganze Stadt für immer.
1349|Pestacker bei Köln|grau|kirche|galgen grabsteine|kreuze karren|matsch|regen|untote|Ausgegrabener, Totengräber|Der Vergessene|he=maskenhelm,ru=9,wa=henker,ma=ma0,l=2|henker|Man hat ihn dreimal begraben. Dreimal war es nicht tief genug.
1350|Wald der brennenden Bäume|brand|wald:#2c2420|kerzenwald totbaum*2|totbaum fanal|asche|funken|kerzen|Köhler, Waldbruder|Die Flammenträgerin~w|he=turmkrone,ru=kerze,wa=flamberge,ma=ma12|s_unten|Jeder Baum hier ist ein Docht.
1351|Hameln, unter der Stadt|gruft||verlies|fass gestell|stein||ratten|Kanalratte, Käsewache|Der Pfeifer|he=federhut,ru=narrenwams,wa=rapier,ma=ma13|trunken|Diesmal bezahlt ihn die andere Seite.
1352|Burg im ewigen Winter|schnee|schneeberg|burg:#6c7480 tanne*2|fels fanal|schnee|schnee|katharer|Eiswächter, Letzter Ritter|Esclarmonde die Bleiche~w|he=-,ru=herold,wa=ketzerklinge,ma=ma14|ochs|Sie hat ihr Fenster zugemauert, damit das Licht drin bleibt.
1353|Markt der Schatten|vollmond|altstadt:#4c4458|basar*2|laterne lampion|pflaster|nebel|raben|Schattenhändler, Federkleid|Der Mann, der Nacht verkauft|he=eulenmaske,ru=sternrock,wa=mondsichel,ma=ma3|s_vielleicht|Ein Viertelpfund Mitternacht, bitte.
1354|Das Wachsmeer|abend|meer|kerzenwald*2|kerzenwald fels|sand|asche|kerzen|Wachsfischer, Dochtritter|Kapitän Talg|he=kerze,ru=brigantine,wa=entermesser,ma=ma15|zulu|Bei Flut brennt hier das Wasser.
1355|Dom der tausend Kerzen|innen||kathedrale:#4c4850 kerzenwald|kronleuchter thron:#3c2c3c|marmor|funken|kerzen|Domwächter, Lichtbringerin~w|Die Hüterin des letzten Dochts~w|he=krone,ru=kerze,wa=kerzenschwert,ma=ma12,l=3|norden|Sie bewacht eine Flamme und weiß nicht mehr, warum.
1356|Wo die Sonne begraben liegt|gruft|kerzenwald|rattenhuegel kerzenwald|grabsteine fanal|asche|asche funken|kerzen|Rattenhirte, Wachsleib|Der erste Kerzenritter|he=kerze,ru=kerze,oa=kerze,ua=kerze,be=kerze,ro=kerze,wa=kerzenschwert,ma=ma12,volk=14,l=3,c=#54524c #c89850 #2c2c30|henker|Er ging los, um der Sonne Licht zu bringen. Die Ratten gingen mit.`},
{id:'ewigrom',gott:7,n:'Rom ging nie unter',e:'Falsche Geschichte',c:'#9c2c38',wa:'reichsgladius',k:`476|Ravenna, der Tag danach|morgen|kuppel|aquaedukt|saeule fass|platten||ewigrom|Palastwache, Wechsler|Romulus, der nicht abdankte|he=lorbeer,ru=muskel,wa=reichsgladius,ma=ma0|gladius|Odoaker kam zu spät zum Essen.
732|Tours, römische Provinz|tag|huegel|heer aquaedukt|banner:#9c2c38 karren|gras|pollen|ewigrom|Legionär, Landvermesser|Martellus Germanicus|he=galea,ru=segmentata,wa=spatha,ma=ma0|norden|Der Hammer trägt jetzt Toga.
800|Aachen, Senat des Nordens|innen||saal:#8c7c70|thron:#6c2c38 saeule|marmor||hunde|Senatshund, Türwächter|Senator Argos|he=lorbeer,ru=kette,wa=spatha,ma=ma0|liecht|Er stimmt immer mit Ja, wenn es Braten gibt.
1066|Hastings, Legion XX|sturm|meer klippe|heer palisade|dornen banner:#9c2c38|strand|regen|druiden|Hainwächter, Steinsinger|Boudicca die Neunte~w|he=fluegel,ru=rinde,wa=wurzelkeule,ma=ma15|zulu|Die Insel hat Rom schon achtmal hinausgeworfen.
1123|Vinland, Hafen der Adler|schnee|meer|drachenboot hafen|birke fass|schnee|schnee|woelfe|Fellhändler, Nordwache|Legat Fenrulf|he=galea,ru=8,wa=eisfjord,ma=ma1|norden|Der erste Wolf mit Bürgerrecht.
1204|Konstantinopel wird nicht geplündert|abend|kuppel:#a89068 meer|mauercn|saeule fanal|platten||hunde|Mauerhund, Torwache|Der Wächter des goldenen Tors|he=krone,ru=6,wa=kolben,ma=ma0|glocke|Dieses Mal war das Tor zu.
1310|Theater des Zirkus Maximus|tag|kolosseum|tribuene|banner:#9c2c38 saeule|sand|staub|stiere|Arenastier, Hornträger|Taurek der Ungeschlagene|he=horn,ru=panoplie,wa=daene|zulu|Er hat noch nie einen Stierkämpfer gewinnen sehen.
1453|Karthago, wiederaufgebaut|wueste|meer|galeere dau|palme banner:#c89838|strand||sahara|Hafenwache, Elefantenführer|Die neue Dido~w|he=krone,ru=sternrock,wa=wuestenmond,ma=ma14|raqs|Um das Salz hat sie sich persönlich gekümmert.
1461|Rom, zweitausendzweihundertvierzehn Jahre alt|abend|kuppel kolosseum|aquaedukt basar|brunnen saeule|marmor||ewigrom|Prätorianer, Orakelschreiberin~w|Der Pontifex|he=busse,ru=sternrock,wa=lotusklinge,ma=ma14|silat|Er hat den Kalender so lange verschoben, bis er recht hatte.
1492|Das Ende der Via Appia Oceana|sturm|meer|bruecke:#a89880 aquaedukt|fels fanal|platten|regen|inkaflotte|Zöllner der Sonne, Brückenläufer|Botschafter Rumi|he=sonnenmaske,ru=unku,wa=sonnenlaeufer,ma=ma3|jaguar|Die Straße war fertig. Von der anderen Seite.
1500|Senat der Toten|gruft||tempelgr:#5c6068|saeule bueste*2|marmor|nebel|untote|Ahnenbild, Totenmaske|Augustus, noch einmal|he=lorbeer,ru=muskel,wa=reichsgladius,ma=ma0,volk=14,l=2|s_spaeter|Ein guter Kaiser stirbt nicht. Er tritt nur zurück.`},
{id:'tiere',gott:6,n:'Die Reiche der Tiere',e:'Falsche Geschichte',c:'#c8742c',wa:'wuestenmond',k:`945 v. Chr.|Bubastis, Stadt der Katzen|wueste|palme*4|tempelnil|palme brunnen|sand||katzen|Tempelkatze, Milchwache|Hohepriesterin Pachet~w|he=nemes,ru=falkenkragen,wa=khopesh,ma=ma2|jaguar|Neunmal gestorben, achtmal aus Neugier.
420 v. Chr.|Labyrinth von Knossos|gruft||verlies:#8c6c54|saeule fass|platten||stiere|Gangwächter, Fadenleser|Asterion|he=krone,ru=muskel,wa=glockenhammer|zulu|Er hat den Ausgang nie gesucht. Er wohnt hier.
14 v. Chr.|Meroe, Hof der Löwen|abend|duenen|pyrnubien|palme statue|sand|staub|loewen|Königswache, Jägerin~w|Kandake Arnekha~w|he=sonnenmaske,ru=muskel,wa=wuestenmond,ma=ma0|raqs|Augustus schickte Steuerforderungen. Sie schickte seinen Kopf aus Bronze zurück.
570|Hof der Raben, Ynys Môn|sturm|klippe meer|steinkreis|totbaum fels|gras|regen|raben|Aaskenner, Rätselwache|Bran der Gesegnete|he=-,ru=sternrock,wa=mondsichel,ma=ma3|s_nachhall|Er weiß, was du gestern gedacht hast.
780|Fuchsschrein von Inari|blut|berg|torii*3|laterne kirsche|laub|laub|fuechse|Schreinfuchs, Reisdieb|Tamamo mit neun Schatten~w|he=-,ru=sternrock,wa=lotusklinge,ma=ma14,l=2|iai|Drei Kaiser hat sie geheiratet. Alle drei waren krank.
873|Wolfsthing in Trøndelag|vollmond|schneeberg|wald langhaus|lagerfeuer runenstein|schnee|schnee|woelfe|Junger Wolf, Leitwölfin~w|Jarl Hati|he=-,ru=8,wa=baertig,ma=ma1|norden|Der Mond schuldet ihm noch etwas.
960|Zottenbach, freie Hundestadt|tag|huegel|fachwerk*2 muehle|fass heu|gras|pollen|hunde|Hofhund, Postwache|Bürgermeister Hylax|he=barett,ru=brigantine,wa=kolben,ma=ma13|liecht|Der einzige ehrliche Mann im ganzen Reich ist ein Hund.
1090|Chichén Itzá, Hof der Echsen|schwuel|urwald|pyramide|steinkopf palme|stein|pollen|echsen|Sonnensitzer, Treppenwache|Kukul Federschlange|he=quetzal,ru=federhemd,wa=macua,ma=ma3|jaguar|Er steht seit dem Morgen still. Ihm ist warm genug.
1212|Mäusethurm, von innen|innen||bibliothek|fass gestell|holz||ratten|Kornprüfer, Balkenläufer|Bischof Nagezahn|he=busse,ru=kutte,wa=mammutzahn,ma=ma4|capo|Er hat den Turm geerbt. Vom Vorbesitzer war nicht viel übrig.
1340|Savanne von Mali|tag|duenen|baobab akazie*2|akazie lehm|trocken|staub|loewen|Grasläufer, Mähnenwache|Sundiata, der Löwensohn|he=loewe,ru=muskel,wa=ida,ma=ma11,volk=5|zulu|Als Kind konnte er nicht laufen. Jetzt läufst du.
1430|Konzil der Tiere, Basel|innen||kathedrale:#8c7c70|kronleuchter thron:#4c3c5c|marmor||raben|Schriftrabe, Zeugin~w|Kardinal Kolk|he=busse,ru=sternrock,wa=rabenschnabel,ma=ma14|fiore|Auf der Tagesordnung: der Mensch.
1500|Der weiße Hirschpark|nebel|wald|hain|farnbaum hain|laub|nebel blueten|elfen|Lichtungswache, Spurenleserin~w|Der König im Gehölz|he=hirsch,ru=rinde,wa=wurzelkeule,ma=ma3|s_gegenueber|Alle haben auf ihn geschossen. Er hat alle Pfeile aufgehoben.`},
{id:'gruen',gott:3,n:'Das grüne Reich der Sahara',e:'Falsche Geschichte',c:'#3c8c4c',wa:'takoba',k:`6000 v. Chr.|See Megatschad|tag|meer|schilf*4|schilf farnbaum|gras|pollen|dogger|Flusspferdjäger, Bootsbauer|Der erste Angler|he=hirsch,ru=muschel,wa=graetenschwert|strasse|Hier war einmal Wasser. In dieser Geschichte bleibt es.
300 v. Chr.|Garama, Stadt der Kanäle|morgen|palme*4|aquaedukt lehm|brunnen palme|gras||sahara|Kanalwächter, Pferdelenker|König Itri|he=hoernerreif,ru=falkenkragen,wa=ida,ma=ma2|raqs|Unter jeder Straße fließt ein Fluss.
690|Tamanrasset, die Regenburg|regen|berg|felskirche|farnbaum fels|gras|regen|sahara|Regenruferin~w, Dattelwache|Dassine~w|he=turban,ru=sternrock,wa=wuestenmond,ma=ma14|eskrima|Ihr Gedicht hat einen Krieg beendet. Ihr Schwert zwei.
870|Baumstadt im Ahaggar|schwuel|urwald|baumstadt*2|farnbaum lampion|laub|pollen|elfen|Astläufer, Harzsammler|Elidyr vom Südast|he=wurzelkrone,ru=rinde,wa=rapier,ma=ma3|s_weitweg|Er ist noch nie auf dem Boden gewesen.
1070|Karawane der Schiffe|abend|huegel|dau*2 schilf|zelt palme|gras||sahara|Segelnomade, Salzträger|Kapitänin Tin Hinan~w|he=tagelmust,ru=boubou,wa=takoba,ma=ma2|zulu|Ihre Kamele können schwimmen.
1190|Markt von Taghaza|tag|lehm:#d8d0c0*2|basar*2|fass brunnen|platten||teufel|Dschinn im Dienst, Lampenputzer|Marid ohne Flasche|he=halbmond,ru=spiegelpanzer,wa=kilic,ma=ma14,l=3|raqs|Drei Wünsche hat er noch. Er will sie selbst.
1324|Mansa Musas Rückweg|wueste|duenen|lehm heer|palme karren|sand|staub|mali|Goldträger, Sänger|Der, der den Rest behielt|he=krone,ru=kette,wa=ida,ma=ma2|trunken|In Kairo war Gold nichts mehr wert. Nur bei ihm.
1377|Sternwarte von Timbuktu|nacht|duenen|sternwarte lehm|gestell laterne|platten||astronom|Sternenzähler, Linsenschleifer|Mariam al-Astrulabi~w|he=sonnenmaske,ru=sternrock,wa=mondsichel,ma=ma14|s_vielleicht|Sie hat deinen Tod ausgerechnet. Und sich verrechnet.
1420|Krokodilhof am Niger|schwuel|fluss|pfahlhaus lehm|schilf fass|matsch||echsen|Uferwache, Zahnputzerin~w|Sobek der Pünktliche|he=khepresh,ru=falkenkragen,wa=khopesh,ma=ma2,volk=9|jaguar|Er lächelt immer. Er kann nicht anders.
1500|Die grüne Pyramide|abend|palme*4|pyramide:#5c8c5c|farnbaum statue|gras|blueten|katzen|Gartenkatze, Schattenlieger|Pharao Mihos|he=nemes,ru=falkenkragen,wa=lotusklinge,ma=ma14|silat|Gebaut als Kratzbaum. Bewundert als Weltwunder.
1550|Letzter Brunnen der Wüste|staub|duenen*2|ruine:#a89068|brunnen totbaum|sand|staub sturm|untote|Verdursteter, Sandleib|Der Durst|he=maskenhelm,ru=boubou,wa=henker,ma=ma4,volk=14,l=2|henker|Er will nur einen Schluck. Er meint dich.`},
{id:'inka',gott:5,n:'Die Inka entdecken Europa',e:'Falsche Geschichte',c:'#d89c28',wa:'sonnenlaeufer',k:`1391|Cusco, Rat der Seefahrer|morgen|berg|terrassen pyramide|steinkopf brunnen|stein||inkaflotte|Knotenleser, Lamahirte|Tupaq der Seefahrer|he=halbmond,ru=unku,wa=sternkeule,ma=ma2|zulu|Im Osten, sagt er, muss auch noch jemand sein.
1392|Schilfwerft am Titicacasee|tag|schneeberg|schilf*4|schilfschiff fass|gras||inkaflotte|Schilfbinder, Taucherin~w|Baumeisterin Illari~w|he=adler,ru=ichcahuipilli,wa=kolben,ma=ma3|eskrima|Ihr Schiff wächst noch, während es fährt.
1393|Mitten im Atlantik|sturm|meer*2|schilfschiff galeone|fass|planken|regen|seekhmer|Entersegler, Perlentaucherin~w|Admiral Sovann|he=muschel,ru=muschel,wa=lotusklinge|silat|Ihr hattet beide dieselbe Idee.
1394|Lissabon, 12. Oktober|tag|altstadt:#d8c0a0|galeere hafen|fass karren|pflaster||iberer_|Hafenwache, Staunender|Der König, der sich verkroch|he=krone,ru=0,wa=stechschwert,ma=ma0|fiore|Fremde stehen am Strand und nennen das Land Neu-Cusco.
1395|Jahrmarkt in Brügge|tag|kirche|fachwerk*2 basar|fass heu|pflaster||glockner|Tuchhändler, Bierbrauer|Zunftmeister Joost|he=glocke,ru=zunft,wa=goedendag|trunken|Er tauscht drei Rüstungen gegen eine Kartoffel.
1396|Stiftskeller der Mönche|gruft||verlies|fass*2|stein||bauer|Braumönch, Kellermeister|Bruder Humulus|he=gugel,ru=kutte,wa=kriegsgabel|trunken|Chicha gegen Bockbier. Es gibt nur Verlierer.
1398|Schwarzwald, Kakaopflanzung|schwuel|wald|farnbaum*2 blockhaus|heu fass|erde|pollen|druiden|Bohnenwächter, Schattenbauer|Oisin Kakaobart|he=wurzelkrone,ru=rinde,wa=wurzelkeule,ma=ma15|capo|Er sagt, das Klima habe sich geändert.
1400|Alpenpass, Straße der Läufer|schnee|schneeberg*2|bruecke:#8c8478|fels fahnenrot|schnee|schnee|eidgen|Passwächter, Käseträger|Hensli ohne Schwindel|he=eisenhut,ru=brigantine,wa=hellebarde|ochs|Die Läufer grüßen ihn. Er grüßt nie zurück.
1402|Paris, Tempel der Sonne|abend|kathedrale:#c8b080|sonnentor|banner:#d89c28 brunnen|platten||inkaflotte|Sonnenjungfrau~w, Tempelwache|Hohepriester Amaru|he=sonnenmaske,ru=federhemd,wa=sonnenlaeufer,ma=ma3|jaguar|Der Turm wurde einfach vergoldet und umgedreht.
1405|Gipfel zu Avignon|innen||saal:#a08c70|thron:#c89838 kronleuchter|marmor||katharer|Schreiber, Leibwache|Papst Azalais~w|he=busse,ru=herold,wa=ketzerklinge,ma=ma2|liecht|Drei Päpste gab es schon. Sie ist die vierte und die beste.
1410|Machu Picchu am Matterhorn|blut|schneeberg|terrassen|steinkreis fanal|stein|schnee|inkaflotte|Bergläufer, Steinsetzer|Sapa Inka Wayra|he=halbmond,ru=bernstein,wa=sonnenlaeufer,ma=ma14,c=#d8a030 #fff0a0 #8c1c24|s_ohnehin|Er hat die Sonne an einen Pfosten gebunden. Sie hält.`},
{id:'berg',gott:1,n:'Unter dem Berg',e:'Falsche Geschichte',c:'#6c5c8c',wa:'schrott',k:`1240|Goblinmarkt im Harz|gruft||pilzwald basar|laterne fass|erde||goblin|Marktschreier, Zahnhändler|Zottel Dreigroschen|he=turmkrone,ru=zunft,wa=laternenkeule,ma=ma13|capo|Alles hat seinen Preis. Du auch.
1255|Der Aufzug nach unten|gruft||hoehle|gestell fass*2|stein||goblin|Seilgoblin, Kurbelgoblin|Meisterin Mieks~w|he=gugel,ru=schrott,wa=axt|trunken|Er fährt nur, wenn alle gleichzeitig hüpfen.
1261|Pilzwald|nacht|pilzwald*2|pilzwald|pilzwald farnbaum|erde|pollen|goblin|Sporensammler, Hutmacher|Der Alte vom Hut|he=wurzelkrone,ru=rinde,wa=wurzelkeule,ma=ma0|s_vielleicht|Er wächst seit vierhundert Jahren an derselben Stelle.
1277|Schmelze der Orks|brand||fabrikalt hoehle|kessel fanal|stein|funken|orks|Hammerork, Glutschürer|Grombak Eisenlunge|he=horn,ru=kastenbrust,wa=hammer|henker|Er raucht nicht. Das ist er selbst.
1290|Halle der Hauer|gruft||saal:#4c4048|thron:#4c2c24 schaedelfahne|platten||orks|Hallenwache, Trommlerin~w|Königin Morgal~w|he=krone,ru=7,wa=daene,ma=ma11|zulu|Zehn Freier. Zehn Schädel. Ein schöner Zaun.
1302|Rattenstaat, dritter Keller|gruft||rattenhuegel verlies|fass gestell|matsch|nebel|ratten|Rohrwache, Krümelzähler|Der Kellerfürst|he=krone,ru=kutte,wa=stilett,ma=ma4,l=2|fiore|Es gibt nur ihn. Es gibt ihn vierhundertmal.
1318|See ohne Himmel|gruft|meer|hoehle|schilf fanal|strand|nebel|dogger|Blinder Fischer, Tropfenzähler|Ebba Tiefenruf~w|he=muschel,ru=muschel,wa=graetenschwert|eskrima|Sie hat das Meer geerbt, das keiner wollte.
1333|Kristallgärten|vollmond||kristall*2|kristall gestell|eis||elfen|Kristallhüterin~w, Spiegelwache|Maelor der Klare|he=fluegel,ru=sternrock,wa=eisfjord,ma=ma14,l=2|s_gegenueber|In jedem Kristall steht er. In einem davon echt.
1348|Grab des ersten Königs|gruft||verlies statue|grabsteine schaedelfahne|stein|nebel|untote|Grabwache, Kettenträger|Der König unter dem König|he=krone,ru=gotik,wa=henker,ma=ma0,volk=14,l=2|glocke|Über ihm liegen noch elf andere.
1377|Wurzeln der Welt|gruft|wald:#3c3428|hoehle baumstadt|farnbaum pilzwald|laub|pollen|druiden|Wurzelhüter, Erdkriecher|Fedelm Erdmund~w|he=wurzelkrone,ru=rinde,wa=wurzelkeule,ma=ma15|silat|Der Baum oben ist nur ihr Haar.
1400|Das Herz des Berges|brand||hoehle vulkan|fels fanal*2|mond|funken|orks|Lavaträger, Bergwächter|Urzog, der Berg|he=hirsch,ru=kastenbrust,wa=wurzelkeule,ma=ma11,volk=3,l=3|zulu|Er schläft im Stehen. Du bist im Weg.`},
{id:'dogger',gott:4,n:'Das Land in der Nordsee',e:'Falsche Geschichte',c:'#3c7c8c',wa:'graetenschwert',k:`6200 v. Chr.|Doggerland, vor der Flut|morgen|huegel|birke*3|zelt lagerfeuer|gras|nebel|dogger|Rentierjäger, Muschelsucherin~w|Tarn, der die Welle sah|he=hirsch,ru=7,wa=mammutzahn,ma=ma11|strasse|Er hat alle gewarnt. Diesmal hören sie zu.
2000 v. Chr.|Der große Deich|sturm|meer|palisade muehle|schilf*2 fass|matsch|regen|dogger|Deichwache, Grabenzieher|Morwa Deichgräfin~w|he=muschel,ru=muschel,wa=graetenschwert|liecht|Das Meer steht höher als ihr Haus. Sie schläft gut.
52 v. Chr.|Mammutweide|schnee|huegel|mammut*2|mammut birke|schnee|schnee|dogger|Mammutreiter, Fellgerber|Skell auf dem Bullen|he=eberzahn,ru=8,wa=speer,ma=ma11|norden|Caesar wollte sie im Triumphzug. Sie wollten nicht.
450|Lyonesse|abend|meer|burg:#a8b0a8 hain|saeule laterne|gras|blueten|elfen|Turmwache, Harfnerin~w|Ysolde von Lyonesse~w|he=lorbeer,ru=sternrock,wa=rapier,ma=ma2|s_nachhall|Ihr Land steht in jeder Karte am Rand.
793|Lindisfarne wehrt sich|sturm|meer|kirche drachenboot|kreuze fels|strand|regen|woelfe|Plünderer, Rudergänger|Bruder Cuthbert|he=kettenhaube,ru=herold,wa=kolben,ma=ma0,volk=0|glocke|Er hat gebetet. Und vorher trainiert.
1066|Bernsteinhafen|tag|meer|hafen drachenboot|fass karren|planken||bernstein|Tränenfischer, Hafenschreiber|Herkus Bernsteinhand|he=mongole,ru=bernstein,wa=bernsteinklinge,ma=ma15|norden|In seiner Klinge schwimmt eine Fliege. Sie ist älter als alles.
1287|Eisbrücke nach Vinland|polar|eisberg*3|eisberg|eisberg fels|eis|schnee|woelfe|Eisläufer, Schlittenwolf|Skoll Sonnenjäger|he=-,ru=8,wa=eisfjord,ma=ma1|norden|Er rennt der Sonne nach. Fast hätte er sie.
1362|Rungholt, unter Wasser|nebel|meer|glockenturm pfahlhaus|fass fels|strand|nebel|untote|Ertrunkener, Glockenleiche|Der Küster von Rungholt|he=glocke,ru=zunft,wa=glockenhammer,volk=14,l=2|glocke|Bei Ebbe läutet er. Bei Flut auch.
1465|Hanse der Pruzzen|grau|altstadt:#a88068|hafen basar|fass*2|pflaster|regen|bernstein|Zollmeister, Tonnenroller|Auktume, die alles zählt~w|he=pelzmuetze,ru=bernstein,wa=ulfberht,ma=ma15|fiore|Der Orden hat Schulden bei ihr. Große.
1588|Pfahlstadt gegen die Armada|brand|galeone*2|pfahlhaus|kanonealt fass|planken|funken|dogger|Netzwerfer, Enterhaken|Wrack der Lotse|he=morion,ru=muschel,wa=graetenschwert,ma=ma4|eskrima|Er hat ihnen den kürzesten Weg gezeigt. Nach unten.
1600|Tor der Gezeiten|vollmond|meer|kristall sonnentor|fels*2 fanal|strand|nebel|elfen|Gezeitenwache, Mondfischer|Die Frau, die das Meer hält~w|he=krone,ru=sternrock,wa=mondsichel,ma=ma14,l=3|s_unten|Zweimal am Tag wird sie müde.`},
{id:'khan',gott:5,n:'Bis ans letzte Meer',e:'Falsche Geschichte',c:'#2c5c94',wa:'mongolensaebel',k:`1241|Liegnitz, und weiter|grau|huegel|heer|dornen banner:#2c5c94|matsch|regen|weltkhan|Vorreiter, Signalreiter|Bayan der Weiterreitende|he=mongole,ru=6,wa=mongolensaebel,ma=ma1|mamluk_|Der Großkhan starb. Er hat den Brief nie geöffnet.
1244|Wien, Stadt der Jurten|abend|kirche|jurte*3|lagerfeuer karren|gras||weltkhan|Stutenmelker, Stadtwache|Altan Walzertakt|he=pelzmuetze,ru=nagelrock,wa=saebel,ma=ma15|trunken|Er reitet nur im Dreivierteltakt.
1250|Rhein, Brücke aus Pferden|nebel|fluss|bruecke heer|schilf*2|matsch|nebel|hunde|Hirtenhund, Fährtenleser|Theron Rheinwächter|he=spangen,ru=kette,wa=spatha,ma=ma1|liecht|Er kennt jeden, der je vorbeikam. Am Geruch.
1258|Bagdad bleibt stehen|abend|kuppel|bibliothek|brunnen gestell|marmor||astronom|Bücherwächter, Tintenmischerin~w|Bibliothekar Thabit|he=kulah,ru=sternrock,wa=schamschir,ma=ma14|silat|Der Fluss blieb blau. Kein einziges Buch wurde nass.
1261|Dschinnenviertel|vollmond|moschee|basar kuppel|lampion laterne|pflaster||teufel|Teppichwächter, Rauchgeborener|Qandisa~w|he=halbmond,ru=spiegelpanzer,wa=flamberge,ma=ma14,l=3|raqs|Miete zahlt sie in Träumen. In deinen.
1274|Hakata, der stille Wind|tag|meer|dschunke*2|kiefer nobori:#e8e0d0|strand||samurai|Küstenwache, Windbeter|Der Sturm, der nicht kam|he=mempo,ru=do,wa=nodachi,ma=ma6|kendo|Er steht seit drei Jahren am Strand und wartet.
1279|Fuchsheer im Bambus|nebel|bambus*3|pagode|laterne bambus|laub|nebel|fuechse|Trugbild, Speerfuchs|Genkuro Trommelfell|he=jingasa,ru=do,wa=naginata,ma=ma14|iai|Tausend Fahnen. Ein Fuchs.
1290|Dschungel von Champa|schwuel|urwald|prasat|torcn palme|matsch|regen|echsen|Sumpfläufer, Blasrohrschütze|Votan Dreizunge|he=halbmond,ru=bernstein,wa=haizahn,ma=ma11|jaguar|Die Reiter kamen zu Pferd. Die Pferde kamen zurück.
1295|Schwimmende Stadt Angkor|abend|prasat|schwimmstadt|schwimmstadt laterne|planken|blueten|seekhmer|Lotuswache, Bootsbrauerin~w|Königin Bopha~w|he=krone,ru=falkenkragen,wa=lotusklinge,ma=ma2|silat|Die Stadt fährt dem Regen hinterher.
1300|Kap der Stürme|sturm|berg meer|dau*2|fels*2 fanal|gras|regen|weltkhan|Küstenreiter, Kartograf|Temulin am Rand~w|he=maskenhelm,ru=spiegelpanzer,wa=guandao,ma=ma15|zulu|Süden gibt es auch nur einmal.
1310|Prärie der tausend Zelte|tag|huegel|tipi*2 jurte*2|lagerfeuer heu|trocken|staub|weltkhan|Falkner, Büffelreiterin~w|Sorkan Büffelherz|he=federkrone,ru=nagelrock,wa=tomahawk,ma=ma11|eskrima|Beide Völker fanden Zäune lächerlich. Der Rest war einfach.
1320|Das letzte Meer|blut|meer|jurte heer|banner:#2c5c94 fanal|strand||weltkhan|Leibgarde, Totentänzer|Khasar, dem die Welt ausging|he=krone,ru=6,wa=sonnenlaeufer,ma=ma1,c=#c89838 #fff0a0 #1c2c5c|s_spaeter|Er weint nicht. Es ist der Wind.`},
{id:'spiegel',gott:0,n:'Das Jahr, das fehlt',e:'Falsche Geschichte',c:'#8c4c9c',wa:'ketzerklinge',k:`614|Erster Tag des erfundenen Jahres|morgen|huegel|muehle fachwerk|heu fass|gras|pollen|bauer|Zeitloser Bauer, Müller ohne Mühle|Der Schreiber, der sich verschrieb|he=barett,ru=kutte,wa=rapier|fiore|Dreihundert Jahre hat er erfunden. Aus Versehen.
700|Bibliothek der leeren Bücher|innen||bibliothek*2|gestell thron:#4c3c5c|parkett||raben|Seitenfresser, Randnotiz|Frau Kolophon~w|he=eulenmaske,ru=sternrock,wa=rapier,ma=ma14|s_gegenueber|Dein Name steht schon drin. Nur das Ende fehlt.
754|Schwimmendes Kloster|nebel|meer|schwimmstadt kirche|laterne fass|planken|nebel|kerzen|Ruderbruder, Kerzenzieher|Prior Ebbe|he=kapuze,ru=kerze,wa=glefe,ma=ma12|liecht|Gott wohnt links. Das Kloster fährt nach links.
800|Zwei Kaiser, eine Krone|innen||saal:#5c5068|thron:#8c2c38 thron:#2c4c8c|marmor||franken|Linker Hofstaat, Rechter Hofstaat|Karl der Andere|he=krone,ru=6,wa=ulfberht,ma=ma0,c=#a0a0a8 #f0d060 #5c2c7c|norden|Der erste hieß genauso. Das war das Problem.
844|Mondfinsternis zu Prag|vollmond|altstadt:#4c4864|sternwarte|laterne brunnen|pflaster|nebel|astronom|Schattenrechner, Uhrenaufzieherin~w|Meister Hanus|he=sonnenmaske,ru=sternrock,wa=mondsichel,ma=ma14|s_vielleicht|Er hat eine Uhr gebaut, die rückwärts recht hat.
888|Hexensabbat, vertagt|nacht|berg|hain|lagerfeuer totbaum|gras|funken|teufel|Protokollteufel, Hornbläser|Marid aus der Buchhaltung|he=-,ru=frack,wa=flamberge,ma=ma13,volk=13,l=2|trunken|Der Vertrag ist gültig. Seite drei, unten.
901|Glasberg|polar|kristall|kristall*2|eisberg|eis||elfen|Glasbläser, Spiegelbild|Nimue im Glas~w|he=krone,ru=sternrock,wa=eisfjord,ma=ma14,l=3|s_weitweg|Klopfen hilft nicht. Alle klopfen.
910|Jagd auf den letzten Drachen|brand|vulkan|ruine wald:#3c2c28|totbaum fanal|asche|asche funken|echsen|Schuppensammler, Drachenpfleger|Der Drache, sehr klein|he=drache,ru=4,wa=flamberge,ma=ma11,volk=9,l=3|zulu|Früher war er größer. Sagt er.
911|Hof der Masken|innen||saal:#6c4c5c|kronleuchter statue|parkett||nachtwache|Maskenträger, Tänzerin~w|Niemand|he=karneval,ru=frack,wa=galanterie,ma=ma2|fiore|Unter der Maske ist noch eine.
911|Stadt aus Kerzenlicht|nacht|kerzenwald|glockenturm altstadt:#5c4c54|kerzenwald laterne|pflaster|funken|kerzen|Lichtputzer, Schattenknecht|Die Kerze selbst~w|he=kerze,ru=sternrock,wa=kerzenschwert,ma=ma12,volk=1,l=3|s_unten|Sie brennt an beiden Enden.
911|Der letzte Tag, zum dritten Mal|blut|ruine*2|galgen sternwarte|grabsteine fanal|asche|asche|untote|Gestriger, Vorgestriger|Der Mann mit deinem Gesicht|he=-,ru=0,wa=ketzerklinge,ma=ma0,spiegel=1,l=4|s_gegenueber|Er hat alle Kämpfe gewonnen, die du verloren hast.`}].map(f=>(f.k=f.k.replace('|iberer_|','|franken|').replace('|mamluk_|','|husar|').replace(/kanonealt/g,'fass').replace(/fabrikalt/g,'kessel'),f))}
Object.assign(BAU,{
 kerzenwald(){nz(5,i=>{const x=(i-2)*17+jz(4),h=rnd(26,64),b=rnd(5,9);rz('#d8ceb0',x-b/2,-h,b,h+3);rz('#a89c80',x+(ZR>0?b*.1:-b/2),-h,b*.4,h+3);rz('#f0ead8',x-b/2,-h,b,2);nz(3,()=>rz('#e8dfc4',x-b/2+rnd(b-2),-h+1,1.6,rnd(6,18)));lz('#2c2420',1,x,-h,x,-h-4);flammez(x,-h-6,.55)})},
 pilzwald(){nz(4,i=>{const x=(i-1.5)*24+jz(6),h=rnd(18,58),r=rnd(12,24),c=['#a83c34','#8c6ca0','#c8924c','#4c8c84'][rnd(4)|0];pz('#d0c4a8',x-3,2,x-2,-h,x+2,-h,x+4,2);pz('#a89c84',x+1,2,x+.6,-h,x+2,-h,x+4,2);ez(tn_(c,-.4),x,-h+1,r*.92,4);kuppelz(c,x,-h,r,r*.7);nz(6,()=>ez('#f0e8d8',x+jz(r*.7),-h-rnd(1,r*.45),1.8,1.4));if(rnd()<.6)lichtz(x,-h,14,'#a0f0c8')})},
 rattenhuegel(){nz(3,i=>{const x=(i-1)*36+jz(8);kuppelz('#14101a',x,3,26,rnd(14,30));nz(16,()=>{const u=x+jz(24),v=-rnd(0,18);ez('#241e2a',u,v,3.4,1.8);rz('#c83c30',u+2,v-1,1,1)})})},
 glockenturm(){quader('#6c6054',-15,-104,30,107);pz('#3c3034',-19,-104,0,-132,19,-104);rz('#1c1820',-9,-98,18,20);pz('#c89c40',-6,-82,-4,-93,4,-93,6,-82);rz('#e8c870',-1,-82,2,3);nz(3,(i,u)=>fensterz(0,-66+i*20,5,9,rnd()<.4));rz('#8c7c68',-17,-76,34,3)},
 baumstadt(){pz('#4c3828',-12,3,-7,-70,7,-70,14,3);pz('#38281c',2,3,2,-70,7,-70,14,3);laub('#3c6c3c',0,-96,46,24,40);nz(3,i=>{const y=-28-i*17,s=i%2?1:-1;rz('#6c5038',s>0?2:-34,y,32,3);satteld('#8c5c38',s*20,y-13,18,9);rz('#a88860',s*20-7,y-13,14,13);fensterz(s*20,y-10,4,5,1);lz('#5c4430',1,s*4,y+1,s*30,y+9)})},
 hoehle(){nz(13,i=>{const x=(i-6)*44+jz(10),h=rnd(8,46);pz('#241f2a',x-26,-152,x+26,-152,x+jz(6),-128+h)});nz(6,i=>{const x=(i-2.5)*22+jz(5),h=rnd(14,46);pz('#3c3642',x-7,3,x+jz(2),-h,x+7,3);pz('#28242e',x+1,3,x+jz(1),-h,x+7,3)})},
 kristall(){nz(5,i=>{const x=(i-2)*17+jz(5),h=rnd(24,74),b=rnd(6,12),k=jz(9),c=['#8cc8d8','#a8a0e0','#90d8c0'][rnd(3)|0];pz(c,x-b/2,3,x-b/2+k,-h*.8,x+k,-h,x+b/2+k,-h*.8,x+b/2,3);pz(tn_(c,-.3),x+1,3,x+k,-h,x+b/2+k,-h*.8,x+b/2,3);lz(tn_(c,.5),1,x-b/2+1,0,x-b/2+1+k,-h*.78);if(i%2)lichtz(x+k,-h*.6,18,c)})},
 mammut(){const s=rnd()<.5?1:-1,c='#5c4030';for(const x of[-22,-10,12,24])rz(tn_(c,-.2),x*s-4,-22,8,25);ez(c,0,-36,34,20);ez(tn_(c,.1),-4*s,-46,24,12);ez(c,32*s,-46,15,16);lz(c,7,42*s,-42,47*s,-24,44*s,-8,49*s,-4);lz('#f0e8d0',3,38*s,-36,52*s,-24,58*s,-34);nz(12,()=>{const x=jz(30);lz(tn_(c,-.3),1,x,-24+jz(5),x+1,-14)});rz('#1c1418',36*s,-50,2,2)},
 schwimmstadt(){ez('#3c6c70',0,3,62,5);nz(3,i=>{const x=(i-1)*38+jz(4),h=rnd(18,34);ez('#4c8c5c',x,0,20,4);ez('#3c7048',x,1,16,2);rz('#8c6844',x-11,-h,22,h);dachO('#a84c3c',-h,26,14,x);fensterz(x,-h+8,5,7,1);pz('#e890b0',x+15,-2,x+18,-9,x+21,-2)})},
 schilfschiff(){pz('#c8a458',-54,-24,-44,-4,0,3,44,-4,54,-24,40,-12,0,-7,-40,-12);nz(9,i=>lz('#8c6c34',1.4,-40+i*10,-11+Math.abs(i-4)*-.4,-40+i*10,0));lz('#6c5030',2.4,0,-7,0,-62);pz('#e0c890',-24,-58,24,-58,28,-22,-20,-20);ez('#d89c28',2,-40,9,9);nz(8,i=>{const a=i*.785;lz('#d89c28',1.4,2+Math.cos(a)*11,-40+Math.sin(a)*11,2+Math.cos(a)*15,-40+Math.sin(a)*15)})},
 sternwarte(){quader('#a08868',-20,-58,40,61);kuppelz('#4c6c8c',0,-58,22,22);pz('#1c1c2c',-3,-79,3,-79,5,-58,-1,-58);lz('#c8a040',2,2,-66,26,-88);nz(3,i=>{ZC.strokeStyle='#d8b050';ZC.lineWidth=1.4*ZS;ZC.beginPath();ZC.ellipse(ZX+44*ZS,ZY-26*ZS,16*ZS,(5+i*5)*ZS,i*.7,0,7);ZC.stroke()});ez('#e8d080',44,-26,3,3);rz('#6c5030',42,-10,4,13);fensterz(-8,-40,5,9,1);fensterz(8,-40,5,9,0)}});
Object.assign(STILV,Object.fromEntries('kerzen:liecht norden glocke|glockner:glocke liecht|nachtwache:fiore liecht trunken|ratten:capo fiore strasse|goblin:capo trunken strasse|orks:zulu henker norden|elfen:ochs iai fiore|katzen:raqs jaguar silat|loewen:zulu gladius jaguar|hunde:liecht glocke|woelfe:norden|fuechse:iai kendo wudang|raben:fiore ochs|echsen:jaguar eskrima|stiere:zulu henker|teufel:husar trunken silat|untote:henker glocke|ewigrom:gladius|inkaflotte:jaguar zulu|sahara:zulu eskrima silat|seekhmer:silat eskrima|druiden:norden trunken|bernstein:norden husar|dogger:strasse zulu|katharer:ochs liecht|weltkhan:husar|astronom:silat wudang'.split('|').map(z=>{const [k,l]=z.split(':');return [k,l.split(' ')]})));
// Zeichnen: alles klein und hart vergroessert
const fr=v=>Math.round(v*Q)/Q;
function teil(F,k,a,b,oben,nur){const i=F.P[k];if(!i)return;const an=oben?Math.atan2(b[0]-a[0],-(b[1]-a[1])):-Math.atan2(b[0]-a[0],b[1]-a[1]),q=anker(F.M[k]),z=F.nat||U*F.gr;F.AN[k]=[a[0],a[1],an];S.save();S.translate(a[0],a[1]);S.rotate(an);S.drawImage(i,-q[0]*z,-q[1]*z,i.width*z,i.height*z);S.restore()}
function stumpf(p,r=10){S.fillStyle='#3c060c';S.fillRect(p[0]-r,p[1]-r*.7,2*r,r*1.5);S.fillStyle='#a01a20';S.fillRect(p[0]-r+U,p[1]-r*.7+U,2*r-2*U,r*1.5-2*U);S.fillStyle='#f0e4c8';S.fillRect(p[0]-U,p[1]-U,2*U,2*U)}
function male(F){const N=F.N,T=F.T;S.save();S.translate(fr(F.x),fr(G));S.scale(F.f,1);F.AN=F.AN||{};if(!F.tot){S.fillStyle='rgba(10,6,8,.45)';S.fillRect(-70,-U,140,3*U);S.fillRect(-52,-2*U,104,5*U)}
 const bein=(B,s)=>{teil(F,'os'+s,B[0],B[1]);if(T['osch'+s].ab){stumpf([lerp(B[0][0],B[1][0],.42),lerp(B[0][1],B[1][1],.42)],13);return}if(!T['usch'+s].ab){if(F.P['fu'+s]){const w=N.fw?N.fw[s-1]:Math.atan2(B[2][0]-B[1][0],B[2][1]-B[1][1])*.35;teil(F,'fu'+s,B[2],[B[2][0]+Math.sin(w)*30,B[2][1]+Math.cos(w)*30])}teil(F,'us'+s,B[1],B[2])}else stumpf(B[1],12)};
 const arm=(a,s)=>{teil(F,'oa'+s,a[0],a[1]);if(T['oarm'+s].ab){stumpf([lerp(a[0][0],a[1][0],.4),lerp(a[0][1],a[1][1],.4)]);return}if(T['uarm'+s].ab){stumpf(a[1]);return}teil(F,'ua'+s,a[1],a[2]);if(T['hand'+s].ab)stumpf([lerp(a[1][0],a[2][0],.8),lerp(a[1][1],a[2][1],.8)],8)};
 const waf=()=>{if(F.fuehr&&F.wf)teil(F,F.wk,N.hand,[N.hand[0]+N.wd[0]*50,N.hand[1]+N.wd[1]*50],1)},sch=()=>{if(F.sch){const c=N.A2[2];teil(F,'sc',[c[0]+12,c[1]],[c[0]+12+N.wd[0]*4,c[1]-50],1)}};
 zierHinten(F,N);rattenHinter(F);if(capeVon(F))capeHinten(F,N);else if(F.P.ma)teil(F,'ma',[N.hals[0]-8,N.hals[1]+12],[N.hals[0]-42-F.vx*F.f*.16-F.lv*.1,N.hals[1]+150]);if(F.P.rs_)teil(F,'rs_',[N.hip[0]-20+(N.hals[0]-N.hip[0])*.5,lerp(N.hip[1],N.hals[1],.52)],[N.hals[0]-20,N.hals[1]-40],1);if(F.P.rw){const e=[N.hals[0]-N.hip[0],N.hals[1]-N.hip[1]],a=[N.hals[0]-20-e[1]*.02,N.hals[1]-6];teil(F,'rw',a,[a[0]-e[0]*.9-30,a[1]-e[1]*.9],1)}const v2=F.fuehr===2;if(!v2)arm(N.A2,2);else arm(N.A1,1);bein(N.B2,2);bein(N.B1,1);if(N.tl){stumpf(N.hip,15);stumpf(N.tl,17)}teil(F,'ru',N.tl||N.hip,N.hals,1);
 if(F.darm){const h=N.hip;for(let i=0;i<9;i++){const a=i*.9+Math.sin(vt*3+i)*.2;S.fillStyle=i%2?'#c05058':'#8a2830';S.fillRect(fr(h[0]+22+Math.cos(a)*(6+i)),fr(h[1]-22+i*6),3*U,2*U)}}
 const rs=F.rs=(F.rs||0)+((-F.vx*F.f*.05-F.lv*.02)-(F.rs||0))*.12;teil(F,'ro',[N.hip[0],N.hip[1]-10],[N.hip[0]+rs*4,N.hip[1]+60]);if(F.P.gw&&F.wk!=='do')teil(F,'gw',[N.hip[0]+12,N.hip[1]-2],[N.hip[0]-44+rs*3,N.hip[1]+72],1);if(F.sch&&!v2)sch();
 capeVorn(F,N);if(T.kopf.ab)stumpf([N.hals[0]+2,N.hals[1]-4],14);else{teil(F,F.hz?'he':'ko',N.hals,N.kopf,1);augenSchein(F);kerzenLicht(F,N)}zierKopf(F,N);waf();if(!v2)arm(N.A1,1);else arm(N.A2,2);verlBild(F,N);capeSchulter(F,N,v2?null:N.A1);zierSchulter(F,N);rattenVor(F);zierVorn(F,N);S.restore()}
function welt(){const cam=A.cam;weltGrund(cam);S.imageSmoothingEnabled=false;S.save();S.translate(-fr(cam),0);
 for(const [x,y,s,c] of A.BO){S.fillStyle=c;S.fillRect(fr(x-s),fr(y),fr(s*2),U)}if(A.lache>0){S.fillStyle='#5a0c12';S.beginPath();S.ellipse(A.lx,G+8,100*A.lache,10*A.lache,0,0,7);S.fill();S.fillStyle='#7c1018';S.beginPath();S.ellipse(A.lx-6,G+7,74*A.lache,6*A.lache,0,0,7);S.fill()}
 for(const d of A.D){const q=anker(d.M),i=d.P,z=U*d.g;S.save();S.translate(d.x,d.y);S.scale(d.f,1);S.rotate(d.w*d.f);if(d.sp)S.scale(-1,1);const m=d.k==='he'||d.k==='ko'?46:d.k==='wa'?(d.c||60):d.k==='gl'?-(d.my||30):0;S.drawImage(i,-q[0]*z,-q[1]*z+m,i.width*z,i.height*z);S.restore()}
 siegBild(0);const O=[...A.F].sort((a,b)=>(b.tot?1:0)-(a.tot?1:0)||a.schwung-b.schwung);for(const F of O){if(F.wf&&F.fuehr&&!F.tot&&F.schwung>900){const w=F.wf,h=F.hw,l=w.L;for(let k=1;k<7;k++){const a=w.th-w.om*.010*k;S.globalAlpha=(.32-.045*k)*cl((F.schwung-900)/900,0,1);S.strokeStyle=F.fs&&F.fs.r>1?F.fs.c:'#fff4e0';S.lineWidth=9-k;S.beginPath();S.moveTo(h[0]+Math.sin(a)*l*.45,h[1]-Math.cos(a)*l*.45);S.lineTo(h[0]+Math.sin(a)*l,h[1]-Math.cos(a)*l);S.stroke()}S.globalAlpha=1}male(F);
  if(F.ben>.3&&!F.tot&&!F.T.kopf.ab){const k=F.welt(F.N.kopf);S.fillStyle='#ffe28a';for(let i=0;i<4;i++){const a=vt*5+i*1.57;S.fillRect(fr(k[0]+Math.cos(a)*32),fr(k[1]-26+Math.sin(a)*8),2*U,2*U)}}}
 siegBild(1);if(A.bl>0){A.bl-=1/60;S.fillStyle='#fffbe8';const [x,y]=A.bx;for(let k=0;k<4;k++){S.save();S.translate(x,y);S.rotate(k*.785+.3);S.fillRect(-28+k%2*8,-U,56-k%2*16,2*U);S.restore()}}
 for(const p of A.PT){S.fillStyle=p.c;S.fillRect(fr(p.x),fr(p.y),p.s,p.s)}S.restore();
 wetterMal(cam)}
function bildA(){welt();X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=false;const wk=A.wk>.1?Math.sin(vt*140)*A.wk*2.4:0,wy=A.wk>.1?Math.cos(vt*117)*A.wk*1.6:0,P=A.F[0];X.fillStyle='#0a0608';X.fillRect(0,0,2272,1048);const mal=(dx,al)=>{X.save();X.globalAlpha=al;X.translate(1136+wk+dx,G*2+wy);X.scale(A.zo,A.zo);X.translate(-1136,-G*2);const ww=S0.width*2*U+16,hh=S0.height*2*U+8;X.drawImage(S0,-8,-8,ww,hh);X.restore()};
 if(A.zo<1){X.save();X.translate(1136,G*2);X.scale(A.zo*1.14,A.zo*1.14);X.translate(-1136,-G*2);X.drawImage(S0,-8,-8,S0.width*2*U+16,S0.height*2*U+8);X.restore();X.fillStyle='rgba(10,6,10,.25)';X.fillRect(0,0,2272,1048)}mal(0,1);if(!A.film&&!A.vb&&P.ben>.25&&!P.tot)mal(26*Math.sin(vt*5),.42);
 const v=A.vg||(A.vg=(()=>{const v=X.createRadialGradient(1136,560,520,1136,560,1350);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(8,4,8,.62)');return v})());X.fillStyle=v;X.fillRect(0,0,2272,1048);if(!P.tot&&P.blut<55){X.fillStyle=`rgba(110,0,8,${.30*(1-P.blut/55)*(.75+.25*Math.sin(vt*6))})`;X.fillRect(0,0,2272,1048)}if(P.blind&&!P.tot&&!A.film&&!A.vb){const b=X.createLinearGradient(0,0,760,0);b.addColorStop(0,'rgba(60,0,6,.8)');b.addColorStop(1,'rgba(60,0,6,0)');X.fillStyle=b;X.fillRect(0,0,760,1048)}hud()}
const TXC={};function text(t,x,y,g,a='left',f='#fff4d0',lo='#e0a860',al=1,mw=0){X.save();X.globalAlpha=al;X.font=g+'px Deliverance, serif';if(mw){const b=X.measureText(t).width;if(b>mw){g=Math.max(22,g*mw/b);X.font=g+'px Deliverance, serif'}}X.textAlign=a;X.lineJoin='round';X.lineWidth=g*.2;X.strokeStyle='#140a1c';X.strokeText(t,x,y+3);const v=X.createLinearGradient(0,y-g*.75,0,y);v.addColorStop(0,f);v.addColorStop(.55,f);v.addColorStop(1,lo);X.fillStyle=v;X.fillText(t,x,y);X.restore()}
// Koerperbild: grau Panzer, hell Haut, orange und rot verwundet, schwarz ab
const KB={kopf:[4.5,0,5,4.6],hals:[5.8,4.8,2.4,1.2],brust:[3,6.2,8,4],bauch:[3.4,10.4,7.2,3.8],oarm1:[11.3,6.2,2.3,4],uarm1:[11.3,10.4,2.3,3.2],hand1:[11.3,13.8,2.3,1.7],oarm2:[.4,6.2,2.3,4],uarm2:[.4,10.4,2.3,3.2],hand2:[.4,13.8,2.3,1.7],osch1:[7.2,14.4,3.2,4],usch1:[7.2,18.6,3.2,4.4],osch2:[3.6,14.4,3.2,4],usch2:[3.6,18.6,3.2,4.4]};
function koerperbild(F,x,y,s,re){X.fillStyle='rgba(16,8,14,.72)';X.fillRect(x-10,y-8,14*s+20,23*s+16);for(const t in KB){const [a,b,w,h]=KB[t],T=F.T[t],q=T.f/T.v,xx=x+(re?14-a-w:a)*s,yy=y+b*s;if(T.ab){X.fillStyle='#3a0a10';X.fillRect(xx,yy,w*s,3);continue}X.fillStyle=q>.97?(T.r>.2?'#a8b0bc':'#e0c49c'):q>.72?'#e8a040':q>.4?'#e0602c':'#c01c20';X.fillRect(xx,yy,w*s,h*s);if(T.r>.2){X.fillStyle='rgba(236,240,248,.8)';X.fillRect(xx,yy,w*s*cl(T.r/(T.m||1),0,1),3)}}}
function hud(){const [P,Z]=A.F,b=(F,re)=>{const w=470,x=re?2272-60-w-120-SR*.85:60+120+SR*.85;const r=(v,c,c2,y,h)=>{X.fillStyle='#140a10';X.fillRect(x-6,y-6,w+12,h+12);X.fillStyle='#2c1016';X.fillRect(x,y,w,h);const l=w*cl(v/100,0,1);X.fillStyle=c;X.fillRect(re?x+w-l:x,y,l,h);X.fillStyle=c2;X.fillRect(re?x+w-l:x,y,l,h*.3)};r(F.blut,'#a81c1e','#d84a3a',82,22);r(F.st,'#b08430','#e8c060',118,10);koerperbild(F,re?2272-56-98-SR*.85:56+SR*.85,30,7,re);text(F.k,re?x+w:x,64,46,re?'right':'left','#fff4d0',re?'#ff9060':'#e0a860',1,560);let q=[];if(F.rate>1.2)q.push(F.rate>5?'verblutet':'blutet');if(F.lunge<.5)q.push('Lunge');if(F.ben>.2)q.push('benommen');if(F.blind)q.push('ein Auge');if(q.length&&!F.tot)text(q.join(', '),re?x+w:x,168,32,re?'right':'left','#ffb0a0','#d83028',.9)};b(P,0);b(Z,1);if(A.rang)text(A.rang,1136,62,40,'center','#fff4d0','#e0a860',.95,760);
 // Warnpfeil: auf welcher Linie der Gegner schlaegt
 if(Z.hb&&!Z.tot&&Z.hb.t<Z.hb.ta+Z.hb.tz&&LHOCH[Z.hb.art]!==undefined){const u=Z.hb.t/(Z.hb.ta+Z.hb.tz),sx=((Z.x-104-u*40)-A.cam-568)*2*A.zo+1136,sy=((G-lerp(236,62,(lhoch(Z.hb)+1)/2))-G)*2*A.zo+G*2;X.fillStyle='#140a10';X.beginPath();X.moveTo(sx-34,sy);X.lineTo(sx+26,sy-34);X.lineTo(sx+26,sy+34);X.fill();X.fillStyle=u<.5?'#ffd070':'#ff5a30';X.beginPath();X.moveTo(sx-24,sy);X.lineTo(sx+20,sy-25);X.lineTo(sx+20,sy+25);X.fill()}
 if(A.fecht&&P.wf&&Z.wf){const B=A.fecht,m=mitte_(P,Z),x=1136,y=985,w=420,h=Z.hart>.52;X.fillStyle='#140a10';X.fillRect(x-w/2-6,y-6,w+12,32);X.fillStyle='#2c1016';X.fillRect(x-w/2,y,w,20);X.fillStyle=B.bal>0?'#e8c060':'#c8322c';X.fillRect(B.bal>0?x:x+B.bal*w/2,y,Math.abs(B.bal)*w/2,20);X.fillStyle='#fff4e0';X.fillRect(x-3,y-5,6,30);text(h?'Er drückt hart':'Er ist weich',x,y-20,44,'center',h?'#ffd0b0':'#c8f0ff',h?'#ff5a30':'#4aa0d8')}
 for(const z of A.Z)text(z.s,cl((z.x-A.cam-568)*2*A.zo+1136,240,2030),(z.y-G)*2*A.zo+G*2-70*z.t,z.g?52:42,'center',z.g?'#ffd0b0':'#fff0c0',z.g?'#ff4030':'#e0a060',Math.min(1,(1.1-z.t)*4));
 if(A.tx){const u=1.1-A.tx.z,s=1.3-.3*gl(u/.12);text(A.tx.t,1136,206,80*s,'center',A.tx.f||'#ffe8d0','#e03828',Math.min(1,A.tx.z*4))}
 if(!A.steuer||A.ende&&A.ende.z>1)return;
 const jx=STK.x,jy=STK.y,r=STK.r;X.globalAlpha=.42;X.fillStyle='#1c1218';X.beginPath();X.arc(jx,jy,r,0,7);X.fill();X.globalAlpha=.75;X.lineWidth=6;X.strokeStyle='#d8b060';X.stroke();X.globalAlpha=1;if(A.fecht){for(const [t,ax,ay,al] of[['Winden',0,-r-22,'center'],['Hände',0,r+50,'center'],['Drücken',r+18,12,'left'],['Wechseln',-r*.62,12,'center']])text(t,jx+ax,jy+ay,38,al,'#ffe9b0','#e09040')}else for(const [n,w] of[['scheitel',90],['kopf',45],['stich',0],['bein',-45],['unter',-90]]){const an=P.hb&&P.hb.art===n,x=jx+Math.cos(w*R_)*r,y=jy-Math.sin(w*R_)*r;X.save();X.translate(x,y);X.rotate(-w*R_);X.fillStyle=an?'#ff7a3c':'#d8b060';X.beginPath();const g=an?30:18;X.moveTo(g,0);X.lineTo(-g*.6,-g*.8);X.lineTo(-g*.6,g*.8);X.fill();X.restore()}
 {const zx=P.sx*r*.8,zy=P.sy*r*.8;A.jx=(A.jx||0)+(zx-(A.jx||0))*.6;A.jy=(A.jy||0)+(zy-(A.jy||0))*.6;const a=Math.atan2(A.jx,-A.jy),l=hyp(A.jx,A.jy);if(l>24){X.save();X.translate(jx,jy);X.rotate(a);X.fillStyle='rgba(232,228,220,.8)';X.beginPath();X.moveTo(-7,-l+30);X.lineTo(0,-l-64);X.lineTo(7,-l+30);X.fill();X.restore()}X.fillStyle='#d8b060';X.beginPath();X.arc(jx+A.jx,jy+A.jy,42,0,7);X.fill();X.fillStyle='#8a6438';X.beginPath();X.arc(jx+A.jx,jy+A.jy,28,0,7);X.fill()}
 {const {x,y,w,h}=GANG;X.globalAlpha=.42;X.fillStyle='#1c1218';X.beginPath();X.roundRect(x-w/2,y-h/2,w,h,h/2);X.fill();X.globalAlpha=.75;X.lineWidth=6;X.strokeStyle='#d8b060';X.stroke();X.globalAlpha=1;for(const v of[-1,1]){X.fillStyle=P.geh*v>.1?'#ffb040':'rgba(216,176,96,.5)';X.beginPath();X.moveTo(x+v*(w/2-22),y);X.lineTo(x+v*(w/2-46),y-18);X.lineTo(x+v*(w/2-46),y+18);X.fill()}A.gx=(A.gx||0)+(P.geh-(A.gx||0))*.5;X.fillStyle='#d8b060';X.beginPath();X.arc(x+A.gx*(w/2-h/2),y,h*.42,0,7);X.fill();X.fillStyle='#8a6438';X.beginPath();X.arc(x+A.gx*(w/2-h/2),y,h*.27,0,7);X.fill()}
 for(const k of KN){const an=k.id==='b'?P.bl:P.druck[k.id]>0,zu=k.id==='k'&&P.trittP>0&&!an;X.globalAlpha=an?.92:zu?.28:.5;X.fillStyle=an?'#7c2a1c':'#1c1218';X.beginPath();X.arc(k.x,k.y,k.r,0,7);X.fill();X.lineWidth=6;X.strokeStyle=an?'#ffe08a':'#d8b060';X.stroke();X.globalAlpha=zu?.5:1;text(k.t,k.x,k.y+12,36,'center');X.globalAlpha=1}}
const STK={x:270,y:772,r:200},GANG={x:1950,y:942,w:470,h:104},KN=[{id:'k',t:'Tritt',x:2110,y:780,r:72}];
function neu(a,na,b,nb,o={}){A={t:0,F:[],PT:[],D:[],Z:[],BO:[],L:o.L||[],cam:380,zo:1,wk:0,stop:0,zeit:1,zl:0,lache:0,lx:0,steuer:1,start:o.start||0,rang:o.rang,regen:o.regen,film:o.film};const m=950;A.F=[new Kaempfer(a,na,m-(o.ab||175),1),new Kaempfer(b,nb,m+(o.ab||175),-1)];A.F.forEach(f=>{f.pose();f.AN={}});if(o.k!==undefined)A.F[1].gen={k:o.k,n:0};A.F.forEach(male);if(o.blutig){const z=sd;blutig(A.F[0],o.blutig);sd=z}sage(o.sage||'Kämpft!');return A}
// Nach dem Sieg heil in den naechsten Kampf, aber blutig dort, wo man zuletzt verletzt war
const schwere=F=>{const o={};for(const t in F.T){const T=F.T[t];o[t]=T.ab?1:1-Math.max(0,T.f)/T.v}return o};
function blutig(F,s){for(const t in s){const v=s[t];if(v<.06)continue;const p=F.welt(wo(F,t,.5)),k=t==='kopf'||t==='hals'?'he':BILDT[t],n=v>.8?4:v>.4?2:1;for(let i=0;i<n;i++)klecks(F,k,[p[0]+rnd(-9,9)*i,p[1]+rnd(-8,14)*i],10+38*v);for(let i=0;i<v*70;i++){const w={t,k:.5,b:k};w.q=lokal(F,k,p);if(w.q){w.lx=rnd(-7,7)*v;w.l=rnd(0,24*v);rinne(F,w)}}}for(let i=0;i<9;i++){const w=F.wf,p=F.welt([F.N.hand[0]+F.N.wd[0]*rnd(70,170),F.N.hand[1]+F.N.wd[1]*rnd(70,170)]);klecks(F,'wa',p,7)}for(let i=0;i<14;i++)klecks(F,wahl_(['ru','ro','ua1','oa1','us1']),F.welt([rnd(-20,30),-rnd(20,190)]),1.5)}
// ================================================================ Steuerung: Schieber mit festem Ursprung in der Kreismitte. Winkel = Richtung der Klinge, Weg nach aussen = Arm strecken.
const RG=(F)=>F.rg||(F.rg={a:0,r:0,za:0,zr:0,va:0,vr:0,sto:0,dreh:0,cd:0,hl:0,fT:-9,fA:0,fM:0,stT:-9,ob:-9,un:-9});
const hand0=(a,r)=>{const d=a/R_,c=Math.cos(a),s=Math.sin(a),x=30+(c>0?84*c:46*c)*r,y=2+s*(20+64*r),p0=54+d*.55,p1=d<-90?58+(d+90)*1.25:90+d*(d<0?.36:.42),u=r*r*(3-2*r);return [x,y,lerp(p0,p1,u)]};
// In der Mitte steht die Haltung des Stils, nach aussen wird daraus auf seiner eigenen Bahn der gestreckte Arm
const hand_=(a,r,fs,W_,wp)=>{const q=hand0(a,r);return fs?stilHand(q,a,r,fs,W_,wp):q};
let PAR_=[.6,-.75,1.5,.27];const muede=(F,c=1)=>{const t=A.t,h=F.hf=(F.hf||0)*Math.exp(-(t-(F.ht??-9))/1.5)+.62*c;F.ht=t;const e=eigF(F);return 7.2*c*Math.max(1,h)**1.35*(F.fs.m.kraft||1)*(e==='flink'?.78:e==='lang'?1.14:1)};
Kaempfer.prototype.arm_=function(dt){const F=this,w=F.wf,N=F.N,g=RG(F);
 const fs_=F.fs;if(g.reg>0)g.reg-=dt;g.sto-=dt;g.dreh=g.reg>0?.1:0;g.cd-=dt;if(F.rip>0)F.rip-=dt;
 const zug_=fuehren(F,g,dt);F.sx=g.r*Math.cos(g.a);F.sy=g.r*Math.sin(g.a);F.ay=Math.sin(g.a)*.5*g.r;if(!zug_)F.au=(F.au||0)*(1-Math.min(1,dt*7));
 let zx,zy,pz,omz=0,hart=F.gen?1.25+.7*Math.sqrt(F.gen.k):1.9;const bd=A.vb&&F.off<=0?bindArm(F):null;if(zug_){[zx,zy,pz,omz]=zug_;hart*=1.25*(F.gen?1:F.weich||1)}else if(bd){[zx,zy,pz]=bd;hart*=1.25}else [zx,zy,pz]=fuehrP(fs_,g.a,g.r,wippF(F));const fest=zug_||bd;if(F.off>0){hart=.75;zx-=26;zy+=F.offy*34;pz+=F.offy*46}pz*=R_;
 const k=F.kraft*hart,sh=F.welt(N.sh),tx=sh[0]+zx*F.f*F.gr,ty=sh[1]+zy*F.gr;if(w.neu){w.neu=0;w.th=F.f*F.phi;w.x=sh[0]+F.hx*F.f+Math.sin(w.th)*w.c;w.y=sh[1]+F.hy-Math.cos(w.th)*w.c;w.vx=w.vy=w.om=0}
 const h=F.hw,gv=F.tempo(-w.c);let ks=fest?2600:1500,kd=fest?70:60,fx=(tx-h[0])*ks-(gv[0]-F.vx)*kd,fy=(ty-h[1])*ks-gv[1]*kd;const f=hyp(fx,fy),fm=(fest?40000:27000)*k;if(f>fm){fx*=fm/f;fy*=fm/f}F.stoss(-w.c,fx*dt,fy*dt);F.st=Math.max(0,F.st);
 const d=wr(F.f*pz-w.th),am=(fest?2600:520)*k/Math.max(.55,w.m**.8);w.om+=cl(fest?d*3800-(w.om-F.f*omz)*104:d*900-w.om*46*fs_.d,-am,am)*dt;w.vy+=200*dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.th+=w.om*dt;
 const hh=F.hw;let ax=hh[0]-sh[0],ay=hh[1]-sh[1];const R=114*F.gr,q=hyp(ax,ay);if(q>R){const nx=ax/q,ny=ay/q;w.x-=nx*(q-R);w.y-=ny*(q-R);const v=F.tempo(-w.c),vn=(v[0]-F.vx)*nx+v[1]*ny;if(vn>0){const j=vn/F.lager(-w.c,nx,ny);F.stoss(-w.c,-nx*j,-ny*j)}}
 const lo=F.punkt(w.L-w.c);if(lo[1]>G+4){w.y-=(lo[1]-G-4)*.5;const v=F.tempo(w.L-w.c);if(v[1]>0)F.stoss(w.L-w.c,0,-v[1]/F.lager(w.L-w.c,0,1)*1.1)}
 const z=F.hw;F.hx=(z[0]-sh[0])*F.f;F.hy=z[1]-sh[1];F.phi=F.f*w.th;F.schwung=hyp(...F.tempo(w.L-w.c))};
// Einhaendige Fechtwaffen: die freie Hand haelt hinten das Gleichgewicht
const pose_=Kaempfer.prototype.pose;Kaempfer.prototype.pose=function(){const N=pose_.call(this),F=this,fs=F.fs;if(!fs||F.gott!==undefined)return N;if(F.einh===undefined||F.einw!==F.wn_){F.einw=F.wn_;F.einh=F.wk==='do'||!zweihand(F.wn_)&&fs.hd!=='b'||fs.hd==='h'&&TP.m['wa_'+F.wn_].stich>=1.5&&!zweihand(F.wn_)}if((F.einh||F.wk==='do')&&F.fuehr===1&&F.kann(2)&&!F.sch){const o=[N.sh[0]+4,N.sh[1]+2],s=Math.sin(vt*2.2)*3,u=F.au||0,q=(FREI[fs.hd]||FREI.h)(u,s,F.wp_||[0,0,0,0,0]),L1=46*F.gr,L2=68*F.gr;let dx=q[0],dy=q[1],d=hyp(dx,dy);if(d>L1+L2-2){dx*=(L1+L2-2)/d;dy*=(L1+L2-2)/d;d=L1+L2-2}const b=Math.atan2(dx,dy),w=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*Math.max(d,26)),-1,1)),a=b-(dx<0?-w:w);N.A2=[o,[o[0]+Math.sin(a)*L1,o[1]+Math.cos(a)*L1],[o[0]+dx,o[1]+dy]]}return N};
// Klinge an Klinge: Wer in den Stich hineindreht, schlaegt ihn weg und bekommt eine schnelle Riposte
const parade_=(F,O,P)=>{const f=RG(F),o=RG(O);const eF=eigF(F),eO=eigF(O);if(eF==='biegt'&&rnd()<.5){A.bind=null;A.bz=.3;sage('Drumherum gebogen!','#ffd0b0');ton('schild',.2,1.7);return}const p=P.punkt(A.bind.sp),s=O.wf?Math.sign(o.va||Math.sin(o.a-f.a))||1:1;klang(p,1);const vt_=vorteil(artF(O),artF(F));F.off=.72+.16*vt_;F.offy=s;F.wf.om+=F.f*s*(7+2.5*vt_);F.wf.vy+=s*(240+70*vt_);F.lv-=30;F.st=Math.max(0,F.st-(vt_>0?12:0));O.st=Math.max(0,O.st-(vt_<0?9:0));O.rip=1.1+.14*vt_;if(eO==='haken'){F.off+=.22;O.rip+=.2;F.st=Math.max(0,F.st-10);if(F.st<30&&rnd()<.4&&F.wk==='wa'){entwaffnet(F);A.bind=null;sage('Weggerissen!','#c8f0ff');return}}A.par=(A.par||0)+1;A.bind=null;A.bz=.34;A.zeit=.5;A.zl=.1;sage('Pariert!','#c8f0ff');ton('hebel',.35,1.6);};
abwehr=()=>false;binde=()=>{};
const kl_=klingen;
const winkelZu=(F,y,r=1)=>{let b=1e9,o=0;const sh=G+F.N.sh[1],L=F.wf.L;for(let d=-62;d<=62;d+=2){const h=hand_(d*R_,r),t=sh+h[1]-Math.cos(h[2]*R_)*L,e=Math.abs(t-y);if(e<b){b=e;o=d}}return o*R_};
const HOEHE={kopf:.5,hals:.0,brust:0,bauch:0,bein:0},zielY=(Z,t)=>{const k=Z.welt(t==='kopf'?wo(Z,'kopf',.4):t==='brust'?wo(Z,'brust',.6):t==='bauch'?wo(Z,'bauch',.5):t==='bein'?wo(Z,'osch1',.7):wo(Z,'hand1'));return k[1]};
const zuRi=a=>a<-.16?(rnd()<.68?'o':'h'):a>.24?(rnd()<.8?'u':'h'):(z=>z<.46?'m':z<.7?'h':z<.88?'o':'u')(rnd());
denke=function(F,Z,dt){const g=F.gen,R=RG(F);if(F.skript){F.skript(F,Z,dt);return}if(F.tot||Z.tot){F.geh=0;R.zr=.25;R.za=.5;return}
 const d=Math.abs(Z.x-F.x),reich=reichF(F),z=RG(Z);g.t=(g.t??rnd(1.8,3.8))-dt;F.bl=0;F.wach=0;
 if(!F.fuehr){F.geh=d<184?0:-F.f;if(d<184&&rnd()<dt*4)tritt(F);return}if(F.off>0){F.geh=-F.f*.8;R.zr=.2;g.p=null;g.t=Math.max(g.t||0,rnd(.6,1.6));return}if(F.ben>.2+.45*g.k){F.geh=-F.f*.7;R.zr=.3;R.za=Math.sin(vt*7)*.6;g.p=null;return}
 // Stich kommt: Hoehe lesen und die Klinge hineindrehen
 g.H=g.H||[];g.H.push([z.droh>0||z.sto>0,Z.wf?Z.punkt(Z.wf.L-Z.wf.c)[1]:0,z.a]);if(g.H.length>30)g.H.shift();const s=g.H[Math.max(0,g.H.length-1-Math.round((.19-.15*g.k)*(g.alt?1:1-.45*(g.mu||0))*60))];
 if(s[0]&&!g.w&&!(g.pz>0)&&d<(Z.wf?Z.wf.L:0)+118*Z.gr+70&&(!F.zg||!F.zg.s&&g.war)){g.pz=.4-.32*g.k;if(rnd()<.1+.86*g.k+(g.alt?0:.2*g.k*(g.mu||0))){g.w=.85;g.pw=rnd()<.05+.3*g.k?1:0;{const d=Z.rz||'m',z=d==='o'||d==='u'?d:'m';g.gd=rnd()<.5+.48*g.k?z:['o','m','u'][rnd(3)|0]}F.zg=null;g.p=null;g.hoch=g.alt||g.k<.3?(s[2]<-.12?-1:s[2]>.3?1:rnd()<.5?-1:1):R.a>=s[2]?1:-1;g.zy=s[2]}}if(g.pz>0)g.pz-=dt;if(z.droh>0||z.sto>0){if(!g.dA){g.dA=1;g.war=rnd()<.25+.8*g.k?1:0;g.wv=0}g.dz=.12}else if((g.dz=(g.dz||0)-dt)<=0){g.dA=0;g.war=0}if(!g.w&&z.droh===.5)g.war=0;
 if(g.w>0){g.w-=dt;F.wach=1;if(g.war&&g.w<.1&&(g.wv||0)<1+3*g.k&&!(F.rip>0)){g.w+=.22;g.wv=(g.wv||0)+1}if(!(z.droh>0)&&!(z.sto>0))g.w=Math.min(g.w,.12);R.za=RIW[g.gd||'m'];R.zr=g.pw&&!(z.sto>0)?.05:.5;if(z.droh===.5&&(g.nl=(g.nl||0)-dt)<=0){g.nl=rnd(.16,.42)-.1*g.k;if(rnd()<.45+.5*g.k){const d=Z.rz;g.gd=d==='o'||d==='u'?d:'m'}}F.geh=-F.f*(g.alt?.35:.35+.45*g.k);if(F.rip>0||g.w<=0){g.w=0;g.p=null;g.t=Math.max(g.t||0,rnd(.5,1.7));if(F.rip>0&&rnd()<.35+.65*g.k||rnd()<.3*g.k)stoss(F,Z,g,1)}return}
 if(g.p){g.pt-=dt;const P=g.p;if(P==='laden'){R.zr=.2;R.za=0;F.geh=d>reich-10?F.f*.6:0;if(g.pt<=0){g.p='ziel';g.pt=.05}}else if(P==='unten'){R.zr=.62;R.za=1.5;F.geh=F.f*.6;if(g.pt<=0){g.p='hoch';g.pt=.26}}else if(P==='hoch'){R.zr=.95;R.za=g.a-.35;F.geh=F.f*.8;if(g.pt<=0){g.p='weg';g.pt=.35}}else if(P==='ziel'){R.zr=.2;R.za=g.a;F.geh=d>reich-30?F.f:0;if(g.pt<=0){let e=zuRi(g.a);if(F.fs.ki[0]>=6&&rnd()<.6)e='m';if(g.fi){const f=zuRi(g.fi);g.rf=f===e?(e==='u'?'o':'u'):f==='m'?'h':f;g.re=e;holen(F,g,g.rf,1);g.pt+=.06}else{g.rf=0;holen(F,g,e,g.nz<0)}}}
  else if(P==='holen'){R.zr=g.rd==='m'?.3:1;R.za=g.rd==='m'?ZENDE.m[g.zq||'brust']:RIW[g.rd];F.geh=d>reich-34?F.f*.9:d<reich-110?-F.f*.6:0;if(g.pt<=0){if(g.fi){g.fi=0;g.rf=0;holen(F,g,g.re||'m',1)}else{g.p='stoss';g.pt=schlagZeit(F,g.rd)}}}
  else if(P==='stoss'){R.zr=1;R.za=ZENDE[g.rd||'m'][g.zq||'brust'];F.geh=d>reich-44?F.f:d<reich-100?-F.f*.4:0;if(g.pt<=0){if(g.nz>1){g.nz--;holen(F,g,g.rd==='u'?wahl_(['o','m']):g.rd==='m'?wahl_(['o','u']):'u',1)}else{g.p='weg';g.pt=rnd(.18,.4);if(rnd()<.12+.25*g.k){g.pt=.09;g.nach=1}}}}
  else if(P==='aus'){R.zr=.62;R.za=-1.95;F.geh=F.f*.6;if(g.pt<=0){g.p='hieb';g.pt=.26}}
  else if(P==='hieb'){R.zr=.95;R.za=g.a+.35;F.geh=F.f*.8;if(g.pt<=0){g.p='weg';g.pt=.35}}
  else if(P==='weg'){R.zr=.22;R.za=(g.a||0)*.5;F.geh=g.nach&&d>reich-50?0:-F.f;if(g.pt<=0){g.p=null;if(g.nach){g.nach=0;stoss(F,Z,g,1)}else g.t=(rnd(1.9,4.5)*(g.alt?1:1-.2*cl((g.k-.28)/.6,0,1))+1.6*(1-g.k)**1.6)/(g.alt?1:F.fs.dr)}}return}
 g.ws=(g.ws||0)-dt;if(g.ws<=0){g.ws=rnd(.22,.6);g.ga=rnd(-.55,.45);g.gr=rnd()<.6?0:rnd(.06,.2)}R.za=g.ga;R.zr=g.gr;const wd=reich+(g.t>.35?104:4);F.geh=d<reich-70?-F.f:d>wd+14?F.f*.9:d<wd-26?-F.f*.75:F.f*.35*Math.sin(vt*3.1+F.f);
 if(d<206&&F.trittP<=0&&rnd()<dt*2.2){tritt(F);return}if((F.rip>0||Z.off>0)&&rnd()<g.k*.5)g.t=0;if(g.t<=0&&d<reich+44&&F.st>14&&!(z.sto>0)&&!g.war)stoss(F,Z,g)};
// Wert eines Ziels: Was haelt es noch aus, wie gut ist es geschuetzt, und entscheidet ein Treffer dort den Kampf? Zwei von fuenf Malen nimmt er trotzdem etwas anderes, damit man ihn nicht lesen kann
const zielW=(F,Z,a)=>{const T=Z.T[a==='bein'?'osch1':a],st=F.wf&&F.wf.stich||1;return (T.r*(46-14*Math.min(1.8,st))+T.f*.75)/({kopf:1.75,brust:1.3,bauch:1.15,bein:.8}[a])};
function stoss(F,Z,g,schnell){const L=['kopf','brust','brust','bauch','bauch','bein','bein'];if(rnd()<g.k*.8){const q=['kopf','brust','bauch','bein'].sort((a,b)=>{const t=x=>Z.T[x==='bein'?'osch1':x];return g.alt?t(a).r*40+t(a).f-t(b).r*40-t(b).f:zielW(F,Z,a)-zielW(F,Z,b)});L.length=0;L.push(q[0],q[0],q[1])}if(g.alt||g.k<.4){if(Z.T.bauch.r<=0)L.push('bauch','bauch');if(Z.T.osch1.r<=.3)L.push('bein','bein')}else if(rnd()<.3)L.push('bein','brust','bauch');let q=wahl_(L);g.zq=q;const K_=F.fs.ki,W2=F.wf.s>.55||F.wf.kopfl?1:.25;let sg=null;if(!schnell&&!g.alt){const Q_=[K_[0]*(F.wf.stich>.6?1:.3)+1,K_[1]*W2,K_[2]*W2*.8,K_[3]*(.3+g.k),K_[4]*.9,K_[5]*.8];let z=rnd(Q_.reduce((a,b)=>a+b,0)),i=0;while(z>Q_[i]&&i<5)z-=Q_[i++];sg=['stich','oberhau','unterhau','finte','doppel','ausfall'][i]}g.a=winkelZu(F,zielY(Z,q))+rnd(-.34,.34)*(1-g.k)**1.5;g.fi=!schnell&&rnd()<.08+.5*g.k?winkelZu(F,zielY(Z,q==='bein'||q==='bauch'?'kopf':'bein')):0;if(sg==='ausfall'){g.fi=0;g.nz=1+(rnd()<g.k?1:0);g.p='laden';g.pt=.42;return}if(sg==='finte')g.fi=winkelZu(F,zielY(Z,q==='bein'||q==='bauch'?'kopf':'bein'));if(sg==='doppel')g.nach=1;{g.nz=1+(!schnell&&rnd()<.12+.3*g.k?1:0)}g.p='ziel';g.pt=schnell?.05:.12}
// ---- Anzeige: Kreis, fester Ursprung, Schiene bis zum Rand, Griff auf der Schiene
const hud_=hud;hud=function(){const st=A.steuer;A.steuer=0;hud_();A.steuer=st;if(!st||A.ende&&A.ende.z>1)return;const P=A.F[0],g=RG(P),x=STK.x,y=STK.y,r=STK.r;X.save();
 X.globalAlpha=.46;X.fillStyle='#1c1218';X.beginPath();X.arc(x,y,r,0,7);X.fill();X.globalAlpha=.8;X.lineWidth=6;X.strokeStyle='#d8b060';X.stroke();X.globalAlpha=1;
 for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;X.strokeStyle='#d8b060';X.lineWidth=6;X.beginPath();X.moveTo(x+Math.cos(a)*(r-16),y+Math.sin(a)*(r-16));X.lineTo(x+Math.cos(a)*(r+10),y+Math.sin(a)*(r+10));X.stroke()}
 {const e=26+(r-58)*g.r;X.strokeStyle='#0c060c';X.lineWidth=16;X.lineCap='round';X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(g.a)*e,y+Math.sin(g.a)*e);X.stroke();X.strokeStyle=g.sto>0?'#ff9a50':g.lad>.95?'#ffe060':g.lad>.4?'#fff0b0':'#e8f0ff';X.lineWidth=8+5*(g.lad||0);X.stroke();X.lineCap='butt'}
 X.fillStyle='#fff0c8';X.beginPath();X.arc(x,y,15,0,7);X.fill();X.fillStyle='#5a3a20';X.beginPath();X.arc(x,y,7,0,7);X.fill();if(A.fing){const f=A.fing,l=hyp(...f),k=l>1?1/l:1;X.fillStyle='#d8b060';X.beginPath();X.arc(x+f[0]*k*r,y+f[1]*k*r,46,0,7);X.fill();X.fillStyle=g.sto>0?'#c8401c':'#8a6438';X.beginPath();X.arc(x+f[0]*k*r,y+f[1]*k*r,31,0,7);X.fill()}X.restore();
 {const {x,y,w,h}=GANG;X.globalAlpha=.42;X.fillStyle='#1c1218';X.beginPath();X.roundRect(x-w/2,y-h/2,w,h,h/2);X.fill();X.globalAlpha=.75;X.lineWidth=6;X.strokeStyle='#d8b060';X.stroke();X.globalAlpha=1;A.gx=(A.gx||0)+(P.geh-(A.gx||0))*.3;X.fillStyle='#d8b060';X.beginPath();X.arc(x+A.gx*(w/2-h/2),y,h*.42,0,7);X.fill();X.fillStyle='#8a6438';X.beginPath();X.arc(x+A.gx*(w/2-h/2),y,h*.27,0,7);X.fill();const q=KN[0],an=P.tritt>=0;X.globalAlpha=an?.92:.5;X.fillStyle=an?'#7c2a1c':'#1c1218';X.beginPath();X.arc(q.x,q.y,q.r,0,7);X.fill();X.strokeStyle='#d8b060';X.stroke();X.globalAlpha=1;text(q.t,q.x,q.y+12,36,'center')}
};

const kle_=klecks;klecks=(F,k,p,g,h)=>kle_(F,k,p,k==='ko'||k==='he'?g*.38:g*.7,h);

// ================================================================ Technik der Gegner: Sie lernen im Kampf dazu. Je besser der Fechter (k), desto mehr davon. q=0 bei Anfaengern
const denkeB=denke;denke=function(F,Z,dt){const g=F.gen;if(F.skript||F.tot||Z.tot||!F.fuehr||!F.wf||F.off>0||F.ben>.2+.45*g.k||g.alt){denkeB(F,Z,dt);return}
 const AN_=n=>!g.aus||!g.aus.includes(n),q=cl((g.k-.12)/.58,0,1),R=RG(F),z=RG(Z),d=Math.abs(Z.x-F.x),reich=reichF(F),hoch=a=>a<0;
 // Gedaechtnis: Auf welcher Hoehe stichst du am liebsten, und wohin parierst du?
 if(z.sto>.18&&!g.zS){g.zS=1;g.mh=lerp(g.mh||0,hoch(z.a)?-1:1,.34);const gl_=Math.abs(z.a-(g.la_??9))<.3&&A.t-(g.lt_??-9)<1.5;g.mu=cl((g.mu||0)+(gl_?.34:-.4),0,1)*q;g.la_=z.a;g.lt_=A.t;g.tief_=0}if(z.sto<=0)g.zS=0;if(z.dreh>0&&!g.zD){g.zD=1;g.md=lerp(g.md||0,hoch(z.a)?-1:1,.34)}if(z.dreh<=0)g.zD=0;
 if(!g.p){g.kav=0;g.gez=0}
 // Umgehen: Du drehst in die Parade, er wechselt im letzten Moment die Linie
 if((g.p==='ziel'||g.p==='holen')&&!g.kav&&!g.nach&&z.dreh>0&&z.sto<=0&&d<reich+60&&AN_('kav')){g.kav=1;if(rnd()<.08+.62*q){g.a=winkelZu(F,zielY(Z,hoch(z.a)?wahl_(['bauch','bein','bein']):wahl_(['kopf','kopf','brust'])));if(g.p==='stoss')g.pt=Math.max(g.pt,.2);else g.pt=Math.min(g.pt,.05);g.fi=0}}
 // Takt brechen: nicht jeder Stoss kommt gleich schnell
 if(g.p==='ziel'&&!g.gez&&AN_('takt')){g.gez=1;if(rnd()<.32*q)g.pt+=rnd(.08,.24);if(q>.3&&!g.fi&&!g.nach&&Math.abs(g.md||0)>.35&&rnd()<.5*q)g.a=winkelZu(F,zielY(Z,g.md<0?wahl_(['bauch','bein']):wahl_(['kopf','brust'])))}
 // Nachsetzen: Dein Stoss ging ins Leere und der Arm ist noch draussen
 const zurueck=z.r<(g.zr_??0)-.015&&z.r>.4&&z.sto<=0;g.zr_=z.r;if(zurueck&&!g.nt&&!(g.w>0)&&(!g.p||g.p==='lock'||g.p==='weg')&&d<reich+36&&F.st>16&&AN_('nach')){g.nt=1;if(rnd()<.12+.58*q){g.p=null;stoss(F,Z,g,1);return}}if(z.r<.3)g.nt=0;
 // Einladung: Deckung absichtlich offen, wer darauf hereinfaellt, rennt in Parade und Riposte
 if(g.p==='lock'){g.lt-=dt;R.zr=.04;R.za=g.la;F.bl=0;F.wach=0;F.geh=d<reich-30?-F.f*.5:d>reich+36?F.f*.6:0;if(z.sto>0&&z.r>.22&&d<reich+90){g.p=null;g.pz=.4;if(rnd()<.35+.6*q){g.w=.36;g.zy=z.a;g.hoch=z.a<-.12?-1:1;F.wach=1}}else if(g.lt<=0){g.p=null;g.t=0}return}
 if(!g.p&&!(g.w>0)&&q>.15&&g.t<.4&&d<reich+60&&d>190&&AN_('lock')&&rnd()<dt*1.1*q){g.p='lock';g.lt=rnd(.45,1);g.la=(g.mh||rnd(-1,1))<0?1.15:-1.15;return}
 // Drängelt jemand zu nah heran, schafft er sich Platz
 if(!g.p&&d<212&&F.trittP<=0&&q>.1&&(g.mu>.3||z.r>.4)&&rnd()<dt*3.2*q){tritt(F);return}
 // Wer sich nur eindeckt, bekommt den Tritt oder eine doppelte Finte
 g.still=z.r<.3&&z.sto<=0?(g.still||0)+dt:0;if(!g.p&&g.still>1.5&&q>.2&&AN_('still')){if(d<214&&F.trittP<=0&&rnd()<dt*2.4*q){g.still=0;tritt(F);return}if(d<reich+30&&F.st>30&&rnd()<dt*.5*q){g.still=.6;stoss(F,Z,g);g.p='ziel';g.pt=.1;g.gez=1;g.fi=winkelZu(F,zielY(Z,hoch(g.a)?'bein':'kopf'))}}
 // Hat er dein Muster gelesen, bleibt er knapp ausserhalb deiner Reichweite und wartet auf den Stoss ins Leere
 if(!g.p&&!(g.w>0)&&g.mu>.45&&AN_('mass')){const rz=(Z.wf?Z.wf.L:0)+118*Z.gr;if(d<rz+34&&F.x>190&&F.x<LW-190&&F.st>12){denkeB(F,Z,dt);if(!g.p&&!(g.w>0))F.geh=-F.f*1.12;return}}
 // Kraft einteilen: muede geht er aus der Reichweite
 if(!g.p&&!(g.w>0)&&F.st<15&&d<reich+90&&q>.2&&AN_('kraft')){F.geh=-F.f*.9;R.zr=.3;R.za=Math.sin(vt*3)*.4;F.wach=0;g.t=Math.max(g.t||0,.2);if(z.sto<=0)return}
 denkeB(F,Z,dt)};
// ================================================================ Kampfstile: Geordnet nach der Haltung, in die das Schwert zurueckkehrt. Der Stil ist die ganze Bewegung:
// h Haltung [Hand x, Hand y, Klingenwinkel: 0 oben, 90 vorn, 180 unten, minus hinten], w Weite, bis zu der die Haltung nachwirkt (gross: aus jedem Stoss wird ein Hieb), s Nachlauf der Spitze, b Ausschlag der Hand,
// t Tempo hinaus, z Tempo zurueck, d Daempfung (klein: schwingt nach), wi Unruhe, ti tief stehen, br Schrittbreite, le Vorlage, ga Gang, hub Fuss heben, sp Sprung, hd freie Hand, ki Vorlieben der Gegner [Stich, von oben, von unten, Finte, Doppel, Lauern], dr Angriffslust
const RANG_S=['','Einfach','Selten','Meisterlich','Einzigartig'],RFARB=['','#b8a890','#5aa0e0','#b070e8','#f0b030'];
const POSEN={hoch:['Über dem Kopf','Alles in einen Hieb von oben'],schulter:['An der Schulter','Kommt als weiter Bogen'],mitte:['Spitze auf den Gegner','Schnell und gerade'],lang:['Am langen Arm','Hält auf Abstand'],haengt:['Hand oben, Klinge hängt','Deckt den Kopf, schlägt aus dem Handgelenk'],tief:['Spitze am Boden','Lauert und kommt von unten'],hinten:['Hinter dem Körper','Man sieht nicht, wie lang die Klinge ist'],kreuz:['Aufrecht vor dem Körper','Ruhig wie ein Gebet'],wirbel:['Steht nie still','Die Klinge kreist ohne Pause']};
const ST_LI=`strasse|Straßenprügelei|Gasse, jede Zeit|schulter|1||10,-14,-38|w.62 s26 d.55 wi=zuck br1.05 le6 z.8|hieb1.05 parade.9|2,4,2,1,2,0|1.25|Weit ausgeholt, schwingt lange nach
liecht|Vom Tag|Deutsches Langschwert, um 1400|schulter|1|mittel lands licht kreuz hundert wander heute|2,-44,-22|w.66 s16 hdb br1.15|hieb1.1 stich.96|2,5,2,1,1,0|1.05|Der Hieb fällt von der Schulter und bleibt vorn stehen
norden|Holmgang|Nordmänner, um 950|schulter|1|norden kelten wander rus|6,-26,-54|w.72 s30 d.7 ti.35 br1.25 le8 hdv|hieb1.16 stich.88 kraft1.08|1,6,3,0,1,0|1.2|Breiter Stand, schwerer Bogen
meyer|Landsknecht|Verlorener Haufen, um 1525|schulter|2|lands|-8,-34,-70|w.8 s34 d.62 hdb br1.3 b16,-18 ga.94|hieb1.2 ausfall.9 kraft1.12|1,5,4,0,2,0|1.15|Die Klinge zieht den ganzen Körper mit
bonguk|Tiger vom Berg|Bonguk Geombeop, Joseon|schulter|3|joseon tang|-6,-40,-44|w.7 s22 hdb ti.2 sp1.3 ga1.06|hieb1.14 ausfall1.2 parade.88|1,5,2,1,1,1|1.15|Springt mit dem Hieb hinein
miao|Langes Säbelschwert|Qi Jiguang, um 1580|schulter|3|tang|-2,-18,-30|w.68 s18 hdb b10,-26 ga1.1 br1.2|hieb1.12 stich1.04|2,4,3,2,1,0|1.1|Zieht im Laufen große Schnitte durch
jigen|Der erste Schlag|Jigen-ryu, Satsuma|hoch|3|sengoku bakumatsu osten|-4,-68,-14|w.74 s10 hdb wi=still ga1.22 t1.1 z.7|hieb1.26 parade.76 ausfall1.12|0,9,0,0,0,0|1.5|Rennt schreiend an und schlägt einmal
jodan|Himmelshaltung|Kendo, Jodan|hoch|2|sengoku osten heute|2,-72,-40|w.62 s8 hdb wi=atmen hub.2 br.9|hieb1.16 stich1.06 parade.9|1,7,0,1,0,2|.95|Wartet ganz still, dann fällt das Schwert
mamluk|Reiterhieb|Mamluken, Kairo, um 1400|hoch|2|orient janit sassan rajput steppe|0,-62,-62|w.76 s26 b8,-20 hdr br1.2|hieb1.2 parade.9|1,6,1,1,1,0|1.1|Schlägt wie vom Pferd herunter
henker|Henkershieb|Richtplatz, um 1600|hoch|4|tod mittel|-10,-64,-88|w.86 s40 hdb wi=still ga.8 z.55 t.86 br1.3|hieb1.42 stich.7 parade.86 kraft1.2|0,9,0,0,0,1|.7|Unendlich langsam, bis er fällt
glocke|Doppelsold|Bidenhänder gegen Spieße|hoch|3|lands hundert mittel|-4,-56,-110|w.84 s30 d.5 hdb b20,-30 br1.35|hieb1.26 ausfall.86 kraft1.16|0,5,5,0,2,0|1.1|Ein Hieb holt schon für den nächsten aus
kendo|Kendo|Dojo, heute|mitte|1|heute sengoku|46,14,52|w.4 hdb wi=zitter hub.15 br.8 sp.7 t1.14 z1.2|stich1.02 hieb1.06 parade1.04|4,4,0,2,2,0|1.3|Zittert mit der Spitze, stampft und springt gerade hinein
itto|Ein Schwert|Itto-ryu, um 1600|mitte|2|sengoku osten|44,16,56|w.36 hdb wi=still hub.1 z1.1|parade1.16 ausfall.96|3,3,0,1,0,4|.85|Bewegt sich nicht, bis du es tust
tennen|Drei Stiche|Tennen Rishin-ryu, Kyoto|mitte|3|bakumatsu|40,22,74|w.34 hdb br1.1 hub.2 t1.2 z1.35 le5|stich1.16 hieb.88|7,1,0,1,6,0|1.3|Drei Stiche in einem Schritt
gladius|Legion|Rom, um 50|mitte|1|antike bronze iber arena rom|14,28,84|w.34 ti.45 br1.05 le10 hdv t1.12 z1.25|stich1.14 ausfall.88 parade1.05 hieb.9|8,0,1,1,3,0|1.15|Geduckt hinter dem Arm, kurze Stiche unter die Rippen
bajonett|Bajonettschule|Kasernenhof, um 1914|mitte|2|graben heer|20,14,80|w.34 hdb br1.45 le8 wi=still t1.12 z.9|stich1.2 ausfall1.24 hieb.8 kraft1.08|9,0,0,1,1,0|1.1|Vor, zustoßen, zurück. Wie gedrillt
zulu|Hörner des Büffels|Impi, um 1820|mitte|2|zulu afrika|-6,30,96|w.44 b-16,10 ti.3 ga1.24 hub1.7 le12 hdv t1.15|stich1.18 parade.9 ausfall1.1|7,1,2,0,3,0|1.45|Rennt nah heran und sticht von unten
savanne|Tanz der Klingen|Azande und Kongo, um 1850|wirbel|2|afrika|20,-20,20|w.5 s20 wi=acht hub1.8 br1.2 ti.2 d.7 hds|hieb1.12 ausfall1.06|1,4,4,2,1,0|1.2|Stampft im Takt, die Klinge kommt aus dem Tanz
capo|Langer Ausfall|Rapier, Siena, 1610|lang|2|lands musket licht|58,2,90|w.34 hdh br1.1 le-5 t1.1 z1.25|ausfall1.24 hieb.8 stich1.08|8,0,0,3,0,1|1|Aus der Ruhe ein einziger tiefer Ausfall
destreza|Der spanische Kreis|Verdadera Destreza, 1582|lang|3|musket iber|80,-4,90|w.34 hdt br.7 hub.3 wi=still ga1.08|parade1.16 ausfall.86 stich1.04|5,1,0,1,0,4|.9|Aufrecht, der Arm bleibt lang, die Füße gehen im Kreis
paris|Höfischer Degen|Paris, um 1750|lang|3|musket napoleon nebel|44,-4,82|w.34 hdh br.85 wi=wipp t1.28 z1.4|stich1.14 hieb.7 kraft.9|7,0,0,4,5,0|1.25|Kleine Bewegungen, zwei Stiche in einem Takt
sport|Sportfechten|Turnhalle, heute|lang|1|heute|50,0,86|w.34 hdh wi=huepf br1.15 t1.3 z1.45 ga1.1|stich1.12 ausfall1.2 hieb.64 parade.94|7,0,0,6,2,0|1.35|Hüpft vor und zurück und schießt hinein
wudang|Weiße Schlange|Taiji-Schwert, Wudang|lang|3|tang osten|40,-20,78|w.42 hdf wi=fluss br1.1 ga.96 b0,-14 t.98 z1.1|stich1.12 parade1.1 kraft.84|5,1,1,3,1,2|.9|Fließt ohne Ecken, die Finger zeigen mit
husar|Säbel der Husaren|Ungarn, um 1700|haengt|2|rus steppe napoleon heer|30,-46,136|w.5 s-24 hdr br1 wi=wipp t1.08|hieb1.18 stich.9 parade1.08|1,5,3,2,1,0|1.15|Aus der Hängehut peitscht das Handgelenk
hochland|Hängende Hut|Schottland, um 1740|haengt|2|culloden kelten|26,-56,130|w.52 s-18 hdv br1.1 ga1.1|parade1.18 hieb1.08 stich.9|1,5,2,1,1,2|1.1|Fängt oben ab und schlägt sofort zurück
ochs|Ochs|Langschwert, um 1450|haengt|1|hundert mittel kreuz|18,-60,102|w.4 hdb br1.1 b0,-10|stich1.1 parade1.08 hieb.96|6,2,0,2,1,1|1|Die Spitze droht aus der Höhe ins Gesicht
mensur|Mensur|Heidelberg, um 1890|haengt|3|nebel|34,-66,118|w.46 s-34 hdr wi=still hub0 ga.72 br.8 t1.2 z1.3|hieb1.26 parade1.14 ausfall.7 stich.7|0,9,0,0,6,0|1.3|Die Füße stehen, nur das Handgelenk arbeitet
gurkha|Khukuri-Dienst|Nepal, um 1815|haengt|2|indien rajput|12,-46,160|w.66 s-30 ti.3 ga1.22 le12 hdv sp.6|hieb1.2 ausfall1.14 parade.88|0,5,4,0,3,0|1.4|Geduckt heran, dann ein kurzer Hackhieb
fiore|Eiserne Pforte|Fiore dei Liberi, 1409|tief|1|hundert kreuz mittel|26,48,140|w.42 hdb br1.05|parade1.16 hieb.96|3,1,4,0,0,3|.9|Lädt ein, hebt die Klinge weg und sticht
silat|Silat|Java und Sumatra|tief|3|insel|18,34,116|w.5 s-12 ti.9 br1.5 wi=wiege hdk ga1.05 b-6,18|stich1.1 parade1.08 ausfall.96|3,0,5,3,2,1|1.1|Ganz tief am Boden, kommt von unten hoch
kalari|Kalaripayattu|Kerala, sehr alt|tief|3|indien|10,44,128|w.6 ti.7 br1.7 sp2 hdf ga1.08 s-20 b0,14|ausfall1.24 hieb1.1 parade.9|3,1,5,1,0,1|1.15|Löwenstand, dann ein hoher Sprung
graben|Grabenkampf|Westfront, 1917|tief|2|graben|22,36,70|w.44 ti.6 le16 hdv ga.92 wi=zuck t1.12 z1.1 d.8|hieb1.12 ausfall.8 kraft.86 parade.92|3,3,3,0,4,0|1.4|Geduckt, kurz, schmutzig
enter|Entern|Karibik, um 1715|schulter|2|karibik|16,-34,-4|w.62 s22 d.66 hdh wi=wiege ga1.08|hieb1.14 parade.92 kraft.94|2,5,2,1,2,0|1.25|Schwankt wie an Deck und schlägt wild zu
kage|Schattenschritt|Kage-ryu, um 1500|hinten|3|sengoku osten|-26,40,214|w.66 s-16 hdb wi=still hub.2 ga1.14 br1.3|ausfall1.14 hieb1.08 parade.88|1,0,6,3,0,2|1|Die Klinge ist hinter ihm, bis es zu spät ist
iai|Ziehschnitt|Iaido, Eishin-ryu|hinten|3|sengoku osten|-22,34,236|w.7 s-10 wi=still hub.1 br.8 t1.4 z.6 hdr|hieb1.3 parade.82 kraft1.1|0,0,9,0,0,3|.75|Steckt immer wieder ein. Ein Schnitt, dann Ruhe
kloster|Unter dem Arm|Walpurgis-Fechtbuch, um 1300|hinten|2|mittel kreuz licht|-14,22,206|w.52 s-14 hdv br1.05|hieb1.1 parade.96|2,1,5,2,0,1|1|Klemmt die Klinge unter den Arm, die Hand geht vor
jaguar|Jaguarkrieger|Tenochtitlan, um 1480|hinten|2|maya sued|-30,4,-104|w.84 s30 d.6 ti.4 ga1.24 br1.3 hub1.4 hdv|hieb1.22 stich.8 kraft1.08|0,5,4,0,2,0|1.35|Springt geduckt an und reißt die Keule herum
anden|Schleuderarm|Cusco, um 1450|hinten|2|anden|-26,-24,-86|w.8 s36 d.56 br1.2 hds|hieb1.22 ausfall.94|0,7,2,0,1,0|1.1|Holt aus wie mit der Steinschleuder
templer|Gebet der Templer|Akkon, um 1190|kreuz|2|kreuz licht|38,-18,2|w.56 s8 hdb wi=still hub.5 ga.9|parade1.14 hieb1.06 kraft.92|3,4,1,0,0,2|.9|Aufrecht wie beim Gebet, jeder Schritt gleich
taiaha|Mau rakau|Aotearoa, Maori|kreuz|3|suedsee|30,-10,8|w.54 s14 hdb hub2 ti.5 br1.5 wi=zuck sp.8 t1.12|hieb1.12 stich1.06 parade1.06|3,3,3,3,2,0|1.25|Reißt die Augen auf, stampft und täuscht
lua|Lua|Hawaii, um 1790|wirbel|2|suedsee|24,16,60|w.48 s20 ti.55 br1.4 wi=wiege hdk d.72|hieb1.16 ausfall1.04 parade.94|1,3,4,1,3,0|1.25|Kreist aus der Hüfte, will nah heran
eskrima|Eskrima|Philippinen|wirbel|2|insel|28,-6,30|w.42 wi=acht hdk ti.25 t1.26 z1.35 br1.05 hub.6|hieb1.08 kraft.88 ausfall.92|2,4,4,1,7,0|1.5|Liegende Acht, ein Schlag geht in den nächsten über
dao|Säbeltanz|Wushu, Nordchina|wirbel|2|tang steppe|12,-30,-30|w.62 s28 wi=kreis hdf br1.25 sp1 ga1.12 hub1.3|hieb1.14 ausfall1.1 parade.94|1,5,4,1,2,0|1.2|Die Klinge läuft um den Kopf, die Füße springen
gatka|Gatka|Punjab, Sikh|wirbel|3|indien rajput|22,-24,10|w.5 wi=kreis hub1.9 hds br.9 ga1.1 t1.08|hieb1.12 parade1.06|1,4,4,2,3,0|1.2|Tanzt im Viertakt, der Säbel dreht Räder
urumi|Peitschenklinge|Kerala|wirbel|4|indien|20,-46,40|w.7 s44 d.5 wi=rad ti.3 br1.2 hds|hieb1.24 stich.6 parade.86 kraft.9|0,6,6,0,3,0|1.3|Ein Kreis aus Stahl, in den niemand hineingeht
kosak|Flankirowka|Kuban, um 1850|wirbel|3|rus steppe heer|24,-18,20|w.5 wi=rad hdr br.95 ti.15 t1.1 hub1.2|hieb1.16 ausfall1.06 stich.86|1,5,3,2,2,0|1.25|Die Schaschka dreht sich in den Fingern
trunken|Trunkenes Schwert|China, Schenke|wirbel|4|tang|26,2,64|w.5 wi=trunk hdf br1.1 le4 hub1.3 d.7|ausfall1.18 parade1.02 stich1.06|4,2,2,6,1,0|1.1|Torkelt, fällt fast um und trifft
ginga|Ginga|Bahia, um 1850|tief|3|karibik afrika|4,30,150|w.56 s-20 ti.5 br1.5 wi=ginga hds ga1.12 sp.8|ausfall1.16 hieb1.08 parade.9|2,2,5,4,1,0|1.2|Wiegt sich im Takt der Trommel, kommt aus dem Schritt
raqs|Schwerttanz der Wüste|Tuareg und Beduinen|kreuz|2|wueste orient|24,-34,-6|w.58 s18 hdh wi=fluss hub1.2 br1 ga1.04|hieb1.14 parade1.04|1,5,2,1,1,1|1|Hebt die Klinge zum Gruß und senkt sie zum Hieb
eis|Klamme Finger|Antarktis, 1912|mitte|2|eis|20,24,30|w.5 s16 hdb wi=frost ga.84 br1.1 le7 z.8|hieb1.1 kraft1.06 parade.96|2,5,1,0,0,0|.85|Steif, zitternd und trotzdem gefährlich
schwebe|Ohne Oben und Unten|Raumstation, 2240|kreuz|4|strom|34,-6,-20|w.6 s22 wi=schwebe hub.1 ga.96 d.7 hds sp1.4 t.96|hieb1.12 ausfall1.16|2,3,3,2,1,0|1|Schwebt, dreht sich und treibt weiter
strom|Kurzschluss|Neu-Nürnberg, 2190|lang|4|strom|54,4,66|w.36 wi=glitch hdt t1.36 z1.4 ga1.12|ausfall1.18 stich1.06 parade.92|5,1,1,5,3,0|1.4|Zuckt, steht, ist plötzlich da
oedland|Schrottplatz|Ödland, nach dem Ende|schulter|3|oedland|-4,-30,-80|w.78 s34 d.52 hdb wi=zuck br1.25 le8|hieb1.22 parade.86 kraft1.1|0,6,4,0,2,0|1.25|Schleift das Schwert und wirft es herum
alchemie|Bio-Alchemische Reaktion|Aus einem versiegelten Labor|kreuz|4||42,10,0|w.4 hdb|parade1.1 ausfall.94|3,2,1,0,0,3|.9|Unter ihm leuchtet ein Kreis, der alle fünf Sekunden etwas anderes tut
narr|Narrensprünge|Hof des Narrenkönigs|hinten|4||-18,-8,268|w.6 s-30 wi=huepf hds sp1.6 hub2 ga1.14|ausfall1.12 parade.92|2,2,3,7,1,0|1.2|Hüpft, dreht sich weg und sticht von irgendwo`;
const FCOL={hoch:'#f0c860',schulter:'#f0a060',mitte:'#d8e8ff',lang:'#80b8ff',haengt:'#c8a0ff',tief:'#90d8a0',hinten:'#8090d8',kreuz:'#a8f060',wirbel:'#ff8070'};
const M_ZU=s=>Object.fromEntries(s.split(' ').filter(Boolean).map(q=>{const [,k,v]=/^([a-z]+)([\d.]+)$/.exec(q);return [k,+v]}));
const SCHULEN={};for(const z of ST_LI.split('\n')){const [id,n,e,p,r,k,h,w,m,ki,dr,b]=z.split('|'),o={n,e,p,r:+r,k,h:h.split(',').map(Number),m:M_ZU(m),ki:ki.split(',').map(Number),dr:+dr,b,c:FCOL[p],w:.34,s:0,bx:0,by:0,t:1,z:1,d:1,wi:'atmen',ti:0,br:1,le:0,ga:1,hub:1,sp:0,hd:'h'};for(const q of w.split(' ')){let x;if(x=/^wi=(\w+)$/.exec(q))o.wi=x[1];else if(x=/^hd(\w)$/.exec(q))o.hd=x[1];else if(x=/^b(-?[\d.]+),(-?[\d.]+)$/.exec(q)){o.bx=+x[1];o.by=+x[2]}else if(x=/^([a-z]+)(-?[\d.]+)$/.exec(q))o[x[1]]=+x[2]}SCHULEN[id]=o}
const stilVoll=o=>Object.assign({p:'mitte',k:'',m:{},ki:[3,2,2,2,1,1],dr:1,b:'',c:'#fff4e0',w:.34,s:0,bx:0,by:0,t:1,z:1,d:1,wi:'atmen',ti:0,br:1,le:0,ga:1,hub:1,sp:0,hd:'h'},o);
const MN={hieb:'Hieb',stich:'Stich',parade:'Parade',ausfall:'Ausfall',kraft:'Ausdauer'},vorteile=q=>{const p=[],m=[];for(const k in q.m){const v=q.m[k],g=k==='kraft'?v<1:v>1;if(Math.abs(v-1)>.045)(g?p:m).push(MN[k])}if(q.ga>1.07)p.push('Füße');else if(q.ga<.93)m.push('Füße');if(q.ti>=.45)p.push('steht tief');if(q.sp>=1)p.push('Sprung');return [p.join(', ')||'ausgeglichen',m.join(', ')]};
const ROT_S='narr templer kendo henker paris liecht norden jaguar kloster destreza jigen glocke trunken dao'.split(' ');
// Gegner kaempfen im Stil ihrer Gegend, bessere kennen seltenere
function schuleFuer(kult,st){const max=st<2?1:st<3?2:3,K=Object.keys(SCHULEN).filter(k=>kult.some(q=>SCHULEN[k].k.split(' ').includes(q))),L=K.filter(k=>SCHULEN[k].r<=max);return L.length?wahl_(L):K.length?wahl_(K):'strasse'}
// ---- Unruhe in der Haltung: [Hand x, Hand y, Winkel, Koerper auf/ab, Vorlage, Gang vor/zurueck]
const WIPP={atmen:t=>[0,Math.sin(t*2.2)*2,Math.sin(t*2.2)*2,0,0],still:()=>[0,0,0,0,0],zitter:t=>[Math.sin(t*5)*3,0,Math.sin(t*17)*5,Math.abs(Math.sin(t*5))*-3,0],
wipp:t=>[Math.sin(t*4)*4,Math.cos(t*4)*3,Math.sin(t*4)*6,Math.abs(Math.sin(t*4))*-3,0],huepf:t=>[Math.sin(t*9)*5,Math.cos(t*9)*3,Math.sin(t*9)*5,Math.abs(Math.sin(t*4.5))*-13,Math.sin(t*4.5)*3],
zuck:t=>{const q=Math.sin(t*2.7)+Math.sin(t*6.1);return [q*5,Math.sin(t*4.3)*5,q*9,Math.max(0,Math.sin(t*3.1))*5,q*2.4]},wiege:t=>[Math.sin(t*2.1)*10,Math.cos(t*4.2)*5,Math.sin(t*2.1)*12,Math.cos(t*4.2)*4,Math.sin(t*2.1)*7],
ginga:t=>{const s=Math.sin(t*3.2);return [s*26,Math.abs(s)*-12,s*34,Math.abs(Math.cos(t*3.2))*-10,s*16]},fluss:t=>[Math.sin(t*1.5)*14,Math.sin(t*3)*8,Math.sin(t*1.5+.8)*18,Math.sin(t*1.5)*3,Math.sin(t*1.5)*4],
acht:t=>[Math.sin(t*5)*16,Math.sin(t*10)*9,Math.sin(t*5+.7)*62,0,Math.sin(t*5)*4],kreis:t=>[Math.sin(t*4.4)*12,Math.cos(t*4.4)*8,((t*250)%360+360)%360,Math.abs(Math.sin(t*2.2))*-5,Math.sin(t*2.2)*5],
rad:t=>[Math.sin(t*6.4)*8,Math.cos(t*6.4)*7,((t*366)%360+360)%360,0,Math.sin(t*3.2)*3],trunk:t=>{const s=Math.sin(t*1.7)+.6*Math.sin(t*2.9);return [s*16,Math.sin(t*2.3)*12,s*24,Math.max(0,s)*12,s*13]},
frost:t=>[Math.sin(t*31)*1.6,Math.sin(t*27)*1.4,Math.sin(t*33)*3,0,0],schwebe:t=>[Math.sin(t*1.2)*12,Math.cos(t*.9)*10,Math.sin(t*.8)*40,-16+Math.sin(t*1.3)*9,Math.sin(t*.8)*12],glitch:t=>{const q=(t*3|0)*7919%13;return q<3?[q*7-7,q*5-4,q*16-16,0,q*3-3]:[0,0,0,0,0]}};
const wippF=F=>F.wp_=F.fs&&!F.tot&&!(F.ben>0)?(WIPP[F.fs.wi]||WIPP.atmen)(vt+(F.wpo||(F.wpo=F.f>0?0:1.7))):[0,0,0,0,0];
// Die Bahn der Hand: aus der Haltung hinaus zum gestreckten Arm. Mit grosser Weite und Nachlauf wird daraus ein Bogen
const stilHand=(q,a,r,fs,W_,wp)=>{const w=Math.max(.3,W_||fs.w);if(r>=w)return q;const u=r/w,k=u*u*(3-2*u),h=fs.h,b=Math.sin(Math.PI*u),o=wp||[0,0,0],i=1-k;let wi=h[2]+(fs.wi==='kreis'||fs.wi==='rad'?0:o[2]);if((fs.wi==='kreis'||fs.wi==='rad')&&u<.3)wi=h[2]+o[2]*1;return [lerp(h[0]+o[0],q[0],k)+fs.bx*b,lerp(h[1]+o[1]+Math.sin(a)*14,q[1],k)+fs.by*b,lerp(wi,q[2],k)-fs.s*b]};
// Freie Hand
const FREI={h:(u,s)=>[-62-u*22,-58+u*50+s],r:(u,s)=>[-38,58+s*.4],v:(u,s)=>[46-u*70,4+s+u*30],f:(u,s)=>[-70-u*20,-34+s+u*20],t:(u,s)=>[-30-u*40,86-u*20+s],k:(u,s)=>[30-u*30,24+s],s:(u,s,w)=>[-30-w[4]*3-u*30,40-Math.abs(w[4])*2+s]};
const trifftStil=()=>{};
// ================================================================ Goetter hinter den hohen Turnieren. Sie gehen gelassen, sind aber so schnell wie andere im Lauf
const GR_=1.12,LG_=1.2,GOTT=[
{id:'spaeter',n:'Später',w:'Die Zeit',c:['#33343c','#c09a4c','#c09a4c'],wa:'zeiger',s:'Machen wir das später.',e:'Na gut. Dann eben jetzt.',kann:'Treffer zählen erst drei Sekunden später. Fünf Kills bis dahin, und sie sind vergessen',g:{le:-3,ko:7,arm:'tasche'}},
{id:'unten',n:'Unten',w:'Die Schwere',c:['#4a5568','#1c2230','#8c98ac'],wa:'senklot',s:'Du landest sowieso hier.',e:'Endlich mal liegen.',kann:'Bei jeder Landung fallen alle Gegner im Bild auf den Boden, alle 5 Sekunden',g:{le:4,ko:9,arm:'schwung'}},
{id:'feierabend',n:'Feierabend',w:'Das Ende',c:['#d8ceb8','#3a3038','#3a3038'],wa:'loescher',s:'Ich mach hier gleich zu.',e:'Schluss für heute.',kann:'Alle 35 Kombotreffer hat jeder Gegner im Bild Feierabend',g:{le:0,ko:0,arm:'tasche'}},
{id:'vielleicht',n:'Vielleicht',w:'Der Zufall',c:['#2c6a54','#e0d4b4','#e0d4b4'],wa:'wurfstock',s:'Kann sein, dass ich treffe.',e:'Hätte auch anders laufen können.',kann:'Alle 12 Kombotreffer würfelt er: Münzen, Schutz, Herz, Welle, Räumung oder nichts',g:{le:1,ko:0,arm:'schwung'}},
{id:'nachhall',n:'Nachhall',w:'Der Klang',c:['#5a2c50','#d08850','#d08850'],wa:'stimmgabel',s:'Hörst du das? Ich auch nicht.',e:'... auch nicht ... nicht ...',kann:'Jeder Hieb schlägt kurz danach noch einmal zu',g:{le:1,ko:0,arm:'schwung'}},
{id:'weitweg',n:'Weitweg',w:'Die Ferne',c:['#1e2648','#7c8cd0','#a8b4e8'],wa:'zollstock',s:'Ich bin eigentlich gar nicht hier.',e:'Von hier sieht das klein aus.',kann:'Alle 18 Kombotreffer geht er durch eine Tür: Kurz trifft ihn nichts, und was er berührt, stirbt',g:{le:-2,ko:3,arm:'ruecken'}},
{id:'gegenueber',n:'Gegenüber',w:'Das Ich',c:['#a8b4b8','#3c5a62','#e8f0f0'],wa:'scherbe',s:'Du zuerst.',e:'Das warst du.',kann:'Wirft alle 14 Sekunden einen Treffer auf den Angreifer zurück',g:{le:1,ko:0,arm:'schwung'}},
{id:'ohnehin',n:'Ohnehin',w:'Das Schicksal',c:['#7a1c28','#e8d0b0','#1c1218'],wa:'nadel',s:'Das steht schon fest.',e:'Auch das stand fest.',kann:'Ein Faden zieht ihn einmal je Welt aus einem Loch',g:{le:2,ko:5,arm:'schwung'}}];
const GWAF=GOTT.map(g=>g.wa);KOPFL.push('senklot');RANG_S.push('Göttlich');RFARB.push('#ff7a90');
for(const [id,n,o] of [['spaeter','Schritt des Später',{p:'hinten',h:[-14,60,204],w:.6,z:.6,wi:'still',ga:.94,b:'Alles kommt mit Verspätung an, auch der Schmerz',ki:[4,1,2,2,0,3],m:{stich:1.14,parade:.92}}],['unten','Schritt des Unten',{p:'tief',h:[34,62,166],w:.7,s:-16,ti:.4,hub:.4,br:1.2,ga:.9,b:'So schwer, dass alles zu ihm hinfällt',ki:[1,6,2,0,0,1],m:{hieb:1.2,ausfall:.88}}],['feierabend','Schritt des Feierabends',{p:'schulter',h:[-4,-38,-64],w:.7,s:20,z:.7,ga:.88,b:'Keine Eile. Es ist gleich vorbei',ki:[2,5,2,0,0,4],m:{parade:1.14,ausfall:.94}}],['vielleicht','Schritt des Vielleicht',{p:'wirbel',h:[46,-58,20],w:.55,wi:'trunk',ga:1.06,b:'Er weiß selbst nicht, wohin der nächste Hieb geht',ki:[2,2,2,5,2,1],m:{ausfall:1.12,hieb:.92}}],['nachhall','Schritt des Nachhalls',{p:'mitte',h:[34,-14,-2],w:.5,wi:'wipp',z:1.3,b:'Jeder Hieb kommt zweimal',ki:[2,2,2,0,7,0],m:{stich:1.08,hieb:1.06,kraft:1.1}}],['weitweg','Schritt der Ferne',{p:'lang',h:[66,14,86],w:.34,sp:1.6,ga:1.14,b:'Immer zu weit weg, dann plötzlich da',ki:[7,0,0,2,0,1],m:{ausfall:1.2,parade:.9}}],['gegenueber','Schritt des Gegenübers',{p:'kreuz',h:[38,-4,46],w:.45,wi:'fluss',b:'Bewegt sich, als stünde ein Spiegel zwischen euch',ki:[3,2,2,1,1,3],m:{parade:1.16,kraft:1.08}}],['ohnehin','Schritt des Ohnehin',{p:'haengt',h:[12,-72,112],w:.5,wi:'still',hub:.2,b:'Er hängt an Fäden und trifft, was er treffen muss',ki:[7,0,1,2,1,1],m:{stich:1.12,kraft:.94,hieb:.86}}]])SCHULEN['s_'+id]=stilVoll(Object.assign({n,e:GOTT.find(q=>q.id===id).n+', '+GOTT.find(q=>q.id===id).w,r:5,hd:'h',dr:1.05,c:'#ff7a90'},o));
const gottL=i=>({gott:i,t:{},k:{},g:{f:0,h:0,b:0,z:0,s:2,hf:0,a:0,p:0,e:0},gr:GR_,fs:'s_'+GOTT[i].id});
// ---- Gang eines gewoehnlichen Menschen: Gelenkwinkel eines echten Schritts, Prozent 0, 10 ... 90 ab Fersenaufsatz
const HUEFT_=[25,23,15,5,-4,-11,-6,9,22,28],KNIE_=[4,14,15,9,4,8,33,59,45,15],FUSS_=[2,-5,1,5,9,7,-15,-9,1,3];
function welleG(T,p){p=((p%1)+1)%1*10;const i=p|0,t=p-i,[a,b,c,d]=[-1,0,1,2].map(k=>T[(i+k+10)%10]);return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}
function gehG(p,A,l1,l2){const g=l1/80.6,e=q=>{const h=welleG(HUEFT_,q)*A*R_,k=Math.max(2,welleG(KNIE_,q)*A)*R_,s=h-k,w=s+welleG(FUSS_,q)*A*R_,x=Math.sin(h)*l1+Math.sin(s)*l2,y=Math.cos(h)*l1+Math.cos(s)*l2,c=Math.cos(w),z=Math.sin(w),t=Math.max(y+(9*c+19*z)*g,y+(9*c-57*z)*g),v=(welleG(HUEFT_,q+.02)-welleG(KNIE_,q+.02)-welleG(HUEFT_,q-.02)+welleG(KNIE_,q-.02))*A*R_/.04;return [x,y,w,-v*3.4,t]},a=e(p),b=e(p+.5);return [Math.max(a[4],b[4]),a,b]}
// ---- Die Kleider eines Gottes: Wer alle sechs Teile traegt, geht wie er
const GKN=[['Grinsende Sonne','Strahlenanzug'],['Schwerer Halbmond','Mondnacht-Anzug'],['Ausgehöhlte Kerze','Tropfender Anzug'],['Würfel aus Augen','Halb-und-halb-Anzug'],['Trichter mit Zähnen','Klangringe'],['Rahmen mit Auge','Anzug voller Augen'],['Zersprungener Spiegel','Schachbrettanzug'],['Vernähte Puppe','Rautenanzug']];
GKN.forEach(([k,a],i)=>{for(const [s,z] of [['he',''],['ru','Jacke'],['oa','Schultern'],['ua','Weite Ärmel'],['be','Schlaghose'],['ro','Schoß']])TEILE[s]['gk'+i]={n:s==='he'?k:s==='ru'?a:z,t:0}});
const gottSatz=i=>['he','ru','oa','ua','be','ro'].map(s=>`${s}:gk${i}:G${i}`);
function gewand(F,sicht){let g=-1,voll=1;for(const s of['he','ru','oa','ua','be','ro']){const v=sicht(s),m=v&&/gk(\d)/.exec(v[0]);if(!m||g>=0&&g!==+m[1]){voll=0;continue}g=+m[1]}const b=sicht('be'),m=b&&/gk(\d)/.exec(b[0]);if(m){F.UV={};for(const z of[1,2]){F.P['fu'+z]=kopie(tb_('fu_gk'+m[1]));F.M['fu'+z]=TP.m['fu_gk'+m[1]];F.UV[z]=['v','','h'].map(v=>kopie(tb_('us_gk'+m[1]+v)))}}if(voll){F.gg=GOTT[g].g;F.lg=1}}
// ---- Koerper aus eigenen Bildern, ohne Umfaerben
const stueck_=stueck;stueck=(n,F,s)=>/^gt|_gk\d/.test(n)||n.startsWith('wa_')&&GWAF.includes(n.slice(3))?kopie(tb_(n)):stueck_(n,F,s);
function gottBau(F,L){const i=L.gott,G_=GOTT[i],P=F.P,M=F.M,hol=(k,n)=>{P[k]=kopie(tb_(n));M[k]=TP.m[n]},p=`gt${i}_`;F.gott=i;F.gg=G_.g;F.lg=LG_;F.nat=U;for(const [k,n] of [['ru','ru'],['ro','ro'],['oa1','oa'],['oa2','oa'],['ua1','ua'],['ua2','ua'],['os1','os'],['os2','os'],['us1','us'],['us2','us'],['ko','he'],['he','he']])hol(k,p+n);for(const z of[1,2]){P['fu'+z]=kopie(tb_(p+'fu'));M['fu'+z]=TP.m[p+'fu'];F.UV=F.UV||{};F.UV[z]=['v','','h'].map(v=>kopie(tb_(p+'us'+v)))}const fa={platte:G_.c[0],zier:G_.c[1]};for(const k in P)F.FC[k]=fa;if(i===3)F.KV=['','1','2'].map(v=>tb_(p+'he'+v));hol('wa','wa_'+G_.wa);F.wn_=G_.wa;M.wa=Object.assign({},M.wa,{bl:M.wa.l});hol('do','wa_'+G_.wa);F.hz=0;F.last=.12;F.zaeh=.34;F.einh=true;F.T={};for(const q in TEIL)F.T[q]={v:TEIL[q]*1.75,f:TEIL[q]*1.75,r:0,m:0,ab:0};F.waffe('wa')}
const trenne_=trenne;trenne=(F,Z,t,pt,n)=>{if(Z.gott!==undefined){if(t!=='kopf')Z.T[t].f=Math.max(12,Z.T[t].f);blut(pt[0],pt[1],40,n[0]*200,-120);return}trenne_(F,Z,t,pt,n)};
const lasse_=lasse;lasse=(F,Z)=>{if(F.gott!==undefined){for(const s of[1,2])for(const t of['hand','uarm','oarm'])F.T[t+s].f=Math.max(F.T[t+s].f,F.T[t+s].v*.35);return}lasse_(F,Z)};const entw_=entwaffnet;entwaffnet=F=>{if(F.gott===undefined)entw_(F)};
// Freie Hand: Tasche, haengend, dirigierend ...
const pose2_=Kaempfer.prototype.pose;Kaempfer.prototype.pose=function(){const N=pose2_.call(this),F=this,g=F.gg;if(!g||F.tot||F.fuehr!==1)return N;const o=[N.sh[0]+9,N.sh[1]+2],s=Math.sin(F.ph),t=vt,h={tasche:[N.hip[0]+18,N.hip[1]+4],haengt:[o[0]+8+9*Math.sin(t*2.3),o[1]+122],schwung:[o[0]+Math.sin((-welleG(HUEFT_,F.ph/6.2832+.5)*.85*F.am+7)*R_)*106*F.gr,o[1]+Math.cos((-welleG(HUEFT_,F.ph/6.2832+.5)*.85*F.am+7)*R_)*102*F.gr],dirigent:[o[0]-20+30*Math.sin(t*4),o[1]-74+22*Math.cos(t*8)],ruecken:[N.hip[0]-26,N.hip[1]-20],gleich:[o[0]+N.hand[0]-N.sh[0]-16,o[1]+(N.hand[1]-N.sh[1])*.8]}[g.arm],L1=46*F.gr,L2=68*F.gr;let dx=h[0]-o[0],dy=h[1]-o[1],d=hyp(dx,dy);if(d>L1+L2-2){dx*=(L1+L2-2)/d;dy*=(L1+L2-2)/d;d=L1+L2-2}const b=Math.atan2(dx,dy),u=Math.acos(cl((L1*L1+d*d-L2*L2)/(2*L1*Math.max(d,26)),-1,1)),a=b-u;N.A2=[o,[o[0]+Math.sin(a)*L1,o[1]+Math.cos(a)*L1],[o[0]+dx,o[1]+dy]];return N};
const male2_=male;male=F=>{if(F.UV&&!F.tot){const L=F.N&&F.N.fw&&F.lag||[0,0];for(const z of[1,2])F.P['us'+z]=F.UV[z][L[z-1]<-9?0:L[z-1]>9?2:1]}if(F.gott===3&&!F.tot){const k=((RG(F).sto>0?vt*9:vt*1.3)|0)%3;if(k!==F.kv_){F.kv_=k;if(!F.KB)F.KB=F.KV.map(kopie);F.P.ko=F.KB[k]}}male2_(F);if(F.gott===7&&!F.tot){S.save();S.strokeStyle='#d84050';S.lineWidth=U;S.globalAlpha=.8;for(const p of[F.N.kopf,F.N.A2[2],F.N.hand,F.N.B1[1]]){const q=F.welt(p);S.beginPath();S.moveTo(q[0],q[1]-(p===F.N.kopf?40:0));S.lineTo(q[0]+Math.sin(vt*1.3)*14,-20);S.stroke()}S.restore()}};
// ---- Wie sie kaempfen
const denke2_=denke;denke=function(F,Z,dt){const i=F.gott,g=F.gen;if(i===6&&!F.tot&&!Z.tot&&!F.skript){// Gegenueber: macht nach, was du tust, einen Augenblick spaeter
  const R=RG(F),z=RG(Z);g.B=g.B||[];g.B.push([z.a,z.r,Z.geh*Z.f]);if(g.B.length>30)g.B.shift();g.ei=(g.ei??2.4)-dt;if(!(g.w>0)&&!g.p&&!(F.rip>0)&&g.ei>0){const b=g.B[Math.max(0,g.B.length-19)],d=Math.abs(Z.x-F.x);denke2_.call(null,F,Z,0);if(!(g.w>0)&&!g.p){R.za=b[0];R.zr=b[1];F.geh=d>330?F.f:d<200?-F.f*.7:F.f*b[2]}return}if(g.ei<=0&&!g.p)g.ei=rnd(1.8,3.2)}
 denke2_(F,Z,dt);if(i===undefined||F.tot||Z.tot||F.skript)return;const R=RG(F),d=Math.abs(Z.x-F.x),reich=F.wf.L+118*F.gr;
 if(i===0){if(g.p==='stoss'){if(!g.sp0){g.sp0=1;g.sp=rnd(.28,.62)}if(g.sp>0){g.sp-=dt;g.pt+=dt;R.zr=.42;F.geh=0}}else g.sp0=0}   // haelt mitten im Stich an
 if(i===1){if(d>190)Z.x-=Z.f*-1*34*dt*(d>260?1.4:1);if(g.p==='ziel'&&!g.u1&&rnd()<.35){g.p="aus";g.pt=.26}g.u1=g.p==='ziel'}   // zieht dich heran und laesst fallen
 if(i===2){Z.st=Math.max(0,Z.st-3*dt);if(Z.st<34&&!g.p&&g.t>.1)g.t=.05;else if(!g.p&&g.t<.9&&Z.st>70)g.t+=dt*.5}   // wartet, bis du muede bist
 if(i===3){g.zu=(g.zu??1)-dt;if(g.zu<=0){g.zu=rnd(.6,1.4);g.lau=rnd(-.5,1.5);g.k=rnd(.6,1);if(g.p==='ziel'&&rnd()<.35){g.p='weg';g.pt=.1}else if(g.p&&rnd()<.4)g.nach=1}if(!g.p&&!(g.w>0))F.geh=cl(F.geh+(g.lau||0)*F.f*.5,-1,1)}
 if(i===4){const t=1.15,p=(vt%t)/t;if((g.ta1||0)>p){ton('pauke',.22,1.5);if(!g.p&&d<reich+50&&!(g.w>0)&&F.off<=0)stoss(F,Z,g);if(g.p&&rnd()<.6)g.nach=1}g.ta1=p;if(!g.p)g.t=Math.max(g.t,.5)}   // immer auf den Schlag, immer doppelt
 if(i===5){if(!g.p&&!(g.w>0)&&d<reich-10)F.geh=-F.f;if(g.p==='ziel'&&!g.da){g.da=1;F.vx+=F.f*430}if(!g.p)g.da=0}   // bleibt fern und ist ploetzlich da
 if(i===7&&g.p==='ziel'&&!g.fi&&!g.f7&&rnd()<.6){g.f7=1;g.fi=winkelZu(F,zielY(Z,wahl_(['kopf','bein'])))}if(i===7&&!g.p)g.f7=0};
// ================================================================ Kleider vieler Zeitalter, die Gefangenen mit der eisernen Maske und die Liga der Meister
Object.assign(TEILE.he,LI_(`eisen1|Kapuze mit genieteter Maske|0
eisen2|Kapuze mit Schlüssellochmaske|0
kopftuch|Kopftuch|1
dreispitz|Dreispitz|1
federhut|Federhut|1
zylinder|Zylinder|1
boerk|Haube der Janitscharen|2
hachigane|Stirnband mit Platte|2
tschako|Tschako|2
eberzahn|Eberzahnhelm|3
gasmaske|Gasmaske mit Kapuze|3
visier|Leuchtvisier|6|!`));
Object.assign(TEILE.ru,LI_(`eisen1|Grober Mantel mit Strick|0
eisen2|Geflickter Mantel mit Halsring|0
justau|Langer Uniformrock|2
kasack|Musketierkasack|2
dolman|Husarenjacke mit Schnüren|3
panoplie|Bronzepanzer von Dendra|4
schrott|Schrottpanzer|5
neon|Leuchtweste|6`));
Object.assign(TEILE.oa,LI_(`eisen1|Mantelschultern|0
eisen2|Zerrissene Mantelschultern|0
rockarm|Rockschultern|1`));Object.assign(TEILE.ua,LI_(`eisen1|Handschelle|0
eisen2|Weiter Ärmel mit Schelle|0
manschette|Breite Manschetten|2`));Object.assign(TEILE.be,LI_(`eisen1|Fußschelle|0
eisen2|Schwere Fußschelle|0`));Object.assign(TEILE.ro,LI_(`eisen1|Langer Mantelsaum|0
eisen2|Offener Mantelsaum|0`));Object.assign(TEILE.ma,LI_(`ma4|Umhang aus Decken|0
ma5|Geflickter Umhang|0`));
let eisSatz=i=>[...['he','ru','oa','ua','be','ro'].map(s=>`${s}:eisen${i+1}:M${i}`),`ma:ma${4+i}:M${i}`];const EIS=[{n:'Der Gefangene ohne Namen',c:['#94949a','#a8622e','#6e5c44']},{n:'Der andere Bruder',c:['#6a6e7a','#a89a5c','#3a3640']}],EWAF=['gitter','zwilling'];
// ================================================================ Liga der Meister: jede Woche neu, 30 Fechter, jedes Match sind drei Kaempfe gegen dieselbe Person
// Name|Zusatz|Kultur|Waffe|Schule|Farben|w = Frau
const MEISTER=`Miyamoto Musashi|Niten, um 1612|samurai|katana|kage|#3a3438 #a8803c #5a2c24
Yagyu Munenori|Schwertlehrer des Shoguns|samurai|tachi|iai|#2c3a4a #d0b060 #3c4c3a
Ito Ittosai|Gründer der Itto-ryu|samurai|katana|itto|#4a4a50 #c8b080 #6a7480
Nakano Takeko|Aizu, 1868|bakuma|naginata|jigen|#4a3c58 #e8d8c0 #a83848|w
Okita Soji|Shinsengumi, 1864|bakuma|gunto|tennen|#30384c #e8e0d8 #5098c8
Fiore dei Liberi|Friaul, 1409|hundertj|langschwert|fiore|#a8a8b0 #e0b850 #2c4a34
Johannes Liechtenauer|Franken, um 1400|hundertj|langschwert|liecht|#8c8c94 #d0a848 #7a1c20
Hans Talhoffer|Fechtmeister, 1467|lands|bastard|kloster|#9a9aa0 #c89840 #8a5a1c
Joachim Meyer|Straßburg, 1570|lands|flamberge|meyer|#8c8c98 #e0b040 #1c4a6a
Paulus Hector Mair|Augsburg, um 1545|lands|bidenhaender|meyer|#a89c88 #e8c050 #4a1c4a
Achille Marozzo|Bologna, 1536|lands|schiavona|meyer|#8a8a90 #d8b058 #8a2830
Ridolfo Capo Ferro|Siena, 1610|musketier|rapier|capo|#5c5c68 #d8c078 #2c2c38
Salvator Fabris|Padua, 1606|musketier|degen|capo|#6c5c50 #e0c070 #4a1c24
Jeronimo de Carranza|Sevilla, 1582|musketier|rapier|destreza|#4c4c54 #e8d088 #1c1c24
George Silver|London, 1599|rotrock|korbschwert|hochland|#84888c #c8a050 #2c5a34
Donald McBane|Schottland, um 1700|rotrock|galanterie|hochland|#70645c #d0a848 #a03428
Julie d’Aubigny|Oper von Paris, um 1695|musketier|galanterie|paris|#8c7c70 #f0d080 #7a1c4c|w
Chevalier de Saint-Georges|Fechter und Komponist, 1780|napoleon|galanterie|paris|#8c8c9c #f0d070 #2c3c7a
Chevalier d’Eon|Spion des Königs, 1777|napoleon|galanterie|paris|#8c8494 #f0e0b0 #2c5a7a
Cyrano de Bergerac|Paris, 1640|musketier|musketier|paris|#585460 #d8b860 #4a2c1c
Athos|Musketier des Königs|musketier|musketier|destreza|#6c6c78 #e0d0a0 #1c2c5a
Porthos|Musketier des Königs|musketier|schiavona|meyer|#7c7468 #f0c850 #6a1c2c
Aramis|Musketier des Königs|musketier|musketier|capo|#6c7080 #e8e0c0 #3c2c5a
Graf von Monte Christo|Marseille, 1838|student|stockdegen|capo|#4c4854 #e0c070 #1c1420
William Marshal|England, um 1190|orden|ordensschwert|liecht|#98989c #d8b048 #2c5a2c
El Cid|Valencia, 1094|orden|ritterschwert|hochland|#a09c90 #e0b848 #7a1c1c
Skanderbeg|Albanien, um 1450|hundertj|kilic|husar|#8c8c94 #e0a838 #8a1820
Roland|Roncesvalles, 778|franken|ringschwert|glocke|#94908c #e8c050 #24408a
Lancelot|Tafelrunde|hundertj|langschwert|templer|#b8bcc8 #e8e0c8 #3c6aa0
Gawain|Tafelrunde|orden|zwei|glocke|#a0a090 #e8c040 #2c6a34
Beowulf|Dänemark, um 520|franken|ringschwert|norden|#7c7468 #d0a040 #3c4a5a
Egil Skallagrimsson|Island, um 950|norden|ulfberht|kloster|#6c6c70 #b89048 #4a2c24
Brünhild|Isenland|norden|ulfberht|norden|#a0a8b8 #e8d080 #7a2c3c|w
Arminius|Teutoburger Wald, 9|gallier|spatha|kloster|#7c7870 #c8a048 #2c4a30
Vercingetorix|Alesia, 52 v. Chr.|gallier|latene|hochland|#8c8c90 #e8c048 #3c5a8a
Leonidas|Thermopylen, 480 v. Chr.|bronze|xiphos|gladius|#b8843c #e0c070 #9a1c1c
Penthesilea|Königin der Amazonen|bronze|naue|jaguar|#b08c50 #f0d080 #5c2c6a|w
Achilleus|Vor Troja|bronze|naue|zulu|#c89848 #f8e090 #1c3c5a
Crixus|Capua, 73 v. Chr.|arena|gladius|gladius|#8c8880 #c89840 #2c4a6a
Rostam|Held des Schahname|sassani|sassanide|mamluk|#a89058 #e8b840 #a86020
Antara ibn Shaddad|Dichter und Reiter, um 580|sassani|sassanide|husar|#6c645c #d8b050 #1c2c34
Zhao Yun|Drei Reiche, um 208|han|jian|gatka|#b0b4c0 #e8e0c0 #3c6a8a
Lü Bu|Drei Reiche, um 195|han|guandao|bonguk|#5c3c34 #f0b830 #8a1420
Pei Min|Schwerttänzer der Tang|tang|tangdao|dao|#808890 #e0c878 #1c5a4c
Baek Dong-soo|Joseon, um 1790|goryeo|hwando|bonguk|#5c5c68 #d8b048 #2c4a8a
Ulrich von Jungingen|Tannenberg, 1410|hundertj|bastard|liecht|#a0a0a8 #2c2c30 #e0dcd0
Grutte Pier|Friesland, um 1515|lands|bidenhaender|glocke|#7c7468 #c89040 #3c3c44
Anne Bonny|Karibik, 1720|karibik|entermesser|enter|#5c4c44 #e0a840 #9a2c2c|w
Mary Read|Karibik, 1720|karibik|entermesser|enter|#4c5460 #c8a050 #2c5a5a|w
Don Quijote|La Mancha|lands|rapier|narr|#8c8878 #b09050 #5a4030
Antoine de Lasalle|Husarengeneral, 1806|napoleon|husarensaebel|husar|#8c8c98 #f0d060 #1c4a4a
Qin Liangyu|Generalin der Weißen Speere, 1621|ming|yari|dao|#b0b0b8 #e0c878 #e8e4dc|w
Rani Durgavati|Königin von Garha, 1564|hindu|talwar|gatka|#a89058 #f0c040 #a83c5c|w
Fu Hao|Shang, um 1200 v. Chr.|shang|axt|glocke|#a8803c #6cb098 #8c3428|w
Shaka|Zulu, 1820|zulu|iklwa|zulu|#8c7c64 #d8a848 #f0e8d0
Hone Heke|Nordinsel, 1845|maori|taiaha|taiaha|#5c4c3c #c8b080 #7c2c24
Khutulun|Ringt um hundert Pferde, 1290|mongol|mongolensaebel|kosak|#8a7450 #d8a840 #a83c4c|w
Tlahuicole|Tlaxcala, 1518|azteke|macua|jaguar|#6c5c3c #e8e0d0 #c83c28
Diponegoro|Java, 1825|insel|kris|silat|#8c7c58 #e8c050 #f0e8d8
Abu Bakr von Mali|Verschwand auf dem Meer, 1311|mali|takoba|raqs|#a8843c #f0c850 #2c4c8c
Toypurina|Kalifornien, 1785|prarie|kugelkeule|savanne|#7c7468 #c89848 #a85428|w
Bartholomew Roberts|Vierhundert Schiffe, 1722|karibik|entermesser|enter|#5c4c44 #e8b840 #a01c2c`.split('\n').map(z=>{const [n,e,k,wa,fs,c,w]=z.split('|');return {n,e,k,wa,fs,c:c.split(' '),w}});
const LVOR=['Der einäugige','Die stumme','Der rostige','Die lachende','Der blinde','Die bleiche','Der höfliche','Die letzte','Der schlaflose','Die eiserne','Der barfüßige','Die linkshändige','Der ewige','Die verschuldete'],LNAM=['Fährmann|Fährfrau','Glöckner|Glöcknerin','Kartograf|Kartografin','Uhrmacher|Uhrmacherin','Notar|Notarin','Falkner|Falknerin','Imker|Imkerin','Zöllner|Zöllnerin','Kürschner|Kürschnerin','Schachmeister|Schachmeisterin','Deserteur|Deserteurin','Lampenträger|Lampenträgerin','Orgelbauer|Orgelbauerin','Totengräber|Totengräberin'],LORT=['aus Prag','von der Brücke','aus Toledo','ohne Zunge','vom Leuchtturm','aus Samarkand','vom siebten Stock','aus dem Salzwerk','von nebenan','aus Trondheim','ohne Vaterland','vom Nordtor'];
const LGR=30,ligaWo=(d=heute_())=>Math.floor((d+3)/7),ligaT=()=>{const j=new Date(),d=heute_();return ((d+3)%7+(j.getHours()+j.getMinutes()/60)/24)/7},LPREIS=p=>p===1?[15000,20]:p===2?[10000,12]:p===3?[7500,10]:p<=10?[4000,5]:p<=20?[2000,2]:[800,0];
const LL={};function ligaListe(wo){if(LL[wo])return LL[wo];const s=sd;sd=wo*7919+13;const w=a=>a[rnd(a.length)|0],M=[...MEISTER],o=[];for(let i=0;i<17;i++)o.push(Object.assign({},M.splice(rnd(M.length)|0,1)[0]));const N=[...LNAM],V=[...LVOR];while(o.length<LGR-1){const v=V.length?V.splice(rnd(V.length)|0,1)[0]:w(LVOR),f=v.startsWith('Die'),n=N.length?N.splice(rnd(N.length)|0,1)[0]:w(LNAM),k=w(Object.keys(VOELKER).filter(q=>!['raum','eis'].includes(q))),W=VOELKER[k].wa,S_=Object.keys(SCHULEN).filter(q=>SCHULEN[q].r>1&&SCHULEN[q].r<5&&q!=='alchemie');o.push({n:v+' '+n.split('|')[f?1:0],e:w(LORT),k,wa:w(W),fs:w(S_),c:w(VOELKER[k].c),w:f?'w':'',erf:1})}
 o.forEach((m,i)=>{m.i=i;m.st=.25+.75*((i*7+3)%29)/28;m.sd=rnd(1e6)|0;m.zahl=8+m.st*13});sd=s;return LL[wo]=o}
// Punkte der anderen wachsen im Lauf der Woche, immer gleich fuer dieselbe Woche
function ligaPkt(m,t){const s=sd;sd=m.sd;const n=Math.floor(m.zahl*Math.min(1,t*1.02));let p=0,g=0;for(let i=0;i<n;i++){const a=rnd();if(a<m.st*.82){g++;p+=rnd()<.35?4:3}else{rnd();p+=a<.9?1:0}}sd=s;return {p,g,n}}
const ligaTafel=(Z,t)=>{const T=ligaListe(Z.wo).map(m=>Object.assign({m,n:m.n,e:m.e},{q:ligaPkt(m,t)})).map(z=>({m:z.m,n:z.n,e:z.e,p:z.q.p,g:z.q.g,s:z.q.n}));T.push({ich:1,n:HOST.name,e:'Das bist du',p:Z.p,g:Z.g,s:Z.s});return T.sort((a,b)=>b.p-a.p||b.g-a.g||(a.ich?-1:b.ich?1:0))},ligaPlatz=(Z,t)=>ligaTafel(Z,t).findIndex(z=>z.ich)+1;
function ligaWoche(){let Z=STAND.liga;const wo=ligaWo();if(Z&&Z.wo===wo)return Z;let let_=null;if(Z&&Z.s){const p=ligaPlatz(Z,1),[g,t]=LPREIS(p);HOST.geld(g,t);let_={p,g,t,neu:1}}Z=STAND.liga={wo,p:0,g:0,s:0,war:[],m:null,letzt:let_||Z&&Z.letzt||null};merk();return Z}
function ligaNaechst(Z){const L=ligaListe(Z.wo),F=L.filter(m=>!Z.war.includes(m.i)),q=F.length?F:L;if(!F.length)Z.war=[];const n=q[Math.random()*q.length|0];Z.m={i:n.i,r:0,a:0,b:0,sd:Math.random()*1e9|0,gold:0,wie:[]};merk()}
// Der Meister wird aus Stuecken seiner Zeit zusammengestellt, ungefaehr eine Stufe besser als deine eigene Ruestung
function meisterL(m,seed){const s=sd;sd=seed;const t=STAND.t,P=['he','ru','oa','ua','be'],mit=P.reduce((a,q)=>a+(t[q]?teilD(t[q]).t:0),0)/5,st=cl(mit+1,1.6,6),o='L'+m.c.join('').replace(/#/g,''),V=VOELKER[m.k]||VOELKER.hundertj,w=a=>a[rnd(a.length)|0],N={},g=Object.assign(/Saint-Georges/.test(m.n)?herkunft(4):herkunft(V.o),{z:0});for(const q of['he','ru','oa','ua','be','ro']){const L=V[q].filter(k=>k!=='-'),k=L.length?w(L):null;N[q]=k&&!(q==='he'&&V.he.includes('-')&&rnd()<.3)?`${q}:${k}:${o}:${steht(st)}`:null}const mk=w(V.ma.length?V.ma:['-']);N.ma=mk==='-'?null:`ma:${mk}:${o}:0`;N.sc=null;N.wa=`wa:${m.wa}:${o}:${steht(st)}`;if(m.w)Object.assign(g,{f:1,b:0,h:w([2,4,7,10,11])});sd=s;return {t:N,k:{},g,gr:1.03,fs:SCHULEN[m.fs]?m.fs:'liecht'}}
// Gekaempft wird, wo der Meister zu Hause ist
const ligaOrt=(m,s)=>{const L=FELDZUG.flatMap(f=>f.k).filter(k=>k.v===m.k);return L.length?L[s%L.length]:KAP(s%FELDZUG.length,0)};
async function ligaMatch(){ST_='warte';const Z=ligaWoche();if(!Z.m)ligaNaechst(Z);const m=ligaListe(Z.wo)[Z.m.i],s=sd;const L=meisterL(m,Z.m.sd),k=.6+.3*m.st;const wl=ligaOrt(m,Z.m.sd);TU={liga:1,Z,m,I:{w:wl,n:'Liga der Meister',fr:m.e},r:Z.m.r,G:[0,1,2].map(r=>({L,n:m.n,k:cl(k+r*.03,0,1)})),b:null,wund:null};TU.b=bildnis(L,132,148);await weltHol(wl);neu(ich(),HOST.name,L,m.n,{});A.steuer=0;A.tx=null;ST_='ligam'}
function ligaWeiter(){const M=TU.Z.m,Z=TU.Z,s=A.ende.sieger===A.F[0];STAND.n++;M.r=++TU.r;M.wie.push([s?1:0,A.ende.wie]);let g=0;if(s){STAND.siege++;M.a++;g=250}else M.b++;TU.fertig=0;if(M.r>=3){const w=M.a>M.b,v=M.a===3;Z.s++;Z.p+=v?4:w?3:M.a?1:0;if(w){Z.g++;g+=750}if(v)g+=600;Z.war.push(M.i);TU.fertig=1;TU.sieg=w}M.gold+=g;TU.gold=g;if(g)HOST.geld(g,TU.fertig&&M.a===3?1:0);TU.stand={a:M.a,b:M.b,wie:M.wie,gold:M.gold};if(TU.fertig)Z.m=null;merk();A.steuer=0;ST_='ligam';ton(s?(TU.fertig&&TU.sieg?'gewinn':'muenze'):'pauke')}
const ligaRest=()=>{const h=Math.max(1,Math.ceil((1-ligaT())*168));return h>=48?`Noch ${Math.floor(h/24)} Tage`:h>1?`Noch ${h} Stunden`:'Noch eine Stunde'};
function ligaS(){const Z=ligaWoche(),T=ligaTafel(Z,ligaT()),p=T.findIndex(z=>z.ich)+1,[pg,pt]=LPREIS(p);oben('Liga der Meister',zur('halle'));text(ligaRest()+', dann beginnt eine neue Liga mit neuen Meistern.',1136,160,38,'center','#f0e0c8','#c8a070');
 const x0=60,y0=246,w=1190,z=66,H_=750;text('Platz',84,226,28,'left','#d8c8b8','#a89078');text('Meister',210,226,28,'left','#d8c8b8','#a89078');text('Siege',1010,226,28,'right','#d8c8b8','#a89078');text('Punkte',1220,226,28,'right','#d8c8b8','#a89078');scMax=T.length*z-H_;if(ligaS.wo!==1){scY=(p-5)*z;ligaS.wo=1}scY=cl(scY,0,scMax);X.save();X.beginPath();X.rect(x0-6,y0,w+12,H_);X.clip();T.forEach((q,i)=>{const y=y0+i*z-scY;if(y>y0+H_||y+z<y0)return;X.fillStyle=q.ich?'#5a2420':i%2?'rgba(36,24,46,.92)':'rgba(26,18,34,.92)';X.fillRect(x0,y,w,z-4);if(i<3){X.fillStyle=['#e8b838','#c0c8d4','#b87840'][i];X.fillRect(x0,y,10,z-4)}text(i+1+'.',84,y+45,40,'left',i<3?'#ffe28a':'#f0e0c8',i<3?'#f0902c':'#c8a070');text(q.n,210,y+34,gr_(q.n,36,560));text(q.e,210,y+56,20,'left','#c8b8a8','#988878');text(`${q.g} von ${q.s}`,1010,y+44,32,'right','#f0e0c8','#c8a070');text(String(q.p),1220,y+45,42,'right')});X.restore();X.fillStyle='rgba(216,176,96,.25)';X.fillRect(1258,y0,8,H_);X.fillStyle='#d8b060';X.fillRect(1256,y0+(H_-120)*(scY/scMax),12,120);
 kasten(1310,206,900,330,'#241640','#e0b850');text('Dein Platz: '+p,1760,276,66,'center');text(`Für Platz ${p} gibt es am Wochenende`,1760,330,36,'center','#f0e0c8','#c8a070');text(`${pg.toLocaleString('de-DE')} Münzen${pt?' und '+pt+' Token':''}`,1760,386,50,'center','#ffe28a','#f0902c');text(Z.s?'Platz 1 bringt 15.000 Münzen und 20 Token.':'Du musst mindestens ein Match gekämpft haben.',1760,436,32,'center','#d8c8b8','#a89078');if(Z.letzt){const t=`Letzte Woche: Platz ${Z.letzt.p}, +${Z.letzt.g.toLocaleString('de-DE')} Münzen`+(Z.letzt.t?`, +${Z.letzt.t} Token`:'');text(t,1760,496,gr_(t,34,860),'center','#c8f0c0','#58b060')}
 kasten(1310,566,900,226,'#1a1222','#6a5438');[['Ein Match sind immer 3 Kämpfe gegen dieselbe Person.',34],['Sieg 3 Punkte, 3:0 sogar 4, einmal gewonnen 1 Punkt',32],['250 Münzen pro Kampf, 750 für das Match, 600 extra bei 3:0',31]].forEach(([t,g],i)=>text(t,1760,628+i*58,gr_(t,g,860),'center','#f0e0c8','#c8a070'));
 knopf(1760,890,900,150,Z.m?'Match fortsetzen':'Nächster Gegner',Z.m?`${ligaListe(Z.wo)[Z.m.i].n}, Stand ${Z.m.a}:${Z.m.b}`:'Wird ausgelost',null,()=>ligaMatch())}
function ligaMS(){const Z=TU.Z,m=TU.m,S_=TU.stand||{a:Z.m?Z.m.a:0,b:Z.m?Z.m.b:0,wie:Z.m?Z.m.wie:[],gold:0},q=SCHULEN[m.fs],ab=TU.fertig;oben(ab?(TU.sieg?'Match gewonnen!':'Match verloren'):'Liga der Meister',ab?null:()=>{ST_='liga';ligaS.wo=0},'Liga');
 kasten(90,190,620,640,'#2c2438','#e0b850');X.save();X.beginPath();X.rect(90,190,620,640);X.clip();X.imageSmoothingEnabled=false;X.globalAlpha=ab&&TU.sieg?.45:1;X.drawImage(TU.b,400-66*6,824-146*6,132*6,148*6);X.restore();X.globalAlpha=1;text(m.n,1480,256,gr_(m.n,84,1360),'center');text(m.e,1480,312,42,'center','#f0e0c8','#c8a070');text(q.n+'  ·  '+TEILE.wa[m.wa].n,1480,370,gr_(q.n+'  ·  '+TEILE.wa[m.wa].n,40,1300),'center',RFARB[q.r],RFARB[q.r]);text(`${S_.a} : ${S_.b}`,1480,520,130,'center');
 for(let i=0;i<3;i++){const x=1040+i*440,w=S_.wie[i];kasten(x-200,570,400,130,w?(w[0]?'#1c3a24':'#4a1c1c'):'#1a1222',w?(w[0]?'#70d080':'#e06050'):i===TU.r?'#ffe28a':'#6a5438');text('Kampf '+(i+1),x,624,40,'center');const t=w?(w[0]?'Gewonnen':'Verloren'):i===TU.r?'Als Nächstes':'';text(t,x,672,34,'center',w?(w[0]?'#c8f0c0':'#ffb0a0'):'#f0e0c8',w?(w[0]?'#58b060':'#d83028'):'#c8a070')}
 if(ab)text(`+${S_.gold.toLocaleString('de-DE')} Münzen${S_.a===3?' und 1 Token':''}   ·   +${S_.a===3?4:TU.sieg?3:S_.a?1:0} Punkte   ·   Platz ${ligaPlatz(Z,ligaT())}`,1480,786,50,'center','#ffe28a','#f0902c');else if(TU.gold)text(`+${TU.gold} Münzen`,1480,786,46,'center','#ffe28a','#f0902c');else if(TU.r===0)zeigeMatch(TU.G[0].L,1480,786,1380);else text('Alle drei Kämpfe zählen. Er wird mit jedem Kampf wacher.'.replace('Er wird',m.w?'Sie wird':'Er wird'),1480,786,38,'center','#f0e0c8','#c8a070');
 if(ab){knopf(936,930,560,130,'Zur Tabelle','','#3a2a50',()=>{ST_='liga';ligaS.wo=0});knopf(1636,930,620,130,'Nächster Gegner','Wird ausgelost',null,()=>ligaMatch())}else{const geh=s=>()=>{vonWo='ligam';ST_=s;scY=0};knopf(400,930,560,120,'Ausrüstung','','#3a2a50',geh('ruest'));knopf(1000,930,520,120,'Kampfstil','','#3a2a50',()=>{vonWo='ligam';schulAuf()});knopf(1700,930,700,140,'Kämpfen','Kampf '+(TU.r+1)+' von 3',null,kampf)}}
// ================================================================ Voelker und Gesichter: Menschen, Elfen, Goblins, Katzen, Hunde und andere. Offene Helme zeigen das eigene Gesicht
GHAUT.push('#f2dccb','#e6c3a5','#cf9c78','#b98260','#9c6848','#7e4f35','#5c3826','#40281c','#d9b48c','#a37c58', // 11-20 mehr Menschentoene
 '#6f8747','#87994f','#55703f','#8c8a4a','#4c6455', // 21-25 Goblin
 '#6c7d5e','#7f8478','#5b6a5c','#867a60','#4c5450', // 26-30 Ork
 '#a87c4c','#c89a58','#8b6a48','#6e6a68','#3a3636','#d6c6ac','#c2662e','#75787e','#5a4636','#e4dccc','#9a5a34','#2e2c34', // 31-42 Fell
 '#5d7a4e','#7c7a4a','#48707a','#8a5a3c','#3f5a46', // 43-47 Schuppen
 '#9c4a40','#7a3440','#6a5478','#a89c90','#8c9484','#b4a890','#d4ccd8'); // 48-54 Teufling, Untot, Blasselfen
GHAAR.push('#1c1a1e','#6c4a30','#b88a50','#ece4d0','#a09088','#4c6a7c','#8c4a6c','#c86a2c');
GAUGE.push('#7a5a28','#2c5a8c','#6c8c3c','#e0c848','#ff7030','#70ffb0','#ff50a0','#b0d8ff');
GFARB.push('#e0dcd4','#60808c','#4c3020','#c8a870');
GNAM.v=['Mensch','Elf','Goblin','Ork','Katzenmensch','Löwenmensch','Hundemensch','Wolfsmensch','Fuchsmensch','Echsenmensch','Rabenmensch','Rattenmensch','Stiermensch','Teufling','Untoter'];
GNAM.m=['Einfarbig','Gestromt','Gefleckt','Maske','Dunkler Rücken'];
GNAM.l=['Aus','Schimmern','Leuchten','Lodern','Geisterlicht'];GNAM.y=GNAM.z;GNAM.g=['Klein','Mittel','Groß'];
// k eigener Kopf, x Zusatz ueber dem Menschengesicht, s Hauttoene, h Haarfarben, a Augenfarben, haar darf Frisuren tragen, au Auge auf dem Blatt
const MH=[0,11,1,12,2,19,9,13,3,14,20,4,15,5,16,6,17,7,18,8],VOLK=[{s:MH,haar:1,au:[26,17]},{x:12,s:[11,0,1,54,12,19,14,17,53],haar:1,au:[26,17]},{k:10,s:[21,22,23,24,25],haar:1,a:[4,12,5],au:[26,16]},{k:11,s:[26,27,28,29,30],haar:1,a:[5,4,13],au:[26,16]},
 {k:1,s:[31,32,33,34,35,36,37,40,42],tier:1,h:[16,8,5,1,2],a:[12,2,4,1],au:[25,15]},{k:2,s:[32,36,31,33,40],tier:1,h:[14,2,3,0,13],a:[4,12],au:[26,14]},{k:3,s:[31,33,34,35,36,39,40,41],tier:1,h:[16,8,1,14,15],a:[0,9,1],au:[25,14]},{k:4,s:[38,35,34,33,40,42],tier:1,h:[8,16,7,13],a:[4,12,1],au:[25,14]},{k:5,s:[37,41,34,40,35],tier:1,h:[16,8,6],a:[4,9,2],au:[25,15]},
 {k:6,s:[43,44,45,46,47],tier:1,h:[5,14,3,18],a:[4,5,12],au:[25,13]},{k:7,s:[42,35,38,40],tier:1,h:[0,13],a:[4,0,8],au:[24,13]},{k:8,s:[34,33,35,39,40],tier:1,h:[17,7,15],a:[5,0,4],au:[25,15]},{k:9,s:[39,33,35,41,36],tier:1,h:[13,1,2,16],a:[0,9],au:[26,14]},
 {x:13,s:[48,49,50,10,16,8],haar:1,a:[4,13,5],au:[26,17]},{x:14,s:[51,52,53,10],haar:1,ohneAuge:1,a:[4,1,14],au:[26,16]}];
const volk=g=>VOLK[g.v||0]||VOLK[0];
// Aus der Farbkennung g wird ein Kopf. roh: ohne Haare, fuer unter den Helm
function kopfMal(g,roh){g=Object.assign({f:0,h:1,b:0,z:0,s:1,hf:1,a:0,p:0,e:0,v:0,m:0,l:0,y:0,q:0},g);const k=(roh?'r':'')+JSON.stringify(g);if(KC[k])return KC[k];const V=volk(g),F={haut:GHAUT[g.s]||GHAUT[2],haar:GHAAR[g.hf]||GHAAR[1],zier:GAUGE[g.a]||GAUGE[0],platte:'#888888'},kf='k'+g.s+'_'+g.hf+'_',c=stueck(V.k?'vk'+V.k:'kf'+g.f,F,kf+g.a),x=c.getContext('2d'),lege=(n,f,u)=>x.drawImage(stueck(n,f,kf+u),0,0);
 const zei=(n,p)=>lege('nb'+n,Object.assign({},F,{zier:GFARB[p]||GFARB[0]}),'p'+p);
 if(V.tier){if(g.m)lege('vm'+V.k+'_'+g.m,F,g.a)}else{if(g.z&&g.z!==2&&g.z!==7)zei(g.z,g.p);if(g.y&&g.y!==2&&g.y!==7)zei(g.y,g.q);if(V.ohneAuge)lege('vo14',F,g.a);else if(!V.k)lege('ey'+(g.e||0),F,g.a);const tuch=g.z===7||g.y===7;if(g.b&&!tuch)lege('bt'+g.b,F,g.a);for(const [n,p] of[[g.z,g.p],[g.y,g.q]])if(n===2||n===7)zei(n,p);if(g.h&&!roh)lege('hr'+g.h,F,g.a);if(V.x&&V.x!==14&&!(roh&&V.x===12))lege('vo'+V.x,F,g.a)}
 if(g.l)glut_(x,V.au[0]+11,V.au[1]+6,glF(g));return KC[k]=c}
// Leuchtende Augen brauchen eine helle Farbe, auch wenn das Auge selbst dunkel ist
function glF(g){const c=GAUGE[g.a]||GAUGE[0],[h,l,q]=hls(c);return l>.42?c:'#'+rgb(h,.52,Math.max(q,.8)).map(v=>v.toString(16).padStart(2,'0')).join('')}
kopfBild=g=>kopie(kopfMal(g));
const hellF=(c,t)=>{const n=parseInt(c.slice(1),16),q=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*t));return `rgb(${q})`};
// Leuchtende Iris: heller Kern, Rand in der Augenfarbe, das Lid bleibt dunkel
function glut_(x,a,b,c){x.fillStyle=hellF(c,.1);x.fillRect(a-1,b,3,1);x.fillStyle=hellF(c,.72);x.fillRect(a,b,1,1)}
// ---- Offene Helme: Welche Bildpunkte sind Gesicht?
const HMASK={};function helmMaske(n){if(HMASK[n])return HMASK[n];const b=tb_(n),w=b.width,h=b.height,D=b.getContext('2d').getImageData(0,0,w,h).data,N=w*h,haut=new Uint8Array(N),leer=new Uint8Array(N),dunkel=new Uint8Array(N),SWF=TP.fx.indexOf('#0c090e');let zahl=0;
 for(let i=0;i<N;i++){if(D[i*4+3]<128){leer[i]=1;continue}const s=D[i*4]>>1;if(s===7&&D[i*4+1]>0){haut[i]=1;zahl++}else if(D[i*4+1]===0||s===20+SWF)dunkel[i]=1}
 const M=haut.slice(),at=(a,x,y)=>x>=0&&y>=0&&x<w&&y<h&&a[y*w+x];
 for(let r=0;r<3;r++){const Z=M.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(M[i]||!dunkel[i])continue;let k=0,al=0;for(const [a,c] of[[1,0],[-1,0],[0,1],[0,-1]]){if(at(M,x+a,y+c))k++;else if(!(x+a>=0&&y+c>=0&&x+a<w&&y+c<h)||leer[(y+c)*w+x+a])al++}if(k>=2||k&&al)Z[i]=1}M.set(Z)}
 let x0=w,x1=0,y0=h,y1=0,offen=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(M[y*w+x]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);if(x===w-1||leer[y*w+x+1])offen++}
 return HMASK[n]={w,h,M,leer,dunkel,x0,x1,y0,y1,zahl,offen:zahl>40&&offen>5}}
// Gesicht g unter Helm n: M ist die Verankerung. Liefert Bild, Verankerung und Auge
function mitGesicht(bild,n,M,g){if(!TP.at[n]||/_gk\d/.test(n))return [bild,M,null];const H=helmMaske(n),V=volk(g),a=anker(M),b=anker(TP.m.kf0),dx=Math.round(a[0]-b[0]),dy=Math.round(a[1]-b[1]),K=kopfMal(g,1),li=Math.max(0,-dx),kw=K.width+dx,W_=H.zahl>12?Math.max(H.w,Math.min(kw,H.x1+14)):H.w,Hh=H.zahl>12&&H.offen?Math.max(H.h,Math.min(K.height+dy,H.y1+14)):H.h,c=document.createElement('canvas');c.width=W_;c.height=Hh;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bild,0,0);let auge=null;const ax=V.au[0]+11+dx,ay=V.au[1]+6+dy;
 if(H.zahl>12){const Z=x.getImageData(0,0,W_,Hh),z=Z.data,kd=K.getContext('2d',{willReadFrequently:true}).getImageData(0,0,K.width,K.height).data,kin=(X_,Y_)=>{const u=X_-dx,v=Y_-dy;return u>=0&&v>=0&&u<K.width&&v<K.height&&kd[(v*K.width+u)*4+3]>127?(v*K.width+u)*4:-1};
  for(let y=0;y<Hh;y++)for(let X_=0;X_<W_;X_++){const i=y*W_+X_,in_=X_<H.w&&y<H.h,j=y*H.w+X_,ges=in_&&H.M[j],frei=!in_||H.leer[j];if(!ges&&!(frei&&H.offen&&X_>=H.x0+3&&y>=H.y0+(V.tier||V.k?0:2)))continue;const q=kin(X_,y);if(q>=0){for(let e=0;e<4;e++)z[i*4+e]=kd[q+e]}else if(ges&&X_>(H.x0+H.x1)/2)z[i*4+3]=0}
  x.putImageData(Z,0,0);if(ax<W_&&(ax>=H.w||H.leer[ay*H.w+ax]||H.M[ay*H.w+ax]))auge=[ax,ay]}
 if(!auge&&g.l){let be=99;for(let y=Math.max(0,ay-6);y<Math.min(H.h,ay+7);y++)for(let X_=Math.max(1,ax-7);X_<Math.min(H.w-1,ax+6);X_++){const j=y*H.w+X_;if(!H.dunkel[j]||!H.dunkel[j-1]||!H.dunkel[j+1]||H.leer[j-1]||H.leer[j+1])continue;const d=Math.abs(X_-ax)+Math.abs(y-ay)*1.3;if(d<be){be=d;auge=[X_,y]}}if(auge)glut_(x,auge[0],auge[1],glF(g))}
 return [c,M,auge]}
const KaempferV=Kaempfer;Kaempfer=class extends KaempferV{constructor(L,name,x,f){super(L,name,x,f);if(this.gott!==undefined)return;const g=L.g||{};this.gg_=g;const h=L.k&&L.k.he||L.t.he;if(this.hz&&h&&h!=='-'){const n=spriteVon('he',zerl(h).k),r=mitGesicht(this.P.he,n,this.M.he,g);this.P.he=r[0];this.augeH=r[2];this.hn_=zerl(h).k}const V=volk(g);this.augeK=[V.au[0]+11,V.au[1]+6]}};
// Schein um das Auge: weich, klein und in der Augenfarbe
function augenSchein(F){const g=F.gg_;if(!g||!g.l||F.tot||F.T.kopf.ab||F.blind)return;const k=F.hz?'he':'ko',a=F.hz?F.augeH:F.augeK,A_=F.AN[k];if(!a||!A_)return;const q=anker(F.M[k]),z=U*F.gr,c=glF(g),n=parseInt(c.slice(1),16),rgb_=[n>>16,n>>8&255,n&255],pu=g.l===4?.75+.25*Math.sin(vt*2.2):.92+.08*Math.sin(vt*7+F.puls),r=[0,16,25,28,44][g.l],al=[0,.3,.48,.52,.4][g.l]*pu,x=(a[0]+.5-q[0])*z,y=(a[1]+.5-q[1])*z;S.save();S.translate(A_[0],A_[1]);S.rotate(A_[2]);S.globalCompositeOperation='lighter';const v=S.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(${rgb_},${al})`);v.addColorStop(.35,`rgba(${rgb_},${al*.45})`);v.addColorStop(1,`rgba(${rgb_},0)`);S.fillStyle=v;S.fillRect(x-r,y-r,2*r,2*r);
 if(g.l===3)for(let i=1;i<7;i++){const w=vt*9+i*1.3;S.globalAlpha=.75*(1-i/7);S.fillStyle=c;S.fillRect(Math.round((x-i*3.4-F.vx*F.f*.02*i)/z)*z-z/2,Math.round((y-i*2.2+Math.sin(w)*2.2)/z)*z-z/2,z,z)}S.restore()}
// ---- Herkunft: 100 und mehr meint ein Volk
const herkunftV=herkunft;herkunft=i=>{if(!(i>=100)){const g=herkunftV(i);if(i<=1&&rnd()<.4)g.s=wahl_([11,12,19]);return g}const v=i-100,V=VOLK[v],w=wahl_,g=herkunftV(wahl_([0,1,5,7]));g.v=v;g.s=w(V.s);if(V.h)g.hf=w(V.h);if(V.a)g.a=w(V.a);g.m=V.tier&&rnd()<.6?1+(rnd(4)|0):0;if(V.k&&!V.tier){g.b=0;g.h=rnd()<.5?0:w([8,3,20,6])}g.l=rnd()<(v===14?.8:v===13?.5:.12)?1+(rnd(2)|0):0;return g};
// ---- Aussehen: vier Seiten mit allem, was sich aendern laesst
let geS=0;gesichtS=function(){oben('Aussehen',zur(vonWo));const g=STAND.g,V=volk(g),b=kopfBild(g);X.imageSmoothingEnabled=false;kasten(70,150,560,690,'#2c2438','#6a5438');X.save();X.beginPath();X.rect(70,150,560,690);X.clip();const z=13;X.drawImage(b,330-36*z,480-28*z,b.width*z,b.height*z);if(g.l){const c=glF(g),n=parseInt(c.slice(1),16),q=[n>>16,n>>8&255,n&255],x=330+(V.au[0]+11.5-36)*z,y=480+(V.au[1]+6.5-28)*z,r=[0,90,140,155,245][g.l],v=X.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(${q},.5)`);v.addColorStop(1,`rgba(${q},0)`);X.globalCompositeOperation='lighter';X.fillStyle=v;X.fillRect(x-r,y-r,2*r,2*r)}X.restore();
 knopf(210,920,280,96,'Würfeln','',null,()=>{sd=Math.random()*1e9|0;const q=g.v?herkunft(100+g.v):gesichtZufall();q.g=g.g;STAND.g=q;merk()});const hz=STAND.k.he||STAND.t.he;knopf(510,920,280,96,hz==='-'||!hz?'Helm zeigen':'Helm ab','','#3a2a50',()=>{if(hz==='-'||!hz)delete STAND.k.he;else STAND.k.he='-';merk();sagt(STAND.k.he==='-'?'Dein Gesicht ist jetzt zu sehen. Der Helm schützt trotzdem.':'Der Helm ist wieder zu sehen.')});
 ['Volk','Gesicht','Farben','Bemalung'].forEach((t,i)=>{const an=geS===i,x=700+i*370;kasten(x,150,344,80,an?'#6a2a24':'#21162a',an?'#ffe28a':'#6a5438');text(t,x+172,204,46,'center');tipp(x,150,344,80,()=>{geS=i})});
 const zeile=(i,n,w,m,k,fn)=>{const y=276+i*92;text(n,700,y+48,42);knopf(1090,y+34,90,68,'‹','','#3a2a50',()=>fn(-1));kasten(1156,y,620,68,'#21162a','#6a5438');text(w,1466,y+48,gr_(w,42,580),'center');knopf(1842,y+34,90,68,'›','','#3a2a50',()=>fn(1));text(`${k+1} von ${m}`,1920,y+46,32,'left','#d8c8b8','#a89078')},wa=(i,n,k)=>{const m=GNAM[k].length,v=g[k]||0;zeile(i,n,GNAM[k][v],m,v,d=>{g[k]=(v+d+m)%m;merk()})},
 fa=(y,n,k,F,I)=>{text(n,700,y+44,gr_(n,40,340));const L=I||F.map((_,j)=>j);L.forEach((j,q)=>{const x=1060+(q%13)*88,Y=y+(q/13|0)*74,an=(g[k]||0)===j;kasten(x,Y,64,52,F[j],an?'#ffffff':'#6a5438',an?6:3);tipp(x-10,Y-8,84,72,()=>{g[k]=j;merk()})});return y+Math.ceil(L.length/13)*74+26};
 if(geS===0){GNAM.v.forEach((n,i)=>{const x=700+(i%5)*298,y=262+(i/5|0)*216,an=(g.v||0)===i;kasten(x,y,274,196,an?'#3a1c1e':'#21162a',an?'#ffe28a':'#6a5438');const p=VO_[i]||(VO_[i]=(()=>{const s=sd;sd=i*77+5;const q=i?herkunft(100+i):{f:0,h:1,s:1,hf:1};q.l=0;q.z=q.y=0;sd=s;return kopfBild(q)})());X.imageSmoothingEnabled=false;X.save();X.beginPath();X.rect(x,y,274,196);X.clip();X.drawImage(p,x+137-36*4,y+88-28*4,p.width*4,p.height*4);X.restore();text(n,x+137,y+184,gr_(n,34,260),'center');tipp(x,y,274,196,()=>{if((g.v||0)===i)return;sd=Math.random()*1e9|0;const q=i?herkunft(100+i):gesichtZufall();q.g=g.g;STAND.g=q;merk()})});zeile(7.2,'Statur',GNAM.g[g.g??1],3,g.g??1,d=>{g.g=((g.g??1)+d+3)%3;merk()})}
 else if(geS===1){let i=0;if(!g.v){const o=g.o||0;zeile(i++,'Herkunft',GHER[o][0],GHER.length,o,d=>{sd=Math.random()*1e9|0;const q=herkunft((o+d+GHER.length)%GHER.length);q.g=g.g;q.l=g.l;STAND.g=q;merk()})}if(!V.k)wa(i++,'Form','f');if(!V.k&&!V.ohneAuge)wa(i++,'Augen','e');wa(i++,'Leuchten','l');if(V.haar)wa(i++,'Haare','h');if(!V.tier)wa(i++,'Bart','b');if(V.tier)wa(i++,'Fell','m')}
 else if(geS===2){let y=270;y=fa(y,V.tier?'Fell':'Haut','s',GHAUT,V.s);y=fa(y,V.tier?'Zweite Farbe':'Haarfarbe','hf',GHAAR);fa(y,'Augenfarbe','a',GAUGE)}
 else if(V.tier)text('Fell und Schuppen nehmen keine Bemalung an.',1400,420,44,'center','#f0e0c8','#c8a070');else{wa(0,'Zeichen','z');fa(392,'Farbe dazu','p',GFARB);wa(2.6,'Zweites Zeichen','y');fa(631,'Farbe dazu','q',GFARB)}};
const VO_={};
// ================================================================ Umhaenge aus Stoff: Sie liegen um die Schultern, sind vorn geschlossen und schwingen mit. Laenge, Schwere und Saum haengen von der Art ab
// L Laenge, w Breite am Saum, g Schwere, z Zaehigkeit der Falten, f Faltenzahl, s Saum, m Muster, k Kragen
const CAPE={ma0:{L:126,w:58,g:1,z:.16,f:3.2,s:'riss',k:'glatt'},ma1:{L:134,w:62,g:1.5,z:.34,f:2.6,s:'borte',k:'pelz'},ma2:{L:76,w:50,g:.8,z:.2,f:3,s:'borte',k:'glatt'},ma3:{L:106,w:50,g:.7,z:.4,f:2,s:'feder',m:'feder',k:'feder'},ma4:{L:158,w:60,g:1.2,z:.2,f:3.4,s:'riss',m:'flicken',k:'wulst'},ma5:{L:156,w:62,g:1.3,z:.24,f:3,s:'glatt',m:'flicken',k:'wulst'},ma11:{L:112,w:50,g:1.1,z:.36,f:1.6,s:'pfote',m:'leopard',k:'fell'},
 ma12:{L:168,w:66,g:1.5,z:.28,f:3,s:'riss',m:'wachs',k:'wulst'},ma13:{L:64,w:48,g:.8,z:.3,f:2.4,s:'borte',k:'glatt'},ma14:{L:172,w:72,g:1,z:.18,f:3.6,s:'glatt',m:'stern',k:'hoch'},ma15:{L:142,w:62,g:1.3,z:.3,f:2.8,s:'borte',k:'pelz'}};
const capeVon=F=>{const v=F.cape_;if(v!==undefined)return v;const L=F.L,k=L&&(L.k&&L.k.ma||L.t&&L.t.ma);return F.cape_=k&&k!=='-'?CAPE[zerl(k).k]||null:null},CN=7;
// Haengepunkte im Koerper: Nacken, Schliesse, Schulter
const capeP=N=>({a:[N.hals[0]-25,N.hals[1]+13],b:[N.hals[0]+9,N.hals[1]+15]});
function capeKette(F,N,C){const p=capeP(N),gr=F.gr,l=C.L*gr/CN,wx=q=>F.x+q[0]*F.f,wy=q=>G+q[1];let K=F.um,neu_=0;if(!K||K.gr!==gr||Math.abs(K.n[0].x-wx(p.a))>160){neu_=1;K=F.um={t:A.t,gr,n:[]};for(let i=0;i<=CN;i++)K.n.push({x:wx(p.a)-F.f*i*3,y:wy(p.a)+l*i,u:wx(p.a)-F.f*i*3,v:wy(p.a)+l*i})}
 let dt=cl(A.t-K.t,0,.05);K.t=A.t;const s=neu_?260:dt>0?Math.max(1,Math.round(dt*120)):0;for(let q=0;q<s;q++){const h=1/120,n=K.n;n[0].x=n[0].u=wx(p.a);n[0].y=n[0].v=wy(p.a);
  for(let i=1;i<=CN;i++){const k=n[i],d=neu_?.86:1-(.018+.02*C.z+.012*i/CN),vx=(k.x-k.u)*d,vy=(k.y-k.v)*d;k.u=k.x;k.v=k.y;k.x+=vx+(-F.f*(14+22*Math.sin(vt*1.7+i*.7+F.puls))/C.g*i/CN)*h*h*9;k.y+=vy+1500*h*h}
  for(let r=0;r<4;r++)for(let i=1;i<=CN;i++){const a=n[i-1],b=n[i];let x=b.x-a.x,y=b.y-a.y,e=Math.hypot(x,y)||1;const z=(e-l)/e;if(i===1){b.x-=x*z;b.y-=y*z}else{a.x+=x*z*.5;a.y+=y*z*.5;b.x-=x*z*.5;b.y-=y*z*.5}if(i>1&&r===0){const o=n[i-2],m=C.z*.10;b.x+=(2*a.x-o.x-b.x)*m;b.y+=(2*a.y-o.y-b.y)*m}
    // Der Ruecken haelt den Stoff hinten, der Boden traegt ihn
    const t=i/CN*C.L/140,g=lerp(p.a[0]+1,N.hip[0]-44,Math.min(1,t*1.7)),lx=(b.x-F.x)*F.f;if(lx>g){const o=b.x;b.x=F.x+g*F.f;b.u+=(b.x-o)*(neu_?1:.45)}if(b.y>G-4){b.y=G-4;b.u=lerp(b.u,b.x,.5)}}}
 return K.n.map(k=>[(k.x-F.x)*F.f,k.y-G])}
const kurveK=(P,s)=>{const q=cl(s,0,1)*(P.length-1),i=Math.min(P.length-2,q|0),t=q-i,a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],k=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);return [k(0),k(1)]};
const hz_=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5;return v-Math.floor(v)},rgbS=q=>`rgb(${q[0]},${q[1]},${q[2]})`;
// Der Umhang hebt sich vom Rock ab
const capeF=(F,C)=>F.capeF_||(F.capeF_=C.m==='wachs'?'#7a7560':dk_(F.FC.ma.rock,hls(F.FC.ma.rock)[1]<.2?1.45:.74)),saum=(C,u)=>C.s==='riss'?1-.11*Math.abs(((u*4.6+.3)%1)*2-1)-.03*hz_(u*9|0,3):C.s==='feder'?1-.13*Math.abs(((u*4)%1)*2-1):C.s==='pfote'?1-(u>.25&&u<.72?.2:0)-.04*Math.sin(u*9):1-.018*Math.sin(u*14);
// Ein Stueck Tuch zwischen zwei Raendern. l(s), r(s) Punkte, Z Bildpunkte in der Laenge
function tuch(F,C,l,r,Z,o){const FC=F.FC.ma,ha=C.m==='leopard'?'#d89848':capeF(F,C),R1=rampe(ha,0),R2=rampe(FC.zier,1),pel=C.k==='pelz'?rampe('#6a5644',0):null,u_=U,ph=o.ph||0,dn=o.dunkel||0;
 for(let j=0;j<Z;j++){const s=(j+.5)/Z,a=l(s),b=r(s),n=Math.max(2,Math.round((b[0]-a[0])/u_));let lx=null,ly=0,lc='',len=0;const raus=()=>{if(len){S.fillStyle=lc;S.fillRect(lx,ly,len*u_,u_*1.12)}len=0};const x0=fr(a[0]);
  for(let k=0;k<n;k++){const u=(k+.5)/n,e=o.schulter?1:saum(C,u);if(s>e){raus();continue}const y=fr(lerp(a[1],b[1],u)+(o.schulter?Math.sin(u*3.14)*15*s*s*F.gr:0)),sv=o.schulter?s*.35:s,fa=Math.sin(6.283*(C.f*u*(1-.12*sv)+ph)+sv*1.5+(o.sw||0)*sv*2.2);let t=3.5+1.55*fa*(.3+.7*sv)-dn;if(s<.1&&!o.schulter)t+=.5;if(o.schulter)t+=.7-1.5*s*s+(u>.6?.35:0);let q=R1,rand=k===0||k===n-1||s+1.05/Z>e;
   if(C.m==='leopard'){const p=hz_(u*7|0,(sv*11|0)+(o.schulter?40:0));if(p>.62){q=rampe('#4c2c1c',0);t=2.6}}
   else if(C.m==='feder'){const p=((s*Z/5+(k>>2)%2*.5)%1);t=2+3*p;q=(k>>2)%3===1?R2:rampe('#5a3c28',0)}
   else if(C.m==='flicken'&&!o.schulter){const fl=u>.18&&u<.5&&s>.34&&s<.5||u>.56&&u<.86&&s>.62&&s<.78;if(fl){q=rampe(FC.platte,0);t=3.4+.6*fa;if(((k+j)&3)===0)t-=1.6}}
   else if(C.m==='stern'){const c=k%7,d=(j+((k/7|0)%2)*5)%10;if((c===3&&d>2&&d<6||d===4&&c>1&&c<5)&&hz_(k/7|0,(j+((k/7|0)%2)*5)/10|0)>.45){q=R2;t=5.4}}
   if(C.s==='borte'&&!o.schulter&&s>e-.055||o.schulter&&C.k!=='pelz'&&C.k!=='fell'&&C.s==='borte'&&s>.86){q=R2;t=4+.8*fa}
   if(o.schulter&&(pel&&s<.42)){q=pel;t=2.4+3*hz_(k,j)}
   if(o.schulter&&C.m==='wachs'&&hz_(k>>1,7)>.55&&s<.3+.5*hz_(k>>1,2)){q=rampe('#f0ead8',0);t=4.6-1.2*s}
   const c=rand&&!(o.schulter&&s<.2)?rgbS(R1[0]):rgbS(q[Math.round(cl(t,1,7))]),x=x0+k*u_;if(c!==lc||y!==ly||lx===null||x!==lx+len*u_){raus();lx=x;ly=y;lc=c;len=1}else len++}raus()}}
// Teile: Bahn auf der abgewandten Seite, Bahn auf der zugewandten Seite, Schulterstueck ueber dem Oberarm
const bahnR=(F,C,p,K,vor)=>{const w=C.w*F.gr;return s=>{const k=kurveK(K,s),b=lerp(p.b[0]-p.a[0],w*.95,Math.min(1,s*1.8))+vor*s,h=lerp(p.b[1]-p.a[1],6*Math.sin(s*3),Math.min(1,s*2));return [k[0]+b,k[1]+h]}};
function capeHinten(F,N,K){const C=capeVon(F);if(!C)return;K=F.uk_=K||capeKette(F,N,C);const p=capeP(N),Z=Math.round(C.L*F.gr/U*1.22);tuch(F,C,s=>{const k=kurveK(K,s*.97);return [k[0]+7,k[1]-3]},s=>{const k=bahnR(F,C,p,K,8)(s*.97);return [k[0]+7,k[1]-3]},Z,{dunkel:1.9,ph:.37,sw:.4})}
function capeVorn(F,N){const C=capeVon(F),K=F.uk_;if(!C||!K)return;const p=capeP(N),Z=Math.round(C.L*F.gr/U*1.22),sw=cl((K[CN][0]-K[0][0])/60,-1.5,1.5);tuch(F,C,s=>kurveK(K,s),bahnR(F,C,p,K,0),Z,{ph:.05,sw})}
function capeSchulter(F,N,A1){const C=capeVon(F);if(!C)return;const gr=F.gr,h=N.hals,s0=A1?A1[0]:[h[0]-4,h[1]+16],e=A1?A1[1]:[s0[0],s0[1]+46],d=[(e[0]-s0[0])/46/gr,(e[1]-s0[1])/46/gr],t=(C.L<90?42:54)*gr,a=[h[0]-23*gr,h[1]+7*gr],b=[h[0]+13*gr,h[1]+11*gr],c=[s0[0]-31*gr+d[0]*8,s0[1]+t*.72+d[1]*5],v=[s0[0]+15*gr+d[0]*t*.34,s0[1]+t*(.52+.2*Math.max(0,d[1]))];
 if(F.T.oarm1&&F.T.oarm1.ab)v[1]=s0[1]+t*.5;tuch(F,C,s=>[lerp(a[0],c[0],Math.sqrt(s)),lerp(a[1],c[1],s)],s=>[lerp(b[0],v[0],Math.pow(s,.6)),lerp(b[1],v[1]+(c[1]-v[1])*.25,s)],Math.round(t*1.18/U),{schulter:1,ph:.1});
 if(C.k==='wulst'||C.k==='hoch'){const R=rampe(capeF(F,C),0),n=9;for(let i=0;i<n;i++){const u=i/(n-1),x=lerp(h[0]-24*gr,h[0]+15*gr,u),y=h[1]+(6-Math.sin(u*3.14)*(C.k==='hoch'?-2:-7)+u*4)*gr-(C.k==='hoch'?(1-u)*16*gr:0),hh=C.k==='hoch'?(16*(1-u)+7)*gr:10*gr;S.fillStyle=rgbS(R[0]);S.fillRect(fr(x)-U,fr(y)-U,7*gr+U,hh+2*U);S.fillStyle=rgbS(R[i%3===1?5:i%3===2?3:4]);S.fillRect(fr(x),fr(y),6*gr,hh)}}
 const R=rampe(F.FC.ma.zier,1),x=fr(h[0]+11*gr),y=fr(h[1]+15*gr);S.fillStyle=rgbS(R[0]);S.fillRect(x-U,y,5*U,3*U);S.fillRect(x,y-U,3*U,5*U);S.fillStyle=rgbS(R[4]);S.fillRect(x,y,3*U,3*U);S.fillStyle=rgbS(R[7]);S.fillRect(x,y,U,U)}
// ================================================================ Der Kerzenritter: Auf seinem Helm brennt immer eine Kerze, das Wachs tropft, und hinter ihm her fliesst ein Schwarm schwarzer Ratten
const kerzL=()=>({t:Object.fromEntries([...eisSatz(2),EWAF[2]&&`wa:${EWAF[2]}:M2`].map(v=>[zerl(v).s,v])),k:{},g:{f:3,h:0,b:0,z:0,s:52,hf:9,a:10,p:0,e:0,v:14,l:1},gr:1.02,fs:'templer'}),
 traegtK=F=>F.hn_==='kerze'&&F.hz&&!F.T.kopf.ab,ganzK=F=>{if(F.ganzK!==undefined)return F.ganzK;const L=F.L,z=s=>{const v=L.k&&L.k[s]||L.t&&L.t[s];return v&&v!=='-'?zerl(v).k:''};return F.ganzK=z('he')==='kerze'&&z('ru')==='kerze'&&z('ma')==='ma12'};
// Flamme aus Bildpunkten: Kern, Mantel, Spitze. nei ist die Neigung durch den Fahrtwind
function flamme(C,x,y,u,nei,t,gross=1){const Z=[[3,'#ff9430'],[4,'#ffb440'],[5,'#ffd060'],[5,'#ffe890'],[4,'#fff0b0'],[3,'#ffd060'],[2,'#ffac3c'],[2,'#ff8428'],[1,'#ff7020'],[1,'#e85818']],n=Z.length;for(let i=0;i<n;i++){const q=i/n,w=nei*q*q*7+Math.sin(t*11+i*.9)*.9*q+Math.sin(t*23+i*1.7)*.5*q,b=Math.max(1,Math.round(Z[i][0]*gross*(.86+.18*Math.sin(t*13+i))));if(i===n-1&&Math.sin(t*17)>.3)continue;C.fillStyle=Z[i][1];C.fillRect(Math.round(x/u+w-b/2)*u,Math.round(y/u-i)*u,b*u,u)}C.fillStyle='#5a78d8';C.fillRect(Math.round(x/u-1)*u,Math.round(y/u)*u,2*u,u)}
function schein(C,x,y,r,al){C.save();C.globalCompositeOperation='lighter';const v=C.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(255,196,110,${al})`);v.addColorStop(.3,`rgba(255,150,60,${al*.4})`);v.addColorStop(1,'rgba(255,120,40,0)');C.fillStyle=v;C.fillRect(x-r,y-r,2*r,2*r);C.restore()}
const kerzO=(F,A_)=>{const z=F.gr,c=Math.cos(A_[2]),s=Math.sin(A_[2]),x=-2*z,y=-157*z;return [A_[0]+x*c-y*s,A_[1]+x*s+y*c]};
function kerzenLicht(F,N){if(!traegtK(F)||!F.AN.he)return;const [x,y]=kerzO(F,F.AN.he),nei=cl(-F.vx*F.f*.012-F.lv*.01,-1.6,1.6);schein(S,x,y-10,92,.42+.05*Math.sin(vt*9));if(!F.nat)flamme(S,x,y,U,nei,vt);
 const W=F.wax||(F.wax=[]),dt=cl(vt-(F.wt||vt),0,.05);F.wt=vt;if(!F.tot&&Math.random()<dt*3.4){const h=F.AN.he;W.push({x:h[0]+[-34,-22,26,34,8][Math.random()*5|0]*F.gr,y:h[1]-(20+Math.random()*50)*F.gr,v:0,z:0})}
 for(let i=W.length-1;i>=0;i--){const q=W[i];q.z+=dt;if(!q.b){q.v+=700*dt;q.y+=q.v*dt;if(q.y>-3){q.y=-2;q.b=1;q.z=0;q.X=F.x+q.x*F.f}}else if(q.z>5){W.splice(i,1);continue}S.fillStyle=q.b?'#d8ccb0':'#f0ead8';if(q.b)S.fillRect(fr((q.X-F.x)*F.f)-U,-U,3*U,U);else S.fillRect(fr(q.x),fr(q.y),U,q.v>120?3*U:2*U)}}
// ---- Der Schwarm: viele Koerper, eine Bewegung. Oben stroemen sie nach vorn, unten zurueck, eine Welle laeuft hindurch
// M merkt sich den Schwarm. x Ort des Ritters, f Blickrichtung, u Bildpunkt, k Groesse, L Laenge in Ruhe und im Lauf
function schwarmSchritt(M,x,f,dt,k=1,n=74,lauf=0,hoch=1){if(!M.R||Math.abs(M.ax-x)>700*k){M.ax=x;M.t=0;M.v=0;M.R=[];for(let i=0;i<n;i++){const p=i/n*6.283;M.R.push({p,g:.8+.45*Math.random(),x:x-f*(40+Math.random()*120)*k,y:0,vx:0,r:Math.random(),d:f})}}
 M.t+=dt;const va=(x-M.ax)*Math.min(1,dt*3.4);M.ax+=va;const v=lauf||cl(Math.abs(va)/Math.max(.001,dt)/90/k,0,1);M.v=lerp(M.v,v,Math.min(1,dt*3));const T=lerp(118,176,M.v)*k,H=lerp(50,40,M.v)*k*hoch;
 // Oben stroemen sie zum Ritter, unten zurueck. Eine Welle hebt und senkt den ganzen Haufen, vorn ist er am hoechsten
 for(const r of M.R){r.p+=dt*(1.15+1.5*M.v)*r.g*(1+.35*Math.sin(M.t*1.3+r.r*6));const c=Math.cos(r.p),s=Math.sin(r.p),u=.5-.5*c,lx=-30*k-T*u-r.r*8*k,we=.62+.38*Math.sin(lx/k*.055+M.t*4.2),h=Math.max(0,s)*H*we*(1.08-.75*u)*(.55+.45*r.g)+Math.max(0,.4-Math.abs(s))*r.r*12*k*hoch,zx=(lauf?x:M.ax)+f*lx,ox=r.x;r.x+=(zx-r.x)*Math.min(1,dt*(5+3*r.r));r.y+=(h-r.y)*Math.min(1,dt*9);const g=x-f*26*k;if((r.x-g)*f>0)r.x=g;r.vx=lerp(r.vx,(r.x-ox)/Math.max(.001,dt)+(lauf?f*160*k:0),.2);if(Math.abs(r.vx)>14*k)r.d=Math.sign(r.vx);r.s=s}}
// vorn: 0 der Haufen, 1 die vordersten Tiere. C Zeichenflaeche, ox/oy Bodenpunkt fuer Weltort 0, u ein Bildpunkt
function schwarmBild(M,C,ox,oy,u,k,vorn){if(!M.R)return;const F_=v=>Math.round(v/u)*u;if(!vorn){const B=4*u,H={};for(const r of M.R){const i=Math.round(r.x/B);for(let j=-1;j<2;j++)H[i+j]=Math.max(H[i+j]||0,r.y-(j?2*u:0))}C.fillStyle='#0b090f';for(const i in H)C.fillRect(F_(ox+i*B-B/2),F_(oy-H[i]),B,F_(H[i])+u)}
 const L=M.R.filter(r=>(r.s<-.55)===!!vorn).sort((a,b)=>b.y-a.y);for(const r of L){const d=r.d,x=F_(ox+r.x),y=F_(oy-r.y+(vorn?u:0)),t=M.t*17+r.r*40,b=Math.sin(t)>0?1:0,w=Math.sin(t*.5)>0?0:1,p=(c,a,e,m,h)=>{C.fillStyle=c;C.fillRect(d>0?x+a*u:x-(a+m)*u,y+e*u,m*u,h*u)};
  p('#4a3a40',-6,-2+w,2,1);p('#4a3a40',-8,-3+w,2,1);p('#0a090e',-4,-3,6,3);p('#0a090e',-3,-4,4,1);p('#0a090e',2,-3,3,2);p('#0a090e',5,-2,1,1);p('#0a090e',-3+b,0,1,1);p('#0a090e',2-b,0,1,1);p('#322c3a',-3,-4,3,1);p('#221e2a',-4,-3,2,1);p('#3c3444',2,-4,1,1);p('#2a2430',3,-3,1,1);p('#7a5a58',5,-2,1,1);if(r.r>.5&&Math.sin(M.t*.9+r.r*30)>-.4)p(r.r>.78?'#ff7a50':'#d0483a',3,-3,1,1)}}
function rattenHinter(F){if(!ganzK(F))return;const M=F.sw_||(F.sw_={z:vt}),dt=cl(vt-(M.z??vt),0,.05);M.z=vt;const w=F.f>0?F.x:-F.x;schwarmSchritt(M,w,1,M.R?dt:.016,F.gr);if(!M.warm){M.warm=1;for(let i=0;i<90;i++)schwarmSchritt(M,w,1,1/60,F.gr)}schwarmBild(M,S,-w,2,U,F.gr,0)}
function rattenVor(F){if(F.sw_&&F.sw_.R)schwarmBild(F.sw_,S,-(F.f>0?F.x:-F.x),3,U,F.gr,1)}
EIS.push({n:'Der Kerzenritter',c:['#8c8a84','#b08c48','#3c4c42']});EWAF.push('kerzenschwert');{const e0=eisSatz;eisSatz=i=>i===2?['he','ru','oa','ua','be','ro'].map(s=>`${s}:kerze:M2`).concat('ma:ma12:M2'):e0(i)}
// Seine Ruestung gehoert dir von Anfang an
const kerzeFrei=n=>{let neu_=0;for(const v of[...eisSatz(2),'wa:kerzenschwert:M2'])if(!n.hab.some(q=>formV(q)===formV(v))){n.hab.push(v);n.neu[v]=1;neu_=1}return neu_};
// ================================================================ Bio-Alchemische Reaktion: Klinge steht wie ein Kreuz vor dem Koerper. Der Kreis wirkt immer, alle fuenf Sekunden ein anderer Stoff
const ALK=[['Quecksilber','Du bist schneller','#c8e8ff'],['Schwefel','Du triffst härter','#ffb030'],['Blei','Treffer tun dir weniger','#a8a0e0'],['Salz','Deine Wunden schließen sich','#ff8098'],['Gold','Du wirst nicht müde','#ffe050'],['Äther','Dein Gegner wird langsam','#60f0d8']],AL_L=5,AL_D=5,alLang=F=>F.wk==='wa'&&F.M.wa&&(F.M.wa.schaft||TP.m['wa_'+F.wn_].l>=140),alB=(F,i)=>F.al&&F.al.b>0&&F.al.k===i;
const schrittA=Kaempfer.prototype.schritt;Kaempfer.prototype.schritt=function(dt){const F=this,O=A.F[A.F[0]===F?1:0];if(alB(O,5))dt*=.84;schrittA.call(F,dt);if(F.fs!==SCHULEN.alchemie&&!(F.al&&F.al.b>0))return;const q=F.al||(F.al={t:0,b:0,k:-1,z:0}),g=RG(F);q.z+=dt;
 if(q.b>0){q.b-=dt;if(q.k===0){F.x=cl(F.x+F.vx*.25*dt,130,LW-130);F.ph+=dt*Math.abs(F.vx)*.03}else if(q.k===3){F.rate=Math.max(0,F.rate-2.5*dt);F.blut=Math.min(100,F.blut+1.6*dt)}else if(q.k===4)F.st=Math.min(100,F.st+22*dt);if(q.b<=0){q.b=0;q.t=0}return}
 if(A.ende||F.tot||F.fs!==SCHULEN.alchemie)return;let k=q.k;while(k===q.k)k=rnd(ALK.length)|0;q.k=k;q.b=AL_D;q.t=AL_L;if(A.t>.5)sage(ALK[k][0]+'!',ALK[k][2]);ton('siegel',.4,1)};
const FSA={},armA=Kaempfer.prototype.arm_;Kaempfer.prototype.arm_=function(dt){if(!alB(this,0))return armA.call(this,dt);const f=this.fs,k=f.n;this.fs=FSA[k]||(FSA[k]=Object.assign({},f,{m:Object.assign({},f.m,{hieb:(f.m.hieb||1)*1.22,stich:(f.m.stich||1)*1.2,ausfall:(f.m.ausfall||1)*1.2})}));armA.call(this,dt);this.fs=f};
const wundeA=wunde;wunde=function(F,Z,p,w,st,pt,n){if(alB(F,1))w*=1.18;if(alB(Z,2))w*=.8;return wundeA(F,Z,p,w,st,pt,n)};
// Die zwei Gefangenenrapiere werden immer mit einer Hand gefuehrt, die andere liegt auf dem Ruecken
const poseA=Kaempfer.prototype.pose;Kaempfer.prototype.pose=function(){const N=poseA.call(this),F=this;if(EWAF.includes(F.wn_)&&F.wk==='wa'&&F.fuehr===1&&F.kann(2)&&!F.tot){const o=[N.sh[0]+4,N.sh[1]+2],h=[lerp(N.hip[0],N.hals[0],.22)-32,lerp(N.hip[1],N.hals[1],.22)+Math.sin(vt*2)*1.5];N.A2=[o,[o[0]-46,lerp(o[1],h[1],.62)],h]}return N};
// ---- Der Kreis: zeichnet sich erst Strich fuer Strich, leuchtet dann in der Farbe der Wirkung
function kreisA(F){const q=F.al;if(!q||q.t<.35&&q.b<=0)return;const an=q.b>0,u=an?1:cl(q.t/AL_L,0,1),c=an?ALK[q.k][2]:'#a8f060',al=an?cl(q.b/.6,0,1)*(.85+.15*Math.sin(q.z*14)):.3+.6*u,x=F.x,y=G+5,R0=132,s=.23,w=q.z*(an?1.5:.5)*F.f,P=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r*s],zug=(L,v)=>{S.beginPath();const n=Math.max(1,Math.ceil((L.length-1)*v));L.slice(0,n+1).forEach((p,i)=>i?S.lineTo(p[0],p[1]):S.moveTo(p[0],p[1]));S.stroke()},ring=(r,v,b=w)=>zug(Array.from({length:49},(_,i)=>P(b+i/48*6.2832,r)),v),teil=(a,b)=>cl((u-a)/(b-a),0,1);
 S.save();S.lineWidth=U*1.4;S.strokeStyle=c;S.fillStyle=c;if(an||u>.8){S.globalAlpha=al*(an?.34:.16);S.beginPath();S.ellipse(x,y,R0,R0*s,0,0,7);S.fill()}
 S.globalAlpha=al;ring(R0,teil(0,.3));if(u>.2)ring(R0*.86,teil(.2,.45),-w);if(u>.4)for(const o of[0,1.0472])zug([0,1,2,3].map(i=>P(w+o+i*2.0944,R0*.86)),teil(.4+o*.12,.72));if(u>.65)ring(R0*.42,teil(.65,.85),-w*2);
 if(u>.5)for(let i=0;i<12;i++){if(i/12>teil(.5,.95))break;const a=-w*.7+i*.5236,p=P(a,R0*.93),h=(i*7%3)+1;S.fillRect(fr(p[0])-U,fr(p[1])-U,2*U,U);if(h>1)S.fillRect(fr(p[0]),fr(p[1])-U*2,U,3*U)}
 if(u>.75)for(let i=0;i<6;i++){const p=P(w+i*1.0472,R0*.86);S.beginPath();S.ellipse(p[0],p[1],11,11*s+1.4,0,0,7);S.stroke()}
 if(an)for(let i=0;i<9;i++){const t=(q.z*.9+i*.37)%1,p=P(i*2.4+w*.3,R0*(.5+.45*((i*5%7)/7)));S.globalAlpha=al*(1-t)*.9;S.fillRect(fr(p[0]),fr(p[1]-t*150),U,U*(3+i%4))}
 S.restore();S.globalAlpha=1}
const maleA=male;male=F=>{if(F.al&&!F.tot)kreisA(F);maleA(F)};
const hudAl=F=>{const q=F&&F.al;if(!q||A.ende)return;if(q.b>0){const k=ALK[q.k];text(k[0]+': '+k[1],80,222,34,'left','#ffffff',k[2]);X.fillStyle='#0c060c';X.fillRect(78,236,386,18);X.fillStyle=k[2];X.fillRect(81,239,380*q.b/AL_D,12)}else if(q.t>.6){text('Der Kreis entsteht',80,222,30,'left','#e8ffd0','#a8f060');X.fillStyle='#0c060c';X.fillRect(78,236,386,18);X.fillStyle='#a8f060';X.fillRect(81,239,380*q.t/AL_L,12)}};
const hudA=hud;hud=function(){hudA();if(A.steuer)hudAl(A.F[0])};
// ================================================================ Schwertfuehrung: Der Schieber IST das Schwert. Wo der Griff steht, da steht die Klinge, und wie schnell man zieht, so schnell schlaegt man.
// Nichts laeuft von selbst ab. Der Stil sagt nur, wie das Schwert dabei aussieht: Haltung in der Mitte, Deckungen auf dem inneren Ring, Ausholen und Strecken am Rand, und die Kurve dazwischen.
// Stelle: Hand x (vorn), Hand y (unten), Winkel (0 oben, 90 vorn, 180 unten, minus hinten)
// Zeile: Stil | Haltung | Deckung oben | vorn | unten | Rand oben | vorn | unten | hinten | Werte | Text
// Werte: k spaet einschwingende Klinge (gross: Peitsche, unter 1: Spitze voraus), b Bauch der Bahn, v Tempo, r Weg von hinten nach vorn (1 ueber den Kopf, -1 unten herum)
const FUEHR=`strasse|10,-14,-38|30,-62,80|48,-6,10|44,34,150|-34,-50,-95|100,0,92|-20,58,205|-44,-16,-130|k1.5 b16 v1 r1|Locker an der Schulter. Die Klinge kommt spät und schwingt weit
liecht|-2,-44,-22|30,-70,62|56,0,38|42,44,132|-6,-66,-50|104,-4,90|0,52,200|-26,-26,-96|k1.15 b8 v1 r1|Von der Schulter in einer klaren Linie nach vorn, die Spitze bleibt gefährlich
alchemie|42,10,0|40,-64,95|56,-10,5|56,30,175|6,-78,-30|102,4,90|10,56,190|-20,0,-90|k1 b0 v1 r1|Aufrecht vor dem Körper. Nur gerade Linien, wie ein Kreuz
norden|6,-26,-54|26,-70,72|50,4,10|46,40,160|-22,-66,-100|96,8,96|-26,54,220|-44,-10,-150|k1.7 b26 v.9 r1|Breiter Stand. Schwere runde Bögen, die Hand zieht weit außen herum
glocke|-4,-56,-110|24,-78,70|44,-20,0|40,30,165|-20,-78,-130|92,8,98|-14,60,225|-46,-8,-170|k1.5 b34 v.78 r-1|Die Klinge liegt hinter dem Kopf. Riesige Kreise, von hinten läuft sie unten herum
henker|-10,-64,-88|20,-80,60|40,-30,-6|36,30,160|-26,-80,-140|96,20,110|-30,62,215|-44,-30,-160|k2.1 b20 v.68 r1|Hoch über dem Kopf. Erst kommen die Arme, dann fällt das ganze Gewicht nach
kendo|46,14,52|34,-66,50|62,6,56|56,30,110|6,-80,-38|106,-6,88|40,50,150|0,-70,-70|k1 b-6 v1.14 r1|Spitze auf die Kehle. Gerade hoch, gerade herunter, kein Umweg
gladius|14,28,84|26,-60,98|44,10,40|40,44,140|2,-56,112|96,6,92|-10,50,100|-34,20,86|k1 b0 v1.14 r-1|Geduckt hinter dem Arm. Die Spitze zeigt immer nach vorn: Stiche von oben, vorn und unten
zulu|-6,30,96|30,-54,110|46,0,20|44,40,120|-6,-60,114|98,14,90|-20,54,172|-46,24,94|k.9 b-10 v1.2 r-1|Tief an der Hüfte. Sticht von unten und reißt die Klinge beim Heben hoch
capo|58,2,90|56,-44,70|70,0,70|66,28,112|44,-56,84|112,-2,90|40,50,98|8,-6,88|k.7 b0 v1.18 r-1|Der Arm bleibt lang, die Spitze geht voraus. Ein langer Stich statt eines Hiebs
wudang|40,-20,78|40,-64,110|60,-10,20|56,30,160|-10,-70,-60|108,-6,90|6,60,200|-40,-30,-170|k.75 b40 v.96 r1|Ohne Ecken. Jede Bewegung ist ein runder Bogen, die Spitze führt
husar|30,-46,136|44,-62,104|56,-40,160|52,10,165|26,-64,-60|96,-14,92|40,30,210|10,-50,-120|k1.9 b10 v1.14 r1|Hand oben, Klinge hängt. Der Arm bleibt vorn, das Handgelenk peitscht
ochs|18,-60,102|30,-78,96|44,-44,122|40,10,150|-8,-76,98|102,-20,98|4,46,64|-30,-50,84|k1 b-8 v1.02 r1|Der Griff neben dem Kopf wie zwei Hörner. Sticht von oben herab oder von der Hüfte hinauf
fiore|26,48,140|40,-50,40|60,10,30|50,46,140|0,-70,-50|104,0,88|10,60,180|-20,50,228|k.8 b-10 v1 r-1|Die Spitze liegt am Boden. Sie hebt fremde Klingen weg und kommt eng am Körper hoch
silat|18,34,116|36,-30,50|50,20,30|46,60,130|4,-30,-40|94,30,94|4,74,178|-36,50,236|k1.2 b20 v1.08 r-1|Ganz tief. Alles geht flach über den Boden und schöpft nach oben
iai|-22,34,236|34,-66,84|52,-4,20|44,36,150|-6,-76,-56|106,-4,90|-14,44,214|-30,32,240|k1.4 b10 v1.1 r-1|Die Klinge steckt an der Hüfte. Ziehen und Schneiden sind eine Bewegung
jaguar|-30,4,-104|10,-66,40|40,-6,-10|34,36,160|-40,-40,-140|98,12,104|-36,60,230|-50,0,-180|k1.8 b30 v.92 r1|Weit hinter dem Rücken. Wirft die Waffe quer durch
eskrima|28,-6,30|30,-54,60|46,-4,16|40,30,140|14,-40,-50|84,0,92|14,36,180|0,-6,-110|k1.2 b14 v1.3 r1|Kurze Wege dicht vor dem Körper, wie eine liegende Acht
urumi|20,-46,40|30,-70,80|50,-20,10|46,24,160|-10,-66,-150|96,-6,110|-6,50,250|-30,-10,-190|k2.4 b40 v1.04 r1|Die Hand ist längst vorn, da kommt der Stahl erst nach
trunken|26,2,64|50,-50,130|40,-20,-20|60,30,90|30,-76,-90|108,10,84|-30,50,150|-50,-30,-40|k.6 b-24 v1 r1|Krumme Wege, schiefe Deckung. Die Spitze ist da, wo sie keiner erwartet
s_spaeter|-14,60,204|30,-66,70|50,0,20|44,40,155|-20,-60,-110|102,0,94|-24,60,216|-44,10,-160|k2.6 b20 v.94 r-1|Die Klinge kommt immer später, als man denkt
s_unten|34,62,166|30,-60,80|50,20,30|44,66,150|-10,-76,-80|98,30,112|0,78,184|-40,50,230|k1.8 b24 v.78 r-1|So schwer, dass alles zu ihm hinfällt
s_feierabend|-4,-38,-64|28,-62,80|50,4,14|42,40,155|-16,-60,-80|98,8,98|-10,54,206|-36,-10,-120|k1.4 b12 v.84 r1|Keine Eile. Es ist gleich vorbei
s_vielleicht|24,-20,20|44,-60,120|54,-20,-10|50,36,120|-20,-70,-120|104,0,86|-20,40,210|-40,-10,-60|k.7 b-26 v1.12 r-1|Mal so, mal so
s_nachhall|40,-10,20|34,-68,86|56,-6,14|50,34,160|0,-74,-60|100,0,92|0,54,200|-30,-20,-110|k1.3 b14 v1.08 r1|Jeder Schlag hängt noch in der Luft
s_weitweg|70,6,88|56,-50,80|76,0,60|66,30,120|30,-66,40|114,-4,90|30,50,140|-10,0,90|k.8 b0 v1.2 r-1|Weit weg und trotzdem da
s_gegenueber|40,0,0|34,-68,90|58,0,0|34,68,90|-6,-74,-60|104,0,90|-6,74,240|-34,0,-90|k1 b20 v1.06 r1|Oben und unten sind dasselbe, nur gespiegelt
s_ohnehin|18,-60,112|34,-76,100|50,-30,130|46,20,150|0,-74,112|102,-10,98|0,60,60|-30,-40,90|k1 b0 v1.16 r1|Stich, Stich, Stich`;
// Aehnliche Stile sind zusammengelegt. Wer den alten kannte, kann jetzt den neuen
const GLEICH='meyer=glocke miao=glocke bonguk=norden jigen=henker jodan=kendo itto=kendo tennen=kendo mamluk=husar hochland=husar mensur=husar kosak=husar raqs=husar bajonett=gladius graben=gladius savanne=zulu taiaha=zulu destreza=capo paris=capo sport=capo gurkha=jaguar anden=jaguar oedland=jaguar kalari=silat lua=silat ginga=silat enter=strasse eis=strasse kage=iai kloster=fiore templer=liecht dao=wudang schwebe=wudang gatka=eskrima strom=eskrima narr=trunken';
for(const k in SCHULEN)SCHULEN[k].id=k;
for(const z of GLEICH.split(' ')){const [a,b]=z.split('='),B=SCHULEN[b];B.k=[...new Set((B.k+' '+SCHULEN[a].k).split(' ').filter(Boolean))].join(' ');delete SCHULEN[a];Object.defineProperty(SCHULEN,a,{value:B,enumerable:false})}
const stilId=k=>SCHULEN[k]?SCHULEN[k].id:'strasse';
FELDZUG.forEach(f=>f.k.forEach(k=>{if(k.fs)k.fs=stilId(k.fs)}));for(const m of MEISTER)if(m.fs)m.fs=stilId(m.fs);for(let i=0;i<ROT_S.length;i++)ROT_S[i]=stilId(ROT_S[i]);
for(const z of FUEHR.split('\n')){const T=z.split('|'),q=SCHULEN[T[0]];if(!q)throw Error('Stil fehlt '+T[0]);const V=T.slice(1,9).map(t=>t.split(',').map(Number)),w={};for(const x of T[9].split(' '))w[x[0]]=+x.slice(1);q.f={c:V[0],G:[V[2],V[3],[14,-4,-10],V[1]],R:[V[5],V[6],V[7],V[4]],k:w.k,b:w.b,v:w.v,r:w.r};q.bw=T[10];q.h=V[0]}
for(const k in SCHULEN){if(!SCHULEN[k].f)throw Error('ohne Fuehrung '+k);if(['acht','kreis','rad'].includes(SCHULEN[k].wi))SCHULEN[k].wi=k==='urumi'?'wiege':'wipp'}
const RIW={o:-Math.PI/2,m:0,u:Math.PI/2,h:Math.PI},RIN={o:'Hieb von oben',m:'Nach vorn',u:'Hieb von unten',h:'Aus dem Rücken'};
const richt=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.abs(s)>Math.abs(c)?(s<0?'o':'u'):c>0?'m':'h'};
const nahW=(w,z)=>w+wr((z-w)*R_)/R_,HP=Math.PI/2;
// Rundherum: 0 vorn, 1 unten, 2 hinten, 3 oben. Innen die Deckungen, aussen Strecken und Ausholen
function ringP(L,a){const t=((a/HP)%4+4)%4,i=Math.floor(t)%4,j=(i+1)%4,u=t-Math.floor(t),e=u*u*(3-2*u),p=L[i],q=L[j];return [lerp(p[0],q[0],e),lerp(p[1],q[1],e),p[2]+wr((q[2]-p[2])*R_)/R_*e]}
// Deutlich gegen 180 Grad entscheidet die Reihe selbst: vorn, unten, hinten, oben. Darum von Hand entrollt
function entrollt(L){const q=L.map(p=>[...p]);for(const [a,b] of[[0,1],[0,3]]){while(q[b][2]-q[a][2]>230)q[b][2]-=360;while(q[b][2]-q[a][2]<-280)q[b][2]+=360}return q}
for(const k in SCHULEN){const f=SCHULEN[k].f;if(f.fertig)continue;f.R=entrollt(f.R);f.fertig=1}
function ringR(f,a){const L=f.R,t=((a/HP)%4+4)%4,i=Math.floor(t)%4,j=(i+1)%4,u=t-Math.floor(t),e=u*u*(3-2*u),p=L[i],q=L[j],b=f.b*Math.sin(Math.PI*u),m=(i+.5)*HP;let w=e;if(i===0)w=1-(1-e)**f.k;if(i===3)w=e**f.k;const zu=i===0||i===3?q[2]:nahW(p[2],q[2]);return [lerp(p[0],q[0],e)+Math.cos(m)*b*.7,lerp(p[1],q[1],e)+Math.sin(m)*b*.7,lerp(p[2],zu,w)]}
const glatt=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
// Wo ist das Schwert, wenn der Griff im Winkel a und im Abstand r steht?
// D: wie sehr die Deckung gemeint ist (1 = der Griff steht im inneren Ring, 0 = er zieht ganz hinaus und die Klinge nimmt den direkten Weg)
function fuehrP(q,a,r,wp,D=1){const f=q.f,o=wp||[0,0,0],i=1-glatt(r/.3),c=[f.c[0]+o[0]*i,f.c[1]+o[1]*i,f.c[2]+o[2]*i];if(r<.01)return c;const g=ringP(f.G,a),u=glatt(r/.42),v=glatt((r-.58)/.42),p=[lerp(c[0],g[0],u),lerp(c[1],g[1],u),lerp(c[2],nahW(c[2],g[2]),u)];const R=ringR(f,a),M=v>0?[lerp(p[0],R[0],v),lerp(p[1],R[1],v),lerp(p[2],nahW(p[2],R[2]),v)]:p;if(D>.99)return M;const k=glatt(r),W=[lerp(c[0],R[0],k),lerp(c[1],R[1],k),lerp(c[2],nahW(c[2],R[2]),k)];return [lerp(W[0],M[0],D),lerp(W[1],M[1],D),lerp(W[2],nahW(W[2],M[2]),D)]}
const schwung_=F=>{const e=eigF(F),m=F.wf?F.wf.m:1;return .9*F.fs.f.v*(.56+.44*Math.min(1,F.st/42))*cl(m**-.3,.74,1.15)*(e==='flink'?1.1:e==='lang'?.95:1)*(F.gen?.84+.16*F.gen.k:1)*(F.ben>0?.65:1)*(F.rip>0?1.25:1)};
// Der Griff zieht das Schwert, aber Stahl hat Gewicht: Es folgt mit Anlauf und hoechstens so schnell, wie Arm und Waffe es hergeben
function griff(F,g,dt,T){const S=F.sg||(F.sg={a:0,r:0,va:0,vr:0}),za=g.za,zr=cl(g.zr,0,1);if(S.r<.1&&zr>.05){S.a=za;S.va=0}
 let d=wr(za-S.a);if(Math.abs(d)>2.1&&S.r>.3){const zr_=F.fs.f.r,hA=Math.abs(wr(S.a-Math.PI))<.8,hZ=Math.abs(wr(za-Math.PI))<.8;let vz=0;if(hA)vz=zr_;else if(hZ)vz=-zr_;else vz=Math.sin(S.a)<0?1:-1;if(Math.sign(d)!==vz)d-=Math.sign(d)*Math.PI*2}
 if(zr<.06)d=0;const wm=5.9*T,rm=3.8*T,wa=cl(d*13,-wm,wm)*(S.r<.35?2:1);S.va+=cl(wa-S.va,-58*T*dt,58*T*dt);S.a=wr(S.a+S.va*dt);const wr_=cl((zr-S.r)*15,-rm*1.1,rm);S.vr+=cl(wr_-S.vr,-46*T*dt,46*T*dt);S.r=cl(S.r+S.vr*dt,0,1);S.d=cl((S.d??1)+(zr>.7?-dt*16:dt*9),0,1);return S}
const reichF=F=>(F.wf?F.wf.L:0)+(F.fs.f?F.fs.f.R[0][0]:100)*F.gr+4;
// Wo der Finger ankommt, dort trifft der Hieb: rechts oben Kopf, rechts Brust, darunter Bauch, rechts unten Beine, stufenlos dazwischen
const zielH=(Z,w)=>{const a=[-.75,-.12,.32,.72,1.1],b=[zielY(Z,'kopf'),zielY(Z,'brust'),zielY(Z,'bauch'),zielY(Z,'bein'),G-46];w=cl(w,a[0],a[4]);for(let i=0;i<4;i++)if(w<=a[i+1])return lerp(b[i],b[i+1],(w-a[i])/(a[i+1]-a[i]));return b[4]};
// Welche Schieberstellung am Rand fuehrt die Klinge genau in diese Hoehe, bei diesem Stil, dieser Waffe und diesem Abstand?
function zielE(F,Z,y){const L=F.wf.L-F.wf.c,dx=Math.abs(Z.x-F.x)-14;let b=1e9,o=0;for(let a=-1.45;a<=1.46;a+=.05){const p=fuehrP(F.fs,a,1,null,1),w=p[2]*R_,k=F.gr,hx=F.N.sh[0]+p[0]*k,hy=G+F.N.sh[1]+p[1]*k,s=Math.sin(w),c=-Math.cos(w);if(s<.12)continue;const l=cl((dx-hx)/s,L*.45,L),e=Math.abs(hy+c*l-y)+Math.max(0,dx-hx-s*L)*.35+Math.abs(a)*2;if(e<b){b=e;o=a}}return o}
// Vom Ruhepunkt s zum Ankunftspunkt z (Mitte des Kreises = 0): Seite und Ziel. Nichts nur dann, wenn der Finger nach hinten zieht, denn das ist Ausholen
function hiebArt(s,z){const dx=z[0]-s[0],dy=z[1]-s[1],l=hyp(dx,dy)||1,sr=hyp(...s),zr=hyp(...z),za=Math.atan2(z[1],z[0]),sa=Math.atan2(s[1],s[0]);if(dx<-.55*l&&z[0]<70)return null;const vorn=zr>60&&Math.abs(za)<1.75,w=vorn?za:cl(Math.atan2(dy,Math.max(.35*l,dx))*.7,-.7,.9);
 if(sr>90&&Math.abs(sa)>2.45&&dx>.5*l)return ['h',w];if(Math.abs(dy)<.5*l||sr<70&&dx>.45*l)return ['m',w];return [dy>0?'o':'u',w]}
function zielen(P,d,w){if(A.ende)return;if(P.off>.2||A.vb){P.vor={d,w,t:A.t};return}const N={d,w,e:0,t:0,ph:0};if(A.t-(P.wt??-9)<1.15)P.st=Math.max(0,P.st-9);P.wt=A.t;if(P.auto&&P.auto.ph)P.next=N;else P.auto=N}
// Fuer Proben und Filme: nur die Richtung
const wischen=(P,w)=>{const g=w/R_;zielen(P,Math.abs(g)<=32?'m':g>32&&g<=138?'o':g<-32&&g>=-138?'u':'h',Math.abs(g)<=32?w:g>32&&g<=138?lerp(-.8,.95,(g-32)/106):g<0&&g>=-138?lerp(.38,-.8,(-g-32)/106):0)};
function autoLauf(F,g,dt){if(F.vor){const v=F.vor;if(A.t-v.t>.7)F.vor=null;else if(!(F.off>.12)){F.vor=null;zielen(F,v.d,v.w)}}let a=F.auto;if(a){const Z=A.F[1-A.F.indexOf(F)];
 // Fehlt noch ein Schritt, macht ihn die Figur beim Hieb von selbst
 const d=Math.abs(Z.x-F.x),n=reichF(F)*.84;if(d<n+380){const z=Math.min(420,Math.max(0,d-n)*5.5),v=F.vx*F.f;if(v<z&&!(F.last>1.5))F.vx+=F.f*Math.min(z-v,2600*dt);else if(v>z+40)F.vx-=F.f*Math.min(v-z,1800*dt)}a.y=zielH(Z,a.w);a.e=zielE(F,Z,a.y)+(a.d==='m'?0:a.d==='u'?-.22:.22)}if(!a){g.za=F.fa;g.zr=F.fr||0;return 1.45}a.t+=dt;const S=F.sg;if(!a.ph){g.za=a.d==='m'?a.e:RIW[a.d];g.zr=a.d==='m'?.24:1;if(a.d==='m'?a.t>.15:S&&S.r>.8&&Math.abs(wr(S.a-g.za))<.45||a.t>.52){a.ph=1;a.t=0;a.s=0}return 1.5}
 g.za=a.e;g.zr=1;if(F.zg)a.s=1;if(Math.abs(wr(S.a-a.e))<.14&&S.r>.92)a.da=(a.da||0)+dt;if(a.da>.09||a.t>(a.d==='h'?1.5:1.1)){F.auto=F.next||null;F.next=null}return 1.12}
// Aus der Bewegung der Klinge wird ein Schlag, sobald sie schnell genug auf den Gegner zugeht. Ein Schlag endet, wenn sie steht oder umkehrt
function fuehren(F,g,dt){F.zg=F.zg||null;let schub=1;if(!F.gen&&F.fa!==undefined&&!A.vb){if(F.off>.15)F.auto=null;schub=autoLauf(F,g,dt)}if(F.off>0||!F.wf||F.tot||A.vb){F.zg=null;g.droh=0;if(F.sg){F.sg.va=0;F.sg.vr=0;if(F.off>0){F.sg.r*=1-Math.min(1,dt*8)}}F.pz_=undefined;return null}
 const S=griff(F,g,dt,schub*schwung_(F)*(F.gott===0&&F.gen&&F.gen.sp>0?.15:1));g.a=S.a;g.r=S.r;g.va=S.va;g.vr=S.vr;const p=fuehrP(F.fs,S.a,S.r,wippF(F),S.d),L=F.wf.L-F.wf.c;let w=p[2]*R_;if(!F.gen&&F.fa!==undefined&&!F.auto&&F.fr>0){const k=.85*glatt(S.r/.3)*(1-glatt((S.r-.6)/.4));w+=wr(S.a+Math.PI/2-w)*k}if(F.pz_===undefined)F.pz_=F.phi;const dw=cl(wr(w-F.pz_),-13*dt,13*dt);F.pz_+=dw;w=F.pz_;const om=dw/dt;
 const x=p[0]+Math.sin(w)*L,y=p[1]-Math.cos(w)*L,o=F.sp_||[x,y],vx=(x-o[0])/dt,vy=(y-o[1])/dt;F.sp_=[x,y];F.svx=lerp(F.svx||0,vx,.25);F.svy=lerp(F.svy||0,vy,.25);const v=hyp(F.svx,F.svy),Z=F.zg;
 if(!Z){const vor=F.svx>v*.25||x>70&&Math.abs(F.svy)>v*.72&&S.r>.62;const st_=S.vr>1&&Math.abs(S.va)<2.4&&richt(S.a)==='m',hol_=S.vr>.5&&richt(g.za)!=='m';if(v>(F.auto&&F.auto.ph?210:st_?250:480)&&vor&&!hol_&&S.r>.4&&g.zr>.55&&!(F.zwarte>0)&&!(F.auto&&!F.auto.ph)){const d=(F.auto&&F.auto.d)||(F.hol&&F.hol.t>A.t-.5?F.hol.d:null)||(S.vr>1.2&&Math.abs(S.va)<2.4?'m':F.svy>0?'o':'u');F.zg={Z:{d},s:1,t:0,x:F.svx/v,y:F.svy/v,st:st_};F.hz_=0;A.schlag=(A.schlag||0)+1;const c=cl(.6+v/2600,.7,1.35);F.st=Math.max(0,F.st-muede(F,c));F.vx+=F.f*(d==='m'?150:95);ton('hieb'+(rnd(3)|0),.4+.25*c,rnd(1,1.2)-.12*c)}}
 else{Z.t+=dt;const c=(F.svx*Z.x+F.svy*Z.y)/Math.max(1,v);const zu_=F.auto&&F.auto.ph&&(Math.abs(wr(S.a-F.auto.e))>.14||S.r<.92)&&Z.t<1.5;if(zu_){Z.x=lerp(Z.x,F.svx/Math.max(1,v),.2);Z.y=lerp(Z.y,F.svy/Math.max(1,v),.2)}else if(v<(Z.st?140:300)||g.zr<.3&&S.vr<-1||Z.t>1.05||c<-.55){F.zg=null;F.zwarte=.24}else{Z.x=lerp(Z.x,F.svx/v,.2);Z.y=lerp(Z.y,F.svy/v,.2)}}
 if(F.zwarte>0)F.zwarte-=dt;
 // Ausgeholt am Rand: daran liest der andere, woher es kommt
 const d=richt(S.a);if(S.r>.66&&d!=='m'&&!F.zg)F.hol={d,t:A.t};F.rz=F.zg?F.zg.Z.d:d;g.sto=F.zg?.09:Math.min(g.sto,0);g.droh=F.zg?1:F.hol&&F.hol.t>A.t-.08?.5:0;if(!F.zg&&S.r<.7&&g.zr<.7&&S.r>.15&&(Math.abs(om)>5.4||hyp(S.vr,S.va*S.r)>2.7))g.reg=.12;
 F.au=(F.au||0)+((F.zg?.8:S.r>.8&&d==='m'?.75:0)-(F.au||0))*Math.min(1,dt*(F.zg?13:6));return [p[0],p[1],w/R_,om]}
// ---- Gegner fuehren denselben Schieber: ausholen, warten, durchziehen
const ZENDE={o:{kopf:.02,brust:.2,bauch:.5,bein:1},u:{kopf:-.6,brust:-.3,bauch:-.05,bein:.3},h:{kopf:-.12,brust:.1,bauch:.35,bein:.8},m:{kopf:-.28,brust:0,bauch:.22,bein:.5}};
const holZeit=(F,d)=>(d==='m'?.24:.48)/schwung_(F),schlagZeit=(F,d)=>(d==='h'?.68:d==='m'?.34:.48)/schwung_(F);
function holen(F,g,d,schnell){g.rd=d;g.p='holen';g.pt=holZeit(F,d)+(schnell?0:rnd(.05,.34)*(1.3-g.k*.5))}
// ================================================================ Eigenarten der Waffen im Kampf
const BAL={alchemie:0.89,capo:0.87,eskrima:0.89,fiore:1.12,gladius:0.8,glocke:1.32,henker:1.7,husar:0.83,iai:1.25,jaguar:1.48,kendo:1.12,liecht:1.15,norden:1.23,ochs:0.8,silat:1.05,strasse:1.09,trunken:1.33,urumi:1.17,wudang:0.92,zulu:0.8};const WBAL={ahlspiess:1.3,axt:0.82,baertig:0.84,bajonett:1.32,basilard:1.2,bastard:1.16,bidenhaender:0.92,bowie:0.84,degen:1.28,dussack:0.88,eispickel:0.8,entermesser:0.8,falcata:0.8,falx:0.88,feder:1.26,florett:1.5,galanterie:1.16,gitter:1.08,gladius:0.92,glefe:1.16,goedendag:1.18,guandao:0.88,haladie:0.88,hammer:1.12,hellebarde:0.8,henker:0.92,husarensaebel:0.8,hwando:1.16,ida:0.88,ji:1.08,jian:1.08,kampilan:0.92,kanabo:1.08,katar:0.88,khanda:0.92,kilic:0.88,kindschal:1.28,knobkerrie:1.16,knochenschwert:0.88,knute:1.24,kopis:0.88,kora:0.88,kriegsgabel:1.2,kris:0.88,kugelkeule:1.08,kukri:0.84,kurz:1.12,machete:1.16,miaodao:0.84,moenchsspaten:1.2,mongolensaebel:1.28,musketier:1.16,nagelkeule:1.16,naginata:1.2,naue:0.88,ngulu:0.8,ohrendolch:1.2,ordensschwert:1.12,paddelkeule:1.32,parierdolch:1.32,parierstange:1.08,partisane:1.3,pernach:1.16,plasma:0.8,rabenschnabel:1.18,rhomphaia:1.2,ringschwert:0.88,saebel:1.2,sax:1.12,schaschka:0.8,schiavona:0.8,schlaeger:1.12,schrott:0.84,sense:1.16,shinai:1.4,sica:1.08,spaten:0.84,speer:1.28,ssangsu:1.08,stechschwert:1.08,sternkeule:1.08,stockdegen:1.24,streithammer:1.2,strom:1.08,szabla:1.08,tabar:0.84,taiaha:1.36,takoba:0.84,talwar:1.08,tangdao:0.8,tepoztopilli:1.2,wurfeisen:1.16,yatagan:0.8,zwei:1.12};
const HREF=1,SREF=.86;const wundeE=wunde;wunde=function(F,Z,p,w,st,pt,n){const e=eigF(F),T=Z.T[p.n]||{f:0,r:0},f0=T.f,r0=T.r;if(!T.v)return wundeE(F,Z,p,w,st,pt,n);const q=F.L&&F.L.t&&F.L.t.wa&&F.wk!=='do'?teilD(F.L.t.wa).t:2;// Ein Schlag trifft einmal. Was danach noch streift, und jede Beruehrung ohne Schlag, zaehlt kaum
 {const g=RG(F);if(!(g.sto>0)){if(w<1.1)return 0;w*=.3}else{if(A.W_)A.W_.push([w,st?1:0]);F.hz_=(F.hz_||0)+1;const v=cl(w/(st?SREF:HREF),.4,1.2);if(F.hz_>1)w=v*(F.hzn&&F.hz_===2?.9:.2);else{w=v*(st?1.8:1.75);A.sauber=(A.sauber||0)+1}F.hzn=/^hand|^uarm/.test(p.n);if(F.hzn)w*=.5;w*=(F.wu_||1)*(.55+.45*Math.min(1,(F.st+8)/38))/(1+.4*Math.max(0,(F.hf||0)-1))}}
 w*=(.91+.03*q)*(F.fs&&BAL[F.fs.id]||1)*(F.wk!=='do'&&WBAL[F.wn_]||1);if(e==='lang')w*=1.06;if(e==='scharf'&&T.r<=0&&!st)w*=1.16;if(e==='heiss'&&T.r>0){T.r=Math.max(.01,T.r-.12*w);funken(pt[0],pt[1],10)}F.eigS=e==='spitz'&&st;const d=wundeE(F,Z,p,w,st,pt,n);F.eigS=0;if(Z.gott!==undefined&&Z.tot)return d;
 // Ein sauberer Treffer durch den Panzer beendet den Kampf
 if(!Z.tot&&Z.gott===undefined&&RG(F).sto>0&&T.f<f0){const k=p.n,v=T.f/T.v,l=k.slice(0,-1);if(T.ab&&T.ab>=2)tod(Z,F,'Kampfunfähig');else if(k==='hals'&&f0-T.f>18)tod(Z,F,'Kehle durchschnitten');else if((k==='brust'||k==='bauch')&&v<.4)tod(Z,F,k==='brust'?'Durch die Brust':'Durch den Bauch');else if(k==='kopf'&&v<.34)tod(Z,F,'Schädel gespalten')}
 const fl=f0-T.f,ru=r0-T.r;if(e==='saege'&&fl>5)Z.rate+=Math.min(1.1,fl*.02);if(e==='bricht'&&ru>0&&T.r>0){T.r=Math.max(.02,T.r-ru*.4);Z.st=Math.max(0,Z.st-4)}if(e==='stumpf'&&w>.3){Z.ben=Math.max(Z.ben,p.n==='kopf'?.95:.3);Z.st=Math.max(0,Z.st-12);if(p.n==='kopf')zettel(pt,'Kopf dröhnt')}if(e==='heiss'&&w>.35){Z.st=Math.max(0,Z.st-9);Z.ben=Math.max(Z.ben,.22)}
 if(e==='doppel'&&w>.4&&!Z.tot&&!(F.dz>A.t)&&rnd()<.4){F.dz=A.t+.8;const k=wahl_(['bauch','osch1','brust']);if(!Z.T[k].ab){zettel(Z.welt(wo(Z,k,.5)),'Zweites Ende');wundeE(F,Z,{n:k,a:p.a,b:p.b,r:p.r},w*.6,0,Z.welt(wo(Z,k,.5)),n)}}return d};
// ================================================================ Aufprall: Klingen prallen meist voneinander ab, und jede Waffe wirft ihre eigenen Funken. Nur selten verhaken sie sich
const FUSO={};`holz:wurzelkeule knobkerrie wurfstock shinai feder taiaha patu paddelkeule zollstock goedendag kanabo marotte
stein:mammutzahn graetenschwert macua haizahn tepoztopilli knochenschwert kugelkeule sternkeule scherbe
bronze:glockenhammer khopesh xiphos gladius kopis latene ngulu ida shotel takoba iklwa wurfeisen kora
fein:rapier degen florett galanterie musketier estoc stilett stockdegen nadel parierdolch rondel ahlspiess dolch tanto kindschal schlaeger qinjian jian
hell:sonnenlaeufer lotusklinge wuestenmond bernsteinklinge katana tachi odachi nodachi wakizashi gunto naginata yari miaodao tangdao hwando ssangsu schaschka saebel szabla kilic schamschir talwar husarensaebel yatagan
schwer:bidenhaender flamberge claymore zwei daene axt baertig tabar mordaxt hellebarde hammer streithammer kolben stern pernach rabenschnabel richt henker guandao dadao falx rhomphaia glefe sense ulfberht szakrament moenchsspaten bastard tomahawk
strom:strom gitter plasma zwilling
rost:schrott spaten bajonett nagelkeule machete eispickel kriegsgabel entermesser bowie messer sica
peitsche:urumi knute hakenschwert kris
glut:laternenkeule kerzenschwert
gott:zeiger senklot loescher stimmgabel`.split('\n').forEach(z=>{const [a,l]=z.split(':');l.split(' ').forEach(k=>FUSO[k]=a)});
// n Menge, v Tempo, g Schwere, l Dauer, s Groesse, f Schweif, r Ring, c Farben
const FUART={stahl:{n:20,v:430,g:900,l:.4,s:1,f:1,c:['#fff4c8','#ffd070','#ff9a3c']},fein:{n:14,v:620,g:300,l:.26,s:.7,f:2.2,c:['#ffffff','#d8ecff','#9cc8ff']},hell:{n:30,v:540,g:700,l:.42,s:.8,f:1.8,c:['#fffbe8','#ffe9a0','#ffc850']},schwer:{n:34,v:480,g:1250,l:.62,s:1.8,f:1,r:'#ffb050',c:['#fff0b0','#ffa030','#ff5a1c','#d83010']},bronze:{n:18,v:360,g:900,l:.4,s:1.1,f:.8,c:['#f8f0b0','#c8d060','#e0a840']},holz:{n:15,v:260,g:1100,l:.7,s:1.6,f:0,c:['#c89058','#8a5a30','#e8c890','#5a3a20']},stein:{n:20,v:330,g:1300,l:.6,s:1.5,f:0,c:['#4a6a5a','#88b8a0','#20302c','#c8e8d8']},strom:{n:18,v:520,g:0,l:.3,s:1,f:3.4,r:'#60e8ff',zack:1,c:['#ffffff','#80f0ff','#ff60e0']},rost:{n:24,v:360,g:1000,l:.5,s:1.3,f:.6,c:['#ff8a3c','#b8481c','#7a3018','#ffd080']},peitsche:{n:22,v:680,g:200,l:.24,s:.7,f:3,c:['#fff8e0','#e0e8ff','#ffd890']},gott:{n:28,v:300,g:-260,l:.8,s:1.2,f:1.2,r:'#c060ff',c:['#f0a0ff','#a050e8','#ff6090','#fff0ff']},glut:{n:30,v:340,g:-120,l:.8,s:1.3,f:.8,r:'#ff5020',c:['#ffe080','#ff7020','#e02810']}};
// Aufleuchten je Waffe: Zahl der Strahlen, Laenge, Dicke, Kern
const BLZ={stahl:[8,62,9,20],fein:[4,120,4,9],hell:[12,96,5,14],schwer:[6,92,20,40],bronze:[5,58,11,24],holz:[0,0,0,0],stein:[3,40,14,16],strom:[7,120,6,18],rost:[6,48,13,22],peitsche:[2,170,5,10],gott:[6,120,10,30],glut:[9,84,12,36]};
const fuArt=F=>F.gott!==undefined?'gott':F.wk==='do'?'fein':eigF(F)==='heiss'?'glut':FUSO[F.wn_]||'stahl';
function spruehe(F,p,k,rx){const a=FUART[fuArt(F)],L=A.FU||(A.FU=[]),z=sd;for(let i=0;i<a.n*k*1.4;i++){const w=rnd(-2.5,.5),v=a.v*rnd(.25,1.1);L.push({x:p[0],y:p[1],vx:Math.cos(w)*v*(rnd()<.62?rx:-rx),vy:Math.sin(w)*v,g:a.g,l:a.l*1.35*rnd(.5,1.15),m:a.l*1.35,s:a.s*1.45*rnd(.6,1.25),f:a.f,z:a.zack,c:a.c[rnd(a.c.length)|0]})}if(a.r)L.push({ring:1,x:p[0],y:p[1],l:.2,m:.2,c:a.r,k});if(L.length>260)L.splice(0,L.length-260);sd=z}
function blitzK(p,s){const B=A.BZ||(A.BZ=[]),z=sd;for(const F of A.F){const k=fuArt(F);if(s>.08)spruehe(F,p,.3+.6*s,F.f);B.push({p,k,l:.13,m:.13,s:.55+.5*s,w:rnd(6.28),f:F.f})}if(B.length>6)B.splice(0,B.length-6);sd=z}
klang=function(p,s){blitzK(p,s);ton('schild',.5+.5*s,rnd(.85,1.15));ton('bosstreffer',.4*s,1.5);wackel(1+1.4*s);A.stop=.035*s;A.klirr=(A.klirr||0)+1};
function blitzBild(){const B=A.BZ;if(!B||!B.length)return;for(let i=B.length-1;i>=0;i--){const b=B[i],[n,L,d,kern]=BLZ[b.k],c=FUART[b.k].c,h=b.l/b.m,[x,y]=schirmP(b.p[0],b.p[1]),u=A.zo*b.s*1.5;b.l-=1/60;if(b.l<=0)B.splice(i,1);if(!n)continue;X.save();X.translate(x,y);X.rotate(b.w);for(let j=0;j<n;j++){X.save();X.rotate(j*6.283/n);const l=L*u*(j%2?.62:1)*(1.25-.5*h),t=d*u*h;if(b.k==='strom'){X.strokeStyle=c[1+j%2];X.lineWidth=t;X.beginPath();X.moveTo(0,0);X.lineTo(l*.35,t*2.4);X.lineTo(l*.6,-t*2);X.lineTo(l,t);X.stroke()}else{X.fillStyle=c[1];X.beginPath();X.moveTo(0,-t);X.lineTo(l,0);X.lineTo(0,t);X.fill();X.fillStyle=c[0];X.beginPath();X.moveTo(0,-t*.5);X.lineTo(l*.7,0);X.lineTo(0,t*.5);X.fill()}X.restore()}X.fillStyle=c[0];const q=kern*u*h;X.fillRect(-q/2,-q/2,q,q);X.restore()}}
function funkenSchritt(dt){const L=A.FU;if(!L)return;for(let i=L.length-1;i>=0;i--){const q=L[i];q.l-=dt;if(q.l<=0){L.splice(i,1);continue}if(q.ring)continue;q.vy+=q.g*dt;q.vx*=1-dt*1.6;if(q.z&&Math.random()<dt*24){const v=q.vx;q.vx=q.vy*(Math.random()<.5?1:-1);q.vy=v}q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y>G&&q.vy>0){q.y=G;q.vy*=-.38;q.vx*=.6}}}
const schirmP=(x,y)=>[1136+((x-A.cam)*2-1136)*A.zo,G*2+(y*2-G*2)*A.zo];
function funkenBild(){blitzBild();const L=A.FU;if(!L||!L.length)return;const u=4*A.zo;for(const q of L){const [x,y]=schirmP(q.x,q.y),h=q.l/q.m;if(q.ring){X.globalAlpha=h;X.strokeStyle=q.c;X.lineWidth=u*(.6+2*h);X.beginPath();X.arc(x,y,(1-h)*150*q.k+18,0,7);X.stroke();continue}X.globalAlpha=Math.min(1,h*2.2);X.fillStyle=q.c;const s=Math.max(3,u*q.s),n=q.f>0?Math.min(7,1+q.f*hyp(q.vx,q.vy)/210|0):1,v=hyp(q.vx,q.vy)||1;for(let i=0;i<n;i++)X.fillRect(Math.round((x-q.vx/v*i*s)/3)*3-s/2,Math.round((y-q.vy/v*i*s)/3)*3-s/2,s*(1-i*.09),s*(1-i*.09))}X.globalAlpha=1}
const TONH={holz:[.75,'landung'],stein:[.8,'landung'],fein:[1.55],hell:[1.3],peitsche:[1.7],schwer:[.72],bronze:[.95],rost:[.85],strom:[1.9],gott:[.6],glut:[.8]};
// Schlag trifft Stahl: beide federn zurueck, der schwerere schiebt. Wer nur gedeckt hat, ist schneller wieder da
function aufprall(P,Z,p,sP,sZ){const F=[P,Z],m=[P.wf.m,Z.wf.m],k=cl((hyp(P.svx||0,P.svy||0)*(sP?1:0)+hyp(Z.svx||0,Z.svy||0)*(sZ?1:0))/2600,.45,1.25);A.prall=(A.prall||0)+1;klang(p,.35+.4*k);for(const f of F){const t=TONH[fuArt(f)]||[1];ton(t[1]||'schild',.4*k+.15,t[0]*rnd(.93,1.07))}A.stop=.05+.03*k;wackel(1.6+2.4*k);
 F.forEach((f,i)=>{const s=i?sZ:sP,o=F[1-i],g=RG(f),r=cl((m[1-i]/m[i])**.5,.6,1.7);f.zg=null;g.sto=0;f.zwarte=s?.2:.05;f.off=s?cl(.24*r,.17,.4):cl(.07*r,.04,.14);f.offy=(f.svy||0)>0?-1:1;f.wf.om*=-.42;f.wf.vx-=f.f*150*r*k;f.vx-=f.f*(s?70:95)*r*k;f.st=Math.max(0,f.st-(s?2:4)*k);if(!s&&sP!==sZ){f.rip=Math.max(f.rip||0,.42)}if(f.auto&&f.auto.ph)f.auto=null;if(f.gen&&s){f.gen.p='weg';f.gen.pt=rnd(.25,.5)}});A.bind=null;A.bz=.26}
// ================================================================ Klingenkreuz, schlicht: Die Klingen bleiben kurz aneinander haengen und loesen sich wieder. Kein Zoom, keine Anzeige. Wer zuerst losschlaegt, hat den Vorteil
// vb: q Hoehe, x Ort des Kreuzes, r vergangene Zeit, T Dauer, bis der Gegner sich loest
const VB_M=175,VB_H=155,bdL=F=>cl(F.wf.L*.5,46,118),bdW=q=>{if(q<0)return lerp(60,24,-q)*R_;const u=cl((q-.24)/.2,0,1),v=u*u*(3-2*u);return (lerp(60,68,cl(q/.24,0,1))*(1-v)+lerp(112,140,cl((q-.44)/.56,0,1))*v)*R_};
function bindAn(P,Z,p){A.bind=null;const k=Z.gen?Z.gen.k:.5;A.vb={r:0,q:cl((p[1]-G+VB_M)/VB_H,-.7,.7),x:p[0],T:lerp(1.15,.7,k)*rnd(.85,1.15)};A.gebunden=(A.gebunden||0)+1;A.vbz=A.t;for(const F of[P,Z]){F.zg=null;F.auto=null;F.next=null;F.vor=null;const g=RG(F);g.sto=0;g.droh=0;F.off=0;if(F.gen){F.gen.p=null;F.gen.w=0}}klang(p,.6)}
// Die Hand folgt dem Kreuz, die Klinge liegt immer an der anderen
function bindArm(F){const b=A.vb;if(!b||A.ende||!F.wf)return null;const sh=F.welt(F.N.sh),cx=(b.x-sh[0])*F.f,cy=G-VB_M+VB_H*b.q-sh[1],w=bdW(b.q),D=bdL(F)*F.gr;let hx=cl(cx-D*Math.sin(w),-14,92),hy=cl(cy+D*Math.cos(w),-92,112);const r=hyp(hx,hy);if(r>106){hx*=106/r;hy*=106/r}return [hx/F.gr,hy/F.gr,Math.atan2(cx-hx,hy-cy)/R_]}
function bindLos(W_,L){const b=A.vb;A.vb=null;A.bind=null;A.bz=.35;A.geloest=A.geloest||{};const a=W_?(W_===A.F[0]?'ich':'er'):'frei';A.geloest[a]=(A.geloest[a]||0)+1;klang([b.x,G-VB_M+VB_H*b.q],.45);for(const F of A.F){F.zwarte=.05;F.vx-=F.f*70;if(F.gen)F.gen.t=Math.max(F.gen.t||0,rnd(.3,.8))}if(W_){L.off=.38;L.offy=b.q<0?-1:1;L.vx-=L.f*70}}
function bindSchritt(P,Z,dt){const b=A.vb;if(!P.wf||!Z.wf||!P.fuehr||!Z.fuehr||P.tot||Z.tot){A.vb=null;A.bz=.3;return}b.r+=dt;
 // Der Finger drueckt das Kreuz ein wenig nach oben oder unten
 const f=!P.gen&&A.fing,z=f?cl(f[1]*.7,-.7,.7):b.q;b.q+=(z-b.q)*Math.min(1,dt*2.5);[P,Z].forEach(F=>{const w=b.x-F.f*(40+bdL(F)*Math.sin(bdW(b.q)))*F.gr;F.vx*=1-Math.min(1,dt*9);const x=(w-F.x)*Math.min(1,dt*6);F.x=cl(F.x+x,130,LW-130);F.ph+=Math.abs(x)*.05;RG(F).sto=0;F.geh=0});
 if((b.kl=(b.kl??.2)-dt)<0){b.kl=rnd(.25,.5);ton('schild',.14,rnd(1.2,1.8));spruehe([P,Z][rnd(2)|0],[b.x,G-VB_M+VB_H*b.q],.1,1)}
 if(P.vor&&b.r>.12)return bindLos(P,Z);if(b.r>b.T)return bindLos(null,null)}
// Alle Klingenberuehrungen: bewegte Deckung pariert, sonst prallt es, und nur ab und zu verhaken sich die Klingen
klingen=function(P,Z,dt){if(A.vb)return bindSchritt(P,Z,dt);if(A.bz>0){A.bz-=dt;A.bind=null;return}if(!P.wf||!Z.wf||!P.fuehr||!Z.fuehr||P.off>.12||Z.off>.12){A.bind=null;return}
 const f=RG(P),o=RG(Z),sP=!!(f.sto>0&&P.zg),sZ=!!(o.sto>0&&Z.zg);if(!sP&&!sZ){kl_(P,Z,dt);return}
 const [a,b,sa,sb]=klinge(P),[c,d,ta,tb]=klinge(Z),q=naechst(a,b,c,d),nah=!P.gen&&P.ha>.45?(sP?10:5):sP&&sZ?(P.gen?34:26):(sP?o.r:f.r)>.12?(sP&&!P.gen?24:40):sP&&!P.gen?12:18;const hilft=!sP&&sZ&&!P.gen&&deckt_(P,Z.rz)?66:sP&&!sZ&&P.zg.lad!==undefined&&Z.dk_?70:0;if(q[0]>Math.max(nah,hilft)||q[1]>.985&&q[2]>.985&&q[0]>14)return;const sp=lerp(sa,sb,q[1]),sz=lerp(ta,tb,q[2]),pp=P.punkt(sp),pz=Z.punkt(sz),p=[(pp[0]+pz[0])/2,(pp[1]+pz[1])/2];
 for(const [F,O,s] of[[P,Z,sP&&!sZ],[Z,P,sZ&&!sP]])if(s&&RG(O).reg>0&&rnd()<(F.gen&&!O.gen?.8:.6)){A.bind={sp,sz,nx:P.f,ny:0,t:0};parade_(F,O,P);return}
 const eP=eigF(P)==='biegt',eZ=eigF(Z)==='biegt';if((eP&&sP||eZ&&sZ)&&rnd()<.35){A.bz=.3;sage('Drumherum gebogen!','#ffd0b0');ton('schild',.2,1.7);return}
 // Wer nur locker dasteht, dem schlaegt ein ausgeholter Hieb die Waffe beiseite und geht durch
 if(sP&&!sZ&&!P.gen&&P.fm&&!P.auto&&!Z.dk_&&P.wucht>.5){Z.off=Math.max(Z.off,.2);Z.offy=(P.svy||0)>0?1:-1;Z.st=Math.max(0,Z.st-4);klang(p,.3);A.stop=0;A.weggehauen=(A.weggehauen||0)+1;A.bind=null;return}
 A.prn=(A.prn||0)+1;if((A.vbz===undefined?A.prn>=2||rnd()<.6:A.prn>=2&&A.t-A.vbz>6&&rnd()<.34)){A.prn=0;bindAn(P,Z,p);return}aufprall(P,Z,p,sP,sZ)};
abwehr=()=>false;const trifftV=trifft;trifft=function(F,Z,dt){if(A.vb){F.kon={};return}const a=!F.gen&&F.auto;if(a&&!a.ph){F.kon={};return}if(a&&a.ph&&a.y!==undefined){const K=Z.koerper,n=['kopf','brust','bauch','bein'].map(t=>[Math.abs(zielY(Z,t)-a.y),t]).sort((p,q)=>p[0]-q[0])[0][1],R=n==='kopf'?/kopf|hals|sch$/:n==='brust'?/brust|hals|sch$/:n==='bauch'?/bauch|sch$/:/osch|usch|fuss|bein|sch$/;
 // Der Hieb verletzt nur, worauf gezielt ist, und einen Arm, der davor ist
 Z.koerper=function(){return K.call(this).filter(p=>R.test(p.n)||/arm|hand/.test(p.n)&&a.y>Math.min(p.a[1],p.b[1])-4&&a.y<Math.max(p.a[1],p.b[1])+4)};try{trifftV(F,Z,dt)}finally{delete Z.koerper}return}trifftV(F,Z,dt)};
const denkeV=denke;denke=function(F,Z,dt){if(A.vb&&!F.tot&&!Z.tot){F.geh=0;F.wach=0;return}denkeV(F,Z,dt)};
const kleinV=klein;klein=function(d){kleinV(d);funkenSchritt(d*Math.max(.3,A.zeit))};
const hudV=hud;hud=function(){funkenBild();hudV()};
// Stile aendern nur, wie ein Schlag ausgefuehrt wird. Sie geben keine Werte
for(const k in SCHULEN)SCHULEN[k].m={};
// ================================================================ Freie Klinge: Der Finger IST die Klinge, rundherum. Links im Kreis zeigt sie nach hinten, oben nach oben, rechts auf den Gegner.
// Nach hinten ziehen ist nie ein Angriff, sondern Ausholen oder Decken. Ein Hieb entsteht nur, wenn die Klinge wirklich nach vorn durchzieht, und je weiter der Weg, desto schwerer trifft er.
// Der Stil bestimmt, wo dabei die Hand steht, nicht wohin die Klinge zeigt
const fmV=F=>F.fm||(F.fm={w:F.phi,tw:F.phi,r:.2,va:0,vr:0,arc:0,still:0,lad:0,sch:0,x:0,y:0}),spieler=F=>!F.gen&&F.fa!==undefined;
const nahR=(w,z)=>w+wr(z-w);
function handFrei(F,w,r){const f=F.fs.f,a=w-HP,u=glatt((r-.3)/.6),v=glatt(r/.3),o=F.wp_||wippF(F),i=1-v,g=ringP(f.G,a),R=ringR(f,a),x=lerp(lerp(f.c[0]+o[0]*i,g[0],v),R[0],u);let y=lerp(lerp(f.c[1]+o[1]*i,g[1],v),R[1],u);
 // Nach unten haelt die Hand so hoch, dass die Spitze nicht im Boden steckt
 const L=F.wf.L-14,boden=(-F.N.sh[1]-10+Math.cos(w)*L)/F.gr;return [x,Math.max(-92,Math.min(y,boden))]}
function frei(F,g,dt){const M=fmV(F),Z=A.F[1-A.F.indexOf(F)],n=F.fn&&!(F.fnZ>A.t)?F.fn:null,l=n?hyp(n[0],n[1]):0,f=F.fs.f,T=schwung_(F);
 if(n&&l>.13){const z=Math.atan2(n[1],n[0])+HP;let d=wr(z-M.tw);
  // Quer durch die Mitte: oben herum, ausser der Finger kommt von unten
  if(Math.abs(d)>2.5&&M.l<.75){const oben=n[1]+M.y<=.5,rueber=Math.sin(M.tw)<Math.sin(z)?1:-1,s=oben?rueber:-rueber;if(Math.sign(d)!==s)d+=s*Math.PI*2}
  M.tw+=d;M.tr=cl((l-.08)/.82,.12,1)}else if(!n){M.tw=nahR(M.w,f.c[2]*R_);M.tr=0}else M.tr=.12;
 if(n){M.y=n[1];M.l=l}else M.l=1;while(M.tw-M.w>5)M.tw-=Math.PI*2;while(M.tw-M.w<-5)M.tw+=Math.PI*2;
 const fest=F.stk>0;if(fest)F.stk-=dt;const Vm=(n?15.5:6)*Math.max(.5,T),d=M.tw-M.w,wa=fest?0:cl(d*(n?30:9),-Vm,Vm);M.va+=cl(wa-M.va,-400*T*dt,400*T*dt);M.w+=M.va*dt;
 const wr_=fest?0:cl((M.tr-M.r)*20,-9*T,8.5*T);M.vr+=cl(wr_-M.vr,-190*T*dt,190*T*dt);M.r=cl(M.r+M.vr*dt,0,1);
 const vorn=Math.sin(M.tw),jetzt=Math.sin(M.w),aw=Math.abs(M.va);
 // Hast: Wer nur herumwirbelt, pariert nicht, trifft schwach und wird muede
 M.hast=(M.hast||0)*Math.exp(-dt/1.5)+aw*dt;const ha=F.ha=n?cl((M.hast-7.5)/4.5,0,1):0;F.st=Math.max(0,F.st-ha*24*dt);if(ha>.75&&!(A.t-(F.haT??-9)<5)&&A.steuer){F.haT=A.t;sage('Zu hastig!','#ffd0a0')}
 // Weg des Schwungs und Spannung: Wer hinten oder oben kurz wartet, holt richtig aus
 if(aw>3&&Math.sign(M.va)===M.dir){M.arc+=aw*dt;M.still=0}else if(aw>3){M.dir=Math.sign(M.va);M.arc=0;M.still=0}else if((M.still+=dt)>.1)M.arc=0;
 if(M.vr>1.2)M.sch+=M.vr*dt;else if(M.vr<.2)M.sch=0;
 if(!F.zg){if(n&&(jetzt<.35||M.r<.34)&&aw<7&&M.vr<2)M.lad=Math.min(1,M.lad+dt/.62);else if(aw<4&&jetzt>.5)M.lad=Math.max(0,M.lad-dt*2.5)}
 g.a=wr(M.w-HP);g.r=M.r;g.va=M.va;g.vr=M.vr;g.lad=M.lad;
 const [x,y]=handFrei(F,M.w,M.r),L=F.wf.L-F.wf.c,tx=x+Math.sin(M.w)*L,ty=y-Math.cos(M.w)*L,o=F.sp_||[tx,ty];F.sp_=[tx,ty];F.svx=lerp(F.svx||0,(tx-o[0])/dt,.25);F.svy=lerp(F.svy||0,(ty-o[1])/dt,.25);const v=hyp(F.svx,F.svy);
 if(F.zwarte>0)F.zwarte-=dt;const S=F.zg;
 if(!S){if(n&&vorn>-.1&&F.st>(M.lad>.5?4:16)&&!(F.zwarte>0)&&F.off<=0){const weg=M.arc+Math.abs(d),stich=M.vr>2&&vorn>.45&&aw<6&&M.lad>.15&&M.sch+Math.max(0,M.tr-M.r)>.32,hieb=aw>5.5&&M.r>.22&&weg>(M.lad>.2?.62:1.75)&&v>420&&jetzt>-.75&&(M.va>0?Math.cos(M.w)>-.75||jetzt>0:Math.cos(M.w)<.75||jetzt>0);
   if(stich||hieb){const D=stich?'m':M.va>0?'o':'u';F.zg={Z:{d:D},s:1,t:0,st:stich,lad:M.lad};M.lad=0;F.hz_=0;A.schlag=(A.schlag||0)+1;const c=cl(.45+v/3400,.55,1.15);F.st=Math.max(0,F.st-muede(F,c)*(1.9-.95*F.zg.lad));Z.dk_=Z.gen&&!Z.zg&&!(Z.off>0)&&Z.ben<.25&&rnd()<(.24+.52*Z.gen.k+(Z.wach?.2:0))*(1.45-.75*F.zg.lad)*(Z.st<12?.4:1)?1:0;F.vx+=F.f*(stich?150:90);ton('hieb'+(rnd(3)|0),.35+.3*c,rnd(1,1.2)-.12*c)}}}
 else{S.t+=dt;S.ru=(S.st?M.vr<.6&&M.r>.5||M.vr<-.5:aw<2.6)?(S.ru||0)+dt:0;if(vorn<-.2||S.ru>.075||S.t>.9||!n&&S.t>.12){F.zg=null;F.zwarte=.32}
  // Fehlt ein Schritt, geht der Koerper mit
  else{const a=Math.abs(Z.x-F.x),q=reichF(F)*.84;if(a>q&&a<q+230){const z=Math.min(420,(a-q)*6);if(F.vx*F.f<z)F.vx+=F.f*Math.min(z-F.vx*F.f,3000*dt)}}}
 // So schwer trifft er: kurzes Zucken kaum, ein ganzer Bogen voll, ausgeholt noch mehr
 F.wucht=F.zg?(F.zg.st?.3+.2*Math.min(1,M.sch):.1+.26*Math.min(1,M.arc/1.7))+.72*F.zg.lad:1;F.wucht*=1-.6*ha;
 const ri=richt(g.a);F.rz=F.zg?F.zg.Z.d:ri==='h'?'o':ri;g.sto=F.zg?.09:Math.min(g.sto,0);g.droh=F.zg?1:n&&M.r>.5&&jetzt<.4&&M.lad>.25?.5:0;if(!F.zg&&n&&ha<.45&&(aw>3.4||Math.abs(M.vr)>2.2))g.reg=.13;
 // Liegt die Klinge ohne Hieb am Koerper an, gibt der Arm nach statt hindurchzufahren
 let an=0;for(const k in F.kon||{})if(F.kon[k].fest&&!F.kon[k].durch)an=1;F.ein=cl((F.ein||0)+(an&&!F.zg?6:-5)*dt,0,1);F.weich=an&&!F.zg?.5:1;
 F.pz_=M.w;F.au=(F.au||0)+((F.zg?(F.zg.st?.95:.7):0)-(F.au||0))*Math.min(1,dt*(F.zg?14:6));return [x-52*F.ein*Math.max(0,jetzt),y,M.w/R_,M.va]}
const fuehrenA=fuehren;fuehren=function(F,g,dt){if(!spieler(F)||!F.wf)return fuehrenA(F,g,dt);
 {const p=F.fn||[0,0],o=F.fnA||p;F.fnA=[p[0],p[1]];F.fv=F.fv||[0,0];const k=Math.min(1,dt*22);F.fv[0]+=((p[0]-o[0])/dt-F.fv[0])*k;F.fv[1]+=((p[1]-o[1])/dt-F.fv[1])*k}
 const M=fmV(F);if(F.auto||F.vor||F.off>0||F.tot||A.vb){if((F.auto||F.vor)&&!F.sgA){F.sgA=1;F.sg={a:wr(M.w-HP),r:M.r,va:0,vr:0,d:0}}F.weich=1;F.wucht=1;const q=fuehrenA(F,g,dt);M.w=nahR(M.w,F.phi);M.tw=nahR(M.w,M.tw);M.r=q?g.r:cl(M.r,0,.6);M.va=M.vr=M.arc=M.sch=0;return q}F.sgA=0;return frei(F,g,dt)};
// Deckt die Klinge die Richtung, aus der der Schlag kommt? Halten genuegt, der Winkel muss nicht auf den Punkt stimmen
const deckt_=(F,rz)=>{const M=F.fm;if(!M||!F.fn||F.zg||M.r<.1||F.ha>.45)return 0;const c=Math.cos(M.w),s=Math.sin(M.w);if(s<-.9)return 0;return rz==='u'?c<.25:rz==='m'?s>-.3:c>-.25};
// ---- Klingen gekreuzt. Der Finger entscheidet: nach vorn an der Klinge entlang schneiden, nach oben oder unten herumwinden, nach hinten einhaken und reissen
const HAKT=F=>eigF(F)==='haken'||['axt','stange'].includes(artF(F))||/haken|gabel|sica|kris/.test(F.wn_);
function schnittAus(F,O,t,w,txt){const p=O.koerper().find(k=>k.n===t);if(!p||O.tot)return;const g=RG(F),s=g.sto,wu=F.wucht;g.sto=.09;F.hz_=0;F.wucht=w;const pt=[lerp(p.a[0],p.b[0],.6),lerp(p.a[1],p.b[1],.6)];sage(txt,F.gen?'#ffb0a0':'#ffe9a0');wunde(F,O,p,1,0,pt,[F.f*.9,.4]);g.sto=s;F.wucht=wu}
function ausKreuz(F,O,art){bindLos(F,O);A.kreuz=(A.kreuz||0)+1;if(!F.gen)A.kreuzP=(A.kreuzP||0)+1;const h=O.fuehr===2?2:1;F.rip=1.1;
 if(art==='vor'){O.st=Math.max(0,O.st-8);schnittAus(F,O,rnd()<.5?'hand'+h:'uarm'+h,.52,'An der Klinge entlang!')}
 else if(art==='oben')schnittAus(F,O,O.T.kopf.ab?'brust':'kopf',.5,'Eingewunden!');
 else if(art==='unten')schnittAus(F,O,O.T.osch1.ab?'bauch':'osch1',.62,'Unten durch!');
 else{O.vx+=O.f*230;O.lv+=120;O.st=Math.max(0,O.st-24);O.off=.6;ton('hebel',.5,1.3);if(O.wf&&rnd()<(HAKT(F)?.55:.12)+(O.st<30?.25:0)){entwaffnet(O);sage('Eingehakt und entrissen!','#c8f0ff')}else{if(HAKT(F))O.knT=Math.max(O.knT,.55);sage('Eingehakt!','#c8f0ff')}}}
const bindS_=bindSchritt;bindSchritt=function(P,Z,dt){const b=A.vb;if(!b||P.gen||!spieler(P)||!P.wf||!Z.wf||!P.fuehr||!Z.fuehr||P.tot||Z.tot)return bindS_(P,Z,dt);
 if(b.r<.14)P.fv=[0,0];else if(P.fn||P.vor){const v=P.fv,s=hyp(...v);if(P.vor){P.vor=null;return ausKreuz(P,Z,'vor')}if(s>2.6)return ausKreuz(P,Z,Math.abs(v[1])>Math.abs(v[0])*1.1?(v[1]<0?'oben':'unten'):v[0]>0?'vor':'zurueck')}
 if(b.r+dt>b.T&&!b.er){b.er=1;const k=Z.gen?Z.gen.k:.4;if(rnd()<.12+.4*k)return ausKreuz(Z,P,wahl_(HAKT(Z)?['zurueck','vor']:['vor','oben','unten','zurueck']))}return bindS_(P,Z,dt)};
// ---- Fuer Proben: ein Finger, der sich wie ein echter bewegt
const fingerZu=(P,a,r)=>{P.fa=a;P.fr=r;P.fn=[Math.cos(a)*r,Math.sin(a)*r]};
// Der Gegner sieht, wenn du nur herumwirbelst, geht ran und schlaegt zu
const denkeF=denke;denke=function(F,Z,dt){const g=F.gen;if(g&&!F.skript&&!F.tot&&!Z.tot&&F.wf&&F.fuehr&&spieler(Z)&&Z.ha>.6&&!A.vb&&!(F.off>0)&&!(F.ben>.3)){g.w=0;g.war=0;g.pz=.4;g.t=Math.min(g.t||0,.1);if(g.p==='lock')g.p=null;const d=Math.abs(Z.x-F.x),r=reichF(F);denkeF(F,Z,dt);g.w=0;if(!g.p){if(d>r-10)F.geh=F.f;else if(F.st>14&&rnd()<dt*(2+5*g.k))stoss(F,Z,g,1)}return}denkeF(F,Z,dt)};
// ================================================================ Haerte: Knochen brechen, Klingen fahren hindurch, Koerper gehen entzwei
const krach=()=>{ton('urne',.8,1.8);ton('knopf',1,.45);ton('landung',.5,1.3)};
const BRT={uarm:'ua',oarm:'oa',usch:'us',osch:'os'},BRN={uarm:'Unterarm gebrochen',oarm:'Oberarm gebrochen',usch:'Schienbein gebrochen',osch:'Oberschenkel gebrochen',hand:'Finger zerschmettert'};
function brich(Z,t,pt,f){const T=Z.T[t],l=t.slice(0,-1);if(!T||T.ab||T.bruch)return;T.bruch=1;krach();const arm=/arm|hand/.test(l);T.f=Math.min(T.f,T.v*(arm?.14:.2));if(BRT[l])(Z.knick||(Z.knick={}))[BRT[l]+t.slice(-1)]=(rnd()<.5?-1:1)*(arm?rnd(.5,.85):rnd(.28,.42));zettel(pt,BRN[l],1);for(let i=0;i<7;i++)A.PT.push({x:pt[0],y:pt[1],vx:f*rnd(-40,240),vy:rnd(-320,-40),l:1.3,s:rnd()<.4?2*U:U,c:wahl_(['#f4ead0','#d8c8a0','#f8f4e8']),st:1});Z.st=Math.max(0,Z.st-20);Z.ben=Math.max(Z.ben,.35);Z.rate+=.5;ton('schmerz',.7,rnd(.8,1.05));A.gebrochen=(A.gebrochen||0)+1;if(Z.gen)A.brG=(A.brG||0)+1;if(!arm)Z.knT=Math.max(Z.knT,.9);else if(Z.fuehr&&!Z.griffig(Z.fuehr))lasse(Z,A.F[1-A.F.indexOf(Z)])}
// Ein gebrochenes Glied hat einen Knick, wo keiner hingehoert
const teilG=teil;teil=function(F,k,a,b,oben,nur){const w=F.knick&&F.knick[k],i=w&&F.P[k];if(!i||oben)return teilG(F,k,a,b,oben,nur);const an=-Math.atan2(b[0]-a[0],b[1]-a[1]),q=anker(F.M[k]),z=F.nat||U*F.gr,m=Math.min(i.height-2,Math.round(q[1]+hyp(b[0]-a[0],b[1]-a[1])*.52/z));F.AN[k]=[a[0],a[1],an];S.save();S.translate(a[0],a[1]);S.rotate(an);S.drawImage(i,0,0,i.width,m,-q[0]*z,-q[1]*z,i.width*z,m*z);S.translate(0,(m-q[1])*z);S.rotate(w);S.drawImage(i,0,m-1,i.width,i.height-m+1,-q[0]*z,-z,i.width*z,(i.height-m+1)*z);S.rotate(-w*.5);const x=w>0?2*U:-4*U;S.fillStyle='#7c1018';S.fillRect(x-U,-2*U,4*U,4*U);S.fillStyle='#f4ead0';S.fillRect(x,-U,3*U,2*U);S.restore()};
const linse=(n,s=1)=>{if(A.film)return;const L=A.LN||(A.LN=[]),z=sd;for(let i=0;i<n&&L.length<26;i++){const seite=rnd()<.5;L.push({x:seite?rnd(0,620):rnd(1650,2272),y:rnd(180,700),r:rnd(8,30)*s,t:rnd(1.1,2.2),v:rnd(10,60),c:BF[rnd(3)|0]})}sd=z};
// Die obere Haelfte faellt, die Beine bleiben noch einen Augenblick stehen
function halbiere(Z,f){const V=Z.V;if(!V||Z.halb)return;Z.halb=1;const h=V.hip;V.tl={x:h.x,y:h.y-6,px:h.px,py:h.py};const l=(a,b,k=1)=>[a,b,Math.max(8,hyp(V[a].x-V[b].x,V[a].y-V[b].y)),k];Z.C=Z.C.filter(([a,b])=>!(a==='hip'&&/^(hals|sh|kopf)$/.test(b)));Z.C.push(l('tl','hals'),l('tl','sh'),['tl','kopf',128,.12]);const s=f*Z.f;for(const k of['tl','hals','sh','kopf','e1','h1','e2','h2'])V[k].px-=s*rnd(1.1,1.7);for(const k of['hip','k1','k2'])V[k].px=V[k].x+s*.12;const p=Z.welt([h.x,h.y]);blut(p[0],p[1],110,f*190,-200);A.ende.wie='In zwei Hälften';A.zeit=.2;A.zl=.75;linse(9);ton('blut',1,.6);krach()}
function spalte(Z,pt,f){const k=Z.hz?'he':'ko',i=Z.P[k];if(!i||Z.T.kopf.ab||Z.spalt)return;Z.spalt=1;const x=Math.round(anker(Z.M[k])[0])+3,schn=v=>{const c=kopie(i),z=c.getContext('2d');if(v)z.clearRect(0,0,x,c.height);else z.clearRect(x,0,c.width,c.height);z.globalCompositeOperation='source-atop';z.fillStyle='#8a121a';z.fillRect(v?x:x-3,0,3,c.height);z.fillStyle='#e0a090';for(let y=2;y<c.height;y+=3)z.fillRect(v?x:x-2,y,1,2);return c};A.D.push({P:schn(1),M:Z.M[k],g:Z.gr,k:'gl',x:pt[0],y:pt[1],vx:-Z.f*rnd(60,150),vy:-rnd(260,380),w:0,dw:-Z.f*rnd(3,7),f:Z.f,spritz:1.4});Z.P[k]=schn(0);blut(pt[0],pt[1],90,f*120,-260);linse(8);A.ende.wie='Schädel gespalten';A.zeit=.24;A.zl=.6}
const puppeH=puppe_;puppe_=function(F,dt){puppeH(F,dt);if(F.halb){const v=F.V.tl;F.N.tl=[v.x,v.y];if(F.tot<2.6)for(const q of[F.N.tl,F.N.hip])if(rnd()<dt*70*(1-F.tot/2.6)){const p=F.welt(q);blut(p[0],p[1],2,rnd(-60,60),-90*Math.max(0,Math.sin(F.tot*12)))}}};
const wundeB=wunde;wunde=function(F,Z,p,w,st,pt,n){const k=p.n,T=Z.T[k],g=RG(F),hau=g.sto>0,wu=F.wucht||1;if(hau&&!F.gen)w=cl(w,.4,1.2);
 if(!T||!hau||Z.gott!==undefined||!F.wf){F.wu_=hau?wu:1;const r=wundeB(F,Z,p,w,st,pt,n);F.wu_=1;return r}
 const W=F.wf,f0=T.f,tot0=Z.tot,l=k.slice(0,-1),glied=/[12]$/.test(k),h=F.hw,q=hyp(pt[0]-h[0],pt[1]-h[1])/W.L,s0=W.s;
 // Falsch getroffen: zu nah am Griff oder mit der flachen Seite. Das schneidet nicht, das bricht
 const flach=!st&&!W.kopfl&&s0>.5&&(q<.36||rnd()<.09);if(flach){W.s=.42;F.flach_=1}F.wu_=wu;const r=wundeB(F,Z,p,w,st,pt,n);F.wu_=1;W.s=s0;const d=f0-T.f,stumpf_=flach||W.kopfl||artF(F)==='wucht'||s0<.5;
 if(d<=1)return r;if(d>16){A.stop=Math.max(A.stop,.05);const m=Math.min(46,d*.7|0);blut(pt[0],pt[1],m,n[0]*(st?-120:300),n[1]*200-110);if(!F.gen||!Z.gen)linse(d>34?4:2);if(rnd()<.6)ton('schmerz',.5,rnd(.75,1.1))}
 if(!Z.tot&&stumpf_&&glied&&!T.ab&&d>(flach?9:14)&&rnd()<(flach?.75:.6))brich(Z,k,pt,F.f);
 // Hindurch: Die Spitze kommt hinten wieder heraus, steckt einen Atemzug lang und reisst beim Herausziehen
 if(st&&!T.ab&&d>20){const a=[pt[0]+Math.sin(W.th)*(p.r*2+14),pt[1]-Math.cos(W.th)*(p.r*2+14)];blut(a[0],a[1],34,F.f*330,-60);F.stk=.16;F.stkR=[k];A.durchbohrt=(A.durchbohrt||0)+1;if(!Z.tot){zettel(pt,'Durchbohrt',1);Z.rate+=1.2;Z.vx+=F.f*60}if(F.kon&&F.kon[k])F.kon[k].durch=1}
 if(!tot0&&Z.tot&&Z.V){if(!st&&s0>.6&&!flach&&/brust|bauch/.test(k)&&(wu>1.12||F.gen&&rnd()<.4||rnd()<.3))halbiere(Z,F.f);else if(k==='kopf'&&!st&&s0>.6&&!Z.kopflos&&!T.ab&&rnd()<.7)spalte(Z,pt,F.f)}
 return r||(!st&&d>26&&!stumpf_?1:0)};
// Wer einen vollen Hieb voellig erschoepft abfaengt, dem bricht der Arm
const aufprallB=aufprall;aufprall=function(P,Z,p,sP,sZ){const wu=sP?P.wucht||1:1;aufprallB(P,Z,p,sP,sZ);if(sP&&!sZ&&spieler(P)&&wu<.6){P.off=Math.max(P.off,.42);P.st=Math.max(0,P.st-6);if(Z.gen)Z.gen.t=Math.min(Z.gen.t||0,.05)}if(sP!==sZ){const [F,O]=sP?[P,Z]:[Z,P];if(O.gott===undefined&&O.st<7&&(F.gen||wu>1.1)&&rnd()<.22)brich(O,(rnd()<.6?'uarm':'oarm')+(O.fuehr===2?2:1),p,F.f)}};
const kleinB=klein;klein=function(d){kleinB(d);const L=A.LN;if(L&&L.length){for(const q of L){q.t-=d;q.y+=q.v*d}A.LN=L.filter(q=>q.t>0)}};
const hudB=hud;hud=function(){const L=A.LN;if(L&&L.length){for(const q of L){X.globalAlpha=Math.min(.8,q.t*.9);X.fillStyle=q.c;const r=Math.round(q.r/8)*8||8,x=Math.round(q.x/8)*8,y=Math.round(q.y/8)*8;X.fillRect(x-r,y-r*.6,2*r,r*1.2);X.fillRect(x-r*.6,y-r,r*1.2,2*r);X.fillRect(x-4,y,8,r+q.v*.7)}X.globalAlpha=1}hudB()};
// ================================================================ Verletzungen: Jede Stelle leidet unter jeder Waffe anders. Stelle | Art | leicht ; schwer. Hinter dem Namen stehen Zeichen fuer das, was man sieht und was es anrichtet
// g Schnitt, l Loch, q Bluterguss, b Brand, r Risse, k Knochen ragt heraus, s Splitter steckt, h Hautlappen, d Delle | A Auge haengt, N Nase ab, O Ohr ab, K Kiefer haengt, Z Zaehne fliegen, F Finger ab, S Skalp, D Gedaerm, R Rippen offen, H Herz liegt frei
// B Blut in den Augen, W spuckt Blut, P Ader spritzt, J knickt ein, T benommen, L Arm lahm
const VERL_=`kopf|schnitt|Wange aufgeschlitzt g,Stirn gespalten gB,Lippe zerschnitten gW,Ohr abgetrennt O,Braue offen gB|Nase abgeschnitten NgW,Skalpiert SB,Gesicht hängt herab hgB,Auge zerschnitten AB,Mund bis zum Ohr aufgeschnitten gKW
kopf|stich|Wange durchstochen lW,Schläfe angestochen lT,Ohr durchbohrt lO,Durch die Lippe lZ|Auge ausgestochen AlB,Durch die Wange in den Gaumen lZW,Spitze steckt im Schädel slT,Unter dem Auge hinein lAB
kopf|wucht|Nase gebrochen qNW,Jochbein gebrochen qT,Zähne ausgeschlagen ZqW,Platzwunde qB|Kiefer zertrümmert KZqW,Augenhöhle gebrochen AqT,Schädeldecke eingedrückt dqT,Ohren bluten qTB
kopf|axt|Stirn gekerbt gB,Ohr abgehackt O,Helmrand ins Fleisch getrieben gq|Halbes Gesicht weggehackt hKW,Schädel angespalten gkT,Kiefer abgehackt KZW,Nase weggeschlagen NgB
kopf|saege|Gesicht zerkratzt r,Haut in Streifen rB,Ohr zerfetzt rO|Gesicht abgezogen SrB,Auge herausgerissen ArB,Lippen weggerissen rZW,Kopfhaut hängt SrT
kopf|brand|Bart brennt b,Wange verbrannt b,Ohr verschmort bO|Auge ausgebrannt bAB,Gesicht verkohlt bT,Lider zugeschmolzen bB
kopf|flach|Ohrfeige aus Stahl qT,Nase gebrochen qNW,Zahn verloren Zq|Kiefer ausgerenkt KqT,Nase ins Gesicht gedrückt NqW,Jochbein zerbrochen qT
hals|schnitt|Hals geritzt g,Kragen aus Blut gP|Kehle offen gPW,Halsschlagader durch gPT,Stimme durchtrennt gW
hals|stich|Hals angestochen l,Am Kehlkopf vorbei lW|Luftröhre durchstochen lW,Schlagader getroffen lP,Durch den Nacken lPT
hals|wucht|Kehlkopf geprellt qW,Nacken gestaucht qT|Kehlkopf zerdrückt qWT,Halswirbel angebrochen qkT
hals|axt|Schlüsselbein angehackt gk,Kerbe im Hals gP|Hals halb durch gPkW,Nacken gekerbt gkT
hals|saege|Hals aufgeraut r,Striemen am Hals r|Hals zerfetzt rPW,Kehle aufgerissen rPW
hals|brand|Hals verbrannt b,Kragen glüht b|Atem verbrannt bW,Kehle verkohlt bWT
hals|flach|Hieb an den Hals q,Nacken geprellt qT|Kehlkopf eingeschlagen qW,Halsmuskel gerissen qT
brust|schnitt|Brust aufgeschnitten g,Rippen freigelegt gR,Schlüsselbein angeritzt g,Achsel offen gP|Brustmuskel hängt hgR,Bis auf die Rippen Rg,Brustkorb aufgeklappt RHgW,Achselader durch gPL
brust|stich|Zwischen die Rippen lW,Unter das Schlüsselbein lL,In die Achsel lL|Lunge durchbohrt lWP,Am Herzen vorbei lPT,Klinge bricht in der Brust ab slW,Durch das Schulterblatt lkL
brust|wucht|Rippe gebrochen qk,Brustbein geprellt qW,Atem weg qT|Rippen eingedrückt qkW,Rippe in der Lunge kWT,Brustbein gebrochen qdW,Schulterblatt zertrümmert qkL
brust|axt|Rippen gekerbt gk,Schulter angehackt gL|Brustkorb aufgehackt RkW,Rippen herausgebrochen RkHW,Schlüsselbein durchgehackt gkL
brust|saege|Brust zerkratzt r,Striemen quer über die Brust r,Haut abgezogen rh|Fleisch bis auf die Rippen rR,Brust in Fetzen rRW,Haut hängt in Streifen hrR
brust|brand|Brandmal auf der Brust b,Haut wirft Blasen b,Kleidung schmilzt ein b|Brust verkohlt bR,Rippen glühen durch bRW,Lunge verbrannt bWT
brust|flach|Brust geprellt q,Rippe angeknackst qk|Rippen gebrochen qkW,Brustbein gestaucht qWT
bauch|schnitt|Bauch geritzt g,Flanke offen g,Nabel zerschnitten g|Bauchdecke offen Dg,Darm quillt heraus DgP,Flanke klafft ghP,Quer aufgeschnitten DgJ
bauch|stich|Bauchstich l,In die Leiste lJ,Seitenstich l|Niere durchstochen lP,Leber getroffen lPT,Magen durchbohrt lWP,Hinten wieder heraus lP,Klinge steckt im Bauch slP
bauch|wucht|Magengrube getroffen qW,Leber geprellt qT|Milz geplatzt qWT,Becken gebrochen qkJ,Innere Blutung qWP
bauch|axt|Hüfte gekerbt gk,Flanke angehackt g|Beckenschaufel gespalten gkJ,Bauch aufgehackt DgP,Seite herausgehackt hgP
bauch|saege|Bauch zerkratzt r,Flanke zerfetzt r|Bauchdecke zerrissen DrP,Darm hängt am Haken DrP,In Fetzen rhP
bauch|brand|Bauch verbrannt b,Gürtel eingebrannt b|Bauch aufgeplatzt bD,Gedärm gekocht bDW
bauch|flach|Bauch geprellt q,Luft weggeblieben qT|Niere geprellt qWT,Hüfte gestaucht qJ
oarm|schnitt|Oberarm geritzt g,Bizeps angeschnitten gL,Schulter offen g|Muskel vom Knochen gelöst hgL,Bizeps durchtrennt gLP,Bis auf den Knochen gkL
oarm|stich|Oberarm durchstochen l,Schulter getroffen lL|Armarterie getroffen lPL,Spitze steckt im Knochen skL,Schultergelenk durchbohrt lkL
oarm|wucht|Schulter ausgekugelt qL,Oberarm geprellt q|Oberarm zersplittert kqL,Schulter zertrümmert qkL
oarm|axt|Schulter gekerbt gk,Oberarm angehackt g|Arm hängt am letzten Fleisch hgkL,Schulterkugel gespalten gkL
oarm|saege|Oberarm zerkratzt r,Muskel ausgefranst rL|Muskel herausgerissen rkL,Arm bis zum Knochen geschält rhkL
oarm|brand|Oberarm verbrannt b,Ärmel eingeschmolzen b|Muskel gekocht bL,Arm verkohlt bkL
oarm|flach|Oberarm geprellt q,Arm taub qL|Schulter ausgerenkt qL,Oberarm angebrochen qkL
uarm|schnitt|Unterarm geritzt g,Handgelenk offen gP,Sehne angeschnitten gL|Unterarm aufgeschlitzt ghP,Sehnen durchtrennt gL,Pulsader offen gP
uarm|stich|Unterarm durchstochen l,Zwischen Elle und Speiche l|Klinge hebelt die Knochen auseinander lkL,Ellenbogen durchbohrt lkL,Splitter im Arm sL
uarm|wucht|Elle angebrochen qk,Unterarm geprellt q|Offener Bruch kqP,Ellenbogen zertrümmert kqL
uarm|axt|Unterarm gekerbt gk,Elle angehackt gk|Unterarm fast durch hgkL,Ellenbogen gespalten gkL
uarm|saege|Unterarm zerkratzt r,Haut abgeschält rh|Unterarm gehäutet rhkL,Fleisch in Fäden rP
uarm|brand|Unterarm verbrannt b,Handschuh festgebrannt b|Arm bis zum Knochen verbrannt bkL,Sehnen verschmort bL
uarm|flach|Unterarm geprellt q,Musikantenknochen getroffen qL|Unterarm angebrochen qkL,Handgelenk gestaucht qL
hand|schnitt|Knöchel aufgeschnitten g,Finger verloren F,Handrücken offen g|Zwei Finger ab FP,Daumen abgetrennt FL,Handfläche gespalten ghL
hand|stich|Hand durchstochen l,Unter den Nagel l|Hand aufgespießt lkL,Handwurzel durchbohrt lkL
hand|wucht|Knöchel gebrochen q,Finger gequetscht qF|Hand zermalmt qkL,Finger zu Brei qFL
hand|axt|Fingerkuppe weg F,Handrücken gekerbt gk|Halbe Hand abgehackt FkP,Drei Finger ab FL
hand|saege|Knöchel aufgerieben r,Finger zerfetzt rF|Hand gehäutet rhL,Finger abgerissen FrP
hand|brand|Hand verbrannt b,Griff glüht in der Hand b|Finger zusammengeschmolzen bL,Hand verkohlt bkL
hand|flach|Finger geklemmt q,Knöchel geprellt q|Finger gebrochen qkL,Handgelenk ausgerenkt qL
osch|schnitt|Schenkel geritzt g,Hüfte offen g,Muskel angeschnitten g|Schenkel klafft ghP,Beinschlagader durch gPJ,Muskel bis zum Knochen gkJ
osch|stich|Schenkel durchstochen l,In die Leiste lJ|Beinschlagader getroffen lPJ,Spitze steckt im Oberschenkel skJ,Hüftgelenk durchbohrt lkJ
osch|wucht|Schenkel geprellt q,Hüfte gestaucht qJ|Oberschenkel zersplittert kqJ,Hüftkugel zertrümmert qkJ
osch|axt|Schenkel gekerbt gk,Fleisch aus dem Bein gehackt gh|Oberschenkel halb durch hgkJ,Knochen freigehackt gkJ
osch|saege|Schenkel zerkratzt r,Bein aufgerissen r|Schenkel gehäutet rhJ,Muskel in Fetzen rPJ
osch|brand|Schenkel verbrannt b,Hose brennt b|Bein verkohlt bkJ,Muskel gekocht bJ
osch|flach|Pferdekuss q,Schenkel geprellt q|Muskel gerissen qJ,Bein taub qJ
usch|schnitt|Wade geritzt g,Schienbein angeschnitten gk,Knöchel offen g|Achillessehne durch gJ,Wade abgeschält hgJ,Kniesehne durchtrennt gPJ
usch|stich|Wade durchstochen l,Fuß angestochen l|Knie durchbohrt lkJ,Fuß am Boden festgenagelt sJ,Schienbein durchstoßen lkJ
usch|wucht|Schienbein geprellt q,Knöchel gestaucht qJ|Kniescheibe zertrümmert qkJ,Offener Schienbeinbruch kPJ,Knie nach hinten gedrückt qkJ
usch|axt|Schienbein gekerbt gk,Zehen abgehackt F|Schienbein gespalten gkJ,Fuß halb abgehackt hgJ
usch|saege|Wade zerkratzt r,Schienbein geschält rk|Wade weggerissen rkJ,Sehnen ausgefranst rJ
usch|brand|Stiefel brennt b,Wade verbrannt b|Bein verkohlt bkJ,Fuß eingeschmolzen bJ
usch|flach|Gegen das Schienbein q,Knöchel geprellt q|Knöchel verdreht qJ,Schienbein angebrochen qkJ`;
const VERL={};let VERLN=0;for(const z of VERL_.split('\n')){const [o,a,l,s]=z.split('|'),q=t=>t.split(',').map(e=>{const m=/^(.*) ([a-zA-Z]+)$/.exec(e);VERLN++;return [m[1],m[2]]});(VERL[o]||(VERL[o]={}))[a]=[q(l),q(s)]}
// Tode: Stelle und Art
const TODW={kopf:{schnitt:['Gesicht abgetrennt','Schädel gespalten'],stich:['Durch das Auge ins Hirn','Durch den Schädel genagelt'],wucht:['Kopf zerschmettert','Schädel zu Brei geschlagen'],axt:['Schädel gespalten','Bis zum Kinn gespalten'],saege:['Kopf zerfetzt'],brand:['Kopf verkohlt'],flach:['Schädel eingeschlagen']},hals:{schnitt:['Kehle durchschnitten','Ausgeblutet am Hals'],stich:['Kehle durchbohrt','Am Hals aufgespießt'],wucht:['Genick gebrochen','Kehlkopf zerschlagen'],axt:['Nacken durchgehackt'],saege:['Kehle herausgerissen'],brand:['Erstickt an der Glut'],flach:['Genick gebrochen']},brust:{schnitt:['Brustkorb geöffnet','Von der Schulter bis zur Hüfte'],stich:['Herz durchstochen','Aufgespießt'],wucht:['Brustkorb eingedrückt','Rückgrat gebrochen'],axt:['Brust aufgehackt','Herz freigehackt'],saege:['In Stücke gerissen'],brand:['Innerlich verbrannt','Zu Kohle verbrannt'],flach:['Brustkorb eingedrückt']},bauch:{schnitt:['Ausgeweidet','Durch den Bauch'],stich:['Aufgespießt','Leber durchbohrt'],wucht:['Innerlich zerrissen','Rückgrat gebrochen'],axt:['Hüfte durchgehackt'],saege:['Ausgeweidet','Zerfetzt'],brand:['Bei lebendigem Leib gekocht'],flach:['Innere Blutung']}};
const vArt=(F,st,flach)=>{const e=eigF(F),a=artF(F);if(e==='heiss')return 'brand';if(flach)return 'flach';if(st)return 'stich';if(e==='saege'||F.wn_==='urumi'||F.wn_==='knute')return 'saege';if(a==='wucht'||F.wf.s<.5)return 'wucht';return a==='axt'?'axt':'schnitt'};
// ---- Was auf Haut und Ruestung zu sehen bleibt
function malW(Z,k,p,typ,g){const q=lokal(Z,k,p);if(!q)return;const s0=sd,z=Z.P[k].getContext('2d'),R=(c,x,y,w=1,h=1)=>{z.fillStyle=c;z.fillRect(q[0]+x|0,q[1]+y|0,w,h)};z.globalCompositeOperation='source-atop';
 if(typ==='l'){for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if(i*i+j*j<6)R(i*i+j*j<3?'#120206':'#6a0e16',i,j);R('#d84a3a',-1,-2,2);for(let j=2;j<9+g;j++)R(BF[rnd(3)|0],rnd()<.3?1:0,j)}
 else if(typ==='q'){for(let i=-6;i<7;i++)for(let j=-5;j<6;j++){const d=hyp(i/6,j/5);if(d<1&&((i+j)&1||d<.6))R(d<.45?'#2c1030':d<.75?'#4a1c48':'#6a4a3a',i,j)}}
 else if(typ==='b'){for(let i=-7;i<8;i++)for(let j=-6;j<7;j++){const d=hyp(i/7,j/6)+rnd(.3);if(d<1)R(d<.5?'#0c0808':d<.8?'#241410':rnd()<.4?'#e85a18':'#5a2010',i,j)}}
 else if(typ==='r'){for(let i=-2;i<3;i++)for(let j=-6-g;j<7+g;j++){const x=i*3+Math.round(j*.35);R('#2a0408',x,j);if((j+i)%3)R('#a81c22',x+1,j)}}
 else if(typ==='h'){for(let j=0;j<8+g;j++){R('#7c1018',-3,j,6);R('#c04038',-1,j,2)}for(let j=6+g;j<12+g;j++){R(Z.FC.ua1?Z.FC.ua1.haut:'#c89878',-3+(j&1),j,4);R('#5a0a10',1,j)}}
 else if(typ==='d'){for(let i=-6;i<7;i++)for(let j=-4;j<5;j++){const d=hyp(i/6,j/4);if(d<1)R(d<.5?'#14141a':d<.8?'#2c2e36':'#c8ccd4',i,j,1,1)}for(let i=-7;i<8;i+=2)R('#101014',i,(i*i%5)-2)}
 z.globalCompositeOperation='source-over';sd=s0*31+3|0}
const teileFl=(p,f,c,n,g=1)=>{for(let i=0;i<n;i++)A.PT.push({x:p[0],y:p[1],vx:f*rnd(-40,300),vy:rnd(-380,-60),l:1.6,s:(rnd()<.4?2:1)*U*g,c:wahl_(c),st:1})};
// Rauch und Glut an verbrannten Stellen, Blut aus dem Mund
const vdazu=(Z,o)=>{const L=Z.vd||(Z.vd=[]);if(L.length>9)L.shift();L.push(o)};
function verletze(F,Z,k,l,art,schwer,pt,d){const V=VERL[l]&&VERL[l][art];if(!V)return null;const L=V[schwer?1:0],alt=Z.vs||(Z.vs={});let o=wahl_(L);for(let i=0;i<4&&alt[o[0]];i++)o=wahl_(L);alt[o[0]]=1;const [name,C]=o,bk=l==='kopf'||l==='hals'?(Z.hz?'he':'ko'):BILDT[k],f=F.f,g=schwer?3:0,hat=c=>C.includes(c),kopf=l==='kopf';
 for(const c of 'lqbrhd')if(hat(c))malW(Z,bk,pt,c,g);if(hat('q')&&!hat('l'))ton('landung',.6,.8);
 if(hat('k')){vdazu(Z,{t:k,typ:'k',k:rnd(.35,.7),w:rnd(-.8,.8)});teileFl(pt,f,['#f4ead0','#d8c8a0'],3);krach()}
 if(hat('s'))vdazu(Z,{t:k,typ:'s',k:rnd(.3,.7),w:rnd(.4,1.1),c:F.FC&&F.FC.wa?F.FC.wa.klinge:'#b8bcc4'});
 if(hat('R'))vdazu(Z,{t:'brust',typ:'R',k:.5,h:hat('H')});
 if(hat('D')){Z.darm=1;ton('blut',.8,.7)}
 if(kopf||l==='hals'){const frei=!Z.hz;if(hat('A')){Z.blind=1;if(frei||Z.offen_)vdazu(Z,{t:'kopf',typ:'A',k:.5})}if(hat('K'))vdazu(Z,{t:'kopf',typ:'K',k:.12});if(hat('N')&&frei)vdazu(Z,{t:'kopf',typ:'N',k:.4});if(hat('S')&&frei)vdazu(Z,{t:'kopf',typ:'S',k:.95});if(hat('O')&&frei){teileFl(pt,f,['#c89070','#8a2020'],2,1.4);vdazu(Z,{t:'kopf',typ:'O',k:.45})}}
 if(hat('Z')){teileFl(pt,f,['#f8f4e4','#f0e8d0'],7,.8);ton('knopf',.6,1.7)}if(hat('F')){teileFl(pt,f,['#d8a080','#a81c22','#c88a68'],l==='usch'?3:4,1.5);vdazu(Z,{t:k,typ:'F',k:1})}
 if(hat('B')&&!Z.gen){Z.blutA=A.t+3.2}if(hat('B'))Z.ben=Math.max(Z.ben,.3);if(hat('T'))Z.ben=Math.max(Z.ben,schwer?.7:.4);if(hat('W')){Z.spuckt=A.t+4;Z.lunge=Math.min(Z.lunge,schwer?.6:.85)}if(hat('P')){Z.rate+=schwer?1.5:.6;if(Z.W.length)Z.W[Z.W.length-1].spritz=1}
 if(hat('J'))Z.knT=Math.max(Z.knT,schwer?.75:.4);if(hat('L'))Z.lahm=Math.max(Z.lahm||0,A.t+(schwer?3.2:1.6));if(hat('b'))vdazu(Z,{t:k,typ:'b',k:.5,z:A.t+6});
 if(Z.gen){if(/arm|hand/.test(l))A.vArm=(A.vArm||0)+1;if(/sch/.test(l))A.vBein=(A.vBein||0)+1}A.verl=(A.verl||0)+1;Z.vsn=(Z.vsn||0)+1;return name}
// Knochen unter dem Eisen: Gute Ruestung haelt lange. Der Stoss geht trotzdem hindurch
const KNG={uarm:.72,oarm:.92,hand:.55,usch:.84,osch:1.15,brust:1.15,bauch:1.3,kopf:1.1,hals:1.1};
function unterEisen(F,Z,k,l,s,pt){const T=Z.T[k];T.kn=(T.kn||0)+s;malW(Z,l==='kopf'||l==='hals'?'he':BILDT[k],pt,'d',0);if(T.kn<KNG[l])return 0;T.kn=0;T.ks=(T.ks||0)+1;A.unterE=(A.unterE||0)+1;const f=F.f;
 if(/arm|hand|sch/.test(l)){brich(Z,k,pt,f);return 1}krach();ton('schmerz',.7,rnd(.8,1));
 const m=(t,x=1)=>zettel(pt,t,x);if(l==='brust'){if(T.ks===1){m('Rippen gebrochen');Z.lunge=Math.min(Z.lunge,.6);Z.st=Math.max(0,Z.st-18)}else if(T.ks===2){m('Rippe in der Lunge');Z.lunge=.3;Z.rate+=2.4;Z.spuckt=A.t+9}else{tod(Z,F,'Brustkorb eingedrückt');rueckgrat(Z)}}
 else if(l==='bauch'){if(T.ks===1){m('Innere Blutung');Z.rate+=1.8;Z.spuckt=A.t+4}else{m('Becken gebrochen');Z.knT=Math.max(Z.knT,1.4);Z.rate+=1.2}}
 else if(l==='kopf'){if(T.ks===1){m('Gehirnerschütterung');Z.ben=Math.max(Z.ben,1.1)}else if(T.ks===2){m('Kiefer gebrochen');vdazu(Z,{t:'kopf',typ:'K',k:.12});teileFl(pt,f,['#f8f4e4'],6,.8);Z.ben=Math.max(Z.ben,.9)}else if(T.ks===3){m('Schädelbruch');Z.ben=Math.max(Z.ben,1.5);Z.knT=Math.max(Z.knT,.9);Z.rate+=1.4}else{tod(Z,F,'Schädel im Helm zerdrückt');blut(pt[0],pt[1],60,0,-120)}}
 else{tod(Z,F,'Genick gebrochen')}return 1}
function rueckgrat(Z){if(Z.C)Z.C=Z.C.filter(([a,b])=>!(a==='hip'&&b==='kopf'));krach()}
function platzt(Z,pt,f){if(Z.T.kopf.ab)return;const p=Z.welt(Z.N.kopf);if(Z.hz){helmAb(Z,p,f)}Z.T.kopf.ab=1;Z.kopflos=1;blut(p[0],p[1],150,f*200,-260);teileFl(p,f,['#f4ead0','#d8c8a0','#c05058','#8a2830','#e0a090'],22,1.3);linse(10);ton('urne',1,.6);ton('blut',1,.6);wackel(5);A.zeit=.2;A.zl=.6}
function verkohlt(Z){for(const k in Z.P){const c=Z.P[k];if(!c||!c.getContext||/^(wa|do|gw|rw)$/.test(k))continue;const n=kopie(c),z=n.getContext('2d');z.globalCompositeOperation='source-atop';z.fillStyle='rgba(10,6,8,.78)';z.fillRect(0,0,n.width,n.height);const s0=sd;for(let i=0;i<14;i++){z.fillStyle=wahl_(['#e85a18','#ffb040','#8a2408']);z.fillRect(rnd(n.width)|0,rnd(n.height)|0,rnd()<.5?2:1,1)}sd=s0;Z.P[k]=n}Z.kohle=A.t}
function zerfetzt(F,Z,n){const G=['uarm1','uarm2','usch1','oarm2'].filter(k=>!Z.T[k].ab);for(let i=0;i<2&&G.length;i++){const k=G.splice(rnd(G.length)|0,1)[0];trenne(F,Z,k,Z.welt(wo(Z,k,.5)),n)}const p=Z.welt(wo(Z,'brust',.5));blut(p[0],p[1],110,F.f*180,-200);teileFl(p,F.f,['#7c1018','#c05058','#a83028'],14,1.4);linse(9)}
let vStill=0,vText=null;const zettelV=zettel;zettel=(p,s,g)=>{if(vStill){vText=[p,s,g];return}zettelV(p,s,g)};
const NORM=/^(Oberarm|Unterarm|Handgelenk|Oberschenkel|Schienbein|Brust|Bauch|Hals|Kopf|Gesicht zerschnitten|Schädel offen|Tiefer Bauchschnitt|Lunge getroffen|Auge verloren|Halsschlagader|Sehnen durch|Unterarm offen|Muskel durch|Beinschlagader|Sehne durch|Knochen zertrümmert|Bauch aufgeschlitzt|Durchbohrt)$/;
const wundeW=wunde;wunde=function(F,Z,p,w,st,pt,n){const k=p.n,T=Z.T[k],g=RG(F),hau=g.sto>0;if(!T||!hau||Z.gott!==undefined||!F.wf||Z.tot)return wundeW(F,Z,p,w,st,pt,n);
 const l=/[12]$/.test(k)?k.slice(0,-1):k,r0=T.r,m=T.m||0,f0=T.f,ab0=T.ab,wu=F.wucht||1,br0=T.bruch,schw=cl((m-.55)/.7,0,1),K=r0>0&&!T.bruch?1+1.9*schw:1;T.r=r0*K;vStill=1;vText=null;F.flach_=0;let r;try{r=wundeW(F,Z,p,w,st,pt,n)}finally{vStill=0}if(T.r>0&&K>1)T.r/=K;const t=vText,d=f0-T.f,heil=r0>0&&T.r>0,art=vArt(F,st,F.flach_);
 if(!Z.tot&&heil&&m>=.75&&T.r<r0-.004&&!T.ab&&!T.bruch){const s=cl(w,.4,1.2)*(F.gen?1:wu)*({wucht:1.5,axt:1.12,flach:1.05,stich:.32,saege:.5,brand:.8,schnitt:.78}[art])*Math.sqrt(F.wf?F.wf.m:1)*cl(.55+.45*schw,.6,1);if(unterEisen(F,Z,k,l,s,pt))return r}
 if(!T.ab&&d>5&&!Z.tot){const sch=d>(l==='hand'?14:30)||T.f<T.v*.42,na=verletze(F,Z,k,l,art,sch,pt,d);if(t&&!NORM.test(t[1]))zettelV(...t);if(na)zettelV(pt,na,sch)}
 else if(t&&!(T.bruch&&!br0&&/gebrochen/.test(t[1])&&d<=0))zettelV(...t);
 if(Z.tot&&!ab0){const L=TODW[l]&&TODW[l][art],E=A.ende;if(E&&L&&!Z.halb&&!Z.spalt&&!Z.kopflos)E.wie=wahl_(L);if(!Z.halb&&!Z.kopflos&&!Z.spalt&&!T.ab){if(l==='kopf'&&art==='wucht'&&rnd()<.75){platzt(Z,pt,F.f);E.wie='Kopf zerschmettert'}else if(E&&/Rückgrat|eingedrückt/.test(E.wie))rueckgrat(Z);else if(E&&/Aufgespießt/.test(E.wie))vdazu(Z,{t:l,typ:'s',k:.5,w:1.57,c:F.FC&&F.FC.wa?F.FC.wa.klinge:'#b8bcc4',lang:1})}
  if(art==='brand')verkohlt(Z);if(art==='saege'&&!Z.halb&&rnd()<.7){zerfetzt(F,Z,n);E.wie=wahl_(['In Stücke gerissen','Zerfetzt'])}if(E&&/Ausgeweidet/.test(E.wie))Z.darm=2;STATV(F,Z)}
 return r};
const STATV=()=>{};
const teilePx=(x,y,w,h,c)=>{S.fillStyle=c;S.fillRect(fr(x),fr(y),w*U,h*U)};
// Gezeichnet im Koerper, vor dem Schulterstueck
function verlBild(F,N){const L=F.vd;if(A&&F.spuckt>A.t&&!F.tot&&Math.random()<.12){const m=F.welt([lerp(N.hals[0],N.kopf[0],.45)+22,lerp(N.hals[1],N.kopf[1],.42)]);blut(m[0],m[1],3,F.f*60,-10)}if(F.darm&&!F.T.bauch.ab){const h=N.hip,a=Math.sin(vt*3)*3-F.vx*F.f*.04,n=F.darm>1?17:10;for(let j=0;j<3;j++)for(let i=0;i<n;i++){const u=i/n,x=h[0]+14+j*7+Math.sin(i*.9+j*2)*6+a*u*2,y=h[1]-20+i*(6+j);teilePx(x-U,y,4,3,'#4a0a14');teilePx(x,y,2,2,(i+j)%3?'#c0606a':'#e08a88')}}if(!L)return;const ko=(k=.5)=>[lerp(N.hals[0],N.kopf[0],k),lerp(N.hals[1],N.kopf[1],k)],kw=Math.atan2(N.kopf[0]-N.hals[0],N.hals[1]-N.kopf[1]);
 for(const o of L){if(/kopf|hals/.test(o.t)&&F.T.kopf.ab)continue;const T=F.T[o.t];if(T&&T.ab)continue;
  if(o.t==='kopf'&&o.typ!=='s'&&o.typ!=='k'&&o.typ!=='b'){const c=ko(.5);S.save();S.translate(c[0],c[1]);S.rotate(kw);const q=(x,y,w,h,c)=>teilePx(x,y,w,h,c),a=Math.sin(vt*5+F.puls)*3+F.vx*F.f*-.02;
   if(o.typ==='A'){q(18,-8,3,3,'#1a0206');for(let i=0;i<5;i++)q(21+a*i*.2,-2+i*U,1,1,i%2?'#a81c22':'#d86050');q(18+a,-2+5*U,3,3,'#f0ece0');q(21+a,1+5*U,1,1,'#203a5a');q(18+a,-2+7*U,2,1,'#c05048')}
   else if(o.typ==='K'){q(6,12,6,3,'#2a0408');q(10,10,1,1,'#f4ead0');q(16,10,1,1,'#f4ead0');S.save();S.translate(4,24);S.rotate(.55+a*.03);q(0,0,6,2,F.FC.ko?F.FC.ko.haut:'#c89878');q(2,-3,1,1,'#f4ead0');q(9,-3,1,1,'#f4ead0');q(0,2*U,5,1,'#7c1018');S.restore();q(9,20,2,3,'#b83848')}
   else if(o.typ==='N'){q(24,-1,3,3,'#7c1018');q(25,2,1,1,'#1a0206');q(29,2,1,1,'#1a0206')}
   else if(o.typ==='S'){for(let i=0;i<9;i++)q(-22+i*4.6,-38+Math.abs(i-4)*2.6,2,2,i%3?'#a81c22':'#d86a58');q(-20,-28,3,4,'#7c1018');q(-26+a,-20,2,5,'#5a3020')}
   else if(o.typ==='O'){q(-8,-2,3,4,'#7c1018');q(-6,0,1,2,'#2a0408')}
   S.restore();continue}
  const p=wo(F,o.t,o.k),s=o.t.slice(-1),G=/[12]$/.test(o.t)?N[(o.t[1]==='s'?'B':'A')+s]:[N.hip,N.hals],w=Math.atan2(G[1][0]-G[0][0],-(G[1][1]-G[0][1]));S.save();S.translate(p[0],p[1]);
  if(o.typ==='k'){S.rotate(o.w);teilePx(-3*U,-2*U,6,4,'#5a0a10');teilePx(-2*U,-3*U,4,2,'#a81c22');teilePx(-U,-7*U,2,6,'#f4ead0');teilePx(0,-9*U,1,3,'#fffbe8');teilePx(-U,-3*U,1,2,'#c8b890')}
  else if(o.typ==='s'){S.rotate(o.w);const n=o.lang?26:11;teilePx(-U,-n*U,2,n+(o.lang?18:2),'#16181e');teilePx(-U*.4,-n*U,1,n+(o.lang?17:1),o.c);teilePx(-3*U,-U,6,3,'#7c1018');if(o.lang)teilePx(-4*U,-n*U,8,2,'#5a3a20')}
  else if(o.typ==='R'){S.rotate(Math.atan2(N.hals[0]-N.hip[0],N.hip[1]-N.hals[1]));teilePx(-4*U,-6*U,11,11,'#2a0408');teilePx(-3*U,-5*U,9,9,'#6a0e16');if(o.h){const z=Math.sin(F.puls*1.2)>0&&!F.tot?1:0;teilePx(-U,-2*U,4+z,4+z,'#c82430');teilePx(0,-2*U,2,1,'#f07060')}for(let i=0;i<4;i++){teilePx(-4*U,(-5+i*3)*U,10-(i%2),1,'#f0e4c8');teilePx(-4*U,(-4+i*3)*U,9,1,'#a88c68')}}
  else if(o.typ==='F'){teilePx(-2*U,0,1,1,'#a81c22');teilePx(U,U,1,1,'#f0e4c8');teilePx(0,-U,1,1,'#7c1018')}
  else if(o.typ==='b'&&A&&o.z>A.t&&Math.random()<.35){const q=F.welt(p);A.PT.push({x:q[0]+Math.random()*16-8,y:q[1],vx:Math.random()*30-15,vy:-70-Math.random()*60,l:.35,s:U,c:Math.random()<.4?'#ff8a30':'#4a4448'})}
  S.restore()}}
const kraftV=(()=>{let o=Kaempfer.prototype,d;while(!(d=Object.getOwnPropertyDescriptor(o,'kraft')))o=Object.getPrototypeOf(o);return d.get})();Object.defineProperty(Kaempfer.prototype,'kraft',{configurable:true,get(){return kraftV.call(this)*(this.lahm>A.t?.74:1)}});
const puppeV=puppe_;puppe_=function(F,dt){puppeV(F,dt);if(F.kohle!==undefined&&F.tot<4&&rnd()<dt*26){const k=wahl_(['hip','hals','k1','sh']),p=F.welt([F.V[k].x,F.V[k].y]);A.PT.push({x:p[0]+rnd(-20,20),y:p[1]-6,vx:rnd(-12,12),vy:-90-rnd(80),l:.5,s:U,c:wahl_(['#ff8a30','#5a5054','#3a3438','#ffc060'])})}if(F.kopflos&&F.tot<.1)F.puls=0};
const hudW=hud;hud=function(){const P=A.F[0],z=(P.blutA||0)-A.t;if(z>0&&!A.film){X.globalAlpha=Math.min(.62,z*.4);for(let i=0;i<9;i++){const x=(i*263+90)%2272,h=260+((i*97)%5)*110;X.fillStyle=i%2?'#7c1018':'#5a0a10';X.fillRect(x-70,0,140,h*.4);X.fillRect(x-38,0,76,h*.75);X.fillRect(x-12,0,24,h)}X.globalAlpha=1}hudW()};
// ================================================================ Zierde: Was man sich nur im Kampf verdient. Kopfschmuck, Masken, Schultern, Gefolge, Siegesszenen. Alles aus Bildpunkten, nichts leuchtet nur so herum
const GRAD=[['Gewöhnlich','#c8c4bc'],['Selten','#6ab0ff'],['Episch','#c078ff'],['Legendär','#ffb030'],['Verflucht','#ff4a40']];
const ZPL={kr:'Über dem Kopf',mk:'Masken',sp:'Schulterstücke',ge:'Gefolge',si:'Siegesszene'};
// Platz:Kennung|Name|Grad|Bedingung|Text
const ZIER={};`kr:dornen|Dornenkranz|0|sieg 3|Er drückt bei jedem Schritt ein wenig tiefer
kr:halo|Heiligenschein|1|ohne 3|Alt, golden und etwas zu groß
kr:kerzen|Kerzenkranz|1|kap 12|Sieben Kerzen, keine darf ausgehen
kr:nest|Krähennest|0|verbl 5|Es wohnt schon jemand darin
kr:ring|Staubring|1|kreuz 20|Kleine Steine, die nicht mehr nach Hause finden
kr:bruch|Zerbrochener Heiligenschein|2|bruch 25|Die Scherben kreisen weiter, als wäre nichts gewesen
kr:mond|Blutmond|2|nacht 40|Er geht hinter dir auf und nicht mehr unter
kr:schwert|Kranz aus Schwertern|2|stich 30|Elf Klingen. Die zwölfte trägst du
kr:zunge|Flammenzungen|2|liga 3|Sie sprechen, aber nicht mit dir
kr:strick|Der Strick nach oben|2|serie 7|Niemand hat das andere Ende gesehen
kr:haende|Geweih aus Händen|3|arm 30|Sie greifen nach allem, was fliegt
kr:umkrone|Umgekehrte Krone|3|boss 40|Die Zacken zeigen nach innen
kr:schwebe|Invertierte Krone|3|gott 4|Sie steht auf dem Kopf der Luft und tropft nach oben
kr:augen|Augenkranz|4|ebene 14|Einer blinzelt immer
mk:naht|Zugenähter Mund|0|sieg 8|Der Faden ist alt
mk:traene|Schwarze Tränen|0|verl 60|Sie hören nicht auf
mk:porz|Weinendes Porzellan|1|kopf 10|Ein Riss, durch den niemand schaut
mk:motte|Mottenmaske|1|serie 5|Die Augen auf den Flügeln sind echt
mk:mond|Mondgesicht|1|kap 25|Freundlich, solange du hinsiehst
mk:schaedel|Goldener Schädel|2|enth 12|Er gehörte dem Letzten, der ihn trug
mk:leer|Leeres Gesicht|2|tag 5|Da ist nichts, und es geht tief hinein
mk:drei|Drei Gesichter|3|feld 6|Lachen, Weinen, und eines, das dich kennt
mk:engel|Der gequälte Engel|3|gott 2|Gold, das im Schreien erstarrt ist
mk:maul|Das zweite Maul|4|ebene 12|Es geht von Ohr zu Ohr und weiter
sp:dorn|Dornenranken|0|sieg 15|Sie wachsen nur, wenn du blutest
sp:kerze|Totenkerzen|0|kap 6|Für jeden eine
sp:spiegel|Spiegelscherben|1|ohne 8|In jeder steht jemand anderes
sp:raben|Zwei Raben|1|feld 2|Der eine erinnert sich, der andere nicht
sp:klinge|Klingenfächer|1|halb 6|Die Schwerter derer, die es versucht haben
sp:kopf|Weinende Köpfe|2|enth 20|Sie erzählen sich von dir
sp:fluegel|Abgerissene Flügel|2|gott 1|Die Stümpfe zucken noch
sp:hand|Hände, die nicht loslassen|3|arm 50|Sie halten dich fest oder fest zusammen
sp:dom|Kathedrale auf den Schultern|3|feld 10|Die Glocken läuten, wenn du gehst
sp:kind|Das Gesicht im Panzer|4|ebene 16|Es drückt von innen
ge:motten|Mottenschwarm|0|sieg 25|Sie fressen das Licht um dich herum
ge:kette|Der eigene Grabstein|1|verlor 5|Dein Name steht schon darauf
ge:regen|Blutregen nach oben|1|verbl 20|Er fällt dorthin zurück, woher er kam
ge:papier|Lose Seiten|1|stile 14|Du bist nicht zu Ende geschrieben
ge:fische|Tote Fische|2|stich 60|Sie glauben, hier wäre Wasser
ge:ratten|Rattenschwarm|2|tier 20|Auch ohne Kerze laufen sie dir nach
ge:boden|Hände aus dem Boden|2|bein 30|Überall, wo du stehst, war schon ein Grab
ge:trauer|Dein Trauerzug|2|serie 10|Sie sind früh dran
ge:ruecken|Der auf deinem Rücken|3|boss 60|Er ist leicht. Er flüstert
ge:schatten|Fremder Schatten|3|halb 20|Er macht nicht, was du machst
ge:beine|Acht Beine|3|bruch 80|Sie warten, bis deine zwei müde sind
ge:puppe|Der Puppenspieler|3|gott 6|Du wusstest es immer
ge:auge|Das Auge am Himmel|4|ebene 18|Es sieht nicht dich an. Es sieht durch dich
ge:herz|Die Schnur|4|gott 8|Am anderen Ende schlägt etwas
si:kraehen|Krähenmahl|0|sieg 10|Sie haben gewartet
si:grab|Schnelles Begräbnis|0|kap 8|Der Stein war schon gemeißelt
si:ratten|Aufgeräumt|1|tier 8|Nach einer Minute ist nichts mehr da
si:stein|Denkmal|1|ohne 5|Für einen Augenblick wirst du dein eigenes Standbild
si:masken|Das Publikum|2|liga 5|Sie klatschen ohne Hände
si:tuer|Die Tür|2|tag 8|Jemand holt ihn ab
si:anbetung|Die Anbetung|3|feld 8|Sie kommen aus dem Boden und verneigen sich
si:engel|Der Engel ohne Kopf|3|gott 3|Er kniet, weil er dich nicht sehen muss
si:hand|Die Hand von oben|4|gott 7|Sie nimmt sich, was du übrig lässt
si:krone|Krone aus seinem Blut|4|ebene 20|Es erinnert sich an seine Form`.split('\n').forEach(z=>{const [k,n,g,b,t]=z.split('|'),[s,id]=k.split(':'),[bk,bn]=b.split(' ');ZIER[k]={k,s,id,n,g:+g,bk,bn:+bn,t}});
const BEDT={sieg:n=>`${n} Kämpfe gewinnen`,ohne:n=>`${n} Kämpfe ohne Wunde gewinnen`,kap:n=>`${n} Kapitel schaffen`,verbl:n=>`${n} Gegner verbluten lassen`,kreuz:n=>`${n}-mal ein Klingenkreuz gewinnen`,bruch:n=>`${n} Knochen brechen`,nacht:n=>`${n} Gegner besiegen`,stich:n=>`${n} Gegner durchbohren`,liga:n=>`${n} Ligakämpfe gewinnen`,serie:n=>`${n} Siege in Folge`,arm:n=>`${n} Arme oder Hände verletzen`,boss:n=>`${n} Anführer besiegen`,gott:n=>`${n} ${n>1?'Götter':'Gott'} besiegen`,ebene:n=>`Ebene ${n} der Higher Planes schaffen`,verl:n=>`${n} Verletzungen zufügen`,kopf:n=>`${n} Gegner am Kopf töten`,enth:n=>`${n} Köpfe abschlagen`,tag:n=>`${n} Tagesturniere gewinnen`,feld:n=>`${n} Feldzüge schaffen`,halb:n=>`${n} Gegner zerteilen`,verlor:n=>`${n} Kämpfe verlieren`,stile:n=>`${n} Kampfstile kennen`,tier:n=>`${n} Tiermenschen besiegen`,bein:n=>`${n} Beine verletzen`};
const ZIL=Object.values(ZIER),zs_=()=>STAND.zs||(STAND.zs={}),ziHab=k=>!!(STAND.zi&&STAND.zi[k]);
const zStand=b=>{const s=zs_();return b==='sieg'||b==='nacht'?STAND.siege||0:b==='kap'?gesamt():b==='feld'?fertigF():b==='gott'?Object.values(STAND.gott||{}).filter(Boolean).length:b==='stile'?STAND.schulen.length:b==='ebene'?(HOST.plane?HOST.plane():0):s[b]||0};
function ziGib(k){if(ziHab(k))return 0;(STAND.zi||(STAND.zi={}))[k]=1;(STAND.zn||(STAND.zn={}))[k]=1;return 1}
function ziPruef(){const N=[];for(const z of ZIL)if(!ziHab(z.k)&&zStand(z.bk)>=z.bn&&ziGib(z.k))N.push(z);return N}
const zZahl=(k,n=1)=>{const s=zs_();s[k]=(s[k]||0)+n};
// ---- Zeichnen: P(x,y,w,h,Farbe) in ganzen Bildpunkten um einen Mittelpunkt
const zP=(x,y,w,h,c)=>{S.fillStyle=c;S.fillRect(Math.round(x)*U,Math.round(y)*U,w*U,h*U)};
const KART={};function karte_(n,Z,F){if(KART[n])return KART[n];const L=Z.split('\n'),c=document.createElement('canvas');c.width=Math.max(...L.map(z=>z.length));c.height=L.length;const x=c.getContext('2d');L.forEach((z,j)=>[...z].forEach((q,i)=>{if(F[q]){x.fillStyle=F[q];x.fillRect(i,j,1,1)}}));return KART[n]=c}
const kLeg=(c,x,y,f=1)=>{S.save();S.scale(f,1);S.drawImage(c,Math.round(x)*U,Math.round(y)*U,c.width*U,c.height*U);S.restore()};
const imKopf=(F,N,fn)=>{if(F.T&&F.T.kopf.ab)return;const c=[lerp(N.hals[0],N.kopf[0],.6),lerp(N.hals[1],N.kopf[1],.6)],w=Math.atan2(N.kopf[0]-N.hals[0],N.hals[1]-N.kopf[1]);S.save();S.translate(c[0],c[1]);S.rotate(w);S.scale(F.gr,F.gr);fn();S.restore()};
// Ring aus Punkten, hinten (v=0) oder vorn (v=1)
const ringZ=(rx,ry,n,v,fn)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,s=Math.sin(a);if((s>=0)!==!!v)continue;fn(Math.cos(a)*rx,s*ry,i,a)}};
const flammchen=(x,y,h,t,i=0)=>{for(let j=0;j<h;j++){const u=j/h,b=Math.max(1,Math.round((1-u)*(h>6?4:2.6))),d=Math.round(Math.sin(t*9+j*.8+i)*u*1.6);zP(x-b/2+d,y-j,b,1,u<.3?'#ffe890':u<.6?'#ffb040':'#e85a18')}};
const augeZ=(x,y,r,b,zu=0)=>{if(zu){zP(x-r,y,2*r+1,1,'#5a2028');return}for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(1-(j/(r+.6))**2)*r*1.5);zP(x-w,y+j,2*w+1,1,Math.abs(j)===r?'#c8a898':'#f0ece0')}const q=Math.max(1,r-1);zP(x+b-q/2,y-q/2,q+1,q+1,'#a81c22');zP(x+b,y,1,1,'#100408')};
const HD={X:'#1a1014',a:'#c8a890',b:'#9a7864',c:'#684a40',d:'#e8d0bc',n:'#3a2024'};
const haendchen=()=>karte_('hand',`.X..X..X...
XaXXaXXaX..
XaXXaXXaXX.
XaXXaXXaXaX
XaaXaaXaXaX
.XaaaaaaaaX
XXaadaaaabX
XaXaaaaabX.
XaaaaaabbX.
.Xaaaabbc..
..XaabbX...
..XaabcX...
..XaabcX...
..XabbcX...`,HD);
const KRZ={
 dornen:(F,v)=>ringZ(9.5,2.6,30,v,(x,y,i)=>{zP(x,y-8+(i%3-1)*.6,2,1,i%2?'#4a3018':'#6a4a24');if(i%4===0)zP(x+(x>0?1:-1),y-10,1,2,'#8a6a3a');if(i%7===0&&v)zP(x,y-6,1,2+(i%3),'#a81c22')}),
 halo:(F,v)=>ringZ(11,3,44,v,(x,y,i)=>{const b=2*Math.sin(vt*1.8);zP(x,y-19+b*.4,2,2,v?'#b07a1c':'#7a500c');zP(x,y-19+b*.4,2,1,i%9<2?'#fff4c0':'#f0c850')}),
 kerzen:(F,v)=>{ringZ(10.5,2.8,40,v,(x,y)=>zP(x,y-11,2,1,'#4a4048'));ringZ(10.5,2.8,7,v,(x,y,i)=>{const h=4+(i*3)%4;zP(x,y-11-h,2,h,'#e8dcc0');zP(x,y-11-h,1,h,'#fff8e4');zP(x+(i%2),y-11-h+2,1,3,'#c8b890');flammchen(x+1,y-12-h,4,vt,i*2)})},
 nest:(F,v)=>{if(!v){zP(-9,-14,18,3,'#2e2014');return}for(let i=0;i<26;i++){const x=-10+(i*7)%20,y=-15+(i*5)%6;zP(x,y,3+(i%3),1,['#4a3420','#6a4c2c','#2e2014'][i%3])}for(let i=0;i<8;i++)zP(-11+i*3,-16-(i*5)%4,1,3,'#5a4024');const k=Math.sin(vt*2.2)>.2?1:0;zP(-3,-22-k,6,6,'#15121c');zP(1,-25-k,4,4,'#15121c');zP(5,-24-k,2,1,'#c89830');zP(3,-24-k,1,1,'#ff4030');zP(-6,-20-k,4,2,'#241f30')},
 ring:(F,v)=>ringZ(17,4,54,v,(x,y,i)=>{const a=(i*37%11);if(a<4)return;zP(x+Math.sin(vt+i)*.6,y-3+a*.25,a>8?2:1,a>8?2:1,['#8a7a68','#b8a890','#5a4c44'][i%3])}),
 bruch:(F,v)=>{for(let i=0;i<9;i++){const a=i*.698+vt*.7,s=Math.sin(a);if((s>=0)!==!!v)continue;const x=Math.cos(a)*(12+(i%3)*1.6),y=s*3.4-17+((i*5)%4)-1+Math.sin(vt*2+i)*1.2;S.save();S.translate(x*U,y*U);S.rotate(a*2+i);zP(-3,-1,6,3,'#5a3408');zP(-3,-1,5,2,'#e8b840');zP(-2,-1,2,1,'#fff4c0');S.restore()}},
 mond:(F,v)=>{if(v)return;const r=23;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));zP(-w-3,j-5,2*w,1,'#7c1018');zP(-w-1,j-5,2*w-6,1,'#a81c22')}for(const [x,y,a] of[[-14,-12,4],[2,-20,3],[8,-6,5],[-8,6,4],[-18,-2,3]]){for(let j=-a;j<=a;j++){const w=Math.round(Math.sqrt(a*a-j*j));zP(x-w,y+j,2*w,1,'#8a141c')}}},
 schwert:(F,v)=>{if(v)return;for(let i=0;i<11;i++){const a=-Math.PI*.5+(i-5)*.33;S.save();S.translate(-U,-5*U);S.rotate(a+Math.PI/2+.02*Math.sin(vt*2+i));const l=16+(i%2)*4;zP(-1,-13-l,2,l,'#2a2c34');zP(-1,-13-l,1,l-1,i%3?'#b8c0cc':'#8a94a4');zP(0,-14-l,1,2,'#e8f0f8');zP(-3,-13,6,1,'#b08830');zP(-1,-12,2,4,'#5a3020');S.restore()}},
 zunge:(F,v)=>{for(let i=0;i<5;i++)if((i%2)===(v?1:0))flammchen(-9+i*4.4,-11-(2-Math.abs(i-2))*2,11+Math.round(3*Math.sin(vt*7+i*2)),vt,i*1.7)},
 strick:(F,v)=>{if(!v){for(let j=0;j<74;j++){const x=-7+Math.sin(vt*1.1+j*.03)*j*.05;zP(x,2-j,2,1,(j+1)%4<2?'#a88858':'#7a5c34')}return}for(let i=0;i<13;i++)zP(-8+i*1.2,12+Math.sin(i/12*3.14)*3,2,2,i%2?'#a88858':'#7a5c34');zP(-9,6,4,7,'#8a6a40');for(let i=0;i<3;i++)zP(-9,7+i*2,4,1,'#5a4024')},
 haende:(F,v)=>{if(v)return;const h=haendchen();for(const f of[-1,1])for(let i=0;i<4;i++){S.save();S.translate((f*5-1)*U,-9*U);S.rotate(f*(.35+i*.36)+.07*Math.sin(vt*2.4+i*1.7+f));const l=6+i%2*5;zP(-2,-l-4,4,l+4,'#1a1014');zP(-1,-l-4,2,l+4,'#9a7864');S.drawImage(h,-5.5*U,(-l-15)*U,11*U,14*U);S.restore()}},
 umkrone:(F,v)=>{if(!v){zP(-9,-15,18,2,'#5a3a08');return}for(let i=0;i<19;i++){const x=-9+i,z=i%5===2?7:i%5===1||i%5===3?4:1;zP(x,-16,1,4,i<2||i>16?'#8a5c10':'#d8a828');zP(x,-12,1,z,i%5===2?'#f0c850':'#b88418')}zP(-9,-17,19,1,'#fff0a0');for(let i=0;i<4;i++){const x=-7+i*5;zP(x,-14,2,2,['#a81c22','#2a4a9a'][i%2]);const l=3+((vt*2+i*1.7)%4|0);zP(x,-5,1,l,'#a81c22')}},
 schwebe:(F,v)=>{const b=Math.sin(vt*1.4)*1.4;if(!v){zP(-8,-22+b,17,2,'#060408');return}for(let i=0;i<17;i++){const z=i%4===0?7:i%4===2?3:1;zP(-8+i,-30+b+(i%4===0?0:4),1,z+(i%4===0?2:0),'#0a0610')}zP(-8,-24+b,17,4,'#0a0610');zP(-8,-24+b,17,1,'#e8f0ff');zP(-8,-21+b,17,1,'#b8c8e8');for(let i=0;i<5;i++)zP(-8+i*4,-31+b,1,2,'#e8f0ff');for(let i=0;i<6;i++){const u=(vt*.7+i*.17)%1;zP(-6+i*2.6,-32+b-u*16,1,3,u<.6?'#0a0610':'#5a6a90')}},
 augen:(F,v)=>{ringZ(14,3.6,9,v,()=>0);for(let i=0;i<9;i++){const a=i*.698+vt*.35,s=Math.sin(a);if((s>=0)!==!!v)continue;augeZ(Math.cos(a)*15,s*4-15,s>0?3:2,Math.cos(a)>0?-1:1,Math.sin(vt*1.3+i*2.1)>.93)}ringZ(15,4,60,v,(x,y,i)=>{if(i%4)zP(x,y-15,1,1,'#8a2028')})}};
const MG={o:'#2a1404',d:'#6a3c0c',m:'#b07a1c',g:'#e0b038',l:'#fff0a0',k:'#120606',r:'#a81c22'},MPZ={o:'#2a2430',d:'#8a8494',m:'#b8b4c0',g:'#e8e6ec',l:'#ffffff',k:'#0c0810',r:'#2a4a8a',b:'#d86a78'};
const MKZ={
 engel:F=>{for(let i=0;i<4;i++){S.save();S.translate(-7*U,(-4+i*2)*U);S.rotate(-1.1+i*.32);zP(-11+i,-1,11-i,3,'#6a3c0c');zP(-10+i,-1,10-i,1,'#e0b038');zP(-10+i,0,3,1,'#fff0a0');S.restore()}kLeg(karte_('engel',`...ooooooo.....
..oggllggmoo...
.oggllggggmdo..
.ogglggggggmo..
oggggdggdgggo..
oggddggggddgdo.
ogdgkkggkkgddo.
oggkkkgggkkkgo.
ogmrkkgggkkrgo.
ogmrgggllggrmo.
omgrgglllggrmo.
omgrgkkkkkgrdo.
.omgkkkkkkkgdo.
.omgkrkkkrkkdo.
.omgkkrkrkkkdo.
..omkkkkkkkgdo.
..omgkkkkkgdo..
...omgkkkgdo...
....oommmdo....
......ooo......`,MG),-6,-10)},
 porz:F=>kLeg(karte_('porz',`...ooooooo...
..ogllgggmo..
.ogllggggkmo.
.ogggggggkgmo
ogggggggkgggo
oggddggggddgo
oggkkkggkkkgo
ogggrggggrggo
oggbrgggmrbgo
oggbrgggmrbgo
.ogrggggmgrmo
.oggggbbgggmo
.oggggbbggmo.
..ogggggggmo.
...ogggggmo..
....ommmmo...
.....oooo....`,MPZ),-4,-9),
 naht:F=>{for(let i=0;i<7;i++){zP(2+i*1.5,5+(i%2),1,3,'#1a0a0c');zP(1+i*1.5,6,2,1,'#5a1418')}zP(11,8,1,6,'#1a0a0c')},
 traene:F=>{for(const [x,h] of[[4,15],[9,12]]){const l=h+Math.sin(vt*1.5+x)*2;zP(x-1,-2,3,2,'#060408');zP(x,0,2,l*.5,'#060408');zP(x,l*.5,1,l*.5,'#0c0a12');const u=(vt*.9+x*.13)%1;zP(x,l*.6+u*14,1,2,'#060408')}},
 motte:F=>{kLeg(karte_('motte',`..k.......k..
...k.....k...
....k...k....
.ddd.kkk.ddd.
dmggdkmkdggmd
mgllgdmdgllgm
mglkkgmgkklgm
mglkkgmgkklgm
dmgggmmmgggmd
.dmmmdmdmmmd.
..ddd.m.ddd..
.....dmd.....
......k......`,{k:'#1c1410',d:'#5a4430',m:'#8a6c48',g:'#c8a878',l:'#ecd8b0'}),-3,-8)},
 mond:F=>kLeg(karte_('mondg',`....ooooo....
..oogllggoo..
.ogllgggggmo.
.oglggggggmo.
oglggggggggmo
ogkkgggggkkmo
ogmkkgggkkmmo
ogggggggggggo
oggggglmggggo
oggggglmgggmo
okggggggggkmo
.okkggggkkmo.
.omkkkkkkmmo.
..ommmmmmmo..
...oommoo....
.....oo......`,{o:'#3a3448',l:'#fffbe8',g:'#e0d8c0',m:'#a89c88',k:'#2a2030'}),-4,-9),
 schaedel:F=>kLeg(karte_('schaed',`...ooooooo...
..oglllggmo..
.ogllgggggmo.
.oglggggggmdo
oglgggggggmdo
ogggggggggmdo
ogkkkggkkkmdo
okkkkkgkkkkdo
okkrkkgkkrkdo
ogkkkgkgkkmdo
.oggggkggmdo.
.omgggkggmdo.
..ogkgkgkdo..
..ogkgkgkdo..
..ommmmmmdo..
...oooooo....`,MG),-4,-9),
 leer:F=>{for(let j=-9;j<11;j++){const w=Math.round(Math.sqrt(1-((j-1)/11)**2)*8);if(w>0){zP(4-w,j,2*w,1,'#1c1620');if(w>2)zP(5-w,j,2*w-2,1,'#020104')}}for(let i=0;i<5;i++){const u=(vt*.25+i*.2)%1,r=(1-u)*6;ringZ(r,r*1.2,14,0,(x,y,q)=>{if(q%3===0)zP(4+x,1+y,1,1,'#241c34')});ringZ(r,r*1.2,14,1,(x,y,q)=>{if(q%3===0)zP(4+x,1+y,1,1,'#241c34')})}},
 drei:F=>{const g=[['#e0b038','#fff0a0','#6a3c0c'],['#e8e6ec','#ffffff','#6a6478'],['#5a1c24','#a83038','#1a0408']],n=(vt*.16|0),u=vt*.16-n,z=u>.86?(u-.86)/.14:0;for(let q=0;q<3;q++){const i=(q+n)%3,a=(q-1)*2.09-z*2.09,c=Math.cos(a+1.0),x=4+Math.sin(a+1.05)*6;if(c<-.2&&q)continue;const [m,l,d]=g[i],w=Math.max(2,Math.round(6*Math.abs(c)));for(let j=-9;j<10;j++){const b=Math.max(1,Math.round(w*Math.sqrt(Math.max(0,1-(j/10.5)**2))));zP(x-b,j,2*b+1,1,d);if(b>1){zP(x-b+1,j,2*b-1,1,m);zP(x-b+1,j,Math.max(1,b-1),1,l)}}zP(x-w*.6,-3,2,2,'#0c0406');zP(x+w*.3,-3,2,2,'#0c0406');for(let k=-3;k<4;k++)zP(x+k*w/6,5+(i===0?-Math.abs(k)*.6+1:i===1?Math.abs(k)*.6-1:0),1,i===2?3:1,'#0c0406')}},
 maul:F=>{const o=2.5+2*Math.abs(Math.sin(vt*1.9));for(let i=0;i<21;i++){const x=-9+i,y=5-Math.sin(i/20*3.14)*-3+(i>13?-(i-13)*.7:0)-(i<6?(6-i)*.6:0),h=Math.round(o*Math.sin(i/20*3.14)+1);zP(x,y-1,1,h+2,'#5a0a10');zP(x,y,1,h,'#140206');if(i%2){zP(x,y,1,1+(h>2?1:0),'#f4ead0');zP(x,y+h-1,1,1,'#e0d0a8')}}zP(3,7,5,2,'#b83848')}};
const imSch=(F,N,s,fn)=>{const A=s?N.A2:N.A1;if(!A)return;S.save();S.translate(A[0][0]+(s?4:-4)*F.gr,A[0][1]-4);S.scale(F.gr,F.gr);fn();S.restore()};
const SPZ={
 dorn:(F,s)=>{for(let i=0;i<5;i++){const a=-2.6+i*.5+.05*Math.sin(vt*2+i);let x=0,y=2;for(let j=0;j<8+i%3*2;j++){const w=a+Math.sin(j*.7+i)*.4;x+=Math.cos(w)*1.5;y+=Math.sin(w)*1.5;zP(x,y,2,2,'#1c1410');zP(x,y,1,1,j%2?'#5a4a28':'#6a2a24');if(j%3===2)zP(x+1,y-2,1,2,'#c8b888')}}},
 kerze:(F,s)=>{zP(-7,-1,14,3,'#e0d4b4');for(let i=0;i<4;i++){const h=5+(i*5)%6,x=-6+i*3.4;zP(x,-h,3,h,'#d8ccb0');zP(x,-h,1,h,'#fff8e4');zP(x+1,1,1,3+i%2*2,'#e8dcc0');flammchen(x+1.5,-h-1,5,vt,i*3+(s?1:0))}},
 spiegel:(F,s)=>{for(let i=0;i<7;i++){const a=-2.9+i*.46;S.save();S.translate(Math.cos(a)*3*U,(Math.sin(a)*3+1)*U);S.rotate(a+1.57);const l=7+(i*3)%5;zP(-2,-l,4,l,'#20242c');zP(-1,-l+1,3,l-2,'#8aa0b8');zP(-1,-l+1,1,l-3,'#e8f4ff');if((vt*1.5+i*.7)%4<.5)zP(0,-l+2+((vt*12+i)%5|0),2,1,'#ffffff');S.restore()}},
 raben:(F,s)=>{const k=karte_('rabe',`....XXX....
...XabaX...
...XarbXyy.
...XabaXy..
..XabbaX...
.XabbbaX...
XabcbbaX...
XabccbX....
.XabcX.....
XXaXX......
XX.y.y.....`,{X:'#08060c',a:'#1c1828',b:'#2c2640',c:'#443c60',r:'#ff4030',y:'#a88030'}),b=Math.sin(vt*2.6+s*2)>.6?1:0;kLeg(k,s?-3:-7,-11-b)},
 klinge:(F,s)=>{if(s)return;for(let i=0;i<6;i++){S.save();S.translate(-3*U,2*U);S.rotate(-1.5+i*.34);const l=20+(i*7)%9;zP(-1,-l,3,l,'#1c1e26');zP(-1,-l,1,l,'#8a94a4');zP(0,-l+1,1,l-1,'#c8d0dc');zP(-3,-8,7,1,'#8a6a28');zP(0,-7,1,5,'#4a2c1c');if(i%2)zP(0,-l+4,1,6,'#7c1018');S.restore()}},
 kopf:(F,s)=>{const k=karte_('wkopf',`...XXXXX...
..XnnnnnX..
.XnaaaaanX.
.XaadaaabX.
XaXXaaXXabX
XaakaaakabX
XaatadaatbX
XaataaaatbX
.XaXXXXatX.
.XaXrrXabX.
.XatXXabbX.
..XabbbcX..
...XXXXX...`,{...HD,k:'#1a0a10',t:'#6a90b8',r:'#5a0a10'});S.save();S.rotate((s?.18:-.22)+.05*Math.sin(vt*1.7+s));kLeg(k,-6,-11);const u=(vt*.6+s*.4)%1;zP(-1,2+u*12,1,2,'#6a90b8');S.restore()},
 fluegel:(F,s)=>{if(s)return;const z=.12*Math.max(0,Math.sin(vt*3.1))*(Math.sin(vt*.9)>0?1:0);for(const q of[0,1]){S.save();S.translate((-7-q*2)*U,4*U);S.scale(1.7,1.7);S.rotate(.55-q*.5-z);zP(-13,-4,13,5,'#6a5a58');zP(-12,-4,12,2,'#e8e0d4');for(let i=0;i<6;i++){zP(-14+i*2,-1+i%2,2,8-i+(i*3)%4,i%2?'#d8d0c4':'#f4f0e8');zP(-14+i*2,5-i+(i*3)%4,2,2,'#8a7c78')}zP(-15,-4,3,4,'#7c1018');zP(-16,-3,2,2,'#f4ead0');S.restore()}},
 hand:(F,s)=>{const h=haendchen();for(const [x,y,w] of(s?[[3,0,2.5]]:[[-6,1,2.2],[1,-3,3.0],[4,5,3.7]])){S.save();S.translate(x*U,y*U);S.rotate(w+.06*Math.sin(vt*3+x));S.drawImage(h,-5.5*U,-7*U,11*U,14*U);S.restore()}},
 dom:(F,s)=>{const k=karte_('dom',`........l........
........X........
.......XaX.......
.......XaX.......
...l...XabX...l..
...X..XabbX...X..
..XaX.XaybX..XaX.
..XaX.XaybX..XaX.
.XabX.XabbX.XabX.
.XaybXXayybXXaybX
.XaybXayyyybXaybX
XabbbXabyybbXabbX
XaybyXayrrybXybyX
XaybyXayrrybXybyX
XabbbbabyybbbabbX
XaybyaybbybyaybyX
XbbbbbbXXXbbbbbbX
XXXXXXXXXXXXXXXXX`,{X:'#100c18',a:'#6a6478',b:'#48425a',y:'#ffb840',r:'#e84a30',l:'#c8b060'});kLeg(k,s?-6:-11,-17)},
 kind:(F,s)=>{if(s)return;const o=.5+.5*Math.sin(vt*1.3);S.save();S.translate(4*U,12*U);for(let j=-7;j<9;j++){const w=Math.round(Math.sqrt(1-(j/9)**2)*6);zP(-w,j,2*w,1,'#3a3440');zP(-w+1,j,Math.max(1,2*w-3),1,'#8a8490')}zP(-4,-3,3,3,'#0c080e');zP(1,-3,3,3,'#0c080e');zP(-2,3,4,2+o*3,'#0c080e');zP(-5,-8+o,3,2,'#a8a2b0');zP(2,-9+o,3,2,'#a8a2b0');S.restore()}};
// ---- Grosse Hand, Finger nach unten. q Oeffnung 0 bis 1
function riesenHand(x,y,g,f,q,t=0,H=['#1a1014','#6a5048','#a08070','#d0b4a0','#f0dcc8']){S.save();S.translate(x,y);S.scale(g*f,g);const R=(a,b,w,h,c)=>zP(a,b,w,h,c);R(-7,-44,16,30,'#0c0810');R(-6,-44,13,28,'#241c2c');R(-6,-44,4,28,'#342a40');R(-8,-17,18,4,'#c8b8a0');R(-8,-14,18,1,'#6a5a48');R(-10,-13,21,14,H[0]);R(-9,-13,19,13,H[2]);R(-9,-13,8,12,H[3]);R(-7,-12,3,9,H[4]);R(5,-12,5,12,H[1]);for(let i=0;i<4;i++){const s=(i-1.5)*(.12+.2*q)+.05*Math.sin(t*2+i),l=9+[2,4,4,1][i];S.save();S.translate((-7+i*5)*U,0);S.rotate(-s);R(-2,-1,5,l,H[0]);R(-1,-1,3,l-1,H[2]);R(-1,-1,1,l-1,H[4]);R(-1,l-3,3,1,H[1]);S.translate(0,(l-1)*U);S.rotate(s*1.6+.22*(1-q)*(i-1.5));R(-2,0,5,l-1,H[0]);R(-1,0,3,l-2,H[2]);R(-1,0,1,l-3,H[3]);R(-1,l-5,3,5,'#3a2a2c');R(-1,l-5,1,3,'#8a7068');S.restore()}S.save();S.translate(-10*U,-7*U);S.rotate(.7+.5*q);R(-2,0,5,13,H[0]);R(-1,0,3,12,H[2]);R(-1,0,1,11,H[3]);R(-1,10,3,3,'#3a2a2c');S.restore();S.restore()}
const faden=(a,b,c='#d8d0e0')=>{const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/U);S.fillStyle=c;for(let i=0;i<n;i+=1){const u=i/n;S.fillRect(fr(lerp(a[0],b[0],u)+Math.sin(u*3.14)*3),fr(lerp(a[1],b[1],u)),U*.7,U)}};
const steinK=()=>karte_('stein',`....XXXXXXXX....
..XXllllaaabXX..
.XllaaaaaaaaabX.
.XlaaaXaaaaaabX.
XlaaaaXaaaaaaabX
XlaaXXXXXaaaaabX
XlaaaaXaaaaaaabX
XlaaaaXaaaaaaabX
XlaaaaXaaaaaaabX
XlaaaaaaaaaaabbX
XlaXXaXXXaXXaabX
XlaaaaaaaaaaaabX
XlaXXXaXXaXXXabX
XlaaaaaaaaaaaabX
XlaaaXXXaXXaaabX
XaaaaaaaaaaaabbX
XgaagaaaaaggabbX
XggggagggagggggX`,{X:'#16141a',l:'#b0acb0',a:'#7a767e',b:'#524e58',g:'#3c5030'});
const zSt=F=>{if(!F.zst||Math.abs(F.zst.x-F.x)>160)F.zst={x:F.x,L:[]};F.zst.x=F.x;return F.zst};
// Gefolge: v 0 hinter der Figur, 1 davor. Gezeichnet im Koerper der Figur (x nach vorn)
const GEZ={
 motten(F,N,v){for(let i=0;i<14;i++){const a=vt*(1.1+i%4*.3)+i*1.9,s=Math.sin(a*1.3+i);if((s>0)!==!!v)continue;const x=Math.cos(a)*(40+i%5*14)+8*Math.sin(vt*5+i),y=-130+Math.sin(a*.8+i*2)*95,w=Math.sin(vt*22+i)>0?2:1;S.save();S.translate(x,y);zP(-w,0,w,2,'#a89070');zP(1,0,w,2,'#c8b090');zP(0,-1,1,4,'#3a2c20');S.restore()}},
 kette(F,N,v){const s=zSt(F),wx=F.x;if(s.g===undefined)s.g=wx-F.f*150;const d=wx-s.g;if(Math.abs(d)>150)s.g=wx-Math.sign(d)*150;const lx=(s.g-wx)*F.f;if(v)return;const e=[lx,-26],a=N.B2[2];const n=16;for(let i=0;i<=n;i++){const u=i/n,x=lerp(a[0],e[0],u),y=Math.min(-3,lerp(a[1]-8,-22,u)+Math.sin(u*3.14)*18);S.fillStyle='#14121a';S.fillRect(fr(x)-U,fr(y)-U,4*U,3*U);S.fillStyle=i%2?'#6a6470':'#8a8490';S.fillRect(fr(x),fr(y),i%2?2*U:U,U)}S.save();S.translate(lx,-1);S.rotate(-.16);const c=steinK();S.drawImage(c,-16*U,-24*U,16*U*1.35,18*U*1.35);S.restore()},
 regen(F,N,v){for(let i=0;i<34;i++){if((i%2)!==v)continue;const u=(vt*(.5+i%5*.09)+i*.173)%1,x=-75+(i*47)%150,y=-u*320;zP(x/U,y/U,1,2+(i%3),i%3?'#a81c22':'#7c1018')}if(!v){const r=9+Math.sin(vt*3);for(let j=-r;j<=r;j++){const w=Math.sqrt(r*r-j*j)+Math.sin(vt*5+j)*.8;zP(-w,-108+j,2*w,1,j<-3?'#c82c34':'#7c1018')}}},
 papier(F,N,v){for(let i=0;i<22;i++){if((i%2)!==v)continue;const u=(vt*.32+i*.137)%1,a=i*2.4+u*3,r=20+u*110,x=Math.cos(a)*r,y=-130+Math.sin(a*1.3)*70-u*60;S.save();S.translate(x,y);S.rotate(a*2);const w=Math.abs(Math.sin(vt*4+i))*5+1;zP(-w/2,-3,w,7,'#e8dcc0');zP(-w/2,-3,w,1,'#fffbe8');for(let j=0;j<3;j++)zP(-w/2+1,-1+j*2,Math.max(1,w-2),1,'#5a4a44');S.restore()}},
 fische(F,N,v){const k=karte_('fisch',`.....XXXX......
X..XXabbaXX....
bX.XaabbaawXX..
bbXaabcbaawkaX.
.bbaabcbaaaaaaX
bbXaabcbaaXXXX.
bX.XaabbaaaX...
X..XXabbaXX....
.....XXXX......`,{X:'#101820',a:'#8a9aa8',b:'#5a6a7c',c:'#a83038',w:'#f0f0e8',k:'#a81c22'});for(let i=0;i<8;i++){const a=vt*(.55+i%3*.12)+i*.785,s=Math.sin(a);if((s>0)!==!!v)continue;const x=Math.cos(a)*(78+i%3*16),y=-60-i*24+Math.sin(vt*1.4+i)*10,g=.8+.35*(i%3)/2;S.save();S.translate(x,y);S.scale((s>0?-1:1)*g,g*(i%4===3?-1:1));S.drawImage(k,-7*U,-4*U,15*U,9*U);S.restore()}},
 boden(F,N,v){const h=haendchen();for(let i=-4;i<5;i++){if((((i%2)+2)%2)!==v)continue;const g=46,wx=(Math.round(F.x/g)+i)*g,lx=(wx-F.x)*F.f,n=Math.round(F.x/g)+i,z=cl(1.15-Math.abs(lx)/150,0,1)*(.75+.25*Math.sin(vt*3+n*2)),a=.35*Math.sin(vt*2.2+n*1.3)-lx*.004;if(z<.1)continue;S.save();S.beginPath();S.rect(lx-60,-150,120,150+3*v*U);S.clip();S.translate(lx,(3*v+12-27*z)*U);S.rotate(a);S.drawImage(h,-5.5*U*(n%2?1:-1),0,11*U*(n%2?1:-1),14*U);zP(-3,14,6,16,'#1a1014');zP(-2,14,4,16,'#9a7864');zP(-2,14,1,16,'#c8a890');S.restore();zP(lx/U-5,-1+3*v,10,2,'#2a201c')}},
 trauer(F,N,v){if(v)return;const s=zSt(F);if(!s.H)s.H=[];s.H.push([F.x,F.f]);if(s.H.length>260)s.H.shift();for(let i=4;i>=0;i--){const q=s.H[Math.max(0,s.H.length-1-i*34-26)]||[F.x,F.f],lx=(q[0]-F.x)*F.f-70-i*34,b=Math.abs(Math.sin(vt*3+i))*2;S.save();S.translate(lx,-b);for(let j=0;j<24;j++){const w=2+j*.28;zP(-w,-24+j,2*w,1,'#0c0a10');zP(-w+1,-24+j,w,1,i%2?'#241f2c':'#1c1824')}zP(-1,-22,4,4,'#040306');if(i%2){zP(5,-15,1,5,'#e8dcc0');flammchen(5.5,-16,3,vt,i)}else{zP(4,-12,3,2,'#8a7464')}S.restore()}},
 ruecken(F,N,v){const x=N.hals[0],y=N.hals[1],a=Math.sin(vt*1.6)*2;S.save();S.translate(x-10,y);S.scale(1.25,1.25);if(!v){for(let i=0;i<10;i++){zP(-15-i*.3,2+i*3,9,3,'#1a1418');zP(-14-i*.3,2+i*3,7,3,i%2?'#b8a8a0':'#8a7a74');zP(-14-i*.3,3+i*3,2,1,'#5a4a48')}for(const q of[0,1]){zP(-14-q*3,30,3,12,'#1a1418');zP(-13-q*3,30,1,12,'#a89890')}}else{zP(-14,-7+a*.3,11,11,'#1a1418');zP(-13,-6+a*.3,9,9,'#c8bab0');zP(-13,-6+a*.3,4,8,'#e4dad0');zP(-9,-3+a*.3,2,3,'#0c0608');zP(-6,-3+a*.3,2,3,'#0c0608');zP(-9,2+a*.3,5,1+(Math.sin(vt*7)>0?1:0),'#3a0a10');for(let i=0;i<13;i++){const u=i/12;zP(-10+u*16,6+Math.sin(u*3.14)*6,3,3,'#1a1418');zP(-10+u*16,6+Math.sin(u*3.14)*6,2,1,'#c8bab0')}for(let i=0;i<4;i++)zP(6+i%2,4+i*2,5,1,'#e4dad0');for(let i=0;i<5;i++)zP(-14+i,-9+a*.3-(i%2),1,4,'#2a2024')}S.restore()},
 schatten(F,N,v){if(v)return;const a=Math.sin(vt*.9)*.05,h=1+.05*Math.sin(vt*1.3);S.save();S.translate(-34,0);S.scale(1,h);S.rotate(a);S.fillStyle='#050308';S.globalAlpha=.86;S.beginPath();const P=[[-46,0],[-40,-90],[-70,-170],[-52,-250],[-34,-300],[-60,-370],[-26,-330],[-8,-318],[10,-332],[40,-376],[22,-300],[34,-250],[60,-180],[36,-90],[44,0]];P.forEach(([x,y],i)=>{const q=[fr(x+Math.sin(vt*1.7+i)*5),fr(y+Math.cos(vt*1.2+i*2)*4)];i?S.lineTo(...q):S.moveTo(...q)});S.fill();const arm=(x,w)=>{S.save();S.translate(x,-240);S.rotate(w);S.fillRect(-7,0,14,120);for(let i=0;i<4;i++){S.fillRect(-10+i*6,116,3,34)}S.restore()};arm(-50,.5+.35*Math.sin(vt*.8));arm(36,-.9-.3*Math.sin(vt*1.1));S.globalAlpha=1;const z=Math.sin(vt*.7)>-.5?1:0;if(z){S.fillStyle='#f0e8e0';S.fillRect(fr(-20),fr(-296),5*U,2*U);S.fillRect(fr(6),fr(-296),5*U,2*U);S.fillStyle='#a81c22';S.fillRect(fr(-14),fr(-296),U*1.5,2*U);S.fillRect(fr(12),fr(-296),U*1.5,2*U)}S.restore()},
 beine(F,N,v){const s=zSt(F);if(!s.B)s.B=[...Array(8)].map((_,i)=>F.x+F.f*((i-3.5)*46-20));const o=[N.hals[0]-16,N.hals[1]+30];for(let i=0;i<8;i++){const vo=i%2;const zi=F.x+F.f*((i-3.5)*46-20);if(Math.abs(s.B[i]-zi)>52&&!s['z'+i]){s['z'+i]=1e-3;s['a'+i]=s.B[i];s['e'+i]=zi+F.f*20}if(s['z'+i]){s['z'+i]+=.05;const u=Math.min(1,s['z'+i]);s.B[i]=lerp(s['a'+i],s['e'+i],u);if(u>=1)s['z'+i]=0}if(vo!==v)continue;const fx=(s.B[i]-F.x)*F.f,fy=-Math.sin((s['z'+i]||0)*3.14)*30,k=[lerp(o[0],fx,.62),-215-(i%4)*16-10*Math.sin(vt*1.2+i)];const seg=(a,b,w0,w1)=>{const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/U);for(let j=0;j<=n;j++){const u=j/n,w=lerp(w0,w1,u);S.fillStyle='#0c0810';S.fillRect(fr(lerp(a[0],b[0],u))-w*U/2-U/2,fr(lerp(a[1],b[1],u)),(w+1)*U,U)}for(let j=0;j<=n;j+=1){const u=j/n;S.fillStyle=j%7<2?'#8a5c48':'#4a2c30';S.fillRect(fr(lerp(a[0],b[0],u))-U/2,fr(lerp(a[1],b[1],u)),U*Math.max(1,lerp(w0,w1,u)-1.5),U)}};seg(o,k,4,3);seg(k,[fx,fy],3.4,1)}},
 puppe(F,N,v){if(!v)return;const o=-424,s=Math.sin(vt*.9)*10,x1=lerp(N.A1[2][0],N.A2[2][0],.4)*.7-34+s,x2=N.kopf[0]*.5+48-s,y1=o+Math.sin(vt*1.3)*8,y2=o+6+Math.cos(vt*1.1)*8;const Z=[[x1-14,y1+62,N.A2[2]],[x1+6,y1+70,N.B2[1]],[x1+24,y1+62,N.A1[2]],[x2-10,y2+64,N.kopf[1]<N.hals[1]?[N.kopf[0],N.kopf[1]-8]:N.kopf],[x2+12,y2+66,N.B1[1]]];for(const [x,y,z] of Z)faden([x,y],z);for(const [x,y,z] of Z){S.fillStyle='#7c1018';S.fillRect(fr(z[0])-U,fr(z[1])-U,3*U,2*U)}riesenHand(x1,y1,1.05,1,.45+.2*Math.sin(vt*1.7),vt);riesenHand(x2,y2,1.05,-1,.45+.2*Math.cos(vt*1.5),vt+2)},
 auge(F,N,v){if(v)return;const O=A&&A.F?A.F.find(q=>q!==F):null,b=O?cl((O.x-F.x)*F.f/60,-6,6):3,zu=(vt*.23)%1>.95?.12:.86+.14*Math.sin(vt*.8),Y=-372/U;for(let j=-15;j<=15;j++){const w=Math.round(34*(1-Math.pow(Math.abs(j)/(15*zu+.5),1.7)));if(Math.abs(j)>15*zu||w<1)continue;zP(-w-1,Y+j,2*w+2,1,'#2a0a10');zP(-w,Y+j,2*w,1,Math.abs(j)>11?'#c8a8a0':'#ece4d8')}for(let i=0;i<14;i++){const a=i*.45;for(let j=0;j<7;j++){const x=Math.cos(a)*(30-j*2),y=Math.sin(a)*(12-j)*zu;zP(x+Math.sin(j+i),Y+y,1,1,'#c04850')}}const r=11*Math.min(1,zu*1.3);for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));zP(b-w,Y+j,2*w,1,'#5a0c14');zP(b-w+1,Y+j,Math.max(0,2*w-3),1,Math.abs(j)%3?'#a83020':'#d86a28')}for(let j=-r*.8;j<=r*.8;j++){const w=Math.max(1,3-Math.abs(j)*.3);zP(b-w,Y+j,2*w,1,'#080206')}zP(b-6,Y-6,3,2,'#fff8f0');for(let i=0;i<15;i++){const x=-33+i*4.7,y=(1-Math.pow(Math.abs(x)/36,2))*15*zu;zP(x,Y-y-4,1,4,'#2a0a10')}},
 herz(F,N,v){if(v)return;const p=Math.pow(Math.max(0,Math.sin(vt*3.4)),4),x=-60+Math.sin(vt*.6)*10,y=-390;let a=[N.hip[0]-10,N.hip[1]-40];const n=60;for(let i=0;i<=n;i++){const u=i/n,X_=lerp(a[0],x,u)+Math.sin(u*9+vt*1.5)*12*Math.sin(u*3.14),Y_=lerp(a[1],y+34,u);S.fillStyle='#3a0a14';S.fillRect(fr(X_)-1.5*U,fr(Y_),4*U,2.4*U);S.fillStyle=(i+Math.floor(vt*10))%9<2?'#e05060':'#a83444';S.fillRect(fr(X_)-.5*U,fr(Y_),2*U,2*U)}S.save();S.translate(x,y);S.scale(1+.12*p,1+.12*p);for(let j=-16;j<17;j++){const u=(j+16)/32,w=Math.round(u<.35?13*Math.sqrt(u/.35)*.95+1:13*Math.sqrt(1-Math.pow((u-.35)/.68,1.7)));zP(-w-1,j,2*w+2,1,'#2a040a');zP(-w,j,2*w,1,'#7c1220');zP(-w,j,Math.round(w*.9),1,'#b02434')}zP(-7,-9,3,6,'#e06070');for(const [q,w,l] of[[-6,-.4,11],[1,.1,13],[7,.5,9]]){S.save();S.translate(q*U,-14*U);S.rotate(w);zP(-2,-l,5,l,'#2a040a');zP(-1,-l,3,l,'#a83444');zP(-1,-l,1,l,'#d86a70');S.restore()}for(let i=0;i<9;i++)zP(-9+i*2,-2+Math.sin(i)*4,2,1,'#4a0814');S.restore()}};
// ---- Siegesszenen, gezeichnet in der Welt. t Sekunden seit dem Tod, W Sieger, Z der Besiegte, v 0 hinten, 1 vorn
const kutte=(x,b,t,i,g=1)=>{S.save();S.translate(x,G+3);S.beginPath();S.rect(-90,-220,180,220);S.clip();const auf=cl(t*1.1-i*.13,0,1),neig=.5+.5*Math.sin(t*2-i*.35);S.translate(0,(1-auf)*150);S.scale(b*g,g);S.rotate(.12+.75*neig*auf);for(let j=0;j<44;j++){const w=5+j*.33;zP(-w,-44+j,2*w,1,'#08060c');zP(-w+1,-44+j,2*w-3,1,j%9<2?'#1c1622':'#2a2232');zP(-w+1,-44+j,3,1,'#3a3044')}zP(-7,-54,14,13,'#08060c');zP(-6,-53,11,11,'#2a2232');zP(0,-51,6,8,'#020104');zP(3,-49,1,1,'#ff9040');zP(6,-32,9,3,'#8a7060');zP(13,-35,3,4,'#c8a890');S.restore()};
const SIZ={
 anbetung(t,W,Z,v){for(let i=0;i<8;i++)if((i%2)===v)kutte(W.x+(i<4?-1:1)*(90+(i%4)*46),i<4?1:-1,t,i%4,v?1.1:.92)},
 hand(t,W,Z,v){if(!Z.V)return;const u=cl((t-.3)/.9,0,1),h=cl((t-1.5)/1.3,0,1),x=Z.x+Z.V.hip.x*Z.f,y=lerp(-460,-75,u*u*(3-2*u))-h*h*470;if(v)riesenHand(x,G+y,2.3,1,t<1.3?1-.3*u:Math.max(0,.7-(t-1.3)*4),t,['#0c080c','#4a3c40','#7a6a6c','#a89a98','#cfc4be']);if(t>1.5){for(const k in Z.V){const p=Z.V[k];if(k==='hip'||k==='hals'){p.y=y+92+(k==='hals'?18:0);p.px=p.x;p.py=p.y+1}}}},
 kraehen(t,W,Z,v){if(!Z.V)return;for(let i=0;i<9;i++){if((i%2)!==v)continue;const u=cl(t*.9-i*.14,0,1),K=['hip','hals','k1','kopf','sh','h1','f1','k2','h2'][i],p=Z.V[K]||Z.V.hip,zx=Z.x+p.x*Z.f+(i*13%17)-8,zy=Math.min(G-4,G+p.y-16),x=lerp(zx+(i%2?-1:1)*(420+i*40),zx,1-(1-u)**2),y=lerp(-40,zy,1-(1-u)**2),l=u<1;S.save();S.translate(x,y);S.scale(i%2?1.45:-1.45,1.45);if(l){const w=Math.sin(vt*18+i)>0;zP(-4,-4,9,4,'#0c0a12');zP(5,-5,3,2,'#0c0a12');zP(8,-4,2,1,'#a88030');zP(-3,w?-10:0,5,6,'#1c1828')}else{const h=Math.sin(vt*6+i*2)>.3?3:0;zP(-4,-6,8,6,'#0c0a12');zP(-7,-4,4,2,'#1c1828');zP(2,-10+h,4,4,'#0c0a12');zP(6,-8+h,3,1,'#a88030');zP(4,-9+h,1,1,'#ff4030');zP(-1,0,1,2,'#a88030')}S.restore();if(!l&&rnd()<.03)A.PT.push({x,y,vx:rnd(-60,60),vy:-120,l:.6,s:U,c:'#a81c22'})}},
 grab(t,W,Z,v){if(!v||!Z.V)return;const x=Z.x+Z.V.hip.x*Z.f,u=gl(t/1.2);S.save();S.translate(x,G+8);for(let j=0;j<26*u;j++){const w=Math.sqrt(1-(j/26)**2)*44;zP(-w,-j,2*w,1,'#1c140e');zP(-w+1,-j,2*w-3,1,(j*7)%5<2?'#4a3826':'#3a2a1c')}for(let i=0;i<20*u;i++)zP(-38+(i*31)%76,-2-(i*13)%Math.max(1,18*u),2,1,'#6a5238');const h=gl((t-.9)/.6);if(h>0){S.beginPath();S.rect(-200,-260,400,260-20*U);S.clip();const c=steinK();if(c)S.drawImage(c,-14*U,(-20-26*h)*U,28*U,31*U)}S.restore()},
 ratten(t,W,Z,v){if(!Z.V)return;const M=A.zr||(A.zr={}),x=Z.x+Z.V.hip.x*Z.f;if(!v){schwarmSchritt(M,x+80,1,M.R?1/60:.016,1.5,110,0,.8);if(!M.w){M.w=1;for(const r of M.R)r.x-=500}schwarmBild(M,S,0,G+2,U,1.5,0);if(t>1.6&&!Z.weg_){Z.weg_=1;for(const k in Z.P)if(Z.P[k]&&!/^(wa|do)$/.test(k)){const c=kopie(Z.P[k]),q=c.getContext('2d');q.globalCompositeOperation='source-atop';q.fillStyle='rgba(232,222,196,.92)';q.fillRect(0,0,c.width,c.height);q.fillStyle='#3a2c24';for(let j=2;j<c.height;j+=5){q.fillRect(0,j,c.width,1);q.fillRect((j*7)%9,j+1,4,2)};Z.P[k]=c}}}else schwarmBild(M,S,0,G+6,U,1.5,1)},
 stein(t,W,Z,v){if(v||t<.4)return;if(!W.st_){W.st_=1;for(const k in W.P){const c=W.P[k];if(!c||!c.getContext)continue;const n=kopie(c),x=n.getContext('2d'),D=x.getImageData(0,0,n.width,n.height),d=D.data;for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=Math.round((d[i]*.3+d[i+1]*.5+d[i+2]*.2)/26)*26*.62+44;d[i]=l;d[i+1]=l*.98;d[i+2]=l*1.04}x.putImageData(D,0,0);W.P[k]=n}ton('urne',1,.5);wackel(2)}const u=gl((t-.4)/.8);S.save();S.translate(W.x,G+6);for(let j=0;j<13*u;j++)zP(-34+(j>9?3:0),-j,68-(j>9?6:0),1,j%5===4?'#3a3840':j>9?'#a09ca4':'#7a767e');S.restore()},
 masken(t,W,Z,v){if(v)return;for(let i=0;i<11;i++){const u=gl(t*1.2-i*.09),x=A.cam+90+i*96,y=lerp(-60,96+(i%2)*46+6*Math.sin(vt*3+i),u);S.save();S.translate(x,y);S.scale(2,2);const c=['#e8e6ec','#e0b038','#8a2028'][i%3],d=['#8a8494','#6a3c0c','#2a0408'][i%3];for(let j=-9;j<10;j++){const w=Math.round(7*Math.sqrt(1-(j/10)**2));zP(-w-1,j,2*w+3,1,'#0c0810');zP(-w,j,2*w+1,1,c);zP(w-1,j,2,1,d)}zP(-4,-3,3,2,'#0c0810');zP(2,-3,3,2,'#0c0810');const o=Math.max(0,Math.sin(vt*9+i*1.3))*3;for(let k=-4;k<5;k++)zP(k,4+(i%2?-1:1)*(2-Math.abs(k)*.5),1,1+o,'#0c0810');S.restore()}},
 tuer(t,W,Z,v){if(!Z.V)return;const x=Z.x+Z.V.hip.x*Z.f+40,u=gl(t*1.3),o=gl((t-.9)/.7);if(!v){S.save();S.translate(x,G);const h=88*u;zP(-24,-h,48,h,'#1c1210');zP(-21,-h+3,42,h-3,'#000000');if(o>0){for(let i=0;i<13;i++){const X_=-17+(i*17)%34,Y_=-h+10+(i*23)%64;if((vt*1.3+i)%3>.3)augeZ(X_,Y_,2,Math.sin(vt+i)>0?1:-1)}}const w=42*(1-o*.86);zP(-21,-h+3,w,h-3,'#4a2c1c');for(let i=0;i<4;i++)zP(-21+i*w/4,-h+3,1,h-3,'#2a160e');zP(-21+w-5*Math.max(.3,1-o),-h/2,2,3,'#c89830');S.restore()}else if(t>1.5){const z=gl((t-1.5)/1.2),hh=haendchen();for(let i=0;i<4;i++){const k=['hip','hals','k1','sh'][i],p=Z.V[k],a=[x,G-60-i*26],e=[Z.x+p.x*Z.f,G+p.y],q=Math.min(1,z*2);const b=[lerp(a[0],e[0],q),lerp(a[1],e[1],q)];const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/U);for(let j=0;j<n;j++){S.fillStyle='#08060a';S.fillRect(fr(lerp(a[0],b[0],j/n))-U,fr(lerp(a[1],b[1],j/n))-U,4*U,3*U)}S.save();S.translate(...b);S.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])+1.57);S.drawImage(hh,-5.5*U,-10*U,11*U,14*U);S.restore();if(z>.5){p.x+=(x-Z.x)*Z.f>p.x?1.3:-1.3;p.px=p.x}}}},
 engel(t,W,Z,v){if(v)return;const x=W.x+W.f*-120,u=gl(t/1.3),k=gl((t-1.3)/.7);S.save();S.translate(x,G-lerp(420,0,u));S.scale(W.f*1.5,1.5);S.rotate(.38*k);for(const f of[-1,1])for(let i=0;i<9;i++){S.save();S.translate(-4*U,-58*U);S.rotate(f*(.7+i*.17)+.12*Math.sin(vt*3)*(1-k)-.2);const l=34-i*2;zP(-3,0,6,l,'#8a8490');zP(-2,0,4,l-1,i%2?'#e4dfd8':'#fbf8f0');zP(-2,l-3,4,2,'#b8b0ac');S.restore()}for(let j=0;j<62;j++){const w=6+j*.2+Math.sin(j*.5+vt)*.4;zP(-w,-62+j+(k*6),2*w,1,'#5a5464');zP(-w+1,-62+j+k*6,2*w-3,1,j%8<2?'#c8c2cc':'#ece8ec')}zP(-4,-70+k*6,8,8,'#c8a898');zP(-4,-71+k*6,8,2,'#7c1018');zP(-1,-73+k*6,2,2,'#f4ead0');ringZ(12,3,40,0,(a,b)=>zP(a,b-84+k*6,2,1,'#c89830'));ringZ(12,3,40,1,(a,b)=>zP(a,b-84+k*6,2,2,'#f0c850'));zP(4,-46+k*6,14,3,'#c8a898');S.restore()},
 krone(t,W,Z,v){if(!v||!Z.V)return;const a=[Z.x+Z.V.hals.x*Z.f,G+Z.V.hals.y],N=W.N,b=[W.x+N.kopf[0]*W.f,G+N.kopf[1]-62],u=gl(t/1.4),n=90;for(let i=0;i<n;i++){const q=(i/n+vt*.4)%1;if(q>u*1.05||t>3.4&&q<(t-3.4))continue;const x=lerp(a[0],b[0],q),y=lerp(a[1],b[1],q)-Math.sin(q*3.14)*120+Math.sin(q*20+vt*6)*5;S.fillStyle=i%3?'#a81c22':'#d83a34';S.fillRect(fr(x),fr(y),(2+i%2)*U,2*U)}const k=gl((t-1.2)/1);if(k>0){S.save();S.translate(...b);for(let i=0;i<23;i++){const z=(i%4===1?9:i%4===3?5:2)*k;zP(-11+i,-z,1,z+4*k,i%5?'#8a141c':'#d83a34');if(i%6===0)zP(-11+i,4*k,1,(vt*5+i)%6,'#7c1018')}zP(-11,-1,23,1,'#e86058');S.restore()}}};
// ---- Anschluss an die Figur
const zVon=F=>F.L&&F.L.z||null;
const imK=(F,N,s,v)=>{const z=zVon(F);if(!z||F.gott!==undefined)return;S.imageSmoothingEnabled=false};
function zierHinten(F,N){const z=zVon(F);if(!z)return;if(z.ge&&GEZ[z.ge]&&!F.tot)GEZ[z.ge](F,N,0);if(z.sp&&SPZ[z.sp]&&/klinge|fluegel/.test(z.sp))imSch(F,N,0,()=>SPZ[z.sp](F,0));if(z.kr&&KRZ[z.kr])imKopf(F,N,()=>KRZ[z.kr](F,0))}
function zierKopf(F,N){const z=zVon(F);if(!z)return;if(z.sp&&SPZ[z.sp]&&!/klinge|fluegel/.test(z.sp))imSch(F,N,1,()=>SPZ[z.sp](F,1));if(z.mk&&MKZ[z.mk])imKopf(F,N,()=>MKZ[z.mk](F));if(z.kr&&KRZ[z.kr])imKopf(F,N,()=>KRZ[z.kr](F,1))}
function zierSchulter(F,N){const z=zVon(F);if(!z)return;if(z.sp&&SPZ[z.sp]&&!/klinge|fluegel/.test(z.sp))imSch(F,N,0,()=>SPZ[z.sp](F,0))}
function zierVorn(F,N){const z=zVon(F);if(z&&z.ge&&GEZ[z.ge]&&!F.tot)GEZ[z.ge](F,N,1)}
function siegBild(v){const E=A.ende;if(!E||!E.sieger||E.z<.7)return;const W=E.sieger,z=zVon(W);if(!z||!z.si||!SIZ[z.si])return;SIZ[z.si](E.z-.7,W,A.F.find(q=>q!==W),v)}
{const r0=rattenHinter;rattenHinter=function(F){if(F.ganzK===undefined&&zVon(F)&&zVon(F).ge==='ratten')F.ganzK=true;r0(F)}}
// ---- Gegner tragen es auch. Wer einen Anfuehrer besiegt, bekommt sein Stueck
function zierGegner(L,lv,ende){const p=ende?.6:.1;if(rnd()>p)return;const m=ende?(lv>12?3:lv>6?2:1):1,P=ZIL.filter(z=>z.g<=m&&z.s!=='si');if(!P.length)return;const offen=P.filter(z=>!ziHab(z.k)),a=wahl_(offen.length&&rnd()<.75?offen:P);L.z={[a.s]:a.id};if(ende&&rnd()<.35){const b=wahl_(P.filter(z=>z.s!==a.s));L.z[b.s]=b.id}}
// Oberflaeche des Duells: Halle, Turniere, Beute, Ausruestung, Aussehen, Gesicht. Der Wirt (HOST) liefert Bilder, Toene, Geld und Speicher.
let ST_='lade',FI=new Map(),letzt=0,zeitR=0,TU=null,scroll=0,scMax=0,scY=0,zieht=null,AN=false,HG=null,reit='he',wahlB=-1,meld_='',meldZ=0,fnr=0,vonWo='halle';
const NEUST=()=>({v:2,fz:{},mal:{},rot:{},rotTag:0,fa:{},hab:['he:gugel:N','ru:gambeson:N','ua:bandage:N','be:1:N','ro:0:N','wa:kurz:N','wa:dolch:N'],t:{he:'he:gugel:N',ru:'ru:gambeson:N',oa:null,ua:'ua:bandage:N',be:'be:1:N',ro:'ro:0:N',wa:'wa:kurz:N',sc:null},k:{},g:{f:0,h:1,b:1,z:0,s:1,hf:1,a:0,p:0},neu:{},gott:{},schulen:['strasse','liecht','alchemie'],fs:'strasse',zi:{},zk:{},zs:{},zn:{},hilf:0,emp:5,lauf:null,liga:null,n:0,siege:0});
let STAND=null;const merk=()=>HOST.merk(STAND),ich=()=>({t:STAND.t,k:STAND.k,g:STAND.g,z:STAND.zk,gr:[.95,1,1.05][STAND.g.g??1],fs:STAND.fs}),sagt=t=>{meld_=t;meldZ=2.2};
const gueltig=v=>{if(!v||v==='-')return v==='-'?v:null;const z=zerl(v);if(z.s==='sc')return null;try{return FARB(z.o)&&TEILE[z.s]&&TEILE[z.s][z.k]?v:null}catch(e){return null}},stamm=v=>v?v.split(':').slice(0,3).join(':'):'';
// Mit Fassung 2 beginnt das Duell neu: Waffen, Kleider, Turniere und Stile sind weg, nur Gesicht und Kampfzahl bleiben
function standAuf(q){const n=NEUST();if(q&&(q.v||1)<2){if(q.g)Object.assign(n.g,q.g);n.n=q.n||0;n.siege=q.siege||0;n.umzug=1;kerzeFrei(n);STAND=n;merk();return}if(q)for(const k in q)if(q[k]!==undefined&&q[k]!==null)n[k]=(typeof q[k]==='object'&&!Array.isArray(q[k]))?Object.assign(n[k]||{},q[k]):q[k];for(const s in n.zk)if(!ZIER[s+':'+n.zk[s]])delete n.zk[s];n.schulen=[...new Set(n.schulen.filter(k=>SCHULEN[k]).map(stilId))];n.fs=stilId(n.fs);for(const v in n.neu)if(v.startsWith('fs:')&&!SCHULEN.propertyIsEnumerable(v.slice(3)))delete n.neu[v];n.hab=[...new Set(n.hab.map(stamm))].filter(gueltig);for(const Z of[n.t,n.k])for(const s in Z)if(Z[s]&&Z[s]!=='-')Z[s]=stamm(Z[s]);for(const v in n.neu)if(!v.startsWith('fs:')&&!n.hab.includes(v))delete n.neu[v];if(!n.hab.some(v=>v.startsWith('wa:')&&!TEILE.wa[zerl(v).k].dolch))n.hab.push('wa:kurz:N');for(const s in n.t){n.t[s]=gueltig(n.t[s]);if(n.t[s]&&!n.hab.includes(n.t[s]))n.t[s]=null}for(const s in n.k){n.k[s]=gueltig(n.k[s]);if(!n.k[s]||n.k[s]!=='-'&&!n.hab.includes(n.k[s]))delete n.k[s]}if(!n.t.wa)n.t.wa=n.hab.find(v=>v.startsWith('wa:'));n.t.sc=null;kerzeFrei(n);n.schulen=[...new Set([...NEUST().schulen,...n.schulen])].filter(k=>SCHULEN[k]);if(!n.schulen.includes(n.fs))n.fs='strasse';if(n.lauf&&!n.lauf.tag&&!KAP(n.lauf.f,n.lauf.k))n.lauf=null;STAND=n}
// Jedes Stueck gibt es fuer dich genau einmal, ohne Zustand. Traegt ein Anfuehrer es in anderen Farben, kommt nur die Farbe dazu
const formV=v=>v.split(':').slice(0,2).join(':'),besitz=v=>STAND.hab.find(q=>formV(q)===formV(v)),farbV=v=>STAND.hab.filter(q=>formV(q)===formV(v));
function gib(v,schoen){v=stamm(v);if(STAND.hab.includes(v))return 0;const a=besitz(v);STAND.hab.push(v);if(a){if(schoen)STAND.fa[formV(v)]=v;return 0}STAND.neu[v]=1;return 1}
// Alles, was dir gehoert, ist so gut wie du weit bist
function eigStufe(){if(!STAND)return 2;const k=gesamt();if(eigStufe.k===k&&eigStufe.s===STAND)return eigStufe.w;let m=0;FELDZUG.forEach((f,i)=>{const w=weit(i);if(w)m=Math.max(m,kapStufe(i,Math.min(w,f.k.length-1)))});eigStufe.k=k;eigStufe.s=STAND;return eigStufe.w=cl(1.2+m/18*4.6,1,6)}
// ---- Feldzuege, Kapitel und das Turnier des Tages
const heute_=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)},rotNr=(d=heute_())=>((d+4)%ROT.length+ROT.length)%ROT.length;
const weit=f=>STAND.fz[FELDZUG[f].id]||0,gesamt=()=>FELDZUG.reduce((a,f,i)=>a+Math.min(weit(i),f.k.length),0),fertigF=()=>FELDZUG.filter((f,i)=>weit(i)>=f.k.length).length;
const kapStufe=(f,k)=>{const n=FELDZUG[f].k.length;return Math.min(18,k/Math.max(7,n-1)*13*Math.min(1,.55+n/30)+Math.min(6,gesamt()*.1))};
const TI=l=>{if(l.tag){const K=KAP(l.j%FELDZUG.length,(l.j*5)%FELDZUG[l.j%FELDZUG.length].k.length);return {r:1,j:l.j,n:ROT[l.j].n,fr:'Turnier des Tages',w:K,K}}const K=KAP(l.f,l.k);return {n:K.o,fr:K.j+'  ·  '+FELDZUG[l.f].n+'  ·  Kapitel '+(l.k+1)+' von '+FELDZUG[l.f].k.length,w:K,K,F:FELDZUG[l.f],letzt:l.k===FELDZUG[l.f].k.length-1}};
function gegnerliste(l){sd=l.sd;const I=TI(l),L=[],lv=l.lv,h=.44+lv*.0235,st=.5+lv/18*4.6,frau=t=>/~w/.test(t),name=(V,N)=>N.splice(rnd(N.length)|0,1)[0];
 if(l.tag){for(let s=0;s<2;s++){const f=rnd(FELDZUG.length)|0,K=KAP(f,rnd(FELDZUG[f].k.length)|0),w=frau(K.t[s]);L.push({L:wuerfle(K,st+s*.3,0,w),n:K.t[s].replace('~w','')+' aus '+K.o.split(',')[0],k:cl(h+s*.07,0,.94)})}L.push({L:rotBoss(l.j,cl(st+1,2,6)),n:I.n,k:cl(h+.2,.7,1),ende:1});return L}
 const K=I.K,N=[...VOELKER[K.v].n];K.t.forEach((t,s)=>{const w=frau(t);L.push({L:wuerfle(K,st+s*.35,0,w),n:t.replace('~w','')+(w?'':' '+name(0,N)),k:cl(h+s*.06,0,.94)})});L.push({L:wuerfle(K,st+.75,1,K.w),n:K.b,k:cl(h+(lv<4?.14:.18),.58,1),ende:1});
 if(I.letzt&&I.F.gott!==undefined){const q=I.F.gott;L.push({L:gottL(q),n:GOTT[q].n,k:[.74,.6,.66,.84,.72,.9,.86,.88][q],gott:1})}return L}
const muenzen=(r,l,neu)=>l.tag?(r<2?80:STAND.rotTag===heute_()?250:Math.round(900+20*l.lv)):r===3?(neu?1800:500):r<2?Math.round(45+9*l.lv+15*r):((neu?1:.5)*(180+34*l.lv)|0);
async function turnier(l){ST_='warte';const I=TI(l);TU={l,I,r:l.r,G:gegnerliste(l),wund:l.wund||null};TU.G.forEach((g,i)=>{g.tot=l.tot[i];g.b=g.gott?bildnis(g.L,132,148):bildnis(g.L,116,128)});STAND.lauf=l;merk();await weltHol(I.w);sd=Math.random()*1e9|0;const m=TU.G[Math.min(TU.G.length-1,TU.r)];neu(ich(),HOST.name,m.L,m.n,{});A.steuer=0;A.tx=null;if(l.beute)beuteAuf(l.beute-1);else ST_='leiter'}
const neuesT=(f,k)=>turnier(f==='tag'?{tag:1,j:rotNr(),lv:Math.min(18,3+gesamt()*.14),sd:Math.random()*1e9|0,r:0,tot:[],wund:null,beute:0}:{f,k,lv:kapStufe(f,k),sd:Math.random()*1e9|0,r:0,tot:[],wund:null,beute:0});
// Zum Aufbruch bekommt man eine einfache Waffe aus der Gegend
function reiseLos(f,k){const F=FELDZUG[f],v=`wa:${F.wa}:${f}.0.0`;if(!besitz(v)&&k===0){gib(v);sagt('Zum Aufbruch: '+teilD(v).n)}neuesT(f,k)}
async function weltHol(K){if(K&&K.sz)szeneAn(K.sz,K.f*31+K.i+3)}
function bildnis(L,w,h,ohne){const alt=A,z=sd;neu(L,'',L,'',{});const F=A.F[1],c=document.createElement('canvas');c.width=w;c.height=h;S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,S0.width,S0.height);S.setTransform(Q,0,0,Q,0,0);S.imageSmoothingEnabled=false;F.x=600;F.f=ohne?1:-1;{const h=hand_(0,0,F.fs);F.hx=h[0];F.hy=h[1];F.phi=h[2]*R_}F.pose();if(F.wf)F.fuehr=ohne===2?0:F.fuehr;male(F);c.getContext('2d').drawImage(S0,600*Q-(w>>1)|0,G*Q+4-h|0,w,h,0,0,w,h);A=alt;sd=z;return c}
function kampf(){const g=TU.G[TU.r],K=TU.I.K||TU.I.w,w=(K.f*7+K.i*3)%19;neu(ich(),HOST.name,g.L,g.n,{k:g.k,start:.8,rang:TU.liga?`Kampf ${TU.r+1} von 3  ·  ${TU.Z.m.a}:${TU.Z.m.b}`:g.gott?GOTT[g.L.gott].w:g.ende?(TU.I.r?'Finale':TU.I.K.o):'Kampf '+(TU.r+1)+' von '+(TU.G.length>3?3:TU.G.length),blutig:TU.wund,sage:TU.liga?['Erster Kampf!','Zweiter Kampf!','Letzter Kampf!'][TU.r]:g.gott?GOTT[g.L.gott].s:g.ende?g.n+'!':'Kämpft!'});FI.clear();ST_='kampf';if(!(STAND.hilf>7)){A.halt=2;STAND.hilf=8;merk()}HOST.musik(w,TU.liga?TU.r===2:g.ende)}
function weiter(){if(TU.liga){ligaWeiter();return}STAND.n++;const l=TU.l;if(A.ende.sieger!==A.F[0]){ST_='tot';A.steuer=0;return}STAND.siege++;TU.wund=l.wund=schwere(A.F[0]);l.tot[TU.r]=TU.G[TU.r].tot=A.ende.wie;const r=TU.r,g=TU.G[r];l.r=++TU.r;l.beute=r+1;TU.lehre=TU.waffe=null;let neu_=0,tok=0;
 if(g.gott){neu_=!STAND.gott[TU.I.F.gott]}else if(g.ende){if(l.tag){neu_=STAND.rotTag!==heute_();tok=neu_?3:0}else{const id=TU.I.F.id;neu_=l.k>=weit(l.f);if(neu_)STAND.fz[id]=l.k+1;tok=neu_?(TU.I.letzt?12:1):0;if(TU.I.letzt)STAND.mal[id]=(STAND.mal[id]||0)+1}}
 TU.lohn=muenzen(r,l,neu_);if(g.ende&&TU.I.letzt&&neu_)TU.lohn+=2500;if(g.ende&&l.tag){STAND.rotTag=heute_();STAND.rot[l.j]=(STAND.rot[l.j]||0)+1}TU.tok=tok;HOST.geld(TU.lohn,tok);
 if(g.ende){const f_=g.L.fs&&stilId(g.L.fs);if(f_&&!STAND.schulen.includes(f_)){STAND.schulen.push(f_);STAND.neu['fs:'+f_]=1;TU.lehre=f_}TU.dazu=[];if(l.tag||TU.I.letzt||TU.I.K.eis!==null){for(const s in g.L.t)if(g.L.t[s]&&gib(g.L.t[s],1))TU.dazu.push(g.L.t[s])}else{if(gib(g.L.t.wa))TU.waffe=g.L.t.wa;for(const s in g.L.t)if(g.L.t[s]&&besitz(g.L.t[s]))gib(g.L.t[s])}}
 if(g.gott)gottSieg(l);if(fertigF()===1&&TU.I.letzt&&neu_)for(const v of['he:pest:S','ru:1:S','oa:0:S','ua:0:S','be:0:S','ro:0:S','ma:ma0:S'])gib(v);
 merk();beuteAuf(r);if(TU.lehre)sagt('Neuer Kampfstil: '+SCHULEN[TU.lehre].n);ton(g.ende||g.gott?'gewinn':'muenze');A.steuer=0}
// ---- Beute: ein Stueck vom Besiegten, vom Anfuehrer dazu die Waffe, am Ende eines Feldzugs alles
function beuteAuf(r){const g=TU.G[r];TU.br=r;if(g.gott){ST_='gottda';return}TU.pracht=g.ende&&(TU.l.tag||TU.I.letzt||TU.I.K.eis!==null);TU.B=beuteL(g);wahlB=-1;ST_='beute'}
// Nur, was du noch nicht hast. Traegt er nichts Neues, sucht er in seinem Gepaeck
function beuteL(g){const L=PLZ_.map(s=>g.L.t[s]).filter(Boolean);if(TU.pracht)return TU.dazu&&TU.dazu.length?TU.dazu:L;const N=L.filter(v=>!besitz(v));if(N.length<3&&TU.I.K){const V=VOELKER[TU.I.K.v],o=`${TU.I.K.f}.${TU.I.K.i}.${g.ende?'b':0}`,s=sd;sd=TU.l.sd+TU.br*7;const P=[];for(const s_ of PLZ_)for(const k of V[s_]||[])if(k!=='-'){const v=`${s_}:${k}:${o}`;if(!besitz(v)&&!N.some(q=>formV(q)===formV(v)))P.push(v)}while(P.length&&N.length<3)N.push(P.splice(rnd(P.length)|0,1)[0]);sd=s}return N}
const PLZ_=['wa','he','ru','oa','ua','be','ro','ma'];
function nimm(v){if(v){gib(v);sagt('Jetzt bei Ausrüstung und Aussehen: '+teilD(v).n)}else if(!TU.pracht)HOST.geld(60,0);const l=TU.l;l.beute=0;if(TU.r>=TU.G.length){STAND.lauf=null;ST_='sieg'}else ST_='leiter';merk();ton('knopf')}
// ---- Beruehrung
// Fuellt den Bildschirm und fragt das Handy, wie weit Kamera und runde Ecken hineinragen. SR = freizuhaltender Rand links und rechts, in Bildpunkten der Zeichenflaeche
let dreh=0,SR=0;const rand_=document.createElement('div');rand_.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(rand_);
function passe(){const w=innerWidth,h=innerHeight;dreh=h>w*1.05?1:0;const b=dreh?h:w,t=dreh?w:h,z=Math.min(b/2272,t/1048);CV.style.width=2272*z+'px';CV.style.height=1048*z+'px';CV.style.transform=`translate(-50%,-50%) rotate(${dreh?90:0}deg)`;const c=getComputedStyle(rand_),q=n=>parseFloat(c['padding'+n])||0,i=window.__rand||(dreh?Math.max(q('Top'),q('Bottom')):Math.max(q('Left'),q('Right')));SR=cl((i-(b-2272*z)/2)/z,0,220);STK.x=270+SR*.5;GANG.x=1950-SR*.5;KN[0].x=2110-SR*.6}
const passeOft=()=>{for(const t of[0,120,350,700,1300])setTimeout(passe,t)};addEventListener('resize',passeOft);addEventListener('orientationchange',passeOft);addEventListener('pageshow',passeOft);if(window.visualViewport)visualViewport.addEventListener('resize',passeOft);
// Menues ruecken in den freien Bereich, der Hintergrund bleibt gross
const eng=()=>1-2*SR/2272,imMenue=()=>ST_!=='kampf';
const ort_=e=>{const r=CV.getBoundingClientRect();let q=dreh?[(e.clientY-r.top)/r.height*2272,(r.right-e.clientX)/r.width*1048]:[(e.clientX-r.left)/r.width*2272,(e.clientY-r.top)/r.height*1048];if(SR>0&&imMenue()){const k=eng();q=[(q[0]-1136)/k+1136,(q[1]-524)/k+524]}return q};
// Die Klinge ist immer dort, wo der Finger ist. Zieht man schnell durch, wird daraus ein Hieb: Er beginnt, wo der Finger stand, und trifft, wo der Finger ankommt
const emp=()=>[.45,.58,.72,.86,1,1.2,1.45,1.8,2.3][cl((STAND.emp||5)-1,0,8)];
function stock(x,y,neu_){const P=A.F[0],E=emp(),k=E<1?.8+.2*E:.72+.28*E,ex=(x-STK.x)*k,ey=(y-STK.y)*k,t=performance.now()/1000;let l=hyp(ex,ey)/STK.r;const m=l>1?1/l:1;A.fing=[(x-STK.x)/STK.r,(y-STK.y)/STK.r];P.fa=Math.atan2(ey,ex);P.fr=Math.min(1,l);P.fn=[ex/STK.r*m,ey/STK.r*m];if(neu_||!P.wi){P.wi={t,a:[ex,ey],m:0};P.fnZ=A.t+.11}const W=P.wi;W.m=Math.max(W.m,hyp(ex-W.a[0],ey-W.a[1]));if(W.m>20)P.fnZ=0;if(W.m>34||l<.3||ex<-40)P.auto=P.next=P.vor=null}
// Kurz antippen genuegt auch, aber nur nach vorn: ein schneller Hieb auf diese Hoehe
function getippt(P){const W=P.wi;if(!W||W.m>34||performance.now()/1000-W.t>.22)return;const [x,y]=W.a,w=Math.atan2(y,x);if(x<-20)return;if(hyp(x,y)<50)zielen(P,'m',-.1);else zielen(P,Math.abs(w)<.3?'m':w<0||w>.6?'o':'u',cl(w,-.8,1))}
const loslassen=P=>{P.fr=0;P.fn=null;P.wi=null;A.fing=null};
function stockAlt(x,y){const P=A.F[0];let dx=(x-STK.x)/(STK.r*.8),dy=(y-STK.y)/(STK.r*.8);const l=hyp(dx,dy);if(l>1){dx/=l;dy/=l}P.sx=dx;P.sy=dy;const m=hyp(dx,dy),a=Math.atan2(dy,dx),art=richtung(dx,dy);if(A.fecht){if(m<.5)stock.frei=1;else if(m>.78&&stock.frei){const g=a/R_,z=g<-38&&g>-142?'oben':g>38&&g<142?'unten':Math.abs(g)>=142?'wechsel':null;if(z){stock.frei=0;stock.a=a;aktion(P,z)}}return}if(P.hb&&dx<-.3)P.finte();if(m<.55)stock.frei=1;else if(m>.8&&art&&A.start<=0&&(stock.frei||P.hb&&P.hb.t>P.hb.ta+P.hb.tz*.8&&Math.abs(wr(a-stock.a))>.8||!P.hb&&Math.abs(wr(a-stock.a))>.8)){if(P.hieb(art,art==='stich'?cl(dy*2.2,-1,1):0)){stock.frei=0;stock.a=a}}}
stock.frei=1;stock.a=0;
const gang=x=>{const v=(x-GANG.x)/(GANG.w*.32);A.F[0].geh=Math.abs(v)<.22?0:cl(v,-1,1)};
const gr_=(t,g,w)=>{X.font=g+'px Deliverance, serif';const b=X.measureText(t).width+g*.25;return b>w?g*w/b:g},KNO=[];
const tipp=(x,y,w,h,tu)=>KNO.push({x,y,w,h,tu}),kasten=(x,y,w,h,f,r,d=3)=>{X.fillStyle='#0c060c';X.fillRect(x-d-4,y-d-4,w+2*d+8,h+2*d+8);X.fillStyle=r;X.fillRect(x-d,y-d,w+2*d,h+2*d);X.fillStyle=f;X.fillRect(x,y,w,h)};
function knopf(x,y,w,h,t,s,f,tu){tipp(x-w/2,y-h/2,w,h,tu);kasten(x-w/2,y-h/2,w,h,f||'#7c2a1c','#d8b060');text(t,x,y+(s?-2:16),gr_(t,46,w-30),'center');if(s)text(s,x,y+44,gr_(s,30,w-24),'center','#f0e0c8','#c8a070')}
CV.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();HOST.tonAn();const [x,y]=ort_(e);if(ST_!=='kampf'){zieht={x,y,s:scroll,sy:scY,w:0,id:e.pointerId};return}if(A.ende){if(A.ende.z>2.4)weiter();return}if(A.halt){zieht={x,y,w:0,id:e.pointerId};return}
 if(y<150&&Math.abs(x-1136)<190){A.halt=1;const P=A.F[0];P.geh=P.bl=0;loslassen(P);FI.clear();ton('knopf');return}
 const P=A.F[0];if(x<1000){FI.set(e.pointerId,'s');stock(x,y,1);return}for(const k of KN)if(hyp(x-k.x,y-k.y)<k.r+22){FI.set(e.pointerId,k.id);if(k.id==='k')tritt(P);else P.bl=1;return}if(y>GANG.y-GANG.h){FI.set(e.pointerId,'g');gang(x)}},{passive:false});
addEventListener('pointermove',e=>{if(!AN)return;const [x,y]=ort_(e),k=FI.get(e.pointerId);if(k==='s')stock(x,y);else if(k==='g')gang(x);else if(zieht&&zieht.id===e.pointerId){const quer=ST_==='wahl'||ST_==='reise',d=quer?x-zieht.x:y-zieht.y;if(Math.abs(d)>24)zieht.w=1;if(zieht.w){if(quer)scroll=cl(zieht.s-d,0,scQ());else scY=cl(zieht.sy-d,0,scMax)}}});
const los_=e=>{if(!AN)return;const k=FI.get(e.pointerId);FI.delete(e.pointerId);if(A&&A.F&&A.F.length){const P=A.F[0];if(k==='s'){if(e.type==='pointerup'&&!A.ende)getippt(P);loslassen(P)}if(k==='g')P.geh=0;if(k==='b')P.bl=0}if(zieht&&zieht.id===e.pointerId){const z=zieht;zieht=null;if(!z.w&&e.type==='pointerup'){for(let i=KNO.length-1;i>=0;i--){const q=KNO[i];if(z.x>=q.x&&z.x<=q.x+q.w&&z.y>=q.y&&z.y<=q.y+q.h){ton('knopf');q.tu();break}}}}};addEventListener('pointerup',los_);addEventListener('pointercancel',los_);CV.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});CV.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&AN&&ST_==='kampf'&&A&&!A.ende){A.halt=1;FI.clear();const P=A.F[0];P.geh=P.bl=0;loslassen(P)}});
const TA={};const tast=()=>{const P=A.F[0];P.geh=(TA.d?1:0)-(TA.a?1:0);P.bl=TA[' ']?1:0};addEventListener('keydown',e=>{if(!AN||ST_!=='kampf'||e.repeat)return;const k=e.key.toLowerCase();TA[k]=1;if(k==='k')tritt(A.F[0]);tast()});addEventListener('keyup',e=>{TA[e.key.toLowerCase()]=0;if(AN&&ST_==='kampf')tast()});
CV.addEventListener('mousemove',e=>{if(ST_==='kampf'&&!FI.size&&e.shiftKey)stock(...ort_(e))});
// ---- Bilder der Gegenstaende
const IC={};function icon(v){const k=stamm(v);if(IC[k])return IC[k];const z=zerl(v),F=farben(FARB(z.o),{s:2,hf:1}),n=spriteVon(z.s,z.k),q=z.s==='be'?[n.replace(/^be/,'os'),n.replace(/^be/,'us')]:[n],B=q.map(m=>{const c=stueck(m,F,'i'+z.o),d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data;let a=1e4,b=1e4,e=0,f=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){a=Math.min(a,x);e=Math.max(e,x);b=Math.min(b,y);f=Math.max(f,y)}return [c,a,b,e-a+1,f-b+1]});
 const c=document.createElement('canvas'),x=c.getContext('2d');if(z.s==='wa'){const [i,a,b,w,h]=B[0];c.width=h;c.height=w;x.translate(h,0);x.rotate(Math.PI/2);x.drawImage(i,a,b,w,h,0,0,w,h)}else{c.width=B.reduce((s,b)=>s+b[3]+3,-3);c.height=Math.max(...B.map(b=>b[4]));let u=0;for(const [i,a,b,w,h] of B){x.drawImage(i,a,b,w,h,u,(c.height-h)>>1,w,h);u+=w+3}}return IC[k]=c}
const malIcon=(v,x,y,w,h,al=1)=>{const i=icon(v),z=Math.min(w/i.width,h/i.height,5);const s=z>1?Math.floor(z*2)/2:z;X.save();X.globalAlpha=al;X.imageSmoothingEnabled=false;X.drawImage(i,x+(w-i.width*s)/2|0,y+(h-i.height*s)/2|0,i.width*s,i.height*s);X.restore()};
const punkte=(x,y,n,m=6,g=20)=>{for(let i=0;i<m;i++){X.fillStyle='#0c060c';X.fillRect(x+i*(g+6)-2,y-2,g+4,g+4);X.fillStyle=i<n?'#d0d8e4':'#3a3038';X.fillRect(x+i*(g+6),y,g,g);if(i<n){X.fillStyle='#fff';X.fillRect(x+i*(g+6),y,g,5)}}};
const waffW=k=>{const m=TP.m['wa_'+k];return [['Länge',m.l/215],['Wucht',cl(m.m/1.9+(KOPFL.includes(k)?.12:0),.06,1)],['Schnitt',cl(m.s/1.7,.05,1)],['Stich',cl((m.stich||.5)/2,.05,1)]]};
const balken=(x,y,w,h,v,f)=>{X.fillStyle='#0c060c';X.fillRect(x-3,y-3,w+6,h+6);X.fillStyle='#3a3038';X.fillRect(x,y,w,h);X.fillStyle=f;X.fillRect(x,y,w*cl(v,0,1),h);X.fillStyle='rgba(255,255,255,.3)';X.fillRect(x,y,w*cl(v,0,1),h*.35)};
const MFAR=['#a89070','#70b0c8','#d0d8e4'],wa_f=z=>z.s==='wa';
function karte(x,y,w,h,v,an,tu,o={}){const z=zerl(v),d=teilD(v),q=ruArt(d.b),f=an?'#3a1c1e':o.grau?'#17101a':'#21162a',ms=z.s==='ma';kasten(x,y,w,h,f,an?'#ffe28a':o.grau||ms?'#6a5438':wa_f(z)?'#e0b850':MFAR[q]);if(tu)tipp(x,y,w,h,tu);const wa=z.s==='wa',e=wa&&EIG[EIGW[z.k]],unten=wa&&!o.klein?146:o.klein?84:116;malIcon(v,x+14,y+12,w-28,h-unten-16,o.grau?.4:1);const t=d.n;text(t,x+w/2,y+h-unten+32,gr_(t,32,w-20),'center',o.grau?'#a09088':'#fff4d0',o.grau?'#6a5a50':'#e0a860');const u=wa?ART[artK(z.k)].n:ms?HERK(z.o):RUA[q]+' · '+['leicht','mittel','schwer'][q];text(u,x+w/2,y+h-unten+62,gr_(u,25,w-20),'center',ms||o.grau||wa?'#d8c8b8':MFAR[q],ms||o.grau||wa?'#a89078':MFAR[q]);
 if(!o.klein){if(wa){const m=e?(w<380?e[0]:e[0]+': '+e[1]):d.e;text(m,x+w/2,y+h-unten+88,gr_(m,22,w-20),'center',e?'#ffd0b0':'#d8c8b8',e?'#e88850':'#a89078');waffW(z.k).forEach(([n,q],i)=>{const bx=x+16+(i%2)*(w/2-8),by=y+h-44+(i>>1)*26;text(n,bx,by+11,20,'left','#d8c8b8','#a89078');balken(bx+72,by-1,w/2-108,9,q,['#d0d8e4','#e0803c','#e04840','#70b8e0'][i])})}else if(!ms){text(HERK(z.o),x+w/2,y+h-26,gr_(HERK(z.o),21,w-20),'center','#c8b8a8','#988878')}}if(STAND.neu[v]){X.fillStyle='#e03828';X.beginPath();X.arc(x+w-16,y+16,13,0,7);X.fill()}if(o.farb>1){for(let i=0;i<Math.min(6,o.farb);i++){X.fillStyle='#0c060c';X.fillRect(x+12+i*22,y+10,18,18);FARB(zerl(farbV(v)[i]).o).slice(0,3).forEach((c,j)=>{X.fillStyle=c;X.fillRect(x+15+i*22,y+13+j*4,12,4)})}}if(o.marke)text(o.marke,x+w/2,y+40,30,'center','#c8f0c0','#58b060')}
// ---- Ein Gott ist besiegt: Waffe und Schule gehoeren dir, und im Hauptspiel kannst du ihn spielen
function gottSieg(l){const i=TU.I.F.gott,G_=GOTT[i],s='s_'+G_.id;STAND.gott[i]=(STAND.gott[i]||0)+1;TU.gneu=STAND.gott[i]===1;TU.tok=TU.gneu?8:1;HOST.geld(0,TU.tok);gib('wa:'+G_.wa+':N');if(!STAND.schulen.includes(s)){STAND.schulen.push(s);STAND.neu['fs:'+s]=1}for(const v of gottSatz(i))gib(v);if(HOST.gott)HOST.gott(i)}
function gottS(){X.fillStyle='rgba(10,5,12,.9)';X.fillRect(0,0,2272,1048);meldZ=0;const i=TU.I.F.gott,G_=GOTT[i],s='s_'+G_.id;text('„'+G_.e+'“',1136,100,gr_(G_.e,72,1900),'center',RFARB[5],'#c03060');text(G_.n+', '+G_.w+', ist besiegt',1136,164,50,'center');text(`${TU.lohn?'+'+TU.lohn+' Münzen, ':''}${TU.tok?'+'+TU.tok+' Token':''}`,1136,216,40,'center','#ffe28a','#f0902c');const b=TU.G[3].b;X.imageSmoothingEnabled=false;kasten(70,250,560,640,'#2c2438',RFARB[5]);X.save();X.beginPath();X.rect(70,250,560,640);X.clip();X.drawImage(b,350-66*4.2,884-146*4.2,132*4.2,148*4.2);X.restore();
 text('Seine Waffe',960,300,40,'center');karte(690,320,540,300,'wa:'+G_.wa+':N',0,null);text('Seine Kleider gehören jetzt dir',1445,662,30,'center','#f0e0c8','#c8a070');text('Sein Kampfstil',1560,300,40,'center');schulKarte(1290,320,540,300,s,0,null,1);kasten(690,680,1510,210,'#21162a','#e0b850');text('Neues Kostüm für den Duellanten im Hauptspiel, samt Waffe',1445,742,gr_('Neues Kostüm für den Duellanten im Hauptspiel, samt Waffe',46,1440),'center');const W_=G_.kann.split(' ');let z='',n=0;const Z=[];X.font='36px Deliverance, serif';for(const w of W_){if(X.measureText(z+w).width*1.07>1380){Z.push(z);z=''}z+=w+' '}Z.push(z);Z.forEach((t,j)=>text(t,1445,806+j*42-(Z.length>1?8:0),36,'center','#f0e0c8','#c8a070'));knopf(1136,968,440,110,'Weiter','',null,()=>{TU.l.beute=0;STAND.lauf=null;ST_='sieg';merk()})}
// ---- Kampfstile, geordnet nach der Haltung
let sW='strasse',PV=null,pvT=0,pvB=[];const SBI={};function schulAuf(){sW=STAND.fs;ST_='schule';scY=0;pvT=0}
const LEHRT={};FELDZUG.forEach(f=>f.k.forEach(k=>{if(!LEHRT[k.fs])LEHRT[k.fs]=k}));
function schulBild(k){const s=k+HBk;if(SBI[s]!==undefined)return SBI[s];if(schulBild.f===fnr)return null;schulBild.f=fnr;const n=Object.keys(SBI);if(n.length>90)for(const q of n)delete SBI[q];return SBI[s]=bildnis(Object.assign(ich(),{fs:k}),150,150,1)}
function schulKarte(x,y,w,h,k,an,tu,gross){const q=SCHULEN[k],da=gross||STAND.schulen.includes(k);kasten(x,y,w,h,an?'#3a1c1e':da?'#21162a':'#140e18',an?'#ffe28a':da?RFARB[q.r]:'#40343c');if(tu)tipp(x,y,w,h,tu);const b=schulBild(k);if(b){const z=Math.floor(Math.min((h-86)/112,w/118)*2)/2;X.save();X.beginPath();X.rect(x,y,w,h-84);X.clip();X.imageSmoothingEnabled=false;X.globalAlpha=da?1:.22;X.drawImage(b,x+w/2-70*z,y+h-88-148*z,150*z,150*z);X.restore()}text(q.n,x+w/2,y+h-50,gr_(q.n,34,w-20),'center',da?'#fff4d0':'#a89890',da?'#e0a860':'#6a5a54');const u=da?RANG_S[q.r]:'Noch nicht gelernt';text(u,x+w/2,y+h-16,27,'center',da?RFARB[q.r]:'#7a6a64',da?RFARB[q.r]:'#5a4a44');if(STAND.neu['fs:'+k]){X.fillStyle='#e03828';X.beginPath();X.arc(x+w-16,y+16,13,0,7);X.fill()}if(!gross&&STAND.fs===k)text('Aktiv',x+16,y+36,30,'left','#c8f0c0','#58b060')}
// Vorfuehrung: Haltung und Gang, dann die vier Schlaege, immer zurueck in die Haltung. [Zeit, Richtung]
const VOR2=[[1.1,0,0,'Haltung'],[1.8,-1.57,.5,'Deckung oben'],[2.5,0,.5,'Deckung vorn'],[3.2,1.57,.5,'Deckung unten'],[3.7,0,0,'Haltung'],[4.5,-1.57,1,'Hieb von oben'],[5.3,.5,1,'Hieb von oben'],[6.1,1.57,1,'Hieb von unten'],[6.9,-.5,1,'Hieb von unten'],[7.4,0,0,'Haltung'],[8.3,3.14,1,'Aus dem Rücken'],[9.3,.3,1,'Aus dem Rücken'],[9.8,0,.2,'Nach vorn'],[10.5,0,1,'Nach vorn'],[11.2,0,0,'Haltung']];
function schulVorf(k,x,y,z,d){const s=k+HBk;if(!PV||PV.s!==s){const a=A;neu(Object.assign(ich(),{fs:k}),'',ich(),'',{});PV={s,F:A.F[0]};A=a;pvT=0;pvB=[]}const q=SCHULEN[k];pvT+=d;const t=pvT%11.2,F=PV.F,V=VOR2.find(v=>t<v[0])||VOR2[0],gehn=t<1.1,wp=F.wp_=(WIPP[q.wi]||WIPP.atmen)(pvT),g=RG(F);g.za=V[1];g.zr=V[2];PV.d=V[3];const G_=griff(F,g,d,q.f.v),h=fuehrP(q,G_.a,G_.r,wp,G_.d);
 F.x=600;F.vx=gehn?Math.sin(t*3)*104*q.ga*(F.gg?1.2:1):0;F.ph+=d*Math.abs(F.vx)*.062;const e=Math.min(1,d*40);F.hx+=(h[0]-F.hx)*e;F.hy+=(h[1]-F.hy)*e;F.phi+=wr(h[2]*R_-F.phi)*e;F.au=(F.au||0)+((G_.r>.8&&Math.cos(G_.a)>.6?.8:0)-(F.au||0))*Math.min(1,d*10);F.lean+=(h[0]/106*13+q.le+wp[4]-F.lean)*Math.min(1,d*9);F.pose();if(k==='alchemie')F.al={t:5,b:5-pvT%5,k:(pvT/5|0)%6,z:pvT};else F.al=null;
 const al=A,H_=172;A=A||{};S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,S0.width,S0.height);S.setTransform(Q,0,0,Q,0,0);S.imageSmoothingEnabled=false;const o=F.welt(F.N.hand),L=F.wf.L-F.wf.c,p=[o[0]+Math.sin(F.phi)*L,o[1]-Math.cos(F.phi)*L,o[0]+Math.sin(F.phi)*L*.25,o[1]-Math.cos(F.phi)*L*.25];pvB.push(p);if(pvB.length>13)pvB.shift();if(F.al)kreisA(F);male(F);for(let i=1;i<pvB.length;i++){const a=pvB[i-1],b=pvB[i];if(hyp(a[0]-b[0],a[1]-b[1])<16)continue;S.globalAlpha=.7*i/pvB.length;S.fillStyle=q.c;S.beginPath();S.moveTo(lerp(a[2],a[0],.4),lerp(a[3],a[1],.4));S.lineTo(a[0],a[1]);S.lineTo(b[0],b[1]);S.lineTo(lerp(b[2],b[0],.4),lerp(b[3],b[1],.4));S.fill()}S.globalAlpha=1;A=al;const X0=600*Q-62|0,Y0=G*Q-H_+8|0,bw=180;X.imageSmoothingEnabled=false;X.drawImage(S0,X0,Math.max(0,Y0),bw,H_-Math.max(0,-Y0),x,y+Math.max(0,-Y0)*z,bw*z,(H_-Math.max(0,-Y0))*z)}
let pvD=1/60;const zeilen=(t,g,w)=>{X.font=g+'px Deliverance, serif';const Z=[];let z='';for(const q of t.split(' ')){if(X.measureText(z+q).width*1.09>w&&z){Z.push(z);z=''}z+=q+' '}Z.push(z);return Z};
function schulS(){if(!HBk)held(-999,0,1);oben('Kampfstile',zur(vonWo));const q=SCHULEN[sW],da=STAND.schulen.includes(sW),P=POSEN[q.p];kasten(50,150,800,860,'#1a1222',RFARB[q.r]);X.save();X.beginPath();X.rect(50,150,800,470);X.clip();X.fillStyle='#2c2438';X.fillRect(50,150,800,470);schulVorf(sW,190,104,3,pvD);X.restore();if(PV&&PV.d)text(PV.d,76,206,40,'left',q.c,q.c);text(q.n,450,672,gr_(q.n,54,760),'center');text(RANG_S[q.r]+'  ·  '+q.e,450,716,gr_(RANG_S[q.r]+'  ·  '+q.e,32,760),'center',RFARB[q.r],RFARB[q.r]);text('Haltung: '+P[0],450,764,38,'center',q.c,q.c);zeilen(q.bw,34,740).forEach((t,i)=>text(t,450,808+i*38,34,'center','#f0e0c8','#c8a070'));
 if(da&&STAND.fs!==sW)knopf(450,964,420,72,'So kämpfen','',null,()=>{STAND.fs=sW;merk();sagt('Du kämpfst jetzt so: '+q.n)});else{const L=LEHRT[sW],t=da?'So kämpfst du gerade':q.r===5?'Lernst du nur von diesem Gott':L?`Lernst du von: ${L.b}, ${L.o}`:'Lernst du von einem Tagesboss';text(t,450,974,gr_(t,32,740),'center',da?'#c8f0c0':'#ffd0b0',da?'#58b060':'#e07048')}
 const sp=4,w=316,h=290,x0=904,y0=156,H_=856,B=[];let y=0;for(const g in POSEN){const L=Object.keys(SCHULEN).filter(k=>SCHULEN[k].p===g&&(SCHULEN[k].r<5||STAND.schulen.includes(k))).sort((a,b)=>SCHULEN[a].r-SCHULEN[b].r);if(!L.length)continue;B.push([0,y,g,L]);y+=66;L.forEach((k,i)=>B.push([1,y+(i/sp|0)*(h+20),k,i%sp]));y+=Math.ceil(L.length/sp)*(h+20)+14}scMax=Math.max(0,y-H_);scY=cl(scY,0,scMax);X.save();X.beginPath();X.rect(x0-12,y0-12,1350,H_+24);X.clip();
 for(const [art,by,k,i] of B){const yy=y0+by-scY;if(yy>y0+H_||yy+h<y0)continue;if(!art){text(POSEN[k][0],x0,yy+40,42,'left','#fff4d0',FCOL[k]);text(POSEN[k][1],x0+1320,yy+38,28,'right','#d8c8b8','#a89078');X.fillStyle=FCOL[k];X.globalAlpha=.4;X.fillRect(x0,yy+50,1320,3);X.globalAlpha=1;continue}const x=x0+i*(w+18),n0=KNO.length;schulKarte(x,yy,w,h,k,sW===k,()=>{sW=k;pvT=0;delete STAND.neu['fs:'+k];merk()});const o=KNO[n0],a=Math.max(o.y,y0-12),b=Math.min(o.y+o.h,y0+H_+12);o.y=a;o.h=b-a}X.restore();if(scMax>0){X.fillStyle='rgba(216,176,96,.25)';X.fillRect(2254,y0,8,H_);X.fillStyle='#d8b060';X.fillRect(2252,y0+(H_-120)*(scY/scMax),12,120)}}
// Empfindlichkeit des Kreises: rechts genuegt ein kurzer Wisch, links braucht es einen langen
function empS(){const v=STAND.emp||5;text('Empfindlichkeit beim Schlagen',1136,560,54,'center');for(let i=1;i<=9;i++){const x=1136+(i-5)*98;tipp(x-49,590,98,130,()=>{STAND.emp=i;merk()});kasten(x-36,610,72,84,i<=v?'#e0a83c':'#2a1c34',i===v?'#fff0c0':'#7a6040')}text('langer Wisch',636,668,34,'right','#d8c8b8','#a89078');text('kurzer Wisch',1636,668,34,'left','#d8c8b8','#a89078');text('Schlägst du aus Versehen: weiter nach links.',1136,764,34,'center','#f0e0c8','#c8a070');text('Schlägst du zu selten: weiter nach rechts.',1136,810,34,'center','#f0e0c8','#c8a070')}
function hilfeS(){X.fillStyle='rgba(10,5,12,.88)';X.fillRect(0,0,2272,1048);text('So kämpfst du',1136,130,96,'center');text('Die Klinge zeigt immer genau dorthin, wo dein Finger im Kreis ist.',1136,200,42,'center','#f0e0c8','#c8a070');[['Nach hinten','Ausholen. Kurz warten macht den Hieb schwerer'],['Nach vorn ziehen','Hieb. Je weiter der Weg, desto härter'],['Von der Mitte vor','Stich'],['Halten','Decken, dort wo die Klinge steht'],['Kurz antippen','Schneller Hieb auf diese Höhe'],['Klingen gekreuzt','Vor: Schnitt, hoch oder tief: winden,'],['','zurück: einhaken und reißen']].forEach(([a,b],i)=>{const y=292+i*82;text(a,800,y,48,'right');text(b,850,y,40,'left','#f0e0c8','#c8a070')});knopf(1136,934,480,120,'Los','',null,()=>{A.halt=0})}
// ---- Waffenkunde: jede Art mit Staerken und Schwaechen
const matchZeile=L=>{if(L.gott!==undefined||!L.t.wa)return null;const a=artK(zerl(STAND.t.wa).k),b=artK(zerl(L.t.wa).k),v=vorteil(a,b),n=[0,0,0];for(const s of['he','ru','oa','ua','be'])n[L.t[s]?ruArt(teilD(L.t[s]).b):0]+=s==='ru'?2:1;const q=n.indexOf(Math.max(...n)),r=ART[a].ru[q];return [`Dein ${ART[a].n} gegen ${ART[b].n}: `.replace(/^Dein (Stoßklinge|Stangenwaffe|Wuchtwaffe|Axt|Kurzwaffe)/,'Deine $1')+(v>0?'Vorteil':v<0?'Nachteil':'ausgeglichen')+`  ·  gegen ${RUA[q]}: `+(r>1.03?'gut':r<.95?'schwach':'normal'),v+(r>1.03?1:r<.95?-1:0)]};
const zeigeMatch=(L,x,y,w)=>{const m=matchZeile(L);if(m)text(m[0],x,y,gr_(m[0],36,w),'center',m[1]>0?'#c8f0c0':m[1]<0?'#ffb0a0':'#f0e0c8',m[1]>0?'#58b060':m[1]<0?'#d83028':'#c8a070')};
function kundeS(){oben('Waffenkunde',zur('ruest'));const w=artK(zerl(STAND.t.wa).k);[['Waffenart',70],['Gut gegen',760],['Schlecht gegen',1180],['Stoff',1690],['Kette',1880],['Platte',2070]].forEach(([t,x],i)=>text(t,x,186,34,i>2?'center':'left','#d8c8b8','#a89078'));Object.keys(ART).forEach((k,i)=>{const a=ART[k],y=212+i*98,an=k===w,N=Object.keys(ART).filter(b=>ART[b].vor.includes(k));kasten(50,y,2172,84,an?'#3a1c1e':i%2?'#1a1222':'#21162a',an?'#ffe28a':'#4a3a2c',2);text(a.n+(an?' (deine)':''),76,y+40,40);text(a.e,76,y+70,25,'left','#c8b8a8','#988878');const A_=a.vor.map(b=>ART[b].p).join(', '),B_=N.map(b=>ART[b].p).join(', ');text(A_,760,y+54,gr_(A_,31,400),'left','#c8f0c0','#58b060');text(B_,1180,y+54,gr_(B_,31,410),'left','#ffb0a0','#d83028');a.ru.forEach((r,j)=>{const g=r>1.03?1:r<.95?-1:0;text(['Schwach','Normal','Gut'][g+1],1690+j*190,y+54,32,'center',['#ffb0a0','#f0e0c8','#c8f0c0'][g+1],['#d83028','#c8a070','#58b060'][g+1])})});text('Vorteil heißt etwas mehr Schaden und stärkere Paraden. Können zählt trotzdem mehr.',1136,1030,30,'center','#f0e0c8','#c8a070')}
// ---- Seiten
const KB_=470,KR_=414;let fzW=0;const scQ=()=>ST_==='reise'?Math.max(0,FELDZUG[fzW].k.length*KR_+120-2272):FELDZUG.length*KB_+110-2272;
const VS={};function vorschau(k,L){if(VS[k]!==undefined)return VS[k];if(vorschau.f===fnr)return null;vorschau.f=fnr;const n=Object.keys(VS);if(n.length>60)for(const q of n)delete VS[q];const s=sd;sd=77;L=L();VS[k]=bildnis(L,116,128);sd=s;return VS[k]}
const bossB=K=>vorschau('b'+K.f+'.'+K.i,()=>wuerfle(K,3,1,K.w));
// Kleines Bild der Kulisse
const TH={};function kulisse(K){const k=K.f+'.'+K.i;if(TH[k])return TH[k];if(kulisse.f===fnr)return null;kulisse.f=fnr;const n=Object.keys(TH);if(n.length>50)for(const q of n)delete TH[q];const alt=SZ;SZ=szeneBau(K.sz,K.f*31+K.i+3);szeneMal(400);SZ=alt;const c=document.createElement('canvas');c.width=200;c.height=150;c.getContext('2d').drawImage(S0,70,6,200,150,0,0,200,150);return TH[k]=c}
let HB=null,HBk='';function held(x,y,z){const L=ich(),k=JSON.stringify(L);if(k!==HBk){HB=bildnis(L,190,164,1);HBk=k}X.imageSmoothingEnabled=false;X.drawImage(HB,x-95*z,y-160*z,190*z,164*z)}
const oben=(t,zu,wort='Zurück')=>{text(t,1136,96,gr_(t,84,1180),'center');if(zu)knopf(170,66,260,84,wort,'','#3a2a50',zu);const g=HOST.geldText();if(g)text(g,2232,82,44,'right','#ffe28a','#f0902c')};
const zur=(s)=>()=>{ST_=s;scY=0};
const S_R=['he','ru','oa','ua','be','ro','wa'],S_K=['he','ru','oa','ua','be','ro','ma','rueck','guert'];
function lager(s,kos){const a=ART_P(s);let L=STAND.hab.filter(v=>v.startsWith(a+':'));if(kos&&s==='rueck')L=L.filter(v=>!TEILE.wa[zerl(v).k].klein);if(s==='guert')L=L.filter(v=>TEILE.wa[zerl(v).k].klein);{const M=new Map(),Z=kos?STAND.k:STAND.t;for(const v of L){const f=formV(v),w=M.get(f);if(!w||Z[s]===v||Z[s]!==w&&STAND.fa[f]===v)M.set(f,v)}L=[...M.values()]}const u_=v=>/:gk\d/.test(v)||GWAF.includes(zerl(v).k)?1:zerl(v).o[0]==='M'?2:0;return a==='ma'?L.sort((x,y)=>u_(x)-u_(y)):L.sort((x,y)=>teilD(y).b-teilD(x).b||u_(x)-u_(y))}
function schrank(kos){oben(kos?'Aussehen':'Ausrüstung',zur(vonWo));const Z=kos?STAND.k:STAND.t,SL=kos?S_K:S_R;if(!SL.includes(reit))reit=SL[0];held(330,kos?870:800,3.9);
 if(kos){text('So siehst du aus, egal was du trägst.',330,936,34,'center','#f0e0c8','#c8a070');text('Nochmal antippen wechselt die Farbe.',330,980,32,'center','#d8c8b8','#a89078')}else{const w=werte(STAND.t);text('Schutz',70,884,38);balken(230,858,380,26,w.schutz,'#d0d8e4');text('Gewicht',70,940,38);balken(230,914,380,26,w.gew,'#e0803c');if(reit==='wa'){const k=zerl(STAND.t.wa).k,[g,l]=artRu(k);text('Gut gegen: '+[...artVor(k),g].join(', '),330,980,gr_('Gut gegen: '+[...artVor(k),g].join(', '),27,600),'center','#c8f0c0','#58b060');text('Schlecht gegen: '+[...artNach(k),l].join(', '),330,1012,gr_('Schlecht gegen: '+[...artNach(k),l].join(', '),27,600),'center','#ffb0a0','#d83028');knopf(520,66,300,84,'Waffenkunde','','#3a2a50',()=>{ST_='kunde'})}else text('Eisen schützt mehr, Stoff ist schneller.',330,996,30,'center','#d8c8b8','#a89078')}
 const hh=Math.min(104,840/SL.length);SL.forEach((s,i)=>{const y=160+i*(hh+4),an=s===reit,v=Z[s],n=lager(s,kos).some(q=>STAND.neu[q]);kasten(664,y,300,hh-10,an?'#5a2420':'#1e1424',an?'#ffe28a':'#6a5438');tipp(660,y-4,308,hh,()=>{reit=s;scY=0});text(PLATZ[s],744,y+hh/2+6,gr_(PLATZ[s],36,206),'left');if(v&&v!=='-')malIcon(v,670,y+4,64,hh-18);if(n){X.fillStyle='#e03828';X.beginPath();X.arc(954,y+8,12,0,7);X.fill()}});
 const L=lager(reit,kos),K=[];if(kos){K.push([null,['ma','rueck','guert','rschild'].includes(reit)?'Nichts':'Wie Rüstung']);if(reit==='he')K.push(['-','Kein Helm zeigen'])}else if(reit!=='wa')K.push([null,'Nichts']);const alle=[...K,...L],sp=4,w=294,h=['wa','rueck','guert'].includes(reit)?306:270,x0=1006,y0=156,H_=866;const ges=Math.ceil(alle.length/sp)*(h+20);scMax=Math.max(0,ges-H_);scY=cl(scY,0,scMax);X.save();X.beginPath();X.rect(x0-12,y0-12,1270,H_+24);X.clip();
 alle.forEach((q,i)=>{const x=x0+(i%sp)*(w+18),y=y0+(i/sp|0)*(h+20)-scY;if(y>y0+H_||y+h<y0)return;const n0=KNO.length;if(i<K.length){const an=(Z[reit]||null)===q[0];kasten(x,y,w,h,an?'#3a1c1e':'#21162a',an?'#ffe28a':'#6a5438');text(q[1],x+w/2,y+h/2+12,gr_(q[1],38,w-30),'center');tipp(x,y,w,h,()=>{if(q[0])Z[reit]=q[0];else if(kos)delete Z[reit];else Z[reit]=null;merk()})}else{const an=Z[reit]===q;karte(x,y,w,h,q,an,()=>{const F=farbV(q);if(an&&F.length>1){const n=F[(F.indexOf(q)+1)%F.length];STAND.fa[formV(q)]=n;trage(n,kos);sagt('Farbe: '+HERK(zerl(n).o))}else trage(q,kos)},{farb:farbV(q).length})}const k=KNO[n0];if(k){const a=Math.max(k.y,y0-12),b=Math.min(k.y+k.h,y0+H_+12);k.y=a;k.h=b-a}});X.restore();if(scMax>0){X.fillStyle='rgba(216,176,96,.25)';X.fillRect(2254,y0,8,H_);X.fillStyle='#d8b060';X.fillRect(2252,y0+(H_-120)*(scY/scMax),12,120)}
 if(!L.length&&!kos&&reit==='sc')text('Schilde holst du dir von besiegten Gegnern.',1626,520,40,'center','#f0e0c8','#c8a070')}
function trage(v,kos){delete STAND.neu[v];if(kos){STAND.k[reit]=v;const m=/gk(\d)/.exec(v);for(const i of[0,1,2])if(zerl(v).o==='M'+i&&eisSatz(i).every(q=>stamm(STAND.k[zerl(q).s])===stamm(q)))sagt('Vollständig: '+EIS[i].n+'. Die Waffe liegt unten bei Ausrüstung.');if(m&&gottSatz(+m[1]).every(q=>stamm(STAND.k[zerl(q).s])===stamm(q)))sagt('Vollständig: Du gehst jetzt wie '+GOTT[+m[1]].n)}else{STAND.t[reit]=v;if(reit==='wa'&&zweihand(zerl(v).k)&&STAND.t.sc){STAND.t.sc=null;sagt('Diese Waffe braucht beide Hände. Der Schild bleibt hier.')}if(reit==='sc'&&zweihand(zerl(STAND.t.wa).k)){const e=STAND.hab.filter(q=>q.startsWith('wa:')&&!zweihand(zerl(q).k)&&!TEILE.wa[zerl(q).k].dolch);STAND.t.wa=e[e.length-1];sagt('Zum Schild nimmst du jetzt: '+teilD(STAND.t.wa).n)}}merk()}
const GSL=[['f','Form'],['e','Augen'],['h','Haare'],['b','Bart'],['z','Zeichen']],GFA=[['s','Haut',GHAUT],['hf','Haarfarbe',GHAAR],['a','Augenfarbe',GAUGE],['p','Zeichenfarbe',GFARB]];
function gesichtS(){oben('Gesicht',zur(vonWo));const g=STAND.g,b=kopfBild(g);X.imageSmoothingEnabled=false;kasten(70,150,560,690,'#2c2438','#6a5438');X.save();X.beginPath();X.rect(70,150,560,690);X.clip();const z=11;X.drawImage(b,350-34*z,470-28*z,b.width*z,b.height*z);X.restore();knopf(210,920,280,96,'Würfeln','',null,()=>{sd=Math.random()*1e9|0;const q=gesichtZufall();STAND.g=q;merk()});const hz=STAND.k.he||STAND.t.he;knopf(510,920,280,96,hz==='-'||!hz?'Helm zeigen':'Helm ab','','#3a2a50',()=>{if(hz==='-'||!hz)delete STAND.k.he;else STAND.k.he='-';merk();sagt(STAND.k.he==='-'?'Dein Gesicht ist jetzt zu sehen. Der Helm schützt trotzdem.':'Der Helm ist wieder zu sehen.')});
 const zeile=(i,n,w,m,k,fn)=>{const y=150+i*86;text(n,700,y+48,42);knopf(1090,y+34,90,64,'‹','','#3a2a50',()=>fn(-1));kasten(1156,y+2,620,64,'#21162a','#6a5438');text(w,1466,y+48,gr_(w,42,580),'center');knopf(1842,y+34,90,64,'›','','#3a2a50',()=>fn(1));text(`${k+1} von ${m}`,1920,y+46,32,'left','#d8c8b8','#a89078')};
 const o=g.o||0;zeile(0,'Herkunft',GHER[o][0],GHER.length,o,d=>{sd=Math.random()*1e9|0;STAND.g=herkunft((o+d+GHER.length)%GHER.length);merk()});GSL.forEach(([k,n],i)=>{const m=GNAM[k].length,v=g[k]||0;zeile(i+1,n,GNAM[k][v],m,v,d=>{g[k]=(v+d+m)%m;merk()})});
 GFA.forEach(([k,n,F],i)=>{const y=682+i*86;text(n,700,y+44,gr_(n,40,340));F.forEach((f,j)=>{const x=1060+j*88,an=g[k]===j;kasten(x,y,64,56,f,an?'#ffffff':'#6a5438',an?6:3);tipp(x-10,y-10,84,78,()=>{g[k]=j;merk()})})})}
let HGz=0;function hinter(){if(HGz)return;if(!HG){szeneAn('innen||saal:#5c5058|gestell statue saeule|platten|',5);szeneMal(420);HG=kopie(S0)}X.imageSmoothingEnabled=false;X.drawImage(HG,-8,-8,S0.width*2*U+16,S0.height*2*U+8);const v=X.createLinearGradient(0,0,0,1048);v.addColorStop(0,'rgba(14,8,18,.9)');v.addColorStop(1,'rgba(14,8,18,.8)');X.fillStyle=v;X.fillRect(0,0,2272,1048)}
function halle(){oben('Ritterduell',HOST.raus);held(370,890,4.6);text(STAND.n?`${STAND.siege} von ${STAND.n} Kämpfen gewonnen`:'Dein erster Kampf wartet',370,970,38,'center','#f0e0c8','#c8a070');
 const l=STAND.lauf,I=l&&TI(l),j=rotNr(),R=ROT[j],off=STAND.rotTag===heute_();
 const feld=(i,f,r,tu,t,B)=>{const x=780+i*490,w=450;kasten(x,170,w,470,f,r);tipp(x,170,w,470,tu);X.imageSmoothingEnabled=false;X.save();X.beginPath();X.rect(x,170,w,470);X.clip();B(x,w);X.restore();text(t,x+w/2,226,gr_(t,48,w-24),'center')},zl=(x,w,L)=>{const v=X.createLinearGradient(0,470,0,520);v.addColorStop(0,'rgba(16,8,18,0)');v.addColorStop(1,'rgba(16,8,18,.86)');X.fillStyle=v;X.fillRect(x,470,w,170);L.forEach(([t,g,a,b],j)=>text(t,x+w/2,546+j*40,gr_(t,g,w-24),'center',a||'#f0e0c8',b||'#c8a070'))},an=weitFz();
 feld(0,'#3a1a1c','#d8b060',()=>{ST_='wahl';scroll=cl(an*KB_-700,0,1e5);scroll=cl(scroll,0,scQ())},'Feldzüge',(x,w)=>{const K=KAP(an,Math.min(weit(an),FELDZUG[an].k.length-1)),k=kulisse(K);if(k)X.drawImage(k,20,0,160,150,x,170,w,420);const b=bossB(K);if(b)X.drawImage(b,x+w/2-150,226,300,331);zl(x,w,[[`${gesamt()} von ${KAPS} Kapiteln`,38],[`${FELDZUG.length} Reisen durch die ganze Welt`,30,'#d8c8b8','#a89078']])});
 const LZ=ligaWoche(),LP=ligaPlatz(LZ,ligaT());feld(1,'#1c2c44','#ffe28a',()=>{ST_='liga';ligaS.wo=0},'Liga der Meister',(x,w)=>{const b=vorschau('l'+ligaWo(),()=>meisterL(ligaListe(ligaWo())[0],5));if(b)X.drawImage(b,x+w/2-150,226,300,331);zl(x,w,[[LZ.s?'Platz '+LP+' von '+LGR:'Dein erstes Match wartet',38,'#ffe28a','#f0902c'],[ligaRest(),30],['Die größten Goldgewinne',28,'#d8c8b8','#a89078']])});
 feld(2,'#241640','#e0b850',()=>neuesT('tag'),'Turnier des Tages',(x,w)=>{const c=vorschau('r'+j,()=>rotBoss(j));if(c)X.drawImage(c,x+w/2-150,226,300,331);zl(x,w,[[R.n,38],[off?'Heute schon gewonnen':'Sieg: seine ganze Ausrüstung',30],[off?'Morgen kommt ein anderer':'Drei Gegner aus aller Welt',28,'#d8c8b8','#a89078']])});
 const N=Object.keys(STAND.neu),ne=N.some(v=>!v.startsWith('fs:'));[['Ausrüstung','Rüstung und Waffen',()=>{vonWo='halle';ST_='ruest';scY=0},ne],['Kampfstile',`${STAND.schulen.length} von ${Object.keys(SCHULEN).length} gelernt`,()=>{vonWo='halle';schulAuf()},N.some(v=>v.startsWith('fs:'))],['Aussehen','Was die anderen sehen',()=>{vonWo='halle';ST_='schmuck';scY=0},0],['Gesicht','Volk, Augen, Farben',()=>{vonWo='halle';ST_='gesicht'}]].forEach(([t,s,f,n],i)=>{knopf(951+i*364,740,342,130,t,s,'#3a2a50',f);if(n){X.fillStyle='#e03828';X.beginPath();X.arc(951+i*364+165,682,15,0,7);X.fill()}});
 if(l)knopf(1496,920,1428,120,'Weiter: '+I.n,l.beute?'Beute abholen':I.r?`Turnier des Tages, Kampf ${l.r+1} von 3`:l.r===3?'Hinter dem letzten Kapitel wartet jemand':`${I.F.n}, Kapitel ${l.k+1}, Kampf ${l.r+1} von 3`,null,()=>turnier(l));else text(STAND.umzug&&!gesamt()?'Alles beginnt neu: neue Feldzüge, neue Stile, leere Truhe.':'Such dir eine Reise aus und fang ganz vorne an.',1496,930,42,'center','#f0e0c8','#c8a070')}
// Der Feldzug, an dem man zuletzt war
const weitFz=()=>STAND.lauf&&!STAND.lauf.tag?STAND.lauf.f:(()=>{let b=0,m=-1;FELDZUG.forEach((f,i)=>{const w=weit(i);if(w<f.k.length&&w>m){m=w;b=i}});return b})();
function wahlS(){oben('Feldzüge',zur('halle'));const mx=scQ();scroll=cl(scroll,0,mx);text('Jede Reise geht durch die Jahrhunderte. Drei Kämpfe je Kapitel, am Ende wartet ein großer Name.',1136,164,38,'center','#f0e0c8','#c8a070');
 FELDZUG.forEach((f,i)=>{const x=60+i*KB_-scroll,w=KB_-34,y=206,h=752;if(x<-KB_||x>2290)return;const n=weit(i),g=f.k.length,fe=n>=g,K=f.k[Math.min(n,g-1)];tipp(x,y,w,h,()=>{fzW=i;ST_='reise';scroll=cl(Math.min(n,g-1)*KR_-850,0,1e5);scroll=cl(scroll,0,scQ())});kasten(x,y,w,h,'#140c18',fe?'#ffe28a':f.c,5);X.save();X.beginPath();X.rect(x,y,w,h);X.clip();X.imageSmoothingEnabled=false;const k=kulisse(K);if(k)X.drawImage(k,20,0,160,150,x,y,w,w*150/160);const b=bossB(f.k[g-1]);if(b)X.drawImage(b,x+w/2-190,y+78,380,419);const v=X.createLinearGradient(0,y+330,0,y+470);v.addColorStop(0,'rgba(20,12,24,0)');v.addColorStop(1,'#140c18');X.fillStyle=v;X.fillRect(x,y+330,w,h-330);const o=X.createLinearGradient(0,y,0,y+130);o.addColorStop(0,'rgba(20,12,24,.85)');o.addColorStop(1,'rgba(20,12,24,0)');X.fillStyle=o;X.fillRect(x,y,w,130);X.restore();const Z=zeilen(f.n,44,w-30);Z.forEach((t,j)=>text(t.trim(),x+w/2,y+50+j*46,44,'center'));text(f.e,x+w/2,y+500,34,'center',tn_(f.c,.5),tn_(f.c,.2));const t=f.k[0].j+' bis '+f.k[g-1].j;text(t,x+w/2,y+542,gr_(t,29,w-30),'center','#d8c8b8','#a89078');text('Am Ende: '+f.k[g-1].b,x+w/2,y+588,gr_('Am Ende: '+f.k[g-1].b,31,w-30),'center','#ffd0b0','#e07048');X.fillStyle='#0c060c';X.fillRect(x+27,y+617,w-54,26);X.fillStyle=fe?'#ffe28a':tn_(f.c,.25);X.fillRect(x+30,y+620,(w-60)*Math.min(1,n/g),20);const q=fe?'Durchgekämpft'+(STAND.mal[f.id]>1?', '+STAND.mal[f.id]+'-mal':''):n?`Kapitel ${n+1} von ${g}`:`${g} Kapitel, ${g*3} Kämpfe`;text(q,x+w/2,y+690,34,'center',fe?'#ffe9a0':'#f0e0c8',fe?'#e0b040':'#c8a070');if(f.gott!==undefined)text(STAND.gott[f.gott]?GOTT[f.gott].n+' ist besiegt':'Dahinter wartet noch jemand',x+w/2,y+730,27,'center',RFARB[5],'#c03060')});
 X.fillStyle='rgba(216,176,96,.25)';X.fillRect(436,994,1400,8);X.fillStyle='#d8b060';X.fillRect(436+1400*(scroll/mx)*.85,992,210,12)}
function reiseS(){const f=FELDZUG[fzW],n=weit(fzW),mx=scQ();scroll=cl(scroll,0,mx);oben(f.n,()=>{ST_='wahl';scroll=cl(fzW*KB_-900,0,1e5);scroll=cl(scroll,0,scQ())},'Karte');X.fillStyle=f.c;X.fillRect(0,574,2272,8);
 f.k.forEach((K,i)=>{const x=60+i*KR_-scroll,w=KR_-34,y=170,h=770;if(x<-KR_||x>2290)return;const da=i<n,an=i===n,zu=i>n;tipp(x,y,w,h,()=>zu?sagt('Erst die Kapitel davor.'):STAND.lauf&&!STAND.lauf.tag&&STAND.lauf.f===fzW&&STAND.lauf.k===i?turnier(STAND.lauf):reiseLos(fzW,i));kasten(x,y,w,h,'#140c18',an?'#ffe28a':da?f.c:'#40343c',an?6:4);X.save();X.beginPath();X.rect(x,y,w,h);X.clip();X.imageSmoothingEnabled=false;const k=kulisse(K);X.globalAlpha=zu?.4:1;if(k)X.drawImage(k,0,0,200,150,x,y+94,w,w*.75);X.globalAlpha=1;const b=zu&&i>n+1?null:bossB(K);if(b){X.globalAlpha=da?.55:1;if(zu)X.filter='brightness(0)';X.drawImage(b,x+w/2-150,y+130,300,331);X.filter='none';X.globalAlpha=1}X.fillStyle='rgba(20,12,24,.92)';X.fillRect(x,y,w,94);X.fillRect(x,y+430,w,h-430);X.restore();text(K.j,x+w/2,y+42,gr_(K.j,40,w-24),'center','#ffe9a0','#e0b040');text(K.o,x+w/2,y+80,gr_(K.o,32,w-20),'center');
  text(zu?'???':K.b,x+w/2,y+478,gr_(zu?'???':K.b,40,w-24),'center',zu?'#8a7a74':'#ffd0b0',zu?'#5a4a44':'#e07048');if(!zu||i===n+1)zeilen(K.s,30,w-34).slice(0,4).forEach((t,j)=>text(t.trim(),x+w/2,y+526+j*36,30,'center','#f0e0c8','#c8a070'));const q=SCHULEN[K.fs];if(!zu)text('Stil: '+q.n,x+w/2,y+690,gr_('Stil: '+q.n,27,w-24),'center',STAND.schulen.includes(K.fs)?'#a89888':RFARB[q.r],STAND.schulen.includes(K.fs)?'#887868':RFARB[q.r]);text(da?'Geschafft':an?'Kämpfen':'Verschlossen',x+w/2,y+742,36,'center',da?'#c8f0c0':an?'#ffe9a0':'#7a6a64',da?'#58b060':an?'#e0b040':'#5a4a44')});
 if(mx>0){X.fillStyle='rgba(216,176,96,.25)';X.fillRect(436,994,1400,8);X.fillStyle='#d8b060';X.fillRect(436+1400*(scroll/mx)*.85,992,210,12)}}
function seite(){KNO.length=0;const dunkel=a=>{X.fillStyle=`rgba(10,5,12,${a})`;X.fillRect(0,0,2272,1048)};
 if(['halle','ruest','schmuck','gesicht','schule','liga','kunde'].includes(ST_)){hinter();({halle,kunde:kundeS,liga:ligaS,schule:schulS,ruest:()=>schrank(0),schmuck:()=>aussehenS(),gesicht:gesichtS})[ST_]();return}
 if(ST_==='wahl'){hinter();wahlS();return}if(ST_==='reise'){hinter();reiseS();return}
 if(ST_==='leiter'){dunkel(.62);const I=TU.I,T=I;oben(T.n,zur('halle'),'Halle');text(T.fr,1136,152,38,'center','#ffe9a0','#e0b040');if(I.K&&!I.r)text(I.K.s,1136,200,gr_(I.K.s,36,1900),'center','#f0e0c8','#c8a070');const N=TU.G.length,b_=N>3?440:500;TU.G.forEach((g,i)=>{const x=1136+(i-(N-1)/2)*b_,y=520,an=i===TU.r,vh=g.gott&&TU.r<3,w=b_-50;X.fillStyle=an?'#e0b850':'#4a3a2c';X.fillRect(x-w/2-6,y-262,w+12,524);X.fillStyle=an?'#3a1a1c':'#1a1018';X.fillRect(x-w/2,y-256,w,512);X.imageSmoothingEnabled=false;if(g.b){X.globalAlpha=vh?.1:g.tot?.35:an?1:.75;if(g.gott)X.drawImage(g.b,x-168,y-240,336,377);else X.drawImage(g.b,x-174,y-250,348,384);X.globalAlpha=1}text(vh?'???':g.n,x,y+176,gr_(g.n,36,w-20),'center',an?'#fff4d0':'#c8b8a8',an?'#e0a860':'#8a7a6a');const q=!vh&&SCHULEN[g.L.fs];if(q)text(q.n+'  ·  '+POSEN[q.p][0],x,y+212,gr_(q.n+'  ·  '+POSEN[q.p][0],27,w-20),'center',q.c,q.c);const wz=!vh&&!g.gott&&g.L.t.wa?teilD(g.L.t.wa).n:'';const u=g.tot?g.tot:g.gott?(vh?'Hinter dem letzten Kapitel':GOTT[g.L.gott].w):wz;text(u,x,y+246,gr_(u,27,w-20),'center',g.tot?'#ff9a88':'#e0d0b8',g.tot?'#d83028':'#a89070')});zeigeMatch(TU.G[Math.min(TU.r,N-1)].L,1136,834,1700);if(TU.r)text('Du bist wieder heil, aber das Blut klebt noch.',1136,874,30,'center','#ffb0a0','#d83028');knopf(1136,944,460,106,'Kämpfen','',null,kampf);const geh=s=>()=>{vonWo='leiter';ST_=s;scY=0};knopf(230,940,330,100,'Ausrüstung','','#3a2a50',geh('ruest'));knopf(622,940,370,100,'Kampfstil','','#3a2a50',()=>{vonWo='leiter';schulAuf()});knopf(1772,940,380,100,'Aussehen','','#3a2a50',geh('schmuck'));return}
 if(ST_==='gottda'){gottS();return}if(ST_==='ligam'){dunkel(.8);ligaMS();return}
 if(ST_==='beute'){dunkel(.82);const g=TU.G[TU.br],B=TU.B,end=g.ende;text(end?(TU.I.r?TU.I.n+' ist besiegt!':TU.I.letzt?TU.I.F.n+': geschafft!':TU.I.n+' ist gewonnen!'):g.n+' ist besiegt',1136,92,gr_(TU.I.n+' ist gewonnen!',72,2100),'center');const gz=TU.pracht?(TU.dazu&&!TU.dazu.length?'Du hast alle Stücke schon. Seine Farben kommen dazu.':'Was du noch nicht hattest, gehört jetzt dir.'):!B.length?'Du hast schon alles, was es hier gibt.':TU.waffe?`Seine Waffe gehört dir: ${teilD(TU.waffe).n}. Nimm noch ein Stück dazu.`:'Nimm dir ein Stück. Es liegt dann bei Ausrüstung und Aussehen.';const z0=(TU.lohn?`+${TU.lohn} Münzen${TU.tok?', +'+TU.tok+' Token':''}.  `:'')+gz;text(z0,1136,152,gr_(z0,42,2100),'center','#ffe28a','#f0902c');
  const sp=4,w=460,h=340,n=B.length;B.forEach((v,i)=>{const re=i/sp|0,m=re?n-sp:Math.min(n,sp),x=1136-(m*(w+24)-24)/2+(i%sp)*(w+24),y=190+re*(h+22),da=0,m_='';karte(x,y,w,h,v,wahlB===i,TU.pracht?null:da?()=>sagt('Dieses Stück hast du schon.'):()=>{wahlB=i},{grau:da,marke:m_})});
  if(TU.pracht){knopf(1136,972,440,100,'Weiter','',null,()=>nimm(null));return}if(wahlB>=0){const t='Nehmen: '+teilD(B[wahlB]).n;knopf(1330,972,680,100,t,'',null,()=>nimm(B[wahlB]))}knopf(wahlB>=0?730:1136,972,440,100,B.length?'Lieber 60 Münzen':'60 Münzen nehmen','','#3a2a50',()=>nimm(null));return}
 if(ST_==='tot'){dunkel(.66);text('Du bist gefallen',1136,330,130,'center','#ffc0b0','#d83028');text(A.ende.wie+' in Kampf '+(TU.r+1)+' von '+Math.max(3,TU.r+1)+'. Das Kapitel bleibt offen.',1136,430,46,'center','#f0e0c8','#c8a070');knopf(586,680,480,140,'Noch einmal','gleicher Gegner',null,kampf);knopf(1136,680,480,140,'Ausrüstung','umrüsten','#3a2a50',()=>{vonWo='leiter';ST_='ruest';scY=0});knopf(1136,860,480,110,'Kampfstil','','#3a2a50',()=>{vonWo='leiter';schulAuf()});knopf(1686,680,480,140,'Halle','du kannst später weiter','#3a2a50',zur('halle'));return}
 if(ST_==='sieg'){const I=TU.I;dunkel(.55);if(I.r){text('Der Tag gehört dir!',1136,360,130,'center','#fff4d0','#e0a860');text('Morgen wartet jemand anderes.',1136,470,46,'center','#f0e0c8','#c8a070');knopf(1136,700,500,140,'Weiter','',null,zur('halle'));return}const l=TU.l,nx=I.F.k[l.k+1];if(nx){text('Kapitel geschafft',1136,180,90,'center','#fff4d0','#e0a860');text('Die Reise geht weiter',1136,244,42,'center','#f0e0c8','#c8a070');kasten(586,290,1100,440,'#140c18',I.F.c,6);const k=kulisse(nx);if(k){X.imageSmoothingEnabled=false;X.drawImage(k,0,20,200,80,586,290,1100,440)}const v=X.createLinearGradient(0,470,0,730);v.addColorStop(0,'rgba(20,12,24,0)');v.addColorStop(1,'rgba(20,12,24,.95)');X.fillStyle=v;X.fillRect(586,470,1100,260);text(nx.j,1136,610,50,'center','#ffe9a0','#e0b040');text(nx.o,1136,662,gr_(nx.o,54,1040),'center');text(nx.s,1136,706,gr_(nx.s,32,1040),'center','#f0e0c8','#c8a070');knopf(1136,830,620,130,'Weiterreisen','Kapitel '+(l.k+2)+' von '+I.F.k.length,null,()=>neuesT(l.f,l.k+1));knopf(586,830,400,110,'Karte','','#3a2a50',()=>{fzW=l.f;ST_='reise';scroll=cl(l.k*KR_-700,0,1e5);scroll=cl(scroll,0,scQ())});knopf(1686,830,400,110,'Halle','','#3a2a50',zur('halle'));return}
  text('Der Feldzug ist vorbei!',1136,320,120,'center','#fff4d0','#e0a860');text(I.F.n,1136,410,60,'center',tn_(I.F.c,.5),tn_(I.F.c,.2));text(TU.G[3]?TU.G[3].n+' lässt dich gewinnen. Oder tut so.':`Von ${I.F.k[0].j} bis ${I.F.k[I.F.k.length-1].j}. ${fertigF()} von ${FELDZUG.length} Reisen hast du hinter dir.`,1136,490,42,'center','#f0e0c8','#c8a070');knopf(836,680,500,140,'Nächste Reise','','#3a2a50',()=>{ST_='wahl';scroll=0});knopf(1436,680,500,140,'Halle','',null,zur('halle'));return}}
function bild(t){if(!AN)return;requestAnimationFrame(bild);fnr++;const d=Math.min(.05,(t-letzt)/1000||0);letzt=t;pvD=d;if(ST_!=='kampf')vt+=d;X.setTransform(1,0,0,1,0,0);if(ST_==='lade'||ST_==='warte'){X.fillStyle='#0c0810';X.fillRect(0,0,2272,1048);text('Einen Moment',1136,540,60,'center');return}if(ST_==='kampf'&&!A.halt){zeitR+=d;let n=0;while(zeitR>=1/60-1e-4&&n<4){schritt(1/60);zeitR-=1/60;n++}if(n===4)zeitR=0}
 if(['kampf','leiter','ligam','beute','gottda','tot','sieg'].includes(ST_)){if(ST_!=='kampf'){A.Z=[];A.tx=null}bildA()}{const k=eng();if(SR>0&&imMenue()){const fr=X.fillRect,vf=X.setTransform.bind(X);X.fillRect=function(a,b,c,d){if(a===0&&b===0&&c===2272&&d===1048){X.save();vf(1,0,0,1,0,0);fr.call(X,0,0,2272,1048);X.restore()}else fr.call(X,a,b,c,d)};if(!['kampf','leiter','ligam','beute','gottda','tot','sieg'].includes(ST_))hinter();X.save();X.translate(1136,524);X.scale(k,k);X.translate(-1136,-524);HGz=1;try{seite()}finally{HGz=0;X.restore();delete X.fillRect}}else seite()}if(ST_==='kampf'&&!A.ende&&!A.halt&&A.steuer)text('ii',1136,120,34,'center','#fff4d0','#e0a860',.6);if(ST_==='kampf'&&A.halt===2)hilfeS();else if(ST_==='kampf'&&A.halt){X.fillStyle='rgba(10,5,12,.75)';X.fillRect(0,0,2272,1048);text('Pause',1136,230,130,'center');empS();knopf(1136,900,500,110,'Steuerung zeigen','','#3a2a50',()=>{A.halt=2});knopf(836,390,500,140,'Weiter','',null,()=>{A.halt=0});knopf(1436,390,500,140,'Aufgeben',TU&&TU.liga?'Match bleibt offen':'du kannst später weiter','#3a2a50',()=>{ST_=TU&&TU.liga?'ligam':'leiter';A.steuer=0;HOST.musik(-1)})}
 if(ST_==='kampf'&&A.ende&&A.ende.z>2.4)text('Tippe zum Weitergehen',1136,900,44,'center','#f0e0c8','#c8a070',.6+.4*Math.sin(t/250));if(meldZ>0){meldZ-=d;const g=gr_(meld_,42,1500);X.font=g+'px Deliverance, serif';const w=X.measureText(meld_).width+90;kasten(1136-w/2,118,w,86,'#241640','#ffe28a');text(meld_,1136,176,g,'center')}}
let bereit=null;async function vor(){const [tp,b]=await HOST.teile();TP=tp;BOGEN=b;waffenListe()}
async function auf(){AN=true;CV.style.display='block';passe();ST_='lade';letzt=performance.now();requestAnimationFrame(bild);await(bereit||(bereit=vor().catch(e=>{bereit=null;throw e})));standAuf(HOST.stand());ST_='halle';spiele=HOST.ton;const lz=ligaWoche();if(lz.letzt&&lz.letzt.neu){lz.letzt.neu=0;merk();sagt(`Liga der letzten Woche: Platz ${lz.letzt.p}, +${lz.letzt.g} Münzen`)}}
function zu(){AN=false;CV.style.display='none';FI.clear();zieht=null;merk();for(const k in SZC)delete SZC[k];for(const k in TH)delete TH[k];for(const k in VS)delete VS[k];SZ=null;FK={};FKn=0;for(const k in KC)delete KC[k];TU=null}
// ================================================================ Aussehen, aufgeraeumt: oben die Gruppe, darunter der Platz, darunter ein Filter
const GRUP=[['Rüstung',['he','ru','oa','ua','be','ro']],['Umhang und Waffen',['ma','rueck','guert']],['Schmuck',['kr','mk','sp']],['Bizarres',['ge','si']],['Gesicht',[]]];
Object.assign(PLATZ,ZPL);let grup=0,filt=0;
const istZ=s=>s in ZPL,filtF=s=>istZ(s)?[['Alle',()=>1],['Verdient',z=>ziHab(z.k)],['Noch offen',z=>!ziHab(z.k)],...GRAD.map(([n],g)=>[n,z=>z.g===g]).filter((q,g)=>ZIL.some(z=>z.s===s&&z.g===g))]:s==='ma'?[['Alle',()=>1]]:s==='rueck'||s==='guert'?[['Alle',()=>1],...Object.keys(ART).filter(k=>lager(s,1).some(v=>artK(zerl(v).k)===k)).map(k=>[ART[k].p,v=>artK(zerl(v).k)===k])]:[['Alle',()=>1],...RUA.map((n,i)=>[n,v=>ruArt(teilD(v).b)===i&&!/^[GMRL]/.test(zerl(v).o)]),['Prachtstücke',v=>/^[GMRL]/.test(zerl(v).o)]];
// Vorschau eines Schmuckstuecks an der eigenen Figur
const ZVB={};function zierVorsch(z){const k=z.k+HBk;if(ZVB[k]!==undefined)return ZVB[k];if(zierVorsch.f===fnr)return null;zierVorsch.f=fnr;const n=Object.keys(ZVB);if(n.length>70)for(const q of n)delete ZVB[q];const s=sd,v0=vt;vt=3.3;let b;try{const L=Object.assign(ich(),{z:{[z.s]:z.id}});if(z.s==='mk')L.k=Object.assign({},L.k,{he:'-'});if(z.s==='si')b=siegVorsch(L);else{const g=z.s==='ge',i=bildnis(L,170,164,1);b=document.createElement('canvas');b.width=g?170:z.s==='kr'?76:66;b.height=g?164:z.s==='kr'?72:60;b.getContext('2d').drawImage(i,g?0:z.s==='kr'?46:52,g?0:z.s==='kr'?22:42,b.width,b.height,0,0,b.width,b.height)}}catch(e){console.warn(e);b=0}sd=s;vt=v0;return ZVB[k]=b}
function siegVorsch(L){const alt=A,z0=vt;neu(L,'',Object.assign(rotBoss(3),{z:null}),'',{});const [P,Z]=A.F;A.start=0;A.film=1;Z.x=P.x+140;tod(Z,P,'');const t=ton;for(let i=0;i<150;i++){klein(1/60);if(i>60&&i%6===0){S.save();S.setTransform(1,0,0,1,0,0);S.beginPath();S.rect(0,0,0,0);S.clip();siegBild(0);siegBild(1);S.restore()}}A.cam=P.x-W/2+70;S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,S0.width,S0.height);S.setTransform(Q,0,0,Q,0,0);S.imageSmoothingEnabled=false;S.save();S.translate(-fr(A.cam),0);A.ende.z=2.9;siegBild(0);male(Z);male(P);siegBild(1);S.restore();const c=document.createElement('canvas');c.width=230;c.height=S0.height;c.getContext('2d').drawImage(S0,S0.width/2-115|0,0,230,S0.height,0,0,230,S0.height);A=alt;vt=z0;return c}
function zierKarte(x,y,w,h,z){const da=ziHab(z.k),an=(STAND.zk||{})[z.s]===z.id,[gn,gc]=GRAD[z.g];kasten(x,y,w,h,an?'#3a1c1e':da?'#21162a':'#151018',an?'#ffe28a':da?gc:'#4a4048',an?5:3);const b=zierVorsch(z);if(b){X.save();X.beginPath();X.rect(x,y,w,h-92);X.clip();X.imageSmoothingEnabled=false;const s=Math.min((w-8)/b.width,(h-96)/b.height)*(z.s==='ge'||z.s==='si'?1.12:1);if(!da)X.globalAlpha=.32;X.drawImage(b,x+(w-b.width*s)/2,y+h-94-b.height*s+(z.s==='ge'?4:0),b.width*s,b.height*s);X.restore()}
 text(z.n,x+w/2,y+h-60,gr_(z.n,32,w-20),'center',da?'#fff4d0':'#a09088',da?'#e0a860':'#6a5a50');if(da)text(gn,x+w/2,y+h-24,26,'center',gc,gc);else{const s=Math.min(z.bn,zStand(z.bk)),t=BEDT[z.bk](z.bn);text(t,x+w/2,y+h-28,gr_(t,24,w-18),'center','#d8c8b8','#a89078');X.fillStyle='#2c1016';X.fillRect(x+16,y+h-18,w-32,9);X.fillStyle=gc;X.fillRect(x+16,y+h-18,(w-32)*s/z.bn,9)}
 if((STAND.zn||{})[z.k]){X.fillStyle='#e03828';X.beginPath();X.arc(x+w-18,y+18,12,0,7);X.fill()}
 tipp(x,y,w,h,()=>{if(!da){sagt(`${BEDT[z.bk](z.bn)}: ${Math.min(z.bn,zStand(z.bk))} von ${z.bn}`);return}delete(STAND.zn||{})[z.k];STAND.zk=STAND.zk||{};if(an)delete STAND.zk[z.s];else{STAND.zk[z.s]=z.id;sagt(z.t)}merk()})}
function aussehenS(){oben('Aussehen',zur(vonWo));grup=Math.min(grup,3);const SL=GRUP[grup][1],Z=STAND.k;if(!SL.includes(reit)){reit=SL[0];filt=0}held(330,900,4.0);text('So siehst du aus, egal was du trägst.',330,962,34,'center','#f0e0c8','#c8a070');text(istZ(reit)?'Nochmal antippen legt es ab.':'Nochmal antippen wechselt die Farbe.',330,1004,32,'center','#d8c8b8','#a89078');
 const x0=664,B=1576,zN=STAND.zn||{};
 GRUP.forEach(([t,L],i)=>{const w=B/5-10,x=x0+i*(B/5),an=i===grup;kasten(x,146,w,84,an?'#6a2a24':'#241a30',an?'#ffe28a':'#6a5438');text(t,x+w/2,202,gr_(t,40,w-20),'center');tipp(x-4,142,w+8,92,()=>{if(i===4){ST_='gesicht';return}grup=i;reit=GRUP[i][1][0];filt=0;scY=0});if(L.some(s=>istZ(s)?ZIL.some(z=>z.s===s&&zN[z.k]):lager(s,1).some(q=>STAND.neu[q]))){X.fillStyle='#e03828';X.beginPath();X.arc(x+w-14,160,12,0,7);X.fill()}});
 SL.forEach((s,i)=>{const w=B/SL.length-10,x=x0+i*(B/SL.length),an=s===reit;kasten(x,248,w,80,an?'#5a2420':'#1e1424',an?'#ffe28a':'#6a5438');const v=istZ(s)?null:Z[s],m=v&&v!=='-';if(m)malIcon(v,x+8,254,56,66);text(PLATZ[s],x+(m?70:0)+(w-(m?70:0))/2,302,gr_(PLATZ[s],38,w-(m?84:20)),'center');tipp(x-4,244,w+8,88,()=>{reit=s;filt=0;scY=0});if(istZ(s)&&ZIL.some(z=>z.s===s&&zN[z.k])){X.fillStyle='#e03828';X.beginPath();X.arc(x+w-14,262,11,0,7);X.fill()}});
 const FL=filtF(reit);filt=Math.min(filt,FL.length-1);if(FL.length>1)FL.forEach(([t],i)=>{const w=Math.min(300,B/FL.length)-10,x=x0+i*Math.min(300,B/FL.length),an=i===filt;kasten(x,346,w,62,an?'#4a3a18':'#191220',an?'#ffe28a':'#4a3c30',2);const gr=GRAD.find(g=>g[0]===t);text(t,x+w/2,388,gr_(t,32,w-14),'center',gr?gr[1]:'#fff4d0',gr?gr[1]:'#e0a860');tipp(x-4,342,w+8,70,()=>{filt=i;scY=0})});
 const y0=FL.length>1?428:350,H_=1036-y0,sp=5,w=B/sp-14,h=istZ(reit)?(reit==='si'?300:290):['rueck','guert'].includes(reit)?290:256,fn=FL[filt][1];
 const L=istZ(reit)?ZIL.filter(z=>z.s===reit&&fn(z)).sort((a,b)=>ziHab(b.k)-ziHab(a.k)||a.g-b.g):lager(reit,1).filter(fn),K=[];if(!istZ(reit)&&!filt){K.push([null,SL===GRUP[0][1]?'Wie Rüstung':'Nichts']);if(reit==='he')K.push(['-','Kein Helm zeigen'])}
 const alle=[...K,...L],ges=Math.ceil(alle.length/sp)*(h+18);scMax=Math.max(0,ges-H_);scY=cl(scY,0,scMax);X.save();X.beginPath();X.rect(x0-12,y0-10,B+24,H_+20);X.clip();
 alle.forEach((q,i)=>{const x=x0+(i%sp)*(w+14),y=y0+(i/sp|0)*(h+18)-scY;if(y>y0+H_||y+h<y0)return;const n0=KNO.length;if(i<K.length){const an=(Z[reit]||null)===q[0];kasten(x,y,w,h,an?'#3a1c1e':'#21162a',an?'#ffe28a':'#6a5438');text(q[1],x+w/2,y+h/2+12,gr_(q[1],38,w-30),'center');tipp(x,y,w,h,()=>{if(q[0])Z[reit]=q[0];else delete Z[reit];merk()})}else if(istZ(reit))zierKarte(x,y,w,h,q);else{const an=Z[reit]===q;karte(x,y,w,h,q,an,()=>{const F=farbV(q);if(an&&F.length>1){const n=F[(F.indexOf(q)+1)%F.length];STAND.fa[formV(q)]=n;trage(n,1);sagt('Farbe: '+HERK(zerl(n).o))}else trage(q,1)},{farb:farbV(q).length})}const k=KNO[n0];if(k){const a=Math.max(k.y,y0-10),b=Math.min(k.y+k.h,y0+H_+10);k.y=a;k.h=b-a}});X.restore();
 if(!L.length)text('Hier ist noch nichts.',x0+B/2,y0+300,44,'center','#d8c8b8','#a89078');if(scMax>0){X.fillStyle='rgba(216,176,96,.25)';X.fillRect(2252,y0,8,H_);X.fillStyle='#d8b060';X.fillRect(2250,y0+(H_-120)*(scY/scMax),12,120)}}
// ---- Die eigene Figur im Menue bewegt sich, sobald sie etwas Lebendiges traegt
let HF_=null;const heldV=held;held=function(x,y,z){const L=ich(),k=JSON.stringify(L);if(!L.z||!Object.keys(L.z).some(s=>s!=='si')||x<0){heldV(x,y,z);return}if(!HF_||HF_.k!==k){heldV(-999,0,1);const a=A,s=sd;neu(L,'',L,'',{});const F=A.F[1],c=document.createElement('canvas');c.width=190;c.height=164;F.x=600;F.f=1;const h=hand_(0,0,F.fs);F.hx=h[0];F.hy=h[1];F.phi=h[2]*R_;HF_={k,F,c,n:0};A=a;sd=s}
 if(HF_.n++%2===0){const F=HF_.F,c=HF_.c,q=c.getContext('2d'),s=sd;F.pose();S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,S0.width,S0.height);S.setTransform(Q,0,0,Q,0,0);S.imageSmoothingEnabled=false;male(F);q.clearRect(0,0,190,164);q.drawImage(S0,600*Q-95|0,G*Q+4-164|0,190,164,0,0,190,164);sd=s}X.imageSmoothingEnabled=false;X.drawImage(HF_.c,x-95*z,y-160*z,190*z,164*z)};
// ---- Gesicht mit grossen Knoepfen
gesichtS=function(){oben('Gesicht',zur(vonWo));const g=STAND.g,V=volk(g),b=kopfBild(g);X.imageSmoothingEnabled=false;kasten(60,150,520,640,'#2c2438','#6a5438');X.save();X.beginPath();X.rect(60,150,520,640);X.clip();const z=12,mx=300,my=450;X.drawImage(b,mx-36*z,my-28*z,b.width*z,b.height*z);if(g.l){const c=glF(g),n=parseInt(c.slice(1),16),q=[n>>16,n>>8&255,n&255],x=mx+(V.au[0]+11.5-36)*z,y=my+(V.au[1]+6.5-28)*z,r=[0,82,128,142,226][g.l],v=X.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(${q},.5)`);v.addColorStop(1,`rgba(${q},0)`);X.globalCompositeOperation='lighter';X.fillStyle=v;X.fillRect(x-r,y-r,2*r,2*r)}X.restore();
 knopf(186,900,252,140,'Würfeln','',null,()=>{sd=Math.random()*1e9|0;const q=g.v?herkunft(100+g.v):gesichtZufall();q.g=g.g;STAND.g=q;merk()});const hz=STAND.k.he||STAND.t.he;knopf(454,900,252,140,hz==='-'||!hz?'Helm zeigen':'Helm ab','','#3a2a50',()=>{if(hz==='-'||!hz)delete STAND.k.he;else STAND.k.he='-';merk();sagt(STAND.k.he==='-'?'Dein Gesicht ist jetzt zu sehen. Der Helm schützt trotzdem.':'Der Helm ist wieder zu sehen.')});
 const x0=640,B=1600;['Volk','Gesicht','Farben','Bemalung','Kleidung'].forEach((t,i)=>{const an=geS===i,w=B/5-12,x=x0+i*B/5;kasten(x,150,w,100,an?'#6a2a24':'#21162a',an?'#ffe28a':'#6a5438');text(t,x+w/2,216,gr_(t,48,w-20),'center');tipp(x-6,144,w+12,112,()=>{if(i===4){ST_='schmuck';scY=0}else geS=i})});
 const zeile=(i,n,w,m,k,fn)=>{const y=276+i*126;text(n,x0,y+66,gr_(n,48,290));knopf(x0+390,y+52,176,104,'‹','','#3a2a50',()=>fn(-1));kasten(x0+492,y,700,104,'#21162a','#6a5438');text(w,x0+842,y+68,gr_(w,50,660),'center');tipp(x0+492,y,700,104,()=>fn(1));knopf(x0+1294,y+52,176,104,'›','','#3a2a50',()=>fn(1));text(`${k+1} von ${m}`,x0+1400,y+64,38,'left','#d8c8b8','#a89078')},wa=(i,n,k)=>{const m=GNAM[k].length,v=g[k]||0;zeile(i,n,GNAM[k][v],m,v,d=>{g[k]=(v+d+m)%m;merk()})},
 fa=(y,n,k,F,I)=>{text(n,x0,y+34,40);const L=I||F.map((_,j)=>j);L.forEach((j,q)=>{const x=x0+(q%13)*123,Y=y+48+(q/13|0)*96,an=(g[k]||0)===j;kasten(x,Y,106,78,F[j],an?'#ffffff':'#6a5438',an?8:3);tipp(x-8,Y-9,122,96,()=>{g[k]=j;merk()})});return y+52+Math.ceil(L.length/13)*96};
 if(geS===0){GNAM.v.forEach((n,i)=>{const w=B/5-14,x=x0+(i%5)*B/5,y=268+(i/5|0)*216,an=(g.v||0)===i;kasten(x,y,w,200,an?'#3a1c1e':'#21162a',an?'#ffe28a':'#6a5438');const p=VO_[i]||(VO_[i]=(()=>{const s=sd;sd=i*77+5;const q=i?herkunft(100+i):{f:0,h:1,s:1,hf:1};q.l=0;q.z=q.y=0;sd=s;return kopfBild(q)})());X.imageSmoothingEnabled=false;X.save();X.beginPath();X.rect(x,y,w,200);X.clip();X.drawImage(p,x+w/2-36*4,y+90-28*4,p.width*4,p.height*4);X.restore();text(n,x+w/2,y+188,gr_(n,36,w-14),'center');tipp(x-6,y-6,w+12,212,()=>{if((g.v||0)===i)return;sd=Math.random()*1e9|0;const q=i?herkunft(100+i):gesichtZufall();q.g=g.g;STAND.g=q;merk()})});zeile(5.2,'Statur',GNAM.g[g.g??1],3,g.g??1,d=>{g.g=((g.g??1)+d+3)%3;merk()})}
 else if(geS===1){let i=0;if(!g.v){const o=g.o||0;zeile(i++,'Herkunft',GHER[o][0],GHER.length,o,d=>{sd=Math.random()*1e9|0;const q=herkunft((o+d+GHER.length)%GHER.length);q.g=g.g;q.l=g.l;STAND.g=q;merk()})}if(!V.k)wa(i++,'Form','f');if(!V.k&&!V.ohneAuge)wa(i++,'Augen','e');wa(i++,'Leuchten','l');if(V.haar)wa(i++,'Haare','h');if(!V.tier)wa(i++,'Bart','b');if(V.tier)wa(i++,'Fell','m')}
 else if(geS===2){let y=262;y=fa(y,V.tier?'Fell':'Haut','s',GHAUT,V.s);y=fa(y,V.tier?'Zweite Farbe':'Haarfarbe','hf',GHAAR);fa(y,'Augenfarbe','a',GAUGE)}
 else if(V.tier)text('Fell und Schuppen nehmen keine Bemalung an.',1440,460,48,'center','#f0e0c8','#c8a070');else{wa(0,'Zeichen','z');fa(400,'Farbe dazu','p',GFARB);wa(2.35,'Zweites Zeichen','y');fa(700,'Farbe dazu','q',GFARB)}};
// ---- Nach dem Kampf: zaehlen, belohnen, zeigen
const ZQ=[];const weiterZ=weiter;weiter=function(){const P=A.F[0],Z=A.F[1],sieg=A.ende&&A.ende.sieger===P,w=A.ende&&A.ende.wie||'',g=TU&&!TU.liga&&TU.G[TU.r],s=zs_(),li=!!(TU&&TU.liga),tg=!!(TU&&TU.l&&TU.l.tag);
 zZahl('verl',Z.vsn||0);zZahl('arm',A.vArm||0);zZahl('bein',A.vBein||0);zZahl('bruch',A.brG||0);zZahl('kreuz',A.kreuzP||0);
 if(sieg){s.se=(s.se||0)+1;s.serie=Math.max(s.serie||0,s.se);if(P.blut>99&&!P.W.length)zZahl('ohne');if(/Verblutet|Ausgeblutet/.test(w))zZahl('verbl');if(/Kopf|Schädel|Gesicht|Hirn|Enthauptet|Helm|Kinn/.test(w))zZahl('kopf');if(/Enthauptet|Nacken durchgehackt/.test(w)||Z.T.kopf.ab)zZahl('enth');if(/Hälften|gespalten|Stücke|Zerfetzt|durchgehackt|bis zur Hüfte/.test(w))zZahl('halb');if((A.durchbohrt||0)||/durchbohrt|Aufgespießt|durchstochen|genagelt|Hirn/.test(w))zZahl('stich');const q=Z.L&&Z.L.g&&VOLK[Z.L.g.v||0];if(q&&q.tier)zZahl('tier');if(g&&g.ende)zZahl('boss');if(li)zZahl('liga');if(g&&g.ende&&tg)zZahl('tag')}else{s.se=0;zZahl('verlor')}
 const Lz=g&&g.L&&g.L.z;weiterZ();if(sieg&&Lz&&Math.random()<(g.ende?.4:.1))for(const k in Lz){const q=ZIER[k+':'+Lz[k]];if(q&&ziGib(q.k)){ZQ.push([q,'Von '+g.n]);break}}for(const q of ziPruef())ZQ.push([q,BEDT[q.bk](q.bn)]);merk()};
const seiteZ=seite;seite=function(){seiteZ();if(!ZQ.length||!['beute','sieg','gottda','leiter','ligam','tot','halle'].includes(ST_)||meldZ>0){seite.t=vt;return}KNO.length=0;const [z,wo_]=ZQ[0],[gn,gc]=GRAD[z.g];X.fillStyle='rgba(8,4,10,.86)';X.fillRect(0,0,2272,1048);kasten(686,110,900,770,'#1c1226',gc,8);text('Neu beim Aussehen',1136,196,52,'center');X.save();X.beginPath();X.rect(686,220,900,420);X.clip();const b=zierVorsch(z);if(b){const s=Math.min(860/b.width,420/b.height);X.imageSmoothingEnabled=false;X.drawImage(b,1136-b.width*s/2,640-b.height*s,b.width*s,b.height*s)}X.restore();text(z.n,1136,712,gr_(z.n,68,840),'center');text(gn+'  ·  '+ZPL[z.s],1136,760,38,'center',gc,gc);text(z.t,1136,808,gr_(z.t,36,840),'center','#f0e0c8','#c8a070');text(wo_,1136,850,gr_(wo_,30,840),'center','#c8b8a8','#988878');knopf(936,964,360,110,'Anlegen','',null,()=>{if(vt-(seite.t||0)<.4)return;STAND.zk=STAND.zk||{};STAND.zk[z.s]=z.id;delete STAND.zn[z.k];ZQ.shift();merk()});knopf(1336,964,360,110,'Weiter','','#3a2a50',()=>{if(vt-(seite.t||0)>=.4)ZQ.shift()})};
const gegnerZ=gegnerliste;gegnerliste=function(l){const L=gegnerZ(l);for(const g of L)if(!g.gott&&!(g.L.z))zierGegner(g.L,l.lv||0,g.ende);return L};
const halleZ=halle;halle=function(){for(const q of ziPruef())ZQ.push([q,BEDT[q.bk](q.bn)]);halleZ()};
// ================================================================ Die eigene Duellfigur als Laufbilder fuers Hauptspiel: gleiche Teile, gleiche Farben, neu gestellt
const LAUFK=.215,OA_=46,UA_=68;
const knick=(a,z,l1,l2,vor)=>{let dx=z[0]-a[0],dy=z[1]-a[1],d=hyp(dx,dy);const m=l1+l2-.5;if(d>m){dx*=m/d;dy*=m/d;d=m}const b=Math.atan2(dx,dy),u=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*Math.max(d,Math.abs(l1-l2)+1)),-1,1)),w=b+u*vor;return [a,[a[0]+Math.sin(w)*l1,a[1]+Math.cos(w)*l1],[a[0]+dx,a[1]+dy]]};
// Ein Laufschritt: Fuss vorn aufsetzen, nach hinten ziehen, Ferse hoch, wieder vor
const lauf_=p=>{p=((p%1)+1)%1;if(p<.42){const q=p/.42;return [58-122*q,0]}const q=(p-.42)/.58;return [-64+122*(q*q*(3-2*q)),-Math.sin(Math.PI*Math.pow(q,.8))*66]};
function laufHaltung(a,i,n){const u=i/Math.max(1,n-1),g=(p,lean=12,h=0)=>({hip:[0,-128-Math.abs(Math.sin(p*6.2832))*9-h],lean,f1:lauf_(p),f2:lauf_(p+.5),kopf:-lean*.6,p});
 if(a.startsWith('r_'))return g(i/n);if(a==='steh')return {hip:[0,-133+Math.sin(i/n*6.283)*1.2],lean:2,f1:[24,0],f2:[-26,0],kopf:0,p:0};
 if(/^[bl]\d$/.test(a)){const k=+a[1],s=Math.sin(Math.min(1,u*1.6)*Math.PI);return g(.06+u*.72+(k%2?.5:0),12+(k%2?-6:8)*s)}
 if(a==='sprung')return {hip:[0,-140],lean:8,f1:[46-10*u,-58+14*u],f2:[-46,-26-12*u],kopf:-6,p:u};if(a==='fall')return {hip:[0,-136],lean:4,f1:[34,-16-6*Math.sin(u*6)],f2:[-40,-34+6*Math.sin(u*6)],kopf:6,p:u};
 if(a==='dopp')return {hip:[0,-146],lean:-26-8*Math.sin(u*3),f1:[44,-70],f2:[58,-104],kopf:10,p:u};
 let t=Math.min(1,u*1.35);t=t*t*(3-2*t);return {hip:[-48*t,-132+104*t],lean:-82*t,f1:[4+70*t,-4],f2:[-6+112*t,-6-24*Math.sin(t*3)*t],kopf:16*t,p:u,t}}
// Dunkle Kontur um den vorderen Arm, damit er sich vom Rumpf abhebt
function umriss(F,k,a,b){const i=F.P[k];if(!i)return;const D=F.du_||(F.du_={});if(!D[k]){D[k]=kopie(i);const x=D[k].getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle='#120e18';x.fillRect(0,0,i.width,i.height)}F.P[k]=D[k];const r=4.6;for(const [x,y] of[[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])teil(F,k,[a[0]+x,a[1]+y],[b[0]+x,b[1]+y]);F.P[k]=i}
function laufTeile(F,H,hand,h2,vorn){const N={},w=H.lean*R_,gr=1;N.hip=H.hip;N.hals=[N.hip[0]+Math.sin(w)*86,N.hip[1]-Math.cos(w)*86];N.sh=[N.hip[0]+Math.sin(w)*70+4,N.hip[1]-Math.cos(w)*70];const kw=w+H.kopf*R_;N.kopf=[N.hals[0]+Math.sin(kw)*70,N.hals[1]-Math.cos(kw)*70];N.hand=hand;N.wd=[0,-1];
 if(vorn){const A1=knick([N.sh[0]-6,N.sh[1]],hand,OA_,UA_,-1);capeSchulter(F,N,A1);N.A1=A1;umriss(F,'oa1',A1[0],A1[1]);umriss(F,'ua1',A1[1],A1[2]);teil(F,'oa1',A1[0],A1[1]);teil(F,'ua1',A1[1],A1[2]);zierSchulter(F,N);return}
 const a=[N.hip[0],N.hip[1]+4],B=[knick([a[0]+4,a[1]],H.f2,60,82,1),knick([a[0]-3,a[1]],H.f1,60,82,1)],A2=knick([N.sh[0]+10,N.sh[1]+2],h2,OA_,UA_,-1);
 {const z=F.L&&F.L.z;if(z){N.A1=[N.sh,N.sh,N.sh];N.A2=A2;const g=z.ge;z.ge=null;zierHinten(F,N);z.ge=g}}const C_=capeVon(F);if(C_){const p=capeP(N),K=[],w0=H.t?.5+H.t*.6:.62-.2*C_.g+.18*Math.sin(H.p*6.283);for(let i=0;i<=CN;i++){const u=i/CN,w=w0+.34*Math.sin(H.p*12.566-u*3.2)*u;K.push(i?[K[i-1][0]-Math.sin(w)*C_.L/CN,Math.min(-6,K[i-1][1]+Math.cos(w)*C_.L/CN)]:p.a.slice())}capeHinten(F,N,K)}else if(F.P.ma){const z=H.t?0:Math.sin(H.p*12.566)*10;teil(F,'ma',[N.hals[0]-8,N.hals[1]+12],[N.hals[0]-78-z*.4,N.hals[1]+(H.t?90:118)+z])}if(F.P.rw)teil(F,'rw',[N.hals[0]-18,N.hals[1]-4],[N.hip[0]-46,N.hip[1]-10],1);teil(F,'oa2',A2[0],A2[1]);teil(F,'ua2',A2[1],A2[2]);
 B.forEach((b,j)=>{const s=j?1:2;teil(F,'os'+s,b[0],b[1]);if(F.P['fu'+s]){const q=Math.atan2(b[2][0]-b[1][0],b[2][1]-b[1][1])*.35;teil(F,'fu'+s,b[2],[b[2][0]+Math.sin(q)*30,b[2][1]+Math.cos(q)*30])}teil(F,'us'+s,b[1],b[2])});
 teil(F,'ru',N.hip,N.hals,1);teil(F,'ro',[N.hip[0],N.hip[1]-10],[N.hip[0]-10+Math.sin(H.p*12.566)*8,N.hip[1]+60]);if(F.P.gw)teil(F,'gw',[N.hip[0]+12,N.hip[1]-2],[N.hip[0]-44,N.hip[1]+72],1);capeVorn(F,N);teil(F,F.hz?'he':'ko',N.hals,N.kopf,1);N.A1=N.A1||[N.sh,N.sh,N.sh];N.A2=A2;zierKopf(F,N)}
const fertigD=()=>bereit||(bereit=vor().catch(e=>{bereit=null;throw e}));
// Welt der Laufbilder nach dem Muster J (Bewegungen und Handbahn einer Hauptspielfigur). halt: nur die gebrauchte Laufhaltung
async function figurBogen(J,halt,wer){await fertigD();if(!STAND||!AN)standAuf(HOST.stand());const alt=A,s0=sd;{const l=wer==='kerze'?kerzL():ich();neu(l,'',l,'',{})}const F=A.F[0];F.sw_=null;A=alt;sd=s0;const AL=[],a_={};for(const a in J.a){if(a[1]==='_'&&a!==halt)continue;const [s,c]=J.a[a];a_[a]=[AL.length,c];for(let i=0;i<c;i++)AL.push([a,i,c,J.w[s+i]])}for(const a in J.a)if(a[1]==='_'&&a!==halt)a_[a]=a_[halt];
 const n=AL.length,BW_=118,HX=59,GY=140,R=[],zv=3,q_=LAUFK/Q;let puff=[];
 const leeren=()=>{if(!puff.length)return;const D=S.getImageData(0,0,S0.width,S0.height),W_=S0.width;puff.forEach((ziel,k)=>{// verkleinern: Mittel der Flaeche, dann die naechste echte Farbe
   const b=Math.ceil(BW_*q_),h=Math.ceil(S0.height*q_),o=new Uint8ClampedArray(b*h*4);let x0=b,y0=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<b;x++){const X0=x/q_,X1=(x+1)/q_,Y0=y/q_,Y1=(y+1)/q_;let r=0,g=0,l=0,w=0,ges=0;const C=[];for(let v=Y0|0;v<Y1&&v<S0.height;v++)for(let u=X0|0;u<X1&&u<BW_;u++){const f=(Math.min(X1,u+1)-Math.max(X0,u))*(Math.min(Y1,v+1)-Math.max(Y0,v));ges+=f;const p=(v*W_+k*BW_+u)*4;if(D.data[p+3]<128)continue;r+=D.data[p]*f;g+=D.data[p+1]*f;l+=D.data[p+2]*f;w+=f;C.push(p)}if(w<ges*.5)continue;r/=w;g/=w;l/=w;let m=1e9,e=0;for(const p of C){const d=(D.data[p]-r)**2+(D.data[p+1]-g)**2+(D.data[p+2]-l)**2;if(d<m){m=d;e=p}}const z=(y*b+x)*4;o[z]=D.data[e];o[z+1]=D.data[e+1];o[z+2]=D.data[e+2];o[z+3]=255;x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1)}
   if(x1<=x0){x0=y0=0;x1=y1=1}R[ziel]=[o,b,x0,y0,x1-x0,y1-y0]});puff=[];S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,S0.width,S0.height)};
 S.setTransform(1,0,0,1,0,0);S.clearRect(0,0,S0.width,S0.height);const W2=[],KZ=[];
 for(let v=0;v<2;v++)for(let k=0;k<n;k++){const [a,i,c,w]=AL[k],H=laufHaltung(a,i,c),le=H.lean*R_,sh=[H.hip[0]+Math.sin(le)*70+4,H.hip[1]-Math.cos(le)*70],t=H.t||0;let hd=[(w[4]?-w[0]:w[0])/LAUFK,-(w[1]+5)/LAUFK];if(a==='tod')hd=[sh[0]+40*(1-t)-30*t,Math.min(-8,sh[1]+70)];if(a==='steh')hd=[sh[0]+26,sh[1]+96];const sw=Math.sin((H.p+.25)*6.2832),h2=a==='tod'?[sh[0]-20*t,Math.min(-6,sh[1]+90)]:a==='dopp'||a==='sprung'?[sh[0]-52,sh[1]+30]:a==='steh'?[sh[0]+6,sh[1]+104]:[sh[0]+16+sw*62,sh[1]+64-Math.abs(sw)*22],A1=knick([sh[0]-6,sh[1]],hd,OA_,UA_,-1)[2];A1[1]=Math.min(A1[1],-4);
  if(!v){const m=w.slice();m[0]=Math.round((w[4]?-A1[0]:A1[0])*LAUFK*10)/10;m[1]=Math.round(-A1[1]*LAUFK*10)/10;W2.push(m)}
  S.setTransform(Q,0,0,Q,puff.length*BW_+HX,GY);S.imageSmoothingEnabled=false;S.save();S.beginPath();S.rect(-HX/Q,-GY/Q,BW_/Q,S0.height/Q);S.clip();F.AN={};laufTeile(F,H,A1,h2,v);if(!v&&wer==='kerze'&&F.AN.he){const o=kerzO(F,F.AN.he);KZ.push([o[0]*LAUFK,-o[1]*LAUFK])}S.restore();puff.push(v*n+k);if(puff.length===zv)leeren()}
 leeren();const I=R.map((_,i)=>i).sort((x,y)=>R[y][5]-R[x][5]),B=1000,T=[];let x=0,y=0,h=0;for(const i of I){const q=R[i];if(x+q[4]+1>B){x=0;y+=h+1;h=0}T[i]=[x,y,q[4],q[5],Math.round(HX*q_)-q[2],Math.round(GY*q_)-q[3]];x+=q[4]+1;h=Math.max(h,q[5])}
 const K={width:B,height:y+h+1,data:new Uint8ClampedArray(B*(y+h+1)*4)};R.forEach((q,i)=>{const t=T[i];for(let v=0;v<t[3];v++)K.data.set(q[0].subarray(((q[3]+v)*q[1]+q[2])*4,((q[3]+v)*q[1]+q[2]+t[2])*4),((t[1]+v)*B+t[0])*4)});return [Object.assign({},J,{a:a_,n,t:T,w:W2,cyl:.62,kz:KZ}),K]}
// Portraet: 0 ist die eigene Figur, 1 bis 8 sind die Goetter
async function portraet(k){await fertigD();if(!STAND||!AN)standAuf(HOST.stand());const c=k===9?bildnis(kerzL(),150,148,2):k?bildnis(gottL(k-1),132,148,2):bildnis(ich(),110,128,2),x=c.getContext('2d',{willReadFrequently:true}),D=x.getImageData(0,0,c.width,c.height).data;let a=1e4,b=1e4,e=0,f=0;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(D[(j*c.width+i)*4+3]>40&&j<c.height-3){a=Math.min(a,i);e=Math.max(e,i);b=Math.min(b,j);f=Math.max(f,j)}const o=document.createElement('canvas');o.width=e-a+1;o.height=f-b+1;o.getContext('2d').drawImage(c,-a,-b);return o}
const duellSchutz=()=>{if(!STAND)standAuf(HOST.stand());return werte(STAND.t).schutz};
HOST.innen=t=>eval(t);return {auf,zu,figurBogen,portraet,duellSchutz,flamme,schein,schwarmSchritt,schwarmBild}};
// ================================================================ Die Goetter aus dem Ritterduell als spielbare Figuren. Zahlen: Figur 55 bis 62, Waffe direkt nach den blossen Haenden
const GFIG=[
['Später','Die Zeit','spaeter','Ein Treffer zählt erst drei Sekunden später. Fünf Kills bis dahin, und er ist vergessen'],
['Unten','Die Schwere','unten','Bei der Landung fallen alle Gegner im Bild auf den Boden, alle 5 Sekunden'],
['Feierabend','Das Ende','feier','Alle 35 Kombotreffer hat jeder Gegner im Bild Feierabend'],
['Vielleicht','Der Zufall','zufall','Alle 12 Kombotreffer würfelt er: Münzen, Schutz, Herz, Welle, alles weg oder nichts'],
['Nachhall','Der Klang','nachhall','Jeder Hieb schlägt kurz danach noch einmal zu, etwas weiter'],
['Weitweg','Die Ferne','tuer','Alle 18 Kombotreffer geht er durch eine Tür: Nichts trifft ihn, was er berührt, stirbt'],
['Gegenüber','Das Ich','gegen','Wirft alle 14 Sekunden einen Treffer auf den Angreifer zurück'],
['Ohnehin','Das Schicksal','ohnehin','Ein Faden zieht ihn einmal je Welt aus einem Loch']];
const GWAFFE=[
['Kurz nach halb',[3,3,4],'Alle 15 Kombotreffer hält die Kombo eine Sekunde länger'],
['Was fallen wollte',[5,1,4],'Alle 10 Kombotreffer erschlägt es die nächsten drei Gegner am Boden'],
['Letztes Wachs',[4,2,4],'Alle 14 Kombotreffer löscht er die zwei nächsten Gegner aus'],
['Sieben Augen',[3,5,3],'Alle 9 Kombotreffer trifft er einen bis drei Gegner mehr'],
['Der stehende Ton',[3,4,3],'Alle 11 Kombotreffer läuft eine Klangwelle über alle Bahnen'],
['Der Umweg',[2,4,5],'Reicht so weit wie kaum eine andere Klinge'],
['Alle deine Gesichter',[4,3,3],'Alle 13 Kombotreffer erstarren die nächsten vier Gegner'],
['Die offene Nadel',[3,5,4],'Alle 8 Kombotreffer sticht sie auch den nächsten Gegner auf jeder Bahn']];
// Eine Figur fuer alles aus dem Ritterduell: Der Duellant sieht immer so aus, wie man dort gerade gekleidet ist. Besiegte Goetter sind seine Kostueme, jedes mit eigener Faehigkeit
const GSK=()=>SP.skin[55]||0;
function goetterRein(){if(IN.fig.length>55)return;GWAFFE.forEach(([n,s,t],i)=>IN.waf.push({n,s,t,k:'Götter',a:'',p:0,pl:-1,eig:55,gott:i,b:-1}));const f={n:'Der Duellant',e:'',sch:'',p:0,frei:0,auf:'Im Ritterduell einen der acht am Ende einer Reise besiegen',s:[[0,'Wie im Ritterduell',0],...GFIG.map((g,i)=>[i+1,g[0],1])],mv:''};Object.defineProperties(f,{k:{get:()=>GSK()?GFIG[GSK()-1][2]:'duell'},h:{get:()=>GSK()?GFIG[GSK()-1][1]:'Das bist du, in voller Rüstung'},t:{get:()=>GSK()?GFIG[GSK()-1][3]:'Alle 20 Kombotreffer eine Riposte gegen drei Gegner. Gute Rüstung aus dem Duell fängt je Welt einen Treffer ab'}});IN.fig.push(f);IN.fig.push({n:'Der Kerzenritter',h:'Licht für eine Welt ohne Sonne',e:'',sch:'',p:0,frei:1,k:'kerze',t:'Alle 20 Kombotreffer fängt eine Schicht Wachs den nächsten Treffer ab. Es hält immer nur eine Schicht',s:[[0,'Der Kerzenritter',0]],mv:''});
 // Aus acht einzelnen Figuren wird eine
 const alt=SP.kerze?[]:SP.frei.f.filter(i=>i>=55);if(alt.some(i=>i>55)||alt.length&&!Object.keys(SP.frei.s).some(k=>k.startsWith('55_'))){for(const i of alt)SP.frei.s['55_'+(i-54)]=1;SP.frei.f=SP.frei.f.filter(i=>i<55).concat(55);if(SP.fig>55){SP.skin[55]=SP.fig-54;SP.fig=55}else if(SP.fig===55)SP.skin[55]=1;sichern()}
 // Eigene Waffen der Figuren stehen jetzt hinten in der Liste an derselben Stelle wie vorher
 SP.kerze=1;if(!SP.frei.f.includes(56))SP.frei.f.push(56);bild('duellteile').catch(()=>{})}
function gottFrei(i){const k='55_'+(i+1);if(hatF(55)&&SP.frei.s[k])return;SP.frei.s[k]=1;freiF(55);sichern()}
{const v0=verletzt;verletzt=function(n=1,wo){const f=R.fk;if(!(R.inv>0)&&!R.ende){if(f==='spaeter'&&!R.schuld&&!R.faellig){R.schuld={t:3,n,k:R.toete};R.getr=(R.getr||0)+1;R.inv=1.2;ton('warnung',.4);meldeK('Später!');return true}
  if(f==='gegen'&&!(R.spT>0)){R.spT=14;R.inv=1.1;R.getr=(R.getr||0)+1;ton('schild',1);wackel(1);R.ring={t:0,y:R.y};blut(PX+30,G0-R.y-40,26,'#d8f4f4');const B=R.boss;if(B&&!B.tot&&wo!=='g')bossTreffer(R.WA.d*2,B.x,G0-B.z-50);else for(const e of naechste(2))toete(e,30);meldeK('Zurückgegeben!');return true}}return v0(n,wo)};
 const s0=stirb;stirb=function(a){if(a==='loch'&&R.fk==='ohnehin'&&!R.ende&&R.fadW!==R.w+'_'+R.kreis){R.fadW=R.w+'_'+R.kreis;hebe();R.vy=790;R.dopp=0;R.inv=1;R.fadT=.7;meldeK('Ohnehin!');return}return s0(a)};
 const l0=landeKraft;landeKraft=function(){l0();if(R.fk==='unten'&&!(R.untT>0)&&R.luftT>.2){const L=R.E.filter(e=>!e.z&&e.l&&ex(e)>PX+30&&ex(e)<W+10&&!loch(e.d));if(L.length){R.untT=5;wackel(1.2);ton('pauke',.7,.8);for(const e of L){R.PT.push(...staub(6).map(p=>(p.x+=ex(e)-PX,p)));e.l=0}meldeK('Runter!')}}};
 const k0=komboKraft;komboKraft=function(){k0();const k=R.kombo;if(!k)return;const g=n=>k%n===0,f=R.fk,w=R.wn,nimm=(L,s=30)=>{for(const e of L)toete(e,s)};
  if(f==='feier'&&g(35)){raeume();R.blitz2=.25;ton('glocke',.7,.7);meldeK('Feierabend!')}
  if(f==='tuer'&&g(18)){R.tuer=1.6;R.inv=1.6;ton('doppel',.8,.6);meldeK('Durch die Tür')}
  if(f==='zufall'&&g(12)){const z=1+(rnd()*6|0);ton('walze',.5);[()=>meldeK('Eins: nichts'),()=>{geld(PX+40,G0-R.y-60,0,3,0);meldeK('Zwei: Münzen')},()=>{R.schW=(R.schW||0)+1;meldeK('Drei: Schutz')},()=>{halbes();meldeK('Vier: halbes Herz')},()=>{schiess('welle',[0,1,2],{gr:3,weite:320});meldeK('Fünf: Welle')},()=>{raeume();wackel(1);meldeK('Sechs: alles weg')}][z-1]()}
  if(w==='Kurz nach halb'&&g(15))R.kt+=1;if(w==='Was fallen wollte'&&g(10)){nimm(R.E.filter(e=>!e.z&&!e.l&&ex(e)>PX&&ex(e)<W).slice(0,3),50);wackel(.8);ton('pauke',.5,.9)}if(w==='Letztes Wachs'&&g(14))nimm(naechste(2,PX+10));if(w==='Sieben Augen'&&g(9))nimm(naechste(1+(rnd()*3|0),PX+10));if(w==='Der stehende Ton'&&g(11)){schiess('welle',[0,1,2],{gr:3,weite:280});ton('glocke',.3,1.8)}if(w==='Alle deine Gesichter'&&g(13))versteinere(4);if(w==='Die offene Nadel'&&g(8))nimm([0,1,2].map(l=>naechste(9,PX+10,W).find(e=>e.l===l)).filter(Boolean))};
 const t0=kraftSchritt;kraftSchritt=function(dt){t0(dt);const f=R.fk;if(R.spT>0)R.spT-=dt;if(R.untT>0)R.untT-=dt;if(R.fadT>0)R.fadT-=dt;
  if(R.schuld){R.schuld.t-=dt;if(R.toete-R.schuld.k>=5){R.schuld=null;ton('gewinn',.5,1.3);meldeK('Vergessen!')}else if(R.schuld.t<=0){const n=R.schuld.n;R.schuld=null;R.faellig=1;R.inv=0;verletzt(n,'spaet');R.faellig=0}}
  if(R.tuer>0){R.tuer-=dt;for(const e of R.E)if(!e.z&&ex(e)>PX-24&&ex(e)<PX+44&&Math.abs(EB[e.l]-R.y-33)<52)toete(e,40);if(Math.random()<.7)R.PT.push({x:PX+rnd(-26,26),y:G0-R.y-rnd(80),vx:-60,vy:0,l:.5,c:wahl(['#a8b4e8','#ffffff','#5a68b0'])})}
  if(f==='nachhall'){if((R.hiebe||0)!==(R.hZ||0)){R.hZ=R.hiebe;R.hall={t:.3,y:R.y}}if(R.hall){R.hall.t-=dt;if(R.hall.t<=0){const y=R.hall.y;R.hall=null;R.ring={t:0,y};ton('hieb2',.25,.7);const x1=PX+80+reich_();for(const e of R.E)if(!e.z&&ex(e)>PX-20&&ex(e)<x1&&Math.abs(EB[e.l]-y-33)<46)toete(e,25);const B=R.boss;if(offen(B)&&B.x<PX+B.d.nah+60+R.reich*.4&&y<B.z+135&&y>B.z-75)bossTreffer(R.WA.d*.35,PX+66,G0-y-34)}}}};
 const b0=kraftBild;kraftBild=function(){b0();if(R.schuld){const b=34*R.schuld.t/3,y=G0-R.y-98|0;S.fillStyle='#140a10';S.fillRect(PX-19,y-2,38,7);S.fillStyle='#e8c060';S.fillRect(PX-17,y,Math.max(0,b|0),3);const n=5-(R.toete-R.schuld.k);S.fillStyle='#fff4d0';for(let i=0;i<n;i++)S.fillRect(PX-14+i*7,y-8,4,4)}if(R.fadT>0){S.fillStyle='#e0585c';S.fillRect(PX+1,0,1,Math.max(0,G0-R.y-70|0))}if(R.tuer>0&&R.tuer>1.25){const h=90,y=G0-R.y-86|0;S.strokeStyle='#c8a860';S.lineWidth=3;S.strokeRect(PX+14,y,40,h);S.fillStyle='rgba(12,16,48,.8)';S.fillRect(PX+16,y+2,36,h-4)}}}
{const k1=komboKraft;komboKraft=function(){k1();if(R.fk==='duell'&&R.kombo&&R.kombo%20===0){for(const e of naechste(3,PX+10))toete(e,40);ton('schild',.8,1.3);meldeK('Riposte!')}};const w1=weltKraft;weltKraft=function(){w1();if(R.fk==='duell'){try{if(DU&&DU.duellSchutz()>.3)R.schW=(R.schW||0)+1}catch(e){}}}}
// Bilder der eigenen Figur entstehen auf dem Geraet, sobald sie gebraucht werden
const PO={};const duellDa=()=>{if(!DU)duellBau();return DU};async function duellFigur(J,h,f){return duellDa().figurBogen(J,h,f===56?'kerze':0)}
function duellNeu(){delete PO[0];for(const k in FJ)if(k.startsWith('55_0_')&&!(R&&R.FN===k)){delete FJ[k];delete BI['F'+k]}if(SP.fig===55&&!skinVon(55))figur().catch(()=>{})}
{const m0=mini;mini=function(buch,k,x,y,mb,mh,dunkelB,gmax=4){if(buch!=='blick'||!/^5[56]_/.test(String(k)))return m0(buch,k,x,y,mb,mh,dunkelB,gmax);const i=String(k)[1]==='6'?9:+k.slice(3);let c=PO[i];if(!c){PO[i]=1;Promise.resolve().then(()=>duellDa().portraet(i)).then(q=>PO[i]=q).catch(()=>{delete PO[i]});return}if(c===1)return;const g=Math.min(gmax*.8,mb/c.width,mh/c.height),w=c.width*g|0,h=c.height*g|0;X.save();X.imageSmoothingEnabled=g<1;if(dunkelB)X.filter='brightness(.12)';X.drawImage(c,x-w/2|0,y-h|0,w,h);X.restore()}}
// ================================================================ Der Kerzenritter im Hauptspiel: Kerze auf dem Helm, tropfendes Wachs, und hinter ihm fliesst der Rattenschwarm. Er ueberholt ihn nie
const KEZ={M:{},H:{}},kerzeAn=()=>SP.fig===56;
function kerzeHinten(dt){if(R.fk!=='kerze'||!DU)return;const tot=R.ende&&R.tod!=='sieg';DU.schwarmSchritt(KEZ.M,PX,1,Math.min(.05,dt),.42,84,tot?0:1,1.35);if(!KEZ.warm){KEZ.warm=1;for(let i=0;i<60;i++)DU.schwarmSchritt(KEZ.M,PX,1,1/60,.42,84,1,1.35)}DU.schwarmBild(KEZ.M,S,0,G0+1,1,.42,0)}
function kerzeVorn(n){if(R.fk!=='kerze'||!DU)return;if(!(R.ende&&R.tod!=='sieg')){const k=R.F.kz&&R.F.kz[n];if(k){const x=PX+k[0],y=G0-R.y-k[1];DU.schein(S,x,y-3,34,.42+.05*Math.sin(T*9));DU.flamme(S,x,y,1,-1.1,T,.62);if(Math.random()<.09)R.PT.push({x:x+rnd(-7,7),y:y+rnd(8,18),vx:-70,vy:0,l:.7,c:'#f0ead8'})}}DU.schwarmBild(KEZ.M,S,0,G0+2,1,.42,1)}
{const k0=komboKraft;komboKraft=function(){k0();if(R.fk==='kerze'&&R.kombo&&R.kombo%20===0&&!(R.schW>0)){R.schW=1;ton('schild',.4,.8);meldeK('Wachsschicht!')}};
 const p0=portraet;portraet=function(x,y,g){const n=paar(SP.fig,skinVon(),SP.waf),F=FJ[n];if(!kerzeAn()||!DU||!F||F instanceof Promise)return p0(x,y,g);const dt=Math.min(.05,Math.max(0,T-(KEZ.t||T)));KEZ.t=T;if(Math.abs((KEZ.hx||0)-x)>1){KEZ.hx=x;KEZ.H={}}const u=Math.max(2,Math.round(g*.8));DU.schwarmSchritt(KEZ.H,x,1,KEZ.H.R?dt:.016,.36*g,84);if(!KEZ.H.w){KEZ.H.w=1;for(let i=0;i<80;i++)DU.schwarmSchritt(KEZ.H,x,1,1/60,.36*g,84)}DU.schwarmBild(KEZ.H,X,0,y+4,u,.36*g,0);p0(x,y,g);const e=F.a.steh,k=F.kz&&F.kz[e[0]+(T*7|0)%e[1]];if(k&&!(TANZ>T)){const X_=x+k[0]*g,Y_=y-k[1]*g;DU.schein(X,X_,Y_-4*g,34*g,.4+.05*Math.sin(T*9));DU.flamme(X,X_,Y_,Math.max(1,Math.round(g*.8)),0,T,.7)}DU.schwarmBild(KEZ.H,X,0,y+8,u,.36*g,1)}}
// ================================================================ Der Duell-Modus im Spiel: eigene Zeichenflaeche, gemeinsamer Spielstand, gemeinsame Muenzen
let DU=null;const DUH={name:'Der Namenlose',cv:null,
 teile:async()=>{const [t,b]=await Promise.all([js('duell'),bild('duellteile')]);return [t,b,[]]},
 stand:()=>SP.duell||{},plane:()=>SP.plane||0,gott:i=>gottFrei(i),merk:s=>{SP.duell=s;sichern()},geld:(m,t)=>{SP.m+=m;SP.tok+=t;sichern()},geldText:()=>`${zahl(SP.m)} Münzen, ${zahl(SP.tok)} Token`,
 ton:(n,v=1,r=1)=>ton(TO['g_'+n+'.wav']?n:n.replace(/\d$/,'0'),v*.75,r),tonAn:()=>tonAn(),musik:(w,e)=>musik(w<0?HOME_():LW_(w,e?1:0)),raus:()=>{DU.zu();for(const k in (SP.duell||{}).gott||{})if(SP.duell.gott[k])gottFrei(+k);duellNeu();musik(HOME_());geh('play')}};
MALE.duell=function(){};
function duellBau(){if(DUH.cv)return;const c=document.createElement('canvas');c.width=2272;c.height=1048;c.style.cssText='position:fixed;left:50%;top:50%;touch-action:none;transform-origin:center;display:none;background:#0a0608;box-shadow:0 0 0 100vmax #0a0608';c.setAttribute('aria-label','Ritterduell');document.body.insertBefore(c,document.getElementById('f'));DUH.cv=c;DU=DUELL(DUH)}
function duellAuf(){duellBau();geh('duell');DU.auf().catch(e=>{console.error(e);DU.zu();geh('play');sage('Das Duell lädt noch. Versuch es gleich noch einmal.')})}
// ---------------------------------------------------------------- Ablauf
function pause(){if(ST==='lauf'&&R&&!R.ende&&!R.wechsel){merkeLauf();geh('pause')}}
function merkeLauf(){if(!R||R.ende||R.mod==='tag')return;SP.lauf={mod:R.mod,auf:R.auf,aufN:R.aufN,kreis:R.kreis,w:R.w,herz:R.herz,muenz:R.muenz,ks:R.ks,toete:R.toete,zt:R.zt,met:R.met,hk:R.hk,brief:R.brief,bosse:R.bosse,kerze:R.kerze,urn:R.urn,fig:R.fig,skin:skinVon(R.fig),waf:R.waf,zau:SP.zau,gel:R.gel,tok:R.tok,bm:R.bm,rv:R.rv,welten0:R.welten0};sichern()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(AC)AC.suspend().catch(()=>{})}else if(AC)AC.resume().catch(()=>{})});addEventListener('pagehide',pause);
let gedreht=false,rechteck;
// Kamera und runde Ecken des iPhones: wie viel links und rechts frei bleiben muss, RANDX in Bildpunkten der Zeichenflaeche. Menues ruecken zusammen, Bilder bleiben randlos
let RANDX=0,ENG=0;const rand_=document.createElement('div');rand_.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(rand_);
const ENGE=new Set('home play planes inv laden busse erfolge buch einst automat gesicht abrechnung'.split(' ')),engK=()=>1-2*RANDX/BW,ganz=f=>{X.save();X.setTransform(KS,0,0,KS,0,0);f();X.restore()};
{const fr=X.fillRect.bind(X),di=X.drawImage.bind(X);X.fillRect=(a,b,c,d)=>{if(ENG&&a===0&&b===0&&c===BW&&d===BH)ganz(()=>fr(a,b,c,d));else fr(a,b,c,d)};X.drawImage=(...q)=>{if(ENG&&q.length===5&&q[1]===0&&q[2]===0&&q[3]===BW&&q[4]===BH)ganz(()=>di(...q));else di(...q)}}
function passe(){const w=innerWidth,h=innerHeight;gedreht=h>w*1.05;const a=gedreht?h:w,b=gedreht?w:h,k=Math.min(a/BW,b/BH);CV.style.width=BW*k+'px';CV.style.height=BH*k+'px';CV.style.transform=`translate(-50%,-50%)${gedreht?' rotate(90deg)':''}`;rechteck={k,cx:w/2,cy:h/2};const s=getComputedStyle(rand_),q=n=>parseFloat(s['padding'+n])||0,i=window.__rand||(gedreht?Math.max(q('Top'),q('Bottom')):Math.max(q('Left'),q('Right')));RANDX=cl((i-(a-BW*k)/2)/k,0,170)}
const passeOft=()=>{for(const t of[0,120,350,700,1300])setTimeout(passe,t)};addEventListener('pageshow',passeOft);if(window.visualViewport)visualViewport.addEventListener('resize',passeOft);
addEventListener('resize',passeOft);addEventListener('orientationchange',passeOft);passe();
function ort(e){let x=e.clientX-rechteck.cx,y=e.clientY-rechteck.cy;if(gedreht)[x,y]=[y,-x];const z=rechteck.k*(RANDX>0&&ENGE.has(ST)?engK():1);return [x/z+BW/2,y/z+BH/2]}
const FI={},MENUE=()=>!['lauf','drei','lade','warte'].includes(ST);let ZG=null;
function treffeK(x,y){for(let i=KN.length-1;i>=0;i--){const k=KN[i];if(x>=k[0]&&x<=k[0]+k[2]&&y>=k[1]&&y<=k[1]+k[3]){k[4]();return}}}
function runter(x,y,id){tonAn();if(ST==='lauf'&&R&&R.ende>.9&&R.tod!=='sieg'){R.ende=9;return}if(ST==='lauf'&&R){if(Math.hypot(x-BW+116+RANDX,y-166)<82){zaubere();return}for(const k of KN)if(x>=k[0]&&x<=k[0]+k[2]&&y>=k[1]&&y<=k[1]+k[3]){k[4]();return}const li=(x<BW/2)!==!!SP.links;if(li){FI[id]=1;springe()}else schlage();return}ZG={id,x,y,x0:x,y0:y,s:SC,sx:SCx,w:0}}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#f'))return;e.preventDefault();const [x,y]=ort(e);runter(x,y,e.pointerId)},{passive:false});
document.addEventListener('pointermove',e=>{if(!ZG||ZG.id!==e.pointerId)return;const [x,y]=ort(e);if(Math.hypot(x-ZG.x0,y-ZG.y0)>16)ZG.w=1;if(ZG.w){SC=cl(ZG.s+ZG.y0-y,0,SCm);SCx=ZG.sx+ZG.x0-x;ZG.v=(ZG.y-y);ZG.vx=ZG.x-x}ZG.x=x;ZG.y=y},{passive:false});
let schwung=0,schwungX=0;
const hoch=e=>{if(FI[e.pointerId]){delete FI[e.pointerId];losgelassen()}if(ZG&&ZG.id===e.pointerId){const z=ZG;ZG=null;if(z.w){schwung=z.v||0;schwungX=z.vx||0;return}if((ST==='kerze'||ST==='automat'||ST==='abrechnung')&&ZT<.6)return;if(e.type==='pointerup')treffeK(z.x0,z.y0)}};for(const n of['pointerup','touchend','click'])addEventListener(n,()=>{if(ST!=='lade')tonAn()},true);addEventListener('pointerup',hoch);addEventListener('pointercancel',hoch);addEventListener('wheel',e=>{SC=cl(SC+e.deltaY,0,SCm);SCx+=e.deltaY});
for(const n of['touchstart','touchmove','touchend','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>{if(!(e.target.closest&&e.target.closest('#f')))e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{if(e.repeat||!document.getElementById('f').hidden)return;const k=e.key.toLowerCase();if(ST==='lauf'){if(k===' '||k==='arrowup'||k==='a')springe();else if(k==='j'||k==='x'||k==='arrowright'||k==='l')schlage();else if(k==='c'||k==='k')zaubere();else if(k==='p'||k==='escape')pause()}else if(k==='enter'&&KN[0])KN[0][4]()});addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k===' '||k==='arrowup'||k==='a')losgelassen()});
// Spielstand als Text
function fenster(a){const f=document.getElementById('f'),t=document.getElementById('ft'),h=document.getElementById('fh'),o=document.getElementById('fo'),m=document.getElementById('fm');f.hidden=false;m.textContent='';if(a===1){h.textContent='Spielstand sichern';t.value='DLV2.'+btoa(unescape(encodeURIComponent(JSON.stringify(SP))));t.readOnly=true;o.textContent='Text kopieren';m.textContent='Kopiere den Text und lege ihn zum Beispiel in deinen Notizen ab.';o.onclick=()=>{t.focus();t.select();t.setSelectionRange(0,99999);const g=()=>m.textContent='Kopiert.';const v=()=>{try{document.execCommand('copy')?g():0}catch(e){}};navigator.clipboard?navigator.clipboard.writeText(t.value).then(g,v):v()}}else{h.textContent='Spielstand laden';t.value='';t.readOnly=false;o.textContent='Laden';m.textContent='Füge hier deinen gesicherten Text ein. Der jetzige Stand wird ersetzt.';o.onclick=()=>{try{const q=JSON.parse(decodeURIComponent(escape(atob(t.value.trim().replace(/^DLV[12]\./,'')))));if(!q||!q.frei)throw 0;if(q.v===1){SP.m+=q.m||0;SP.best.m=Math.max(SP.best.m,q.best&&q.best.m||0)}else uebernimm(q);leereFJ();sichern();laut();m.textContent='Geladen.';setTimeout(()=>f.hidden=true,700)}catch(e){m.textContent='Dieser Text passt nicht.'}}}}
document.getElementById('fz').onclick=()=>document.getElementById('f').hidden=true;
// Schleife
let alt=0,rest=0,ladeT='',nachT='';
function bildSchleife(n){requestAnimationFrame(bildSchleife);let dt=Math.min(.05,(n-alt)/1000||0);alt=n;for(const k of[1,2,.5])if(Math.abs(dt*60-k)<.22*k){dt=k/60;break}T+=dt;ZT+=dt;if(!ZG){if(Math.abs(schwung)>.4){SC=cl(SC+schwung,0,SCm);schwung*=.94}if(Math.abs(schwungX)>.4){SCx+=schwungX;schwungX*=.94}}
  if(ST==='lauf'&&R&&!window.__halt){rest+=dt;let k=0;while(rest>=1/60-1e-4&&k<4&&ST==='lauf'){schritt(1/60);rest-=1/60;k++}if(k===4)rest=0;if(ST==='lauf')pruefTakt(dt)}
  KN=[];X.setTransform(KS,0,0,KS,0,0);X.imageSmoothingEnabled=false;{const m=MALE[ST]||MALE.lade;if(RANDX>0&&ENGE.has(ST)){const k=engK();X.save();X.translate(BW/2,BH/2);X.scale(k,k);X.translate(-BW/2,-BH/2);ENG=1;try{m()}finally{ENG=0;X.restore()}}else m()}if(meldT>0){meldT-=dt;const g=passt(meld,36,1300),w=breit(meld,g)+80;tafel(BW/2-w/2,330,w,84,{al:.97,e:0});text(meld,BW/2,384,g,{a:'center'})}}
function werteSetzen(){if(!IN.waf.some(w=>w.hand)){IN.waf.push({n:'Bloße Hände',s:[1,4,1],t:'Keine Waffe. Für alle, die es wissen wollen',k:'Ohne Waffe',a:'',p:0,pl:-1,eig:-1,b:-1,hand:1});for(const [j,n] of ERFK.entries())IN.fig[0].s.push(['a'+j,n,0])}goetterRein();FIG=IN.fig;WAF=IN.waf;WELT=IN.welt;TIER=IN.tier;LIED=IN.lied;GEH=IN.geheim;for(const w of WAF){w.d=[.9,1.35,1.8,2.25,2.7][w.s[0]-1];w.cd=[.34,.315,.29,.255,.215][w.s[1]-1];if(w.n==='Rostiges Kurzschwert')w.d=1;if(w.hand)w.d=.7}for(let i=0;i<FIG.length;i++)if(i!==41&&i<55)FIG[i].s.push(['b','Weltenbummler',0])}
async function los(){laden();requestAnimationFrame(bildSchleife);
  try{if(window.PAKETE){LAGER=await caches.open('dlv-dateien');const o=await offenePakete();if(o.some(p=>p.kern)){let n=0;const K=o.filter(p=>p.kern);for(const p of K){ladeT=`Einmal laden, danach geht es ohne Internet (${++n} von ${K.length})`;await auspacken(p,f=>lade=(n-1+f)/K.length)}}window.OFFEN=(await offenePakete())}}catch(e){fehl='Datei fehlt oder kein Internet: '+(e&&e.message||e);return}
  try{ladeT='';lade=0;const F=new FontFace('Deliverance',await(await hol('deliverance.ttf')).arrayBuffer());await F.load();document.fonts.add(F)}catch(e){}
  try{const [kern,ui_,haende,inh,waf,tiere,geld,z2,ik,sz,bl,wbl,gx]=await Promise.all(['daten','ui','haende','inhalt','waffen','tiere','geld','zauber2','ikonen2','szenen','blick','wblick','geschx'].map(js));D=kern;U=ui_;HA=haende;IN=inh;WV=waf;D.tiere=tiere;D.geld=geld;D.zauber2=z2;D.ikonen2=ik;D.szenen=sz;D.blick=bl;D.wblick=wbl;for(const k in gx)D[k]=gx[k];werteSetzen();WV['Bloße Hände']=WV['Bloße Hände']||Object.assign({},WV['Rostiges Kurzschwert'],{r:40});
   const L=['titel','bg0','dinge','geld','ikonen2','zauber','zauber2','strahl','blut','haendchen','blick','wblick',...['truhe','turm','schloss','zahnrad','muenze','token','zensiert','noten','buch','kelch','auge','w3'].map(q=>'u_'+q),...GXB];let n=0;await Promise.all(L.map(q=>bild(q).catch(e=>console.warn('fehlt',q)).then(()=>{lade=++n/L.length})));
   if(!FIG[SP.fig]||!hatF(SP.fig))SP.fig=0;if(!WAF[SP.waf])SP.waf=0;tagZurueck();{const h=WAF.findIndex(w=>w.hand);if(!SP.frei.w.includes(h))SP.frei.w.push(h)}nachholen();if(SP.frueh===1){SP.frueh=2;SP.neu.push('Dein Stand aus der Testversion')}figur().catch(()=>{});weltLaden(0).catch(()=>{});geh('titel');nachladen()}catch(e){console.error(e);fehl='Laden fehlgeschlagen: '+(e&&e.message||e)}}
// Der Rest kommt im Hintergrund, waehrend man schon spielen kann
async function nachladen(){const o=(window.OFFEN||[]).filter(p=>!p.kern);let n=0;for(const p of o){n++;for(let v=0;v<4;v++){try{await auspacken(p,f=>nachT=`Lädt im Hintergrund: ${Math.round(100*(n-1+f)/o.length)} %`);break}catch(e){nachT='Warte auf Internet';await new Promise(r=>setTimeout(r,6000))}}}nachT='';if(o.length)sage('Alles geladen. Ab jetzt geht es offline.')}
los();
if(typeof window!=='undefined')window.__spiel={blatt:n=>[FJ[n],BI['F'+n]],duell:DUH,vz:(...a)=>verletzt(...a),kk:()=>komboKraft(),st_:a=>stirb(a),get WELT(){return WELT},get R(){return R},get ST(){return ST},get SP(){return SP},get KN(){return KN},get D(){return D},FIG:()=>FIG,WAF:()=>WAF,ZAU,TIER:()=>TIER,starte,springe,losgelassen,schlage,zaubere,bossStart,geh,schritt,weltLaden,pruefeAlles,erfStand,bussOk,naechsteWelt,figur,ex:e=>ex(e),loch:d=>loch(d),tipp:treffeK,set tab(v){tab=v},set wahl(v){wahl_=v},set laden(v){laden_=v},set filter(v){filter=v},set buch(v){BUCHW=v},goldland,offen:()=>offen(R.boss)};
