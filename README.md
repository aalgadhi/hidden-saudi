# Hidden Saudi

A Saudi culture and experience discovery website, ready to open on your PC or host with GitHub Pages. Plain HTML, CSS, and JavaScript; no installation, build command, or API key is required.

## Open it on your PC

1. Extract the ZIP completely.
2. Double-click `index.html`. Keep the other files and `assets/` folder alongside it.

The complete website, Arabic fonts, photographs, saved experiences, regional explorer, and trip planner run locally. No server is required for the default preview. This is an English interface with Arabic titles and cultural terms; it does not claim to be a full Arabic translation.

## Publish on GitHub Pages

1. Extract this ZIP.
2. Create a GitHub repository, for example `hidden-saudi`.
3. Upload the **contents** of this folder into the repository. `index.html` must be at the repository root, alongside the CSS and JavaScript files and the `assets/` folder.
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, select **Deploy from a branch**. Choose **main** and **/(root)**, then **Save**.
6. Wait for GitHub to finish publishing. The Pages settings show your website URL.

All paths are relative, so the same files support both a repository website and a custom domain. Keep the included `.nojekyll` file when uploading with Git. No GitHub Actions workflow is needed.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Included behavior

- Six specific Saudi experience concepts: Diriyah, a Riyadh kashta, Saudi coffee and dates, Najdi architecture, a Najdi table, and Al-Sadu weaving.
- Arabic experience titles and locally hosted Arabic typography.
- Najdi doorway details, clay and date-palm colors, and original weaving-inspired UI patterns.
- A keyboard-accessible regional culture explorer for Najd, Hijaz, Al-Ahsa, and Asir.
- Cultural context in the experience previews and a hospitality section introducing everyday expressions.
- Publicly accessible cultural references and photograph attributions.
- Combined theme and duration filtering, sorting, and an empty-results state.
- Experience detail dialogs with itineraries and proposed inclusions.
- Saved experiences retained in the visitor's browser when storage is available.
- A three-step trip planner with date, group size, guide language, guest details, review, and sample totals.
- Downloadable trip plans.
- Mobile layouts, native keyboard-accessible dialogs, visible focus states, and reduced-motion support.
- Local images and fonts. The default site needs no external network requests after its files load.

The Diriyah evening, SAR 599 pilot price, four-hour duration, eight-guest limit, and itinerary come from the supplied investor pitch. The other experiences and prices are illustrative concepts. Regional stories are editorial introductions, not a claim that tours operate in those regions. The website labels them accordingly.

## Booking behavior

**The default website creates trip plans. It does not accept live reservations or payments.** It does not check availability, reserve seats, send emails, or store guest details. It never presents a sample plan as a booking confirmation.

GitHub Pages serves static files. To receive actual booking **requests**, connect a form-handling service or your own HTTPS API using `config.js`:

```javascript
window.HIDDEN_SAUDI_CONFIG = {
  bookingEndpoint: "https://YOUR-SERVICE.example/booking-requests",
  bookingNotice: "A request is not a confirmed reservation. The team must confirm availability and the final price."
};
```

The sample URL above is a placeholder. Leave the value empty until you have configured and tested your receiving service. The site detects an HTTPS endpoint and changes the planner's final action to **Send booking request**. It sends JSON only after explicit submission. A successful HTTP response means that the request was accepted by that service; it never claims a reservation is confirmed.

### Receiving API contract

Accept an HTTPS `POST` with `Content-Type: application/json`. If hosted separately, allow CORS from your GitHub Pages origin, including the preflight `OPTIONS` request and `Content-Type` header. Return a successful 2xx status only after accepting the request.

The request body includes:

- `request_id`: a stable identifier for retries of that submitted plan.
- `experience_id`, `experience`, `date` (`YYYY-MM-DD`), `guests`, `language`.
- `name`, `email`, `hotel`, `notes`.
- `currency` (`SAR`), `sample_total`, `consent`, and `source`.

Validate inputs and compute actual prices on the server. Treat `sample_total` as display information; visitors can edit browser code. Deduplicate using `request_id`, apply abuse protection, and provide the appropriate data handling and booking policies for your actual service. A timeout or failed response preserves the form and reports that delivery could not be verified.

For confirmed reservations or payments, your booking service must handle inventory, trusted pricing, payment processing, and confirmation. There is no payment form or card collection in this project. Put secrets only on the server, never in this public repository.

## Make it yours

| Change | File |
| --- | --- |
| Experience titles, Arabic names, prices, images, limits, itineraries, cultural notes | `experiences.js` |
| Regional culture descriptions, images, and tab behavior | `culture.js` |
| Brand copy, hero, story, FAQs, footer, page metadata | `index.html` |
| Saudi visual identity, new sections, Arabic typography, and responsive rules | `culture.css` |
| Core layout, controls, and dialog styling | `styles.css` |
| Filters, saved experiences, and trip-planning behavior | `app.js` |
| Booking request endpoint and submission notice | `config.js` |
| Photography, fonts, browser icon | `assets/` |

Before offering real trips, replace concept content with your confirmed offers and update the preview notices and FAQs to describe your actual process.

## Privacy and browser support

Only experience IDs are saved to `localStorage` under `hidden-saudi-saved`. Names, emails, hotel preferences, and notes are held in the current page's memory. They are included in the downloaded plan at the visitor's request, or sent to the configured endpoint on explicit submission. The site includes no analytics, tracking scripts, or cookies.

Designed for current Chrome, Edge, Firefox, and Safari. A modern browser with native `<dialog>` and JavaScript support is required for the interactive features.

See `CREDITS.md` and the font license files for asset sources.
