# Use It Up

Use It Up is a pantry tracker for adding, updating, searching, and reviewing food items. Common food-name suggestions can fill in a category, quantity, storage location, and editable typical best-before estimate; users can change these values. The best-before date is required, while notes are optional. Its static interface lives in `public/`; a Node.js/Express API validates requests and stores records in MongoDB. The same API runs locally and as a Vercel Function.

## Accessibility

The accessibility settings include English and French, Atkinson Hyperlegible, adjustable text size and spacing, read-aloud, and standard, high-contrast light, high-contrast dark, and warm-light themes. These themes are personal preferences, not separate WCAG compliance modes. WCAG 2.2 AA contrast criteria require 4.5:1 for normal text, 3:1 for large text, and 3:1 for meaningful UI components and graphics; color must not be the only way information is conveyed.

Ontario's AODA website requirements currently reference WCAG 2.0 Level AA for applicable public websites, with limited exceptions for live captions and audio description. See the [Ontario website accessibility guidance](https://www.ontario.ca/page/how-make-websites-accessible). The palettes are designed around newer WCAG contrast criteria, but this is not a claim that the entire application conforms; conformance requires testing the complete interface and all content.

## Project structure

- `public/` — website pages, styles, browser JavaScript, and the PantryItem schema.
- `server/` — Express API, MongoDB connection, validation, and local preview server.
- `api/items.js`, `api/items/[id].js`, `api/items/reset-demo.js`, and `api/status.js` — Vercel Function entry points for the API.
- `vercel.json` — configures the static output directory.
- `.env.example` — local environment-variable template; never commit `.env`.

## Local preview

1. Install Node.js 20 or newer.
2. In this folder, install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env`. To use MongoDB locally, set `MONGODB_URI` to a MongoDB Atlas connection string. URL-encode special characters in the database username or password. `MONGODB_DB` can select the database name; otherwise the name in the connection string is used.
4. Start the website and API:

   ```sh
   npm run dev
   ```

5. Open **http://localhost:3000** in your browser. The Node server serves the website and API together, so do not open `public/index.html` directly or use a static-only preview server for CRUD testing.

If `MONGODB_URI` is blank in local development, the preview starts with sample items in temporary memory so you can try the interface without database credentials. The header labels this as a demo and changes are lost when the server stops. Set a valid URI to test MongoDB persistence. If a configured database is unavailable, the page displays the API error instead of silently switching storage. Use **Reset sample pantry** to replace all items in the configured pantry collection with the demo items.

Vercel does not use this local-memory preview mode: configure `MONGODB_URI` in Vercel before deploying so the hosted API stores records in MongoDB.

## API

All responses use JSON except successful deletes (`204 No Content`).

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/items` | Read pantry items, newest first. |
| `POST` | `/api/items` | Create an item; the server generates its ID, status, and timestamps. |
| `PUT` | `/api/items/:id` | Update the item's editable fields. |
| `PATCH` | `/api/items/:id` | Change status to `active`, `used`, or `discarded`. |
| `DELETE` | `/api/items/:id` | Permanently delete an item. |
| `POST` | `/api/items/reset-demo` | Replace all pantry records with sample data. |

Item fields and validation limits are documented in `public/pantry-item.schema.json` and enforced on the server as well as in the browser. Food suggestions and their typical date estimates are stored locally in `public/food-catalog.js`; estimates are prompts to check or update the package date, not guaranteed shelf-life guidance.

## Icons

The interface uses Lucide's consistent open-source SVG icon family. The icons are embedded in `public/icons.js`; see `public/icons/LICENSE.txt` for the license.

## Banner images

The Pantry, Use Soon, and Food History banners use `public/images/banner-image.jpg`, `public/images/banner-image2.jpg`, and `public/images/banner-image3.jpeg`, respectively. If an image is unavailable, the banner displays a placeholder labeled with the expected file path.

## Deploy with GitHub and Vercel

1. Create a GitHub repository and push this project. Keep `.env` out of the repository; `.gitignore` already excludes it.
2. In Vercel, import the GitHub repository. Vercel detects the `vercel.json` configuration, serves files from `public/`, and deploys the Node API functions. No Netlify setup or build command is used.
3. In the Vercel project's **Settings → Environment Variables**, add:
   - `MONGODB_URI` — the Atlas connection string.
   - `MONGODB_DB` — the database name (optional if included in the URI).
4. In MongoDB Atlas, create a database user with only the permissions the app needs and allow connections from your deployment. For a quick preview, Atlas may require an IP access-list entry; avoid broad network access when possible.
5. Redeploy after setting environment variables, then visit the Vercel URL and test create, edit, status, delete, refresh, and sample reset.

Each GitHub push can trigger a Vercel deployment once the repository is connected. MongoDB credentials belong only in local `.env` or Vercel's environment settings.

## Data access note

This prototype has no sign-in or household separation. Anyone who can reach the deployed site can read and change the same pantry collection, including using the sample reset action. Do not store sensitive data or expose it publicly until authentication and access controls are added.

## Tests

Run the focused server-side validation tests with:

```sh
npm test
```
