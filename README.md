# Save the Date

Amy & Bobby's save-the-date, live at https://amyandbobby.github.io/. A single screen on phone and desktop that opens with a short Three.js intro and settles on the card.

| Page | Design |
| --- | --- |
| [`index.html`](index.html) | **The save-the-date guests receive** at https://amyandbobby.github.io/ — floral, in sand, dusty rose, terracotta, sage and olive. 3D petals blow in and gather into a wreath around the names and date, then part as the beach photo paints in and the text settles into place. |
| [`invitation/`](invitation/index.html) | **The wedding website** (draft, not linked yet) at https://amyandbobby.github.io/invitation/. Guests arrive under a sheet of frosted vellum on which the gold A&B laurel monogram draws itself; the vellum then lifts away like tissue paper as the first of four beach photographs of Amy & Bobby comes into focus and their names write themselves in. The photographs then take turns, each held for three and a half seconds with a slow push-in before the next fades in over it, with a pause button and a hairline for each photograph at the bottom left. Then: the formal invitation card, framed by a heavy rule and a hairline with a row of dots between, stepped in at the corners (drawn by script to fit the card), with sprays of roses from Pierre-Joseph Redouté's paintings lying over the top-left and bottom-right corners, with, on wide screens, a satin ribbon slipping out from under it; a countdown over the peony arrangement (`assets/floral-urn.jpg`), our story, the schedule on a card over the tablescape (`assets/tablescape.jpg`), venue with a drawn sketch map (tapping it opens directions), travel and parking, dress code, RSVP form, gifts, and a black-and-white photo to close, signed "With love, A & B". Edit the details in its `CONFIG` block; connect the RSVP form with [`invitation/rsvp/README.md`](invitation/rsvp/README.md). |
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

The website's first screen shows `assets/beach-twirl.jpg`, `beach-lift.jpg`, `beach-embrace.jpg` and `beach-swing.jpg` in that order (portrait, 1333 × 2000); to change one, replace the file, and if the faces sit higher or lower, adjust that photograph's `--pos` in the slideshow markup. The couple's photo is `assets/amy-bobby-bw.jpg` (black & white, cropped close on the couple) and `assets/amy-bobby.jpg` (floral, full colour). To use a different photo, replace those files (3:4, 1356 × 1808) or point `CONFIG.photo` at a new file. The other images in `assets/` are AI-generated spares from the original template.

The roses on the invitation card are `assets/roses-top.webp` and `assets/roses-bottom.webp` (transparent, drawn for a card 640px wide and scaled with it). They are cut from four of Redouté's rose plates (*Rosa centifolia foliacea*, *Rosa muscosa multiplex*, *Rosa sepium flore submultiplici* and *Rosa evratina*, from *Les Roses*, 1817–1824), which are in the public domain; the scans come from Wikimedia Commons.

## Publish

Any static host works (Netlify, Vercel, Cloudflare Pages, or GitHub Pages, which needs a paid GitHub plan for a private repository). Before sharing:

- Make the `og:image` and `twitter:image` tags absolute, and set `og:url`, so link previews show the card. Both pages mark the spot with a comment.
- Opened normally, "Add to calendar" downloads an `.ics` file. Inside a frame (an embed or a shared preview), where downloads are blocked, it opens Google Calendar instead.

Both pages respect `prefers-reduced-motion` and fall back to the plain card if WebGL or the CDN is unavailable.
