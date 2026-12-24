const express = require("express");
const path = require("path");
const { createFleet, step } = require("./simulator");

function createApp({ robots = createFleet(), autoTick = false } = {}) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  const view = (r) => ({
    id: r.id, x: +r.x.toFixed(1), y: +r.y.toFixed(1),
    battery: +r.battery.toFixed(1), status: r.status, target: r.target,
  });
  const find = (id) => robots.find((r) => r.id === id);

  app.get("/api/robots", (req, res) => res.json(robots.map(view)));

  app.get("/api/robots/:id", (req, res) => {
    const robot = find(req.params.id);
    if (!robot) return res.status(404).json({ error: "robot not found" });
    res.json(view(robot));
  });

  // Send a command: pause, resume, or go to a point on the map.
  app.post("/api/robots/:id/command", (req, res) => {
    const robot = find(req.params.id);
    if (!robot) return res.status(404).json({ error: "robot not found" });
    const { action, x, y } = req.body;
    if (action === "pause") robot.status = "paused";
    else if (action === "resume") robot.status = "moving";
    else if (action === "goto") {
      if (![x, y].every((n) => Number.isFinite(n) && n >= 0 && n <= 100)) {
        return res.status(400).json({ error: "x and y must be numbers between 0 and 100" });
      }
      robot.target = { x, y };
      robot.status = "moving";
    } else {
      return res.status(400).json({ error: "action must be pause, resume or goto" });
    }
    res.json(view(robot));
  });

  app.get("/api/stats", (req, res) => {
    const avg = robots.reduce((s, r) => s + r.battery, 0) / robots.length;
    res.json({
      robots: robots.length,
      averageBattery: +avg.toFixed(1),
      charging: robots.filter((r) => r.status === "charging").length,
      lowBattery: robots.filter((r) => r.battery <= 20).length,
    });
  });

  app.tick = () => robots.forEach((r) => step(r));
  if (autoTick) app.timer = setInterval(app.tick, 500);
  return app;
}

module.exports = { createApp };
