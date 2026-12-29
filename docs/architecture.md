# Architecture and source lineage

The isolated application is assembled from the previously developed educational source components, with a new base template, minimal settings, isolated URL configuration and view, fresh tests, and local styling.

```mermaid
flowchart LR
  B[Browser] -->|GET / or destination query| D[Django view]
  D --> R[Read-only directory JSON]
  D --> T[Django templates]
  T --> B
  B --> L[Local JavaScript: search, arithmetic, quiz]
  B --> P[Tab-local display preferences]
```

No database, payment connector, transaction endpoint, user account or customer record participates.

| Path | Origin and function |
| --- | --- |
| learning/data/directory.json | Phase 14C geographical dataset, Phase 14F offline practice currency suggestions; currency names generated offline using Intl.DisplayNames |
| learning/directory.py | New small read-only loader and choice list |
| learning/views.py | New GET/HEAD-only adapter; returns an educational page or 404 for unknown country codes |
| templates/learning/ | Reused and adapted country search, guide, math quiz, French guide, display preferences, FAQ search, destination calculator |
| static/js/ | Reused local arithmetic, currency search, country search, quiz, language, reading options and FAQ JavaScript; new region-dismiss handler |
| static/css/ | Reused educational component styling and a new independent page shell |
| learning/tests.py | New standalone Django SimpleTestCase suite |
| tests/components.test.cjs | New Node.js component checks |
| .github/workflows/tests.yml | Independent workflow for Django and JavaScript checks |

Dataset provenance: the existing Phase 14C geographical grouping used the UN M49 country-or-area directory, with North America including Central America and the Caribbean, and Antarctica excluded. The Phase 14F coding suggestions came from an offline ICU 76 locale snapshot. Names have been derived locally; no live rates or current legal-tender status are guaranteed. The directory is used for geography and arithmetic examples, not operational destinations.

This adaptation is a distinct project. It does not claim byte-for-byte reconstruction of the local original or include the original integrated test suite.
