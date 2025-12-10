from django.db import models
from django.contrib.auth.models import User


class Project(models.Model):
    """
    Represents a project that contains issues and has members.
    """

    name = models.CharField(max_length=200)  # Project title
    description = models.TextField()  # Detailed explanation of the project

    # User who created the project
    created_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="created_projects",
    )

    created_at = models.DateTimeField(auto_now_add=True)  # Timestamp of creation

    # Users who are part of the project (including the creator optionally)
    members = models.ManyToManyField(
        User,
        related_name="projects",
        help_text="Users assigned to this project.",
    )

    def __str__(self):
        return self.name


class Issue(models.Model):
    """
    Represents a single issue/bug/task within a project.
    """

    STATUS_CHOICES = [
        ("open", "Open"),
        ("in_progress", "In Progress"),
        ("review", "Review"),
        ("resolved", "Resolved"),
        ("closed", "Closed"),
    ]

    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
        ("critical", "Critical"),
    ]

    title = models.CharField(max_length=200)  # Short issue title
    description = models.TextField()  # Detailed explanation of the issue

    # Issue belongs to a specific project
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="issues",
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="open",
        help_text="Current progress state of the issue.",
    )

    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default="medium",
        help_text="Severity of the issue.",
    )

    # Who created the issue
    created_by = models.ForeignKey(
        User,
        related_name="created_issues",
        on_delete=models.CASCADE,
    )

    # Who is responsible for working on the issue
    assigned_to = models.ForeignKey(
        User,
        related_name="assigned_issues",
        on_delete=models.CASCADE,
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)  # Timestamp of creation
    updated_at = models.DateTimeField(auto_now=True)  # Updated automatically on save

    def __str__(self):
        return self.title


class Comment(models.Model):
    """
    A comment belonging to an issue.
    """

    issue = models.ForeignKey(
        Issue,
        related_name="comments",
        on_delete=models.CASCADE,
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        help_text="User who wrote the comment.",
    )

    content = models.TextField()  # Comment text
    created_at = models.DateTimeField(auto_now_add=True)  # Timestamp of posting

    def __str__(self):
        return f"Comment by {self.user.username} on {self.issue.title}"
