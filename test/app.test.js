const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../src/app");
const { createFleet, step, CHARGER } = require("../src/simulator");

const fixedRand = () => 0.5;

async function withServer(fn, robots = createFleet(3, fixedRand)) {
  const app = createApp({ robots });
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  try { await fn(base, robots, app); } finally { server.close(); }
}
const post = (body) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("lists robots and stats", () =>
  withServer(async (base) => {
    const robots = await (await fetch(`${base}/robots`)).json();
    const stats = await (await fetch(`${base}/stats`)).json();
    assert.strictEqual(robots.length, 3);
    assert.strictEqual(stats.robots, 3);
  }));

test("pause stops movement and resume restarts it", () =>
  withServer(async (base, robots, app) => {
    await fetch(`${base}/robots/R1/command`, post({ action: "pause" }));
    const before = { x: robots[0].x, y: robots[0].y };
    app.tick();
    assert.deepStrictEqual({ x: robots[0].x, y: robots[0].y }, before);
    await fetch(`${base}/robots/R1/command`, post({ action: "resume" }));
    assert.strictEqual(robots[0].status, "moving");
  }));

test("goto validates coordinates", () =>
  withServer(async (base) => {
    assert.strictEqual((await fetch(`${base}/robots/R1/command`, post({ action: "goto", x: 500, y: 3 }))).status, 400);
    assert.strictEqual((await fetch(`${base}/robots/R1/command`, post({ action: "goto", x: 10, y: 20 }))).status, 200);
    assert.strictEqual((await fetch(`${base}/robots/NOPE`)).status, 404);
  }));

test("moving drains the battery", () => {
  const robot = { id: "T", x: 50, y: 50, battery: 80, status: "moving", target: { x: 90, y: 90 } };
  step(robot, fixedRand);
  assert.ok(robot.battery < 80);
});

test("a low-battery robot heads to the charger and then charges", () => {
  const robot = { id: "T", x: 8, y: 5, battery: 10, status: "moving", target: { x: 90, y: 90 } };
  step(robot, fixedRand);
  assert.deepStrictEqual(robot.target, CHARGER);
  for (let i = 0; i < 5 && robot.status !== "charging"; i++) step(robot, fixedRand);
  assert.strictEqual(robot.status, "charging");
  const level = robot.battery;
  step(robot, fixedRand);
  assert.ok(robot.battery > level);
});
