// Simulates robots moving between waypoints on a 100 x 100 map and draining their batteries.
const MAP_SIZE = 100;
const SPEED = 2;            // map units per tick
const DRAIN = 0.15;         // battery % per tick while moving
const CHARGE_RATE = 1.5;    // battery % per tick while charging
const LOW_BATTERY = 20;
const CHARGER = { x: 5, y: 5 };

function randomPoint(rand) {
  return { x: Math.round(rand() * MAP_SIZE), y: Math.round(rand() * MAP_SIZE) };
}

function createFleet(count = 4, rand = Math.random) {
  return Array.from({ length: count }, (_, i) => ({
    id: `R${i + 1}`,
    x: Math.round(rand() * MAP_SIZE),
    y: Math.round(rand() * MAP_SIZE),
    battery: 60 + Math.round(rand() * 40),
    status: "moving",       // moving | charging | paused
    target: randomPoint(rand),
  }));
}

function step(robot, rand = Math.random) {
  if (robot.status === "paused") return robot;

  if (robot.status === "charging") {
    robot.battery = Math.min(100, robot.battery + CHARGE_RATE);
    if (robot.battery >= 100) {
      robot.status = "moving";
      robot.target = randomPoint(rand);
    }
    return robot;
  }

  if (robot.battery <= LOW_BATTERY) robot.target = { ...CHARGER };

  const dx = robot.target.x - robot.x;
  const dy = robot.target.y - robot.y;
  const dist = Math.hypot(dx, dy);
  if (dist <= SPEED) {
    robot.x = robot.target.x;
    robot.y = robot.target.y;
    if (robot.target.x === CHARGER.x && robot.target.y === CHARGER.y) robot.status = "charging";
    else robot.target = randomPoint(rand);
  } else {
    robot.x += (dx / dist) * SPEED;
    robot.y += (dy / dist) * SPEED;
  }
  robot.battery = Math.max(0, robot.battery - DRAIN);
  return robot;
}

module.exports = { createFleet, step, CHARGER, LOW_BATTERY, MAP_SIZE };
