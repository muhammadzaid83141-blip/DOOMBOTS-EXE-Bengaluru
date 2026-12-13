import * as THREE from 'three';
import { createMaterialLibrary } from './materials.js?v=20261212g';
import { createHumanHero } from './player.js?v=20261212g';

const SETTINGS_STORAGE_KEY = 'doombots_settings_v1';

/**
 * Glassmorphic HUD & Command Dashboard Controller for DOOMBOTS.EXE // BENGALURU OPEN WORLD.
 * Manages Top-Left Mission & Squad Card, Walkie-Talkie ("Dispatch Priya"),
 * Full-Screen Translucent Command Dashboard (Levels & Campaign + Live 3D Hero/Settings),
 * Bottom-Center Controls Bar, Speedometer, and Landmark Fast-Travel.
 */
export function createHUDController({
  onCycleTime,
  onToggleRain,
  onCycleCamera,
  onNextMission,
  onToggleAudio,
  onTeleport,
  onSettingsToggle,
  onAppearanceChange,
  onControlsChange,
  onGraphicsAudioChange,
  onToggleGreenCorridor,
  onToggleVisionScan,
  onStartLevel,
  onResetCampaign,
  landmarksMeta = {},
}) {
  const zoneNameEl = document.getElementById('zone-name');
  const levelBadgeEl = document.getElementById('level-badge');
  const missionTitleEl = document.getElementById('mission-title');
  const missionStepEl = document.getElementById('mission-desc');
  const missionTimerEl = document.getElementById('mission-timer');
  const missionsSolvedEl = document.getElementById('missions-solved');
  const stabilityEl = document.getElementById('city-stability');
  const stabilityFillEl = document.getElementById('stability-fill');
  const squadChips = Array.from(document.querySelectorAll('#squad-roster .squad-chip'));

  const walkieWidgetEl = document.getElementById('walkie-widget');
  const walkieSubtitleEl = document.getElementById('walkie-subtitle');

  const timeLabelEl = document.getElementById('time-label');
  const rainLabelEl = document.getElementById('rain-label');
  const camLabelEl = document.getElementById('cam-label');
  const audioLabelEl = document.getElementById('audio-label');

  const btnTime = document.getElementById('btn-time');
  const btnRain = document.getElementById('btn-rain');
  const btnCam = document.getElementById('btn-cam');
  const btnNextMission = document.getElementById('btn-next-mission');
  const btnAudio = document.getElementById('btn-audio');
  const btnSettings = document.getElementById('btn-settings');
  const btnGearQuick = document.getElementById('btn-gear-quick');
  const btnDashboardQuick = document.getElementById('btn-dashboard-quick');
  const fpsBadgeEl = document.getElementById('fps-badge');
  const btnGreenCorridor = document.getElementById('btn-green-corridor');
  const btnVisionScan = document.getElementById('btn-vision-scan');

  const impactRescuedEl = document.getElementById('impact-rescued');
  const impactGridlockEl = document.getElementById('impact-gridlock');
  const impactFloodEl = document.getElementById('impact-flood');
  const impactGradeEl = document.getElementById('impact-grade');

  const controlsDock = document.getElementById('controls-dock');
  const btnControlsToggle = document.getElementById('btn-controls-toggle');

  const speedoModeEl = document.getElementById('speedo-mode');
  const speedoKmhEl = document.getElementById('speedo-kmh');
  const speedoAltEl = document.getElementById('speedo-alt');
  const coordsEl = document.getElementById('coords-label');

  const interactPromptEl = document.getElementById('interact-prompt');
  const missionToastEl = document.getElementById('mission-toast');
  const teleportBtns = Array.from(document.querySelectorAll('.teleport-btn'));

  // Command Dashboard elements
  const settingsModalEl = document.getElementById('settings-modal');
  const btnSettingsClose = document.getElementById('btn-settings-close');
  const btnExitQuick = document.getElementById('btn-exit-quick');
  const btnFullscreenQuick = document.getElementById('btn-fullscreen-quick');
  const btnDashExit = document.getElementById('btn-dash-exit');
  const btnDashFullscreen = document.getElementById('btn-dash-fullscreen');
  const tabBtnLevels = document.getElementById('tab-btn-levels');
  const tabBtnSettings = document.getElementById('tab-btn-settings');
  const dashPanelLevels = document.getElementById('dash-panel-levels');
  const dashPanelSettings = document.getElementById('dash-panel-settings');
  const levelsGridEl = document.getElementById('levels-grid');
  const sectorStripEl = document.getElementById('sector-progress-strip');
  const campUnlockedEl = document.getElementById('camp-unlocked-count');
  const campStarsEl = document.getElementById('camp-stars-count');
  const campActiveEl = document.getElementById('camp-active-label');
  const campResultBannerEl = document.getElementById('campaign-result-banner');
  const btnResetCampaign = document.getElementById('btn-reset-campaign');

  const heroPreviewCanvas = document.getElementById('hero-preview-canvas');
  const setJacketEl = document.getElementById('set-jacket');
  const setHairEl = document.getElementById('set-hair');
  const setBeardEl = document.getElementById('set-beard');
  const setSunglassesEl = document.getElementById('set-sunglasses');
  const skinSwatchEls = Array.from(document.querySelectorAll('#set-skin-swatches .skin-swatch'));

  const setSensEl = document.getElementById('set-sens');
  const valSensEl = document.getElementById('val-sens');
  const setJoySensEl = document.getElementById('set-joy-sens');
  const valJoySensEl = document.getElementById('val-joy-sens');
  const setFovEl = document.getElementById('set-fov');
  const valFovEl = document.getElementById('val-fov');
  const setInvertYEl = document.getElementById('set-invert-y');
  const setAutoSprintEl = document.getElementById('set-autosprint');
  const setJoystickEl = document.getElementById('set-joystick');

  const virtualJoystickEl = document.getElementById('virtual-joystick');
  const joystickBaseEl = document.getElementById('joystick-base');
  const joystickNubEl = document.getElementById('joystick-nub');

  const setQualityEl = document.getElementById('set-quality');
  const setDensityEl = document.getElementById('set-density');
  const setOutlineEl = document.getElementById('set-outline');
  const valOutlineEl = document.getElementById('val-outline');
  const setVolumeEl = document.getElementById('set-volume');
  const valVolumeEl = document.getElementById('val-volume');
  const setSubtitlesEl = document.getElementById('set-subtitles');

  let toastTimer = 0;
  let walkieTimer = 0;
  let settingsOpen = settingsModalEl ? !settingsModalEl.classList.contains('hidden') : false;
  let activeDashTab = 'levels';
  let subtitlesEnabled = true;
  let lastDispatchText = 'Radio standing by on Bengaluru Civic-Tech Emergency Channel 04...';
  let latestCampaignState = null;

  const appearanceState = {
    jacketStyle: 'black',
    hairStyle: 'quiff',
    beardStyle: 'full',
    sunglasses: true,
    skinTone: 0xc98a63,
  };

  const controlsState = {
    sensitivity: 1.0,
    joystickSensitivity: 1.0,
    fov: 65,
    invertY: false,
    autoSprint: false,
    showJoystick: true,
  };

  const graphicsState = {
    quality: 'performance',
    density: 'high',
    outlineThickness: 1.0,
    masterVolume: 0.72,
    subtitlesEnabled: true,
  };

  function loadSavedSettings() {
    try {
      const raw = window.localStorage?.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed.appearance) Object.assign(appearanceState, parsed.appearance);
      if (parsed.controls) Object.assign(controlsState, parsed.controls);
      if (parsed.graphics) {
        Object.assign(graphicsState, parsed.graphics);
        if (graphicsState.quality === 'high') graphicsState.quality = 'performance';
        if (graphicsState.quality === 'ultra') graphicsState.quality = 'cinematic';
        if (!['performance', 'balanced', 'cinematic'].includes(graphicsState.quality)) {
          graphicsState.quality = 'performance';
        }
      }
      subtitlesEnabled = Boolean(graphicsState.subtitlesEnabled);
    } catch {
      // Ignore storage errors
    }
  }

  function saveSettings() {
    try {
      window.localStorage?.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          appearance: appearanceState,
          controls: controlsState,
          graphics: graphicsState,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  loadSavedSettings();

  // Live 3D Hero Preview Renderer (runs only while Dashboard > Settings tab is visible)
  let previewCtrl = null;
  function ensureHeroPreview() {
    if (previewCtrl || !heroPreviewCanvas) return previewCtrl;
    try {
      const w = heroPreviewCanvas.width || 232;
      const h = heroPreviewCanvas.height || 290;
      const pRenderer = new THREE.WebGLRenderer({
        canvas: heroPreviewCanvas,
        antialias: true,
        alpha: true,
      });
      pRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      pRenderer.setSize(w, h, false);
      pRenderer.outputColorSpace = THREE.SRGBColorSpace;

      const pScene = new THREE.Scene();
      const pCam = new THREE.PerspectiveCamera(34, w / h, 0.1, 30);
      pCam.position.set(0, 1.15, 3.35);
      pCam.lookAt(0, 0.96, 0);

      const pHemi = new THREE.HemisphereLight(0xd8ecff, 0x26324d, 1.25);
      const pKey = new THREE.DirectionalLight(0xffe5bd, 2.1);
      pKey.position.set(2.5, 4.0, 3.2);
      const pRim = new THREE.DirectionalLight(0x00c7fd, 1.2);
      pRim.position.set(-2.5, 2.2, -2.5);
      pScene.add(pHemi, pKey, pRim);

      const pMats = createMaterialLibrary();
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.78, 0.12, 24),
        pMats.makeToon({ color: 0x16243d })
      );
      pedestal.position.y = -0.06;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.66, 0.74, 32),
        new THREE.MeshBasicMaterial({ color: 0x00c7fd, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.y = 0.01;
      pScene.add(pedestal, ring);

      const previewHero = createHumanHero(pMats);
      previewHero.setAppearance(appearanceState);
      pScene.add(previewHero.mesh);

      let previewYaw = 0.35;
      let dragging = false;
      let lastX = 0;

      heroPreviewCanvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        if (heroPreviewCanvas.setPointerCapture) {
          try {
            heroPreviewCanvas.setPointerCapture(e.pointerId);
          } catch {}
        }
      });
      heroPreviewCanvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        previewYaw += dx * 0.016;
      });
      const endDrag = () => {
        dragging = false;
      };
      heroPreviewCanvas.addEventListener('pointerup', endDrag);
      heroPreviewCanvas.addEventListener('pointercancel', endDrag);

      let lastT = performance.now();
      let rafId = 0;
      const tick = (now) => {
        rafId = requestAnimationFrame(tick);
        if (!settingsOpen || activeDashTab !== 'settings') {
          lastT = now;
          return;
        }
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        if (!dragging) previewYaw += dt * 0.55;
        previewHero.mesh.rotation.y = previewYaw;
        previewHero.update(dt, 'idle');
        pRenderer.render(pScene, pCam);
      };
      rafId = requestAnimationFrame(tick);

      previewCtrl = {
        hero: previewHero,
        destroy() {
          cancelAnimationFrame(rafId);
          pRenderer.dispose();
        },
      };
    } catch {
      previewCtrl = null;
    }
    return previewCtrl;
  }

  function syncSettingsDOM() {
    if (setJacketEl) setJacketEl.value = appearanceState.jacketStyle;
    if (setHairEl) setHairEl.value = appearanceState.hairStyle;
    if (setBeardEl) setBeardEl.value = appearanceState.beardStyle;
    if (setSunglassesEl) setSunglassesEl.checked = Boolean(appearanceState.sunglasses);
    for (const sw of skinSwatchEls) {
      const val = Number.parseInt(sw.dataset.skin, 16);
      sw.classList.toggle('active', val === appearanceState.skinTone);
    }

    if (setSensEl) setSensEl.value = String(controlsState.sensitivity);
    if (valSensEl) valSensEl.textContent = `${controlsState.sensitivity.toFixed(1)}x`;
    if (setJoySensEl) setJoySensEl.value = String(controlsState.joystickSensitivity);
    if (valJoySensEl) valJoySensEl.textContent = `${controlsState.joystickSensitivity.toFixed(1)}x`;
    if (setFovEl) setFovEl.value = String(controlsState.fov);
    if (valFovEl) valFovEl.textContent = `${controlsState.fov}°`;
    if (setInvertYEl) setInvertYEl.checked = Boolean(controlsState.invertY);
    if (setAutoSprintEl) setAutoSprintEl.checked = Boolean(controlsState.autoSprint);
    if (setJoystickEl) setJoystickEl.checked = Boolean(controlsState.showJoystick);
    if (virtualJoystickEl) {
      virtualJoystickEl.classList.toggle('hidden', !controlsState.showJoystick);
    }

    if (setQualityEl) setQualityEl.value = graphicsState.quality;
    if (setDensityEl) setDensityEl.value = graphicsState.density;
    if (setOutlineEl) setOutlineEl.value = String(graphicsState.outlineThickness);
    if (valOutlineEl) valOutlineEl.textContent = `${graphicsState.outlineThickness.toFixed(1)}x`;
    const pct = Math.round(graphicsState.masterVolume * 100);
    if (setVolumeEl) setVolumeEl.value = String(pct);
    if (valVolumeEl) valVolumeEl.textContent = `${pct}%`;
    if (setSubtitlesEl) setSubtitlesEl.checked = Boolean(graphicsState.subtitlesEnabled);
  }

  syncSettingsDOM();

  function switchDashboardTab(tabName = 'levels') {
    activeDashTab = tabName === 'settings' ? 'settings' : 'levels';
    if (tabBtnLevels) {
      tabBtnLevels.classList.toggle('active', activeDashTab === 'levels');
      tabBtnLevels.setAttribute('aria-selected', String(activeDashTab === 'levels'));
    }
    if (tabBtnSettings) {
      tabBtnSettings.classList.toggle('active', activeDashTab === 'settings');
      tabBtnSettings.setAttribute('aria-selected', String(activeDashTab === 'settings'));
    }
    if (dashPanelLevels) dashPanelLevels.classList.toggle('hidden', activeDashTab !== 'levels');
    if (dashPanelSettings) dashPanelSettings.classList.toggle('hidden', activeDashTab !== 'settings');

    if (activeDashTab === 'settings') {
      ensureHeroPreview();
      if (previewCtrl) previewCtrl.hero.setAppearance(appearanceState);
    }
  }

  function renderDifficultyClass(diff) {
    const d = String(diff || '').toUpperCase();
    if (d.startsWith('EASY')) return 'diff-easy';
    if (d.startsWith('MEDIUM')) return 'diff-medium';
    if (d === 'NIGHTMARE' || d === 'EXPERT') return 'diff-nightmare';
    return 'diff-hard';
  }

  function formatDurationMMSS(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function renderStarsText(stars = 0) {
    let out = '';
    for (let i = 1; i <= 3; i++) {
      out += i <= stars ? '★' : '☆';
    }
    return out;
  }

  function renderCampaignDashboard(campaign) {
    if (!campaign) return;
    latestCampaignState = campaign;

    if (campUnlockedEl) {
      campUnlockedEl.textContent = `${campaign.unlockedLevel} / ${campaign.totalLevels}`;
    }
    if (campStarsEl) {
      campStarsEl.textContent = `★ ${campaign.totalStars} / ${campaign.maxStars}`;
    }
    if (campActiveEl) {
      campActiveEl.textContent = `LEVEL ${campaign.activeLevel} (LOCKED)`;
    }

    // Update Landmark fast-travel button lock states
    for (const btn of teleportBtns) {
      const lm = landmarksMeta[btn.dataset.zone];
      if (!lm) continue;
      const isLocked = (lm.minLevel || 1) > campaign.unlockedLevel;
      btn.classList.toggle('locked', isLocked);
      btn.title = isLocked
        ? `Locked — Unlock Level ${lm.minLevel} in Command Dashboard [TAB]`
        : `Fast-travel to ${lm.label}`;
      if (!btn.dataset.baseLabel) btn.dataset.baseLabel = btn.textContent.trim();
      btn.textContent = isLocked ? `🔒 ${btn.dataset.baseLabel}` : btn.dataset.baseLabel;
    }

    if (sectorStripEl) {
      sectorStripEl.innerHTML = campaign.levels
        .map((lvl) => {
          const cls = [
            'sector-node',
            lvl.unlocked ? 'unlocked' : '',
            lvl.completed ? 'completed' : '',
            lvl.active ? 'active' : '',
          ]
            .filter(Boolean)
            .join(' ');
          const shortDistrict = lvl.district.split('&')[0].trim();
          return `<div class="${cls}"><div>L${lvl.level}</div><div>${shortDistrict}</div></div>`;
        })
        .join('');
    }

    if (levelsGridEl) {
      levelsGridEl.innerHTML = campaign.levels
        .map((lvl) => {
          const statusCls = lvl.completed
            ? 'completed'
            : lvl.unlocked
            ? 'unlocked'
            : 'locked';
          const statusText = lvl.completed
            ? `COMPLETED ${renderStarsText(lvl.stars)}`
            : lvl.unlocked
            ? 'UNLOCKED - START'
            : 'LOCKED';
          const btnClass = lvl.completed ? 'level-play-btn replay' : 'level-play-btn';
          const btnLabel = !lvl.unlocked
            ? `🔒 UNLOCK AT LVL ${lvl.level - 1}`
            : lvl.completed
            ? 'REPLAY LEVEL'
            : lvl.active
            ? 'PLAY / RESTART LEVEL'
            : 'PLAY LEVEL';
          const metaText = lvl.completed
            ? `Best: ${formatDurationMMSS(lvl.bestTimeUsedSec)} · ${lvl.bestStabilityPct}% Stability`
            : `Time Limit: ${formatDurationMMSS(lvl.timeLimitSec)}`;

          return `
            <article class="level-card ${lvl.unlocked ? 'unlocked' : 'locked'} ${
            lvl.active ? 'active-run' : ''
          }">
              <div>
                <div class="level-card-top">
                  <span class="level-num">LEVEL 0${lvl.level}${lvl.active ? ' · ACTIVE' : ''}</span>
                  <span class="diff-pill ${renderDifficultyClass(lvl.difficulty)}">${lvl.difficulty}</span>
                </div>
                <div class="level-title">${lvl.title}</div>
                <div class="level-district">${lvl.district} · <span class="task-count-pill">${lvl.taskCountLabel || ''}</span></div>
                <div class="level-unlocks">Sector: ${lvl.unlocksLabel}</div>
              </div>
              <div>
                <div class="level-status-row">
                  <span class="status-badge ${statusCls}">${statusText}</span>
                  <span class="level-stars">${renderStarsText(lvl.stars)}</span>
                </div>
                <div class="level-meta-line">${metaText}</div>
                <button
                  class="${btnClass}"
                  data-level="${lvl.level}"
                  type="button"
                  ${lvl.unlocked ? '' : 'disabled'}
                >
                  ${btnLabel}
                </button>
              </div>
            </article>
          `;
        })
        .join('');

      const playButtons = levelsGridEl.querySelectorAll('.level-play-btn[data-level]');
      for (const btn of playButtons) {
        btn.addEventListener('click', () => {
          const lvlNum = Number.parseInt(btn.dataset.level, 10);
          if (campResultBannerEl) campResultBannerEl.classList.add('hidden');
          if (onStartLevel) onStartLevel(lvlNum);
          toggleSettings(false);
        });
      }
    }
  }

  function showCampaignResult({
    type,
    level,
    title,
    stars = 0,
    timeUsedSec = 0,
    stabilityPct = 0,
    stabilityGained = 25,
    tasksCompleted = 1,
    nextLevelSpec = null,
  }) {
    if (!campResultBannerEl) return;
    campResultBannerEl.classList.remove('hidden', 'expired');
    if (type === 'expired') {
      campResultBannerEl.classList.add('expired');
      campResultBannerEl.innerHTML = `
        <div class="result-banner-info">
          <strong>TIME EXPIRED — LEVEL ${level}: ${title.toUpperCase()}</strong>
          <span>District stabilization timed out. Retry Level ${level} or switch to another unlocked sector.</span>
        </div>
        <div class="result-banner-actions">
          <button id="btn-banner-retry" class="level-play-btn replay" type="button">Replay</button>
        </div>
      `;
    } else {
      campResultBannerEl.innerHTML = `
        <div class="result-banner-info">
          <div class="result-summary-top">
            <span class="result-kicker">LEVEL COMPLETE</span>
            <span class="result-big-stars" aria-label="${stars} out of 3 stars">${renderStarsText(stars)}</span>
          </div>
          <strong>LEVEL ${level}: ${title.toUpperCase()}</strong>
          <div class="result-metrics-row">
            <span>TIME TAKEN: <b>${formatDurationMMSS(timeUsedSec)}</b></span>
            <span>STABILITY GAINED: <b>+${stabilityGained}%</b></span>
            <span>LEVEL STABILITY: <b>${stabilityPct}%</b></span>
            <span>TASKS CLEARED: <b>${tasksCompleted}</b></span>
          </div>
          <span class="result-unlock-line">${
            nextLevelSpec
              ? `Unlocked Level ${nextLevelSpec.level}: ${nextLevelSpec.district}`
              : 'All 8 Bengaluru Campaign Levels Complete!'
          }</span>
        </div>
        <div class="result-banner-actions">
          ${
            nextLevelSpec
              ? `<button id="btn-banner-next" class="level-play-btn" type="button">Next Level (Lvl ${nextLevelSpec.level})</button>`
              : ''
          }
          <button id="btn-banner-retry" class="level-play-btn replay" type="button">Replay</button>
        </div>
      `;
    }

    const retryBtn = document.getElementById('btn-banner-retry');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        campResultBannerEl.classList.add('hidden');
        if (onStartLevel) onStartLevel(level);
        toggleSettings(false);
      });
    }
    const nextBtn = document.getElementById('btn-banner-next');
    if (nextBtn && nextLevelSpec) {
      nextBtn.addEventListener('click', () => {
        campResultBannerEl.classList.add('hidden');
        if (onStartLevel) onStartLevel(nextLevelSpec.level);
        toggleSettings(false);
      });
    }

    switchDashboardTab('levels');
    toggleSettings(true);
  }

  const blurAfterClick = (btn, fn) => {
    if (!btn) return;
    btn.addEventListener('click', () => {
      btn.blur();
      if (fn) fn();
    });
  };
  blurAfterClick(btnTime, onCycleTime);
  blurAfterClick(btnRain, onToggleRain);
  blurAfterClick(btnCam, onCycleCamera);
  blurAfterClick(btnNextMission, onNextMission);
  blurAfterClick(btnAudio, onToggleAudio);
  blurAfterClick(btnGreenCorridor, onToggleGreenCorridor);
  blurAfterClick(btnVisionScan, onToggleVisionScan);

  function toggleSettings(forceState, preferredTab = null) {
    settingsOpen = typeof forceState === 'boolean' ? forceState : !settingsOpen;
    if (settingsOpen && typeof resetJoystick === 'function') {
      resetJoystick();
    }
    if (settingsOpen && preferredTab) {
      switchDashboardTab(preferredTab);
    } else if (settingsOpen && activeDashTab === 'settings') {
      ensureHeroPreview();
    }
    if (settingsModalEl) {
      settingsModalEl.classList.toggle('hidden', !settingsOpen);
    }
    if (onSettingsToggle) onSettingsToggle(settingsOpen);
    return settingsOpen;
  }

  function handleToggleFullscreen() {
    if (window.electronAPI?.toggleFullscreen) {
      window.electronAPI.toggleFullscreen();
      return;
    }
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (document.documentElement?.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial in restricted browsers
    }
  }

  function handleExitGame() {
    if (document.pointerLockElement && document.exitPointerLock) {
      try {
        document.exitPointerLock();
      } catch {}
    }
    if (window.electronAPI?.quitGame) {
      window.electronAPI.quitGame();
      return;
    }
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch {}
    showToast('GAME SESSION EXITED — CLOSE TAB OR CLICK RESUME TO CONTINUE');
    try {
      window.close();
    } catch {}
  }

  if (btnSettings) btnSettings.addEventListener('click', () => toggleSettings(true, 'levels'));
  if (btnDashboardQuick) btnDashboardQuick.addEventListener('click', () => toggleSettings(true, 'levels'));
  if (btnGearQuick) btnGearQuick.addEventListener('click', () => toggleSettings(true, 'settings'));
  if (btnSettingsClose) btnSettingsClose.addEventListener('click', () => toggleSettings(false));
  if (btnFullscreenQuick) btnFullscreenQuick.addEventListener('click', handleToggleFullscreen);
  if (btnDashFullscreen) btnDashFullscreen.addEventListener('click', handleToggleFullscreen);
  if (btnExitQuick) btnExitQuick.addEventListener('click', handleExitGame);
  if (btnDashExit) btnDashExit.addEventListener('click', handleExitGame);
  if (tabBtnLevels) tabBtnLevels.addEventListener('click', () => switchDashboardTab('levels'));
  if (tabBtnSettings) tabBtnSettings.addEventListener('click', () => switchDashboardTab('settings'));
  if (btnResetCampaign) {
    btnResetCampaign.addEventListener('click', () => {
      if (campResultBannerEl) campResultBannerEl.classList.add('hidden');
      if (onResetCampaign) onResetCampaign();
    });
  }
  if (settingsModalEl) {
    settingsModalEl.addEventListener('click', (e) => {
      if (e.target === settingsModalEl) toggleSettings(false);
    });
  }

  function emitAppearance() {
    saveSettings();
    if (previewCtrl) previewCtrl.hero.setAppearance(appearanceState);
    if (onAppearanceChange) onAppearanceChange({ ...appearanceState });
  }
  function emitControls() {
    saveSettings();
    if (onControlsChange) onControlsChange({ ...controlsState });
  }
  function emitGraphicsAudio() {
    saveSettings();
    if (onGraphicsAudioChange) onGraphicsAudioChange({ ...graphicsState });
  }

  if (setJacketEl) {
    setJacketEl.addEventListener('change', () => {
      appearanceState.jacketStyle = setJacketEl.value;
      emitAppearance();
    });
  }
  if (setHairEl) {
    setHairEl.addEventListener('change', () => {
      appearanceState.hairStyle = setHairEl.value;
      emitAppearance();
    });
  }
  if (setBeardEl) {
    setBeardEl.addEventListener('change', () => {
      appearanceState.beardStyle = setBeardEl.value;
      emitAppearance();
    });
  }
  if (setSunglassesEl) {
    setSunglassesEl.addEventListener('change', () => {
      appearanceState.sunglasses = setSunglassesEl.checked;
      emitAppearance();
    });
  }
  for (const sw of skinSwatchEls) {
    sw.addEventListener('click', () => {
      for (const el of skinSwatchEls) el.classList.remove('active');
      sw.classList.add('active');
      appearanceState.skinTone = Number.parseInt(sw.dataset.skin, 16);
      emitAppearance();
    });
  }

  if (setSensEl) {
    setSensEl.addEventListener('input', () => {
      controlsState.sensitivity = Number.parseFloat(setSensEl.value);
      if (valSensEl) valSensEl.textContent = `${controlsState.sensitivity.toFixed(1)}x`;
      emitControls();
    });
  }
  if (setJoySensEl) {
    setJoySensEl.addEventListener('input', () => {
      controlsState.joystickSensitivity = Number.parseFloat(setJoySensEl.value);
      if (valJoySensEl) valJoySensEl.textContent = `${controlsState.joystickSensitivity.toFixed(1)}x`;
      emitControls();
    });
  }
  if (setFovEl) {
    setFovEl.addEventListener('input', () => {
      controlsState.fov = Number.parseInt(setFovEl.value, 10);
      if (valFovEl) valFovEl.textContent = `${controlsState.fov}°`;
      emitControls();
    });
  }
  if (setInvertYEl) {
    setInvertYEl.addEventListener('change', () => {
      controlsState.invertY = setInvertYEl.checked;
      emitControls();
    });
  }
  if (setAutoSprintEl) {
    setAutoSprintEl.addEventListener('change', () => {
      controlsState.autoSprint = setAutoSprintEl.checked;
      emitControls();
    });
  }
  if (setJoystickEl) {
    setJoystickEl.addEventListener('change', () => {
      controlsState.showJoystick = setJoystickEl.checked;
      if (virtualJoystickEl) {
        virtualJoystickEl.classList.toggle('hidden', !setJoystickEl.checked);
      }
      if (!setJoystickEl.checked) {
        resetJoystick();
      }
      emitControls();
    });
  }

  // Responsive touch/pointer virtual analog joystick
  const joystickRaw = { x: 0, y: 0 };
  let joystickPointerId = null;

  function updateJoystickFromClient(clientX, clientY) {
    if (!joystickBaseEl || !joystickNubEl) return;
    const rect = joystickBaseEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = Math.max(18, rect.width * 0.5 - 16);

    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }

    joystickNubEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    joystickRaw.x = dx / maxR;
    joystickRaw.y = -dy / maxR; // Upward on pad = positive forward/throttle
  }

  function resetJoystick() {
    joystickPointerId = null;
    joystickRaw.x = 0;
    joystickRaw.y = 0;
    if (joystickNubEl) joystickNubEl.style.transform = 'translate(0px, 0px)';
    if (joystickBaseEl) joystickBaseEl.classList.remove('active');
  }

  if (joystickBaseEl) {
    joystickBaseEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      joystickPointerId = e.pointerId;
      joystickBaseEl.classList.add('active');
      if (joystickBaseEl.setPointerCapture) {
        try {
          joystickBaseEl.setPointerCapture(e.pointerId);
        } catch {}
      }
      updateJoystickFromClient(e.clientX, e.clientY);
    });
    joystickBaseEl.addEventListener('pointermove', (e) => {
      if (joystickPointerId !== e.pointerId) return;
      e.stopPropagation();
      updateJoystickFromClient(e.clientX, e.clientY);
    });
    const endJoy = (e) => {
      if (joystickPointerId === e.pointerId) {
        e.stopPropagation();
        resetJoystick();
      }
    };
    joystickBaseEl.addEventListener('pointerup', endJoy);
    joystickBaseEl.addEventListener('pointercancel', endJoy);
  }

  if (setQualityEl) {
    setQualityEl.addEventListener('change', () => {
      graphicsState.quality = setQualityEl.value;
      emitGraphicsAudio();
    });
  }
  if (setDensityEl) {
    setDensityEl.addEventListener('change', () => {
      graphicsState.density = setDensityEl.value;
      emitGraphicsAudio();
    });
  }
  if (setOutlineEl) {
    setOutlineEl.addEventListener('input', () => {
      graphicsState.outlineThickness = Number.parseFloat(setOutlineEl.value);
      if (valOutlineEl) valOutlineEl.textContent = `${graphicsState.outlineThickness.toFixed(1)}x`;
      emitGraphicsAudio();
    });
  }
  if (setVolumeEl) {
    setVolumeEl.addEventListener('input', () => {
      const pct = Number.parseInt(setVolumeEl.value, 10);
      graphicsState.masterVolume = pct / 100;
      if (valVolumeEl) valVolumeEl.textContent = `${pct}%`;
      emitGraphicsAudio();
    });
  }
  if (setSubtitlesEl) {
    setSubtitlesEl.addEventListener('change', () => {
      subtitlesEnabled = setSubtitlesEl.checked;
      graphicsState.subtitlesEnabled = subtitlesEnabled;
      if (walkieWidgetEl) {
        walkieWidgetEl.classList.toggle('subtitles-muted', !subtitlesEnabled);
      }
      if (walkieSubtitleEl) {
        walkieSubtitleEl.textContent = subtitlesEnabled
          ? lastDispatchText
          : 'Radio subtitles hidden (Enable in Settings > Graphics & Audio)';
      }
      emitGraphicsAudio();
    });
  }

  let userToggledControls = false;

  function setControlsCollapsed(collapsed) {
    if (!controlsDock || !btnControlsToggle) return;
    controlsDock.classList.toggle('collapsed', collapsed);
    btnControlsToggle.textContent = collapsed ? 'CONTROLS ▲' : 'CONTROLS ▼';
  }

  function syncResponsiveControls() {
    if (userToggledControls) return;
    setControlsCollapsed(window.innerWidth <= 1120);
  }

  if (btnControlsToggle && controlsDock) {
    btnControlsToggle.addEventListener('click', () => {
      userToggledControls = true;
      const collapsed = !controlsDock.classList.contains('collapsed');
      setControlsCollapsed(collapsed);
    });
    syncResponsiveControls();
    window.addEventListener('resize', syncResponsiveControls);
  }

  for (const btn of teleportBtns) {
    btn.addEventListener('click', () => {
      btn.blur();
      if (onTeleport) onTeleport(btn.dataset.zone);
    });
  }

  function mapVehicleBadge(activeVehicle) {
    if (!activeVehicle) return 'ON FOOT';
    if (activeVehicle.type === 'car') return 'INTERCEPTOR CAR';
    if (activeVehicle.type === 'bike') return 'NEON SUPERBIKE';
    return 'RESCUE HELI';
  }

  function setMissionTimer(secondsRemaining = 0) {
    if (!missionTimerEl) return;
    const sec = Math.max(0, Math.ceil(secondsRemaining));
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    missionTimerEl.textContent = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    missionTimerEl.classList.toggle('urgent', sec <= 25);
  }

  function setSquadRoster(recruitedIds = []) {
    for (const chip of squadChips) {
      const m = chip.dataset.member;
      chip.classList.toggle('recruited', m === 'hero' || recruitedIds.includes(m));
    }
  }

  function setCityImpact(impact) {
    if (!impact) return;
    if (impactRescuedEl) impactRescuedEl.textContent = String(impact.commutersRescued ?? 0);
    if (impactGridlockEl) impactGridlockEl.textContent = `${impact.gridlockHoursSaved ?? 0}h`;
    if (impactFloodEl) impactFloodEl.textContent = `${impact.floodwaterDrainedKL ?? 0} kL`;
    if (impactGradeEl) impactGradeEl.textContent = impact.resilienceGrade || 'D';
  }

  return {
    isSettingsOpen() {
      return settingsOpen;
    },
    getInitialSettings() {
      return {
        appearance: { ...appearanceState },
        controls: { ...controlsState },
        graphics: { ...graphicsState },
      };
    },
    getJoystickInput() {
      return {
        x: Math.max(-1, Math.min(1, joystickRaw.x * controlsState.joystickSensitivity)),
        y: Math.max(-1, Math.min(1, joystickRaw.y * controlsState.joystickSensitivity)),
      };
    },
    toggleSettings,
    switchDashboardTab,
    showCampaignResult,
    renderCampaignDashboard,
    setActiveLandmark(zoneKey) {
      for (const b of teleportBtns) {
        b.classList.toggle('active', b.dataset.zone === zoneKey);
      }
    },
    setAtmosphereLabels({ timeName, isRaining }) {
      if (timeLabelEl) timeLabelEl.textContent = timeName.toUpperCase();
      if (rainLabelEl) rainLabelEl.textContent = isRaining ? 'MONSOON' : 'CLEAR';
      if (btnRain) btnRain.classList.toggle('rain-active', isRaining);
    },
    setCameraLabel(name) {
      if (camLabelEl) camLabelEl.textContent = name;
    },
    setAudioMuted(muted) {
      if (audioLabelEl) audioLabelEl.textContent = muted ? 'MUTED' : 'AUDIO ON';
      if (btnAudio) btnAudio.classList.toggle('muted-active', muted);
    },
    setFPS(fps) {
      if (!fpsBadgeEl) return;
      const val = Math.max(1, Math.round(fps));
      fpsBadgeEl.textContent = `${val} FPS`;
      fpsBadgeEl.classList.toggle('fps-mid', val >= 30 && val < 50);
      fpsBadgeEl.classList.toggle('fps-low', val < 30);
    },
    setMissionTimer,
    setSquadRoster,
    triggerDispatch(text, { urgent = false, duration = 6.5 } = {}) {
      lastDispatchText = text;
      if (walkieSubtitleEl) {
        walkieSubtitleEl.textContent = subtitlesEnabled
          ? text
          : 'Radio transmission active (subtitles hidden in Settings)';
      }
      if (walkieWidgetEl) {
        walkieWidgetEl.classList.add('transmitting');
        walkieWidgetEl.classList.toggle('urgent', Boolean(urgent));
      }
      walkieTimer = duration;
    },
    setMissionProgress({
      missionsSolved,
      totalCatalog = 2,
      activeLevel = 1,
      levelSpec = null,
      campaign = null,
      stabilityPct,
      activeMission,
      recruitedSquad = [],
      timeRemaining = 120,
      impact,
    }) {
      if (missionsSolvedEl) missionsSolvedEl.textContent = `${missionsSolved} / ${totalCatalog}`;
      if (levelBadgeEl && levelSpec) {
        levelBadgeEl.textContent = `LEVEL ${activeLevel} · ${levelSpec.difficulty} (LOCKED)`;
      }
      if (stabilityEl) stabilityEl.textContent = `${stabilityPct}%`;
      if (stabilityFillEl) stabilityFillEl.style.width = `${stabilityPct}%`;
      setSquadRoster(recruitedSquad);
      setMissionTimer(timeRemaining);
      if (impact) setCityImpact(impact);
      if (campaign) renderCampaignDashboard(campaign);
      if (activeMission) {
        if (missionTitleEl) {
          missionTitleEl.textContent = `#${activeMission.id} · ${activeMission.title}`;
        }
        if (missionStepEl) {
          missionStepEl.textContent = `Walk to hazard and press [E] to repair (${activeMission.actionDesc})`;
        }
      }
    },
    setGreenCorridorActive(active) {
      if (btnGreenCorridor) btnGreenCorridor.classList.toggle('active', Boolean(active));
    },
    setVisionActive(active) {
      if (btnVisionScan) btnVisionScan.classList.toggle('active', Boolean(active));
    },
    setCityImpact,
    showToast(text) {
      if (!missionToastEl) return;
      missionToastEl.textContent = text;
      missionToastEl.classList.remove('hidden');
      toastTimer = 3.5;
    },
    updateFrame(
      dt,
      {
        district,
        focusPos,
        speedMS,
        activeVehicle,
        promptText,
        isRepairing,
        activeMission,
        timeRemaining,
        impact,
      }
    ) {
      if (zoneNameEl) zoneNameEl.textContent = district;
      if (typeof timeRemaining === 'number') setMissionTimer(timeRemaining);
      if (impact) setCityImpact(impact);

      if (speedoModeEl) speedoModeEl.textContent = mapVehicleBadge(activeVehicle);
      if (speedoKmhEl) speedoKmhEl.textContent = String(Math.round(speedMS * 3.6));
      if (speedoAltEl) speedoAltEl.textContent = `ALT ${focusPos.y.toFixed(1)}m`;
      if (coordsEl) {
        coordsEl.textContent = `X:${Math.round(focusPos.x)} Z:${Math.round(focusPos.z)}`;
      }

      if (missionStepEl && activeMission) {
        if (isRepairing) {
          missionStepEl.textContent = `Performing hands-on repair: ${activeMission.actionDesc}`;
        } else {
          const dist = Math.hypot(activeMission.x - focusPos.x, activeMission.z - focusPos.z);
          if (dist <= 6.8) {
            missionStepEl.textContent = activeVehicle
              ? 'Exit vehicle [F], then press [E] to repair'
              : `Press [E] now: ${activeMission.actionDesc}`;
          } else {
            missionStepEl.textContent = `Follow 3D GPS (${Math.round(dist)}m) & press [E] to repair`;
          }
        }
      }

      if (interactPromptEl) {
        if (promptText) {
          interactPromptEl.classList.remove('hidden');
          interactPromptEl.textContent = promptText;
        } else {
          interactPromptEl.classList.add('hidden');
        }
      }

      if (toastTimer > 0) {
        toastTimer = Math.max(0, toastTimer - dt);
        if (toastTimer === 0 && missionToastEl) {
          missionToastEl.classList.add('hidden');
        }
      }

      if (walkieTimer > 0) {
        walkieTimer = Math.max(0, walkieTimer - dt);
        if (walkieTimer === 0 && walkieWidgetEl) {
          walkieWidgetEl.classList.remove('transmitting');
        }
      }
    },
  };
}
