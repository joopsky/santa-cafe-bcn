import { AR } from "js-aruco2";
const $ = (s) => document.querySelector(s),
  ui = Object.fromEntries(
    [...document.querySelectorAll("[id]")].map((e) => [e.id, e]),
  );
const messages = [
  "¡Hola, Papá Noel!|Apunta al cuadrado pequeño del cartel y siéntate a la derecha del banco.|Abrir cámara|Tus fotos se quedan en tu móvil.|Encuadra el cuadrado pequeño completo o usa el modo manual.|Modo manual|Automático|Arrastra a Papá Noel y ajusta su tamaño.|Repetir|Guardar|Compartir|También puedes mantener pulsada la foto para guardarla.|Guardar|Reiniciar|Permite el acceso a la cámara en los ajustes de Safari o Chrome y vuelve a intentarlo.|Cámara no disponible. Cierra otras apps de cámara y vuelve a abrir esta página en Safari o Chrome.|Sin conexión. Recarga la página.|Guardado|Horizontal,Vertical,Profundidad,Altura,Giro,Sombra X,Sombra Y,Opacidad",
  "Hola, Pare Noel!|Enquadra el quadrat petit del cartell i seu a la dreta del banc.|Obre la càmera|Les fotos es queden al mòbil.|Enquadra tot el quadrat petit o fes servir el mode manual.|Mode manual|Automàtic|Arrossega el Pare Noel i ajusta’n la mida.|Repeteix|Desa|Comparteix|També pots mantenir premuda la foto per desar-la.|Desa|Reinicia|Permet l’accés a la càmera als ajustos de Safari o Chrome i torna-ho a provar.|Càmera no disponible. Tanca altres apps de càmera i obre la pàgina a Safari o Chrome.|Sense connexió. Torna a carregar la pàgina.|Desat|Horitzontal,Vertical,Profunditat,Alçada,Gir,Ombra X,Ombra Y,Opacitat",
  "Hello, Santa!|Frame the smaller square on the sign and sit on the right side of the bench.|Open camera|Your photos stay on your phone.|Frame the entire smaller square or try manual placement.|Place manually|Automatic|Drag Santa into place and adjust his size.|Retake|Save|Share|You can also press and hold the photo to save it.|Save|Reset|Allow camera access in Safari or Chrome settings and try again.|Camera unavailable. Close other camera apps and reopen in Safari or Chrome.|Offline. Reload the page.|Saved|Horizontal,Vertical,Depth,Height,Rotation,Shadow X,Shadow Y,Opacity",
];
const languages = ["es", "ca", "en"],
  lang = navigator.languages
    .map((l) => l.slice(0, 2))
    .find((l) => languages.includes(l));
ui.lang.selectedIndex = languages.indexOf(lang || "en");
const video = $("video"),
  canvas = $("canvas"),
  ctx = canvas.getContext("2d", { alpha: false }),
  sample = document.createElement("canvas"),
  sc = sample.getContext("2d", { willReadFrequently: true });
let t,
  config,
  defaults,
  detector,
  target,
  manual = false,
  pose,
  last = -Infinity,
  scan = 0,
  running = false,
  file,
  drag,
  error = 0;
let pos = { x: 0.3, y: 0.5 },
  ranges = {
    x: [-150, 150],
    y: [-150, 150],
    depth: [-70, 80],
    height: [65, 190],
    rotation: [-45, 45],
    shadowX: [-70, 70],
    shadowY: [-70, 70],
    opacity: [0, 100],
  };
function translate() {
  t = messages[ui.lang.selectedIndex].split("|");
  document.documentElement.lang = ui.lang.value.toLowerCase();
  document
    .querySelectorAll("[data-i]")
    .forEach((e) => (e.textContent = t[e.dataset.i]));
  ui.error.textContent = error ? t[error] : "";
  ui.mode.textContent = t[manual ? 6 : 5];
  ui.status.textContent = t[manual ? 7 : 4];
  if (config) controls();
}
ui.lang.onchange = translate;
translate();
function controls() {
  ui.sliders.replaceChildren();
  Object.entries(ranges).forEach(([key, [min, max]], i) => {
    const label = document.createElement("label"),
      input = document.createElement("input"),
      out = document.createElement("output");
    Object.assign(input, { type: "range", min, max, value: config[key] });
    input.oninput = () => {
      config[key] = +input.value;
      out.value = input.value;
      ui.save.textContent = t[12];
    };
    out.value = input.value;
    label.append(t[18].split(",")[i], input, out);
    ui.sliders.append(label);
  });
}
ui.save.onclick = () => {
  try {
    localStorage.setItem("bench", JSON.stringify(config));
    ui.save.textContent = t[17];
  } catch {
    ui.save.textContent = "↓ JSON";
  }
};
ui.reset.onclick = () => {
  config = { ...defaults };
  controls();
  ui.save.textContent = t[12];
};
ui.export.onclick = () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(config)], { type: "application/json" }),
  );
  link.download = "config.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
const json = async (path) => (await fetch(path, { cache: "no-cache" })).json();
async function init() {
  ui.start.disabled = true;
  try {
    await ui.santa.decode();
    defaults = await json("config.json");
    config = { ...defaults };
    try {
      const saved = JSON.parse(localStorage.getItem("bench"));
      for (const [k, [a, b]] of Object.entries(ranges))
        if (Number.isFinite(saved?.[k]))
          config[k] = Math.max(a, Math.min(b, saved[k]));
    } catch {}
    $("details").hidden = !new URLSearchParams(location.search).has(
      "calibrate",
    );
    controls();
    try {
      target = await json("target.json");
      AR.DICTIONARIES.BENCH = target;
      detector = new AR.Detector({ dictionaryName: "BENCH" });
      // Preserve the inner marker even when the sign edge is within ten pixels.
      detector.notTooNear = (candidates) => candidates;
    } catch {
      setManual(true);
    }
    ui.start.disabled = false;
  } catch {
    error = 16;
    translate();
  }
}
function setManual(value) {
  manual = value;
  ui.size.hidden = !value;
  ui.mode.hidden = !detector;
  pose = null;
  last = -Infinity;
  ui.size.value = 65;
  pos = { x: 0.3, y: 0.5 };
  translate();
}
ui.mode.onclick = () => setManual(!manual);
canvas.onpointerdown = (e) => {
  if (!manual) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, ...{ start: pos } };
};
canvas.onpointermove = (e) => {
  if (!manual || !drag) return;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  pos = {
    x: clamp(drag.start.x + (e.clientX - drag.x) / canvas.clientWidth),
    y: clamp(drag.start.y + (e.clientY - drag.y) / canvas.clientHeight),
  };
};
canvas.onlostpointercapture = () => (drag = null);
function track(now) {
  const ratio = Math.min(1, 1152 / Math.max(canvas.width, canvas.height));
  const w = Math.round(canvas.width * ratio),
    h = Math.round(canvas.height * ratio);
  if (sample.width !== w || sample.height !== h) {
    sample.width = w;
    sample.height = h;
  }
  sc.drawImage(canvas, 0, 0, w, h);
  const frame = sc.getImageData(0, 0, w, h);
  // Reflections on the café window can split the black marker border.
  // Alternate a high-contrast frame with normal detection after a miss.
  if (contrastPass) {
    const pixels = frame.data;
    for (let i = 0; i < pixels.length; i += 4) {
      const tone = pixels[i + 1] < 165 ? 0 : 255;
      pixels[i] = pixels[i + 1] = pixels[i + 2] = tone;
    }
  }
  const marker = detector
    .detect(frame)
    .sort((a, b) => a.hammingDistance - b.hammingDistance)[0];
  if (!marker) {
    contrastPass = !contrastPass;
    return;
  }
  const [a, b, c, d] = marker.corners;
  const dx = b.x - a.x + c.x - d.x,
    dy = b.y - a.y + c.y - d.y;
  const width = Math.hypot(dx, dy) / 2,
    height = Math.hypot(d.x - a.x + c.x - b.x, d.y - a.y + c.y - b.y) / 2;
  if (
    Math.min(width, height) < 17 ||
    width / height < 0.57 ||
    height / width < 0.57
  )
    return;
  const next = {
    x: (a.x + b.x + c.x + d.x) / 4 / ratio,
    y: (a.y + b.y + c.y + d.y) / 4 / ratio,
    unit: (height * 0.72 + width * 0.28 + 1) / ratio / (target.mm / 10),
    angle: Math.atan2(dy, dx),
  };
  if (pose && now - last < 400) {
    const motion = Math.hypot(next.x - pose.x, next.y - pose.y) / pose.unit;
    for (const key in next)
      next[key] =
        pose[key] +
        (next[key] - pose[key]) *
          Math.min(
            0.88,
            (key === "unit" || key === "angle" ? 0.17 : 0.38) + motion * 0.08,
          );
  }
  pose = next;
  last = now;
}
let contrastPass = false;
function draw(now) {
  const W = canvas.clientWidth,
    H = canvas.clientHeight,
    vw = video.videoWidth,
    vh = video.videoHeight;
  if (!vw || !vh || !W || !H) return;
  const scale = Math.min(vw / W, vh / H);
  const w = Math.round(W * scale),
    h = Math.round(H * scale);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    pose = null;
    last = -Infinity;
  }
  ctx.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, w, h);
  if (!manual && now - scan > 80) {
    scan = now;
    try {
      track(now);
    } catch {
      detector = null;
      setManual(true);
    }
  }
  const age = now - last;
  ui.status.hidden = !manual && age < 500;
  ui.snap.disabled = !manual && age > 500;
  if (!manual && age > 850) return;
  const p = config;
  ctx.save();
  if (manual) {
    ctx.translate(pos.x * w, pos.y * h);
    const unit = (Math.min(h, w * 1.65) * ui.size.value) / 100 / p.height;
    ctx.scale(unit, unit);
    ctx.translate(0, p.height / 2);
  } else {
    ctx.globalAlpha = Math.min(1, (850 - age) / 350);
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    // Approximate camera focal length for the depth adjustment, in pixels.
    const z = Math.max(
      0.55,
      1 - (p.depth * pose.unit) / (Math.max(vw, vh) * 0.88),
    );
    // At scanning distance, limit the entire placement around the marker.
    // Return to physical scale once the photographer has stepped back.
    const projected = pose.unit / z;
    // Keep phone-sized targets readable without enlarging depth parallax.
    const minimum = Math.min(h * 0.44, w * 0.96) / 138;
    const unit = Math.min(Math.max(projected, minimum), Math.min(h * 0.72, w * 1.32) / p.height);
    const parallax = (1 / z - 1) * (unit / projected);
    ctx.translate((pose.x - w / 2) * parallax, (pose.y - h / 2) * parallax);
    ctx.scale(unit, unit);
    ctx.translate(p.x, 80 + p.y);
  }
  ctx.rotate((p.rotation * Math.PI) / 180);
  ctx.scale(p.height / 130, p.height / 130);
  ctx.save();
  ctx.translate(p.shadowX, p.shadowY - 3);
  ctx.scale(27, 5);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, "rgba(24,12,8," + p.opacity / 100 + ")");
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
  ctx.drawImage(ui.santa, -35, -130, 69.59, 130);
  ctx.restore();
}
function loop(now) {
  if (!running) return;
  draw(now);
  requestAnimationFrame(loop);
}
function stop() {
  running = false;
  video.srcObject?.getTracks().forEach((track) => track.stop());
  video.srcObject = null;
  ui.live.hidden = true;
  ui.home.hidden = false;
}
ui.close.onclick = stop;
ui.start.onclick = async () => {
  ui.start.disabled = true;
  error = 0;
  translate();
  try {
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
      audio: false,
    });
    await video.play();
    video.srcObject.getVideoTracks()[0].onended = () => {
      if (running) {
        stop();
        error = 15;
        translate();
      }
    };
    ui.home.hidden = true;
    ui.live.hidden = false;
    ui.snap.disabled = true;
    setManual(!detector);
    running = true;
    requestAnimationFrame(loop);
  } catch (e) {
    stop();
    error = e.name === "NotAllowedError" ? 14 : 15;
    translate();
  } finally {
    ui.start.disabled = false;
  }
};
ui.snap.onclick = () => {
  if (!running) return;
  running = false;
  canvas.toBlob(
    (blob) => {
      if (!blob) {
        running = true;
        requestAnimationFrame(loop);
        return;
      }
      file = new File([blob], "Noel.jpg", { type: "image/jpeg" });
      ui.photo.src = ui.download.href = URL.createObjectURL(blob);
      ui.preview.hidden = false;
      ui.live.hidden = true;
    },
    "image/jpeg",
    0.95,
  );
};
ui.share.onclick = async () => {
  try {
    if (navigator.canShare?.({ files: [file] }))
      return await navigator.share({ files: [file] });
  } catch (e) {
    if (e.name === "AbortError") return;
  }
  ui.download.click();
};
ui.again.onclick = () => {
  URL.revokeObjectURL(ui.photo.src);
  ui.preview.hidden = true;
  if (!video.srcObject?.active) {
    stop();
    ui.start.click();
    return;
  }
  ui.live.hidden = false;
  last = -Infinity;
  running = true;
  requestAnimationFrame(loop);
};
window.onpagehide = () => {
  if (video.srcObject) stop();
};
init();
