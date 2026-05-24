import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { createEarth } from './earth/createEarth.js';
import { createAtmosphere } from './earth/createAtmosphere.js';
import { createClouds } from './earth/createClouds.js';
import { createStars } from './earth/createStars.js';
import { setupUiControls } from './ui/setupUiControls.js';
import { resizeRendererToCanvas } from './utils/resizeRenderer.js';

const canvas = document.querySelector('#earth-canvas');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02040b);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
const defaultCameraPosition = getDefaultCameraPosition(window.innerWidth / window.innerHeight);
camera.position.copy(defaultCameraPosition);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 2.2;
controls.maxDistance = 7;
controls.rotateSpeed = 0.52;
controls.zoomSpeed = 0.8;

const earthGroup = new THREE.Group();
scene.add(earthGroup);

const earth = createEarth();
const clouds = createClouds();
const atmosphere = createAtmosphere();
const stars = createStars();

earthGroup.add(earth);
earthGroup.add(clouds);
scene.add(atmosphere);
scene.add(stars);

const sunlight = new THREE.DirectionalLight(0xffffff, 3.1);
sunlight.position.set(4, 2, 5);
scene.add(sunlight);

const softFill = new THREE.HemisphereLight(0x8fb9ff, 0x091126, 0.9);
scene.add(softFill);

const state = {
  paused: false,
  cloudsVisible: true,
  atmosphereVisible: true,
  starsVisible: true
};

setupUiControls({
  state,
  clouds,
  atmosphere,
  stars,
  resetView() {
    camera.position.copy(defaultCameraPosition);
    controls.target.set(0, 0, 0);
    controls.update();
    earthGroup.rotation.set(0, 0, 0);
  }
});

function animate() {
  requestAnimationFrame(animate);

  if (resizeRendererToCanvas(renderer)) {
    const canvasElement = renderer.domElement;
    const wasAtDefaultView = camera.position.distanceTo(defaultCameraPosition) < 0.1;
    camera.aspect = canvasElement.clientWidth / canvasElement.clientHeight;
    camera.updateProjectionMatrix();
    defaultCameraPosition.copy(getDefaultCameraPosition(camera.aspect));

    if (wasAtDefaultView) {
      camera.position.copy(defaultCameraPosition);
      controls.update();
    }
  }

  if (!state.paused) {
    earthGroup.rotation.y += 0.0016;
    clouds.rotation.y += 0.0008;
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

function getDefaultCameraPosition(aspect) {
  if (aspect < 0.7) {
    return new THREE.Vector3(0, 0.44, 5.75);
  }

  if (aspect < 1) {
    return new THREE.Vector3(0, 0.55, 4.8);
  }

  return new THREE.Vector3(0, 0.65, 4.1);
}
