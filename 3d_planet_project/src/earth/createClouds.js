import * as THREE from '../../vendor/three.module.js';
import { createCloudTexture } from './proceduralTextures.js';

export function createClouds() {
  const geometry = new THREE.SphereGeometry(1.014, 128, 64);
  const material = new THREE.MeshStandardMaterial({
    map: createCloudTexture(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    roughness: 1
  });

  return new THREE.Mesh(geometry, material);
}
