import sys
import os
import uuid
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.db_service import DBService
from utils.helpers import hash_password

DBService.initialize()

# Map for existing demo providers
existing_symbols = {
    'provider_clinic@demo.com': '🩺',
    'provider_bank@demo.com': '🏧',
    'provider_gov@demo.com': '🏛️',
    'provider_college@demo.com': '🎓',
    'provider_hospital@demo.com': '🚑',
    'provider_salon@demo.com': '💇‍♀️',
    'provider_university@demo.com': '📚',
    'provider_passport@demo.com': '🛂',
    'provider_municipal@demo.com': '🚰'
}

# Add a symbol field to existing providers
existing_providers = DBService.query_documents('providers', {})
for p in existing_providers:
    if 'symbol' not in p or p['symbol'] == '🏢':
        p['symbol'] = existing_symbols.get(p.get('email'), '🏢')
        DBService.update_document('providers', p['_id'], p)

# Get category mappings
categories = DBService.query_documents('categories', {})
cat_map = {c['name']: c['_id'] for c in categories}

providers_to_add = [
    # BANKS
    {'email': 'boa@demo.com', 'name': 'Bank of America - Downtown', 'category': 'Bank', 'specialty': 'Full Service Branch', 'symbol': '🏦', 'bio': 'General banking services and teller operations.'},
    {'email': 'wf@demo.com', 'name': 'Wells Fargo - Westside', 'category': 'Bank', 'specialty': 'Loan Department', 'symbol': '💵', 'bio': 'Specialists in mortgages and personal loans.'},
    {'email': 'citi@demo.com', 'name': 'CitiBank Wealth Center', 'category': 'Bank', 'specialty': 'Wealth Management', 'symbol': '📈', 'bio': 'Investment and wealth management consulting.'},
    {'email': 'chase_auto@demo.com', 'name': 'Chase Auto Finance', 'category': 'Bank', 'specialty': 'Auto Loans', 'symbol': '💳', 'bio': 'Auto financing and vehicle loan consulting.'},
    {'email': 'capital_one@demo.com', 'name': 'Capital One Cafe', 'category': 'Bank', 'specialty': 'Customer Support', 'symbol': '☕', 'bio': 'Banking services and customer support cafe.'},
    {'email': 'usbank@demo.com', 'name': 'US Bank Mortgages', 'category': 'Bank', 'specialty': 'Home Loans', 'symbol': '🏡', 'bio': 'Home loans and mortgage refinancing.'},
    
    {'email': 'pnc_services@demo.com', 'name': 'PNC Bank Services', 'category': 'Bank', 'specialty': 'Business Accounts', 'symbol': '🛡️', 'bio': 'Corporate banking and business loans.'},
    {'email': 'discover_cc@demo.com', 'name': 'Discover Credit Cards', 'category': 'Bank', 'specialty': 'Credit Services', 'symbol': '🪙', 'bio': 'Credit card applications and dispute resolution.'},
    {'email': 'goldman_invest@demo.com', 'name': 'Goldman Sachs Investment', 'category': 'Bank', 'specialty': 'Asset Management', 'symbol': '📊', 'bio': 'High net worth investment consulting.'},
    {'email': 'fidelity@demo.com', 'name': 'Fidelity Brokerage', 'category': 'Bank', 'specialty': 'Retirement Planning', 'symbol': '📉', 'bio': '401k and retirement planning advice.'},
    
    # HOSPITALS / CLINICS
    {'email': 'gen_hosp@demo.com', 'name': 'General Hospital', 'category': 'Hospital', 'specialty': 'General Practice', 'symbol': '🏥', 'bio': 'Full-service community hospital.'},
    {'email': 'childrens@demo.com', 'name': 'Childrens Medical Center', 'category': 'Hospital', 'specialty': 'Pediatrics', 'symbol': '🧸', 'bio': 'Specialized care for children and infants.'},
    {'email': 'ortho@demo.com', 'name': 'Advanced Orthopedics', 'category': 'Clinic', 'specialty': 'Orthopedics', 'symbol': '🦴', 'bio': 'Bone, joint, and sports injury specialists.'},
    {'email': 'cardio@demo.com', 'name': 'Heart Health Clinic', 'category': 'Clinic', 'specialty': 'Cardiology', 'symbol': '❤️', 'bio': 'Specialized cardiovascular care and checkups.'},
    {'email': 'dental@demo.com', 'name': 'Bright Smiles Dental', 'category': 'Clinic', 'specialty': 'Dentistry', 'symbol': '🦷', 'bio': 'General dentistry and oral surgery.'},
    {'email': 'eye_care@demo.com', 'name': 'Vision Plus Center', 'category': 'Clinic', 'specialty': 'Optometry', 'symbol': '👁️', 'bio': 'Eye exams and laser vision correction.'},
    
    {'email': 'dermatology@demo.com', 'name': 'City Dermatology', 'category': 'Clinic', 'specialty': 'Dermatology', 'symbol': '🧴', 'bio': 'Skin care, acne treatment, and cosmetics.'},
    {'email': 'maternity@demo.com', 'name': 'Sunrise Maternity', 'category': 'Hospital', 'specialty': 'Maternity', 'symbol': '🍼', 'bio': 'Prenatal checkups and maternity ward tours.'},
    {'email': 'psychiatry@demo.com', 'name': 'Mindwell Psychiatry', 'category': 'Clinic', 'specialty': 'Mental Health', 'symbol': '🧠', 'bio': 'Mental health counseling and therapy.'},
    {'email': 'phys_therapy@demo.com', 'name': 'Premier Physical Therapy', 'category': 'Clinic', 'specialty': 'Rehabilitation', 'symbol': '🦿', 'bio': 'Post-surgery rehab and sports recovery.'},
    
    # SCHOOLS / COLLEGES
    {'email': 'mit_fin@demo.com', 'name': 'MIT Financial Aid', 'category': 'College', 'specialty': 'Financial Aid Office', 'symbol': '💰', 'bio': 'Discuss scholarships, grants, and loans.'},
    {'email': 'harvard_law@demo.com', 'name': 'Harvard Law Admissions', 'category': 'University', 'specialty': 'Law Admissions', 'symbol': '⚖️', 'bio': 'Admissions consulting for the Law School.'},
    {'email': 'stanford_eng@demo.com', 'name': 'Stanford Engineering', 'category': 'University', 'specialty': 'Academic Advising', 'symbol': '⚙️', 'bio': 'Course advising for engineering students.'},
    {'email': 'nyu_housing@demo.com', 'name': 'NYU Student Housing', 'category': 'University', 'specialty': 'Housing Office', 'symbol': '🛏️', 'bio': 'Student accommodation and dorm services.'},
    {'email': 'ucla_sports@demo.com', 'name': 'UCLA Athletics', 'category': 'University', 'specialty': 'Sports Office', 'symbol': '🏀', 'bio': 'Athletic department inquiries and recruiting.'},
    {'email': 'berk_arts@demo.com', 'name': 'Berkeley Fine Arts', 'category': 'College', 'specialty': 'Arts Department', 'symbol': '🎭', 'bio': 'Fine arts and drama department admissions.'},
    
    {'email': 'oxford_abroad@demo.com', 'name': 'Oxford Study Abroad', 'category': 'University', 'specialty': 'International Ed', 'symbol': '🌍', 'bio': 'Exchange programs and study abroad visas.'},
    {'email': 'princeton_scholars@demo.com', 'name': 'Princeton Scholarships', 'category': 'University', 'specialty': 'Scholarships', 'symbol': '📜', 'bio': 'Merit-based scholarship interviews.'},
    {'email': 'yale_alumni@demo.com', 'name': 'Yale Alumni Network', 'category': 'University', 'specialty': 'Alumni Relations', 'symbol': '🤝', 'bio': 'Networking events and alumni donations.'},
    {'email': 'cambridge_testing@demo.com', 'name': 'Cambridge Testing', 'category': 'College', 'specialty': 'Exams Center', 'symbol': '📝', 'bio': 'Proctored exams and placement testing.'},
    
    # SALONS
    {'email': 'supercuts@demo.com', 'name': 'Supercuts Express', 'category': 'Salon', 'specialty': 'Quick Cuts', 'symbol': '✂️', 'bio': 'Fast and affordable haircuts.'},
    {'email': 'glamour@demo.com', 'name': 'Glamour Nail Spa', 'category': 'Salon', 'specialty': 'Nail Technician', 'symbol': '💅', 'bio': 'Manicures, pedicures, and nail art.'},
    {'email': 'barber@demo.com', 'name': 'The Vintage Barber', 'category': 'Salon', 'specialty': 'Barbershop', 'symbol': '💈', 'bio': 'Classic cuts and straight razor shaves.'},
    {'email': 'color_studio@demo.com', 'name': 'Chroma Color Studio', 'category': 'Salon', 'specialty': 'Hair Coloring', 'symbol': '🎨', 'bio': 'Expert hair coloring and highlights.'},
    {'email': 'massage_spa@demo.com', 'name': 'Zen Massage Spa', 'category': 'Salon', 'specialty': 'Massage Therapy', 'symbol': '💆', 'bio': 'Relaxing massages and physical therapy.'},
    
    {'email': 'brow_bar@demo.com', 'name': 'Elite Brow Bar', 'category': 'Salon', 'specialty': 'Eyebrows', 'symbol': '👁️‍🗨️', 'bio': 'Eyebrow threading and tinting.'},
    {'email': 'skin_glow@demo.com', 'name': 'Glowing Skin Aesthetics', 'category': 'Salon', 'specialty': 'Facials', 'symbol': '✨', 'bio': 'Premium facials and skin treatments.'},
    {'email': 'gentle_wax@demo.com', 'name': 'The Gentle Wax', 'category': 'Salon', 'specialty': 'Waxing', 'symbol': '🕯️', 'bio': 'Full body waxing and hair removal.'},
    {'email': 'radiant_tan@demo.com', 'name': 'Radiant Tanning', 'category': 'Salon', 'specialty': 'Tanning', 'symbol': '☀️', 'bio': 'Spray tans and UV tanning beds.'},
    
    # GOVERNMENT / PASSPORT / MUNICIPAL
    {'email': 'dmv@demo.com', 'name': 'Department of Motor Vehicles', 'category': 'Government Office', 'specialty': 'Licensing', 'symbol': '🚗', 'bio': 'Driver licenses and vehicle registration.'},
    {'email': 'irs@demo.com', 'name': 'IRS Local Office', 'category': 'Government Office', 'specialty': 'Tax Assistance', 'symbol': '🧾', 'bio': 'In-person tax assistance and audits.'},
    {'email': 'passport_express@demo.com', 'name': 'Passport Expeditors', 'category': 'Passport Office', 'specialty': 'Rush Passports', 'symbol': '✈️', 'bio': 'Expedited passport processing services.'},
    {'email': 'zoning@demo.com', 'name': 'City Zoning Board', 'category': 'Municipal Office', 'specialty': 'Zoning & Permits', 'symbol': '🏗️', 'bio': 'Land use and construction zoning meetings.'},
    {'email': 'parks@demo.com', 'name': 'Parks & Recreation', 'category': 'Municipal Office', 'specialty': 'Community Services', 'symbol': '🌲', 'bio': 'Park permits and community event planning.'},
]

for p_data in providers_to_add:
    existing_user = DBService.find_one('users', {'email': p_data['email']})
    if existing_user:
        print(f"Skipping {p_data['email']} (already exists)")
        
        # Ensure symbol is set on existing provider
        prov = DBService.find_one('providers', {'user_id': existing_user['_id']})
        if prov and 'symbol' not in prov:
            prov['symbol'] = p_data['symbol']
            DBService.update_document('providers', prov['_id'], prov)
        continue

    # Create User
    user_id = str(uuid.uuid4())
    user = {
        '_id':     user_id,
        'name':    p_data['name'],
        'email':   p_data['email'],
        'password': hash_password('Demo@1234'),
        'role':    'provider',
        'phone':   '+1 555 1234',
        'active':  True,
        'created_at': datetime.now(timezone.utc).isoformat(),
    }
    DBService.insert_document('users', user)
    
    # Create Provider Profile
    cat_id = cat_map.get(p_data['category'], '')
    
    provider = {
        '_id':               str(uuid.uuid4()),
        'user_id':           user_id,
        'name':              p_data['name'],
        'email':             p_data['email'],
        'category_id':       cat_id,
        'category':          p_data['category'],
        'specialty':         p_data['specialty'],
        'bio':               p_data['bio'],
        'symbol':            p_data.get('symbol', '🏢'),
        'working_days':      ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        'working_hours':     {'start': '09:00', 'end': '17:00'},
        'break_time':        {'start': '13:00', 'end': '14:00'},
        'avg_duration_minutes': 30,
        'max_daily_appointments': 20,
        'consultation_fee':  0,
        'approval_required': False,
        'active':            True,
        'approved':          True,
        'rating':            4.8,
        'total_ratings':     50,
        'location':          'Main Office'
    }
    DBService.insert_document('providers', provider)
    print(f"Added {p_data['symbol']} {p_data['name']}")

print("Seeding complete!")
