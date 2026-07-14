import sqlite3
import json
import uuid
import os

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'app.db')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

class DBService:
    @staticmethod
    def initialize():
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute('''CREATE TABLE IF NOT EXISTS documents (
                id TEXT PRIMARY KEY,
                collection TEXT,
                data TEXT
            )''')
            conn.commit()

    @staticmethod
    def insert_document(collection, data):
        if '_id' not in data:
            data['_id'] = str(uuid.uuid4())
        doc_id = data['_id']
        with get_db() as conn:
            conn.execute('INSERT INTO documents (id, collection, data) VALUES (?, ?, ?)',
                         (doc_id, collection, json.dumps(data)))
            conn.commit()
        return data

    @staticmethod
    def get_document(collection, doc_id):
        with get_db() as conn:
            cursor = conn.execute('SELECT data FROM documents WHERE id = ? AND collection = ?', (doc_id, collection))
            row = cursor.fetchone()
            if row:
                return json.loads(row['data'])
        return None

    @staticmethod
    def update_document(collection, doc_id, data):
        existing = DBService.get_document(collection, doc_id)
        if not existing:
            return None
        existing.update(data)
        with get_db() as conn:
            conn.execute('UPDATE documents SET data = ? WHERE id = ? AND collection = ?',
                         (json.dumps(existing), doc_id, collection))
            conn.commit()
        return existing

    @staticmethod
    def _match_value(doc_value, selector_value):
        """Match a document field against a selector value, supporting MongoDB-style operators."""
        if isinstance(selector_value, dict):
            # Handle MongoDB-style operators
            for op, operand in selector_value.items():
                if op == '$lt':
                    if doc_value is None or doc_value >= operand:
                        return False
                elif op == '$lte':
                    if doc_value is None or doc_value > operand:
                        return False
                elif op == '$gt':
                    if doc_value is None or doc_value <= operand:
                        return False
                elif op == '$gte':
                    if doc_value is None or doc_value < operand:
                        return False
                elif op == '$ne':
                    if doc_value == operand:
                        return False
                elif op == '$in':
                    if doc_value not in operand:
                        return False
                elif op == '$nin':
                    if doc_value in operand:
                        return False
                elif op == '$exists':
                    if operand and doc_value is None:
                        return False
                    if not operand and doc_value is not None:
                        return False
                else:
                    # Unknown operator, fall back to equality
                    if doc_value != selector_value:
                        return False
            return True
        else:
            # Simple equality check
            return doc_value == selector_value

    @staticmethod
    def query_documents(collection, selector, limit=100, skip=0, fields=None, **kwargs):
        results = []
        with get_db() as conn:
            cursor = conn.execute('SELECT data FROM documents WHERE collection = ?', (collection,))
            for row in cursor:
                doc = json.loads(row['data'])
                match = True
                for k, v in selector.items():
                    if not DBService._match_value(doc.get(k), v):
                        match = False
                        break
                if match:
                    if fields:
                        results.append({f: doc.get(f) for f in fields})
                    else:
                        results.append(doc)
        return results[skip:skip+limit]

    @staticmethod
    def find_one(collection, selector):
        res = DBService.query_documents(collection, selector, limit=1)
        return res[0] if res else None

    @staticmethod
    def count_documents(collection, selector):
        return len(DBService.query_documents(collection, selector, limit=10000))

    @staticmethod
    def delete_document(collection, doc_id):
        with get_db() as conn:
            conn.execute('DELETE FROM documents WHERE id = ? AND collection = ?', (doc_id, collection))
            conn.commit()
        return True
