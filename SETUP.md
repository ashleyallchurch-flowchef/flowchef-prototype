# FlowChef — setup guide

This is written for a non-technical owner. It assumes you can copy/paste
and click buttons, nothing more. Come back to this file after each stage —
it grows as more of the app gets built.

## What's in this repository

- `index.html` — the original design prototype. Untouched, kept as a
  visual reference. Not used by the real app.
- `app/` — the real, deployable app (React).
- `supabase/schema.sql` — the database structure. You run this once.
- `netlify.toml` — tells Netlify how to build and deploy the app.

## One-time setup

### 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com), sign up, and click "New project".
2. Pick any name (e.g. "FlowChef") and a strong database password — save
   that password somewhere safe, you likely won't need it again but it's
   good to keep.
3. Wait a minute or two for the project to finish setting up.

### 2. Create the database structure

1. In your new Supabase project, click **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Open `supabase/schema.sql` from this repository, copy its entire
   contents, and paste it into the SQL Editor.
4. Click **Run**. You should see "Success. No rows returned." If you see
   a red error instead, stop and get in touch rather than running it again
   (running it twice will complain that tables already exist).

This creates all the tables FlowChef needs and locks them down so team
members can only ever see their own information.

### 3. Create your first manager login

1. In Supabase, click **Authentication** in the left sidebar, then **Users**.
2. Click **Add user** → **Create new user**.
3. Enter your email and a password. Untick "Auto Confirm User" is fine to
   leave ticked — that skips needing to click a confirmation email.
4. Click **Create user**.
5. New users default to "team_member". To make yourself a manager: click
   **Table Editor** in the sidebar → **profiles** table → find your row
   (matched by your email) → click into the `role` cell → change
   `team_member` to `manager` → press Enter/save.

You now have one manager login. Repeat step 3 (only) for each team member
you want to give a login to later — they'll default to team_member, which
is what you want for kitchen staff.

### 4. Connect the app to your Supabase project

1. In Supabase, click **Project Settings** (gear icon) → **API**.
2. Copy the **Project URL** and the **anon public** key.
3. In this repository, go into the `app` folder and copy `.env.example`
   to a new file named `.env` (same folder).
4. Open `.env` and paste your Project URL and anon key in place of the
   placeholder text.

`.env` is never committed to git (it's in `.gitignore`) — it's just for
your own machine/deployment, and it's safe because the "anon" key is
designed to be used from a browser; the database's row-level security
rules (from schema.sql) are what actually protect the data.

### 5. Run the app locally

You'll need [Node.js](https://nodejs.org) installed (the LTS version).
Then, in a terminal, from the `app` folder:

```
npm install
npm run dev
```

This prints a local address (usually `http://localhost:5173`). Open it in
your browser.

## How to test Stage 1

1. Run the app locally (above) and open it in your browser.
2. You should see a **Sign in** screen, styled like the rest of FlowChef.
3. Sign in with the manager account you created in step 3. You should land
   on an "Overview" page that says you're signed in as a manager, and the
   sidebar shows all six sections (Recipes, Menu builder, This week, Staff
   allocation, Supplier orders, plus Overview) — clicking the ones other
   than Overview shows a "not built yet" placeholder, which is expected.
4. Click **Sign out** in the bottom-left. You should land back on the
   sign-in screen.
5. Create a second Supabase Auth user (repeat step 3, but don't change
   their role — leave them as `team_member`), then sign in as them. You
   should see only one sidebar item, **My week**, and a page confirming
   you're signed in as a team member. This proves the two roles genuinely
   see different things, not just a UI toggle.
6. Try visiting a manager-only address directly while signed in as the
   team member — e.g. type `/staff` at the end of the URL. You should be
   bounced back to "My week", not shown the staff page.

If all six of those work, Stage 1 is solid and we can move on to Stage 2
(recipes/dishes).

## How to test Stage 2 (Recipes)

Optional first step: in Supabase's SQL Editor, run
`supabase/seed_example_dishes.sql` to load the same 7 example dishes the
original prototype started with. This just gives you something to look
at — skip it if you'd rather start from an empty library.

1. Sign in as your manager account and click **Recipes**.
2. If you ran the seed file, you should see 7 dish cards (lamb shoulder,
   tomato salad, etc.), each showing course, station, prep time, cost and
   allergens — compare against the original prototype's Recipes page,
   they should look identical.
3. Click **+ Import recipes**. Paste this into the "Or paste a recipe" box:
   ```
   Heritage Tomato Salad
   Ingredients:
   300g heritage tomatoes
   125g burrata
   20ml basil oil
   ```
   then click **Parse text**. A review card should appear showing the
   guessed course (Starter), station (Cold larder), a food cost, and the
   ingredients as pills.
4. Change the course dropdown, edit the cost, then click **Add to
   library**. The card should disappear from the review queue and a new
   dish card should appear in the grid below.
5. Refresh the whole page. The new dish should still be there — this is
   the actual proof it's saved in the database now, not just in the
   browser's memory like the old prototype.
6. Sign out, sign in as a team member account, and confirm **Recipes**
   doesn't even appear in their sidebar.

If all of that works, Stage 2 is solid and we can move on to Stage 3
(menu builder).

## How to test Stage 3 (Menu builder)

You'll need at least one dish in each course (Starter, Main, Dessert) in
your recipe library for this to be worth testing — use the seed file
from Stage 2 if you haven't added your own yet.

1. Sign in as your manager account and click **Menu builder**.
2. Click a Starter, a Main, and a Dessert from the grid at the top. Each
   should get a green "In menu" tag, and the "Set menu" card on the left
   should fill in with the three dishes and a running food-cost-per-cover
   total.
3. Click **Remove** on one of the three — it should clear back to "Click
   a dish above to add".
4. Change the **Covers** number, then refresh the whole page — the new
   number should still be there (this is the database saving it, not
   just the browser remembering it).
5. Open the app in a second browser (or a private/incognito window),
   sign in as the same manager, and check the menu you built is showing
   there too — this proves it's shared, not per-browser.
6. With all three courses filled, click **Print breakdown sheet**. Your
   browser's print preview should show a clean sheet with each course's
   plate breakdown — this is the same printable sheet the prototype had.

If all of that works, Stage 3 is solid and we can move on to Stage 4
(events, services and the weekly calendar).

## How to test Stage 4 (Events & calendar)

Optional: run `supabase/seed_example_events.sql` in the SQL Editor
(after `seed_example_dishes.sql`, since these events reference those
dishes by name) to load the prototype's original 2 example events.

> This stage originally introduced "standing services" — a repeating
> weekly slot with one fixed menu, shown on the Calendar as a forecast
> alongside real events. That feature has since been retired and
> replaced by **Contracts** (a more general rotating menu cycle, not
> limited to a single week) — see "How to test Contracts" and "How to
> test contracts feeding into the resolved week" further down. The
> steps below now cover just one-off events and the Calendar.

1. Sign in as manager, click **This week**. On a fresh database you'll
   see four tabs: Events, Calendar, Contracts, Brigade plan, Station
   view — Brigade plan and Station view are still "not built yet"
   placeholders until Stage 6.
2. On **Events**, paste this into "Or paste an event sheet":
   ```
   Lindfield Corporate Dinner
   Date: 2026-07-02
   Time: 19:00
   Covers: 45
   Dietary: Gluten free x3
   Menu:
   Heritage tomato salad
   Pan-seared sea bream
   Cheese board
   ```
   Click **Parse sheet**. You should see a review card with the date/time/
   covers filled in, "Heritage tomato salad" and "Pan-seared sea bream"
   as matched dishes, and "Cheese board" flagged as unmatched (there's no
   dish by that name in the library).
3. Click **Add to this week** — it should appear in the events list
   below, sorted by date among any other events.
4. Click **Calendar**. You should see all 7 days of the week the event
   falls in, with the event showing on its correct day.
5. Refresh the page entirely — the event should still be there.

If all of that works, Stage 4 is solid and we can move on to Stage 5
(staff allocation, holidays and conflict detection).

## How to test Stage 5 (Staff allocation, holidays & conflicts)

You'll need at least two Supabase Auth users for this (see "Create your
first manager login" above) — one manager, and at least one more person
left as the default `team_member` role, so there's more than one row in
the rota.

1. Sign in as manager, click **Staff allocation**. You should see one row
   per person who has a login, a column per day this week, each starting
   ticked "Off".
2. Untick "Off" for someone on a day that has an event (use the event you
   added in Stage 4 testing). Two time fields should appear, defaulting
   to 09:00–17:00.
3. Under **Skills**, click **Edit skills** on that same person's card.
   Tick a skill matching one of your event's dishes' stations (or type a
   new one and click **Add**), then **Save**.
4. Refresh the page. If that person's shift now covers the event's
   time, and their skill matches the dish's station, scroll to
   **Conflicts this week** — it should say "No conflicts found".
5. Now tick "Off" for that same person on that day again. Refresh —
   **Conflicts this week** should now show a "Not rostered" conflict for
   them, referencing the event.
6. Under **Holidays**, use "Log a holiday" to book that same person off
   for a date range covering the event, then Log it (it saves as already
   approved). Refresh — the conflict should switch to "On approved
   holiday" instead.
7. Sign in as the team member account in a second browser/incognito
   window, and confirm **Staff allocation** doesn't appear in their
   sidebar and isn't reachable by typing `/staff` in the address bar.

If all of that works, Stage 5 is solid and we can move on to Stage 6
(brigade plan, station views and printable mise en place sheets).

## How to test Stage 6 (Brigade plan, station view & printing)

This one depends on the skills you set up in Stage 5 testing — a dish's
station (Recipes) needs to match a person's skill (edited via Table
Editor, see Stage 5 above) for anyone to be assigned.

1. Sign in as manager, click **This week** → **Brigade plan**. You
   should see one card per person who's been matched to a station this
   week, each listing which event/dish they're covering, and a "Needs
   cover" section for any dish whose station nobody has the skill for.
2. Click **Station view** — the same week's ingredients, grouped by
   station instead of by person, with quantities scaled by covers (e.g.
   300g per cover × 90 covers = 27,000g).
3. Click back to **Events**. Tick one or more events' checkboxes (or use
   "Select all events"), then click **Print mise en place sheets** in
   the top-right. Your browser's print preview should show one page per
   day, with a column per chef listing their scaled ingredients as a
   checklist, and a shaded "Needs cover" column for anything unassigned.
4. Confirm the counts/quantities on the printed sheet match what you saw
   in Brigade plan and Station view — they're built from the same
   underlying calculation.

If all of that works, Stage 6 is solid and we can move on to Stage 7
(team-member personal logins — wiring up "My week").

## How to test Stage 7 (My week)

**One-time database update first.** While building this stage I found
that a team member's "My week" needs to compute the exact same task
assignment the manager's Brigade plan shows — and that only works if
their login can read the whole team's names/skills, not just their own.
Before testing, open Supabase's SQL Editor, paste in the contents of
`supabase/migration_2_profiles_readable_by_team.sql`, and click Run.
(If you're setting this up fresh rather than following along stage by
stage, `schema.sql` already includes this — skip the migration file.)
This doesn't change who can edit anything, only who can see the roster.

1. Make sure the team member account you've been testing with has a
   skill set (Stage 5, via **Edit skills** on their Staff allocation
   card) that matches a dish on one of this week's events, and a shift
   on that day.
2. Sign in as that team member. You should land straight on **My week**
   — it's the only thing in their sidebar.
3. **My shifts** should show their own week, matching what you set in
   Staff allocation. **My mise en place this week** should show only
   their own task(s) — compare against Brigade plan in the manager view
   to confirm it's the same assignment, just filtered to one person.
4. Use **Request time off** to submit a date range. It should appear
   under **My holidays** immediately, marked "pending".
5. Sign back in as the manager, go to **Staff allocation** → **Holidays**
   — the same request should now be visible there, pending approval.
   Approve it.
6. Sign back in as the team member and refresh — the request should now
   show "approved".

If all of that works, every stage is built. FlowChef now has persistent,
shared, role-separated data instead of the prototype's in-browser-memory
state — see the "Deploying" section below to put it live.

## Menus & contract catering

FlowChef was extended with reusable, named menus (for everyday kitchen
use, not just one-off events) and "contracts" — an ongoing client/site
fed off a rotating menu cycle (e.g. a canteen on a 4-week rotation),
generalizing what standing services used to do. Standing services
themselves have now been retired in favour of contracts.

**If you're setting up a brand new project**: `schema.sql` already
includes menus and contracts (and never creates the old standing
services / menu draft tables) — you don't need to run any of the
migrations below, and you can skip straight to "How to test the
rebuilt Menu builder".

**If you built along stage by stage from an earlier point** and your
database still has the original schema, run these two migrations in
the SQL Editor, in order:

1. `supabase/migration_3_menus_and_contracts.sql` — adds the new
   menus/contracts tables and copies your existing standing services
   and current menu draft into the new shape. Non-destructive: it
   doesn't remove or change anything existing.
2. `supabase/migration_4_retire_standing_services.sql` — once you've
   confirmed in the app that everything migrated correctly (your old
   standing services show up as contracts, your menu draft shows up as
   a menu), this drops the now-unused `recurring_services`,
   `recurring_service_dishes`, and `menu_draft` tables, and the
   `events.source_pattern_id` column. This one IS destructive — don't
   run it until you're sure you don't need the old data any more.

## How to test the rebuilt Menu builder

**Menu builder** (sidebar, manager only) now works over reusable, named
menus instead of one anonymous draft. `lib/menuDraft.js` and the old
draft UI are gone — this is what replaced them.

1. Open **Menu builder**. You should see a list of menu cards, not a
   single 3-course form. If this is a fresh database, the list starts
   empty — create one with the form at the top (give it a name, pick
   **Set menu** or **À la carte**, click **+ New menu**). It should open
   straight into edit view.
2. In edit view, use **+ Add section** to add a few sections — unlike
   the old Starter/Main/Dessert slots, sections can be named anything
   (e.g. "Sides", "Sandwiches", or just "Dishes" for an à la carte menu).
3. Click dishes in a section's pill picker to add/remove them from that
   section — toggling updates the cost total immediately.
4. Toggle the menu type between **Set menu** and **À la carte** and
   confirm the cost summary label changes accordingly ("Food cost per
   cover" vs "Combined food cost (all dishes on this menu)").
5. Rename the menu (the title is an editable field — click away to
   save) and rename a section the same way.
6. Click **Print breakdown sheet** — it should open the browser print
   dialog with every dish's components grouped by section, same style
   as the other printable sheets in the app.
7. Go back to the list (**← All menus**) and confirm your new menu
   shows its correct type, section count, and cost. **Delete menu**
   from edit view should remove it from the list.

This stage doesn't yet touch events, contracts, or the calendar — those
are still being built next. Existing events and standing services are
untouched.

## How to test Contracts

**Contracts** is a new tab on the **This week** page (next to "Standing
services", not replacing it yet). This is where a rotating menu cycle
for an ongoing site gets built — e.g. "Acme Corp canteen, 120 covers,
7-day cycle starting Monday 1 Jan, serving Sunday lunch on Mondays and
Tuesdays, Bar snacks on Thursdays."

1. Open **This week** → **Contracts**. Create one with the form at the
   top (name, default covers, cycle length in days). It should open
   straight into edit view with an empty day-by-day grid.
2. Build a couple of menus first in **Menu builder** if you haven't —
   the day dropdowns in a contract's cycle pull from that same list.
3. In edit view, pick a menu from each day's dropdown. The card should
   immediately show that menu's type and cost underneath. Picking
   "— none —" clears that day.
4. Change **Cycle length (days)** — e.g. from 7 to 14 or 28 — and
   confirm the grid grows/shrinks to match, with day labels switching
   to "Week 2 · Mon" style for anything longer than 7 days (for 7 or
   fewer, it's just Mon–Sun).
5. Change **Cycle start date** and confirm it saves (the date field
   should keep showing your chosen date after you click elsewhere —
   this took a small fix, since the browser doesn't always apply
   React's initial value to `<input type="date">` correctly on the
   first render).
6. Go back to the list (**← All contracts**) and confirm the card shows
   the right cycle length, default covers, and an "N/total days
   assigned" pill. **Delete contract** from edit view should remove it.

This stage builds the contract itself; the next stage wires it into the
Calendar, Brigade plan, Station view, and staff conflict checks.

## How to test contracts feeding into the resolved week

Calendar, Brigade plan, Station view, Staff allocation, My week, and
Overview all resolve contracts into the week they show: for each day of
the week being shown, work out that contract's day-position in its
rotation (counting from its cycle start date), look up which menu is
assigned to that position, and — if one is — add a virtual entry for
that contract with that menu's dishes, scaled by the contract's default
covers. This replaces what standing services used to do (see "Menus &
contract catering" above for the retirement migration).

1. In **Contracts**, make sure a contract has at least one menu assigned
   somewhere in its cycle (see the previous section).
2. Go to **This week** → **Calendar**. A day whose cycle-position has a
   menu assigned should show the contract's name and covers, tagged
   **Contract**.
3. **Brigade plan** and **Station view** should include that contract's
   dishes in their totals — station groupings and scaled ingredient
   quantities should reflect the contract's covers, same as any other
   event.
4. **Staff allocation** → **Conflicts this week** should flag anyone
   assigned to a contract day who isn't rostered on, same as it already
   does for one-off events.
5. **Overview**'s "Events this week" count and "Coming up" list should
   include the contract's day(s); a team member's **My week** should
   show their own tasks from a contract day the same way it shows tasks
   from any other event.
6. Change the contract's cycle (swap which menu plays on a day, or
   change the cycle length/start date) and refresh — the Calendar entry
   should update to match immediately, since none of this is stored
   anywhere except the contract's own cycle definition.

## How to test the standing services retirement

Standing services (the "Standing services" tab, `lib/recurringServices.js`,
and the `recurring_services` / `recurring_service_dishes` / `menu_draft`
tables) are gone — contracts fully replace what they did.

1. **This week** should show four tabs: Events, Calendar, Contracts,
   Brigade plan, Station view — there's no "Standing services" tab any
   more.
2. Everything from the previous section (Calendar showing a contract's
   day, Brigade plan/Station view including its dishes, staff conflicts,
   Overview, My week) should still work exactly as described there —
   none of it depended on standing services still existing, only on
   contracts.
3. If you're upgrading an existing database rather than starting fresh,
   run `supabase/migration_4_retire_standing_services.sql` (see "Menus &
   contract catering" above) once you've confirmed your old standing
   services already show up correctly as contracts. Afterwards,
   `recurring_services`, `recurring_service_dishes`, and `menu_draft`
   should no longer appear in Supabase's Table Editor, and the app
   should work exactly as before the migration.

## Deploying (Netlify)

1. Push this repository to GitHub (if it isn't already).
2. In [Netlify](https://app.netlify.com), click **Add new site** → **Import an existing project**, and pick this repository.
3. Netlify will read `netlify.toml` automatically (base folder `app`, build
   command `npm run build`, publish folder `app/dist`) — you shouldn't
   need to change any of the build settings it suggests.
4. Before the first deploy, go to **Site configuration** → **Environment
   variables** and add the same two values from your `.env` file:
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Click **Deploy**. Netlify gives you a live URL a minute or two later.

Every time you push a change to your main branch on GitHub, Netlify
rebuilds and redeploys automatically — you don't need to repeat these
steps for future stages, only if you ever change the Supabase project
itself.
