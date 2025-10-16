from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from server.deps import get_db, require_role
from server.models import Interaction, InteractionType, UserRole

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/summary", dependencies=[Depends(require_role([UserRole.admin, UserRole.manager]))])
def summary(db: Session = Depends(get_db)):
    total = db.query(func.count(Interaction.id)).scalar() or 0

    by_type = (
        db.query(Interaction.type, func.count(Interaction.id))
        .group_by(Interaction.type)
        .all()
    )
    by_type_dict = {t.value if isinstance(t, InteractionType) else str(t): c for t, c in by_type}

    avg_sentiment = db.query(func.avg(Interaction.sentiment_score)).scalar()

    return {
        "total_interactions": total,
        "by_type": by_type_dict,
        "avg_sentiment": float(avg_sentiment) if avg_sentiment is not None else None,
    }
