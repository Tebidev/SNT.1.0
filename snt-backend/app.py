from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os
from routes.periodos_routes import periodos_routes


from routes.test_routes import test_routes

load_dotenv()

app = Flask(__name__)
CORS(app)

# Registrar rutas
app.register_blueprint(test_routes, url_prefix="/api")
app.register_blueprint(periodos_routes, url_prefix="/api")


PORT = int(os.getenv("PORT", 4000))

if __name__ == "__main__":
    print(f"🚀 SNT Backend corriendo en http://localhost:{PORT}")
    app.run(host="0.0.0.0", port=PORT, debug=True)
