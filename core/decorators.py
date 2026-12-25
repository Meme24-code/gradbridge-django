from functools import wraps

from django.contrib.auth.views import redirect_to_login
from django.core.exceptions import PermissionDenied
from django.shortcuts import redirect


def recruiter_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect_to_login(request.get_full_path())
        if hasattr(request.user, 'recruiter_profile'):
            return view_func(request, *args, **kwargs)
        if hasattr(request.user, 'graduate_profile'):
            return redirect('my_profile')
        raise PermissionDenied
    return wrapper


def graduate_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect_to_login(request.get_full_path())
        if hasattr(request.user, 'graduate_profile'):
            return view_func(request, *args, **kwargs)
        if hasattr(request.user, 'recruiter_profile'):
            return redirect('home')
        raise PermissionDenied
    return wrapper