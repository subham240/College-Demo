import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from server.core.config import get_settings
from server.database import Base, engine
from server.routers import auth as auth_router
from server.routers import crm as crm_router
from server.routers import telephony as telephony_router
from server.routers import messaging as messaging_router
from server.routers import analytics as analytics_router
from server.routers import seed as seed_router

settings = get_settings()

app = FastAPI(title=settings.APP_NAME)

# CORS
origins = settings.BACKEND_CORS_ORIGINS
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if isinstance(origins, list) else [str(o) for o in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables on startup (simple for prototype)
Base.metadata.create_all(bind=engine)


@app.get("/")
async def root():
    return {"status": "ok", "app": settings.APP_NAME}


# Routers
app.include_router(auth_router.router, prefix=settings.API_V1_STR)
app.include_router(crm_router.router, prefix=settings.API_V1_STR)
app.include_router(telephony_router.router, prefix=settings.API_V1_STR)
app.include_router(messaging_router.router, prefix=settings.API_V1_STR)
app.include_router(analytics_router.router, prefix=settings.API_V1_STR)
app.include_router(seed_router.router, prefix=settings.API_V1_STR)


if __name__ == "__main__":
    uvicorn.run("server.main:app", host="0.0.0.0", port=8000, reload=True)
