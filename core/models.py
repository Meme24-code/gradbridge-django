from django.conf import settings
from django.db import models


class Skill(models.Model):
    name = models.CharField(max_length=50, unique=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class GraduateProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='graduate_profile')
    full_name = models.CharField(max_length=100)
    degree = models.CharField(max_length=150)
    institution = models.CharField(max_length=150)
    graduation_year = models.PositiveSmallIntegerField()
    location = models.CharField(max_length=100, blank=True)
    bio = models.TextField(max_length=1000, blank=True)
    cv_link = models.URLField(blank=True)
    available_for_work = models.BooleanField(default=True)
    visible_to_recruiters = models.BooleanField(default=True)
    skills = models.ManyToManyField(Skill, blank=True, related_name='graduates')

    def __str__(self):
        return self.full_name


class RecruiterProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        related_name='recruiter_profile')
    full_name = models.CharField(max_length=100)
    company_name = models.CharField(max_length=150)
    company_website = models.URLField(blank=True)
    about = models.TextField(max_length=1000, blank=True)

    def __str__(self):
        return f'{self.full_name} ({self.company_name})'


class Project(models.Model):
    graduate = models.ForeignKey(
        GraduateProfile, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=150)
    description = models.TextField(max_length=2000)
    link = models.URLField(blank=True)
    technologies = models.ManyToManyField(Skill, blank=True, related_name='projects')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    