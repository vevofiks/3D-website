// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xfefdfd);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
});

renderer.setClearColor(0xffffff, 1);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.physicallyCorrectLights = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 2.5;

document.querySelector(".model").appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 3);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 1);
mainLight.position.set(5, 10, 7.5);
scene.add(mainLight);

const fillLight = new THREE.DirectionalLight(0xffffff, 3);
fillLight.position.set(-5, 0, -5);
scene.add(fillLight);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffffff, 2);
hemiLight.position.set(0, 25, 0);
scene.add(hemiLight);

function playInitanimation(baseScale = 1.4) {
  if (!model) return;

  // Reset model scale (in case it's zero)
  model.scale.set(0.01, 0.01, 0.01);
  model.position.set(0, 0, 0);

  // GSAP timeline for smooth pop-up animation with larger scale
  const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

  tl.to(model.scale, {
    x: baseScale,
    y: baseScale,
    z: baseScale,
    duration: 1.5,
  })
  .to(model.rotation, {
    y: Math.PI * 2,
    duration: 3,
    ease: "power1.inOut",
  }, "<"); // run with the scale animation
}


let model;

// Start animation loop immediately
function basicAnimate() {
  renderer.render(scene, camera);
  requestAnimationFrame(basicAnimate);
}
basicAnimate();

// Check if GLTFLoader is available
if (typeof THREE === 'undefined' || !THREE.GLTFLoader) {
  console.error("GLTFLoader is not available. Make sure the GLTFLoader script is loaded before script.js");
} else {
  // Initialize GLTFLoader
  const loader = new THREE.GLTFLoader();

// Load the model with error handling
  loader.load(
    "./assets/monster_can.glb",
    // Success callback
    function (gltf) {
      console.log("Model loaded successfully!");
      model = gltf.scene;

      model.traverse((node) => {
        if (node.isMesh && node.material) {
          node.material.metalness = 0.3;
          node.material.roughness = 0.7;
          node.material.envMapIntensity = 1.5;
          node.castShadow = true;
          node.receiveShadow = true;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);
      scene.add(model);

      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      
      // Increase model size - make it medium/larger
      const baseScale = 1.4; // Increased from 1.0 to make it larger
      camera.position.z = maxDim * 2.2;

      // Set initial scale to 0 for entrance animation
      model.scale.set(0, 0, 0);

      playInitanimation(baseScale);
      cancelAnimationFrame(basicAnimate);
      basicAnimate()
      // Store initial values for scroll animations
      const initialY = 0;
      const initialZ = camera.position.z;
    },
    // Progress callback
    function (xhr) {
      if (xhr.lengthComputable) {
        const percentComplete = (xhr.loaded / xhr.total) * 100;
        console.log("Model loading: " + Math.round(percentComplete) + "%");
      }
    },
    // Error callback
    function (error) {
      console.error("Error loading model:", error);
      console.error("Make sure the file path is correct and the server allows loading local files.");
      console.error("TIP: If opening file:// directly, use a local server (e.g., 'python -m http.server' or VS Code Live Server)");
    }
  );
}
const floatAmplitude = 0.1;
const floatSpeed = 1.5;
const rotatingSpeed = 0.3;
let isFloating = true;
let currentScroll = 0;


const stickyHeight = window.innerHeight;
