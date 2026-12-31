const { test } = require("node:test");
const assert = require("node:assert/strict");
const { Guard } = require("../app/controls/guard");
const { scope } = require("../app/intent");

function createGuard({ secure = false, request = "", mode = "never", workflow = false, approve } = {}) {
  const calls = [];
  const access = {
    close() {},
    async run(method) {
      calls.push(method);
      if (method === "snapshot") return { window: "w", controls: [] };
      if (method === "secure") return secure;
      return null;
    },
  };
  const guard = new Guard({
    platform: "win32",
    access,
    bounds: () => ({ x: 0, y: 0, width: 100, height: 100 }),
    read: async () => "frame",
    patchMatches: () => true,
    approve: approve || (async () => false),
    delay: async () => {},
    reviewMode: () => mode,
    scope: () => scope(request),
    front: () => ({ id: "chrome.exe", name: "Chrome" }),
    activeWindow: () => "w",
  });
  return { guard, calls, workflow };
}

test("an explicitly unrequested Send action is blocked before approval", async () => {
  let approvals = 0;
  const { guard } = createGuard({
    request: "edit this draft only",
    approve: async () => { approvals++; return true; },
  });
  await guard.observe("frame");
  await assert.rejects(
    guard.before({ action: "click", target: "Send", x: 50, y: 50 }, async () => {}),
    (error) => error.blocked === "send" && /didn.t ask/.test(error.message),
  );
  assert.equal(approvals, 0);
});

test("a saved workflow without its own request must ask before Send", async () => {
  let approvals = 0;
  const { guard } = createGuard({
    request: "edit this draft only",
    approve: async () => { approvals++; return false; },
  });
  await guard.observe("frame");
  await assert.rejects(
    guard.before(
      { action: "click", target: "Send", x: 50, y: 50 },
      async () => {},
      { workflow: true },
    ),
    /Action cancelled/,
  );
  assert.equal(approvals, 1);
});


test("hands-free still asks before an explicitly requested deletion", async () => {
  let approvals = 0;
  const { guard } = createGuard({
    request: "delete this file",
    mode: "never",
    approve: async () => {
      approvals++;
      return false;
    },
  });
  await guard.observe("frame");
  await assert.rejects(
    guard.before(
      {
        action: "click",
        target: "Delete",
        x: 50,
        y: 50,
        effect: "delete",
      },
      async () => {},
    ),
    /Action cancelled/,
  );
  assert.equal(approvals, 1);
});

test("password-field check blocks typing when secure or unknown", async () => {
  for (const secure of [true, null]) {
    const { guard, calls } = createGuard({ secure });
    await guard.observe("frame");
    await assert.rejects(
      guard.before({ action: "type", text: "ordinary text" }, async () => {}),
      (error) => error.blocked === "secret" && /never types passwords/.test(error.message),
    );
    assert.ok(calls.includes("secure"));
  }
});

test("ordinary Windows typing proceeds only after a verified non-password result", async () => {
  const { guard } = createGuard({ secure: false });
  await guard.observe("frame");
  const result = await guard.before(
    { action: "type", text: "hello world" },
    async () => {},
  );
  assert.equal(result.reviewed, false);
});

test("a dictated password is handed to the user without copying it into the error", async () => {
  const { guard } = createGuard({ request: "enter my password hunter22" });
  await guard.observe("frame");
  await assert.rejects(
    guard.before({ action: "type", text: "hunter22" }, async () => {}),
    (error) =>
      error.blocked === "secret" &&
      !error.message.includes("hunter22") &&
      !error.recover.includes("hunter22"),
  );
});


test("Windows secure probe waits for the active control snapshot", async () => {
  const order = [];
  let releaseSnapshot;
  const snapshot = new Promise((resolve) => { releaseSnapshot = resolve; });
  const access = {
    close() {},
    async run(method) {
      order.push(method);
      if (method === "snapshot") {
        await snapshot;
        return { window: "w", controls: [] };
      }
      if (method === "secure") return false;
      return null;
    },
  };
  const guard = new Guard({
    platform: "win32",
    access,
    bounds: () => ({ x: 0, y: 0, width: 100, height: 100 }),
    read: async () => "frame",
    patchMatches: () => true,
    approve: async () => false,
    delay: async () => {},
    reviewMode: () => "never",
    scope: () => null,
    front: () => ({ id: "notepad.exe", name: "Notepad" }),
    activeWindow: () => "w",
  });
  await guard.observe("frame");
  const pending = guard.before(
    { action: "type", text: "hello" },
    async () => {},
  );
  await new Promise(setImmediate);
  assert.deepEqual(order, ["snapshot"]);
  releaseSnapshot();
  await pending;
  assert.deepEqual(order, ["snapshot", "secure"]);
});


test("verified Gmail draft is rechecked at the exact Send click point", async () => {
  const { guard } = createGuard({ secure: false });
  guard.observation = { window: "w" };
  const point = { x: 31, y: 47 };
  let checkedPoint;
  let controlChecks = 0;
  guard.matchesDraft = async (email, at) => {
    checkedPoint = at;
    return false;
  };
  guard.access.run = async () => {
    controlChecks++;
    return true;
  };
  const email = {
    draft: {
      window: "a".repeat(64),
      identity: "b".repeat(64),
      fingerprint: "c".repeat(64),
      sender: "owner@example.com",
      recipients: ["person@example.com"],
      subject: "Invoice review",
    },
    current: async () => true,
  };
  await assert.rejects(
    guard.recheck(
      {
        target: { window: "w", control: {} },
        frame: "frame",
        reviewed: true,
        email,
      },
      { action: "click", target: "Send" },
      point,
    ),
  );
  assert.deepEqual(checkedPoint, point);
  assert.equal(controlChecks, 0);
});

test("manual Gmail fallback still requires the same active window", async () => {
  const { guard } = createGuard({ secure: false });
  guard.observation = { window: "w" };
  let checks = 0;
  guard.access.run = async () => {
    checks++;
    return true;
  };
  const email = { draft: null, current: async () => true };
  await guard.recheck(
    { target: { window: "w", control: {} }, frame: "frame", email },
    { action: "click", target: "Send" },
    { x: 20, y: 30 },
  );
  assert.equal(checks, 1);
});
