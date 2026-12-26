import Markdown from "react-markdown";
import data from "virtual:team";
import { replay, type Entry, type Fields } from "./model";
import { localization, type Language } from "./language";

const ordered = [...data.meetings].sort(
  (a, b) => Date.parse(b.heldAt) - Date.parse(a.heldAt),
);
const history = new Map(
  replay(data.meetings, data.people).flatMap((task) =>
    task.history.map(
      (entry) =>
        [entry.meeting.meetingId + "/" + entry.eventId, entry] as const,
    ),
  ),
);

export function Changes({
  entry,
  language,
}: {
  entry: Entry;
  language: Language;
}) {
  const { t, value } = localization(language);
  return (
    <>
      <p>
        <bdi>{value("ownerId", entry.after.ownerId)}</bdi> ·{" "}
        <bdi>{entry.evidence}</bdi> <bdi>{entry.recordingTime}</bdi>
      </p>
      {(Object.keys(entry.changes) as (keyof Fields)[]).map((key) => (
        <div key={key}>
          {t[key]} 
          {entry.type === "update" && (
            <>
              <bdi>{value(key, entry.before[key])}</bdi>{" "}
              {language === "fa" ? "←" : "→"}{" "}
            </>
          )}
          <bdi>{value(key, entry.after[key])}</bdi>
        </div>
      ))}
    </>
  );
}

export function Meetings({ language, id }: { language: Language; id: string }) {
  const { t, time, number, value, date } = localization(language);
  const selected = ordered.find((m) => m.meetingId === id) ?? ordered[0];
  if (!selected) return <p role="status">{t.noMeetings}</p>;
  const latest = new Map(
    selected.events.map((event) => [
      event.taskId,
      history.get(selected.meetingId + "/" + event.eventId)!.after,
    ]),
  );
  const work = [...latest].map(([id, task]) => ({ ...task, id }));
  const completed = work.filter((task) => task.status === "done");
  const next = work.filter(
    (task) => task.status !== "done" && task.status !== "cancelled",
  );
  const displayTime = (heldAt: string) =>
    heldAt.length === 10 ? date(heldAt, true) : time(heldAt);
  const noteOnly = selected.heldAt.length === 10;
  const notes = Object.hasOwn(data.notes, selected.meetingId)
    ? data.notes[selected.meetingId]
    : undefined;
  return (
    <div className="meetings">
      <aside aria-label={t.selectMeeting}>
        <h1>{t.meetings}</h1>
        {ordered.map((m) => (
          <a
            key={m.meetingId}
            href={"#meetings/" + m.meetingId}
            aria-current={m === selected ? "page" : undefined}
          >
            <strong dir="auto">{m.title}</strong>
            <small>{displayTime(m.heldAt)}</small>
            <bdi>{m.meetingId}</bdi>
          </a>
        ))}
      </aside>
      <article key={selected.meetingId}>
        <h2 dir="auto">{selected.title}</h2>
        <span>
          {displayTime(selected.heldAt)} · <bdi>{selected.meetingId}</bdi>
        </span>
        {!noteOnly && (
          <>
            <div className="attendees">
              <strong>{t.attendees}</strong>
              {selected.attendees?.length ? (
                selected.attendees.map((id) => (
                  <bdi key={id}>{value("ownerId", id)}</bdi>
                ))
              ) : (
                <span>{t.unknown}</span>
              )}
            </div>
            <div className="meetingSummary">
              {[completed, next].map((items, index) => (
                <section key={index}>
                  <h3>{index === 0 ? t.completed : t.nextSteps}</h3>
                  {items.length ? (
                    <ul>
                      {items.map((task) => (
                        <li key={task.id}>
                          <bdi>{task.title}</bdi> ·{" "}
                          <bdi>{value("ownerId", task.ownerId)}</bdi>
                          {index === 0 &&
                            task.completedOn &&
                            " · " + date(task.completedOn)}
                          {index === 1 &&
                            task.dueOn &&
                            " · " + t.due + " " + date(task.dueOn)}
                          {task.status === "blocked" && (
                            <>
                              {" "}
                              · {t.statuses.blocked} · <bdi>{task.blocker}</bdi>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span>{t.missing}</span>
                  )}
                </section>
              ))}
            </div>
            <section className="editing">
              <h3>{t.editing}</h3>
              {selected.editing?.length ? (
                <ul>
                  {selected.editing.map((item) => (
                    <li key={item}>
                      <bdi>{item}</bdi>
                    </li>
                  ))}
                </ul>
              ) : (
                <span>{t.missing}</span>
              )}
            </section>
          </>
        )}
        {notes && (
          <section dir="auto" className="notes" aria-label={t.notes}>
            <Markdown
              skipHtml
              components={{
                img: () => null,
                a: ({ children }) => <span>{children}</span>,
              }}
            >
              {notes}
            </Markdown>
          </section>
        )}
        {!noteOnly && (
          <>
            <h3>
              {t.changes} · {number(selected.events.length)}
            </h3>
            {!selected.events.length && <p>{t.noChanges}</p>}
            {selected.events.map((event) => {
              const entry = history.get(
                selected.meetingId + "/" + event.eventId,
              )!;
              return (
                <section key={event.eventId}>
                  <strong>
                    <bdi>{entry.after.title}</bdi> ·{" "}
                    {event.type === "create" ? t.created : t.updated}
                  </strong>
                  <small>
                    <bdi>{event.taskId}</bdi>
                  </small>
                  <Changes entry={entry} language={language} />
                </section>
              );
            })}
          </>
        )}
      </article>
    </div>
  );
}
