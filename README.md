# Save the Date

Amy & Bobby's save-the-date, live at https://amyandbobby.github.io/. A single screen on phone and desktop that opens with a short Three.js intro and settles on the card.

| Page | Design |
| --- | --- |
| [`index.html`](index.html) | **The save-the-date guests receive** at https://amyandbobby.github.io/ — floral, in sand, dusty rose, terracotta, sage and olive. 3D petals blow in and gather into a wreath around the names and date, then part as the beach photo paints in and the text settles into place. |
| [`invitation/`](invitation/index.html) | **The wedding website** (draft, not linked yet) at https://amyandbobby.github.io/invitation/. Guests arrive under a sheet of frosted vellum on which their logo draws itself (the arch, then the A & B, then their names and the date); the vellum then lifts away like tissue paper as the first of four beach photographs of Amy & Bobby comes into focus and their names write themselves in. The photographs then take turns, each held for three and a half seconds with a slow push-in before the next fades in over it, with a hairline for each photograph at the bottom left. Then: the formal invitation card, framed by a watercolour border of the florist's garden flowers climbing both sides on slender vines, with, on wide screens, a satin ribbon slipping out from under it; a countdown over their photo by the sea (`assets/beach-kiss.jpg`), our story (How We Met shows the phone screen from the day they matched, `assets/story-match.webp`, filling a slimmer arch shaped to it; Our First Date shows Foxy Brown, `assets/story-foxy-brown.webp`, cropped square around its sign, in a square arch; the proposal chapter shows `assets/story-proposal.jpg`), the schedule on a card over the tablescape (`assets/tablescape.jpg`), venue with a drawn sketch map (tapping it opens directions), travel and parking, dress code, RSVP form (each guest can add a plus one; each reply is emailed to Amy), gifts, and, to close, their initials drawn in the sand (`assets/sand-heart.jpg`) with the date and place. Edit the details in its `CONFIG` block; connect the RSVP form with [`invitation/rsvp/README.md`](invitation/rsvp/README.md). |
| [`floral.html`](floral.html) | Forwards to the main address, so older links keep working. |
| [`noir.html`](noir.html) | The black & white alternate. Not linked from the site. |

![Floral on a phone](previews/floral-phone.jpg)

## Preview locally

The pages load their photos as WebGL textures, so open them through a local server rather than straight from disk:

```bash
python3 -m http.server 8420
```

Then visit http://localhost:8420/.

Two URL options help when checking the intro: `?skip=1` shows the finished card straight away, and `?t=3.5` freezes the intro at 3.5 seconds.

The wedding website plays its opening in full on every visit, starting once the page is in view: `?skip=1` goes straight to the page, and `?freeze=1800` holds the opening at 1.8 seconds (on your own computer only). A link to a section such as `#rsvp` goes straight there; a tap or key press skips ahead. To play a song, set `CONFIG.music` to an audio file: the opening then waits on "Tap to open" (phones only allow sound after a tap), and a small pause button appears.

## Edit the details

The names, date, venue and calendar event live in the `CONFIG` block near the top of each page's first script. Change them there.

The website's first screen shows `assets/beach-twirl.jpg`, `beach-dance.jpg`, `beach-embrace.jpg` and `beach-swing.jpg` in that order (portrait, 1333 × 2000); to change one, replace the file, and if the faces sit higher or lower, adjust that photograph's `--pos` in the slideshow markup. The couple's photo is `assets/amy-bobby-bw.jpg` (black & white, cropped close on the couple) and `assets/amy-bobby.jpg` (floral, full colour). To use a different photo, replace those files (3:4, 1356 × 1808) or point `CONFIG.photo` at a new file. The other images in `assets/` are AI-generated spares from the original template.

Their logo is `assets/logo.png` (the original artwork, 2000 × 2000). The website uses pieces cut from it: on the opening vellum, the arch is drawn in code (traced from the artwork so it can draw itself) with `assets/logo-monogram.webp` (the A & B) and `assets/logo-names.webp` (names and date) laid in it; the menu bar uses `assets/logo-mark.webp`, a small version with the arch and the script drawn a little bolder so it still reads at 48px tall. For a new logo, these need cutting again from the new artwork.

The flower border on the invitation card is `assets/flower-frame.webp` (computers and tablets, 1280 × 1928) and `assets/flower-frame-tall.webp` (phones, 1200 × 2122): transparent watercolour frames painted with an AI image model (GPT Image, through Higgsfield) to the florist's plan, garden roses, ranunculus, spray roses, sweet peas, cosmos and Queen Anne's lace at varying heights in ivory, blush and peach. The card keeps at least the painting's shape, so it shows whole; where the words make the card taller (on phones), the middle of the vines fills the gap. To swap a painting, keep its size and shape, or update `--fr` (its height ÷ width) in the card's styles.

## Publish

Any static host works (Netlify, Vercel, Cloudflare Pages, or GitHub Pages, which needs a paid GitHub plan for a private repository). Before sharing:

- Make the `og:image` and `twitter:image` tags absolute, and set `og:url`, so link previews show the card. Both pages mark the spot with a comment.
- Opened normally, "Add to calendar" downloads an `.ics` file. Inside a frame (an embed or a shared preview), where downloads are blocked, it opens Google Calendar instead.

Both pages respect `prefers-reduced-motion` and fall back to the plain card if WebGL or the CDN is unavailable.
