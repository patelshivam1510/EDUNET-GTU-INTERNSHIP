import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.db_service import DBService

DBService.initialize()

existing_symbols = {
    'provider_clinic@demo.com': '🩺',
    'provider_bank@demo.com': '🏧',
    'provider_gov@demo.com': '🏛️',
    'provider_college@demo.com': '🎓',
    'provider_hospital@demo.com': '🚑',
    'provider_salon@demo.com': '💇‍♀️',
    'provider_university@demo.com': '📚',
    'provider_passport@demo.com': '🛂',
    'provider_municipal@demo.com': '🚰',
    
    'boa@demo.com': '🏦',
    'wf@demo.com': '💵',
    'citi@demo.com': '📈',
    'chase_auto@demo.com': '💳',
    'capital_one@demo.com': '☕',
    'usbank@demo.com': '🏡',
    
    'gen_hosp@demo.com': '🏥',
    'childrens@demo.com': '🧸',
    'ortho@demo.com': '🦴',
    'cardio@demo.com': '❤️',
    'dental@demo.com': '🦷',
    'eye_care@demo.com': '👁️',
    
    'mit_fin@demo.com': '💰',
    'harvard_law@demo.com': '⚖️',
    'stanford_eng@demo.com': '⚙️',
    'nyu_housing@demo.com': '🛏️',
    'ucla_sports@demo.com': '🏀',
    'berk_arts@demo.com': '🎭',
    
    'supercuts@demo.com': '✂️',
    'glamour@demo.com': '💅',
    'barber@demo.com': '💈',
    'color_studio@demo.com': '🎨',
    'massage_spa@demo.com': '💆',
    
    'dmv@demo.com': '🚗',
    'irs@demo.com': '🧾',
    'passport_express@demo.com': '✈️',
    'zoning@demo.com': '🏗️',
    'parks@demo.com': '🌲',
}

providers = DBService.query_documents('providers', {})
for p in providers:
    email = p.get('email')
    if email in existing_symbols:
        p['symbol'] = existing_symbols[email]
        DBService.update_document('providers', p['_id'], p)
        print(f"Updated {email} to {existing_symbols[email]}")

print("Symbols forcefully updated!")
