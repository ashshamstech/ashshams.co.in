# ashshams.co.in

Website for ashshams.co.in — a static site plus one PHP endpoint for the
contact form.

## Layout

```
index.html          Home page: services, products, clients, contact form
about-us.html       About page
privacy.html        Privacy policy (covers the site and every product)
tnc.html            Disclaimer & terms of use (covers every product)
sharebook.html      Redirect stub -> sharebook/   (keeps the old URL working)
weighbridge.html    Redirect stub -> weighbridge/ (keeps the old URL working)
sharebook/          Everything ShareBook   (see below)
weighbridge/        Everything Weighbridge (see below)
taqweem/            Taqweem's Windows download (see below)
assets/             CSS, JS, fonts and images shared by the whole site
php/contact.php     Contact form handler
php/config.php      Contact form settings
```

Each product owns a directory, so that one address covers the product
page, its downloads and any legal documents it needs. The pages keep the
site's own theme and reach the shared CSS, JS and images through `../assets/`.
Product grid icons stay in `assets/images/products/` with the rest of the
home page's icon set.

### The sharebook/ directory

Everything ShareBook lives under `sharebook/`, because
`https://ashshams.co.in/sharebook/` is the one address used by the
program itself, by the Microsoft Store listing and by this site.

```
sharebook/index.html      Product page (served at /sharebook/)
sharebook/privacy.html    ShareBook privacy policy  <- the Store checks this URL
sharebook/terms.html      ShareBook disclaimer & terms
sharebook/SHAREBOOK.zip   Trial download
sharebook/assets/         Screenshots, logo, favicon, poster, demo video
```

ShareBook is also published on the Microsoft Store, at product ID
`9PF7PNCC49M3`. The listing is linked from three places: both buttons on
the ShareBook page (hero and the closing banner) and the ShareBook card on
the home page. The link is deliberately the bare
`https://apps.microsoft.com/detail/9PF7PNCC49M3`, with no `hl`, `gl` or
`ocid` query string: Microsoft adds the visitor's own language and country,
and `ocid=pdpshare` is the tracking tag the Store's Share button appends,
which would make ordinary website traffic show up in the Store's reports as
shared links. If the listing is ever re-published under a new product ID,
those three links are the ones to change.

`sharebook/privacy.html` and `sharebook/terms.html` are **generated**, not
hand-written. Their text comes from the program's own `sharebook/legal.py`,
so the same wording appears in the program and on the web. To change them,
edit that text in the program and re-run

```
py -3.12 tools\make_web_legal.py <path to this sharebook directory>
```

then commit the two files it rewrites. Do not edit them here: the next run
would overwrite your changes. The generator emits CRLF line endings; they
are stored with LF in this repository, which changes nothing a browser or
the Store sees.

The site-wide `privacy.html` and `tnc.html` still cover ShareBook in
general terms and link across to these two as the governing documents.

### The weighbridge/ directory

```
weighbridge/index.html    Product page (served at /weighbridge/)
```

That is the whole of it. The indicator readout in the hero is live markup
styled by the `.wb-` rules in `assets/css/product-page.css`, not a
screenshot, so the page needs no images of its own. Weighbridge has no
download yet; its buttons lead to the contact form. Its legal links point
at the site-wide `privacy.html` and `tnc.html`, which carry a Weighbridge
section each.

### The taqweem/ directory

```
taqweem/TAQWEEM.zip       Taqweem for Windows download
```

**Do not put an `index.html` in `taqweem/`.** The Taqweem web app already
lives at `https://ashshams.co.in/taqweem/` on the server and is *not* kept
in this repository. It is a PWA made up of `index.html`, `manifest.json`,
`sw.js`, `icon.svg`, `icon-192.png` and `apple-touch-icon.png`. Adding a
page here would overwrite the running app on the next deploy.

For the same reason, deploy by uploading or overwriting files, never by
mirroring this repository onto the web root with deletion enabled: a
mirror would remove the web app, and the shared host may hold other files
this repository does not know about.

Taqweem therefore has no product page of its own; the web app is the
page, and the home page's Taqweem card links to it, to Google Play and to
the Windows zip.

### Published prices

Both product pages carry their prices in a `.pp-price` block in the hero,
styled in `assets/css/product-page.css`. One row per tier, the figure first
so the numbers line up in a column:

```
ShareBook      Rs 25,000   full licence, one user on one computer
Weighbridge    Rs 25,000   one user on one computer, no LAN
               Rs 50,000   with LAN, several computers on the same data
```

There is one such block per page and nowhere else, so changing a price
means editing `sharebook/index.html` and `weighbridge/index.html` only.

These are the direct, single-buyer prices. Businesses, multiple users, more
than one site and bulk licensing all go through the contact form, which the
note under each price links to; the Weighbridge closing banner offers the
same help choosing between the two tiers.

No GST is shown, by decision - the figure on the page is the figure. If that
changes, say so in the note under the price rather than in the figure
itself. The scope wording matches `sharebook/terms.html`, which says an
activation key is issued for one computer or one licensed USB drive; keep
the two in step.

The Microsoft Store lists ShareBook as a free download, which is correct:
the download and the trial are free and the fee is for activation. Anyone
comparing the two should not find a contradiction, but it is worth
remembering when either is reworded.

### Trial downloads

`SHAREBOOK.zip` sits in `sharebook/` and `TAQWEEM.zip` in `taqweem/`;
both are linked directly, by the two "Download free trial" buttons on the
ShareBook page and by "Download for Windows" on the Taqweem card on the
home page. Each link carries the `download` attribute and the
file size is printed beside it.

Replacing a build is a matter of overwriting the zip with the same name;
no HTML changes are needed unless the size shown should change. If you
add a download for another product, keep the same pattern so the size
and what the zip contains stay visible before anyone clicks.

Note that every version committed stays in the repository's history, so
pushing a new 12 MB build each time grows the clone for good. If that
becomes a nuisance, GitHub Releases or plain hosting-side uploads keep
the binaries out of git.

## Why the pages render the way they do

Two things here exist to stop a slow or unreachable third party turning the
site into a blank white screen. Both are easy to undo by accident, so:

**The preloader must never be the only thing standing between a visitor and
the page.** `.preloader` is an opaque, full-screen overlay at
`z-index: 999999999`. The template hid it only on `window.load`, which waits
for *every* subresource - fonts, images, iframes - so one slow request left
the whole page blank for as long as that request took, with no partial
render. It is now hidden on whichever comes first: `load`, a watchdog two
seconds after the DOM is ready, or a pure-CSS animation at five seconds that
covers `main.js` not running at all. The overlay also carries
`pointer-events: none`, because a faded-out overlay that still catches
clicks is its own bug.

**Web fonts must not be able to block rendering.** `main.css` used to start
with an `@import` of Google Fonts' Spartan - a font the site never uses. An
`@import` is the worst case: it is render-blocking, it is fetched only after
the parent stylesheet has been parsed rather than in parallel, and until it
resolves *the whole of `main.css` does not apply*. With
`fonts.googleapis.com` slow or blocked, that alone blanked every page. It is
gone. The remaining Poppins link is fetched with
`media="print" onload="this.media='all'"` so it can never block first paint,
with a `<noscript>` copy behind it, and asks for only the five weights the
CSS actually uses (400, 500, 600, 700, 800) rather than all 18 weight and
italic combinations - 15 `@font-face` declarations instead of 72 across the
two families.

If you add a font weight to the CSS, add it to that URL on every page, or it
will silently fall back to the nearest one.

## Deploying

Upload the whole directory to the web root. Everything except `php/` is
static; `php/` needs PHP 7.4 or newer with the `mail()` function enabled,
which is the default on essentially every shared host.

### After changing CSS or JS

`assets/css/main.css`, `assets/js/main.js` and `assets/js/contact-form.js`
are linked with a `?v=` version string:

```html
<link rel="stylesheet" href="assets/css/main.css?v=20260815" />
```

Bump that value in `index.html` and `about-us.html` whenever you edit one
of those files. Browsers cache stylesheets for as long as the server tells
them to, so without a new URL a returning visitor keeps the old version and
sees a half-styled page. Changing the number makes it a new URL and forces
a fresh fetch.

The site sits behind Cloudflare, which caches CSS and JS at its edge with
`cache-control: public, max-age=604800` — seven days. That cache is shared
by every visitor, so uploading a new file is not enough on its own: until
the edge copy expires, Cloudflare keeps serving the old one and the page
renders with new markup against old styles.

Two things keep that from happening:

1. The `?v=` string. A new value is a new cache key, so Cloudflare has
   nothing stored for it and fetches from the origin.
2. A cache purge after deploying, from the Cloudflare dashboard under
   **Caching → Configuration → Purge Everything**. This is what clears the
   unversioned URLs that visitors may still be holding.

To check what the edge is serving versus what is actually on the server:

```
curl -sI https://ashshams.co.in/assets/css/main.css | grep -i cf-cache-status
curl -s "https://ashshams.co.in/assets/css/main.css?cachebust=1" | grep -c form-main
```

A `cf-cache-status: HIT` on the first with different content from the
second means the edge copy is stale.

## Contact form

The form in `index.html` posts to `php/contact.php`, which validates the
submission and emails it to the address set in `php/config.php`.

Settings live in `php/config.php` and each one can also be supplied as an
environment variable, so you can change them without editing the file:

| Setting | Environment variable | Default |
| --- | --- | --- |
| Where enquiries are delivered | `CONTACT_RECIPIENT` | `salimshivani@gmail.com` |
| From address on outgoing mail | `CONTACT_FROM_EMAIL` | `noreply@ashshams.co.in` |
| From display name | `CONTACT_FROM_NAME` | `AshShams Technologies Website` |
| Subject line prefix | `CONTACT_SUBJECT_PREFIX` | `[Website] ` |
| Submissions allowed per IP | `CONTACT_RATE_LIMIT` | `5` |
| Rate limit window, seconds | `CONTACT_RATE_LIMIT_WINDOW` | `3600` |
| Minimum seconds before submit | `CONTACT_MIN_SECONDS` | `3` |

### Before going live

**`CONTACT_FROM_EMAIL` must be a real mailbox on a domain this server is
allowed to send for**, normally the site's own domain. Putting the
visitor's address there instead is what causes contact form mail to land in
spam or be rejected outright, because it fails SPF and DMARC. The visitor's
address goes in `Reply-To`, so replying from your mail client still reaches
them.

Send yourself a test enquiry after deploying. If nothing arrives:

- Check the recipient's spam folder first.
- Look in the server's PHP error log; failures are recorded there.
- If mail still does not go out, set `set_envelope_sender` to `false` in
  `php/config.php`. A few hosts reject the `-f` parameter the script passes
  to sendmail.
- Hosts that block `mail()` entirely require SMTP. That means adding a
  library such as PHPMailer and swapping the single `mail()` call in
  `php/contact.php` for an SMTP send.

### How submissions are filtered

- Required fields, email format and length limits are checked server side,
  regardless of what the browser did.
- Carriage returns and line feeds are stripped from anything that reaches a
  mail header, which is what prevents header injection.
- A hidden honeypot field catches bots that fill in every input.
- Submissions arriving within `CONTACT_MIN_SECONDS` of the page rendering
  are rejected.
- Each IP is limited to `CONTACT_RATE_LIMIT` submissions per window, with
  the counter kept in the system temp directory.

The form works without JavaScript: it posts normally and the handler
returns a plain confirmation page. With JavaScript it submits in the
background and shows the result inline.

## Local preview

`npm start` serves the site with `http-server`, which is fine for the
static pages but will not run `php/contact.php`. To exercise the form
locally use PHP's built in server instead:

```
php -S 127.0.0.1:8000 -t .
```
