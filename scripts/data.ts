import { readFileSync, readdirSync } from "node:fs";
import Ajv from "ajv";
import formats from "ajv-formats";
import schema from "../schemas/meeting.schema.json";
import { replay, type Meeting, type Person } from "../src/model";
type Raw = Meeting & { needsReview: { text: string; reason: string }[] };
const validate = formats(
  new Ajv({ allErrors: true, strictRequired: false }),
).compile<Raw>(schema);
export const read = (file: string) => {
  try {
    return JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    throw Error(file + " " + e);
  }
};
export const canonical = (x: unknown): string =>
  JSON.stringify(x, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
export function load(root = "data", extra: string | string[] = []) {
  const people: (Person & { aliases: string[] })[] = read(
    root + "/people.json",
  );
  if (
    !Array.isArray(people) ||
    people.some(
      (p, i) =>
        typeof p?.name !== "string" ||
        !p.name.trim() ||
        typeof p.id !== "string" ||
        !p.id.match(/^[a-zA-Z0-9_-]+$/) ||
        !Array.isArray(p.aliases) ||
        p.aliases.some((a) => typeof a !== "string" || !a.trim()) ||
        people.findIndex((q) => q.id === p.id) !== i,
    )
  )
    throw Error(root + "/people.json: Invalid name, ID or aliases");
  const files = readdirSync(root + "/meetings")
    .filter((f) => f.endsWith(".json"))
    .map((f) => root + "/meetings/" + f);
  const meetings: Meeting[] = [];
  const paths = new Map<string, string>();
  const contents = new Map<string, string>();
  const review: string[] = [];
  for (const file of [...files, ...[extra].flat()]) {
    const raw = read(file);
    if (!validate(raw))
      throw Error(
        file +
          " " +
          validate.errors
            ?.map(
              (e) =>
                e.instancePath +
                " " +
                e.message +
                " " +
                JSON.stringify(e.params),
            )
            .join(" | "),
      );
    const {
      meetingId,
      heldAt,
      title,
      events,
      needsReview,
      attendees,
      editing,
    } = raw;
    attendees?.forEach((id, index) => {
      if (!people.some((p) => p.id === id))
        throw Error(file + " attendees[" + index + "]: Unknown person " + id);
    });
    if (contents.has(meetingId)) {
      if (contents.get(meetingId) !== canonical(raw))
        throw Error(file + " meetingId: Conflict with " + paths.get(meetingId));
      continue;
    }
    contents.set(meetingId, canonical(raw));
    paths.set(meetingId, file);
    const seen = new Map<string, string>();
    const unique = events.filter((e, i) => {
      const old = seen.get(e.eventId);
      if (old && old !== canonical(e))
        throw Error(file + " events[" + i + "].eventId: conflict");
      seen.set(e.eventId, canonical(e));
      return !old;
    });
    meetings.push({
      meetingId,
      heldAt,
      title,
      events: unique,
      attendees,
      editing,
    });
    for (const item of needsReview)
      review.push(file + " " + item.text + " — " + item.reason);
  }
  try {
    return { people, meetings, tasks: replay(meetings, people), review, paths };
  } catch (e) {
    const msg = (e as Error).message;
    throw Error(paths.get(msg.split(" ")[0]) + " " + msg);
  }
}
