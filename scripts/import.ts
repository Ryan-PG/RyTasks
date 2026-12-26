import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { build } from "vite";
import { load, read } from "./data";
import { writeContext } from "./context";
import { readNote } from "./notes";
import { applyInbox, planInbox } from "./inbox";
async function run() {
  const [action, token] = process.argv.slice(2);
  if (action !== "preview" && action !== "apply")
    throw Error("Expected preview or apply");
  const plan = planInbox();
  if (!plan.transfers.length) {
    console.log("No JSON or Markdown files in inbox/");
    return;
  }
  if (action === "preview") {
    for (const item of plan.transfers) {
      console.log(
        item.alreadyPresent ? "Already stored" : "New",
        item.source,
        "→",
        item.destination,
      );
      if (/\.json$/i.test(item.source)) {
        const meeting = read(item.source);
        console.log(
          meeting.title,
          meeting.heldAt,
          meeting.attendees ?? [],
          meeting.editing ?? [],
        );
        for (const event of meeting.events) {
          const entry = plan.result.tasks
            .find((t) => t.id === event.taskId)!
            .history.find(
              (h) =>
                h.meeting.meetingId === meeting.meetingId &&
                h.eventId === event.eventId,
            )!;
          console.log(
            event.type,
            event.taskId,
            entry.after.title,
            entry.after.ownerId,
            event.evidence,
          );
          for (const [key, value] of Object.entries(event.changes))
            console.log(
              key,
              JSON.stringify(
                entry.before[key as keyof typeof entry.before] ?? null,
              ),
              "→",
              JSON.stringify(value),
            );
        }
      } else console.log(readNote(item.source).title);
    }
    for (const review of plan.review) console.log("Review:", review);
    console.log("Apply with: npm run import:meetings -- " + plan.token);
    return;
  }
  mkdirSync("generated", { recursive: true });
  const lock = "generated/meeting-import.lock";
  writeFileSync(lock, String(process.pid), { flag: "wx" });
  try {
    await applyInbox(token, async () => {
      const { people, tasks } = load();
      await build();
      if (!existsSync("dist/index.html")) throw Error("Build output missing");
      writeContext(people, tasks);
    });
  } finally {
    unlinkSync(lock);
  }
}
await run();
