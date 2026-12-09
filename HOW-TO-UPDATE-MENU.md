# Updating the menu (for the restaurant owner)

The menu lives in **one file**: `menu-data.js`.

Each dish is one line that looks like this:

    { name: "Jollof rice & chicken", price: "₦4,500" },

- **Change a price** → edit the number inside the quotes: `"₦5,000"`
- **Add a dish** → copy a line, change the name and price, keep the comma at the end
- **Remove a dish** → delete the whole line
- Every line needs a comma at the end **except the last one**

Then save the file. The site updates the next time it is loaded.

If you'd rather not touch the file, just send the new prices to your developer and they will update it in minutes. Nothing else on the site needs to change.

## If something goes wrong

If a comma or quote is missing, the website will show the **last default menu** instead of an empty menu. Nothing breaks for customers. Just correct the line, or send the file to your developer and they will fix it.
