from fastapi import APIRouter, HTTPException, Depends
from app.epk.models import EPKUpdate
from app.auth.utils import get_current_user
from app.database import get_supabase
import uuid, re

router = APIRouter(prefix="/epk", tags=["EPK"])


def slugify(name: str) -> str:
    slug = re.sub(r"[^\w\s-]", "", name.lower())
    return re.sub(r"[\s_-]+", "-", slug).strip("-")


def serialize_body(body: EPKUpdate) -> dict:
    data = body.model_dump(exclude_none=True)
    list_fields = ("genres", "stats", "tracks", "press", "shows", "photos")
    for f in list_fields:
        if f in data:
            data[f] = [i.model_dump() if hasattr(i, "model_dump") else i for i in data[f]]
    if "social" in data and hasattr(data["social"], "model_dump"):
        data["social"] = data["social"].model_dump()
    return data


@router.get("/me")
def get_my_epk(current_user=Depends(get_current_user)):
    db = get_supabase()
    result = db.table("epks").select("*").eq("user_id", current_user["id"]).single().execute()
    if not result.data:
        raise HTTPException(404, "EPK not found")
    return result.data


@router.put("/me")
def update_epk(body: EPKUpdate, current_user=Depends(get_current_user)):
    db = get_supabase()
    data = serialize_body(body)
    if not data:
        return {"message": "Nothing to update"}
    result = db.table("epks").update(data).eq("user_id", current_user["id"]).execute()
    return result.data[0] if result.data else {"message": "Updated"}


@router.post("/me/publish")
def publish_epk(current_user=Depends(get_current_user)):
    db = get_supabase()
    user = db.table("users").select("plan").eq("id", current_user["id"]).single().execute()
    if user.data["plan"] == "free":
        raise HTTPException(403, "Upgrade to Pro or Studio to publish your EPK publicly")

    epk = db.table("epks").select("name, slug").eq("user_id", current_user["id"]).single().execute()
    if not epk.data:
        raise HTTPException(404, "EPK not found")

    # Reuse existing slug or generate new one
    slug = epk.data.get("slug") or (slugify(epk.data["name"]) + "-" + str(uuid.uuid4())[:8])
    db.table("epks").update({"is_published": True, "slug": slug}).eq("user_id", current_user["id"]).execute()
    return {"slug": slug}


@router.post("/me/unpublish")
def unpublish_epk(current_user=Depends(get_current_user)):
    get_supabase().table("epks").update({"is_published": False}).eq("user_id", current_user["id"]).execute()
    return {"message": "EPK unpublished"}


@router.get("/preview/{epk_id}")
def preview_epk(epk_id: str, current_user=Depends(get_current_user)):
    db = get_supabase()
    result = db.table("epks").select("*").eq("id", epk_id).eq("user_id", current_user["id"]).single().execute()
    if not result.data:
        raise HTTPException(404, "EPK not found")
    return result.data


@router.get("/public/{slug}")
def get_public_epk(slug: str):
    db = get_supabase()
    result = db.table("epks").select("*").eq("slug", slug).eq("is_published", True).single().execute()
    if not result.data:
        raise HTTPException(404, "EPK not found or not published")
    return result.data
