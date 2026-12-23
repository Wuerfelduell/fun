/* Lackbühne: zeigt ein Bauteil groß in der Kabine, mit echter Spiegelung (WebGL). Ruhebild und Handspiele teilen sich dieselbe Fläche,
   darum bleibt jeder Arbeitsschritt am Teil sichtbar. Maße: 340 Einheiten breit, H je nach Schirm. Ohne WebGL malt ein einfacher Ersatz.
   Die Fläche F besteht aus Zellen zu Z x Z Einheiten:
   px = Farbe und Glanz (0..255), h = Höhe in mm (Beulen), haut = Orangenhaut (+) oder Schleifbild (-), rest = wie viel vom Schaden noch da ist (0..1). */
(() => {
  const { enge } = Griff, W = 340, Z = 2, MAXN = 24, $ = (q) => document.querySelector(q), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // ---------- Bauteil als Raster ----------
  const flaeche = (c, id) => [new Path2D(CarArt.path(c.body)), new Path2D(Karo.masse(c)[id])], merk = {};
  function abtasten(c, id, w, h, a, e, g) {
    const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d', { willReadFrequently: true }); x.setTransform(a, 0, 0, a, e, g);
    flaeche(c, id).forEach((p) => x.clip(p)); x.fillRect(-50, -400, 900, 500); return x.getImageData(0, 0, w, h).data;
  }
  /** Wohin das Bauteil auf der Bühne kommt: { s, tx, ty } und seine Maße in cm */
  function lage(c, id, H) {
    const k = `${c.id}.${id}`;
    if (!merk[k]) { const d = abtasten(c, id, 560, 230, 1, 30, 215), b = [999, -999, 999, -999]; for (let i = 0; i < 560 * 230; i++) if (d[i * 4 + 3] > 120) { const X = i % 560 - 30, Y = Math.floor(i / 560) - 215; b[0] = Math.min(b[0], X); b[1] = Math.max(b[1], X + 1); b[2] = Math.min(b[2], Y); b[3] = Math.max(b[3], Y + 1); } merk[k] = b; }
    const [x0, x1, y0, y1] = merk[k], oben = 26, unten = 62, s = Math.min((W - 38) / (x1 - x0), (H - oben - unten) / (y1 - y0));
    return { s, tx: W / 2 - s * (x0 + x1) / 2, ty: oben + (H - oben - unten) * .5 - s * (y0 + y1) / 2, x0, x1, y0, y1 };
  }
  function tafel(c, id, H) {
    const l = lage(c, id, H), { s, tx: ox, ty: oy } = l, nx = Math.ceil(W / Z), ny = Math.ceil(H / Z), N = nx * ny, d = abtasten(c, id, nx, ny, s / Z, ox / Z, oy / Z), drin = new Uint8Array(N), rand = new Uint8Array(N), quelle = new Int32Array(N).fill(-1); let n = 0;
    for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 120) { drin[i] = 1; quelle[i] = i; n++; }
    const um = [1, -1, nx, -nx, nx + 1, nx - 1, -nx + 1, -nx - 1];
    for (let t = 1; t < 5; t++) for (let i = nx; i < N - nx; i++) if (drin[i] && !rand[i] && um.some((q) => (t === 1 ? !drin[i + q] : rand[i + q] === t - 1))) rand[i] = t;
    for (let t = 0; t < 3; t++) { const neu = []; for (let i = nx + 1; i < N - nx - 1; i++) if (quelle[i] < 0) { const q = um.find((z) => quelle[i + z] >= 0); if (q) neu.push([i, quelle[i + q]]); } neu.forEach(([i, q]) => { quelle[i] = q; }); }
    const saum = []; for (let i = 0; i < N; i++) if (quelle[i] >= 0 && !drin[i]) saum.push(i);
    const [P1, P2] = flaeche(c, id), deck = new Float32Array(N); for (let i = 0; i < N; i++) deck[i] = d[i * 4 + 3] / 255;
    return { ...l, ...form(c, id, l, nx, ny, drin, deck), c, id, nx, ny, N, Z, n, drin, rand, quelle, saum, um, P1, P2, ort: (X, Y) => [ox + X * s, oy + Y * s], cm: (x, y) => [(x - ox) / s, (y - oy) / s] };
  }
  /** Wölbung des Blechs als Steigung je Zelle: Schulter an der Oberkante, senkrecht in der Mitte, unten eingezogen, dazu Ecken, Radlauf und gerundete Kanten */
  function form(c, id, l, nx, ny, drin, deck) {
    const N = nx * ny, kx = new Float32Array(N), ky = new Float32Array(N), m = Karo.masse(c), cx = (x) => ((x + .5) * Z - l.tx) / l.s, cy = (y) => (l.ty - (y + .5) * Z) / l.s, bump = /stoss/.test(id), arch = id === 'kotfl' || (id === 'tuer' && m.tl) || bump;
    let ob = new Float32Array(nx).fill(-1), q = 0; for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) if (drin[y * nx + x]) { ob[x] = cy(y); break; }
    for (let x = 0; x < nx; x++) { if (ob[x] < 0) ob[x] = q; else q = ob[x]; } q = 0; for (let x = nx - 1; x >= 0; x--) { if (ob[x] <= 0) ob[x] = q; else q = ob[x]; }
    const glatt = (a, n, r, w, h, dx, dy) => { const b = new Float32Array(a.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let k = -r; k <= r; k++) v += a[enge(y + dy * k, 0, h - 1) * w + enge(x + dx * k, 0, w - 1)]; b[y * w + x] = v / (2 * r + 1); } return n > 1 ? glatt(b, n - 1, r, w, h, dx, dy) : b; };
    ob = glatt(ob, 3, 8, nx, 1, 1, 0); const wh = glatt(glatt(deck, 2, 1, nx, ny, 1, 0), 2, 1, nx, ny, 0, 1), g = (a, b) => Math.exp(-((a / b) ** 2)), sk = bump ? 15 : 12.5;
    for (let y = 1; y < ny - 1; y++) for (let x = 1, i = y * nx + 1; x < nx - 1; x++, i++) {
      const X = cx(x), Y = cy(y), t = Math.max(0, ob[x] - Y); let a = -.95 * Math.exp(-Math.max(X, 0) / 8) + .95 * Math.exp(-Math.max(c.L - X, 0) / 8) + (X / c.L - .5) * .1, b = .8 * Math.exp(-t / 5.2) + .22 - .008 * t + .11 * g(t - sk, 1.6) - .11 * g(t - sk - 3.3, 1.6);
      if (arch) { const xm = id === 'stossh' ? m.xr : m.xf, u = X - xm, v = Y - m.R, d = Math.hypot(u, v); if (v > -8 && d > m.a - 3) { const w = .34 * Math.exp(-Math.max(0, d - m.a) / 3.6); a += u / d * w; b += v / d * w; } }
      kx[i] = a - (wh[i + 1] - wh[i - 1]) * 1.5; ky[i] = b + (wh[i + nx] - wh[i - nx]) * 1.5;
    }
    return { kx, ky };
  }
  const leinwand = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
  /** Zeichnet in cm, auf das Bauteil beschnitten oder frei */
  const inCm = (x, T, f, klipp) => { x.save(); x.translate(T.tx, T.ty); x.scale(T.s, T.s); if (klipp) { x.clip(T.P1); x.clip(T.P2); } f(x); x.restore(); };

  // ---------- Kabine ----------
  /** Hintergrund als fertiges Bild: Wand, Röhren, Gitterboden und Bock, oder das Auto, solange das Teil noch dran ist */
  function kabine(T, H, wo) {
    const k = leinwand(W * 2, H * 2), x = k.getContext('2d'); x.scale(2, 2); const b = H - 40, v = x.createLinearGradient(0, 0, 0, b);
    v.addColorStop(0, '#dde3da'); v.addColorStop(.55, '#c6cec5'); v.addColorStop(1, '#aeb7ae'); x.fillStyle = v; x.fillRect(0, 0, W, b + 2);
    x.strokeStyle = 'rgba(70,84,76,.16)'; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(i * 68, 22); x.lineTo(i * 68, b); x.stroke(); }
    x.fillStyle = '#93a093'; x.fillRect(0, 0, W, 17); for (let i = 0; i < 3; i++) { const l = 14 + i * 108; x.save(); x.shadowColor = '#fffef0'; x.shadowBlur = 22; x.fillStyle = '#fffff6'; x.beginPath(); x.roundRect(l, 5, 96, 7, 3.5); x.fill(); x.fill(); x.restore(); }
    const g = x.createLinearGradient(0, b, 0, H); g.addColorStop(0, '#7d887f'); g.addColorStop(1, '#98a398'); x.fillStyle = g; x.fillRect(0, b, W, H - b); x.strokeStyle = 'rgba(36,49,43,.3)'; x.lineWidth = 1.2;
    for (let i = -9; i < 32; i++) { x.beginPath(); x.moveTo(W / 2 + (i - 11) * 13, b); x.lineTo(W / 2 + (i - 11) * 19, H); x.stroke(); } for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(0, b + i * i * 4.4); x.lineTo(W, b + i * i * 4.4); x.stroke(); }
    x.strokeStyle = 'rgba(36,49,43,.35)'; x.beginPath(); x.moveTo(0, b); x.lineTo(W, b); x.stroke();
    const e = T.tx + T.x0 * T.s, a = T.tx + T.x1 * T.s, schatten = (dx, dy, bl, f) => { x.save(); x.shadowColor = f; x.shadowBlur = bl * 2; x.shadowOffsetX = (2000 + dx) * 2; x.shadowOffsetY = dy * 2; inCm(x, T, () => { x.translate(-2000 / T.s, 0); const q = new Path2D(); q.addPath(T.P2); x.clip(T.P1); x.fill(q); }); x.restore(); };
    if (wo.auto) { // noch am Auto: das ganze Auto blass dahinter
      const c = T.c; inCm(x, T, () => { x.fillStyle = 'rgba(30,38,34,.25)'; x.beginPath(); x.ellipse(c.L / 2, -1, c.L * .53, 5, 0, 0, 7); x.fill(); x.fillStyle = CarArt.mix(wo.farbe, '#b9c2b9', .5); x.fill(T.P1); [c.fo, c.fo + c.wb].forEach((q) => { x.fillStyle = '#4a5450'; x.beginPath(); x.arc(q, -c.R, c.R + 3, 0, 7); x.fill(); x.fillStyle = '#8f9a93'; x.beginPath(); x.arc(q, -c.R, c.R * .6, 0, 7); x.fill(); }); x.strokeStyle = 'rgba(20,28,24,.45)'; x.lineWidth = .9; x.stroke(T.P1); ['kotfl', 'tuer', 'tuerh', 'stoss', 'stossh'].forEach((q) => { const d = Karo.masse(c)[q]; if (d) { x.save(); x.clip(T.P1); x.stroke(new Path2D(d)); x.restore(); } }); });
    } else {
      x.fillStyle = 'rgba(20,28,24,.3)'; x.beginPath(); x.ellipse(W / 2, b + 19, (a - e) * .5, 8, 0, 0, 7); x.fill();
      const fuss = [.2, .8].map((q) => { const X = e + (a - e) * q, k = X / Z | 0; let y = T.ny - 1; while (y > 0 && !T.drin[y * T.nx + k]) y--; return [X, y * Z - 9]; }), rohr = (f, d) => { x.strokeStyle = f; x.lineWidth = d; fuss.forEach(([q, y]) => { x.beginPath(); x.moveTo(q, y); x.lineTo(q, b + 18); x.moveTo(q - 19, b + 18); x.lineTo(q + 19, b + 18); x.stroke(); }); }; x.lineCap = 'round'; x.lineJoin = 'round'; rohr('#23282b', 9.5); rohr('#d99a1c', 6.8); x.save(); x.translate(-1.4, 0); rohr('rgba(255,236,170,.55)', 1.6); x.restore();
      schatten(5, 9, 13, 'rgba(20,28,24,.5)');
    }
    return k;
  }

  // ---------- WebGL ----------
  const VS = `#version 300 es
in vec2 p;uniform vec2 uFeld;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5)*uFeld;gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp sampler2D;
in vec2 v;out vec4 o;
uniform sampler2D tB,tM,tF,tG,tS,tP,tU;
uniform vec3 uT;uniform vec2 uFeld,uR;uniform vec4 uLampe;uniform float uStreif,uMet,uBlitz;uniform vec3 uSpray,uFarbe;uniform vec2 uHaut;uniform int uNn;uniform vec4 uN[${MAXN}];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec2 ng(vec2 p){float a=ns(p);return vec2(ns(p+vec2(.35,0))-a,ns(p+vec2(0,.35))-a);}
float bk(float d,float b,float w){float q=max(abs(d)-b,0.)/w;return exp(-q*q)*b/(b+w*.7);}
/* Kabine als Kasten: Gegenwand mit Röhren, Decke, Gitterboden. w = Unschärfe je cm Weg */
float raum(vec3 p,vec3 r,float w){
 float a=r.z>.02?235./r.z:1e4,c=r.y>.01?(295.-p.y)/r.y:1e4,b=r.y<-.01?-p.y/r.y:1e4;
 if(a<=c&&a<=b){vec3 q=p+r*a;float s=w*a,x=abs(fract(q.x/205.+.31)-.5)*205.,g=1.-smoothstep(88.-s*.5,92.+s*.5,x);
  return mix(.2,.66,smoothstep(-10.-s,70.+s,q.y))+(bk(q.y-74.,4.5,1.2+s)+bk(q.y-148.,4.5,1.2+s)+bk(q.y-224.,4.5,1.2+s))*g*13.;}
 if(c<b){vec3 q=p+r*c;float s=w*c,x=abs(fract(q.x/205.+.31)-.5)*205.,g=1.-smoothstep(88.-s*.5,92.+s*.5,x);
  return .74+(bk(q.z-62.,6.,1.2+s)+bk(q.z-138.,6.,1.2+s)+bk(q.z-210.,6.,1.2+s))*g*15.;}
 vec3 q=p+r*b;float s=w*b;float x=abs(fract(q.x/205.+.31)-.5)*205.,g=1.-smoothstep(88.-s*.5,92.+s*.5,x);return .13+.09*smoothstep(260.,20.,q.z)+(bk(q.z-44.,3.,1.2+s)+bk(q.z-104.,4.,1.2+s))*g*5.;}
void main(){
 vec2 uv=v/uFeld;vec3 bg=texture(tB,uv).rgb;vec4 m=texture(tM,uv);vec4 pa=texture(tP,uv);
 vec3 aus=bg;
 if(m.r>.004){
  vec2 zv=v/uR;vec4 f=texture(tF,zv),g=texture(tG,zv),s=texture(tS,uv)*g.w;
  vec2 cm=(v-uT.xy)/uT.z;float hh=-cm.y,nx=g.x,ny=g.y;
  float gl=f.a*(1.-s.a*.8),hp=max(g.z,0.)+uHaut.x,hs=max(-g.z,0.)+uHaut.y;
  if(hp>.004){vec2 q=ng(v*.30)*.6+ng(v*.71+31.)*.4;nx-=q.x*hp*.10;ny+=q.y*hp*.10;}
  float rf=0.;if(hs>.004){float a=ns(vec2(dot(v,vec2(.21,.98))*3.1,dot(v,vec2(.98,-.21))*.16)),b=ns(vec2(dot(v,vec2(.42,-.9))*2.7+9.,dot(v,vec2(.9,.42))*.14));rf=(a+b-1.)*hs;nx-=rf*.16;ny+=rf*.22;}
  float dk=0.,hl=0.;vec2 nb=vec2(0.);
  for(int i=0;i<uNn;i++){vec4 n=uN[i];vec2 d=v-n.xy;float b=abs(n.w);if(abs(d.x)>b*2.||d.y<-b*2.||d.y>n.z+b*2.)continue;
   if(n.z>0.){float k=clamp(d.y/n.z,0.,1.),w=b*(.62+.38*k),y=d.y-n.z,q;if(y>0.)q=length(vec2(d.x,y))/(b*1.12);else if(d.y<0.)q=length(d)/(b*.62);else q=abs(d.x)/mix(w,b*1.12,smoothstep(-b*1.5,0.,y));
    if(q<1.){float st=q/sqrt(1.03-q*q*.98)*.8;nb=vec2(sign(d.x)*st*min(1.,abs(d.x)/b*1.6),y>0.?-st*.9*y/b:0.);nx+=nb.x;ny+=nb.y;dk=max(dk,.16+.16*smoothstep(.55,1.,q));vec2 z=(d-vec2(-b*.34,n.z*.96-b*.2))/vec2(b*.30,max(b*.5,n.z*.30));hl=max(hl,exp(-dot(z,z)*1.6));}
    else if(q<1.35)dk=max(dk,.22*(1.35-q)/.35);}
   else{float q=length(d)/b;if(n.w>0.&&q<1.){float st=q*1.5*(1.-q*q);nx+=d.x/b*st*1.4;ny-=d.y/b*st*1.4;dk=max(dk,.14);vec2 z=(d+b*.3)/(b*.34);hl=max(hl,exp(-dot(z,z))*.8);}
    if(n.w<0.&&q<1.5){float st=sin(clamp((q-.45)/1.05,0.,1.)*6.283)*.9;nx+=d.x/b*st;ny-=d.y/b*st;if(q<.55)dk=max(dk,.5);vec2 z=(d-b*.55)/(b*.3);hl=max(hl,exp(-dot(z,z))*.6);}}}
  vec3 n=normalize(vec3(nx,ny,1.)),r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.),p=vec3(cm.x,max(hh,1.),0.);
  vec3 ab=pow(mix(f.rgb,s.a>.001?s.rgb/max(s.a,.001):f.rgb,s.a),vec3(2.2))*(1.-dk);
  float w=.004+pow(1.-gl,1.7)*.42+hp*.014,li=.80+.44*n.y;
  float fr=.045+.955*pow(1.-max(n.z,0.),5.),sp=raum(p,r,w);
  /* Metallic: Plättchen leuchten zum Licht hin auf und glitzern */
  float me=uMet*(1.-s.a)*(1.-smoothstep(.05,.14,distance(f.rgb,uFarbe)));if(me>0.){float eb=min(raum(p,r,.26),2.2);vec2 fz=floor(v*2.6);float fl=h1(fz);li=li*.74+eb*.30;li+=(smoothstep(.86,1.,fl)*.9-.12)*me*(.25+eb*.5);}
  vec3 lz=vec3(0.);
  if(uStreif>0.){ /* Lichtbrett zum Ausbeulen: gerade Streifen, die jede Beule verbiegt */
   vec3 q=p+r*(62./max(r.z,.12));float y=abs(fract(q.y/13.)-.5)*13.,l=1.-smoothstep(1.3,1.9+w*30.,y);sp=mix(sp,.10+l*9.,uStreif*smoothstep(.1,.4,r.z));li*=mix(1.,.82,uStreif);}
  if(uLampe.z>0.){ /* Handlampe: Leiste aus fünf Röhren vor dem Blech, dazu Streiflicht auf matten Flächen */
   vec2 lc=(uLampe.xy-uT.xy)/uT.z;vec3 q=p+r*(46./max(r.z,.12));vec2 d=vec2(q.x-lc.x,q.y+lc.y);float br=1.-smoothstep(23.,25.+w*40.,abs(d.x)),l=0.;for(int i=-2;i<=2;i++)l+=bk(d.y-float(i)*6.4,.9,.35+w*46.);
   sp+=l*br*16.*uLampe.z*smoothstep(.05,.3,r.z);vec3 L=vec3(lc.x,-lc.y+9.,11.)-p;float q2=dot(L,L);float st=max(dot(n,L)/sqrt(q2),0.)*340./(q2+260.);li=li*mix(1.,.80,uLampe.z)+st*uLampe.z*.85;}
  if(uBlitz>-1.){float d=cm.x+hh*.5-uBlitz;sp+=exp(-d*d/60.)*9.*gl*gl;}
  aus=ab*li+vec3(fr*sp*(.16+.84*gl)+hl*(.05+.62*gl*gl));
  aus*=1.-.45*(1.-smoothstep(.0,.62,m.g));
  aus=pow(aus/(1.+max(aus-.72,vec3(0.))*.55),vec3(1./2.2));aus=mix(bg,min(aus,vec3(1.)),m.r);}
 if(pa.a>.002){float u=texture(tU,v/uR).r;vec3 q=pa.rgb/pa.a;q=mix(q,uSpray*(.86+.14*ns(v*1.7)),u*.93);aus=mix(aus,q,pa.a);}
 o=vec4(aus,1.);}`;

  const st = { H: 318, el: null, gk: null, gl: null, T: null, F: null, res: 0, dirty: true, licht: { x: 0, y: 0, q: 0, soll: 0 }, streif: 0, blitz: -999, spray: [1, 1, 1], farbe: [1, 1, 1], met: 0, deckung: 1, haut: [0, 0], nasen: [], bg: null, anbau: null, schaden: null };
  let prog, U = {}, tx = {}, laeuft = false;
  const TEX = ['tB', 'tM', 'tF', 'tG', 'tS', 'tP', 'tU'];
  function start(gk) {
    const gl = gk.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
    const teil = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); return q; };
    prog = gl.createProgram(); gl.attachShader(prog, teil(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, teil(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); gl.useProgram(prog);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = {}; ['uT', 'uFeld', 'uR', 'uLampe', 'uStreif', 'uMet', 'uBlitz', 'uSpray', 'uFarbe', 'uHaut', 'uNn', 'uN', ...TEX].forEach((q) => { U[q] = gl.getUniformLocation(prog, q); });
    tx = {}; TEX.forEach((q, i) => { tx[q] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[q]); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, w]) => gl.texParameteri(gl.TEXTURE_2D, a, w)); gl.uniform1i(U[q], i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); return gl;
  }
  const an = (q) => { const gl = st.gl; gl.activeTexture(gl.TEXTURE0 + TEX.indexOf(q)); gl.bindTexture(gl.TEXTURE_2D, tx[q]); return gl; };
  function ladeBild(q, k, vor) { if (!st.gl) return; const gl = an(q); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!vor); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, k || leinwand(1, 1)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }

  /** Alles neu hochladen: nach Teilewechsel oder wenn das Handy den Grafikspeicher geleert hat */
  function allesHoch() {
    const { gl, T, F } = st; if (!T) return; st.dirty = true; if (!gl) return;
    ladeBild('tB', st.bg); ladeBild('tM', st.maske); ladeBild('tS', st.schaden, true); ladeBild('tP', st.anbau, true); an('tF'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, T.nx, T.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, F.px); an('tG'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, T.nx, T.ny, 0, gl.RGBA, gl.FLOAT, F.ge); an('tU'); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, T.nx, T.ny, 0, gl.RED, gl.UNSIGNED_BYTE, F.un);
    gl.uniform3f(U.uT, T.tx, T.ty, T.s); gl.uniform2f(U.uFeld, W, st.H); gl.uniform2f(U.uR, T.nx * Z, T.ny * Z);
  }
  function maske(T, H) { // r = Fläche, g = weich, für die gerundete Kante
    const k = leinwand(W * 2, H * 2), x = k.getContext('2d'), voll = (y, w, f) => { y.save(); y.scale(w, w); inCm(y, T, () => { y.fillStyle = f; y.fillRect(-60, -420, 1000, 520); }, true); y.restore(); }; x.fillStyle = '#000'; x.fillRect(0, 0, W * 2, H * 2);
    const w = leinwand(W * 2, H * 2), y = w.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, W * 2, H * 2); voll(y, 2, '#0f0'); const klein = leinwand(W / 2, H / 2 | 0), z = klein.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(w, 0, 0, klein.width, klein.height); y.imageSmoothingQuality = 'high'; y.drawImage(klein, 0, 0, W * 2, H * 2); z.drawImage(w, 0, 0, klein.width, klein.height); y.drawImage(klein, 0, 0, W * 2, H * 2);
    voll(x, 2, '#f00'); x.globalCompositeOperation = 'lighter'; x.drawImage(w, 0, 0); return k;
  }

  // ---------- Fläche ----------
  /** Neues Teil auf die Bühne: leere Fläche in einer Farbe */
  function teil(c, id, wo = {}) {
    const H = st.H, k = `${c.id}.${id}.${H}`; if (!st.T || st.T.k !== k) { st.T = tafel(c, id, H); st.T.k = k; st.maske = maske(st.T, H); } const T = st.T, N = T.N;
    st.bg = kabine(T, H, wo); st.F = { px: new Uint8Array(N * 4), ge: new Float32Array(N * 4), h: new Float32Array(N), un: new Uint8Array(N) }; for (let i = 0; i < N; i++) { st.F.ge[i * 4] = T.kx[i]; st.F.ge[i * 4 + 1] = T.ky[i]; st.F.ge[i * 4 + 3] = 1; }
    st.schaden = null; st.anbau = null; st.nasen = []; st.haut = [0, 0]; st.streif = 0; st.blitz = -999; st.licht.q = st.licht.soll = 0; allesHoch(); bereich(); return T;
  }
  /** Stand festhalten und wiederherstellen, wenn ein Handspiel abgebrochen wird */
  const merke = () => ({ px: st.F.px.slice(), ge: st.F.ge.slice(), h: st.F.h.slice(), un: st.F.un.slice(), nasen: st.nasen });
  function zurueck(v) { const F = st.F; F.px.set(v.px); F.ge.set(v.ge); F.h.set(v.h); F.un.set(v.un); st.nasen = v.nasen; st.unNeu = true; bereich(); bild(); }
  /** Geänderte Zellen merken; ohne Angabe alle */
  let box = null;
  const bereich = (x0 = 0, y0 = 0, x1 = 1e4, y1 = 1e4) => { const T = st.T, b = [Math.max(0, x0 | 0), Math.max(0, y0 | 0), Math.min(T.nx - 1, x1 | 0), Math.min(T.ny - 1, y1 | 0)]; box = box ? [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])] : b; st.dirty = true; };
  /** Rechnet die gemerkten Zellen neu: farbe(i, a) füllt a = [r, g, b, Glanz, Licht, Haut, Beule]. Vorbelegt mit der Fläche davor */
  const A = new Float32Array(8);
  function male(farbe, vor) {
    if (!box) return; const { T, F } = st, [x0, y0, x1, y1] = box, { nx, drin, kx, ky } = T, px = F.px, ge = F.ge, vp = vor && vor.px, vg = vor && vor.ge;
    for (let y = y0; y <= y1; y++) for (let x = x0, i = y * nx + x0; x <= x1; x++, i++) {
      if (!drin[i]) continue; const k = i * 4; if (vp) { A[0] = vp[k]; A[1] = vp[k + 1]; A[2] = vp[k + 2]; A[3] = vp[k + 3] / 255; A[5] = vg[k + 2]; } A[4] = 0; A[6] = 1; farbe(i, A);
      const v = A[4]; for (let z = 0; z < 3; z++) { const q = v > 0 ? A[z] + (255 - A[z]) * v : A[z] * (1 + v); px[k + z] = q < 0 ? 0 : q > 255 ? 255 : q; } px[k + 3] = A[3] <= 0 ? 0 : A[3] >= 1 ? 255 : A[3] * 255; ge[k + 2] = A[5]; if (vg && A[6] !== 1) { ge[k] = kx[i] + (vg[k] - kx[i]) * A[6]; ge[k + 1] = ky[i] + (vg[k + 1] - ky[i]) * A[6]; }
    }
  }
  /** Steigung aus der Höhe: mm je Einheit in cm je cm umgerechnet, dreifach überhöht, damit man Beulen auf dem kleinen Schirm sieht */
  function steigung(x0 = 1, y0 = 1, x1 = 1e4, y1 = 1e4) { const { T, F } = st, { nx, ny, kx, ky } = T, h = F.h, ge = F.ge, q = T.s / 10 / (2 * Z) * 3; x0 = Math.max(1, x0 | 0); y0 = Math.max(1, y0 | 0); x1 = Math.min(nx - 2, x1 | 0); y1 = Math.min(ny - 2, y1 | 0); for (let y = y0; y <= y1; y++) for (let x = x0, i = y * nx + x0; x <= x1; x++, i++) { ge[i * 4] = kx[i] - (h[i + 1] - h[i - 1]) * q; ge[i * 4 + 1] = ky[i] + (h[i + nx] - h[i - nx]) * q; } bereich(x0, y0, x1, y1); }
  function hoch() { // geänderte Zeilen in den Grafikspeicher
    if (!box) return; const { T, F, gl } = st, { nx, quelle, saum } = T; let [, y0, , y1] = box; box = null; y0 = Math.max(0, y0 - 3); y1 = Math.min(T.ny - 1, y1 + 3);
    for (const i of saum) { const y = i / nx | 0; if (y < y0 || y > y1) continue; const q = quelle[i] * 4, k = i * 4; F.px[k] = F.px[q]; F.px[k + 1] = F.px[q + 1]; F.px[k + 2] = F.px[q + 2]; F.px[k + 3] = F.px[q + 3]; F.ge[k] = F.ge[q]; F.ge[k + 1] = F.ge[q + 1]; F.ge[k + 2] = F.ge[q + 2]; F.ge[k + 3] = F.ge[q + 3]; }
    if (!gl) return; const n = y1 - y0 + 1; an('tF'); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, nx, n, gl.RGBA, gl.UNSIGNED_BYTE, F.px, y0 * nx * 4); an('tG'); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, nx, n, gl.RGBA, gl.FLOAT, F.ge, y0 * nx * 4); if (st.unNeu) { an('tU'); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y0, nx, n, gl.RED, gl.UNSIGNED_BYTE, F.un, y0 * nx); }
  }
  /** Svg in cm als Bild laden und als Schicht ablegen: 'schaden' (auf das Teil beschnitten) oder 'anbau' (Papier, Band, Griffe) */
  const lauf = { schaden: 0, anbau: 0 };
  function schicht(was, svg, dann) {
    const T = st.T, H = st.H, nr = ++lauf[was], fertig = (k) => { if (nr !== lauf[was] || st.T !== T) return; st[was] = k; ladeBild(was === 'schaden' ? 'tS' : 'tP', k, true); st.dirty = true; if (dann) dann(); }; if (!svg) return fertig(null);
    const b = new Image(); b.onload = () => { const k = leinwand(W * 2, H * 2), x = k.getContext('2d'); x.scale(2, 2); if (was === 'schaden') { x.save(); inKlipp(x, T); x.drawImage(b, 0, 0, W, H); x.restore(); } else x.drawImage(b, 0, 0, W, H); fertig(k); };
    b.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}"><g transform="translate(${T.tx} ${T.ty}) scale(${T.s})">${svg}</g></svg>`)}`;
  }
  function inKlipp(x, T) { x.translate(T.tx, T.ty); x.scale(T.s, T.s); x.clip(T.P1); x.clip(T.P2); x.scale(1 / T.s, 1 / T.s); x.translate(-T.tx, -T.ty); }

  // ---------- Bild ----------
  function zeichne() {
    const { gl, T } = st; if (!T || !st.el) return; const L = st.licht; hoch(); st.unNeu = false; st.dirty = false; if (!gl) return ersatz();
    gl.uniform4f(U.uLampe, L.x, L.y, L.q, 0); gl.uniform1f(U.uStreif, st.streif); gl.uniform1f(U.uMet, st.met); gl.uniform1f(U.uBlitz, st.blitz); gl.uniform3f(U.uSpray, ...st.spray); gl.uniform3f(U.uFarbe, ...st.farbe); gl.uniform2f(U.uHaut, ...st.haut);
    const n = Math.min(MAXN, st.nasen.length), a = new Float32Array(MAXN * 4); for (let i = 0; i < n; i++) a.set(st.nasen[i], i * 4); gl.uniform1i(U.uNn, n); gl.uniform4fv(U.uN, a); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /** Läuft nur, wenn sich etwas ändert */
  function bild() { st.dirty = true; if (laeuft) return; laeuft = true; let t0 = performance.now(); const f = (t) => { const L = st.licht, dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!st.el || !st.el.isConnected) { laeuft = false; return; } if (L.q !== L.soll) { L.q = Math.abs(L.soll - L.q) < .02 ? L.soll : L.q + (L.soll - L.q) * Math.min(1, dt * 9); st.dirty = true; } if (st.blitz > -900) { st.blitz += dt * st.blitzV; st.dirty = true; if (st.blitz > st.blitzE) st.blitz = -999; } if (st.dirty) zeichne(); if (st.dirty || L.q !== L.soll || st.blitz > -900 || st.wach) requestAnimationFrame(f); else laeuft = false; }; requestAnimationFrame(f); }
  /** Glanz läuft einmal über das Teil */
  function blitzen() { const T = st.T; st.blitz = T.x0 - 20; st.blitzE = T.x1 + 90; st.blitzV = (T.x1 - T.x0 + 110) / .85; bild(); }

  // ---------- Ersatz ohne WebGL ----------
  const licht = (q) => (q < .36 ? .28 - q / .36 * .18 : q < .5 ? .1 - (q - .36) / .14 * .1 : q < .74 ? -(q - .5) / .24 * .12 : -.12 - (q - .74) / .26 * .22);
  function ersatz() {
    const { T, F, gk, H } = st, x = gk.getContext('2d'), { nx, ny, quelle } = T, k = st.klein || (st.klein = leinwand(nx, ny)); if (k.width !== nx || k.height !== ny) { k.width = nx; k.height = ny; } const y = k.getContext('2d'), im = y.createImageData(nx, ny), d = im.data;
    for (let j = 0, i = 0; j < ny; j++) { const q = 1 + ((j + .5) * Z - T.ty) / T.s / T.c.H, he = licht(enge(q, 0, 1)), gz = Math.exp(-(((q - .33) / .035) ** 2)) * .5 + Math.exp(-(((q - .47) / .012) ** 2)) * .35 + .05; for (let a = 0; a < nx; a++, i++) { if (quelle[i] < 0) continue; const g = F.px[i * 4 + 3] / 255, s = (F.ge[i * 4 + 1] - T.ky[i]) * 3.2, v = he * (.45 + g * .55) + s, w = g * gz * 210; for (let z = 0; z < 3; z++) { const c = F.px[i * 4 + z]; d[i * 4 + z] = (v > 0 ? c + (255 - c) * v : c * (1 + v)) + w; } d[i * 4 + 3] = 255; } }
    y.putImageData(im, 0, 0); x.setTransform(gk.width / W, 0, 0, gk.height / H, 0, 0); x.drawImage(st.bg, 0, 0, W, H); x.save(); inKlipp(x, T); x.imageSmoothingEnabled = true; x.drawImage(k, 0, 0, nx * Z, ny * Z); if (st.schaden) { x.globalAlpha = st.deckung; x.drawImage(st.schaden, 0, 0, W, H); } x.restore();
    st.nasen.forEach(([a, b, l, r]) => { x.fillStyle = 'rgba(10,14,16,.28)'; x.beginPath(); x.ellipse(a, b + l / 2, Math.abs(r), l / 2 + Math.abs(r), 0, 0, 7); x.fill(); }); if (st.anbau) x.drawImage(st.anbau, 0, 0, W, H);
  }

  // ---------- Im Dokument ----------
  /** Bühne in ein Element hängen. Rechnet H aus dem Platz und merkt sich die Zeichenfläche */
  function einbau(el) {
    const r = el.getBoundingClientRect(), H = enge(Math.round(W * r.height / Math.max(1, r.width) / 2) * 2, 200, 420);
    if (!st.gk) { st.gk = leinwand(2, 2); st.gk.className = 'lgrund'; try { st.gl = new URLSearchParams(location.search).has('ohnegl') ? null : start(st.gk); } catch (e) { console.warn('Lackbühne ohne WebGL:', e.message); st.gl = null; st.gk = leinwand(2, 2); st.gk.className = 'lgrund'; }
      st.gk.addEventListener('webglcontextlost', (e) => { e.preventDefault(); st.weg = true; }); st.gk.addEventListener('webglcontextrestored', () => { st.gl = start(st.gk); st.weg = false; allesHoch(); bild(); }); }
    st.el = el; if (st.gk.parentNode !== el) el.prepend(st.gk); const neu = H !== st.H; st.H = H; st.breite = r.width; if (!st.res) st.res = Math.min(2, window.devicePixelRatio || 1); groesse(); return neu;
  }
  function groesse() { const { gk, gl } = st, w = Math.max(2, Math.round(st.breite * st.res)), h = Math.max(2, Math.round(st.breite * st.H / W * st.res)); if (gk.width !== w || gk.height !== h) { gk.width = w; gk.height = h; if (gl) gl.viewport(0, 0, w, h); } st.dirty = true; }
  /** Schwache Handys: Wird es ruckelig, wird das Bild etwas gröber gerechnet statt langsamer */
  let zeiten = []; const flott = (dt) => { if (!st.gl) return; zeiten.push(dt); if (zeiten.length < 30) return; const m = zeiten.sort((a, b) => a - b)[18]; zeiten = []; if (m > .023 && st.res > .8) { st.res = Math.max(.8, st.res * .8); groesse(); } };

  window.Buehne = { W, Z, st, hex, lage, tafel, leinwand, einbau, teil, merke, zurueck, allesHoch, bereich, male, steigung, schicht, zeichne, bild, blitzen, flott, inKlipp, get H() { return st.H; }, get T() { return st.T; }, get F() { return st.F; } };
})();
