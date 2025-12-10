from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """Allow read-only access for everyone; write access only for admin users."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_staff


class IsProjectMember(permissions.BasePermission):
    """Allow access only to members of the related project (or admin users)."""

    def has_object_permission(self, request, view, obj):
        return request.user in obj.project.members.all() or request.user.is_staff


class IsIssueCreatorOrAssignee(permissions.BasePermission):
    """Allow access only to the issue creator, assigned user, or admin."""

    def has_object_permission(self, request, view, obj):
        return (
            request.user == obj.created_by
            or request.user == obj.assigned_to
            or request.user.is_staff
        )
