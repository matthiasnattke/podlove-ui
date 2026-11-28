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

- **Cover first, with a little shine.** Large rounded poster with a deep shadow; the subscribe button sits as a
  translucent pill on the lower edge of the cover – it belongs to the show, not to the episode controls.
- **Current chapter above the controls**, in the accent colour.
- **Chapter and skip buttons are always visible** (not only while playing), the play button is the clear centre.
- **Labelled tabs** as pill buttons; the active one is filled. On phones they become a row of four equal buttons
  with icon above label, and the play button turns into a round icon-only button.

Code in this branch: [`apps/player/src/templates/variant-cover.html`](../../apps/player/src/templates/variant-cover.html),
registered as variant `cover`, plus a Histoire story *Player/Templates/Cover*.

## 3. Lighter tab panels

| Chapters | Transcript |
|---|---|
| ![Chapters](tab-chapters.png) | ![Transcript](tab-transcript.png) |

| Share | Files |
|---|---|
| ![Share](tab-share.png) | ![Files](tab-files.png) |

- White rounded card inside the player instead of a full-width dark block, round close button.
- **Chapters:** calm rows with hover, the progress of the running chapter as a soft accent fill.
- **Transcript:** serif body text for reading, round search field.
- **Share:** centred, labelled buttons (“cou.li/qfe5 kopieren”, WhatsApp, E-Mail) and a real **toggle switch**
  for “share current position” instead of a tiny checkbox.
- **Files:** tiles instead of a list.

These panels are **not yet ported** into the player components – the theme overrides the Tailwind classes from
outside (see [`reference/pwp-couch.css`](reference/pwp-couch.css)). Porting them would touch
`packages/components` / the tab components and should be discussed first (see open questions).

## 4. Subscribe dialog

| Desktop | Mobile |
|---|---|
| ![Subscribe desktop](subscribe-desktop.png) | ![Subscribe mobile](subscribe-mobile.png) |

Ported in this branch (`apps/subscribe-button`):

- Softer backdrop (`bg-opacity-60` + `backdrop-blur-sm`) instead of near-black.
- Card with `rounded-3xl`, more padding and a large shadow; a short hint under the heading
  (“Pick your podcast app – new episodes will arrive automatically.”, new i18n key `SUBSCRIBE_HINT` in de/en/fr/ar).
- Apps as **tiles** in a two-column grid (one column on phones), 32 px icons, subtle lift on hover.
- Round close button and a pill-shaped “back” button; hover uses the theme's `brandDark`.
- Feed URL in a light field, “Copy URL” as a round button.

The screenshots show the theme version on Web Player 5.13 (where the colours are fixed in CSS); the ported
version uses the configured theme tokens.

## 5. What is in this branch

| Change | Where | State |
|---|---|---|
| Template `cover` | `apps/player/src/templates/variant-cover.html`, `index.ts` | ported, builds |
| Story *Player/Templates/Cover* | `apps/docs/src/stories/player/templates/cover.story.vue` | added |
| Subscribe dialog redesign | `apps/subscribe-button/src/**` | ported, builds |
| `SUBSCRIBE_HINT` | `apps/subscribe-button/lang/*.ts` | added |
| Light tab panels, toggle, tab pills on mobile | `design-proposals/couch/reference/pwp-couch.css` | reference only |
| Original theme template and CSS | `design-proposals/couch/reference/` | reference only |

`pnpm --filter @podlove/subscribe-button build` and `pnpm --filter @podlove/player build` succeed
(Node 22, pnpm 8). Not yet checked visually in Histoire.

## 6. Open questions

1. Is a new variant (`cover`) welcome, or should the XL template evolve instead?
2. Should tab triggers get an official label slot/prop (the template currently puts text into the trigger slot)?
3. Light panels: new theme tokens (e.g. panel background) or a variant of the tab components?
4. Is the subscribe button on the cover acceptable, or should it stay a separate control?
5. Mobile: is a round, icon-only play button acceptable for accessibility (it keeps its `title`/`aria-label`)?
