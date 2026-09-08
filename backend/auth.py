import os
import time
import uuid
from jose import jwt
import requests

SECRET_KEY = os.getenv("JWT_SECRET", "alpha-node-trading-super-secret-key-2026")
ALGORITHM = "HS256"
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")

def create_access_token(data: dict, expires_delta: int = 86400 * 7):
    to_encode = data.copy()
    expire = time.time() + expires_delta
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except Exception:
        return None

def verify_google_id_token(id_token: str):
    """
    Verifies a Google ID Token using Google's public tokeninfo endpoint.
    If valid, returns the user profile dictionary.
    """
    try:
        response = requests.get(f"https://oauth2.googleapis.com/tokeninfo?id_token={id_token}", timeout=8)
        if response.status_code == 200:
            data = response.json()
            return {
                "google_id": data.get("sub"),
                "email": data.get("email"),
                "name": data.get("name"),
                "picture": data.get("picture"),
                "email_verified": data.get("email_verified") == "true" or data.get("email_verified") is True
            }
    except Exception as e:
        print(f"Google Token Verification Error: {e}")
    return None

def generate_license_key(prefix: str = "ANT"):
    random_part = uuid.uuid4().hex[:12].upper()
    return f"{prefix}-{random_part[:4]}-{random_part[4:8]}-{random_part[8:12]}"
