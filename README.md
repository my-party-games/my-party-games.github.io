# PartyGames

A standalone, multilingual site for party games on one shared phone, tablet or computer. No accounts, server or build step.

## Version 0.2.2
- Charades (Крокодил): act out original prompt words.
- Explain the word: describe original vocabulary without saying the target word.
- Association chain: original team-association concept; planned, not playable yet.
- Russian, Ukrainian, German and English interface and vocabulary.
- Adjustable timed rounds (30, 60, 90, 120 seconds), correct/skip controls and round scores.
- Competitive matches: 2–6 teams or 3–20 individual players; custom names, configurable target score (default 60), rotating turns, cumulative standings, round history and automatic winner detection. In individual mode, each correct guess earns one point for the current presenter only; no guesser selection is required. Match state is saved locally per game.
- Scoring presets: Chill (no skip penalty) and Competitive (−1 per skip, negative scores allowed). Both work for teams and individual games. Existing matches keep the Chill rules.
- Starter vocabulary of 48 words per language. Language choice is stored locally.

## Development
Run `python3 -m http.server 8000` in the project directory and open http://localhost:8000. JavaScript modules require HTTP rather than opening index.html directly. Run `npm test` (Node.js 18+); no dependencies need installation.

## Structure
- `index.html`, `style.css`: general layout and responsive design
- `app.js`: menu, routing, game screens and timer lifecycle
- `i18n.js`: translations and language settings
- `words.js`: shared original word bank
- `game-registry.js`: list of games
- `game-*.js`: individual game definitions and reusable round logic
- `round-engine.js`, `match-engine.js`: reusable timed rounds and competition state
- `round.test.js`, `match.test.js`: automated tests

Add a game module, register it in the registry, add translations, and implement a new mode in the router if needed.

## GitHub Pages
Select Settings → Pages → Deploy from a branch → main → / (root). All paths are relative, so the site also works under /party-games/.

## Roadmap
Expand word banks and categories; original association game; optional synced multiplayer rooms (will require a separate backend).

This independent project uses original vocabulary and visuals, and is not affiliated with any commercial board game.
