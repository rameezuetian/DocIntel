from django.urls import path
from . import views

urlpatterns = [
    path('auth/register/', views.RegisterView.as_view()),
    path('auth/login/', views.LoginView.as_view()),
    path('auth/profile/', views.ProfileView.as_view()),
    path('documents/', views.DocumentListView.as_view()),
    path('documents/<uuid:doc_id>/', views.DocumentDetailView.as_view()),
    path('sessions/', views.SessionListView.as_view()),
    path('sessions/<uuid:session_id>/', views.SessionDetailView.as_view()),
    path('sessions/<uuid:session_id>/query/', views.QueryView.as_view()),
    path('stats/', views.StatsView.as_view()),
]
