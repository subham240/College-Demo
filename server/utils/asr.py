from typing import Optional

from server.core.config import get_settings

try:
    from openai import OpenAI  # type: ignore
except Exception:  # pragma: no cover
    OpenAI = None  # type: ignore


class TranscriptionError(Exception):
    pass


def transcribe_audio(file_path: str) -> Optional[str]:
    """Transcribe audio using OpenAI Whisper API if available.

    Returns transcript string or None if not configured.
    """
    settings = get_settings()
    if not settings.OPENAI_API_KEY or OpenAI is None:
        return None

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    with open(file_path, "rb") as f:
        # Whisper-1 transcription endpoint
        try:
            transcript = client.audio.transcriptions.create(
                model="whisper-1",
                file=f,
            )
        except Exception as exc:  # noqa: BLE001
            raise TranscriptionError(str(exc)) from exc

    # The SDK returns different shapes across versions; handle common cases
    text = getattr(transcript, "text", None)
    if isinstance(transcript, dict):  # defensive
        text = transcript.get("text")
    return text
