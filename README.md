# Clipboard

A shared board of the media your friends are into: songs, videos, films, essays, paintings. Each person has their own clipboard, with boards (named collections, like Pinterest) on their profile, and home shows everyone's newest pieces. Friends leave comments as pins on your pieces, and you leave yourself sticky notes.

**Live site:** https://garden-board-phi.vercel.app

## Run it locally

You don't need to install or build anything. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .
```

## Deploying

Every push to `main` goes live on the site in a few seconds through Vercel. Push to another branch to get a preview link without touching the live site.

## Where things live

| File | What it holds |
|---|---|
| `index.html` | The page shell: header buttons and empty containers. It loads everything below. |
| `css/base.css` | Page, header, grid and the tile frame |
| `css/widgets.css` | How each media type looks (YouTube, Spotify, Substack, Letterboxd, links, photos, notes) |
| `css/social.css` | Like pill, comment pins, comment bubbles, composer, stickies |
| `css/drawer.css` | The comment panel and its per-platform skins |
| `css/ui.css` | Menus, dialogs, arrange mode, phone layout |
| `css/boards.css` | Profile header, board strip, board page, save picker |
| `js/core.js` | Small helpers and icons |
| `js/config.js` | **People** (`PEOPLE`, `PFP`), media kinds, theme presets, friends' themes (`FRIEND_THEMES`) |
| `js/seed.js` | **Sample content**: every clipboard item (`SEED`) and sticky (`SEED_STICKIES`), plus saving and loading |
| `js/render.js` | Builds each tile, its pins and bubbles. `render()` redraws the board. |
| `js/stickies.js` | Sticky notes: placement, dragging, toolbar |
| `js/drawer.js` | Comment panel: comments, moments, highlights |
| `js/add.js` | Pasting and dropping links, importing their real titles, covers and credits |
| `api/meta.js` | Serverless function that reads a link's page tags (title, image, director, artist, author, date, Substack likes). Used when adding items. |
| `js/boards.js` | **Boards**: sample boards (`SEED_BOARDS`), profile panel, board page, save picker, create/edit dialog |
| `js/mag.js`, `css/mag.css` | **Sharing**: visitor view (others' clipboards, or yours via "View as visitor"), notes (`it.note`) and tags (`it.tags`) under pieces, tag filter, board colors sampled from covers (`b.plain` turns it off), "Open in …" links |
| `js/theme.js` | Theme panel |
| `js/events.js` | Clicks, keys, routing (`#/home`, `#/maya`, `#/maya/b/<board>`), startup |

The scripts are plain `<script>` files that share one global scope, so **load order matters**. Keep the order in `index.html`, since later files use names defined in earlier ones.

## Common edits

**Add a friend.** Add them to `PEOPLE` (their pin color) in `js/config.js`. Optionally add `PFP` (picture), `FRIEND_THEMES` (background), and give them items in `js/seed.js` with `by:'theirname'`.

**Add a board.** Add an entry to `SEED_BOARDS` in `js/boards.js`: `{id, by, name, desc?, private?, items:[item ids]}`. A board can hold anyone's pieces; saving a friend's piece doesn't copy it.

**Add a piece to someone's clipboard.** Add an entry to `SEED` in `js/seed.js`. Copy a neighbor of the same `kind` (`spotify`, `youtube`, `substack`, `film`, `image`, `note`, `link`) and change the fields:

```js
{id:'blonde', by:'you', d:2, kind:'spotify', size:'t', style:'cover',
 url:'https://open.spotify.com/album/…', title:'Blonde', sub:'Frank Ocean', image:'https://…',
 c:[{id:'b1', by:'theo', at:hr(52), text:'comment text', likes:9}]}
```

- `d` is how many days ago it was added (0 = today).
- `size` is `s` (1×1), `w` (2×1), `t` (1×2) or `l` (2×2).
- `c` holds friends' comments. Add `t: seconds` for a timestamped moment, or `x`/`y` (0–1) to pin a comment to a spot on an image.

**Note:** the site saves edits in each visitor's browser (`localStorage`). After changing the sample content, clear site data or open a private window to see your changes.

## Where added details come from

When someone adds a link, every detail on its card is imported, never filled in by hand:

- **YouTube, Vimeo, SoundCloud:** title and channel from noembed. YouTube thumbnails come from YouTube.
- **Spotify:** title and cover from Spotify's oEmbed, artist from the page tags (via `api/meta.js`). The player is Spotify's own embed.
- **Letterboxd, Substack, Apple Music, other links:** title, description, image, director (Letterboxd), author, date, publication and like count (Substack) from the page tags (via `api/meta.js`).

If a lookup fails, the card shows what it has, plus the link, and leaves the rest blank. Run locally from a file, `api/meta.js` isn't available, so the app falls back to microlink (50 free lookups a day).

The sample clipboards in `js/seed.js` were checked against their sources when written, but their comments, like counts and friends are made up.

## Tests

`tests/` holds a browser test suite (95 checks: comments, likes, stickies, boards, filters, themes, the switcher). On a Mac with Chrome:

```sh
sh tests/run.sh
```

It prints any failures, then the number passed. Run it before pushing to `main`.

## Accounts

Signed out, the site is a demo: sample friends, edits saved only in that browser.
Signed in, everything comes from Firebase (project `clipboard-2a092`) and syncs live.

- `js/cloud.js` handles sign-in (Google or email/password) and sync. Inside the app the
  signed-in person is always `you`, so the rest of the code doesn't know about accounts.
- `js/firebase-config.js` holds the public web config. Set it to `null` to run demo-only.
- `firestore.rules` decides who can read and write what. Deploy changes with
  `npx firebase-tools deploy --only firestore:rules`.
- Joining needs an invite code. Members make one from the people menu (**invite a friend**),
  which copies a link like `https://garden-board-phi.vercel.app/?invite=abc123`.
  The owner's master code is only stored in the rules as a SHA-256 hash.

## Finishes

In arrange mode each piece has a **finish** menu (Polaroid, stamp, torn, taped, pinned, sticker,
arch, cutout, riso, grain, vintage, mono). It is stored as `fx` on the item; the styles live in
`css/finish.css`, and the list in `FINISHES` in `js/config.js`.

## Sidebar, friends, focus

- `js/side.js` + `css/side.css`: the left icon sidebar (labels show on hover; a bottom tab bar
  on phones) and the "more" menu. Your friends and their boards are at `#/you/friends`.
- `js/focus.js`: the enlarge button in a piece's pill opens it full screen; arrows step through.
  Arrange mode also has a full-width (XL) size.
- Class names are global: `.lb`, `.sp`, `.si` and `.pv` already belong to the media cards, so
  check `css/widgets.css` before naming a new class.

## Design rules

- Solid surfaces only: popovers, dialogs and header controls are plain white. No `backdrop-filter` blur except dim overlays behind dialogs.
- Sentence case for every label ("All pieces", "New board"). No uppercase tracked micro-labels.
- Default themes stay low-saturation. Each friend gets one quiet color family in `FRIEND_THEMES` (`js/config.js`).
- The action bar sits in the top-right corner of every piece. Comment pins avoid it (`under()` in `pinsFor`, `js/render.js`), so keep stickies out of that corner too.
