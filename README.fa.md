<p align="center">
  <img src="docs/assets/banner.png" alt="RyTasks" width="100%">
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087ea4?logo=react&amp;logoColor=white">
  <img alt="TypeScript 5.9" src="https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&amp;logoColor=white">
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646cff?logo=vite&amp;logoColor=white">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-387c31?logo=node.js&amp;logoColor=white">
  <img alt="Persian RTL" src="https://img.shields.io/badge/Persian-RTL-164bd7">
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>فارسی</strong>
</p>

<div dir="rtl">

# RyTasks

RyTasks گزارش‌های تأییدشدهٔ جلسات را به تقویم هفتگی تیم تبدیل می‌کند. در یک نگاه می‌بینید هر نفر چه کاری بر عهده دارد، این هفته چه چیزی تحویل داده و هر کار نسبت به موعد اولیه و آخرین موعد چقدر تأخیر داشته است.

[اجرای سریع](#start) · [ثبت جلسه](#meeting) · [آزمون](#verification) · [انتشار](#deployment)

### فارسی · راست‌به‌چپ

![صفحهٔ اصلی فارسی با تقویم هفتگی، فیلترها و آمار تسک‌ها](docs/assets/calendar-fa.png)

### انگلیسی · چپ‌به‌راست

![نمای انگلیسی همان هفته و تسک‌ها با چیدمان چپ‌به‌راست](docs/assets/calendar-en.png)

<a id="start"></a>

## اجرای سریع

با Node.js نسخهٔ 22.22.0 و npm نسخهٔ 10.9.4، در ریشهٔ پروژه این فرمان‌ها را اجرا کنید.

</div>

```sh
npm ci
npm run demo -- --open
```

<div dir="rtl">

«هفتهٔ نمونه» را انتخاب کنید تا هفتهٔ شروع‌شده در ۲۶ دسامبر ۲۰۲۶ را ببینید. نسخهٔ نمایشی پنج عضو ساختگی و ۱۷ تسک را از پوشهٔ `demo/` می‌خواند. برای دیدن دو جلسهٔ نمونه در `data/`، دستور `npm run dev` را اجرا کنید و «هفتهٔ آخرین جلسه» را بزنید.

## خواندن تقویم

- **هفته** از شنبه در سمت راست شروع می‌شود. هفته‌های گذشته بر اساس گزارش‌های تا پایان جمعه و هفتهٔ جاری تا امروز بازسازی می‌شوند. برای هفتهٔ آینده برنامه‌های ثبت‌شده نمایش داده می‌شوند. منطقهٔ زمانی پیش‌فرض تهران است و در [model.ts](src/model.ts) تنظیم می‌شود.
- **نوار کار** بازهٔ برنامه‌ریزی‌شده را نشان می‌دهد. پرچم نشانهٔ موعد و تیک نشانهٔ تحویل است. در موبایل، کارها به تفکیک فرد فهرست می‌شوند.
- **فیلترها** با انتخاب نام شخص یا عدد هر شاخص فعال می‌شوند. آمار تحویل فقط کارهایی را می‌شمارد که تاریخ تحویلشان در همان هفته مشخص است. شمار تأخیرها مربوط به کارهای باز است.
- **تاریخچه** با انتخاب تسک باز می‌شود. شاهد جلسه، تغییر مسئول و تأخیر نسبت به دو موعد را می‌بینید. تاریخ‌های نامعلوم با برچسب «نامشخص» نمایش داده می‌شوند.

## آرشیو جلسات

از نوار بالا «جلسات» را باز کنید و جلسهٔ موردنظر را انتخاب کنید. صفحه حاضرین، کارهای انجام‌شده، کارهای بعدی، موارد تدوین و تغییرات تأییدشده را نشان می‌دهد. در JSON، فیلد اختیاری attendees شامل شناسه‌های یکتای افراد و editing شامل دستورهای تدوین است. فهرست کارها از آخرین رویداد هر تسک در همان جلسه ساخته می‌شود. نشانی `#meetings/<meetingId>` همان جلسه را مستقیم باز می‌کند.

برای نمایش یادداشت، یک فایل Markdown با کدگذاری UTF-8 کنار JSON و با همان نام پایه قرار دهید. [نمونهٔ یادداشت](data/meetings/2026-12-23_m-20261223-01.md) را ببینید. یادداشت مستقل با نام `YYYY-MM-DD_meetingId.md` هم در آرشیو نمایش داده می‌شود. برای دمو از `demo/meetings/` استفاده کنید. عنوان‌ها، فهرست‌ها، تأکید و کد رندر می‌شوند. اجرای MDX و HTML خام، تصاویر بیرونی و لینک‌های قابل کلیک غیرفعال هستند. یادداشت روی وضعیت تسک‌ها اثری ندارد.

**متن کامل هر یادداشت منتشرشده در خروجی سایت قرار می‌گیرد.** فقط خلاصهٔ تأییدشده را اضافه کنید. متن ضبط، پیش‌نویس خصوصی و موارد مبهم را خارج از این فایل‌ها نگه دارید.

<a id="meeting"></a>

## ثبت جلسه

برای ثبت دسته‌ای، فایل‌های تأییدشدهٔ JSON و Markdown را در `inbox/` بگذارید و از ایجنت بخواهید [prompts/import-meeting.md](prompts/import-meeting.md) را بخواند و اجرا کند. برای اجرای دستی، ابتدا `npm run preview:inbox` و سپس همان فرمان `npm run import:meetings -- <token>` را که پیش‌نمایش چاپ می‌کند اجرا کنید. فایل‌ها به ترتیب تاریخ ثبت می‌شوند و فقط پس از بررسی نسخهٔ مقصد، بیلد و تولید زمینه از اینباکس حذف می‌شوند. برای یک جلسه نام پایهٔ دو فایل را یکسان بگذارید. برای Markdown مستقل، تاریخ را در نام فایل یا سطری مثل `Date: 2026-12-26` درج کنید. فایل‌های دیگر باقی می‌مانند.

برای ثبت دستی یک جلسه از مراحل زیر استفاده کنید.

۱. با «قوانین ساخت جلسه» [راهنما](rules.fa.md) را در سایت بخوانید و پرامپت را کپی کنید. زبان رابط را از نوار بالایی تغییر دهید. ضبط، متن کامل و یادداشت‌ها را خصوصی نگه دارید. برای کار واقعی، داده‌های نمونه را جایگزین کنید و شناسه‌ها و نام‌های جایگزین افراد را در `data/people.json` نگه دارید.

۲. دستور `npm run context` را اجرا کنید. در NotebookLM، ضبط جلسه و نسخهٔ تازهٔ `generated/notebook-context.md` را به‌عنوان منبع انتخاب کنید. نسخهٔ قبلی زمینه را از انتخاب خارج کنید. [قواعد استخراج و نمونهٔ JSON](prompts/meeting-contract.md) داخل فایل زمینه‌اند. فقط پیام کوتاه را در چت بفرستید. شناسه، عنوان، زمان با آفست، نام فایل ضبط و در صورت اطلاع، حاضرین تأییدشده را وارد کنید. «کپی پرامپت» را بزنید و متن را در NotebookLM بفرستید. [پرامپت فارسی](prompts/notebooklm-fa.md) خروجی JSON می‌خواهد.

۳. خروجی JSON را در `inbox/meeting.json` ذخیره کنید و پیش‌نمایش را با ضبط تطبیق دهید. ابهام‌های حل‌نشده را در `needsReview` نگه دارید.

</div>

```sh
npm run preview:meeting -- inbox/meeting.json
```

<div dir="rtl">

۴. فایل تأییدشده را با تاریخ و شناسهٔ واقعی در `data/meetings/YYYY-MM-DD_meetingId.json` کپی کنید. [قرارداد داده](schemas/meeting.schema.json) را اعتبارسنجی کنید، خروجی سایت را بسازید و زمینهٔ جلسهٔ بعد را تولید کنید.

</div>

```sh
npm run validate
npm run build
npm run context
npm run preview
```

<div dir="rtl">

بیلد کل تاریخچه را بررسی می‌کند. مسیر ورود جلسه با فایل JSON دوم در نسخه‌ای جداگانه آزمایش شده است. این آزمایش بدون اتصال زنده به NotebookLM انجام شد.

<a id="verification"></a>

## آزمون

با `npm run typecheck` و `npm test` تایپ‌ها و داده‌های آزمایشی مستقل را بررسی کنید. برای آزمون Edge، ابتدا `npm run build:demo` و سپس `npm run preview` را اجرا کنید. در ترمینالی دیگر دستور `node tests/browser.mjs http://localhost:4173` را بزنید. تصاویر در `generated/` ذخیره می‌شوند. در پایان، نسخهٔ مورد نظر را دوباره بیلد کنید.

<a id="deployment"></a>

## انتشار در Cloudflare Pages

برای میزبانی RyTasks از اتصال GitHub یا GitLab به Cloudflare Pages استفاده کنید. ابتدا نسخهٔ نمایشی را منتشر کنید. برای استفادهٔ خصوصی، پیش از افزودن اطلاعات واقعی تیم، دسترسی‌ها را طبق مرحلهٔ سوم بررسی کنید.

### ۱. آماده‌سازی مخزن

پروژه را همراه `package.json`، `package-lock.json`، کد، هر دو فایل قوانین و پوشه‌های نمونه به شاخهٔ `main` بفرستید. برای داده‌های تیم از مخزن خصوصی استفاده کنید. Cloudflare سایت را از روی کد می‌سازد و نیازی به ثبت `dist/` در Git نیست.

برای آزمایش اولین بیلد، در ریشهٔ پروژه این دستورها را اجرا کنید.

</div>

```sh
npm ci
npm run build:demo
npm run preview
```

<div dir="rtl">

آدرس چاپ‌شده در ترمینال را باز کنید و «هفتهٔ نمونه» یا **Sample week** را انتخاب کنید. دمو از پوشهٔ `demo/` پنج نفر و ۱۷ تسک را نمایش می‌دهد.

### ۲. ساخت پروژه

۱. در [داشبورد Cloudflare](https://dash.cloudflare.com/) وارد **Workers & Pages** شوید. اگر گزینهٔ **Create application** نمایش داده شد، آن را انتخاب کنید.

۲. پایین صفحه روی **Get started** یا **Continue to Pages** بزنید و **Import an existing Git repository** را انتخاب کنید.

۳. GitHub یا GitLab را انتخاب کنید و دسترسی به مخزن را بدهید. مخزن RyTasks را انتخاب کنید و **Begin setup** را بزنید.

۴. در بخش **Set up builds and deployments** مقادیر زیر را وارد کنید.

| گزینه | مقدار |
| --- | --- |
| Project name | `rytasks` یا نام آزاد دیگر |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build:demo` |
| Build output directory | `dist` |
| Root directory (advanced) | خالی بگذارید تا ریشهٔ مخزن انتخاب شود |
| Environment variables | نام `NODE_VERSION` و مقدار `22.22.0` |

۵. **Save and Deploy** را بزنید. Cloudflare وابستگی‌ها را نصب و سایت را بیلد می‌کند. پس از اتمام، **Continue to project** را بزنید و آدرس اصلی را باز کنید. آدرس معمولاً به شکل `https://<project>.pages.dev` است. هفتهٔ نمونه و تغییر زبان را آزمایش کنید.

[راه‌اندازی Pages](https://developers.cloudflare.com/pages/get-started/git-integration/) · [تنظیمات بیلد](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [نسخهٔ Node](https://developers.cloudflare.com/pages/configuration/build-image/)

### ۳. تنظیم دسترسی

برای دموی عمومی، دستور `npm run build:demo` را نگه دارید و در کل مخزن فقط دادهٔ ساختگی قرار دهید. برای تقویم خصوصی، دسترسی به تمام مسیرها از جمله فایل‌های JavaScript را محدود کنید. این فایل‌ها نام اعضا، تاریخچهٔ تسک‌ها و شاهدهای کوتاه را در خود دارند.

۱. در **Settings → Build → Branch control** انتشار خودکار شاخهٔ اصلی را فعال کنید. اگر فقط سایت اصلی را می‌خواهید، برای شاخه‌های پیش‌نمایش **None** را انتخاب کنید. نشانی‌های پیش‌نمایش به‌صورت پیش‌فرض عمومی هستند.

۲. برای دامنهٔ اختصاصی، **Custom domains → Set up a custom domain** را باز کنید. تنظیمات DNS را طبق راهنمای Cloudflare انجام دهید و پیش از اعمال Access منتظر فعال شدن دامنه بمانید.

۳. در **Settings → General** گزینهٔ **Enable access policy** را فعال کنید. این کار ابتدا پیش‌نمایش‌ها را محافظت می‌کند. روی **Manage** بزنید و در **Access → Applications** پروژه را باز کنید. در **Public hostname** علامت `*` را از فیلد **Subdomain** حذف و ذخیره کنید تا دامنهٔ اصلی `<project>.pages.dev` محافظت شود.

۴. به **Settings → General** برگردید و دوباره **Enable access policy** را فعال کنید. دو ورودی جداگانه برای `<project>.pages.dev` و `*.<project>.pages.dev` را بررسی کنید. برای دامنهٔ اختصاصی در **Zero Trust → Access controls → Applications** یک برنامهٔ Self-hosted جدا بسازید و دامنه را به آن اضافه کنید.

۵. در هر سیاست فقط به اعضای تیم اجازهٔ ورود بدهید. در مرورگری که به حساب وارد نشده، صفحهٔ اصلی و لینک مستقیم یک فایل JavaScript از `/assets/` را روی هر دامنه، نشانی شاخه و پیش‌نمایش آزمایش کنید. باید ورود به حساب الزامی باشد. سپس دسترسی با حساب یکی از اعضا را بررسی کنید.

۶. پس از تأیید دسترسی، در **Settings → Build** دستور بیلد را به `npm run build` تغییر دهید. این حالت از `data/` می‌خواند. اگر پیش‌نمایش فعال است، تنظیمات آن را هم بررسی کنید.

[کنترل شاخه‌ها](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) · [دامنهٔ اختصاصی](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [دسترسی پیش‌نمایش](https://developers.cloudflare.com/pages/configuration/preview-deployments/) · [حفاظت دامنهٔ اصلی](https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain)

### ۴. انتشار جلسهٔ بعد

پس از [ثبت جلسه](#meeting)، فایل JSON تأییدشده را به شاخهٔ `main` بفرستید. در مثال زیر برای نسخهٔ خصوصی، نام فایل نمونه را با نام جلسهٔ خودتان جایگزین کنید.

</div>

```sh
npm run validate
git add data/meetings/2026-12-23_m-20261223-01.json
git commit -m "Add approved meeting report"
git push origin main
```

<div dir="rtl">

در **Deployments** وضعیت بیلد همان کامیت را بررسی کنید و هفتهٔ جلسه را باز کنید. اگر بیلد خطا داد، مسیر فایل و فیلد را در گزارش بیلد پیدا کنید، JSON را اصلاح کنید و دوباره تغییر را بفرستید.

برای بازگشت، در **Deployments → All deployments** منوی سه‌نقطهٔ نسخهٔ موفق قبلی را باز کنید و **Rollback to this deployment** را بزنید. تغییر متناظر را در Git هم برگردانید تا بیلد بعدی اصلاح را حفظ کند. [راهنمای بازگشت نسخه](https://developers.cloudflare.com/pages/configuration/rollbacks/)

[لوگو](docs/assets/logo.png) · [راهنمای پروژه](agent.md)

</div>
