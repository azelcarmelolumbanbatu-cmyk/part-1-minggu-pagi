/**
 * 3D Voxelverse Character & Environment Generator for "Minggu Pagi Yang Kacau"
 * High quality voxel geometry with articulated limbs, facial expressions, and dynamic props.
 */

const VoxelWorld = (() => {
  // Shared materials cache to optimize performance
  const matCache = new Map();
  function getMaterial(color, roughness = 0.7, metalness = 0.1) {
    const key = `${color}_${roughness}_${metalness}`;
    if (!matCache.has(key)) {
      matCache.set(key, new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: roughness,
        metalness: metalness,
        flatShading: true
      }));
    }
    return matCache.get(key);
  }

  // Helper to create a single voxel block
  function createVoxel(w, h, d, color, opt = {}) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = getMaterial(color, opt.roughness || 0.65, opt.metalness || 0.05);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (opt.pos) mesh.position.set(opt.pos[0], opt.pos[1], opt.pos[2]);
    return mesh;
  }

  // ==========================================
  // CHARACTER BUILDER
  // ==========================================
  class Character {
    constructor(config) {
      this.config = config;
      this.name = config.name;
      this.root = new THREE.Group();
      this.root.name = config.name;

      this.blinkTimer = 0;
      this.blinkState = 0;
      this.isTalking = false;
      this.talkTime = 0;
      this.jawOpen = 0;
      this.currentEmotion = 'neutral';

      this.buildRig();
    }

    buildRig() {
      const c = this.config;
      const s = c.scale || 1.0;

      // Pelvis / Hips
      this.hips = new THREE.Group();
      this.hips.position.y = 1.0 * s;
      this.root.add(this.hips);

      // Torso
      this.torso = new THREE.Group();
      this.hips.add(this.torso);
      const torsoMesh = createVoxel(0.8 * s, 1.0 * s, 0.45 * s, c.shirtColor);
      torsoMesh.position.y = 0.5 * s;
      this.torso.add(torsoMesh);

      // Collar / Shirt detail
      if (c.collarColor) {
        const collar = createVoxel(0.4 * s, 0.15 * s, 0.48 * s, c.collarColor);
        collar.position.set(0, 0.95 * s, 0.02 * s);
        this.torso.add(collar);
      }

      // Neck & Head
      this.neck = new THREE.Group();
      this.neck.position.y = 1.0 * s;
      this.torso.add(this.neck);

      this.head = new THREE.Group();
      this.head.position.y = 0.35 * s;
      this.neck.add(this.head);

      // Main Head Box
      const headMesh = createVoxel(0.7 * s, 0.7 * s, 0.7 * s, c.skinColor);
      headMesh.position.y = 0.35 * s;
      this.head.add(headMesh);

      // Hair
      this.hairGroup = new THREE.Group();
      this.head.add(this.hairGroup);
      this.buildHair(c.hairStyle, c.hairColor, s);

      // Face Features (Eyes, Eyelids, Eyebrows, Mouth, Glasses, Mustache)
      this.buildFace(c, s);

      // Arms
      this.leftArm = this.buildArm(c, s, -1);
      this.rightArm = this.buildArm(c, s, 1);
      this.torso.add(this.leftArm);
      this.torso.add(this.rightArm);

      // Legs
      this.leftLeg = this.buildLeg(c, s, -1);
      this.rightLeg = this.buildLeg(c, s, 1);
      this.hips.add(this.leftLeg);
      this.hips.add(this.rightLeg);
    }

    buildHair(style, color, s) {
      const topHair = createVoxel(0.74 * s, 0.22 * s, 0.74 * s, color);
      topHair.position.y = 0.76 * s;
      this.hairGroup.add(topHair);

      const backHair = createVoxel(0.74 * s, 0.65 * s, 0.2 * s, color);
      backHair.position.set(0, 0.45 * s, -0.32 * s);
      this.hairGroup.add(backHair);

      if (style === 'kiro') {
        // Stylish side swept textured youth haircut
        const fringe = createVoxel(0.68 * s, 0.22 * s, 0.18 * s, color);
        fringe.position.set(0.08 * s, 0.72 * s, 0.34 * s);
        fringe.rotation.z = -0.15;
        this.hairGroup.add(fringe);

        const sideL = createVoxel(0.12 * s, 0.4 * s, 0.65 * s, color);
        sideL.position.set(-0.35 * s, 0.5 * s, 0);
        this.hairGroup.add(sideL);

        const sideR = createVoxel(0.12 * s, 0.45 * s, 0.65 * s, color);
        sideR.position.set(0.35 * s, 0.52 * s, 0);
        this.hairGroup.add(sideR);
      } else if (style === 'mama') {
        // Elegant sanggul / bun at back
        const bun = createVoxel(0.42 * s, 0.42 * s, 0.35 * s, color);
        bun.position.set(0, 0.55 * s, -0.5 * s);
        this.hairGroup.add(bun);

        const hairPin = createVoxel(0.46 * s, 0.08 * s, 0.08 * s, '#D4AF37');
        hairPin.position.set(0, 0.55 * s, -0.55 * s);
        this.hairGroup.add(hairPin);
      } else if (style === 'sister') {
        // Cute pigtails (kuncir dua)
        const leftTie = createVoxel(0.15 * s, 0.15 * s, 0.15 * s, '#FF69B4');
        leftTie.position.set(-0.42 * s, 0.6 * s, -0.1 * s);
        const leftTail = createVoxel(0.18 * s, 0.45 * s, 0.18 * s, color);
        leftTail.position.set(-0.48 * s, 0.4 * s, -0.1 * s);
        this.hairGroup.add(leftTie, leftTail);

        const rightTie = createVoxel(0.15 * s, 0.15 * s, 0.15 * s, '#FF69B4');
        rightTie.position.set(0.42 * s, 0.6 * s, -0.1 * s);
        const rightTail = createVoxel(0.18 * s, 0.45 * s, 0.18 * s, color);
        rightTail.position.set(0.48 * s, 0.4 * s, -0.1 * s);
        this.hairGroup.add(rightTie, rightTail);
      } else if (style === 'dad') {
        // Neat father's combed hair
        const sideL = createVoxel(0.12 * s, 0.35 * s, 0.65 * s, color);
        sideL.position.set(-0.35 * s, 0.5 * s, 0);
        const sideR = createVoxel(0.12 * s, 0.35 * s, 0.65 * s, color);
        sideR.position.set(0.35 * s, 0.5 * s, 0);
        this.hairGroup.add(sideL, sideR);
      } else if (style === 'boy') {
        // Cheerful energetic messy short hair
        const spike = createVoxel(0.4 * s, 0.18 * s, 0.3 * s, color);
        spike.position.set(0, 0.84 * s, 0.1 * s);
        this.hairGroup.add(spike);
      }
    }

    buildFace(c, s) {
      this.faceGroup = new THREE.Group();
      this.faceGroup.position.set(0, 0.35 * s, 0.36 * s);
      this.head.add(this.faceGroup);

      // Eyes (Pupils)
      const eyeMat = getMaterial('#1A1A1A', 0.2);
      this.leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.1 * s, 0.1 * s, 0.04 * s), eyeMat);
      this.leftEye.position.set(-0.18 * s, 0.08 * s, 0.01 * s);
      this.rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.1 * s, 0.1 * s, 0.04 * s), eyeMat);
      this.rightEye.position.set(0.18 * s, 0.08 * s, 0.01 * s);

      // Eye whites
      const whiteMat = getMaterial('#FFFFFF', 0.2);
      const leftWhite = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.14 * s, 0.02 * s), whiteMat);
      leftWhite.position.set(-0.18 * s, 0.08 * s, 0);
      const rightWhite = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.14 * s, 0.02 * s), whiteMat);
      rightWhite.position.set(0.18 * s, 0.08 * s, 0);

      // Eyelids (for blinking)
      const skinMat = getMaterial(c.skinColor, 0.65);
      this.leftEyelid = new THREE.Mesh(new THREE.BoxGeometry(0.16 * s, 0.14 * s, 0.05 * s), skinMat);
      this.leftEyelid.position.set(-0.18 * s, 0.16 * s, 0.02 * s);
      this.rightEyelid = new THREE.Mesh(new THREE.BoxGeometry(0.16 * s, 0.14 * s, 0.05 * s), skinMat);
      this.rightEyelid.position.set(0.18 * s, 0.16 * s, 0.02 * s);

      // Eyebrows
      const browMat = getMaterial(c.hairColor, 0.8);
      this.leftBrow = new THREE.Mesh(new THREE.BoxGeometry(0.18 * s, 0.05 * s, 0.04 * s), browMat);
      this.leftBrow.position.set(-0.18 * s, 0.2 * s, 0.02 * s);
      this.rightBrow = new THREE.Mesh(new THREE.BoxGeometry(0.18 * s, 0.05 * s, 0.04 * s), browMat);
      this.rightBrow.position.set(0.18 * s, 0.2 * s, 0.02 * s);

      // Mouth
      this.mouthGroup = new THREE.Group();
      this.mouthGroup.position.set(0, -0.14 * s, 0.02 * s);
      this.mouthMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2 * s, 0.06 * s, 0.03 * s), getMaterial('#8B3A3A'));
      this.mouthGroup.add(this.mouthMesh);

      this.faceGroup.add(
        leftWhite, rightWhite,
        this.leftEye, this.rightEye,
        this.leftEyelid, this.rightEyelid,
        this.leftBrow, this.rightBrow,
        this.mouthGroup
      );

      // Dad's Glasses & Mustache
      if (c.hasGlasses) {
        const frameMat = getMaterial('#111111', 0.2);
        const lRim = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.22 * s, 0.05 * s), frameMat);
        lRim.position.set(-0.18 * s, 0.08 * s, 0.04 * s);
        const rRim = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.22 * s, 0.05 * s), frameMat);
        rRim.position.set(0.18 * s, 0.08 * s, 0.04 * s);
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.04 * s, 0.05 * s), frameMat);
        bridge.position.set(0, 0.09 * s, 0.04 * s);
        this.faceGroup.add(lRim, rRim, bridge);
      }
      if (c.hasMustache) {
        const mustMat = getMaterial('#1A1A1A', 0.8);
        const stache = new THREE.Mesh(new THREE.BoxGeometry(0.28 * s, 0.06 * s, 0.04 * s), mustMat);
        stache.position.set(0, -0.06 * s, 0.03 * s);
        this.faceGroup.add(stache);
      }
    }

    buildArm(c, s, side) {
      const armGroup = new THREE.Group();
      armGroup.position.set(side * 0.48 * s, 0.95 * s, 0);

      // Sleeve
      const sleeve = createVoxel(0.24 * s, 0.35 * s, 0.24 * s, c.shirtColor);
      sleeve.position.y = -0.15 * s;
      armGroup.add(sleeve);

      // Forearm & Hand
      const forearm = createVoxel(0.2 * s, 0.55 * s, 0.2 * s, c.skinColor);
      forearm.position.y = -0.52 * s;
      armGroup.add(forearm);

      return armGroup;
    }

    buildLeg(c, s, side) {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.22 * s, 0, 0);

      // Pants
      const pantsColor = c.pantsColor || '#2B547E';
      const pants = createVoxel(0.28 * s, 0.7 * s, 0.3 * s, pantsColor);
      pants.position.y = -0.35 * s;
      legGroup.add(pants);

      // Shoe / Sandal
      const shoeColor = c.shoeColor || '#5C4033';
      const shoe = createVoxel(0.3 * s, 0.2 * s, 0.42 * s, shoeColor);
      shoe.position.set(0, -0.8 * s, 0.06 * s);
      legGroup.add(shoe);

      return legGroup;
    }

    // Dynamic Expressions & Animation controls
    setBlink(val) {
      const s = this.config.scale || 1.0;
      // val 0 (fully open) to 1 (closed)
      this.leftEyelid.position.y = (0.16 - val * 0.08) * s;
      this.rightEyelid.position.y = (0.16 - val * 0.08) * s;
    }

    setEyebrows(height, tilt = 0) {
      const s = this.config.scale || 1.0;
      this.leftBrow.position.y = (0.2 + height * 0.08) * s;
      this.rightBrow.position.y = (0.2 + height * 0.08) * s;
      this.leftBrow.rotation.z = -tilt;
      this.rightBrow.rotation.z = tilt;
    }

    setMouth(openRatio, emotion = 'neutral') {
      const s = this.config.scale || 1.0;
      this.mouthMesh.scale.y = 1 + openRatio * 3.5;
      this.mouthMesh.scale.x = emotion === 'smile' ? 1.4 : emotion === 'shock' ? 0.9 : 1.0;
      if (emotion === 'shock') {
        this.mouthMesh.scale.y = 3.5;
      }
    }

    setEmotion(emotion) {
      this.currentEmotion = emotion;
      switch (emotion) {
        case 'sleepy':
          this.setBlink(0.7);
          this.setEyebrows(-0.4, -0.1);
          this.setMouth(0.2, 'neutral');
          break;
        case 'shocked':
          this.setBlink(0.0);
          this.setEyebrows(1.0, 0.3);
          this.setMouth(1.0, 'shock');
          break;
        case 'smile':
          this.setBlink(0.1);
          this.setEyebrows(0.2, -0.2);
          this.setMouth(0.3, 'smile');
          break;
        case 'cheeky':
          this.setBlink(0.2);
          this.setEyebrows(0.4, 0.3);
          this.setMouth(0.5, 'smile');
          break;
        case 'skeptic':
          this.setBlink(0.3);
          this.setEyebrows(0.6, -0.5);
          this.setMouth(0.1, 'neutral');
          break;
        case 'resigned':
          this.setBlink(0.4);
          this.setEyebrows(-0.6, 0.4);
          this.setMouth(0.0, 'neutral');
          break;
        default:
          this.setBlink(0.0);
          this.setEyebrows(0.0, 0.0);
          this.setMouth(0.0, 'neutral');
      }
    }

    startTalking() {
      this.isTalking = true;
    }

    stopTalking() {
      this.isTalking = false;
      this.setMouth(0.0, this.currentEmotion);
    }

    update(delta) {
      // Natural periodic blinking
      this.blinkTimer += delta;
      if (this.blinkTimer > 3.2) {
        this.blinkState += delta * 12;
        if (this.blinkState < Math.PI) {
          const b = Math.sin(this.blinkState);
          this.setBlink(Math.max(b, this.currentEmotion === 'sleepy' ? 0.7 : 0));
        } else {
          this.blinkTimer = Math.random() * 0.8;
          this.blinkState = 0;
          this.setBlink(this.currentEmotion === 'sleepy' ? 0.7 : 0);
        }
      }

      // Talking mouth flap & subtle head bob
      if (this.isTalking) {
        this.talkTime += delta * 16;
        const open = (Math.sin(this.talkTime) * 0.5 + 0.5) * 0.9;
        this.setMouth(open, this.currentEmotion);
        this.head.rotation.y = Math.sin(this.talkTime * 0.3) * 0.08;
        this.head.rotation.x = Math.sin(this.talkTime * 0.5) * 0.05;
      }
    }
  }

  // ==========================================
  // ENVIRONMENT BUILDER (ROOMS & PROPS)
  // ==========================================
  function buildBedroom() {
    const group = new THREE.Group();
    group.name = "Scene1_Bedroom";

    // Room Dimensions
    const rw = 12, rh = 7, rd = 12;

    // Floor (Warm parquet wood tiles)
    const floorGeo = new THREE.BoxGeometry(rw, 0.4, rd);
    const floorMat = getMaterial('#B8860B', 0.8);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    group.add(floor);

    // Floor Rug (Warm cozy woven mat near bed)
    const rug = createVoxel(4.5, 0.04, 3.5, '#4E6E5D', { roughness: 0.9 });
    rug.position.set(-0.5, 0.02, 1.2);
    group.add(rug);

    // Back Wall (Cozy warm cream #FDFBF7)
    const backWall = createVoxel(rw, rh, 0.5, '#F7F0E3');
    backWall.position.set(0, rh / 2, -rd / 2);
    group.add(backWall);

    // Left Wall
    const leftWall = createVoxel(0.5, rh, rd, '#F7F0E3');
    leftWall.position.set(-rw / 2, rh / 2, 0);
    group.add(leftWall);

    // Right Wall with BIG WINDOW for Morning 07:30 Sunlight
    const rightWallBottom = createVoxel(0.5, 2.5, rd, '#F0E6D2');
    rightWallBottom.position.set(rw / 2, 1.25, 0);
    const rightWallTop = createVoxel(0.5, 2.0, rd, '#F0E6D2');
    rightWallTop.position.set(rw / 2, 6.0, 0);
    const rightWallFront = createVoxel(0.5, rh, 3.5, '#F0E6D2');
    rightWallFront.position.set(rw / 2, rh / 2, 4.25);
    const rightWallBack = createVoxel(0.5, rh, 3.5, '#F0E6D2');
    rightWallBack.position.set(rw / 2, rh / 2, -4.25);
    group.add(rightWallBottom, rightWallTop, rightWallFront, rightWallBack);

    // Window Frame & Glass
    const windowFrame = createVoxel(0.6, 2.6, 5.0, '#5C4033');
    windowFrame.position.set(rw / 2, 3.75, 0);
    const windowGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 2.3, 4.7),
      new THREE.MeshStandardMaterial({
        color: '#E0F7FA',
        transparent: true,
        opacity: 0.35,
        roughness: 0.1
      })
    );
    windowGlass.position.set(rw / 2, 3.75, 0);
    group.add(windowFrame, windowGlass);

    // Window Curtains (pulled back to allow morning sun)
    const curtainL = createVoxel(0.4, 2.6, 0.6, '#E76F51');
    curtainL.position.set(rw / 2 - 0.2, 3.75, -2.4);
    const curtainR = createVoxel(0.4, 2.6, 0.6, '#E76F51');
    curtainR.position.set(rw / 2 - 0.2, 3.75, 2.4);
    group.add(curtainL, curtainR);

    // BED (Kiro's Bed)
    const bedGroup = new THREE.Group();
    bedGroup.position.set(-2.8, 0, -2.5);

    // Bed Frame
    const bedBase = createVoxel(4.6, 0.7, 2.6, '#6F4E37');
    bedBase.position.set(0, 0.35, 0);
    const headboard = createVoxel(0.4, 2.0, 2.8, '#5C4033');
    headboard.position.set(-2.3, 1.0, 0);
    bedGroup.add(bedBase, headboard);

    // Mattress
    const mattress = createVoxel(4.2, 0.5, 2.4, '#FDFEFE');
    mattress.position.set(0.1, 0.85, 0);
    bedGroup.add(mattress);

    // Pillow
    const pillow = createVoxel(0.8, 0.3, 1.6, '#FFFFFF');
    pillow.position.set(-1.4, 1.15, 0);
    bedGroup.add(pillow);

    // Blanket (Kiro under blanket)
    const blanket = createVoxel(2.8, 0.35, 2.45, '#3B6B9B');
    blanket.name = "Blanket";
    blanket.position.set(0.7, 1.15, 0);
    bedGroup.add(blanket);
    group.add(bedGroup);

    // Bedside Table
    const nightstand = createVoxel(1.2, 1.1, 1.2, '#6F4E37');
    nightstand.position.set(-2.8, 0.55, -0.2);
    // Voxel Alarm Clock
    const clock = createVoxel(0.4, 0.35, 0.25, '#E63946');
    clock.position.set(-2.8, 1.25, -0.2);
    group.add(nightstand, clock);

    // Study Desk & Laptop
    const desk = createVoxel(3.2, 1.4, 1.6, '#8D6E63');
    desk.position.set(2.0, 0.7, -5.0);
    const chair = createVoxel(1.2, 0.9, 1.2, '#5D4037');
    chair.position.set(2.0, 0.45, -3.8);
    const laptop = createVoxel(0.9, 0.1, 0.7, '#9E9E9E');
    laptop.position.set(2.0, 1.45, -5.0);
    group.add(desk, chair, laptop);

    // Bedroom Door (Left back corner where Adik enters)
    const doorFrame = createVoxel(0.3, 4.2, 2.2, '#4E342E');
    doorFrame.position.set(-rw / 2 + 0.2, 2.1, 3.5);
    const door = createVoxel(0.15, 4.0, 2.0, '#795548');
    door.position.set(-rw / 2 + 0.2, 2.1, 3.5);
    door.name = "BedroomDoor";
    group.add(doorFrame, door);

    // Poster on wall
    const poster = createVoxel(0.04, 1.8, 2.4, '#2A9D8F');
    poster.position.set(-rw / 2 + 0.28, 4.0, -1.5);
    group.add(poster);

    return { group, bedGroup, blanket, door };
  }

  function buildDiningRoom() {
    const group = new THREE.Group();
    group.name = "Scene2_DiningRoom";

    const rw = 16, rh = 7, rd = 14;

    // Floor: Indonesian ceramic checkered tiles
    const floorGeo = new THREE.BoxGeometry(rw, 0.4, rd);
    const floorMat = getMaterial('#ECEFF1', 0.6);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    group.add(floor);

    // Back wall with large scenic painting and calendar
    const backWall = createVoxel(rw, rh, 0.5, '#FFF8E7');
    backWall.position.set(0, rh / 2, -rd / 2);
    group.add(backWall);

    // Painting on back wall
    const paintingFrame = createVoxel(4.5, 2.2, 0.1, '#5D4037');
    paintingFrame.position.set(0, 4.5, -rd / 2 + 0.3);
    const paintingCanvas = createVoxel(4.2, 1.9, 0.12, '#81C784');
    paintingCanvas.position.set(0, 4.5, -rd / 2 + 0.32);
    group.add(paintingFrame, paintingCanvas);

    // Indonesian Wall Calendar
    const calendar = createVoxel(1.0, 1.6, 0.08, '#D32F2F');
    calendar.position.set(4.5, 4.2, -rd / 2 + 0.3);
    group.add(calendar);

    // Left Wall with Door to Kitchen
    const leftWall = createVoxel(0.5, rh, rd, '#FFF8E7');
    leftWall.position.set(-rw / 2, rh / 2, 0);
    group.add(leftWall);

    // Right Wall with Window to Garden
    const rightWall = createVoxel(0.5, rh, rd, '#FFF8E7');
    rightWall.position.set(rw / 2, rh / 2, 0);
    const gardenWindow = createVoxel(0.6, 3.2, 6.0, '#4E342E');
    gardenWindow.position.set(rw / 2 - 0.1, 3.8, 0);
    group.add(rightWall, gardenWindow);

    // Sideboard / Rak Piring
    const sideboard = createVoxel(4.0, 2.2, 1.4, '#8D6E63');
    sideboard.position.set(-rw / 2 + 1.2, 1.1, -3.0);
    group.add(sideboard);

    // ==========================================
    // DINING TABLE & BREAKFAST SPREAD
    // ==========================================
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, 0.5);

    // Table Top
    const tableTop = createVoxel(7.2, 0.35, 4.2, '#6D4C41');
    tableTop.position.y = 1.9;
    // Table Legs
    const tl1 = createVoxel(0.4, 1.8, 0.4, '#5D4037', { pos: [-3.2, 0.9, -1.8] });
    const tl2 = createVoxel(0.4, 1.8, 0.4, '#5D4037', { pos: [3.2, 0.9, -1.8] });
    const tl3 = createVoxel(0.4, 1.8, 0.4, '#5D4037', { pos: [-3.2, 0.9, 1.8] });
    const tl4 = createVoxel(0.4, 1.8, 0.4, '#5D4037', { pos: [3.2, 0.9, 1.8] });
    // Table Runner (Taplak Meja)
    const tableRunner = createVoxel(7.3, 0.04, 2.0, '#E0E7E9');
    tableRunner.position.set(0, 2.08, 0);

    tableGroup.add(tableTop, tl1, tl2, tl3, tl4, tableRunner);

    // Dishes & Breakfast Food
    // 1. Central Egg Platter
    const eggPlatter = createVoxel(2.4, 0.1, 1.6, '#ECEFF1');
    eggPlatter.position.set(0.2, 2.14, 0);
    tableGroup.add(eggPlatter);

    // THE GIANT EGG (Telur paling besar yang diambil Kiro!)
    const giantEggGroup = new THREE.Group();
    giantEggGroup.name = "GiantEgg";
    giantEggGroup.position.set(0.3, 2.2, 0.1);
    const eggWhiteBig = createVoxel(1.0, 0.08, 0.9, '#FFFFFF');
    const eggYolkBig = createVoxel(0.5, 0.14, 0.5, '#FFA000', { roughness: 0.3 });
    eggYolkBig.position.y = 0.06;
    giantEggGroup.add(eggWhiteBig, eggYolkBig);
    tableGroup.add(giantEggGroup);

    // Normal Egg
    const eggNormal = createVoxel(0.65, 0.06, 0.6, '#FFFFFF');
    eggNormal.position.set(-0.5, 2.2, 0);
    const yolkNormal = createVoxel(0.3, 0.1, 0.3, '#FFA000');
    yolkNormal.position.set(-0.5, 2.24, 0);
    tableGroup.add(eggNormal, yolkNormal);

    // Bakul Nasi (Rice Basket)
    const riceBasket = createVoxel(1.4, 0.9, 1.4, '#BCAAA4');
    riceBasket.position.set(-1.8, 2.5, 0.2);
    const whiteRice = createVoxel(1.2, 0.2, 1.2, '#FFFFFF');
    whiteRice.position.set(-1.8, 2.9, 0.2);
    tableGroup.add(riceBasket, whiteRice);

    // Pitcher / Teko Teh
    const pitcher = createVoxel(0.6, 1.1, 0.6, '#90CAF9');
    pitcher.position.set(2.2, 2.6, -0.4);
    tableGroup.add(pitcher);

    // Plates & Cups for 5 people
    // Positions:
    // Ayah: Head of table Left (-3.6, facing X+)
    // Mama: Next to table Back-Left (-1.4, facing Z+)
    // Adik Perempuan: Back-Right (1.4, facing Z+)
    // Adik Laki-laki: Front-Right (1.4, facing Z-)
    // Kiro: Front-Left (-1.4, facing Z-)
    const platePositions = [
      [-3.0, 0, 1.5],  // Ayah's plate
      [-1.4, -1.2, 0], // Mama's plate
      [1.4, -1.2, 0],  // Adik Perempuan's plate
      [1.4, 1.2, 0],   // Adik Laki-laki's plate
      [-1.4, 1.2, 0]   // Kiro's plate
    ];
    platePositions.forEach(([px, pz]) => {
      const p = createVoxel(0.9, 0.06, 0.9, '#FFFFFF');
      p.position.set(px, 2.12, pz);
      const cup = createVoxel(0.3, 0.5, 0.3, '#FFE082');
      cup.position.set(px + 0.5, 2.35, pz - 0.2);
      tableGroup.add(p, cup);
    });

    group.add(tableGroup);

    // Dining Chairs
    function createChair(x, z, rotY) {
      const chairGroup = new THREE.Group();
      chairGroup.position.set(x, 0, z);
      chairGroup.rotation.y = rotY;

      const seat = createVoxel(1.2, 0.18, 1.2, '#5D4037');
      seat.position.y = 1.0;
      const back = createVoxel(1.2, 1.4, 0.15, '#5D4037');
      back.position.set(0, 1.7, -0.55);
      const c1 = createVoxel(0.18, 1.0, 0.18, '#4E342E', { pos: [-0.5, 0.5, -0.5] });
      const c2 = createVoxel(0.18, 1.0, 0.18, '#4E342E', { pos: [0.5, 0.5, -0.5] });
      const c3 = createVoxel(0.18, 1.0, 0.18, '#4E342E', { pos: [-0.5, 0.5, 0.5] });
      const c4 = createVoxel(0.18, 1.0, 0.18, '#4E342E', { pos: [0.5, 0.5, 0.5] });
      chairGroup.add(seat, back, c1, c2, c3, c4);
      return chairGroup;
    }

    const chairAyah = createChair(-3.7, 0.5, Math.PI / 2);
    const chairMama = createChair(-1.4, -1.3, 0);
    const chairSis = createChair(1.4, -1.3, 0);
    const chairBoy = createChair(1.4, 2.3, Math.PI);
    const chairKiro = createChair(-1.4, 2.3, Math.PI);
    chairKiro.name = "ChairKiro";

    group.add(chairAyah, chairMama, chairSis, chairBoy, chairKiro);

    return {
      group,
      giantEggGroup,
      chairAyah,
      chairKiro
    };
  }

  return {
    Character,
    buildBedroom,
    buildDiningRoom,
    getMaterial,
    createVoxel
  };
})();

window.VoxelWorld = VoxelWorld;
