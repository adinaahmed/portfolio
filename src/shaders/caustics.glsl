// Shared pond helpers: value noise, a gentle surface wobble and an animated caustic web.
// Included (as text) by the water surface shader and the pond floor material.

float pondHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float pondNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(pondHash(i), pondHash(i + vec2(1.0, 0.0)), u.x),
    mix(pondHash(i + vec2(0.0, 1.0)), pondHash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

// Small horizontal offset (world units) used to fake refraction through moving water.
vec2 pondWobble(vec2 p, float t) {
  return vec2(
    sin(p.y * 0.9 + t * 0.8) + sin(p.x * 0.5 - t * 0.6),
    cos(p.x * 0.8 + t * 0.7) + cos(p.y * 0.6 + t * 0.5)
  ) * 0.06;
}

vec2 pondHash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

// Distance to the nearest cell border of a slowly moving Voronoi pattern.
float pondCellEdge(vec2 p, float t) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.5 + 0.5 * sin(t + 6.2831 * pondHash2(n + g));
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = 0.5 + 0.5 * sin(t + 6.2831 * pondHash2(n + g));
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.00001) md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
    }
  }
  return md;
}

// Caustic light net: small values = on a bright line. Domain warp makes the cells wavy.
float pondCausticEdge(vec2 uv, float t) {
  vec2 warp = vec2(pondNoise(uv * 1.3 + t * 0.15), pondNoise(uv * 1.3 - t * 0.15 + 7.0)) - 0.5;
  return pondCellEdge(uv + warp * 0.6, t);
}
