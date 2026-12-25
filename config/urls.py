from django.contrib import admin
from django.contrib.auth import views as auth_views
from django.urls import path
from core import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home, name='home'),
    path('register/graduate/', views.register_graduate, name='register_graduate'),
    path('register/recruiter/', views.register_recruiter, name='register_recruiter'),
    path('login/', auth_views.LoginView.as_view(), name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('my-profile/', views.my_profile, name='my_profile'),
    path('my-profile/edit/', views.edit_profile, name='edit_profile'),
    path('my-profile/projects/add/', views.add_project, name='add_project'),
]