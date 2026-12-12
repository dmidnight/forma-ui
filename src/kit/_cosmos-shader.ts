export const screen = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`

// Bake turbulence once. The same tiled noise also supplies faint film grain.
const noise = `
varying vec2 vUv;
uniform sampler2D grain;
float n2(vec2 p) {
  vec2 f=fract(p);
  return texture2D(grain,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;
}
float n3(vec3 p) {
  float z=floor(p.z);
  vec2 stride=vec2(37.,17.);
  return mix(n2(p.xy+z*stride),n2(p.xy+(z+1.)*stride),smoothstep(0.,1.,fract(p.z)));
}
float fbm(vec3 p) {
  float a=.5, s=0.;
  for(int i=0;i<6;i++){
    s+=n3(p)*a;
    p=p*2.07+vec3(7.4,2.8,13.1);
    a*=.5;
  }
  return s;
}`

export const dust =
  noise +
  `
float cloud(vec2 p){
  float a=.52,s=0.;
  for(int i=0;i<7;i++){
    s+=n2(p)*a;
    p=mat2(1.68,1.18,-1.18,1.68)*p+13.8;
    a*=.5;
  }
  return s;
}
void main(){
  vec2 p = (vUv-.5)*vec2(2.25,1.);
  vec2 warp = vec2(cloud(p*2.4),cloud(p*2.8+9.4))-.5;
  vec2 q = mat2(.95,-.32,.32,.95)*p + warp*.36;
  float dust = cloud(q*vec2(6.,20.)+warp*4.);
  float smoke = cloud(q*vec2(13.,38.)+dust*2.);
  float haze = smoothstep(.28,.93,dust*.7+smoke*.3);
  float ribbon=exp(-abs(q.y+.015)*5.)+.35*exp(-abs(q.y-.32)*6.);
  gl_FragColor=vec4(clamp(haze*ribbon,0.,1.),cloud(4.*p),smoke,1.);
}`

export const weather =
  noise +
  `
vec2 eddy(vec2 p,vec2 center,vec2 size,float twist){
  vec2 d=(p-center)/size;
  float a=twist*exp(-dot(d,d)*1.6);
  return center+size*(mat2(cos(a),sin(a),-sin(a),cos(a))*d);
}
void main(){
  vec2 v=eddy(vUv,vec2(.166,.635),vec2(.041,.042),3.8);
  v=eddy(v,vec2(.254,.705),vec2(.033,.029),-2.9);
  v=eddy(v,vec2(.31,.431),vec2(.042,.032),2.6);
  v=eddy(v,vec2(.532,.606),vec2(.056,.039),-3.7);
  v=eddy(v,vec2(.732,.698),vec2(.039,.03),3.3);
  v=eddy(v,vec2(.837,.522),vec2(.039,.04),-3.3);
  float theta=(v.y-.5)*3.14159265;
  float phi=v.x*6.28318531;
  vec3 p=vec3(cos(theta)*cos(phi),sin(theta),cos(theta)*sin(phi));
  float t=fbm(p*vec3(4.,11.,4.)+6.3);
  float streak=fbm(p*vec3(10.,38.,10.)+t*4.);
  float lat=p.y+.071*(t-.5)+.026*(streak-.5);
  float coarse=n2(vec2(lat*11.,19.));
  float stripes=n2(vec2(lat*86.,11.))*.7+n2(vec2(lat*260.,2.))*.3;
  float fine=n3(p*vec3(96.,420.,96.));
  float band=coarse*.42+stripes*.26+streak*.23+fine*.09;
  gl_FragColor=vec4(smoothstep(.14,.86,band),streak, t,1.);
}`

export const backdrop = `
varying vec2 vUv;
uniform sampler2D mist, grain;
uniform vec2 resolution, center, offset;
uniform vec3 tint;
uniform float radius, away;
void main(){
  vec2 uv=vUv*.84+.08 + offset*.22;
  vec3 m = texture2D(mist,uv).rgb;
  vec3 base=vec3(.015,.021,.037)+vec3(.02,.023,.034)*m.g;
  vec3 color=base+m.r*mix(vec3(.075,.12,.20),vec3(.27,.31,.39),m.b);
  color+=tint*smoothstep(.29,.94,m.r)*.12;
  vec2 q=(vUv*resolution-center)/radius;
  float r=length(q);
  float edge=abs(r-1.);
  float incidence=max(0.,dot(q/max(r,.001),vec2(-.88,.47)));
  vec3 fire=mix(tint,vec3(1.,.88,.74),.63);
  color+=tint*(.05+incidence*.3)*(exp(-edge*2.)*.6+exp(-edge*11.));
  color+=fire*exp(-edge*98.)*(.032+incidence*.89);
  float sun=length(q-vec2(-.914,.414));
  color+=(tint*.066/(.047+sun*1.7)+fire*exp(-sun*38.))*(1.-away*.7);
  color*=1.-.28*dot(vUv-.5,vUv-.5);
  color+=(texture2D(grain,gl_FragCoord.xy/256.).r-.5)*.019;
  gl_FragColor=vec4(color,1.);
}`

export const bodyVertex = `
varying vec2 vUv;
varying vec3 p, axis;
void main() {
  vUv=uv;
  p=mat3(modelMatrix)*position/length(modelMatrix[0].xyz);
  axis=normalize(mat3(modelMatrix)*vec3(0.,1.,0.));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`

const direct = `
varying vec2 vUv;
varying vec3 p, axis;
uniform vec3 tint;
uniform sampler2D grain;
uniform float away;
const vec3 light=vec3(-.886,.452,-.094);
vec3 fire(){return mix(tint,vec3(1.,.93,.83),.63);}
float zones(float r){
  float a=smoothstep(1.14,1.68,r)*(1.-smoothstep(2.02,2.11,r));
  float b=smoothstep(2.13,2.21,r)*(1.-smoothstep(2.46,2.56,r));
  float c=smoothstep(2.59,2.63,r)*(1.-smoothstep(2.67,2.96,r));
  return .78*a+.53*b+.23*c;
}`

export const giant =
  direct +
  `
uniform sampler2D bands;
void main(){
  vec3 n=normalize(p);
  vec3 cloud=texture2D(bands,vUv).rgb;
  float s=dot(n,light);
  float rim=1.-max(0.,n.z);
  vec3 gas=mix(tint*.58,fire()*1.18,cloud.r);
  gas=mix(gas,tint*.72,smoothstep(.55,.86,cloud.g)*.63);
  gas*=.44+cloud.r*.6+cloud.g*.46+cloud.b*.18;
  float d=-dot(n,axis)/dot(light,axis);
  if(d>0.)gas*=1.-.68*zones(length(n+light*d));
  float day=pow(max(0.,s+.105),.66);
  vec3 color=vec3(.022,.023,.035)+tint*(.014+.034*cloud.r);
  color+=gas*day;
  color+=tint*(.13+.18*cloud.b)*exp(-abs(s+.06)*6.);
  color+=fire()*pow(rim,2.8)*(.052+max(0.,s)*1.04);
  color+=vec3(1.,.84,.68)*pow(rim,10.)*max(0.,s);
  color+=(texture2D(grain,gl_FragCoord.xy/256.).r-.5)*(.02+day*.046);
  gl_FragColor=vec4(color*(1.-away*.51),1.);
}`

export const rings =
  direct +
  `
float ridge(float r, float center, float width) {
  return 1.-smoothstep(0., width+fwidth(r)*.53,abs(r-center));
}
void main(){
  float r=length(p);
  float a=texture2D(grain,vec2(r*.39,.201)).r;
  float b=texture2D(grain,vec2(r*.87,.416)).r;
  float c=texture2D(grain,vec2(r*.088,.673)).r;
  float opacity=zones(r)*(.08+.64*a+.49*b+.62*c);
  opacity*=1.-.88*ridge(r,1.689,.015);
  opacity+=.46*ridge(r,1.42,.007)+.6*ridge(r,2.06,.009);
  opacity+=.4*ridge(r,2.454,.007)+.49*ridge(r,2.605,.008);
  opacity+=.2*ridge(r,2.942,.006)+.46*ridge(r,2.987,.005);
  float grains=texture2D(grain,gl_FragCoord.xy/256.).r;
  opacity=clamp(opacity*(.77+.42*grains),0.,.986);
  float k=max(0.,-dot(p,light));
  float shadow=smoothstep(.9,1.16,length(p+light*k));
  vec3 color=mix(tint,fire(),.28+c*.73)*(.57+a*.33+b*.34);
  color*=.078+.922*shadow;
  gl_FragColor=vec4(color,opacity*(1.-away*.8));
}`

export const starsVertex = `
uniform vec2 resolution, offset;
uniform float dpi, time, away;
varying float strength, hue;
void main(){
  float d=position.z;
  vec2 uv=fract(position.xy+offset*(.26+1.8*d)+vec2(time*.00073,0.)*d);
  hue=fract(position.x*17.59);
  float mag=fract(position.y*783.4);
  strength=(.15+.62*mag+.19*d)*(.85+.15*sin(time*.87+position.x*594.2));
  strength*=1.-away*.48;
  gl_Position=vec4(uv*2.-1.,.996,1.);
  gl_PointSize=max(1.,dpi*(1.+d*1.86+step(.986,mag)*4.6));
}`

export const stars = `
varying float strength, hue;
void main(){
  vec2 d=abs(gl_PointCoord*2.-1.);
  float spot=exp(-dot(d,d)*4.4);
  vec3 light=mix(vec3(.62,.8,1.),vec3(1.,.89,.79),hue);
  gl_FragColor=vec4(light,spot*strength);
}`
