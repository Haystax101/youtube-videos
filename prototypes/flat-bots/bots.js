// Flat robot cast: everything is a function of time, drawn with Canvas2D. See README.md.
export const C={cream:'#FFF3DC',ink:'#1C1A3E',violet:'#5A48F5',deep:'#3B2BC4',coral:'#FF5B4D',mint:'#2BD4A4',yellow:'#FFC936',white:'#FFFFFF',lilac:'#B9AEFF',dark:'#2A2660'};
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,u)=>a+(b-a)*u,seg=(t,a,b)=>cl((t-a)/(b-a));
export const ease=u=>u*u*(3-2*u),out=u=>1-(1-u)**3,back=u=>{const c=1.9;return u<=0?0:u>=1?1:1+(c+1)*(u-1)**3+c*(u-1)**2};
export const S=Math.sin;
export function kit(g){
  const k={};
  k.path=(f,fill,st,w)=>{g.beginPath();f();if(fill){g.fillStyle=fill;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=w;g.stroke()}};
  k.rr=(x,y,w,h,r,fill,st,sw)=>k.path(()=>g.roundRect(x,y,w,h,r),fill,st,sw);
  k.el=(x,y,a,b,fill,rot=0)=>k.path(()=>g.ellipse(x,y,Math.max(0,a),Math.max(0,b),rot,0,7),fill);
  k.ln=(p,col,w)=>{g.lineCap='round';g.lineJoin='round';k.path(()=>p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q)),null,col,w)};
  k.limb=(a,b,bend,w,col)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;g.lineCap='round';
    k.path(()=>{g.moveTo(...a);g.quadraticCurveTo(mx-dy/L*bend,my+dx/L*bend,...b)},null,col,w)};
  k.at=(x,y,s,r,f)=>{g.save();g.translate(x,y);g.rotate(r||0);Array.isArray(s)?g.scale(...s):g.scale(s,s);f();g.restore()};
  // darker right side, clipped to the shape: the one bit of shading in the look
  k.shade=(f,x,al=.13)=>{g.save();g.beginPath();f();g.clip();g.fillStyle=`rgba(28,26,62,${al})`;g.fillRect(x,-3000,6000,6000);g.restore()};
  k.txt=(s,x,y,size,col,al='center',wt=900)=>{g.font=`${wt} ${size}px "Inter Display",Inter,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)};
  k.shadow=(x,y,w)=>k.el(x,y,w,w*.13,'rgba(28,26,62,.25)');

  k.glass=(x,y,s,r)=>k.at(x,y,s,r,()=>{k.ln([[0,0],[0,-70]],C.ink,20);k.el(0,-122,58,58,C.ink);k.el(0,-122,43,43,'#DDF7FF');k.path(()=>g.arc(-4,-126,29,3.4,4.6),null,C.white,9)});
  k.board=(x,y,s,r,ticks=0)=>k.at(x,y,s,r,()=>{k.rr(-52,-70,104,140,12,C.coral);k.rr(-40,-54,80,114,5,C.white);k.rr(-22,-82,44,24,8,C.ink);
    for(let i=0;i<3;i++){k.ln([[-4,-30+i*34],[28,-30+i*34]],'#C9C3E8',8);const u=cl(ticks-i);if(u>0)k.ln([[-30,-30+i*34],[-24,-22+i*34],[-24+12*u,-22+i*34-20*u]],C.mint,8);else k.rr(-32,-38+i*34,16,16,3,null,'#C9C3E8',4)}});

  // The Inspector. Origin: between the feet. About 330 tall at s=1.
  k.inspector=(x,y,s,o={})=>{const {t=0,look=[0,0],walk=0,L=[-105,-120],R=[105,-120],off=0,tilt=0,hat=0,shadow=1,mouth='flat',sq=0,open=1,legs=1,hold,holdL,ticks=0}=o;
    const br=S(t*3.1)*3*(1-off);
    if(legs&&shadow)k.shadow(x,y+4*s,95*s);
    k.at(x,y,s,0,()=>{
      const st=S(walk)*34,mv=walk?1:0,l1=Math.max(0,S(walk+1.57))*24*mv,l2=Math.max(0,-S(walk+1.57))*24*mv;
      if(legs){k.limb([-32,-78],[-34+st,-8-l1],10,17,C.ink);k.limb([32,-78],[34-st,-8-l2],-10,17,C.ink);
        k.el(-26+st,-8-l1,27,13,C.ink);k.el(42-st,-8-l2,27,13,C.ink)}
      g.translate(0,Math.abs(S(walk))*-7+off*16);g.rotate(tilt);g.scale(1+sq*.12,1-sq*.12);
      if(holdL)holdL();
      k.limb([-72,-150],L,26,17,C.ink);
      const body=()=>g.roundRect(-84,-258+br,168,196-br,[58,58,40,40]);
      for(const d of[-1,1])k.rr(d*88-13,-196+br,26,56,10,C.ink);k.path(body,off>.5?'#9DB8B4':C.white);k.shade(body,34);
      k.rr(-30,-104,60,11,5,'rgba(28,26,62,.35)');k.rr(-30,-86,60,11,5,'rgba(28,26,62,.35)');
      // the eye
      const bl=(t*.41+.3)%1<.035?0:1,ey=-186+br,ov=Math.max(.06,open*bl*(1-off*.94));
      k.el(0,ey,58,58,C.ink);
      g.save();g.beginPath();g.arc(0,ey,47,0,7);g.clip();k.el(0,ey,47,47,C.white);
      k.el(look[0]*19,ey+look[1]*19,25,25,C.violet);k.el(look[0]*21,ey+look[1]*21,14,14,C.ink);k.el(look[0]*19+9,ey+look[1]*19-10,7,7,C.white);const lid=52*(1-ov);if(lid>1){k.rr(-60,ey-60,120,12+lid,0,'#CFC8F0');k.rr(-60,ey+48-lid,120,20+lid,0,'#CFC8F0');if(ov<.2)k.ln([[-40,ey],[40,ey]],C.ink,8)}g.restore();
      if(mouth==='o')k.el(0,-122,11,13,C.ink);else k.path(()=>{mouth==='smile'?g.arc(0,-134,19,.35,2.8):mouth==='sad'?g.arc(0,-108,17,3.6,5.8):(g.moveTo(-15,-122),g.lineTo(15,-122))},null,C.ink,8);
      // bowler hat, fitted to the top of the head
      k.at(0,-243+br-hat*70,1,hat*.35,()=>{k.path(()=>{g.moveTo(-60,4);g.bezierCurveTo(-62,-84,62,-84,60,4)},C.ink);k.rr(-61,-16,122,19,2,C.coral);k.rr(-92,0,184,18,9,C.ink)});
      if(hold)hold();
      k.limb([72,-150],R,-26,17,C.ink);k.el(...R,15,15,C.ink);k.el(...L,15,15,C.ink);
    })};

  // A person from the waist up. Origin: middle of the waist. About 560 tall at s=1.
  k.person=(x,y,s,o={})=>{const {t=0,shirt=C.mint,hair=C.ink,style='short',talk=0,look=0,brow=0,L=[-210,-40],R=[210,-40],mouth='smile',lean=0,bendL=40,bendR=-40,sleeve=shirt,eyes=1}=o;
    k.at(x,y,s,lean,()=>{const br=S(t*2.6)*4;
      if(style==='hood')k.path(()=>g.ellipse(0,-372+br,168,176,0,0,7),shirt),k.shade(()=>g.ellipse(0,-372+br,168,176,0,0,7),70);
      const b=()=>g.roundRect(-140,-250+br,280,270,[105,105,10,10]);k.path(b,shirt);k.shade(b,56);
      k.rr(-34,-290+br,68,70,30,'#EBD6C2');
      const hx=look*8,hy=-385+br;
      k.path(()=>g.ellipse(hx,hy,118,132,0,0,7),'#FBEADB');k.shade(()=>g.ellipse(hx,hy,118,132,0,0,7),hx+58,.08);
      if(style==='bun'){k.el(hx,hy-150,46,42,hair);k.path(()=>{g.ellipse(hx,hy,122,136,0,3.02,6.4);g.bezierCurveTo(hx+90,hy-66,hx-40,hy-104,hx-121,hy-6)},hair)}
      else k.path(()=>{g.ellipse(hx,hy,122,136,0,3.0,6.42);g.bezierCurveTo(hx+96,hy-74,hx+20,hy-46,hx-70,hy-80);g.quadraticCurveTo(hx-108,hy-60,hx-120,hy+18)},hair);
      const fx=hx+look*26,bl=(t*.37+.5)%1<.035?.1:eyes;
      for(const d of[-1,1]){k.el(fx+d*42,hy+6,12,16*bl,C.ink);k.ln([[fx+d*42-19,hy-34-brow*(d<0?1:.3)*14],[fx+d*42+19,hy-34-brow*(d>0?1:.3)*14]],C.ink,9)}
      k.path(()=>{g.moveTo(fx-2,hy+22);g.lineTo(fx+8,hy+36);g.lineTo(fx-3,hy+38)},null,'#D9B79E',6);
      if(talk>.12){const h=7+talk*25;g.save();g.beginPath();g.ellipse(fx,hy+70,30-talk*5,h,0,0,7);g.fillStyle=C.ink;g.fill();g.clip();k.el(fx,hy+70+h,22,h*.75,C.coral);g.restore()}
      else k.path(()=>mouth==='smile'?g.arc(fx,hy+50,26,.5,2.64):(g.moveTo(fx-20,hy+70),g.lineTo(fx+20,hy+68)),null,C.ink,8);
      k.limb([-122,-190+br],L,bendL,48,sleeve);k.limb([122,-190+br],R,bendR,48,sleeve);k.el(...L,30,30,'#FBEADB');k.el(...R,30,30,'#FBEADB');
    })};
  return k}
