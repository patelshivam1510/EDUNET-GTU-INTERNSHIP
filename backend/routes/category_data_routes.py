from flask import Blueprint, jsonify
from services.watsonx_service import load_category_ai_params

category_data_bp = Blueprint('category_data', __name__)

@category_data_bp.route('/<category_name>/options', methods=['GET'])
def get_category_options(category_name):
    """Returns dynamic service options based on the provider's category"""
    params = load_category_ai_params(category_name)
    
    # If we have specific service types defined, return them
    service_types = params.get('service_types', [])
    
    return jsonify({
        'category': category_name,
        'options': service_types
    }), 200
