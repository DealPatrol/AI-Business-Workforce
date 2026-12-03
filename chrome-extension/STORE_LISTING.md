# Chrome Web Store listing — Are you the answer?

Draft copy for Cole to paste. Do not publish from this repo. The $5 developer fee and the submit button are Cole’s.

Privacy policy URL (must be live on the production site before review):

https://frontporchgrowth.com/chrome-extension/privacy

Package to upload: `chrome-extension/dist/are-you-the-answer.zip`

## Title

Are you the answer? by Front Porch Growth

42 characters. Limit 75.

## Short description

See if a local business has the public signals AI answer engines use. Free, on the page you open.

97 characters. Limit 132. This matches `manifest.json`.

## Long description

Are you the answer? is a free check from Front Porch Growth for local businesses.

Open a Google Maps business listing or a business’s own website, click the icon, and see whether the public signals AI answer engines tend to use are on that page:

- Structured data, such as LocalBusiness, with the shop’s name
- A Google listing
- Reviews
- FAQ content
- A name, address, and phone that agree with each other

The check runs in the browser on the tab you have open. It does not ask ChatGPT, Perplexity, Google AI Overviews, or Gemini. It does not crawl the web, and it does not run in the background. “Likely, from this page” means those signals are in place. It is not a promise that an AI tool will name the business.

Get the free audit opens a form on frontporchgrowth.com with the business name, website, and town filled in when the page showed them. Send the form only if you want a person to run the real check. The phone number on the listing stays on your device.

Front Porch Growth is a local-services agency in Hanceville, Alabama. This extension is not made by Google and is not affiliated with Google.

Privacy: https://frontporchgrowth.com/chrome-extension/privacy

## Category

Productivity

Language: English

## Screenshots

Upload these 1280×800 PNGs from `chrome-extension/store-assets/`. They use a fictional shop, Porchlight Heating & Air in Cullman. They are samples of the popup, not a live AI result.

1. `store-maps-1280x800.png` — Popup on a sample Google Maps listing. Signal score 8 of 10, “Likely, from this page,” with the free-audit button.
2. `store-website-1280x800.png` — Popup on a thin sample website. Signal score 1 of 10, “Unlikely, from this page,” and the same audit button.
3. `popup-maps.png` and `popup-website.png` — The popup on its own, if the store form accepts a smaller image. If it only accepts 1280×800 or 640×400, use the two files above.

## Single purpose

Shows whether the open Google Maps listing or business website has the public signals AI answer engines use, and links to a free audit with the business name, website, and town filled in.

## Permission justifications

- activeTab: Used only after the user clicks the icon, to read the address of that one tab.
- scripting: Used only after the user clicks the icon, to read structured data, contact details, reviews, and FAQ signals on that same tab.

There are no host permissions. The extension does not run a background script.

## Data the dashboard asks about

The extension does not collect user data. The check is not sent anywhere. Clicking “Get the free audit” opens frontporchgrowth.com in a new tab, with the business name, website, town, and trade in the link when the page showed them. That is the user visiting the site. The site receives those fields only if the person sends the audit form.

Recommended certifications, matching the privacy policy:

- No user data collected by the extension
- No data sold
- No data used for creditworthiness or unrelated purposes
- No remote code

If a reviewer treats the audit link as a transmission, the honest description is: business name, website, town, and trade are placed in the URL only when the user clicks the button, only to prefill the free audit, and are not sold.

## What Cole does to submit

1. Merge this change and wait until https://frontporchgrowth.com/chrome-extension/privacy loads. Reviewers open that URL. A preview URL can disappear.
2. Open https://chrome.google.com/webstore/devconsole in the Google account that should own the listing.
3. If Chrome still asks, pay the one-time $5 developer registration fee and accept the developer agreement. That fee is not paid from this repo.
4. New item. Upload `chrome-extension/dist/are-you-the-answer.zip`. Do not upload the repo or the whole `chrome-extension` folder.
5. Store listing: paste the title, short description, and long description above. Category Productivity. Language English.
6. Upload `store-maps-1280x800.png` and `store-website-1280x800.png`.
7. Privacy: paste https://frontporchgrowth.com/chrome-extension/privacy
8. Privacy practices: paste the single purpose and the permission notes. Certify that the extension does not collect user data, does not sell data, and contains no remote code.
9. Distribution: Public.
10. Submit for review. Do not expect the listing to be live the same day. Google reviews it.
11. After it is approved, put the store URL in `STORE_URL` at the top of `app/chrome-extension/page.tsx` and ship that change. The install button on https://frontporchgrowth.com/chrome-extension appears only when that constant is an https link.
