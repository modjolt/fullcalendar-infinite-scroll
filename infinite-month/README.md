<!-- modjolt:generated start -->

# fullcalendar/fullcalendar: A month view that scrolls on forever in both directions, with the title…

**Author not named**

A community mod. Not reviewed by ModJolt. Not endorsed by fullcalendar.

A month view that scrolls on forever in both directions, with the title following along.

New view `dayGridInfinite` (and the option `infiniteScroll` behind it). The month that is scrolled to becomes the
current one: the title, the buttons and `datesSet` follow. About a year is rendered at a time, and events are fetched
once every few months. Nothing jumps when months are added or removed: the space around the rows takes the difference,
not the scroll position. On narrow screens the label at the 1st of each month uses the short month name ("Sep 1"), so it stays in its day cell. Other views stay as they are.

![A month calendar scrolls from December 2026 to April 2027 while the title follows, then an event is dragged from December to January](images/calendar.gif)

_A month calendar scrolls from December 2026 to April 2027 while the title follows, then an event is dragged from December to January (mod content `b6eba5c2ad57`, 2026-12-17)._

## Use

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** There is no link to paste. The request appears when the mod is published. Until then this copy is the mod.

To run it yourself: approve it in your own terminal, then `modjolt use`.

Nothing from the mod runs until you approve it in your own terminal. ModJolt is tested with Node.js 20, 22 and 24.

## Share

Nothing is sent until you approve a publish plan in your own terminal. The repository would be under your GitHub account. The description would not call it an official ModJolt mod.

## Where it runs, and what was checked

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. The checks ran the app on the host. | Code: commit `d61a2e1ce2cf`, mod content `583734c33120`. Environment: macOS 27.3 (Apple silicon), on the host. Checks: narrow-month-label passed, scrolls-without-jumps passed, title-follows passed, drag-across-months passed, limits passed, month-view-unchanged passed, momentum-kept passed. Date: 2026-12-21. ModJolt 0.4.0-rc.7. |
| Linux | Not recorded. | Not recorded. |

ModJolt has not reviewed this mod. The author's own verification is not assumed: ModJolt runs every check again on your machine when you import it. The checks ran with Node 24.22.3.

## What it does and does not do

It changes these files of fullcalendar/fullcalendar at commit `d61a2e1ce2cf` (from branch `d61a2e1ce2cf227856ce9b1a37a4b1b60213d922`):

- `packages/preact/src/DateProfileGenerator.ts`
- `packages/preact/src/component-util/date-rendering.ts`
- `packages/preact/src/daygrid/InfiniteScroll.ts`
- `packages/preact/src/daygrid/TableDateProfileGenerator.ts`
- `packages/preact/src/daygrid/components/DayGridCell.tsx`
- `packages/preact/src/daygrid/components/DayGridLayout.tsx`
- `packages/preact/src/daygrid/components/DayGridLayoutNormal.tsx`
- `packages/preact/src/daygrid/components/DayGridRows.tsx`
- `packages/preact/src/daygrid/index.ts`
- `packages/preact/src/options.ts`
- `packages/preact/src/reducers/CalendarDataManager.ts`
- `packages/vanilla-tests/src/visible-range/infinite-scroll.ts`

| Check | What it shows | Command |
|---|---|---|
| `narrow-month-label` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/infinite.mjs" narrow` |
| `scrolls-without-jumps` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/infinite.mjs" scroll` |
| `title-follows` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/infinite.mjs" title` |
| `drag-across-months` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/infinite.mjs" drag` |
| `limits` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/infinite.mjs" limits` |
| `month-view-unchanged` | guard: passed with and without the mod | `node "$MODJOLT_CHECKS/infinite.mjs" stock` |
| `momentum-kept` | proof: failed without the mod, passed with it | `node "$MODJOLT_CHECKS/infinite.mjs" momentum` |

It does not touch your existing copies of fullcalendar or their data: your agent fetches a fresh copy. Undo restores code, not data the app stored while the mod ran. A check proves the behaviour it tests, not that the code is safe.

**Safety.** Someone else's code. Its checks, dependency install and build then run in the operating system's sandbox and with no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network). The app then runs with your own rights.

## Licence

- Upstream: [fullcalendar/fullcalendar](https://github.com/fullcalendar/fullcalendar), MIT; its licence file: [UPSTREAM-LICENSE.md](UPSTREAM-LICENSE.md) (`LICENSE.md`). The change follows the upstream licence.
- This repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)), unless their creator says otherwise.
- This mod: ModJolt
- Independent of the fullcalendar/fullcalendar project. Licence notices stay if the credit below is removed.

<!-- modjolt:generated end -->

Made with [ModJolt](https://github.com/modjolt/modjolt). This line may be removed. The licence notice stays.
