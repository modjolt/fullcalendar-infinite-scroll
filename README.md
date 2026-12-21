# FullCalendar, with endless month scrolling

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by FullCalendar.

![A month calendar scrolls from December 2026 to April 2027 while the title follows, then an event is dragged from December to January](images/calendar.gif)

A month calendar that scrolls on without an end, in both directions. The title follows, and you can drag an event straight into the next month. For [FullCalendar](https://github.com/fullcalendar/fullcalendar) **7.2.0**, in React, Vue, Angular and plain JavaScript.

[134 people asked for this](https://github.com/fullcalendar/fullcalendar/issues/2276), and the request has been open since 2013 (counted on 2026-12-17).

**Try it.** Download [calendar.html](https://github.com/modjolt/fullcalendar-infinite-scroll/releases/download/v1/calendar.html), open it and scroll. It is one file with everything inside.

**Use it.** Install the package in place of the one you have, and choose the view:

```bash
npm install https://github.com/modjolt/fullcalendar-infinite-scroll/releases/download/v1/fullcalendar-react.tgz
```

```jsx
<FullCalendar plugins={[dayGridPlugin, themePlugin]} initialView="dayGridInfinite" height={700} />
```

What to install, by the package you use now:

- `@fullcalendar/react`: `https://github.com/modjolt/fullcalendar-infinite-scroll/releases/download/v1/fullcalendar-react.tgz`
- `@fullcalendar/vue3`: `https://github.com/modjolt/fullcalendar-infinite-scroll/releases/download/v1/fullcalendar-vue3.tgz`
- `@fullcalendar/angular`: `https://github.com/modjolt/fullcalendar-infinite-scroll/releases/download/v1/fullcalendar.tgz`, next to the Angular package you have
- `fullcalendar`: `https://github.com/modjolt/fullcalendar-infinite-scroll/releases/download/v1/fullcalendar.tgz`

Your imports stay as they are. Without npm, take `all/global.js`, `skeleton.css` and a theme out of `fullcalendar.tgz`.

**Asked for in** [fullcalendar #2276](https://github.com/fullcalendar/fullcalendar/issues/2276) ([our answer](https://github.com/fullcalendar/fullcalendar/issues/2276#issuecomment-7822684569)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me fullcalendar/fullcalendar with this exact mod: https://github.com/modjolt/fullcalendar-infinite-scroll/tree/194b9581e18169b40ba7242c1e67736a64eed39c/infinite-month and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the FullCalendar version the mod names. Before the import, set the copy up with the install and build commands from "setup" in the mod's mod.json (modjolt config install, modjolt config build): FullCalendar's own install command does not work on its public source. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `ef1ce7555902ef77849311e886cb2c29366bcf3e`.

## What it does and does not do

There is one new view, `dayGridInfinite`. The month you scroll to becomes the current one, so the title, the buttons and `datesSet` follow it. `next()`, `prev()`, `today()` and `gotoDate()` put that month at the top.

- **Nothing jumps.** About a year is on the page at a time. Months are added ahead of you and removed behind you without touching the scroll position, so the momentum of a flick stays.
- **Few requests.** Your event source is asked for about a year at once, and again every few months, not for each month.
- **Drag, resize and select** work across months, also while the calendar scrolls by itself at the edge.
- **`validRange` ends the scrolling.** Without it there is no end.
- Every 1st has the name of its month, and no day is grey.

`infiniteScroll: true` gives the same to your own one-month `dayGrid` view.

**Good to know.**

- The calendar needs a height: a number, `100%`, or the default. With `height: 'auto'` it is an ordinary month.
- The scrollbar is hidden in this view, since its position would mean nothing.
- It is for months. Weeks and the time grid do not scroll on.
- For printing, switch to `dayGridMonth`.
- The premium (scheduler) packages are not part of it.
- FullCalendar's small command for copying a theme into your project (`npx fullcalendar-react`) is not in these packages, because it needs the premium ones to build.

**Tests.** FullCalendar's own tests pass with the mod, and there are 8 new ones. In Chromium, Firefox and WebKit, the engine of Safari, a script turns the wheel through many months and back and looks at every frame, for each of the three packages: no row jumps. With Angular 21 I tried it by hand. I have not tried it with a finger on a phone.

**Where the download comes from.** [A public workflow](https://github.com/modjolt/fullcalendar-infinite-scroll/blob/main/.github/workflows/release.yml) builds it from FullCalendar's source and [the patch here](infinite-month/patch.diff), runs all of these tests, and only then makes the release. `gh attestation verify <file> --repo modjolt/fullcalendar-infinite-scroll` shows where a file was built.

To go back, install the ordinary package again and use `dayGridMonth`.

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-17. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-21. Code: FullCalendar v7.2.0, mod tree `194b9581e18169b40ba7242c1e67736a64eed39c`. Evidence: `infinite-month/images/calendar.gif` and `infinite-month/evidence/transcript.txt` in that tree. Checks: `scrolls-without-jumps`, `title-follows`, `drag-across-months`, `limits`, `momentum-kept`, `narrow-month-label` and `month-view-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. |

Checked with Node.js 22. pnpm. The downloads at the top need neither pnpm nor ModJolt.

## Licence

Independent mod, not endorsed by FullCalendar; the code change follows FullCalendar's MIT licence ([UPSTREAM-LICENSE](infinite-month/UPSTREAM-LICENSE.md)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
