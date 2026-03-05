from fastapi import APIRouter, HTTPException, Depends
from app.auth.models import (
    RegisterRequest, LoginRequest, TokenResponse, UserOut, PasswordChangeRequest
)
from app.auth.utils import hash_password, verify_password, create_access_token, get_current_user
from app.database import get_supabase
import uuid

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=TokenResponse)
def register(body: RegisterRequest):
    if len(body.password) < 8:
        raise HTTPException(400, "Password must be at least 8 characters")

    db = get_supabase()
    if db.table("users").select("id").eq("email", body.email).execute().data:
        raise HTTPException(400, "An account with this email already exists")

    user_id = str(uuid.uuid4())
    db.table("users").insert({
        "id": user_id,
        "email": body.email,
        "password_hash": hash_password(body.password),
        "artist_name": body.artist_name,
        "plan": "free",
    }).execute()

    # Auto-create blank EPK for this artist
    db.table("epks").insert({
        "user_id": user_id,
        "name": body.artist_name,
        "tagline": "",
        "location": "",
        "genres": [],
        "bio": "",
        "email": body.email,
        "phone": "",
        "whatsapp": "",
        "website": "",
        "social": {},
        "stats": [],
        "tracks": [],
        "press": [],
        "shows": [],
        "photos": [],
        "is_published": False,
        "slug": None,
    }).execute()

    token = create_access_token({"sub": user_id})
    return TokenResponse(access_token=token, user_id=user_id, artist_name=body.artist_name, plan="free")


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest):
    db = get_supabase()
    result = db.table("users").select("*").eq("email", body.email).single().execute()
    if not result.data or not verify_password(body.password, result.data["password_hash"]):
        raise HTTPException(401, "Invalid email or password")

    u = result.data
    token = create_access_token({"sub": u["id"]})
    return TokenResponse(access_token=token, user_id=u["id"], artist_name=u["artist_name"], plan=u["plan"])


@router.get("/me", response_model=UserOut)
def me(current_user=Depends(get_current_user)):
    return UserOut(**{k: current_user[k] for k in ["id", "email", "artist_name", "plan", "created_at"]})


@router.post("/change-password")
def change_password(body: PasswordChangeRequest, current_user=Depends(get_current_user)):
    if not verify_password(body.current_password, current_user["password_hash"]):
        raise HTTPException(400, "Current password is incorrect")
    if len(body.new_password) < 8:
        raise HTTPException(400, "New password must be at least 8 characters")
    get_supabase().table("users").update(
        {"password_hash": hash_password(body.new_password)}
    ).eq("id", current_user["id"]).execute()
    return {"message": "Password updated successfully"}
