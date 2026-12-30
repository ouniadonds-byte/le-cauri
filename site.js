const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],html=document.documentElement,calme=matchMedia('(prefers-reduced-motion:reduce)').matches,petit=matchMedia('(max-width:800px)').matches;
gsap.registerPlugin(ScrollTrigger,SplitText,CustomEase);CustomEase.create('doux','.16,1,.3,1');CustomEase.create('rideau','.76,0,.18,1');
if(calme)html.classList.add('calme');
$$('img[data-i]').forEach(i=>{const n=i.dataset.i;i.width=2752;i.height=1536;i.sizes=i.closest('.cadre-v,.lanterne,.compare')?'(max-aspect-ratio:16/9) 178vh, 100vw':'(max-width:800px) 100vw, 75vw';i.srcset=`img/${n}_s.webp 1100w, img/${n}.webp 2400w`;i.src=`img/${n}.webp`});
let d='';for(let k=0;k<15;k++){const y=130+k*20,l=44+Math.sin((k+1)/16*Math.PI)*12,t=(y-74)/420,w=57*Math.sin(Math.PI*Math.min(1,Math.pow(t,.82)));d+=`M${200-w} ${y}l${l*.55} -4M${200+w} ${y}l${-l*.55} -4`}$('#dents').setAttribute('d',d);
const borne=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
const contour=(cx,cy,h,w)=>`path('M${cx} ${cy-h}C${cx+w*.62} ${cy-h*.45} ${cx+w} ${cy-h*.05} ${cx+w} ${cy+h*.36}C${cx+w} ${cy+h*.72} ${cx+w*.6} ${cy+h} ${cx} ${cy+h}C${cx-w*.6} ${cy+h} ${cx-w} ${cy+h*.72} ${cx-w} ${cy+h*.36}C${cx-w} ${cy-h*.05} ${cx-w*.62} ${cy-h*.45} ${cx} ${cy-h}Z')`;

/* défilement fluide */
let lenis=null;if(!calme){lenis=new Lenis({lerp:.085,wheelMultiplier:.9,anchors:false});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const va=(c,o={})=>lenis?lenis.scrollTo(c,{duration:1.8,easing:t=>1-Math.pow(1-t,4),...o}):(typeof c==='number'?scrollTo(0,c):c.scrollIntoView());
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();const c=$(a.getAttribute('href'));va(a.getAttribute('href')==='#visite'?0:c);history.replaceState(null,'',a.getAttribute('href'))}});

/* ---------- la visite ---------- */
const gl=!calme&&(()=>{try{return Visite.init($('#gl'))}catch(e){console.error(e);return false}})();
const arts=$$('.visite article');let actif=-1,vis=0;
if(gl){
 $('.visite').style.height=`${(LONGUEUR+1)*100}vh`;
 $('#pieces').innerHTML=SCENES.map((s,i)=>`<button type="button" data-k="${i}"><span>${s.n}</span><i></i></button>`).join('');
 const pos=i=>{const s=SCENES[i];return i?(s.nuit?s.n1:s.a)+.22:0};
 $('#pieces').addEventListener('click',e=>{const b=e.target.closest('button');if(b)va(pos(+b.dataset.k)*innerHeight,{duration:Math.min(4,1.6+Math.abs(+b.dataset.k-Math.max(0,actif))*.35)})});
 const bt=$$('#pieces button');
}else{html.classList.add('simple');arts.forEach((a,i)=>a.insertAdjacentHTML('afterbegin',`<img src="img/${SCENES[i].nuit||SCENES[i].c}.webp" alt="${SCENES[i].n}" ${i?'loading="lazy"':''}>`))}
let anims=[];
function prepareTextes(){if(!gl)return;anims=arts.map((a,i)=>{if(!i)return gsap.timeline({paused:true}).from(a.children,{yPercent:60,autoAlpha:0,duration:1.1,stagger:.12,ease:'doux'},.2);
  const h=SplitText.create(a.querySelector('h2'),{type:'lines,chars',mask:'lines',linesClass:'ligne'}),p=SplitText.create(a.querySelector('p'),{type:'lines',mask:'lines',linesClass:'ligne'});
  return gsap.timeline({paused:true}).set(a,{autoAlpha:1}).from(h.chars,{yPercent:115,rotate:5,transformOrigin:'0 100%',duration:.95,stagger:.018,ease:'doux'},0).from(p.lines,{yPercent:110,duration:.9,stagger:.08,ease:'doux'},.22)})}
function montre(i){if(i===actif)return;const o=actif;actif=i;$$('#pieces button').forEach((b,k)=>k===(i<0?dernier:i)?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  if(o>=0){anims[o].pause();gsap.to(arts[o],{autoAlpha:0,y:-34,filter:'blur(8px)',duration:.4,ease:'power2.in',overwrite:true})}
  if(i>=0){gsap.killTweensOf(arts[i]);gsap.set(arts[i],{y:0,filter:'none',autoAlpha:1});anims[i].timeScale(1).restart()}}
let dernier=0,demarre=false;
function image(){if(!gl||!demarre)return;const max=LONGUEUR*innerHeight,y=scrollY;if(y>max+innerHeight)return;const c=Math.min(LONGUEUR,y/innerHeight);vis+=(c-vis)*.16;if(Math.abs(c-vis)<.0004)vis=c;const e=Visite.dessine(vis);
  dernier=e.p>.5?e.i+1:e.i;montre(e.p>.80?e.i+1:e.p>.10?-1:e.s.nuit&&e.n<.3&&e.h<.5?-1:e.i)}
gsap.ticker.add(image);
addEventListener('pointermove',e=>{Visite.tx=e.clientX/innerWidth*2-1;Visite.ty=e.clientY/innerHeight*2-1},{passive:true});
if(gl&&matchMedia('(hover:none)').matches)gsap.ticker.add(t=>{Visite.tx=Math.sin(t*.5)*.7;Visite.ty=Math.cos(t*.37)*.5});
addEventListener('resize',()=>gl&&Visite.taille());

/* ouverture : le cauri se dessine pendant le chargement, puis le rideau monte */
const rp=$$('#rideau path').map(p=>{const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;return[p,L]});
const avance=v=>rp.forEach(([p,L])=>gsap.to(p,{strokeDashoffset:L*(1-v),duration:.6,ease:'power2.out',overwrite:true}));
async function ouvrir(){
 lenis&&lenis.stop();
 await Promise.race([Promise.all([document.fonts.load('80px Marcellus'),document.fonts.load('500 16px Figtree'),document.fonts.ready]),new Promise(r=>setTimeout(r,4000))]);
 prepareTextes();textes();
 if(gl){Visite.taille();await Promise.race([Visite.charge(petit,avance),new Promise(r=>setTimeout(r,15000))])}else avance(1);
 demarre=true;vis=Math.min(LONGUEUR,scrollY/innerHeight);const haut=scrollY<innerHeight*.4;
 if(calme){$('#rideau').remove();return}
 const t=gsap.timeline({delay:.35,onComplete(){$('#rideau').remove()}});
 t.to('#rideau svg',{scale:.7,autoAlpha:0,duration:.5,ease:'power2.in'}).to('#rideau i',{scaleY:0,duration:1.05,stagger:.07,ease:'rideau'},'>-.1').add(()=>lenis&&lenis.start(),'<.5').from('.haut',{yPercent:-120,duration:1,ease:'doux',clearProps:'transform'},'<.3');
 if(gl){Visite.lettres.forEach(l=>{l.y=haut?1:0;l.a=haut?0:1});Visite.titre();if(haut)t.to(Visite.lettres,{y:0,duration:1.7,stagger:.075,ease:'doux',onUpdate:()=>Visite.titre()},'<-.15').to(Visite.lettres,{a:1,duration:.7,stagger:.075,ease:'none'},'<')}
 ScrollTrigger.refresh();
}

/* ---------- textes et images des autres sections ---------- */
function textes(){if(calme)return;
 $$('[data-mots]').forEach(e=>{const s=SplitText.create(e,{type:'lines,words',mask:'lines',linesClass:'ligne'});gsap.from(s.words,{yPercent:115,rotate:4,transformOrigin:'0 100%',duration:1.2,stagger:.07,ease:'doux',scrollTrigger:{trigger:e,start:'top 86%',containerAnimation:null}})});
 $$('[data-lignes]').forEach(e=>{const s=SplitText.create(e,{type:'lines',mask:'lines',linesClass:'ligne'});gsap.from(s.lines,{yPercent:110,duration:1.05,stagger:.09,ease:'doux',scrollTrigger:{trigger:e,start:'top 88%'}})});
 $$('dd[data-n]').forEach(e=>{const n=+e.dataset.n,o={v:0},u=e.dataset.u||'',f=n%1?1:0;gsap.to(o,{v:n,duration:1.8,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 90%'},onUpdate:()=>e.textContent=o.v.toFixed(f).replace('.',',')+u})});
 ScrollTrigger.refresh()}
if(!calme){
 $$('.dessin path').forEach(p=>{const L=p.getTotalLength();gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.idee',start:'top 75%',end:'center 45%',scrub:.6}})});
 $$('[data-image]').forEach(f=>{const b=f.firstElementChild,i=b.firstElementChild;gsap.fromTo(b,{clipPath:'inset(18% 14% 18% 14%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:f,start:'top 95%',end:'top 35%',scrub:true}});gsap.fromTo(i,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:f,start:'top bottom',end:'bottom top',scrub:true}})});
 if(!petit){const p=$('#piste'),D=()=>p.scrollWidth-innerWidth;const tw=gsap.to(p,{x:()=>-D(),ease:'none',scrollTrigger:{trigger:'.suite',start:'top top',end:()=>'+='+D(),pin:true,scrub:true,invalidateOnRefresh:true,refreshPriority:1}});
  $$('.piste figure').forEach(f=>gsap.fromTo(f.querySelector('img'),{xPercent:-7},{xPercent:7,ease:'none',scrollTrigger:{trigger:f,containerAnimation:tw,start:'left right',end:'right left',scrub:true}}))}
}

/* tables : la nouvelle salle s'ouvre comme un cauri, depuis la souris */
const im=$$('#salles>img'),cb=$$('.choix button');let salle=0,z=2;
function va_salle(i,x=innerWidth*.6,y=innerHeight*.4){if(i===salle)return;salle=i;cb.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));const e=im[i];gsap.killTweensOf(e);e.style.zIndex=z++;e.style.visibility='visible';if(calme)return;
 const o={k:0},M=Math.max(innerWidth,innerHeight);gsap.to(o,{k:1,duration:1.25,ease:'rideau',onUpdate:()=>e.style.clipPath=o.k>.999?'none':contour(x,y,o.k*M*2.3,o.k*M*1.9)});gsap.fromTo(e,{scale:1.18},{scale:1,duration:1.9,ease:'doux'})}
$('.choix').style.zIndex=9999;
cb.forEach((b,i)=>{b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&va_salle(i,e.clientX,e.clientY));b.addEventListener('click',()=>va_salle(i));b.addEventListener('focus',()=>b.matches(':focus-visible')&&va_salle(i))});
if(!calme){let av=0;ScrollTrigger.create({trigger:'.table',start:'top top',end:'bottom bottom',onUpdate:s=>{const k=Math.min(2,s.progress*3|0);if(k!==av){av=k;va_salle(k)}}})}

/* lanterne : la nuit suit la souris */
const La={x:.5,y:.45,tx:.5,ty:.45,r:0,tr:0,libre:true,tout:false,vu:false},lan=$('#lanterne'),lampe=$('#lampe');
lan.addEventListener('pointermove',e=>{const r=lan.getBoundingClientRect();La.libre=false;La.tx=(e.clientX-r.left)/r.width;La.ty=(e.clientY-r.top)/r.height});lan.addEventListener('pointerleave',()=>La.libre=true);
$('#toute').addEventListener('click',e=>{La.tout=!La.tout;e.target.textContent=La.tout?'Revenir au jour':'Allumer tout l’hôtel';if(calme)dessineLampe(1)});
function dessineLampe(t,saut){const W=lan.clientWidth,H=lan.clientHeight,k=saut?1:.09;if(La.libre&&!calme){La.tx=.5+Math.sin(t*.55)*.24;La.ty=.40+Math.sin(t*.83)*.10}const vx=La.tx-La.x;La.x+=vx*k;La.y+=(La.ty-La.y)*k;La.tr=La.tout?3.4:.36;La.r+=(La.tr-La.r)*(calme?1:La.tout?.045:.06);const h=La.r*Math.max(H,La.tout?W:H);lampe.style.clipPath=La.r>3?'none':contour(La.x*W,La.y*H,h,h*(.60+Math.min(.25,Math.abs(vx)*.5)))}
if(calme)dessineLampe(1,1);else{new IntersectionObserver(e=>{La.vu=e[0].isIntersecting;if(!La.vu&&!La.tout)La.r=0}).observe(lan);gsap.ticker.add(t=>La.vu&&dessineLampe(t))}

/* comparaison : le curseur glisse avec un peu de retard */
$$('.compare').forEach(c=>{const i=c.querySelector('input'),o={v:50};i.addEventListener('input',()=>gsap.to(o,{v:+i.value,duration:calme?0:.6,ease:'power3.out',overwrite:true,onUpdate:()=>c.style.setProperty('--c',o.v+'%')}));if(!calme)gsap.fromTo(o,{v:92},{v:50,duration:1.8,ease:'doux',scrollTrigger:{trigger:c,start:'top 45%'},onUpdate:()=>c.style.setProperty('--c',o.v+'%')})});

/* plans */
$('#niveaux').innerHTML=NIVEAUX.map((n,i)=>`<button type="button" data-n="${i}" style="--l:${n[3]}%">${n[0]}<span>${n[1]}</span></button>`).reverse().join('');
let niv=-1;function etage(i){if(i===niv)return;const haut=i>niv;niv=i;$$('#niveaux button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===i));const g=$('#pl-img'),p=$('#pl-texte');const pose=()=>{g.src=`plans/${NIVEAUX[i][4]||'P'+(i-1)}.webp`;g.alt=NIVEAUX[i][4]?'Plan de masse':`Plan ${NIVEAUX[i][0]}`;p.textContent=NIVEAUX[i][2]};
 if(calme||!g.src)return pose();gsap.timeline({defaults:{overwrite:true}}).to(g,{yPercent:haut?14:-14,autoAlpha:0,duration:.28,ease:'power2.in'}).to(p,{autoAlpha:0,duration:.2},0).add(()=>{pose();g.decode().catch(()=>{}).then(()=>{if(niv===i){gsap.fromTo(g,{yPercent:haut?-14:14,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.8,ease:'doux',overwrite:true});gsap.fromTo(p,{autoAlpha:0,y:8},{autoAlpha:1,y:0,duration:.6,ease:'doux',overwrite:true})}})})}
$('#niveaux').addEventListener('click',e=>{const b=e.target.closest('button');if(b)etage(+b.dataset.n)});etage(1);
const ca=$('#cadre');$('#loupe').addEventListener('click',e=>{const g=ca.classList.toggle('gros');ca.toggleAttribute('data-lenis-prevent',g);e.target.textContent=g?'Voir le plan entier':'Agrandir le plan';if(g){ca.scrollLeft=(ca.scrollWidth-ca.clientWidth)/2;ca.scrollTop=(ca.scrollHeight-ca.clientHeight)/2}});
let pris=null;ca.addEventListener('pointerdown',e=>{if(ca.classList.contains('gros')&&e.pointerType==='mouse'){pris=[e.clientX+ca.scrollLeft,e.clientY+ca.scrollTop];ca.setPointerCapture(e.pointerId);e.preventDefault()}});ca.addEventListener('pointermove',e=>{if(pris){ca.scrollLeft=pris[0]-e.clientX;ca.scrollTop=pris[1]-e.clientY}});['pointerup','pointercancel'].forEach(k=>ca.addEventListener(k,()=>pris=null));

/* anneau : toutes les images autour du visiteur, on tourne en glissant */
const an=$('#anneau'),ro=$('#roue'),N=VUES.length,PASA=360/N;ro.innerHTML=VUES.map((v,i)=>`<button type="button" tabindex="-1" data-v="${i}" aria-label="${v[1]}"><img src="img/${v[0]}_s.webp" alt="" loading="lazy"></button>`).join('');
const cartes=[...ro.children],Q={a:0,v:0,t:null,x:0,bouge:0,vu:false,survol:false};let cour=-1;
function pose_anneau(){const l=cartes[0].offsetWidth,r=l*1.035/2/Math.tan(PASA*Math.PI/360);ro.style.transform=`translateZ(${r}px) rotateY(${Q.a}deg)`;if(ro._l!==l){ro._l=l;cartes.forEach((c,i)=>c.style.transform=`rotateY(${-i*PASA}deg) translateZ(${-r}px)`)}
 const k=((Math.round(Q.a/PASA)%N)+N)%N;cartes.forEach((c,i)=>{let e=Math.abs(i-k);e=Math.min(e,N-e);c.style.visibility=e<5?'visible':'hidden'});if(k!==cour){cour=k;$('#nom').textContent=VUES[k][1]}}
pose_anneau();new IntersectionObserver(e=>Q.vu=e[0].isIntersecting).observe(an);
gsap.ticker.add(()=>{if(!Q.vu)return;if(Q.t!=null)Q.a+=(Q.t-Q.a)*.09,Math.abs(Q.t-Q.a)<.02&&(Q.t=null);else if(!Q.bas){Q.a+=Q.v;Q.v*=.95;if(Math.abs(Q.v)<.03&&!Q.survol&&!calme&&!g.open)Q.a+=.018;else if(Math.abs(Q.v)<.03)Q.v=0}pose_anneau()});
an.addEventListener('pointerdown',e=>{Q.bas=true;Q.x=e.clientX;Q.bouge=0;Q.v=0;Q.t=null});addEventListener('pointermove',e=>{if(!Q.bas)return;const dx=e.clientX-Q.x;Q.x=e.clientX;Q.bouge+=Math.abs(dx);Q.v=dx*.032;Q.a+=Q.v});['pointerup','pointercancel'].forEach(k=>addEventListener(k,()=>Q.bas=false));an.addEventListener('dragstart',e=>e.preventDefault());
an.addEventListener('pointerenter',()=>Q.survol=true);an.addEventListener('pointerleave',()=>Q.survol=false);
an.addEventListener('keydown',e=>{const s=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(s){e.preventDefault();Q.v=0;Q.t=(Math.round((Q.t??Q.a)/PASA)+s)*PASA}else if(e.key==='Enter'){e.preventDefault();grandir(cour)}});
/* en 3D, le navigateur ne sait pas toujours quelle carte est sous la souris : on la cherche nous-mêmes */
const sous=e=>cartes.findIndex(c=>{if(c.style.visibility==='hidden')return false;const r=c.getBoundingClientRect();return r.width>0&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});
an.addEventListener('click',e=>{const i=sous(e);if(i>=0&&Q.bouge<8)grandir(i)});
an.addEventListener('pointermove',e=>{const i=Q.bas?-1:sous(e);cartes.forEach((c,k)=>c.classList.toggle('dessus',k===i))});an.addEventListener('pointerleave',()=>cartes.forEach(c=>c.classList.remove('dessus')));
/* image en grand */
const g=$('#grande');let vi=0;const montreG=i=>{vi=(i+N)%N;$('#g-img').src=`img/${VUES[vi][0]}.webp`;$('#g-img').alt=VUES[vi][1];$('#g-txt').textContent=VUES[vi][1]};
function grandir(i){const r=cartes[i].getBoundingClientRect();montreG(i);g.showModal();lenis&&lenis.stop();if(!calme)gsap.fromTo(g,{clipPath:`inset(${Math.max(0,r.top)}px ${Math.max(0,innerWidth-r.right)}px ${Math.max(0,innerHeight-r.bottom)}px ${Math.max(0,r.left)}px)`},{clipPath:'inset(0px 0px 0px 0px)',duration:.9,ease:'rideau',clearProps:'clipPath'})}
const glisse=s=>{montreG(vi+s);Q.a=vi*PASA;Q.v=0;if(!calme)gsap.fromTo('#g-img',{xPercent:s*6,autoAlpha:0},{xPercent:0,autoAlpha:1,duration:.7,ease:'doux'})};
g.addEventListener('keydown',e=>{if(e.key==='ArrowRight')glisse(1);if(e.key==='ArrowLeft')glisse(-1)});g.addEventListener('click',e=>{if(e.target.id==='g-img')glisse(1);else g.close()});g.addEventListener('close',()=>lenis&&lenis.start());

/* fin : le coquillage se referme */
const R=2752/1536,B={el:$('#coque2'),p:1};function pose(c){const W=innerWidth,H=innerHeight,iw=Math.max(W,H*R),ih=iw/R,cx=W/2,cy=(H-ih)/2+ih*.385,k=Math.pow(c.p,2.2);c.el.style.clipPath=c.p>=.995?'none':contour(cx,cy,ih*.33*(1+k*11),iw*.165*(1+k*15));const e=Math.min(1,W*.42/(iw*.165),H*.33/(ih*.33)),s=c.p>=.995?1:1-(1-e)*Math.pow(1-c.p,2);c.el.style.transformOrigin=`50% ${cy}px`;c.el.style.transform=s<1?`translateY(${(1-s)*14}vh) scale(${s})`:'none'}
if(calme){$('.final .nuit').style.opacity=1}else{pose(B);addEventListener('resize',()=>pose(B));ScrollTrigger.create({trigger:'.final',start:'top top',end:'bottom bottom',onUpdate:s=>{const q=s.progress;$('.final .nuit').style.opacity=borne(q,.06,.42);B.p=1-borne(q,.52,.92);pose(B);$('#adieu').style.opacity=borne(q,.8,.92)}})}

/* contact */
{const m=$('#mail'),w=$('#wa');m.href=`mailto:${CONTACT.mail}?subject=${encodeURIComponent('Un projet')}`;m.querySelector('b').textContent=CONTACT.mail;
 if(CONTACT.tel){w.href=`https://wa.me/${CONTACT.tel.replace(/\D/g,'')}?text=${encodeURIComponent('Bonjour, j’ai visité le site du Cauri et j’ai un projet.')}`;w.querySelector('b').textContent=CONTACT.tel;w.hidden=false}}

/* en-tête et étiquette de la souris */
let y0=0;const tons=$$('[data-ton]'),hd=$('#haut');function tete(){const y=scrollY;if(Math.abs(y-y0)>4){hd.classList.toggle('cache',y>y0&&y>innerHeight*.5);y0=y}let c=null;for(const s of tons)if(s.getBoundingClientRect().top<=40)c=s;hd.classList.toggle('clair',!c||c.dataset.ton==='clair')}addEventListener('scroll',tete,{passive:true});tete();
const cu=$('#curseur');if(matchMedia('(hover:hover)').matches){const qx=gsap.quickTo(cu,'x',{duration:.45,ease:'power3'}),qy=gsap.quickTo(cu,'y',{duration:.45,ease:'power3'});addEventListener('pointermove',e=>{qx(e.clientX);qy(e.clientY+44);const m=e.target.closest?.('#anneau')?(Q.bas?'':'Glisser ou cliquer'):'';if(m)cu.firstElementChild.textContent=m;cu.classList.toggle('vu',!!m)})}
ScrollTrigger.sort();addEventListener('load',()=>ScrollTrigger.refresh());ouvrir();
