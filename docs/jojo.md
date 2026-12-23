# Jojo on joyehuang.me

Jojo is Joye's character (the approved lead of the private _Jojo & Friends_
family). This site shows it in three ways that are designed to work together.

## Three surfaces

### A · signature

- **What:** Jojo seated beside the home avatar (a tap opens the dock's panel —
  Jojo hops to the corner for it; it pokes instead when the dock is off or
  has to stay away), a card at the end of
  every post, the 404 page, and an About section with the short film and three
  friends.
- **Where:** `src/components/jojo/JojoHero.tsx`, `JojoArticleEnd.astro`,
  `JojoNotFound.astro`, `JojoAbout.astro`, `JojoMark.astro`.
- **JS:** the seat is a React island (`client:idle`); the rest is build-time SVG
  plus a few lines.

### B · dock

- **What:** a resident companion in the bottom-right corner with real
  shortcuts, poke/tuck, and a chat that answers questions about the site (see
  [Chat](#chat)); without a backend it honestly says chat is not connected.
- **Where:** `JojoDock.tsx`, `JojoChat.tsx`, `dock.css`, `src/lib/jojo/chat/*`,
  `presence.ts`.
- **JS:** a React island (`client:idle`) on every page.
- **带我逛逛 (home only):** the first menu item, opt-in. Jojo leaves the
  corner and walks the visitor down the home page (`JojoGuide.tsx`, one rAF
  loop writing transforms): it flies to each section marked `data-jojo-stop`
  on a spring that follows the section while the page scrolls (hop arc, lean
  into the turn, stretch in the air, squash on landing), stands on the
  section's top edge — left end, then right end, so it criss-crosses the page —
  and talks it through in a few bubbles beside it, each with its own face
  (`src/lib/jojo/guide.ts`; a bubble can also show a status signal). The
  bubbles carry what the section does not say: which post to start with for
  your situation (with links), what Notes are and what Lab is (Lab has no
  home section, so Notes introduces it), what each product actually is (from
  the products' own sites, each with a link), the live streams that replaced
  the weekly talks. Stops: 夹夹, Blog, Notes (+ Lab), 直播 (Talks),
  Experience — Open Source, Education and Skills are skipped, and Blog leaves
  out the OpenHarness post and the early Transformer series. The closing
  bubble links to
  `/links#apply-links` for friend links; `success` status at the end. Next
  while a line is still typing finishes it first. Eyes follow a fine pointer once a
  line is typed; poking it gets a reaction. Back / Next (or ← / →), Esc or ×
  to end; at the end it flies home to the seat ("back to top") or the corner.
  The dock stays away while Jojo is out (one Jojo per viewport). Reduced
  motion / Save-Data: no flight or float, static faces. The intro's last line
  invites the visitor to tap Jojo for it. Analytics: `jojo_guide`.

### C · intro

- **What:** "Night tour", a first-visit intro that tells who Joye is (≈ 16 s
  zh, 18 s en). The page opens dark from the first frame: the head gate arms
  the intro before first paint and JojoHead's CSS paints the night over it
  (`html[data-jojo-intro='armed']::after`, lifts itself after 4.5 s if no
  script runs), so the blog never shows first. Jojo dozes in a pool of light,
  wakes ("someone's here?"), switches the light on and walks the visitor
  through Joye in seven lines — who (avatar + name light up as the welcome
  ends), Melbourne, the projects (Playyy.ai / atypica / fAIshion.ai / AIXCut
  tags pop out at its feet and file into About), what Joye cares about, the
  hobbies (three badges), and a hand-over; then the lights come up on the rest
  and Jojo hops into its seat. All copy comes from the About text.
- **Staging:** Jojo talks in the free space left of the avatar, then on the
  terminal card's top edge. Props pop out at its feet so the side beside it
  stays free for the bubble; each bubble picks the side of Jojo (above /
  right / left / below) that covers least of the lit pieces. Skip is a
  keep-out (bottom-right on phones).
- **Who takes part:** only pieces at least 35 % on screen; nothing off screen
  is dragged in.
- **Measuring:** copies are measured only after the page's own `.animate`
  entrance has finished, and ids / custom-element tags are replaced by their
  computed style on the copies, so the copies match the page exactly.
- **Where:** `JojoHead.astro` (gate + dark cover), `JojoIntro.astro` →
  `intro/entry.ts` (every entry), `src/lib/jojo/intro/` (`run.ts` → `story/`:
  `tour.ts` plan, `kit.ts` helpers, `run.ts` runner). In dev and review
  builds `window.__jojoIntro.seek(t)` holds any frame.
- **JS:** loaded only when it plays.

## Chat

Ask Jojo about anything published here. It searches, reads whole pages, and
answers with links; it knows which page the visitor is on and what text they
had selected when they opened the panel.

- **Knowledge** (`src/lib/chat/docs.ts`): the content collections plus the
  source of the standing pages (home, About, Contact, Projects, Links,
  agent-teams), compiled into the server bundle. No snapshot, no sync script:
  publishing is a deploy, and the deploy updates Jojo. Drafts are left out. A
  new standing page has to be added to `PAGE_SOURCES` and `PAGE_META`.
- **Agent** (`agent.ts`): DeepSeek's official API (`deepseek-flash`, thinking
  off). The prompt carries the full catalogue (title, date, path, one-liner);
  `search_site` (BM25 over sections, `knowledge.ts`) and `read_page` do the
  rest, up to 4 rounds. When rounds run out the model is told so in words —
  with `tool_choice: none` alone DeepSeek writes the tool call into the answer.
  `stream.ts` also catches such a leak and drops any link that is not a real
  page or anchor.
- **Endpoint** (`src/pages/api/chat.ts`): `GET` says whether chat is on, `POST`
  streams newline-delimited JSON (`protocol.ts`). Same-origin only.
- **Privacy:** no login. The conversation lives in the tab's sessionStorage;
  the server stores no questions or answers. Usage counts are keyed by a daily
  HMAC of the IP and deleted after 3 days. Questions go to DeepSeek, and the
  panel says so.
- **Loading:** the chat code is fetched on the first panel open, not with the
  page.

Environment (server only):

| Variable                        |                                                                        |
| ------------------------------- | ---------------------------------------------------------------------- |
| `DEEPSEEK_API_KEY`              | required; without it the dock says chat is not connected               |
| `DATABASE_URL` / `POSTGRES_URL` | required in production, for the daily caps (creates `jojo_chat_usage`) |
| `JOJO_CHAT_DAILY_PER_VISITOR`   | questions per IP per day, default 30                                   |
| `JOJO_CHAT_DAILY_TOTAL`         | questions per day for the whole site, default 1000                     |
| `JOJO_CHAT=0`                   | switches chat off                                                      |

`node scripts/chat/eval.mjs` asks a running dev server the questions visitors
ask, with the real model, and checks answers, links and anchors. Run it after
changing the prompt, the tools or the search.

## How they combine

By default: first visit to `/` or `/en` → C plays and ends
by landing in A's seat → while the seat is on screen the dock stays away; once
the hero scrolls off, B slides in. On posts, the dock keeps you company and
steps aside when the end-of-post Jojo (A) or, on phones, the comment box comes
into view. One Jojo per viewport, always. Return visits: no intro, everything
still unless poked.

## Reduced motion and Save-Data ("still")

- **No intro from any entry:** first visit, `?jojo-intro=play`, the dock's
  replay and the review pill all go through `intro/entry.ts`, which refuses
  _before_ the intro chunk is fetched. `runIntro` and the controller check
  again at the real start.
- **A refusal touches nothing:** no stage, no hidden originals, not marked as
  seen. `data-jojo-intro` ends on `done` (never stuck on `armed`) and a
  `jojo:intro` event with `phase: 'refused'` is sent.
- **Switched on mid-run:** the run ends and the page is restored — at once on
  a change event, otherwise on the next frame (Chrome fires no event when
  Save-Data changes).
- **Hero and dock:** no greeting, no pointer-follow, no hover/focus prefetch,
  and no replay entry in the dock. A tap may still load the engine and swap to
  a static face (`motion: 'static'`); nothing animates continuously.
- **Late work never lands:** face runs go through `lib/jojo/steps.ts`. A
  reaction whose engine download finishes after unmount, after a newer
  reaction, or not at all creates no timer and changes nothing. A failed
  download leaves the static frame; the loader forgets it so a later tap asks
  again, but Chrome keeps a failed module fetch failed for the page's lifetime,
  so in practice Jojo stays static until the next page load.

## The private package boundary

The character engine and artwork are **not** in this repository (Apache-2.0).
They come from the private `@joyehuang/jojo-web` package, built from a private
branch of `joyehuang/jojo-friends` (see that repo's `docs/WEB-PACKAGE.md`).
This repo contains only integration code, a loader and a sha256 pin.

`scripts/jojo/jojo-web.mjs` runs from `astro.config.ts` and puts the package in
gitignored `vendor/jojo-web/`, first match wins:

- **`JOJO_WEB_DIR=/path/to/dist-web`:** local work against a private
  checkout.
- **`JOJO_WEB_TGZ=/path/to/pkg.tgz`:** a packed tarball; it must match the pin.
- **`vendor/jojo-web` at the pinned version:** already installed.
- **`JOJO_WEB_TOKEN=<read-only token>`:** CI/Vercel. Downloads the release
  asset named in `scripts/jojo/jojo-web.lock.json` through the GitHub API
  (token in a header — never in a URL, lockfile or log), verifies sha256,
  unpacks.
- **Local, by hand:** `bun run jojo:pull` downloads the pinned asset with your
  logged-in GitHub CLI, verifies sha256 and unpacks it (never used by builds).
- **None of the above → Jojo off:** the site builds without Jojo (ASCII
  mascot, promo modal, no intro — the old particle intro was removed on
  2026-10-03).

`PUBLIC_JOJO=0` also switches Jojo off with the package present — that is the
rollback switch. `@jojo-web/runtime` / `@jojo-web/static` resolve (Vite alias)
to the vendor files or to typed stand-ins in `src/lib/jojo/fallback/`, so
`astro check` passes with or without the package.

### Credentials and trust

- The token is a GitHub fine-grained token limited to `joyehuang/jojo-friends`,
  **Contents: Read-only**. Keep it in `~/.config/…` (0600) locally or as the
  Vercel env var `JOJO_WEB_TOKEN`.
- Scope that env var to **Production** and to explicitly trusted Preview
  branches only. A Preview build executes the branch's code, so any branch that
  can see the token can exfiltrate the package. Fork PRs and unreviewed branches
  must build without it (they then get the Jojo-off site, which is fine).
- Status on 2026-09-25: no such token exists yet (creating one needs the owner
  in the GitHub UI). Until then Git-triggered Vercel builds are Jojo-off, and a
  Jojo Preview is produced manually from a trusted worktree that has
  `vendor/jojo-web`: `vercel deploy --build-env PUBLIC_JOJO_REVIEW=1` (Preview,
  never `--prod`). The CLI uploads the vendor files and Vercel builds on
  Linux; no token is involved. Local `vercel build` + `--prebuilt` does not
  work here (the adapter maps local Node 24 to an unsupported runtime and
  would bundle macOS-native binaries).

### What visitors can extract

Browsers receive the runtime JS (≈ 18 KB gzip) and rendered SVG; a determined
visitor can save them. That is the unavoidable cost of showing a character on
the web and does not grant any rights. No obfuscation or right-click blocking
is used. The runtime chunk contains Jojo only — no other family member's data;
About ships three friends as finished static SVG.

## Review builds

`PUBLIC_JOJO_REVIEW=1` (manual Preview only) adds a "Jojo · Review" pill:
switch scheme (`?jojo=abc|a|b|c|off`, kept for the session), replay or re-arm
the intro without clearing storage by hand, and preview chat _states_ on the
dock, labelled as a demo. `?jojo-intro=play` replays the intro in any build
(reduced motion and Save-Data still win; the pill says so). In review builds `window.__jojoIntro.seek(ms)`
freezes the intro at a frame for inspection.

## Decisions to review

- **Promo:** in Jojo mode the first-visit promo modal is not rendered (it would
  stack a second mask right after the intro); the in-page promo card stays and
  the bottom-left popout waits for the intro to finish. Production promo
  behaviour is unchanged while Jojo is off.
- **Film hosting:** About links the published film on Cloudflare's `r2.dev`
  host (rate-limited dev hostname). Move it to a production host before launch.
- **Copy:** the few Jojo lines (About, 404, end card, dock) are placeholders in
  the site's voice; final wording is Joye's call.
- **Coral dot at 24–32 px** may read as a notification badge.

## Tests

- `bun test src/lib/jojo` — gate, tour (ends exactly on the real page with
  Jojo in its seat, every frame finite and on screen, every line fully typed,
  opens dark, all seven lines told), controller (complete, skip by
  key/pointer/wheel/touch/scroll, hidden tab, pagehide, watchdog, render error,
  mount failure, seek, refuse while still, still switched on mid-run), entry
  (every trigger refuses before the chunk loads, never left `armed`), step
  player (unmount / superseded / failed download), still helpers, poke,
  presence, chat adapter, analytics once-per-view.
- Private repo: `tests/web-package.test.tsx` — the built package draws the
  approved Jojo byte-for-byte (16 emotions × 6 statuses × 3 sizes) and never
  shares SVG ids across instances.
- `node scripts/jojo/measure-pages.mjs dist/client / /en /404 …` — per-page
  HTML/JS inventory (initial vs on-demand chunks), duplicate ids.

## Files

```
scripts/jojo/jojo-web.mjs, jojo-web.lock.json   package loader + pin
scripts/jojo/measure-pages.mjs                   page weight inventory
src/components/jojo/                             A/B/C components, css
src/lib/jojo/                                    gate, entry, tour, controller, runner, steps, presence, poke, chat seam
src/lib/jojo/fallback/                           typed stand-ins (package absent)
```
