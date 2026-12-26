import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/vazirmatn";
import "./style.css";
import logo from "../docs/assets/logo.png";
import {
  CalendarDays,
  BookOpen,
  Moon,
  Sun,
  Flag,
  Clock,
  Pause,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
} from "lucide-react";
import { Meetings, Changes } from "./Meetings";
import { MeetingGuide } from "./MeetingGuide";
import { localization, type Language } from "./language";
import data from "virtual:team";
import {
  day,
  shift,
  saturday,
  delay,
  closed,
  replay,
  type Task,
  type Fields,
  type Status,
} from "./model";

const { people, meetings, demo } = data;
const name = (id: string) => people.find((p) => p.id === id)?.name;
function Panel({
  children,
  onClose,
  title,
  closeLabel,
  wide = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
  closeLabel: string;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      aria-label={title}
      className={wide ? "rules" : ""}
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      <article>
        <button className="close" onClick={() => ref.current?.close()}>
          {closeLabel} ×
        </button>
        {children}
      </article>
    </dialog>
  );
}
function Details({
  language,
  task,
  asOf,
  onClose,
}: {
  language: Language;
  task: Task;
  asOf: string;
  onClose: () => void;
}) {
  const { t, time, value, date, days } = localization(language);
  const labels: (keyof Fields)[] = [
    "title",
    "ownerId",
    "status",
    "startedOn",
    "dueOn",
    "completedOn",
    "blocker",
    "progress",
  ];
  return (
    <Panel closeLabel={t.close} title={task.title} onClose={onClose}>
      <h2 dir="auto">{task.title}</h2>
      <bdi>{task.id}</bdi>
      <dl>
        {labels.map((k) => (
          <React.Fragment key={k}>
            <dt>{t[k]}</dt>
            <dd>
              <bdi>{value(k, task[k])}</bdi>
            </dd>
          </React.Fragment>
        ))}
        {task.deliveredBy && (
          <>
            <dt>{t.deliveredBy}</dt>
            <dd>{name(task.deliveredBy)}</dd>
          </>
        )}
        <dt>{t.report}</dt>
        <dd>{time(task.history.at(-1)!.meeting.heldAt)}</dd>
        <dt>{t.initial}</dt>
        <dd>{date(task.initial, true)}</dd>
        <dt>{t.lateLatest}</dt>
        <dd>{days(delay(task, asOf))}</dd>
        <dt>{t.lateInitial}</dt>
        <dd>{days(delay(task, asOf, task.initial ?? null))}</dd>
      </dl>
      <h3>{t.history}</h3>
      {task.history.map((entry) => (
        <section key={entry.meeting.meetingId + "/" + entry.eventId}>
          <strong>
            <bdi>{entry.meeting.title}</bdi> · {time(entry.meeting.heldAt)}
          </strong>{" "}
          <bdi>{entry.meeting.meetingId}</bdi>
          <Changes entry={entry} language={language} />
        </section>
      ))}
    </Panel>
  );
}
function App() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem("rytasks-language") === "en" ? "en" : "fa",
  );
  const [showRules, setShowRules] = useState(false);
  const { t, number, date, days, time } = localization(language);
  const [route, setRoute] = useState(location.hash);
  const inMeetings = route === "#meetings" || route.startsWith("#meetings/");
  useEffect(() => {
    const update = () => setRoute(location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
    document.title = (inMeetings ? t.meetings : t.team) + " | RyTasks";
    localStorage.setItem("rytasks-language", language);
  }, [language, t, inMeetings]);
  const [today, setToday] = useState(() => day());
  const [week, setWeek] = useState(() => saturday(today));
  const [person, setPerson] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState("");
  const [dark, setDark] = useState(
    () => localStorage.getItem("rytasks-theme") === "dark",
  );
  useEffect(() => {
    localStorage.setItem("rytasks-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    const tick = () => {
      const current = day();
      if (current !== today) {
        setWeek((w) => (w === saturday(today) ? saturday(current) : w));
        setToday(current);
      }
    };
    const timer = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [today]);
  const end = shift(week, 6),
    future = week > today,
    asOf = end < today ? end : today;
  const dates = Array.from({ length: 7 }, (_, i) => shift(week, i));
  const latest = meetings
    .filter((m) => m.heldAt.length > 10 && day(m.heldAt) <= asOf)
    .sort((a, b) => Date.parse(b.heldAt) - Date.parse(a.heldAt))[0];
  const inWeek = (d?: string | null) => !!d && d >= week && d <= end;
  const delivered = (t: Task) => t.status === "done" && inWeek(t.completedOn);
  const late = (t: Task) => !closed(t) && (delay(t, asOf) ?? 0) > 0;
  const owner = (t: Task) => t.deliveredBy ?? t.ownerId;
  const tasks = replay(meetings, people, asOf).filter(
    (t) =>
      (!person || owner(t) === person) &&
      t.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (future
        ? !closed(t) &&
          !!t.dueOn &&
          t.dueOn >= week &&
          (t.startedOn ?? t.dueOn) <= end
        : !closed(t) ||
          delivered(t) ||
          (!t.completedOn && inWeek(day(t.history.at(-1)!.meeting.heldAt)))),
  );
  const matches = (t: Task, key: string) =>
    key === "late"
      ? late(t)
      : key === "delivered"
        ? delivered(t)
        : !key || t.status === key;
  const visible = tasks.filter((t) => matches(t, filter));
  const active = visible.find((t) => t.id === selected);
  const go = (d: string) => {
    setWeek(d);
    setFilter("");
    setSelected("");
  };
  function card(task: Task, marker: string, from?: string, to = from) {
    const report = time(task.history.at(-1)!.meeting.heldAt);
    return (
      <button
        key={task.id + marker}
        title={task.title + " · " + marker + " · " + t.reported + " " + report}
        className={
          "task " + (future ? "plan" : late(task) ? "late" : task.status)
        }
        style={
          from
            ? {
                gridColumn:
                  dates.indexOf(from) + 2 + " / " + (dates.indexOf(to!) + 3),
              }
            : { gridColumn: "2 / -1" }
        }
        onClick={() => setSelected(task.id)}
      >
        <span className="taskTitle">
          {future || task.status === "todo" ? (
            <Flag />
          ) : late(task) ? (
            <AlertCircle />
          ) : task.status === "blocked" ? (
            <Pause />
          ) : task.status === "done" ? (
            <CheckCircle2 />
          ) : (
            <Clock />
          )}
          <bdi>{task.title}</bdi>
          {to && to === task.dueOn && task.status !== "todo" && (
            <Flag aria-label={t.due} />
          )}
        </span>
        <small>
          {marker} · {future ? t.plan : t.statuses[task.status]}
          {!future && late(task)
            ? " · " + days(delay(task, asOf)) + " " + t.delay
            : ""}
        </small>
        <small className="report">
          {t.reported} {report}
        </small>
      </button>
    );
  }
  function blocks(task: Task) {
    const due = task.dueOn,
      start = task.startedOn;
    const items = [];
    if (start && due && start <= end && due >= week)
      items.push(
        card(
          task,
          (start < week ? (language === "fa" ? "→ " : "← ") : "") +
            (delivered(task) && due === task.completedOn
              ? "✓ " + t.delivery + " "
              : t.planned + " ") +
            date(start) +
            " " +
            t.to +
            " " +
            date(due) +
            (due > end ? (language === "fa" ? " ←" : " →") : ""),
          start < week ? week : start,
          due > end ? end : due,
        ),
      );
    if (inWeek(due) && !start)
      items.push(card(task, "◆ " + t.due + " " + date(due), due!));
    if (delivered(task) && (!start || !due || task.completedOn !== due))
      items.push(
        card(
          task,
          "✓ " + t.delivery + " " + date(task.completedOn),
          task.completedOn!,
        ),
      );
    if (!items.length)
      items.push(
        card(
          task,
          task.status === "done" && !task.completedOn
            ? t.unknownDelivery
            : !due
              ? t.unscheduled
              : due < week
                ? t.pastDue + " · " + date(due)
                : t.futureDue + " · " + date(due),
        ),
      );
    return items;
  }
  return (
    <main className={dark ? "dark" : ""}>
      <header>
        <strong className="brand">
          <img src={logo} alt="" width="44" height="44" />
          RyTasks
        </strong>
        <a href="#calendar" aria-current={!inMeetings ? "page" : undefined}>
          <CalendarDays />
          {t.calendar}
        </a>
        <a href="#meetings" aria-current={inMeetings ? "page" : undefined}>
          {t.meetings}
        </a>
        <button className="rulesButton" onClick={() => setShowRules(true)}>
          <BookOpen />
          {t.rules}
        </button>
        <button
          className="language"
          lang={language === "fa" ? "en" : "fa"}
          onClick={() => setLanguage(language === "fa" ? "en" : "fa")}
        >
          {language === "fa" ? "English" : "فارسی"}
        </button>
        <button
          aria-label={dark ? t.light : t.dark}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
      </header>

      {inMeetings ? (
        <Meetings language={language} id={route.slice(10)} />
      ) : (
        <>
          <div className="filters">
            <div className="headingText">
              <h1>
                {t.team} {demo && "· " + t.demo}
              </h1>
              <span>
                {t.lastMeeting} {latest ? time(latest.heldAt) : t.none}
              </span>
            </div>
            <label>
              {t.search}{" "}
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label>
              {t.person}{" "}
              <select
                value={person}
                onChange={(e) => setPerson(e.target.value)}
              >
                <option value="">{t.all}</option>
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t.status}{" "}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">{t.all}</option>
                <option value="delivered">{t.deliveredWeek}</option>
                {Object.entries(t.statuses).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
                <option value="late">{t.late}</option>
              </select>
            </label>
          </div>
          <p className="caption">
            {future
              ? t.future
              : t.asOf + " " + date(asOf, true) + " · " + t.summary}{" "}
            {person && " · " + name(person)}
          </p>
          {!future && (
            <div className="stats">
              {["in_progress", "delivered", "late", "blocked"].map((k) => (
                <button
                  key={k}
                  aria-pressed={filter === k}
                  onClick={() => setFilter(filter === k ? "" : k)}
                >
                  {k === "delivered" ? (
                    <CheckCircle2 />
                  ) : k === "late" ? (
                    <AlertCircle />
                  ) : k === "blocked" ? (
                    <Pause />
                  ) : (
                    <Clock />
                  )}
                  <strong>
                    {number(tasks.filter((t) => matches(t, k)).length)}
                  </strong>{" "}
                  {k === "late"
                    ? t.late
                    : k === "delivered"
                      ? t.statuses.done
                      : t.statuses[k as Status]}
                </button>
              ))}
            </div>
          )}
          <div className="calendar">
            <nav>
              <CalendarDays />
              <button
                aria-label={t.previous}
                onClick={() => go(shift(week, -7))}
              >
                {language === "fa" ? <ChevronRight /> : <ChevronLeft />}
              </button>
              <strong>
                {date(week)} {t.to} {date(end, true)}
              </strong>
              <button aria-label={t.next} onClick={() => go(shift(week, 7))}>
                {language === "fa" ? <ChevronLeft /> : <ChevronRight />}
              </button>
              <button onClick={() => go(saturday(today))}>{t.current}</button>
              {latest && !inWeek(day(latest.heldAt)) && (
                <button onClick={() => go(saturday(day(latest.heldAt)))}>
                  {t.latestWeek}
                </button>
              )}
              {demo && (
                <button onClick={() => go("2026-12-26")}>{t.sample}</button>
              )}
            </nav>
            {!visible.length && <p role="status">{t.empty}</p>}
            <div className="row heading">
              <b>{t.members}</b>
              {dates.map((d, i) => (
                <b key={d} className={d === today ? "today" : ""}>
                  {t.weekdays[i]}
                  <small>
                    {date(d)} {today === d && "· " + t.today}
                  </small>
                </b>
              ))}
            </div>
            {people
              .filter((p) => !person || p.id === person)
              .map((p) => (
                <div key={p.id} className="row">
                  <button
                    className="person"
                    onClick={() => setPerson(person === p.id ? "" : p.id)}
                  >
                    <span className="avatar">{p.name[0]}</span>
                    <span>
                      {p.name}
                      <small dir="auto">
                        {language === "en" && demo
                          ? [
                              "Developer",
                              "Product designer",
                              "Backend",
                              "Frontend",
                              "QA",
                            ][people.indexOf(p)]
                          : p.role}
                      </small>
                    </span>
                  </button>
                  {dates.map((d, i) => (
                    <i
                      key={d}
                      className={d === today ? "today" : ""}
                      style={{ gridColumn: i + 2 + " / " + (i + 3) }}
                    />
                  ))}
                  {visible
                    .filter(
                      (t) => owner(t) === p.id && (t.dueOn || delivered(t)),
                    )
                    .flatMap(blocks)}
                </div>
              ))}
            {visible.some((t) => !t.dueOn && !delivered(t)) && (
              <section className="unscheduled">
                <h3>{t.unscheduled}</h3>
                {visible
                  .filter((t) => !t.dueOn && !delivered(t))
                  .map((t) => (
                    <div key={t.id}>
                      {name(owner(t))} {blocks(t)}
                    </div>
                  ))}
              </section>
            )}
          </div>
        </>
      )}
      {showRules && (
        <Panel
          closeLabel={t.close}
          title={t.rules}
          wide
          onClose={() => setShowRules(false)}
        >
          <MeetingGuide language={language} />
        </Panel>
      )}
      {!inMeetings && active && (
        <Details
          language={language}
          key={active.id}
          task={active}
          asOf={asOf}
          onClose={() => setSelected("")}
        />
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
