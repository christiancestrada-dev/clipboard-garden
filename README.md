# Clipboard garden

A shared board of the media your friends are into: songs, videos, films, essays, paintings. Each person has their own clipboard, and home shows everyone's newest pieces. Friends leave comments as pins on your pieces, and you leave yourself sticky notes.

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
| `js/core.js` | Small helpers and icons |
| `js/config.js` | **People** (`PEOPLE`, `PFP`), media kinds, theme presets, friends' themes (`FRIEND_THEMES`) |
| `js/seed.js` | **Sample content**: every clipboard item (`SEED`) and sticky (`SEED_STICKIES`), plus saving and loading |
| `js/render.js` | Builds each tile, its pins and bubbles. `render()` redraws the board. |
| `js/stickies.js` | Sticky notes: placement, dragging, toolbar |
| `js/drawer.js` | Comment panel: comments, moments, highlights |
| `js/add.js` | Pasting and dropping links, fetching titles and covers |
| `js/theme.js` | Theme panel |
| `js/events.js` | Clicks, keys, routing (`#/home`, `#/maya`), startup |

The scripts are plain `<script>` files that share one global scope, so **load order matters**. Keep the order in `index.html`, since later files use names defined in earlier ones.

## Common edits

**Add a friend.** Add them to `PEOPLE` (their pin color) in `js/config.js`. Optionally add `PFP` (picture), `FRIEND_THEMES` (background), and give them items in `js/seed.js` with `by:'theirname'`.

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

## Tests

`tests/` holds a browser test suite (81 checks: comments, likes, stickies, filters, themes, the switcher). On a Mac with Chrome:

```sh
sh tests/run.sh
```

It prints any failures, then the number passed. Run it before pushing to `main`.
