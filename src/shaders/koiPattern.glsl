// Cel-shaded koi patterns, chosen by uPattern: 0 kohaku, 1 showa, 2 asagi, 3 ogon, 4 tancho.
uniform float uPattern;
uniform float uSeed;
uniform vec3 uWhite;
uniform vec3 uRed;
uniform vec3 uBlack;
uniform vec3 uGold;
uniform vec3 uBlue;
uniform vec3 uOrange;

vec3 koiPattern(vec3 p) {
  vec2 q = vec2(p.x * 2.4, p.z * 3.2 + p.y * 1.6) + uSeed * 13.7;
  float n = pondNoise(q) * 0.65 + pondNoise(q * 2.3 + 4.1) * 0.35;
  float back = smoothstep(-0.06, 0.02, p.y); // 1 on the back, 0 on the belly
  float headCap = smoothstep(0.45, 0.6, p.x);

  if (uPattern < 0.5) {
    // Kohaku: red patches on a white body; head often red.
    float red = smoothstep(0.47, 0.5, n + headCap * 0.15) * back;
    return mix(uWhite, uRed, red);
  }
  if (uPattern < 1.5) {
    // Showa: white body, red patches, bold black markings.
    float red = smoothstep(0.5, 0.53, n + headCap * 0.1) * back;
    float m = pondNoise(q * 1.6 + 27.0) * 0.7 + pondNoise(q * 3.1 + 9.0) * 0.3;
    float black = smoothstep(0.56, 0.59, m) * (0.4 + 0.6 * back);
    vec3 c = mix(uWhite, uRed, red);
    return mix(c, uBlack, black);
  }
  if (uPattern < 2.5) {
    // Asagi: blue-grey back with a net of scales, orange belly and cheeks.
    vec2 s = vec2(p.x * 11.0, p.z * 11.0 + p.x * 5.5);
    vec2 f = abs(fract(s) - 0.5);
    float net = smoothstep(0.38, 0.46, max(f.x, f.y));
    vec3 blue = mix(uBlue, uBlue * 0.72, net);
    float orange = 1.0 - smoothstep(-0.08, -0.02, p.y);
    orange = max(orange, headCap * smoothstep(0.1, 0.16, abs(p.z)));
    return mix(blue, uOrange, orange);
  }
  if (uPattern > 3.5) {
    // Tancho: pure white body with one round red spot on top of the head.
    float d = length(vec2((p.x - 0.5) * 0.9, p.z));
    float spot = (1.0 - smoothstep(0.1, 0.115, d)) * back;
    return mix(uWhite, uRed, spot);
  }
  // Ogon: metallic gold with a bright dorsal sheen.
  float sheen = smoothstep(0.08, 0.16, p.y) * (1.0 - smoothstep(0.03, 0.09, abs(p.z)));
  vec3 gold = mix(uGold * 0.86, uGold, back);
  return mix(gold, vec3(1.0, 0.93, 0.7), sheen * 0.7);
}
