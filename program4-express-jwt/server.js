require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 4004;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET is missing. Create a .env file.");

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Request logging middleware.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

// Demo in-memory storage. Data resets when the server restarts.
let applications = [];
const admin = { id: 1, email: "admin@placement.local", passwordHash: bcrypt.hashSync("ChangeMe123!", 10) };

// Input validation middleware.
function validateApplication(req, res, next) {
  const { studentName, email, company, position, cgpa } = req.body;
  if (![studentName, email, company, position].every(value => typeof value === "string" && value.trim())) {
    return res.status(400).json({ error: "Student name, email, company and position are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Enter a valid email address." });
  const score = Number(cgpa);
  if (!Number.isFinite(score) || score < 0 || score > 10) return res.status(400).json({ error: "CGPA must be between 0 and 10." });
  req.validatedApplication = { studentName: studentName.trim(), email: email.trim(), company: company.trim(), position: position.trim(), cgpa: score };
  next();
}
function authenticateToken(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return res.status(401).json({ error: "Bearer token required." });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { return res.status(403).json({ error: "Invalid or expired token." }); }
}

// Login: password is compared with its bcrypt hash.
app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (email !== admin.email || typeof password !== "string" || !(await bcrypt.compare(password, admin.passwordHash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    const token = jwt.sign({ sub: admin.id, email: admin.email }, JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "Login successful", token });
  } catch (error) { next(error); }
});

// Public read route.
app.get("/api/applications", (req, res) => res.json({ data: applications }));

// Protected CRUD routes.
app.post("/api/applications", authenticateToken, validateApplication, (req, res) => {
  const record = { id: Date.now(), ...req.validatedApplication, status: "Applied", createdAt: new Date().toISOString() };
  applications.push(record);
  res.status(201).json({ message: "Application created", data: record });
});
app.put("/api/applications/:id", authenticateToken, (req, res) => {
  const record = applications.find(item => item.id === Number(req.params.id));
  if (!record) return res.status(404).json({ error: "Application not found." });
  const allowed = ["Applied", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];
  if (req.body.status && !allowed.includes(req.body.status)) return res.status(400).json({ error: "Invalid status." });
  Object.assign(record, req.body.status ? { status: req.body.status } : {});
  res.json({ message: "Application updated", data: record });
});
app.delete("/api/applications/:id", authenticateToken, (req, res) => {
  const before = applications.length;
  applications = applications.filter(item => item.id !== Number(req.params.id));
  if (before === applications.length) return res.status(404).json({ error: "Application not found." });
  res.json({ message: "Application deleted" });
});
app.get("/api/admin/dashboard", authenticateToken, (req, res) => {
  res.json({ message: "Protected admin route", totalApplications: applications.length, user: req.user.email });
});

// Centralized error handler must be registered after routes.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error." });
});
app.use((req, res) => res.status(404).json({ error: "API route not found." }));

app.listen(PORT, () => console.log(`Express API running at http://localhost:${PORT}`));
