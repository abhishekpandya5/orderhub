import app from "./app.js";

const PORT = Number(process.env.PORT ?? 3000);
const HOST = "127.0.0.1";

app.listen(PORT, HOST, () => {
  console.log("OrderHub API started successfully");
  console.log(`Server: http://${HOST}:${PORT}`);
  console.log(`Process ID: ${process.pid}`);
  console.log(`Node.js version: ${process.version}`);
});
