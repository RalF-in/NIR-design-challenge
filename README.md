# BRTA online services: a redesign concept

This is the frontend for my entry to the a2i UI Design Challenge. It reimagines the Bangladesh Road Transport Authority (BRTA) website in an ink wash style: paper tones, a hand-painted Padma Bridge with traffic moving across it, and soft raised and pressed surfaces instead of the usual green boxes.

It is a design concept, not the official site. There is no backend. Every number, fee, office and notice is sample data, and anything you type stays in your own browser.

## Running it

Open `index.html` in a browser. That's it, there is no build step.

If your browser is strict about pages opened from disk, serve the folder instead:

```
npm start
```

and go to http://localhost:8080.

## What's in it

Every page works in Bangla and English, and the choice is remembered.

- **Home**: the bridge scene (click it to pause the traffic), a search box for vehicle, licence or application numbers, all eight services, the latest notices and a nearest office picker.
- **Service pages** for driving licence, licence renewal, vehicle registration, tax token, fitness certificate, route permit, ownership transfer and exam results. Each one has its steps drawn as a road you scroll along, a document checklist that remembers what you've ticked, fees, questions and answers, and buttons to apply or book a visit.
- **Track status**: search by any of the three numbers, see recent searches, and see your own applications once signed in.
- **Sign in** with a mobile number and a one-time code. No SMS is sent; the code is always `123456`.
- **My account**: applications with their progress, a vehicle with tax and fitness validity, a licence card, and booked office visits you can cancel.
- **Online application**: four steps (applicant, service details, documents, review and fee) with checks on every field, file uploads up to 2 MB, a saved draft, and an application number at the end that you can track.
- **Book an office visit**: pick a service, an office, a working day and a free time slot, and get a token.
- **Notices** with category filters and search, and a page for each notice with a sample attachment.
- **Offices** filtered by division or searched by name, each with its services and a booking link.
- **Fees and forms**: every fee table, a small fee calculator and sample form downloads.
- **Help**: searchable questions from all services, the 16107 hotline and a feedback form.

The readability controls in the top bar (text size, high contrast, light, dark or automatic theme) apply everywhere. The automatic theme follows sunrise and sunset in Dhaka. You can force the sky for testing with `?sky=dawn`, `?sky=day`, `?sky=dusk` or `?sky=night`.

## How it's built

Plain HTML, CSS and JavaScript. No framework.

```
index.html        the page shell and every view
css/base.css      the ink wash look from the original prototype
css/pages.css     styles for the added pages
js/sky.js         picks day or night before the page paints
js/data.js        all words in both languages and the sample data
js/core.js        helpers, sign in state, the search boxes, readability
js/scene.js       the animated bridge scene
js/views.js       home and service pages, scroll effects
js/pages.js       track, sign in, account, apply, booking, notices, offices, fees, help
js/router.js      language switching, menus and the #page/address routing
img/              the BRTA emblem and the day and night bridge paintings
tests/smoke.js    a test that walks through every page in a simulated browser
```

Addresses look like `#service/licence`, `#notice/<id>` or `#apply/tax`, so any page can be bookmarked or shared. Account, application and booking pages ask you to sign in first and bring you back afterwards.

## Testing

```
npm install
npm test
```

The test loads the site in jsdom, opens every page in both languages, and runs through signing in, a full licence application, booking and cancelling a visit, the fee calculator, the notice and office filters and the feedback form. It fails on any script error or on a page left empty.
