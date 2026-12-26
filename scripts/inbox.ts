import {
  constants,
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  unlinkSync,
} from "node:fs";
import { basename } from "node:path";
import { canonical, load, read } from "./data";
import { archiveNotes, digest, readNote } from "./notes";

type Transfer = {
  source: string;
  destination: string;
  hash: string;
  time: number;
  alreadyPresent: boolean;
};
const files = (dir: string) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.(json|md)$/i.test(entry.name))
    .map((entry) => dir + "/" + entry.name)
    .sort();
const hash = (file: string) => digest(readFileSync(file));
const stem = (file: string) => basename(file).replace(/\.(json|md)$/i, "");

export function planInbox(root = "data", inbox = "inbox") {
  const incoming = existsSync(inbox) ? files(inbox) : [];
  const json = incoming.filter((file) => /\.json$/i.test(file));
  const baseline = load(root);
  const result = load(root, json);
  const transfers: Transfer[] = [];
  const destinations = new Set<string>();
  const ids = new Map<string, string>();
  const byName = new Map<string, string>();
  const scheduled = new Map<string, string>();
  const { standalone } = archiveNotes(root, baseline.paths);
  for (const meeting of result.meetings) {
    const path =
      baseline.paths.get(meeting.meetingId) ??
      root +
        "/meetings/" +
        meeting.heldAt.slice(0, 10) +
        "_" +
        meeting.meetingId +
        ".json";
    ids.set(meeting.meetingId, path);
    byName.set(stem(path), meeting.meetingId);
    scheduled.set(meeting.meetingId, meeting.heldAt);
  }
  for (const note of standalone) {
    const path =
      root + "/meetings/" + note.heldAt + "_" + note.meetingId + ".json";
    if (ids.has(note.meetingId) && ids.get(note.meetingId) !== path)
      throw Error(path + ": Conflicting standalone note");
    ids.set(note.meetingId, path);
    byName.set(stem(path), note.meetingId);
    if (!scheduled.has(note.meetingId))
      scheduled.set(note.meetingId, note.heldAt);
  }
  function add(source: string, destination: string, time: string) {
    const key = destination.toLowerCase();
    if (destinations.has(key))
      throw Error(source + ": Duplicate destination " + destination);
    destinations.add(key);
    const alreadyPresent = existsSync(destination);
    const sourceHash = hash(source);
    if (alreadyPresent && sourceHash !== hash(destination))
      throw Error(source + ": Existing file differs: " + destination);
    transfers.push({
      source,
      destination,
      time: Date.parse(time),
      hash: sourceHash,
      alreadyPresent,
    });
  }
  for (const file of json) {
    const { meetingId, heldAt } = read(file);
    const destination = ids.get(meetingId)!;
    if (byName.has(stem(file)) && byName.get(stem(file)) !== meetingId)
      throw Error(file + ": Ambiguous meeting name");
    byName.set(stem(file), meetingId);
    add(file, destination, heldAt);
  }
  for (const file of incoming.filter((f) => /\.md$/i.test(f))) {
    const note = readNote(file);
    const byStem = byName.get(note.stem);
    if (note.id && byStem && note.id !== byStem)
      throw Error(file + ": Conflicting meeting IDs");
    const id = note.id ?? byStem;
    const matched = id && ids.get(id);
    if (matched) {
      const heldAt = scheduled.get(id!)!;
      if (note.date && note.date !== heldAt.slice(0, 10))
        throw Error(file + ": Conflicting meeting dates");
      add(file, matched.replace(/\.json$/, ".md"), heldAt);
    } else {
      if (!note.date)
        throw Error(
          file + ": Add a YYYY-MM-DD date or pair with a same-name JSON file",
        );
      const noteId = id ?? "note-" + digest(note.content).slice(0, 16);
      if (ids.has(noteId)) throw Error(file + ": Duplicate meeting ID");
      ids.set(noteId, root + "/meetings/" + note.date + "_" + noteId + ".json");
      scheduled.set(noteId, note.date);
      add(
        file,
        root + "/meetings/" + note.date + "_" + noteId + ".md",
        note.date,
      );
    }
  }
  transfers.sort(
    (a, b) => a.time - b.time || a.destination.localeCompare(b.destination),
  );
  const baselineFiles = [root + "/people.json", ...files(root + "/meetings")];
  const token = digest(
    canonical([transfers, baselineFiles.map((f) => [f, hash(f)])]),
  );
  return {
    transfers,
    token,
    review: result.review.slice(baseline.review.length),
    result,
  };
}

export async function applyInbox(
  token: string,
  verify: () => Promise<void>,
  root = "data",
  inbox = "inbox",
) {
  const plan = planInbox(root, inbox);
  if (token !== plan.token)
    throw Error("Files changed. Preview the inbox again.");
  const created: Transfer[] = [];
  try {
    for (const item of plan.transfers) {
      if (!item.alreadyPresent) {
        copyFileSync(item.source, item.destination, constants.COPYFILE_EXCL);
        created.push(item);
      }
      if (hash(item.destination) !== item.hash)
        throw Error(item.destination + ": Copy mismatch");
    }
    const validated = load(root);
    archiveNotes(root, validated.paths);
    await verify();
    for (const item of plan.transfers) {
      if (
        hash(item.destination) !== item.hash ||
        hash(item.source) !== item.hash
      )
        throw Error(item.source + ": File changed during import");
    }
  } catch (error) {
    for (const item of created.reverse()) {
      if (existsSync(item.destination) && hash(item.destination) === item.hash)
        unlinkSync(item.destination);
    }
    throw error;
  }
  for (const item of plan.transfers) {
    if (hash(item.destination) !== item.hash || hash(item.source) !== item.hash)
      throw Error(item.source + ": File changed before cleanup");
    unlinkSync(item.source);
    console.log("Imported", item.source, "→", item.destination);
  }
}
