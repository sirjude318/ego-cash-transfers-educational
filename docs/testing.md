# Testing and verification

Local environment: Python 3.12, Django 5.2.20, Node.js.

| Verification | Result |
| --- | --- |
| Django system check | Passed |
| Django independent tests | 20 passed |
| Node.js component tests | 10 passed |
| All 247 destination pages | Passed within Django tests |
| Invalid code handling | Passed |
| Mutation requests rejected | Passed |
| Financial-service/account routes absent | Passed |
| No configured database engine other than Django dummy backend | Passed |
| Template IDs and local asset references | Passed |

The new tests check geography coverage, HTTP behaviour, template integrity, data scope, language markup, display options, exercise fallback, arithmetic, reciprocal swapping, and search ranking and keyboard helpers.

The original project's Phase 17 report of 511 passing tests was not rerun and is not counted here. GitHub Actions has not executed this package yet. The included workflow runs only this isolated project's checks.

## Browser verification

A fresh local Chromium session exercised country search and keyboard selection, region dismissal, currency search dismissal, fictional calculator swap/reset and amount changes, quiz feedback/reset, French-language switching, display preferences, FAQ navigation, and no-JavaScript fallbacks. The home and calculator pages had no horizontal page overflow at 1440, 768, and 390 CSS pixels. No JavaScript page errors were observed.

Five screenshots were captured directly from the isolated running project. These contain only the educational directory and fictional examples. This smoke review is not formal accessibility or security certification.
