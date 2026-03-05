from fastapi import APIRouter, HTTPException, Depends, Request
from app.auth.utils import get_current_user
from app.database import get_supabase
from app.config import get_settings
from pydantic import BaseModel
import hashlib, urllib.parse

router = APIRouter(prefix="/payments", tags=["Payments"])

PLANS = {
    "pro": {
        "name": "Pro",
        "amount": "149.00",
        "item_name": "Mzansi EPK Pro — Monthly",
        "features": [
            "Published public EPK with unique URL",
            "All streaming platform stats",
            "WhatsApp booking widget",
            "Photo gallery (up to 20 images)",
            "SA industry directory listing",
            "Custom slug URL",
        ],
    },
    "studio": {
        "name": "Studio",
        "amount": "349.00",
        "item_name": "Mzansi EPK Studio — Monthly",
        "features": [
            "Everything in Pro",
            "PDF EPK export",
            "Unlimited photos",
            "Priority support",
            "Custom domain support",
            "Analytics dashboard",
        ],
    },
}


class CheckoutRequest(BaseModel):
    plan: str


def make_signature(data: dict, passphrase: str = "") -> str:
    params = {k: v for k, v in data.items() if v != ""}
    param_str = "&".join(
        f"{k}={urllib.parse.quote_plus(str(v))}" for k, v in sorted(params.items())
    )
    if passphrase:
        param_str += f"&passphrase={urllib.parse.quote_plus(passphrase)}"
    return hashlib.md5(param_str.encode()).hexdigest()


@router.get("/plans")
def get_plans():
    return {
        "free": {
            "name": "Free",
            "amount": "R0/mo",
            "features": [
                "1 EPK (private, not published)",
                "Full EPK editor",
                "WhatsApp booking link",
                "Basic streaming stats display",
            ],
        },
        "pro": {"name": "Pro", "amount": "R149/mo", "features": PLANS["pro"]["features"]},
        "studio": {"name": "Studio", "amount": "R349/mo", "features": PLANS["studio"]["features"]},
    }


@router.post("/checkout")
def create_checkout(body: CheckoutRequest, current_user=Depends(get_current_user)):
    s = get_settings()
    if body.plan not in PLANS:
        raise HTTPException(400, "Invalid plan")

    plan = PLANS[body.plan]
    first_name = current_user["artist_name"].split()[0]

    data = {
        "merchant_id": s.payfast_merchant_id,
        "merchant_key": s.payfast_merchant_key,
        "return_url": f"{s.frontend_url}/dashboard?upgraded=1",
        "cancel_url": f"{s.frontend_url}/dashboard/subscription",
        "notify_url": f"{s.backend_url}/api/v1/payments/webhook",
        "name_first": first_name,
        "email_address": current_user["email"],
        "m_payment_id": f"{current_user['id']}_{body.plan}",
        "amount": plan["amount"],
        "item_name": plan["item_name"],
        "custom_str1": current_user["id"],
        "custom_str2": body.plan,
        "subscription_type": "1",
        "recurring_amount": plan["amount"],
        "frequency": "3",
        "cycles": "0",
    }
    sig_data = {k: v for k, v in data.items() if k != "merchant_key"}
    data["signature"] = make_signature(sig_data, s.payfast_passphrase)

    return {
        "payfast_url": f"{s.payfast_url}/eng/process",
        "payment_data": data,
    }


@router.post("/webhook")
async def payfast_webhook(request: Request):
    s = get_settings()
    db = get_supabase()
    form = dict(await request.form())

    received_sig = form.pop("signature", "")
    expected_sig = make_signature(form, s.payfast_passphrase)
    if received_sig != expected_sig:
        raise HTTPException(400, "Invalid signature")

    status = form.get("payment_status")
    user_id = form.get("custom_str1")
    plan = form.get("custom_str2")

    if status == "COMPLETE" and user_id and plan:
        db.table("users").update({"plan": plan}).eq("id", user_id).execute()
        db.table("transactions").insert({
            "user_id": user_id,
            "plan": plan,
            "amount": form.get("amount_gross", "0"),
            "pf_payment_id": form.get("pf_payment_id", ""),
            "status": "complete",
        }).execute()

    return {"status": "ok"}


@router.post("/cancel")
def cancel_subscription(current_user=Depends(get_current_user)):
    db = get_supabase()
    db.table("users").update({"plan": "free"}).eq("id", current_user["id"]).execute()
    db.table("epks").update({"is_published": False}).eq("user_id", current_user["id"]).execute()
    return {"message": "Subscription cancelled. EPK unpublished. You are now on the Free plan."}
