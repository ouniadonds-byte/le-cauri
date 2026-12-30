/* LA VISITE : une seule scène WebGL. Chaque rendu a sa carte de profondeur (prof/), donc la caméra
   avance vraiment dans l'image et le relief suit la souris. */
const SCENES=[ // f : point vers lequel on avance (0-1 dans l'image) ; type 1 = passage par le cauri, 0 = fondu en profondeur
 {n:'Arrivée',c:'ouv',p:'ouv',r:2400/1810,ay:.42,f:[.521,.562],type:1,coq:[.197,.1]},
 {n:'L’auvent',k:.6,c:'e3_jour',p:'e3_jour',f:[.62,.70],type:0},
 {n:'Les portes',c:'e8_jour',p:'e8_jour',f:[.475,.66],type:1,coq:[.13,.04]},
 {n:'Réception',k:.5,c:'i1_jour',p:'i1_jour',f:[.5,.5],type:0},
 {n:'Ascenseurs',c:'i5',p:'i5',f:[.51,.64],type:1,coq:[.2,.05]},
 {n:'Galerie',k:.3,c:'i2',p:'i2',f:[.19,.24],type:0},
 {n:'Couloir',c:'i6',p:'i6',f:[.52,.46],type:0},
 {n:'Chambre',k:.55,c:'i7',p:'i7',f:[.52,.55],type:0},
 {n:'Le soir',k:.4,c:'i8_jour',p:'i8_jour',nuit:'i8_nuit',f:[.66,.48],type:1,coq:[.2,.08]},
 {n:'Jardin',c:'e9_nuit',p:'e9_jour',f:[.62,.72],type:0}];
const PAS=.55,PASSAGE=.95,SOIR=.7;           /* longueurs en hauteurs d'écran */
let _t=0;SCENES.forEach((s,i)=>{s.r=s.r||2752/1536;s.a=_t;if(s.nuit){s.n0=_t+.25;_t+=.25+SOIR;s.n1=_t}_t+=i?PAS:.45;s.b=_t;if(i<SCENES.length-1)_t+=PASSAGE});
const LONGUEUR=_t;

const VS=`attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 u;
uniform sampler2D cA,dA,nA,cB,dB,tT;uniform vec4 vA,vB;uniform vec2 fA,fB,uM,uR;uniform float kA,kB,zA,zB,uP,uType,uN,uH,uTa,uG;uniform vec4 uC;uniform vec4 uTi;
vec2 pt(vec2 p,vec2 f,float z,float a,float h){float k=a/.032;return f+(p-f)/(1.+z*(.75+.95*(h-.2)*k))-uM*a*(h-.28);}
vec2 cherche(sampler2D d,vec2 p,vec2 f,float z,float a){ /* on part du plus proche et on s'arrete au premier objet touche */
 float h=1.,pas=1./22.,v=1.;for(int i=0;i<22;i++){h-=pas;if(texture2D(d,clamp(pt(p,f,z,a,h),.001,.999)).r>=h){v=0.;break;}}
 if(v<.5){float hi=h+pas;for(int i=0;i<5;i++){float m=(h+hi)*.5;if(texture2D(d,clamp(pt(p,f,z,a,m),.001,.999)).r>=m)h=m;else hi=m;}}else h=0.;
 return clamp(pt(p,f,z,a,h),.001,.999);}
float cauri(vec2 p){ /* p : 0 = centre, y de -1 (pointe) a 1 ; distance signee approchee */
 float t=(p.y+1.)*.5;float w=2.03*pow(max(t,0.),.8)*sqrt(max(1.-t,0.));float dx=w-abs(p.x);return t<=0.||t>=1.?-max(abs(p.x),abs(p.y)):dx*.7;}
void main(){
 vec2 a=u*vA.xy+vA.zw;vec2 qa=cherche(dA,a,fA,zA,.032*kA);vec3 A=texture2D(cA,qa).rgb;
 if(uN>0.){float h=texture2D(dA,qa).r;float k=smoothstep(0.,.5,uN*1.5-(1.-qa.x)*.55-h*.45+.0);A=mix(A,texture2D(nA,qa).rgb,k);}
 if(uH>.5){vec2 t=(u-uTi.xy)/uTi.zw;if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){float m=texture2D(dA,qa).g;float al=texture2D(tT,t).a*uTa*(1.-m);A=mix(A,vec3(.985,.95,.885),al);}}
 vec3 c=A;
 if(uP>0.){
  vec2 b=u*vB.xy+vB.zw;vec2 px=u*uR;
  if(uType>.5){
   vec2 e=(px-uC.xy)/uC.zw;float s=cauri(e);float pxs=s*uC.z;
   float bord=min(uC.w*.05,uR.y*.03)+3.;float lent=1.-smoothstep(0.,bord*3.,pxs);vec2 dir=(px-uC.xy)/uR;
   vec3 B=texture2D(cB,cherche(dB,b-dir*lent*.10*vB.xy,fB,zB,.032*kB)).rgb;
   B*=1.-.45*lent;
   float m=smoothstep(-1.,1.,pxs);
   float lis=smoothstep(-bord*.5-1.5,-bord*.5+1.5,pxs)*(1.-m);
   A*=1.-.5*exp(-max(-pxs,0.)/(bord*6.))*min(1.,uP*8.);
   vec3 or=mix(vec3(.42,.25,.11),vec3(.97,.82,.55),.5+.5*sin(atan(e.y,e.x)*2.+1.2));
   c=mix(A,B,m);c=mix(c,or,lis*smoothstep(0.,.03,uP));
  }else{
   vec3 B=texture2D(cB,cherche(dB,b,fB,zB,.032*kB)).rgb;float h=texture2D(dA,qa).r;vec2 fs=(fA-vA.zw)/vA.xy;float di=length((u-fs)*vec2(uR.x/uR.y,1.));
   float k=smoothstep(0.,.42,uP*1.95-di*.72-h*.5);c=mix(A,B,k);c+=vec3(.30,.19,.08)*k*(1.-k)*1.1;
  }}
 gl_FragColor=vec4(c,1.);}`;

const Visite={q:1,lent:0,av:0,pret:0,mx:0,my:0,tx:0,ty:0,pos:0,
 init(cv){const g=this.g=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g)return false;this.cv=cv;
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
  const P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,VS));g.attachShader(P,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(P);g.useProgram(P);
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  this.U={};for(let i=0,n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i<n;i++){const k=g.getActiveUniform(P,i).name;this.U[k]=g.getUniformLocation(P,k)}
  ['cA','dA','nA','cB','dB','tT'].forEach((k,i)=>g.uniform1i(this.U[k],i));
  this.vide=this.tex(null);this.tc=document.createElement('canvas');this.tt=this.tex(null);return true},
 tex(src){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(([k,v])=>g.texParameteri(g.TEXTURE_2D,k,v));
  if(src)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([20,10,6,0]));return t},
 async image(url){const local=location.protocol==='file:';if(local&&!(window.LOCAL||{})[url])await new Promise((ok,ko)=>{const s=document.createElement('script');s.src='local/'+url.replace(/[/.]/g,'_')+'.js';s.onload=ok;s.onerror=ko;document.head.append(s)});
  const i=new Image();let o=null;if(!local){const r=await fetch(url);if(!r.ok)throw Error(r.status+' '+url);o=URL.createObjectURL(await r.blob())}i.src=local?window.LOCAL[url]:o;await i.decode();if(local)delete window.LOCAL[url];else URL.revokeObjectURL(o);return i},
 async charge(petit,avance){let n=0;const L=[];SCENES.forEach(s=>{L.push([s,'tc',`img/${s.c}${petit?'_s':''}.webp`],[s,'td',`prof/${s.p}.webp`]);if(s.nuit)L.push([s,'tn',`img/${s.nuit}${petit?'_s':''}.webp`])});
  await Promise.all(L.map(async([s,k,u])=>{try{s[k]=this.tex(await this.image(u))}catch(e){console.warn('image absente',u,e)}avance(++n/L.length)}));this.pret=1},
 taille(){const d=Math.min(devicePixelRatio||1,innerWidth<800?2:1.5)*this.q;this.W=this.cv.clientWidth;this.H=this.cv.clientHeight;this.cv.width=this.W*d;this.cv.height=this.H*d;this.g.viewport(0,0,this.cv.width,this.cv.height);this.titre()},
 /* le titre : dessiné lettre par lettre, puis posé derrière le bâtiment */
 lettres:[..."Le Cauri"].map(()=>({y:1,a:0})),
 titre(){const c=this.tc,W=c.width=2048,H=c.height=640,x=c.getContext('2d'),T='Le Cauri';x.clearRect(0,0,W,H);x.fillStyle='#fff';let f=500;x.font=`${f}px Marcellus`;f*=1980/x.measureText(T).width;f=Math.min(f,560);x.font=`${f}px Marcellus`;let X=(W-x.measureText(T).width)/2;
  [...T].forEach((l,i)=>{const o=this.lettres[i];x.globalAlpha=o.a;x.fillText(l,(W-x.measureText(T).width)/2+x.measureText(T.slice(0,i+1)).width-x.measureText(l).width,500+o.y*420)});
  const g=this.g;g.bindTexture(g.TEXTURE_2D,this.tt);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c)},
 vue(s){const e=this.W/this.H,m=.94;let x=1,y=1;if(e>s.r)y=s.r/e;else x=e/s.r;x*=m;y*=m;const ox=x>.9?(1-x)/2:Math.min(1-x-.02,Math.max(.02,s.f[0]-x/2)),oy=(1-y)*(s.ay==null?.5:s.ay);return[x,y,ox,oy]},
 /* où en est la visite : scène, passage, soir */
 etat(t){let i=0;while(i<SCENES.length-1&&t>=SCENES[i+1].a)i++;const s=SCENES[i],fin=i<SCENES.length-1?s.b+PASSAGE:s.b;
  return{i,s,h:Math.min(1,(t-s.a)/(s.b-s.a)),p:i<SCENES.length-1?Math.max(0,(t-s.b)/PASSAGE):0,n:s.nuit?Math.min(1,Math.max(0,(t-s.n0)/SOIR)):0,fin}},
 /* si l'ordinateur peine, on baisse un peu la finesse plutôt que la fluidité */
 rythme(){const n=performance.now(),d=n-this.av;this.av=n;if(d>200)return;this.lent+=((d>24?1:0)-this.lent)*.04;if(this.lent>.6&&this.q>.75){this.q*=.8;this.lent=0;this.taille()}},
 dessine(t){this.rythme();const g=this.g,U=this.U,e=this.etat(t),A=e.s,B=SCENES[e.i+1]||A;this.mx+=(this.tx-this.mx)*.06;this.my+=(this.ty-this.my)*.06;
  const doux=e.p*e.p*(3-2*e.p),zh=.10;const va=this.vue(A),vb=this.vue(B);
  const entree=e.i?.13:0,z0=entree+(e.i?zh:.05)*e.h;   /* on avance toujours, jamais en arrière */
  [[A.tc],[A.td],[A.tn],[B.tc],[B.td],[this.tt]].forEach(([x],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x||this.vide)});
  g.uniform4fv(U.vA,va);g.uniform4fv(U.vB,vb);g.uniform2fv(U.fA,A.f);g.uniform2fv(U.fB,B.f);g.uniform2f(U.uM,this.mx,this.my*.6);g.uniform2f(U.uR,this.W,this.H);
  g.uniform1f(U.zA,z0+(A.type?.62:.85)*Math.pow(e.p,1.7));g.uniform1f(U.zB,.13*doux);g.uniform1f(U.uP,e.p);g.uniform1f(U.kA,A.k||.75);g.uniform1f(U.kB,B.k||.75);g.uniform1f(U.uType,A.type);g.uniform1f(U.uN,e.n);
  const cx=(A.f[0]-va[2])/va[0]*this.W,cy=(A.f[1]-va[3])/va[1]*this.H;let ch=1,cw=1;if(A.coq){const k=1+z0*.8,o=Math.min(1,e.p*7),g2=Math.exp(Math.pow(e.p,1.25)*4.6)-1;const ph=A.coq[0]/va[1]*this.H*k,pw=A.coq[1]/va[0]*this.W*k;ch=ph*(1+g2*.16)*(e.i?o:1)+Math.pow(e.p,3)*this.H*2.4;cw=pw*(1+g2*.2)*(e.i?o:1)+Math.pow(e.p,3)*Math.max(this.W,this.H*.8)*1.2}
  if(!e.i&&e.p<.12){const k=e.p/.12;ch*=.02+.98*k*(2-k);cw*=.02+.98*k*(2-k)}
  g.uniform4f(U.uC,cx,cy,cw,ch);
  g.uniform1f(U.uH,e.i?0:1);const lt=this.W>this.H?Math.min(.84*this.W,this.H*1.5):this.W*.94,ht=lt*640/2048,m=e.h*.35+e.p;
  /* pied des lettres posé un peu sous la ligne du toit */
  const toit=(.352-va[3])/va[1]*this.H;g.uniform4f(U.uTi,(this.W-lt)/2/this.W-this.mx*.006,(toit-ht*.68+m*this.H*.12)/this.H-this.my*.004,lt/this.W,ht/this.H);g.uniform1f(U.uTa,Math.max(0,1-e.p*2.2));
  g.drawArrays(g.TRIANGLES,0,3);return e}
};
