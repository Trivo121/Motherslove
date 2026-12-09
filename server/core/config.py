import re
from urllib.parse import urlsplit

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Supabase project refs are short lowercase alphanumeric IDs.
_PROJECT_REF = re.compile(r"^[a-z0-9]{10,40}$")

# Example values that appear in this repo and in .env.example. If one of them
# ever reaches a running server, the real secret was not configured — and in
# the case of the JWT secret, anyone reading the public repo could mint tokens.
_PLACEHOLDER_VALUES = {
    "your-supabase-jwt-secret-here",
    "postgresql+pg8000://user:password@localhost:5432/dbname",
}


class Settings(BaseSettings):
    # "production" hides the API docs and is the default on purpose: a missing
    # or misspelled variable should fail closed, not expose the schema.
    ENVIRONMENT: str = "production"

    # Deliberately no defaults. Both are secrets, so a missing value must stop
    # the app from booting instead of falling back to something guessable.
    #
    # SUPABASE_JWT_SECRET: verifies tokens issued by Supabase Auth.
    # DATABASE_URL: e.g. postgresql+pg8000://postgres.xxxx:password@aws-0-eu-central-1.pooler.supabase.com:6543/postgres
    SUPABASE_JWT_SECRET: str
    DATABASE_URL: str

    # The project's API URL, e.g. https://abcdefghijklmnopqrst.supabase.co.
    # Used to fetch the public key Supabase signs sign-in tokens with (see
    # core/security.py). Optional: when unset, it is worked out from
    # DATABASE_URL, which already names the project.
    SUPABASE_URL: str = ""

    # Razorpay Credentials
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""

    # Email / SMTP Credentials
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "Motherlovem4@gmail.com"
    SMTP_PASSWORD: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("SUPABASE_JWT_SECRET", "DATABASE_URL")
    @classmethod
    def _reject_missing_or_placeholder(cls, value: str, info) -> str:
        if not value or not value.strip():
            raise ValueError(f"{info.field_name} must be set to a real value")
        if value.strip() in _PLACEHOLDER_VALUES:
            raise ValueError(
                f"{info.field_name} is still the example placeholder from .env.example. "
                "Set the real value in the environment."
            )
        return value

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.strip().lower() == "production"

    @property
    def supabase_url(self) -> str:
        """
        SUPABASE_URL if set, otherwise derived from DATABASE_URL, which names
        the project in one of two ways:
          pooler: postgresql://postgres.<ref>:pw@aws-0-<region>.pooler.supabase.com/...
          direct: postgresql://postgres:pw@db.<ref>.supabase.co/...
        Returns "" when neither works.
        """
        if self.SUPABASE_URL.strip():
            return self.SUPABASE_URL.strip().rstrip("/")
        try:
            parts = urlsplit(self.DATABASE_URL.strip().strip('"'))
            user, host = parts.username or "", parts.hostname or ""
        except ValueError:
            return ""
        ref = ""
        if user.startswith("postgres."):
            ref = user.split(".", 1)[1]
        elif host.startswith("db.") and host.endswith(".supabase.co"):
            ref = host[len("db."):-len(".supabase.co")]
        return f"https://{ref}.supabase.co" if _PROJECT_REF.match(ref) else ""


settings = Settings()
