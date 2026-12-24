const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");
const scale = canvas.width / 100;

async function command(id, body) {
  await fetch(`/api/robots/${id}/command`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  refresh();
}

function drawMap(robots) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#1f2c47";
  for (let i = 0; i <= 100; i += 10) {
    ctx.beginPath(); ctx.moveTo(i * scale, 0); ctx.lineTo(i * scale, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * scale); ctx.lineTo(canvas.width, i * scale); ctx.stroke();
  }
  ctx.fillStyle = "#22c55e"; ctx.fillRect(2 * scale, 2 * scale, 8 * scale, 8 * scale);
  ctx.fillStyle = "#0f172a"; ctx.font = "12px sans-serif"; ctx.fillText("⚡", 4 * scale, 8 * scale);
  for (const r of robots) {
    ctx.strokeStyle = "#475569"; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(r.x * scale, r.y * scale); ctx.lineTo(r.target.x * scale, r.target.y * scale); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = r.battery <= 20 ? "#ef4444" : "#38bdf8";
    ctx.beginPath(); ctx.arc(r.x * scale, r.y * scale, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(r.id, r.x * scale - 8, r.y * scale - 14);
  }
}

function renderCards(robots) {
  document.getElementById("robots").innerHTML = robots.map((r) => {
    const low = r.battery <= 20;
    const cls = r.status === "charging" ? "charging" : r.status === "paused" ? "paused" : low ? "low" : "";
    return `<div class="card ${cls}">
      <h3><span>${r.id}</span><span class="small">${r.status}</span></h3>
      <div class="bar ${low ? "low" : ""}"><span style="width:${r.battery}%"></span></div>
      <div class="small">Battery ${r.battery}% · at (${r.x}, ${r.y}) → (${r.target.x}, ${r.target.y})</div>
      <p><button onclick="command('${r.id}', {action:'${r.status === "paused" ? "resume" : "pause"}'})">${r.status === "paused" ? "Resume" : "Pause"}</button></p>
    </div>`;
  }).join("");
}

async function refresh() {
  const [robots, stats] = await Promise.all([
    fetch("/api/robots").then((r) => r.json()),
    fetch("/api/stats").then((r) => r.json()),
  ]);
  drawMap(robots);
  renderCards(robots);
  document.getElementById("stats").innerHTML =
    `<span>Robots <b>${stats.robots}</b></span><span>Avg battery <b>${stats.averageBattery}%</b></span>` +
    `<span>Charging <b>${stats.charging}</b></span><span>Low battery <b>${stats.lowBattery}</b></span>`;
}

refresh();
setInterval(refresh, 500);
