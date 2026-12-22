// Verify Windows unpacked package and (with --dist) NSIS installer + ZIP artifacts.
const { existsSync, statSync } = require("node:fs");
const { join } = require("node:path");
const asar = require("@electron/asar");

const projectDir = join(__dirname, "..");
const pkg = require(join(projectDir, "package.json"));
const distDir = join(projectDir, "dist");
const unpackedDir = join(distDir, "win-unpacked");
const resourcesDir = join(unpackedDir, "resources");
const asarPath = join(resourcesDir, "app.asar");
const unpackedAsarDir = join(resourcesDir, "app.asar.unpacked");

function assertFile(filePath, label) {
  if (!existsSync(filePath)) throw Error(`Missing ${label}: ${filePath}`);
  const size = statSync(filePath).size;
  if (size <= 0) throw Error(`Empty ${label}: ${filePath}`);
  return size;
}

const exeSize = assertFile(
  join(unpackedDir, `${pkg.productName}.exe`),
  "Windows executable",
);
assertFile(join(resourcesDir, "LICENSE"), "MIT LICENSE resource");
assertFile(asarPath, "app.asar");

const entries = asar
  .listPackage(asarPath)
  .map((entry) => entry.replaceAll("\\", "/"));

const packagedPkg = JSON.parse(
  asar.extractFile(asarPath, "package.json").toString("utf8"),
);
if (packagedPkg.name !== pkg.name)
  throw Error(`Packaged name mismatch: ${packagedPkg.name} !== ${pkg.name}`);
if (packagedPkg.productName !== pkg.productName)
  throw Error(
    `Packaged productName mismatch: ${packagedPkg.productName} !== ${pkg.productName}`,
  );
if (packagedPkg.version !== pkg.version)
  throw Error(
    `Packaged version mismatch: ${packagedPkg.version} !== ${pkg.version}`,
  );

const extraTop = entries.find(
  (s) => !/^\/(app|assets|node_modules|package\.json)(\/|$)/.test(s),
);
if (extraTop) throw Error(`Unexpected top-level package entry: ${extraTop}`);

const forbidden = entries.find((s) =>
  /(?:^|\/)(?:\.env(?:\.|$)|secrets\.json$|credentials\.json$|preferences\.json|test\/|scripts\/|\.github\/|\.git\/)/i.test(
    s,
  ),
);
if (forbidden) throw Error(`Forbidden file included in app.asar: ${forbidden}`);

const buildTool = entries.find((s) =>
  /\/node_modules\/(?:@electron\/asar|electron-builder|electron-winstaller|glob|prettier|marked|@resvg)\/package\.json$/.test(
    s,
  ),
);
if (buildTool)
  throw Error(`Unexpected build/dev dependency in app.asar: ${buildTool}`);

const wrongPlatformKoffi = entries.find((s) =>
  /\/node_modules\/@koromix\/koffi-(?:darwin|linux)-/i.test(s),
);
if (wrongPlatformKoffi)
  throw Error(`Non-Windows koffi binary in app.asar: ${wrongPlatformKoffi}`);

for (const required of [
  "/app/main.js",
  "/app/commands.js",
  "/app/desktop-state.js",
  "/app/open-check.js",
  "/app/window-control.js",
  "/app/windows-apps.js",
  "/app/input-guard.js",
  "/app/controls/guard.js",
  "/app/controls/cost.js",
  "/app/controls/question.js",
  "/app/controls/review.js",
  "/app/controls/windows.js",
  "/assets/icon.ico",
  "/assets/icon.png",
  "/assets/icon.svg",
  "/node_modules/tesseract-wasm/dist/tesseract-core.wasm",
  "/node_modules/tesseract-wasm/dist/tesseract-core-fallback.wasm",
  "/node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
]) {
  if (!entries.includes(required))
    throw Error(`Missing required file in app.asar: ${required}`);
}

for (const unpacked of [
  ["app", "dictate.ps1"],
  ["app", "speak.ps1"],
  ["app", "wake.ps1"],
  ["app", "wake.json"],
  ["node_modules", "@koromix", "koffi-win32-x64", "win32_x64", "koffi.node"],
]) {
  assertFile(join(unpackedAsarDir, ...unpacked), unpacked.join("/"));
}

console.log(
  `Verified unpacked Windows package: ${pkg.productName}.exe (${exeSize} bytes), ${entries.length} asar entries.`,
);

if (process.argv.includes("--dist")) {
  const setupName = `LTech-OpenSky-${pkg.version}-win-x64-Setup.exe`;
  const zipName = `LTech-OpenSky-${pkg.version}-win-x64.zip`;
  const blockmapName = `${setupName}.blockmap`;
  const setupSize = assertFile(join(distDir, setupName), "NSIS installer");
  const zipSize = assertFile(join(distDir, zipName), "ZIP portable archive");
  const blockmapSize = assertFile(join(distDir, blockmapName), "blockmap");
  const ymlSize = assertFile(join(distDir, "latest.yml"), "latest.yml");
  console.log(`Verified ${setupName}: ${setupSize} bytes`);
  console.log(`Verified ${zipName}: ${zipSize} bytes`);
  console.log(`Verified ${blockmapName}: ${blockmapSize} bytes`);
  console.log(`Verified latest.yml: ${ymlSize} bytes`);
}
