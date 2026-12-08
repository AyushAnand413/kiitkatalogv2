from fastapi import FastAPI, HTTPException

from app.models import RetrieveRequest, RetrieveResponse
from app.pipeline import retrieve_chunks
from app.services.database import subject_exists

app = FastAPI(title="KiitKatalog Retrieval Server")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/v1/retrieve", response_model=RetrieveResponse)
def retrieve(request: RetrieveRequest) -> RetrieveResponse:
    if not subject_exists(request.subject_code):
        raise HTTPException(status_code=404, detail="Unknown subject_code")

    chunks = retrieve_chunks(
        query=request.query,
        subject_code=request.subject_code,
        top_k=request.top_k,
    )

    return RetrieveResponse(
        query=request.query,
        subject_code=request.subject_code,
        chunks=chunks,
    )
