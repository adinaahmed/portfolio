varying vec2 vPos;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vPos = worldPos.xz;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
