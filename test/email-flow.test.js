const { test } = require("node:test");
const assert = require("node:assert/strict");
const { question } = require("../app/controls/question");
const { spokenAnswer } = require("../app/controls/answer");

const draft = {
  sender: "owner@example.com",
  recipients: ["person@example.com"],
  subject: "Invoice review",
};

test("verified Gmail approval shows only sender, recipients and subject", () => {
  const result = question({
    step: { action: "click", target: "Send" },
    kind: "send",
    email: draft,
    hand: false,
  }, (value) => value, { voice: true });

  assert.equal(result.title, "Send this email?");
  assert.match(result.details, /owner@example.com/);
  assert.match(result.details, /person@example.com/);
  assert.match(result.details, /Invoice review/);
  assert.doesNotMatch(result.details, /body|message text/i);
  assert.equal(result.yes, "Send");
  assert.equal(result.no, "Don’t send");
  assert.match(result.how, /15 seconds/);
  assert.equal(result.spoken, true);
});

test("unverified/manual Gmail approval cannot be voice-approved", () => {
  const result = question({
    step: { action: "click", target: "Send" },
    kind: "send",
    email: undefined,
    hand: true,
  }, (value) => value, { voice: true });

  assert.equal(result.spoken, false);
  assert.match(result.how, /Voice can’t approve/);
});

test("email voice confirmation accepts only a separate exact send phrase", () => {
  const words = { yes: "Send", no: "Don’t send", email: true };
  for (const utterance of ["send this email", "send the email", "haan bhej do", "bhejo"])
    assert.equal(spokenAnswer(utterance, words), true, utterance);
  for (const utterance of ["yes", "allow", "send it to Alice", "don't send", "ruko"])
    assert.equal(spokenAnswer(utterance, words), false, utterance);
});
