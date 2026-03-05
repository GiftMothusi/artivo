from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    supabase_url: str
    supabase_key: str
    supabase_service_key: str

    jwt_secret: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    payfast_merchant_id: str
    payfast_merchant_key: str
    payfast_passphrase: str = ""
    payfast_url: str = "https://sandbox.payfast.co.za"

    frontend_url: str = "http://localhost:5173"
    backend_url: str = "http://localhost:8000"
    storage_bucket: str = "epk-assets"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
