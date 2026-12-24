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
