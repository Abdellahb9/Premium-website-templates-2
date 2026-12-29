# Verification notes

The final browser checks used Chromium on Windows. The portfolio and business sites produced 1,385 HTML files, including default-language entry copies. The combined package adds one redirect. All 32,120 local references checked in the packaged layout resolved.

- Checked English homepages at 1440 px, French and Arabic homepages at 375 px and English demo pages at 390 px. The checks reported no JavaScript errors or horizontal page overflow.
- Exercised gallery filtering, preview resizing, Arabic navigation, sample reservations, hotel price calculation, reading lists, vehicle filters and cart persistence.
- Exported a renamed restaurant with a replacement logo. Verified the brand in the Arabic production HTML and reimported its settings in a second browser context.
- Built the restaurant using its independent build entry and also tested the optional Astro route.
- Automated axe checks found no violations under the tested rules on the 41 English homepages. This does not establish full WCAG conformance.

## Lighthouse sample

Local mobile lab scores for the English homepages after thumbnail optimization. Scores vary by hardware, hosting and network conditions.

| Site | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Studio Forma | 97 | 100 | 100 | 100 |
| Maison Olive | 98 | 100 | 100 | 100 |
| Medora | 98 | 100 | 100 | 100 |
| TorqueParts | 92 | 100 | 100 | 100 |
| Velocity | 98 | 100 | 100 | 100 |

See qa/reports.json for remaining opportunities including unused CSS and image delivery. All sites share a common style library.

## Review before delivery

Review real client content, translation quality, permissions, pricing assumptions and contact links. Test the final site in Safari and Firefox and with a keyboard and screen reader. The full set of combinations has not been manually reviewed. The dependency audit reported five findings in the optional Astro build dependency tree, including two high-severity findings. Those dependencies are absent from the static hosting ZIP. Use trusted build inputs and check updated dependency releases before development.
