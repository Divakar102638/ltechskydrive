const { test } = require("node:test");
const assert = require("node:assert/strict");
const { DeepSeekTask } = require("../app/deepseek-task");

function call(id, steps) {
  return {
    id,
    type: "function",
    function: {
      name: "desktop",
      arguments: JSON.stringify({ steps }),
    },
  };
}

function client(overrides = {}) {
  const actions = [];
  const value = {
    deepseekMode: "auto",
    act: async (steps, localOnly) => {
      actions.push({ steps, localOnly });
      return "Action dispatched. Check the updated screen.";
    },
    unconfirmed: () => false,
    ...overrides,
  };
  return { value, actions };
}

test("DeepSeek plans complex requests and uses the OpenSky desktop schema", () => {
  const { value } = client();
  const task = new DeepSeekTask(
    value,
    "Open Chrome, search for the latest release, then summarize the result",
    new AbortController().signal,
  );
  assert.equal(task.long, true);
  assert.equal(task.rounds, 32);
  const payload = task.configure({});
  assert.equal(payload.tools.length, 1);
  assert.equal(payload.tools[0].function.name, "desktop");
  assert.ok(payload.thinking);
  assert.match(task.instructions, /OpenSky's declared desktop actions/);
});

test("DeepSeek short requests retain fast reasoning settings", () => {
  const { value } = client();
  const task = new DeepSeekTask(
    value,
    "Scroll down",
    new AbortController().signal,
  );
  assert.equal(task.long, false);
  assert.equal(task.rounds, 20);
  const payload = task.configure({ thinking: { type: "disabled" } });
  assert.deepEqual(payload.thinking, { type: "disabled" });
});

test("DeepSeek dispatches one validated action through OpenSky's act callback", async () => {
  const { value, actions } = client();
  const task = new DeepSeekTask(
    value,
    "Scroll down",
    new AbortController().signal,
  );
  const result = await task.dispatch([
    call("call-1", [{ action: "scroll", dy: 240, effect: "none" }]),
  ], new Set());
  assert.equal(actions.length, 1);
  assert.deepEqual(actions[0].steps, [
    { action: "scroll", dy: 240, effect: "none" },
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].role, "tool");
  assert.match(result[0].content, /Action dispatched/);
});

test("DeepSeek defers later steps until the next screenshot is checked", async () => {
  const { value, actions } = client();
  const task = new DeepSeekTask(
    value,
    "Scroll down and then scroll up",
    new AbortController().signal,
  );
  const result = await task.dispatch([
    call("call-2", [
      { action: "scroll", dy: 240, effect: "none" },
      { action: "scroll", dy: -240, effect: "none" },
    ]),
  ], new Set());
  assert.equal(actions.length, 1);
  assert.equal(actions[0].steps[0].dy, 240);
  assert.equal(task.deferred, true);
  assert.match(result[0].content, /Only the first step ran/);
  assert.match(task.finish("Done").note, /Incomplete/);
});

test("DeepSeek stops after OpenSky reports a policy block or secret handoff", async () => {
  for (const refusal of [
    "OpenSky blocked this step and nothing was done.",
    "OpenSky did not type this: it is a password.",
  ]) {
    const { value, actions } = client({
      act: async () => refusal,
    });
    const task = new DeepSeekTask(
      value,
      "Send this email",
      new AbortController().signal,
    );
    const result = await task.dispatch([
      call("call-3", [{ action: "click", target: "Send", effect: "send" }]),
    ], new Set());
    assert.ok(result.note);
    assert.equal(actions.length, 0);
  }
});

test("DeepSeek refuses background-only requests without dispatching input", async () => {
  const { value, actions } = client();
  const task = new DeepSeekTask(
    value,
    "Open Chrome in the background",
    new AbortController().signal,
  );
  const result = await task.dispatch([
    call("call-4", [{ action: "open", text: "chrome", effect: "none" }]),
  ], new Set());
  assert.match(result.note, /foreground/);
  assert.equal(actions.length, 0);
});

test("DeepSeek retries a false success once, then reports no action", () => {
  const { value } = client();
  const task = new DeepSeekTask(
    value,
    "Open Chrome",
    new AbortController().signal,
  );
  assert.equal(task.finish("Successfully opened Chrome").retry, true);
  assert.match(task.finish("Done").note, /No action taken/);
});

test("DeepSeek rejects unsupported tool fields before dispatch", async () => {
  const { value, actions } = client();
  const task = new DeepSeekTask(
    value,
    "Scroll down",
    new AbortController().signal,
  );
  const result = await task.dispatch([
    call("call-5", [{ action: "scroll", dy: 240, effect: "none", shell: "true" }]),
  ], new Set());
  assert.match(result[0].content, /No input sent/);
  assert.equal(actions.length, 0);
});

test("DeepSeek does not continue after an uncertain action", async () => {
  const { value, actions } = client({ unconfirmed: () => true });
  const task = new DeepSeekTask(
    value,
    "Scroll down",
    new AbortController().signal,
  );
  const result = await task.dispatch([
    call("call-6", [{ action: "scroll", dy: 240, effect: "none" }]),
  ], new Set());
  assert.match(result.note, /Incomplete/);
  assert.equal(actions.length, 1);
});
