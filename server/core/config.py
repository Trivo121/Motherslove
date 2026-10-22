from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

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


settings = Settings()
