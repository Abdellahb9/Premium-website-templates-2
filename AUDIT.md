# Forma Studio engineering audit

Scope covers the active V2 generator, local manager, browser behavior, static delivery, shared assets and release process. Baseline was main at 5317c47. The numbered V1 sources remain available for legacy builds. This review did not retest every legacy application.

## Release assessment

Use this build for agency presentations and reviewed static contact sites. Each business ZIP can be hosted independently. The studio runs only on the local machine. Keep private projects and editable backups out of hosting directories. Use separate preview and production deployments.

| Priority | Observation | Repair and verification |
| --- | --- | --- |
| High | Adding a private field to a disposable project made it appear in the embedded page data. | The renderer now selects public fields explicitly. The regression test checks both draft and exported pages. |
| High | Preview navigation could switch from a client draft to the stock template. | A project-specific local route resolves pages, styles, language changes and uploaded photos. The browser test clicks through a real preview frame. |
| High | An old editor tab could export or snapshot a newer revision it had never shown. | Revision checks reject stale actions. A separate recovery copy preserves conflicting edits. |
| High | Export and import accepted different archive sizes. Imported projects could appear before all media was restored. | Aligned size checks, decoded uploaded images and wrote media before exposing the project. Tested ZIP restore, upload, snapshot and copy. |
| High | Saved selections depended on row positions and stored prices. | Stable record IDs, independent project keys, validation and current prices survive insertion and deletion. Old positional saves and carts are intentionally ignored. Language and theme preferences also restart in the new namespace. |
| High | A demo ZIP could be handed over with simulated checkout or booking. | Added a contact-only business export, explicit owner review and basic preflight. Demo remains the default. No order, medical intake or payment processing is included. |
| Medium | Equipment and device specs were derived from list order. A model-year range could accept incompatible years. | Use record specifications and check exact sample model and year bounds. The parts data remains fictional. |
| Medium | Invalid URL selections, unavailable browser storage and UTC date boundaries could disrupt forms. | Validate query values, tolerate blocked storage and use local dates. Filter counts follow visible cards. |
| Medium | The portfolio had no configured agency contact. | A localized project brief includes saved designs for offline sharing. Supply real business contact information before public lead generation. |
| Medium | Old bundles could ship and launchers could display stale pages. | Recompile before tests, verify source and bundle digests on builds, and regenerate on Windows launch. |
| Medium | Five npm audit findings were in the optional Astro dependency tree. | Removed the dependency from the active root installation. The V1 generator retains its optional per-site dependency. Resolve its advisories separately before using legacy Astro builds. |

## Evidence and limits

- Run **npm test** with Node 24, installed dependencies and Playwright Chromium. The static scan covers 3,512 HTML files, 93,694 local references and 799 business records. It checks Arabic direction and missing targets. It does not test third-party URLs.
- **npm run test:matrix** checks 369 combinations across the 41 sites. Home, listing and interactive demo or studio services pages run with browser storage blocked. English uses 1366 px, French 768 px and Arabic 375 px. The test opens lightboxes and checks rendered dimensions, page errors, headings, images and direction.
- The CMS regression creates disposable copies of all 41 templates. Detailed browser workflows sample the restaurant, portfolio, bookstore, parts, coworking, cake and hotel templates. A separate render check covered all 3,327 localized business routes in contact mode.
- **node qa/v2-a11y.mjs** uses the separate QA dependencies and selected axe rules on English homepages. No reported violations in that sample. Keyboard, real devices, other browsers, translated content and assistive technology still require human review.
- **npm audit** reported zero findings for the refreshed root installation. This excludes the independent QA toolchain and legacy subprojects.

## Client release checklist

1. Create a client copy. Replace sample names, marketing claims, product data, photography, theme captions and translations. Some captions live in the brand art module. Verify rights and language quality.
2. Configure a working contact channel and the final HTTPS URL. Confirm currency, taxes, service scope and displayed prices with the owner. Save a snapshot and a private project ZIP.
3. Choose **Client · contact only**, confirm review and extract the website ZIP into its own hosting project. Check actual contact links, item pages, mobile layout and Arabic navigation on a preview domain. Keep a previous release for rollback.
4. Record the approved revision and publish only the approved static files. Keep backups on a separate device. Never expose the local manager or use sample forms for sensitive information.

## Next phase

Keep each client’s public hosting independent. For shared online management, introduce authenticated project membership, server-enforced publishing permissions and a revision history. Support draft-only, agency approval and direct publishing policies. Test that one client cannot view or publish another project before onboarding. Add modular contact, scheduling or inventory providers only after defining the data each provider receives, handling failed requests and testing the integration on a separate preview. These capabilities remain outside this repair release.
