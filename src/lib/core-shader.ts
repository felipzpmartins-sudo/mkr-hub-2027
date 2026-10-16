// Shaders do núcleo iridescente (ver src/components/core.tsx).
// O fragment shader faz raymarching de um "cromo líquido": metaballs fundidas com
// torção leve e ondulação, mais um anel orbital com contas de luz. O brilho
// iridescente vem de uma aproximação de película fina (ciano, violeta, magenta e
// dourado) sobre o reflexo de um estúdio procedural. O fundo é transparente, com
// halo suave, para o canvas se sobrepor à página.
// uEnergy (0..1) aumenta a ondulação e o halo: é o "pulso" quando a pessoa interage.
export const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;
export const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uEnergy;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float gMat;

float blob(vec3 p) {
  float t = uTime * 0.55;
  p.xz *= rot(p.y * 0.85 + 0.45 * sin(t * 0.7));
  float d = length(p) - 0.56;
  vec3 c1 = vec3(0.5 * sin(t * 1.1), 0.34 * cos(t * 1.37), 0.28 * sin(t * 0.73));
  vec3 c2 = vec3(-0.47 * cos(t * 0.83), -0.37 * sin(t * 1.21), 0.3 * cos(t * 0.97));
  vec3 c3 = vec3(0.22 * sin(t * 1.63), 0.48 * sin(t * 0.61 + 1.3), -0.4 * cos(t * 1.19));
  d = smin(d, length(p - c1) - 0.33, 0.34);
  d = smin(d, length(p - c2) - 0.29, 0.34);
  d = smin(d, length(p - c3) - 0.25, 0.3);
  float amp = 0.02 + 0.035 * uEnergy;
  d += amp * sin(p.x * 7.0 + t * 1.7) * sin(p.y * 6.3 - t * 1.3) * sin(p.z * 7.7 + t);
  return d;
}

float ring(vec3 p) {
  vec3 q = p;
  q.yz *= rot(1.2);
  q.xy *= rot(0.42);
  float ang = atan(q.z, q.x);
  float bead = smoothstep(0.55, 0.95, sin(ang * 16.0 - uTime * 1.6));
  vec2 tq = vec2(length(q.xz) - 1.0, q.y);
  return length(tq) - (0.006 + 0.012 * bead);
}

float map(vec3 p) {
  p.xz *= rot(uTime * 0.16 + uMouse.x * 0.7);
  p.yz *= rot(uMouse.y * 0.45);
  float b = blob(p);
  float r = ring(p);
  gMat = b < r ? 0.0 : 1.0;
  return min(b, r);
}

vec3 calcNormal(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float e = 0.0012;
  return normalize(
    k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e) +
    k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
}

vec3 env(vec3 r) {
  vec3 col = mix(vec3(0.012, 0.008, 0.035), vec3(0.08, 0.035, 0.19), smoothstep(-0.7, 0.9, r.y));
  col += vec3(1.0, 0.96, 1.0) * pow(max(dot(r, normalize(vec3(-0.55, 0.65, 0.55))), 0.0), 28.0) * 3.2;
  col += vec3(1.0) * pow(max(dot(r, normalize(vec3(0.6, 0.55, 0.6))), 0.0), 60.0) * 2.0;
  col += vec3(0.6, 0.36, 1.0) * pow(max(dot(r, normalize(vec3(0.95, 0.15, 0.25))), 0.0), 5.0) * 1.4;
  col += vec3(1.0, 0.27, 0.8) * pow(max(dot(r, normalize(vec3(-0.85, -0.45, 0.25))), 0.0), 4.0) * 1.2;
  col += vec3(0.22, 0.85, 1.0) * pow(max(dot(r, normalize(vec3(0.2, -0.3, -1.0))), 0.0), 3.0) * 1.0;
  col += vec3(0.95, 0.92, 1.0) * smoothstep(0.04, 0.0, abs(r.y - 0.3 + 0.1 * r.x)) * 0.6;
  col += vec3(0.75, 0.65, 1.0) * smoothstep(0.035, 0.0, abs(r.x + 0.5 - 0.1 * r.y)) * smoothstep(-0.3, 0.7, r.y) * 0.4;
  return col;
}

vec3 film(float x) {
  x = fract(x);
  vec3 col = mix(vec3(0.3, 0.86, 1.0), vec3(0.56, 0.36, 1.0), smoothstep(0.0, 0.25, x));
  col = mix(col, vec3(1.0, 0.32, 0.86), smoothstep(0.25, 0.5, x));
  col = mix(col, vec3(1.0, 0.76, 0.46), smoothstep(0.5, 0.72, x));
  return mix(col, vec3(0.3, 0.86, 1.0), smoothstep(0.72, 1.0, x));
}

vec3 shade(vec3 p, vec3 rd, float mat) {
  vec3 n = calcNormal(p);
  if (mat > 0.5) {
    vec3 c = mix(vec3(0.3, 0.88, 1.0), vec3(1.0, 0.35, 0.9), smoothstep(-1.0, 1.0, p.x + p.y * 0.4));
    return c * 1.5 + vec3(0.25) * pow(max(dot(n, -rd), 0.0), 2.0);
  }
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  vec3 r = reflect(rd, n);
  float fres = pow(1.0 - ndv, 3.5);
  float thick = 0.6 * ndv + 0.2 * sin(dot(p, vec3(2.3, 3.1, 1.7)) + uTime * 0.6) + 0.15 * uEnergy;
  vec3 iri = film(thick);
  vec3 col = env(r) * mix(vec3(0.92, 0.88, 1.0), iri * 1.35, 0.62);
  col += iri * fres * 1.1;
  col += film(thick + 0.5) * pow(1.0 - ndv, 1.5) * 0.12;
  col += vec3(0.02, 0.01, 0.05);
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.0, 3.4);
  const float F = 1.45;
  vec3 rd = normalize(vec3(uv, -F));

  vec3 col = vec3(0.0);
  float alpha = 0.0;

  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.5625;
  float h = b * b - c;
  float md = 1e3;
  float mt = 0.0;
  float mat = 0.0;
  bool hit = false;
  if (h > 0.0) {
    float sh = sqrt(h);
    float t = max(-b - sh, 0.0);
    float tEnd = -b + sh;
    mt = t;
    for (int i = 0; i < 90; i++) {
      vec3 p = ro + rd * t;
      float d = map(p);
      if (d < md) { md = d; mt = t; mat = gMat; }
      if (d < 0.0012) { hit = true; break; }
      t += d * 0.72;
      if (t > tEnd) break;
    }
  } else {
    md = length(cross(rd, ro)) - 1.0;
  }

  float pix = mt / (uRes.y * F);
  float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, pix * 1.6, md);
  if (cover > 0.0) {
    vec3 p = ro + rd * mt;
    col = shade(p, rd, mat) * cover;
    alpha = cover;
  }
  float edge = smoothstep(0.5, 0.3, length(uv));
  float dc = length(cross(rd, ro));
  float g = exp(-max(dc - 0.6, 0.0) * 4.2) * 0.42 * edge * (1.0 + 0.6 * uEnergy);
  vec3 gc = mix(vec3(0.5, 0.3, 1.0), vec3(1.0, 0.3, 0.85), 0.35 + 0.35 * sin(uTime * 0.4));
  col += gc * g * (1.0 - alpha);
  alpha += g * (1.0 - alpha);

  col = 1.0 - exp(-col * 1.25);
  gl_FragColor = vec4(col, alpha);
}
`;
