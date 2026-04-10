const _canvas = document.getElementById("wcompass");
const _ctx    = _canvas.getContext("2d");
const S       = _canvas.width;
const cx      = S / 2;
const cy      = S / 2;
const R       = S / 2 - 10;
 
let currentDeg = 0;
let targetDeg  = 0;
let animFrame  = null;
// ── Draw ────────────────────────────────────────────────────
 
function drawCompass(deg) {
  _ctx.clearRect(0, 0, S, S);
 
  // Halo
  _ctx.beginPath();
  _ctx.arc(cx, cy, R + 6, 0, Math.PI * 2);
  _ctx.strokeStyle = "rgba(255,255,255,0.03)";
  _ctx.lineWidth = 12;
  _ctx.stroke();
 
  // Base disc
  _ctx.beginPath();
  _ctx.arc(cx, cy, R, 0, Math.PI * 2);
  _ctx.fillStyle = "#161616";
  _ctx.fill();
 
  // Outer border
  _ctx.beginPath();
  _ctx.arc(cx, cy, R, 0, Math.PI * 2);
  _ctx.strokeStyle = "rgba(255,255,255,0.09)";
  _ctx.lineWidth = 1;
  _ctx.stroke();
 
  // Degree arc track (background)
  _ctx.beginPath();
  _ctx.arc(cx, cy, R - 8, 0, Math.PI * 2);
  _ctx.strokeStyle = "rgba(255,255,255,0.04)";
  _ctx.lineWidth = 6;
  _ctx.stroke();
 
  // Active red arc — from North to current degree
  _ctx.beginPath();
  _ctx.arc(cx, cy, R - 8, -Math.PI / 2, (deg - 90) * Math.PI / 180);
  _ctx.strokeStyle = "rgba(255,50,50,0.35)";
  _ctx.lineWidth = 6;
  _ctx.lineCap = "round";
  _ctx.stroke();
  _ctx.lineCap = "butt";
 
  // Inner guide rings
  for (const [r, opacity] of [[R * 0.72, 0.05], [R * 0.52, 0.03]]) {
    _ctx.beginPath();
    _ctx.arc(cx, cy, r, 0, Math.PI * 2);
    _ctx.strokeStyle = `rgba(255,255,255,${opacity})`;
    _ctx.lineWidth = 0.6;
    _ctx.stroke();
  }
 
  // Tick marks
  for (let i = 0; i < 360; i += 5) {
    const isMaj = i % 90 === 0;
    const isMed = i % 45 === 0 && !isMaj;
    const isMin = i % 10 === 0 && !isMed && !isMaj;
    if (!isMaj && !isMed && !isMin) continue;
 
    const angle  = (i - 90) * Math.PI / 180;
    const outer  = R - 4;
    const inner  = isMaj ? outer - 14 : isMed ? outer - 9 : outer - 5;
 
    _ctx.beginPath();
    _ctx.moveTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    _ctx.lineTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    _ctx.strokeStyle = isMaj ? "rgba(255,255,255,0.7)"
                     : isMed ? "rgba(255,255,255,0.3)"
                     :         "rgba(255,255,255,0.12)";
    _ctx.lineWidth = isMaj ? 1.5 : isMed ? 0.8 : 0.5;
    _ctx.stroke();
  }
 
  // Cardinal labels (N E S W)
  for (const [label, angle] of [["N", 0], ["E", 90], ["S", 180], ["W", 270]]) {
    const a      = (angle - 90) * Math.PI / 180;
    const dotR   = R - 26;
    const labelR = R - 38;
 
    // Dot
    _ctx.beginPath();
    _ctx.arc(cx + Math.cos(a) * dotR, cy + Math.sin(a) * dotR, 1.8, 0, Math.PI * 2);
    _ctx.fillStyle = label === "N" ? "#ff3b3b" : "rgba(255,255,255,0.5)";
    _ctx.fill();
 
    // Letter
    _ctx.textAlign     = "center";
    _ctx.textBaseline  = "middle";
    _ctx.font          = "600 9px sans-serif";
    _ctx.fillStyle     = label === "N" ? "#ff5050" : "rgba(255,255,255,0.55)";
    _ctx.fillText(label, cx + Math.cos(a) * labelR, cy + Math.sin(a) * labelR);
  }
 
  // ── Needle ────────────────────────────────────────────────
 
  const a    = (deg - 90) * Math.PI / 180;
  const cos  = Math.cos(a);
  const sin  = Math.sin(a);
  const pc   = Math.cos(a + Math.PI / 2);  // perpendicular x
  const ps   = Math.sin(a + Math.PI / 2);  // perpendicular y
 
  const tipLen  = R * 0.52;   // how far north tip reaches
  const tailLen = R * 0.34;   // how far south tail reaches
  const neckLen = R * 0.06;   // waist near center
  const neckW   = 3.2;        // half-width at waist
  const tipW    = 0.6;        // half-width at tip
  const tailW   = 4.2;        // half-width at tail
 
  // Drop shadow
  _ctx.save();
  _ctx.translate(1.5, 2);
  _ctx.globalAlpha = 0.18;
  _ctx.beginPath();
  _ctx.moveTo(cx + cos * tipLen,            cy + sin * tipLen);
  _ctx.lineTo(cx + cos * neckLen + pc * neckW, cy + sin * neckLen + ps * neckW);
  _ctx.lineTo(cx - cos * tailLen + pc * tailW, cy - sin * tailLen + ps * tailW);
  _ctx.quadraticCurveTo(
    cx - cos * (tailLen + 9), cy - sin * (tailLen + 9),
    cx - cos * tailLen - pc * tailW, cy - sin * tailLen - ps * tailW
  );
  _ctx.lineTo(cx + cos * neckLen - pc * neckW, cy + sin * neckLen - ps * neckW);
  _ctx.closePath();
  _ctx.fillStyle = "#000";
  _ctx.fill();
  _ctx.restore();
 
  // North blade — slim white kite
  _ctx.beginPath();
  _ctx.moveTo(cx + cos * tipLen  + pc * tipW,  cy + sin * tipLen  + ps * tipW);
  _ctx.lineTo(cx + cos * neckLen + pc * neckW, cy + sin * neckLen + ps * neckW);
  _ctx.lineTo(cx + cos * neckLen - pc * neckW, cy + sin * neckLen - ps * neckW);
  _ctx.lineTo(cx + cos * tipLen  - pc * tipW,  cy + sin * tipLen  - ps * tipW);
  _ctx.closePath();
  _ctx.fillStyle = "#f0f0f0";
  _ctx.fill();
 
  // South blade — red teardrop
  _ctx.beginPath();
  _ctx.moveTo(cx - cos * neckLen + pc * neckW, cy - sin * neckLen + ps * neckW);
  _ctx.lineTo(cx - cos * tailLen + pc * tailW, cy - sin * tailLen + ps * tailW);
  _ctx.quadraticCurveTo(
    cx - cos * (tailLen + 9), cy - sin * (tailLen + 9),
    cx - cos * tailLen - pc * tailW, cy - sin * tailLen - ps * tailW
  );
  _ctx.lineTo(cx - cos * neckLen - pc * neckW, cy - sin * neckLen - ps * neckW);
  _ctx.closePath();
  _ctx.fillStyle = "#ff3b3b";
  _ctx.fill();
 
  // Edge highlight on north blade
  _ctx.strokeStyle = "rgba(255,255,255,0.12)";
  _ctx.lineWidth = 0.5;
  _ctx.beginPath();
  _ctx.moveTo(cx + cos * tipLen, cy + sin * tipLen);
  _ctx.lineTo(cx + cos * neckLen + pc * neckW, cy + sin * neckLen + ps * neckW);
  _ctx.stroke();
  _ctx.beginPath();
  _ctx.moveTo(cx + cos * tipLen, cy + sin * tipLen);
  _ctx.lineTo(cx + cos * neckLen - pc * neckW, cy + sin * neckLen - ps * neckW);
  _ctx.stroke();
 
  // Center pin — layered rings
  for (const [r, fill, stroke] of [
    [10,  "#0d0d0d",               "rgba(255,255,255,0.12)"],
    [6.5, "#1e1e1e",               "rgba(255,255,255,0.1)"],
    [3.5, "rgba(255,255,255,0.75)", null],
    [1.5, "#ff3b3b",               null],
  ]) {
    _ctx.beginPath();
    _ctx.arc(cx, cy, r, 0, Math.PI * 2);
    _ctx.fillStyle = fill;
    _ctx.fill();
    if (stroke) {
      _ctx.strokeStyle = stroke;
      _ctx.lineWidth = 0.8;
      _ctx.stroke();
    }
  }
}
 
// ── Animation ────────────────────────────────────────────────
 
function animate() {
  // Shortest-path difference so needle never spins the long way
  const diff = (((targetDeg - currentDeg) % 360) + 540) % 360 - 180;
 
  if (Math.abs(diff) < 0.25) {
    currentDeg = targetDeg;
    drawCompass(currentDeg);
    animFrame = null;
    return;
  }
 
  currentDeg += diff * 0.09;
  currentDeg  = ((currentDeg % 360) + 360) % 360;
  drawCompass(currentDeg);
  animFrame = requestAnimationFrame(animate);
}
 
// ── Public API ────────────────────────────────────────────────
 
function setWindDegree(deg) {
  targetDeg = ((deg % 360) + 360) % 360;
  if (!animFrame) animFrame = requestAnimationFrame(animate);
}
 
drawCompass(0);