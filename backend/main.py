from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose.jwt import decode
from pydantic import BaseModel
from sqlalchemy import exists
from sqlalchemy.orm import Session
from sqlalchemy.sql.functions import user

from backend.db.deps import get_db
from backend.db.database import Base, engine, SessionLocal
from backend.db.models import User
from backend.core.security import hash_password, verify_password, create_access_token, decode_token, get_current_user
from backend.core.config import ACCESS_TOKEN_EXPIRE_MINUTES
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timezone

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/me")
def me(current_user: User = Depends(get_current_user)):
  return {"username": current_user.username}


@app.get("/api/root")
def root():
  return {"ok": True}

@app.get("/api/dashboard")
def dashboard(current_user: User = Depends(get_current_user)):
  return {"ok": True, "user": current_user.username}

class RegisterBody(BaseModel):
  username: str
  password: str

@app.post("/api/auth/register")
def register(body: RegisterBody, db: Session = Depends(get_db)):
  existing = db.query(User).filter(User.username == body.username).first()
  if existing:
    raise HTTPException(status_code=400, detail="username already taken")

  user = User(
      username=body.username,
      hashed_password=hash_password(body.password),
      is_active=True,
  )
  db.add(user)
  db.commit()
  db.refresh(user)

  token = create_access_token(
      subject=str(user.username),
      expires_minutes=ACCESS_TOKEN_EXPIRE_MINUTES,
  )
  return {"access_token": token, "token_type": "bearer"}

@app.post("/api/auth/login")
def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.username == form.username).first()
    if not user:
        raise HTTPException(status_code=401, detail="invalid username or password")

    hashed = str(user.hashed_password or "")
    if not verify_password(form.password, hashed):
        raise HTTPException(status_code=401, detail="invalid username or password")

    token = create_access_token(
        subject=str(user.username),
        expires_minutes=ACCESS_TOKEN_EXPIRE_MINUTES,
    )
    return {"access_token": token, "token_type": "bearer"}







Base.metadata.create_all(bind=engine)
