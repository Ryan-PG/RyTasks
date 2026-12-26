# Meeting creation guide

1. Run `npm run context` from the repository root. This creates `generated/notebook-context.md` with people, task status, extraction rules and a JSON example.
2. Select the current recording and the fresh context file as NotebookLM sources. Deselect older context files. Enter the meeting details below. If known, enter confirmed names or IDs separated by commas.
3. Choose **Copy prompt** and paste only the short message into NotebookLM chat. Request a single JSON object.
