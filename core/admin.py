from django.contrib import admin
from .models import Skill, GraduateProfile, RecruiterProfile, Project

admin.site.register(Skill)
admin.site.register(GraduateProfile)
admin.site.register(RecruiterProfile)
admin.site.register(Project)