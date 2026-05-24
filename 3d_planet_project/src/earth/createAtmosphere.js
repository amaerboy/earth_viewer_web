import * as THREE from '../../vendor/three.module.js';

export function createAtmosphere() {
  const geometry = new THREE.SphereGeometry(1.06, 128, 64);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec3 vNormal;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;

      void main() {
        float rim = pow(1.0 - abs(vNormal.z), 2.5);
        vec3 glow = vec3(0.25, 0.63, 1.0);
        gl_FragColor = vec4(glow, rim * 0.42);
      }
    `
  });

  return new THREE.Mesh(geometry, material);
}
