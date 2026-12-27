import { FORMS, type Look } from './forms';
import type { DrawingId } from '../data';
import type { Tones } from './stains';

// One WebGL2 context draws every figure. The first pass sends 2x4 rays per
// character cell through a baked distance volume. A character is then chosen
// for each cell on the CPU from contour direction and tone, and the second
// pass sets the characters.
const RAMP = " .':;~+=xo#%@"; // sorted again by measured ink at start
const LINE = "/\\|-_()'`.,+@";
const GLYPHS = [...new Set(RAMP + LINE)].join('');
const GLYPH_ID = Object.fromEntries([...GLYPHS].map((s, i) => [s, i])) as Record<string, number>;
export const FACE = '"Geist Mono Variable", monospace';

// How many grounds one frame can show: paper and floods still spreading.
const GROUNDS = 6;

const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const MARCH = `#version 300 es
precision highp float;precision highp sampler3D;
uniform sampler3D A,B;uniform vec3 loA,hiA,loB,hiB;uniform float t;uniform mat3 R;uniform vec2 res;uniform vec2 half_;uniform vec3 cen;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
const float BAND=.1;
float one(sampler3D s,vec3 lo,vec3 hi,vec3 p){vec3 q=clamp(p,lo,hi);float e=length(p-q);return (texture(s,(q-lo)/(hi-lo)).r*2.-1.)*BAND+e;}
float map(vec3 p){float a=t<1.?one(A,loA,hiA,p):0.,b=t>0.?one(B,loB,hiB,p):0.;return mix(a,b,t);}
float mat(vec3 p){return t<.5?texture(A,(p-loA)/(hiA-loA)).g:texture(B,(p-loB)/(hiB-loB)).g;}
void main(){
  vec2 uv=(gl_FragCoord.xy/res*2.-1.)*half_;
  vec3 ro=vec3(uv*.80,7.),rd=normalize(vec3(uv*.2,-7.));       // long lens
  ro=ro*R+cen;rd=rd*R;
  float s=5.0,d=0.;bool hit=false;
  for(int i=0;i<110;i++){d=map(ro+rd*s);if(d<.0016){hit=true;break;}s+=max(d*.86,.0022);if(s>9.4)break;}
  if(!hit){o0=vec4(0,.5,.5,0);o1=vec4(1,1,0,0);return;}
  vec3 p=ro+rd*s;const float e=.017;vec2 k=vec2(1,-1);
  vec3 n=normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)+1e-6);
  float ao=clamp(map(p+n*.045)/.045,0.,1.)*.5+clamp(map(p+n*.09)/.09,0.,1.)*.5;
  vec3 v=R*n;
  vec3 L=normalize(vec3(-.50,.66,.62));
  float dif=clamp(dot(v,L)*.62+.38,0.,1.);
  // soft shadow of the form on itself
  float sh=1.;vec3 l=L*R;float q=.06;for(int i=0;i<12;i++){float h=map(p+n*.02+l*q);sh=min(sh,h*7./q);q+=clamp(h,.03,.12);if(sh<.02||q>1.2)break;}
  sh=clamp(sh,0.,1.);
  float lum=dif*mix(.55,1.,sh)*mix(.42,1.,ao);
  float dep=clamp((s-5.)/4.4,0.,.999);
  o0=vec4(lum,v.xy*.5+.5,1);
  float m=mat(p-n*.004);
  o1=vec4(floor(dep*255.)/255.,fract(dep*255.),m,ao);
}`;
// Second pass. Each cell brings its character, colour class, ground and whether
// it has been set. Under the characters the form is printed in flat tones, cut
// from the first pass and therefore sharper than the cells.
const SLOTS_PER_GROUND = 7; // ink, mid, art, shade, body, lit, vein
const SET = `#version 300 es
precision highp float;uniform sampler2D G,F,L,M;uniform vec2 cell,grid;uniform float H,dye;uniform vec3 pal[${SLOTS_PER_GROUND * GROUNDS}];out vec4 o;
void main(){vec2 p=vec2(gl_FragCoord.x,H-gl_FragCoord.y);ivec2 c=ivec2(p/cell);vec4 g=texelFetch(G,c,0);int i=int(g.r*255.+.5);
 ivec2 f=ivec2(mod(p,cell));float a=texelFetch(F,ivec2(i*int(cell.x)+f.x,f.y),0).a;int b=int(g.b*255.+.5),q=(b>>1)*${SLOTS_PER_GROUND};
 vec3 col=pal[q+int(g.g*255.+.5)];
 vec2 uv=gl_FragCoord.xy/(cell*grid);vec4 l=texture(L,uv);float w=fwidth(l.a)*.7+.02;float on=smoothstep(.5-w,.5+w,l.a)*float(b&1)*(q==0?dye:1.);
 float lum=l.r/max(l.a,.01),e=fwidth(lum)*.7+.012;
 vec3 flat_=mix(mix(pal[q+3],pal[q+4],smoothstep(.3-e,.3+e,lum)),pal[q+5],smoothstep(.62-e,.62+e,lum));
 flat_=mix(flat_,pal[q+6],smoothstep(.74,.82,texture(M,uv).b/max(l.a,.01)));
 o=vec4(mix(flat_*on,col,a),max(on,a));}`;

// Cell colour classes, as the SET shader reads them.
const INK = 0;
const MID = 1;
const ARTERY = 2;

interface TypeCase {
  texture: WebGLTexture;
  order: number[];
  ink: number[];
  max: number;
}
interface Volume {
  texture: WebGLTexture;
  l: number[];
  h: number[];
}
export interface Frame {
  a: DrawingId;
  b: DrawingId;
  mix: number;
  yaw: number;
  pitch: number;
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  px: number;
  half: [number, number];
  cen: number[];
  set: number; // 0..1, how many characters have been set
  look: Look;
  // Oldest first; each covers a disc of the drawing, in canvas pixels.
  grounds: { tones: Tones; x: number; y: number; r: number }[];
  dye: number; // 0..1, strength of the light staining on paper
  leaders?: Leader[];
  blanks?: [left: number, top: number, right: number, bottom: number][]; // cells kept clear
}
// A run of characters from a keyword to the drawing, in cells.
export interface Leader {
  col: number;
  row: number;
  dx: number;
  dy: number;
  reach: number; // columns to either side to try when straight on misses
  length: number; // 0..1 of the way to the drawing
}

const must = <T,>(value: T | null): T => {
  if (value === null) throw new Error('WebGL resource unavailable');
  return value;
};

export type Engine = NonNullable<ReturnType<typeof createEngine>>;

export function createEngine() {
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const program = (fragment: string) => {
    const p = must(gl.createProgram());
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = must(gl.createShader(type));
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
      }
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) ?? 'program');
    }
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const name = must(gl.getActiveUniform(p, i)).name;
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  const march = program(MARCH);
  const set = program(SET);
  gl.bindVertexArray(gl.createVertexArray());
  gl.disable(gl.BLEND);
  gl.disable(gl.DITHER);

  const texture2d = (w: number, h: number, data: Uint8Array | null) => {
    const t = must(gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };

  // ── Volumes ──────────────────────────────────────────────────────────────
  const volumes: Partial<Record<DrawingId, Volume>> = {};
  const loading: Partial<Record<DrawingId, Promise<void>>> = {};
  const read = async (name: DrawingId) => {
    const { url, dim, lo, voxel } = FORMS[name];
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error(`${name}: ${response.status}`);
    const u = new Uint8Array(
      await new Response(
        response.body.pipeThrough(new DecompressionStream('gzip')),
      ).arrayBuffer(),
    );
    const [x, y, z] = dim;
    const n = x * y * z;
    const d = new Uint8Array(n * 2);
    for (let c = 0; c < 2; c++) {
      for (let i = 0, p = 0; i < n; i++) {
        p = i % x ? (p + u[c * n + i]) & 255 : u[c * n + i];
        d[i * 2 + c] = p;
      }
    }
    const texture = must(gl.createTexture());
    gl.bindTexture(gl.TEXTURE_3D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RG8, x, y, z, 0, gl.RG, gl.UNSIGNED_BYTE, d);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) {
      gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE);
    }
    volumes[name] = {
      texture,
      l: lo.map((q) => q - voxel / 2),
      h: lo.map((q, i) => q + voxel * (dim[i] - 0.5)),
    };
  };
  const load = (name: DrawingId) =>
    (loading[name] ??= read(name).catch((error) => {
      delete loading[name]; // let a later visit try again
      throw error;
    }));

  // ── Type case: one strip of characters per cell size ─────────────────────
  const cases: Record<string, TypeCase> = {};
  const typeCase = (cw: number, ch: number, px: number) => {
    const key = `${cw}x${ch}`;
    if (cases[key]) return cases[key];
    const c = document.createElement('canvas');
    c.width = cw * GLYPHS.length;
    c.height = ch;
    const g = must(c.getContext('2d', { willReadFrequently: true }));
    g.font = `500 ${px}px ${FACE}`;
    g.textAlign = 'center';
    [...GLYPHS].forEach((s, i) => {
      g.save();
      g.beginPath();
      g.rect(i * cw, 0, cw, ch);
      g.clip();
      g.fillText(s, i * cw + cw / 2, Math.round(ch * 0.78));
      g.restore();
    });
    const d = g.getImageData(0, 0, c.width, ch).data;
    const ink = [...GLYPHS].map((_, i) => {
      let sum = 0;
      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) sum += d[(y * c.width + i * cw + x) * 4 + 3];
      }
      return sum / 255 / cw / ch;
    });
    const order = [...RAMP].map((s) => GLYPH_ID[s]).sort((a, b) => ink[a] - ink[b]);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const texture = texture2d(c.width, ch, new Uint8Array(d));
    return (cases[key] = { texture, order, ink, max: ink[order[order.length - 1]] });
  };

  // ── Choosing characters ──────────────────────────────────────────────────
  let P0 = new Uint8Array(0); // light, normal.xy, hit
  let P1 = new Uint8Array(0); // depth (2 bytes), material, occlusion
  let Z = new Float32Array(0);
  let out = new Uint8Array(0); // glyph, colour class

  function choose(s: Frame, tc: TypeCase) {
    const { cols, rows } = s;
    let dark = false; // set for each cell from the ground it stands on
    let lift = 0;
    const { solid = true, groove = false } = s.look;
    // Light paper: shade is ink. Dark paper: light is ink, so no lift is needed.
    const readAs = (night: boolean) => {
      dark = night;
      lift = night ? 0 : (s.look.lift ?? 0);
    };
    const W = cols * 2;
    const H = rows * 4;
    if (Z.length !== W * H) Z = new Float32Array(W * H);
    if (out.length !== cols * rows * 4) out = new Uint8Array(cols * rows * 4);
    for (let i = 0; i < W * H; i++) {
      Z[i] = P0[i * 4 + 3] ? 5 + (P1[i * 4] / 255 + P1[i * 4 + 1] / 255 / 255) * 4.4 : 99;
    }
    const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
    const index = (x: number, y: number) => (H - 1 - y) * W + x;
    const depth = (x: number, y: number) => (inside(x, y) ? Z[index(x, y)] : 99);
    const marked = (x: number, y: number) =>
      inside(x, y) && P0[index(x, y) * 4 + 3] > 0 && P1[index(x, y) * 4 + 2] < 80;

    // Shade as ink. `keep` holds the light-paper reading in both themes, so
    // vessels stay the densest marks on the page.
    const tone = (l: number, keep = false) => {
      const inverted = dark && !keep;
      let k = (l - 0.1) / 0.7;
      k = Math.min(1, Math.max(0, inverted ? k : 1 - k)) ** (inverted ? 2 : 1.25);
      if (inverted) k *= 0.8; // light spreads on a dark page
      if (k < 0.035) return GLYPH_ID[' '];
      const want = k * tc.max;
      let best = 1;
      for (let q = 1; q < tc.order.length; q++) {
        if (Math.abs(tc.ink[tc.order[q]] - want) < Math.abs(tc.ink[tc.order[best]] - want)) best = q;
      }
      return tc.order[best];
    };
    // Long axis of the marked samples around a cell, as a stroke.
    const stroke = (cx: number, cy: number) => {
      let n = 0, mx = 0, my = 0, xx = 0, yy = 0, xy = 0;
      for (let j = -3; j < 7; j++) {
        for (let i = -4; i < 6; i++) {
          if (!marked(cx * 2 + i, cy * 4 + j)) continue;
          n++; mx += i; my += j; xx += i * i; yy += j * j; xy += i * j;
        }
      }
      if (n < 4) return null;
      mx /= n; my /= n;
      xx = xx / n - mx * mx; yy = yy / n - my * my; xy = xy / n - mx * my;
      if (Math.hypot(xx - yy, 2 * xy) < (xx + yy) * 0.22) return '+';
      const a = 0.5 * Math.atan2(2 * xy, xx - yy);
      const t = Math.abs(a);
      return t < 0.36 ? '-' : t > 1.18 ? '|' : a > 0 ? '\\' : '/';
    };
    // Outward direction of an edge, from where the farther samples lie.
    const outward = (cx: number, cy: number, near: number) => {
      let x = 0, y = 0, n = 0;
      for (let j = -2; j < 6; j++) {
        for (let i = -2; i < 4; i++) {
          if (depth(cx * 2 + i, cy * 4 + j) - near > 0.1) {
            x += i - 0.5; y -= j - 1.5; n++;
          }
        }
      }
      const l = Math.hypot(x, y);
      return n && l / n > 0.7 ? [x / l, y / l] : null;
    };

    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const o = (cy * cols + cx) * 4;
        let ground = s.grounds.length - 1;
        for (; ground > 0; ground--) {
          const { x, y, r } = s.grounds[ground];
          if (Math.hypot((cx + 0.5) * s.cw - x, (cy + 0.5) * s.ch - y) < r) break;
        }
        readAs(s.grounds[ground].tones.night);
        let cov = 0, lum = 0, ves = 0, pig = 0;
        let e = 0, ex = 0, ey = 0, py = 0, open = 0, near = 99;
        for (let j = 0; j < 4; j++) {
          for (let i = 0; i < 2; i++) {
            const x = cx * 2 + i, y = cy * 4 + j;
            const z = depth(x, y);
            if (z > 50) continue;
            const k = index(x, y) * 4;
            cov++;
            if (z < near) near = z;
            lum += P0[k] / 255;
            if (P1[k + 2] > 200) ves++;
            if (P1[k + 2] < 70) pig++;
            // An occluding contour: something beside this sample lies behind it.
            const l = depth(x - 1, y), r = depth(x + 1, y);
            const u = depth(x, y - 1), d = depth(x, y + 1);
            const T = 0.085;
            const gx = (r - z > T ? 1 : 0) - (l - z > T ? 1 : 0);
            const gy = (u - z > T ? 1 : 0) - (d - z > T ? 1 : 0);
            if (!gx && !gy) continue;
            e++;
            const nx = P0[k + 1] / 127.5 - 1, ny = P0[k + 2] / 127.5 - 1;
            const L = Math.hypot(nx, ny);
            ex += L > 0.35 ? nx / L : gx;
            ey += L > 0.35 ? ny / L : gy;
            py += j;
            if (l > 50 || r > 50 || u > 50 || d > 50) open++;
          }
        }
        let g = GLYPH_ID[' '];
        let c = INK;
        let set = 1;
        if (cov) {
          lum /= cov;
          const vessel = ves > 0 && ves * 2 >= cov;
          const pigment = pig >= Math.max(2, cov * 0.3);
          const order = s.set < 1
            ? (((Math.imul((cx * 374761393 + cy * 668265263) ^ 0x5bf03635, 1274126177) >>> 16) & 1023) / 1023) * 0.62 +
              (cy / rows) * 0.36
            : 0;
          const on = s.set >= 1 || order < s.set;
          set = on ? 1 : 0;
          if (e >= 2 && (cov >= 3 || e === cov) && !(vessel && !solid && cov > 5)) {
            // Contour stroke along the tangent.
            const L = Math.hypot(ex, ey) || 1;
            const [nx, ny] = outward(cx, cy, near) ?? [ex / L, ey / L];
            const a = Math.abs(ny), yy = py / e;
            let mark: string;
            if (a > 0.9) mark = yy < 1 ? (ny > 0 ? '-' : "'") : yy > 2.05 ? '_' : '-';
            else if (a < 0.3) mark = open ? (a < 0.17 ? '|' : nx < 0 ? '(' : ')') : '|';
            else mark = nx * ny > 0 ? '\\' : '/';
            g = GLYPH_ID[mark];
            if (!dark && !open && !vessel && lum < 0.25 && on) g = tone(lum);
          } else if (cov >= 3 && on) {
            const full =
              pig === cov &&
              marked(cx * 2 - 2, cy * 4 + 1) && marked(cx * 2 + 3, cy * 4 + 1) &&
              marked(cx * 2, cy * 4 - 3) && marked(cx * 2, cy * 4 + 6);
            const line = !groove && pigment && !full ? stroke(cx, cy) : null;
            if (groove && pig >= 2) {
              g = tone(0.44 - 0.36 * Math.min(1, pig / cov) * (1 - 0.35 * lum));
            } else if (!groove && pigment && full) {
              g = tone(lum * 0.62 - 0.1);
            } else if (line) {
              g = GLYPH_ID[line];
            } else if (vessel) {
              g = tone(
                solid
                  ? Math.min(lum, 0.4) - 0.15
                  : Math.min(0.62, 0.06 + lum * 0.22 + Math.max(0, near - 6.7) * 0.52),
                true,
              );
            } else {
              g = tone(lift + lum * (1 - lift));
              c = MID;
            }
          }
          if (vessel) c = ARTERY;
        }
        out[o] = g;
        out[o + 1] = c;
        out[o + 2] = ground * 2 + set;
        out[o + 3] = 255;
      }
    }

    for (const [left, top, right, bottom] of s.blanks ?? []) {
      for (let y = Math.max(0, top); y < Math.min(rows, bottom); y++) {
        for (let x = Math.max(0, left); x < Math.min(cols, right); x++) {
          const o = (y * cols + x) * 4;
          out[o] = GLYPH_ID[' '];
          out[o + 2] &= ~1;
        }
      }
    }

    // Leader lines run from each keyword until they meet the drawing.
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows;
    for (const { col, row, dx, dy, reach, length } of s.leaders ?? []) {
      const distance = (from: number) => {
        let n = 0;
        while (on(from + dx * n, row + dy * n)) {
          if (out[((row + dy * n) * cols + from + dx * n) * 4] !== GLYPH_ID[' ']) return n;
          n++;
        }
        return 0;
      };
      let from = col;
      let n = distance(col);
      for (let i = 1; i <= reach && !n; i++) {
        for (const side of [col - i, col + i]) if (!n && (n = distance(side))) from = side;
      }
      for (let i = 0; i < Math.round(n * length); i++) {
        const o = ((row + dy * i) * cols + from + dx * i) * 4;
        out[o] = GLYPH_ID[dx ? '-' : '|'];
        out[o + 1] = MID;
      }
    }
    return out;
  }

  // ── Drawing a frame ──────────────────────────────────────────────────────
  let fb: WebGLFramebuffer | null = null;
  let targets: WebGLTexture[] = [];
  let targetKey = '';
  const target = (w: number, h: number) => {
    if (targetKey === `${w}x${h}`) return;
    targetKey = `${w}x${h}`;
    gl.deleteFramebuffer(fb);
    targets.forEach((t) => gl.deleteTexture(t));
    targets = [texture2d(w, h, null), texture2d(w, h, null)];
    for (const t of targets) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    }
    fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    targets.forEach((t, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0),
    );
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  };
  let grid: WebGLTexture | null = null;
  let gridKey = '';

  function frame(s: Frame) {
    const A = volumes[s.a];
    const B = volumes[s.b];
    if (!A || !B) return false;
    const W = s.cols * 2;
    const H = s.rows * 4;
    target(W, H);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, fb);
    gl!.viewport(0, 0, W, H);
    gl!.useProgram(march.p);
    const u = march.u;
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_3D, A.texture);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_3D, B.texture);
    gl!.uniform1i(u.A, 0);
    gl!.uniform1i(u.B, 1);
    gl!.uniform3fv(u.loA, A.l);
    gl!.uniform3fv(u.hiA, A.h);
    gl!.uniform3fv(u.loB, B.l);
    gl!.uniform3fv(u.hiB, B.h);
    gl!.uniform1f(u.t, s.mix);
    gl!.uniform2f(u.res, W, H);
    gl!.uniform2fv(u.half_, s.half);
    gl!.uniform3fv(u.cen, s.cen);
    // World to view, pitch after yaw, column-major.
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw);
    const cx = Math.cos(s.pitch), sx = Math.sin(s.pitch);
    gl!.uniformMatrix3fv(u.R, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (P0.length !== W * H * 4) {
      P0 = new Uint8Array(W * H * 4);
      P1 = new Uint8Array(W * H * 4);
    }
    gl!.readBuffer(gl!.COLOR_ATTACHMENT0);
    gl!.readPixels(0, 0, W, H, gl!.RGBA, gl!.UNSIGNED_BYTE, P0);
    gl!.readBuffer(gl!.COLOR_ATTACHMENT1);
    gl!.readPixels(0, 0, W, H, gl!.RGBA, gl!.UNSIGNED_BYTE, P1);

    const tc = typeCase(s.cw, s.ch, s.px);
    const cells = choose(s, tc);
    const w = s.cols * s.cw;
    const h = s.rows * s.ch;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, w, h);
    gl!.useProgram(set.p);
    const q = set.u;
    gl!.activeTexture(gl!.TEXTURE0);
    if (gridKey !== `${s.cols}x${s.rows}`) {
      gl!.deleteTexture(grid);
      grid = texture2d(s.cols, s.rows, cells);
      gridKey = `${s.cols}x${s.rows}`;
    } else {
      gl!.bindTexture(gl!.TEXTURE_2D, grid);
      gl!.texSubImage2D(gl!.TEXTURE_2D, 0, 0, 0, s.cols, s.rows, gl!.RGBA, gl!.UNSIGNED_BYTE, cells);
    }
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, tc.texture);
    gl!.uniform1i(q.G, 0);
    gl!.uniform1i(q.F, 1);
    gl!.uniform2f(q.cell, s.cw, s.ch);
    gl!.uniform1f(q.H, h);
    targets.forEach((t, i) => {
      gl!.activeTexture(gl!.TEXTURE2 + i);
      gl!.bindTexture(gl!.TEXTURE_2D, t);
    });
    gl!.uniform1i(q.L, 2);
    gl!.uniform1i(q.M, 3);
    gl!.uniform2f(q.grid, s.cols, s.rows);
    gl!.uniform1f(q.dye, s.dye);
    gl!.uniform3fv(
      q['pal[0]'],
      s.grounds.flatMap(({ tones: t }) =>
        [t.ink, t.mid, t.art, t.shade, t.body, t.lit, t.vein].flat(),
      ),
    );
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    return true;
  }

  // The last frame as text, red runs between \x01 and \x02. Used by
  // scripts/ascii/stills.mjs to write the stills shown without WebGL.
  const text = (cols: number) => {
    let t = '';
    for (let y = 0; y < out.length / 4 / cols; y++) {
      let line = '';
      let red = false;
      for (let x = 0; x < cols; x++) {
        const o = (y * cols + x) * 4;
        const artery = out[o + 1] === ARTERY && out[o] !== GLYPH_ID[' '];
        if (artery !== red) line += artery ? '\x01' : '\x02';
        red = artery;
        line += GLYPHS[out[o]];
      }
      t += (red ? line + '\x02' : line).replace(/ +$/, '') + '\n';
    }
    return t;
  };

  const has = (name: DrawingId) => name in volumes;
  return { cv, load, has, frame, text, grounds: GROUNDS };
}
