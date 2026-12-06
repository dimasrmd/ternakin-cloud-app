"""
Modul Konfigurasi Back-End Ternakin (Twelve-Factor App — Factor III: Config).

Memuat variabel konfigurasi dari environment OS dan berkas `.env` lokal
menggunakan `python-dotenv`, sehingga tidak ada kredensial atau pengaturan
spesifik lingkungan yang ditulis secara hardcode di dalam kode aplikasi.
"""

from dataclasses import dataclass
import os
from pathlib import Path
from typing import Tuple

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"


def _load_env_file(env_path: Path) -> bool:
    """Memuat berkas .env via python-dotenv (dengan fallback parser ringan)."""
    try:
        from dotenv import load_dotenv  # type: ignore

        return bool(load_dotenv(dotenv_path=env_path, override=False))
    except ImportError:
        if not env_path.exists():
            return False
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            os.environ.setdefault(key, value)
        return True


def _parse_int(name: str, default: int) -> int:
    raw = os.getenv(name)
    if raw is None or not raw.strip():
        return default
    try:
        return int(raw.strip())
    except ValueError:
        return default


def _parse_origins(raw: str) -> Tuple[str, ...]:
    items = [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
    return tuple(items) if items else ("*",)


@dataclass(frozen=True)
class Settings:
    app_env: str
    app_name: str
    api_version: str
    host: str
    port: int
    cors_allowed_origins: Tuple[str, ...]
    password_salt: str
    default_demo_email: str
    default_demo_password: str
    default_demo_first_name: str
    default_demo_last_name: str
    default_demo_role: str
    log_level: str
    dotenv_loaded: bool

    def resolve_cors_origin(self, request_origin: str) -> str:
        """Menentukan header Access-Control-Allow-Origin berdasarkan konfigurasi."""
        if "*" in self.cors_allowed_origins:
            return "*"
        normalized = request_origin.strip().rstrip("/")
        if normalized and normalized in self.cors_allowed_origins:
            return normalized
        return self.cors_allowed_origins[0]


def load_settings() -> Settings:
    dotenv_loaded = _load_env_file(ENV_FILE)
    return Settings(
        app_env=os.getenv("APP_ENV", "development").strip() or "development",
        app_name=os.getenv("APP_NAME", "Ternakin Back-End HTTP/JSON API").strip(),
        api_version=os.getenv("API_VERSION", "1.0.0").strip(),
        host=os.getenv("HOST", "0.0.0.0").strip() or "0.0.0.0",
        port=_parse_int("PORT", 8000),
        cors_allowed_origins=_parse_origins(
            os.getenv(
                "CORS_ALLOWED_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,https://ternakin-cloud-app.vercel.app",
            )
        ),
        password_salt=os.getenv(
            "PASSWORD_SALT", "ternakin-dev-salt-change-in-production"
        ),
        default_demo_email=os.getenv(
            "DEFAULT_DEMO_EMAIL", "hello@gmail.com"
        ).strip().lower(),
        default_demo_password=os.getenv("DEFAULT_DEMO_PASSWORD", "password123"),
        default_demo_first_name=os.getenv("DEFAULT_DEMO_FIRST_NAME", "Borjuis").strip(),
        default_demo_last_name=os.getenv("DEFAULT_DEMO_LAST_NAME", "Botatuli").strip(),
        default_demo_role=os.getenv(
            "DEFAULT_DEMO_ROLE", "Inventory Manager"
        ).strip(),
        log_level=os.getenv("LOG_LEVEL", "INFO").strip().upper() or "INFO",
        dotenv_loaded=dotenv_loaded,
    )


settings = load_settings()
