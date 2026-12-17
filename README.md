# AI PDF Chat System

## Architecture
React (next step) -> Express REST API -> MongoDB
Upload -> pdf-parse -> overlapping chunks -> Gemini embeddings -> MongoDB
Question -> embedding -> vector search -> Gemini answer with page citations

backend/src: config.js, server.js, routes/, controllers/, middleware/, models/, services/

## Run
Needs Node 20+, MongoDB and a Gemini API key (Google AI Studio).

    cd backend
    npm install
    cp .env.example .env     # add your key and a JWT secret
    npm run dev

For Atlas Vector Search, set VECTOR_STORE=atlas and create a vector search index
named `chunk_vectors` on the `chunks` collection:

    {"fields":[{"type":"vector","path":"embedding","numDimensions":768,"similarity":"cosine"},
     {"type":"filter","path":"document"},{"type":"filter","path":"user"}]}

## API (base /api; all but register and login need `Authorization: Bearer <token>`)
| Method | Path | Body |
|---|---|---|
| POST | /auth/register | name, email, password |
| POST | /auth/login | email, password |
| GET | /auth/me | |
| POST | /documents | form-data field `pdf` |
| GET | /documents?search= | |
| GET | /documents/:id/file | |
| DELETE | /documents/:id | |
| POST | /documents/:id/summary | type: full, sections, keypoints, takeaways |
| POST | /documents/:id/chat | question, chatId (optional) |
| GET | /chats | |
| GET | /chats/:id | |

## Test
    curl -X POST localhost:5000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Test","email":"t@example.com","password":"password123"}'
    TOKEN=paste_token_here
    curl -X POST localhost:5000/api/documents -H "Authorization: Bearer $TOKEN" -F "pdf=@sample.pdf;type=application/pdf"
    curl localhost:5000/api/documents -H "Authorization: Bearer $TOKEN"     # wait for "ready"
    curl -X POST localhost:5000/api/documents/DOC_ID/chat -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"question":"What is this document about?"}'

Also check: an unrelated question returns "not found"; a non-PDF is rejected;
a second user cannot open the first user's document.

## Frontend
    cd frontend
    npm install
    npm run dev      # open http://localhost:5173 (the backend must be running)

## End-to-end test with samples/sample.pdf
1. Register, then upload the sample and wait for "ready".
2. Ask "When is the final report due?" Expect 30 April, citing p. 2.
3. Ask "Who won the cricket match?" Expect the "could not find" reply.
4. Try each summary button, click a page citation, reopen the chat from History.
5. Delete the document and check that its chats are gone.
Page jumping in the preview depends on the browser's PDF viewer; some mobile browsers do not show inline PDFs.
# AI_PDF_CHAT_SYSTEM
