#!/usr/bin/env python3
"""
Database initialization script
Run once to create SQLite databases and seed default data.
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from services.db_service import DBService
from utils.helpers import hash_password
import uuid
from datetime import datetime, timezone


def init_db():
    print("[*] BookEase Database Initialization")
    print("=" * 50)

    # -- Create all databases -----------------------------
    print("\n[*] Creating databases")
    DBService.initialize()

    # -- Create indexes ------------------------------------
    print("\n[*] Creating indexes")
    pass

    # -- Create default admin ------------------------------
    print("\n[*] Creating admin user")
    existing_admin = DBService.find_one('users', {'role': 'admin'})
    if not existing_admin:
        admin = {
            '_id':     str(uuid.uuid4()),
            'name':    'Administrator',
            'email':   'admin@demo.com',
            'password': hash_password('Demo@1234'),
            'role':    'admin',
            'active':  True,
            'approved': True,
            'created_at': datetime.now(timezone.utc).isoformat(),
        }
        DBService.insert_document('users', admin)
        print("  [+] Admin created: admin@demo.com / Demo@1234")
    else:
        print("  [-] Admin already exists")

    # -- Create demo user ----------------------------------
    print("\n[*] Creating demo user")
    existing_user = DBService.find_one('users', {'email': 'user@demo.com'})
    if not existing_user:
        user = {
            '_id':     str(uuid.uuid4()),
            'name':    'Demo User',
            'email':   'user@demo.com',
            'password': hash_password('Demo@1234'),
            'role':    'user',
            'phone':   '+1 555 0100',
            'active':  True,
            'created_at': datetime.now(timezone.utc).isoformat(),
        }
        DBService.insert_document('users', user)
        print("  [+] Demo user: user@demo.com / Demo@1234")
    else:
        print("  [-] Demo user already exists")

    # -- Seed categories -----------------------------------
    print("\n[*] Seeding categories")
    default_categories = [
        {'name': 'Hospital',          'icon': '[+]', 'color': '#ef4444', 'description': 'Book hospital appointments'},
        {'name': 'Clinic',            'icon': '[+]', 'color': '#3b82f6', 'description': 'General clinic consultations'},
        {'name': 'Salon',             'icon': '[~]', 'color': '#ec4899', 'description': 'Hair and beauty services'},
        {'name': 'Government Office', 'icon': '[#]', 'color': '#6b7280', 'description': 'Government services'},
        {'name': 'College',           'icon': '[^]', 'color': '#8b5cf6', 'description': 'College appointments'},
        {'name': 'University',        'icon': '[^]', 'color': '#7c3aed', 'description': 'University consultations'},
        {'name': 'Bank',              'icon': '[$]', 'color': '#10b981', 'description': 'Banking appointments'},
        {'name': 'Passport Office',   'icon': '[*]', 'color': '#f59e0b', 'description': 'Passport and travel documents'},
        {'name': 'Municipal Office',  'icon': '[#]', 'color': '#64748b', 'description': 'Municipal services'},
    ]
    
    category_ids = {}
    for cat in default_categories:
        existing = DBService.find_one('categories', {'name': cat['name']})
        if not existing:
            cat_id = str(uuid.uuid4())
            cat['_id'] = cat_id
            cat['active'] = True
            DBService.insert_document('categories', cat)
            category_ids[cat['name']] = cat_id
            print(f"  [+] {cat['icon']} {cat['name']}")
        else:
            category_ids[cat['name']] = existing['_id']
            print(f"  [-] {cat['name']} already exists")

    # -- Demo providers -------------------------------------
    print("\n[*] Creating demo providers")
    
    demo_providers = [
        {
            'email': 'provider_clinic@demo.com',
            'name': 'Dr. Sarah Johnson',
            'category': 'Clinic',
            'specialty': 'General Physician',
            'bio': 'Experienced general physician specializing in preventive care.'
        },
        {
            'email': 'provider_bank@demo.com',
            'name': 'Chase Bank - Main Branch',
            'category': 'Bank',
            'specialty': 'Financial Advisor',
            'bio': 'Meet with a financial advisor to discuss loans, accounts, or investments.'
        },
        {
            'email': 'provider_gov@demo.com',
            'name': 'City Hall - Permitting',
            'category': 'Government Office',
            'specialty': 'Building Permits',
            'bio': 'Schedule an appointment for building permits and inspections.'
        },
        {
            'email': 'provider_college@demo.com',
            'name': 'MIT Admissions Office',
            'category': 'College',
            'specialty': 'Admissions Counselor',
            'bio': 'Discuss your application and admission requirements.'
        },
        {
             'email': 'provider_hospital@demo.com',
             'name': 'City General Hospital',
             'category': 'Hospital',
             'specialty': 'Specialist Consultation',
             'bio': 'Book a specialist consultation at the main hospital branch.'
        },
        {
             'email': 'provider_salon@demo.com',
             'name': 'Luxury Cuts & Spa',
             'category': 'Salon',
             'specialty': 'Stylist',
             'bio': 'Premium hair cutting and styling services.'
        },
        {
             'email': 'provider_university@demo.com',
             'name': 'Stanford University Advising',
             'category': 'University',
             'specialty': 'Academic Advisor',
             'bio': 'Meet with an academic advisor for course planning.'
        },
        {
             'email': 'provider_passport@demo.com',
             'name': 'Regional Passport Agency',
             'category': 'Passport Office',
             'specialty': 'Passport Services',
             'bio': 'Apply for or renew your passport.'
        },
        {
             'email': 'provider_municipal@demo.com',
             'name': 'Water & Power Dept',
             'category': 'Municipal Office',
             'specialty': 'Utility Services',
             'bio': 'Resolve utility billing and service issues.'
        }
    ]

    for p_data in demo_providers:
        existing_prov = DBService.find_one('users', {'email': p_data['email']})
        if not existing_prov:
            cat_id = category_ids.get(p_data['category'], '')

            prov_user = {
                '_id':     str(uuid.uuid4()),
                'name':    p_data['name'],
                'email':   p_data['email'],
                'password': hash_password('Demo@1234'),
                'role':    'provider',
                'active':  True,
                'approved': True,
                'created_at': datetime.now(timezone.utc).isoformat(),
            }
            saved = DBService.insert_document('users', prov_user)

            provider = {
                '_id':               str(uuid.uuid4()),
                'user_id':           saved['_id'],
                'name':              p_data['name'],
                'email':             p_data['email'],
                'category_id':       cat_id,
                'specialty':         p_data['specialty'],
                'qualifications':    'Certified',
                'experience_years':  5,
                'bio':               p_data['bio'],
                'phone':             '+1 555 0000',
                'location':          'Main Office',
                'rating':            4.8,
                'total_ratings':     50,
                'consultation_fee':  0,
                'avg_duration_minutes': 30,
                'working_hours':     {'start': '09:00', 'end': '17:00'},
                'break_time':        {'start': '12:00', 'end': '13:00'},
                'working_days':      ['Monday','Tuesday','Wednesday','Thursday','Friday'],
                'max_daily_appointments': 14,
                'approval_required': False,
                'active':            True,
                'approved':          True,
                'leaves':            [],
            }
            DBService.insert_document('providers', provider)
            print(f"  [+] Demo provider created: {p_data['name']} ({p_data['email']})")
        else:
            print(f"  [-] Demo provider already exists: {p_data['name']}")

    print("\n" + "=" * 50)
    print("[*] Database initialization complete!")
    print("\nDemo credentials:")
    print("  Admin:    admin@demo.com    / Demo@1234")
    print("  User:     user@demo.com     / Demo@1234")
    print("  Provider: [any_provider_email] / Demo@1234")


if __name__ == '__main__':
    init_db()
