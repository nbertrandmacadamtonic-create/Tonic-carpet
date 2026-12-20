import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const url = new URL('./discover-relief3d.glb', import.meta.url).href;
let sourcePromise;

function source() {
  return sourcePromise ??= new Promise((resolve, reject) => {
    new GLTFLoader().load(url, gltf => resolve(gltf.scene), undefined, reject);
  }).catch(error => { sourcePromise = null; throw error; });
}

export async function makeButton() {
  const model = (await source()).clone(true);
  const unwanted = [];
  model.traverse(object => {
    if (object.isCamera || object.isLight) unwanted.push(object);
  });
  unwanted.forEach(object => object.parent?.remove(object));
  model.rotation.x = Math.PI / 2; // The Blender coin faces the AR camera.
  const button = new THREE.Group();
  button.add(model);
  return button;
}

export function mountPreview(button) {
  let disposed = false, frame = 0, renderer;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.15, 2.15, 2.15, -2.15, .1, 20);
  camera.position.z = 6;
  scene.add(new THREE.AmbientLight(0xffffff, 2));
  const key = new THREE.DirectionalLight(0xffedc8, 2.3);
  key.position.set(-2, 3, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9fe5ee, .9);
  fill.position.set(3, -2, 4);
  scene.add(fill);
  makeButton().then(model => {
    if (disposed) return;
    scene.add(model);
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setSize(160, 160, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.className = 'tcDiscover3DCanvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    button.append(renderer.domElement);
    button.classList.add('tcDiscover3DReady');
    const render = time => {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      if (document.hidden || !button.isConnected) return;
      model.rotation.y = -2 * Math.PI * ((time / 8000) % 1);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(render);
  }).catch(error => console.warn('Bouton Découvrir 3D', error));
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    renderer?.dispose();
    renderer?.domElement.remove();
    button.classList.remove('tcDiscover3DReady');
  };
}
