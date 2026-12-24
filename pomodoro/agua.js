// Água dos cenários: cor pela fundura, espuma onde ela encontra a margem, malha de luz e riscos claros que
// passeiam. A fundura é medida no próprio chão do cenário, então a espuma acompanha a margem de verdade.
import * as THREE from 'three';

// ── Trama: uma textura só, que se repete. R = malha de luz (o desenho do sol no fundo), G = ruído macio.
let trama = null;
export function texturaTrama() {
  if (trama) return trama;
  const N = 256, C = 7, dados = new Uint8Array(N * N * 4), sorte = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
  const px = [], py = [];
  for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { px.push(0.15 + sorte(i, j, 1) * 0.7); py.push(0.15 + sorte(i, j, 2) * 0.7); }
  const macio = (x, y, n, s) => {
    const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => sorte(p % n, q % n, s);
    return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
  };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x / N * C, Y = y / N * C, ci = Math.floor(X), cj = Math.floor(Y);
    let d1 = 9, d2 = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const k = ((cj + j + C) % C) * C + (ci + i + C) % C, d = Math.hypot(ci + i + px[k] - X, cj + j + py[k] - Y);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    const q = (y * N + x) * 4;
    dados[q] = 255 * Math.max(0, 1 - (d2 - d1) * 3.2);
    dados[q + 1] = 255 * (macio(x / N, y / N, 6, 3) * 0.65 + macio(x / N, y / N, 13, 4) * 0.35);
    dados[q + 3] = 255;
  }
  trama = new THREE.DataTexture(dados, N, N);
  trama.wrapS = trama.wrapT = THREE.RepeatWrapping;
  trama.magFilter = THREE.LinearFilter;
  trama.minFilter = THREE.LinearMipmapLinearFilter;
  trama.generateMipmaps = true;
  trama.anisotropy = 4;
  trama.needsUpdate = true;
  trama.userData.compartilhada = true;
  return trama;
}

// ── Altura do chão desenhado (os triângulos, não a fórmula): como função e numa textura do pedaço [x0, z0, x1, z1].
// geo: PlaneGeometry(larg, prof, nx, nz) já deitada. dz: deslocamento da malha em z.
export function alturaDaMalha(geo, dz = 0) {
  const { width: L, height: P, widthSegments: nx, heightSegments: nz } = geo.parameters, pos = geo.attributes.position, y = (i, j) => pos.getY(j * (nx + 1) + i);
  return (x, z) => {
    const X = (x + L / 2) / L * nx, Z = (z - dz + P / 2) / P * nz, a = Math.min(nx - 1, Math.max(0, Math.floor(X))), b = Math.min(nz - 1, Math.max(0, Math.floor(Z))), u = X - a, v = Z - b;
    const esq = y(a, b + 1), dir = y(a + 1, b);   // as duas pontas da diagonal
    return u + v <= 1 ? y(a, b) * (1 - u - v) + dir * u + esq * v : y(a + 1, b + 1) * (u + v - 1) + esq * (1 - u) + dir * (1 - v);
  };
}
function fotografarChao(geo, [x0, z0, x1, z1], passo, dz = 0) {
  const alt = alturaDaMalha(geo, dz);
  const w = Math.round((x1 - x0) / passo), h = Math.round((z1 - z0) / passo), dados = new Uint16Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dados[j * w + i] = THREE.DataUtils.toHalfFloat(alt(x0 + (i + 0.5) * (x1 - x0) / w, z0 + (j + 0.5) * (z1 - z0) / h));
  const t = new THREE.DataTexture(dados, w, h, THREE.RedFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

// chao: { geo, area: [x0, z0, x1, z1], passo, dz } · raso, meio, fundo: cores · funda: onde a cor chega ao fundo (m)
// espuma: largura da espuma, em metros de fundura · borda: GLSL com a distância até o fim da malha de água (p = xz)
// mar: ondas e vaivém na praia. Devolve { material, animar(t) }.
export function criarAgua({ chao, raso, meio, fundo, funda = 0.45, espuma = 0.03, borda = '9.0', mar = false, malha = 0.22, ...o }) {
  const mapa = fotografarChao(chao.geo, chao.area, chao.passo || 0.25, chao.dz || 0), [x0, z0, x1, z1] = chao.area, tempo = { value: 0 };
  const m = new THREE.MeshStandardMaterial(Object.assign({ color: '#ffffff', roughness: 0.25, metalness: 0, transparent: true }, o));
  const uni = {
    uT: tempo, uTrama: { value: texturaTrama() }, uChao: { value: mapa }, uArea: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) },
    uRaso: { value: new THREE.Color(raso) }, uMeio: { value: new THREE.Color(meio) }, uFundo: { value: new THREE.Color(fundo) }, uMedidas: { value: new THREE.Vector3(funda, espuma, malha) }
  };
  m.addEventListener('dispose', () => mapa.dispose());
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; uniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vMundo = (modelMatrix * vec4(position, 1.0)).xyz;
      ${mar ? `float longe = smoothstep(-13.0, -26.0, vMundo.z);
      float sobe = sin(vMundo.x * 0.45 + uT * 1.1) * mix(0.006, 0.07, longe) + sin(vMundo.z * 0.7 + uT * 0.9) * mix(0.006, 0.06, longe)
        + (sin(uT * 0.62 + sin(vMundo.x * 0.11) * 1.6) * 0.045 - 0.01) * (1.0 - longe);
      transformed.y += sobe; vMundo.y += sobe;` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMundo; uniform float uT; uniform sampler2D uTrama; uniform sampler2D uChao; uniform vec4 uArea; uniform vec3 uRaso; uniform vec3 uMeio; uniform vec3 uFundo; uniform vec3 uMedidas;`)
      .replace('#include <color_fragment>', `
      vec2 p = vMundo.xz;
      float beira = ${borda};
      float fundura = min(vMundo.y - texture2D(uChao, (p - uArea.xy) / uArea.zw).r, beira);
      vec2 torce = vec2(sin(p.y * 1.7 + uT * 0.5), cos(p.x * 1.5 - uT * 0.4)) * 0.014;   // arredonda o desenho
      vec4 ta = texture2D(uTrama, p * 0.13 + torce + uT * vec2(0.011, 0.007)), tb = texture2D(uTrama, p.yx * 0.105 - torce + uT * vec2(-0.008, 0.010));
      float ruido = ta.g + tb.g - 1.0, k = clamp(fundura / uMedidas.x, 0.0, 1.0), e = uMedidas.y;
      vec3 agua = mix(uRaso, uMeio, smoothstep(0.0, 0.45, k + ruido * 0.12));
      agua = mix(agua, uFundo, smoothstep(0.4, 1.0, k + ruido * 0.12));
      // Malha de luz: duas camadas que se cruzam; onde as duas são claras, aparece o desenho.
      float perto = 1.0 - smoothstep(18.0, 55.0, length(vViewPosition));
      float luz = smoothstep(0.12, 0.8, max(ta.r * (0.35 + 0.65 * tb.g), min(ta.r, tb.r) * 1.2)) * (1.0 - smoothstep(0.25, 0.95, k) * 0.9);
      // Riscos claros compridos, como em desenho.
      float risco = texture2D(uTrama, vec2(p.x * 0.07 + uT * 0.006, p.y * 0.62 - uT * 0.004)).g;
      float traco = smoothstep(0.71, 0.80, risco + ruido * 0.08) * smoothstep(0.25, 0.6, k);
      agua += (vec3(1.0) - agua) * (luz * uMedidas.z + traco * 0.26 * perto) * perto;
      // Espuma: um fio na margem e uma ondinha que vem de fora e se desfaz.
      float r = ruido * e * 0.9, fina = max(fwidth(fundura), e * 0.18);
      float fio = 1.0 - smoothstep(e - fina, e + fina, fundura + r);
      float vai = fract(uT * ${mar ? '0.1' : '0.07'} + tb.g * 0.25), onde = mix(e * 6.5, e * 1.2, vai);
      float onda = (1.0 - smoothstep(e * 0.22, e * 0.22 + fina, abs(fundura + r * 1.6 - onde))) * sin(vai * 3.1416) * smoothstep(0.36, 0.5, ta.g);
      float branco = clamp(max(fio, onda * 0.75), 0.0, 1.0);
      diffuseColor.rgb = mix(agua, vec3(1.0, 0.995, 0.97), branco * 0.92);
      diffuseColor.a = opacity * smoothstep(0.0, max(fina * 0.5, 0.004), fundura) * mix(0.8, 0.97, max(smoothstep(0.0, 0.5, k), branco));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.9, branco);');
  };
  m.customProgramCacheKey = () => ['agua', borda, mar].join('|');
  return { material: m, animar(t) { tempo.value = t % 7200; } };
}

// Areia que a água acabou de lavar: mais escura e um pouco lustrosa, até a altura onde a onda chega.
export function molharAreia(m, nivel) {
  m.onBeforeCompile = s => {
    s.uniforms.uTrama = { value: texturaTrama() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMundo = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; uniform sampler2D uTrama;').replace('#include <color_fragment>', `#include <color_fragment>
      float altoAreia = vMundo.y - (${nivel.toFixed(3)}) + (texture2D(uTrama, vMundo.xz * 0.12).g - 0.5) * 0.05;
      float molhada = (1.0 - smoothstep(0.045, 0.085, altoAreia)) * smoothstep(-5.2, -6.4, vMundo.z);
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.80, 0.735, 0.66), molhada);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.5, molhada);');
  };
  m.customProgramCacheKey = () => 'areiaMolhada';
  return m;
}
