from django.urls import path
from . import views

urlpatterns = [
    # eSewa Integration Endpoints
    path('api/esewa/initiate/', views.esewa_initiate, name='esewa_initiate'),
    path('api/esewa/verify/', views.esewa_verify, name='esewa_verify'),

    # Khalti Integration Endpoints
    path('api/khalti/initiate/', views.khalti_initiate, name='khalti_initiate'),
    path('api/khalti/verify/', views.khalti_verify, name='khalti_verify'),

    # Fonepay Integration Endpoints
    path('api/fonepay/initiate/', views.fonepay_initiate, name='fonepay_initiate'),
    path('api/fonepay/mock-portal/', views.fonepay_mock_portal, name='fonepay_mock_portal'),
    path('api/fonepay/verify/', views.fonepay_verify, name='fonepay_verify'),

    # Stripe Integration Endpoints
    path('api/stripe/initiate/', views.stripe_initiate, name='stripe_initiate'),

    # Logs Dashboard API Feed
    path('api/transactions/', views.transaction_logs, name='transaction_logs'),
]
