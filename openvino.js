/**
 * Intel® OpenVINO™ Co-Pilot Visor & WebSocket Telemetry Bridge (ws://localhost:8765).
 * Streams live Bengaluru Open-World state every 1s and updates AI threat/routing telemetry.
 */
export function createOpenVINOCopilot({
  onRouteToHotspot,
  onGreenCorridorCommand,
} = {}) {
  const badgeEl = document.getElementById('ov-badge');
  const deviceEl = document.getElementById('ov-device');
  const latencyEl = document.getElementById('ov-latency');
  const riskEl = document.getElementById('ov-risk');
  const hotspotEl = document.getElementById('ov-hotspot');
  const recEl = document.getElementById('ov-rec');
  const routeBtn = document.getElementById('btn-ai-route');

  let ws = null;
  let connected = false;
  let retryDelay = 3000;
  let retryTimer = null;
  let lastSendAt = 0;

  let currentTelemetry = null;
  let currentPriorityZone = 'Bellandur Substation';
  let currentDevice = 'NPU';
  let currentLatencyMs = 4.3;
  let hotspotHoldUntilMs = 0;

  function setStatusBadge(isLive) {
    connected = isLive;
    if (!badgeEl) return;
    badgeEl.textContent = isLive ? 'LIVE: OPENVINO LOCAL' : 'ON-DEVICE SIM';
    badgeEl.classList.toggle('ov-live', isLive);
    badgeEl.classList.toggle('ov-sim', !isLive);
  }

  function applyInferenceResult({
    device = 'NPU',
    latency_ms = 5.4,
    risk_score = 68,
    priority_zone = 'Bellandur Substation',
    recommendation = 'Inspect transformer cooling & floodwater sensors.',
    green_corridor,
    predicted_crisis,
  }) {
    currentPriorityZone = priority_zone;
    currentDevice = String(device);
    currentLatencyMs = Number(latency_ms) || 4.3;
    if (deviceEl) deviceEl.textContent = currentDevice;
    if (latencyEl) latencyEl.textContent = `${currentLatencyMs.toFixed(1)} ms`;
    if (riskEl) {
      const score = Math.max(0, Math.min(100, Math.round(Number(risk_score))));
      riskEl.textContent = `${score}%`;
      riskEl.style.color =
        score >= 70 ? '#ff6b57' : score >= 40 ? '#ffb347' : '#1bc5bd';
    }
    if (hotspotEl) hotspotEl.textContent = String(priority_zone);
    if (recEl) recEl.textContent = String(recommendation);

    if (typeof green_corridor === 'boolean' && onGreenCorridorCommand) {
      onGreenCorridorCommand(green_corridor);
    }
    // Note: predicted_crisis is advisory-only and must never auto-overwrite activeLevel or 3D GPS route
    if (predicted_crisis && predicted_crisis.zone && recEl) {
      recEl.textContent = `Advisory: Monitor ${predicted_crisis.zone} (Active level route locked).`;
    }
  }

  function connectWebSocket() {
    if (typeof WebSocket === 'undefined') return;
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'https:') {
      // Public HTTPS tunnels cannot open insecure ws://localhost; use clean on-device OpenVINO simulation
      setStatusBadge(false);
      return;
    }
    try {
      const host = (typeof window !== 'undefined' && window.location && window.location.hostname) || 'localhost';
      ws = new WebSocket(`ws://${host}:8765`);

      ws.addEventListener('open', () => {
        retryDelay = 3000;
        setStatusBadge(true);
      });

      ws.addEventListener('message', (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload && typeof payload === 'object') {
            applyInferenceResult(payload);
          }
        } catch {
          // Ignore malformed frame silently
        }
      });

      ws.addEventListener('close', () => {
        ws = null;
        setStatusBadge(false);
        scheduleReconnect();
      });

      ws.addEventListener('error', () => {
        if (ws) {
          try {
            ws.close();
          } catch {
            // Silent close
          }
        }
      });
    } catch {
      setStatusBadge(false);
      scheduleReconnect();
    }
  }

  function scheduleReconnect() {
    if (retryTimer) return;
    const wait = retryDelay;
    retryDelay = Math.min(retryDelay * 2, 24000);
    retryTimer = window.setTimeout(() => {
      retryTimer = null;
      connectWebSocket();
    }, wait);
  }

  if (routeBtn) {
    routeBtn.addEventListener('click', () => {
      if (onRouteToHotspot) onRouteToHotspot(currentPriorityZone);
    });
  }

  // Deterministic on-device OpenVINO simulation fallback when local WS server is offline
  function runOnDeviceSimulation(telemetry, elapsed) {
    const isRain = telemetry.weather === 'MONSOON RAIN';
    const stability = telemetry.stability ?? 25;
    const baseRisk = Math.max(14, Math.min(96, Math.round(105 - stability + (isRain ? 18 : 0))));
    const pulseRisk = Math.round(baseRisk + Math.sin(elapsed * 1.4) * 3);

    const devices = [
      { name: 'NPU', lat: 4.3 + Math.sin(elapsed * 2.1) * 0.4 },
      { name: 'iGPU', lat: 7.9 + Math.cos(elapsed * 1.7) * 0.7 },
      { name: 'CPU', lat: 12.6 + Math.sin(elapsed * 1.3) * 1.1 },
    ];
    const activeDev = devices[Math.floor(elapsed / 8) % devices.length];

    const fallbackZone = telemetry.ai_candidate_zone || 'CMRIT AECS Layout';
    const fallbackRec = isRain
      ? `Monsoon surge detected near ${fallbackZone}. Route locked to current level.`
      : `Monitoring active dispatch at ${fallbackZone} (route locked).`;

    applyInferenceResult({
      device: activeDev.name,
      latency_ms: activeDev.lat,
      risk_score: pulseRisk,
      priority_zone: fallbackZone,
      recommendation: fallbackRec,
    });
  }

  setStatusBadge(false);
  connectWebSocket();

  return {
    isConnected: () => connected,
    getPriorityZone: () => currentPriorityZone,
    suggestHotspot(priorityZone, recommendation) {
      if (!priorityZone) return;
      currentPriorityZone = String(priorityZone);
      hotspotHoldUntilMs = performance.now() + 22000;
      if (hotspotEl) hotspotEl.textContent = currentPriorityZone;
      if (recEl && recommendation) recEl.textContent = String(recommendation);
    },
    getStats: () => ({
      device: currentDevice,
      latency_ms: currentLatencyMs,
      connected,
    }),
    update(elapsed, telemetry) {
      currentTelemetry = telemetry;
      if (elapsed - lastSendAt < 1.0) return;
      lastSendAt = elapsed;

      if (connected && ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(
            JSON.stringify({
              player_pos: telemetry.player_pos,
              district: telemetry.district,
              vehicle: telemetry.vehicle,
              stability: telemetry.stability,
              solved_count: telemetry.solved_count,
              weather: telemetry.weather,
              time_of_day: telemetry.time_of_day,
              green_corridor: telemetry.green_corridor,
              vision_scanner: telemetry.vision_scanner,
              impact: telemetry.impact,
            })
          );
          return;
        } catch {
          // Fall back to on-device sim if send fails
        }
      }

      runOnDeviceSimulation(telemetry, elapsed);
    },
  };
}
