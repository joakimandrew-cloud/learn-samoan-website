# Learn Samoan website

The Samoan course as a website, built the way the Tongan site at leafakatonga.org is built. The code is a fork of the live Tongan premium site (`Lea-Faka-Tonga/lea-faka-tonga-app`, `src/premium/` and the modules it imports), recoloured in the Samoan book's blue and fed the Samoan course files. React, Vite, `BrowserRouter`, static hosting.

## Pages

| Route | Page |
|---|---|
| `/` | Home: hero, Chapter 1 sentence builder, quiz and card preview, learning path |
| `/chapters` | All 52 chapters, searchable, by band |
| `/chapters/:n` | A chapter: reading, interactive exercises, Words to Learn table and cards, finish |
| `/quizzes`, `/quizzes/:n` | The 52 ten-question quizzes |
| `/quiz` | "Can you still understand your grandmother?": six sentences of the book, one at a time, each with four English choices, and a result |
| `/cards` | Flip cards: by chapter, by list, by band |
| `/dictionary` | The words the course teaches, searchable in Samoan or English, with the glossary's own letter groups (search and letter live in the address fragment, `#q=`, `#letter=`) |
| `/dictionary/<slug>` | One page per word spelling: each entry with its printed meaning, the chapter that teaches it and up to three printed sentences |
| `/dictionary/english/<slug>` | "How to say X in Samoan": every word whose meaning holds that English word |
| `/glossary` | Sends the visitor to `/dictionary`; its built file is noindex with a canonical to `/dictionary` and it is not in the sitemap |
| `/reference` | Hub for the Introduction and the appendices |
| `/introduction`, `/pronunciation`, `/charts` | The Introduction, Pronunciation Guide and Reference Charts |

## Where the content comes from

`npm run sync` reads the course in the parent vault and writes the website's copy. It never writes to the course.

| Course file | Website copy |
|---|---|
| `../book/Chapter-NN.md`, `Introduction.md`, `appendix-*.md` | `book/` (learner copy) |
| the same chapters | `src/data/chapters.json`, `book-vocabulary.json`, `book-exercises.json`, `quick-practice.json` |
| `../book/appendix-glossary.md` | `src/data/glossary.json` |
| `book/Chapter-NN.md` (the website's copy) | `src/premium/data/dictionary-examples.json` (`npm run build:dictionary-data`, run by `npm run sync` after the course sync) |
| `../quizzes/samoan_grammar_quiz_chNN.md` | `src/data/quizzes.json` |

The learner copy removes HTML comments and each "Author Verification Required (removed at publication)" block, the same cut `filters/strip-verification.lua` makes for the PDF and EPUB. Nothing else changes: no spelling, diacritic or punctuation normalisation. Every Samoan string on the site is a substring of a course file.

Exercises: every item carries its own answer-key entry. Six exercises are tap-to-choose, used only where the book's instruction names the choices and exactly one choice turns the prompt into the printed answer. Lettered matching exercises are tap-to-match against the book's key. Everything else is reveal-the-answer with a self-check, as on the Tongan site. Lines the book prints as given (the other speaker in a conversation) are shown, not asked.

The sync fails loudly on anything it cannot place: a quiz without four options and one key, an answer with no question, a Words to Learn table it cannot name.

`npm run sync:check` reports whether the saved copy matches the current course without writing anything.

## Checks

```sh
npm ci
npm run sync:check   # needs the parent vault
npm run lint
npm test             # data guards; runs without the parent vault
npm run build
npm run check:dictionary   # reads the built dist/
npm run gates        # the ship gates: lint, test, check:interactives, check:bloom, check:figures
```

`npm run check:figures [-- N]` holds every string on a chapter's moving figures (`src/premium/figures/NN.js`) word for word to that chapter's `book/Chapter-NN.md`, and checks their joins, beats, roles, anchors and `REPLACES` ids. It runs in `npm run gates` and deliberately never in `build` or `prebuild` (`test/gates.test.js` holds that), so a later book repair can fail it and be fixed but can never fail a deploy. A book repair may need a figure repair; this check names which. The authoring card is `spec/Chapter-Figures-Method.md` in the course vault.

A test build (`npx vite --port 4191`, or `LS_TEST_BUILD=1 npm run build`) adds the capture flags (`?still`, `?solo=N.K`), the `/__proto/chapter/N` route and the `/scrub` figure scrubber. A production build leaves them out of the bundle.

`npm run check:dictionary` runs over the built `dist/` after `npm run build` and the deploy runs it too. It fails when any count is zero, a glossary entry is on no page or on two, two indexable pages share a title, a dictionary page lacks exactly one canonical or one `<h1>`, its structured data does not parse or holds the wrong number of DefinedTerm nodes, its title or description differs from what `src/seo/meta.js` returns, it holds U+2014 or "Page not found", a dictionary address is missing from the sitemap, or a `lang="sm"` string is not found in the course data or `book/*.md`. It prints the counts of rows, word pages and English pages and how many senses each English rule dropped. `npm run build:dictionary-data -- --check` writes nothing and fails when `dictionary-examples.json` is stale; `npm test` fails on a stale file too.

## The grandmother test

`/quiz` shows six sentences a grandmother could say at home, one at a time, each with four English choices, then one of three results by score with a link to Chapter 1. Everything it shows is in `src/seo/pages/grandmother-quiz.js`: each question names the line of `book/Chapter-NN.md` that prints its sentence, the right answer is the English that line prints, and the three wrong choices are English written for the page. The six sentences were copied from the book by a script, and `test/grandmother-quiz.test.js` fails when a named line no longer reads `*<the sentence>* <the right answer>` character for character, so a book repair that touches one of the six lines shows up there. The page is `src/premium/pages/GrandmotherQuiz.jsx`, drawn with the quiz stylesheet; the prerender serves its headline, its lead-in and the six sentences with their chapters, without the answers. It is linked from the top of `/quizzes`.

## The word lists

`/word-lists` shows words the course teaches, sorted by theme. Its data file, `src/premium/data/word-lists.json`, holds theme ids, theme labels and the ids of rows of `src/data/book-vocabulary.json`, and nothing else: no Sāmoan and no meaning is typed. The page (`src/premium/pages/WordLists.jsx`) shows each word and its English exactly as its row has them, drawn with the dictionary's own row, so each word links to its dictionary page through `wordSlug` and `wordPagePath` and each chapter number links to `/chapters/N`. The English a visitor reads is in `src/premium/lib/word-lists.js`, which the prerender reads too; it serves every theme and every word. A theme has at least eight words, a word sits in one theme, grammar-list rows are not themed, and a word that fits no theme is left off. To move or add a word, edit the ids in the data file, keeping each theme in id order.

`test/word-lists.test.js` fails on an id that is not a vocabulary row, an id listed twice, a Sāmoan mark typed into the data file, a word whose dictionary address is not a page of the dictionary, and on the copy's house rules, the wiring and the served page. `buildWordLists` throws on the same faults, so `npm run build` stops on them too. To see the test fail on a broken copy of the data: `WORD_LISTS_DATA=/path/to/copy.json npx vitest run test/word-lists.test.js`. The page is linked from `/reference` and from the footer's Reference column.

## Local preview

```sh
npm run build && npx vite preview --port 4190
```

then open http://127.0.0.1:4190/

## Publishing

`.github/workflows/deploy.yml` deploys to GitHub Pages on a push to `main`, as the Tongan site does. It builds with `VITE_BASE=/<repo name>/` for a project site; set it to `/` for a custom domain. `vite.config.js` writes the matching `404.html` so deep links survive a page refresh.

This folder is its own git repository, `joakimandrew-cloud/learn-samoan-website`, published at https://learnsamoan.org (GitHub Pages, custom domain). After a course change, run `npm run sync`, `npm test` and `npm run lint`, commit here and push to deploy.

## What differs from the Tongan site, and why

- Drills are the course's own practice, not Tongan decks: `/drills` lists the 55 chapter practice items (the same `src/data/interactives/NN.json` items the chapters show) plus Daily words, and `/drill/<id>` plays one. The groups are in `src/premium/data/drills-catalog.json`; every card and page is derived at run time from the item, so no Samoan is typed into a new file. `scripts/check-interactives.mjs` (run by `prebuild` and `npm test`) fails the build if the catalogue or the Daily words deck (rows of `book-vocabulary.json`) shows Samoan the course does not print. No tense machine, sentence builder or terminal build: they would compose Samoan.
- The dictionary is the course's own glossary and nothing else: no word from outside the course, and no text of any published dictionary. Words that fold to one address (`tama` and `tamā`) share a page as separate entries under their own marked headwords; a bound form (`=a`) has its own address (`a-form`). English pages are made only from entries in the Vocabulary and Words to carry lists whose meaning holds no colon, with a leading "also" stripped and a sense that opens with "of" dropped. Sentences come from the chapter that teaches the word or a later one, only where the English printed beside the sentence holds the word's sense.
- No topic articles, word lists or membership: they are built from Tongan-only data or are Tongan business pages.
- The homepage uses Andrew's approved Samoan Blue cover with the bolder author name, tactile matte finish and lighter charcoal paper (`public/covers/2026-10-28-charcoal/cover-blue-3d.webp`). The lossless asset preserves the approved mockup's lettering, geometry and transparency. Other site decoration still uses plain squares (`src/premium/components/Tile.jsx`).
- "Chapter", never "Lesson" (Samoan DECISIONS).
- No downloads. One private visit counter, GoatCounter: no cookies, no banner, no personal data kept. Its code lives once, as `GOATCOUNTER_CODE` in `src/seo/meta.js`, and ships empty: while it is empty no counter script is written, and when it is set the `visitCounter` plugin in `vite.config.js` writes the script tag into `index.html`, so every prerendered page carries it. `RouteChrome` counts later page changes through `window.goatcounter`.
- Titles and descriptions for every public route live in `src/seo/meta.js`, read by both `scripts/prerender.mjs` and the app (`RouteChrome` and the `useTitle` calls). The prerender also writes each page's readable text inside `#root` (`scripts/lib/served-text.mjs`; a chapter is served as its heading, two opening paragraphs and its section names, never whole) and one JSON-LD `@graph` (`scripts/lib/jsonld.mjs`), between markers so a second run replaces what the first wrote.

## The games

`/games` lists two games, each played in the browser and each with its own page: `/games/word-balloons` and `/games/sentence-tiles`. Their code is in `src/games/`, their pages are `src/premium/pages/{Games,WordBalloons,SentenceTiles}.jsx`, and their titles and descriptions are rows of `src/seo/meta.js` like every other page's.

- Word Balloons draws on `src/data/book-vocabulary.json`: one card per distinct `samoan` string among the rows of the Vocabulary and Words to carry lists whose headword is one word (no space, comma, `=` or `-`) and whose meaning, cut at the first note and the first list item, is 28 characters or fewer. A card carries every meaning its rows print; a wrong choice never shares a content word with the right answer over the whole printed meanings, notes included, and never folds to the same letters (`tama` and `tamā`). A choice shows the cut meaning; once answered, the card shows the meaning the book prints, in full. The sets are the three bands `/cards` offers, with its labels.
- Sentence Tiles draws on `src/data/book-exercises.json`: the items of the exercises titled "Translate into Sāmoan" whose answer is one `*...*` span of 3 to 8 words, with no bracket, slash or "or", each sentence played once, chapter by chapter, and a game only for a chapter that keeps three sentences or more. It marks against the order the book prints and says so: a tap in another order shows "Not the book's order" with the book's sentence, in no error colour and with no sound, because some Sāmoan sentences can be said in more than one order. An `accept` list on an exercise item, should one appear, adds its orders.

Neither game composes Sāmoan, inflects a word or builds a form: they re-order and re-show what the book prints, and `test/games-*.test.js` holds every word, meaning and sentence to the data files. A third game of the other site, with its dials and word forms, is not built, and none of that site's data files was carried over.

## The look: the white mix

Since 2026-12-02 the site is drawn in "the white mix" (vault `DECISIONS.md`, "Website: the redesign direction"; the passed drawings are in the vault at `reviews/2026-12-02-site-redesign/directions/4-mix/`): the same type, the one blue and the white ground, made square and ruled.

- Tokens are in `src/premium/styles/base.css`. `--radius`, `--radius-lg` and the three `--shadow-*` tokens keep their names and hold zero, so nothing has a rounded corner or a soft shadow. `--rule` is the 1 px ink hairline, `--body` the reading grey, and `--mix-max` (1200 px) the measure the header, the footer and the home page are set on. `--red` and `--red-deep` are still the blue: the names come from the Tongan fork.
- `.btn` is a flat square (`.btn-primary` the blue fill with white text, `.btn-ghost` an ink outline), `.eyebrow` and `.label-box` are the outlined label box, `.rule3` is the 3 px ink rule that opens a major block, and focus is a square 3 px blue outline.
- The header and footer are drawn once, in `src/premium/styles/chrome.css`. Under 700 px the header is the slim one (wordmark, the start button, one menu button) and it stays at the top as the page scrolls; `Header` in `src/premium/components/Chrome.jsx` never hides it at that width. At 700 px and wider it hides on the way down and returns on the way up, as before.
- `src/premium/components/ChapterDots.jsx` (styles in `src/premium/styles/chapter-dots.css`) draws the chapters as dots: `<ChapterDots filled={[1]} />` for 52 dots with Chapter 1 filled, with `brackets` for a bracket and a label under a run, `startLabel` and `endLabel` for the labels above the row's ends, `layout` (`row`, `line` or `band`) and `tone` (`ink`, or `light` on the blue). The dots are the one round thing the look keeps; every dot's class contains "dot" and a dot is at most 10 px wide.
- `src/premium/components/Tile.jsx` is unchanged: a film pins its sha256 (`DECISIONS.md`, 2026-11-20).
- The chapter page (`src/premium/pages/Lesson.jsx`, `src/premium/styles/chapter-page.css`, scoped to `.pl`) opens with a ruled row of cells ("Chapter N of 52" in the label box, the read time, the exercises, the new words) and the 52 dots with its own chapter filled. Each section sits under a 3 px rule with its number large in the left margin (above the heading at 1100 px and narrower). Example sentences are plates of ruled cells, tables are ruled with no box, a note is an ink outline with its label in a filled tab. The reading look is scoped to `.pl`; the book pages (`BookPage.jsx`) put the same class on their reading column, so their blocks take the same rules.
- Words to Learn (`WordCards` in `src/premium/components/lesson/Blocks.jsx`, styles in `lesson.css`) draws each group twice from the same rows: index cards at 700 px and wider and a ruled table of word and meaning with the group's count below that. The style sheet shows one of the two.
- Exercises and Interactive practice sit in a 2 px ink frame (`SteppedExercises.jsx`, `Shells.jsx`): the set's number in a filled ink square, its label and its count in the frame's head. A practice deck's own row (place, score, reset) is set into the frame's head from `chapter-page.css`.
- Figures are drawn once, in `lesson.css` ("Figures") and `chapter-page.css`: a strip (a 3 px rule, "Figure N.K" in the blue, the title), then the panel, then the caption. The Anatomy kind sits on the flat blue block (`.ix-fig--anatomy`; `Figure` in `Shells.jsx` adds the kind to the class); every other Interactive kind is its own square white panel with a 1 px ink hairline, and the figure engine wraps its stage and controls in `.fx-panel` (`src/premium/figure-engine/Figure.jsx`). The role key's colours are unchanged, on square tiles. A chapter's figure file still carries no look.
- On a chapter page the Contents button sits in the right margin at 1181 px and wider (the section numbers take the left one); from 700 to 1180 px it is the 48 px chapter bar; under 700 px that bar sits inside the slim header, in the wordmark's place, once the page is past its opening (`Contents.jsx` portals it into `.hdr-chapter`, the slot `Chrome.jsx` leaves), so a phone shows one 60 px row of chrome while reading.
- Every inner page is set on the same 1200 px measure (`.wr-inner` sets `--max` from `--mix-max`) and opens under a 3 px ink rule with its label box, headline and lede. The catalogue pages (`/quizzes`, `/drills`, `/dictionary` and its word and English pages, `/word-lists`, `/games`, `/reference`) share that opening, the square search field, the joined square cells of a switch, the ruled lists and the framed cards from `src/premium/styles/catalog.css`.
- `/chapters` (`Lessons.jsx`, `lessons.css`): the 52 chapters are ruled rows with large blue numbers; the block that names the next chapter is flat blue with the 52 dots along its foot (`ChapterDots`, `layout="line"`, `tone="light"`), and each level's own dots are `layout="band"`. The level switch is one set of square cells at every width; the bar that holds it stays under the header at 701 px and wider and sits in the page below that.
- `/dictionary` and `/word-lists` (`dictionary.css`): entries are a ruled table under a 3 px rule (word, meaning, word list, chapter; `EntryRow` in `DictionaryBits.jsx`), the letters are one ruled strip of cells and the themes a ruled index. A word page (`DictionaryWord.jsx`) sets the word as the head of an index card (`.dictionary-card`: a top line that repeats the word list and the chapter, the word at a size that follows its length, its facts ruled beneath) with the book's sentences beside it. Words that share a page each get a card under the page's title.
- A chapter quiz and the grandmother test (`quiz.css`): the question stands in a 2 px ink frame, the answers are ruled rows with square letter keys, progress is square cells, the score stands in a square frame that draws itself round to the share that was right. Right and wrong keep their green and red. The first block of `quiz.css` is the base the home page's practice preview also reads; the quiz pages' look follows it under `.qz` and `.gq`.
- `/games`: each game is a framed card whose sample sits on the flat blue block; a sentence's tiles are drawn as outlined squares (`Games.jsx` splits the sample the registry joins with a middle dot, and the dots stay in the text unseen). On the two game screens the balloons, their burst and the sky keep their shapes and everything around them is square and flat: the frame, the score boxes, the buttons, the tiles, the sheets and the result card (`word-balloons.css`, `sentence-tiles.css`).
- One drill (`Drill.jsx`, `DrillFrame.jsx`) sits in the frame a chapter's practice wears: the drill's eyebrow is the frame's label and the deck's own row its ruled cells. `/cards` opens under the same rule and keeps its card as an index card.
- The topic articles (`/greetings`, `/alphabet`) and the book pages (`/introduction`, `/pronunciation`, `/charts`) are restyled at the end of `reference.css`: a 3 px rule over the page and over each section, the label in its box, tables and examples ruled with ink hairlines. A book page's section number stands above its heading, because its left margin holds the list of sections.
- The home page's sentence play (`HomeBlueprint.jsx`, `src/premium/lib/blueprint/sentence-bloom.js`) keeps its round road stops, crossroads mark and chapter chips and its own dark ground. They are the only rounded corners left outside the dots and the balloons.
- What moves. The look is flat, so a part that rises casts no shadow. Under the pointer a button rises 2 px (1 px in the header), the arrow in it (`.entry-arrow`) slides 4 px, and it sinks when pressed (`base.css`, "Movement", and `white-red-home.css` for the home page's own buttons). A framed card, a word card, a next-step card, an answer chip and a flip-card button rise 2 or 3 px. The rows of a quiz share their hairlines, so an answer's letter and words slide 6 px inside the row and the row stays; a chapter row's own tile slides in beside it. By themselves: the tile band under the home hero and on the not-found page draws itself in, tile by tile (`TileBand`), the chapter rows rise in as they are scrolled to, the level switch's blue block slides from cell to cell, the part chosen in an Anatomy figure hops, and the quiz score's frame draws itself. The larger movements are the figures' loops, the home page's sentence play and its practice card. All of it stops, or jumps to its end, under `prefers-reduced-motion`.
- Lesson figures run by themselves. A figure starts when half of it is in view (or when it covers half the screen, where it is too tall for that), one figure at a time, and keeps going (`figure-engine/lib/clock.js`, `components/interactive/loop.js`). A click, a tap or a key press in it hands it to the reader, and ten seconds after their last one it goes on by itself from what they left. A swipe that only scrolls the page is not a tap: the figures listen for clicks, never for a finger going down, which is how every swipe starts. They stay still on purpose in three places: a grid's Find the form, while a keyboard reader is on one of the figure's buttons, and after a capture tool has sought a frame. `test/figure-loops.test.js` holds all of it; the vault's `scripts/figure-loop-sweep.cjs` checks it in a browser.
- A screenshot taken without scrolling shows the home tile band and the chapter rows blank, because they wait to be seen. Scroll the page before the picture; do not switch the movement off for the camera. The vault's `reviews/2026-12-02-white-mix-build/tools/motion/` compares what moves in two builds, and is worth running after any restyle: no other check here looks at movement.
