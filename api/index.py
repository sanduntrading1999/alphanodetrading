import os
import sys

base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
backend_dir = os.path.join(base_dir, "backend")

for p in [backend_dir, base_dir, os.getcwd()]:
    if p not in sys.path:
        sys.path.insert(0, p)

try:
    from backend.app import app
except Exception:
    try:
        from app import app
    except Exception as e:
        from fastapi import FastAPI
        app = FastAPI()
        @app.get("/api/health")
        def health():
            return {"status": "error", "detail": str(e)}
