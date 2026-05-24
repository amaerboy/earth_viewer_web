import * as THREE from '../../vendor/three.module.js';
import { fractalNoise2d } from '../utils/seededNoise.js';

const textureWidth = 1024;
const textureHeight = 512;

const continentSeeds = [
  { lon: 0.15, lat: 0.27, width: 0.2, height: 0.3, strength: 1.05 },
  { lon: 0.31, lat: -0.2, width: 0.16, height: 0.24, strength: 0.95 },
  { lon: 0.48, lat: 0.18, width: 0.28, height: 0.22, strength: 1.15 },
  { lon: 0.61, lat: -0.18, width: 0.17, height: 0.21, strength: 0.95 },
  { lon: 0.78, lat: 0.23, width: 0.23, height: 0.25, strength: 1.0 },
  { lon: 0.89, lat: -0.34, width: 0.18, height: 0.16, strength: 0.82 }
];

export function createEarthTextures() {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = textureWidth;
  colorCanvas.height = textureHeight;
  const colorContext = colorCanvas.getContext('2d');
  const colorImage = colorContext.createImageData(textureWidth, textureHeight);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = textureWidth;
  bumpCanvas.height = textureHeight;
  const bumpContext = bumpCanvas.getContext('2d');
  const bumpImage = bumpContext.createImageData(textureWidth, textureHeight);

  for (let y = 0; y < textureHeight; y += 1) {
    const v = y / (textureHeight - 1);
    const latitude = 0.5 - v;

    for (let x = 0; x < textureWidth; x += 1) {
      const u = x / (textureWidth - 1);
      const index = (y * textureWidth + x) * 4;
      const landAmount = getLandAmount(u, latitude);
      const iceAmount = getIceAmount(latitude, u);
      const terrainNoise = fractalNoise2d(u * 11.5, v * 5.8, 5, 0.52, 922);

      const ocean = mixColor([8, 38, 94], [18, 109, 160], clamp01(0.2 + terrainNoise * 0.7));
      const coast = mixColor([83, 128, 69], [167, 145, 80], terrainNoise);
      const highland = mixColor([51, 118, 56], [132, 101, 64], clamp01(terrainNoise * 1.1));
      const land = mixColor(coast, highland, smoothstep(0.5, 1, landAmount));
      const withLand = mixColor(ocean, land, smoothstep(0.49, 0.58, landAmount));
      const ice = [236, 246, 246];
      const finalColor = mixColor(withLand, ice, iceAmount);

      colorImage.data[index] = finalColor[0];
      colorImage.data[index + 1] = finalColor[1];
      colorImage.data[index + 2] = finalColor[2];
      colorImage.data[index + 3] = 255;

      const bumpValue = Math.round(88 + landAmount * 116 + iceAmount * 26);
      bumpImage.data[index] = bumpValue;
      bumpImage.data[index + 1] = bumpValue;
      bumpImage.data[index + 2] = bumpValue;
      bumpImage.data[index + 3] = 255;
    }
  }

  colorContext.putImageData(colorImage, 0, 0);
  bumpContext.putImageData(bumpImage, 0, 0);

  return {
    color: makeTexture(colorCanvas),
    bump: makeTexture(bumpCanvas)
  };
}

export function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = textureWidth;
  canvas.height = textureHeight;
  const context = canvas.getContext('2d');
  const image = context.createImageData(textureWidth, textureHeight);

  for (let y = 0; y < textureHeight; y += 1) {
    const v = y / (textureHeight - 1);
    const latitude = Math.abs(0.5 - v);

    for (let x = 0; x < textureWidth; x += 1) {
      const u = x / (textureWidth - 1);
      const index = (y * textureWidth + x) * 4;
      const broadBands = fractalNoise2d(u * 4.5, v * 7.5, 4, 0.58, 224);
      const wisps = fractalNoise2d(u * 21 + broadBands * 0.22, v * 13, 5, 0.54, 618);
      const cloudShape = smoothstep(0.48, 0.84, broadBands * 0.54 + wisps * 0.58);
      const equatorOpening = smoothstep(0.02, 0.46, latitude);
      const opacity = Math.round(210 * cloudShape * (0.55 + equatorOpening * 0.45));

      image.data[index] = 255;
      image.data[index + 1] = 255;
      image.data[index + 2] = 255;
      image.data[index + 3] = opacity;
    }
  }

  context.putImageData(image, 0, 0);
  return makeTexture(canvas);
}

function getLandAmount(u, latitude) {
  let score = 0;

  for (const continent of continentSeeds) {
    const dx = wrapDistance(u, continent.lon) / continent.width;
    const dy = (latitude - continent.lat) / continent.height;
    const distance = Math.sqrt(dx * dx + dy * dy);
    score = Math.max(score, (1 - distance) * continent.strength);
  }

  const ridgeNoise = fractalNoise2d(u * 8.5, latitude * 4.2 + 10, 5, 0.56, 177);
  const detailNoise = fractalNoise2d(u * 24, latitude * 11 + 20, 3, 0.5, 411);
  return clamp01(score + ridgeNoise * 0.34 + detailNoise * 0.13 - 0.25);
}

function getIceAmount(latitude, u) {
  const polar = smoothstep(0.36, 0.49, Math.abs(latitude));
  const brokenEdge = fractalNoise2d(u * 14, latitude * 7, 3, 0.55, 751);
  return clamp01(polar * (0.72 + brokenEdge * 0.34));
}

function makeTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function wrapDistance(a, b) {
  const direct = Math.abs(a - b);
  return Math.min(direct, 1 - direct);
}

function mixColor(a, b, amount) {
  const t = clamp01(amount);
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t)
  ];
}

function smoothstep(edge0, edge1, value) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}
