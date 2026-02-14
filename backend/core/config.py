from __future__ import annotations

import os
from pathlib import Path
from typing import Final
from dotenv import load_dotenv, find_dotenv

load_dotenv(find_dotenv())

BASE_DIR: Final[Path] = Path(__file__).resolve().parents[2]

DATA_DIR: Final[Path] = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

try:
  SECRET_KEY: Final[str] = os.environ["SECRET_KEY"]
except KeyError as e:
  raise RuntimeError(
      "SECRET_KEY is missing. Add it to Apollo/.env"
  ) from e

ALGORITHM: Final[str] = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES: Final[int] = 30

DATABASE_URL: Final[str] = os.getenv(
    "DATABASE_URL",
    f"sqlite:///{(DATA_DIR / 'apollo.db').as_posix()}",
)
