/**
 * Main Application & 3D Voxelverse Engine
 * Sets up Three.js scene, cinematic lighting, characters, and UI controls.
 */

window.addEventListener('DOMContentLoaded', () => {
  // Container & Canvas
  const container = document.getElementById('canvas-container');
  const canvas = document.getElementById('viewport');

  // Scene Setup
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#F0EAE1'); // Soft warm morning atmosphere

  // Cinematic Perspective Camera
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(4.5, 4.8, 4.5);

  // WebGL Renderer with High Quality Shadows & Tone Mapping
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true // Required for canvas.captureStream
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputEncoding = THREE.sRGBEncoding;

  // ==========================================
  // CINEMATIC LIGHTING (07:30 MORNING SUNLIGHT)
  // ==========================================
  // 1. Ambient Warm Light
  const ambientLight = new THREE.AmbientLight('#FFF0DD', 0.65);
  scene.add(ambientLight);

  // 2. Primary Morning Golden Sunbeam (DirectionalLight)
  const sunLight = new THREE.DirectionalLight('#FFE6AD', 1.35);
  sunLight.position.set(12, 14, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 40;
  sunLight.shadow.camera.left = -10;
  sunLight.shadow.camera.right = 10;
  sunLight.shadow.camera.top = 10;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // 3. Soft Sky Fill Light
  const fillLight = new THREE.DirectionalLight('#CBE5FF', 0.45);
  fillLight.position.set(-8, 10, -6);
  scene.add(fillLight);

  // 4. Subtle Window Accent Rim Light
  const rimLight = new THREE.PointLight('#FFE0B2', 0.8, 15);
  rimLight.position.set(5.5, 4.0, 0);
  scene.add(rimLight);

  // Floating Dust Motes / Morning Sunlight particles
  const particleGeo = new THREE.BufferGeometry();
  const particleCount = 120;
  const particlePos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    particlePos[i] = (Math.random() - 0.5) * 12;
    particlePos[i + 1] = Math.random() * 5 + 0.5;
    particlePos[i + 2] = (Math.random() - 0.5) * 12;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: '#FFEAA7',
    size: 0.08,
    transparent: true,
    opacity: 0.5
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ==========================================
  // BUILD ENVIRONMENTS
  // ==========================================
  const envBedroom = VoxelWorld.buildBedroom();
  scene.add(envBedroom.group);

  const envDining = VoxelWorld.buildDiningRoom();
  scene.add(envDining.group);
  envDining.group.visible = false;

  // ==========================================
  // BUILD VOXELVERSE CHARACTERS
  // ==========================================
  const characters = {
    // Kiro (Indonesian teenager, cream shirt, blue jeans, casual sandals)
    kiro: new VoxelWorld.Character({
      name: 'Kiro',
      skinColor: '#DEAA88',
      hairColor: '#221C18',
      hairStyle: 'kiro',
      shirtColor: '#F5E6CA', // Kaus krem terang (bukan putih polos!)
      collarColor: '#E2CCA6',
      pantsColor: '#2B547E', // Celana jeans biru
      shoeColor: '#4A3525',  // Sandal kasual
      scale: 1.05
    }),

    // Mama (Warm Indonesian mother in elegant pastel daster)
    mama: new VoxelWorld.Character({
      name: 'Mama',
      skinColor: '#E2B092',
      hairColor: '#28201C',
      hairStyle: 'mama',
      shirtColor: '#E07A5F', // Daster coral peach
      collarColor: '#F4F1DE',
      pantsColor: '#D86B50',
      shoeColor: '#8D5B4C',
      scale: 1.0
    }),

    // Adik Laki-laki (Energetic little brother with pillow)
    boy: new VoxelWorld.Character({
      name: 'Adik laki-laki',
      skinColor: '#E5B597',
      hairColor: '#1E1B18',
      hairStyle: 'boy',
      shirtColor: '#F39C12', // Kaos kuning oranye ceria
      pantsColor: '#2C3E50', // Celana pendek biru navy
      shoeColor: '#34495E',
      scale: 0.85
    }),

    // Ayah (Father with polo, chinos, glasses, and neat mustache)
    dad: new VoxelWorld.Character({
      name: 'Ayah',
      skinColor: '#CFA07E',
      hairColor: '#1A1A1A',
      hairStyle: 'dad',
      shirtColor: '#5B7065', // Kemeja polo sage santai
      collarColor: '#475A50',
      pantsColor: '#D4C5A9', // Celana chinos khaki
      shoeColor: '#3D2B1F',
      hasGlasses: true,
      hasMustache: true,
      scale: 1.15
    }),

    // Adik Perempuan (Witty younger sister with cute pigtails)
    sis: new VoxelWorld.Character({
      name: 'Adik perempuan',
      skinColor: '#E8BC9E',
      hairColor: '#241E1A',
      hairStyle: 'sister',
      shirtColor: '#DDA0DD', // Baju lavender pastel
      collarColor: '#FFB6C1',
      pantsColor: '#4A6984',
      shoeColor: '#8E44AD',
      scale: 0.9
    })
  };

  // Add pillow prop to Adik laki-laki's hand
  const pillowProp = VoxelWorld.createVoxel(0.45, 0.7, 0.45, '#85C1E9', { roughness: 0.9 });
  pillowProp.position.set(0, -0.6, 0.2);
  characters.boy.rightArm.add(pillowProp);

  // Add characters to scene
  Object.values(characters).forEach(c => scene.add(c.root));

  // ==========================================
  // INITIALIZE DIRECTOR & RECORDER
  // ==========================================
  const director = new AnimationDirector(scene, camera, characters, envBedroom, envDining);
  const exporter = new VideoExporter(canvas, director);

  // ==========================================
  // UI REFERENCES & HOOKS
  // ==========================================
  const playBtn = document.getElementById('btn-play');
  const pauseBtn = document.getElementById('btn-pause');
  const muteBtn = document.getElementById('btn-mute');
  const exportBtn = document.getElementById('btn-export');
  const subtitleToggleBtn = document.getElementById('btn-subtitles');
  const subtitleBox = document.getElementById('subtitle-box');
  const speakerLabel = document.getElementById('speaker-label');
  const dialogueText = document.getElementById('dialogue-text');
  const titleCard = document.getElementById('title-card');
  const titleText = document.getElementById('title-text');
  const shotInfo = document.getElementById('shot-info');
  const progressFill = document.getElementById('progress-fill');
  const modalExport = document.getElementById('modal-export');
  const modalStatus = document.getElementById('export-status');
  const modalClose = document.getElementById('modal-close');

  let showSubtitles = false; // Default false per rule 7: "Jangan menampilkan teks dialog di layar"

  // Update Subtitle Box
  director.onSubtitleCallback = (speaker, text, isEnding = false) => {
    if (isEnding) {
      titleText.innerText = "BERSAMBUNG...";
      titleCard.classList.add('visible');
      return;
    }

    titleCard.classList.remove('visible');

    if (speaker && text && showSubtitles) {
      speakerLabel.innerText = speaker;
      dialogueText.innerText = `"${text}"`;
      subtitleBox.classList.add('visible');
    } else {
      subtitleBox.classList.remove('visible');
    }
  };

  // Update Shot Header & Progress
  director.onShotChangeCallback = (shot, idx, total) => {
    shotInfo.innerText = `${shot.title} (${idx + 1}/${total})`;
    const percent = ((idx + 1) / total) * 100;
    progressFill.style.width = `${percent}%`;

    // Highlight active scene button
    document.querySelectorAll('.scene-btn').forEach(btn => {
      const sNum = parseInt(btn.dataset.scene, 10);
      if (sNum === shot.sceneNum) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  };

  director.onCompleteCallback = () => {
    playBtn.style.display = 'inline-flex';
    pauseBtn.style.display = 'none';
  };

  // Play / Pause Buttons
  playBtn.addEventListener('click', () => {
    AudioEngine.init();
    director.play();
    playBtn.style.display = 'none';
    pauseBtn.style.display = 'inline-flex';
    document.getElementById('start-overlay').style.display = 'none';
  });

  pauseBtn.addEventListener('click', () => {
    director.pause();
    playBtn.style.display = 'inline-flex';
    pauseBtn.style.display = 'none';
  });

  // Scene Selection Buttons
  document.querySelectorAll('.scene-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      AudioEngine.init();
      const sceneNum = parseInt(btn.dataset.scene, 10);
      director.jumpToScene(sceneNum);
      playBtn.style.display = 'none';
      pauseBtn.style.display = 'inline-flex';
      document.getElementById('start-overlay').style.display = 'none';
    });
  });

  // Start Overlay Play
  document.getElementById('btn-start-big').addEventListener('click', () => {
    AudioEngine.init();
    director.play();
    playBtn.style.display = 'none';
    pauseBtn.style.display = 'inline-flex';
    document.getElementById('start-overlay').style.display = 'none';
  });

  // Subtitle Toggle
  subtitleToggleBtn.addEventListener('click', () => {
    showSubtitles = !showSubtitles;
    subtitleToggleBtn.classList.toggle('active', showSubtitles);
    if (!showSubtitles) {
      subtitleBox.classList.remove('visible');
    } else if (director.currentShot && director.currentShot.dialogue) {
      director.onSubtitleCallback(
        director.currentShot.dialogue.speaker,
        director.currentShot.dialogue.text
      );
    }
  });

  // Mute Audio Toggle
  muteBtn.addEventListener('click', () => {
    AudioEngine.init();
    const muted = AudioEngine.toggleMute();
    muteBtn.classList.toggle('muted', muted);
    muteBtn.querySelector('.icon').innerText = muted ? '🔇' : '🔊';
  });

  // Export MP4 Video Button
  exportBtn.addEventListener('click', () => {
    AudioEngine.init();
    modalExport.style.display = 'flex';
    modalStatus.innerText = "Merekam animasi PART 1 dari awal secara otomatis...";

    exporter.startExport(
      (prog) => {
        modalStatus.innerText = `Sedang merekam adegan... ${Math.round(prog * 100)}%`;
      },
      (filename, size) => {
        const sizeMb = (size / (1024 * 1024)).toFixed(1);
        modalStatus.innerHTML = `✅ <b>Ekspor Berhasil!</b><br>File <code>${filename}</code> (${sizeMb} MB) telah diunduh ke perangkat Anda.`;
      }
    );
  });

  modalClose.addEventListener('click', () => {
    modalExport.style.display = 'none';
  });

  // Window Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ==========================================
  // RENDER LOOP
  // ==========================================
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    // Update Tween.js transitions
    TWEEN.update();

    // Update Master Timeline
    director.update(delta);

    // Update Characters (blinking, breathing, talking)
    Object.values(characters).forEach(c => c.update(delta));

    // Subtle floating dust motes animation
    const positions = particleGeo.attributes.position.array;
    for (let i = 1; i < particleCount * 3; i += 3) {
      positions[i] -= delta * 0.12;
      if (positions[i] < 0.2) positions[i] = 5.2;
    }
    particleGeo.attributes.position.needsUpdate = true;

    // Render Scene
    renderer.render(scene, camera);
  }

  animate();
});
