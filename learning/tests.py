import re
from html.parser import HTMLParser
from django.test import SimpleTestCase
from django.conf import settings
from django.contrib.staticfiles import finders
from .directory import REGIONS, COUNTRIES, PRACTICE_CURRENCIES, CURRENCY_NAMES

class DirectoryTests(SimpleTestCase):
    def test_region_count(self):
        self.assertEqual(len(REGIONS), 6)

    def test_country_count(self):
        self.assertEqual(len(COUNTRIES), 247)
        self.assertEqual(sum(len(r["countries"]) for r in REGIONS), len(COUNTRIES))

    def test_country_codes(self):
        self.assertTrue(all(re.fullmatch(r"[A-Z]{2}", c) for c in COUNTRIES))

    def test_complete_practice_suggestions(self):
        self.assertEqual(set(PRACTICE_CURRENCIES), set(COUNTRIES))
        self.assertTrue(set(PRACTICE_CURRENCIES.values()) <= set(CURRENCY_NAMES))

    def test_directory_renders_every_country(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'class="ego-country-link"', count=247)
        for code in COUNTRIES:
            self.assertContains(response, f'?destination={code}"')

    def test_valid_region_reopened(self):
        response = self.client.get("/", {"region": "africa"})
        self.assertEqual(response.context["selected_region"], "africa")

    def test_invalid_region_ignored(self):
        self.assertEqual(self.client.get("/", {"region":"not-a-region"}).context["selected_region"], "")

    def test_country_detail(self):
        for code, expected in [("BJ", "Benin"), ("CA", "Canada"), ("BR", "Brazil")]:
            with self.subTest(code=code):
                response = self.client.get("/", {"destination": code})
                self.assertEqual(response.status_code, 200)
                self.assertContains(response, expected)
                self.assertEqual(response.context["suggested_currency"], PRACTICE_CURRENCIES[code])

    def test_all_destinations(self):
        for code in COUNTRIES:
            with self.subTest(code=code):
                self.assertEqual(self.client.get("/", {"destination":code}).status_code, 200)

    def test_invalid_destination(self):
        for code in ["", "ZZ", "<script>", "bj"]:
            with self.subTest(code=code):
                self.assertEqual(self.client.get("/", {"destination":code}).status_code, 404)

class ShowcaseTests(SimpleTestCase):
    def test_no_database(self):
        self.assertTrue(all(db["ENGINE"] == "django.db.backends.dummy" and not db.get("NAME") for db in settings.DATABASES.values()))
        self.assertFalse(any(x in settings.INSTALLED_APPS for x in ("django.contrib.auth", "django.contrib.sessions")))

    def test_read_only_http(self):
        self.assertEqual(self.client.head("/").status_code, 200)
        for method in [self.client.post, self.client.put, self.client.patch, self.client.delete]:
            self.assertEqual(method("/").status_code, 405)

    def test_no_transaction_routes(self):
        for path in ["/accounts/login/", "/payments/", "/transfers/send/", "/api/calculate/", "/admin/"]:
            self.assertEqual(self.client.get(path).status_code, 404)

    def test_no_forms(self):
        for path in ["/", "/?destination=BJ"]:
            self.assertNotContains(self.client.get(path), "<form")

    def test_disclaimers(self):
        self.assertContains(self.client.get("/"), "All rates and amounts are fictional")
        self.assertContains(self.client.get("/?destination=BJ"), "This is not a quote.")

    def test_bilingual_guide(self):
        response = self.client.get("/")
        self.assertContains(response, 'lang="fr-CA"')
        self.assertContains(response, 'id="guide-francais"')
        self.assertContains(response, 'id="practice-guide"')

    def test_quiz_fallbacks(self):
        self.assertContains(self.client.get("/"), "data-ego-fallback", count=3)

    def test_reading_options(self):
        for url in ["/", "/?destination=BJ"]:
            self.assertContains(self.client.get(url), 'id="ego-display-text"')

    def test_local_static_assets(self):
        for url in ["/", "/?destination=BJ"]:
            response = self.client.get(url)
            for path in re.findall(r'(?:src|href)="/static/([^"]+)"', response.content.decode()):
                self.assertIsNotNone(finders.find(path), path)
            self.assertNotContains(response, 'src="https://')

    def test_no_duplicate_ids(self):
        class IDs(HTMLParser):
            def __init__(self):
                super().__init__()
                self.ids = []
            def handle_starttag(self, tag, attrs):
                for k,v in attrs:
                    if k == "id": self.ids.append(v)
        for path in ["/", "/?destination=BJ"]:
            parser = IDs()
            parser.feed(self.client.get(path).content.decode())
            self.assertEqual(len(parser.ids), len(set(parser.ids)))
