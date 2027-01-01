# Version 3 · Flagship preview

Studio Forma, Maison Olive, Medora and TorqueParts use the new layouts. The studio includes a visual builder for the three businesses and a dedicated agency panel. The other 37 businesses still use Version 2 layouts and the classic form controls.

## Open the studio

Install Node 24 and run `npm ci` in the repository. Windows users can then launch **Studio-V3.cmd**. On other platforms run `npm run v3:build`, compile the editor with `npx esbuild v3/ui.tsx --bundle --minify --outfile=v3/ui.js`, then run `node v3/server.mjs` and open [the manager](http://127.0.0.1:4383/studio/) or [the collection](http://127.0.0.1:4383/00-Studio-Forma/). The launcher uses the Windows shell to open a browser. The local server binds to the loopback interface.

The production branch and the previous local workspace are independent. Version 3 stores private projects at **Forma Studio V3 Workspace** under your home directory. Only import trusted archives. To migrate, export a Project ZIP from Version 2, restore it in Version 3 and review the new copy. Imports keep the content and uploads but start a separate history. Keep the older project and backup until you have checked the new copy.

## Edit and review

1. Choose a template and give the project a private name. Edit the public business name separately under Identity.
2. In the visual builder, click a homepage heading to type directly, then press Enter or click away. Escape cancels. Click a picture or catalog card to open the corresponding controls. Use Preview to follow links. Other labels and detail fields use the sidebar.
3. The Sections panel reorders the four main homepage sections and controls their visibility. Intro stays visible. Add or duplicate illustrated stories after the main layout. Identity adjusts colors, type, spacing, corners, animation and width. Choose a language above the canvas before editing translations.
4. In the agency panel, Featured controls five slides, an optional approved testimonial and gallery order. Catalog controls project names and destinations. Services edits the agency offerings. Verify all external links on the target host.
5. Check desktop, tablet and phone views. The manager saves automatically. Ctrl/Cmd+S saves immediately. Use Backups to save or restore a snapshot. Save a separate Project ZIP for off-device recovery.
6. The demo export simulates business actions. The contact-only export routes business inquiries to configured contact details. Switch modes above the canvas and review the result. Replace all sample photos, claims, prices, dietary labels, specifications and schedules before commercial use. Do not use real patient or payment information.

## Deployment boundary

Only **published-v3** is hosted. The CMS and private APIs stay local. The agency uses relative links to sibling business directories unless you configure hosted destinations. Business ZIPs can be hosted independently. The brief download saves a text file locally. No service receives the file.

The new renderer adds permanent entry and story links alongside legacy positional routes. Use permanent links when sharing. The editable format still accepts Version 2 translation strings, with English, French and Arabic separated by slashes. For integrations, the browser emits a local **forma:preview** event on simulated form completion or checkout. Its detail contains the mode, locale and a simulation flag. There are no live provider connections.

## Verification

Run **npm run v3:test** with Playwright Chromium installed. This compiles the manager, builds all sites, checks static references, tests browser journeys and verifies migration, ZIP recovery and responsive layouts. Run **node v3/accessibility.mjs** with QA dependencies installed for selected axe checks. Run **node v2/regression.mjs** after a Version 2 build for the original manager checks.

The remaining work includes the other 37 redesigns, structured translation migration, broader component editing, cloud authentication and synchronization, approval workflows, hosting adapters and real business integrations. No external publishing credentials are stored in this preview.
