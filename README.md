# RhoadMap

A playful, unofficial guide to seven classic senior high strands. The lessons, projects, routes and quiz are illustrative. This project does not represent a school or a current admissions catalog.

## Run it

Serve this directory with a static HTTP server. For example, run `python -m http.server 8000 --bind 127.0.0.1` here and open [the local homepage](http://127.0.0.1:8000/). The three HTML entry points use the same relative paths on a subdirectory host such as GitHub Pages. No build step or package installation is required for the site.

For a single file that opens directly in a browser, run `node tools/standalone.mjs` with a recent Node.js release. This creates `RhoadMap.html` with the CSS, scripts, seven posters, seven backgrounds, JSON, font files and font licenses embedded. An optional argument selects the output path. Regenerate the file after source changes.

## Explore

Drag the wheel horizontally, tap a neighboring card, use the left and right keys, or choose a dot. Open the center card for subjects, project ideas and career examples. Collect all seven favorites or visit every card in a session for a small surprise. The selected card pops forward, shakes and floats. A single canvas animates the artwork inside it. The scene stops when the card leaves the center or the wheel goes offscreen. The Play/Pause control below the wheel remembers your choice in local storage. By default the website follows the device’s reduced-motion preference. To create a personal copy with the wheel moving on first launch, run `node tools/standalone.mjs RhoadMap.html --animate-cards`. This applies to the cards only.

- `index.html#all` searches names, skills, traits, courses and careers.
- `index.html#compare` compares up to three strands. On a phone, swipe the comparison columns sideways.
- `index.html#favorites` displays saved cards. Favorites and comparisons use local browser storage. In private or restricted contexts they may only last for the current page.
- `strand-details.html?strand=stem` opens a roadmap. The original seven strand IDs still work.
- `quiz.html` runs the ten-question quiz. Each question has the same weight. A choice awards three parts to its main strand and one part to its related strand. Matches show shares of the available points. Ties favor direct matches and then alphabetical strand codes. Quiz answers remain in memory.

## Maintain

Update `data/strands.json` and `data/quiz.json` together. Each question gives all seven strands a turn in each role. Run `node --test tests/strands.test.cjs` to check the data, answer limits and scoring. The project uses the standard browser APIs and built-in Node modules.

The original AI-generated posters live in `images/posters/`. Matching backgrounds in `images/scenes/` let the characters and objects move independently. `js/artwork.js` draws the layers and effects in the original 1024 × 1536 coordinates. The Outfit and DM Sans web fonts are bundled under the SIL Open Font License with their notices in `fonts/`. The original 2024 image files are retained in the repository for reference.
