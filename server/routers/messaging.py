from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, constr
from sqlalchemy.orm import Session
from twilio.rest import Client

from server.core.config import get_settings
from server.deps import get_db, require_role
from server.models import Contact, Interaction, InteractionType, UserRole
from server.utils.sentiment import analyze_sentiment

router = APIRouter(prefix="/messaging", tags=["messaging"])


class SMSRequest(BaseModel):
    contact_id: int
    body: constr(min_length=1, max_length=1000)  # type: ignore[type-arg]


class WhatsAppRequest(BaseModel):
    contact_id: int
    body: constr(min_length=1, max_length=1000)  # type: ignore[type-arg]


class EmailRequest(BaseModel):
    contact_id: int
    subject: constr(min_length=1, max_length=200)  # type: ignore[type-arg]
    body: constr(min_length=1, max_length=5000)  # type: ignore[type-arg]


@router.post("/sms", dependencies=[Depends(require_role([UserRole.admin, UserRole.agent, UserRole.manager]))])
def send_sms(payload: SMSRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    if not (settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN and settings.TWILIO_FROM_NUMBER):
        raise HTTPException(status_code=400, detail="SMS not configured")

    contact = db.get(Contact, payload.contact_id)
    if not contact or not contact.phone:
        raise HTTPException(status_code=404, detail="Contact not found or no phone")

    client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
    message = client.messages.create(
        to=contact.phone,
        from_=settings.TWILIO_FROM_NUMBER,
        body=payload.body,
    )

    label, score = analyze_sentiment(payload.body)

    interaction = Interaction(
        type=InteractionType.sms,
        direction="outbound",
        contact_id=contact.id,
        content=payload.body,
        provider_sid=message.sid,
        sentiment_label=label,
        sentiment_score=score,
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    return {"interaction_id": interaction.id, "sid": message.sid}


@router.post("/whatsapp", dependencies=[Depends(require_role([UserRole.admin, UserRole.agent, UserRole.manager]))])
def send_whatsapp(payload: WhatsAppRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    if not (settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN and settings.TWILIO_FROM_NUMBER):
        raise HTTPException(status_code=400, detail="WhatsApp not configured")

    contact = db.get(Contact, payload.contact_id)
    if not contact or not contact.phone:
        raise HTTPException(status_code=404, detail="Contact not found or no phone")

    client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
    to_whatsapp = f"whatsapp:{contact.phone}"
    from_whatsapp = f"whatsapp:{settings.TWILIO_FROM_NUMBER}"
    message = client.messages.create(
        to=to_whatsapp,
        from_=from_whatsapp,
        body=payload.body,
    )

    label, score = analyze_sentiment(payload.body)

    interaction = Interaction(
        type=InteractionType.whatsapp,
        direction="outbound",
        contact_id=contact.id,
        content=payload.body,
        provider_sid=message.sid,
        sentiment_label=label,
        sentiment_score=score,
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    return {"interaction_id": interaction.id, "sid": message.sid}


# Simple email via SMTP could be implemented here; for brevity, this is a stub.
@router.post("/email", dependencies=[Depends(require_role([UserRole.admin, UserRole.agent, UserRole.manager]))])
def send_email(payload: EmailRequest, db: Session = Depends(get_db)):
    contact = db.get(Contact, payload.contact_id)
    if not contact or not contact.email:
        raise HTTPException(status_code=404, detail="Contact not found or no email")

    # In production, integrate with SMTP or provider like SendGrid
    label, score = analyze_sentiment(payload.body)

    interaction = Interaction(
        type=InteractionType.email,
        direction="outbound",
        contact_id=contact.id,
        content=f"Subject: {payload.subject}\n\n{payload.body}",
        provider_sid=None,
        sentiment_label=label,
        sentiment_score=score,
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    return {"interaction_id": interaction.id}
