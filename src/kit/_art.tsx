import { useEffect, useRef } from 'react'
import { OrthographicCamera, Scene, WebGLRenderer, PlaneGeometry, Mesh, ShaderMaterial, Vector3 } from 'three'

export const tracks = [
  {
    title: 'Solar Drift',
    artist: 'Nova Echo',
    length: 222,
    hue: '#ff762e',
    chord: [38, 45, 53, 57],
    bpm: 82,
  },
  { title: 'Celestial', artist: 'Elara', length: 254, hue: '#a48aff', chord: [41, 48, 55, 60], bpm: 95 },
  {
    title: 'Blue Horizon',
    artist: 'Atlas North',
    length: 196,
    hue: '#41acff',
    chord: [36, 43, 50, 55],
    bpm: 106,
  },
  { title: 'Afterglow', artist: 'Nova Echo', length: 288, hue: '#ff516e', chord: [40, 47, 55, 59], bpm: 74 },
  { title: 'Pale Orbit', artist: 'Kairo', length: 238, hue: '#5cebc4', chord: [33, 40, 48, 52], bpm: 94 },
]

// Orthographic rays intersect the planet and a tilted annulus. Integrate a
// turbulent cloud layer in local space so its bands follow the sphere.
const fragmentShader = `
varying vec2 tex;
uniform float aspect, center, variant;
uniform vec3 tint;
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
  float a=.5; float n=0.;
  for(int i=0;i<6;i++){
    n+=a*noise(p);
    p=mat2(1.67,1.16,-1.16,1.67)*p+13.8;
    a*=.5;
  }
  return n;
}
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float stars(vec2 p,float freq,float density) {
  vec2 uv=p*freq;vec2 id=floor(uv);float r=hash(id);
  vec2 s=fract(uv)-.17-.65*vec2(hash(id+23.),hash(id+8.1));
  return step(1.-density,r)*(.2+.8*hash(id-1.5))*exp(-dot(s,s)*174.);
}
void main(){
  vec2 uv=vec2((tex.x-center)*aspect,tex.y-.565);
  float tilt=.32+.12*sin(variant*12.);
  vec2 q=rot(-tilt)*uv/(aspect>1.32?.435:.347);
  float radius=length(q);
  vec3 light=normalize(vec3(-.77,.43,.135));
  vec2 sky=rot(-.32)*uv+variant*3.;
  float v=cloud(sky*4.7);
  float nebula=cloud(sky*vec2(2.4,10.)+v*2.6);
  float halo=exp(-abs(q.y-.28)*1.9-abs(q.x)*.22);
  vec3 col=vec3(.024,.029,.045)+vec3(.038,.039,.06)*v;
  col+=tint*(.13+nebula*.5)*halo*(.25+v)*smoothstep(.18,.82,nebula);
  col+=stars(sky,31.,.17)+stars(sky+8.2,53.,.29)*.52+stars(sky+3.1,10.,.23)*1.28;
  float edge=max(0.,radius-1.);
  float incidence=clamp(dot(normalize(q),light.xy),0.,1.);
  vec3 fire=mix(tint,vec3(1.,.92,.8),.54);
  col+=tint*(exp(-edge*3.)*.29+exp(-edge*16.)*.39)*(.23+incidence);
  col+=fire*exp(-edge*145.)*incidence;
  float plane=.26+.09*sin(variant*13.);
  float slope=sqrt(1.-plane*plane);
  vec3 axis=vec3(0,slope,plane);
  float sphereZ=sqrt(max(0.,1.-radius*radius));
  if(radius<=1.) {
    vec3 n=vec3(q,sphereZ);
    float s=dot(light,n);
    float latitude=dot(axis,n);
    vec2 lonlat=vec2(atan(n.x,n.z+.0001),asin(clamp(latitude,-1.,1.)));
    float swirl=cloud(lonlat*vec2(3.,11.)+variant*3.);
    float streak=cloud(lonlat*vec2(9.,42.)+swirl*4.);
    float bands=latitude+.046*swirl+.016*streak;
    float grain=noise(lonlat*vec2(90.,560.));
    float stripes=noise(vec2(bands*116.,8.))+noise(vec2(bands*310.,3.))*.45;
    float soft=noise(vec2(bands*13.+variant,1.));
    float dust=streak*.4+swirl*.28+grain*.18+stripes*.16;
    vec3 surface=mix(tint*.62,fire*1.1,smoothstep(.14,.96,soft*.62+dust*.7));
    surface=mix(surface,tint,.5*smoothstep(.48,.84,streak));
    surface*=.5+dust*.66+soft*.22;
    float t=-latitude/dot(light,axis);
    float rad=length(n+t*light);
    if(t>0.) surface*=1.-.54*smoothstep(1.22,1.32,rad)*(1.-smoothstep(1.79,1.98,rad));
    col=vec3(.024,.022,.032)+tint*.041*dust;
    col+=surface*pow(max(0.,s+.07),.61);
    col+=tint*.20*exp(-abs(s+.08)*5.);
    col+=fire*pow(1.-n.z,3.)*(.09+incidence*1.1);
    col+=vec3(1.,.83,.62)*pow(1.-n.z,14.)*incidence;
  }
  float z=-q.y*slope/plane;
  float r=length(vec3(q,z));
  if((radius>1.||z>sphereZ) && r>1.13 && r<2.62){
    float a=noise(vec2(r*103.,22.));
    float b=noise(vec2(r*236.,8.));
    float c=noise(vec2(r*27.,8.));
    float blend=smoothstep(1.13,1.39,r)*(1.-smoothstep(1.58,1.92,r))*.92;
    blend+=smoothstep(1.81,1.84,r)*(1.-smoothstep(1.87,2.24,r))*.58;
    blend*=1.-.9*smoothstep(1.70,1.717,r)*(1.-smoothstep(1.74,1.756,r));
    blend+=.35*exp(-abs(r-2.09)*310.)+.22*exp(-abs(r-2.35)*250.);
    blend=clamp(blend*(.30+a*.52+b*.4+c*.53),0.,1.);
    vec3 p=vec3(q,z);float k=max(0.,-dot(p,light));float shadow=smoothstep(.86,1.14,length(p+light*k));
    vec3 ring=mix(tint,fire,.5+c*.45)*(.66+a*.41+c*.46)*(.08+shadow*.92);
    col=mix(col,ring,blend);
  }
  float sun=length(q-vec2(-.955,.34));
  col+=tint*.07/(.042+sun*1.7)+fire*exp(-sun*47.);
  col+=(hash(gl_FragCoord.xy)-.5)*.052;
  gl_FragColor=vec4(col,1.);
}`

let studio: ReturnType<typeof createStudio> | null | undefined
function createStudio() {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: false, preserveDrawingBuffer: true })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context })
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2)
  camera.position.z = 1
  const scene = new Scene()
  const uniforms = {
    aspect: { value: 1 },
    center: { value: 0.7 },
    variant: { value: 0 },
    tint: { value: new Vector3() },
  }
  const material = new ShaderMaterial({
    vertexShader: 'varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position,1.);}',
    fragmentShader,
    uniforms,
  })
  scene.add(new Mesh(new PlaneGeometry(2, 2), material))
  return (target: HTMLCanvasElement, index: number, color: string, center: number) => {
    const { width, height } = target
    renderer.setSize(width, height, false)
    uniforms.aspect.value = width / height
    uniforms.variant.value = index
    uniforms.center.value = center
    const rgb = parseInt(color.slice(1), 16)
    uniforms.tint.value.set((rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255)
    renderer.render(scene, camera)
    target.getContext('2d')!.drawImage(canvas, 0, 0)
  }
}

export function Planet({
  index = 0,
  accent,
  center = 0.5,
  className = '',
}: {
  index?: number
  accent?: string
  center?: number
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const color = accent || tracks[index].hue
  useEffect(() => {
    const canvas = ref.current!
    let frame = 0
    let visible = false
    let w = 0,
      h = 0
    const draw = () => {
      if (!visible) return
      const width = Math.round(canvas.clientWidth * Math.min(2, Math.max(1.5, devicePixelRatio)))
      const height = Math.round(canvas.clientHeight * Math.min(2, Math.max(1.5, devicePixelRatio)))
      if (!width || !height || (w === width && h === height)) return
      canvas.width = w = width
      canvas.height = h = height
      if (studio === undefined) studio = createStudio()
      if (studio) studio(canvas, index, color, center)
      else {
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#100f15'
        ctx.fillRect(0, 0, w, h)
        ctx.translate(w * center, h * 0.45)
        ctx.rotate(-0.3)
        const r = h * 0.37
        const glow = ctx.createRadialGradient(-r, -r, 0.02 * r, -r, -r, 2.1 * r)
        glow.addColorStop(0, 'white')
        glow.addColorStop(0.4, color)
        glow.addColorStop(0.85, '#160f18')
        ctx.fillStyle = glow
        ctx.shadowColor = color
        ctx.shadowBlur = 34
        ctx.beginPath()
        ctx.arc(0, 0, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = color
        ctx.lineWidth = r * 0.09
        ctx.beginPath()
        ctx.ellipse(0, 0, r * 1.62, r * 0.36, 0, 0, Math.PI)
        ctx.stroke()
      }
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    }
    const size = new ResizeObserver(schedule)
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        schedule()
      },
      { rootMargin: '130px' },
    )
    observer.observe(canvas)
    size.observe(canvas)
    return () => {
      observer.disconnect()
      size.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [index, color, center])
  return <canvas ref={ref} className={'planet ' + className} aria-hidden="true" />
}
