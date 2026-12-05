# Tasks

A small Chrome extension with three tabs and a side panel:

- **Tasks** — a todo list grouped by day.
- **Dev** — reusable snippets (git, SQL, shell, config, notes), copied in one
  click.
- **English** — a notebook of English words and sentences with their Vietnamese
  meaning.
- **English Grammar** (side panel) — fix, rewrite, shorten or translate text
  with AI.

No account. Everything is saved in your browser. The only thing that ever goes
online is grammar text you send to Gemini, if you choose that provider.

---

## Install

You need Chrome (or Edge, Brave, Arc) and [Node.js](https://nodejs.org) 22+.

```bash
git clone <repository-url>
cd my-note-extension
npm install
npm run build
```

Then:

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and pick the **`.output/chrome-mv3/`** folder (not
   the repo root).
3. Pin **Tasks** from the puzzle-piece menu in the toolbar.

Keep the folder where it is. Chrome loads the extension from it every time.

**Check it works:** open the popup, type `buy milk`, press **Enter**. It shows
under **TODAY** and is still there after you close and reopen the popup.

---

## The popup

Tabs along the top: **Tasks**, **>\_ Dev** and **English**. It reopens on the
last tab you used.

| Button | Does                                       |
| ------ | ------------------------------------------ |
| **✦**  | Opens English Grammar in the side panel    |
| **?**  | Shows shortcuts for the Dev or English tab |
| **⚙**  | Opens settings                             |

---

## Tasks

Type a task at the bottom and press **Enter**. New tasks are due today.

| Type                 | Result                            |
| -------------------- | --------------------------------- |
| `!pay rent`          | High priority                     |
| `pay rent @tomorrow` | Due tomorrow (`@today` works too) |
| `pay rent @12/09`    | Due 12 September (day first)      |

Tasks are grouped as **TODAY**, **OVERDUE**, upcoming days, then no day.

| To…                   | Do this                                  |
| --------------------- | ---------------------------------------- |
| Tick off              | Click the checkbox                       |
| Rename                | Double-click the text, **Enter** to save |
| Change priority       | Click the priority pill                  |
| Reorder               | Drag the row                             |
| Move to another day   | Drag the row onto that day's heading     |
| Delete                | Hover and click `×`                      |
| Tick off / delete all | **✓ MARK ALL** / **CLEAR** (click twice) |
| Export CSV            | The **↓** chip                           |

---

## Dev

Snippets you retype often. Click **Copy** to copy one.

| To…         | Do this                       |
| ----------- | ----------------------------- |
| Search      | Press `/` (**Escape** clears) |
| Filter      | The type chips at the top     |
| Move / copy | `↑` `↓`, then **Enter**       |
| Pin         | Right-click the row           |
| New         | **+** or `n`                  |
| Edit        | Click the title, or `e`       |

In the editor: **Cmd/Ctrl + Enter** saves, **Escape** goes back, **Delete** asks
you to confirm. A yellow warning appears if the snippet looks like it contains a
password or API key. It does not stop you saving.

---

## English

Type the English and the Vietnamese, then press **Enter**. Entries ending in
`.` `?` `!` or longer than three words are filed as **sentences**, the rest as
**words**. Adding a duplicate jumps to the one you already have.

Put the swappable parts of a sentence in brackets, e.g.
`Can I [borrow] your [pen]?`. They get highlighted. **Copy** removes the
brackets.

| To…           | Do this                            |
| ------------- | ---------------------------------- |
| Search        | Press `/` (either language)        |
| Filter        | **Sentences** / **Words** chips    |
| Expand        | Click the entry                    |
| Listen / copy | The speaker / copy buttons         |
| Edit          | The edit button, or click then `e` |
| Delete        | The bin. **Undo** within 5 seconds |

---

## English Grammar (side panel)

Click **✦** to open it. Unlike the popup, it stays open when you switch tabs.

1. **Pick a provider.**
   - **Chrome (on-device):** free, private, no key. Needs a recent Chrome with
     built-in AI.
   - **Gemini:** click **Add API key** and paste a key from
     [Google AI Studio](https://aistudio.google.com/api-keys).
2. **Paste your text** (up to 3,000 characters).
3. **Pick a mode:** Grammar, Rewrite, Concise, Bullets, or VI → EN. Then a tone
   (Neutral, Formal, Casual) and US or UK spelling.
4. **Run it** with the button or **Cmd/Ctrl + Enter**.

The result shows the **Changes** (each edit, with a reason) or **Clean** text.
You can **Copy** it, **Try another** version, or **Use as input** to run it
again.

---

## Settings (⚙)

| Setting            | Does                                                            |
| ------------------ | --------------------------------------------------------------- |
| **Theme**          | System, Light or Dark                                           |
| **Wide mode**      | Wider popup, full task text. Drag either edge to resize         |
| **Daily reminder** | At the time you pick, opens a window with unfinished HIGH tasks |

---

## Updating

After pulling new code, run `npm run build`, then click the **reload** arrow on
the extension in `chrome://extensions`.

| Command         | Does                                 |
| --------------- | ------------------------------------ |
| `npm run dev`   | Opens a browser and rebuilds on save |
| `npm run build` | Builds `.output/chrome-mv3/`         |
| `npm run check` | Type-checks the code                 |
| `npm run zip`   | Packages the build for the store     |

Firefox: `npm run build:firefox` builds `.output/firefox-mv2/`. Untested; the
reminder and side panel are Chrome features.

---

## Troubleshooting

| Problem                    | Fix                                                             |
| -------------------------- | --------------------------------------------------------------- |
| "Manifest file is missing" | You picked the repo root. Pick `.output/chrome-mv3/`            |
| New code has no effect     | Run `npm run build`, then reload the extension                  |
| Popup looks unstyled       | Same as above                                                   |
| **✦** does nothing         | Reload the extension so Chrome grants the side-panel permission |
| "On-device unavailable"    | Your Chrome has no built-in AI. Use Gemini instead              |
| My data is gone            | Data is per browser profile. Removing the extension deletes it  |

---

## Privacy

Permissions: `storage`, `alarms` (reminder) and `sidePanel`. No access to the
websites you visit.

Your tasks, snippets and English entries never leave your computer. Grammar text
is sent to Google only when you use the Gemini provider. Your Gemini key is
stored unencrypted in the extension's storage. You can remove it from the key
menu in the panel.

---

## For developers

Built with WXT, React 19, Radix UI and Tailwind v4.

- `entrypoints/`: the popup, reminder and side-panel pages, plus the
  background worker.
- `src/core/`: pure logic and the reducer.
- `src/storages/`: one module per saved key (`tasks.v1`, `settings.v1`,
  `memo.v1`, `english.v1`).
- `src/components/`: the React UI.
- `src/features/grammar/`: the AI providers.

Architecture rules and known pitfalls are in `CLAUDE.md`.
