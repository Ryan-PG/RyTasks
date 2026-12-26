import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { load } from "../scripts/data";
import {
  replay,
  day,
  delay,
  saturday,
  shift,
  type Meeting,
} from "../src/model";
const { people, meetings, tasks, review } = load("tests/fixtures");
const [first, second] = meetings.sort((a, b) =>
  a.heldAt.localeCompare(b.heldAt),
);
const task = tasks[0];
test("Two meetings, deadlines, review and historical snapshot", () => {
  assert.equal(tasks.length, 1);
  assert.equal(review.length, 1);
  assert.equal(task.status, "done");
  assert.equal(task.history.length, 3);
  assert.equal(task.history[1].before.dueOn, "2026-12-21");
  assert.equal(delay(task, "2026-12-26"), 1);
  assert.equal(delay(task, "2026-12-26", task.initial), 2);
  const [open] = replay([second, first], people, "2026-12-22");
  assert.equal(open.status, "in_progress");
  assert.equal(delay(open, "2026-12-22"), 1);
  assert.equal(delay(open, "2026-12-21"), 0);
  assert.deepEqual(replay([second, first], people), tasks);
});
test("Unknown delivery, missing deadline and reassignment", () => {
  const update = structuredClone(second);
  update.events[1].changes = { status: "done" };
  const [unknown] = replay([first, update], people);
  assert.equal(delay(unknown, "2026-12-26"), null);
  const transfer: Meeting = {
    ...second,
    meetingId: "transfer",
    heldAt: "2026-12-24T11:00:00+03:30",
    events: [{ ...second.events[0], changes: { ownerId: "p02", dueOn: null } }],
  };
  const [changed] = replay(
    [first, second, transfer],
    [...people, { name: "Test", id: "p02" }],
  );
  assert.equal(changed.deliveredBy, "p01");
  assert.equal(changed.ownerId, "p02");
  assert.equal(delay(changed, "2026-12-26"), null);
  assert.equal(changed.initial, "2026-12-21");
});
test("Tehran midnight and Friday to Saturday", () => {
  const friday = day("2026-12-25T20:29:59Z"),
    sat = day("2026-12-25T20:30:00Z");
  assert.equal(shift(friday, 1), sat);
  assert.equal(saturday(friday), "2026-12-19");
  assert.equal(saturday(sat), "2026-12-26");
  const [open] = replay([first], people);
  assert.equal(delay(open, sat), delay(open, friday)! + 1);
});
test("Import deduplication, conflict and invalid inputs", (t) => {
  const root = mkdtempSync(join(tmpdir(), "rytasks-"));
  t.after(() => rmSync(root, { recursive: true }));
  mkdirSync(root + "/meetings");
  const write = (file: string, obj: unknown) =>
    writeFileSync(root + "/" + file + ".json", JSON.stringify(obj));
  write("people", people);
  const raw = (m: Meeting) => ({ ...m, schemaVersion: 1, needsReview: [] });
  write("meetings/b", raw(first));
  write("meetings/a", raw(second));
  write("meetings/c", raw(first));
  assert.deepEqual(load(root).tasks, tasks);
  write("meetings/a", {
    ...raw(second),
    attendees: ["p01"],
    editing: ["Trim introduction"],
  });
  assert.deepEqual(load(root).meetings[0].attendees, ["p01"]);
  assert.deepEqual(load(root).meetings[0].editing, ["Trim introduction"]);
  write("meetings/a", { ...raw(second), attendees: ["missing"] });
  assert.throws(() => load(root), /attendees\[0\]/);
  write("meetings/a", { ...raw(second), attendees: ["p01", "p01"] });
  assert.throws(() => load(root), /attendees/);
  write("meetings/a", raw(second));
  const extra = structuredClone(raw(first));
  extra.title = "Conflict";
  write("meetings/c", extra);
  assert.throws(() => load(root), /c.json meetingId/);
  extra.meetingId = "new";
  extra.events[0].taskId = "new-t01";
  extra.events.push({ ...extra.events[0], evidence: "Conflict" });
  write("meetings/c", extra);
  assert.throws(() => load(root), /eventId/);
  extra.events.pop();
  extra.events[0].changes.dueOn = "2026-02-30";
  write("meetings/c", extra);
  assert.throws(() => load(root), /dueOn/);
  extra.events[0].changes.dueOn = "2026-12-22";
  extra.events[0].changes.ownerId = "missing";
  write("meetings/c", extra);
  assert.throws(() => load(root), /ownerId/);
});
test("Unknown tasks and simultaneous edits fail", () => {
  const update = structuredClone(second);
  update.meetingId = "other";
  assert.throws(() => replay([update], people), /taskId/);
  assert.throws(() => replay([first, second, update], people), /changes.dueOn/);
});
