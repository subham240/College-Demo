# Vitam College - AI-Enabled CRM with Automated Calling (Prototype)

This repository contains a functional FastAPI-based prototype of an AI-enabled CRM with automated outbound calling via Twilio, sentiment analysis, and basic CRM entities. It is designed for educational institutions like Vitam College, but is adaptable to other sectors.

## Features
- Centralized entities: Users, Contacts, Scripts, Campaigns, Interactions
- JWT auth with roles: admin, agent, manager
- Outbound calling via Twilio with dynamic script playback (Polly voices)
- DTMF feedback collection, stored as interaction transcript/summary
- Sentiment analysis using VADER (extensible to Whisper + GPT summaries)
- Multi-channel placeholders (expandable): SMS/WhatsApp/Email
- REST API with CORS for a React/Vite front-end

## Quickstart

### 1) Setup
```bash
python3 -m venv .venv
source .venv/bin/activate
pip3 install -r requirements.txt
cp .env.example .env
```

Edit `.env` with your values. For local phone testing, expose your server with a tunnel and set `PUBLIC_BASE_URL`:
- Localtunnel: `npx localtunnel --port 8000`
- Or Ngrok/Cloudflared

### 2) Run API
```bash
uvicorn server.main:app --host 0.0.0.0 --port 8000 --reload
```

API docs: `http://localhost:8000/docs`

### 3) Bootstrap admin and sample data
Use the following API calls (via Swagger UI or HTTP client):
- Register admin:
```json
POST /api/auth/register
{
  "email": "admin@vitam.edu",
  "full_name": "Vitam Admin",
  "password": "Admin123!",
  "role": "admin"
}
```
- Login to get token:
```json
POST /api/auth/login (form-data)
username=admin@vitam.edu
password=Admin123!
```
- Create contact:
```json
POST /api/crm/contacts (Bearer <token>)
{
  "name": "Student One",
  "phone": "+15551230001",
  "email": "student1@vitam.edu"
}
```
- Create script:
```json
POST /api/crm/scripts (Bearer <token>)
{
  "name": "Admission Reminder",
  "content": "Hello from Vitam College admissions. Your counseling is scheduled tomorrow at 10 AM. Press 1 to confirm, 2 to reschedule.",
  "language": "en-US",
  "voice": "Polly.Joanna",
  "style": "friendly"
}
```
- Initiate call:
```json
POST /api/telephony/call (Bearer <token>)
{
  "contact_id": 1,
  "script_id": 1
}
```

### 4) Twilio Setup
- Buy/verify a phone number in Twilio and enable voice
- Set `.env` values: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `PUBLIC_BASE_URL`
- When a call is placed, Twilio will fetch TwiML from `GET {PUBLIC_BASE_URL}/api/telephony/voice-twiml?interaction_id=...`
- The call records a short response and triggers `POST {PUBLIC_BASE_URL}/api/telephony/recording-status?interaction_id=...` and `POST {PUBLIC_BASE_URL}/api/telephony/recording-complete?interaction_id=...`
  
### 5) Front-end (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Dev server: `http://localhost:5173` (proxied to backend at `http://localhost:8000`)

Note: Protected actions (creating contacts, initiating calls) require a Bearer token from `/api/auth/login`. For a quick demo, create an admin via `/api/auth/register`, then attach the token manually in your API client. UI auth flow can be added next.

## Notes and Next Steps
- Replace DTMF-only feedback with ASR using Whisper or Twilio Media Streams
- Generate full conversation summaries and sentiment from transcripts (OpenAI or open-source LLM)
- Add SMS/WhatsApp/Email endpoints and monitoring dashboards
- Add Alembic migrations and a React/Vite front-end (see TODOs)

## Security & Compliance
- Ensure consent before automated calls; honor opt-outs
- Secure `.env` and secrets
- Consider GDPR/DPDP compliance for data handling and retention
