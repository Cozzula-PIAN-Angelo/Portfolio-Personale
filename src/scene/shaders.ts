export const VERTEX = `#version 300 es

void main() {
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0,1);
}`

export const ROOM = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uR;
uniform float uT,uOn,uDay,uRA,uRB,uPh;
uniform vec3 uGA,uGB;
uniform vec3 uCam;
uniform vec4 uA,uB;
uniform vec3 uLA,uLB;
uniform sampler2D tA,tB,tP;
#define S3 .51

float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

vec3 tap(sampler2D t,vec2 u,float l) {
  vec2 e=smoothstep(vec2(1.02),vec2(.98),abs(u));
  return textureLod(t,u*vec2(.5,-.5)+.5,l).rgb*e.x*e.y;
}

vec3 win(vec3 P,vec4 w,vec3 l,vec3 n) {
  vec3 C=w.xyz+l*7.;
  float t=dot(C-P,n)/dot(l,n);
  vec3 h=P+t*l-C;
  vec3 U=normalize(cross(vec3(0,1,0),n));
  return vec3(dot(h,U),h.y,t)/vec3(1.3,1.3,1.);
}
const vec3 NW=vec3(.83,0.,.557);

vec3 beam(sampler2D T,vec3 P,vec4 w,vec3 l,vec3 g,float r,int n,float j) {
  if(w.w<.003)return vec3(0);
  vec3 q=win(P,w,l,NW);
  if(max(abs(q.x),abs(q.y))>1.25+r*1.7)return vec3(0);
  float s=r*(.35+.65*q.z/7.),L=log2(max(1.,s*512.*1.5/sqrt(float(n)))+.35);
  vec3 c=vec3(0);
  for(int i=0;i<n;i++) {
    float f=sqrt((float(i)+.5)/float(n)),a=float(i)*2.39996+j;
    c+=tap(T,q.xy+vec2(cos(a),sin(a))*f*s,L);
  }
  vec2 d=q.xy*vec2(.21,.15)+vec2(uT*.006,uT*.0023);
  float lf=texture(tP,d).b*.6+texture(tP,d*1.9-uT*.004).b*.4;
  return c/float(n)*w.w*(q.x<-.33?g.x:q.x<.33?g.y:g.z)*mix(.16,1.3,smoothstep(.40,.60,lf));
}

vec3 glow(sampler2D T,vec3 P,vec4 w,vec3 l) {
  vec3 d=P-w.xyz;
  d.x*=.62;
  return textureLod(T,vec2(.5),8.6).rgb*w.w/(1.+2.6*dot(d,d));
}

struct Hit {
  float t;
  vec3 n;
};

void try_(inout Hit h,float t,vec3 n,bool ok) {
  if(t>0.&&t<h.t&&ok) {
    h.t=t;
    h.n=n;
  }
}

Hit scene(vec3 O,vec3 D) {
  Hit h=Hit(1e3,vec3(0,0,1));
  float t=-O.z/D.z;
  try_(h,t,vec3(0,0,1),true);
  t=-O.y/D.y;
  try_(h,t,vec3(0,1,0),true);
  for(int i=0;i<3;i++) {
    float y=.17*float(i+1),z=1.62-.5*float(i);
    t=(y-O.y)/D.y;
    try_(h,t,vec3(0,1,0),O.z+t*D.z<z&&O.z+t*D.z>0.);
    t=(z-O.z)/D.z;
    float yy=O.y+t*D.y;
    try_(h,t,vec3(0,0,1),yy<y&&yy>y-.17);
  }
  return h;
}

void main() {
  vec2 f=gl_FragCoord.xy,u=(f*2.-uR)/uR.y;
  float j=hash(f)*6.283;
  vec3 O=vec3(0.,1.5,6.4),D=normalize(vec3((u.x+uCam.x)*uCam.z,(u.y+uCam.y)*uCam.z-.035,-1.));
  Hit h=scene(O,D);
  vec3 P=O+D*h.t,n=h.n;
  bool wall=n.z>.5&&P.z<.01,flat_=n.y>.5;
  vec2 s=flat_?P.xz:P.xy;
  vec4 big=texture(tP,s*.21),fin=texture(tP,s*.93+.37),mic=texture(tP,s*3.1);
  vec2 g=(big.xy-.502)*(wall?1.25:.45)+(fin.xy-.502)*.42+(mic.xy-.502)*.2;
  vec3 N=normalize(n-(flat_?vec3(g.x,0,g.y):vec3(g,0))*.62);
  float alb=.60+.26*(big.b-.5)+.20*(fin.b-.5)+.12*(mic.b-.5);
  float ao=1.;
  for(int i=0;i<3;i++) {
    float y=.17*float(i+1),z=1.62-.5*float(i);
    float e=length(vec2(P.y-y,P.z-z));
    N=normalize(mix(N,normalize(vec3(0,1,1)),.75*smoothstep(.022,.002,e)));
    float k=length(vec2(P.y-y+.17,P.z-z));
    if(P.z>=z-.001||P.y<=y)ao*=mix(1.,.45+.55*smoothstep(0.,.2,k),step(z-.001,P.z)*step(y-.171,P.y));
  }
  ao*=.42+.58*smoothstep(0.,.34,length(vec2(P.y-S3,P.z)));
  if(flat_&&P.y<.01) {
    vec2 q=abs(fract(vec2(P.x/1.7+.3,(P.z-1.62)/1.1))-.5);
    float w=.5-max(q.x+0.,q.y);
    alb*=mix(.45,1.,smoothstep(.0,.006,w));
  }
  vec3 A=vec3(1.,.955,.885)*alb;
  vec3 dA=beam(tA,P+N*.01,uA,uLA,uGA,uRA,32,j),dB=beam(tB,P+N*.01,uB,uLB,uGB,uRB,32,j);
  vec3 dir=dA*max(0.,dot(N,uLA))+dB*max(0.,dot(N,uLB));
  vec3 bounce=(glow(tA,P,uA,uLA)+glow(tB,P,uB,uLB))*ao*(.75+.25*N.y);
  vec3 sky=vec3(.0052,.0058,.0074)*(.45+.55*smoothstep(-3.5,3.5,P.x))*ao*(.8+.35*N.z);
  vec3 c=A*(dir*27.+bounce*.72+sky*uOn);
  vec3 rf=vec3(0);
  if(flat_) {
    vec3 r=reflect(D,normalize(vec3(g.x*.05,1.,g.y*.05)));
    float t=-P.z/r.z;
    vec3 R=P+r*t;
    float F=.05+.95*pow(1.-max(0.,-dot(D,vec3(0,1,0))),5.);
    if(t>0.) {
      float rr=.05+.05*t;
      vec3 m=(beam(tA,R,uA,uLA,uGA,max(rr,uRA),8,j)*uLA.z+beam(tB,R,uB,uLB,uGB,max(rr,uRB),8,j)*uLB.z)*24.+(glow(tA,R,uA,uLA)+glow(tB,R,uB,uLB))*1.05;
      rf=m*.62*F*(P.y<.01?1.6:.9)*(.6+.8*fin.b)*(1.-.95*uPh*smoothstep(.26,-.02,u.y));
      c+=rf;
    }
  }
  vec3 v=vec3(0);
  float st=h.t/10.;
  for(int i=0;i<10;i++) {
    vec3 q=O+D*st*(float(i)+j/6.283);
    v+=beam(tA,q,uA,uLA,uGA,max(.16,uRA),1,j)+beam(tB,q,uB,uLB,uGB,max(.16,uRB),1,j);
  }
  c+=v*st*.014;
  c*=1.-.28*dot(u/vec2(uR.x/uR.y,1.),u/vec2(uR.x/uR.y,1.))*.6;
  float lum=dot(c,vec3(.25,.6,.15));
  c=mix(c,vec3(lum),.02+.22*smoothstep(1.6,7.,lum));
  c=1.-exp(-c*1.25);
  c=pow(c,vec3(1./2.2));
  if(uDay>.001) {
    vec3 b=vec3(.735,.692,.617)*(.60+.665*alb)*mix(.66,1.,ao)*(.90+.115*dot(N,normalize(vec3(-.3,.75,.65))))*(flat_?1.03:wall?1.:.90);
    vec3 l=dir*27.;
    float m=max(l.r,max(l.g,l.b)),k=1.-exp(-m*1.7);
    vec3 t=l/(m+1e-4);
    t*=1.-.62*max(0.,t.g-max(t.r,t.b));
    b*=mix(vec3(1),pow(t,vec3(.80))*1.13,k*.92);
    m=max(rf.r,max(rf.g,rf.b));
    t=rf/(m+1e-4);
    b*=mix(vec3(1),pow(t,vec3(.7)),(1.-exp(-m*5.))*.5);
    m=max(bounce.r,max(bounce.g,bounce.b));
    b*=mix(vec3(1),bounce/(m+1e-4),(1.-exp(-m*2.))*.10);
    c=mix(c,pow(min(b,vec3(1)),vec3(1./2.2)),uDay);
  }
  c+=(hash(f+fract(uT)*61.)+hash(f+17.+fract(uT)*37.)-1.)*.011;
  o=vec4(c,1);
}`

export const WALL = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uR,uTilt;
uniform float uVe,uT,uEdge,uFade,uDay;
uniform vec4 uV;
uniform sampler2D tW,tP;

float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

vec2 T(vec2 p) {
  return p*vec2(.5,-.5)+.5;
}

vec4 W(vec2 p,float l) {
  vec2 e=smoothstep(vec2(1.03),vec2(.97),abs(p));
  return textureLod(tW,T(p),l)*e.x*e.y;
}

float sky(vec2 p) {
  vec2 d=p*.12+vec2(uT*.0055,uT*.002);
  float n=texture(tP,d).b*.6+texture(tP,d*2.1-uT*.004).b*.4;
  return mix(.74,1.12,smoothstep(.38,.62,n))+.16*exp(-2.6*dot(p-vec2(-.4,.5),p-vec2(-.4,.5)));
}

void main() {
  vec2 f=gl_FragCoord.xy,u=(f*2.-uR)/uR.y;
  float j=hash(f);
  float cover=smoothstep(uEdge-.45,uEdge+.45,u.y);
  if(cover<.002)discard;
  vec2 q0=(u-uV.xy)*uV.z;
  vec3 d=normalize(vec3(q0,-3.4));
  vec3 O=vec3(0,0,3.4);
  float a=uTilt.x,b=uTilt.y;
  mat3 M=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
  O=M*O;
  d=M*d;
  float t=-O.z/d.z;
  vec2 p=(O+d*t).xy,sl=d.xy/-d.z;
  float px=uV.z*2./uR.y;
  float r=length(p);
  vec4 big=texture(tP,p*.42),fin=texture(tP,p*1.7+.3),n=texture(tP,p*2.6),m=texture(tP,p*vec2(7.,4.)+.7);
  vec3 glow=(W(p*.97,3.).rgb*.45+W(p*.93,4.6).rgb*.8+textureLod(tW,vec2(.5),7.).rgb*exp(-2.*max(0.,r-.8)))*sky(p);
  float rd=.985;
  vec3 c,db=vec3(0);
  if(r<rd) {
    c=vec3(.050,.067,.118)*sky(p)*(1.25-.75*r*r);
  }
  else {
    float ring=0.;
    ring=sin(clamp((r-rd)/.10,0.,1.)*6.283)*.55;
    vec2 e=p/r;
    vec3 N=normalize(vec3(-e*ring+(big.xy-.5)*1.1+(fin.xy-.5)*.6,1.));
    float alb=.5+.35*(big.b-.5)+.3*(fin.b-.5);
    c=vec3(1.,.95,.87)*alb*(vec3(.0055,.0060,.0076)*(.5+.5*N.z+.35*N.y)+glow*(.05+.30*max(0.,dot(N.xy,-e)))*smoothstep(1.55,.96,r));
    db=vec3(.735,.692,.617)*(.74+.52*alb)*(.70+.30*N.z+.16*N.y)*mix(.42,1.,smoothstep(rd-.01,rd+.085,r));
    db*=mix(vec3(1),glow/(max(glow.r,max(glow.g,glow.b))+1e-4),.16*smoothstep(1.35,.98,r));
  }
  c+=glow*.016;
  vec3 v=vec3(0);
  vec2 s=vec2(.42,.90);
  for(int i=0;i<16;i++) {
    float k=(float(i)+j)/16.*2.;
    v+=W(p+s*k,2.6).rgb*exp(-k*.8);
  }
  c+=v/16.*.07*smoothstep(.8,1.2,r);
  c*=1.-.15*dot(u/vec2(uR.x/uR.y,1.),u/vec2(uR.x/uR.y,1.));
  c=1.-exp(-c*1.25);
  c=pow(c,vec3(1./2.2));
  if(uDay>.001)c=mix(c,r<rd?vec3(.93,.94,.93)*(1.-.10*smoothstep(.6,1.,r)):pow(min(db,vec3(1)),vec3(1./2.2)),uDay);
  if(uVe>0.)c=mix(c,mix(vec3(.062),vec3(.865,.845,.805),uDay),uVe*(r<rd?1.:.8*smoothstep(1.6,1.05,r)));
  c+=(hash(f+fract(uT)*61.)+hash(f+17.+fract(uT)*37.)-1.)*.010;
  o=vec4(c,cover*uFade);
}`

export const ROSE = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uR,uTilt,uAng;
uniform vec3 uV;
uniform float uT,uM,uDay,uFade;
uniform float uI,uF[10],uG;
uniform sampler2D tH,tB,tA,tP,tI,tIB,tIA;
vec2 T(vec2 p);

float LM(vec2 s,float l) {
  vec3 c=textureLod(tH,T(s),l).rgb;
  return 1.-smoothstep(.0045,.02,dot(c,vec3(.2126,.7152,.0722)));
}

vec2 T(vec2 p) {
  return p*vec2(.5,-.5)+.5;
}

float sky(vec2 p) {
  vec2 d=p*.12+vec2(uT*.0055,uT*.002);
  float n=texture(tP,d).b*.6+texture(tP,d*2.1-uT*.004).b*.4;
  return mix(.74,1.12,smoothstep(.38,.62,n))+.16*exp(-2.6*dot(p-vec2(-.4,.5),p-vec2(-.4,.5)));
}

vec3 inv(vec3 c) {
  return -log(1.-min(c,vec3(.965)))/1.25;
}

void main() {
  vec2 u=(gl_FragCoord.xy*2.-uR)/uR.y;
  vec3 d=normalize(vec3((u-uV.xy)*uV.z,-3.4)),O=vec3(0,0,3.4);
  float a=uTilt.x,b=uTilt.y;
  mat3 M=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
  O=M*O;
  d=M*d;
  vec2 p=(O-d*(O.z/d.z)).xy;
  float px=uV.z*2./uR.y,r=length(p);
  if(r>1.24)discard;
  vec2 l=vec2(p.x*uAng.x+p.y*uAng.y,-p.x*uAng.y+p.y*uAng.x);
  float lod=log2(px*800.);
  vec4 n=texture(tP,l*2.6),q=texture(tP,l*vec2(7.,4.)+.7);
  vec2 w=((n.xy-.5)*.004+(q.xy-.5)*.0026)*(1.-.4*min(uG,1.));
  vec2 s=l+w;
  vec3 g=textureLod(tH,T(s),max(0.,lod)).rgb;
  float R0=length(s),dentro=1.-smoothstep(uI-px,uI+px,R0);
  vec3 idw=vec3(.5);
  float nw=0.,vuoto=0.;
  if(dentro>0.) {
    vec3 w2=textureLod(tB,T(s),max(0.,log2(px*512.))).rgb;
    idw=textureLod(tIB,T(s),0.).rgb;
    {
      float e3=max(px,.0011)*4.;
      for(int k=0;k<4;k++) {
        float t=float(k)*1.5708;
        nw+=step(.03,distance(textureLod(tIB,T(s+vec2(cos(t),sin(t))*e3),0.).rgb,idw));
      }
      nw*=.25;
    }
    float an=atan(s.x,s.y),id=floor(an/.6283185+.5);
    int i=int(mod(id+10.,10.));
    float t0=id*.6283185,co=cos(t0),si=sin(t0);
    vec2 v=vec2(s.x*co-s.y*si,s.x*si+s.y*co)-vec2(0.,.69);
    v/=.202;
    float d2=length(v),pv=px/.202;
    w2=mix(w2,vec3(.0024,.0033,.0103),1.-smoothstep(1.-pv,1.+pv,d2));
    w2=mix(w2,vec3(.0056,.0137,.107),1.-smoothstep(.9-pv,.9+pv,d2));
    vuoto=1.-smoothstep(.95-pv,.95+pv,d2);
    float f=uF[i];
    if(f>.01) {
      vec2 q2=vec2(v.x/f,v.y);
      if(dot(q2,q2)<1.) {
        vec4 t=textureLod(tA,(vec2(i%4,i/4)+T(q2))/vec2(4.,3.),clamp(log2(px/.202*128./max(f,.25)),0.,5.));
        w2=mix(w2,t.rgb/max(t.a,.004)*(.55+.45*f),t.a);
        idw=mix(idw,textureLod(tIA,(vec2(i%4,i/4)+T(q2))/vec2(4.,3.),0.).rgb,step(.5,t.a));
        nw*=1.-t.a;
        vuoto*=1.-t.a;
      }
    }
    float b2=uI-R0;
    vec3 oro=vec3(.90,.57,.09);
    w2=mix(w2,vec3(.0024,.0033,.0103),1.-smoothstep(.046-px,.046+px,b2));
    w2=mix(w2,oro,smoothstep(.010-px,.010+px,b2)*(1.-smoothstep(.036-px,.036+px,b2)));
    g=mix(g,w2,dentro);
  }
  vec3 c=inv(g)*(.90+.42*(n.b-.42)+.22*(q.b-.5))*mix(sky(p),1.,uM*.8)*1.12;
  if(uG>0.) {
    float out_=(1.-dentro)*(1.-uM*.5),lm=LM(l,lod)*out_+(1.-out_)*(1.-smoothstep(.0045,.02,dot(g,vec3(.2126,.7152,.0722)))),e=max(px,.0011)*1.6;
    float n1=0.,n2=0.;
    for(int k=0;k<8;k++) {
      float t=float(k)*.785398;
      vec2 dd=vec2(cos(t),sin(t));
      n1+=LM(l+dd*e*3.,lod);
      n2+=LM(l+dd*e*13.,lod);
    }
    n1=n1/8.*out_;
    n2=n2/8.*out_;
    float clear=(1.-lm)*(1.-vuoto*dentro);
    vec2 gr=vec2(LM(l+vec2(e,0),lod)-LM(l-vec2(e,0),lod),LM(l+vec2(0,e),lod)-LM(l-vec2(0,e),lod))*out_;
    vec3 id=mix(textureLod(tI,T(l),0.).rgb,idw,dentro);
    vec2 gd=vec2(cos(id.g*6.2832),sin(id.g*6.2832));
    float gp=.5+.5*sin(dot(l,gd)*4.+id.b*6.2832),dens=.70+.60*id.r;
    vec3 tint=vec3(1.)+.18*(id.brg-.5);
    vec2 po_=id.rg*9.;
    vec2 rp=(textureLod(tP,l*1.6+.17+po_,4.5).rg-.5)*5.+(textureLod(tP,l*3.4+.53+po_,3.5).rg-.5)*2.4;
    vec3 nn=normalize(vec3(rp,1.));
    float lens=dot(nn.xy,normalize(vec2(-.5,.7)));
    float mo=textureLod(tP,l*.9+.31+id.gb*7.,3.).b*.7+textureLod(tP,l*2.2+.77+id.br*7.,2.).b*.3;
    float bu=smoothstep(.982,.996,textureLod(tP,l*5.+.57,0.).a)*clear;
    float k=uG;
    c*=mix(vec3(1.),tint*dens*(.58+.84*gp)*(.90+.20*mo)*(1.+.12*lens)*(1.-.40*mix(n1,nw,dentro)-.42*n2)*1.2,k*clear);
    c+=c*1.5*bu*k;
    float sp=pow(max(0.,dot(reflect(-normalize(vec3(-.4,.6,1.)),nn),normalize(vec3(uTilt.x*2.,-uTilt.y*2.,1.)))),10.);
    c+=vec3(1.,.97,.9)*.14*sp*k*clear*(1.-uM*.6);
    float hi=max(0.,dot(-gr,normalize(vec2(-.62,.78))));
    vec3 pb=vec3(.003,.0035,.005)+vec3(.16,.14,.11)*pow(hi,2.2);
    c=mix(c,pb,smoothstep(.35,.9,lm)*min(k,1.)*out_);
    float sw=dot(p,normalize(vec2(.62,.78)))+uTilt.x*2.6-uTilt.y*1.8;
    c+=vec3(1.,.96,.88)*.05*exp(-pow((sw-.25)/.22,2.))*(1.-uM)*k;
  }
  c+=vec3(1.,.97,.9)*.075*pow(max(0.,dot(normalize(vec3((n.xy-.5)*.5+vec2(uTilt.x,-uTilt.y)*1.5+uM*p*.35,1.)),normalize(vec3(-.34,.5,1.)))),46.);
  c*=1.-.45*smoothstep(.965,.985,r)*(1.-uM);
  c=pow(1.-exp(-c*1.25),vec3(1./2.2));
  c=mix(c,min(c*1.08,vec3(1)),uDay);
  float z=smoothstep(.27,.43,abs(atan(p.x,p.y)))*smoothstep(.55,1.,uM);
  c=mix(c*(1.-.64*z),mix(c,vec3(.87,.85,.81),.52*z),uDay);
  float R=mix(.985,.998,uM),al=1.-smoothstep(R-px,R+px,r),ri=uM*(1.-smoothstep(1.032-px,1.032+px,r)),so=uM*.5*(1.-smoothstep(1.,1.22,r));
  vec4 f=vec4(0,0,0,so);
  f=mix(f,vec4(mix(vec3(.105),vec3(.66,.63,.57),uDay)*(.8+.5*n.b),1.),ri);
  f=mix(f,vec4(c,1.),al);
  o=f*uFade;
}`
