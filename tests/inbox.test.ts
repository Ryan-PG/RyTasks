import test from "node:test";
import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { planInbox, applyInbox } from "../scripts/inbox";
import { load } from "../scripts/data";
import { archiveNotes } from "../scripts/notes";

function fixture(t: import("node:test").TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "rytasks-inbox-"));
  t.after(() => rmSync(dir, { recursive: true }));
  const root = dir + "/data",
    inbox = dir + "/inbox";
  mkdirSync(root + "/meetings", { recursive: true });
  mkdirSync(inbox);
  cpSync("tests/fixtures/people.json", root + "/people.json");
  cpSync("tests/fixtures/meetings/0.json", inbox + "/z.json");
  cpSync("tests/fixtures/meetings/1.json", inbox + "/a.json");
  writeFileSync(inbox + "/a.md", "# Summary\n- Delivery");
  writeFileSync(inbox + "/notes.md", "# Standalone\nDate: 2026-12-20");
  writeFileSync(inbox + "/recording.txt", "private");
  return { root, inbox };
}

test("Batch orders dependent meetings, pairs notes and retains unrelated files", async (t) => {
  const { root, inbox } = fixture(t);
  const plan = planInbox(root, inbox);
  assert.deepEqual(
    plan.transfers.map((i) => i.source.split("/").pop()),
    ["z.json", "notes.md", "a.json", "a.md"],
  );
  assert.equal(plan.result.tasks[0].status, "done");
  assert.equal(load(root).meetings.length, 0);
  await applyInbox(plan.token, async () => {}, root, inbox);
  const accepted = load(root);
  const archive = archiveNotes(root, accepted.paths);
  assert.equal(archive.standalone.length, 1);
  assert.equal(archive.notes["m-20261223-01"], "# Summary\n- Delivery");
  assert.equal(planInbox(root, inbox).transfers.length, 0);
  assert.ok(existsSync(inbox + "/recording.txt"));
  assert.equal(accepted.tasks[0].history.length, 3);
});

test("Failed builds and modified inputs preserve the inbox", async (t) => {
  const { root, inbox } = fixture(t);
  const plan = planInbox(root, inbox);
  await assert.rejects(
    applyInbox(
      plan.token,
      async () => {
        throw Error("Build failed");
      },
      root,
      inbox,
    ),
    /Build failed/,
  );
  assert.equal(load(root).meetings.length, 0);
  assert.equal(planInbox(root, inbox).transfers.length, 4);
  writeFileSync(inbox + "/a.md", "Changed");
  await assert.rejects(
    applyInbox(plan.token, async () => {}, root, inbox),
    /Preview/,
  );
  assert.equal(readFileSync(inbox + "/a.md", "utf8"), "Changed");
});

test("Undated and conflicting notes are never silently consumed", (t) => {
  const { root, inbox } = fixture(t);
  writeFileSync(inbox + "/notes.md", "# Missing date");
  assert.throws(() => planInbox(root, inbox), /YYYY-MM-DD/);
  writeFileSync(inbox + "/notes.md", "# Notes\nDate: 2026-12-20");
  writeFileSync(inbox + "/a.md", "# Summary\nDate: 2026-12-22");
  assert.throws(() => planInbox(root, inbox), /Conflicting meeting dates/);
  assert.equal(load(root).meetings.length, 0);
});
