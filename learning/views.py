from django import forms
from django.http import Http404
from django.shortcuts import render
from django.views.decorators.http import require_safe
from .directory import REGIONS, COUNTRIES, REGION_SLUGS, PRACTICE_CURRENCIES, CURRENCY_CHOICES

class PracticeChoices(forms.Form):
    from_currency = forms.ChoiceField(choices=CURRENCY_CHOICES, initial="CAD")
    to_currency = forms.ChoiceField(choices=CURRENCY_CHOICES)

@require_safe
def educational_help(request):
    if "destination" in request.GET:
        destination = COUNTRIES.get(request.GET.get("destination", ""))
        if destination is None:
            raise Http404("Unknown country or area")
        example = PRACTICE_CURRENCIES[destination["code"]]
        context = {
            "destination": destination,
            "suggested_currency": example,
            "calculator": PracticeChoices(initial={"to_currency": example}),
            "local_anchors": False,
        }
        return render(request, "learning/destination.html", context)
    region = request.GET.get("region", "")
    return render(request, "learning/index.html", {
        "educational_regions": REGIONS,
        "selected_region": region if region in REGION_SLUGS else "",
        "country_count": len(COUNTRIES),
        "local_anchors": True,
    })
