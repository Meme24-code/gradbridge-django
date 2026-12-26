# GradBridge

A Django web app that helps graduates show real projects and helps recruiters find them.

## Run locally
1. python -m venv venv
2. venv\Scripts\activate
3. pip install -r requirements.txt
4. python manage.py migrate
5. python manage.py createsuperuser
6. python manage.py runserver

Add some Skills in /admin/, then register a graduate and a recruiter at /register/graduate/ and /register/recruiter/.S