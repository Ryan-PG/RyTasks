import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { closed, type Person, type Task } from "../src/model";

export function writeContext(people: Person[], tasks: Task[]) {
  const list = (items: unknown[]) =>
    items.map((item) => "- " + JSON.stringify(item)).join("\n");
  const context = [
    "# RyTasks context",
    "## People",
    list(people),
    "## Open tasks (ID, title, owner, status, due, start, delivery, blocker, progress)",
    list(
      tasks
        .filter((t) => !closed(t))
        .map((t) => [
          t.id,
          t.title,
          t.ownerId,
          t.status,
          t.dueOn ?? "unknown",
          t.startedOn ?? "unknown",
          t.completedOn ?? "unknown",
          t.blocker ?? "",
          t.progress ?? "",
        ]),
    ),
    "## Closed tasks (ID, title)",
    list(tasks.filter(closed).map((t) => [t.id, t.title])),
    "",
    readFileSync(new URL("../prompts/meeting-contract.md", import.meta.url), "utf8").trim(),
  ];
  mkdirSync("generated", { recursive: true });
  writeFileSync("generated/notebook-context.md", context.join("\n") + "\n");
  console.log("generated/notebook-context.md");
}
