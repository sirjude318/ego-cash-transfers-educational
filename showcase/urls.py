from django.urls import path
from learning.views import educational_help

urlpatterns = [
    path("", educational_help, name="educational_help"),
]
