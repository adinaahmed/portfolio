// Water surface: a translucent turquoise tint over the pond floor, with cel-shaded
// glints (thin caustic web), long sweeping sun streaks and spreading ripple rings.
uniform float uTime;
uniform vec3 uShallow;
uniform vec3 uDeep;
uniform vec4 uRipples[RIPPLE_COUNT]; // x, z, start time, strength
uniform float uNight;  // 0 = day, 1 = night
uniform vec2 uMoon;    // where the moon is reflected on the water
uniform float uRain;   // 0 = dry, 1 = raining

// Raindrop rings: one drop per grid cell, each at a new random spot every cycle.
float rainRings(vec2 q, float t) {
  float acc = 0.0;
  vec2 cell = floor(q);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j));
      vec2 h = pondHash2(c);
      float period = 0.8 + h.x * 0.7;
      float cycle = t / period + h.y;
      float ph = fract(cycle);
      if (pondHash(c + floor(cycle) * 3.7) > uRain * 0.85) continue; // light rain: fewer drops
      vec2 centre = c + 0.2 + 0.6 * pondHash2(c + floor(cycle) * 7.31);
      float d = length(q - centre);
      float r = ph * 0.6;
      float ring = 1.0 - smoothstep(0.02, 0.06, abs(d - r));
      acc = max(acc, ring * (1.0 - ph) * (1.0 - ph));
    }
  }
  return acc;
}

varying vec2 vPos;

void main() {
  // Ripples: bright rings that spread out and fade, and push the surface pattern around.
  float ring = 0.0;
  vec2 warp = vec2(0.0);
  for (int i = 0; i < RIPPLE_COUNT; i++) {
    vec4 r = uRipples[i];
    float age = uTime - r.z;
    if (age < 0.0 || age > 2.6 || r.w <= 0.0) continue;
    vec2 d = vPos - r.xy;
    float dist = length(d);
    float radius = age * (0.9 + 0.6 * r.w);
    float fade = (1.0 - age / 2.6) * r.w;
    float width = 0.09 + age * 0.05;
    float outer = 1.0 - smoothstep(width * 0.5, width, abs(dist - radius));
    float inner = 1.0 - smoothstep(width * 0.4, width * 0.8, abs(dist - radius * 0.62));
    ring = max(ring, max(outer, inner * 0.6) * fade);
    warp += d / max(dist, 1e-3) * exp(-pow((dist - radius) * 3.0, 2.0)) * fade * 0.25;
  }

  vec2 p = vPos + pondWobble(vPos, uTime) * 2.0 + warp;

  // Depth tint: slow, large blobs of shallow and deep water.
  float depth = smoothstep(0.25, 0.8, pondNoise(p * 0.07 + vec2(uTime * 0.01, 0.0)));
  vec3 tint = mix(uShallow, uDeep, depth);
  float alpha = mix(0.08, 0.26, depth);
  vec3 nightTint = mix(vec3(0.07, 0.2, 0.33), vec3(0.02, 0.07, 0.14), depth);
  tint = mix(tint, nightTint, uNight);
  alpha = mix(alpha, alpha + 0.2, uNight);

  // Glints: a sparse, thin web of light on the surface itself.
  float e = pondCausticEdge(p * 0.22 + vec2(3.1, 7.2), uTime * 0.3);
  float glint = (1.0 - smoothstep(0.012, 0.022, e)) * smoothstep(0.45, 0.75, pondNoise(p * 0.15 + uTime * 0.03));

  // Long streaks of sunlight that sweep across the surface.
  float wv = pondNoise(p * 0.22 + uTime * 0.04) * 5.0;
  float s = sin(p.x * 0.32 + p.y * 0.55 + wv + uTime * 0.35);
  float streak = smoothstep(0.988, 0.996, s) * smoothstep(0.35, 0.7, pondNoise(p * 0.11 - uTime * 0.025));

  // Clouds hide the sun when it rains.
  streak *= 1.0 - uRain;
  tint = mix(tint, tint * vec3(0.8, 0.86, 0.9), uRain * 0.6);
  float drops = uRain > 0.01 ? rainRings(vPos * 1.15, uTime) * uRain : 0.0;

  // At night the sun streaks fade and the moon lays a broken, shimmering disc on the water.
  streak *= 1.0 - uNight;
  vec2 md = (p - uMoon) * vec2(1.0, 1.35);
  float moonDisc = 1.0 - smoothstep(0.9, 1.25, length(md));
  float shimmer = smoothstep(0.35, 0.65, pondNoise(vec2(p.x * 0.8, p.y * 3.2) + uTime * 0.25));
  float moonTrail = (1.0 - smoothstep(0.0, 1.6, abs(md.x))) * (1.0 - smoothstep(1.0, 5.5, abs(md.y))) * shimmer * 0.55;
  // Broken into glittering bands by the surface wobble, so it reads as a reflection, not a disc.
  float bands = smoothstep(0.3, 0.7, pondNoise(vec2(p.x * 1.6, p.y * 5.0) - uTime * 0.4));
  float moon = max(moonDisc * mix(0.25, 0.8, bands), moonTrail) * uNight * 0.85;

  float highlight = max(max(glint * mix(0.55, 0.35, uNight), streak * 0.6), max(ring * mix(0.95, 0.7, uNight), drops * 0.8));
  vec3 light = mix(vec3(1.0), vec3(0.78, 0.86, 1.0), uNight);
  vec3 col = mix(tint, light, highlight);
  alpha = mix(alpha, 0.9, highlight);
  col = mix(col, vec3(0.93, 0.96, 1.0), moon);
  alpha = mix(alpha, 0.8, moon);

  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
