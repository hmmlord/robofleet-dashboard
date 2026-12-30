# RoboFleet Dashboard

A live web dashboard for a **simulated fleet of robots**, built with Node.js, Express and plain JavaScript. It shows where each robot is on a map, its battery level and status, and lets an operator pause, resume or redirect them through a REST API.

![Dashboard screenshot](docs/dashboard.jpg)

## Why I built it

It joins the two things I'm working on: full-stack web development and robotics. The back end behaves like a small robot-fleet service (state, commands, telemetry), and the front end is the operator view.

## Features

- **Simulation:** robots drive between random waypoints and drain their battery as they move
- **Auto-charging:** when the battery falls to 20%, a robot heads to the charging dock, charges to 100%, then carries on
- **Live map:** canvas view with robot positions, target lines and the charging dock
- **Fleet stats:** average battery, number charging, number on low battery
- **Operator commands:** pause, resume, or send a robot to a point on the map
- **Validation:** coordinates must be numbers between 0 and 100
- **Tests:** 5 automated tests for the API and the simulation rules

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/robots` | All robots with position, battery, status and target |
| GET | `/api/robots/:id` | One robot, or 404 |
| POST | `/api/robots/:id/command` | `{ "action": "pause" \| "resume" }` or `{ "action": "goto", "x": 40, "y": 60 }` |
| GET | `/api/stats` | Fleet summary |

## How robots behave

The server advances the simulation every 500 ms. A robot is in one of three states: `moving`, `paused` or `charging`.

| Rule | Per tick | Roughly per second |
|---|---|---|
| Movement | 2 map units | 4 units |
| Battery drain while moving | 0.15% | 0.3% |
| Charging at the dock, (5, 5) | 1.5% | 3% |

Charging from 20% to 100% takes 54 ticks, about 27 seconds. The map is 100 × 100 with (0, 0) at the top left, so `y` increases downwards.

Commands interact with these rules in ways that are not obvious from the endpoint table:

- **Low battery overrides `goto`.** At 20% or less the request still returns 200, but the next tick resets the target to the dock.
- **`goto` is a single waypoint.** On arrival the robot picks a new random target. It does not stop and wait.
- **`goto` also un-pauses** a paused robot.
- **`goto` interrupts charging.** Above 20%, the robot leaves with a partial charge.
- **`resume` does not interrupt charging** in practice: the robot's target is still the dock, so the next tick puts it back into `charging`.
- **`x` and `y` must be JSON numbers.** `"40"` as a string is rejected with 400.

State is held in memory, so restarting the server creates a new random fleet of four robots. The API has no authentication.

## Run it

Requires Node.js 18 or newer.

```bash
npm install
npm start
# open http://localhost:3000
```

## Tests

```bash
npm test
```

## Structure

```
src/simulator.js   movement, battery and charging rules
src/app.js         Express routes and validation
src/server.js      entry point (ticks the simulation every 500 ms)
public/            dashboard (HTML, CSS, JavaScript canvas)
test/              API and simulation tests
```

## Next steps

- Replace polling with WebSockets for smoother updates
- Persist telemetry history in a database and chart it
- Connect to real robots via ROS 2 (rosbridge) instead of the simulator
