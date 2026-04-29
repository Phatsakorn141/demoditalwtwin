import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

// UI
const nodeSelect = document.getElementById('nodeSelect');
const slider = document.getElementById('slider');

let nodes = {};
let targetPart = null;
let model;
let originalMaterial = null;
let highlightedObject = null;
// scene
const scene = new THREE.Scene();

// camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
camera.position.set(0, 5, 20);

// renderer
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// controls
const controls = new OrbitControls(camera, renderer.domElement);

// light
const light1 = new THREE.DirectionalLight(0xffffff, 1);
light1.position.set(5, 5, 5);
scene.add(light1);

const light2 = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(light2);

// loader
const loader = new GLTFLoader();

loader.load('robotic_arm.glb', (gltf) => {
  model = gltf.scene;
  scene.add(model);

  console.log("โหลดโมเดลแล้ว");

  model.traverse((child, index) => {
    const name = child.name || "node_" + index;

    // เก็บทุก node
    nodes[name] = child;

    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    nodeSelect.appendChild(option);

    console.log("node:", name);
  });
});

// select node
nodeSelect.addEventListener('change', () => {
  const selectedName = nodeSelect.value;

  // 🔁 คืนค่าสีเก่า
  if (highlightedObject && originalMaterial) {
    highlightedObject.material = originalMaterial;
  }

  targetPart = nodes[selectedName];

  if (!targetPart) return;

  let mesh = null;

  // 🔥 รองรับทั้ง mesh และ group
  if (targetPart.isMesh) {
    mesh = targetPart;
  } else {
    targetPart.traverse((child) => {
      if (child.isMesh && !mesh) {
        mesh = child;
      }
    });
  }

  if (mesh) {
    originalMaterial = mesh.material;
    highlightedObject = mesh;

    mesh.material = new THREE.MeshStandardMaterial({
      color: 0xff0000
    });
  }

  console.log("เลือก:", selectedName);
});

// slider control
slider.addEventListener('input', () => {
  if (targetPart) {
    targetPart.rotation.y = parseFloat(slider.value);
  }
});

// animate
function animate() {
  requestAnimationFrame(animate);

  controls.update();
  renderer.render(scene, camera);
}

animate();