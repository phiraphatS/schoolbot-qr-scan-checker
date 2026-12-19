# schoolbot-qr-scan-checker

A simple page: type a student's first name and last name, press **สแกน (Scan)**,
and a white card shows the student's **ID, first name and last name**.
Works on mobile, iPad and desktop.

## Run locally

```bash
npm start   # http://localhost:3000
```

## Student data

Student records are **not** committed to this (public) repository.
The server reads them from, in order:

1. the `STUDENTS_DATA` environment variable — a JSON array, or
2. `data/students.json` (git-ignored)

Each record looks like:

```json
{ "id": "690001", "prefix": "นาย", "firstname": "…", "lastname": "…" }
```

The page calls `GET /api/lookup?firstname=…&lastname=…`, which returns only the
matching record(s) — some names appear twice with different IDs (the title prefix such as นาย / นางสาว is optional in the input).
The full list is never sent to the browser.

## Deploy (Railway)

Deploy from this repo, set `STUDENTS_DATA`, and generate a domain. `npm start` is the start command.
