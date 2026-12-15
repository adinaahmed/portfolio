import * as THREE from "three";
import type { KoiPattern } from "../../data/portfolio";
import causticsGlsl from "../../shaders/caustics.glsl?raw";
import koiGlsl from "../../shaders/koi.glsl?raw";
import koiPatternGlsl from "../../shaders/koiPattern.glsl?raw";
import { toonGradient } from "../toon";

export const PATTERN_INDEX: Record<KoiPattern, number> = { kohaku: 0, showa: 1, asagi: 2, ogon: 3, tancho: 4 };

const FIN_COLORS: Record<KoiPattern, string> = {
  kohaku: "#F7F3EC",
  showa: "#F2EEE6",
  asagi: "#F4B98A",
  ogon: "#F7D27A",
  tancho: "#F7F3EC",
};

/** Per-koi uniforms, shared by the body, fins and shadow materials of one koi. */
export interface KoiUniforms {
  uTime: { value: number };
  uSwimPhase: { value: number };
  uSwimAmp: { value: number };
}

export function createKoiUniforms(): KoiUniforms {
  return { uTime: { value: 0 }, uSwimPhase: { value: Math.random() * 6 }, uSwimAmp: { value: 0.1 } };
}

/** Shared by every koi: 0 by day, rising to 1 at night so the koi glow softly in the dark. */
export const koiNight = { value: 0 };

const NIGHT_GLOW = `#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * uKoiNight * 0.42;`;

const HEADER = `#include <common>\n${causticsGlsl}\n${koiGlsl}`;

function swimVertex(shader: THREE.WebGLProgramParametersWithUniforms, flutter: boolean) {
  shader.vertexShader = shader.vertexShader.replace("#include <common>", `${HEADER}\nvarying vec3 vKoi;`).replace(
    "#include <begin_vertex>",
    `#include <begin_vertex>
    vKoi = transformed;
    transformed = koiSwim(transformed);
    ${flutter ? "transformed = koiFinFlutter(transformed);" : ""}`,
  );
}

/** Cel-shaded koi body with a procedural pattern. */
export function createBodyMaterial(pattern: KoiPattern, seed: number, uniforms: KoiUniforms) {
  const m = new THREE.MeshToonMaterial({ gradientMap: toonGradient() });
  if (pattern === "ogon") {
    m.emissive = new THREE.Color("#F2B33D");
    m.emissiveIntensity = 0.35;
  }
  const colors = {
    uPattern: { value: PATTERN_INDEX[pattern] },
    uSeed: { value: seed },
    uWhite: { value: new THREE.Color("#F7F3EC") },
    uRed: { value: new THREE.Color("#E8452C") },
    uBlack: { value: new THREE.Color("#1E1E1E") },
    uGold: { value: new THREE.Color("#F2B33D") },
    uBlue: { value: new THREE.Color("#6E97B8") },
    uOrange: { value: new THREE.Color("#F0843C") },
  };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, colors, { uKoiNight: koiNight });
    swimVertex(shader, false);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${causticsGlsl}\n${koiPatternGlsl}\nvarying vec3 vKoi;\nuniform float uKoiNight;`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = koiPattern(vKoi);")
      .replace("#include <emissivemap_fragment>", NIGHT_GLOW);
  };
  return m;
}

/** Soft, slightly see-through fins that follow the body wave and flutter. */
export function createFinMaterial(pattern: KoiPattern, uniforms: KoiUniforms) {
  const m = new THREE.MeshToonMaterial({
    color: FIN_COLORS[pattern],
    gradientMap: toonGradient(),
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  if (pattern === "ogon") {
    m.emissive = new THREE.Color("#F2B33D");
    m.emissiveIntensity = 0.25;
  }
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uKoiNight: koiNight });
    swimVertex(shader, true);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uKoiNight;")
      .replace("#include <emissivemap_fragment>", NIGHT_GLOW);
  };
  return m;
}

/** Shadow-pass material: bends exactly like the visible koi so its shadow swims too. */
export function createDepthMaterial(uniforms: KoiUniforms, flutter: boolean) {
  const m = new THREE.MeshDepthMaterial();
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    swimVertex(shader, flutter);
  };
  // Both variants share the same callback source, so tell three they are different programs.
  m.customProgramCacheKey = () => (flutter ? "koi-depth-fins" : "koi-depth-body");
  return m;
}
