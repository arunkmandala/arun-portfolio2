import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js";

const $ = (selector) => document.querySelector(selector);

// LOADING SCREEN
window.addEventListener("load", () => {
  gsap.to("#loader", {
    opacity: 0,
    duration: 1,
    delay: 1.3,
    onComplete: () => $("#loader").classList.add("hidden")
  });
});

// PHOTO FALLBACK
const profilePhoto = $("#profilePhoto");
const photoPlaceholder = $("#photoPlaceholder");

profilePhoto.addEventListener("load", () => {
  profilePhoto.style.display = "block";
  photoPlaceholder.style.display = "none";
});

profilePhoto.addEventListener("error", () => {
  profilePhoto.style.display = "none";
  photoPlaceholder.style.display = "grid";
});

// THREE.JS UNIVERSE
const canvas = $("#universe");

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050505, 0.035);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 11;

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const universe = new THREE.Group();
scene.add(universe);

// GOLD PARTICLE FIELD
const particleCount = 2200;
const positions = new Float32Array(particleCount * 3);

for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 40;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 25;
}

const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);

const particleMaterial = new THREE.PointsMaterial({
  color: 0xd9b45e,
  size: 0.035,
  transparent: true,
  opacity: 0.85,
  sizeAttenuation: true
});

const stars = new THREE.Points(particleGeometry, particleMaterial);
universe.add(stars);

// CENTRAL GOLDEN PLANET
const planetGeometry = new THREE.IcosahedronGeometry(1.2, 2);
const planetMaterial = new THREE.MeshStandardMaterial({
  color: 0x98702b,
  metalness: 0.85,
  roughness: 0.28,
  wireframe: true
});

const planet = new THREE.Mesh(planetGeometry, planetMaterial);
planet.position.set(3.4, 0.2, -2);
universe.add(planet);

// PLANET LIGHT
const pointLight = new THREE.PointLight(0xffc75e, 25, 15);
pointLight.position.set(3, 2, 2);
scene.add(pointLight);

const ambient = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambient);

// ORBITAL RINGS
const ringMaterial = new THREE.MeshBasicMaterial({
  color: 0xd9b45e,
  transparent: true,
  opacity: 0.35
});

const ringOne = new THREE.Mesh(
  new THREE.TorusGeometry(2, 0.008, 8, 180),
  ringMaterial
);
ringOne.position.copy(planet.position);
ringOne.rotation.x = 1.1;
ringOne.rotation.y = 0.5;
universe.add(ringOne);

const ringTwo = new THREE.Mesh(
  new THREE.TorusGeometry(2.6, 0.006, 8, 180),
  ringMaterial.clone()
);
ringTwo.position.copy(planet.position);
ringTwo.rotation.x = 0.7;
ringTwo.rotation.y = -0.4;
universe.add(ringTwo);

// SMALL SATELLITE
const satellite = new THREE.Mesh(
  new THREE.SphereGeometry(0.12, 24, 24),
  new THREE.MeshStandardMaterial({
    color: 0xf6d98e,
    metalness: 1,
    roughness: 0.2
  })
);
universe.add(satellite);

// MOUSE MOVEMENT
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

window.addEventListener("pointermove", (event) => {
  mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (event.clientY / window.innerHeight - 0.5) * 2;

  const glow = $(".cursor-glow");
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

function animate() {
  requestAnimationFrame(animate);

  targetX += (mouseX * 0.13 - targetX) * 0.025;
  targetY += (mouseY * 0.13 - targetY) * 0.025;

  universe.rotation.y = targetX;
  universe.rotation.x = targetY;

  stars.rotation.y += 0.00012;
  planet.rotation.y += 0.002;
  planet.rotation.x += 0.0007;

  const time = performance.now() * 0.0005;
  satellite.position.set(
    3.4 + Math.cos(time) * 2,
    0.2 + Math.sin(time) * 0.7,
    -2 + Math.sin(time) * 2
  );

  ringOne.rotation.z += 0.001;
  ringTwo.rotation.z -= 0.0007;

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// CINEMATIC SCROLL REVEALS
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      gsap.fromTo(
        entry.target,
        { opacity: 0, y: 45 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" }
      );
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".section").forEach(section => {
  section.style.opacity = "0";
  observer.observe(section);
});

// PHOTO 3D TILT
const portrait = $(".portrait-frame");

window.addEventListener("pointermove", (event) => {
  if (window.innerWidth < 800) return;

  const x = (event.clientX / window.innerWidth - 0.5) * 2;
  const y = (event.clientY / window.innerHeight - 0.5) * 2;

  portrait.style.transform =
    `rotateY(${-12 + x * 10}deg) rotateX(${5 - y * 8}deg)`;
});

// SOUND ENGINE
let soundEnabled = false;
let audioContext;

function playTone(frequency = 440, duration = 0.12) {
  if (!soundEnabled) return;

  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

$("#soundToggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  $("#soundToggle").textContent = soundEnabled ? "◉ SOUND ON" : "◉ SOUND OFF";

  if (soundEnabled) playTone(660, 0.2);
});

document.querySelectorAll("a, button").forEach(element => {
  element.addEventListener("click", () => playTone(520, 0.08));
});

// COMMAND CENTRE
const commandOverlay = $("#commandOverlay");

function openCommands() {
  commandOverlay.classList.add("open");
  playTone(500, 0.15);
}

function closeCommands() {
  commandOverlay.classList.remove("open");
}

$("#commandHint").addEventListener("click", openCommands);
$("#closeCommands").addEventListener("click", closeCommands);

commandOverlay.addEventListener("click", (event) => {
  if (event.target === commandOverlay) closeCommands();
});

document.querySelectorAll(".command-item").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);
    target?.scrollIntoView({ behavior: "smooth" });
    closeCommands();
  });
});

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "k" && !event.metaKey && !event.ctrlKey) {
    openCommands();
  }

  if (event.key === "Escape") closeCommands();
});

// VOICE CONTROL
const voiceButton = $("#voiceButton");
const voiceStatus = $("#voiceStatus");

function showVoiceStatus(message) {
  voiceStatus.textContent = message;
  voiceStatus.classList.add("show");

  clearTimeout(showVoiceStatus.timeout);
  showVoiceStatus.timeout = setTimeout(() => {
    voiceStatus.classList.remove("show");
  }, 3500);
}

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.continuous = false;
  recognition.interimResults = false;

  voiceButton.addEventListener("click", () => {
    showVoiceStatus("LISTENING... SPEAK NOW");
    recognition.start();
  });

  recognition.onresult = (event) => {
    const command = event.results[0][0].transcript.toLowerCase();
    showVoiceStatus(`HEARD: ${command}`);

    if (command.includes("home")) {
      $("#home").scrollIntoView({ behavior: "smooth" });
    } else if (command.includes("about") || command.includes("identity")) {
      $("#about").scrollIntoView({ behavior: "smooth" });
    } else if (command.includes("skill") || command.includes("toolkit")) {
      $("#skills").scrollIntoView({ behavior: "smooth" });
    } else if (command.includes("project") || command.includes("mission")) {
      $("#projects").scrollIntoView({ behavior: "smooth" });
    } else if (command.includes("contact")) {
      $("#contact").scrollIntoView({ behavior: "smooth" });
    } else if (command.includes("commands")) {
      openCommands();
    } else {
      showVoiceStatus("COMMAND NOT RECOGNIZED");
    }
  };

  recognition.onerror = () => {
    showVoiceStatus("VOICE ERROR — CHECK MICROPHONE PERMISSION");
  };

  recognition.onend = () => {
    voiceButton.textContent = "◎ TALK TO MY WORLD";
  };

  voiceButton.addEventListener("click", () => {
    voiceButton.textContent = "◎ LISTENING...";
  });
} else {
  voiceButton.addEventListener("click", () => {
    showVoiceStatus("VOICE NOT SUPPORTED — USE COMMAND CENTRE (K)");
  });
}

console.log("ARUN DIGITAL UNIVERSE INITIALIZED.");