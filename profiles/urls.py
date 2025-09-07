from django.urls import path
from . import views
from .views import ProfileEditView

app_name = "profiles"

urlpatterns = [
    path("<str:username>/", views.ProfileDetailView.as_view(), name="detail"),
    path("<str:username>/follow", views.FollowView.as_view(), name="follow"),
    path("<str:username>/edit/", ProfileEditView.as_view(), name="edit"),
]