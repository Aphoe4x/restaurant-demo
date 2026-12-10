# Updating a restaurant page

There are two different things in this repo.

## 1. The demo site (what you send to prospects)

The public demo is the repo root:

- https://aphoe4x.github.io/restaurant-demo/

It is generated from `tools/clients/terra.json`. Do not edit `index.html` by hand, because the build overwrites it.

## 2. A personalised preview (one per restaurant)

Each real restaurant gets its own page:

- `tools/clients/<slug>.json` holds the content: name, address, phone, hours, dishes, photos.
- `node tools/build-previews.js` turns it into `preview/<slug>/` and `data/<slug>.js`.

The preview is `noindex`, uses `../../` for shared files, and carries its own Open Graph tags so a WhatsApp link shows the restaurant's name and photo.

### Adding a restaurant

1. Copy an existing file in `tools/clients/`.
2. Change `slug`, `name`, `area`, `address`, `phone`, `whatsapp`, `hours`.
3. Point `hero`, `signatures`, `gallery` and `story.image` at real photos in `assets/`.
4. Set `ogImage` to a 1200x630 crop. This is the WhatsApp preview image.
5. Run `node tools/build-previews.js`.
6. Open `preview/<slug>/` locally, then commit and push.

Rules for content:

- Only use dish names and prices the restaurant actually publishes. If prices are not public, omit them. The menu note explains that prices change.
- No em dashes. The build script rejects them.
- Do not say a restaurant has no website. Some do. Show the style instead.

### Editing the menu

For the demo, edit the `menu` array in `tools/clients/terra.json`, then rebuild.

For a paying client, the menu is not edited in this repo. They get a Laravel admin panel and update dishes and prices there. This static page is only the preview.

## Photos

Cassia's preview uses real photos recovered from their old site (Wayback, 2023) and resized into `assets/cassia/web-*.jpg`.

Keep images web-sized: hero around 1200px wide, dishes around 900px, gallery around 1000px. A 6MB phone photo will make the page slow on mobile data.

## Checking it

- Desktop: `php -S 127.0.0.1:8123 -t .` then open `http://127.0.0.1:8123/preview/<slug>/`.
- Mobile: the layout is checked at 360px with no horizontal overflow.
- Link preview: the tags in the page source (`og:title`, `og:description`, `og:image`) are what WhatsApp reads.
