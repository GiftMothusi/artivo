from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.auth.router import router as auth_router
from app.epk.router import router as epk_router
from app.uploads.router import router as uploads_router
from app.payments.router import router as payments_router

s = get_settings()

app = FastAPI(
    title="Mzansi EPK API",
    description="Electronic Press Kit platform for South African musicians",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[s.frontend_url, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PREFIX = "/api/v1"
app.include_router(auth_router,     prefix=PREFIX)
app.include_router(epk_router,      prefix=PREFIX)
app.include_router(uploads_router,  prefix=PREFIX)
app.include_router(payments_router, prefix=PREFIX)


@app.get("/")
def root():
    return {"service": "Mzansi EPK API", "status": "running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
