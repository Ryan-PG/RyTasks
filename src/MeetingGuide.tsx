import { useRef, useState } from "react";
import Markdown from "react-markdown";
import rulesFa from "../rules.fa.md?raw";
import rulesEn from "../rules.md?raw";
import promptFa from "../prompts/notebooklm-fa.md?raw";
import promptEn from "../prompts/notebooklm-en.md?raw";
import { messages, type Language } from "./language";

export function MeetingGuide({ language }: { language: Language }) {
  const t = messages[language];
  const fa = language === "fa";
  const [fields, setFields] = useState({
    ID: "",
    TITLE: "",
    TIME: "",
    RECORDING: "",
    ATTENDEES: "",
  });
  const [feedback, setFeedback] = useState("");
  const text = useRef<HTMLTextAreaElement>(null);
  const inputs = [
    ["ID", t.meetingId, "m-20261226-01"],
    ["TITLE", t.meetingTitle, fa ? "پیگیری تیم" : "Team follow-up"],
    ["TIME", t.heldAt, "2026-12-26T10:00:00+03:30"],
    ["RECORDING", t.recording, "meeting.mp3"],
    ["ATTENDEES", t.confirmed, "p01, p02"],
  ] as const;
  const prompt = (fa ? promptFa : promptEn)
    .trim()
    .replace(
      /\[(ID|TITLE|TIME|RECORDING|CONTEXT|ATTENDEES)\]/g,
      (token, key: keyof typeof fields | "CONTEXT") => {
        if (key === "CONTEXT") return "notebook-context.md";
        return fields[key].trim() || (key === "ATTENDEES" ? t.unknown : token);
      },
    );
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setFeedback(t.copied);
    } catch {
      text.current?.focus();
      text.current?.select();
      setFeedback(t.manual);
    }
  }
  return (
    <div className="guide">
      <Markdown skipHtml>{fa ? rulesFa : rulesEn}</Markdown>
      <div className="meetingInputs">
        {inputs.map(([key, label, placeholder]) => (
          <label key={key}>
            {label}
            <input
              dir={key === "TITLE" || key === "ATTENDEES" ? "auto" : "ltr"}
              value={fields[key]}
              placeholder={placeholder}
              onChange={(event) => {
                setFields({ ...fields, [key]: event.target.value });
                setFeedback("");
              }}
            />
          </label>
        ))}
      </div>
      <div className="promptHeader">
        <h2>{t.prompt}</h2>
        <button onClick={copy}>{t.copy}</button>
      </div>
      <div role="status">{feedback}</div>
      {inputs.slice(0, 4).some(([key]) => !fields[key].trim()) && (
        <p>
          {fa
            ? "قبل از ارسال، جای‌خالی‌های داخل کروشه را پر کنید."
            : "Complete the bracketed fields before sending."}
        </p>
      )}
      <textarea aria-label={t.prompt} ref={text} readOnly value={prompt} />
      <h2>{fa ? "ثبت خروجی" : "Import the result"}</h2>
      <p>
        {fa
          ? "برای ثبت چند جلسه، فایل‌های JSON و Markdown را در inbox/ بگذارید و از ایجنت بخواهید prompts/import-meeting.md را اجرا کند. پس از ثبت موفق، فایل‌های واردشده از اینباکس حذف می‌شوند."
          : "For batch import, place JSON and Markdown files in inbox/ and ask an agent to run prompts/import-meeting.md. Successfully imported files are removed from the inbox."}
      </p>
      <p>
        {fa
          ? "مقادیر داخل کروشه را قبل از ارسال پر کنید. خروجی را در مسیر زیر ذخیره کنید و پیش‌نمایش بگیرید. حاضرین، تسک‌ها، موارد تدوین و ابهام‌ها را با ضبط تطبیق دهید."
          : "Fill in any remaining bracketed values before sending. Save the result to the path below and preview it. Check attendance, tasks, editing notes and review items against the recording."}
      </p>
      <pre dir="ltr">
        inbox/meeting.json{"\n"}npm run preview:meeting -- inbox/meeting.json
      </pre>
      <p>
        {fa
          ? "فایل تأییدشده را با تاریخ و شناسهٔ واقعی در مسیر زیر بگذارید. فایل JSON برای تقویم و صفحهٔ جلسات کافی است. یادداشت Markdown هم‌نام اختیاری است و متن کامل آن در سایت نمایش داده می‌شود."
          : "Place the approved file at the path below using the actual date and ID. JSON is sufficient for the calendar and archive. A matching Markdown note is optional and its full text appears on the site."}
      </p>
      <pre dir="ltr">
        data/meetings/YYYY-MM-DD_meetingId.json{"\n"}npm run validate{"\n"}npm
        run build{"\n"}npm run context
      </pre>
    </div>
  );
}
