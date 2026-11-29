/**
 * Video Export Engine for "Minggu Pagi Yang Kacau"
 * Uses Canvas captureStream + Web Audio MediaStreamDestination + MediaRecorder
 * to record and export the animation directly as an MP4 or WebM video file.
 */

class VideoExporter {
  constructor(canvas, director) {
    this.canvas = canvas;
    this.director = director;
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.isRecording = false;
    this.onProgress = null;
    this.onComplete = null;
  }

  isSupported() {
    return typeof MediaRecorder !== 'undefined' && typeof this.canvas.captureStream === 'function';
  }

  getBestMimeType() {
    const types = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm'
    ];
    for (const t of types) {
      if (MediaRecorder.isTypeSupported(t)) {
        return t;
      }
    }
    return 'video/webm';
  }

  startExport(onProgress, onComplete) {
    if (!this.isSupported()) {
      alert("Browser Anda tidak mendukung perekaman video MediaRecorder secara langsung.");
      return;
    }

    this.onProgress = onProgress;
    this.onComplete = onComplete;
    this.recordedChunks = [];

    // Capture Canvas Stream at 30 FPS
    const canvasStream = this.canvas.captureStream(30);

    // Combine with Audio Context Stream if available
    const audioCtx = AudioEngine.getAudioContext();
    let combinedStream = canvasStream;

    try {
      if (audioCtx) {
        const dest = audioCtx.createMediaStreamDestination();
        // Route audio into destination
        combinedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...dest.stream.getAudioTracks()
        ]);
      }
    } catch (e) {
      console.warn("Audio stream capture fallback:", e);
    }

    const mimeType = this.getBestMimeType();
    const options = {
      mimeType: mimeType,
      videoBitsPerSecond: 4500000 // 4.5 Mbps crisp quality
    };

    try {
      this.mediaRecorder = new MediaRecorder(combinedStream, options);
    } catch (err) {
      console.warn("MediaRecorder creation with options failed, fallback without options:", err);
      this.mediaRecorder = new MediaRecorder(combinedStream);
    }

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.onstop = () => {
      this.finishExport(mimeType);
    };

    this.isRecording = true;
    this.mediaRecorder.start(1000); // 1s slices

    // Start playback from Beginning (Scene 1)
    this.director.jumpToScene(1);

    // Set callback when director finishes to stop recording
    const originalOnComplete = this.director.onCompleteCallback;
    this.director.onCompleteCallback = () => {
      if (originalOnComplete) originalOnComplete();
      this.stopExport();
    };
  }

  stopExport() {
    if (this.mediaRecorder && this.isRecording) {
      this.isRecording = false;
      this.mediaRecorder.stop();
    }
  }

  finishExport(mimeType) {
    const isMp4 = mimeType.includes('mp4');
    const ext = isMp4 ? 'mp4' : 'webm';
    const blob = new Blob(this.recordedChunks, { type: mimeType });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `PART_1_MINGGU_PAGI_YANG_KACAU.${ext}`;
    document.body.appendChild(a);
    a.click();

    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (this.onComplete) {
        this.onComplete(`PART_1_MINGGU_PAGI_YANG_KACAU.${ext}`, blob.size);
      }
    }, 200);
  }
}

window.VideoExporter = VideoExporter;
