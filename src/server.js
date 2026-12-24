const { createApp } = require("./app");

const port = process.env.PORT || 3000;
createApp({ autoTick: true }).listen(port, () =>
  console.log(`RoboFleet dashboard on http://localhost:${port}`)
);
