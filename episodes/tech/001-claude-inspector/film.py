"""New shots of the Claude inspector Short: python film.py film OUT FRAMES [samples] [percent]. Frames count from the start of the whole video.
0-5.72 s and the keyboard close-up come from prototypes/dark-styles/anim.py (see build.sh)."""
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H+'/../../../prototypes/dark-styles')
from bots import *
_,_,out,fr=sys.argv[:4];spp=int(sys.argv[4]) if len(sys.argv)>4 else 24;pc=int(sys.argv[5]) if len(sys.argv)>5 else 100
J=json.load(open(H+'/words.json'));AMP=J['amp'];B={b['id']:b for b in J['beats']}
def w(b,word):return next(x['s'] for x in B[b]['words'] if x['w'].lower().strip('.,?!').startswith(word))
def amp(t):i=t*30;k=int(i);return AMP[min(k,len(AMP)-1)] if k>=0 else 0
AMBER=(1,.42,.05,1);RED=(1,.035,.02,1);ICE=(.55,.8,1,1);DIM=(.35,.38,.4,1)
S=['pre','banned','vault','key','spyware','clones','print','many','switch','engineer','tenth','caught','question'];CUT=[0,7.23]+[B[s]['s']-.04 for s in S[2:6]]+[B['print']['s']-.04,w('print','to')-.04]+[B[s]['s']-.04 for s in S[8:]]
bone=M['bone']=mat('bone',(.5,.48,.44),.42,.05,.4);slate=M['slate']=mat('slate',(.12,.17,.24),.36,.1,.5);M['floor'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.24
bpy.ops.mesh.primitive_plane_add(size=80);fin(bpy.context.object,'floor')
only=set(int(f) for f in frames(fr));used={max(i for i,c in enumerate(CUT) if f/24>=c-1e-6) for f in only};need=lambda *n:any(S.index(x) in used for x in n)      # build only what these frames show
INS=Bot(torch=True);DEV=Bot(bone,AMBER,torch=True,phones=True);ENG=Bot(slate,ICE,speaker=True)
SET={k:empty((0,0,0)) for k in S}
def light(k,l,at,sx,sy,p,col=(1,1,1)):o=area(l,at,sx,sy,p,col);o.parent=SET[k];return o
def base(k,g=1,rim=(.7,1,.25)):
    light(k,(-3.4,-2.2,3.6),(0,0,1.3),.6,3.4,250*g,(.86,.94,1));light(k,(3.4,-1.6,3.2),(0,0,1.4),.4,3.4,230*g);light(k,(-1.2,-4.6,3.8),(0,0,1.2),2.4,1.2,90*g);light(k,(-2.4,2.2,1.4),(0,0,1.3),.3,3,150*g,rim)
if need('banned'):
    k=SET['banned'];base('banned',.9,AMBER[:3]);box((2.3,1.1,.1),(0,-1.0,.62),'body',.04,k);box((.08,.9,.6),(-1.0,-1.0,.3),'body',.02,k);box((.08,.9,.6),(1.0,-1.0,.3),'body',.02,k)
    dl=empty((0,-1.0,.67),(0,0,rad(180)),k);mini_laptop(dl,glow((.9,.95,1),1.2),.68);light('banned',(0,-1.0,1.35),(0,0,1.9),.8,.4,14,(1,.75,.45))
    CARD=[]
    for i in(-1,1):
        g=grp(parent=k);slab(1.12,.72,.05,.09,(0,0,0),'satin',g,(rad(90),0,0),.015);e=glow(LIME,3);c=line([(.545*x,-.03,.345*z) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))],.012,e,g,True,True);cyl(.14,.03,(-.33,-.035,.06),e,g,(rad(90),0,0),0);slab(.4,.07,.01,.03,(.14,-.03,.14),'steel',g,(rad(90),0,0),0);slab(.28,.06,.01,.028,(.08,-.03,0),'steel',g,(rad(90),0,0),0)
        x=grp(parent=g);xm=glow(RED,0);slab(1.0,.13,.05,.03,(0,-.09,0),xm,x,(rad(90),rad(33),0),.01);slab(1.0,.13,.05,.03,(0,-.09,0),xm,x,(rad(90),rad(-33),0),.01);CARD.append((g,e,x,xm))
if need('vault','key'):
    for q in('vault','key'):
        k=SET[q];light(q,(-3.2,-1.5,3.4),(0,0,.9),.5,3,230,(.86,.94,1));light(q,(3.2,-1.2,2.8),(0,0,.9),.4,3,200);light(q,(.6,-4.2,3.6),(0,0,.8),2,1,70)
    V=empty((0,0,0));X=1.5;h=.12
    for a,b in(((X,X,h),(0,0,h/2)),((X,X,h),(0,0,X-h/2)),((h,X,X-2*h),(-X/2+h/2,0,X/2)),((h,X,X-2*h),(X/2-h/2,0,X/2)),((X-2*h,h,X-2*h),(0,X/2-h/2,X/2))):box(a,(b[0],b[1],b[2]+.14),'body',.025,V)
    for x in(-1,1):
        for y in(-1,1):cyl(.09,.14,(x*.55,y*.55,.07),'rubber',V,bev=.01)
    inn=glow(LIME,0);bpy.ops.mesh.primitive_plane_add(size=1.2,location=(0,.6,.89),rotation=(rad(90),0,0));fin(bpy.context.object,inn,V)
    IN=grp((0,.18,.89),(rad(90),0,0),V);ineye=eye(IN,.72)
    DR=grp((-.66,-.75,.89),parent=V);slab(1.32,1.3,.12,.06,(.66,0,0),'satin',DR,(rad(90),0,0),.03);tor(.36,.03,(.66,-.07,.1),'steel',DR,(rad(90),0,0));DIAL=grp((.66,-.09,.1),(rad(90),0,0),DR);cyl(.3,.06,(0,0,0),'black',DIAL,bev=.01);lk=glow(RED,5);tor(.25,.012,(0,0,.035),lk,DIAL);cyl(.055,.02,(0,.04,.032),'rubber',DIAL,bev=0);slab(.05,.15,.02,.01,(0,-.03,.032),'rubber',DIAL,bev=0)
    text('umber-finch.bin',.135,glow((.9,.94,.9),1.6),DR,(.66,-.068,-.43),(rad(90),0,0));vl=light('vault',(0,-.2,.9),(0,-3,.6),.8,.8,0,(.6,1,.2));vl.parent=V
    box((1.15,1.15,.42),(1.12,1.0,.21),'body',.04,SET['vault']);pane=[]
    for i in(-1,1):g=grp(parent=SET['vault']);slab(1.7,2.7,.05,.1,(0,0,-.03),'satin',g,(0,0,0),.015);screen(1.62,2.6,(0,0,.0),g,e=1.2,img='app-tall.png',rough=.5);pane.append(g)
    random.seed(5)
    for q in('vault','key'):
        for i in range(26):a=i/25;ball(.055,(-3.6+7.2*a,2.6+.3*math.sin(i),3.3-.75*math.sin(a*math.pi*2.0)**2-.1*(i%2)),glow([RED,AMBER,LIME,(1,.8,.5,1)][i%4],14),SET[q])
    KY=grp(parent=SET['key']);ke=glow(LIME,4);kbd=mat('kbd',(.35,.5,.12),.25,.8,.3,em=.5);KY2=grp(parent=KY);tor(.2,.05,(0,0,.62),kbd,KY2,(rad(90),0,0));tor(.2,.012,(0,-.05,.62),ke,KY2,(rad(90),0,0));cyl(.045,.62,(0,0,.14),kbd,KY2,bev=.005)
    for z,l in((-.1,.13),(-.02,.09)):box((l,.05,.05),(l/2,0,z),kbd,.008,KY2)
    kb,kbe=beam_mat((.7,1,.4));kc=cyl(.75,5,(0,-1.4,3.2),kb,SET['key'],bev=0,r2=.12);kc.visible_shadow=False
if need('spyware'):
    k='spyware';light(k,(-3,-1.2,2.6),(0,0,1.4),.4,3.6,420,(1,.09,.05));light(k,(3,-1.2,2.6),(0,0,1.4),.4,3.6,420,(1,.09,.05));light(k,(0,-4.4,4.2),(0,0,1.2),1.6,1,90);light(k,(0,2.6,3.2),(0,0,1.4),2,.4,160,(1,.12,.06))
    cyl(1.15,.12,(0,0,.06),'body',SET[k],bev=.02);tor(1.12,.014,(0,0,.125),glow(RED,6),SET[k])
    for x in(-1,1):
        for y,z in((-.6,4.3),(.6,4.6)):
            b,be=beam_mat((1,.25,.18));be.inputs[1].default_value=.085;c=cyl(.9,4.6,(x*1.1,y*.5,2.2),b,SET[k],(0,rad(x*24),0),bev=0,r2=.1);c.visible_shadow=False;c.visible_glossy=False
if need('clones','many'):
    before=set(sc.collection.objects);CL=Bot('satin',DIM);CL.at(0,0);CL.eye((0,0),.9,.55);col=bpy.data.collections.new('clone')
    for o in set(sc.collection.objects)-before:
        col.objects.link(o);sc.collection.objects.unlink(o)
    CL.U.location=(0,0,.5)
    for q in('clones','many'):base(q,1.25,(.85,.92,1) if q=='clones' else (1,.2,.1))
    ROW=[];TAG=[];FP=[];tagm=glow(AMBER,4);fpm=glow(RED,5)
    for r in range(4):
        y=-.4+1.75*r;d=empty((0,0,0));box((40,.95,.16),(0,y,.08),'body',.03,d);box((40,.02,.03),(0,y-.485,.1),glow(DIM,1.2),.004,d);ROW.append(d)
        for i in range(9):
            o=an(bpy.data.objects.new('i',None));o.instance_type='COLLECTION';o.instance_collection=col;sc.collection.objects.link(o);tg=grp(parent=o);cyl(.23,.04,(0,0,0),tagm,tg,(rad(90),0,0),.008);text('$',.34,'black',tg,(0,-.03,0),(rad(90),0,0),.004);fg=grp(parent=o);fingerprint(fg,.62,fpm);TAG.append((o,r,i,y,tg,fg))
if need('print'):
    base('print');k=SET['print'];cyl(.95,.5,(-.62,-1.0,.25),'body',k,bev=.03);tor(.93,.013,(-.62,-1.0,.505),'limes',k);pl=empty((-.62,-1.0,.51),(0,0,rad(16)),k);mini_laptop(pl,None,.88);FG=grp(parent=k);fm=glow(LIME,4);fgs=fingerprint(FG,1.0,fm);light('print',(-.62,-2.2,2.6),(-.62,-.8,.9),.8,.5,45);sl=grp(parent=k);sb=glow((.8,1,.5),6);cyl(.012,1.1,(0,0,0),sb,sl,(0,rad(90),0),0)
if need('switch'):
    k=SET['switch'];base('switch',1.0);P=grp((0,.1,1.95),(rad(84),0,0),k);slab(2.7,3.7,.12,.16,(0,0,-.07),'satin',P,bev=.03);slab(2.56,3.56,.01,.12,(0,0,-.006),'rubber',P,bev=0);TG=[]
    for i,(n,a) in enumerate((('Notifications',.9),('Dark mode',.7),('Usage data',.75),('Device check',.8))):
        y=1.25-i*.82;text(n,.2,glow((.92,.95,.92),1.5),P,(-1.08,y,.012),d=.003).data.align_x='LEFT'
        if i<3:m=glow(LIME,2);slab(.62,.32,.05,.158,(.82,y,.02),m,P,bev=.01);g=grp((.97,y,.06),parent=P);cyl(.125,.05,(0,0,0),bone,g,bev=.012);TG.append((g,m,y))
        else:
            for j in range(16):a=j/16*2*math.pi;line([(.82+.33*math.cos(b),y+.18*math.sin(b),.006) for b in(a,a+.12,a+.24)],.011,glow(RED,4),P)
        if i<3:slab(2.3,.008,.004,.003,(0,y-.41,.002),'steel',P,bev=0)
if need('engineer'):base('engineer',1.1,ICE[:3])
if need('tenth'):
    k=SET['tenth'];light('tenth',(-3.4,-1,4),(0,2,.5),.6,4,330,(.86,.94,1));light('tenth',(3.4,0,4),(0,2,.5),.6,4,300);TL=[]
    for i in range(10):
        g=empty((-.95+1.9*(i%2),-1.6+1.55*(i//2),0),(0,0,rad(8 if i%2==0 else -8)),k);m=glow((.5,.55,.6),.12);L=mini_laptop(g,m,.98);TL.append((g,m,L))
    BIT=[];random.seed(3)
    for i in range(46):BIT.append((an(box((.055,.055,.055),(0,0,0),glow(LIME,5),.006,k)),random.uniform(-.6,.6),random.uniform(-.12,.3),random.uniform(0,.5),random.uniform(1.4,2.8),random.uniform(-1,1)))
if need('caught'):
    k='caught';light(k,(0,-.6,6),(0,0,0),1.2,1.2,420);light(k,(-3.4,-2.2,3.6),(0,0,1.3),.6,3.4,120,(.86,.94,1));light(k,(3.4,-1.6,3.2),(0,0,1.4),.4,3.4,150,AMBER[:3]);light(k,(-2.2,2.4,2),(0,0,1.3),.3,3,160,(.7,1,.25))
if need('question'):light('question',(-3,-2.6,2.6),(0,0,1.8),.5,3.4,200,(.5,1,.2));q2=light('question',(3,-2.6,2.6),(0,0,1.8),.5,3.4,200,(1,.1,.05));light('question',(0,2.4,3),(0,0,1.8),2,.4,140)
for x in S:hide(SET[x],True)
def dur(i):return (CUT[i+1] if i+1<len(CUT) else J['dur'])-CUT[i]
def pose(i,t):
    s=S[i];q=t-CUT[i];D=dur(i);u=q/D
    for x in S:hide(SET[x],x!=s)
    def show(*b):
        for x in(INS,DEV,ENG):hide(x.R,x not in b)
    if need('vault','key'):hide(V,s not in('vault','key'))
    if need('clones','many'):
        for d in ROW:hide(d,s not in('clones','many'))
        for o,*_ in TAG:hide(o,s not in('clones','many'))
    if s=='banned':
        show(DEV);T0,T1=w(s,'two'),w(s,'banned');DEV.at(0,.1,0,t);l=keys(t,[(CUT[i],0),(T0,0),(T0+.25,-1),(T0+.6,-1),(T0+.85,1),(T1-.1,1),(T1+.2,0)]);DEV.body(8,2*math.sin(t*2),0);DEV.head(-9*ez(t,T0-.1,T0+.2)+12*ez(t,T1+.3,T1+.6),-7*l,16*l);DEV.eye((l,.5-1.0*ez(t,T1+.3,T1+.6)),mix(1.1,.6,ez(t,T1,T1+.15)));DEV.torch((0,-1,0),(0,.4,.9),0);DEV.T.scale=(.001,)*3
        ty=.05*math.sin(t*22);DEV.arm(0,(-.36,-.72,.86+ty),(-.8,-.3,.8));DEV.arm(1,(.36,-.72,.86-ty),(.8,-.3,.8))
        for j,(g,e,x,xm) in enumerate(CARD):
            a=back(t,T0+.12*j,T0+.35+.12*j);b=back(t,T1+.14*j,T1+.2+.14*j,.8);sh=.05*math.sin(t*60)*max(0,1-abs(t-T1-.14*j-.2)/.2);g.location=((-.66 if j==0 else .66)+sh,-.35,2.62+.55*a+.03*math.sin(t*3+j)-.05*b);g.rotation_euler=(rad(8),rad((-6 if j==0 else 5)*b),rad(-8 if j==0 else 8));g.scale=(max(.01,a),)*3;hide(g,a<=0);x.scale=(max(.01,mix(2.2,1,b)),)*3;hide(x,a<=0 or t<T1+.14*j);em(xm,8);em(e,3 if t<T1+.14*j+.1 else 3,LIME if t<T1+.14*j+.1 else RED)
        look(orbit((0,0,0),mix(8.0,7.2,u),mix(-10,8,u),mix(2.1,2.3,u)),(0,-.3,1.72),56,4,(0,-.6,2))
    elif s=='vault':
        show(DEV);T0,T1=w(s,'find'),w(s,'locked');o=out3(t,T0-.25,T0+.75);box_step=0;DEV.at(1.12,1.0,-26,t,.42);DEV.body(20);DEV.head(16,-9,keys(t,[(T1,-4),(T1+.4,6)]));DEV.eye((-.6,-.8),1.1);DEV.arm(0,(-.62,-.62,.95),None);DEV.arm(1);DEV.torch((0,0,1),(0,.4,.9),0);DEV.T.scale=(.001,)*3
        for j,g in enumerate(pane):x=-1 if j==0 else 1;g.location=(x*(.86+1.75*o),-1.35,1.55);g.rotation_euler=(rad(90),0,rad(x*-38*o))
        DR.rotation_euler=(0,0,0);DIAL.rotation_euler=(rad(90),0,rad(20*math.sin(t*2.4)));em(inn,0);ineye((0,0),1,0);em(lk,5+2*math.sin(t*7),RED);vl.data.energy=0
        look(orbit((0,0,0),mix(7.4,5.9,ez(u,0,1)),mix(-20,-4,u),mix(2.0,1.7,u)),(.2,0,mix(1.5,1.4,u)),50,2.2,(0,-.8,1))
    elif s=='key':
        show();T0,T1=w(s,'send')-.45,w(s,'key');dn=ez(t,T0,T1);tn=ez(t,T1+.02,T1+.24);op=back(t,T1+.28,T1+.85,.6);KY.scale=(1.15,)*3;KY.location=(0,mix(-1.75,-1.12,ez(t,T1-.25,T1)),mix(4.6,.99,dn));KY.rotation_euler=(rad(mix(0,90,ez(t,T0+.2,T1-.1))),0,0);KY2.rotation_euler=(0,0,rad(mix(500*(1-dn),0,ez(t,T1-.2,T1))+90*tn));KY2.location=(0,0,.22);hide(KY,t<T0 or tn>=1);kbe.inputs[1].default_value=.13*ez(t,T0-.5,T0)*(1-ez(t,T1,T1+.3));DIAL.rotation_euler=(rad(90),0,rad(90*tn));em(lk,6,LIME if tn>.5 else RED)
        DR.rotation_euler=(0,0,rad(-118*max(0,op)));em(inn,2.4*cl(op));ineye((.6*math.sin((t-T1)*7),0),mix(.6,1.1,cl(op)),cl(op*2));vl.data.energy=90*cl(op)
        look(orbit((0,-.7,0),mix(7.0,6.3,ez(t,T0-.3,T1+.6)),keys(t,[(CUT[i],-6),(T1-.1,44),(T1+.3,40),(T1+1.0,16)]),mix(2.3,1.8,u)),(0,-.95,mix(1.7,1.15,ez(t,T0+.2,T1))),50,2.6,(0,-.9,1))
    elif s=='spyware':
        show(INS);T0=w(s,'so');T1=w(s,'really');a=ez(t,T0-.1,T0+.9);INS.at(0,0,8*math.sin(q*2.2)*(1-a),t,.12);INS.body(-5+5*a,3*math.sin(t*2));l=keys(q,[(0,0),(.25,-1),(.7,-1),(1.0,1),(T0-CUT[i],1),(T0-CUT[i]+.35,0)]);INS.head(4-8*(1-a)*.4,-8*l,24*l);INS.eye((.9*l+.3*math.sin(t*8)*a,.1),mix(.6,1.2,ez(t,T1,T1+.4)));up=1-a;INS.arm(0,mix((-.72,-.38,.62),(-.8,-.4,1.35),up),mix((-.83,-.1,.77),(-.95,-.12,1.0),up));INS.arm(1,mix((.72,-.38,.62),(.8,-.4,1.35),up),mix((.83,-.1,.77),(.95,-.12,1.0),up));INS.torch((0,-1,0),(0,.4,.9),0);INS.T.scale=(.001,)*3
        look(orbit((0,0,0),mix(7.6,3.7,a)-.25*u,mix(-14,6,u),mix(1.5,1.9,a)),(0,-.2,mix(1.42,1.95,a)),56,3,(0,-.6,1.95))
    elif s in('clones','many'):
        show();TS=w('clones','sell');v=t-CUT[5]
        for o,r,k,y,tg,fg in TAG:
            d=1 if r%2==0 else -1;x=((k*1.75+d*v*.62*(1 if s=='clones' else .35)+7.9+r*.6)%15.75)-7.9;o.location=(x,y,.16+.015*math.sin(t*8+k));o.rotation_euler=(0,0,rad(5*math.sin(t*2+k*1.3+r)));a=back(t,TS+.05*k+.08*r,TS+.25+.05*k+.08*r) if s=='clones' else 0;tg.location=(0,-.1,2.85);tg.scale=(max(.01,a),)*3;tg.rotation_euler=(0,0,rad(20*math.sin(t*3+k)));hide(tg,a<=0)
            b=back(q,.12+.05*abs(x),.35+.05*abs(x)) if s=='many' else 0;fg.location=(0,-.1,2.86);fg.scale=(max(.01,b),)*3;hide(fg,b<=0 or r>1)
        if s=='clones':look((mix(-1.6,.9,u),mix(-7.8,-8.6,u),mix(2.5,3.5,u)),(mix(-.3,.2,u),1.0,1.45),52,5,(0,-.6,1.8))
        else:look((mix(1.4,-.2,u),mix(-9.6,-8.4,u),mix(3.6,3.1,u)),(0,1.0,1.75),52,6,(0,-.4,2.0));em(fpm,4+2*math.sin(t*9))
    elif s=='print':
        show(INS);T0=w(s,'takes');T1=w(s,'fingerprint');INS.at(1.0,.25,-46,t);INS.body(9+2*math.sin(t*3),3*math.sin(t*4));INS.head(10-16*ez(t,T1,T1+.3),7,3*math.sin(t*2));INS.eye((.4*math.sin(t*6),mix(-.4,.5,ez(t,T1,T1+.3))),1.1);hd=(.46,-.84,.98);INS.arm(1,hd,(.8,-.42,.82));INS.arm(0);INS.T.scale=(1,1,1);INS.torch((-.62+.3*math.sin(t*4),-1.0,.95),hd,1,.4)
        a=back(t,T1-.35,T1+.05,.8);FG.location=(-.62,-1.15,mix(1.2,2.0,cl(a)));FG.scale=(max(.01,a),)*3;FG.rotation_euler=(0,0,rad(12+10*math.sin(t*1.7)));hide(FG,a<=0);sl.location=(-.62,-1.3,2.0+.5*math.sin((t-T1)*5));hide(sl,t<T1);em(fm,3+2.5*math.exp(-3*max(0,t-T1)))
        look(orbit((0,0,0),mix(8.8,8.2,u),mix(14,-2,u),mix(2.0,2.1,u)),(.1,-.5,1.5),56,4,(0,-.9,1.7))
    elif s=='switch':
        show();T0=w(s,'switch')
        for j,(g,m,y) in enumerate(TG):f=CUT[i]+.12+.2*j;a=ez(t,f,f+.14);on=a if j%2==0 else 1-a;g.location=(mix(.67,.97,on),y,.06);em(m,mix(.15,2.4,on),LIME if on>.1 else DIM)
        INS.at(1.5,-.35,-24,t);INS.body(4,-7);INS.head(keys(t,[(T0,-4),(T0+.3,12)]),9*math.sin(t*3),-16);INS.eye((-.7,-.4),1);sh=ez(t,T0,T0+.25);INS.arm(0,mix((-.72,-.38,.62),(-.98,-.42,1.12),sh),mix((-.83,-.1,.77),(-.9,-.1,.8),sh));INS.arm(1,mix((.72,-.38,.62),(.98,-.42,1.12),sh),mix((.83,-.1,.77),(.9,-.1,.8),sh));INS.torch((0,-1,0),(0,.4,.9),0);INS.T.scale=(.001,)*3
        a=ez(t,CUT[i]+.3,T0+.3);look((mix(-1.5,.7,u),mix(-7.8,-6.7,a),mix(2.6,1.7,a)),(mix(0,.0,a),0,mix(1.9,1.4,a)),50,4,(.4,-.1,1.2))
    elif s=='engineer':
        show(ENG,INS);T0=w(s,'turned');a=amp(t);ENG.at(.32,-.55,-6,t);ENG.body(4+3*a,2*math.sin(t*2.3),4*math.sin(t*1.7));ENG.head(-3-6*a,5*math.sin(t*2.6),keys(t,[(T0-.3,4),(T0,-22),(T0+.7,-22),(T0+1.0,2)]));ENG.eye((.2*math.sin(t*3),.1),1.0,.85+.3*a);ENG.talk(a,t);g=.12*math.sin(t*4.2);ENG.arm(0,mix((-.7,-.62,.98+g),(-.98,-.3,1.2),ez(t,T0-.1,T0+.15)),(-.9,-.2,.85));ENG.arm(1,(.72,-.6,.95-g),(.9,-.2,.82))
        off=ez(t,T0+.25,T0+.5);INS.at(-1.0,.75,14,t if off<1 else 0);INS.body(24*off);INS.head(20*off,-6,10);INS.eye((.5,-.2-.6*off),1-.4*off,(1-off)*(1 if int(t*24)%3 or off==0 else .3));INS.arm(0);INS.arm(1);INS.torch((0,-1,0),(0,.4,.9),0);INS.T.scale=(.001,)*3
        look(orbit((0,0,0),mix(7.7,7.0,u),mix(12,-6,u),mix(1.9,1.85,u)),(-.12,-.2,1.48),56,3.2,(.3,-1.1,1.8))
    elif s=='tenth':
        show();T0=w(s,'one');T1=w(s,'deleting')
        for j,(g,m,L) in enumerate(TL):
            on=back(t,T0-.05,T0+.2) if j==2 else 0;off=ez(t,T1+.25,T1+.9);em(m,.1+.16*max(0,math.sin((t-CUT[i]-.12*j)*4))*(t<T0)+(2.6*on*(1-off)),LIME if on>0 else (.5,.55,.6))
        gx,gy=TL[2][0].location[:2]
        for o,x,y,dl,sp,r in BIT:p=cl((t-T1-dl*.8)/1.1);hide(o,not 0<p<1);o.location=(gx+x+.25*r*p,gy+.3+y*.3,.35+max(0,y)+sp*p);o.scale=(1.3*(1-p),)*3;o.rotation_euler=(r*6*p,sp*3*p,0)
        a=ez(t,T0-.2,T1);look((mix(-.7,.25,u),mix(-7.6,-5.6,a),mix(4.6,3.5,a)),(mix(.1,-.45,a),mix(1.4,.45,a),mix(.2,.75,a)),50,5,(gx,gy,.5))
    elif s=='caught':
        show(INS,DEV);T0=w(s,'inspected');T1=w(s,'inspector');INS.at(.72,.2,-28,t,.12*max(0,math.sin(cl((t-T1)/.3)*math.pi)));up=back(t,T1-.05,T1+.25);INS.body(-7*up,3*math.sin(t*9)*up*.5);INS.head(-6,0,keys(t,[(CUT[i],24),(T1-.1,24),(T1+.1,-6)]));INS.eye((-.6,-.1),mix(1.1,.5,cl(up)),1,mix(1,.75,cl(up)));INS.arm(0,mix((-.72,-.38,.62),(-.86,-.34,1.62),up),mix((-.83,-.1,.77),(-1.0,-.1,1.15),up));INS.arm(1,mix((.72,-.38,.62),(.86,-.34,1.62),up),mix((.83,-.1,.77),(1.0,-.1,1.15),up));INS.torch((0,-1,0),(0,.4,.9),0);INS.T.scale=(.001,)*3
        DEV.at(mix(-1.35,-1.02,ez(t,CUT[i],T1)),-.75,46,t,0,1 if t<T1 else 0);DEV.body(10);DEV.head(-2,-7,2*math.sin(t*3));DEV.eye((.3,.1),1.1);hd=(.62,-.78,1.12);DEV.arm(1,hd,(.86,-.36,.86));DEV.arm(0);DEV.T.scale=(1,1,1);DEV.torch((.72+.12*math.sin(t*4),-.3,1.75+.1*math.cos(t*4)),hd,ez(t,T1-.12,T1-.02),.4,260)
        look(orbit((0,0,0),mix(8.4,7.5,u),mix(-12,6,u),mix(1.9,1.8,u)),(-.08,-.2,1.5),56,4,(.6,-.3,1.9))
    elif s=='question':
        show(INS);T0=w(s,'spyware');INS.at(0,0,0,t);INS.body(0,2*math.sin(t*2));INS.head(-2,4*math.sin(t*1.7),keys(t,[(CUT[i],-14),(CUT[i]+.7,-10),(T0-.1,12),(T0+.4,0)]));a=ez(t,T0-.05,T0+.15);INS.eye((keys(t,[(CUT[i],-.7),(T0-.1,.7),(T0+.4,0)]),0),mix(1.2,.7,a),1,1,tuple(mix(LIME[:3],RED[:3],a)) );INS.arm(0);INS.arm(1);INS.torch((0,-1,0),(0,.4,.9),0);INS.T.scale=(.001,)*3
        look(orbit((0,0,0),mix(4.6,3.5,u),mix(-12,8,u),1.95),(0,-.2,mix(1.72,1.8,u)),56,2.6,(0,-.75,1.86))
if __name__=='__main__':render(out,frames(fr),pose,CUT,spp,pc)
