import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=1100,H=1000;
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(2);r.setSize(W,H);r.setClearColor(0,0);
r.toneMapping=T.NoToneMapping;document.body.appendChild(r.domElement);
const s=new T.Scene();const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new T.PerspectiveCamera(30,W/H,.1,100);cam.position.set(.0,3.7,11.6);cam.lookAt(0,1.62,0);
const key=new T.DirectionalLight(0xffffff,1.6);key.position.set(-4,7,6);s.add(key);
const L=new T.TextureLoader();const tex=n=>new Promise(ok=>L.load('t/'+n+'.png',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;ok(t)}));
function rr(w,h,rad){const p=new T.Shape(),x=-w/2,y=-h/2;p.moveTo(x+rad,y);p.lineTo(x+w-rad,y);p.quadraticCurveTo(x+w,y,x+w,y+rad);p.lineTo(x+w,y+h-rad);p.quadraticCurveTo(x+w,y+h,x+w-rad,y+h);p.lineTo(x+rad,y+h);p.quadraticCurveTo(x,y+h,x,y+h-rad);p.lineTo(x,y+rad);p.quadraticCurveTo(x,y,x+rad,y);return p}
// satah lengkung bersudut bulat: alpha dalam tekstur kanvas
function cardTex(img,w,h,rad,rim){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');const R=rad*1024/w,b=rim*1024/w;
 g.fillStyle='#c3de55';g.beginPath();g.roundRect(0,0,c.width,c.height,R);g.fill();g.save();g.beginPath();g.roundRect(b,b,c.width-2*b,c.height-2*b,R-b*.6);g.clip();g.drawImage(img,b,b,c.width-2*b,c.height-2*b);g.restore();
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t}
function card(t,{w=2.6,pos,side=-1,a0=80,a1=8,k=.35,rot=[0,0,0]}){const h=w*357/640,N=80,M=16;const g=new T.PlaneGeometry(w,h,N,M);const p=g.attributes.position;
 // lengkung: hujung dalam berserenjang dgn skrin, kemudian membuka menghadap kamera
 const X=[0],Z=[0],A=[];for(let i=0;i<=N;i++){const u=i/N;const e=Math.min(1,u/k);const s=e*e*(3-2*e);const a=(a0+(a1-a0)*s)*Math.PI/180;A.push(a);if(i<N){X.push(X[i]+Math.cos(a)*w/N);Z.push(Z[i]+Math.sin(a)*w/N)}}
 const col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const ix=i%(N+1);const u=side<0?N-ix:ix;p.setX(i,side*X[u]);p.setZ(i,Z[u]);const l=.42+.58*Math.pow(Math.cos(A[u]),.6);col.set([l,l,l],i*3)}
 g.setAttribute('color',new T.BufferAttribute(col,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:cardTex(t.image,w,h,.12,.03),transparent:true,side:T.DoubleSide,vertexColors:true}));m.position.set(...pos);m.rotation.set(...rot.map(d=>d*Math.PI/180),'ZYX');return m}
window.build=async(cfg)=>{
 const groups={};
 // laptop
 const lap=new T.Group();const alu=new T.MeshStandardMaterial({color:0xd9dcdf,metalness:.75,roughness:.32});const dark=new T.MeshStandardMaterial({color:0x111312,metalness:.2,roughness:.55});
 const bw=5.0,bd=3.3;const base=new T.Mesh(new RoundedBoxGeometry(bw,.15,bd,6,.07),alu);base.position.set(0,.075,0);lap.add(base);
 const well=new T.Mesh(new T.ShapeGeometry(rr(bw*.88,bd*.46,.06)),new T.MeshStandardMaterial({color:0x6d7175,metalness:.6,roughness:.6}));well.rotation.x=-Math.PI/2;well.position.set(0,.1515,-.52);lap.add(well);
 const rows=[14,14,13,12,11];const kw=bw*.86,kd=bd*.44/6;
 rows.forEach((n,ri)=>{const u=kw/n;for(let i=0;i<n;i++){const k=new T.Mesh(new RoundedBoxGeometry(u-.045,.03,kd-.035,2,.012),dark);k.position.set(-kw/2+u*(i+.5),.165,-.52-bd*.22+kd*(ri+.5));lap.add(k)}});
 [[-2.0,.34],[-1.62,.34],[-1.22,.4],[0,1.9],[1.22,.4],[1.62,.34],[2.0,.34]].forEach(([x,w])=>{const k=new T.Mesh(new RoundedBoxGeometry(w,.03,kd-.035,2,.012),dark);k.position.set(x,.165,-.52-bd*.22+kd*5.5);lap.add(k)});
 const pad=new T.Mesh(new T.ShapeGeometry(rr(1.75,.98,.06)),new T.MeshStandardMaterial({color:0xa5a9ae,metalness:.7,roughness:.42}));pad.rotation.x=-Math.PI/2;pad.position.set(0,.152,.95);lap.add(pad);
 const lid=new T.Group();lid.position.set(0,.13,-bd/2+.03);lid.rotation.x=-14*Math.PI/180;const lh=3.15;
 const back=new T.Mesh(new RoundedBoxGeometry(bw,lh,.09,6,.045),alu);back.position.y=lh/2;lid.add(back);
 const bez=new T.Mesh(new T.ShapeGeometry(rr(bw-.05,lh-.05,.1)),new T.MeshBasicMaterial({color:0x0b0c0b}));bez.position.set(0,lh/2,.0462);lid.add(bez);
 const sw=bw-.26,sh=lh-.3;const st=await tex('p1');const c=document.createElement('canvas');c.width=1200;c.height=Math.round(1200*sh/sw);const g=c.getContext('2d');
 const gr=g.createRadialGradient(600,c.height/2,40,600,c.height/2,760);gr.addColorStop(0,'#f4ffc4');gr.addColorStop(.35,'#c3de55');gr.addColorStop(1,'#33420f');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);
 if(cfg.screen){const i=st.image,ih=c.width*i.height/i.width;g.fillStyle='#070707';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,(c.height-ih)/2,c.width,ih)}
 const ct=new T.CanvasTexture(c);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=16;
 const scr=new T.Mesh(new T.PlaneGeometry(sw,sh),new T.MeshBasicMaterial({map:ct}));scr.position.set(0,lh/2+.03,.048);lid.add(scr);lap.add(lid);
 lap.rotation.y=cfg.lapY*Math.PI/180;lap.position.set(...cfg.lapPos);s.add(lap);groups.laptop=lap;
 for(const k in cfg.cards){const m=card(await tex(cfg.cards[k].t),cfg.cards[k]);s.add(m);groups[k]=m}
 // phone
 const ph=new T.Group();const pw=1.12,phh=2.3;const body=new T.Mesh(new RoundedBoxGeometry(pw,phh,.13,8,.064),new T.MeshStandardMaterial({color:0x1b1d1c,metalness:.8,roughness:.3}));ph.add(body);
 const pt=await tex('phone');const pc=document.createElement('canvas');pc.width=560;pc.height=Math.round(560*(phh-.1)/(pw-.1));const pg=pc.getContext('2d');pg.beginPath();pg.roundRect(0,0,560,pc.height,54);pg.clip();pg.drawImage(pt.image,0,0,560,1211*560/560);const pct=new T.CanvasTexture(pc);pct.colorSpace=T.SRGBColorSpace;pct.anisotropy=16;
 const ps=new T.Mesh(new T.PlaneGeometry(pw-.1,phh-.1),new T.MeshBasicMaterial({map:pct,transparent:true}));ps.position.z=.0665;ph.add(ps);
 ph.scale.setScalar(.86);ph.position.set(...cfg.phone.pos);ph.rotation.set(...cfg.phone.rot.map(d=>d*Math.PI/180),'YXZ');s.add(ph);groups.phone=ph;
 window.show=(names)=>{for(const k in groups)groups[k].visible=!names||names.includes(k);r.render(s,cam);return r.domElement.toDataURL('image/png')};
 window.names=Object.keys(groups);
 const v=new T.Vector3(0,lh/2,0);lid.localToWorld(v);lap.updateMatrixWorld(true);v.set(0,lh/2,0);lid.localToWorld(v);v.project(cam);return [(v.x+1)/2,(1-v.y)/2]};
