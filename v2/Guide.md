# Forma Studio • Version 2

Version 2 is the preview branch. The production branch is main. Keep version-2 separate until the review is complete. Never add your client workspace to the repository.

## Local use on Windows

Open **Launch.cmd** to present the collection. Open **Customize.cmd** to manage private client projects. Keep the server window open. Both shortcuts use the same loopback service on port 4282. When that service is running, open http://127.0.0.1:4282/studio/ for the manager.

On another computer install Node.js 24 and run npm ci in the repository first. Run npm run build after a branch update. The static output can run on ordinary hosting with no Node process.

### A first client

1. Choose a template from the studio dashboard, name the client project and select **Identity**. Each new project is an independent copy.
2. Set name, logo, colors, typography, currency and default language. The currency setting formats values. It does not exchange them.
3. Use the language selector above the preview to switch text fields. One unseparated value is shared between languages. Translated records use the order English, French and Arabic. Check incomplete translations in **Text**.
4. In **Catalog**, edit a product, its category and price. Add extra images, append a CSV or change all prices by a percentage. The CSV columns are name, group, price, spec, description. Use the exported CSV as a format reference. A CSV import appends records. It does not replace existing rows.
5. In **Pages**, create journal entries with their own translated title and body. **Sections** controls the order of supported business homepage sections. **Media** replaces primary images and allows square cropping. Some layouts use only a subset of available sections and images.
6. In **Contact**, set the actual client details and public URL including its trailing slash. Empty contact details leave the preview message visible. Use the page dropdown to navigate your draft. Links inside the preview can open the original template.
7. Keep a **Project ZIP** with the editable project data and uploaded files. Restore it via the dashboard on a compatible Version 2 installation. **Export website** produces a static site without the CMS. Upload its extracted files together. Client exports are separate from this repository and its public preview.

### Recovery

The default workspace is a folder called Forma Studio Workspace inside the current user's home folder. Clients are keyed by unique IDs. After editing pauses, the studio saves the project and keeps the last 30 automatic snapshots. Snapshot restores and ZIP imports create copies. Manual snapshots use timestamps and remain until manually removed. An edit conflict between tabs stops saving. Return to the latest copy before continuing.

Automatic snapshots reference the original project's media folder. Keep that folder with its project. Use separate Project ZIP backups on another drive for recovery from device loss. Palette presets use the local browser. Only import trusted project archives. This is a single-computer tool. Do not expose the manager to a public network.

## Build and deployment

The 41 folders under v2/brands contain the current content, layouts and additional licensed photos. Each art.mjs supplies the opening layout and a style layer for its brand. Common rendering, demo controls, catalog and translation utilities are in v2. The numbered root folders are the preserved Version 1 sources and the base asset libraries. Do not remove those folders. The CMS manages clients independently of these sources.

- Run npm run compile after modifying TypeScript or the React editor. Commit v2/app.js and v2/cms/ui.js with those changes.
- Run npm run build to generate published. The build reads only tracked sources and static files. It uses Node's built-in modules and precompiled browser bundles. Vercel publishes this folder alone.
- Run node v2/review.mjs for the Chromium screen matrix and screenshots, then node v2/build.mjs 0 to publish new thumbnails in the gallery.
- Run npm test for reference checks and the local editor round trip, then node v2/journeys.mjs to exercise interactive demos. Install the Playwright chromium browser before testing. Audit scripts use the separate qa dependencies.
- Run node v2/package.mjs to create Forma-V2-Hosting.zip and 41 individual packages under v2/exports. The agency ZIP needs either sibling demo folders at the supplied paths or updated destinations. The combined hosting ZIP provides all paths.
- Use the version-2 Vercel branch preview during review. Production stays on the earlier collection until separately approved.

## Review notes

The demo data consists of fictional categories, people, schedules, product variants and pricing. Photos illustrate a sector and can recur across items. Replace sample data before commercial use. Simulators do not make reservations or process payments. The vehicle colors are photographic effects. Room and route plans are schematic. Interior comparisons show different concepts. The learning activities and shipment examples are illustrative. There are no authenticated customer accounts, live stock, live mapping or patient records.

The collection uses shared patterns for interior pages, design controls and checkout. Several catalog descriptions and variations are generated from sector copy. Review unique content, matched photographs and all language variants for each client. Commission a final language, keyboard, screen reader and device review before a commercial launch. The automated checks cover Chromium and selected pages. They do not establish full accessibility compliance.

See the credits.txt files shipped with each website and the [Pexels license](https://www.pexels.com/license/). Review brands, likenesses and photos for each commercial context. Keep separate permissions records for any replacements. Font licenses travel with the static exports.
