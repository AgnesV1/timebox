# 苦昼短

A timebox: each plan keeps a pool of things to do, and each day you drag a few into the day's box and time the plan as a whole. On the computer you plan (a calendar plus the pool you drag from) and can plan meals the way a meal kit does;
on the phone you see today, time things, mark them done, add things you want to read or watch, and check the next shopping list at the store. The data lives in your own Google Sheet, shared by the Mac and the phone.
The interface is in English; your own task names, reasons and notes can be in any language.

Design rules (colours, type, components, motion, and what design tools must leave alone) are in [`DESIGN.md`](DESIGN.md).

## How plans work

1. Two levels: **projects** (areas of life like Build or Fitness) contain **plans** (IELTS, Swimming). There is one kind of plan: a name, and optionally
   - you drag it onto a day when you like; "about N a week" is a reference number, shown on its card as this week's squares (a day counts once)
   - dates (from – due); only a plan with a due date gets a progress bar on its card, with a tick where an even pace would be today
   - **repeating for a while**: in the calendar's Pool, drag the ↻ next to a plan's name onto a day, pick the weekdays and the last day (there's no default — you pick it). Until then its row shows up by itself on those days. Repeats are listed at the bottom of the Pool with an on/off switch, and don't show on the plan's card. Plans made before 2026-11-22 that showed up by themselves on fixed weekdays became about N a week (N = how many weekdays they had, their minutes the default) and are dragged like any other, whether or not their last day had passed
   - **Notes**: phases, rules, how you do things — open them from the plan's row on Today while you work
   - a **pool**: the concrete things to do. Each item has a name and, optionally, how many times (Once, ×11, or Any), about how long (only a guide — nothing is calculated from it), about N a week, a note, a section and **Later** (out of the pool, not counted, until you switch it back). A plan you drag (When I drag it) can also switch on **Items have a month**: an item given a month shows in the pool from the first of the month before (December's from November 1), so it can be planned ahead, and stays out until then. A plan with nothing in its pool is just its row.
2. **A plan is one row a day**, timed as a whole like any task (select it, Start in the bar). Items dragged in from its pool sit under it like notes: tick one when it's done — that's one time of that item. An item with steps opens into a checklist; ticking the last step ticks the item. Item names carry their number (`Mock test #3`).
3. Nothing is spread over days for you. On the computer, drag items from the Pool beside the calendar; adding a task under the plan with an item's exact name picks that item too. A plan with nothing added that day is just its row — nothing asks you to fill it.
4. **What isn't ticked goes back to the pool** once its day is over (its count comes back). Items no longer have steps of their own (since 2026-11-05 they fold into the note); a task from before that still has steps keeps them: half-done steps stay on that day as a record, and the rest waits in the pool as the same time (`Mock test #1 · 4 steps left`).
5. The top of Today shows time done / about how long today's picked items add up to · the day's **box** (its usable time, set per weekday or per day in the calendar).
6. A whole plan can be **pasted as text** (Markdown: `## sections`, `- [ ] item · 30min · ×11 · a note`, lines indented under an item join its note, a line like `L3 ×2, L5 ×3` for weekly amounts; anything else is kept in Notes). You see what was found before Create plan. **Copy as text** gives the plan back in the same form; edit it anywhere and paste it again to update — items are matched by name or by a code like L3, so times already done stay, and items no longer in the text are offered as Keep / Later / Delete.

## 1. The Google Sheet side

**Already using an older Timebox** (your Sheet already has a Tasks tab):

1. To be safe: Sheet → File → Make a copy (`setup` also makes a backup, but one more doesn't hurt)
2. Extensions → Apps Script, delete what's there, paste the whole new `Code.gs`
3. On line 4, change `CHANGE_ME` back to **your own secret** (only in the Apps Script editor — never in the repository file)
4. Save → pick `setup` in the function menu at the top → Run. It will:
   - copy Tasks / Projects / Day capacity into "Backup … date" tabs
   - upgrade in place: add ID and other helper columns (hidden automatically), turn statuses into one word,
     attach daily tasks to the project with the same name, and create one item per project (estimate = the old Planned min)
   - create the Items / Log / Settings / Deleted tabs
   - tidy up (checked on every run; running it twice changes nothing): the Time tab's timer records move into the Tasks `Times` column, Day capacity moves into Settings,
     old repeat rules become Regular plans in Projects (future occurrences you never touched are removed),
     the Category / Done order / Planned / Spent / Progress columns and the Groups tab are removed;
     moved tabs are renamed "Old …" and hidden, and Notes, Backup, Log, Settings and Deleted are hidden too (right-click the tab bar to show them).
     Once you've checked the data is all there, you can delete Old / Backup / Notes yourself
5. Deploy → Manage deployments → Edit → Version: New version → Deploy. The URL stays the same, so the phone and computer don't need it again.
   When the Sheet and the page disagree on the version (say the page was updated but `Code.gs` wasn't), the page says "Update Code.gs in your Sheet first" and keeps your changes on the device until then — nothing is lost

**First time**: make an empty Sheet, do steps 2–4 above, then Deploy → New deployment → Web app,
execute as "Me", access "Anyone", and copy the `…/exec` URL it gives you.

> After every change to `Code.gs`, you have to do Deploy → Manage deployments → Edit → New version, or the old code keeps running.

## 2. The web page side

Push to a GitHub repository, then Settings → Pages → the main branch's root, and `https://<user>.github.io/<repo>/` opens it.
The code is public, but no data is in it; the Apps Script URL and secret are stored only in your browser.

- A device that used the old version picks up its URL and secret automatically
- A new device: on the computer, enter the Apps Script URL and secret in Settings; a new phone asks for them the first time and never again
- Phone: open in Safari → Share → Add to Home Screen. Once installed it opens without a connection too, and it opens at once: the page itself (scripts, styles, fonts) is kept on the device and used straight away, while your data syncs in the background as before.
  A new version is fetched in the background; if you haven't touched the screen yet it switches over by itself, otherwise a "New version ready · Reload" toast waits for you. Nothing is locked while syncing — an edit made mid-sync is kept and sent next time.
  On the phone it behaves like an app: the page doesn't stretch past the top or bottom and can't be pinched or double-tapped to zoom (a Mindmap board still pinches); other pages slide in from the right, and dragging from the left edge of the screen to the right takes you back to Today;
  on Today, swipe left for the next day and right for the day before; dialogs (editing a task, repeats, Shop's editor) rise from the bottom, sit above the keyboard while you type, and close by dragging the handle at the top down (or ×, or tapping outside).
- Computer: a tab left open reloads itself once at 6:00 and once at 18:00 (new version, fresh sync), waiting while you're typing, in a dialog or have used it in the last two minutes. The phone can't do this: iPhone doesn't let a web page run while it's closed or in the background.

## 3. Day to day

**Computer**
- `Projects`: goals live in the **right-hand column** (it sticks to the top as you scroll); the **Ecosystem** sits at the bottom of the left side, under the projects. (Until 2026-11-26 a North star paragraph ran across the top; the Ecosystem replaced it.)
  - **Ecosystem**: the reservoir-and-star picture of how the areas of life feed and drain each other, drawn on an **Obsidian canvas** and imported (`Import`, or drop the `.canvas` file on it). One file per emphasis (say 破局侧重, 扎根侧重, 复利侧重, 过载警示); with more than one, a switch above the picture picks which to show, remembered on that device.
    Importing the same file again updates that emphasis (edit in Obsidian, import again); `Replace` swaps the one showing for another file; `Remove` deletes it (undo in the toast). The positions are yours, scaled to fit the column (never above actual size).
    How the canvas is read: the card whose text says 蓄水池 / 水池 / reservoir / pool is the **reservoir**, a plain card (its level is no longer worked out, 2026-11-30; a percentage written in it is ignored). Beside the Ecosystem heading is **Low stretch**: Period (3 days), Winter (1 month) or Something on (1 week), counted from today; while one is on, a line there says slower is normal and the reservoir's edge turns dashed. It ends on its own (or with End) and leaves nothing behind.
    Each arrow is one kind of flow, read from its label (Chinese or English), or from its colour when it has none: **main line / Laser beam** (主线, laser, main — cyan or purple; thick with an arrow, and the card it points at has a heavier edge), **inflow** (进水, 回血, inflow — green), **floor** (保底, 低摩擦, floor — yellow or orange; dotted), **leak** (漏水, 过载, leak — red) and **synergy** (协同, or an arrow with neither label nor colour; thin dashes). The label is shown on the line as written, and its first percentage is that flow's share. Cards and arrows keep the colours you gave them in Obsidian (the kind still sets thickness, dashes and moving dots); uncoloured arrows take the kind's colour. A legend under the picture lists the kinds it uses.
    Top-level goals that aren't on any picture sit in a row under it, each with a small count of the goals and plans still hanging under it: to fold an old one into the picture, hover it, drag each of those onto a card, then delete it with ×.
    **Every card with an arrow is a top-level goal** (the layer the North star's framed words used to be): goals in the right-hand column can have it as their parent, plans and projects can serve it, and hovering shows the lines as for any goal (they come down into the card's top edge).
    A card keeps its goal when you re-import: it's matched by the card's id (which Obsidian keeps when you edit, move or duplicate a card, so every emphasis shares the same goals), then by name (a leading `2.` is ignored), and only then is a new goal made; renaming a card renames its goal. Removing a picture keeps its goals.
    Top-level goals that aren't on any picture (the North star's old framed words, or a card you deleted) are listed under it as small chips: hover for their links, × deletes one (undo in the toast).
  - **Goals | Ideas**: Goals are stacked by time: This month, Next month, This quarter (only in a quarter's first month, holding its third), This year (the months left after those, when there are any), Next year, then three more years (in 2026 that's 2028, 2029, 2030; they move with the date).
    Every goal — month, quarter or year — sits in the section that holds the month it's due: in November 2026 a year goal due in December is under Next month.
    Each goal has a tag, the month you mean to finish it, and once ticked, the month you actually did — both can be clicked and changed. Sections roll forward with the date.
    A ticked goal goes by the month it was finished instead (the month on its row, `✓ Oct`). A goal that didn't happen — whatever the reason, it isn't split into failed or dropped — is marked so from its row: click its words and pick **Didn't happen** (click again to undo; ticking it done clears it). It greys out without a line through, shows `– Nov` for the month it was called, no longer counts as open, and Past counts it apart (`2 of 4 done · 1 didn't happen`); dragging it back to a current section starts it over. Once that month is over, a goal leaves these sections for **Past** at the bottom (and only then): pick a year and open it to see that year's year goals, then each quarter's and each month's, newest first,
    ticked or not, with "N of M done". You can still tick one there (it counts as done in the month it was due), or drag an unfinished one back to a current section by its grip;
    inside a section goals are ordered by their tag's project order (Build first, untagged last). A small grip shows on the left of a goal when you hover it: drag it to another section to give the goal that section's default due date (or click the grip to pick a section; undo in the toast).
    Ideas is the idea pool described below.
  **Goals, projects and plans can be linked** to say what each thing is for: rest the mouse on a goal, a card in the Ecosystem, a project name or a plan card
  (or Tab onto it with the keyboard), and the related links fly out one by one (a direct curve between the two ends — crossing text is fine, they only show while you're there).
  Lines from something on the left (a plan card, a project name, a repeat) **hold** once they're out and the small circle shows: passing over other plans or goals doesn't switch to theirs
  (rest on one that isn't linked for a moment to switch; linked goals never take over), and they stay while the mouse is anywhere between it and its goals or when you click the card itself.
  Moving well away, clicking something else or Esc puts them away. Goals and Ecosystem cards still switch as soon as you rest on another.
  A **streak** of light keeps running along each line towards "what it's for" (plan → goal → parent goal → … → Ecosystem card), and the dot at that end bounces when it arrives. By day it's ink with pink and blue printed slightly off-register; at night it's the project's neon colour.
  Everything linked is marked with a lime highlighter (the goals' names, the Ecosystem cards' names) and the rest fades, and it's all brought into view:
  lines into an Ecosystem card come down into its top edge (when the picture is still below the window, the end waits at the window's bottom edge as a hollow dot); linked goals folded behind "+N more" show; and when you're resting on something on the left, the goals column scrolls to the linked goals.
  Drag the small circle that appears onto another goal, plan or project to link them; bring the mouse next to the dot at a line's end and a × shows just left of it (that line lights up) — it unlinks. While you drag,
  sections folded behind "+N more" show all their goals, so everything can be dropped on.
  Goals in Past are out of the picture: a line that would go through one goes straight to the next goal up that's still showing (a plan linked to last month's goal is drawn to that goal's parent).
  Goal onto goal = make it the parent (one parent per goal). Without dragging: Part of when editing a goal's text, Serves in the plan editor.
  A plan with no goal of its own counts its project's goals. On Today, an opened task shows what it's for under its title: For plan → goal → parent → … (skipping goals in Past, like the lines);
  on the phone, a chain too long for one line scrolls by itself like a marquee (hold it to pause).
  Below, each project tracks something different (the Watch column in Settings → Projects changes it): **Build** shows how much of its plans' pools is done (one bar);
  **Fitness** checks whether the last 7 days reached 3 hours, **Leisure** whether the last 7 days of Relax stayed within the weekly range (5–20 hours by default) —
  each is one line, red when short, with a count on the Projects item in the sidebar; **Work / Chores** track nothing and just list their plans.
  The page is split by project: Build / Work / Friends / Leisure / Fitness / Chores are always there, always in that order (Rename changes the name or colour or merges into another project; an empty one can be removed).
  When the projects area is wide enough it splits into two columns: Build and Work on the left, the rest on the right; narrower, it's one column.
  **Tasks can belong straight to a project** without a plan: when adding a task, each project is an option of its own in the menu, with its plans under it.
  Switching the right column to **Ideas** shows the **idea pool** — places to go, things to eat, events — one line each, no duration and mostly no deadline.
  Add them in the box at the top (paste several lines = several ideas) and pick a kind: 🎭 shows and exhibitions (live music too), ✈️ trips, 🍽️ eating out, 🍹 bars, 🛰️ anything else (outdoors, markets — the rarer things); a few have a date (On a day / By a day).
  The emoji row at the top filters by kind. When you add a task under Leisure or Friends,
  the unplanned ideas show under the title box; click one to fill it in. Once the task exists, the idea is struck through with its day, and it follows the task from then on:
  task Done = you went, and the idea leaves the pool (un-Done within a week brings it back; after that it's deleted); Delay / Drop or deleting the task = back to the pool. Ideas can also go straight onto a day with Plan.
  Unplanned ideas due within 7 days get a line on the right of Today; every dated, upcoming, unplanned idea is listed in the calendar's Pool under Ideas — just text, it never turns into a task by itself.
  Hover a line and click `+` to put it on that day (Leisure; ✈️ counts 8 hours, 🛰️ 4, 🎭 🍽️ 🍹 3, unsorted 1; "by" ideas go on the last day, then drag as usual).
  Plan in the idea pool uses the same defaults. Which projects can pick ideas: the Ideas column in Settings → Projects.
  On the phone: with the `Idea` switch on in the add-task row, Add saves to the pool instead (it lands in Unsorted; sort it on the computer); the light bulb in the top bar opens the look-up page (search names and notes, read only). All of it is stored in the Settings tab, one row each (`idea:…`).
  The sections hold plans. Click "New plan" or a project's "+ Plan": a name is enough (Swimming), and the smaller settings below it are Default minutes (what the plan, and any item without its own time, gets when dragged onto a day), About … a week, From and Due, Items have a month, Deep by default and a colour; or Paste text for a whole plan.
  A plan's editor goes from what it is (its name large, its project small) and how far along it is, to its pool, Notes, the smaller settings, what it serves and its status. A plan that's repeating says so in the settings, with Change and Stop. The pool is listed by section — name · about how long · times · done / a week / month;
  click an item to change it (name, minutes, times, a week, note, section, and its month when the plan has Items have a month), switch a section or an item to Later, and add more one per line (`L5 shadowing · 20min · ×18`).
  Every active plan is a small card: its name with its due date at the top right, the time logged on it in all and how many days this month it was done or timed, this week's squares when it has about N a week (or repeats on set days — the card doesn't say which days), a progress bar when it has a due date (times done out of the pool's total, waiting items included, with a tick where an even pace would be today; with no total, the days gone by), and one line: times done on the left, what's still in the pool on the right (rest on it for the waiting and Later items). Archive shows when you rest on a card. Rename renames the project and its plans with it
- `Mindmap` (sidebar, under Projects; on the phone the branching icon in the top bar): your **Obsidian canvases**, to look at any time. `Import .canvas` (several at once, or drop the files on the page; on the phone pick them from Files → Obsidian); importing a file with the same name again updates that board.
  The boards are chips along the top (the last one you looked at is remembered on that device), with Rename, Replace (with another file) and Delete (undo in the toast) for the one showing.
  The board is drawn the way Obsidian draws it: text cards with their Markdown (headings, lists, checkboxes, bold / italic, highlights, code, links, `[[links]]` as plain names), file cards by name (the files themselves stay in your vault), link cards, groups with their names, Obsidian's six colours or your own, and arrows from the middle of a side with their labels.
  Drag to move around (two fingers on a trackpad too); pinch or ⌘ / Ctrl + scroll to zoom; on the phone, one finger moves and two pinch. A board opens whole when that needs no shrinking, otherwise at 100% on its middle (card text is 16px and centred, like Obsidian's default size); − / % / + at the bottom right; clicking the % fits the whole board. A card whose text needs more room than it had in Obsidian grows to show all of it, and long labels on arrows wrap. With the board focused: arrow keys move (Shift for more), + / − zoom, 0 fits. It's read-only: edit in Obsidian and import again.
- **Repeat shortcuts**: in the add-task box, pick "↻ Every day / Weekdays / Every <weekday>" and "for good / for 1 week …", then Add —
  that creates a Regular + Auto plan; a task's ⋯ → Repeat does the same and lets each weekday have its own minutes.
  These small repeating things count straight towards their project; in Projects each is a card like any plan, with this week's squares (they're also listed with the other repeats at the bottom of the calendar's Pool); the task's label is the project name;
  the Project field in the editor moves the whole repeat to another project.
- **Last 14 days**: projects that track hours or Relax (Fitness, Leisure) have a row of 14 squares in their header, one per day — filled = done that day, outlined = planned but not done; the gap marks the last 7 days on the right.
- **Archive**: every plan card has Archive at the top right; archived cards fold into "N archived" at the right of the project header, where you can open and Restore them (the same thing as Status in the editor).
  For a repeating task, the top of the editor offers This one / This & following / All; renaming or changing minutes applies to those days;
  "Change…" changes the repeat from that day on. Deleting offers Only this / This & following / This & earlier / All;
  days already done or timed stay as a record. Missed automatic tasks don't count as "left behind"
- `Calendar`: clicking a date opens that day on Today. Every day always shows its whole schedule — nothing is folded away; Week is four days on top and three below, with Today's urgent / important board in the eighth slot (the same notes), all reaching down to the bottom of the window; cells have a minimum width and the calendar scrolls sideways when the window is narrow.
  **Year** (computer only) is three long strips in the style of a contribution graph: one column per week, one row per weekday, lined up so the same week sits in the same column in all three, no tasks and no Pool. Only logged time counts, so days ahead stay empty. The first strip is Build + Work + Chores together (the same total as the top of Stats): teal by day (Build's green and Work's blue mixed) and lime at night, stronger the longer, in five steps up to 7 hours, and red past 7 hours; gold days are never red. The second, Days, is the detail, with the date in every square: Build, Work, Friends, Fitness and any other group fill the day in their own colours, split diagonally when there are several; three dots on the right, always in the same spots, are Leisure, Chores and commute (top to bottom); a rest day (a gold super rest day or a box of 0, weekends don't count) has a gold frame; dates are white, and grey on weekends and holidays (public ones and days marked off), whatever is behind them. The legend beside Days switches each of these on and off, dates included, and this browser remembers what you hid. A group lights up when time was logged under it, so planned but not done doesn't count; Friends also counts a task of any group that has people picked, once it's Done or has time logged. The third strip shows Build or Work alone, switched at the top and remembered on this device: its own colour, one step per hour up to 5 hours. Resting on a square shows its numbers. Clicking a square opens that day on Today, clicking a month's name opens that month. Each strip takes one Tab stop: left and right move a week, up and down a day, Enter opens the day. Tasks moved to the Sheet's Archive tab no longer show here.
  A plan's day is one sticky. In Week it always lists the plan's items one per line with their minutes on the right (done ones struck through), past days too, and every sticky shows its minutes. Clicking a sticky in Week opens its notes right under it instead of going to Today — the same box as on Today (Details for a task; Notes for this day for a plan's day, wherever you click on it, or for one of its items when you click that item, which Today now shows too when you open the item), saved as you type and growing with the text; `⋯` after a name means it has details. More… opens the full editor, Done or Esc closes it. Month still opens the editor. In Month, with the Pool open (while planning), today and the days ahead do the same,
  other tasks show their minutes too, and each date says how many hours are planned that day (items, other tasks and the repeats due then; Delay and Drop don't count).
  In Month, days already gone don't change with the Pool and show no hours or minutes, and with the Pool closed a sticky shows just the plan's name; hovering it, or dragging something
  over the day, opens it over the stickies below, one item per line. Month is a plain grid: days side by side, split by thin lines. Each unticked item can be dragged elsewhere. The number at the top right of a day is its box (the time you have that day, from Settings → Time;
  click it to change just that day). The bar under each date is how full the day is against that box: for days already gone, the time actually logged;
  for today and the days ahead, what's planned (the hours after the date — repeats like Gym included). Every project counts, Leisure and Fitness too.
  Dragging the whole sticky moves that day's unticked items; back to the Pool puts them back; clicking it opens the day on Today. The month view draws only the weeks the month touches.
  Two warnings on that bar: past the box it turns a steady red (no pulse); past 7 hours but still within the box it pulses every 5 seconds, rose by day and red at night (for now).
  A gold super rest day never turns red — a day that went mostly to Leisure can be marked gold instead.
  While the Pool is open in Week or Month, and always in Year, the left sidebar folds to its icons to make room; its › opens it for the moment, and it goes back to how you left it when the Pool closes or on any other page.
  The Pool is on the right, by project and plan: drag an item onto a day (or click it, or Tab to it and press Enter, for a "Put on…" menu) and it joins that plan's row there; drag a plan's name for just its row. Either arrives with its time filled in: the item's own, otherwise the plan's Default minutes (a fixed-day plan uses its weekday minutes).
  The box at the top adds lines to a plan's pool. Other calendar tasks can be dragged to other days, or back to the Pool to unschedule them. In the faint previews of future days, a repeat's occurrence can be dragged away or opened; resting on it shows its weekdays and last day, and the last one says so.
  **Repeats** at the bottom of the Pool lists what's repeating and hasn't reached its last day, like a list of alarms: the weekdays, the last day and how many are left, with a switch to pause it (it keeps its rule). Click one to change its weekdays or last day, or stop it; a stopped plan goes back to being dragged.
  The number at the top right of a cell is that day's usable time; click it to change
- `Today`: today's list on the left — each plan one row with its items under it, under the page's largest number, time done (of what's planned · the day's box); on the right, smaller, time done / picked, and what was left behind on earlier days. The urgent / important board under the list folds into one line while it's empty.
  At the bottom centre of the screen (above the timer bar) is a translucent half-disc, the day's **dial**: the outer ring is 6→18h, the inner ring 18→6h, with 6 on the left, 9 at the top and 12 on the right;
  the base is grey (time with nothing done stays grey), and the leftmost ring has a thin cut across its ends; "now" is a hand from the centre.
  Tasks are blocks in the neon version of their project colour. At night the base is mirrored chrome and tasks glow; by day the whole dial is screen-printed —
  two flat grey rings, each with a pink and a cyan copy slightly off-register underneath, tasks as flat colour with an offset navy copy, and grain over everything.
  Every night from 11pm to 8am counts as rest: frosted and darkened, with fine lines (commute days add the two trips).
  Each timed segment with start and end times is drawn in its plan's colour, a running timer is drawn up to now, and a commute day's fixed hours are grey hatching.
  Drag it up (swipe up on the phone) and it rises like the sun, segments lighting up one by one from 6am; past a third it stays in the middle of the screen, where you can tap a segment to see what it was;
  tap outside, drag down or press Esc to let it set. A single tap also raises / lowers it
- **Commute days**: click the small car icon at the top right of a calendar cell to mark a commute day (the icon fills in); click again to unmark. Commute days have fixed blocks 23–8 (sleep / getting ready / leaving),
  8–9 (commute / eating) and 17–18:30 (commute), shown grey on the dial and in Stats' weekly heat map; the day's usable time doesn't change
- **The work layer** (computer calendar only; all of these are just marks — they don't change capacity or planning):
  - Paydays (every second Wednesday from 2026-08-12, moved earlier when it falls on a holiday) get a small `$` after the date.
  - Days off and public holidays get a tiny 💤 next to the date. Holidays are Ontario's 9 statutory holidays plus Civic Holiday, worked out each year by rule; one falling on a weekend moves to the next working day.
    On a weekday, hovering shows a faint 💤 — click to mark the day off, click again to undo; click an automatic holiday to remove it if you work that day. Weekends aren't marked.
  - Super rest days: click the progress bar at the top of a cell and the whole bar turns gold (with a slow glint); click again to undo.

**Timing (same on computer and phone)**: tap a task on Today to select it, press **Start** in the bar at the bottom, and **Stop** when you're done;
after stopping, the bar offers Done / Delay right away. Only one runs at a time; selecting another task while one runs shows "Switch to …" in the bar.
The timer syncs through the Sheet — start on the phone, stop on the computer; anything under a minute isn't kept.
No timer is fine too: after Done, enter under the task how long it took and when it ended, then Log (the estimate and the current time are filled in); if there's already a record, or for Delay, "+ time" adds another segment.

**Time and status are separate**: time spent is only what was recorded (the timer and segments you logged) — that's what today's done, the dial, Stats' time and the quarter sheet use;
a task marked Done with nothing recorded counts no time. There are only three statuses — Done (finished), Delay (not finished, put off; it's only a note, it doesn't move anything — make a new task if you'll do more) and Drop (not doing it) —
used only for: how the calendar draws it (Done greyed and struck through, Delay struck through, Drop greyed), Stats' completion rate and Delay / Drop reasons, and pool counts (a Done item is one time done).
A plan's row has no status: its time is what counts, and its items carry the results.
The old Partial and Later both count as Delay; running setup with this `Code.gs` first backs up Tasks and then changes them to Delay;
old Done tasks with no time get one segment equal to their estimate (no clock times), so past numbers stay the same.
Each segment is written in the task's `Times` cell ("09:10-09:40 30m; 20m"), and Actual min is their sum; time on a task with no status yet already counts towards today.
Forgot the timer: type "Reading 14:00-15:10" in the add-task box (at least one time with a colon) and it's logged as a finished task; for another day, add it on that day in the calendar.
Started or stopped late: while timing, click "Since 09:10" in the bar to set the real start; the ⏱ next to Stop stops at a given time; for a recorded segment, open the task and click its times to change them — the same little form has **◆ Deep**, which marks the whole task as deep work (phone and computer).

**Chore key (same on computer and phone)**: a small round key at the top right of today's list starts timing housework; press again to stop. While timing, six emoji sort the segment —
🍳 cooking, ☎️ email / calls / messages, 🗃️ paperwork / filing, 🪪 IDs and other must-dos, 🏠 housework and tidying, 💭 thinking; tap again to clear; none = unsorted.
A day's housework is one Chores task (one more segment per press) and stays out of the normal list and off the calendar, since nobody planned it (its time still counts in a past day's bar, which is everything logged; tasks you schedule under Chores show as usual); segments are grouped by emoji into one line of chips ("🍳 40m ×3 · 8m = 48m"), and opening it shows each segment.

**Deep work (◆ Deep)**: tasks that need full focus can be marked Deep — ◆ Deep when adding a task, the ◆ next to Start in the bar (also while timing), or the editor on the computer.
Tick "Deep work by default" in a plan's editor and all its tasks (including automatic and past ones) count as deep; each task can still be changed.
Today's deep time is on the small label just under the dial; Stats has a Deep section, plus the thin outer ring of the pie and the last row of the timesheet.
To set yourself a target: Stats, under the pie → Adjust → Deep goal (hours per working day).

- `Stats`: pick a period (week / month / Season / year / Custom; it opens on Month each time), optionally only some projects or plans (tick several; none = everything, split by project), or only deep work. Two tabs:
  - **Time** (where the time went): at the top, time on Build as the page's main number, then how much of it deep, up or down from the previous period, and Build + Work + Chores together on the right (with their deep time per day, e.g. deep ~0.7h/d). Looking at this month (Month only), a goal follows it on a single underline: type this month's hours, leave or press Enter; a thin bar shows how much of it is done, with a tick where an even pace would be, and the gap shows how far ahead (+) or behind (−) you are against the goal spread evenly over the days gone by yesterday; it counts all of this month's Build, Work and Chores, whatever is filtered, and empties itself when the month turns; then daily bars (roughly how much was deep, with a soft electric-blue tide), a **24-hour pie** (under it, everything logged and untracked, each with a daily average),
    an **hours-of-the-week heat map** (weekday × 24 hours from 6am; a cell's colour is the project that mostly filled that hour — its own colour above 70%,
    otherwise a blend of the top two; hovering a weekday on the left shows that weekday's average day split by project; "Week by week" expands each week),
    **a typical day** (an average work day — Monday to Friday, not holidays or days off — and an average weekend day, from timed sessions only and only days with something timed:
    a 24-hour clock with one bar per hour, sleep and the commute as a grey arc, the daily total, and a list of what you usually do when, "some days" for the less regular bits),
    and a **timesheet** (project × day, grouped by week or month when long; the small triangle before a project opens its plans).
    The bars default to Build and the heat map to everything; both switch at the top right. Daily bars are lime (the total); charts split by project use each project's colour.
    Projects are always ordered Build, Work, Friends, Leisure, Fitness, Chores (on Projects, in menus, the pie and the timesheet).
    The pie is a percentage of each 24-hour day: clockwise from 12 o'clock the projects in their order, then sleep (fixed at 8h) and eating, cooking, dishes and showering (3h a day unless you change it), Everything else and Untracked; Leisure runs back from 12 the other way;
    a default 2h of housework each weekend goes into Chores (Adjust changes these numbers). The pie uses the dial's neon colours.
    Click a project's slice (or its row in the legend) and the whole page shows only that project, split into its plans — the same as picking it in the project menu; **Clear** under the pie goes back to everything.
    **On the side** (also in Adjust): one total per month — shows, novels and podcasts while working out or commuting. You can fill the previous two months, plus the current month in its last three days.
    Typing 0 counts as filled in (that month had none); an empty box means not filled in, and while last month is empty a red dot sits next to Adjust.
    It's spread over each day of that month. On the pie, Leisure ends at 12 o'clock on the left and On the side follows it as a glow in Leisure's colour, a streak of light sweeping down over Untracked;
    pick Leisure and each daily bar also sits on a still glow for it, with the line above giving logged + on the side in all and the real daily average. It never adds to any other total (it overlapped other things anyway).
  - **Plan** (how the plans went): how much got done, how good the estimates were, planned vs actual per day and per project, reasons for unfinished work, and each plan's times done out of its pool with the time spent on it

**Reading (computer and phone)**: the first time you open Reading (or Settings → Reading on the computer), paste the link to your reading log Sheet once; it's saved as you paste. The Sheet doesn't need to be public — it's opened with your own Google account.
The `Reading` page (the book icon at the top right on the phone) has two boxes at the top right:
- **Want**: things you want to read or watch. Enter a title, a type (the Sheet's tabs: Book, TV…), a vibe (🎉 fun / 😊 growth / 👀 curious) and a note,
  and Add puts it on the Sheet's **Want** tab (created if missing, with the headers Name / Type / Vibe / Note / Priority).
  **Priority** is how much you want it (a priority, not a deadline): `Soon` = within a year or two, `5 years` = within five years, or nothing. You can set it when adding;
  when your typing finds something already in Want, two small buttons beside it set or clear it. It's written to Want's Priority column, which you can also edit and sort in the Sheet
  (older Want tabs without the column get it added at the end the first time it's needed). With an empty title, the Finished box lists the Soon ones first.
- **Finished**: things you finished. Pick the tab, the sub-type (only when that tab's sub-type cells have a dropdown — Book's book / English…, Game's played / completed),
  year and month, whether it was worth it (🥰 growth / 🎉 fun / 💢 regret, optional), a note, and Log writes it on that tab: under the last dated row,
  with the month written the way that tab already writes it. Something from Want is one click away, and logging it removes it from Want (its note comes along);
  a name already at the bottom of the tab without a date gets its date filled in where it is. Values missing from a dropdown (say the new year isn't in the Year options yet) are never forced:
  the page says what's missing and logs it once you've added it in the Sheet. The etc tab isn't logged from here.

On the computer, the Reading page also has a **Rest of 2026** box on the far right (it follows the year): what you mean to read for the rest of this year. Clicking the field at the bottom lists Want first (Soon on top),
typing lists matches, clicking one adds it; Enter adds what you typed. Drag the handle on the left, or press Alt+↑ / ↓ on a row, to reorder; × removes (with undo).
Anything the reading log marks as finished this year under the same name is struck through with its month; unfinished ones from last year carry over, marked "from 2025". The list lives in 苦昼短's Settings and syncs.

**✨ on Today**: the ✨ key (far left of the add row on the computer, left of Spend on the phone) turns the add row into one line of text; Save sends it to a
**Manifest** tab in the reading Sheet (created if missing, headers Date / Text, newest at the bottom) with today's date. It's write-only: 苦昼短 never reads the tab back,
it isn't one of the reading tabs, and the line is kept on the device only until the Sheet has it (a small dot on ✨ means some are still waiting). Needs Code.gs from 2026-11-28.

Apart from these cells, nothing in the Sheet is changed or deleted.
Typing a title searches **every tab** (each tab's header row is the row that says Name, one entry per row below) and shows the tab, year and month, and emoji of matches;
an identical name (ignoring case, spaces and title quotes) isn't added again. The Sheet is read again every time Reading opens, so edits made in the Sheet are found.
You don't have to log here every time (computer): adding a task under Leisure lists Want under the title box too; when a task is marked Done and its name is in Want,
the row asks **Finished it?** — tap 🥰 / 🎉 / 💢 (or ✓ for no rating), then the sub-type for tabs like Book and Game, and it's logged on its tab with the task's month;
`Not yet` = not finished; that task won't ask again.
Offline, entries wait on the device and go out once you're back online.

**Meals**: in the spirit of meal kits like HelloFresh — no grams, no calorie numbers. Three tabs on the computer:
- `Groceries`: things you buy often, listed under each store (items indented beneath the store's name, with how many there are and how many are on sale or to check) — which store (Longo's / Farm Boy / Dodo / T&T / Eataly / Loblaws by default, or type your own), the price per purchase,
  **how many days one purchase lasts** (7 if empty), **energy level** (Low vegetables and fruit / Mid normal / High fried, fatty or sweet), and deals.
  Staples (oil, salt) stay off the shopping list. Deals run in rounds: weekly flyers are Every week, something on sale about monthly is Every 4 weeks,
  plus the date one round starts; rounds you haven't checked yet show on the Plan tab (the number next to Meals in the sidebar), and No deal or On sale… (sale price and end date) marks them as checked.
- `Boxes`: a Box = one meal = a few things, with amounts in words ("1 cup", "a handful"). Each Box can carry a type — Base (protein, veg, low-carb), Main or Bridge
  (something between meals, like overnight oats) — and a Portable tag (a small bag next to its name). Both are only labels: any Box can go in any meal. A box's level is set automatically:
  its heaviest item, one level lower if more than half is Low (staples don't count); or pick it by hand. Next to it, roughly what a day's worth costs (each item's price ÷ days it lasts, added up).
  Drag a grocery from the shelf onto a box to add it, or click the grocery for an "Add to…" menu of boxes.
  Drag an item inside a box onto another box to move it there (its amount goes with it), or back onto the shelf to take it out of that box.
- `Plan`: at the top, the **next shopping list** by store: what this week's days need ÷ how many days a purchase lasts = how many times to buy, at the sale price if the shop day is during a deal;
  tick what you bought, Have it for what's still at home (no cost), and add anything else by hand; Mark shopped counts everything unticked as bought. Ticks are remembered —
  a bag of rice that lasts 30 days won't show up again for the next few weeks. Below: this round's unchecked deals and the Boxes to drag;
  this week and next by day (from Friday, this week disappears and planning starts from next week). Each day is one row per meal, from **your day** in the gear:
  a commute day (the bus lit on that day in Calendar, or next to the date here) and a home day each have their own meals, every meal a time, a type and a few words on what it is
  (by default a commute day is 8:30 Base, 12:00 Main, 15:30 Bridge, 19:00 Base, and a home day 10:00 Base, 14:30 Main, 19:00 Base). An empty meal shows its type; hover a row for the words.
  Drag a Box onto a meal, or onto the date for the first empty meal that fits; click a Box chip for a "Put on…" menu of days, or click a day to choose meal by meal;
  drag a planned day onto another day to copy it (or open the day: Same as another day), or drag a single Box to another meal or day to move it, or back up to the row of Boxes to take it off; mark a day Not cooking.
  A Box planned at a time that isn't in that day's meals any more (the day became a commute day, or you changed a time) is shown in the meal that fits; it is saved there once you move it.
  Each week has a small Low / Mid / High bar, red when High goes over the limit. The four weeks after that are four boxes holding only "which Box × how many"; when one becomes next week, Fill empty days puts them on the empty days meal by meal, a Box of the meal's type first, then one without a type.
  The gear at the top right: shop day (like a cutoff: the last one on or before the week starts), most High boxes per week, weekly budget (blank = no comparison), and your day (the meals of a commute day and a home day).
  At the bottom, **To try**: dishes you had out and want to make yourself (name + note), as For meal prep (to become a Box) or Try once.
  Write them right there (paste several lines = several dishes; "dish — note" is split), or open a finished Leisure / Friends task on Today and add a few with `+ What I had`,
  which records where and when. `Make a box` = create a Box with the same name (the note goes into How to make it) and remove it from the list; for Try once, `Tried` when you've tried it. Computer only.
- `Restock`: non-food things to replace or refill on a schedule (vitamins, toothbrush heads, a phone) — price, how often (short form in the Every column: 3m, 2y, 3d, 1w), next date; Replaced moves it one cycle on;
  each has a mark: 🏠 household, 💅 clothes and skincare, 🩺 health, 💻 tech, 🎁 gifts, 🪐 other (unmarked = 🪐); the row at the top filters by mark, and Coming up follows the filter;
  Coming up at the very top lists what the next three months will cost, by month. Further down, **Buy once** is for one-off buys (a dress, a lamp): price and an optional date
  (with a date it counts in that month of Coming up, and after the date it's Overdue); Bought moves it into Bought (n) at the very bottom, and Put back brings it back.
  The right-hand column, **Big buys**, shows what each expensive thing (camera, computer, headphones) costs per day. Each has an emoji kind on the left (📷 camera, 💻 computers and tablets, 📱 phone, 🎧 headphones, 🔊 speakers, ⌚ watch, 💅 beauty treatments, 🪐 other; pasted English names like Camera work too); the highest cost per day is on top (RMB and CAD compared at the rate). Enter the currency it was paid in (RMB / CAD), the price and the purchase date,
  and a retired date when you stop using it (days are counted up to then, and it moves into Retired (n) at the bottom). The page shows one currency (CAD by default): the tiny `$` next to the title switches to `¥` and lets you type the rate (`1 CAD = 5 RMB`); another currency is one more line in `GEAR_CURS` in `js/meals.js`;
  the cost per day is shown in that currency with one decimal; anything still in use costing under $0.5 / ¥2 a day in its own currency is marked replace.
  The emoji gets a colour behind it: bright green if bought within 12 months, pale green within three years, nothing earlier. Restock dates don't show the weekday.
  `Paste` takes a whole block from a spreadsheet (with headers: Name, Category, Currency, Price, Purchase, Retired; no Currency = RMB), updating rows with the same name.
  Like everything else it's stored in the Settings tab (`meal-gear:…`), shared by phone and computer.
  The arrow left of the title (or swiping right on the panel with a trackpad or finger) folds the column away to the right, leaving a strip of emoji; the arrow or a swipe left brings it back. Folded or not is remembered on that device.
- Phone: the 🛒 in the top bar (number = items left to buy) opens the next shopping list with only the things to buy (no prices or notes), to tick off in the store. Everything else about meals is computer only.
  The first time, Start with examples shows what it looks like (a few Toronto stores, rough CAD prices); one click on the Groceries tab removes them.

**Phone**: see tasks, time them, mark results, add tasks, add to the reading log, look at your Mindmap boards (the branching icon in the top bar). The top row is the five days before and after today, all on one screen; tap a day to see it. Buttons have generous tap areas while the list stays compact, and Drop sits apart from Done and Delay. The bar at the bottom stays one short line (the task, how long so far, Stop — or Start). Tap a task and it grows into a sheet with room for the whole name, ⏱ (when it started; tap to change when it started or stopped), ◆ Deep, × to discard, and Stop or Start on the right; swipe it down or tap elsewhere to shrink it back. "+ time" sits after a task's time slots, so Done / Delay / Drop stay on one line.
Only the opened row has Done / Delay / Drop (other rows just show their status on the right); after Done you enter how long and when it ended, Delay and Drop ask for a reason;
a plan is one row with its items under it, ticked the same way; picking from the pool and moving things between days happen on the computer;
press and drag the minutes on the left to reorder (the phone has no ↑ ↓; the computer keeps them, plus Alt+↑↓); add tasks at the bottom of the list ("Gym 40" — a trailing number is minutes). The project is a small chip; tapping it opens a dropdown of projects with their plans.
**Spend** at the bottom right of the add-task box records a transaction (see Spending below); to its left, in grey, what's left of this month's budget (`$1,356 left`; still grey at $0, only past the budget does it turn red); under them, very faint, the balance from Spending's All years (`Balance since 2017 +$12,345`: every record up to today, in the currency you view, at today's rates). Planning and settings happen on the computer.

**Spending (phone and computer)**: records are kept on the device; paste a spending Sheet link in Settings on the computer and it syncs with that Sheet, and both sides can add and edit.
- Phone: pull down from the top of Today (with the page scrolled to the top) — a drop grows under the Dynamic Island; at about 90px the neck snaps and the "+" turns blue, and letting go drops the panel like a curtain
  (with a small bounce at the bottom). It stops at about 94% of the screen with a hem of a few soft waves along its lower edge; scrolling the list makes the waves drift and sway before settling. Tap the strip of Today still showing below (or the hem),
  or push the small bar at the bottom up, and the curtain rises again (if you added anything, the island shows today's total for a moment).
  Like the rest of the app it follows day and night (6am and 6pm): black at night, white paper by day, the same colours as Spending on the computer.
  Under the period title: that period's spent and income; the line shrinks a little rather than cut off digits. What's left of the budget is the Budget Left card on the charts (its number a size larger, in light blue), for the period you're looking at.
  Inside: Year / Month / Day, a draggable bar timeline, category chips, the list (tap to edit, swipe left to delete) and suggestions, with a round **+** at the bottom right to add a transaction.
  The bars include records dated ahead (upcoming), drawn like any other. A bar is orange only when over budget: a month or year over its budget, a day once the month's budget has run out by then
  (a day bigger than the daily share isn't orange).
  To add a transaction from Today, tap **Spend** at the bottom right of the add-task box: the entry sheet rises from the bottom without the curtain — expense / income, category, date (today), note, currency
  and a large number pad that also takes `12.5+8`. After Add it slides away, the island shows today's total for a moment and the toast has Undo; tapping the dimmed page or ✕ closes it without saving.
  The + in the panel and tapping a record in the list open the same sheet.
  The chart icon at the top raises the charts to half height (the period and timeline stay visible); drag up for full height, down to close.
- Computer: Spending is one large board laid out like a web page — translucent black at night, white paper by day like the other pages: the period and sync status at the top, with Month / Year, ‹ Now ›, search (`/`), the currency to show totals in, the gear and `+ Add` (N) on the right;
  a row of numbers below (Budget left first, as on the phone — the money left and the share left, like `$1,512.34 · 69%`, its type shrinking when the cell is narrow — then Spent, then Income and Balance sharing the last cell; the big numbers are the whole period, records written down early included, a mid-month salary too. Budget left and Spent each have a thin line that reads speed: its ends are the lowest and highest of the previous six months up to the same day, the tick in the middle is the usual (the middle of those months), the dot is this month until today (records written down early left out); under it "Faster than usual", "Usual pace" or "Slower than usual" (for a period that's over, "Usual ~…" for a whole month). Hovering the line gives the numbers, like `So far $2,290 · usually ~$2,140 by the 15th · last 6 months $1,970–$2,330`. Income and Balance have no line); then the chart and the transaction table on the left (a month is grouped by day; a year and search results by month),
  and By category on the right (click one to show only that category). `+ Add` opens a row under the header to type straight in (Tab between fields, Enter saves and closes the row, Esc or clicking outside an empty row closes it; N again for the next one). Click a row in the table to edit it in place; hovering shows Edit / × (both can be undone).
- **All years** (computer, the third switch after Month / Year): every year on one chart, for how the money went over the long run. Nothing on the chart is an amount: each year is first put into **2021 money** (inflation, 4% a year unless a year is set otherwise), converted at **fixed rates** (1 HKD = 0.9 RMB, 1 AUD = 1 CAD = 5 RMB by default — fixed so exchange-rate swings don't look like your money changing), then drawn as a multiple of **what a year cost in 2021** (×1 = 2021's spending; 2021 is the first full year living on your own).
  One centre line: above it each year's **income** is a gray column (dark gray by day, light at night), below it each year's **spending** is a blue one, and the **balance** (income minus spending) is a smooth teal line with a pencil texture through every year, above the centre line when you saved and below it when you spent more than you earned; only the latest year's balance is written beside its dot. Everything is on one scale (×1 = 2021's spending), with the multiples on the left. Years before 2021 are lighter and their stretch of line is dashed, since rent wasn't recorded then (they look better than they were). Under each year, in grey, the inflation used that year. The background is shaded by where you lived (Australia 2017, Hong Kong 2018–2019, mainland China 2020 to August 2023, Canada since September 2023, by default).
  Rest on a year (or Tab onto the chart and use ← →) for the real amounts in the currencies they were in (a balance per currency, like `+¥24,520 · −$8,760` the year you moved), the multiples, and how much inflation adjusted them.
  Above the chart, **Balance since 2017** (from the first record): everything recorded up to today, income minus spending, converted into the currency the page shows (`CAD ⌄`) at today's rates (Settings → Currency) — the plain amount, not adjusted for inflation — with income and spending in small type under it.
  A new year adds itself: once its first record is in, the chart gets another column and the columns narrow to fit (records written down early for next year wait until it begins); the current year is marked "so far" in the hover card.
  The gear's **Years** tab holds the base year, the default inflation, one row per year (where you lived, that year's inflation, and optionally the year-end total of every account, shown when you rest on that year), the places (one line per move: `2018 Hong Kong HKD`) and the fixed rates. **Records in each place** lists, for each place, how many records are in which currency; records typed in that place's money but saved as another currency (say Hong Kong amounts saved as CAD) are fixed with one button — only the currency label changes, not the amounts (undo in the toast). The settings are stored in the main Sheet's Settings as `spend-years`; the records come from the ledger.
- **Charts (phone and computer)**: the line is spending added up day by day, House on the day it was paid — the month chart and the year chart alike, so each payment is a step; in the year chart, months not recorded yet assume
  the latest month's House on the 1st. Past today the dashed trend goes day by day: records written down early (insurance due on the 23rd) count only on their own day, so the trend turns a corner there, and the rest grows at the pace so far (House left out of the pace). The shaded areas are House and the budget (House plus each day's share of the rest). Tap or click the part above House to see only the other spending
  against the budget minus House (the title or a line under the chart says so); tap anywhere to go back. The charts always open showing everything.
  The dot that reads the line is blue, and orange only once the spending has passed the budget (the month's; in the year chart, the budget up to the end of that month).
  Orange means over budget and nothing else: a negative balance or spending faster than usual isn't orange (the speed lines under Budget left and Spent mark it, in blue).
- **Currencies**: each record keeps the currency it was paid in (CAD, RMB, USD, EUR, GBP, JPY, HKD). Pick it next to the amount; new records keep using that currency until you change it (per device).
  Totals, charts, categories and the budget are shown in one currency — CAD by default, switchable per device (the `CAD ⌄` next to the totals). Rows show the original amount with the converted one underneath.
  Rates are in Settings → Currency (`1 CAD = …`): type them, or Use today's rates to fetch the European Central Bank's (via frankfurter.dev, only when you ask, or once when you first pick a currency with no rate). A currency with no rate yet uses a rough one, marked "rough". Budgets are set in CAD.
- Settings: the gear on the phone, a 苦昼短 dialog on the computer — Budget (from a month on, per month), Categories (add, rename, hide; unused ones can be deleted; on the computer also base / not in budget), Currency, Years (computer, for All years), Export (.md), Import a month. Big numbers show the cents a size smaller.

**Quarter sheet**: paste your quarter Sheet's link in Settings → Quarter sheet (one tab per quarter, named `2026 Q4`). From the day you paste it, two cells are filled every day (earlier days are left alone):
`progress` = hours actually spent that day on projects that count towards progress × 10, `focus` = that day's ◆ Deep hours ÷ 10 (rounded to whole hours).
The columns that can't be worked out (scores you give yourself each day) are set up under Daily scores on the same card: one line per column, `header as in the Sheet · what it means · usual range · steps "number + a few words"`,
for example `gym · moving · 3–15 · 3 stayed in · 5 usual · 8 walk out`. From the day those lines are written, the right side of Today on the computer has a box each day: each column shows its name and a number field (you can type in it),
with the steps below — clicking a step fills in its number; a note field at the bottom. Once every column is filled it folds into a one-line summary; Edit opens it again. It writes the columns with the same names and the `note` column on that day's row.
Period at the top right of the box writes `period` into that day's note (in front of anything already there, as `period+trip`) and lights up red; clicking it again takes the word out. Typing `period` into the note lights it up the same way.
Past days in the calendar that aren't fully scored have a red dot by the date.
No other cells are touched.
Which projects count towards progress, and which count as growth (all / only Deep; the rest is Relax), are ticked in Settings → Projects;
if last week's growth or Relax time was too little or too much, the right side of Today says so (the four thresholds are there too).

**Storage**: Settings → Storage shows how much this device holds and, at the recent rate, how long it will last; Today warns two weeks before it might fill up.
Then use Archive: tasks before January 1 of last year move to the Sheet's Archive tab (still viewable there), freeing room on the device.

**Today's progress bar**: one segment per task, recorded time only — solid = recorded, zebra stripes = still to do; tasks marked Done / Delay / Drop keep only the recorded part.
Optional tasks carry an Optional label; at night they also sit on a faint leopard print.

**Day / night**: the small ball at the top left (next to the date on the phone) is the sun by day and the moon at night; click to switch. Normally it follows the clock: day from 6am, night from 6pm local time; a click holds until the next six o'clock, then it follows the clock again.

**Small things that sometimes pass over the background**: a plane every three to five minutes — by day a dark-blue dot with two contrails drawn in pencil, broken where it passes through cloud (the plane fades for a second or two there), a blinking red-eye flight at night; every ten minutes or so, something seasonal drifts down by day (new leaves in March–April, carnations May–August, maple leaves September–November, snowflakes December–February; with wind, one or two spin) and a meteor shower falls at night; every six to ten minutes a wide, low tide rolls in from the bottom right and back out, glowing at night. They each keep their own schedule, so they can overlap. On the phone there's only the tide. Turning off Sparkles in Settings → Look stops all of them.

**When the computer or phone is set to reduce motion** (a system accessibility setting), 苦昼短 holds still: no springs, title decoding, moving waves, red pulse or edge glow. To keep them anyway on that device, tick Settings → Look → **Keep animations when the system asks for reduced motion**.
Cards, the sidebar and the bars are translucent (lightly frosted by day), so the sky, clouds, star glints and these things show through; the phone shows the whole sky too.

**What's where in the Sheet**: Tasks / Projects / Items and a few more tabs are visible (plus Archive once you've archived). Tasks' `Group` column = the project a task belongs to
(it can belong straight to a project with `Project` left empty). Each row of Projects is a plan: `Group` = the project,
`Project` = the plan's name, `Kind` is Regular for every plan (older Total plans were moved over), `Place` is Auto for fixed weekdays and Pool otherwise, `Start` / `Deadline` its dates,
and the hidden `Rule` column holds the weekdays, about N a week, Notes and each pool item's settings (times, a week, note, Later, month), and `months` when Items have a month is on. Each row of Items is a pool item (name, section in `Module`, about how long in `Est min`).
A plan's row for a day is the task with no Item ID (new ones have IDs starting `pd:`); an item dragged onto a day is a task with that Item ID, and the steps of an older one are `- [ ]` / `- [x]` lines in its Description;
the day a device switched to this way of planning is `lists-from` in Settings (unticked items go back to the pool only from then on); automatic task IDs start with `rt:` (fixed weekdays) or `au:` (old daily shares);
timer records are in Tasks' `Times` column, deep work in `Deep` (ticked = yes, editable in the Sheet);
the running timer, per-day capacity changes, commute days, the reading Sheet link, the pie defaults and the deep goal (`life`) are in the (hidden) Settings tab.
The project list (names, colours, progress / growth) is `groups` in Settings; goals are one row each, `goal:<id>` (`up` is the parent goal, `by` the projects `g:name` / plans `p:id` serving it),
the old North star paragraph is still `north-star` (no longer shown), canvases (Mindmap boards and Ecosystem pictures) are `board:<id>` with the canvas itself split into `board:<id>#0`, `#1`… (a Sheet cell holds at most 50,000 characters), Reading's rest-of-year list is one row each `read-plan:<id>`, the weekly thresholds `weekly`, the quarter Sheet link `quarter`, the daily score columns `scores` (each day's scores one row each, `score:<date>`),
and the spending exchange rates `spend-fx`, the All years settings `spend-years`.
Meals are in Settings too, one row each: `meal-ing:` groceries, `meal-box:` meals, `meal-week:<first day of the week>` what's planned / bought that week, `meal-prefs` settings (`meal-pack:` is the old Day pack, expanded into Boxes when read).
Spending has its own Sheet: Transactions (Date, Kind, Category, Note, Amount, Currency — blank means CAD — plus hidden ID / Updated / Synced), Budgets, Categories and a hidden Deleted tab.

## How syncing works

- Every record has an ID and a modified time; when two devices change the same record, the later change wins
- Changes are pushed 2.5 seconds after you make them (spending: 0.6 seconds), again when you leave the page or lock the phone (spending included), and everything syncs again when you come back to the page or the window, reconnect, or on a timer while the page is showing: every 10 seconds in the few minutes after you've touched the keyboard or mouse, every 30 seconds otherwise.
  A sync that brings nothing new doesn't redraw the page
- The script keeps a stamp per tab (when it was last written, in Script Properties). A poll that pushes nothing is answered from the stamps alone — no tabs opened, no lock taken — and a pull only reads
  the tabs written since the device last asked. That's what makes the 10-second timer affordable
- Spending rides along only when it's needed: something waiting to go, the spending page open (the phone's pull-down or Spending on the computer), or 10 minutes since it last came in;
  opening it asks right away. The whole ledger is compared once a day (it used to be every half hour, a few hundred KB each time). The script remembers when it last wrote the
  spending Sheet, so a check with nothing new answers without opening that Sheet; rows typed straight into the Sheet come in with the daily full check
- Everything is saved on the device first, so it works offline and goes out once you're back online
- Edits typed straight into the Sheet count too: an installed onEdit trigger (created by `setup`) stamps the rows you touch, and devices pick them up on their next poll.
  New rows you add by hand get their ID and stamp on the next sync. If the trigger is ever missing, "Reload everything from the Sheet" in Settings still brings everything in

### If the data ever goes wrong

Last-writer-wins has no undo across devices: if bad data syncs out, every device happily keeps it. The way back, in this order:

1. Close the page on every device first (phone included) — an open page would push the bad rows right back.
2. In the Google Sheet: File → Version history → restore the version from before things went wrong.
3. On each device, drop the local copy so the restored Sheet wins: open the page, and in Settings use "Reload everything from the Sheet" — but note it keeps unpushed local changes, which is exactly what you don't want here. So on the computer, clear the stored copy first (DevTools → Application → Local Storage → delete `kuzhouduan-v1`), then reload; on the phone, remove and re-add the site, or clear its website data.
4. Open devices one at a time and let each finish its first sync before the next.

A cheap habit that makes this painless: once a month or so, File → Download the Sheet as .xlsx and keep it somewhere safe. That also covers the day the Google account itself has a problem.

## Development

Plain JavaScript (ES modules), no build step, no npm. Local preview:

```bash
python3 -m http.server 8000
```

then open http://localhost:8000. All tests (the planning engine, stats, repeats, meals, spending, and `Code.gs` against a fake Sheet):

```bash
node --test test/*.test.mjs
```

To try syncing against a fake Sheet: `node tools/fake-sheet.mjs` starts one at http://127.0.0.1:8002/exec
(secret `CHANGE_ME`; it first upgrades an old-style Sheet with the main branch's `Code.gs` and creates some previous-version data, then runs setup with the current `Code.gs` —
just like a real upgrade from the previous version; it also has a fake reading Sheet (several tabs, header rows at different heights), link `https://docs.google.com/spreadsheets/d/FAKE-READING-0000000000000000/edit`). `python3 tools/serve.py .` (or `node tools/serve.mjs .`) serves the page without caching (port 8000);
`HOST=0.0.0.0 node tools/serve.mjs .` makes it reachable from a phone on the same Wi-Fi at `http://<your computer's IP>:8000` (the service worker doesn't run over plain http on the LAN, which doesn't matter for looking).

Screenshots: `node tools/look.mjs` starts the page and the fake Sheet itself and uses Playwright to capture the usual pages (phone 390×844, computer 1440×900, narrow computer 1000×760, day and night),
then lists console errors and phone inputs under 16px (iPhone zooms in on those). `--only today,spending` takes only shots whose names contain those words; `--worst` adds extreme data
(very long names, a column full of goals, huge amounts); `--out <dir>` says where the pictures go. Install Playwright first (`npm i -g playwright`, then `npx playwright install chromium`); the global install is preferred over any other copy found higher up the folder tree.

Skills for coding agents are in `.claude/skills/`: `look` (the screenshot pass above), and, from other authors under MIT with their licences alongside, `mobile-native`, `break-ui`, `animation-performance` and `web-interface-guidelines`. Where any of them disagrees with `DESIGN.md`, `DESIGN.md` wins.

Fonts (Unbounded, Space Grotesk, JetBrains Mono) are in `fonts/` under the SIL Open Font License, with the licence in the same folder.
