// Tiny zero-dependency server: serves the page and looks up one student at a time.
// Student records are NOT stored in this repository. Provide them through either:
//   - the STUDENTS_DATA environment variable (a JSON array), or
//   - a local file at data/students.json (git-ignored)
// Each record: { "id": "690001", "prefix": "นาย", "firstname": "...", "lastname": "..." }
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PAGE = fs.readFileSync(path.join(__dirname, "public", "index.html"));

function loadStudents() {
  try {
    if (process.env.STUDENTS_DATA) return JSON.parse(process.env.STUDENTS_DATA);
    const file = path.join(__dirname, "data", "students.json");
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    console.error("Could not load student data:", err.message);
  }
  return [];
}

const PREFIXES = ["ว่าที่ร้อยตรีหญิง", "ว่าที่ร้อยตรี", "เด็กหญิง", "เด็กชาย", "นางสาว", "ซิสเตอร์", "ด.ญ.", "ด.ช.", "น.ส.", "ดร.", "นาย", "นาง"];

function norm(s) {
  return String(s || "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
}
function stripPrefix(s) {
  const n = norm(s);
  for (const p of PREFIXES) if (n.startsWith(p)) return n.slice(p.length).trim();
  return n;
}

const students = loadStudents();
const index = new Map();
for (const s of students) index.set(stripPrefix(s.firstname) + "|" + norm(s.lastname), s);
console.log(`Loaded ${students.length} student records`);

function send(res, status, type, body) {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/lookup") {
      const first = stripPrefix(url.searchParams.get("firstname"));
      const last = norm(url.searchParams.get("lastname"));
      if (!first || !last) return send(res, 400, "application/json", JSON.stringify({ error: "missing_name" }));
      const s = index.get(first + "|" + last);
      if (!s) return send(res, 404, "application/json", JSON.stringify({ error: "not_found" }));
      return send(res, 200, "application/json; charset=utf-8",
        JSON.stringify({ id: s.id, prefix: s.prefix || "", firstname: s.firstname, lastname: s.lastname }));
    }
    if (url.pathname === "/health") return send(res, 200, "text/plain", "ok");
    if (url.pathname === "/" || url.pathname === "/index.html") return send(res, 200, "text/html; charset=utf-8", PAGE);
    send(res, 404, "text/plain", "Not found");
  })
  .listen(PORT, () => console.log(`Listening on :${PORT}`));
