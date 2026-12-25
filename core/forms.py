from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm
from django.db import transaction

from .models import GraduateProfile, RecruiterProfile, Project

User = get_user_model()


class BaseRegistrationForm(UserCreationForm):
    full_name = forms.CharField(max_length=100)
    email = forms.EmailField()

    class Meta(UserCreationForm.Meta):
        model = User
        fields = ('username', 'email')

    def clean_email(self):
        email = self.cleaned_data['email'].lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError('An account with this email already exists.')
        return email


class GraduateRegistrationForm(BaseRegistrationForm):
    degree = forms.CharField(max_length=150)
    institution = forms.CharField(max_length=150)
    graduation_year = forms.IntegerField(min_value=1990, max_value=2035)

    @transaction.atomic
    def save(self, commit=True):
        user = super().save()
        GraduateProfile.objects.create(
            user=user,
            full_name=self.cleaned_data['full_name'],
            degree=self.cleaned_data['degree'],
            institution=self.cleaned_data['institution'],
            graduation_year=self.cleaned_data['graduation_year'],
        )
        return user


class RecruiterRegistrationForm(BaseRegistrationForm):
    company_name = forms.CharField(max_length=150)
    company_website = forms.URLField(required=False)

    @transaction.atomic
    def save(self, commit=True):
        user = super().save()
        RecruiterProfile.objects.create(
            user=user,
            full_name=self.cleaned_data['full_name'],
            company_name=self.cleaned_data['company_name'],
            company_website=self.cleaned_data['company_website'],
        )
        return user


class GraduateProfileForm(forms.ModelForm):
    class Meta:
        model = GraduateProfile
        fields = [
            'full_name', 'degree', 'institution', 'graduation_year',
            'location', 'bio', 'cv_link',
            'available_for_work', 'visible_to_recruiters', 'skills',
        ]
        widgets = {
            'bio': forms.Textarea(attrs={'rows': 4}),
            'skills': forms.CheckboxSelectMultiple,
        }

class ProjectForm(forms.ModelForm):
    class Meta:
        model = Project
        fields = ['title', 'description', 'link', 'technologies']
        widgets = {
            'description': forms.Textarea(attrs={'rows': 4}),
            'technologies': forms.CheckboxSelectMultiple,
        }