from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from server.deps import get_db, require_role
from server.models import Contact, Script, Campaign, Interaction, InteractionType, UserRole
from server.schemas import ContactCreate, ContactRead, ScriptCreate, ScriptRead, CampaignCreate, CampaignRead

router = APIRouter(prefix="/crm", tags=["crm"])


# Contacts
@router.post("/contacts", response_model=ContactRead, dependencies=[Depends(require_role([UserRole.admin, UserRole.agent, UserRole.manager]))])
def create_contact(payload: ContactCreate, db: Session = Depends(get_db)):
    contact = Contact(**payload.model_dump())
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact


@router.get("/contacts", response_model=list[ContactRead])
def list_contacts(db: Session = Depends(get_db)):
    return db.query(Contact).order_by(Contact.created_at.desc()).all()


# Scripts
@router.post("/scripts", response_model=ScriptRead, dependencies=[Depends(require_role([UserRole.admin, UserRole.manager]))])
def create_script(payload: ScriptCreate, db: Session = Depends(get_db)):
    script = Script(**payload.model_dump())
    db.add(script)
    db.commit()
    db.refresh(script)
    return script


@router.get("/scripts", response_model=list[ScriptRead])
def list_scripts(db: Session = Depends(get_db)):
    return db.query(Script).all()


# Campaigns
@router.post("/campaigns", response_model=CampaignRead, dependencies=[Depends(require_role([UserRole.admin, UserRole.manager]))])
def create_campaign(payload: CampaignCreate, db: Session = Depends(get_db)):
    script = db.get(Script, payload.script_id)
    if not script:
        raise HTTPException(status_code=404, detail="Script not found")
    campaign = Campaign(**payload.model_dump())
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.get("/campaigns", response_model=list[CampaignRead])
def list_campaigns(db: Session = Depends(get_db)):
    return db.query(Campaign).all()
