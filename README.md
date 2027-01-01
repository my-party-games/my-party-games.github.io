# PartyGames

A standalone, multilingual site for party games on one shared phone, tablet or computer. No accounts, server or build step.

## Version 0.4.0
- Charades (Крокодил): act out original prompt words.
- Explain the word: describe original vocabulary without saying the target word.
- Association chain: original team-association concept; planned, not playable yet.
- Russian, Ukrainian, German and English interface and vocabulary.
- Adjustable timed rounds (30, 60, 90, 120 seconds), correct/skip controls and round scores.
- Competitive matches: 2–6 teams or 3–20 individual players; custom names, configurable target score (default 60), rotating turns, cumulative standings, round history and automatic winner detection at the end of a full cycle of turns once the target is reached. The highest score wins; equal highest scores are shared wins. Rounds never stop early merely because the target is reached. In individual mode, each correct guess earns one point for the current presenter only; no guesser selection is required. Match state is saved locally per game.
- Scoring presets: Chill (no skip penalty) and Competitive (−1 per skip, negative scores allowed). Both work for teams and individual games. Existing matches keep the Chill rules.
- Prompt type: mixed words and phrases (default) or single words only. Filtering is based on whitespace in the selected language, including hyphenated words as single words. Selection persists per match, and the setup displays the eligible pool size. Single-word cycles reset only the eligible word history, preserving seen phrases.
- 5,000 original words and phrases per language (458 original prompts, 1,113 additional directly authored concepts and expressions, and 3,429 unique situations built from curated multilingual combinations). Language choice is stored locally. Both word games share per-language history of displayed cards on the same browser and device until the full bank has been seen. New matches do not reset this history; after a full cycle it starts again.

## Development
Run `python3 -m http.server 8000` in the project directory and open http://localhost:8000. JavaScript modules require HTTP rather than opening index.html directly. Run `npm test` (Node.js 18+); no dependencies need installation.

## Structure
- `index.html`, `style.css`: general layout and responsive design
- `app.js`: menu, routing, game screens and timer lifecycle
- `i18n.js`: translations and language settings
- `words.js`, `word-bank.js`: shared original multilingual word bank; `word-bank-more.js` contains the direct expansion and `word-bank-situations.js` contains curated grammatical situation templates
- `word-cycle.js`: shuffled per-language no-repeat cycle and local seen-word history
- `game-registry.js`: list of games
- `game-*.js`: individual game definitions and reusable round logic
- `round-engine.js`, `match-engine.js`: reusable timed rounds and competition state
- `round.test.js`, `match.test.js`: automated tests

Add a game module, register it in the registry, add translations, and implement a new mode in the router if needed.

## Add vocabulary
Append a unique concept as a new pipe-separated line in `word-bank-more.js`: Russian | Ukrainian | German | English. Include all four translations, avoid duplicates in each language, and run `npm test`. Increase the expected vocabulary count in the tests with intentionally added entries. The old starter words remain in `words.js`.

## GitHub Pages
Select Settings → Pages → Deploy from a branch → main → / (root). All paths are relative, so the site also works under /party-games/.

## Roadmap
add word categories and difficulty filters; original association game; optional synced multiplayer rooms (will require a separate backend).

This independent project uses original vocabulary and visuals, and is not affiliated with any commercial board game.

## Version 0.5.0 — Guess the Movie
- Independent game in the existing catalog; four localized interfaces, four answer choices, one point per correct answer, optional per-question timer, end score.
- Five openly reusable film stills from Wikimedia Commons (public domain or CC BY 3.0). Each answer reveals the media source and license. Images load directly from Wikimedia, not GitHub.
- Optional TMDB test mode: enter your own v3 API key or v4 read token each session; no key is committed or persisted. Choose films/animation, decade, and quiz length. The API returns movie names and language-neutral backdrops instead of posters. Third-party rights and TMDB terms apply; use only with permission. Text-free imagery cannot be guaranteed from metadata alone. Live TMDB requests require a valid credential and network access. No shared production key or multiplayer backend is configured.

## Version 0.5.1 — Cinema filters
TMDB mode supports release status (released by today by default, upcoming only, or all), films/animation/mixed, specific movie genres, all years/decades/exact year/custom range, and catalog categories (mixed, popular, most-voted, highest-rated). Filters intersect; impossible combinations are reported rather than silently relaxed. Upcoming films do not require a vote count. Dates refer to TMDB's primary release date, not necessarily a local theatrical release. Movie backdrops can still include promotional artwork.

## Version 0.5.2 — Remember TMDB key
Optional, unchecked-by-default browser-local persistence of a user-entered TMDB credential after a successful game start. On the next visit, the saved credential automatically selects TMDB and fills the password field; unchecking immediately removes it. No credential is hardcoded, committed, or sent anywhere except TMDB. LocalStorage is not encrypted; use on personal devices only.

## Version 0.5.3 — Open answer cinema mode
Alongside multiple choice, the host can choose the harder open-answer mode: no answer options are rendered, players give oral guesses, and the host reveals the title only by pressing a button. A timer ending never reveals an open answer automatically. After revelation the host manually marks correct (+1) or not guessed (0); repeat for the next still. The existing multiple-choice behavior is unchanged.

## Version 0.6.0 — Team cinema
Cinema now supports alternating play for 2–6 named teams, custom goal (1–999), round duration (30/60/90/120/180 seconds), both answer modes, live standings, and winner detection after equal full cycles. One point for correct, zero for wrong or skipped. The round clock runs only while a loaded frame is being guessed, not during loading, answer review or judging. Open answers remain concealed even when time expires; the host judges only guesses made in time. TMDB automatically refills the unused movie pool without reusing previously displayed movie IDs; if no additional candidates match, the match offers retry or an early end. The five-frame demo repeats; team matches are in-memory and reset upon navigation or reload.

## Version 0.7.0 — Guess the Melody
Choose audio files supplied by the player directly from the device. Files are never uploaded, hosted, or fetched externally. Filenames formatted as Artist - Song are parsed; the host can edit title and artist before starting. Guess titles or artists in multiple-choice (4 unique answers required) or oral open-answer mode. Play a 3/5/10/15/20/30-second bounded clip from the beginning or a random position; repeat the same clip, pause, or skip unavailable files. Solo quizzes and alternating team matches (2–6 named teams, custom target and round duration) share scoring rules with cinema. Team collections reshuffle when exhausted. The selected files and match are session-only. Playback requires a supported audio format and user interaction; the project does not include copyrighted songs.

## Version 0.8.1
The YouTube video quiz is removed from the live site. The local-file Guess the Melody remains available.

## Version 0.9.0 — Drawing Telephone
A single-device pass-and-play chain for 3–12 participants. Each person sees only the preceding phrase or drawing, with a privacy handoff before the next turn. Alternate text with a single monochrome, square touch-friendly canvas (undo last stroke and clear). In-progress and up to 8 completed chains are saved in local browser storage if available. Reveal the chain in order or all at once, and download the complete story as a PNG. An even number of players ends on a drawing; an odd number ends on a phrase. No external API or uploaded content.

## Version 0.10.0 — Back in time
Original text-only nostalgia quiz: 48 questions in Russian, Ukrainian, German and English, split across the 1990s and 2000s and six topics. Solo or 2–6 teams on one device; multiple choice or manually judged open answers; optional per-question timer. Each team gets the same number of unique questions, reduced automatically when a filter yields a small pool. A session is held in memory; leaving the game or reloading resets it. No API, external images, audio or server required.

Reference material for the initial question bank includes Nintendo's corporate history, PlayStation's official history, Apple's 2001 iPod and 2007 iPhone announcements, Pixar's studio history, Bandai Namco's Tamagotchi history, the Ukrainian presidential mission's 1996 currency history, and FIFA's 2006 World Cup archive.

## Version 0.11.0 — 1,000 nostalgia questions

The original 48 questions plus 952 generated from 476 manually curated factual records (two different facts per record: date and another identifying property). Original titles and creator names are retained where appropriate; common film titles are localized. Short games prioritize different subjects, and every question remains available in a full-length game. The bank includes 160 technology, 188 game, 188 film, 188 music, 168 culture/toy/TV and 108 Ukraine questions. Date answers refer to original presentation/release in the named market or production year for Ukrainian films. No audio, lyrics or external artwork are included.

References used for spot-checking historical data (not an exhaustive fact audit):
- Computer History Museum: https://www.computerhistory.org/timeline/
- Nintendo company history: https://www.nintendo.com/de-de/Hardware/Unternehmensgeschichte/Nintendo-Geschichte-625945.html
- PlayStation history: https://www.playstation.com/de-de/playstation-history/
- Pixar studio history: https://www.pixar.com/our-story
- Dovzhenko Centre: https://dovzhenkocentre.org/projects/oldschool/ and https://dovzhenkocentre.org/top-100/
- National Olympic Committee of Ukraine: https://noc-ukr.org/pages/olympic/winners/gold
- Encyclopedia of Modern Ukraine: https://esu.com.ua/article-76143
- MusicBrainz artist discographies: https://musicbrainz.org/

## Version 0.11.1 — Catalog cleanup
Removed the planned association-chain game from the public catalog and routing. The remaining six game entries are unchanged.
