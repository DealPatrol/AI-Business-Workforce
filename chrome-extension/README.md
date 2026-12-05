# Are you the answer? Chrome extension

Free lead magnet for [Front Porch Growth](https://frontporchgrowth.com). On a Google Maps business listing or a business website, the popup reads that page and shows whether the public signals AI answer engines use are in place: structured data, a Google listing, reviews, FAQ content, and name, address, and phone.

The check runs on the device. It does not call ChatGPT or any paid API. **Get the free audit** opens https://frontporchgrowth.com/are-you-the-answer with the business name, website, and town filled in when the page showed them.

This folder is not published from here. Cole submits the zip to the Chrome Web Store himself.

## Load unpacked

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Choose this `chrome-extension` folder (the folder that contains `manifest.json`, not the zip).
5. Pin **Are you the answer?**
6. Open a Google Maps business listing, or a shop’s own website, and click the icon.

Chrome’s built-in pages (`chrome://`, the new tab page) cannot be read. Open the listing or the website first.

## Permissions

`activeTab` and `scripting` only. There are no host permissions. The extension can read a tab only after you click the icon, and only that tab. It does not run in the background.

## Package the Web Store zip

From the repo root:

```bash
pnpm extension:zip
```

That writes `chrome-extension/dist/are-you-the-answer.zip`. Upload that zip. Do not upload this whole folder, and do not upload the repo.

The zip contains the manifest, popup, check, privacy page, and icons. It leaves out this README, the tests, and the store screenshots.

## Privacy

Public policy: https://frontporchgrowth.com/chrome-extension/privacy

The same text ships in `privacy.html` for anyone reading it from the installed extension. If the policy changes, update both files and the phrases checked in `check.test.mjs`.

## Store listing

Paste-ready title, descriptions, category, and the submit steps are in `STORE_LISTING.md`.
