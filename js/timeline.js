/**
 * Master Timeline & Cinematic Director for "Minggu Pagi Yang Kacau"
 * Manages shot-by-shot cameras, character movements, expressions, and dialogue synchronization.
 */

class AnimationDirector {
  constructor(scene, camera, characters, envBedroom, envDining) {
    this.scene = scene;
    this.camera = camera;
    this.characters = characters;
    this.envBedroom = envBedroom;
    this.envDining = envDining;

    this.isPlaying = false;
    this.currentShotIndex = 0;
    this.shotTime = 0;
    this.totalElapsedTime = 0;
    this.currentShot = null;
    this.onSubtitleCallback = null;
    this.onShotChangeCallback = null;
    this.onCompleteCallback = null;

    this.activeTweens = [];
    this.buildShots();
  }

  buildShots() {
    const Kiro = this.characters.kiro;
    const Mama = this.characters.mama;
    const Boy = this.characters.boy;
    const Sis = this.characters.sis;
    const Dad = this.characters.dad;

    this.shots = [
      // ==========================================
      // ADEGAN 1 — KIRO MASIH TIDUR
      // ==========================================
      {
        id: 'adegan_1_1',
        sceneNum: 1,
        title: 'Adegan 1 — Kamar Tidur Kiro',
        duration: 4.5,
        setup: () => {
          this.envBedroom.group.visible = true;
          this.envDining.group.visible = false;

          // Position Kiro lying in bed
          Kiro.root.visible = true;
          Kiro.root.position.set(-2.8, 1.25, -2.5);
          Kiro.root.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
          Kiro.setEmotion('sleepy');

          // Adik laki-laki starts behind bedroom door
          Boy.root.visible = false;
          Boy.root.position.set(-5.5, 0, 3.5);

          Mama.root.visible = false;
          Dad.root.visible = false;
          Sis.root.visible = false;

          // Camera: Wide morning sun establishing shot
          this.camera.position.set(4.5, 4.8, 4.5);
          this.camera.lookAt(-1.5, 2.0, -1.5);

          AudioEngine.playBirdChirp();
          setTimeout(() => AudioEngine.playBirdChirp(), 1800);
        },
        camMove: {
          targetPos: [3.2, 3.8, 3.2],
          targetLook: [-2.0, 1.8, -2.0]
        },
        dialogue: null
      },
      {
        id: 'adegan_1_2',
        sceneNum: 1,
        title: 'Adegan 1 — Panggilan Mama',
        duration: 4.8,
        setup: () => {
          // Camera close-up on sleepy Kiro
          this.camera.position.set(-1.0, 2.6, -1.5);
          this.camera.lookAt(-2.8, 1.4, -2.5);

          // Mama calls from hallway
          AudioEngine.speakDialogue('Mama', 'Kirooo! Bangun! Sudah pagi!', () => {
            // Dialogue started
          }, () => {
            // Kiro stirs and pulls blanket
            AudioEngine.playRustle();
            this.animateKiroBlanketPull();
          });
        },
        camMove: {
          targetPos: [-1.4, 2.2, -1.8],
          targetLook: [-2.8, 1.3, -2.5]
        },
        dialogue: {
          speaker: 'Mama',
          text: 'Kirooo! Bangun! Sudah pagi!'
        }
      },
      {
        id: 'adegan_1_3',
        sceneNum: 1,
        title: 'Adegan 1 — Adik Laki-laki Masuk',
        duration: 5.5,
        setup: () => {
          Boy.root.visible = true;
          Boy.root.position.set(-5.0, 0, 3.5);
          Boy.root.rotation.set(0, Math.PI / 4, 0);

          // Animate Adik walking into room holding pillow
          this.animateBoyWalkToBed();

          // Camera two-shot framing door to bed
          this.camera.position.set(1.5, 3.2, 4.0);
          this.camera.lookAt(-2.5, 1.5, -0.5);

          setTimeout(() => {
            Boy.startTalking();
            AudioEngine.speakDialogue('Adik laki-laki', 'Kak Kiro! Ini hari Minggu, bukan hari libur dari bangun tidur!', null, () => {
              Boy.stopTalking();
            });
          }, 800);
        },
        camMove: {
          targetPos: [0.8, 2.8, 2.5],
          targetLook: [-2.5, 1.6, -1.5]
        },
        dialogue: {
          speaker: 'Adik laki-laki',
          text: 'Kak Kiro! Ini hari Minggu, bukan hari libur dari bangun tidur!'
        }
      },
      {
        id: 'adegan_1_4',
        sceneNum: 1,
        title: 'Adegan 1 — "Sebentar lagi..."',
        duration: 4.0,
        setup: () => {
          // Close-up on Kiro sluggishly mumbling
          this.camera.position.set(-1.6, 2.3, -2.0);
          this.camera.lookAt(-2.8, 1.4, -2.5);

          Kiro.startTalking();
          Kiro.setEmotion('sleepy');
          AudioEngine.speakDialogue('Kiro', 'Sebentar lagi...', null, () => {
            Kiro.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.9, 2.1, -2.2],
          targetLook: [-2.8, 1.35, -2.5]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Sebentar lagi...'
        }
      },
      {
        id: 'adegan_1_5',
        sceneNum: 1,
        title: 'Adegan 1 — "Kakak lagi ngapain?"',
        duration: 3.8,
        setup: () => {
          // Over-the-shoulder shot from Kiro to Adik
          this.camera.position.set(-2.8, 2.0, -1.8);
          this.camera.lookAt(-2.0, 1.6, -0.5);

          Boy.startTalking();
          Boy.setEmotion('cheeky');
          AudioEngine.speakDialogue('Adik laki-laki', 'Kakak lagi ngapain?', null, () => {
            Boy.stopTalking();
          });
        },
        camMove: {
          targetPos: [-2.6, 1.9, -1.7],
          targetLook: [-2.0, 1.6, -0.5]
        },
        dialogue: {
          speaker: 'Adik laki-laki',
          text: 'Kakak lagi ngapain?'
        }
      },
      {
        id: 'adegan_1_6',
        sceneNum: 1,
        title: 'Adegan 1 — "Lagi mengumpulkan energi."',
        duration: 4.2,
        setup: () => {
          this.camera.position.set(-1.8, 2.2, -2.0);
          this.camera.lookAt(-2.8, 1.4, -2.5);

          Kiro.startTalking();
          Kiro.setEmotion('resigned');
          AudioEngine.speakDialogue('Kiro', 'Lagi mengumpulkan energi.', null, () => {
            Kiro.stopTalking();
          });
        },
        camMove: {
          targetPos: [-2.0, 2.0, -2.2],
          targetLook: [-2.8, 1.35, -2.5]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Lagi mengumpulkan energi.'
        }
      },
      {
        id: 'adegan_1_7',
        sceneNum: 1,
        title: 'Adegan 1 — "Memangnya Kakak baterai?"',
        duration: 5.0,
        setup: () => {
          // Close up on Adik's cheeky grin
          this.camera.position.set(-1.5, 1.8, 0.4);
          this.camera.lookAt(-2.0, 1.6, -0.6);

          Boy.startTalking();
          Boy.setEmotion('cheeky');
          AudioEngine.speakDialogue('Adik laki-laki', 'Memangnya Kakak baterai?', null, () => {
            Boy.stopTalking();
            // Comedic silence reaction
            AudioEngine.playComedicReaction();
            // Kiro slowly opens lazy eyes
            setTimeout(() => {
              Kiro.setEmotion('skeptic');
            }, 600);
          });
        },
        camMove: {
          targetPos: [-1.3, 1.8, 0.2],
          targetLook: [-2.0, 1.6, -0.6]
        },
        dialogue: {
          speaker: 'Adik laki-laki',
          text: 'Memangnya Kakak baterai?'
        }
      },

      // ==========================================
      // ADEGAN 2 — SARAPAN KELUARGA
      // ==========================================
      {
        id: 'adegan_2_1',
        sceneNum: 2,
        title: 'Adegan 2 — Meja Makan Keluarga',
        duration: 5.5,
        setup: () => {
          // Switch to Dining Room
          this.envBedroom.group.visible = false;
          this.envDining.group.visible = true;

          // Position all family members around dining table
          Mama.root.visible = true;
          Mama.root.position.set(-1.4, 0.6, -1.3);
          Mama.root.rotation.set(0, 0, 0);
          Mama.setEmotion('smile');

          Dad.root.visible = true;
          Dad.root.position.set(-3.7, 0.6, 0.5);
          Dad.root.rotation.set(0, Math.PI / 2, 0);
          Dad.setEmotion('smile');

          Sis.root.visible = true;
          Sis.root.position.set(1.4, 0.6, -1.3);
          Sis.root.rotation.set(0, 0, 0);
          Sis.setEmotion('neutral');

          Boy.root.visible = true;
          Boy.root.position.set(1.4, 0.6, 2.3);
          Boy.root.rotation.set(0, Math.PI, 0);
          Boy.setEmotion('smile');

          Kiro.root.visible = true;
          Kiro.root.position.set(-1.4, 0.6, 2.3);
          Kiro.root.rotation.set(0, Math.PI, 0);
          Kiro.setEmotion('sleepy');

          // Put Giant Egg back on platter initially
          this.envDining.giantEggGroup.position.set(0.3, 2.2, 0.1);

          // Wide establishing shot of family breakfast
          this.camera.position.set(0, 5.5, 7.5);
          this.camera.lookAt(0, 1.8, 0.5);

          AudioEngine.playPlateClink();
        },
        camMove: {
          targetPos: [0, 4.2, 6.0],
          targetLook: [0, 1.8, 0.5]
        },
        dialogue: null
      },
      {
        id: 'adegan_2_2',
        sceneNum: 2,
        title: 'Adegan 2 — Sambutan Mama',
        duration: 5.2,
        setup: () => {
          // Medium shot on Mama speaking warmly
          this.camera.position.set(-1.4, 3.2, 1.2);
          this.camera.lookAt(-1.4, 2.2, -1.3);

          Mama.startTalking();
          Mama.setEmotion('smile');
          AudioEngine.speakDialogue('Mama', 'Wah, akhirnya bangun juga. Mama kira Kiro masih tinggal di alam mimpi.', null, () => {
            Mama.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.2, 2.9, 0.8],
          targetLook: [-1.4, 2.2, -1.3]
        },
        dialogue: {
          speaker: 'Mama',
          text: 'Wah, akhirnya bangun juga. Mama kira Kiro masih tinggal di alam mimpi.'
        }
      },
      {
        id: 'adegan_2_3',
        sceneNum: 2,
        title: 'Adegan 2 — "Tidur itu penting, Ma."',
        duration: 4.5,
        setup: () => {
          // Close-up on Kiro sheepish smile
          this.camera.position.set(-1.4, 3.0, 0.2);
          this.camera.lookAt(-1.4, 2.2, 2.3);

          Kiro.startTalking();
          Kiro.setEmotion('smile');
          AudioEngine.speakDialogue('Kiro', 'Hehehe... tidur itu penting, Ma.', null, () => {
            Kiro.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.4, 2.7, 0.5],
          targetLook: [-1.4, 2.2, 2.3]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Hehehe... tidur itu penting, Ma.'
        }
      },
      {
        id: 'adegan_2_4',
        sceneNum: 2,
        title: 'Adegan 2 — Kiro Mengambil Telur Terbesar',
        duration: 4.8,
        setup: () => {
          // Dynamic angle: Kiro reaches across and takes the giant egg
          this.camera.position.set(0.8, 3.6, 3.5);
          this.camera.lookAt(-0.5, 2.0, 1.0);

          this.animateKiroGrabEgg();
          AudioEngine.playChew();
        },
        camMove: {
          targetPos: [0.2, 3.2, 3.0],
          targetLook: [-1.0, 2.0, 1.5]
        },
        dialogue: null
      },
      {
        id: 'adegan_2_5',
        sceneNum: 2,
        title: 'Adegan 2 — Sindiran Adik Perempuan',
        duration: 5.2,
        setup: () => {
          // Medium shot on Adik perempuan looking skeptical
          this.camera.position.set(1.4, 3.2, 0.9);
          this.camera.lookAt(1.4, 2.2, -1.3);

          Sis.startTalking();
          Sis.setEmotion('skeptic');
          AudioEngine.speakDialogue('Adik perempuan', 'Kakak bangun paling terakhir, tapi ambil telur paling besar?', null, () => {
            Sis.stopTalking();
          });
        },
        camMove: {
          targetPos: [1.2, 2.9, 0.6],
          targetLook: [1.4, 2.2, -1.3]
        },
        dialogue: {
          speaker: 'Adik perempuan',
          text: 'Kakak bangun paling terakhir, tapi ambil telur paling besar?'
        }
      },
      {
        id: 'adegan_2_6',
        sceneNum: 2,
        title: 'Adegan 2 — "Ini keluarga atau ruang sidang?"',
        duration: 5.6,
        setup: () => {
          // Close-up on Kiro with egg on plate, pausing and raising eyebrow
          this.camera.position.set(-1.4, 3.0, 0.6);
          this.camera.lookAt(-1.4, 2.2, 2.3);

          Kiro.startTalking();
          Kiro.setEmotion('cheeky');
          AudioEngine.speakDialogue('Kiro', 'Ini keluarga atau ruang sidang?', null, () => {
            Kiro.stopTalking();
            // Ayah & Mama chuckle
            AudioEngine.playPlateClink();
            Dad.setEmotion('smile');
            Mama.setEmotion('smile');
          });
        },
        camMove: {
          targetPos: [-1.4, 2.8, 0.8],
          targetLook: [-1.4, 2.2, 2.3]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Ini keluarga atau ruang sidang?'
        }
      },

      // ==========================================
      // ADEGAN 3 — RENCANA HARI MINGGU
      // ==========================================
      {
        id: 'adegan_3_1',
        sceneNum: 3,
        title: 'Adegan 3 — Pengumuman Ayah',
        duration: 6.2,
        setup: () => {
          // Ayah stands up from chair!
          this.animateDadStandUp();

          // Camera focuses on Ayah standing commanding the table
          this.camera.position.set(-1.0, 3.8, 3.2);
          this.camera.lookAt(-3.5, 2.8, 0.5);

          Dad.startTalking();
          Dad.setEmotion('smile');
          AudioEngine.speakDialogue('Ayah', 'Nah, karena hari ini kita semua di rumah, bagaimana kalau kita bersih-bersih bersama?', null, () => {
            Dad.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.5, 3.4, 2.8],
          targetLook: [-3.5, 2.8, 0.5]
        },
        dialogue: {
          speaker: 'Ayah',
          text: 'Nah, karena hari ini kita semua di rumah, bagaimana kalau kita bersih-bersih bersama?'
        }
      },
      {
        id: 'adegan_3_2',
        sceneNum: 3,
        title: 'Adegan 3 — Kiro Terhenti Mengunyah',
        duration: 4.8,
        setup: () => {
          // Dramatic comedic freeze sound!
          AudioEngine.playComedicFreeze();

          // Close up on Kiro's jaw dropped, eyes wide in horror
          this.camera.position.set(-1.4, 3.0, 0.8);
          this.camera.lookAt(-1.4, 2.2, 2.3);

          Kiro.setEmotion('shocked');
          setTimeout(() => {
            Kiro.startTalking();
            AudioEngine.speakDialogue('Kiro', 'Bersih-bersih, Yah?', null, () => {
              Kiro.stopTalking();
            });
          }, 600);
        },
        camMove: {
          targetPos: [-1.4, 2.6, 1.2],
          targetLook: [-1.4, 2.2, 2.3]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Bersih-bersih, Yah?'
        }
      },
      {
        id: 'adegan_3_3',
        sceneNum: 3,
        title: 'Adegan 3 — Tugas dari Ayah',
        duration: 5.6,
        setup: () => {
          // Medium shot Ayah explaining with smile
          this.camera.position.set(-1.5, 3.5, 2.2);
          this.camera.lookAt(-3.5, 2.8, 0.5);

          Dad.startTalking();
          AudioEngine.speakDialogue('Ayah', 'Iya. Kiro rapikan kamar sendiri, lalu bantu Ayah memindahkan beberapa barang.', null, () => {
            Dad.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.8, 3.3, 1.8],
          targetLook: [-3.5, 2.8, 0.5]
        },
        dialogue: {
          speaker: 'Ayah',
          text: 'Iya. Kiro rapikan kamar sendiri, lalu bantu Ayah memindahkan beberapa barang.'
        }
      },
      {
        id: 'adegan_3_4',
        sceneNum: 3,
        title: 'Adegan 3 — Protes Kiro',
        duration: 4.8,
        setup: () => {
          // Close up on Kiro pleading
          this.camera.position.set(-1.4, 2.9, 0.8);
          this.camera.lookAt(-1.4, 2.2, 2.3);

          Kiro.startTalking();
          Kiro.setEmotion('resigned');
          AudioEngine.speakDialogue('Kiro', 'Yah... bukannya hari Minggu itu waktunya istirahat?', null, () => {
            Kiro.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.4, 2.7, 1.0],
          targetLook: [-1.4, 2.2, 2.3]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Yah... bukannya hari Minggu itu waktunya istirahat?'
        }
      },
      {
        id: 'adegan_3_5',
        sceneNum: 3,
        title: 'Adegan 3 — Pesan Mama',
        duration: 5.2,
        setup: () => {
          // Mama with wise warm smile
          this.camera.position.set(-1.4, 3.2, 0.8);
          this.camera.lookAt(-1.4, 2.2, -1.3);

          Mama.startTalking();
          Mama.setEmotion('smile');
          AudioEngine.speakDialogue('Mama', 'Istirahat boleh, tapi rumah juga perlu dirawat.', null, () => {
            Mama.stopTalking();
          });
        },
        camMove: {
          targetPos: [-1.3, 2.9, 0.5],
          targetLook: [-1.4, 2.2, -1.3]
        },
        dialogue: {
          speaker: 'Mama',
          text: 'Istirahat boleh, tapi rumah juga perlu dirawat.'
        }
      },
      {
        id: 'adegan_3_6',
        sceneNum: 3,
        title: 'Adegan 3 — Pasrah Menatap Kamar',
        duration: 5.0,
        setup: () => {
          // Kiro looks towards his room with comical despair
          this.camera.position.set(-0.6, 2.8, 1.4);
          this.camera.lookAt(-1.4, 2.2, 2.3);

          // Head turns toward bedroom direction
          new TWEEN.Tween(Kiro.head.rotation)
            .to({ y: 0.6 }, 1000)
            .start();

          Kiro.startTalking();
          Kiro.setEmotion('resigned');
          AudioEngine.speakDialogue('Kiro', 'Padahal tadi rencananya mau santai...', null, () => {
            Kiro.stopTalking();
          });
        },
        camMove: {
          targetPos: [-0.8, 2.7, 1.6],
          targetLook: [-1.4, 2.2, 2.3]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Padahal tadi rencananya mau santai...'
        }
      },
      {
        id: 'adegan_3_7',
        sceneNum: 3,
        title: 'Adegan 3 — Semangat Adik Laki-laki',
        duration: 4.5,
        setup: () => {
          // Adik jumps up with raised fist
          this.animateBoyCheer();

          this.camera.position.set(0.6, 3.0, 0.8);
          this.camera.lookAt(1.4, 2.3, 2.3);

          Boy.startTalking();
          Boy.setEmotion('smile');
          AudioEngine.speakDialogue('Adik laki-laki', 'Semangat, Kak! Aku juga ikut!', null, () => {
            Boy.stopTalking();
          });
        },
        camMove: {
          targetPos: [0.8, 2.8, 1.0],
          targetLook: [1.4, 2.3, 2.3]
        },
        dialogue: {
          speaker: 'Adik laki-laki',
          text: 'Semangat, Kak! Aku juga ikut!'
        }
      },
      {
        id: 'adegan_3_8',
        sceneNum: 3,
        title: 'Adegan 3 — "Nah, justru itu yang bikin Kakak khawatir."',
        duration: 5.8,
        setup: () => {
          // Two-shot: Kiro slowly looks over at Adik with hilarious worried blank stare
          this.camera.position.set(0, 3.0, 4.2);
          this.camera.lookAt(0, 2.0, 2.3);

          new TWEEN.Tween(Kiro.head.rotation)
            .to({ y: -0.7 }, 800)
            .start();

          Kiro.startTalking();
          Kiro.setEmotion('resigned');
          AudioEngine.speakDialogue('Kiro', 'Nah, justru itu yang bikin Kakak khawatir.', null, () => {
            Kiro.stopTalking();
          });
        },
        camMove: {
          targetPos: [0, 2.8, 3.8],
          targetLook: [0, 2.0, 2.3]
        },
        dialogue: {
          speaker: 'Kiro',
          text: 'Nah, justru itu yang bikin Kakak khawatir.'
        }
      },
      {
        id: 'adegan_3_9',
        sceneNum: 3,
        title: 'Adegan 3 — Penutup & Narator',
        duration: 8.0,
        setup: () => {
          // Grand cinematic crane pull-out shot revealing entire family
          this.camera.position.set(0, 4.5, 6.0);
          this.camera.lookAt(0, 1.8, 0.5);

          setTimeout(() => {
            AudioEngine.speakDialogue('NARATOR', 'Sepertinya, hari Minggu Kiro tidak akan berjalan sesuai rencana...', null, () => {
              if (this.onSubtitleCallback) {
                this.onSubtitleCallback('NARATOR', 'Sepertinya, hari Minggu Kiro tidak akan berjalan sesuai rencana...', true);
              }
            });
          }, 800);
        },
        camMove: {
          targetPos: [0, 8.5, 12.0],
          targetLook: [0, 1.2, 0]
        },
        dialogue: {
          speaker: 'NARATOR',
          text: 'Sepertinya, hari Minggu Kiro tidak akan berjalan sesuai rencana...'
        }
      }
    ];
  }

  // Specific Animation Tweens
  animateKiroBlanketPull() {
    const blanket = this.envBedroom.blanket;
    if (blanket) {
      new TWEEN.Tween(blanket.position)
        .to({ x: 0.3, y: 1.25 }, 1200)
        .easing(TWEEN.Easing.Quadratic.Out)
        .start();
    }
  }

  animateBoyWalkToBed() {
    const boy = this.characters.boy;
    new TWEEN.Tween(boy.root.position)
      .to({ x: -2.0, z: -0.6 }, 2500)
      .easing(TWEEN.Easing.Quadratic.Out)
      .onUpdate(() => {
        // Arm swinging holding pillow
        const time = Date.now() * 0.008;
        boy.leftArm.rotation.x = Math.sin(time) * 0.4;
        boy.rightArm.rotation.x = -Math.sin(time) * 0.4;
      })
      .onComplete(() => {
        boy.root.rotation.set(0, -Math.PI / 6, 0);
      })
      .start();
  }

  animateKiroGrabEgg() {
    const kiro = this.characters.kiro;
    const egg = this.envDining.giantEggGroup;

    // Reach right arm to table
    new TWEEN.Tween(kiro.rightArm.rotation)
      .to({ x: -1.2, z: 0.3 }, 800)
      .chain(
        // Pull egg to plate
        new TWEEN.Tween(egg.position)
          .to({ x: -1.4, y: 2.18, z: 1.2 }, 900)
          .easing(TWEEN.Easing.Quadratic.InOut),
        new TWEEN.Tween(kiro.rightArm.rotation)
          .to({ x: -0.4, z: 0.1 }, 900)
      )
      .start();
  }

  animateDadStandUp() {
    const dad = this.characters.dad;
    new TWEEN.Tween(dad.root.position)
      .to({ y: 1.2 }, 800)
      .easing(TWEEN.Easing.Back.Out)
      .start();
  }

  animateBoyCheer() {
    const boy = this.characters.boy;
    new TWEEN.Tween(boy.root.position)
      .to({ y: 1.1 }, 400)
      .yoyo(true)
      .repeat(1)
      .start();

    new TWEEN.Tween(boy.rightArm.rotation)
      .to({ x: -2.6 }, 400)
      .start();
  }

  // Playback Control
  play() {
    this.isPlaying = true;
    AudioEngine.startBgm();
    this.startShot(this.currentShotIndex);
  }

  pause() {
    this.isPlaying = false;
    AudioEngine.stopBgm();
    AudioEngine.stopAllSpeech();
    this.characters.kiro.stopTalking();
    this.characters.mama.stopTalking();
    this.characters.boy.stopTalking();
    this.characters.sis.stopTalking();
    this.characters.dad.stopTalking();
  }

  jumpToScene(sceneNum) {
    this.pause();
    const index = this.shots.findIndex(s => s.sceneNum === sceneNum);
    if (index !== -1) {
      this.currentShotIndex = index;
      this.shotTime = 0;
      this.play();
    }
  }

  startShot(index) {
    if (index >= this.shots.length) {
      this.pause();
      if (this.onCompleteCallback) this.onCompleteCallback();
      return;
    }

    this.currentShotIndex = index;
    this.shotTime = 0;
    this.currentShot = this.shots[index];

    // Reset speaker talk flags
    Object.values(this.characters).forEach(c => c.stopTalking());

    // Execute Shot Setup
    if (this.currentShot.setup) {
      this.currentShot.setup();
    }

    // Camera movement tween
    if (this.currentShot.camMove) {
      const p = this.currentShot.camMove.targetPos;
      const l = this.currentShot.camMove.targetLook;
      const dur = this.currentShot.duration * 1000;

      new TWEEN.Tween(this.camera.position)
        .to({ x: p[0], y: p[1], z: p[2] }, dur)
        .easing(TWEEN.Easing.Linear.None)
        .start();

      const lookProxy = {
        x: this.camera.position.x,
        y: this.camera.position.y - 1,
        z: this.camera.position.z - 2
      };
      new TWEEN.Tween(lookProxy)
        .to({ x: l[0], y: l[1], z: l[2] }, dur)
        .onUpdate(() => {
          this.camera.lookAt(lookProxy.x, lookProxy.y, lookProxy.z);
        })
        .start();
    }

    if (this.onShotChangeCallback) {
      this.onShotChangeCallback(this.currentShot, index, this.shots.length);
    }

    if (this.onSubtitleCallback) {
      if (this.currentShot.dialogue) {
        this.onSubtitleCallback(
          this.currentShot.dialogue.speaker,
          this.currentShot.dialogue.text,
          false
        );
      } else {
        this.onSubtitleCallback(null, null, false);
      }
    }
  }

  update(delta) {
    if (!this.isPlaying || !this.currentShot) return;

    this.shotTime += delta;
    this.totalElapsedTime += delta;

    if (this.shotTime >= this.currentShot.duration) {
      this.startShot(this.currentShotIndex + 1);
    }
  }
}

window.AnimationDirector = AnimationDirector;
