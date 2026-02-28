from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.orm import Session
from pydantic import BaseModel
import stripe
import os

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/stripe", tags=["stripe"])

stripe.api_key = os.getenv("STRIPE_SECRET_KEY", "sk_test_placeholder")
webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET", "whsec_placeholder")
premium_price_id = os.getenv("STRIPE_PRICE_ID_PREMIUM_MONTHLY", "price_placeholder")

class CheckoutSessionResponse(BaseModel):
    url: str

@router.post("/create-checkout-session", response_model=CheckoutSessionResponse)
def create_checkout_session(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    try:
        if stripe.api_key == "sk_test_placeholder":
            # Mock mode for local development without real Stripe keys
            current_user.tier = models.UserTier.PREMIUM.value
            current_user.subscription_status = "active"
            db.commit()
            return CheckoutSessionResponse(url="http://localhost:3000/settings?mock_success=true")

        # If user already has a stripe customer ID, use it, else let stripe create one and we'll link it later via webhook / client_reference_id
        customer_id = current_user.stripe_customer_id

        session_params = {
            "payment_method_types": ["card"],
            "line_items": [
                {
                    "price": premium_price_id,
                    "quantity": 1,
                }
            ],
            "mode": "subscription",
            # We use client_reference_id to identify the user in the webhook
            "client_reference_id": str(current_user.id),
            "success_url": "http://localhost:3000/settings?success=true&session_id={CHECKOUT_SESSION_ID}",
            "cancel_url": "http://localhost:3000/settings?canceled=true",
        }
        
        if customer_id:
            session_params["customer"] = customer_id
        else:
            session_params["customer_email"] = current_user.email

        checkout_session = stripe.checkout.Session.create(**session_params)
        
        return CheckoutSessionResponse(url=checkout_session.url)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/webhook")
async def stripe_webhook(request: Request, stripe_signature: str = Header(None), db: Session = Depends(get_db)):
    payload = await request.body()
    
    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, webhook_secret
        )
    except ValueError as e:
        # Invalid payload
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle the event
    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        
        # Save the customer ID and subscription ID to your database
        client_reference_id = session.get('client_reference_id')
        customer_id = session.get('customer')
        subscription_id = session.get('subscription')
        
        if client_reference_id:
            user = db.query(models.User).filter(models.User.id == int(client_reference_id)).first()
            if user:
                user.stripe_customer_id = customer_id
                user.stripe_subscription_id = subscription_id
                user.tier = models.UserTier.PREMIUM.value
                user.subscription_status = "active"
                db.commit()

    elif event['type'] == 'customer.subscription.deleted':
        subscription = event['data']['object']
        customer_id = subscription.get('customer')
        
        user = db.query(models.User).filter(models.User.stripe_customer_id == customer_id).first()
        if user:
            user.tier = models.UserTier.FREE.value
            user.subscription_status = "canceled"
            user.stripe_subscription_id = None
            db.commit()
            
    elif event['type'] == 'customer.subscription.updated':
        subscription = event['data']['object']
        customer_id = subscription.get('customer')
        status = subscription.get('status')
        
        user = db.query(models.User).filter(models.User.stripe_customer_id == customer_id).first()
        if user:
            user.subscription_status = status
            if status != "active" and status != "trialing":
                user.tier = models.UserTier.FREE.value
            else:
                user.tier = models.UserTier.PREMIUM.value
            db.commit()

    return {"status": "success"}
