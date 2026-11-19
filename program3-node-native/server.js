const http = require("http");
const fs = require("fs");
const path = require("path");
const { EventEmitter } = require("events");
const { Transform } = require("stream");

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "applications.json");
const PORT = 3003;
const events = new EventEmitter();

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, "[]", "utf8");

events.on("recordAdded", record => {
  console.log(`[notification] New application: ${record.studentName} at ${record.company}`);
});

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" });
  response.end(JSON.stringify(payload));
}
function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", chunk => { body += chunk; if (body.length > 1_000_000) reject(new Error("Request body too large")); });
    request.on("end", () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error("Request body must contain valid JSON")); }
    });
    request.on("error", reject);
  });
}
function readRecords() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}
function writeRecords(records) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(records, null, 2), "utf8");
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type" });
    return response.end();
  }
  const url = new URL(request.url, `http://${request.headers.host}`);
  try {
    if (url.pathname === "/api/applications" && request.method === "GET") {
      // Stream the file through a Transform to demonstrate Node streams.
      response.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      const upperStream = new Transform({ transform(chunk, encoding, callback) { callback(null, chunk); } });
      fs.createReadStream(DATA_FILE).pipe(upperStream).pipe(response);
      return;
    }
    if (url.pathname === "/api/applications" && request.method === "POST") {
      const input = await readBody(request);
      const required = ["studentName", "email", "company", "position"];
      if (required.some(key => typeof input[key] !== "string" || !input[key].trim())) {
        return sendJson(response, 400, { error: "studentName, email, company and position are required." });
      }
      const cgpa = Number(input.cgpa);
      if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) return sendJson(response, 400, { error: "CGPA must be between 0 and 10." });
      const records = readRecords();
      const record = { id: Date.now(), studentName: input.studentName.trim(), email: input.email.trim(), company: input.company.trim(), position: input.position.trim(), cgpa, status: "Applied", createdAt: new Date().toISOString() };
      records.push(record);
      writeRecords(records);
      events.emit("recordAdded", record);
      return sendJson(response, 201, { message: "Application created", data: record });
    }
    const match = url.pathname.match(/^\/api\/applications\/(\d+)$/);
    if (match && request.method === "PUT") {
      const id = Number(match[1]), input = await readBody(request);
      const records = readRecords(), index = records.findIndex(item => item.id === id);
      if (index < 0) return sendJson(response, 404, { error: "Application not found." });
      const allowed = ["Applied", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];
      if (!allowed.includes(input.status)) return sendJson(response, 400, { error: "Invalid status." });
      records[index].status = input.status; writeRecords(records);
      return sendJson(response, 200, { message: "Status updated", data: records[index] });
    }
    if (match && request.method === "DELETE") {
      const id = Number(match[1]), records = readRecords(), remaining = records.filter(item => item.id !== id);
      if (remaining.length === records.length) return sendJson(response, 404, { error: "Application not found." });
      writeRecords(remaining);
      return sendJson(response, 200, { message: "Application deleted" });
    }
    return sendJson(response, 404, { error: "Route not found." });
  } catch (error) {
    console.error(error);
    return sendJson(response, 500, { error: error.message || "Internal server error." });
  }
});

server.listen(PORT, () => console.log(`Native Node.js server running at http://localhost:${PORT}`));
