import app from "./app.js";
import { config } from "./config/env.js";

app.listen(config.port, config.host, () => {
  console.log("OrderHub API started successfully");

  console.log(`Server: http://${config.host}:${config.port}`);

  console.log(`Process ID: ${process.pid}`);
  console.log(`Node.js version: ${process.version}`);
  console.log(`Environment: ${config.environment}`);
});
