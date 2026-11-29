/**
 * Audio Engine for "Minggu Pagi Yang Kacau"
 * High quality Web Audio procedural BGM (cheerful acoustic/marimba family comedy vibe),
 * procedural SFX (morning birds, footsteps, pillow, breakfast clinks, cartoon comedic pops),
 * and Indonesian Speech Synthesis voiceover.
 */

const AudioEngine = (() => {
  let ctx = null;
  let isMuted = false;
  let bgmInterval = null;
  let isBgmPlaying = false;
  let speechSynth = window.speechSynthesis;
  let indonesianVoice = null;

  // Initialize Audio Context on user interaction
  function init() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    loadVoices();
  }

  function loadVoices() {
    if (!speechSynth) return;
    const voices = speechSynth.getVoices();
    indonesianVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ID')) || null;
    if (speechSynth.onvoiceschanged !== undefined) {
      speechSynth.onvoiceschanged = () => {
        const vList = speechSynth.getVoices();
        indonesianVoice = vList.find(v => v.lang.includes('id') || v.lang.includes('ID')) || null;
      };
    }
  }

  function getDestinationNode() {
    return ctx ? ctx.destination : null;
  }

  // ==========================================
  // PROCEDURAL SOUND EFFECTS
  // ==========================================

  // Morning birds chirping
  function playBirdChirp() {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(3200, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(2600, now + 0.16);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  // Footsteps (sandal tap)
  function playFootstep() {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.07);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  // Pillow fluff / Blanket rustle
  function playRustle() {
    if (!ctx || isMuted) return;
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, ctx.currentTime);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  // Breakfast plate & fork clink
  function playPlateClink() {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.25);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Comedic cartoon boing / reaction
  function playComedicReaction() {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.35);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  // Chewing / Munching sound
  function playChew() {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Shock record freeze / comedic stop
  function playComedicFreeze() {
    if (!ctx || isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + 0.22);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  // ==========================================
  // PLAYFUL BACKGROUND MUSIC (FAMILY COMEDY)
  // Marimba, bouncy acoustic ukulele & pizzicato bass
  // ==========================================
  const melodyNotes = [
    // Happy Sunday morning playful tune in C Major
    523.25, 659.25, 783.99, 659.25, // C5, E5, G5, E5
    587.33, 659.25, 523.25, 392.00, // D5, E5, C5, G4
    440.00, 523.25, 659.25, 587.33, // A4, C5, E5, D5
    392.00, 440.00, 493.88, 523.25  // G4, A4, B4, C5
  ];
  const bassNotes = [
    130.81, 196.00, 146.83, 196.00, // C3, G3, D3, G3
    110.00, 146.83, 98.00,  196.00  // A2, D3, G2, G3
  ];

  let step = 0;
  function playBgmNote() {
    if (!ctx || isMuted || !isBgmPlaying) return;
    const now = ctx.currentTime;

    // Lead Marimba / Pluck
    const freq = melodyNotes[step % melodyNotes.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Warm wooden marimba envelope
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);

    // Pizzicato Bass on on-beats
    if (step % 2 === 0) {
      const bFreq = bassNotes[(step / 2) % bassNotes.length];
      const bOsc = ctx.createOscillator();
      const bGain = ctx.createGain();
      bOsc.type = 'triangle';
      bOsc.frequency.setValueAtTime(bFreq, now);

      bGain.gain.setValueAtTime(0.09, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      bOsc.connect(bGain);
      bGain.connect(ctx.destination);
      bOsc.start(now);
      bOsc.stop(now + 0.3);
    }

    step++;
  }

  function startBgm() {
    if (isBgmPlaying) return;
    isBgmPlaying = true;
    step = 0;
    bgmInterval = setInterval(playBgmNote, 240); // ~125 BPM swing
  }

  function stopBgm() {
    isBgmPlaying = false;
    if (bgmInterval) {
      clearInterval(bgmInterval);
      bgmInterval = null;
    }
  }

  // ==========================================
  // INDONESIAN SPEECH SYNTHESIS / VOICEOVER
  // Character customized pitches & speeds
  // ==========================================
  const characterVoices = {
    'Mama': { pitch: 1.3, rate: 1.05 },
    'Adik laki-laki': { pitch: 1.55, rate: 1.15 },
    'Kiro': { pitch: 0.95, rate: 0.96 },
    'Adik perempuan': { pitch: 1.4, rate: 1.1 },
    'Ayah': { pitch: 0.82, rate: 0.98 },
    'NARATOR': { pitch: 0.88, rate: 0.92 }
  };

  function speakDialogue(characterName, text, onStart, onEnd) {
    if (!speechSynth || isMuted) {
      // Simulate speaking time if speech synthesis is unavailable or muted
      if (onStart) onStart();
      const simulatedDuration = Math.max(1800, text.length * 75);
      setTimeout(() => {
        if (onEnd) onEnd();
      }, simulatedDuration);
      return;
    }

    // Cancel any previous speaking
    speechSynth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';

    const cfg = characterVoices[characterName] || { pitch: 1.0, rate: 1.0 };
    utterance.pitch = cfg.pitch;
    utterance.rate = cfg.rate;

    if (indonesianVoice) {
      utterance.voice = indonesianVoice;
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.warn("Speech error, falling back:", e);
      if (onEnd) onEnd();
    };

    speechSynth.speak(utterance);
  }

  function stopAllSpeech() {
    if (speechSynth) speechSynth.cancel();
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (isMuted) {
      stopBgm();
      stopAllSpeech();
    } else {
      startBgm();
    }
    return isMuted;
  }

  return {
    init,
    startBgm,
    stopBgm,
    toggleMute,
    playBirdChirp,
    playFootstep,
    playRustle,
    playPlateClink,
    playComedicReaction,
    playChew,
    playComedicFreeze,
    speakDialogue,
    stopAllSpeech,
    getAudioContext: () => ctx
  };
})();

window.AudioEngine = AudioEngine;
