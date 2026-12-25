from django.contrib.auth import login
from django.shortcuts import render, redirect
from .forms import GraduateRegistrationForm, RecruiterRegistrationForm, GraduateProfileForm, ProjectForm
from .models import GraduateProfile

from .decorators import recruiter_required, graduate_required

@recruiter_required
def home(request):
    profiles = (
        GraduateProfile.objects
        .filter(visible_to_recruiters=True)
        .prefetch_related('skills', 'projects')
    )

    graduates = []
    for p in profiles:
        projects = list(p.projects.all())
        latest = max(projects, key=lambda x: x.created_at) if projects else None
        graduates.append({
            'id': f'g{p.id}',
            'name': p.full_name,
            'role': f'Class of {p.graduation_year}',
            'degree': f'{p.degree}, {p.institution}',
            'location': p.location or 'Not specified',
            'availability': 'Available now' if p.available_for_work else 'Not currently available',
            'skills': [s.name for s in p.skills.all()],
            'project': latest.title if latest else '',
            'projectType': 'LATEST PROJECT' if latest else '',
            'year': p.graduation_year,
            'projectCount': len(projects),
        })

    return render(request, 'core/index.html', {'graduates': graduates})


def register_graduate(request):
    if request.user.is_authenticated:
        return redirect('home')
    if request.method == 'POST':
        form = GraduateRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('home')
    else:
        form = GraduateRegistrationForm()
    return render(request, 'registration/register_graduate.html', {'form': form})


def register_recruiter(request):
    if request.user.is_authenticated:
        return redirect('home')
    if request.method == 'POST':
        form = RecruiterRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect('home')
    else:
        form = RecruiterRegistrationForm()
    return render(request, 'registration/register_recruiter.html', {'form': form})



@graduate_required
def my_profile(request):
    profile = request.user.graduate_profile
    return render(request, 'core/my_profile.html', {'profile': profile})

@graduate_required
def edit_profile(request):
    profile = request.user.graduate_profile
    if request.method == 'POST':
        form = GraduateProfileForm(request.POST, instance=profile)
        if form.is_valid():
            form.save()
            return redirect('my_profile')
    else:
        form = GraduateProfileForm(instance=profile)
    return render(request, 'core/edit_profile.html', {'form': form})

@graduate_required
def add_project(request):
    profile = request.user.graduate_profile
    if request.method == 'POST':
        form = ProjectForm(request.POST)
        if form.is_valid():
            project = form.save(commit=False)
            project.graduate = profile
            project.save()
            form.save_m2m()
            return redirect('my_profile')
    else:
        form = ProjectForm()
    return render(request, 'core/add_project.html', {'form': form})