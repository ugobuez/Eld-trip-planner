from django.urls import path
from .views import TripCalculateView, HealthView

urlpatterns = [
    path('trip/calculate/', TripCalculateView.as_view(), name='trip-calculate'),
    path('health/', HealthView.as_view(), name='health'),
]
