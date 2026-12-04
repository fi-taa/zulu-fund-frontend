#!/usr/bin/env bash
# Zulu Fund — smoke test (Cycle 8).
#
# Starts the backend (uvicorn :8000) and the frontend (Next.js dev
# server :3000), waits for /health and the landing page, curls the key
# routes and API endpoints, prints PASS/FAIL per check, and stops both
# servers on exit.
#
# Usage: ./scripts/smoke.sh
#   Runs from anywhere; the project root is derived from this script.
#   Exits 0 only if every check passes.
#   If a server is already running on :8000 / :3000, it is reused for
#   the checks and NOT stopped on exit (only servers this script
#   started are stopped).
#   Never runs `npm run build` — the frontend runs in dev mode.
#
# Logs: backend and frontend output go to files under a mktemp dir
# printed at the end (kept for diagnosis; not deleted on failure).

set -u
# Job control on: each background job gets its own process group whose
# PGID is the job's PID, so cleanup can kill a server AND its children
# (e.g. the next-server worker) with one group kill. Without this,
# `kill $PID` only kills the parent and the child keeps the port.
set -m

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKEND_URL="http://127.0.0.1:8000"
FRONTEND_URL="http://127.0.0.1:3000"
LOGDIR="$(mktemp -d /tmp/zulu-smoke.XXXXXX)"
BACKEND_LOG="$LOGDIR/backend.log"
FRONTEND_LOG="$LOGDIR/frontend.log"

PASS=0
FAIL=0
STARTED_BACKEND=0
STARTED_FRONTEND=0
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
    # Kill the whole process group of each server we started (the group
    # leader is the server itself — see the `exec` below — and the group
    # also holds its children, e.g. the next-server worker). Plain
    # `kill $PID` alone is NOT enough: it leaves the child holding the
    # port (bug found in the first test run of this script).
    if [ "$STARTED_BACKEND" = "1" ] && [ -n "$BACKEND_PID" ]; then
        kill -- -"$BACKEND_PID" 2>/dev/null || kill "$BACKEND_PID" 2>/dev/null || true
        wait "$BACKEND_PID" 2>/dev/null || true
        sleep 1
        if [ "$(http_code "$BACKEND_URL/health" || true)" = "200" ]; then
            echo "WARNING: backend :8000 still answering after stop — check $BACKEND_LOG" >&2
        fi
    fi
    if [ "$STARTED_FRONTEND" = "1" ] && [ -n "$FRONTEND_PID" ]; then
        kill -- -"$FRONTEND_PID" 2>/dev/null || kill "$FRONTEND_PID" 2>/dev/null || true
        wait "$FRONTEND_PID" 2>/dev/null || true
        sleep 1
        if [ "$(http_code "$FRONTEND_URL/" || true)" = "200" ]; then
            echo "WARNING: frontend :3000 still answering after stop — check $FRONTEND_LOG" >&2
        fi
    fi
}
trap cleanup EXIT INT TERM

check() { # check <label> <expected-status> <actual-status>
    local label="$1" expected="$2" actual="$3"
    if [ "$actual" = "$expected" ]; then
        PASS=$((PASS + 1))
        echo "PASS $label -> $actual"
    else
        FAIL=$((FAIL + 1))
        echo "FAIL $label -> $actual (expected $expected)"
    fi
}

check_body() { # check_body <label> <needle> <body>
    local label="$1" needle="$2" body="$3"
    if printf '%s' "$body" | grep -q "$needle"; then
        PASS=$((PASS + 1))
        echo "PASS $label (contains '$needle')"
    else
        FAIL=$((FAIL + 1))
        echo "FAIL $label (missing '$needle')"
    fi
}

http_code() { # http_code <url> [curl-args...]
    curl -s -o /dev/null -w "%{http_code}" --max-time 15 "$@"
}

wait_for() { # wait_for <label> <url> <timeout-secs>
    local label="$1" url="$2" timeout="$3" waited=0 code=""
    echo "Waiting for $label ($url, up to ${timeout}s)..."
    while [ "$waited" -lt "$timeout" ]; do
        code="$(http_code "$url" || true)"
        if [ "$code" = "200" ]; then
            echo "  up after ${waited}s"
            return 0
        fi
        sleep 5
        waited=$((waited + 5))
    done
    echo "  TIMED OUT after ${timeout}s (last code: $code)"
    return 1
}

echo "Zulu Fund smoke test"
echo "  root: $ROOT"
echo "  logs: $LOGDIR"

# --- Backend ---------------------------------------------------------------
if [ "$(http_code "$BACKEND_URL/health" || true)" = "200" ]; then
    echo "Backend already running on :8000 — reusing it (will not stop it)."
else
    echo "Starting backend on :8000..."
    # `exec` makes the subshell BECOME uvicorn, so $! is uvicorn's PID
    # (and, with `set -m`, its process-group ID) — not a wrapper's.
    # The old form `(cd ... && uvicorn ... & echo $!)` recorded the
    # wrapper subshell's PID, so cleanup killed a dead process and
    # orphaned the server. No --reload: a smoke run must not restart.
    (cd "$ROOT/backend" && exec "$ROOT/backend/.venv/bin/uvicorn" main:app --port 8000 \
        >"$BACKEND_LOG" 2>&1) &
    BACKEND_PID=$!
    STARTED_BACKEND=1
    if ! wait_for "backend /health" "$BACKEND_URL/health" 60; then
        echo "Backend did not come up. Log tail:"
        tail -n 30 "$BACKEND_LOG" || true
        FAIL=$((FAIL + 1))
    fi
fi

# --- Frontend --------------------------------------------------------------
if [ "$(http_code "$FRONTEND_URL/" || true)" = "200" ]; then
    echo "Frontend already running on :3000 — reusing it (will not stop it)."
else
    echo "Starting frontend dev server on :3000..."
    # The `next` binary directly (not `npm run dev`, which adds an
    # npm -> sh -> node wrapper chain whose PIDs hide the real server),
    # with `exec` so $! is the `next dev` process itself.
    (cd "$ROOT" && NEXT_PUBLIC_ZULU_FUND_API_URL="$BACKEND_URL" \
        exec "$ROOT/node_modules/.bin/next" dev -p 3000 \
        >"$FRONTEND_LOG" 2>&1) &
    FRONTEND_PID=$!
    STARTED_FRONTEND=1
    if ! wait_for "frontend landing page" "$FRONTEND_URL/" 240; then
        echo "Frontend did not come up. Log tail:"
        tail -n 30 "$FRONTEND_LOG" || true
        FAIL=$((FAIL + 1))
    fi
fi

# --- API checks ------------------------------------------------------------
echo "--- API checks ($BACKEND_URL) ---"
HEALTH_BODY="$(curl -s --max-time 15 "$BACKEND_URL/health")"
check "GET /health" 200 "$(http_code "$BACKEND_URL/health")"
check_body "GET /health reports status ok" '"status":"ok"' "$HEALTH_BODY"
check "GET /" 200 "$(http_code "$BACKEND_URL/")"
check "GET /openapi.json" 200 "$(http_code "$BACKEND_URL/openapi.json")"
check "GET /api/applications" 200 "$(http_code "$BACKEND_URL/api/applications")"
check "GET /api/applications/ZT-1001" 200 "$(http_code "$BACKEND_URL/api/applications/ZT-1001")"
check "GET /api/loans" 200 "$(http_code "$BACKEND_URL/api/loans")"
check "GET /api/loans/LN-2001/schedule" 200 "$(http_code "$BACKEND_URL/api/loans/LN-2001/schedule")"
check "POST /api/sizer/calculate" 200 \
    "$(curl -s -o /dev/null -w "%{http_code}" --max-time 15 -X POST \
        "$BACKEND_URL/api/sizer/calculate" -H "Content-Type: application/json" \
        -d '{"principal":900000,"annual_rate_pct":12,"years":10,"grace_years":1}')"
check "GET /api/early-warning/watchlist" 200 "$(http_code "$BACKEND_URL/api/early-warning/watchlist")"
check "GET /api/early-warning/risk-score/LN-2004" 200 "$(http_code "$BACKEND_URL/api/early-warning/risk-score/LN-2004")"
check "GET /api/dashboard/stats" 200 "$(http_code "$BACKEND_URL/api/dashboard/stats")"
LOANS_CSV="$(curl -s --max-time 15 "$BACKEND_URL/api/reports/export/loans.csv")"
check "GET /api/reports/export/loans.csv" 200 "$(http_code "$BACKEND_URL/api/reports/export/loans.csv")"
check_body "loans.csv header" "loan_id,borrower_name" "$LOANS_CSV"
check_body "loans.csv contains LN-2001" "LN-2001" "$LOANS_CSV"
check "GET /api/reports/export/applications.csv" 200 "$(http_code "$BACKEND_URL/api/reports/export/applications.csv")"
check "GET /api/reports/export/payments.csv" 200 "$(http_code "$BACKEND_URL/api/reports/export/payments.csv")"

# --- Frontend route checks -------------------------------------------------
echo "--- Frontend checks ($FRONTEND_URL) ---"
for route in / /dashboard /applications /applications/ZT-1001 /sizer \
             /loans/LN-2001 /loan-book /early-warning /reports /pilot /settings; do
    check "GET $route" 200 "$(http_code "$FRONTEND_URL$route")"
done

# --- Summary ---------------------------------------------------------------
echo "---"
echo "SMOKE RESULT: $PASS passed, $FAIL failed"
echo "Logs: $LOGDIR (backend.log, frontend.log)"
if [ "$FAIL" -gt 0 ]; then
    echo "SMOKE: FAIL"
    exit 1
fi
echo "SMOKE: PASS"
exit 0
