import { readFileSync, readdirSync } from "node:fs";
import { basename } from "node:path";
import { createHash } from "node:crypto";
import type { Meeting } from "../src/model";

export const digest = (content: string | Buffer) =>
  createHash("sha256").update(content).digest("hex");

export function readNote(file: string) {
  const content = new TextDecoder("utf-8", { fatal: true })
    .decode(readFileSync(file))
    .trim();
  if (!content) throw Error(file + ": Empty Markdown");
  const stem = basename(file).replace(/\.md$/i, "");
  const fromName = stem.match(/^(\d{4}-\d{2}-\d{2})(?:[_ -]|$)/)?.[1];
  const fromText = content.match(
    /^\s*(?:[-*]\s*)?(?:date|heldAt|تاریخ(?: جلسه)?|زمان جلسه)\s*[:：]\s*(\d{4}-\d{2}-\d{2})/im,
  )?.[1];
  const date = fromName ?? fromText;
  if (fromName && fromText && fromName !== fromText)
    throw Error(file + ": Conflicting dates");
  if (
    date &&
    (!Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date)
  )
    throw Error(file + ": Invalid date");
  const id =
    stem.match(/^\d{4}-\d{2}-\d{2}_([a-zA-Z0-9][a-zA-Z0-9_-]*)$/)?.[1] ??
    content.match(
      /^\s*(?:[-*]\s*)?(?:meetingId|meeting id|شناسه(?:ٔ)? جلسه)\s*[:：]\s*([a-zA-Z0-9][a-zA-Z0-9_-]*)\s*$/im,
    )?.[1];
  const title = content.match(/^#\s+(.+)$/m)?.[1] ?? stem;
  return { content, stem, date, id, title };
}

export function archiveNotes(root: string, paths: Map<string, string>) {
  const paired = new Map(
    [...paths].map(([id, path]) => [path.replace(/\.json$/, ".md"), id]),
  );
  const notes = new Map<string, string>();
  const standalone: Meeting[] = [];
  for (const file of readdirSync(root + "/meetings")
    .filter((f) => f.endsWith(".md"))
    .map((f) => root + "/meetings/" + f)) {
    const note = readNote(file);
    const id = paired.get(file);
    if (id) notes.set(id, note.content);
    else if (note.date && note.id) {
      if (paths.has(note.id) || notes.has(note.id))
        throw Error(file + ": Conflicting meeting ID");
      notes.set(note.id, note.content);
      standalone.push({
        meetingId: note.id,
        title: note.title,
        heldAt: note.date,
        events: [],
      });
    }
  }
  return { notes: Object.fromEntries(notes), standalone };
}
