/* Builds a personalised preview page for each restaurant in tools/clients/.
   Each client JSON becomes:
     data/<slug>.js          the page content
     preview/<slug>/index.html   a noindex page with its own link preview

   Run: node tools/build-previews.js
*/

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CLIENTS = path.join(__dirname, "clients");
const SITE = "https://restaurant-demo.adept-care-preview.workers.dev";

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function pageShell(client, { prefix, indexable }) {
  const title = `${client.name} Â· ${client.area}`;
  const description = client.intro || client.tagline || "";
  const canonical = indexable ? `${SITE}/` : `${SITE}/preview/${client.slug}/`;
  const image = client.ogImage
    ? (/^https?:\/\//.test(client.ogImage) ? client.ogImage : `${SITE}/${client.ogImage.replace(/^\//, "")}`)
    : "";

  const robots = indexable
    ? '<meta name="robots" content="index,follow">'
    : '<meta name="robots" content="noindex,nofollow">';

  const schema = indexable
    ? `\n<script type="application/ld+json">${JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Restaurant",
        name: client.name,
        servesCuisine: client.cuisine,
        address: { "@type": "PostalAddress", streetAddress: client.address, addressLocality: "Lagos", addressCountry: "NG" },
        telephone: client.phone,
        url: canonical,
        image: image || undefined,
        openingHours: (client.hours || []).map((h) => `${h.day} ${h.open}-${h.close}`)
      })}</script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(client.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${image ? `<meta property="og:image" content="${esc(image)}">` : ""}
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
${image ? `<meta name="twitter:image" content="${esc(image)}">` : ""}
<meta name="theme-color" content="#ffffff">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${prefix}styles.css">${schema}
</head>
<body>
<div id="app"></div>
<noscript>
  <div style="max-width:640px;margin:60px auto;padding:0 20px;font-family:system-ui,sans-serif">
    <h1>${esc(client.name)}</h1>
    <p>${esc(description)}</p>
    <p>${esc(client.address)}</p>
    <p>Phone: ${esc(client.phone)}</p>
  </div>
</noscript>
<script>window.SITE_BASE = "${prefix}";</script>
<script src="${prefix}data/${client.slug}.js"></script>
<script src="${prefix}site.js"></script>
</body>
</html>
`;
}

function validate(client, file) {
  const problems = [];
  ["slug", "name", "area", "address", "phone", "whatsapp", "tagline", "intro"].forEach((key) => {
    if (!client[key]) problems.push(`missing "${key}"`);
  });
  if (client.slug && !/^[a-z0-9-]+$/.test(client.slug)) problems.push('slug must be lowercase letters, numbers and dashes');
  if (!Array.isArray(client.hours) || client.hours.length === 0) problems.push('missing "hours"');
  if (!client.hero || !client.hero.image) problems.push('missing "hero.image"');
  if (!client.ogImage) problems.push('missing "ogImage" (used for the WhatsApp link preview)');

  const json = JSON.stringify(client);
  if (json.includes("\u2014")) problems.push('contains an em dash (use a comma or a colon)');
  if (/lorem ipsum/i.test(json)) problems.push("contains placeholder text");

  return problems;
}

function build() {
  if (!fs.existsSync(CLIENTS)) {
    console.error(`No clients folder at ${CLIENTS}`);
    process.exit(1);
  }

  const files = fs.readdirSync(CLIENTS).filter((f) => f.endsWith(".json"));
  if (!files.length) {
    console.error("No client JSON files found.");
    process.exit(1);
  }

  fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });

  let built = 0;
  let failed = 0;

  for (const file of files) {
    const full = path.join(CLIENTS, file);
    let client;

    try {
      client = JSON.parse(fs.readFileSync(full, "utf8"));
    } catch (error) {
      console.error(`\n${file}: invalid JSON - ${error.message}`);
      failed++;
      continue;
    }

    const problems = validate(client, file);
    if (problems.length) {
      console.error(`\n${file}: not built`);
      problems.forEach((p) => console.error(`  - ${p}`));
      failed++;
      continue;
    }

    // 1. Content file used by site.js at runtime.
    const dataFile = path.join(ROOT, "data", `${client.slug}.js`);
    const body = `/* Generated from tools/clients/${file}. Edit that JSON, then run node tools/build-previews.js */\nwindow.RESTAURANT = ${JSON.stringify(client, null, 2)};\n`;
    fs.writeFileSync(dataFile, body, "utf8");

    // 2a. The public demo lives at the repo root and is indexable.
    if (client.root) {
      fs.writeFileSync(path.join(ROOT, "index.html"), pageShell(client, { prefix: "", indexable: true }), "utf8");
      console.log(`built  index.html  and  data/${client.slug}.js  (demo root)`);
      built++;
      continue;
    }

    // 2b. Every real client gets a noindex preview with its own social preview.
    const dir = path.join(ROOT, "preview", client.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), pageShell(client, { prefix: "../../", indexable: false }), "utf8");

    console.log(`built  preview/${client.slug}/  and  data/${client.slug}.js`);
    built++;
  }

  console.log(`\n${built} built, ${failed} skipped.`);
  if (failed) process.exitCode = 1;
}

build();
