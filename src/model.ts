export const zone = "Asia/Tehran";
export type Status = "todo" | "in_progress" | "blocked" | "done" | "cancelled";
export type Fields = {
  title: string;
  ownerId: string;
  status: Status;
  startedOn?: string | null;
  dueOn?: string | null;
  completedOn?: string | null;
  blocker?: string | null;
  progress?: number | null;
};
export type Event = {
  eventId: string;
  type: "create" | "update";
  taskId: string;
  changes: Partial<Fields>;
  evidence: string;
  recordingTime?: string;
};
export type Meeting = {
  meetingId: string;
  title: string;
  heldAt: string;
  events: Event[];
  attendees?: string[];
  editing?: string[];
};
export type Person = { id: string; name: string; role?: string };
export type Entry = Event & {
  meeting: Omit<Meeting, "events">;
  before: Partial<Fields>;
  after: Fields;
};
export type Task = Fields & {
  id: string;
  history: Entry[];
  initial?: string;
  deliveredBy?: string;
};
const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: zone,
  dateStyle: "short",
});
export const day = (time: number | string = Date.now()) =>
  clock.format(new Date(time));
export const shift = (date: string, n: number) =>
  new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
export const saturday = (date: string) =>
  shift(date, -((new Date(date).getUTCDay() + 1) % 7));
export const closed = (t: Task) =>
  t.status === "done" || t.status === "cancelled";
export function delay(t: Task, today: string, due = t.dueOn) {
  const end = t.status === "done" ? t.completedOn : today;
  if (!due || !end || t.status === "cancelled") return null;
  return Math.max(0, (Date.parse(end) - Date.parse(due)) / 86400000);
}
export function replay(
  meetings: Meeting[],
  people: Person[],
  until = "9999-12-31",
) {
  const tasks = new Map<string, Task>();
  const simultaneous = new Map<string, string>();
  const ordered = [...meetings].sort(
    (a, b) =>
      Date.parse(a.heldAt) - Date.parse(b.heldAt) ||
      (a.meetingId < b.meetingId ? -1 : a.meetingId > b.meetingId ? 1 : 0),
  );
  for (const { events, ...meeting } of ordered) {
    if (day(meeting.heldAt) > until) continue;
    events.forEach((event, index) => {
      const { taskId, changes, type } = event;
      const fail = (field: string, msg: string): never => {
        throw Error(
          meeting.meetingId + " events[" + index + "]." + field + " " + msg,
        );
      };
      const previous = tasks.get(taskId);
      if (type === "create") {
        if (
          previous ||
          !taskId.startsWith(meeting.meetingId + "-t") ||
          !/^\d+$/.test(taskId.slice(meeting.meetingId.length + 2))
        )
          fail("taskId", "Invalid or duplicate task ID");
      } else if (!previous) fail("taskId", "Unknown task");
      const before: Partial<Fields> = {};
      const after: Fields = { ...previous, ...changes } as Fields;
      const fields: Fields = {
        title: after.title,
        status: after.status,
        ownerId: after.ownerId,
      };
      for (const key of [
        "startedOn",
        "dueOn",
        "completedOn",
        "blocker",
        "progress",
      ] as const) {
        if (after[key] != null) Object.assign(fields, { [key]: after[key] });
      }
      for (const [key, value] of Object.entries(changes)) {
        const field = key as keyof Fields;
        const stamp = JSON.stringify([Date.parse(meeting.heldAt), taskId, key]);
        const source = simultaneous.get(stamp);
        if (source && source !== meeting.meetingId)
          fail("changes." + key, "Simultaneous conflict with " + source);
        simultaneous.set(stamp, meeting.meetingId);
        if (previous) {
          const old = previous[field] ?? null;
          if (old === value) fail("changes." + key, "Unchanged value");
          Object.assign(before, { [key]: old });
        } else if (value === null) fail("changes." + key, "Omit empty fields");
      }
      if (!people.some((p) => p.id === fields.ownerId))
        fail("changes.ownerId", "Unknown person");
      if (fields.status === "blocked" && !fields.blocker)
        fail("changes.blocker", "Missing blocker reason");
      if (
        fields.completedOn &&
        (fields.status !== "done" ||
          fields.completedOn > day(meeting.heldAt) ||
          fields.completedOn < (fields.startedOn ?? ""))
      )
        fail("changes.completedOn", "Invalid delivery date");
      if (fields.startedOn && fields.dueOn && fields.startedOn > fields.dueOn)
        fail("changes.startedOn", "Start after deadline");
      const deliveredBy =
        fields.status === "done"
          ? (previous?.deliveredBy ?? fields.ownerId)
          : undefined;
      tasks.set(taskId, {
        ...fields,
        id: taskId,
        deliveredBy,
        initial: previous?.initial ?? fields.dueOn ?? undefined,
        history: [
          ...(previous?.history ?? []),
          { ...event, meeting, before, after: fields },
        ],
      });
    });
  }
  return [...tasks.values()];
}
