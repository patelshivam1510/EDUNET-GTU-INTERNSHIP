"""
Category Routes (Public)
"""

from flask import Blueprint, jsonify
from services.db_service import DBService

category_bp = Blueprint('categories', __name__)


@category_bp.route('/', methods=['GET'])
def list_categories():
    """Public endpoint – list all active appointment categories"""
    cats = DBService.query_documents('categories', {'active': True})
    cats.sort(key=lambda x: x.get('name', ''))
    return jsonify({'categories': cats}), 200


@category_bp.route('/<cat_id>', methods=['GET'])
def get_category(cat_id):
    cat = DBService.get_document('categories', cat_id)
    if not cat or not cat.get('active'):
        return jsonify({'error': 'Category not found'}), 404

    # Attach providers for this category
    providers = DBService.query_documents('providers', {
        'category_id': cat_id,
        'active':      True,
        'approved':    True,
    })
    cat['providers'] = providers
    return jsonify({'category': cat}), 200
