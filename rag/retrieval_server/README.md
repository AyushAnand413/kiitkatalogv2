# KIIT Katalog retrieval server

This folder contains a standalone Python FastAPI service that finds note passages relevant to a student's question. It returns passages and their sources; it does **not** generate an answer.

## How retrieval works

1. The caller sends a question and a subject code to `POST /api/v1/retrieve`.
2. The server checks that the subject exists, then turns the question into a 768-dimensional vector with `nomic-ai/nomic-embed-text-v1.5` using the `search_query:` prefix.
3. MongoDB Atlas Vector Search looks in `chunks` using the `vector_index` index. Every search filters by `subject_code`, so chunks from another subject cannot enter the candidate set.
4. FlashRank reranks the candidate passages and returns the best four by default. You can request `top_k` from 1 to 10.

Each returned chunk contains its text, vector-search score, rerank score, and source information such as the note ID, filename, and page number. Embeddings, raw database documents, and storage keys are not returned.

## API

`GET /health` returns `{"status":"ok"}` when the process is running. It does not check the database or models.

`POST /api/v1/retrieve` accepts JSON:

```json
{
  "query": "What is a class?",
  "subject_code": "OOPJ",
  "top_k": 4
}
```

`query` and `subject_code` are required. Both are trimmed; the subject code is also uppercased. Missing or whitespace-only values return HTTP 422; a code absent from the database's `subjects` collection returns HTTP 404. A valid subject with no matching chunks returns `"chunks": []`.

The response has `query`, `subject_code`, and `chunks`. Each chunk has `text`, `score`, `rerank_score`, and `metadata`. The metadata is limited to `subject_code`, `subject_name`, `subject_id`, `note_id`, `source_file`, `page_number`, and `chunk_index` when those fields are present.

## Run locally

From the website repository root, in PowerShell:

```powershell
cd rag/retrieval_server
python -m venv .venv
./.venv/Scripts/python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` so `MONGODB_URI` points to your Atlas **test database**. If you set `MONGODB_DB_NAME`, it overrides the database in the URI. The default collection is `chunks`; the default vector index is `vector_index`. Model weights download on first use. On Linux or macOS, use `.venv/bin/python` and `cp` in place of the Windows commands.

Start the server from `rag/retrieval_server/`:

```powershell
./.venv/Scripts/python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

In a second PowerShell window, check the process and send a question:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
$body = @{ query = 'What is a class?'; subject_code = 'OOPJ'; top_k = 4 } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/v1/retrieve -ContentType 'application/json' -Body $body | ConvertTo-Json -Depth 8
```

Use a subject code and question that match notes in your test database. For a real result, that database needs a matching `subjects.admin_name`, ingested chunks, and a queryable Atlas vector index. A local MongoDB instance without Atlas Vector Search cannot run the retrieval query.

## Checks

Run these from `rag/retrieval_server/`:

```powershell
./.venv/Scripts/python.exe -m pytest -q scripts/test_contract.py
./.venv/Scripts/python.exe scripts/smoke_test.py
./.venv/Scripts/python.exe scripts/dummy_pipeline_test.py
./.venv/Scripts/python.exe scripts/local_ml_pipeline_test.py
```

The contract, smoke, and dummy checks need no database. The local ML check uses the real embedding and reranking models with fake search results. To query a configured test database without starting the API, run:

```powershell
./.venv/Scripts/python.exe scripts/test_retrieval.py "What is a class?" --subject-code OOPJ
```
