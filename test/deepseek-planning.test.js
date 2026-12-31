const { test } = require("node:test");
const assert = require("node:assert/strict");
const { DeepSeek } = require("../app/deepseek");

function sse(message) {
  return new Response(
    "data: " + JSON.stringify({
      choices: [{ index: 0, delta: { role: "assistant" }, finish_reason: null }],
    }) +
    "\n\n" +
    "data: " + JSON.stringify({
      choices: [{ index: 0, delta: message, finish_reason: message.tool_calls ? "tool_calls" : "stop" }],
    }) +
    "\n\n" +
    "data: [DONE]\n\n",
    { headers: { "Content-Type": "text/event-stream" } },
  );
}

test("DeepSeek task flow dispatches through OpenSky act and performs a final screen check", async () => {
  const requests = [];
  const actions = [];
  const answers = [];
  const client = new DeepSeek("test-key", {
    preferences: "",
    language: "en",
    arm() {},
    status() {},
    cancel() {},
    shortcuts: { match: () => null, completed() {} },
    workflow: () => undefined,
    numbers: () => undefined,
    frame: async () => "data:image/png;base64,ZmFrZQ==",
    observe: async () => "",
    act: async (steps) => {
      actions.push(steps);
      return "Scrolled down.";
    },
    unconfirmed: () => false,
    done: (message, outcome) => answers.push({ message, outcome }),
    error: (message) => answers.push({ error: message }),
  }, async (url, options) => {
    requests.push(JSON.parse(options.body));
    if (requests.length === 1) {
      return sse({
        tool_calls: [{
          index: 0,
          id: "call-1",
          type: "function",
          function: {
            name: "desktop",
            arguments: JSON.stringify({
              steps: [{ action: "scroll", dy: 200, effect: "none" }],
            }),
          },
        }],
      });
    }
    return sse({ content: "The page was scrolled." });
  });

  await client.ask("Scroll down and summarize the page");

  assert.equal(actions.length, 1);
  assert.deepEqual(actions[0], [
    { action: "scroll", dy: 200, effect: "none" },
  ]);
  assert.equal(requests.length, 2);
  assert.equal(requests[0].tools[0].function.name, "desktop");
  assert.equal(requests[0].thinking.type, "enabled");
  assert.equal(answers.length, 1);
  assert.equal(answers[0].message, "The page was scrolled.");
  assert.notEqual(answers[0].outcome, "note");
  client.close();
});

test("DeepSeek task stops when the OpenSky action is unconfirmed", async () => {
  const requests = [];
  const answers = [];
  const client = new DeepSeek("test-key", {
    preferences: "",
    language: "en",
    arm() {},
    status() {},
    cancel() {},
    shortcuts: { match: () => null, completed() {} },
    workflow: () => undefined,
    numbers: () => undefined,
    frame: async () => "data:image/png;base64,ZmFrZQ==",
    observe: async () => "",
    act: async () => "The click could not be confirmed.",
    unconfirmed: () => true,
    done: (message, outcome) => answers.push({ message, outcome }),
    error: (message) => answers.push({ error: message }),
  }, async (url, options) => {
    requests.push(JSON.parse(options.body));
    return sse({
      tool_calls: [{
        index: 0,
        id: "call-uncertain",
        type: "function",
        function: {
          name: "desktop",
          arguments: JSON.stringify({
            steps: [{ action: "scroll", dy: 200, effect: "none" }],
          }),
        },
      }],
    });
  });

  await client.ask("Scroll down and then summarize");

  assert.equal(requests.length, 1);
  assert.equal(answers.length, 1);
  assert.match(answers[0].message, /Incomplete/);
  assert.equal(answers[0].outcome, "note");
  client.close();
});
