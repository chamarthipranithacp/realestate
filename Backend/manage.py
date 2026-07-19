#!/usr/bin/env python
import os
import sys

def main():
    # Set the settings module to settings (package structure)
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'Backend.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    
    # Ensure the parent folder is in the Python path so Backend is importable
    parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    current_dir = os.path.dirname(os.path.abspath(__file__))
    if parent_dir not in sys.path:
        sys.path.append(parent_dir)
    if current_dir not in sys.path:
        sys.path.append(current_dir)
        
    execute_from_command_line(sys.argv)

if __name__ == '__main__':
    main()
