const API_URL = "./sample-data.json"; // Fetch sample JSON from this project.
const form = document.querySelector("#placementForm");
const body = document.querySelector("#recordsBody");
const message = document.querySelector("#formMessage");
const errorBox = document.querySelector("#error");
const searchInput = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const count = document.querySelector("#count");

let applications = [];
let nextId = 4;

async function loadApplications() {
  try {
    errorBox.textContent = "";
    const response = await fetch(API_URL, { method: "GET", headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Unable to load records (HTTP ${response.status}).`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("The server returned an unexpected JSON format.");
    applications = data;
    renderApplications();
  } catch (error) {
    errorBox.textContent = `${error.message} Run a local development server and try again.`;
  }
}

function renderApplications() {
  const query = searchInput.value.trim().toLowerCase();
  const sorted = [...applications].filter(item =>
    `${item.studentName} ${item.company} ${item.email}`.toLowerCase().includes(query)
  );
  if (sortSelect.value === "name") sorted.sort((a,b) => a.studentName.localeCompare(b.studentName));
  if (sortSelect.value === "company") sorted.sort((a,b) => a.company.localeCompare(b.company));
  if (sortSelect.value === "cgpa") sorted.sort((a,b) => b.cgpa - a.cgpa);

  body.replaceChildren();
  for (const item of sorted) {
    const row = document.createElement("tr");
    const values = [
      item.studentName,
      `${item.company} – ${item.position}`,
      item.cgpa.toFixed(2),
      item.status
    ];
    values.forEach((value, index) => {
      const cell = document.createElement("td");
      if (index === 3) {
        const badge = document.createElement("span");
        badge.className = "status";
        badge.textContent = value;
        cell.append(badge);
      } else cell.textContent = value;
      row.append(cell);
    });

    const actions = document.createElement("td");
    const update = document.createElement("button");
    update.className = "small-btn";
    update.textContent = "Update status";
    update.addEventListener("click", () => updateStatus(item.id));
    const remove = document.createElement("button");
    remove.className = "small-btn delete";
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteApplication(item.id));
    actions.append(update, remove);
    row.append(actions);
    body.append(row);
  }
  count.textContent = `${applications.length} total application(s)`;
}

form.addEventListener("submit", async event => {
  event.preventDefault(); // Client-side validation runs before this handler.
  if (!form.reportValidity()) return;
  const cgpa = Number(document.querySelector("#cgpa").value);
  if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
    message.textContent = "CGPA must be between 0 and 10.";
    return;
  }
  const record = {
    id: nextId++,
    studentName: document.querySelector("#studentName").value.trim(),
    email: document.querySelector("#email").value.trim(),
    company: document.querySelector("#company").value.trim(),
    position: document.querySelector("#position").value.trim(),
    cgpa,
    status: "Applied"
  };
  applications.push(record);
  renderApplications();
  form.reset();
  message.textContent = "Application added in browser memory. Refreshing reloads sample JSON.";
  // Demonstration of a JSON POST request/response. sample-data.json is static,
  // so this request is intentionally not sent to it; Program 4/5 provide real POST APIs.
  const jsonRequest = { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(record) };
  console.info("Example POST request configuration:", jsonRequest);
});

function updateStatus(id) {
  const statuses = ["Applied", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];
  const record = applications.find(item => item.id === id);
  if (!record) return;
  const current = statuses.indexOf(record.status);
  record.status = statuses[(current + 1) % statuses.length];
  renderApplications();
}
function deleteApplication(id) {
  applications = applications.filter(item => item.id !== id);
  renderApplications();
}
searchInput.addEventListener("input", renderApplications);
sortSelect.addEventListener("change", renderApplications);
loadApplications();
