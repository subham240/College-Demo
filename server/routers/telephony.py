import json
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File
from fastapi.responses import Response, PlainTextResponse, JSONResponse
from sqlalchemy.orm import Session
from twilio.rest import Client
from twilio.twiml.voice_response import VoiceResponse, Say, Gather

from server.core.config import get_settings
from server.deps import get_db, require_role
from server.models import Contact, Script, Interaction, InteractionType, UserRole
from server.schemas import InitiateCallRequest
from server.utils.sentiment import analyze_sentiment
from server.utils.asr import transcribe_audio

router = APIRouter(prefix="/telephony", tags=["telephony"])


@router.post("/call", dependencies=[Depends(require_role([UserRole.admin, UserRole.agent, UserRole.manager]))])
def initiate_call(payload: InitiateCallRequest, db: Session = Depends(get_db)):
    settings = get_settings()
    if not (settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN and settings.TWILIO_FROM_NUMBER and settings.PUBLIC_BASE_URL):
        raise HTTPException(status_code=400, detail="Telephony not configured")

    contact = db.get(Contact, payload.contact_id)
    script = db.get(Script, payload.script_id)
    if not contact or not contact.phone:
        raise HTTPException(status_code=404, detail="Contact not found or no phone")
    if not script:
        raise HTTPException(status_code=404, detail="Script not found")

    # Create Interaction record
    interaction = Interaction(
        type=InteractionType.call,
        direction="outbound",
        contact_id=contact.id,
        content=script.content,
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    # Twilio call
    client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
    twiml_url = f"{settings.PUBLIC_BASE_URL}/api/telephony/voice-twiml?interaction_id={interaction.id}"
    call = client.calls.create(
        to=contact.phone,
        from_=settings.TWILIO_FROM_NUMBER,
        url=twiml_url,
    )

    interaction.provider_sid = call.sid
    db.commit()

    return {"interaction_id": interaction.id, "twilio_sid": call.sid}


@router.get("/voice-twiml", response_class=PlainTextResponse)
async def voice_twiml(interaction_id: int, db: Session = Depends(get_db)):
    interaction = db.get(Interaction, interaction_id)
    if not interaction:
        return Response(status_code=404)

    # Read script content
    script_text = interaction.content or "Hello. This is an automated call. Goodbye."

    resp = VoiceResponse()
    say_kwargs = {"voice": "Polly.Joanna", "language": "en-US"}
    resp.say(script_text, **say_kwargs)
    # Ask user to leave a brief voice response, then end. Twilio will hit /recording-status.
    resp.say("Please leave a short response after the beep. Press any key to finish.")
    resp.record(
        max_length=60,
        action=f"/api/telephony/recording-complete?interaction_id={interaction_id}",
        method="POST",
        finish_on_key="#",
        transcribe=False,
        recording_status_callback=f"/api/telephony/recording-status?interaction_id={interaction_id}",
        recording_status_callback_method="POST",
    )
    resp.say("Thank you. Goodbye.")
    resp.hangup()

    return str(resp)


@router.post("/recording-status")
async def recording_status(interaction_id: int, request: Request, db: Session = Depends(get_db)):
    """Twilio recording status callback with recording URL."""
    interaction = db.get(Interaction, interaction_id)
    if not interaction:
        return Response(status_code=404)

    form = await request.form()
    recording_url: Optional[str] = form.get("RecordingUrl")  # without extension
    recording_sid: Optional[str] = form.get("RecordingSid")

    # Store provider sid and transcript placeholder
    if recording_sid:
        interaction.provider_sid = recording_sid
    if recording_url:
        # Save the URL reference; client-side job can download + transcribe if needed
        interaction.transcript = f"Recording available at: {recording_url}.mp3"
    db.commit()

    return JSONResponse({"status": "received"})


@router.post("/recording-complete", response_class=PlainTextResponse)
async def recording_complete(interaction_id: int, request: Request, db: Session = Depends(get_db)):
    """Final response after recording action; optionally attempt server-side transcription if twilio gives URL."""
    interaction = db.get(Interaction, interaction_id)
    if not interaction:
        return Response(status_code=404)

    form = await request.form()
    recording_url: Optional[str] = form.get("RecordingUrl")

    # Attempt simple sentiment if we already have transcript text
    if interaction.transcript:
        label, score = analyze_sentiment(interaction.transcript)
        interaction.sentiment_label = label
        interaction.sentiment_score = score
        interaction.summary = interaction.summary or "Automated call with recorded response."
        interaction.ended_at = datetime.utcnow()
        db.commit()

    resp = VoiceResponse()
    resp.say("Thanks! We have saved your response. Goodbye.")
    resp.hangup()
    return str(resp)
