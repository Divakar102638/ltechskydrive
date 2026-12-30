const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  emailRequest,
  emailAnswer,
  verified,
  sameDraft,
  SentDrafts,
  confirmationMs,
} = require("../app/controls/email");

const draft = {
  window: "a".repeat(64),
  identity: "b".repeat(64),
  fingerprint: "c".repeat(64),
  control: { id: "d".repeat(64), role: "button", name: "Send" },
  sender: "me@example.com",
  recipients: ["person@example.com"],
  subject: "Quarterly update",
};

test("email requests accept only a complete standalone send instruction", () => {
  for (const utterance of [
    "send this email",
    "Send the email.",
    "please send email",
    "Mail bhej do",
  ]) assert.equal(emailRequest(utterance), true, utterance);
  for (const utterance of [
    "yes", "Allow", "send it", "send this email, wait",
    "send it to person@example.com", "edit the email", "don't send",
  ]) assert.equal(emailRequest(utterance), false, utterance);
});

test("email answers require a separate, exact confirmation utterance", () => {
  for (const utterance of ["send this email", "yes send it", "haan bhej do", "bhejo"])
    assert.equal(emailAnswer(utterance), true, utterance);
  for (const utterance of ["yes", "allow", "ruko", "don't send", "send it to Sam"])
    assert.equal(emailAnswer(utterance), false, utterance);
});

test("a complete Gmail draft is verified and every material change invalidates it", () => {
  assert.equal(verified(draft), true);
  assert.equal(sameDraft(draft, { ...draft, control: { ...draft.control } }), true);
  for (const change of [
    { sender: "other@example.com" },
    { recipients: ["other@example.com"] },
    { subject: "Changed subject" },
    { window: "e".repeat(64) },
    { identity: "e".repeat(64) },
    { fingerprint: "e".repeat(64) },
    { control: { ...draft.control, id: "e".repeat(64) } },
    { control: { ...draft.control, name: "Delete" } },
  ]) assert.equal(sameDraft(draft, { ...draft, ...change }), false);
});

test("incomplete, malformed and unsafe Gmail drafts are not verified", () => {
  for (const change of [
    { recipients: [] },
    { recipients: ["Person"] },
    { sender: "not-an-address" },
    { subject: "hidden\u202evalue" },
    { control: { ...draft.control, role: "link" } },
    { control: { ...draft.control, name: "Send to all" } },
  ]) assert.equal(verified({ ...draft, ...change }), false);
  assert.equal(verified(null), false);
});

test("a send draft can be claimed once, before click acknowledgement", () => {
  const sent = new SentDrafts();
  assert.equal(sent.has(draft), false);
  sent.claim(draft);
  assert.equal(sent.has(draft), true);
  assert.throws(() => sent.claim(draft), /may already have been sent/);
});

test("confirmation window is bounded to fifteen seconds", () => {
  assert.equal(confirmationMs, 15000);
});
