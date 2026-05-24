import * as THREE from '../../vendor/three.module.js';
import { makeRandom } from '../utils/seededRandom.js';

export function createStars() {
  const random = makeRandom(29831);
  const starCount = 1400;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);

  for (let index = 0; index < starCount; index += 1) {
    const radius = 38 + random() * 28;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    const positionIndex = index * 3;

    positions[positionIndex] = radius * Math.sin(phi) * Math.cos(theta);
    positions[positionIndex + 1] = radius * Math.cos(phi);
    positions[positionIndex + 2] = radius * Math.sin(phi) * Math.sin(theta);

    const warmth = random();
    colors[positionIndex] = 0.72 + warmth * 0.28;
    colors[positionIndex + 1] = 0.78 + warmth * 0.2;
    colors[positionIndex + 2] = 0.9 + random() * 0.1;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.08,
    vertexColors: true,
    sizeAttenuation: true,
    depthWrite: false
  });

  return new THREE.Points(geometry, material);
}
