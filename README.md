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
  <strong>English</strong> · <a href="README.fa.md">فارسی</a>
</p>

# RyTasks

Turn approved meeting notes into a Persian weekly calendar. See who owns each task, what shipped this week and how far a delivery slipped when its deadline moved.

[Quick start](#quick-start) · [Meeting workflow](#meeting-workflow) · [Verification](#verification) · [Deployment](#deployment)

### English · LTR

![English RyTasks dashboard showing the weekly calendar, filters and task counts](docs/assets/calendar-en.png)

### فارسی · RTL

![Persian RyTasks dashboard showing the same week and tasks from right to left](docs/assets/calendar-fa.png)

## Quick start

Use Node.js 22.22.0 and npm 10.9.4. From the repository root, run

```sh
npm ci
npm run demo -- --open
```

Select **هفتهٔ نمونه** to see the sample week starting December 26, 2026. The demo reads five synthetic profiles and 17 tasks from `demo/`. For the two example meetings in `data/`, run `npm run dev` and select **هفتهٔ آخرین جلسه**.

## Reading the calendar

- **Week** — Saturday starts on the right. Past weeks use reports through Friday, the current week through today. Future weeks show known plans. The default team timezone is `Asia/Tehran`, configurable in [model.ts](src/model.ts).
- **Task bars** — Bars span planned dates. Flags mark deadlines and checkmarks indicate deliveries. On mobile, the calendar becomes a list grouped by person.
- **Filters** — Select a name or count to narrow the results. The delivery count requires a known completion date within the week. The overdue count covers open tasks.
- **History** — Open a task to see its evidence, owner changes, and delay against both the first and latest deadlines. Missing dates stay unknown.

## Meeting archive

Open **Meetings** in the header and choose a session. Each entry shows confirmed attendees, completed and upcoming work, editing notes and approved changes. Optional attendees contain unique people IDs and editing contains instructions. The work lists use the final event for each task in that meeting. The address `#meetings/<meetingId>` opens that session directly.

For optional display notes, add a UTF-8 Markdown file beside the approved JSON with the same base name. See [the example](data/meetings/2026-12-23_m-20261223-01.md). Standalone notes named `YYYY-MM-DD_meetingId.md` also appear in the archive. Use `demo/meetings/` for demo notes. Markdown supports headings, lists, emphasis and code. Raw HTML, MDX execution, external images and clickable links are disabled. Notes never alter task status.

**Every published note is included in the site bundle.** Publish only reviewed excerpts. Keep transcripts, private drafts and review items outside these files.

## Meeting workflow

For batch import, place approved JSON and Markdown files in `inbox/` and ask the agent to read and run [prompts/import-meeting.md](prompts/import-meeting.md). For manual use, run `npm run preview:inbox` and then the exact `npm run import:meetings -- <token>` command printed by the preview. The importer sorts by meeting date, verifies each copy, builds and refreshes the context before removing imported originals. Pair files by base name. For standalone Markdown, include a date in the filename or a line such as `Date: 2026-12-26`. Other file types stay in the inbox.

For a single manual import, follow these steps.

1. Open **Meeting creation guide** to read the [guide](rules.md) and copy a prompt with the meeting details. Switch languages with the header control. Keep recordings, transcripts and notes private. Before using real data, replace the example records and maintain stable IDs and aliases in `data/people.json`.
2. Run `npm run context`. In NotebookLM, select the recording and the freshly generated `generated/notebook-context.md` as sources. Deselect older context files. The context includes the [extraction rules and JSON example](prompts/meeting-contract.md). Paste only the short message into chat. Fill in the meeting ID, title, time with offset, recording file and optional confirmed participants. Choose **Copy prompt** and paste it into NotebookLM. The [English](prompts/notebooklm-en.md) and [Persian](prompts/notebooklm-fa.md) prompts request Persian JSON.
3. Save the JSON object to `inbox/meeting.json`. Compare the preview against the recording. Keep unresolved items in `needsReview`.

   ```sh
   npm run preview:meeting -- inbox/meeting.json
   ```

4. Copy the approved file to `data/meetings/YYYY-MM-DD_meetingId.json` using the actual date and ID. Validate the [schema](schemas/meeting.schema.json), rebuild and prepare the next context.

   ```sh
   npm run validate
   npm run build
   npm run context
   npm run preview
   ```

The build checks the entire event history. The sample import was verified with the second JSON file in an isolated copy, without a live NotebookLM session.

## Verification

Run `npm run typecheck` and `npm test`. The tests use independent fixtures. For the Edge browser check, run `npm run build:demo`, start `npm run preview` and run `node tests/browser.mjs http://localhost:4173` in another terminal. Screenshots go to `generated/`. Rebuild the intended mode afterward.

## Deployment

Host RyTasks on **Cloudflare Pages** with automatic builds from GitHub or GitLab. Start with the synthetic demo. For a private team, complete the access checks below before adding real data.

### 1. Prepare the repository

Push the project to `main` with `package.json`, `package-lock.json`, the source, both rules files and the sample directories. Keep the repository private for team records. Pages builds the site from source, so leave `dist/` out of Git.

To check the first deployment locally, run these commands from the repository root.

```sh
npm ci
npm run build:demo
npm run preview
```

Open the URL printed by Vite and choose **Sample week** in English or **هفتهٔ نمونه** in Persian. The demo reads `demo/` and shows five people and 17 tasks.

### 2. Create the Pages project

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com/) and go to **Workers & Pages**. Select **Create application** if prompted.
2. Follow **Get started** or **Continue to Pages** at the bottom of the page. Select **Import an existing Git repository**.
3. Choose GitHub or GitLab, authorize access to the repository, select RyTasks and click **Begin setup**.
4. Under **Set up builds and deployments**, enter these values.

| Field | Value |
| --- | --- |
| Project name | `rytasks` or another available name |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build:demo` |
| Build output directory | `dist` |
| Root directory (advanced) | Leave blank to use the repository root |
| Environment variables | Name `NODE_VERSION`, value `22.22.0` |

5. Select **Save and Deploy**. Pages installs dependencies and builds the site. Open **Continue to project** and check the production URL, typically `https://<project>.pages.dev`. Select the sample week and test the language switch.

[Pages setup](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Node version](https://developers.cloudflare.com/pages/configuration/build-image/)

### 3. Choose who can see the site

For a public demo, keep `npm run build:demo` and use synthetic records throughout the repository. For a private calendar, the JavaScript bundle contains names, task history and short evidence. Protect the entire site, including direct asset URLs.

1. In **Settings → Build → Branch control**, enable automatic production deployments. Choose **None** for preview branches if you only need production. Preview URLs are public by default.
2. To use a custom address, open **Custom domains → Set up a custom domain**. Follow the DNS instructions and wait for activation before applying Access to that hostname.
3. In **Settings → General**, select **Enable access policy**. This initially protects preview deployments. Select **Manage** on the policy and open the project in **Access → Applications**. Under **Public hostname**, remove the wildcard `*` from **Subdomain** and save to protect the production `<project>.pages.dev` address.
4. Return to **Settings → General** and enable the access policy again. Confirm separate entries for `<project>.pages.dev` and `*.<project>.pages.dev`. For a custom domain, create a separate self-hosted application in **Zero Trust → Access controls → Applications** and add that hostname.
5. Restrict each policy to your team. In a signed-out browser, test the home page and a direct JavaScript URL from `/assets/` on every hostname, including branch aliases and unique preview URLs. Confirm that sign-in is required. Then verify access with a team account.
6. Only after these checks, change the build command to `npm run build` in **Settings → Build**. This mode reads `data/`. Apply the same settings to any enabled preview environment.

[Branch controls](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) · [Custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Preview access](https://developers.cloudflare.com/pages/configuration/preview-deployments/) · [Production and custom domain access](https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain)

### 4. Publish the next meeting

After the [meeting workflow](#meeting-workflow), commit the approved JSON and push it to `main`. For example, in the private team build, replace the sample filename with your own.

```sh
npm run validate
git add data/meetings/2026-12-23_m-20261223-01.json
git commit -m "Add approved meeting report"
git push origin main
```

Check **Deployments** for the new commit and open the meeting week to confirm the changes. If a build fails, check the build log for the JSON path and field, correct the source and push again.

To restore an earlier production version, go to **Deployments → All deployments**, open the three-dot menu on the desired successful production deployment and select **Rollback to this deployment**. Revert the corresponding Git change so the next build preserves the fix. [Cloudflare rollbacks](https://developers.cloudflare.com/pages/configuration/rollbacks/)

[Logo](docs/assets/logo.png) · [Project guide](agent.md)
