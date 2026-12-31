const { spawn } = require("node:child_process");
const { resolve } = require("node:path");
const electron = require("electron");

if (typeof electron !== "string" || !electron)
  throw Error("Electron executable was not found. Run npm ci first.");

const child = spawn(electron, [".", ...process.argv.slice(2)], {
  cwd: resolve(__dirname, ".."),
  env: { ...process.env, OPENSKY_ML_SHADOW: "1" },
  stdio: "inherit",
  windowsHide: false,
});
child.once("error", (error) => {
  console.error("Could not start the OpenSky shadow session:", error.message);
  process.exitCode = 1;
});
child.once("exit", (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});
