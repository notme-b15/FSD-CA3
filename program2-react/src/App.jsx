import React, { useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";

function ApplicationForm({ onAdd }) {
  const [form, setForm] = useState({ studentName:"", email:"", company:"", position:"", cgpa:"" });
  const [message, setMessage] = useState("");
  function handleChange(event) {
    setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  }
  function handleSubmit(event) {
    event.preventDefault();
    const cgpa = Number(form.cgpa);
    if (cgpa < 0 || cgpa > 10 || !Number.isFinite(cgpa)) {
      setMessage("Enter a valid CGPA from 0 to 10."); return;
    }
    onAdd({ ...form, cgpa, id: Date.now(), status:"Applied" });
    setForm({ studentName:"", email:"", company:"", position:"", cgpa:"" });
    setMessage("Application added successfully.");
  }
  return <section className="panel"><h2>Add application</h2>
    <form onSubmit={handleSubmit} className="form">
      <input name="studentName" value={form.studentName} onChange={handleChange} placeholder="Student name" required minLength="2"/>
      <input name="email" value={form.email} onChange={handleChange} placeholder="Email" type="email" required/>
      <input name="company" value={form.company} onChange={handleChange} placeholder="Company" required/>
      <input name="position" value={form.position} onChange={handleChange} placeholder="Position" required/>
      <input name="cgpa" value={form.cgpa} onChange={handleChange} placeholder="CGPA (0–10)" type="number" min="0" max="10" step="0.01" required/>
      <button>Add record</button>
    </form><p role="status">{message}</p>
  </section>;
}

function ApplicationList({ applications, onStatus }) {
  return <section className="panel"><h2>Placement applications</h2>
    {applications.length === 0 ? <p>No applications yet. Add one from the Home page.</p> :
      <div className="tableWrap"><table><thead><tr><th>Student</th><th>Company</th><th>Position</th><th>CGPA</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>{applications.map(item => <tr key={item.id}><td>{item.studentName}</td><td>{item.company}</td><td>{item.position}</td><td>{Number(item.cgpa).toFixed(2)}</td><td>{item.status}</td><td><button onClick={() => onStatus(item.id)}>Next status</button></td></tr>)}</tbody></table></div>}
  </section>;
}

function Home({ onAdd }) {
  return <><section className="hero"><p>COLLEGE PLACEMENT CELL</p><h1>Manage placements with ease.</h1><p>Register student applications and track recruitment progress.</p></section><ApplicationForm onAdd={onAdd}/></>;
}
function About() {
  return <section className="panel"><h2>About this application</h2><p>This React practical demonstrates reusable functional components, JSX, props, state, effects, conditional rendering, event handling and client-side routing.</p></section>;
}

export default function App() {
  const [applications, setApplications] = useState(() => {
    try { return JSON.parse(localStorage.getItem("placementRecords") || "[]"); }
    catch { return []; }
  });
  useEffect(() => { localStorage.setItem("placementRecords", JSON.stringify(applications)); }, [applications]);
  function addApplication(record) { setApplications(previous => [...previous, record]); }
  function updateStatus(id) {
    const statuses = ["Applied","Shortlisted","Interview Scheduled","Selected","Rejected"];
    setApplications(previous => previous.map(item => item.id === id
      ? { ...item, status: statuses[(statuses.indexOf(item.status) + 1) % statuses.length] } : item));
  }
  return <main className="container"><nav><strong>PlaceTrack</strong><div><Link to="/">Home</Link><Link to="/applications">Applications ({applications.length})</Link><Link to="/about">About</Link></div></nav>
    <Routes><Route path="/" element={<Home onAdd={addApplication}/>}/><Route path="/applications" element={<ApplicationList applications={applications} onStatus={updateStatus}/>}/><Route path="/about" element={<About/>}/><Route path="*" element={<section className="panel"><h2>404 – Page not found</h2><Link to="/">Return home</Link></section>}/></Routes>
    <footer>React Placement Management Practical · Program 2</footer>
  </main>;
}
