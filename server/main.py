from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.router import api_router
from core.config import settings
from core.database import Base, engine

# Ensure tables are created (useful if running locally against a fresh DB,
# though Supabase tables are already created by the SQL script)
# Base.metadata.create_all(bind=engine)

# The interactive docs publish a complete map of every endpoint, so they are
# served only outside production. Set ENVIRONMENT=development locally to use them.
_docs_enabled = not settings.is_production

app = FastAPI(
    title="Mother's Love API",
    docs_url="/docs" if _docs_enabled else None,
    redoc_url="/redoc" if _docs_enabled else None,
    openapi_url="/openapi.json" if _docs_enabled else None,
)

# Configure CORS for the frontend
origins = [
    "http://localhost:5173", # Vite default
    "http://127.0.0.1:5173",
    "https://www.motherslove.site", # Production URL
    "https://motherslove.site" # Apex domain, in case it is reached directly
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to the FastAPI server for Mother's Love!"}
