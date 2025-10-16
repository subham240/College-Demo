from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from server.deps import get_db, require_role
from server.models import User, UserRole, Contact, Script
from server.security import get_password_hash

router = APIRouter(prefix="/seed", tags=["seed"])


@router.post("/init", dependencies=[Depends(require_role([UserRole.admin]))])
def init_seed(db: Session = Depends(get_db)):
    # Admin user exists?
    admin = db.query(User).filter(User.email == "admin@vitam.edu").first()
    if not admin:
        admin = User(
            email="admin@vitam.edu",
            full_name="Vitam Admin",
            hashed_password=get_password_hash("Admin123!"),
            role=UserRole.admin,
        )
        db.add(admin)

    # Sample contacts
    if db.query(Contact).count() == 0:
        db.add_all(
            [
                Contact(name="Student One", phone="+15551230001", email="student1@vitam.edu"),
                Contact(name="Student Two", phone="+15551230002", email="student2@vitam.edu"),
            ]
        )

    # Sample script
    if db.query(Script).count() == 0:
        db.add(
            Script(
                name="Admission Reminder",
                content=(
                    "Hello from Vitam College admissions. Your counseling is scheduled tomorrow at 10 AM. "
                    "Please leave a short confirmation after the beep or press any key to end."
                ),
                language="en-US",
                voice="Polly.Joanna",
                style="friendly",
            )
        )

    db.commit()
    return {"status": "seeded"}
