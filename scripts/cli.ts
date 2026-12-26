import { writeContext } from "./context";
import { load } from "./data";

const [action, file] = process.argv.slice(2);
const { people, tasks, review, meetings } = load();
const loadIds = new Set(meetings.map((m) => m.meetingId));
if (action === "context") {
  writeContext(people, tasks);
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
