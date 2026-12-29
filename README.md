# Ego Cash Transfers — Educational Showcase

A standalone Django portfolio project for geography and fictional currency-conversion arithmetic. Explore 247 countries and areas in six groups, try made-up conversion exercises, and learn through English and Canadian French guides.

This repository is an isolated adaptation of the educational components developed in Phases 14–18. It is not the original financial application and cannot submit transactions or process money.

![Educational showcase homepage](docs/screenshots/learning-home.png)

## Features

- Searchable geographic directory with keyboard navigation and expandable regions.
- Country-linked arithmetic examples with fictional rates, searchable currency labels, swap and reset.
- Three interactive math questions with immediate feedback and worked solutions.
- English and Canadian French learning guides with native fragment navigation.
- Browser-tab reading preferences (text size and line spacing).
- Searchable FAQ and responsive, keyboard-accessible controls.
- Django server-rendered pages, local JavaScript, and independent automated tests.

The country and currency data are an offline project snapshot, not a current financial-service or legal-tender directory.

## Technology

Python 3.12 · Django 5.2 · HTML · CSS · JavaScript · JSON · GitHub Actions

No database, authentication, sessions, customer records, payment APIs, external exchange-rate provider or transaction routes are included. Only the page-rendering GET/HEAD route is provided.

## Run locally — Windows PowerShell

Extract the repository archive into a new directory, separate from the original Django project. Open PowerShell in the folder containing `manage.py`.

```powershell
python -m venv .venv
& ".\.venv\Scripts\python.exe" -m pip install -r requirements.txt
& ".\.venv\Scripts\python.exe" manage.py check
& ".\.venv\Scripts\python.exe" manage.py runserver 127.0.0.1:8002 --insecure
```

Open [http://127.0.0.1:8002/](http://127.0.0.1:8002/).

The local-only `--insecure` flag serves static files when DEBUG is off. Do not expose this development server to the internet. No migrations, accounts or secret file are required.

## Run locally — macOS/Linux

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python manage.py check
python manage.py runserver 127.0.0.1:8002 --insecure
```

## Testing

Using the activated environment:

```bash
python manage.py test --verbosity 1
node --test tests/components.test.cjs
```

Node.js is needed only to run the JavaScript tests. It is not required by the running Django site.

The independent showcase passed **20 Django tests and 10 JavaScript tests** locally. The prior integrated application's 511-test milestone is historical and is not asserted for this isolated repository. An Actions workflow is included; check the actual workflow run after pushing it.

## Project details

- [Architecture and source lineage](docs/architecture.md)
- [Testing and verification](docs/testing.md)
- [Publication review](docs/publication-checklist.md)
- [Screenshot gallery](docs/screenshots/README.md)

## Scope

This is a portfolio learning project, not a financial service or production deployment. GitHub source hosting does not itself run Django. No reuse license has been selected.
