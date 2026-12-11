from django.shortcuts import render
from .models import GraduateProfile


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