# Design proposal: “Cover” player template and a calmer subscribe dialog

*Status: proposal for discussion – not yet submitted to upstream.*
*Live example: Podlove Web Player 5.13 on [couch-blog.de/podcast](https://couch-blog.de/podcast/) (theme “CouchBlog2027”).*

This branch collects design ideas that came out of redesigning a podcast page. They were first built as an
**external theme** (a custom template plus CSS injected into the player iframe) and are now partly ported into
the player and the subscribe button themselves. The goal of this document is to show the result, explain the
reasoning and list what is still open.

## 1. Why

Feedback from a listener's point of view on the existing XL template:

- **Too much at once.** Cover, show title, episode title, subscribe, controls and tab icons compete in a two-column
  layout; on the page the episode title already sits above the player.
- **Tab icons are hard to read.** Small, pale, unlabelled icons for chapters, transcript, files and share.
- **Panels feel heavy.** Opening a tab paints a large dark block below the player.
- **Subscribe dialog looks dated.** Narrow list, square corners, grey hover, black backdrop. On desktop it also
  shows broken links for apps without directory ID (see [podlove/podlove-ui#1209](https://github.com/podlove/podlove-ui/issues/1209)).

## 2. The “Cover” template

One column, centred, read top to bottom: **cover → what's playing → controls → time & speed → tabs**.

| Desktop | Mobile |
|---|---|
| ![Player desktop](player-desktop.png) | ![Player mobile](player-mobile.png) |
| ![Player desktop, night](player-desktop-night.png) | ![Player mobile, night](player-mobile-night.png) |

- **Cover first, with a little shine.** Large rounded poster with a deep shadow; the subscribe button sits as a
  translucent pill on the lower edge of the cover – it belongs to the show, not to the episode controls.
- **Current chapter above the controls**, in the accent colour.
- **Chapter and skip buttons are always visible** (not only while playing), the play button is the clear centre.
- **Labelled tabs** as pill buttons with one consistent set of line icons; the active one is filled. On phones they
  become a row of equal buttons with icon above label, and the play button turns into a round icon-only button.
- **The cover is a play/pause target.** Tapping it starts playback, tapping again pauses (the subscribe pill on it
  keeps its own action). While playing the cover grows a little with a soft spring and a deeper shadow, on pause it
  settles back – see the screenshots below. With `prefers-reduced-motion` it changes size without animation.
- **Optional link tab.** The site adds a "Shownotes" tab in the middle of the bar where it makes sense (the player is
  not on the episode's own page). It is a normal link, not a panel – a slot for site links in the tab bar would cover it.

| Paused | Playing |
|---|---|
| ![Paused](player-desktop.png) | ![Playing](player-playing.png) |

Code in this branch: [`apps/player/src/templates/variant-cover.html`](../../apps/player/src/templates/variant-cover.html),
registered as variant `cover`, plus a Histoire story *Player/Templates/Cover*.

## 3. Lighter tab panels

| Chapters | Transcript |
|---|---|
| ![Chapters](tab-chapters.png) | ![Transcript](tab-transcript.png) |

| Share | Files |
|---|---|
| ![Share](tab-share.png) | ![Files](tab-files.png) |

At night the same panels as dark cards: ![Share, night](tab-share-night.png)

- White rounded card inside the player instead of a full-width dark block, round close button.
- **Chapters:** calm rows with hover, the progress of the running chapter as a soft accent fill.
- **Transcript:** serif body text for reading, round search field.
- **Share:** centred, labelled buttons (“cou.li/qfe5 kopieren”, WhatsApp, E-Mail) and a real **toggle switch**
  for “share current position” instead of a tiny checkbox.
- **Files:** tiles instead of a list.

These panels are **not yet ported** into the player components – the theme overrides the Tailwind classes from
outside (see [`reference/pwp-couch.css`](reference/pwp-couch.css)). Porting them would touch
`packages/components` / the tab components and should be discussed first (see open questions).

## 4. Night mode

| Day | Night |
|---|---|
| ![Day](player-desktop.png) | ![Night](player-desktop-night.png) |

- **When:** the device is in dark mode (`prefers-color-scheme: dark`) **or** the page itself shows night
  (couch-blog.de uses real sunrise/sunset for its header sky). The site decides and passes night tokens.
- **How:** the theme tokens are swapped before the player starts (dark `alt` background, light `contrast`, a pale
  blue `brandDark` for the play button, warmer `brand`) – see [`reference/theme-glue.js`](reference/theme-glue.js).
  Everything the tokens do not reach (tab pills, panels, the subscribe dialog) gets `html.cb-night` rules.
- **The cover stays the same image.** No second artwork per episode: at night it only gets "moonlight" – a cool
  glow instead of the warm shadow, a fine light edge and about 10 % less brightness.
- **No white flash:** the page reserves the player area in the player's background colour and fades the iframe in
  once its CSS is loaded (fallback after 3 s).

Inside the player this could become a `theme.night` token set plus an option `nightMode: 'auto' | 'system' | false`.

## 5. Sleep timer

![Sleep timer](sleep-timer.png) ![Sleep timer, night](sleep-timer-night.png)

A moon pill next to the speed control. Each tap steps through **off → 15 → 30 → 45 → 60 min → end of chapter**.
The countdown only runs while playing. When it ends, the volume fades out over ~8 s, playback pauses and the
volume is restored; "end of chapter" pauses as soon as the next chapter starts. Screen readers hear the remaining
time via `aria-label`. Reference implementation from outside the player: [`reference/pwp-sleep.js`](reference/pwp-sleep.js)
– inside the player it would be a small `sleep-timer` component using the playback state of the store.

## 6. Blocks instead of shortcodes

On couch-blog.de everything is built from blocks now – templates, pages and posts. For Podlove that meant four
small dynamic blocks (theme code, reference in [`reference/blocks/`](reference/blocks/)):

| Block | What it does |
|---|---|
| **Podcast player** (`couchblog/podcast-player`) | Web Player for one episode, usable on any page or post. The episode is picked from a list in the sidebar; empty = the episode of the current page, otherwise the latest. |
| **Episode head** (`couchblog/podcast-head`) | Head of an episode page (show, title, date) as a container; the player block sits inside it as an inner block. |
| **Podlove template** (`couchblog/podlove-template`) | Renders a Publisher template (`[podlove-template id="…"]`), chosen from a list – e.g. “Im Gespräch” with the episode's contributors. |
| **Subscribe** (`couchblog/subscribe`) | The subscribe button as a block. |

- All blocks are server-rendered; the editor shows the same output via `ServerSideRender` and only adds fields
  (text, textarea or select) and `InnerBlocks` for containers. No build step.
- The player script does not run inside the editor, so the player block shows a preview card (cover + title).
- Existing content was migrated from shortcode blocks to these blocks with identical front-end HTML
  (checked by diffing the live pages before and after).

Upstream, this would fit as native blocks: a **player block** in the Web Player plugin (today it only ships a
block wrapping the shortcode, without episode picker) and a **template block** in the Publisher.

### Languages

couch-blog.de now has an English version (TranslatePress, `/en/`). The theme-side texts of the player follow the page
language: sleep timer labels (`End of chapter`, screen reader texts), the copy button (`Copy cou.li/…`), share labels and
the hint in the subscribe dialog (`html.cb-en` in [`reference/pwp-subscribe.css`](reference/pwp-subscribe.css)).
The player's own strings (`Play episode`, `Share episode`) follow `navigator.language` – inside the player a
`runtime.language` option (or taking `<html lang>` of the embedding page) would let sites match their page language.

## 7. Subscribe dialog

| Desktop | Mobile | Night |
|---|---|---|
| ![Subscribe desktop](subscribe-desktop.png) | ![Subscribe mobile](subscribe-mobile.png) | ![Subscribe, night](subscribe-desktop-night.png) |

Ported in this branch (`apps/subscribe-button`):

- Softer backdrop (`bg-opacity-60` + `backdrop-blur-sm`) instead of near-black.
- Card with `rounded-3xl`, more padding and a large shadow; a short hint under the heading
  (“Pick your podcast app – new episodes will arrive automatically.”, new i18n key `SUBSCRIBE_HINT` in de/en/fr/ar).
- Apps as **tiles** in a two-column grid (one column on phones), 32 px icons, subtle lift on hover.
- Round close button and a pill-shaped “back” button; hover uses the theme's `brandDark`.
- Feed URL in a light field, “Copy URL” as a round button.

The screenshots show the theme version on Web Player 5.13 (where the colours are fixed in CSS); the ported
version uses the configured theme tokens.

## 8. Podlove mark and Apple Podcasts

![Player with the Podlove mark in the top-right corner](player-podlove-mark.png)

- **Podlove mark in the player card.** A small Podlove mark (15 × 23 px, drawn as SVG after the logo: dark
  portrait tile, heart on top, ring below) sits in the free top-right corner of the player card. It is quiet
  (45 % opacity, full on hover/focus), links to podlove.org and carries “Player by Podlove” as `title` and
  screen-reader text. It credits the project without competing with cover, title or controls.
  Markup and CSS: `reference/pwp-credit.html`, `reference/pwp-credit.css`.
- **Apple Podcasts goes to the show.** The `apple-podcasts` client gets the show's Apple ID as `service`
  (`{ "id": "apple-podcasts", "service": "6840950108" }`). The link then opens the show page in the
  Podcasts app (universal link) instead of the “copy URL” panel. Without an ID the dialog currently falls back to
  the copy panel; a `podcast://<feed>` link would be a friendlier fallback on Apple devices.
- **RSS tile optional.** The site leaves out the `rss` client – the feed address is offered elsewhere on the
  page – so the dialog only lists apps.
- **Related Publisher bug:** the Publisher stores the iTunes feed ID as `INT`. Current Apple IDs have ten digits
  and are silently capped at 2147483647 (wrong `atom:link rel="me"` and subscribe links) – reported in podlove/podlove-publisher#1612, fix in podlove/podlove-publisher#1613.

## 9. What is in this branch

| Change | Where | State |
|---|---|---|
| Template `cover` | `apps/player/src/templates/variant-cover.html`, `index.ts` | ported, builds |
| Story *Player/Templates/Cover* | `apps/docs/src/stories/player/templates/cover.story.vue` | added |
| Subscribe dialog redesign | `apps/subscribe-button/src/**` | ported, builds |
| `SUBSCRIBE_HINT` | `apps/subscribe-button/lang/*.ts` | added |
| Light tab panels, toggle, tab pills on mobile | `design-proposals/couch/reference/pwp-couch.css` | reference only |
| Night mode, moonlit cover, growing cover, tap to play | `reference/pwp-couch.css`, `reference/theme-glue.js` | reference only |
| Line icons, link tab | `reference/pwp-couch.html` | reference only |
| Sleep timer | `reference/pwp-sleep.js`, `reference/pwp-couch.html` | reference only |
| Podlove blocks (player, episode head, template, subscribe) | `reference/blocks/` | reference only |
| Podlove mark in the player card | `reference/pwp-credit.html`, `reference/pwp-credit.css` | reference only |
| Apple Podcasts client with `service` (Apple ID), no RSS tile | player config (site) | reference only |
| Original theme template and CSS | `design-proposals/couch/reference/` | reference only |

`pnpm --filter @podlove/subscribe-button build` and `pnpm --filter @podlove/player build` succeed
(Node 22, pnpm 8). Not yet checked visually in Histoire.

## 10. Open questions

1. Is a new variant (`cover`) welcome, or should the XL template evolve instead?
2. Should tab triggers get an official label slot/prop (the template currently puts text into the trigger slot)?
3. Light panels: new theme tokens (e.g. panel background) or a variant of the tab components?
4. Is the subscribe button on the cover acceptable, or should it stay a separate control?
5. Mobile: is a round, icon-only play button acceptable for accessibility (it keeps its `title`/`aria-label`)?
6. Night mode: a second token set in the theme config, or should sites keep swapping tokens themselves?
7. Sleep timer: welcome as a component? Fixed steps (15/30/45/60/chapter) or configurable?
8. Cover as play target: fine for touch, but should it also get `role="button"` and keyboard focus, or is the
   play button enough for keyboard users?
9. A slot for site links in the tab bar (e.g. "Shownotes" to the episode page)?
10. Blocks: would a native player block with episode picker (Web Player) and a template block (Publisher) be welcome as PRs?
11. Language: should the player take the UI language from the embedding page (or a config option) instead of the browser?
12. Would a small Podlove mark in the player (as shown) be welcome as an optional, official element?
13. Subscribe dialog: fall back to `podcast://<feed>` for Apple Podcasts when no Apple ID is set, instead of the copy panel?
