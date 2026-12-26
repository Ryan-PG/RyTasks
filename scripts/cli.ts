import { mkdirSync, writeFileSync } from "node:fs";
import { load } from "./data";
import { closed, type Task } from "../src/model";
const [action, file] = process.argv.slice(2);
const { people, tasks, review, meetings } = load();
const loadIds = new Set(meetings.map((m) => m.meetingId));
const line = (t: Task) => [
  t.id,
  t.title,
  t.ownerId,
  t.status,
  t.dueOn ?? "unknown",
  t.startedOn ?? "unknown",
  t.completedOn ?? "unknown",
  t.blocker ?? "",
  t.progress ?? "",
];
if (action === "context") {
  const list = (items: unknown[]) =>
    items.map((item) => "- " + JSON.stringify(item)).join("\n");
  const context = [
    "# RyTasks context",
    "## People",
    list(people),
    "## Open tasks (ID, title, owner, status, due, start, delivery, blocker, progress)",
    list(tasks.filter((t) => !closed(t)).map(line)),
    "## Closed tasks (ID, title)",
    list(tasks.filter(closed).map((t) => [t.id, t.title])),
  ];
  mkdirSync("generated", { recursive: true });
  writeFileSync("generated/notebook-context.md", context.join("\n") + "\n");
  console.log("generated/notebook-context.md");
} else if (action === "preview") {
  if (!file) throw Error("Specify a meeting JSON file");
  const result = load("data", file);
  const added = result.meetings.find((m) => !loadIds.has(m.meetingId));
  if (!added) console.log("Already imported");
  else {
    console.log("Attendees:", added.attendees?.join(", ") || "Unknown");
    for (const item of added.editing ?? []) console.log("Editing:", item);
    for (const event of added.events) {
      const task = result.tasks.find((t) => t.id === event.taskId)!;
      const entry = task.history.find(
        (h) =>
          h.meeting.meetingId === added.meetingId &&
          h.eventId === event.eventId,
      )!;
      console.log(event.type, event.taskId);
      for (const [key, value] of Object.entries(event.changes)) {
        console.log(
          " ",
          key,
          JSON.stringify(
            entry.before[key as keyof typeof entry.before] ?? null,
          ),
          "→",
          JSON.stringify(value),
        );
      }
    }
    for (const item of result.review.slice(review.length))
      console.log("Review:", item);
  }
} else if (action === "validate") {
  console.log(tasks.length, "tasks,", review.length, "items for review");
  for (const item of review) console.log(item);
} else throw Error("Unknown command");
