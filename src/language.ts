import type { Fields, Status } from "./model";
import { zone } from "./model";
import data from "virtual:team";
export const messages = {
  fa: {
    unknown: "نامشخص",
    close: "بستن",
    deliveredBy: "تحویل‌دهنده",
    report: "آخرین گزارش",
    initial: "موعد اولیه",
    lateLatest: "تأخیر نسبت به موعد آخر",
    lateInitial: "تأخیر نسبت به موعد اولیه",
    history: "تاریخچهٔ گزارش‌ها",
    due: "موعد",
    plan: "برنامه",
    late: "با تأخیر",
    planned: "برنامهٔ کار",
    delivery: "تحویل",
    unknownDelivery: "تاریخ تحویل نامشخص",
    unscheduled: "بدون زمان‌بندی",
    pastDue: "موعد گذشته",
    futureDue: "موعد آینده",
    calendar: "تقویم",
    meetings: "جلسات",
    notes: "یادداشت جلسه",
    changes: "تغییرات تأییدشده",
    noChanges: "تغییری ثبت نشده است.",
    noMeetings: "هنوز جلسه‌ای ثبت نشده است.",
    selectMeeting: "انتخاب جلسه",
    created: "ایجاد",
    updated: "به‌روزرسانی",
    light: "حالت روشن",
    dark: "حالت تیره",
    team: "تقویم تیم",
    demo: "نمایشی",
    lastMeeting: "آخرین جلسه",
    none: "ثبت نشده",
    search: "جست‌وجو",
    person: "فرد",
    all: "همه",
    status: "وضعیت",
    deliveredWeek: "تحویل در هفته",
    future: "برنامه و موعدهای شناخته‌شده تا امروز",
    asOf: "وضعیت تا",
    summary: "تحویل در هفته · تأخیر کارهای باز",
    previous: "هفتهٔ قبل",
    next: "هفتهٔ بعد",
    current: "این هفته",
    latestWeek: "هفتهٔ آخرین جلسه",
    sample: "هفتهٔ نمونه",
    empty: "کاری برای این بازه و فیلترها پیدا نشد.",
    members: "اعضای تیم",
    today: "امروز",
    to: "تا",
    reported: "گزارش",
    delay: "تأخیر",
    title: "عنوان",
    ownerId: "مسئول",
    startedOn: "شروع",
    dueOn: "موعد",
    completedOn: "تحویل",
    blocker: "مانع",
    progress: "پیشرفت",
    weekdays: [
      "شنبه",
      "یکشنبه",
      "دوشنبه",
      "سه‌شنبه",
      "چهارشنبه",
      "پنجشنبه",
      "جمعه",
    ],
    statuses: {
      todo: "در انتظار",
      in_progress: "در جریان",
      blocked: "متوقف",
      done: "تحویل‌شده",
      cancelled: "لغوشده",
    },
  },
  en: {
    unknown: "Unknown",
    close: "Close",
    deliveredBy: "Delivered by",
    report: "Last report",
    initial: "Original deadline",
    lateLatest: "Delay vs. latest deadline",
    lateInitial: "Delay vs. original deadline",
    history: "Report history",
    due: "Due",
    plan: "Plan",
    late: "Overdue",
    planned: "Scheduled",
    delivery: "Delivered",
    unknownDelivery: "Delivery date unknown",
    unscheduled: "Unscheduled",
    pastDue: "Past deadline",
    futureDue: "Upcoming deadline",
    calendar: "Calendar",
    meetings: "Meetings",
    notes: "Meeting notes",
    changes: "Confirmed changes",
    noChanges: "No changes recorded.",
    noMeetings: "No meetings recorded yet.",
    selectMeeting: "Select meeting",
    created: "Created",
    updated: "Updated",
    light: "Light mode",
    dark: "Dark mode",
    team: "Team calendar",
    demo: "Demo",
    lastMeeting: "Last meeting",
    none: "None recorded",
    search: "Search",
    person: "Person",
    all: "All",
    status: "Status",
    deliveredWeek: "Delivered this week",
    future: "Plans and deadlines known today",
    asOf: "Status as of",
    summary: "Weekly deliveries · Overdue open tasks",
    previous: "Previous week",
    next: "Next week",
    current: "This week",
    latestWeek: "Last meeting week",
    sample: "Sample week",
    empty: "No tasks match this week and filters.",
    members: "Team members",
    today: "Today",
    to: "to",
    reported: "Reported",
    delay: "late",
    title: "Title",
    ownerId: "Owner",
    startedOn: "Start",
    dueOn: "Deadline",
    completedOn: "Delivery",
    blocker: "Blocker",
    progress: "Progress",
    weekdays: [
      "Saturday",
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
    ],
    statuses: {
      todo: "To do",
      in_progress: "In progress",
      blocked: "Blocked",
      done: "Delivered",
      cancelled: "Cancelled",
    },
  },
};
export type Language = keyof typeof messages;
export function localization(language: Language) {
  const t = messages[language];
  const locale = language === "fa" ? "fa-IR" : "en-US";
  const number = (n: number) => n.toLocaleString(locale);
  const date = (d?: string | null, full = false) =>
    d
      ? new Date(d + "T12:00Z").toLocaleDateString(locale, {
          timeZone: "UTC",
          day: "numeric",
          month: "long",
          year: full ? "numeric" : undefined,
        })
      : t.unknown;
  const days = (n: number | null) =>
    n === null
      ? t.unknown
      : number(n) + (language === "fa" ? " روز" : n === 1 ? " day" : " days");
  const time = (d: string) =>
    new Date(d).toLocaleString(locale, {
      timeZone: zone,
      dateStyle: "medium",
      timeStyle: "short",
    });
  function value(key: keyof Fields, v: unknown) {
    if (v == null) return t.unknown;
    if (key === "status") return t.statuses[v as Status];
    if (key === "ownerId") return data.people.find((p) => p.id === v)?.name;
    if (key === "progress")
      return number(Number(v)) + (language === "fa" ? "٪" : "%");
    return key.endsWith("On") ? date(String(v), true) : String(v);
  }
  return { t, number, date, days, locale, time, value };
}
