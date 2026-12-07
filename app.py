
import os
import hashlib
import secrets
import tempfile
from pathlib import Path

import psycopg
from psycopg.rows import dict_row
from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException, Header, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

from predict import predict_image


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": os.getenv("DB_PORT", "5432"),
    "dbname": os.getenv("DB_NAME", "plantcare_db"),
    "user": os.getenv("DB_USER", "postgres"),
    "password": os.getenv("DB_PASSWORD"),
}

app = FastAPI(title="PlantCare AI API")


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# POSTGRESQL CONNECTION
# --------------------------------------------------

def get_db():
    return psycopg.connect(
        **DB_CONFIG,
        row_factory=dict_row
    )


# --------------------------------------------------
# PASSWORD SECURITY
# --------------------------------------------------

def hash_password(password, salt):
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        bytes.fromhex(salt),
        200000
    ).hex()


# --------------------------------------------------
# SESSION MANAGEMENT
# --------------------------------------------------

def create_session(user_id):
    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode()).hexdigest()

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO sessions (token_hash, user_id)
            VALUES (%s, %s)
            """,
            (token_hash, user_id)
        )

    return token


def current_user(authorization):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    token = authorization.split(" ", 1)[1]
    token_hash = hashlib.sha256(token.encode()).hexdigest()

    with get_db() as conn:
        user = conn.execute(
            """
            SELECT u.id, u.name, u.email
            FROM users u
            JOIN sessions s ON s.user_id = u.id
            WHERE s.token_hash = %s
            """,
            (token_hash,)
        ).fetchone()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session"
        )

    return user


# --------------------------------------------------
# AUTHENTICATION MODEL
# --------------------------------------------------

class AuthRequest(BaseModel):
    name: str = ""
    email: EmailStr
    password: str


# --------------------------------------------------
# SIGNUP
# --------------------------------------------------

@app.post("/auth/signup")
def signup(data: AuthRequest):

    salt = secrets.token_hex(16)
    password_hash = hash_password(data.password, salt)

    try:
        with get_db() as conn:
            user = conn.execute(
                """
                INSERT INTO users
                    (name, email, password_hash, salt)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (email) DO NOTHING
                RETURNING id, name, email
                """,
                (data.name, data.email, password_hash, salt)
            ).fetchone()

    except psycopg.Error:
        raise HTTPException(
            status_code=500,
            detail="Database error during signup"
        )

    if not user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    token = create_session(user["id"])

    return {
        "token": token,
        "user": user
    }


# --------------------------------------------------
# LOGIN
# --------------------------------------------------

@app.post("/auth/login")
def login(data: AuthRequest):

    with get_db() as conn:
        user = conn.execute(
            """
            SELECT id, name, email, password_hash, salt
            FROM users
            WHERE email = %s
            """,
            (data.email,)
        ).fetchone()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    entered_hash = hash_password(
        data.password,
        user["salt"]
    )

    if not secrets.compare_digest(
        entered_hash,
        user["password_hash"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_session(user["id"])

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }


# --------------------------------------------------
# CURRENT USER
# --------------------------------------------------

@app.get("/auth/me")
def get_current_user(
    authorization: str = Header(None)
):
    user = current_user(authorization)

    return {"user": user}


# --------------------------------------------------
# LOGOUT
# --------------------------------------------------

@app.post("/auth/logout")
def logout(
    authorization: str = Header(None)
):

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    token = authorization.split(" ", 1)[1]
    token_hash = hashlib.sha256(token.encode()).hexdigest()

    with get_db() as conn:
        conn.execute(
            """
            DELETE FROM sessions
            WHERE token_hash = %s
            """,
            (token_hash,)
        )

    return {"message": "Logged out successfully"}


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "PlantCare AI API is running",
        "database": "PostgreSQL"
    }


# --------------------------------------------------
# PLANT DISEASE PREDICTION
# --------------------------------------------------

@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    allowed_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp"
    }

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty"
        )

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image size must be less than 10 MB"
        )

    suffix = allowed_types[file.content_type]
    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:

            temp_file.write(image_bytes)
            temp_path = temp_file.name

        result = predict_image(temp_path)

        return result

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
