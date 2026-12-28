# Malacoma-B Birthday Poster Maker

A website that makes birthday posters: add a photo, name and birthday, then download the poster.
It runs on GitHub Pages only. There is no server and no database, and photos never leave the user's device.

## Website

https://mbbdayposting.github.io/

If it does not open, go to **Settings > Pages**, set **Branch** to `main` and `/ (root)`, then **Save**.

## Add the church logo for everyone

Upload the logo to the repository with the exact name `logo.png`, beside `index.html`. A see-through background looks best.

## Change the default words

Edit the `DEFAULTS` part at the top of `app.js`: poster year, message, bottom line and church name.

## Files

- `index.html`: the page
- `app.js`: how it works
- `messages.js`: the ready-made birthday messages; add or change them here
- `assets.js`: poster artwork and fonts
- `vendor/selfie/`: background remover (MediaPipe Selfie Segmentation by Google, Apache License 2.0)

Fonts: Kaushan Script and Outfit (SIL Open Font License).

The background remover works only on the website, not when `index.html` is opened directly from a folder.
