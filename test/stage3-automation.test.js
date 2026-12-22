const { test } = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const {
  indexDesktopApps,
  indexStoreApps,
  listDiscoveredApps,
  openWindowsApp,
} = require("../app/windows-apps");
const { Desktop, findWindow, findApp } = require("../app/desktop-state");
const { planRequest } = require("../app/task-plan");
const { typeWindowsText } = require("../app/input-guard");
const { createAdapter } = require("../app/controls/windows");
const { Guard } = require("../app/controls/guard");

test("Stage 3: dynamic app discovery indexes safe desktop/store apps and rejects unsafe entries", () => {
  const desktop = indexDesktopApps([
    { Name: "My Custom App", Target: "C:\\Program Files\\MyApp\\MyApp.exe", Arguments: "" },
    { Name: "Uninstall MyApp", Target: "C:\\Program Files\\MyApp\\unins000.exe", Arguments: "" },
    { Name: "Temp Dropper", Target: "C:\\Users\\Me\\AppData\\Local\\Temp\\bad.exe", Arguments: "" },
    { Name: "With Args", Target: "C:\\Program Files\\MyApp\\tool.exe", Arguments: "/c whoami" },
    { Name: "Shell Exec", Target: "C:\\Windows\\System32\\cmd.exe", Arguments: "" },
  ]);
  assert.equal(desktop.get("my custom app")?.file, "C:\\Program Files\\MyApp\\MyApp.exe");
  assert.equal(desktop.get("uninstall myapp"), undefined);
  assert.equal(desktop.get("temp dropper"), null);
  assert.equal(desktop.get("with args"), null);
  assert.equal(desktop.get("shell exec"), null);

  const store = indexStoreApps([
    { Name: "Calculator Plus", AppID: "Example.CalcPlus_8wekyb3d8bbwe!App" },
    { Name: "Bad Store", AppID: "C:\\bad.exe" },
  ]);
  assert.equal(store.get("calculator plus")?.id, "Example.CalcPlus_8wekyb3d8bbwe!App");
  assert.equal(store.get("bad store"), null);

  const all = listDiscoveredApps();
  assert.ok(all.some((a) => a.name === "zoom"));
  assert.ok(all.some((a) => a.name === "word"));
  assert.ok(all.some((a) => a.name === "excel"));
  assert.ok(all.some((a) => a.name === "outlook"));
  assert.ok(all.some((a) => a.name === "teams"));
});

test("Stage 3: Zoom launches from fixed standard install paths with no arguments", async () => {
  const zoomPath = "D:\\User\\AppData\\Roaming\\Zoom\\bin\\Zoom.exe";
  const env = {
    ProgramFiles: "C:\\Program Files",
    ProgramW6432: "C:\\Program Files",
    "ProgramFiles(x86)": "C:\\Program Files (x86)",
    LOCALAPPDATA: "D:\\User\\AppData\\Roaming",
    SystemRoot: "C:\\Windows",
  };
  await openWindowsApp("zoom", {
    env,
    exists: (p) => p === zoomPath,
    run(file, argv, options) {
      assert.equal(file, zoomPath);
      assert.deepEqual(argv, []);
      assert.equal(options.shell, false);
      const child = new EventEmitter();
      child.unref = () => {};
      queueMicrotask(() => child.emit("spawn"));
      return child;
    },
  });
});

test("Stage 3: ordered multi-step plans preserve exact user text and navigation targets", () => {
  assert.deepEqual(planRequest("Open Notepad and type Hello Divakar.", "win32"), {
    kind: "plan",
    steps: [
      { kind: "local", step: { action: "open", text: "notepad" } },
      { kind: "local", step: { action: "type", text: "Hello Divakar" } },
    ],
  });

  assert.deepEqual(
    planRequest('Open Notepad and type "Hello Divakar. Line 1!"', "win32"),
    {
      kind: "plan",
      steps: [
        { kind: "local", step: { action: "open", text: "notepad" } },
        { kind: "local", step: { action: "type", text: "Hello Divakar. Line 1!" } },
      ],
    },
  );

  assert.deepEqual(
    planRequest("Open File Explorer and go to Downloads", "win32"),
    {
      kind: "plan",
      steps: [
        { kind: "local", step: { action: "open", text: "files" } },
        { kind: "local", step: { action: "open", text: "downloads" } },
      ],
    },
  );

  assert.deepEqual(
    planRequest("Open Chrome and go to https://example.com", "win32"),
    {
      kind: "plan",
      steps: [
        { kind: "local", step: { action: "open", text: "chrome" } },
        {
          kind: "new_tab",
          browser: "chrome",
          destination: { domain: "example.com" },
        },
      ],
    },
  );

  assert.deepEqual(planRequest("Open Chrome and search YouTube", "win32"), {
    kind: "plan",
    steps: [
      { kind: "local", step: { action: "open", text: "chrome" } },
      {
        kind: "new_tab",
        browser: "chrome",
        destination: { site: "youtube" },
      },
    ],
  });

  assert.deepEqual(
    planRequest("Open Chrome and search YouTube for AI tutorials", "win32"),
    {
      kind: "plan",
      steps: [
        { kind: "local", step: { action: "open", text: "chrome" } },
        {
          kind: "new_tab",
          browser: "chrome",
          destination: { site: "youtube", query: "ai tutorials" },
        },
      ],
    },
  );

  assert.deepEqual(
    planRequest("Open Chrome and search for L.Tech Software Solutions", "win32"),
    {
      kind: "plan",
      steps: [
        { kind: "local", step: { action: "open", text: "chrome" } },
        {
          kind: "new_tab",
          browser: "chrome",
          destination: { site: "google", query: "l.tech software solutions" },
        },
      ],
    },
  );

  assert.deepEqual(
    planRequest("Open Notepad and scroll down", "win32"),
    {
      kind: "plan",
      steps: [
        { kind: "local", step: { action: "open", text: "notepad" } },
        { kind: "local", step: { action: "scroll", dy: 600 } },
      ],
    },
  );

  assert.equal(planRequest("Don't open Notepad and type Hello", "win32"), undefined);
});

test("Stage 3: window lookup and focus switch accurately and reject ambiguous titles", async () => {
  const windows = [
    { id: "1", app: "notepad.exe", name: "Notepad", title: "notes.txt - Notepad" },
    { id: "2", app: "chrome.exe", name: "Chrome", title: "Inbox - Google Chrome" },
    { id: "3", app: "chrome.exe", name: "Chrome", title: "Docs - Google Chrome" },
  ];
  assert.equal(findApp(windows, "notepad", "win32")?.id, "1");
  assert.equal(findWindow(windows, "Inbox")?.id, "2");
  assert.equal(findWindow(windows, "Google Chrome"), null);

  let focused = null;
  const desktop = new Desktop({
    platform: "win32",
    backend: {
      list: async () => windows,
      focus: async (w) => ((focused = w.id), true),
    },
  });
  const target = await desktop.findWindow("notes.txt");
  assert.equal(await desktop.focus(target), true);
  assert.equal(focused, "1");
});

test("Stage 3: text entry verifies target window focus before every character", async () => {
  let active = "notepad-1";
  const typed = [];
  await assert.rejects(
    typeWindowsText(
      "Hello Divakar",
      {
        active: () => active,
        type: async (ch) => {
          typed.push(ch);
          if (ch === "o") active = "other-window";
        },
      },
      async () => {},
      async () => {},
      "notepad-1",
    ),
    /target changed/,
  );
  assert.equal(typed.join(""), "Hello");
});

test("Stage 3: missing app, timeout, cancellation, and sensitive follow-up guard", async () => {
  await assert.rejects(
    openWindowsApp("nonexistent-app-xyz", { run: assert.fail }),
    /Unsupported app/,
  );

  const controller = new AbortController();
  controller.abort();
  const adapter = createAdapter(() => {
    throw Error("must not spawn when aborted");
  });
  assert.equal(await adapter.snapshot({ signal: controller.signal }), null);

  const asked = [];
  const guard = new Guard({
    bounds: () => ({ x: 0, y: 0, width: 100, height: 100 }),
    access: { close() {}, run: async () => ({ window: "w", controls: [] }) },
    read: async () => "frame",
    patchMatches: () => true,
    approve: async (proposal) => (asked.push(proposal), false),
    delay: async () => {},
    reviewMode: () => "never",
    front: () => ({ id: "explorer.exe", name: "File Explorer" }),
  });
  await guard.observe("frame");
  await assert.rejects(
    guard.before({ action: "press", text: "delete" }, async () => {}),
    /Action cancelled/,
  );
  assert.equal(asked.length, 1);
  assert.equal(asked[0].kind, "delete");
});
