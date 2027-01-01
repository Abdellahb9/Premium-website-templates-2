# Forma Studio · Version 3 preview

[Open the flagship release guide](v3/README.md). On Windows, launch **Studio-V3.cmd** to open the local workspace. This branch deploys only the public static collection.

## Forma Studio · Version 2

Read the [engineering audit](AUDIT.md) for the tested scope, delivery modes and launch checklist.

[Open the Version 2 guide](v2/Guide.md) for current build instructions, the local CMS, backups and release checks. The original project documentation below applies to Version 1 only.

---

# Studio Forma website collection

The 40 numbered business sites and the agency portfolio are static, multilingual demos. All brands, prices, medical profiles, sample compatibility data and availability are illustrative. The collection uses ten core home layouts with variations in type, color, imagery, motion and sector controls. Interior pages use a shared design system. Each project includes an independent copy of its source.

## Present a website on Windows

1. Open **Launch.cmd**. Keep its terminal window open while presenting. The local preview only listens on this computer. It uses Node.js and does not need an internet connection once the files are present.
2. Search the gallery, choose a site and try its desktop, tablet and mobile view. **Live demo** opens the complete site. Use the heart for favorites.
3. Open **Customize.cmd** to launch the editor. Select a business in the template menu. Change the business name, palette, heading font, media, introductory content, sample products, prices, language or contact information. The top preview controls switch the editor page, preview language and device width. Use them when editing other pages. Following a normal link within the frame opens the original build.
4. Use **Save draft** for the current browser. **Export settings** downloads a portable ZIP containing site.json and images. Import that ZIP in the matching template on another computer. When using large pictures, export the ZIP because browser storage is limited.
5. **Export website** creates the uploadable static ZIP. It contains no editor. Drafts and exports leave your original project files unchanged.
6. Close the local server with Ctrl+C. If using a terminal, npm start and npm run editor offer the same entry points. The usual address is http://127.0.0.1:4178/ and the active address is printed on launch.

## Prepare a client handoff

- Use English/French/Arabic in that order for translated strings. Separate translations with a slash. A single string is used unchanged in all languages. Do not put slashes inside translated phrases.
- Choose a three-letter currency code and edit prices separately. Changing language changes number formatting. Currency selection never converts the amounts.
- Add a real email address and international phone and WhatsApp numbers only with the business's permission. Empty details disable contact links. Review both contact links and demo wording with the client.
- Supply the HTTPS site directory with a final slash in the public URL field. This enables absolute alternate-language links. The industry label and introduction supply title and description metadata.
- Review sample product imagery, fictional people, brand names, prices, translations, opening hours, image permissions and mobile layout before publication. Remove sample data that could confuse visitors.
- Upload the extracted website ZIP or the contents of the individual dist directory. Keep all files together. Use an ordinary static host with index.html as the entry. There is no database, account service or payment processor. Booking and checkout previews do not send data. Use only sample information.
- The full **Ready-to-host.zip** contains the portfolio and all 40 demos. Extract the entire archive at one hosting location without renaming the numbered folders. The root index redirects to the gallery. The portfolio alone needs the demo URLs changed to the deployed sites, each with its final slash. Separate hosts need to permit embedding for the inline preview to work.
- To replace one demo in a full deployment, replace its numbered directory contents with the customized website ZIP. Update the matching portfolio screenshots and item name if needed. The portfolio is static and does not discover changes automatically.

## Technical guide

The preview server serves local files only. The shipped websites have no server-side logic. React and fflate run in the local editor. The fast generator and optional Astro routes use the same rendering module. The public interactions use bundled TypeScript and custom CSS. No client credentials belong in configuration files.

Each site has the following files.

| Path | Use |
| --- | --- |
| config/site.json | Identity, copy, theme, links, catalog and currency |
| public | Local photos, fonts, scripts, styles, sources and font licenses |
| src/render.mjs, src/copy.mjs | Markup, labels and multilingual descriptions |
| src/special.mjs, src/motion.ts | Sector forms, quick links and motion |
| src/app.ts | Local state and demo functionality |
| src/editor.tsx | Customization and ZIP exports |
| src/pages/[...slug].astro | Optional Astro rendering entry |
| dist | Deployable static files only |

For independent development copy a numbered directory to a separate folder. With a recent Node 24 installation, run npm install, npm run build and npm start there. The included prebuilt site can also launch with node serve.mjs --open without npm install. Use npm run astro for the optional Astro build. Keep the original backup and edit only trusted configuration. A settings ZIP can be applied to source by copying its site.json into config and its media into public, then rebuilding.

At the collection root, npm run build copies the shared kit source into each numbered site and renders every page. This overwrites per-site edits to those shared source files. It preserves site configuration. Run node release.mjs to regenerate the combined folder and ZIP after building. For local development, npm install and npx playwright install chromium supply tooling. Run node proof.mjs, then node generate.mjs 0 to refresh the gallery thumbnails. Use node verify.mjs, node journeys.mjs and node editor-test.mjs for checks. The qa directory has separate audit tools.

## Content and licenses

Each site's public/credits.txt lists its Pexels photo URLs and the [Pexels license](https://www.pexels.com/license/). Use the photos in the designed pages. Do not resell original photos as stock. Check any depicted people, brands and properties for the client's particular advertising use. Client-supplied replacement assets need their own permissions and updated credits. Local font files from Fontsource ship with their respective license texts. The portfolio thumbnails are screenshots of the included sites.

The sample product catalog uses three entries per business. Some features are intentionally illustrative. The vehicle configurator uses photographic color effects, the interiors slider compares different concept photos, the lesson previews are short exercises, and the equipment and logistics calculations use sample assumptions. No demo provides live prices, professional advice, real inventory, shipment tracking or appointment availability.

