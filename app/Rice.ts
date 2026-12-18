import * as T from "three";
import { seeded } from "./Botany";

const V = T.Vector3;
// The shader follows each blade's arc length. The whole plant shares the
// wind field, with an extra flutter toward the narrow ends of the leaves.
const wind = `
uniform float time, season;
uniform vec2 hand;
vec3 sway(vec3 p, float h){
 float breeze=.085*sin(p.x*1.14+p.z*.63+time*1.64)+.054*sin(time*2.29+p.z*1.8+p.x*.79);
 float local=exp(-.8*pow(length(hand-p.xy),2.))*sin(time*3.+p.x);
 float gust=sin(time*.81+p.x*.67+p.z*.39);
 float ripple=sin(3.8*p.x+.8*p.z+3.6*time)*.009;
 float wave=(breeze*(.82+.47*gust)+local*.17+ripple+.05*gust)*h;
 return p+vec3(wave,-abs(wave)*.32,.05*h*sin(time*1.4+p.z+p.x));
}`;
// Screen-space sky behind the geometry. Solar bloom, clouds and distant
// ridges shift with the same slow air current as the field.
function dawn(
  root: T.Group,
  uniforms: Record<string, T.IUniform>,
  aspect: number,
  hero: boolean,
) {
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        ...uniforms,
        aspect: { value: aspect },
        closeUp: { value: hero },
      },
      depthTest: true,
      depthWrite: false,
      vertexShader: `
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `
 varying vec2 st;
 uniform float aspect,time,season;
 uniform bool closeUp;
 float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
 vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),f.x),f.y);
 }
 float fbm(vec2 v){return .55*noise(v)+.26*noise(v*2.1)+.125*noise(v*4.3)+.065*noise(v*8.7);}
 void main(){
 vec2 uv=st;
 float sunX=aspect<1.? .75:.69;
 vec2 p=(uv-vec2(sunX,closeUp?.494:.564))*vec2(aspect,1.);
 float d=length(p);
 float minutes=time*.009;
 float air=fbm(vec2(uv.x*4.*aspect+minutes,uv.y*15.+uv.x*1.4));
 vec3 zenith=mix(vec3(.57,.744,.765),vec3(.965,.934,.84),smoothstep(-.24,1.,uv.x));
 vec3 c=mix(vec3(1.,.876,.674),zenith,smoothstep(.42,1.12,uv.y));
 float veil=smoothstep(.32,.78,air)*.27;
 c=mix(c,vec3(1.,.991,.943),.26+veil+.46*exp(-15.*pow(abs(uv.y-.75),2.)-14.*pow(abs(uv.x-.49),2.)));
 c+=vec3(.042,.016,-.017)*air;
 if(closeUp){
 for(int j=0;j<3;j++){
 float i=float(j);
 float profile=.398-i*.044+.108*pow(abs(uv.x-.5)*2.,1.6)+.112*fbm(vec2(uv.x*aspect*5.+i*32.,2.+i));
 float haze=1.-smoothstep(.0,.09,profile-uv.y);
 vec3 hill=mix(vec3(.25,.413,.371),vec3(1.,.92,.76),.56*haze+.18);
 c=mix(c,hill,(.32+.17*i)*(1.-smoothstep(-.007,.007,uv.y-profile)));
 }
 }
 float ray=fbm(vec2(p.x*5.-p.y*4.+minutes,p.y*2.-minutes));
 c=mix(c,vec3(1.,.759,.346),.51*exp(-6.*d)*(.71+ray));
 c+=vec3(.285,.258,.161)*exp(-13.*d)+vec3(.56,.48,.37)*(1.-smoothstep(.026,.031,d));
 c+=(hash(floor(gl_FragCoord.xy))-.5)*.016;
 gl_FragColor=vec4(c,1.);
 }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = 10;
  root.add(sky);
}
const vert =
  wind +
  `
attribute vec4 plant;
varying vec4 s;
varying vec3 p;
void main(){
 s=plant;
 p=sway(position,plant.w);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const frag = `
uniform float season;
varying vec4 s;
varying vec3 p;
void main(){
 float x=s.x,t=s.y;
 float rim=smoothstep(.84,1.,abs(x));
 float mid=exp(-85.*abs(x));
 float thread=(sin(x*101.+t*4.)*.012+sin(x*49.)*.014+sin(x*14.)*.02)*(1.-smoothstep(.06,.25,fwidth(x)));
 float wave=sin(t*4.5+s.z*15.+p.z);
 float v=clamp(.095+s.z*.38+t*.415+.18*wave+.19*x*smoothstep(-.25,.25,wave)+thread,0.,1.);
 float sunSide=exp(-.12*pow(abs(p.x-1.9),2.));
 vec3 shade=mix(vec3(.012,.097,.066),vec3(.181,.119,.034),season);
 vec3 sun=mix(vec3(.73,.824,.238),vec3(1.,.77,.186),season);
 vec3 c=mix(shade,sun,pow(v,1.62));
 c*=.54+.46*smoothstep(-3.4,-1.3,p.y);
 float lit=smoothstep(-2.3,.1,p.y)*(.34+.66*sunSide);
 c+=vec3(.31,.24,.063)*lit*(t+.65*rim);
 c+=vec3(.31,.28,.17)*(.36*rim+mid*.49+pow(max(0.,wave),21.)*.35);
 float haze=.86*smoothstep(.5,9.,-p.z)+.14*smoothstep(0.,7.,-p.z);
 gl_FragColor=vec4(mix(c,vec3(.988,.897,.66),min(.94,haze)),1.);
}`;

export function rice(aspect: number, hero: boolean) {
  const root = new T.Group(),
    rand = seeded(hero ? 77 : 52);
  const mobile = aspect < 1,
    half = aspect * 3,
    season = { value: 0 },
    time = { value: 0 },
    hand = { value: new T.Vector2(80, 80) };
  const uniforms = { time, season, hand };
  dawn(root, uniforms, aspect, hero);
  const vertices: number[] = [],
    attr: number[] = [],
    indices: number[] = [];
  function blade(
    x: number,
    y: number,
    z: number,
    height: number,
    bend: number,
    width: number,
    lean: number,
    shade: number,
    n: number,
  ) {
    const base = vertices.length / 3,
      angle = rand() * 2 - 1,
      turn = rand() * 2.4 - 1.2;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x + lean * t + bend * t * t,
        cy = y + height * t - 0.42 * Math.abs(bend) * t * t * t;
      const cz = z + angle * t * 0.68;
      const w =
        width * (0.57 + 0.56 * Math.sin(Math.PI * t)) * Math.pow(1 - t, 0.43);
      const tilt = angle * 0.8 + turn * t * 1.6;
      const a = Math.atan2(
        lean + 2 * bend * t,
        height - 1.26 * Math.abs(bend) * t * t,
      );
      for (const side of [-1, 1]) {
        const sideW = w * side * Math.cos(tilt);
        vertices.push(
          cx + Math.cos(a) * sideW,
          cy - Math.sin(a) * sideW,
          cz + side * w * Math.sin(tilt),
        );
        attr.push(
          side,
          t,
          shade,
          Math.min(1, Math.max(0, (cy + 3.6) / 3.4)) * (0.22 + 0.84 * t),
        );
      }
      if (i < n) {
        const b = base + i * 2;
        indices.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
      }
    }
  }
  // Keep the title area open by shaping the skyline in projected coordinates.
  const count = Math.round(
    (mobile ? 1250 : 2500) * Math.min(1.5, aspect / 1.6 + 0.41),
  );
  for (let i = 0; i < count; i++) {
    const f = rand(),
      z = -9.5 + f * 10.2,
      scale = (8 - z) / 8;
    const u = rand() * 2.5 - 1.25,
      x = u * half * scale;
    const rise =
      Math.pow(Math.min(1, Math.abs(u)), 2.6) * (mobile ? 0.37 : 1.11);
    const horizon =
      -0.51 +
      rise +
      0.18 * Math.sin(5 * u + f * 5) +
      0.11 * Math.cos(8 * u - f * 8) +
      0.19 * Math.sin(11 * u + f * 9);
    const y = -3.62 * scale,
      tip = (horizon - f * 1.6 + rand() * 0.49 + (mobile ? -0.43 : 0)) * scale;
    const h = hero ? tip - y : (1.53 + 0.52 * u * u + rand() * 0.34) * scale;
    blade(
      x,
      y,
      z,
      h,
      (rand() - 0.29) * 1.41,
      0.02 + 0.068 * f,
      rand() - 0.48,
      rand(),
      f > 0.65 ? 14 : 7,
    );
  }
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
  });
  function leaves() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute("plant", new T.Float32BufferAttribute(attr, 4));
    g.setIndex(indices);
    root.add(new T.Mesh(g, mat));
  }
  const riceMat = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader:
      wind +
      `
 varying vec3 n, tint;
 varying vec2 uv0;
 void main(){
 vec3 kernel=position;
 kernel.xz*=1.-.29*position.y-.17*position.y*position.y;
 kernel.x+=.12*position.y*position.y;
 vec3 q=(instanceMatrix*vec4(kernel,1.)).xyz;
 mat3 basis=mat3(instanceMatrix); n=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
 tint=instanceColor;
 uv0=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(sway(q,clamp((q.y+3.5)*.33,0.,1.)),1.);
 }`,
    fragmentShader: `
 varying vec3 n,tint;
 varying vec2 uv0;
 uniform float season;
 void main(){
 vec3 v=normalize(n);
 float lit=clamp(.44+.55*dot(normalize(vec3(.66,.74,.22)),v),0.,1.);
 float rib=.032*cos(uv0.x*62.83185)*sin(3.14*uv0.y);
 float hull=smoothstep(.1,.47,uv0.y);
 vec3 col=mix(vec3(.294,.209,.039),vec3(1.,.878,.397),lit+rib);
 col=mix(col, col*vec3(1.15,.795,.48),season);
 vec3 glow=vec3(.34,.26,.118)*pow(1.-abs(v.z),2.)+vec3(.17,.129,.054)*lit;
 gl_FragColor=vec4((col*tint+glow)*(.67+.4*hull),1.);
 }`,
  });
  const grains = new T.InstancedMesh(
    new T.SphereGeometry(1, 9, 7),
    riceMat,
    4800,
  );
  let total = 0;
  const stems: number[] = [],
    colors: number[] = [],
    tri: number[] = [];
  function rod(a: T.Vector3, b: T.Vector3, r: number, hue: number) {
    const axis = b.clone().sub(a).normalize(),
      u = new V().crossVectors(axis, new V(0, 0, 1)).normalize(),
      v = new V().crossVectors(u, axis);
    const start = stems.length / 3;
    for (let i = 0; i < 6; i++) {
      const theta = (i * Math.PI) / 3,
        off = u
          .clone()
          .multiplyScalar(r * Math.cos(theta))
          .addScaledVector(v, r * Math.sin(theta));
      for (const pt of [a, b]) {
        stems.push(...pt.clone().add(off).toArray());
        colors.push(
          hue * (0.84 + 0.21 * Math.sin(theta)),
          0,
          0,
          Math.min(1, Math.max(0, (pt.y + 3.5) * 0.33)),
        );
      }
      const k = start + i * 2,
        next = start + ((i + 1) % 6) * 2;
      tri.push(k, k + 1, next, next, k + 1, next + 1);
    }
  }
  const axis = new V(0, 1, 0);
  function panicle(
    u: number,
    top: number,
    z: number,
    dir: number,
    size: number,
  ) {
    const scale = (8 - z) / 8,
      x = u * half * scale,
      y = top * scale,
      w =
        size *
        (mobile ? Math.min(0.77, aspect * 1.08) : Math.min(1, aspect * 0.78));
    const base = new V(x - dir * 0.83 * w, -3.94, z - 0.11);
    let prev = base;
    for (let i = 1; i <= 19; i++) {
      const t = i / 19,
        cur = new V(
          base.x + dir * 0.83 * w * t * t * t,
          base.y + ((y - base.y) * Math.sin(t * 1.37)) / 0.98,
          z - 0.11 + t * 0.11,
        );
      rod(prev, cur, 0.019 * w, 0.8);
      if (i === 5 || i === 9 || i === 12) {
        const side = i === 9 ? dir : -dir;
        blade(
          cur.x,
          cur.y,
          cur.z,
          0.48 * w + (y - cur.y) * 0.92,
          side * 1.05 * w,
          0.117 * w,
          side * 0.18,
          0.62 + rand() * 0.35,
          32,
        );
      }
      prev = cur;
    }
    const weight = 0.83 + 0.39 * rand(),
      reach = 1.36 + 0.3 * rand(),
      bow = 0.62 + 0.29 * rand();
    const arc = (t: number) =>
      new V(
        x + dir * w * (reach * t - 0.34 * t * t),
        y + w * (bow * t - 1.33 * weight * t * t),
        z + w * 0.15 * Math.sin(t * 4),
      );
    for (let j = 0; j < 25; j++) {
      const t = (j + 1) / 25,
        pt = arc(t);
      rod(prev, pt, w * (0.014 - 0.009 * t), 1.19);
      prev = pt;
      if (j % 2 === 0 || j > 21) {
        const m = 8 - Math.floor(t * 3),
          angle = j * 2.34 + rand() * 0.6;
        let a = pt;
        for (let k = 0; k < m; k++) {
          const f = (k + 1) / m;
          const b = pt
            .clone()
            .add(
              new V(
                dir * (0.46 * f + 0.17 * Math.cos(angle) * f),
                (0.18 - t * 0.36) * f - 0.47 * weight * f * f,
                Math.sin(angle) * f * 0.3,
              ).multiplyScalar(w * (1.16 - t * 0.48)),
            );
          rod(a, b, 0.0057 * w, 1.3);
          const d = b.clone().sub(a).normalize();
          d.x += rand() * 0.65 - 0.325;
          d.y -= rand() * 0.73;
          d.z += rand() * 0.85 - 0.425;
          d.normalize();
          const l = w * (0.042 + rand() * 0.034);
          const c = b.clone().addScaledVector(d, l * 0.75);
          const matrix = new T.Matrix4().compose(
            c,
            new T.Quaternion().setFromUnitVectors(axis, d),
            new V(
              (0.017 + 0.011 * rand()) * w,
              l,
              (0.014 + 0.011 * rand()) * w,
            ),
          );
          grains.setMatrixAt(total, matrix);
          if (rand() > 0.61) {
            const end = c.clone().addScaledVector(d, l * 0.77);
            rod(
              end,
              end.clone().addScaledVector(d, w * (0.026 + 0.078 * rand())),
              0.0015 * w,
              1.46,
            );
          }
          const value = 0.77 + 0.35 * rand();
          grains.setColorAt(
            total++,
            new T.Color().setRGB(value, value, value * (0.75 + rand() * 0.41)),
          );
          a = b;
        }
      }
    }
  }
  if (hero) {
    const main = mobile ? -0.7 : -0.76;
    panicle(main, mobile ? -0.24 : 0.81, 0.58, 1, 1.28);
    panicle(0.74, mobile ? -0.75 : 0.44, 0.93, -1, 1.25);
    if (!mobile) {
      panicle(-0.47, -0.48, -0.39, 1, 0.98);
      panicle(0.49, -0.81, 0.43, -1, 0.89);
      panicle(0.98, 1.01, -0.73, -1, 0.94);
      panicle(-0.99, 0.03, 0.72, 1, 1);
    }
  } else {
    // A wider view for the field trip. The paths follow the same rolling
    // contours as the planted rows, from distant hills down to the water.
    landscape(root, uniforms, half);
    for (let i = 0; i < (mobile ? 16 : 38); i++) {
      const u = rand() * 2.2 - 1.1;
      panicle(
        u,
        -2.24 + 0.74 * u * u + 0.23 * rand(),
        0.64 + rand() * 0.5,
        rand() > 0.38 ? 1 : -1,
        0.38 + 0.2 * rand(),
      );
    }
  }
  for (let i = 0; i < (hero ? (mobile ? 6 : 14) : 0); i++) {
    const u = rand() * 2 - 1;
    panicle(
      u,
      -1.07 + Math.pow(u, 2) * 0.69 - rand() * 0.94,
      -1.58 - rand() * 1.5,
      rand() > 0.5 ? 1 : -1,
      0.64 + rand() * 0.34,
    );
  }
  for (let i = 0; i < (mobile ? 31 : 71); i++) {
    const u = rand() * 2.5 - 1.25;
    const z = 0.75 + rand() * 0.83;
    blade(
      u * half * 0.87,
      -3.55,
      z,
      hero
        ? 1.48 + rand() * 1.27 + Math.pow(u, 2) * 1.12
        : 0.98 + rand() * 0.62 + 0.52 * u * u,
      (rand() - 0.42) * 2.2,
      (hero ? 1 : 0.57) * (0.09 + rand() * 0.096),
      0.39 * (rand() - 0.5),
      rand() * 0.78,
      22,
    );
  }
  leaves();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(stems, 3));
  g.setAttribute("plant", new T.Float32BufferAttribute(colors, 4));
  g.setIndex(tri);
  root.add(
    new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms,
        vertexShader: vert,
        fragmentShader: `
 varying vec4 s;
 uniform float season;
 void main(){gl_FragColor=vec4(mix(vec3(.46,.60,.076),vec3(.75,.56,.11),season)*s.x,1.);}`,
        side: T.DoubleSide,
      }),
    ),
  );
  grains.count = total;
  root.add(grains);
  return {
    root,
    hand,
    frame: (t: number, progress: number) => {
      time.value = t;
      season.value = hero ? 0.185 : progress;
      grains.visible = hero || progress > 0.42;
    },
  };
}

// Successive ridgelines sit at different depths so the camera can move
// through them. Heights below are measured in the projection plane.
function landscape(
  root: T.Group,
  uniforms: Record<string, T.IUniform>,
  half: number,
) {
  const rand = seeded(901);
  const points: number[] = [],
    data: number[] = [],
    idx: number[] = [];
  const ridge = (x: number, i: number) => {
    let y: number;
    if (i < 5) {
      y =
        0.13 -
        i * 0.155 +
        0.28 * Math.sin(x * 3 + i * 1.75) +
        0.13 * Math.cos(x * 7 + i * 0.85) +
        0.29 * x * x;
      for (let j = 0; j < 6; j++)
        y +=
          (0.075 / Math.pow(1.65, j)) *
          Math.sin(x * 14 * Math.pow(2.17, j) + 3.12 * i + j);
    } else {
      const r = i - 5;
      y =
        -0.43 -
        r * 0.116 +
        0.28 * Math.sin(3.65 * x + r * 0.33 + 1.65) +
        0.11 * Math.cos(6 * x + r * 0.34) +
        0.21 * x * x;
    }
    return y;
  };
  for (let i = 0; i < 24; i++) {
    const base = points.length / 3;
    const d = i < 5 ? -28 + i * 3.5 : -12 + (i - 5) * 0.67,
      k = (8 - d) / 8;
    for (let j = 0; j <= 512; j++) {
      const u = (j / 512) * 2.42 - 1.21;
      const height = ridge(u, i) + rand() * (i < 5 ? 0.026 : 0.011);
      for (const v of [0, 1]) {
        points.push(u * half * k, (height - v * 1.45) * k, d);
        data.push(u, v * 1.45, i, rand());
      }
      const offset = base + j * 2;
      if (j < 512)
        idx.push(
          offset,
          offset + 1,
          offset + 2,
          offset + 2,
          offset + 1,
          offset + 3,
        );
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("info", new T.Float32BufferAttribute(data, 4));
  geo.setIndex(idx);
  const mat = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `
 attribute vec4 info;
 varying vec4 f;
 void main(){
 f=info;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 varying vec4 f;
 uniform float time,season;
 void main(){
 float u=f.x,y=f.y,i=f.z;
 float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*4375.5453);
 float light=smoothstep(-1.,1.,cos(u*6.+i*.28+sin(time*.42)*.08));
 vec3 mist=vec3(.987,.966,.858);
 vec3 c;
 if(i<4.5){
 vec3 hills=mix(vec3(.158,.331,.258),vec3(.48,.598,.369),light);
 c=mix(hills,mist,clamp(.87-i*.108+.33*y+grain*.035,.0,1.));
 }else{
 float r=i-5.;
 float breeze=sin(u*49.+r*1.9+time*1.7)*.04;
 float row=cos(451.*u+17.*y)*.022;
 vec3 green=mix(vec3(.23,.435,.116),vec3(.789,.852,.253),light);
 vec3 gold=mix(vec3(.55,.398,.12),vec3(.987,.796,.303),light);
 vec3 leaf=mix(green,gold,season);
 c=leaf*(.87+.21*sin(r*1.4)+grain*.12+row+breeze);
 float edge=smoothstep(.012,.04,y);
 c=mix(c*.53,c,edge);
 c=mix(c,leaf*.45,smoothstep(.103,.196,y));
 if(mod(i,5.)<.1)c=mix(c,vec3(.994,.918,.671),smoothstep(.0,.012,y)*(1.-smoothstep(.022,.034,y)));
 c=mix(c,mist,.58*exp(-r*.214));
 }
 float sun=exp(-4.*abs(u-.38)-.145*i);
 c=mix(c,vec3(1.,.798,.451),sun*.52)+vec3(.265,.193,.09)*sun;
 gl_FragColor=vec4(c,1.);
 }`,
  });
  root.add(new T.Mesh(geo, mat));
}
