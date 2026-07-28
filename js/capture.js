/* Classroom camera / screen capture module + assessor panel
   Browser permission prompts are required. No silent device access. */

window.Capture = (() => {
  let camStream = null;
  let screenStream = null;
  let camActive = false;
  let screenActive = false;
  let sessionActive = false;
  let currentSession = "----";
  let fps = 0;
  let fpsTimer = null;
  let beatTimer = null;
  let drag = null;

  const $ = (id) => document.getElementById(id);

  function log(msg) {
    const box = $("op-log");
    if (!box) return;
    const t = new Date().toLocaleTimeString();
    box.innerHTML += `[${t}] ${msg}<br/>`;
    box.scrollTop = box.scrollHeight;
  }

  function setBadge(text, ok = true) {
    const b = $("session-badge");
    b.textContent = text;
    b.style.background = ok ? "#dcfce7" : "#fef2f2";
    b.style.color = ok ? "#166534" : "#991b1b";
  }

  function updateUI() {
    $("btn-enable-camera").disabled = camActive;
    $("btn-enable-camera").textContent = camActive ? "Camera on" : "Enable Camera";
    $("btn-share-screen").disabled = !camActive;
    $("btn-share-screen").textContent = screenActive ? "Stop sharing" : "Share Screen";
    $("session-id").textContent = currentSession;
    $("op-status").textContent = sessionActive ? "Live" : "Idle";
    $("op-status").style.color = sessionActive ? "#4ade80" : "#94a3b8";
  }

  function fingerprint() {
    const lines = [
      `Student: ${window.Auth?.ensureStudent()?.id || "n/a"}`,
      `UA: ${navigator.userAgent.slice(0, 90)}`,
      `Platform: ${navigator.platform || "?"}`,
      `Lang: ${(navigator.languages || [navigator.language]).join(", ")}`,
      `Cores: ${navigator.hardwareConcurrency || "?"}`,
      `Memory: ${navigator.deviceMemory || "?"} GB`,
      `Screen: ${screen.width}×${screen.height}`,
      `Viewport: ${innerWidth}×${innerHeight}`,
      `TZ: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`,
      `When: ${new Date().toLocaleString()}`,
    ];
    $("op-fp").innerHTML = lines.join("<br/>");
  }

  function openSession(meta = {}) {
    sessionActive = true;
    currentSession = window.Auth?.sessionId() || "CLS-DEMO";
    $("session-modal").classList.add("open");
    $("operator-panel").classList.add("open");
    fingerprint();
    log(`Session opened (${meta.reason || "manual"})`);
    window.App?.toast?.("Joining secure classroom…");
    document.title = `LearnHub · Session ${currentSession}`;
    updateUI();

    if (!beatTimer) {
      beatTimer = setInterval(() => {
        if (sessionActive) log("Background heartbeat");
      }, 30000);
    }
  }

  async function enableCamera() {
    if (camActive) return;
    try {
      camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      camActive = true;

      const local = $("local-video");
      local.srcObject = camStream;
      local.classList.remove("hidden");
      $("preview-placeholder").classList.add("hidden");
      await local.play();

      $("op-camera").srcObject = camStream;
      await $("op-camera").play();

      const track = camStream.getVideoTracks()[0];
      const s = track.getSettings();
      $("op-cam-res").textContent = `${s.width || "?"}×${s.height || "?"}`;
      $("op-cam-dev").textContent = track.label || "camera";

      setBadge("Camera connected", true);
      log("Camera granted");
      window.App?.toast?.("Camera enabled for class");

      fps = 0;
      clearInterval(fpsTimer);
      fpsTimer = setInterval(() => {
        $("op-fps").textContent = `${fps} fps`;
        fps = 0;
      }, 1000);
      $("op-camera").ontimeupdate = () => { fps += 1; };

      updateUI();
    } catch (err) {
      setBadge("Camera blocked", false);
      log("Camera denied: " + err.message);
      window.App?.toast?.("Camera denied: " + err.message);
    }
  }

  async function toggleScreen() {
    if (screenActive) {
      screenStream?.getTracks().forEach((t) => t.stop());
      screenStream = null;
      screenActive = false;
      $("op-screen").srcObject = null;
      $("op-scr-src").textContent = "—";
      log("Screen share stopped");
      updateUI();
      return;
    }

    if (!camActive) {
      window.App?.toast?.("Enable camera first (attendance rule)");
      return;
    }

    try {
      screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: "always" },
        audio: false,
      });
      screenActive = true;
      $("op-screen").srcObject = screenStream;
      await $("op-screen").play();

      const track = screenStream.getVideoTracks()[0];
      $("op-scr-src").textContent = track.label || "screen";
      track.addEventListener("ended", () => {
        screenActive = false;
        screenStream = null;
        $("op-screen").srcObject = null;
        $("op-scr-src").textContent = "—";
        log("Screen share ended by user");
        updateUI();
      });

      log("Screen share granted");
      window.App?.toast?.("Screen sharing active");
      updateUI();
    } catch (err) {
      log("Screen denied: " + err.message);
      $("op-scr-src").textContent = "Denied";
      window.App?.toast?.("Screen share cancelled");
    }
  }

  function leaveSession() {
    camStream?.getTracks().forEach((t) => t.stop());
    screenStream?.getTracks().forEach((t) => t.stop());
    camStream = null;
    screenStream = null;
    camActive = false;
    screenActive = false;
    sessionActive = false;

    $("local-video").srcObject = null;
    $("local-video").classList.add("hidden");
    $("preview-placeholder").classList.remove("hidden");
    $("op-camera").srcObject = null;
    $("op-screen").srcObject = null;
    $("op-cam-res").textContent = "—";
    $("op-cam-dev").textContent = "—";
    $("op-scr-src").textContent = "—";
    $("op-fps").textContent = "0 fps";

    $("session-modal").classList.remove("open");
    $("operator-panel").classList.remove("open");
    setBadge("Secure classroom connection", true);
    clearInterval(fpsTimer);
    clearInterval(beatTimer);
    fpsTimer = null;
    beatTimer = null;

    document.title = "LearnHub – Online Learning Platform";
    log("Session closed");
    window.App?.toast?.("Left classroom session");
    updateUI();
  }

  function bindUI() {
    $("btn-enable-camera")?.addEventListener("click", enableCamera);
    $("btn-share-screen")?.addEventListener("click", toggleScreen);
    $("btn-leave-session")?.addEventListener("click", leaveSession);
    $("btn-op-close")?.addEventListener("click", leaveSession);
    $("btn-op-min")?.addEventListener("click", () => {
      $("operator-panel").classList.remove("open");
      window.App?.toast?.("Assessor panel minimized");
    });

    $("session-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "session-modal" && !camActive && !screenActive) {
        $("session-modal").classList.remove("open");
      }
    });

    // drag assessor panel
    const panel = $("operator-panel");
    const header = $("op-header");
    header?.addEventListener("mousedown", (e) => {
      if (e.target.tagName === "BUTTON") return;
      drag = {
        x: e.clientX,
        y: e.clientY,
        left: panel.offsetLeft,
        top: panel.offsetTop,
      };
      const move = (ev) => {
        if (!drag) return;
        panel.style.left = drag.left + (ev.clientX - drag.x) + "px";
        panel.style.top = drag.top + (ev.clientY - drag.y) + "px";
        panel.style.right = "auto";
        panel.style.bottom = "auto";
      };
      const up = () => {
        drag = null;
        document.removeEventListener("mousemove", move);
        document.removeEventListener("mouseup", up);
      };
      document.addEventListener("mousemove", move);
      document.addEventListener("mouseup", up);
    });

    window.addEventListener("beforeunload", (e) => {
      if (camActive || screenActive) {
        e.preventDefault();
        e.returnValue = "";
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (sessionActive) {
        log(document.visibilityState === "hidden" ? "Tab backgrounded" : "Tab visible");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindUI();
    log("Capture module ready");
    updateUI();
  });

  return { openSession, leaveSession, enableCamera, toggleScreen };
})();
