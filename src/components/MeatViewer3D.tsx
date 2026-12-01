import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  Box,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Grid3x3,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CutType3D } from '../types/butcher';
import type { TranslationDict } from '../data/i18n';
import {
  clearTripoModelBuffer,
  loadTripoModelBuffer,
  saveTripoModelBuffer,
} from '../utils/modelStorage';

export const TRIPO_MODEL_ID = '25f69db8-a33e-47da-81f9-9f9e65f63733';
export const TRIPO_STUDIO_URL = `https://studio.tripo3d.ai/3d-model/${TRIPO_MODEL_ID}?utm_campaign=3d_model&invite_code=ZKIEQF`;
export const PORK_BOARD_REF_IMAGE = `${import.meta.env.BASE_URL}assets/aistudio/image_cc82d1a8.png`;
export const HANWOO_COW_REF_IMAGE = `${import.meta.env.BASE_URL}assets/aistudio/image_e76108d4.png`;

let cachedPorkBoardImage: HTMLImageElement | null = null;
let cachedHanwooCowImage: HTMLImageElement | null = null;

// Normalized [x, y, w, h] crop regions matching the 4 slabs in image_cc82d1a8.png (643x445)
const SLAB_CROPS: Array<[number, number, number, number]> = [
  [0.115, 0.175, 0.175, 0.65],
  [0.29, 0.175, 0.178, 0.635],
  [0.468, 0.185, 0.16, 0.675],
  [0.628, 0.175, 0.158, 0.685],
];

type LightingPreset = 'showcase' | 'daylight' | 'dramatic';

interface MeatViewer3DProps {
  dict: TranslationDict;
  requestedCut?: { cut: CutType3D; nonce: number } | null;
  onReserveThickness: (cut: CutType3D, thicknessCm: number) => void;
}

const CUT_META: Record<
  CutType3D,
  {
    badge: string;
    anatomy: string;
    buttonLabel: string;
  }
> = {
  belly: {
    badge: '칼집 통삼겹살 4덩이 원목 도마 세트 (3D 입체 모델)',
    anatomy: '원목 도마 + 린넨 타월 + 칼집 통삼겹 4덩이 (3단 지방/살코기 층)',
    buttonLabel: '칼집통삼겹',
  },
  ribeye: {
    badge: '1++ 한우 꽃등심 (Ribeye Cut)',
    anatomy: '꽃등심 코어 + 새우살 캡 + 겉면 지방캡(Fat Cap)',
    buttonLabel: '꽃등심',
  },
  tbone: {
    badge: '1++ 한우 티본 (T-Bone Steak)',
    anatomy: 'T자형 척추뼈 + 채끝등심(좌) + 안심(우) + 골수 코어',
    buttonLabel: '티본',
  },
  cow: {
    badge: '한우 암소 3D 부위 입체 모형 (Hanwoo Primal Cuts)',
    anatomy: '등심(적색) · 채끝(주황) · 안심/갈비(금색) · 양지/우둔(와인)',
    buttonLabel: '한우모형',
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createHighResMarblingTexture(
  type: CutType3D,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  if (type === 'belly') {
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0.0, '#f8ebe8');
    grad.addColorStop(0.14, '#f5dcdc');
    grad.addColorStop(0.22, '#bc4b58');
    grad.addColorStop(0.42, '#9e3341');
    grad.addColorStop(0.5, '#f8e9e7');
    grad.addColorStop(0.62, '#f4e0de');
    grad.addColorStop(0.7, '#b23b49');
    grad.addColorStop(0.86, '#962b38');
    grad.addColorStop(0.93, '#f7e6e4');
    grad.addColorStop(1.0, '#eedad4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.fillStyle = 'rgba(153, 27, 27, 0.22)';
    for (let i = 0; i < 240; i++) {
      ctx.fillRect(0, Math.random() * 1024, 1024, Math.random() * 3 + 1);
    }
  } else {
    const radGrad = ctx.createRadialGradient(512, 512, 60, 512, 512, 580);
    radGrad.addColorStop(0, '#9f1239');
    radGrad.addColorStop(0.6, '#881337');
    radGrad.addColorStop(1, '#580a22');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = '#fff1f2';
    ctx.lineCap = 'round';
    for (let i = 0; i < 145; i++) {
      ctx.beginPath();
      ctx.lineWidth = Math.random() * 3.8 + 0.9;
      ctx.globalAlpha = Math.random() * 0.62 + 0.25;
      let x = Math.random() * 1024;
      let y = Math.random() * 1024;
      ctx.moveTo(x, y);
      for (let step = 0; step < 4; step++) {
        x += (Math.random() - 0.5) * 76;
        y += (Math.random() - 0.45) * 58;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.MirroredRepeatWrapping;
  texture.wrapT = THREE.MirroredRepeatWrapping;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  return texture;
}

function createSeededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createTBoneMuscleTexture(
  variant: 'striploin' | 'tenderloin',
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rand = createSeededRand(variant === 'striploin' ? 19871 : 44293);

  // Rich raw Hanwoo beef base gradient
  const grad = ctx.createRadialGradient(
    size * 0.48,
    size * 0.52,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.68
  );
  if (variant === 'striploin') {
    grad.addColorStop(0.0, '#a3162b');
    grad.addColorStop(0.55, '#891124');
    grad.addColorStop(1.0, '#5c0a18');
  } else {
    grad.addColorStop(0.0, '#ad1a30');
    grad.addColorStop(0.6, '#901327');
    grad.addColorStop(1.0, '#660c1b');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Directional muscle fiber bundles
  const fiberAngle = variant === 'striploin' ? -0.32 : 0.45;
  ctx.save();
  bCtx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(fiberAngle);
  bCtx.translate(size / 2, size / 2);
  bCtx.rotate(fiberAngle);

  for (let i = 0; i < 420; i++) {
    const x = (rand() - 0.5) * size * 1.4;
    const y = (rand() - 0.5) * size * 1.4;
    const len = 70 + rand() * 180;
    const thickness = 1.0 + rand() * 2.4;
    const isDark = rand() > 0.45;

    ctx.strokeStyle = isDark ? 'rgba(65, 5, 16, 0.24)' : 'rgba(212, 54, 76, 0.20)';
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + (rand() - 0.5) * 14, x + len, y);
    ctx.stroke();

    bCtx.strokeStyle = isDark ? 'rgba(40,40,40,0.22)' : 'rgba(135,135,135,0.22)';
    bCtx.lineWidth = thickness;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.quadraticCurveTo(x + len * 0.5, y + (rand() - 0.5) * 14, x + len, y);
    bCtx.stroke();
  }
  ctx.restore();
  bCtx.restore();

  // Lacy snow-flake intramuscular marbling (dense in striploin, fine/delicate in tenderloin)
  const veinCount = variant === 'striploin' ? 230 : 145;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  bCtx.lineCap = 'round';
  bCtx.lineJoin = 'round';

  for (let i = 0; i < veinCount; i++) {
    let x = rand() * size;
    let y = rand() * size;
    const lw = variant === 'striploin' ? 0.8 + rand() * 2.6 : 0.6 + rand() * 1.8;
    const alpha = 0.28 + rand() * 0.55;
    const steps = 3 + Math.floor(rand() * 5);

    ctx.beginPath();
    ctx.strokeStyle = `rgba(255, 241, 240, ${alpha.toFixed(2)})`;
    ctx.lineWidth = lw;
    ctx.moveTo(x, y);

    bCtx.beginPath();
    bCtx.strokeStyle = `rgba(235, 235, 235, ${(alpha * 0.85).toFixed(2)})`;
    bCtx.lineWidth = lw;
    bCtx.moveTo(x, y);

    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.5) * 52;
      y += (rand() - 0.5) * 44;
      ctx.lineTo(x, y);
      bCtx.lineTo(x, y);
    }
    ctx.stroke();
    bCtx.stroke();

    // Fine branching capillary offshoot
    if (rand() > 0.45) {
      const bx = x + (rand() - 0.5) * 32;
      const by = y + (rand() - 0.5) * 32;
      ctx.beginPath();
      ctx.lineWidth = lw * 0.55;
      ctx.moveTo(x, y);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.MirroredRepeatWrapping;
  map.wrapT = THREE.MirroredRepeatWrapping;
  map.anisotropy = Math.min(maxAnisotropy, 8);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.MirroredRepeatWrapping;
  bumpMap.wrapT = THREE.MirroredRepeatWrapping;
  bumpMap.anisotropy = Math.min(maxAnisotropy, 8);

  return { map, bumpMap };
}

function createTBoneBoneTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const rand = createSeededRand(7331);

  // Warm ivory cortical bone base
  ctx.fillStyle = '#f5ebd8';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#cccccc';
  bCtx.fillRect(0, 0, size, size);

  // Porous spongy trabecular marrow blush across sawed bone face
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 3.2;
    const reddish = rand() > 0.52;
    ctx.fillStyle = reddish
      ? `rgba(176, 74, 82, ${(0.08 + rand() * 0.22).toFixed(2)})`
      : `rgba(214, 193, 165, ${(0.18 + rand() * 0.28).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bCtx.fillStyle = `rgba(90, 90, 90, ${(0.25 + rand() * 0.35).toFixed(2)})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.MirroredRepeatWrapping;
  map.wrapT = THREE.MirroredRepeatWrapping;
  map.anisotropy = Math.min(maxAnisotropy, 8);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.MirroredRepeatWrapping;
  bumpMap.wrapT = THREE.MirroredRepeatWrapping;
  bumpMap.anisotropy = Math.min(maxAnisotropy, 8);

  return { map, bumpMap };
}

/**
 * Adds subtle organic vertex displacement on extruded meat surfaces
 * so cuts look hand-trimmed rather than rigidly flat.
 */
function applyOrganicMeatRelief(geometry: THREE.BufferGeometry, amplitude = 0.035) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const wave =
      Math.sin(x * 2.7 + z * 1.9) * amplitude +
      Math.cos(x * 4.3 - z * 3.1) * (amplitude * 0.45);
    pos.setY(i, y + wave);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

function applyPorkScoreRelief(geometry: THREE.BufferGeometry, slabIndex: number) {
  const pos = geometry.attributes.position;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > maxY) maxY = pos.getY(i);
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > maxY - 0.09) {
      const diag = Math.sin((x * 1.4 + z * 2.1 + slabIndex * 0.9) * Math.PI * 1.6);
      const score = diag > 0.84 ? -0.024 : 0;
      const organic =
        Math.sin(x * 3.1 + z * 2.4 + slabIndex) * 0.014 +
        Math.cos(z * 1.8 - x * 2.1) * 0.01;
      pos.setY(i, y + organic + score);
    }
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
}

function normalizePlanarTopUVs(geometry: THREE.BufferGeometry) {
  geometry.computeBoundingBox();
  geometry.computeVertexNormals();
  const box = geometry.boundingBox;
  if (!box) return;
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  const uv = geometry.attributes.uv;
  const spanX = Math.max(box.max.x - box.min.x, 0.001);
  const spanY = Math.max(box.max.y - box.min.y, 0.001);
  const spanZ = Math.max(box.max.z - box.min.z, 0.001);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ny = norm ? Math.abs(norm.getY(i)) : 1;

    if (ny > 0.45) {
      const u = THREE.MathUtils.clamp((vx - box.min.x) / spanX, 0.01, 0.99);
      const v = THREE.MathUtils.clamp((box.max.z - vz) / spanZ, 0.01, 0.99);
      uv.setXY(i, u, v);
    } else {
      // Side walls: map height v cleanly [0.02..0.98] across actual cut thickness
      const u = ((vx - box.min.x) / spanX + (vz - box.min.z) / spanZ) * 0.75;
      const v = THREE.MathUtils.clamp((vy - box.min.y) / spanY, 0.02, 0.98);
      uv.setXY(i, u, v);
    }
  }
  uv.needsUpdate = true;
}

function groundGeometryToZero(geometry: THREE.BufferGeometry) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) return;
  geometry.translate(0, -box.min.y, 0);
}

function createWoodBoardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 512, 512, 0);
  grad.addColorStop(0.0, '#c87334');
  grad.addColorStop(0.35, '#a84722');
  grad.addColorStop(0.8, '#8a3216');
  grad.addColorStop(1.0, '#6e230e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 95; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(64, 18, 8, 0.14)' : 'rgba(235, 160, 96, 0.1)';
    ctx.lineWidth = Math.random() * 4 + 1;
    const y = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 26, 340, y + (Math.random() - 0.5) * 26, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

function createLinenClothTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d4d3cf';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(90,90,90,0.16)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(75,75,75,0.14)' : 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  return tex;
}

function createSlabPhotoTextures(
  slabIndex: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 384;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  if (cachedPorkBoardImage && cachedPorkBoardImage.complete && cachedPorkBoardImage.naturalWidth > 0) {
    const [nx, ny, nw, nh] = SLAB_CROPS[slabIndex] ?? SLAB_CROPS[0];
    const iw = cachedPorkBoardImage.naturalWidth;
    const ih = cachedPorkBoardImage.naturalHeight;
    cCtx.drawImage(
      cachedPorkBoardImage,
      nx * iw,
      ny * ih,
      nw * iw,
      nh * ih,
      0,
      0,
      w,
      h
    );

    // Strip any stray dark-brown wood or gray background border pixels along the bevel edge
    const imgData = cCtx.getImageData(0, 0, w, h);
    const bumpData = bCtx.createImageData(w, h);
    const px = imgData.data;
    const bx = bumpData.data;

    for (let i = 0; i < px.length; i += 4) {
      const r = px[i];
      const g = px[i + 1];
      const b = px[i + 2];
      const isGrayBg = r < 115 && g < 115 && b < 115 && Math.abs(r - b) < 18;
      const isBrownWood = r > b + 35 && g < 130 && r < 200;
      if (isGrayBg || isBrownWood) {
        px[i] = 242;
        px[i + 1] = 216;
        px[i + 2] = 216;
      }
      const lum = Math.round(px[i] * 0.3 + px[i + 1] * 0.45 + px[i + 2] * 0.25);
      bx[i] = lum;
      bx[i + 1] = lum;
      bx[i + 2] = lum;
      bx[i + 3] = 255;
    }

    cCtx.putImageData(imgData, 0, 0);
    bCtx.putImageData(bumpData, 0, 0);
  } else {
    // Immediate procedural pork belly layer fallback before image finishes loading
    const g = cCtx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0.0, '#f5e1e1');
    g.addColorStop(0.24, '#e07a86');
    g.addColorStop(0.45, '#f8eded');
    g.addColorStop(0.68, '#d45e6b');
    g.addColorStop(0.86, '#f6e8e8');
    g.addColorStop(1.0, '#ebd3d3');
    cCtx.fillStyle = g;
    cCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, 0, w, h);
    bCtx.strokeStyle = '#555555';
    bCtx.lineWidth = 6;
    for (let y = 70; y < h; y += 90) {
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(w, y - 85);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(maxAnisotropy, 8);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = Math.min(maxAnisotropy, 8);
  return { map, bumpMap };
}

function disposeMaterial(mat: THREE.Material) {
  const std = mat as THREE.MeshStandardMaterial;
  std.map?.dispose();
  std.bumpMap?.dispose();
  mat.dispose();
}

function disposeGroup(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(disposeMaterial);
        } else if (mesh.material) {
          disposeMaterial(mesh.material);
        }
      }
    });
  }
}

function buildProceduralMeatCut(
  cutGroup: THREE.Group,
  cutType: CutType3D,
  thicknessCm: number,
  maxAnisotropy: number,
  wireframe: boolean
): THREE.CanvasTexture {
  disposeGroup(cutGroup);
  cutGroup.scale.set(1, 1, 1);

  const texture = createHighResMarblingTexture(cutType, maxAnisotropy);
  const targetHeight = thicknessCm * 0.22;
  const bevel = THREE.MathUtils.clamp(targetHeight * 0.12, 0.018, 0.055);
  const depthVal = Math.max(0.03, targetHeight - bevel * 2);

  const meatMaterial = new THREE.MeshPhysicalMaterial({
    map: texture,
    roughness: 0.26,
    metalness: 0.02,
    clearcoat: 0.42,
    clearcoatRoughness: 0.2,
    bumpMap: texture,
    bumpScale: 0.028,
    wireframe,
  });

  const fatMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xfff5f5,
    roughness: 0.5,
    metalness: 0.0,
    clearcoat: 0.16,
    clearcoatRoughness: 0.36,
    wireframe,
  });

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: depthVal,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 4,
    bevelSize: bevel,
    bevelThickness: bevel,
  };

  if (cutType === 'ribeye') {
    const shape = new THREE.Shape();
    shape.moveTo(-1.55, -0.3);
    shape.bezierCurveTo(-1.75, 0.58, -1.05, 1.25, 0.0, 1.2);
    shape.bezierCurveTo(1.25, 1.15, 1.75, 0.38, 1.65, -0.4);
    shape.bezierCurveTo(1.42, -1.08, 0.38, -1.16, -0.32, -0.98);
    shape.bezierCurveTo(-0.92, -0.88, -1.36, -0.78, -1.55, -0.3);

    const coreGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    coreGeo.center();
    coreGeo.rotateX(-Math.PI / 2);
    normalizePlanarTopUVs(coreGeo);
    applyOrganicMeatRelief(coreGeo, Math.min(0.024, targetHeight * 0.05));
    groundGeometryToZero(coreGeo);
    const coreMesh = new THREE.Mesh(coreGeo, meatMaterial);
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    cutGroup.add(coreMesh);

    const capShape = new THREE.Shape();
    capShape.moveTo(-1.35, 0.48);
    capShape.bezierCurveTo(-0.7, 1.22, 0.65, 1.28, 1.38, 0.52);
    capShape.bezierCurveTo(0.85, 0.85, -0.55, 0.85, -1.35, 0.48);
    const capGeo = new THREE.ExtrudeGeometry(capShape, extrudeSettings);
    capGeo.center();
    capGeo.rotateX(-Math.PI / 2);
    normalizePlanarTopUVs(capGeo);
    applyOrganicMeatRelief(capGeo, Math.min(0.02, targetHeight * 0.045));
    groundGeometryToZero(capGeo);
    const capMesh = new THREE.Mesh(capGeo, meatMaterial);
    capMesh.position.set(0.05, 0, -0.75);
    capMesh.castShadow = true;
    cutGroup.add(capMesh);

    const fatCapShape = new THREE.Shape();
    fatCapShape.moveTo(-1.42, 0.44);
    fatCapShape.bezierCurveTo(-0.72, 1.26, 0.68, 1.32, 1.44, 0.48);
    fatCapShape.quadraticCurveTo(1.52, 0.36, 1.36, 0.34);
    fatCapShape.bezierCurveTo(0.64, 1.12, -0.68, 1.08, -1.34, 0.34);
    fatCapShape.closePath();
    const fatCapGeo = new THREE.ExtrudeGeometry(fatCapShape, {
      ...extrudeSettings,
      bevelSize: bevel * 0.8,
      bevelThickness: bevel * 0.8,
    });
    fatCapGeo.center();
    fatCapGeo.rotateX(-Math.PI / 2);
    groundGeometryToZero(fatCapGeo);
    const fatRim = new THREE.Mesh(fatCapGeo, fatMaterial);
    fatRim.position.set(0.05, 0, -0.78);
    fatRim.castShadow = true;
    cutGroup.add(fatRim);
  } else if (cutType === 'tbone') {
    const tboneRoot = new THREE.Group();

    const { map: stripMap, bumpMap: stripBump } = createTBoneMuscleTexture(
      'striploin',
      maxAnisotropy
    );
    const { map: tenderMap, bumpMap: tenderBump } = createTBoneMuscleTexture(
      'tenderloin',
      maxAnisotropy
    );
    const { map: boneMap, bumpMap: boneBump } = createTBoneBoneTexture(maxAnisotropy);

    const striploinMat = new THREE.MeshPhysicalMaterial({
      map: stripMap,
      bumpMap: stripBump,
      bumpScale: 0.028,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.44,
      clearcoatRoughness: 0.18,
      wireframe,
    });

    const tenderloinMat = new THREE.MeshPhysicalMaterial({
      map: tenderMap,
      bumpMap: tenderBump,
      bumpScale: 0.024,
      roughness: 0.23,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.18,
      wireframe,
    });

    const boneMat = new THREE.MeshStandardMaterial({
      map: boneMap,
      bumpMap: boneBump,
      bumpScale: 0.02,
      roughness: 0.56,
      metalness: 0.02,
      wireframe,
    });

    const marrowMat = new THREE.MeshStandardMaterial({
      color: 0x7f1126,
      roughness: 0.34,
      metalness: 0.0,
      wireframe,
    });

    const boneBevel = THREE.MathUtils.clamp(bevel * 0.72, 0.012, 0.036);
    const boneHeight = targetHeight + 0.008;
    const boneCoreDepth = Math.max(0.03, boneHeight - boneBevel * 2);

    // 1. Organic Vertebral T-Bone (transverse wing + spinous stem)
    const boneShape = new THREE.Shape();
    boneShape.moveTo(-1.38, 0.74);
    boneShape.quadraticCurveTo(-0.78, 0.90, -0.14, 0.91);
    boneShape.quadraticCurveTo(0.10, 1.00, 0.34, 0.89);
    boneShape.quadraticCurveTo(0.78, 0.82, 1.02, 0.68);
    boneShape.quadraticCurveTo(1.10, 0.56, 0.96, 0.51);
    boneShape.quadraticCurveTo(0.62, 0.58, 0.24, 0.57);
    boneShape.quadraticCurveTo(0.14, 0.48, 0.14, 0.20);
    boneShape.bezierCurveTo(0.16, -0.22, 0.12, -0.68, 0.10, -1.00);
    boneShape.quadraticCurveTo(0.02, -1.10, -0.06, -0.98);
    boneShape.bezierCurveTo(-0.08, -0.60, -0.10, -0.18, -0.12, 0.22);
    boneShape.quadraticCurveTo(-0.14, 0.54, -0.34, 0.60);
    boneShape.quadraticCurveTo(-0.88, 0.66, -1.36, 0.60);
    boneShape.quadraticCurveTo(-1.45, 0.67, -1.38, 0.74);
    boneShape.closePath();

    const boneGeo = new THREE.ExtrudeGeometry(boneShape, {
      depth: boneCoreDepth,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 2,
      bevelSize: boneBevel,
      bevelThickness: boneBevel,
    });
    boneGeo.rotateX(-Math.PI / 2);
    normalizePlanarTopUVs(boneGeo);
    groundGeometryToZero(boneGeo);
    const boneMesh = new THREE.Mesh(boneGeo, boneMat);
    boneMesh.castShadow = true;
    boneMesh.receiveShadow = true;
    tboneRoot.add(boneMesh);

    // 2. Spinal canal marrow pocket inside the T-junction
    const marrowShape = new THREE.Shape();
    marrowShape.moveTo(-0.04, 0.72);
    marrowShape.bezierCurveTo(-0.04, 0.85, 0.18, 0.86, 0.19, 0.73);
    marrowShape.bezierCurveTo(0.20, 0.61, -0.03, 0.60, -0.04, 0.72);
    const marrowGeo = new THREE.ExtrudeGeometry(marrowShape, {
      depth: Math.max(0.025, boneHeight - boneBevel * 1.4),
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: boneBevel * 0.55,
      bevelThickness: boneBevel * 0.55,
    });
    marrowGeo.rotateX(-Math.PI / 2);
    groundGeometryToZero(marrowGeo);
    const marrowMesh = new THREE.Mesh(marrowGeo, marrowMat);
    marrowMesh.position.y = 0.002;
    tboneRoot.add(marrowMesh);

    // 3. Left Muscle: Striploin (채끝등심) flush under left bone wing & left of stem
    const stripShape = new THREE.Shape();
    stripShape.moveTo(-0.09, 0.62);
    stripShape.quadraticCurveTo(-0.82, 0.67, -1.40, 0.61);
    stripShape.bezierCurveTo(-1.62, 0.54, -1.72, 0.22, -1.66, -0.14);
    stripShape.bezierCurveTo(-1.60, -0.58, -1.32, -0.94, -0.76, -1.02);
    stripShape.bezierCurveTo(-0.36, -1.06, -0.14, -1.00, -0.05, -0.92);
    stripShape.bezierCurveTo(-0.07, -0.54, -0.09, -0.14, -0.09, 0.62);
    stripShape.closePath();

    const stripGeo = new THREE.ExtrudeGeometry(stripShape, extrudeSettings);
    stripGeo.rotateX(-Math.PI / 2);
    normalizePlanarTopUVs(stripGeo);
    applyOrganicMeatRelief(stripGeo, Math.min(0.02, targetHeight * 0.038));
    groundGeometryToZero(stripGeo);
    const stripMesh = new THREE.Mesh(stripGeo, striploinMat);
    stripMesh.castShadow = true;
    stripMesh.receiveShadow = true;
    tboneRoot.add(stripMesh);

    // 4. Contoured Outer Fat Cap hugging the Striploin edge
    const stripFatShape = new THREE.Shape();
    stripFatShape.moveTo(-1.38, 0.62);
    stripFatShape.bezierCurveTo(-1.68, 0.58, -1.82, 0.24, -1.76, -0.16);
    stripFatShape.bezierCurveTo(-1.70, -0.62, -1.40, -1.00, -0.84, -1.07);
    stripFatShape.quadraticCurveTo(-0.74, -1.04, -0.76, -0.97);
    stripFatShape.bezierCurveTo(-1.26, -0.91, -1.55, -0.56, -1.61, -0.14);
    stripFatShape.bezierCurveTo(-1.67, 0.20, -1.57, 0.50, -1.36, 0.56);
    stripFatShape.closePath();

    const stripFatGeo = new THREE.ExtrudeGeometry(stripFatShape, {
      ...extrudeSettings,
      bevelSize: bevel * 0.8,
      bevelThickness: bevel * 0.8,
    });
    stripFatGeo.rotateX(-Math.PI / 2);
    groundGeometryToZero(stripFatGeo);
    const stripFat = new THREE.Mesh(stripFatGeo, fatMaterial);
    stripFat.castShadow = true;
    stripFat.receiveShadow = true;
    tboneRoot.add(stripFat);

    // 5. Right Muscle: Tenderloin / Filet Mignon (안심) nestled into right side of T-bone
    const tenderShape = new THREE.Shape();
    tenderShape.moveTo(0.11, 0.57);
    tenderShape.quadraticCurveTo(0.62, 0.59, 0.98, 0.53);
    tenderShape.bezierCurveTo(1.36, 0.44, 1.44, -0.12, 1.12, -0.52);
    tenderShape.bezierCurveTo(0.82, -0.82, 0.34, -0.80, 0.11, -0.56);
    tenderShape.bezierCurveTo(0.13, -0.22, 0.12, 0.22, 0.11, 0.57);
    tenderShape.closePath();

    const tenderGeo = new THREE.ExtrudeGeometry(tenderShape, extrudeSettings);
    tenderGeo.rotateX(-Math.PI / 2);
    normalizePlanarTopUVs(tenderGeo);
    applyOrganicMeatRelief(tenderGeo, Math.min(0.018, targetHeight * 0.036));
    groundGeometryToZero(tenderGeo);
    const tenderMesh = new THREE.Mesh(tenderGeo, tenderloinMat);
    tenderMesh.castShadow = true;
    tenderMesh.receiveShadow = true;
    tboneRoot.add(tenderMesh);

    // Center the entire unified T-Bone assembly cleanly on the slate platter
    tboneRoot.position.set(0.18, 0, -0.04);
    cutGroup.add(tboneRoot);
  } else if (cutType === 'cow') {
    const emphasisScale = 1 + (thicknessCm - 2.5) * 0.018;

    const coatCanvas = document.createElement('canvas');
    coatCanvas.width = 256;
    coatCanvas.height = 256;
    const coatCtx = coatCanvas.getContext('2d')!;
    if (cachedHanwooCowImage && cachedHanwooCowImage.complete && cachedHanwooCowImage.naturalWidth > 0) {
      const iw = cachedHanwooCowImage.naturalWidth;
      const ih = cachedHanwooCowImage.naturalHeight;
      coatCtx.drawImage(
        cachedHanwooCowImage,
        iw * 0.42,
        ih * 0.28,
        iw * 0.28,
        ih * 0.28,
        0,
        0,
        256,
        256
      );
    } else {
      coatCtx.fillStyle = '#b86827';
      coatCtx.fillRect(0, 0, 256, 256);
    }
    const coatTex = new THREE.CanvasTexture(coatCanvas);
    coatTex.colorSpace = THREE.SRGBColorSpace;
    coatTex.wrapS = THREE.RepeatWrapping;
    coatTex.wrapT = THREE.RepeatWrapping;
    coatTex.anisotropy = Math.min(maxAnisotropy, 8);

    const baseHideMat = new THREE.MeshStandardMaterial({
      map: coatTex,
      roughness: 0.62,
      metalness: 0.02,
      wireframe,
    });
    const ribeyePrimalMat = new THREE.MeshPhysicalMaterial({
      map: texture,
      color: 0xdc2626,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.35,
      wireframe,
    });
    const striploinMat = new THREE.MeshPhysicalMaterial({
      color: 0xea580c,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.3,
      wireframe,
    });
    const tenderRibMat = new THREE.MeshPhysicalMaterial({
      color: 0xd97706,
      roughness: 0.34,
      metalness: 0.06,
      clearcoat: 0.28,
      wireframe,
    });
    const brisketMat = new THREE.MeshPhysicalMaterial({
      color: 0x881337,
      roughness: 0.36,
      metalness: 0.02,
      wireframe,
    });
    const hornMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.4,
      metalness: 0.05,
      wireframe,
    });
    const hoofMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.65,
      metalness: 0.1,
      wireframe,
    });

    const cowRoot = new THREE.Group();

    // Main sculpted torso
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.64, 1.42, 12, 24),
      baseHideMat
    );
    torso.rotation.z = Math.PI / 2;
    torso.position.set(0, 1.15, 0);
    torso.scale.set(1.06, 1.0, 0.88);
    torso.castShadow = true;
    torso.receiveShadow = true;
    cowRoot.add(torso);

    // Primal cut highlight: Ribeye / Chuck saddle (꽃등심/목심)
    const ribeyeSaddle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.61, 0.62, 0.62, 24),
      ribeyePrimalMat
    );
    ribeyeSaddle.rotation.z = Math.PI / 2;
    ribeyeSaddle.position.set(0.24, 1.24, 0);
    ribeyeSaddle.scale.set(emphasisScale, 1, 0.92 * emphasisScale);
    ribeyeSaddle.castShadow = true;
    cowRoot.add(ribeyeSaddle);

    // Primal cut highlight: Striploin (채끝등심)
    const striploinBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.6, 0.46, 24),
      striploinMat
    );
    striploinBand.rotation.z = Math.PI / 2;
    striploinBand.position.set(-0.32, 1.22, 0);
    striploinBand.scale.set(emphasisScale, 1, 0.9 * emphasisScale);
    striploinBand.castShadow = true;
    cowRoot.add(striploinBand);

    // Primal cut highlight: Ribs & Brisket belly (갈비/양지)
    const ribBelly = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.34, 1.06),
      tenderRibMat
    );
    ribBelly.position.set(0.05, 0.78, 0);
    ribBelly.castShadow = true;
    cowRoot.add(ribBelly);

    // Primal cut highlight: Round / Rump (우둔/설도)
    const rumpMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 22, 18),
      brisketMat
    );
    rumpMesh.position.set(-0.82, 1.12, 0);
    rumpMesh.scale.set(0.92, 0.96, 0.86);
    rumpMesh.castShadow = true;
    cowRoot.add(rumpMesh);

    // Neck & Head
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.48, 0.68, 18),
      baseHideMat
    );
    neck.position.set(0.95, 1.32, 0);
    neck.rotation.z = -0.58;
    neck.castShadow = true;
    cowRoot.add(neck);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.42, 0.44),
      baseHideMat
    );
    head.position.set(1.36, 1.48, 0);
    head.rotation.z = -0.25;
    head.castShadow = true;
    cowRoot.add(head);

    const pinkMuzzleMat = new THREE.MeshStandardMaterial({
      color: 0xe6a8ac,
      roughness: 0.45,
      metalness: 0.02,
      wireframe,
    });
    const muzzle = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.22, 0.34),
      pinkMuzzleMat
    );
    muzzle.position.set(1.62, 1.38, 0);
    muzzle.rotation.z = -0.22;
    cowRoot.add(muzzle);

    // Ears, Eyes & Horns matching Hanwoo cow silhouette
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.08, 0.24),
        baseHideMat
      );
      ear.position.set(1.22, 1.56, side * 0.31);
      ear.rotation.y = side * 0.25;
      ear.rotation.x = side * 0.2;
      cowRoot.add(ear);

      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 10, 10),
        hoofMat
      );
      eye.position.set(1.5, 1.54, side * 0.21);
      cowRoot.add(eye);

      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.3, 12),
        hornMat
      );
      horn.position.set(1.24, 1.72, side * 0.23);
      horn.rotation.x = side * 0.65;
      horn.rotation.z = 0.22;
      horn.castShadow = true;
      cowRoot.add(horn);
    });

    // 4 Legs + Hooves seated on board
    const legCoords: Array<[number, number]> = [
      [0.68, 0.3],
      [0.68, -0.3],
      [-0.72, 0.3],
      [-0.72, -0.3],
    ];
    legCoords.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.085, 0.86, 14),
        baseHideMat
      );
      leg.position.set(lx, 0.45, lz);
      leg.castShadow = true;
      cowRoot.add(leg);

      const hoof = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.1, 0.1, 14),
        hoofMat
      );
      hoof.position.set(lx, 0.05, lz);
      hoof.castShadow = true;
      cowRoot.add(hoof);
    });

    // Tail
    const tail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.025, 0.68, 10),
      baseHideMat
    );
    tail.position.set(-1.34, 0.94, 0);
    tail.rotation.z = -0.25;
    tail.castShadow = true;
    cowRoot.add(tail);

    cutGroup.add(cowRoot);
  } else {
    // 4-Slab Scored Pork Belly on Wooden Board with Woven Linen Cloth (matching image_cc82d1a8.png)
    const assembly = new THREE.Group();

    const woodTex = createWoodBoardTexture(maxAnisotropy);
    const woodMat = new THREE.MeshPhysicalMaterial({
      map: woodTex,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.16,
      clearcoatRoughness: 0.35,
      wireframe,
    });

    // Wooden cutting board with left handle notch matching the reference screenshot
    const bw = 1.76;
    const bd = 1.24;
    const boardShape = new THREE.Shape();
    boardShape.moveTo(-bw, -bd + 0.06);
    boardShape.quadraticCurveTo(-bw, -bd, -bw + 0.06, -bd);
    boardShape.lineTo(bw - 0.06, -bd);
    boardShape.quadraticCurveTo(bw, -bd, bw, -bd + 0.06);
    boardShape.lineTo(bw, bd - 0.06);
    boardShape.quadraticCurveTo(bw, bd, bw - 0.06, bd);
    boardShape.lineTo(-bw + 0.06, bd);
    boardShape.quadraticCurveTo(-bw, bd, -bw, bd - 0.06);
    boardShape.lineTo(-bw, 0.36);
    boardShape.lineTo(-bw + 0.18, 0.32);
    boardShape.quadraticCurveTo(-bw + 0.24, 0.02, -bw + 0.16, -0.32);
    boardShape.lineTo(-bw, -0.36);
    boardShape.closePath();

    const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.025,
      bevelThickness: 0.025,
    });
    boardGeo.center();
    boardGeo.rotateX(-Math.PI / 2);
    normalizePlanarTopUVs(boardGeo);
    const boardMesh = new THREE.Mesh(boardGeo, woodMat);
    boardMesh.position.y = 0.095;
    boardMesh.castShadow = true;
    boardMesh.receiveShadow = true;
    assembly.add(boardMesh);

    // Textured linen kitchen cloth folded under the board & draped on left/right edges
    const clothTex = createLinenClothTexture(maxAnisotropy);
    const clothMat = new THREE.MeshStandardMaterial({
      map: clothTex,
      bumpMap: clothTex,
      bumpScale: 0.032,
      roughness: 0.88,
      metalness: 0.0,
      wireframe,
    });

    const rightClothShape = new THREE.Shape();
    rightClothShape.moveTo(-0.22, -0.96);
    rightClothShape.quadraticCurveTo(0.24, -0.82, 0.28, -0.2);
    rightClothShape.quadraticCurveTo(0.32, 0.45, 0.22, 0.92);
    rightClothShape.lineTo(-0.22, 0.88);
    rightClothShape.closePath();
    const rightClothGeo = new THREE.ExtrudeGeometry(rightClothShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    rightClothGeo.center();
    rightClothGeo.rotateX(-Math.PI / 2);
    const rightCloth = new THREE.Mesh(rightClothGeo, clothMat);
    rightCloth.position.set(1.86, 0.06, -0.14);
    rightCloth.rotation.z = -0.18;
    rightCloth.castShadow = true;
    rightCloth.receiveShadow = true;
    assembly.add(rightCloth);

    const leftClothShape = new THREE.Shape();
    leftClothShape.moveTo(-0.28, -0.22);
    leftClothShape.quadraticCurveTo(-0.36, 0.08, -0.2, 0.34);
    leftClothShape.lineTo(0.18, 0.24);
    leftClothShape.lineTo(0.16, -0.24);
    leftClothShape.closePath();
    const leftClothGeo = new THREE.ExtrudeGeometry(leftClothShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    });
    leftClothGeo.center();
    leftClothGeo.rotateX(-Math.PI / 2);
    const leftCloth = new THREE.Mesh(leftClothGeo, clothMat);
    leftCloth.position.set(-1.92, 0.04, 0.68);
    leftCloth.rotation.y = 0.22;
    leftCloth.castShadow = true;
    leftCloth.receiveShadow = true;
    assembly.add(leftCloth);

    // Side cross-section 3-layer fat/meat material for the 4 thick pork belly slabs
    const sideWallMat = new THREE.MeshPhysicalMaterial({
      map: texture,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.36,
      bumpMap: texture,
      bumpScale: 0.025,
      wireframe,
    });

    const slabConfigs = [
      { x: -1.24, z: -0.02, w: 0.36, h: 1.02, rotY: 0.02, bow: -0.04 },
      { x: -0.42, z: -0.04, w: 0.37, h: 1.0, rotY: -0.015, bow: 0.03 },
      { x: 0.4, z: 0.02, w: 0.34, h: 1.04, rotY: 0.01, bow: -0.025 },
      { x: 1.21, z: 0.01, w: 0.35, h: 1.05, rotY: -0.01, bow: 0.035 },
    ];

    const slabHeight = Math.max(0.18, targetHeight * 0.92);
    const slabBevel = THREE.MathUtils.clamp(slabHeight * 0.12, 0.02, 0.052);
    const slabCoreDepth = Math.max(0.03, slabHeight - slabBevel * 2);

    const boardBox = new THREE.Box3().setFromObject(boardMesh);
    const boardTopY = boardBox.max.y;

    slabConfigs.forEach((cfg, idx) => {
      const s = new THREE.Shape();
      s.moveTo(-cfg.w, -cfg.h + 0.14);
      s.quadraticCurveTo(-cfg.w * 0.9, -cfg.h, 0, -cfg.h);
      s.quadraticCurveTo(cfg.w * 0.92, -cfg.h, cfg.w, -cfg.h + 0.16);
      s.bezierCurveTo(cfg.w + cfg.bow, -cfg.h * 0.3, cfg.w - cfg.bow, cfg.h * 0.35, cfg.w * 0.94, cfg.h - 0.14);
      s.quadraticCurveTo(cfg.w * 0.65, cfg.h + 0.03, 0, cfg.h);
      s.quadraticCurveTo(-cfg.w * 0.72, cfg.h, -cfg.w * 0.95, cfg.h - 0.16);
      s.bezierCurveTo(-cfg.w - cfg.bow, cfg.h * 0.3, -cfg.w + cfg.bow, -cfg.h * 0.3, -cfg.w, -cfg.h + 0.14);

      const slabGeo = new THREE.ExtrudeGeometry(s, {
        depth: slabCoreDepth,
        bevelEnabled: true,
        bevelSegments: 6,
        steps: 4,
        bevelSize: slabBevel,
        bevelThickness: slabBevel,
      });
      slabGeo.center();
      slabGeo.rotateX(-Math.PI / 2);
      normalizePlanarTopUVs(slabGeo);
      applyPorkScoreRelief(slabGeo, idx);
      groundGeometryToZero(slabGeo);

      const { map: slabTopMap, bumpMap: slabBumpMap } = createSlabPhotoTextures(idx, maxAnisotropy);
      const topCapMat = new THREE.MeshPhysicalMaterial({
        map: slabTopMap,
        bumpMap: slabBumpMap,
        bumpScale: 0.048,
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.4,
        clearcoatRoughness: 0.22,
        wireframe,
      });

      const slabMesh = new THREE.Mesh(slabGeo, [topCapMat, sideWallMat]);
      slabMesh.position.set(cfg.x, boardTopY - 0.004, cfg.z);
      slabMesh.rotation.y = cfg.rotY;
      slabMesh.castShadow = true;
      slabMesh.receiveShadow = true;
      assembly.add(slabMesh);
    });

    cutGroup.add(assembly);
  }

  const box = new THREE.Box3().setFromObject(cutGroup);
  cutGroup.position.y = -box.min.y + 0.01;

  return texture;
}

export function MeatViewer3D({
  dict,
  requestedCut,
  onReserveThickness,
}: MeatViewer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cutType, setCutType] = useState<CutType3D>('belly');
  const [activeSource, setActiveSource] = useState<'builtin' | 'tripo'>('builtin');
  const [thickness, setThickness] = useState<number>(2.5);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('showcase');
  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [boardTexLoaded, setBoardTexLoaded] = useState<number>(0);

  const [customModelName, setCustomModelName] = useState<string | null>(null);
  const [customModelBuffer, setCustomModelBuffer] = useState<ArrayBuffer | null>(null);
  const [glbUrlInput, setGlbUrlInput] = useState<string>('');
  const [modelError, setModelError] = useState<string | null>(null);
  const [isLoadingModel, setIsLoadingModel] = useState<boolean>(false);

  const sceneRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    cutGroup: THREE.Group;
    hemiLight: THREE.HemisphereLight;
    keyLight: THREE.DirectionalLight;
    rimLight: THREE.PointLight;
    currentTexture: THREE.CanvasTexture | null;
    requestRender: () => void;
    isSoftwareGl: boolean;
    baseScale: number;
  } | null>(null);

  // Preload attached pork board & Hanwoo cow reference images for UV projection
  useEffect(() => {
    if (cachedPorkBoardImage?.complete && cachedPorkBoardImage.naturalWidth > 0) {
      setBoardTexLoaded((n) => n + 1);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        cachedPorkBoardImage = img;
        setBoardTexLoaded((n) => n + 1);
      };
      img.src = PORK_BOARD_REF_IMAGE;
    }

    if (cachedHanwooCowImage?.complete && cachedHanwooCowImage.naturalWidth > 0) {
      setBoardTexLoaded((n) => n + 1);
    } else {
      const cowImg = new Image();
      cowImg.crossOrigin = 'anonymous';
      cowImg.onload = () => {
        cachedHanwooCowImage = cowImg;
        setBoardTexLoaded((n) => n + 1);
      };
      cowImg.src = HANWOO_COW_REF_IMAGE;
    }
  }, []);

  // Sync external cut selection from product cards
  useEffect(() => {
    if (!requestedCut) return;
    setCutType(requestedCut.cut);
    setActiveSource('builtin');
  }, [requestedCut]);

  // Restore previously imported Tripo3D GLB from IndexedDB or try /models/<id>.glb
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await loadTripoModelBuffer();
      if (active && saved) {
        setCustomModelName(saved.name);
        setCustomModelBuffer(saved.buffer);
        setActiveSource('tripo');
        return;
      }
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}models/${TRIPO_MODEL_ID}.glb`);
        if (res.ok && res.headers.get('content-type')?.includes('model')) {
          const buf = await res.arrayBuffer();
          if (active && buf.byteLength > 0) {
            setCustomModelName(`${TRIPO_MODEL_ID}.glb`);
            setCustomModelBuffer(buf);
            setActiveSource('tripo');
          }
        }
      } catch {
        // No pre-bundled GLB file; procedural model remains active
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Initialize Three.js Studio Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111113);
    scene.fog = new THREE.FogExp2(0x111113, 0.032);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 3.4, 5.1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      pmremGenerator.dispose();
    } catch {
      setModelError('현재 브라우저 환경에서 3D WebGL 뷰어를 초기화할 수 없습니다.');
      return;
    }

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x292524, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(3.5, 6.5, 3.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 3.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xdc2626, 2.2, 12);
    rimLight.position.set(-3.2, 2.2, -2.5);
    scene.add(rimLight);

    // Grounded composite black slate butcher board
    const boardGroup = new THREE.Group();
    const slateTop = new THREE.Mesh(
      new THREE.CylinderGeometry(2.75, 2.82, 0.16, 56),
      new THREE.MeshStandardMaterial({
        color: 0x1c1917,
        roughness: 0.82,
        metalness: 0.08,
      })
    );
    slateTop.position.y = -0.08;
    slateTop.receiveShadow = true;

    const steelRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.03, 12, 64),
      new THREE.MeshStandardMaterial({
        color: 0x78716c,
        roughness: 0.32,
        metalness: 0.85,
      })
    );
    steelRim.rotation.x = Math.PI / 2;
    steelRim.position.y = -0.15;

    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(3.5, 48),
      new THREE.MeshBasicMaterial({
        color: 0x09090b,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.18;

    boardGroup.add(slateTop, steelRim, shadowPlane);
    scene.add(boardGroup);

    const cutGroup = new THREE.Group();
    scene.add(cutGroup);

    const initialTex = buildProceduralMeatCut(
      cutGroup,
      'belly',
      2.5,
      renderer.capabilities.getMaxAnisotropy(),
      false
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 8.8;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.25;
    controls.target.set(0, 0.35, 0);
    controls.update();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let running = true;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (!running) return;
      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    controls.addEventListener('change', requestRender);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
      frameId = requestAnimationFrame(tick);
    } else {
      controls.autoRotate = false;
      requestRender();
    }

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneRef.current = {
      renderer,
      scene,
      camera,
      controls,
      cutGroup,
      hemiLight,
      keyLight,
      rimLight,
      currentTexture: initialTex,
      requestRender,
      isSoftwareGl,
      baseScale: 1,
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && activeTag !== 'SELECT') {
          setDockOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      running = false;
      window.removeEventListener('keydown', handleKey);
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      disposeGroup(cutGroup);
      disposeGroup(boardGroup);
      sceneRef.current?.currentTexture?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  // Load either custom Tripo3D GLB or procedural raw meat cut
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;

    if (activeSource === 'tripo' && customModelBuffer) {
      let cancelled = false;
      setIsLoadingModel(true);
      setModelError(null);

      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

      const loader = new GLTFLoader();
      loader.setDRACOLoader(dracoLoader);

      loader.parse(
        customModelBuffer.slice(0),
        '',
        (gltf) => {
          if (cancelled) {
            dracoLoader.dispose();
            return;
          }
          disposeGroup(state.cutGroup);
          state.currentTexture?.dispose();
          state.currentTexture = null;

          const model = gltf.scene;
          model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;
              if (mesh.material) {
                const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                mats.forEach((m) => {
                  if ('wireframe' in m) {
                    (m as THREE.MeshStandardMaterial).wireframe = wireframe;
                  }
                  if ('envMapIntensity' in m) {
                    (m as THREE.MeshStandardMaterial).envMapIntensity = 1.15;
                  }
                });
              }
            }
          });

          // Normalize model size to fit cleanly on the 5.5-unit slate board
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxHorizontal = Math.max(size.x, size.z, size.y, 0.001);
          const targetSpan = 3.1;
          const normScale = targetSpan / maxHorizontal;
          state.baseScale = normScale;

          model.position.sub(center);
          state.cutGroup.add(model);

          // Apply thickness multiplier along Y for Tripo3D cuts as well
          const thicknessFactor = thickness / 2.5;
          state.cutGroup.scale.set(normScale, normScale * thicknessFactor, normScale);
          state.cutGroup.position.set(0, 0, 0);

          const fittedBox = new THREE.Box3().setFromObject(state.cutGroup);
          state.cutGroup.position.y = -fittedBox.min.y + 0.01;

          state.controls.target.set(0, Math.min(1.1, (fittedBox.max.y - fittedBox.min.y) * 0.45), 0);
          state.controls.update();
          state.requestRender();
          setIsLoadingModel(false);
          dracoLoader.dispose();
        },
        () => {
          if (!cancelled) {
            setModelError('GLB 파일을 읽을 수 없습니다. Tripo3D Studio에서 내보낸 .glb/.gltf 파일인지 확인해주세요.');
            setIsLoadingModel(false);
          }
          dracoLoader.dispose();
        }
      );

      return () => {
        cancelled = true;
      };
    }

    // Procedural fallback mode
    state.currentTexture?.dispose();
    state.currentTexture = buildProceduralMeatCut(
      state.cutGroup,
      cutType,
      thickness,
      state.renderer.capabilities.getMaxAnisotropy(),
      wireframe
    );
    state.controls.target.set(0, cutType === 'cow' ? 0.85 : 0.35, 0);
    state.controls.update();
    state.requestRender();
  }, [activeSource, customModelBuffer, cutType, thickness, wireframe, boardTexLoaded]);

  // Sync turntable rotation & lighting preset
  useEffect(() => {
    const state = sceneRef.current;
    if (!state) return;

    state.controls.autoRotate = state.isSoftwareGl ? false : autoRotate;

    if (lightingPreset === 'showcase') {
      state.hemiLight.intensity = 0.78;
      state.keyLight.color.setHex(0xfffbeb);
      state.keyLight.intensity = 1.55;
      state.rimLight.color.setHex(0xdc2626);
      state.rimLight.intensity = 2.2;
    } else if (lightingPreset === 'daylight') {
      state.hemiLight.intensity = 1.15;
      state.keyLight.color.setHex(0xffffff);
      state.keyLight.intensity = 1.75;
      state.rimLight.color.setHex(0xfef3c7);
      state.rimLight.intensity = 0.85;
    } else {
      state.hemiLight.intensity = 0.45;
      state.keyLight.color.setHex(0xfde68a);
      state.keyLight.intensity = 1.85;
      state.rimLight.color.setHex(0xef4444);
      state.rimLight.intensity = 2.8;
    }

    state.requestRender();
  }, [autoRotate, lightingPreset]);

  const handleLoadFile = async (file: File) => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.glb') && !lower.endsWith('.gltf')) {
      setModelError('Tripo3D에서 내보낸 .glb 또는 .gltf 파일을 선택해주세요.');
      return;
    }
    setModelError(null);
    const buffer = await file.arrayBuffer();
    setCustomModelName(file.name);
    setCustomModelBuffer(buffer);
    setActiveSource('tripo');
    await saveTripoModelBuffer(file.name, buffer);
  };

  const handleLoadUrl = async () => {
    const trimmed = glbUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      setModelError('https:// 로 시작하는 직접 .glb / .gltf 모델 URL을 입력해주세요.');
      return;
    }
    if (trimmed.includes('studio.tripo3d.ai/3d-model/')) {
      setModelError(
        'Tripo3D 웹페이지 링크는 직접 임베드가 차단됩니다. 상단 "Tripo3D 원본 열기"에서 Export → GLB로 내려받은 파일을 드래그&드롭하거나 직접 .glb 파일 URL을 입력해주세요.'
      );
      return;
    }
    setModelError(null);
    setIsLoadingModel(true);
    try {
      const res = await fetch(trimmed);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = await res.arrayBuffer();
      const fileName = trimmed.split('/').pop()?.split('?')[0] || 'tripo-model.glb';
      setCustomModelName(fileName);
      setCustomModelBuffer(buffer);
      setActiveSource('tripo');
      await saveTripoModelBuffer(fileName, buffer);
    } catch {
      setModelError('해당 URL에서 GLB 모델을 불러올 수 없습니다 (CORS 또는 잘못된 경로). .glb 파일을 직접 업로드해주세요.');
      setIsLoadingModel(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleLoadFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleLoadFile(file);
    }
  };

  const handleResetToBuiltin = async () => {
    setActiveSource('builtin');
    setCustomModelBuffer(null);
    setCustomModelName(null);
    setModelError(null);
    await clearTripoModelBuffer();
  };

  const handleResetCamera = () => {
    const state = sceneRef.current;
    if (!state) return;
    state.camera.position.set(0, 3.4, 5.1);
    state.controls.target.set(0, 0.35, 0);
    state.controls.update();
    state.requestRender();
  };

  const activeMeta = CUT_META[cutType];

  return (
    <section id="viewer3d" className="py-16 sm:py-20 bg-stone-950 text-white border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="text-xs font-semibold tracking-wider text-red-400">
            3D Raw Meat Studio · Tripo3D GLB &amp; Interactive Cut Inspection
          </p>
          <h3 className="text-2xl sm:text-3xl font-black mt-2 spooky-font text-balance">
            {dict.title_3d_viewer}
          </h3>
          <p className="text-stone-400 mt-2 text-sm font-medium">{dict.desc_3d_viewer}</p>
        </div>

        {/* Tripo3D Studio Connection & GLB Loader Bar */}
        <div className="mb-4 bg-stone-900 border border-stone-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveSource('builtin');
                  setCutType('belly');
                  handleResetCamera();
                }}
                className="w-14 h-11 rounded-xl overflow-hidden border border-stone-700 hover:border-amber-400 shrink-0 cursor-pointer transition"
                title="첨부 칼집 통삼겹 도마 3D 모델 보기"
              >
                <img
                  src={PORK_BOARD_REF_IMAGE}
                  alt="칼집 통삼겹 4덩이 도마 3D 모델"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
              <div>
                <p className="text-xs sm:text-sm font-bold text-white flex flex-wrap items-center gap-2">
                  <span>
                    {activeSource === 'tripo' && customModelName
                      ? `Tripo3D 모델 적용됨: ${customModelName}`
                      : `칼집 통삼겹 3D 도마 모델 & Tripo3D (${TRIPO_MODEL_ID.slice(0, 8)}) 연동`}
                  </span>
                </p>
                <p className="text-xs text-stone-400 mt-0.5">
                  첨부된 칼집 통삼겹 도마 3D가 기본 로드되며, Tripo3D <strong className="text-stone-200">Export → GLB</strong> 파일을 화면에 드래그&amp;드롭해도 360° 입체 모델로 교체됩니다.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveSource('builtin');
                  setCutType('belly');
                  handleResetCamera();
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Box className="w-3.5 h-3.5" />
                <span>도마 3D 보기</span>
              </button>

              <a
                href={TRIPO_STUDIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-100 text-xs font-bold inline-flex items-center gap-1.5 transition whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                <span>Tripo3D 원본 열기</span>
              </a>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>GLB 모델 불러오기</span>
              </button>

              {customModelBuffer && (
                <button
                  type="button"
                  onClick={handleResetToBuiltin}
                  className="px-3 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                  title="저장된 Tripo3D 모델 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>모델 삭제</span>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Direct .glb URL Loader */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-stone-800">
            <input
              type="url"
              value={glbUrlInput}
              onChange={(e) => setGlbUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleLoadUrl();
                }
              }}
              placeholder="직접 .glb / .gltf 파일 URL이 있다면 붙여넣으세요 (예: https://.../meat.glb)"
              className="flex-1 bg-stone-950 border border-stone-700 focus:border-red-500 rounded-xl px-3.5 py-2 text-xs text-stone-100 placeholder:text-stone-500 outline-none"
            />
            <button
              type="button"
              onClick={() => void handleLoadUrl()}
              className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-stone-700 text-xs font-bold text-stone-100 transition cursor-pointer whitespace-nowrap"
            >
              GLB URL 적용
            </button>
          </div>
        </div>

        {modelError && (
          <div className="mb-4 bg-red-950/80 border border-red-700 text-red-200 text-xs font-semibold px-4 py-3 rounded-xl">
            {modelError}
          </div>
        )}

        {/* Dedicated Unobstructed 3D Viewport with Drag-Drop GLB & Collapsible Bottom Dock */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={handleDrop}
          className={`relative rounded-3xl overflow-hidden border bg-stone-900 shadow-2xl h-[540px] sm:h-[600px] transition-colors ${
            isDraggingFile ? 'border-amber-400 ring-2 ring-amber-400/50' : 'border-stone-800'
          }`}
        >
          {/* Isolated WebGL container */}
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* Drag & Drop Overlay */}
          {isDraggingFile && (
            <div className="absolute inset-0 bg-stone-950/85 border-2 border-dashed border-amber-400 flex flex-col items-center justify-center z-20 pointer-events-none">
              <Upload className="w-10 h-10 text-amber-300 mb-2" />
              <p className="text-base font-black text-white">여기에 Tripo3D .glb 파일을 놓으세요</p>
              <p className="text-xs text-stone-300 mt-1">즉시 스튜디오 조명과 함께 360° 입체 모델로 로드됩니다</p>
            </div>
          )}

          {/* Loading Indicator */}
          {isLoadingModel && (
            <div className="absolute inset-0 bg-stone-950/75 flex items-center justify-center z-20 pointer-events-none">
              <p className="text-sm font-bold text-amber-300">3D GLB 모델 불러오는 중...</p>
            </div>
          )}

          {/* Top-Left Spec Badge (solid rgba surface, zero backdrop-blur over WebGL) */}
          <div className="absolute top-4 left-4 bg-stone-950/90 border border-stone-700 px-3.5 py-2 rounded-xl pointer-events-none max-w-[260px] sm:max-w-xs">
            <span className="text-xs font-bold text-amber-300 block truncate">
              {activeSource === 'tripo' && customModelName
                ? `Tripo3D · ${customModelName}`
                : activeMeta.badge}
            </span>
            <span className="text-[11px] text-stone-400 tabular-nums block">
              {thickness.toFixed(1)} cm · 마우스/터치 360° 회전 · 확대/축소
            </span>
          </div>

          {/* Top-Right Studio Toolbar */}
          <div className="absolute top-4 right-4 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRotate((prev) => !prev)}
              className={`px-2.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1 transition cursor-pointer ${
                autoRotate
                  ? 'bg-red-700 border-red-500 text-white'
                  : 'bg-stone-950/90 border-stone-700 text-stone-200 hover:bg-stone-800'
              }`}
              title="자동 회전 전환"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden md:inline">턴테이블</span>
            </button>

            <button
              type="button"
              onClick={() => setWireframe((prev) => !prev)}
              className={`px-2.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1 transition cursor-pointer ${
                wireframe
                  ? 'bg-amber-600 border-amber-400 text-white'
                  : 'bg-stone-950/90 border-stone-700 text-stone-200 hover:bg-stone-800'
              }`}
              title="메시 와이어프레임 보기"
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">메시</span>
            </button>

            <button
              type="button"
              onClick={handleResetCamera}
              className="bg-stone-950/90 hover:bg-stone-800 border border-stone-700 text-stone-200 px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
              title="시점 초기화"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">초기화</span>
            </button>
          </div>

          {/* Collapsible Bottom Control Dock */}
          <div
            className="absolute bottom-4 left-1/2 w-[min(920px,calc(100%-24px))] flex flex-col items-center transition-transform duration-200"
            style={{
              transform: dockOpen ? 'translate(-50%, 0)' : 'translate(-50%, calc(100% - 36px))',
            }}
          >
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              className="bg-stone-950/95 hover:bg-stone-800 border border-b-0 border-stone-700 text-stone-200 px-4 py-1.5 rounded-t-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> 컨트롤 접기
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> 세절 · 조명 컨트롤 열기
                </>
              )}
            </button>

            <div className="w-full bg-stone-950/95 border border-stone-700 rounded-2xl p-4 sm:p-5 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Built-in Cut Selector / Custom Model Indicator */}
              <div className="md:col-span-4 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-stone-400">{dict.label_3d_choose_cut}</span>
                  <div className="flex gap-1">
                    {(['showcase', 'daylight', 'dramatic'] as LightingPreset[]).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setLightingPreset(preset)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                          lightingPreset === preset
                            ? 'bg-amber-500 text-stone-950'
                            : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                        }`}
                      >
                        {preset === 'showcase' ? '쇼케이스' : preset === 'daylight' ? '자연광' : '스포트'}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  className={`grid gap-1.5 ${
                    customModelBuffer ? 'grid-cols-5' : 'grid-cols-4'
                  }`}
                >
                  {customModelBuffer && (
                    <button
                      type="button"
                      onClick={() => setActiveSource('tripo')}
                      className={`py-2 px-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                        activeSource === 'tripo'
                          ? 'bg-amber-600 text-white border border-amber-400'
                          : 'bg-stone-900 text-amber-300 border border-stone-700 hover:bg-stone-800'
                      }`}
                    >
                      Tripo3D
                    </button>
                  )}
                  {(['belly', 'ribeye', 'tbone', 'cow'] as CutType3D[]).map((cut) => (
                    <button
                      key={cut}
                      type="button"
                      onClick={() => {
                        setActiveSource('builtin');
                        setCutType(cut);
                      }}
                      className={`py-2 px-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                        activeSource === 'builtin' && cutType === cut
                          ? 'bg-red-700 text-white border border-red-500'
                          : 'bg-stone-900 text-stone-300 border border-stone-700 hover:bg-stone-800'
                      }`}
                    >
                      {CUT_META[cut].buttonLabel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Thickness Slider */}
              <div className="md:col-span-5 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-stone-400">{dict.label_3d_thickness}</span>
                  <span className="font-bold text-amber-300 tabular-nums">
                    {thickness.toFixed(1)} cm
                  </span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={5.0}
                  step={0.5}
                  value={thickness}
                  onChange={(e) => setThickness(parseFloat(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer"
                  aria-label={dict.label_3d_thickness}
                />
                <div className="flex justify-between text-[10px] text-stone-500 tabular-nums">
                  <span>1.0cm 로스</span>
                  <span>2.5cm 구이/스테이크</span>
                  <span>5.0cm 통바베큐</span>
                </div>
              </div>

              {/* Direct Reserve CTA */}
              <div className="md:col-span-3">
                <button
                  type="button"
                  onClick={() => onReserveThickness(cutType, thickness)}
                  className="w-full bg-red-700 hover:bg-red-600 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Scissors className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{dict.btn_3d_reserve_now}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Metadata Strip Below Viewport */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-stone-900/80 border border-stone-800 rounded-2xl p-4">
          <div className="flex items-center justify-between md:block">
            <span className="text-stone-400 block">3D 모델 / 부위 구조</span>
            <span className="text-amber-300 font-semibold mt-0.5 block">
              {activeSource === 'tripo' && customModelName
                ? `Tripo3D 정밀 메시 (${customModelName})`
                : activeMeta.anatomy}
            </span>
          </div>
          <div className="flex items-center justify-between md:block">
            <span className="text-stone-400 block">지원 3D 포맷 · 조명</span>
            <span className="text-stone-200 font-semibold mt-0.5 block">
              GLB / GLTF (Draco 압축 지원) · PBR 스튜디오 환경광
            </span>
          </div>
          <div className="flex items-center justify-between md:block">
            <span className="text-stone-400 block">보관 · 선도 기준</span>
            <span className="text-red-300 font-semibold mt-0.5 block">
              1℃ 저온 숙성 · 당일 도축 100% 생원육
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
