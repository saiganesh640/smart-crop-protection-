
from pathlib import Path
import sqlite3
import hashlib
import secrets
import tempfile
import os

from fastapi import FastAPI, UploadFile, File, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from predict import predict_image

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "plantcare.db"

app = FastAPI(title="PlantCare AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# connect to the database
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# create the user and session tables if they do not exist
with get_db() as conn:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL
        )
    """)


class AuthRequest(BaseModel):
    name: str = ""
    email: str
    password: str


# hash passwords before storing them
def hash_password(password, salt):
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode(),
        bytes.fromhex(salt),
        200000
    ).hex()


# create a session after login or signup
def create_session(user_id):
    token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(token.encode()).hexdigest()

    with get_db() as conn:
        conn.execute(
            "INSERT INTO sessions VALUES (?, ?)",
            (token_hash, user_id)
        )

    return token


# check whether the session token belongs to a logged-in user
def current_user(authorization):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Login required")

    token = authorization.split(" ", 1)[1]
    token_hash = hashlib.sha256(token.encode()).hexdigest()

    with get_db() as conn:
        user = conn.execute("""
            SELECT users.id, users.name, users.email
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.token_hash = ?
        """, (token_hash,)).fetchone()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid session")

    return dict(user)


# register a new user
@app.post("/auth/signup")
def signup(data: AuthRequest):
    name = data.name.strip()
    email = data.email.lower().strip()

    if not name or len(data.password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Enter your name and password of at least 6 characters"
        )

    salt = secrets.token_hex(16)
    password_hash = hash_password(data.password, salt)

    try:
        with get_db() as conn:
            cursor = conn.execute("""
                INSERT INTO users (name, email, password_hash, salt)
                VALUES (?, ?, ?, ?)
            """, (name, email, password_hash, salt))
            user_id = cursor.lastrowid

    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Email already registered")

    token = create_session(user_id)

    return {
        "token": token,
        "user": {
            "id": user_id,
            "name": name,
            "email": email
        }
    }


# log in an existing user
@app.post("/auth/login")
def login(data: AuthRequest):
    email = data.email.lower().strip()

    with get_db() as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE email = ?", (email,)
        ).fetchone()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    password_hash = hash_password(data.password, user["salt"])

    if not secrets.compare_digest(password_hash, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_session(user["id"])

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }


# get the details of the logged-in user
@app.get("/auth/me")
def me(authorization: str = Header(None)):
    return {"user": current_user(authorization)}


# remove the session when the user logs out
@app.post("/auth/logout")
def logout(authorization: str = Header(None)):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        with get_db() as conn:
            conn.execute(
                "DELETE FROM sessions WHERE token_hash = ?",
                (token_hash,)
            )

    return {"message": "Logged out"}


@app.get("/")
def home():
    return {"message": "PlantCare AI backend is running"}


# predict the disease from an uploaded leaf image
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Invalid image format")

    content = await file.read()

    if not content or len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Invalid image or size above 10 MB")

    suffix = Path(file.filename or "leaf.jpg").suffix.lower()
    if suffix not in [".jpg", ".jpeg", ".png", ".webp"]:
        suffix = ".jpg"

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp.write(content)
            temp_path = temp.name

        return predict_image(temp_path)

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
