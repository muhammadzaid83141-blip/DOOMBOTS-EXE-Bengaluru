/**
 * Zero-dependency Procedural Web Audio Engine for DOOMBOTS.EXE // Bengaluru.
 * Synthesizes monsoon rain ambience, vehicle engine hum, helicopter rotor thump,
 * wrench/extinguisher/crank repair Foley, horn chirp, and mission-complete chimes.
 */
export function createAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let rainGain = null;
  let engineOsc = null;
  let engineGain = null;
  let rotorOsc = null;
  let rotorLfo = null;
  let rotorGain = null;
  let sprayGain = null;

  // Continuous hold-to-honk vehicle horn channels
  let carHornGain = null;
  let bikeHornGain = null;
  let heliHornGain = null;
  let heliHornOsc = null;
  let footHornGain = null;

  let muted = false;
  let masterVolume = 0.72;
  let initialized = false;
  let repairTick = 0;
  let hornSweepPhase = 0;
  let lastVoiceBlipAt = 0;
  let sharedNoiseBuf = null;

  function ensureContext() {
    if (initialized) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return Boolean(ctx);
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      ctx = new AudioCtx();
      initialized = true;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.56 * masterVolume;
      masterGain.connect(ctx.destination);

      // Shared 2-second noise buffer for rain, CO2 extinguisher & radio static
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      sharedNoiseBuf = noiseBuf;
      const data = noiseBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
      }

      // 1. Gentle Monsoon Rain Ambience
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = noiseBuf;
      rainSrc.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1150;
      rainFilter.Q.value = 0.65;

      rainGain = ctx.createGain();
      rainGain.gain.value = 0;

      rainSrc.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(masterGain);
      rainSrc.start();

      // 2. Vehicle Engine Hum (Car / Superbike)
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 55;

      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 220;

      engineGain = ctx.createGain();
      engineGain.gain.value = 0;

      engineOsc.connect(engFilter);
      engFilter.connect(engineGain);
      engineGain.connect(masterGain);
      engineOsc.start();

      // 3. Helicopter Rotor Thump (amplitude-modulated sub pulse)
      rotorOsc = ctx.createOscillator();
      rotorOsc.type = 'triangle';
      rotorOsc.frequency.value = 62;

      rotorLfo = ctx.createOscillator();
      rotorLfo.type = 'sine';
      rotorLfo.frequency.value = 14;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.09;

      rotorGain = ctx.createGain();
      rotorGain.gain.value = 0;

      rotorLfo.connect(lfoDepth);
      lfoDepth.connect(rotorGain.gain);
      rotorOsc.connect(rotorGain);
      rotorGain.connect(masterGain);
      rotorOsc.start();
      rotorLfo.start();

      // 4. CO2 Extinguisher / Spray Mist Noise
      const spraySrc = ctx.createBufferSource();
      spraySrc.buffer = noiseBuf;
      spraySrc.loop = true;

      const sprayFilter = ctx.createBiquadFilter();
      sprayFilter.type = 'highpass';
      sprayFilter.frequency.value = 2100;

      sprayGain = ctx.createGain();
      sprayGain.gain.value = 0;

      spraySrc.connect(sprayFilter);
      sprayFilter.connect(sprayGain);
      sprayGain.connect(masterGain);
      spraySrc.start();

      // 5. Sports/Interceptor Car Continuous Dual-Tone Fiamm Chord (410 Hz + 515 Hz)
      const carFilter = ctx.createBiquadFilter();
      carFilter.type = 'bandpass';
      carFilter.frequency.value = 950;
      carFilter.Q.value = 1.6;
      carHornGain = ctx.createGain();
      carHornGain.gain.value = 0;

      const carOsc1 = ctx.createOscillator();
      carOsc1.type = 'sawtooth';
      carOsc1.frequency.value = 410;
      const carOsc2 = ctx.createOscillator();
      carOsc2.type = 'triangle';
      carOsc2.frequency.value = 515;
      carOsc1.connect(carFilter);
      carOsc2.connect(carFilter);
      carFilter.connect(carHornGain);
      carHornGain.connect(masterGain);
      carOsc1.start();
      carOsc2.start();

      // 6. Neon Superbike Sharp Single-Disc Horn (620 Hz)
      const bikeFilter = ctx.createBiquadFilter();
      bikeFilter.type = 'bandpass';
      bikeFilter.frequency.value = 1280;
      bikeFilter.Q.value = 2.0;
      bikeHornGain = ctx.createGain();
      bikeHornGain.gain.value = 0;

      const bikeOsc = ctx.createOscillator();
      bikeOsc.type = 'square';
      bikeOsc.frequency.value = 620;
      bikeOsc.connect(bikeFilter);
      bikeFilter.connect(bikeHornGain);
      bikeHornGain.connect(masterGain);
      bikeOsc.start();

      // 7. Civic Rescue Helicopter Air-Horn / Tactical Siren Sweep (240 -> 480 Hz)
      const heliFilter = ctx.createBiquadFilter();
      heliFilter.type = 'lowpass';
      heliFilter.frequency.value = 1400;
      heliHornGain = ctx.createGain();
      heliHornGain.gain.value = 0;

      heliHornOsc = ctx.createOscillator();
      heliHornOsc.type = 'sawtooth';
      heliHornOsc.frequency.value = 240;
      heliHornOsc.connect(heliFilter);
      heliFilter.connect(heliHornGain);
      heliHornGain.connect(masterGain);
      heliHornOsc.start();

      // 8. On-Foot Responder Attention Whistle
      footHornGain = ctx.createGain();
      footHornGain.gain.value = 0;
      const footOsc = ctx.createOscillator();
      footOsc.type = 'sine';
      footOsc.frequency.value = 2180;
      footOsc.connect(footHornGain);
      footHornGain.connect(masterGain);
      footOsc.start();

      return true;
    } catch {
      return false;
    }
  }

  function unlock() {
    ensureContext();
  }

  function playWrenchClink(pitch = 880) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, now + 0.08);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  function playHorn() {
    if (!ensureContext() || muted) return;
    const now = ctx.currentTime;
    for (const freq of [392, 493.88]) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1200;
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  function playMissionComplete() {
    if (!ensureContext() || muted) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  function playVoiceBlip(mood = 'alert') {
    if (!ctx || !initialized || muted) return;
    const now = ctx.currentTime;
    if (now - lastVoiceBlipAt < 1.6) return;
    lastVoiceBlipAt = now;

    const base = mood === 'celebrate' ? 620 : mood === 'dodge' ? 480 : 390;
    const second = mood === 'celebrate' ? 840 : mood === 'dodge' ? 350 : 510;
    [base, second].forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.08);
    });
  }

  function playRadioStaticChirp() {
    if (!ctx || !initialized || muted) return;
    const now = ctx.currentTime;

    // Brief walkie-talkie radio squelch static burst
    if (sharedNoiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = sharedNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400;
      bp.Q.value = 1.8;
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.08, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      src.connect(bp);
      bp.connect(sg);
      sg.connect(masterGain);
      src.start(now, Math.random() * 0.8, 0.12);
    }

    // Dual-beep tactical dispatch chirp
    [1460, 1880].forEach((freq, i) => {
      const t = now + 0.04 + i * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.06);
    });
  }

  function playScannerBeep(active = true) {
    if (!ctx || !initialized || muted) return;
    const now = ctx.currentTime;
    const notes = active ? [980, 1480] : [1240, 820];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  function playGreenCorridorChime(active = true) {
    if (!ctx || !initialized || muted) return;
    const now = ctx.currentTime;
    const freqs = active ? [587.3, 880, 1174.6] : [698.4, 523.2];
    freqs.forEach((f, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  function speakGpsCue(text) {
    if (muted || masterVolume < 0.05) return;
    if (typeof window === 'undefined' || !window.speechSynthesis || !text) return;
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking) synth.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      utter.pitch = 1.0;
      utter.volume = Math.min(1, masterVolume * 0.85);
      synth.speak(utter);
    } catch {
      // Ignore speech restrictions silently
    }
  }

  function setMasterVolume(vol) {
    masterVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.56 * masterVolume, ctx.currentTime, 0.04);
    }
    return masterVolume;
  }

  function toggleMute() {
    muted = !muted;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.56 * masterVolume, ctx.currentTime, 0.04);
    }
    return muted;
  }

  function update(dt, { isRaining, activeVehicle, repairingMission, hornHeld = false }) {
    if (!ctx || !initialized) return;
    const now = ctx.currentTime;

    // 1. Continuous hold-to-honk vehicle horns (H key)
    const activeHorn = hornHeld && !muted;
    const vType = activeVehicle ? activeVehicle.type : 'foot';

    carHornGain.gain.setTargetAtTime(activeHorn && vType === 'car' ? 0.28 : 0, now, 0.025);
    bikeHornGain.gain.setTargetAtTime(activeHorn && vType === 'bike' ? 0.24 : 0, now, 0.02);
    footHornGain.gain.setTargetAtTime(activeHorn && vType === 'foot' ? 0.09 : 0, now, 0.025);

    if (activeHorn && vType === 'heli') {
      hornSweepPhase += dt * 4.2;
      const sweep = 240 + (0.5 - 0.5 * Math.cos(hornSweepPhase)) * 240; // 240 Hz -> 480 Hz
      heliHornOsc.frequency.setTargetAtTime(sweep, now, 0.02);
      heliHornGain.gain.setTargetAtTime(0.26, now, 0.03);
    } else {
      hornSweepPhase = 0;
      heliHornGain.gain.setTargetAtTime(0, now, 0.03);
    }

    // 2. Rain ambience
    rainGain.gain.setTargetAtTime(isRaining ? 0.24 : 0, now, 0.25);

    // 2. Engine & Rotor hum
    if (activeVehicle && (activeVehicle.type === 'car' || activeVehicle.type === 'bike')) {
      const spd = Math.abs(activeVehicle.speed || 0);
      const baseFreq = activeVehicle.type === 'bike' ? 78 : 48;
      const freq = baseFreq + spd * (activeVehicle.type === 'bike' ? 2.4 : 1.45);
      engineOsc.frequency.setTargetAtTime(freq, now, 0.08);
      engineGain.gain.setTargetAtTime(0.07 + Math.min(0.1, spd * 0.002), now, 0.08);
      rotorGain.gain.setTargetAtTime(0, now, 0.1);
    } else if (activeVehicle && activeVehicle.type === 'heli') {
      const pwr = activeVehicle.getRotorPower ? activeVehicle.getRotorPower() : 1;
      rotorLfo.frequency.setTargetAtTime(10 + pwr * 8, now, 0.1);
      rotorGain.gain.setTargetAtTime(0.09 * pwr, now, 0.12);
      engineGain.gain.setTargetAtTime(0, now, 0.1);
    } else {
      engineGain.gain.setTargetAtTime(0, now, 0.12);
      rotorGain.gain.setTargetAtTime(0, now, 0.12);
    }

    // 3. Physical Repair Foley
    if (repairingMission) {
      if (repairingMission.type === 'fire') {
        sprayGain.gain.setTargetAtTime(0.18, now, 0.08);
      } else {
        sprayGain.gain.setTargetAtTime(0, now, 0.08);
        repairTick += dt;
        const interval =
          repairingMission.type === 'banyan'
            ? 0.22
            : repairingMission.type === 'cabinet' || repairingMission.type === 'signal'
            ? 0.34
            : 0.45;
        if (repairTick >= interval) {
          repairTick = 0;
          const basePitch =
            repairingMission.type === 'banyan'
              ? 460
              : repairingMission.type === 'drain' || repairingMission.type === 'sluice'
              ? 620
              : 1050;
          playWrenchClink(basePitch + Math.random() * 240);
        }
      }
    } else {
      repairTick = 0;
      sprayGain.gain.setTargetAtTime(0, now, 0.08);
    }
  }

  return {
    unlock,
    toggleMute,
    setMasterVolume,
    getMasterVolume: () => masterVolume,
    isMuted: () => muted,
    playHorn() {}, // Legacy no-op; continuous hold-to-honk runs via update({ hornHeld })
    playVoiceBlip,
    playRadioStaticChirp,
    playScannerBeep,
    playGreenCorridorChime,
    speakGpsCue,
    playMissionComplete,
    update,
  };
}
