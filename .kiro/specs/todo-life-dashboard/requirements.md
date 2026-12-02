# Requirements Document

## Introduction

A single-page "Life Dashboard" web application that acts as a personal start page. It displays a live clock, a time-of-day greeting, a 25-minute focus (Pomodoro-style) timer, a full CRUD to-do list, and a set of configurable quick links. The application is a static front-end built with HTML, one CSS file (in `css/`), and one JavaScript file (in `js/`), using no frameworks and no backend. All user data (to-dos, quick links, timer state, name) is persisted in the browser via the Local Storage API.

## Glossary

- **Dashboard**: The single-page application defined by this spec, rendered in the browser at `index.html`.
- **Live Clock**: The Dashboard component that displays the current time, updating continuously while the page is open.
- **Greeting**: A message displayed on the Dashboard whose wording depends on the current time of day.
- **Focus Timer**: A 25-minute countdown timer used for focus sessions, with start, pause, reset, and completion notification.
- **To-Do Item**: A single task record, consisting of a unique identifier, a text description, a done flag, and a created-at timestamp.
- **Quick Link**: A user-specified bookmark record, consisting of a unique identifier, a display name, and a URL, rendered as a clickable element on the Dashboard.
- **Local Storage**: The browser's `window.localStorage` API used by the Dashboard for persistent data storage.
- **Persistence Adapter**: The JavaScript module (function set within the single JS file) that reads from and writes to Local Storage.
- **To-Do Store**: The in-memory collection of To-Do Items, synchronized with Local Storage by the Persistence Adapter.

## Requirements

### Requirement 1: Dashboard Shell and Static Structure

**User Story:** As a user, I want a single, clean dashboard page, so that I have one place to see my time, tasks, focus timer, and links.

#### Acceptance Criteria

1. THE Dashboard SHALL consist of exactly one HTML entry file (`index.html`), exactly one CSS file located under `css/`, and exactly one JavaScript file located under `js/`.
2. THE Dashboard SHALL render the Live Clock, Greeting, Focus Timer, to-do list, and Quick Links on a single page without page navigation or reload.
3. WHEN the page is loaded, THE Dashboard SHALL load all scripts and styles as local files with no external framework, CDN, or network dependency at runtime.
4. WHILE the page is open, THE Dashboard SHALL function offline after first load, with no network requests required for any feature.

### Requirement 2: Live Clock

**User Story:** As a user, I want to see the current time at a glance, so that I can orient myself without opening another app.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current local time, in `HH:MM` 24-hour format, updating at least once per second while the page is open.
2. THE Dashboard SHALL display the current date, including weekday, month, and day of month.
3. WHEN the minute value of the system time changes, THE Dashboard SHALL update the displayed clock within 2 seconds.

### Requirement 3: Time-of-Day Greeting

**User Story:** As a user, I want a personalized greeting, so that the dashboard feels welcoming.

#### Acceptance Criteria

1. WHEN the local time is in the range 05:00–11:59, THE Dashboard SHALL display a "Good morning" greeting.
2. WHEN the local time is in the range 12:00–17:59, THE Dashboard SHALL display a "Good afternoon" greeting.
3. WHEN the local time is in the range 18:00–21:59, THE Dashboard SHALL display a "Good evening" greeting.
4. WHEN the local time is in the range 22:00–04:59, THE Dashboard SHALL display a "Good night" greeting.
5. WHERE the user has entered a name (see Requirement 7), THE Greeting SHALL append the name to the greeting text (e.g., "Good morning, Alex.").
6. WHEN the time of day range changes while the page is open, THE Dashboard SHALL update the Greeting within 60 seconds.

### Requirement 4: 25-Minute Focus Timer

**User Story:** As a user, I want a 25-minute focus timer, so that I can work in focused Pomodoro-style sessions.

#### Acceptance Criteria

1. THE Focus Timer SHALL default to a 25:00 duration and display the remaining time in `MM:SS` format.
2. WHEN the user activates the start control, THE Focus Timer SHALL begin counting down from the current remaining time at one-second intervals.
3. WHEN the user activates the pause control while the timer is running, THE Focus Timer SHALL stop counting down and preserve the remaining time.
4. WHEN the user activates the reset control, THE Focus Timer SHALL restore the remaining time to 25:00 and stop any running countdown.
5. WHEN the countdown reaches 00:00, THE Focus Timer SHALL stop, display 00:00, and present a visible and/or audible completion notification to the user.
6. WHILE the timer is paused or stopped, THE Dashboard SHALL NOT advance the remaining time.
7. WHEN the user reloads the page, THE Focus Timer SHALL restore its state (remaining time and running/paused status) from Local Storage such that the remaining time reflects elapsed wall-clock time if the timer was running.

### Requirement 5: To-Do List CRUD

**User Story:** As a user, I want to add, view, edit, toggle, and delete to-dos, so that I can manage my tasks in the dashboard.

#### Acceptance Criteria

1. WHEN the user submits a non-empty to-do text, THE Dashboard SHALL create a new To-Do Item with a unique identifier, the given text, done set to false, and the current timestamp, append it to the To-Do Store, and persist the store to Local Storage.
2. WHEN the user submits to-do text consisting only of whitespace, THE Dashboard SHALL reject the submission and display a validation message, without creating a To-Do Item.
3. THE Dashboard SHALL render every To-Do Item in the To-Do Store, showing its text and a visual done/undone state.
4. WHEN the user activates the done control of a To-Do Item, THE Dashboard SHALL toggle that item's done flag and persist the change to Local Storage.
5. WHEN the user edits the text of a To-Do Item, THE Dashboard SHALL update that item's text, reject an all-whitespace replacement, and persist the change to Local Storage.
6. WHEN the user activates the delete control of a To-Do Item, THE Dashboard SHALL remove that item from the To-Do Store, remove it from the rendered list, and persist the change to Local Storage.
7. WHEN a To-Do Item is deleted, THEN THE Dashboard SHALL render the remaining items in their existing order, with no empty placeholder item created.
8. THE Dashboard SHALL allow reordering of To-Do Items (drag or move up/down controls), persisting the new order to Local Storage.

### Requirement 6: Quick Links CRUD

**User Story:** As a user, I want a configurable set of quick links, so that I can reach my most-used sites from the dashboard.

#### Acceptance Criteria

1. THE Dashboard SHALL render each Quick Link as a clickable element that opens its URL in a new browser tab.
2. WHEN the user submits a new Quick Link with a non-empty name and a non-empty URL, THE Dashboard SHALL create a Quick Link with a unique identifier, the given name, the given URL, append it to the link list, and persist the list to Local Storage.
3. WHEN the user submits a Quick Link with an empty name, an empty URL, or a URL that is not a valid absolute or relative URL, THEN THE Dashboard SHALL reject the submission and display a validation message, without creating a Quick Link.
4. WHEN the user edits a Quick Link, THE Dashboard SHALL update its name and/or URL with the same validation as creation, and persist the change to Local Storage.
5. WHEN the user deletes a Quick Link, THE Dashboard SHALL remove it from the list and from Local Storage.
6. WHERE no Quick Links exist, THE Dashboard SHALL display an empty-state hint explaining how to add a link.

### Requirement 7: Local Storage Persistence

**User Story:** As a user, I want my to-dos, links, and name to persist between visits, so that the dashboard stays personal.

#### Acceptance Criteria

1. THE Persistence Adapter SHALL store the To-Do Store under a single Local Storage key, serialized as JSON.
2. THE Persistence Adapter SHALL store the Quick Link list under a single Local Storage key, serialized as JSON.
3. THE Persistence Adapter SHALL store the user's display name, if provided, under a single Local Storage key.
4. WHEN the page is loaded, THE Dashboard SHALL read all persisted data from Local Storage and initialize the To-Do Store, Quick Link list, Focus Timer state, and user name before first render.
5. WHEN any persisted data changes (to-do CRUD, link CRUD, timer state change, name change), THE Dashboard SHALL write the updated data to Local Storage immediately, such that a page reload loses no data.
6. IF Local Storage contains data that cannot be parsed as the expected structure (missing fields, invalid JSON), THEN THE Dashboard SHALL discard the invalid record, keep the page functional with defaults, and not throw an uncaught error.
7. IF Local Storage is unavailable (disabled, full, or access throws), THEN THE Dashboard SHALL continue operating with in-memory state for the current session and show a one-time notice that persistence is unavailable.
8. FOR ALL lists persisted under their storage keys, writing the list to Local Storage and reading it back SHALL produce a value equivalent to the written list (round-trip property).
9. FOR ALL writes of the To-Do Store, the set of item identifiers SHALL contain no duplicates (uniqueness invariant).
10. FOR ALL deletions, deleting an item and reloading the page SHALL render exactly the store state prior to deletion minus that item (persistence invariant).

### Requirement 8: Greeting Name Capture

**User Story:** As a user, I want to enter my name once, so that the greeting is personalized every visit.

#### Acceptance Criteria

1. WHERE no name is stored, THE Dashboard SHALL prompt or provide an input for the user to enter a display name.
2. WHEN the user submits a non-empty name, THE Dashboard SHALL persist it to Local Storage and use it in the Greeting.
3. WHEN the user clears or changes the stored name, THE Dashboard SHALL update the persisted value and the Greeting immediately.

### Requirement 9: Clean Minimal Aesthetic

**User Story:** As a user, I want a clean, minimal, uncluttered design, so that the dashboard is calm and readable.

#### Acceptance Criteria

1. THE Dashboard SHALL present a minimal visual style: generous whitespace, a restrained color palette, and typography hierarchy with no decorative clutter.
2. THE Dashboard SHALL be fully usable at viewport widths from 360px to 1920px without horizontal scrolling, with the layout adapting at narrow widths.
3. THE Dashboard SHALL support keyboard interaction for all controls (add, edit, toggle, delete, timer start/pause/reset), with visible focus states.
4. THE Dashboard SHALL present to-do done state through both visual style (strikethrough or equivalent) and an accessible state (checked checkbox or equivalent), so the state is not conveyed by color alone.

### Requirement 10: Code Structure Constraints

**User Story:** As a developer, I want the implementation constrained to vanilla HTML/CSS/JS with one file each, so that the codebase stays simple and framework-free.

#### Acceptance Criteria

1. THE implementation SHALL use no JavaScript frameworks, no build step, and no package dependencies; plain ES modules or a single classic script tag only.
2. THE implementation SHALL contain exactly one CSS file under the `css/` directory and exactly one JavaScript file under the `js/` directory, both referenced by `index.html`.
3. THE JavaScript SHALL define pure functions for the core logic (to-do CRUD transformations, link CRUD transformations, timer tick/state transitions, greeting-range selection) separate from DOM rendering, so that the logic is unit-testable and property-testable.
4. WHEN any core logic function is given an arbitrary valid input, THE function SHALL return outputs satisfying the correctness properties defined for it (see Correctness Properties).

## Correctness Properties

Properties suitable for property-based testing of the pure core logic (Requirement 10.3):

1. **To-Do CRUD round-trip (persistence)**: For any sequence of create/update/toggle/delete/reorder operations applied to a store, serializing to JSON and deserializing yields a structurally equal store.
2. **To-Do identifier uniqueness invariant**: After any create operation, all identifiers in the store are pairwise distinct.
3. **Create-then-contains (round-trip)**: After creating an item, a read of the store contains an item with the same identifier, text, done flag, and timestamp.
4. **Delete idempotence**: Deleting an already-deleted identifier a second time leaves the store unchanged; `delete(delete(S, id)) == delete(S, id)`.
5. **Toggle involution**: Toggling the done flag twice on the same item returns the item to its original state; `toggle(toggle(item)) == item`.
6. **Reorder confluence**: For reorder operations, moving an item to an index results in a store whose item multiset equals the original store's item multiset (no items lost or duplicated by reordering).
7. **To-Do list size metamorphic relation**: After deleting one item, the store size equals the prior size minus exactly one; after adding one, prior size plus one.
8. **Quick Link CRUD round-trip**: For any sequence of link create/edit/delete operations, JSON serialize-then-deserialize yields an equal link list.
9. **Link URL validation error condition**: For inputs failing URL validation (empty, or not parseable as a URL), the create function signals an error and produces no link; for valid inputs, the link is produced.
10. **To-Do text validation error condition**: For all-whitespace texts, create/edit functions signal a validation error and leave the store unchanged.
11. **Timer tick invariant**: For a running timer, one tick decrements the remaining seconds by exactly 1 and never below 0; a timer at 0 seconds remains at 0 after any number of ticks.
12. **Timer state transition legality**: Applying pause-when-already-paused, or start-when-completed, is idempotent; the state machine only transitions among {idle, running, paused, completed}.
13. **Greeting range totality**: For every minute of the day (00:00–23:59, all 1440 values), the greeting-selection function returns exactly one of the four defined greetings, with no gaps or overlaps in ranges.
14. **Clock format property**: For all seconds-in-day values, formatting produces exactly 5 characters matching `HH:MM` with `00 <= HH <= 23` and `00 <= MM <= 59`.
15. **Persistence adapter round-trip (write/read)**: For any valid store and link list, `read(write(x)) == x` through the Local Storage adapter (with a storage mock in tests).
16. **Corrupt storage error condition**: For arbitrary invalid JSON or structurally invalid records, the load function returns the empty default store rather than throwing.

## Change Log

| Version | Date | Description |
|---------|------|-------------|
| 1.0 | (initial) | Initial requirements for To-Do Life Dashboard |
