from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenVerifyView
from . import views

router = DefaultRouter()

router.register(r"users", views.UserViewSet, basename="users")
router.register(r"projects", views.ProjectViewSet, basename="projects")
router.register(r"issues", views.IssueViewSet, basename="issues")
router.register(r"comments", views.CommentViewSet, basename="comments")
router.register(r"dashboard", views.DashboardViewSet, basename="dashboard")


# This generates

"""{
    "users": "http://127.0.0.1:8000/api/users/",
    "projects": "http://127.0.0.1:8000/api/projects/",
    "issues": "http://127.0.0.1:8000/api/issues/",
    "comments": "http://127.0.0.1:8000/api/comments/",
    "dashboard": "http://127.0.0.1:8000/api/dashboard/"
} """


# Authentication Urls
auth_urlpatterns = [
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", views.LoginView.as_view(), name="login"),
    path("logout/", views.LogoutView.as_view(), name="logout"),
    path("password_reset/", views.UserProfileView.as_view(), name="profile"),
    path(
        "profile/change-password",
        views.ChangePasswordView.as_view(),
        name="change-password",
    ),
    path("profile/update", views.UpdateProfileView.as_view(), name="update-profile"),
    path("token/refresh", views.RefreshTokenView.as_view(), name="token-refresh"),
    path("token/verify", TokenVerifyView.as_view(), name="token-verify"),
]

urlpatterns = [
    path("auth/", include(auth_urlpatterns)),
    path("", include(router.urls)),
]

# Nested comments under issues

from rest_framework_nested import routers
from .views import CommentViewSet

comments_router = routers.NestedDefaultRouter(router, r"issues", lookup="issue")

comments_router.register(r"comments", CommentViewSet, basename="issue-comments")

urlpatterns += [
    path("", include(comments_router.urls)),
]
