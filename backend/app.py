"""
BookEase - Smart Appointment Scheduler
Main Flask Application Entry Point
"""

import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def create_app():
    """Application factory pattern"""
    app = Flask(__name__)

    # ─── Configuration ───────────────────────────────────────────────
    app.config['SECRET_KEY'] = os.getenv('JWT_SECRET', 'dev-secret-change-in-production')
    app.config['JWT_EXPIRY_HOURS'] = int(os.getenv('JWT_EXPIRY_HOURS', 24))
    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max upload

    # ─── CORS ─────────────────────────────────────────────────────────
    CORS(app, resources={
        r"/api/*": {
            "origins": [
                os.getenv('CLIENT_URL', 'http://localhost:3000'),
                "http://localhost:3000",
                "http://localhost:3001",
                "http://localhost:5173",
            ],
            "methods": ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": True,
        }
    })

    # ─── Register Blueprints ──────────────────────────────────────────
    from routes.auth_routes import auth_bp
    from routes.user_routes import user_bp
    from routes.provider_routes import provider_bp
    from routes.appointment_routes import appointment_bp
    from routes.admin_routes import admin_bp
    from routes.ai_routes import ai_bp
    from routes.notification_routes import notification_bp
    from routes.feedback_routes import feedback_bp
    from routes.category_routes import category_bp
    from routes.category_data_routes import category_data_bp

    app.register_blueprint(auth_bp,         url_prefix='/api/auth')
    app.register_blueprint(user_bp,         url_prefix='/api/users')
    app.register_blueprint(provider_bp,     url_prefix='/api/providers')
    app.register_blueprint(appointment_bp,  url_prefix='/api/appointments')
    app.register_blueprint(admin_bp,        url_prefix='/api/admin')
    app.register_blueprint(ai_bp,           url_prefix='/api/ai')
    app.register_blueprint(notification_bp, url_prefix='/api/notifications')
    app.register_blueprint(feedback_bp,     url_prefix='/api/feedback')
    app.register_blueprint(category_bp,     url_prefix='/api/categories')
    app.register_blueprint(category_data_bp, url_prefix='/api/categories_data')

    # ─── Health Check ─────────────────────────────────────────────────
    @app.route('/api/health', methods=['GET'])
    def health_check():
        from services.db_service import DBService
        db_status = "connected"
        try:
            DBService.initialize()
        except Exception:
            db_status = "unavailable"
        return jsonify({
            "status": "ok",
            "service": "BookEase API",
            "version": "1.0.0",
            "database": db_status,
        }), 200

    # ─── Global Error Handlers ────────────────────────────────────────
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"error": "Bad request", "message": str(e)}), 400

    @app.errorhandler(401)
    def unauthorized(e):
        return jsonify({"error": "Unauthorized", "message": "Authentication required"}), 401

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify({"error": "Forbidden", "message": "Insufficient permissions"}), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Not found", "message": "Resource not found"}), 404

    @app.errorhandler(409)
    def conflict(e):
        return jsonify({"error": "Conflict", "message": str(e)}), 409

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"error": "Internal server error", "message": "An unexpected error occurred"}), 500

    return app


# ─── Run ─────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    app = create_app()
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV', 'production') == 'development'
    print(f"Smart Appointment Scheduler API running on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
