import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from services.db_service import DBService

DBService.initialize()

providers = DBService.query_documents('providers', {})
count = 0
for p in providers:
    if not p.get('approved'):
        p['approved'] = True
        DBService.update_document('providers', p['_id'], p)
        count += 1
        
print(f"Approved {count} providers successfully!")
