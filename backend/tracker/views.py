from rest_framework import viewsets, permissions, status, generics
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from django.shortcuts import get_object_or_404
from django.contrib.auth.models import User
from django.db.models import Q, Count
from django.contrib.auth import authenticate
from .models import Project, Issue, Comment
from .serializers import (
    UserSerializer,
    ProjectSerializer,
    IssueSerializer,
    CommentSerializer,
    RegisterSerializer,
    UpdateUserSerializer,
    ChangePasswordSerializer,
)
from .permissions import IsAdminOrReadOnly, IsProjectMember, IsIssueCreatorOrAssignee


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """Provide read-only access to user data for authenticated users."""

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]


## Project Views


class ProjectViewSet(viewsets.ModelViewSet):
    """Manage projects: list, create, update, retrieve, and add members."""

    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Admins see all projects; users see only projects they belong to."""
        user = self.request.user
        if user.is_staff:
            return Project.objects.all()
        return Project.objects.filter(members=user)

    def perform_create(self, serializer):
        """Automatically set creator and add them to project members."""
        project = serializer.save(created_by=self.request.user)
        project.members.add(self.request.user)

    @action(detail=True, methods=["post"])
    def add_member(self, request, pk=None):
        """Custom action to add a user to a project by username."""
        project = self.get_object()
        username = request.data.get("username")

        try:
            user = User.objects.get(username=username)
            project.members.add(user)
            return Response({"status": "member added"})
        except User.DoesNotExist:
            return Response(
                {"error": "User not found"}, status=status.HTTP_404_NOT_FOUND
            )

    @action(detail=True, methods=["delete"], url_path="members/(?P<user_id>\d+)")
    def remove_member(self, request, pk=None, user_id=None):
        """Custom action to remove a user from a project by user ID."""
        project = self.get_object()
        user = get_object_or_404(User, id=user_id)

        # Only owner or staff can remove members
        if request.user != project.created_by and not request.user.is_staff:
            return Response(
                {"error": "Only project owner can remove members"},
                status=status.HTTP_403_FORBIDDEN,
            )

        project.members.remove(user)
        return Response({"status": "member removed"})


class IssueViewSet(viewsets.ModelViewSet):
    """Manage issues within projects, with filtering and search support."""

    serializer_class = IssueSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Return filtered issues based on query parameters and user access."""
        user = self.request.user
        queryset = Issue.objects.all()

        # Filter by Project Id
        project_id = self.request.query_params.get("project")
        if project_id:
            queryset = queryset.filter(project_id=project_id)

        # Filter by status
        status_param = self.request.query_params.get("status")
        if status_param:
            queryset = queryset.filter(status=status_param)

        # Filter by priority
        priority = self.request.query_params.get("priority")
        if priority:
            queryset = queryset.filter(priority=priority)

        # Filter by assignee
        assignee_id = self.request.query_params.get("assigned_to")
        if assignee_id:
            queryset = queryset.filter(assigned_to_id=assignee_id)

        # Search filter
        search = self.request.query_params.get("search")
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        # Permissions
        if user.is_staff:
            return queryset
        return queryset.filter(project__members=user)

    def perform_create(self, serializer):
        """Set the creator of the issue to the requesting user."""
        serializer.save(created_by=self.request.user)


class CommentViewSet(viewsets.ModelViewSet):
    """Manage comments on a specific issue."""

    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Return comments belonging to the specified issue."""
        return Comment.objects.filter(issue_id=self.kwargs["issue_pk"])

    def perform_create(self, serializer):
        """Attach comment to correct issue and user."""
        issue = Issue.objects.get(pk=self.kwargs["issue_pk"])
        serializer.save(user=self.request.user, issue=issue)


class DashboardViewSet(viewsets.ModelViewSet):
    """Provide dashboard analytics: counts, stats, and recent activity."""

    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        """Return user-specific project and issue statistics for dashboard."""
        user = request.user

        # Projects the user belongs to
        projects = Project.objects.filter(members=user)

        # Issues within those projects
        issues = Issue.objects.filter(project__members=user)

        # Count by status
        status_count = {
            name: issues.filter(status=code).count()
            for code, name in Issue.STATUS_CHOICES
        }

        # Count by priority
        priority_count = {
            name: issues.filter(priority=code).count()
            for code, name in Issue.PRIORITY_CHOICES
        }

        # Recent issues
        recent_issues = issues.order_by("-created_at")[:5]
        recent_issues_data = IssueSerializer(recent_issues, many=True).data

        return Response(
            {
                "projects_count": projects.count(),
                "issues_count": issues.count(),
                "status_count": status_count,
                "priority_count": priority_count,
                "recent_issues": recent_issues_data,
            }
        )


# AUTH VIEWS


class RegisterView(generics.CreateAPIView):
    """Register a new user and return JWT access & refresh tokens."""

    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Generate tokens for the new user
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "user": UserSerializer(
                    user, context=self.get_serializer_context()
                ).data,
                "refresh": str(refresh),
                "access": str(refresh.access_token),
                "message": "User created successfully",
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """Authenticate a user and return JWT access & refresh tokens."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        if not username or not password:
            return Response(
                {"error": "Please provide both username and password."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username, password=password)

        if user is not None:
            refresh = RefreshToken.for_user(user)
            return Response(
                {
                    "user": UserSerializer(user).data,
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                    "message": "Login successful",
                },
                status=status.HTTP_200_OK,
            )
        else:
            return Response(
                {"error": "Invalid username or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )


class LogoutView(APIView):
    """Blacklist a refresh token to log the user out."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            if not refresh_token:
                return Response(
                    {"error": "Refresh token not provided."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {"message": "Logout successful."},
                status=status.HTTP_200_OK,
            )
        except Exception as e:
            return Response(
                {"error": f"Invalid token {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )


class UserProfileView(generics.RetrieveAPIView):
    """Return the authenticated user's profile information."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(generics.UpdateAPIView):
    """Allow authenticated users to change their password."""

    serializer_class = ChangePasswordSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        # Generate new tokens after password change
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "message": "Password updated successfully",
                "refresh": str(refresh),
                "access": str(refresh.access_token),
            }
        )


class UpdateProfileView(generics.UpdateAPIView):
    """Allow users to update their profile details."""

    serializer_class = UpdateUserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        return self.request.user


class RefreshTokenView(APIView):
    """Generate a new access token using a valid refresh token."""

    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response(
                {"error": "Refresh token is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            refresh = RefreshToken(refresh_token)
            access_token = str(refresh.access_token)

            return Response({"access": access_token})
        except Exception:
            return Response(
                {"error": "Invalid refresh token"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
