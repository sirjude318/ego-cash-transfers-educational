"""Read-only geographic directory from the prior educational source."""
import json
from pathlib import Path

_DATA = json.loads((Path(__file__).parent / "data" / "directory.json").read_text(encoding="utf-8"))
REGIONS = _DATA["regions"]
PRACTICE_CURRENCIES = _DATA["practice_currencies"]
CURRENCY_NAMES = _DATA["currency_names"]
COUNTRIES = {
    country["code"]: {**country, "region_slug": region["slug"], "region_name": region["name"]}
    for region in REGIONS for country in region["countries"]
}
REGION_SLUGS = {region["slug"] for region in REGIONS}
CURRENCY_CHOICES = [(code, f"{code} — {name}") for code, name in sorted(CURRENCY_NAMES.items())]
