<!-- Built by @frenkiofficial — https://github.com/frenkiofficial -->
# AI Meeting Notes Summarizer

Turn raw meeting notes into a clean summary, key decisions, and action items with owners and due dates — in seconds, right in your browser.

Live demo: https://frenkiofficial.github.io/ai-meeting-notes-summarizer/

## Features

- Paste or type meeting notes, or load a realistic sample (a client kickoff for a boutique website redesign)
- Extracts a 4-sentence summary, key decisions, action items (owner + due date), participants, and top keywords
- Live word and character count
- Action-item checkboxes with a progress bar that updates as you tick items off
- Filter action items by owner
- Copy the full summary to the clipboard
- Download the summary as a `.txt` file
- 100% client-side — no sign-up, no API key, no data leaves your browser

## How to use

1. Open the demo link above (or open `index.html` locally).
2. Click **Load sample notes**, then **Summarize**.
3. Tick off action items as they are done and watch the progress bar move.
4. Use the owner filter to see only one person's tasks, then **Download summary as .txt** to share it.

Lines starting with `DECISION:` and `ACTION:` are picked up automatically, e.g.:

```
DECISION: The site stays on Shopify. No platform migration in this phase.
ACTION: Priya will set up a staging store and share the preview link by Dec 12.
```

## Tech stack

- Plain HTML, CSS, and JavaScript — no framework, no build step
- Keyword-scored sentence extraction and regex-based decision/action parsing
- Works from `file://` and GitHub Pages

## Files

- `index.html` — page structure
- `styles.css` — modern minimalist styling
- `data.js` — sample meeting notes, participants, and fallback data (`MEETING_DATA`)
- `app.js` — extraction logic and UI wiring (all names prefixed `SM_`)
