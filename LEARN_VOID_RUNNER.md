# Learn to Code Void Runner

This guide is a route through the **game itself**: how the browser loads it, how a level runs, where its visuals and data live, and how to build a new theme and gameplay feature. It deliberately does not teach Firebase Hosting or deployment.

The current game is a browser-based 2D platformer written in HTML, CSS, and plain JavaScript. It has no application framework or build step: `index.html` loads the stylesheets and JavaScript files directly. The main game is a single-page experience rendered on an 800-by-400 canvas, with HTML overlays for its menus and controls.

## A good way to learn

Work in this order. Run the game after each change, keep the change small, and use the browser's developer tools when something behaves unexpectedly.

1. **Explore the game as a player.** Try Run Mode, the Tutorial, Speed Running, the theme menu, pause/settings, and the Level Maker. Notice which parts are drawn on the canvas and which are ordinary HTML controls.
2. **Trace the page.** Read `index.html` from top to bottom. Find the canvas, menus, theme buttons, audio elements, and the `<script>` tags at the end.
3. **Make a safe visual change.** Change a color in `js/data/theme-data.js`, reload, and find where that value appears. Then undo it and try a different value.
4. **Learn one update/render pair.** Follow `generateLevel()`, `update()`, and `drawScene()` in `js/game.js`. Find one existing obstacle and trace how it is created, moved, checked against the player, and drawn.
5. **Build the capstone in stages.** First add a theme's colors and music, then its player appearance, then a new obstacle. Test each stage before moving to the next.
6. **Finish independently.** Use the capstone checklist at the end. Write down what you expect before testing, inspect the browser console if the result differs, and fix your own errors before comparing against existing examples.

## Run the game locally

Open the repository in a code editor, then start a local static web server from the repository root:

```sh
python -m http.server 8000
```

Open `http://localhost:8000` in a browser. Stop the server with `Ctrl+C` in the terminal when you are finished. A local server keeps relative paths to scripts, images, and audio working consistently. Click or press a key in the game before expecting music to play: browsers may block audio until the player interacts with the page.

No package installation is required to run the game. There is no `package.json`; the browser executes the project files directly.

## The project at a glance

```text
index.html
  ├─ css/styles.css
  ├─ css/story_mode/story-mode-menu.css
  ├─ js/data/achievements-data.js ─┐
  ├─ js/data/theme-data.js ────────┼─ loaded before the main game
  ├─ js/data/version-data.js ──────┤
  ├─ js/story_mode/story-mode-menu.js
  └─ js/game.js ───────────────────┘
       ├─ reads the HTML and shared data
       ├─ updates game state and handles input
       ├─ draws the world and player on the canvas
       └─ connects menus, audio, saves, and game modes
```

The game is intentionally easy to launch, but `js/game.js` has grown into a very large file. It contains most of the game systems rather than importing a separate module for each one. Learn by following one named function and its callers rather than trying to read the entire file in one sitting.

## Files and folders

| Path | What it is for |
| --- | --- |
| `index.html` | The game's page structure: the canvas, HUD, menus, theme buttons, mobile controls, Level Maker controls, audio elements, and script loading order. |
| `css/styles.css` | Layout and appearance for the game shell, HUD, overlays, menus, controls, and responsive sizing. It styles the HTML; it does not draw the game world. |
| `css/story_mode/story-mode-menu.css` | The separate Story Mode menu's visual styles. |
| `js/game.js` | The main game: initialization, state, input, modes, level generation, physics, collision, drawing, sound, menus, settings, save data, the Level Maker, and debug tools. |
| `js/data/theme-data.js` | The theme configuration object (`window.VR_THEME_DATA`), plus shared lava and gravity-well visual-effect palettes. |
| `js/data/achievements-data.js` | Achievement definitions and their icon file paths. |
| `js/data/version-data.js` | The version list used to populate the current game's version picker. |
| `js/version-picker-legacy.js` | A floating version picker used by older standalone pages. The current page builds its picker from `js/game.js` and its HTML. |
| `theme_bg/` | Theme music (`.ogg`) and theme art (mostly `.png`). Paths in theme data are relative to the repository root. |
| `achievement_icons/` | Images used by the achievement menu. |
| `story_assets/` | Character sprite sheets and frame metadata. For example, Classic Revamped uses the Adam animation sheet. |
| `js/story_mode/story-mode-menu.js` | Small Story Mode chapter-menu module. Its listed chapters are currently marked unplayable; it is not a finished campaign or level system. |
| `legacy_versions/` | Older playable builds retained for the version picker. Some are single HTML files; v0.7 and v0.8 have their own copied code, styles, data, and assets. Change the root game unless you specifically intend to edit an old build. |
| `README.md` | Short project overview, controls, features, and developer notes. |
| `CHECKLIST.md` | Broader manual smoke-test checklist for changes to gameplay and menus. |
| `404.html` | A not-found page, not part of gameplay. |

Firebase configuration and workflow files in the repository are for hosting/deployment, not the game lessons in this guide.

## How a page becomes a playable game

### 1. HTML creates the things JavaScript will use

In `index.html`, look for `<canvas id="canvas">`. JavaScript gets this canvas and its 2D drawing context; the context provides operations such as `fillRect()`, `arc()`, and `drawImage()`.

The menus and HUD are regular HTML elements with IDs such as `startMenu`, `modeMenu`, `pauseMenu`, `themeButtons`, `lvl`, and `deaths`. The game finds them with calls such as `document.getElementById("canvas")`, then changes their text, styles, or visibility. An ID is the connection between HTML and JavaScript: when adding an HTML control, check whether JavaScript also needs to find and handle it.

### 2. CSS arranges the page

`css/styles.css` sets the 800-by-400 game area, centers and scales the game shell, positions the HUD over the canvas, and styles buttons and overlays. `css/story_mode/story-mode-menu.css` adds styles for the Story Mode menu. CSS changes presentation; gameplay objects drawn inside the canvas are not HTML elements and are not styled by CSS.

### 3. Shared data loads before the game

The script tags at the bottom of `index.html` load achievement, theme, version, and Story Mode data/code before `js/game.js`. The data files attach values to `window` (for example `window.VR_THEME_DATA`). The game expects these globals to exist when it initializes. If you add or reorder a data file, preserve this load-before-use order.

### 4. `window.onload` initializes the game

The main entry point in `js/game.js` is `window.onload`. It gets the canvas and HTML controls, sets the canvas dimensions, reads saved values from `localStorage`, initializes game state and themes, hooks up UI events, and starts the animation loop.

Many variables are declared inside this initialization function. For example, `player` stores the player's position and movement state; `platforms`, `hazards`, and `wells` store world objects; `keys` stores currently pressed keys; and `currentLevel`, `currentTheme`, `running`, and `isPaused` describe the active game. Since the variables are in the same function scope, many nested game functions can read and update them.

### 5. The frame loop updates, then draws

The game repeatedly schedules animation frames with `requestAnimationFrame`. Conceptually, a frame does two jobs:

1. **Update:** `update()` reads input, advances physics and moving objects, checks collisions, and handles deaths or level completion.
2. **Draw:** `draw()` prepares the canvas, then `drawScene()` draws the current world and its objects.

Keep those jobs separate when adding behavior: change state in the update path and draw the result in the rendering path. Drawing should not be the place that decides whether the player has collided or died.

## How to read the main game systems

### World and player state

The game uses JavaScript objects and arrays to represent the world. A platform is an object containing values such as `x`, `y`, `w`, and `h`, plus flags for features such as moving, sinking, or carrying spikes. A hazard has a type and a rectangle; special types can have additional movement values. Positions are in world coordinates, so the camera offset must be applied when drawing them on screen.

The player object stores position, velocity, size, momentum, grounded state, jump buffering, coyote time, and temporary effects. Input changes the player's motion; physics changes position; collision resolution keeps the player on or out of world objects. The player's visible costume is drawn separately and does not by itself change the collision rectangle.

### Procedural levels

`generateLevel()` clears old world objects, creates a starting platform, then builds more platforms and obstacles using the current level and random values. As progression increases, the generation rules allow more features. Read the conditions as design gates: some obstacles only begin appearing after a given level.

`generateTutorialLevel()` instead builds deliberate layouts for teaching specific mechanics. The tutorial tracks actions and only lets the player complete a practice stage after trying the required action. This is a useful pattern when a new mechanic needs a safe demonstration.

### Movement, collision, and death

`update()` handles left/right momentum, running, jumping, air jumps, dashing, gravity, moving platforms, and temporary effects. The main collision logic checks the player's next position against platforms and hazards. A collision can set a death state, but shields, invincibility, and other modes can affect what happens next. `die()` handles the consequences; `win()` handles reaching a level goal.

When adding an obstacle, do not stop after drawing it. Give it a world position and size, update its behavior if it moves, include it in collision checks, and make sure existing protections and modes still behave sensibly.

### Rendering and themes

`draw()` is the top-level canvas renderer. `drawScene()` draws the background, scenery, hazards, platforms, goal, player, effects, and HUD-related canvas details. It uses `currentTheme` to choose colors and special scenery. A camera offset follows the player; world objects must be shifted by that offset to appear at the right screen position.

`drawPlayer()` draws the player's costume and temporary visual effects. Some player appearances are hand-drawn with canvas shapes; a few theme-specific models use image assets and special drawing branches. `drawScene()` also has theme-specific code for distinctive backgrounds and obstacles. As a result, adding a theme's basic color configuration does not automatically create a custom background, player model, or obstacle design.

There are also simpler background paths used for reduced-detail rendering and an optional low-resolution 8-bit filter. If your visual change behaves differently with those settings, inspect the corresponding drawing paths before deciding it is broken.

### Audio

Theme data can provide a `music` path. `setTheme()` assigns the selected theme's music to the shared `bgMusic` audio element in `index.html`, while `menuMusic` is separate and plays on the main menu. Sound effects are synthesized with the Web Audio API; the `sfx()` helper and the `play` sound mapping are in `js/game.js`.

For a new theme, a correctly named file in `theme_bg/` plus a matching `music` path is generally all that is needed for gameplay music. Browsers can delay or block playback before a user gesture, so test after clicking or pressing a key.

### Menus, modes, and saved progress

- **Run Mode** uses procedurally generated levels, checkpoints, and high-score tracking.
- **Tutorial Level** uses fixed practice stages and hints.
- **Speed Running** tracks elapsed time and ends when the player dies; pause is disabled.
- **Story Mode** currently has a chapter selection interface, but the chapters in `js/story_mode/story-mode-menu.js` are not playable yet.
- **Level Maker** is a separate editor flow implemented in `js/game.js`; it can build, test, and encode custom levels.

HTML defines the menus; JavaScript connects buttons and switches which menu page is visible. `localStorage` keeps selected game records between page loads, including best scores, achievements, and unlocks. Search for the storage key before changing saved data: changing a key can make old saved progress appear to disappear.

## Lesson path

### Lesson 1 — HTML, CSS, and JavaScript connections

1. Find the canvas in `index.html`, then find where `js/game.js` retrieves it and gets its drawing context.
2. Find the Run Mode and Tutorial buttons in the HTML and the event handlers that make them work.
3. Change a harmless button color in `css/styles.css`, reload, and change it back.

**You have learned this when:** you can explain which parts of the visible screen are HTML/CSS and which are canvas drawings.

### Lesson 2 — JavaScript data and the frame loop

1. In `js/game.js`, find the `player` object and the arrays for platforms and hazards.
2. Find `update()` and identify one input, one physics rule, and one collision check.
3. Find `draw()` and `drawScene()` and identify where the player and platforms are drawn.
4. Add a temporary `console.log()` at a point you understand, observe it in the browser console, then remove it.

**You have learned this when:** you can describe the path from a key press to a visible change in the game.

### Lesson 3 — Data files and assets

1. Open `js/data/achievements-data.js`; match an achievement's icon path to a file in `achievement_icons/`.
2. Open `js/data/theme-data.js`; compare a theme's color and music paths to the assets on disk.
3. Inspect the `theme_bg/` and `story_assets/` directories. Notice that file names and letter case must match their paths.

**You have learned this when:** you can trace a data entry to the image or sound the game loads.

### Lesson 4 — Add a basic theme

1. Pick a unique lowercase theme key, such as `cometgarden`. Add an object for it to `themes` in `js/data/theme-data.js`. Set `bg`, `plat`, `player`, and `hazards` to readable colors, and set `music` to `null` until you have a sound file.
2. Add a button with `class="theme-btn"` and `data-theme="cometgarden"` in both theme-button lists in `index.html`: the Visual Settings page and Speed Running theme selector. The shared click handler finds `.theme-btn` elements and passes their `data-theme` to `setTheme()`.
3. Test that selecting the button changes the active theme and doesn't break Run Mode or Speed Running.
4. Add your own appropriately licensed `.ogg` music file under `theme_bg/`. Set the theme's `music` to its exact root-relative path, for example `"theme_bg/Comet-Garden.ogg"`, and test playback after interacting with the page.

The Level Maker has its own theme `<select>` in `index.html`. Add your theme there only if you also want Maker-created levels to use it. The Level Maker's available themes are not automatically generated from the theme registry.

**You have learned this when:** your theme can be selected in both menus, uses its own palette, and plays its music without console or network errors.

### Lesson 5 — Design a player model

The easiest first model is a static PNG or SVG drawn with canvas. Put your image in `theme_bg/` (or create a clearly named art folder), then add a rendering branch in `drawPlayer()` for your theme. Use the existing image-loading helpers and theme-specific player rendering as examples. Check that the image has loaded before calling `drawImage()` and keep a simple shape or color fallback so a missing image does not make the player invisible.

For an animated sheet, you need to choose a frame from the image based on the animation state and `frameCount`. Classic Revamped is a useful reference for an animated sprite: it has frame dimensions and count in theme data and a dedicated drawing helper. Do not change the player's physics size just to make a decorative image look larger; the model is visual while the collision rectangle remains part of game physics.

**You have learned this when:** the model is recognizable while idle and moving, stays aligned with the player's collision box, and does not disappear during a shield or other effect.

### Lesson 6 — Trace and add an obstacle

Before creating a new obstacle, follow an existing one all the way through:

1. **Create it:** `generateLevel()` adds world objects to `platforms`, `hazards`, or `wells`. Some obstacles are fields on a platform; others are standalone hazard objects.
2. **Move it:** `update()` advances moving hazards and platforms.
3. **Collide with it:** `update()` checks the player's next rectangle against standalone hazards and platform-attached spikes. Any ordinary rectangular object placed in `hazards` gets the shared rectangle check; custom collision shapes or effects need additional logic. Death is then handled by `die()`, with shield and invincibility rules considered.
4. **Draw it:** `drawScene()` renders standalone hazards in its hazards loop and platform-attached obstacles while drawing platforms. The camera offset converts world x-coordinates to screen coordinates.

For a new standalone obstacle, use this checklist:

1. Decide its appearance, dimensions, and behavior on paper. Keep it fair: avoid placing it on the starting position or directly over the goal.
2. Choose a clear `type` and object fields. Add it to the correct world array from `generateLevel()` at a measured chance, preferably behind a level threshold so early play remains accessible.
3. If it moves, update its position in `update()` and keep it within a defined range.
4. For a simple rectangular hazard in `hazards`, use the existing shared overlap check. Add or adjust collision logic only if your obstacle needs a special shape or effect, and follow existing protection rules so shields and invincibility still work.
5. Draw it in `drawScene()` using canvas shapes or an image. Apply the camera offset and use `ctx.save()`/`ctx.restore()` around special transforms or styles.
6. Test it in normal play, under invincibility, with a shield, in Tutorial if relevant, and in Speed Running. Make sure a collision causes the expected outcome and that the object does not leave stray canvas effects.

Use the Level Maker and its existing obstacle options to learn how the game represents spikes, seekers, lava walls, wells, and blocks. The editor's selectable objects are wired separately from procedural generation; adding an obstacle to one place does not automatically add it to the other.

**You have learned this when:** your obstacle is generated, animated if applicable, visible, and has consistent collision behavior in more than one game mode.

## Final project — make a theme that feels like your own game

Build a complete theme without copying an existing theme's art or music. Your theme must include:

- A distinct name and color palette with enough contrast to see the player, platforms, hazards, and goal.
- Original music in `theme_bg/` referenced by your theme data.
- A custom player model, with a fallback if the image cannot load.
- At least two distinct custom obstacles with clear visual designs and collision handling; make at least one move or otherwise behave differently from a static rectangle.
- The theme in the Visual Settings and Speed Running theme menus; optionally add it to the Level Maker's theme selector.
- A short description of the obstacle's behavior and which game mode or level range it appears in.

Work in four checkpoints: **palette and selection**, **music**, **player model**, **obstacle**. Play the game and use the browser console at each checkpoint. Do not begin the next one until the current one works.

### Final project self-review

- [ ] The game loads with no errors in the browser console.
- [ ] The theme can be selected from both theme menus and remains selected when starting either mode.
- [ ] Music loads from the intended path and the game's music volume/mute controls still apply.
- [ ] The player model loads, is positioned correctly, and has an understandable fallback.
- [ ] Both obstacles appear at a reasonable frequency and not in unfair positions.
- [ ] Both obstacles are drawn in the right place as the camera moves.
- [ ] Moving behavior, if any, stays in bounds and updates smoothly.
- [ ] Collision works for both obstacles and doesn't bypass shields or invincibility.
- [ ] Existing themes and ordinary gameplay still work after adding the feature.
- [ ] You can explain which functions create, update, collide with, and draw the obstacle.

Use `CHECKLIST.md` for the larger gameplay regression pass. If your feature breaks an existing system, fix the regression rather than removing that system from the test.

## Debugging habits

- Read the **first** useful console error. A later error may only be a consequence of the first one.
- For a missing image or song, compare the code path with the exact file name, capitalization, and location. Look in the browser's Network panel for a failed request.
- For a theme that does not appear, check its key in `theme-data.js`, the button's `data-theme`, and the matching spelling in every relevant selector.
- For an invisible obstacle, check that it was created, that its coordinates are in world space, that the camera offset is applied, and that it is drawn in the right render loop.
- For a collision that never happens, inspect the object's `x`, `y`, `w`, and `h` and compare them with the player's next position in `update()`.
- Change one thing at a time. Reload after removing temporary logs and test with a different theme to catch unintended side effects.

## How to keep learning

Once the capstone works, choose one small improvement and attempt it before looking for a similar example: add a visual reaction when your obstacle is near, a short tutorial stage for it, a sound effect, or a new achievement. Start by writing down which state must change and which functions own that state. Then implement, test, and explain the result in your own words. That process—following data through creation, update, collision, and rendering—is the core skill for extending Void Runner on your own.
