// Koi helpers. Koi-local space: head at +x (about 0.75), tail fin tip at about -1.2,
// back facing +y, sides at +-z. Needs caustics.glsl (pondNoise) included first.

uniform float uTime;
uniform float uSwimPhase; // accumulated on the CPU so speed changes never jump
uniform float uSwimAmp;

// Sideways sine wave that travels head -> tail and grows towards the tail.
vec3 koiSwim(vec3 p) {
  float w = clamp((0.55 - p.x) / 1.75, 0.0, 1.0);
  p.z += sin(p.x * 3.4 + uSwimPhase) * uSwimAmp * w * w;
  // The head counter-sways a little, like a real fish.
  p.z -= sin(uSwimPhase) * uSwimAmp * 0.12 * clamp(p.x, 0.0, 1.0);
  return p;
}

// Fins flutter up and down, more at their outer edges.
vec3 koiFinFlutter(vec3 p) {
  p.y += sin(uTime * 7.0 + p.x * 5.0 + uSwimPhase * 0.5) * 0.06 * abs(p.z);
  return p;
}
