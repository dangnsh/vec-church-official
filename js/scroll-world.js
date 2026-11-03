/* ============================================================
   scroll-world.js — Igloo.inc Specimen 3D Cross Scroll Journey
   for Hội Thánh Tin Lành Việt Nam tại Singapore (vec.church)

   3-Act Real-Time WebGL Scroll Choreography (p = 0.00 → 1.00):
   1. p = 0.00..0.34  Sculpted 3D Meteorite Cross (Igloo.inc Stone #2:
                      3D Voronoi facets, glowing amber-gold fissures,
                      cool sapphire Fresnel rim, 8 orbiting shards)
   2. p = 0.30..0.70  Counter-drift across negative space + luminous
                      mineral wave transfiguring into Refractive
                      Jerusalem Alabaster & Smoky-Quartz Crystal
                      (Igloo.inc Stone #3: 3-channel RGB dispersion)
   3. p = 0.68..1.00  Crystal dissolves into the 4,600-point warm gold
                      Cross of Light on VEC Deep Blue (#0F2D5C) beside
                      the Sunday worship invitation
   ============================================================ */
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

(function () {
  "use strict";
  if (location.protocol === "file:") return;

  const canvas = document.getElementById("scene");
  const hero = document.getElementById("hero");
  const stage = document.getElementById("scrollStage");
  if (!canvas || !hero || !stage) return;

  const params = new URLSearchParams(location.search);
  const PIN_P = params.get("p") !== null ? THREE.MathUtils.clamp(Number(params.get("p")), 0, 1) : null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches && PIN_P === null;
  const isMobile = window.matchMedia("(max-width: 800px)").matches;

  function hasWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  }
  if (!hasWebGL()) {
    document.body.classList.remove("in-scroll-world");
    return;
  }

  /* ---------------- Deterministic 3D Noise & Geometry Sculpting ---------------- */
  const perm = new Uint8Array(512);
  {
    const arr = [...Array(256).keys()];
    let seed = 19;
    for (let i = 255; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    for (let i = 0; i < 512; i++) perm[i] = arr[i & 255];
  }
  const GRAD3 = [
    [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
    [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
    [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
  ];
  function snoise3(x, y, z) {
    const F3 = 1 / 3, G3 = 1 / 6;
    const s = (x + y + z) * F3;
    const i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
    const t = (i + j + k) * G3;
    const x0 = x - (i - t), y0 = y - (j - t), z0 = z - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
      else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; }
      else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else {
      if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; }
      else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; }
      else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    }
    const corners = [
      [x0, y0, z0, 0, 0, 0],
      [x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, i1, j1, k1],
      [x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, i2, j2, k2],
      [x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, 1, 1, 1],
    ];
    let n = 0;
    for (const [px, py, pz, a, b, d] of corners) {
      let tt = 0.6 - px * px - py * py - pz * pz;
      if (tt > 0) {
        const gi = perm[(i & 255) + a + perm[(j & 255) + b + perm[(k & 255) + d]]] % 12;
        const g = GRAD3[gi];
        tt *= tt;
        n += tt * tt * (g[0] * px + g[1] * py + g[2] * pz);
      }
    }
    return 32 * n;
  }
  function fbm3(x, y, z, oct = 4) {
    let amp = 0.5, freq = 1, sum = 0, norm = 0;
    for (let i = 0; i < oct; i++) {
      sum += amp * snoise3(x * freq, y * freq, z * freq);
      norm += amp;
      amp *= 0.5;
      freq *= 2.05;
    }
    return sum / norm;
  }

  // Subdivide long edges on non-indexed BufferGeometry so rock/crystal faceting is crisp and uniform
  function subdivideLongEdges(geo, maxLen = 0.14, passes = 3) {
    let cur = geo.index ? geo.toNonIndexed() : geo;
    for (let pass = 0; pass < passes; pass++) {
      const pos = cur.attributes.position.array;
      const out = [];
      const maxSq = maxLen * maxLen;
      let splits = 0;
      for (let i = 0; i < pos.length; i += 9) {
        const ax = pos[i], ay = pos[i + 1], az = pos[i + 2];
        const bx = pos[i + 3], by = pos[i + 4], bz = pos[i + 5];
        const cx = pos[i + 6], cy = pos[i + 7], cz = pos[i + 8];
        const dab = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2;
        const dbc = (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2;
        const dca = (cx - ax) ** 2 + (cy - ay) ** 2 + (cz - az) ** 2;
        if (dab <= maxSq && dbc <= maxSq && dca <= maxSq) {
          out.push(ax, ay, az, bx, by, bz, cx, cy, cz);
          continue;
        }
        splits++;
        if (dab >= dbc && dab >= dca) {
          const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, mz = (az + bz) * 0.5;
          out.push(ax, ay, az, mx, my, mz, cx, cy, cz, mx, my, mz, bx, by, bz, cx, cy, cz);
        } else if (dbc >= dab && dbc >= dca) {
          const mx = (bx + cx) * 0.5, my = (by + cy) * 0.5, mz = (bz + cz) * 0.5;
          out.push(ax, ay, az, bx, by, bz, mx, my, mz, ax, ay, az, mx, my, mz, cx, cy, cz);
        } else {
          const mx = (cx + ax) * 0.5, my = (cy + ay) * 0.5, mz = (cz + az) * 0.5;
          out.push(ax, ay, az, bx, by, bz, mx, my, mz, mx, my, mz, bx, by, bz, cx, cy, cz);
        }
      }
      const next = new THREE.BufferGeometry();
      next.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
      cur.dispose();
      cur = next;
      if (!splits) break;
    }
    return cur;
  }

  function weldGeometry(geo, eps = 1e-4) {
    const inv = 1 / eps;
    const pos = geo.attributes.position;
    const map = new Map();
    const out = [];
    const idx = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const key = `${Math.round(x * inv)}_${Math.round(y * inv)}_${Math.round(z * inv)}`;
      let vi = map.get(key);
      if (vi === undefined) {
        vi = out.length / 3;
        map.set(key, vi);
        out.push(x, y, z);
      }
      idx.push(vi);
    }
    const welded = new THREE.BufferGeometry();
    welded.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
    welded.setIndex(idx);
    welded.computeVertexNormals();
    geo.dispose();
    return welded;
  }

  // Build unified single-contour Latin Cross (zero internal intersecting faces!)
  function buildSculptedCrossGeometry() {
    const hw = 0.215, aw = 1.02, yTop = 1.56, yBot = -1.68, armBot = 0.42, armTop = 0.85;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, yBot);
    shape.lineTo(hw, yBot);
    shape.lineTo(hw, armBot);
    shape.lineTo(aw, armBot);
    shape.lineTo(aw, armTop);
    shape.lineTo(hw, armTop);
    shape.lineTo(hw, yTop);
    shape.lineTo(-hw, yTop);
    shape.lineTo(-hw, armTop);
    shape.lineTo(-aw, armTop);
    shape.lineTo(-aw, armBot);
    shape.lineTo(-hw, armBot);
    shape.closePath();

    const depth = 0.30;
    let geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      steps: 3,
      bevelEnabled: true,
      bevelThickness: 0.085,
      bevelSize: 0.072,
      bevelSegments: 3,
      curveSegments: 1,
    });
    geo.translate(0, 0, -depth * 0.5);
    geo = subdivideLongEdges(geo, 0.125, 4);
    geo = weldGeometry(geo, 1e-4);

    // Deterministic Voronoi + Ridged Mineral Faceting (Igloo.inc sculpted specimen feel)
    const seeds = [];
    let rs = 137;
    const rnd = () => { rs = (rs * 48271) % 2147483647; return (rs - 1) / 2147483646; };
    for (let i = 0; i < 46; i++) {
      seeds.push(new THREE.Vector3((rnd() - 0.5) * 2.5, (rnd() - 0.5) * 3.6, (rnd() - 0.5) * 0.9));
    }

    const pos = geo.attributes.position;
    const nrm = geo.attributes.normal;
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(nrm, i).normalize();

      let d1 = 1e9, d2 = 1e9;
      for (let s = 0; s < seeds.length; s++) {
        const d = v.distanceTo(seeds[s]);
        if (d < d1) { d2 = d1; d1 = d; }
        else if (d < d2) { d2 = d; }
      }
      const ridge = THREE.MathUtils.clamp((d2 - d1) * 2.4, 0, 1);
      const rawN = fbm3(v.x * 2.3 + 4.1, v.y * 2.3 - 1.7, v.z * 2.6 + 2.9, 4);
      const stepped = Math.round(rawN * 5.5) / 5.5;
      const chip = Math.max(0, snoise3(v.x * 5.2, v.y * 5.2, v.z * 5.2) - 0.42) * 0.042;
      const disp = stepped * 0.036 + (ridge - 0.45) * 0.022 - chip;
      v.addScaledVector(n, disp);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    pos.needsUpdate = true;

    const smoothGeo = geo;
    smoothGeo.computeVertexNormals();
    const flatGeo = smoothGeo.toNonIndexed();
    const smoothN = flatGeo.attributes.normal.clone();
    flatGeo.computeVertexNormals();
    const flatN = flatGeo.attributes.normal;
    for (let i = 0; i < flatN.count; i++) {
      n.fromBufferAttribute(flatN, i).multiplyScalar(0.58);
      v.fromBufferAttribute(smoothN, i).multiplyScalar(0.42);
      n.add(v).normalize();
      flatN.setXYZ(i, n.x, n.y, n.z);
    }
    flatN.needsUpdate = true;
    smoothGeo.dispose();
    return flatGeo;
  }

  /* ---------------- Renderer, Scene, Camera, Post-Processing ---------------- */
  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
    stencil: false,
  });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const COLOR_VOID = new THREE.Color(0x060a13);
  const COLOR_DEEP_BLUE = new THREE.Color(0x0f2d5c);
  scene.background = COLOR_VOID.clone();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.15, 9.2);

  const rtType = renderer.capabilities.isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(1, 1, { type: rtType })
  );
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(1, 1),
    isMobile ? 0.34 : 0.44,
    0.52,
    0.80
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Igloo.inc Optical Final Pass: Velocity-Modulated Radial Chromatic Aberration + Vignette + Fine Film Grain
  const opticalPass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uChroma: { value: 0.0016 },
      uVignette: { value: 0.42 },
      uGrain: { value: isMobile ? 0.024 : 0.032 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uTime, uChroma, uVignette, uGrain;
      varying vec2 vUv;
      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      void main() {
        vec2 centered = vUv - 0.5;
        float dist = length(centered);
        vec2 dir = dist > 1e-4 ? centered / dist : vec2(0.0);
        float ca = uChroma * smoothstep(0.08, 0.72, dist) * dist;

        float r = texture2D(tDiffuse, clamp(vUv + dir * ca, 0.001, 0.999)).r;
        vec4 base = texture2D(tDiffuse, vUv);
        float b = texture2D(tDiffuse, clamp(vUv - dir * ca, 0.001, 0.999)).b;
        vec3 col = vec3(r, base.g, b);

        // Soft editorial vignette
        float vig = smoothstep(0.95, 0.25, dist);
        col *= mix(1.0 - uVignette, 1.0, vig);

        // Fine film grain
        float grain = hash12(vUv * vec2(1380.0, 820.0) + fract(uTime * 7.13) * 97.0) - 0.5;
        col += grain * uGrain;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  composer.addPass(opticalPass);

  /* ---------------- Shared Soft Glow Sprite ---------------- */
  const glowSprite = (() => {
    const s = 64, c = document.createElement("canvas");
    c.width = c.height = s;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.28, "rgba(255,248,230,0.72)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  /* ---------------- Sculpted Meteorite → Crystalline Quartz 3D Cross ---------------- */
  const texLoader = new THREE.TextureLoader();
  const fallbackPixel = new THREE.DataTexture(new Uint8Array([8, 12, 22, 255]), 1, 1);
  fallbackPixel.needsUpdate = true;

  const assetPromises = [];
  const loadRepeatedTex = (path, srgb) => {
    let resolveTex;
    assetPromises.push(new Promise((res) => { resolveTex = res; }));
    const t = texLoader.load(
      path,
      () => resolveTex(t),
      undefined,
      () => resolveTex(t)
    );
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const assetUrl = (file) => new URL(`../assets/3d/${file}`, import.meta.url).href;
  const metAlbedo = loadRepeatedTex(assetUrl("meteorite-albedo.webp"), true);
  const metNormal = loadRepeatedTex(assetUrl("meteorite-normal.webp"), false);
  const metVeins = loadRepeatedTex(assetUrl("meteorite-veins.webp"), true);
  const cryAlbedo = loadRepeatedTex(assetUrl("crystal-albedo.webp"), true);
  const cryNormal = loadRepeatedTex(assetUrl("crystal-normal.webp"), false);
  const cryRough = loadRepeatedTex(assetUrl("crystal-rough.webp"), false);

  const hdrPromise = new RGBELoader()
    .loadAsync(assetUrl("dawn.hdr"))
    .then((hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = hdr;
      scene.environmentIntensity = 1.15;
      crossUniforms.uEnvMap.value = hdr;
      crossUniforms.uHasEnv.value = 1.0;
    })
    .catch(() => {});
  assetPromises.push(hdrPromise);

  Promise.all(assetPromises).then(() => {
    window.__VEC_PIN_READY = true;
  });

  const crossUniforms = {
    uTime: { value: 0 },
    uTransfigure: { value: 0 }, // 0 = Meteorite (#2), 1 = Refractive Crystal (#3)
    uDissolve: { value: 0 },    // 0 = solid specimen, 1 = dissolved into 4,600 light particles
    uMetAlbedo: { value: metAlbedo },
    uMetNormal: { value: metNormal },
    uMetVeins: { value: metVeins },
    uCryAlbedo: { value: cryAlbedo },
    uCryNormal: { value: cryNormal },
    uCryRough: { value: cryRough },
    uEnvMap: { value: fallbackPixel },
    uHasEnv: { value: 0 },
  };

  const crossMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.18,
    envMapIntensity: 1.25,
    transparent: true,
  });

  crossMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, crossUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
         varying vec3 vLocalPos;
         varying vec3 vObjNormal;
         varying vec3 vWorldPos;
         varying vec3 vWorldNrm;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
         vLocalPos = position;
         vObjNormal = normalize(normal);
         vec4 wp = modelMatrix * vec4(position, 1.0);
         vWorldPos = wp.xyz;
         vWorldNrm = normalize(mat3(modelMatrix) * normal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
         uniform float uTime, uTransfigure, uDissolve, uHasEnv;
         uniform sampler2D uMetAlbedo, uMetNormal, uMetVeins;
         uniform sampler2D uCryAlbedo, uCryNormal, uCryRough, uEnvMap;
         varying vec3 vLocalPos;
         varying vec3 vObjNormal;
         varying vec3 vWorldPos;
         varying vec3 vWorldNrm;

         // Triplanar texture projection (zero UV seam or stretching on bevelled rock facets)
         vec3 triSample(sampler2D tex, vec3 p, vec3 n, float scale) {
           vec3 w = pow(abs(n), vec3(4.0));
           w /= max(w.x + w.y + w.z, 1e-4);
           vec3 sx = texture2D(tex, p.yz * scale).rgb;
           vec3 sy = texture2D(tex, p.xz * scale).rgb;
           vec3 sz = texture2D(tex, p.xy * scale).rgb;
           return sx * w.x + sy * w.y + sz * w.z;
         }

         vec2 dirToEquirect(vec3 d) {
           vec3 nd = normalize(d);
           float u = atan(nd.z, nd.x) * 0.15915494 + 0.5;
           float v = asin(clamp(nd.y, -1.0, 1.0)) * 0.31830988 + 0.5;
           return vec2(u, v);
         }

         float hash31(vec3 p) {
           p = fract(p * 0.1031);
           p += dot(p, p.yzx + 33.33);
           return fract((p.x + p.y) * p.z);
         }
         float noise3D(vec3 p) {
           vec3 i = floor(p), f = fract(p);
           f = f * f * (3.0 - 2.0 * f);
           return mix(
             mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
                 mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
                 mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
             f.z
           );
         }`
      )
      .replace(
        "#include <map_fragment>",
        `
         // Act-3 particle erosion mask
         float nErode = noise3D(vLocalPos * 4.2 + vec3(0.0, uTime * 0.08, 0.0)) * 0.65
                      + noise3D(vLocalPos * 11.0) * 0.35;
         float dissolveSweep = (vLocalPos.y + 1.85) / 3.6 * 0.45 + nErode * 0.55;
         float dissolveCut = uDissolve * 1.28;
         if (uDissolve > 0.001 && dissolveSweep < dissolveCut) discard;
         float dissolveEdge = uDissolve > 0.001
           ? 1.0 - smoothstep(dissolveCut, dissolveCut + 0.13, dissolveSweep)
           : 0.0;

         // Transfiguration wave sweeping upward from Meteorite (#2) -> Crystalline Quartz (#3)
         float wavePos = mix(-2.25, 2.25, uTransfigure);
         float waveNoise = (noise3D(vLocalPos * 3.4) - 0.5) * 0.65;
         float crystalMask = smoothstep(vLocalPos.y + waveNoise - 0.28, vLocalPos.y + waveNoise + 0.28, wavePos);
         float frontier = 4.0 * crystalMask * (1.0 - crystalMask);

         vec3 metCol = triSample(uMetAlbedo, vLocalPos, vObjNormal, 0.58) * vec3(0.60, 0.62, 0.70);
         // Smoky-quartz & Jerusalem alabaster interior with deep mineral contrast so facets stay razor-sharp
         vec3 cryTex = triSample(uCryAlbedo, vLocalPos, vObjNormal, 0.55);
         vec3 cryCol = pow(cryTex, vec3(1.45)) * vec3(0.42, 0.43, 0.47);

         diffuseColor.rgb = mix(metCol, cryCol, crystalMask);
         diffuseColor.a = 1.0;
        `
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `
         float roughnessFactor = roughness;
         float cryR = triSample(uCryRough, vLocalPos, vObjNormal, 0.55).r;
         roughnessFactor = mix(0.62, clamp(0.12 + cryR * 0.28, 0.10, 0.38), crystalMask);
        `
      )
      .replace(
        "#include <metalnessmap_fragment>",
        `
         float metalnessFactor = mix(0.30, 0.08, crystalMask);
        `
      )
      .replace(
        "#include <normal_fragment_maps>",
        `
         vec3 nMet = triSample(uMetNormal, vLocalPos, vObjNormal, 0.62) * 2.0 - 1.0;
         vec3 nCry = triSample(uCryNormal, vLocalPos, vObjNormal, 0.62) * 2.0 - 1.0;
         vec3 detailN = mix(nMet * 0.85, nCry * 0.95, crystalMask);
         normal = normalize(normal + mat3(viewMatrix) * detailN * 0.62);
        `
      )
      .replace(
        "#include <emissivemap_fragment>",
        `
         vec3 viewDirW = normalize(cameraPosition - vWorldPos);
         vec3 worldN = normalize(vWorldNrm + mix(nMet, nCry * 1.15, crystalMask) * 0.42);
         float ndv = clamp(abs(dot(worldN, viewDirW)), 0.0, 1.0);
         float fresnel = pow(1.0 - ndv, 3.2);
         float grazeRim = pow(1.0 - ndv, 4.4);

         // 1) Meteorite (#2): Glowing warm amber-gold hairline mineral fissures + cool sapphire Fresnel rim
         vec3 veinTex = triSample(uMetVeins, vLocalPos, vObjNormal, 0.58);
         float veinPulse = 0.82 + 0.18 * sin(uTime * 1.8 + vLocalPos.y * 2.4);
         vec3 metGlow = veinTex * vec3(2.25, 1.32, 0.40) * veinPulse
                      + vec3(0.28, 0.54, 1.12) * fresnel * 0.92;

         // 2) Crystalline Alabaster/Quartz (#3): Internal smoky refraction + sharp prismatic edge caustics
         vec3 refrCol = vec3(0.22, 0.30, 0.44);
         if (uHasEnv > 0.5) {
           vec3 rR = refract(-viewDirW, worldN, 1.0 / 1.44);
           vec3 rG = refract(-viewDirW, worldN, 1.0 / 1.50);
           vec3 rB = refract(-viewDirW, worldN, 1.0 / 1.57);
           refrCol.r = texture2D(uEnvMap, dirToEquirect(rR)).r;
           refrCol.g = texture2D(uEnvMap, dirToEquirect(rG)).g;
           refrCol.b = texture2D(uEnvMap, dirToEquirect(rB)).b;
           refrCol = refrCol / (1.0 + refrCol * 1.15);
         }
         // Prismatic rainbow dispersion focused on chipped crystal bevels & ridges (Igloo.inc Specimen #3)
         vec3 prism = 0.5 + 0.5 * cos(6.28318 * (ndv * 1.65 + vLocalPos.y * 0.28 + vLocalPos.x * 0.35 + vec3(0.0, 0.33, 0.67)));
         float cleavage = smoothstep(0.52, 0.88, cryTex.r);
         vec3 cryGlow = refrCol * 0.34
                      + vec3(0.24, 0.20, 0.14) * cleavage * 0.32
                      + mix(vec3(0.88, 0.93, 1.0), prism, 0.58) * grazeRim * 1.35
                      + vec3(0.55, 0.72, 0.98) * fresnel * 0.36;

         totalEmissiveRadiance += mix(metGlow, cryGlow, crystalMask);

         // Luminous golden wave frontier & particle-erosion spark rim
         totalEmissiveRadiance += vec3(1.85, 1.42, 0.72) * frontier * 0.72;
         totalEmissiveRadiance += vec3(2.1, 1.72, 0.95) * dissolveEdge * 1.15;
        `
      );
  };

  const crossGroup = new THREE.Group();
  scene.add(crossGroup);

  const sculptedCrossGeo = buildSculptedCrossGeometry();
  const sculptedCrossMesh = new THREE.Mesh(sculptedCrossGeo, crossMat);
  crossGroup.add(sculptedCrossMesh);

  // 8 Zero-Gravity Orbiting Mineral/Crystal Shards (Igloo.inc Specimen #2/#3 satellites)
  const shardGroup = new THREE.Group();
  crossGroup.add(shardGroup);
  for (let i = 0; i < 8; i++) {
    const sg = new THREE.IcosahedronGeometry(0.055 + (i % 3) * 0.024, 1);
    const sp = sg.attributes.position;
    const sv = new THREE.Vector3();
    for (let k = 0; k < sp.count; k++) {
      sv.fromBufferAttribute(sp, k);
      const flat = Math.round(snoise3(sv.x * 9 + i, sv.y * 9, sv.z * 9) * 3) / 3;
      sv.multiplyScalar(1 + flat * 0.22);
      sv.x *= 0.75 + ((i * 37) % 10) * 0.05;
      sv.y *= 1.15;
      sp.setXYZ(k, sv.x, sv.y, sv.z);
    }
    const flatShard = sg.toNonIndexed();
    flatShard.computeVertexNormals();
    sg.dispose();
    const sm = new THREE.Mesh(flatShard, crossMat);
    sm.userData = {
      radius: 1.55 + (i % 4) * 0.34,
      angle: (i / 8) * Math.PI * 2 + 0.3,
      yBase: ((i % 5) - 2) * 0.58,
      speed: 0.14 + (i % 3) * 0.06,
      spinX: 0.32 + i * 0.05,
      spinY: 0.25 + (i % 4) * 0.08,
    };
    shardGroup.add(sm);
  }

  /* ---------------- Lighting for Sculpted 3D Cross ---------------- */
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.6);
  keyLight.position.set(-4.5, 5.2, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9ec2ff, 2.9);
  rimLight.position.set(5.5, 3.0, -5.5);
  scene.add(rimLight);

  const warmUnderLight = new THREE.PointLight(0xffb85c, 4.5, 14, 1.8);
  warmUnderLight.position.set(0.5, -2.6, 2.5);
  scene.add(warmUnderLight);

  /* ---------------- Act 3: 4,600-Point Golden Cross of Light (VEC.CHURCH Signature) ---------------- */
  const particleGroup = new THREE.Group();
  scene.add(particleGroup);

  const PARTICLE_COUNT = isMobile ? 3000 : 4600;
  const PH = 3.35, PW = 2.15, PT = 0.38, PD = 0.34, PARM_Y = 0.65;
  const pHome = new Float32Array(PARTICLE_COUNT * 3);
  const pScatter = new Float32Array(PARTICLE_COUNT * 3);
  const pSize = new Float32Array(PARTICLE_COUNT);
  const pPhase = new Float32Array(PARTICLE_COUNT);

  let ps = 91;
  const prnd = () => { ps = (ps * 16807) % 2147483647; return (ps - 1) / 2147483646; };
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const vertical = prnd() < (PH * PT) / (PH * PT + PW * PT);
    let x, y, z;
    if (vertical) {
      x = (prnd() - 0.5) * PT;
      y = (prnd() - 0.5) * PH - 0.06;
      z = (prnd() - 0.5) * PD;
    } else {
      x = (prnd() - 0.5) * PW;
      y = PARM_Y + (prnd() - 0.5) * PT;
      z = (prnd() - 0.5) * PD;
    }
    if (prnd() < 0.42) {
      if (vertical) x = Math.sign(x || 1) * PT * 0.5 * (0.9 + prnd() * 0.1);
      else y = PARM_Y + Math.sign(y - PARM_Y || 1) * PT * 0.5 * (0.9 + prnd() * 0.1);
    }
    pHome.set([x, y, z], i * 3);

    const r = 3.2 + prnd() * 5.4;
    const th = prnd() * Math.PI * 2;
    const ph = Math.acos(2 * prnd() - 1);
    pScatter.set(
      [r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.78, r * Math.cos(ph)],
      i * 3
    );
    pSize[i] = 0.62 + prnd() * 1.15;
    pPhase[i] = prnd() * Math.PI * 2;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pHome, 3));
  particleGeo.setAttribute("aFar", new THREE.BufferAttribute(pScatter, 3));
  particleGeo.setAttribute("aSize", new THREE.BufferAttribute(pSize, 1));
  particleGeo.setAttribute("aPhase", new THREE.BufferAttribute(pPhase, 1));

  const particleMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uTex: { value: glowSprite },
      uPixelRatio: { value: dpr },
      uScatter: { value: 1.0 },
      uFade: { value: 0.0 },
      uWarm: { value: new THREE.Color(0xfff6df) },
      uGold: { value: new THREE.Color(0xd9bc74) },
    },
    vertexShader: `
      attribute vec3 aFar;
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime, uPixelRatio, uScatter;
      varying float vTw;
      void main() {
        float tw = sin(uTime * 1.5 + aPhase);
        vec3 home = position + 0.022 * vec3(
          sin(uTime * 0.7 + aPhase),
          cos(uTime * 0.9 + aPhase * 1.3),
          sin(uTime * 0.5 + aPhase * 0.7)
        );
        float k = smoothstep(0.0, 1.0, clamp(uScatter * 1.25 - fract(aPhase * 0.159) * 0.25, 0.0, 1.0));
        vec3 p = mix(home, aFar, k);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * (1.0 + 0.24 * tw) * 28.0 * uPixelRatio / max(0.5, -mv.z);
        gl_Position = projectionMatrix * mv;
        vTw = tw;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      uniform vec3 uWarm, uGold;
      uniform float uFade;
      varying float vTw;
      void main() {
        if (uFade <= 0.002) discard;
        float a = texture2D(uTex, gl_PointCoord).a;
        vec3 col = mix(uGold, uWarm, 0.5 + 0.5 * vTw);
        gl_FragColor = vec4(col, a * (0.48 + 0.38 * vTw) * uFade);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  particleGroup.add(new THREE.Points(particleGeo, particleMat));

  /* ---------------- Ambient 3D Dust Motes & Subtle Nocturnal Stars ---------------- */
  const MOTE_COUNT = isMobile ? 95 : 165;
  const motePos = new Float32Array(MOTE_COUNT * 3);
  const moteVel = new Float32Array(MOTE_COUNT * 2);
  for (let i = 0; i < MOTE_COUNT; i++) {
    motePos.set([(prnd() - 0.5) * 13, (prnd() - 0.5) * 8, prnd() * 5 - 1.5], i * 3);
    moteVel.set([(prnd() - 0.5) * 0.0028, 0.0014 + prnd() * 0.0034], i * 2);
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    size: 0.068,
    map: glowSprite,
    color: 0xffe9be,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  const STAR_COUNT = 380;
  const starPos = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 15 + prnd() * 18, th = prnd() * Math.PI * 2, ph = Math.acos(2 * prnd() - 1);
    starPos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.65, r * Math.cos(ph) - 8], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.085,
    map: glowSprite,
    color: 0xc8daf6,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ---------------- DOM Story Elements & Responsive Layout ---------------- */
  const beats = Array.from(document.querySelectorAll(".story-beat"));
  const finaleEl = document.getElementById("heroFinale");
  const scrollCue = document.getElementById("scrollCue");
  const skipIntro = document.getElementById("skipIntro");
  const scrollBar = document.getElementById("scrollBar");

  let viewW = window.innerWidth, viewH = window.innerHeight;
  function layout() {
    const rect = stage.getBoundingClientRect();
    viewW = Math.max(1, Math.round(rect.width || window.innerWidth));
    viewH = Math.max(1, Math.round(rect.height || window.innerHeight));
    renderer.setSize(viewW, viewH, false);
    composer.setSize(viewW, viewH);
    bloomPass.setSize(viewW, viewH);
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
    particleMat.uniforms.uPixelRatio.value = renderer.getPixelRatio();
  }
  new ResizeObserver(layout).observe(stage);
  layout();

  /* ---------------- Scroll & Pointer Input ---------------- */
  let targetP = reducedMotion ? 1.0 : (PIN_P ?? 0.0);
  let curP = targetP;
  let prevP = curP;

  function readScroll() {
    if (reducedMotion) {
      targetP = 1.0;
      document.body.classList.remove("in-scroll-world");
      return;
    }
    if (PIN_P !== null) {
      targetP = PIN_P;
      return;
    }
    const r = hero.getBoundingClientRect();
    const scrollable = Math.max(1, r.height - viewH);
    targetP = THREE.MathUtils.clamp(-r.top / scrollable, 0, 1);
    const inHero = r.bottom > 76;
    document.body.classList.toggle("in-scroll-world", inHero);
  }
  window.addEventListener("scroll", readScroll, { passive: true });
  readScroll();

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.tx = (e.clientX / Math.max(1, viewW) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, viewH) - 0.5) * 2;
    },
    { passive: true }
  );
  window.addEventListener(
    "deviceorientation",
    (e) => {
      if (e.gamma == null) return;
      pointer.tx = THREE.MathUtils.clamp(e.gamma / 35, -1, 1);
      pointer.ty = THREE.MathUtils.clamp((e.beta - 50) / 35, -1, 1);
    },
    { passive: true }
  );

  let heroVisible = true;
  let rafId = 0;
  new IntersectionObserver(
    ([entry]) => {
      heroVisible = entry.isIntersecting;
      if (heroVisible) renderLoop();
    },
    { rootMargin: "200px 0px" }
  ).observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && heroVisible) renderLoop();
  });

  /* ---------------- Main Choreography Loop ---------------- */
  const clock = new THREE.Clock();
  const smooth = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);

  function renderLoop() {
    cancelAnimationFrame(rafId);
    if (!heroVisible || document.hidden) return;
    rafId = requestAnimationFrame(renderLoop);

    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.getElapsedTime();
    const lerpK = PIN_P !== null ? 1.0 : 1 - Math.pow(1 - 0.095, dt * 60);

    prevP = curP;
    curP += (targetP - curP) * lerpK;
    if (Math.abs(targetP - curP) < 0.00015) curP = targetP;

    pointer.x += (pointer.tx - pointer.x) * lerpK * 0.65;
    pointer.y += (pointer.ty - pointer.y) * lerpK * 0.65;

    const scrollVel = Math.min(1, Math.abs(curP - prevP) / Math.max(0.001, dt) * 0.6);

    // 1. Background sky transition: Nocturnal Obsidian (#060A13) -> VEC Deep Blue (#0F2D5C) in Act 3
    const blueMix = smooth(0.66, 0.85, curP);
    scene.background.copy(COLOR_VOID).lerp(COLOR_DEEP_BLUE, blueMix);

    // 2. Sculpted 3D Cross: Meteorite (#2) -> Crystalline Quartz (#3) -> Particle Dissolve
    const crossTransfigure = smooth(0.28, 0.50, curP);
    const crossDissolve = smooth(0.68, 0.84, curP);

    crossUniforms.uTime.value = t;
    crossUniforms.uTransfigure.value = crossTransfigure;
    crossUniforms.uDissolve.value = crossDissolve;
    crossGroup.visible = !reducedMotion && crossDissolve < 0.998;

    const wide = viewW > 800;
    const finaleX = wide ? 2.45 * Math.min(1, viewW / 1200) : 0.0;
    const finaleY = wide ? 0.12 : 1.34;

    if (crossGroup.visible) {
      // Counter-drift across negative space like Igloo.inc specimens:
      // Right (+1.55) in Beat 1 -> Left (-1.35) in Beat 2 -> Finale Right (+2.45) in Beat 3
      const toLeft = smooth(0.30, 0.46, curP);
      const toFinale = smooth(0.66, 0.82, curP);
      let cx = wide ? THREE.MathUtils.lerp(1.55, -1.35, toLeft) : 0.0;
      cx = THREE.MathUtils.lerp(cx, finaleX, toFinale);
      const cy = THREE.MathUtils.lerp(wide ? 0.05 : 1.38, finaleY, toFinale) + (reducedMotion ? 0 : Math.sin(t * 0.55) * 0.06);

      // Gentle entrance settle on initial load (only when not pinned)
      const introEase = PIN_P !== null ? 1.0 : Math.min(1.0, t / 0.85);
      const cz = (1.0 - introEase * introEase) * 0.65;

      crossGroup.position.set(cx, cy, cz);
      crossGroup.scale.setScalar(wide ? 1.0 : 0.72);

      // Slow zero-gravity mineral tumble + scroll torque + interactive mouse tilt
      const idleSpin = PIN_P !== null ? 0.25 : t * 0.14;
      const settle = 1.0 - toFinale;
      crossGroup.rotation.set(
        (0.24 + Math.sin(t * 0.25) * 0.06) * settle + pointer.y * 0.14,
        -0.38 + (idleSpin + curP * 2.25) * settle + pointer.x * 0.28,
        (-0.18 + Math.cos(t * 0.21) * 0.05) * settle
      );

      shardGroup.children.forEach((m, i) => {
        const u = m.userData;
        const ang = u.angle + (PIN_P !== null ? 0 : t * u.speed) + curP * 1.9;
        const spread = 1.0 + crossDissolve * 1.4;
        m.position.set(
          Math.cos(ang) * u.radius * spread,
          u.yBase + Math.sin(t * 0.7 + i) * 0.09,
          Math.sin(ang) * u.radius * 0.72 * spread
        );
        m.rotation.set(t * u.spinX + i, t * u.spinY + i * 0.5, 0);
        m.scale.setScalar(Math.max(0.001, 1.0 - crossDissolve));
      });
    }

    // 3. Act 3: 4,600-Point Golden Cross of Light (VEC.CHURCH Finale)
    const particleShow = reducedMotion ? 1.0 : smooth(0.66, 0.80, curP);
    const particleGather = reducedMotion ? 0.0 : 1.0 - smooth(0.68, 0.86, curP);
    particleMat.uniforms.uTime.value = t;
    particleMat.uniforms.uFade.value = particleShow;
    particleMat.uniforms.uScatter.value = particleGather;
    particleGroup.visible = particleShow > 0.004;

    if (particleGroup.visible) {
      particleGroup.position.set(
        finaleX,
        finaleY + (reducedMotion ? 0 : Math.sin(t * 0.65) * 0.05),
        0
      );
      particleGroup.scale.setScalar(wide ? 1.0 : 0.72);
      particleGroup.rotation.y = (reducedMotion || PIN_P !== null ? 0 : Math.sin(t * 0.24) * 0.22) + pointer.x * 0.26 - 0.22;
      particleGroup.rotation.x = pointer.y * 0.10;
    }

    // 4. 3D Dust Motes & Subtle Nocturnal Stars
    const mArr = moteGeo.attributes.position.array;
    if (PIN_P === null && !reducedMotion) {
      for (let i = 0; i < MOTE_COUNT; i++) {
        mArr[i * 3] += moteVel[i * 2];
        mArr[i * 3 + 1] += moteVel[i * 2 + 1];
        if (mArr[i * 3 + 1] > 4.5) mArr[i * 3 + 1] = -4.5;
      }
      moteGeo.attributes.position.needsUpdate = true;
    }
    moteMat.opacity = THREE.MathUtils.lerp(0.46, 0.34, blueMix);
    starMat.opacity = THREE.MathUtils.lerp(0.42, 0.22, blueMix);
    stars.rotation.y = (PIN_P !== null ? 0 : t * 0.006) + pointer.x * 0.03;

    // 5. Post-Processing Modulation (Bloom + Velocity Chromatic Aberration)
    opticalPass.uniforms.uTime.value = t;
    const transitionPulse = Math.sin(smooth(0.28, 0.50, curP) * Math.PI);
    opticalPass.uniforms.uChroma.value = 0.0014 + scrollVel * 0.0045 + transitionPulse * 0.0028;
    bloomPass.strength = (isMobile ? 0.32 : 0.42) + transitionPulse * 0.12 - blueMix * 0.10;

    // 6. Editorial Story Beats & Stage Chrome
    if (!reducedMotion) {
      for (const el of beats) {
        const from = Number(el.dataset.from);
        const to = Number(el.dataset.to);
        el.classList.toggle("is-active", curP >= from && curP <= to);
      }
      if (finaleEl) {
        finaleEl.classList.toggle("is-active", curP >= Number(finaleEl.dataset.from));
      }
      if (scrollCue) scrollCue.style.opacity = curP < 0.05 ? "1" : "0";
      if (skipIntro) {
        const hideSkip = curP > 0.74;
        skipIntro.style.opacity = hideSkip ? "0" : "1";
        skipIntro.style.pointerEvents = hideSkip ? "none" : "auto";
      }
      if (scrollBar) scrollBar.style.transform = `scaleX(${curP.toFixed(4)})`;
    }

    camera.lookAt(pointer.x * 0.18, 0.12 - pointer.y * 0.12, 0);
    composer.render();
  }

  renderLoop();
})();
