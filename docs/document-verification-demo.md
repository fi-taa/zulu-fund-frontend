# Document verification — DBE demo and QA checklist

Use this script to rehearse the document flow with fictional records and
synthetic PDFs only. Do not upload real borrower documents. Run the backend
without `OPENAI_API_KEY`; each upload will show a synthetic DEMO result, not
a real AI check. An officer must still review every document.

## Prepare the demo

1. Start a fresh, in-memory backend with the OpenAI key unset:

   ```sh
   cd ../zulu-fund-backend
   env -u OPENAI_API_KEY ZULU_FUND_DB=:memory: .venv/bin/uvicorn main:app --reload --port 8000
   ```

   **Expected:** The seeded demo API is available at `http://127.0.0.1:8000`.
   Restarting this process resets the in-memory application state.

2. In another terminal, start the frontend:

   ```sh
   cd ../zulu-fund-frontend
   npm run dev
   ```

   **Expected:** The UI is available at `http://localhost:3000`.

3. Generate uploadable synthetic samples:

   ```sh
   python3 scripts/generate_document_demo_samples.py
   ```

   **Expected:** Six clearly labelled fictional PDFs are written to
   `/tmp/zulu-fund-document-demo`. The script uses only Python's standard
   library and never downloads or reads real documents.

4. Sign in at `/login`. Use the same password for both seeded demo accounts:

   | Role | Email | Password |
   | --- | --- | --- |
   | Officer | `officer.demo@zulufund.et` | `demo-pass` |
   | Borrower | `borrower.demo@zulufund.et` | `demo-pass` |

   Use seeded application **ZT-1001 — Abebe Tesfaye**. On a fresh backend,
   its required documents need upload and officer review; its appraisal is
   already Done, so the document decision gate can be demonstrated end to end.

5. For the API assertions below, get role tokens in a shell:

   ```sh
   API=http://127.0.0.1:8000/api
   APP_ID=ZT-1001
   login() {
     curl -fsS "$API/auth/login" \
       -H "Content-Type: application/json" \
       -d "{\"email\":\"$1\",\"password\":\"demo-pass\"}" |
       python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])'
   }
   OFFICER_TOKEN="$(login officer.demo@zulufund.et)"
   BORROWER_TOKEN="$(login borrower.demo@zulufund.et)"
   ```

   **Expected:** Both tokens are returned without exposing them in screenshots
   or demo recordings.

## Checklist

- [ ] **Decision gate starts closed.** As the officer, open ZT-1001 and try
  to approve it before approving its required documents. For an explicit API
  assertion, send:

  ```sh
  curl -i -X POST "$API/applications/$APP_ID/decision" \
    -H "Authorization: Bearer $OFFICER_TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"outcome":"Approved","note":"Demo gate check"}'
  ```

  **Expected:** The decision is rejected with HTTP 422 and the message
  `All required attachments must pass AI validation and officer approval.`

- [ ] **Borrower upload and visibility.** Sign in as the borrower, open
  ZT-1001's Documents tab, and upload
  `demo-id-original.pdf` for the ID document.

  **Expected:** The borrower sees **Under review** and the DEMO notice. The
  response includes `validation_mode: "synthetic_demo"` and a
  `validation_notice`, but does not include `ai_reason`.

- [ ] **Officer visibility.** Sign in as the officer and reopen the same
  document.

  **Expected:** The officer sees **Awaiting officer** and the DEMO notice.
  The officer-only API response includes `ai_reason`; borrower, appraiser,
  and other non-officer responses never include that field.

  ```sh
  curl -fsS "$API/applications/$APP_ID" \
    -H "Authorization: Bearer $BORROWER_TOKEN" |
    python3 -c 'import json,sys; a=json.load(sys.stdin)["application"]; d=next(d for d in a["documents"] if d["id"]=="id"); assert "ai_reason" not in d; assert d["validation_mode"]=="synthetic_demo"; print("Borrower sees DEMO notice, no AI reason")'
  curl -fsS "$API/applications/$APP_ID" \
    -H "Authorization: Bearer $OFFICER_TOKEN" |
    python3 -c 'import json,sys; a=json.load(sys.stdin)["application"]; d=next(d for d in a["documents"] if d["id"]=="id"); assert "ai_reason" in d; print("Officer can see internal reason")'
  ```

- [ ] **Reject a document.** As the officer, enter the note
  `Synthetic demo: replace this sample ID` and choose **Request changes**.

  **Expected:** The document becomes **Changes requested** for the borrower
  and `rejected` internally. The officer's note is visible to the borrower.

- [ ] **Replace the rejected document.** Sign in as the borrower and upload
  `demo-id-replacement.pdf` for the same ID document. Before replacing it,
  capture its current `revision`:

  ```sh
  OLD_REVISION="$(curl -fsS "$API/applications/$APP_ID" \
    -H "Authorization: Bearer $BORROWER_TOKEN" |
    python3 -c 'import json,sys; a=json.load(sys.stdin)["application"]; print(next(d["revision"] for d in a["documents"] if d["id"]=="id"))')"
  ```

  **Expected:** The upload gets a new revision, the review note is cleared,
  and the borrower sees **Under review** with the DEMO notice.

- [ ] **Reject a stale review.** After replacement, submit an officer review
  using the recorded old revision:

  ```sh
  curl -i -X POST "$API/applications/$APP_ID/documents/id/review" \
    -H "Authorization: Bearer $OFFICER_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"revision\":\"$OLD_REVISION\",\"decision\":\"approve\",\"note\":\"\"}"
  ```

  Set `OLD_REVISION` to the revision recorded before replacement.

  **Expected:** HTTP 409. A review for an earlier revision cannot approve
  the replacement.

- [ ] **Approve the current ID revision.** As the officer, approve the
  replacement using the UI.

  **Expected:** The current ID revision becomes **Approved** and complete.
  The stale review did not change its state.

- [ ] **Complete the remaining required documents.** As the borrower, upload
  these synthetic samples, then as the officer approve each current revision:

  | Document ID | Sample |
  | --- | --- |
  | `income` | `demo-feasibility.pdf` |
  | `bank` | `demo-financials.pdf` |
  | `title` | `demo-collateral.pdf` |
  | `photo` | `demo-esia.pdf` |

  **Expected:** Each upload is labelled DEMO and awaits officer review. Once
  all five required documents are approved, the application is **Ready to
  decide**.

- [ ] **Open the decision gate.** As the officer, submit the decision after
  all five documents are approved.

  **Expected:** The document gate no longer blocks the decision. With the
  seeded Done appraisal, the approval succeeds and the application becomes
  **Decided**.

## API visibility check

The commands in the officer-visibility step check the two role projections
directly using the tokens from the setup section.

- **Expected as borrower/non-officer:** Each document omits `ai_reason`;
  synthetic uploads still include the safe `validation_notice`.
- **Expected as active officer:** Each document includes the internal
  `ai_reason` for the current validation result.

All generated files are fictional test fixtures. Do not replace them with
real borrower documents during the demo.
