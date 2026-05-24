import * as THREE from '../../vendor/three.module.js';
import { createEarthTextures } from './proceduralTextures.js';

export function createEarth() {
  const textures = createEarthTextures();
  const geometry = new THREE.SphereGeometry(1, 128, 64);
  const material = new THREE.MeshStandardMaterial({
    map: textures.color,
    bumpMap: textures.bump,
    bumpScale: 0.035,
    roughness: 0.82,
    metalness: 0.02
  });

  return new THREE.Mesh(geometry, material);
}
