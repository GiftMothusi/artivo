from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.auth.utils import get_current_user
from app.database import get_supabase
from app.config import get_settings
from PIL import Image
import io, uuid

router = APIRouter(prefix="/uploads", tags=["Uploads"])

ALLOWED = {"image/jpeg", "image/png", "image/webp"}
MAX_BYTES = 5 * 1024 * 1024
MAX_DIM = 2000


def compress_image(data: bytes, content_type: str) -> bytes:
    img = Image.open(io.BytesIO(data))
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    if img.width > MAX_DIM or img.height > MAX_DIM:
        img.thumbnail((MAX_DIM, MAX_DIM), Image.LANCZOS)
    buf = io.BytesIO()
    fmt = "PNG" if content_type == "image/png" else "JPEG"
    img.save(buf, format=fmt, quality=82, optimize=True)
    return buf.getvalue()


@router.post("/photo")
async def upload_photo(file: UploadFile = File(...), current_user=Depends(get_current_user)):
    s = get_settings()
    db = get_supabase()

    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Only JPEG, PNG and WebP are allowed")
    raw = await file.read()
    if len(raw) > MAX_BYTES:
        raise HTTPException(400, "File must be under 5MB")

    compressed = compress_image(raw, file.content_type)
    ext = "png" if file.content_type == "image/png" else "jpg"
    path = f"{current_user['id']}/{uuid.uuid4()}.{ext}"

    try:
        db.storage.from_(s.storage_bucket).upload(
            path=path, file=compressed,
            file_options={"content-type": file.content_type},
        )
    except Exception as e:
        raise HTTPException(500, f"Upload failed: {e}")

    url = db.storage.from_(s.storage_bucket).get_public_url(path)
    return {"url": url, "path": path}


@router.delete("/photo")
def delete_photo(path: str, current_user=Depends(get_current_user)):
    if not path.startswith(f"{current_user['id']}/"):
        raise HTTPException(403, "Cannot delete another user's file")
    s = get_settings()
    db = get_supabase()
    try:
        db.storage.from_(s.storage_bucket).remove([path])
    except Exception as e:
        raise HTTPException(500, f"Delete failed: {e}")
    return {"message": "Deleted"}
