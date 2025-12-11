import React, { useState, useEffect } from "react";

const PROJECT_ID = "attendance-app-5ca7d";
const classes = ["Class A", "Class B", "Class C"];

// ------------------ LOGIN SCREEN ------------------
function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    if (!email || !password) return alert("Enter email & password");

    try {
      const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/teachers`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data.documents) return alert("No teacher accounts found");

      const users = data.documents.map((doc) => ({
        email: doc.fields.email.stringValue,
        password: doc.fields.password.stringValue,
      }));

      const user = users.find(
        (u) => u.email === email && u.password === password
      );

      if (user) onLogin(user);
      else alert("Invalid credentials");
    } catch (error) {
      console.error(error);
      alert("Login failed");
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 400, margin: "50px auto" }}>
      <h2
        style={{
          fontSize: 28,
          fontWeight: "bold",
          marginBottom: 20,
          textAlign: "center",
          color: "#2E86C1",
        }}
      >
        Teacher Login
      </h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{
          padding: 10,
          width: "100%",
          marginBottom: 15,
          borderRadius: 5,
          border: "1px solid #ccc",
        }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{
          padding: 10,
          width: "100%",
          marginBottom: 15,
          borderRadius: 5,
          border: "1px solid #ccc",
        }}
      />
      <button
        onClick={login}
        style={{
          padding: "10px 20px",
          width: "100%",
          backgroundColor: "#3870caff",
          color: "white",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
        }}
      >
        Login
      </button>
    </div>
  );
}

// ------------------ MARK ATTENDANCE ------------------
function MarkAttendance({ user }) {
  const [studentName, setStudentName] = useState("");
  const [selectedClass, setSelectedClass] = useState(classes[0]);

  const markAttendance = async () => {
    if (!studentName) return alert("Enter student name");

    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/attendance_${selectedClass.replace(
      " ",
      ""
    )}`;

    const body = {
      fields: {
        name: { stringValue: studentName },
        status: { stringValue: "present" },
        teacher: { stringValue: user.email },
        time: { timestampValue: new Date().toISOString() },
      },
    };

    try {
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      alert(`Marked Present for ${studentName} in ${selectedClass}`);
      setStudentName("");
    } catch (error) {
      console.error(error);
      alert("Failed to mark attendance");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2
        style={{ fontSize: 28, fontWeight: "bold", color: "#2E86C1", marginBottom: 20 }}
      >
        Mark Attendance
      </h2>

      <select
        value={selectedClass}
        onChange={(e) => setSelectedClass(e.target.value)}
        style={{
          padding: 10,
          marginBottom: 20,
          width: "100%",
          borderRadius: 5,
          border: "1px solid #ccc",
        }}
      >
        {classes.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Student Name"
        value={studentName}
        onChange={(e) => setStudentName(e.target.value)}
        style={{
          padding: 10,
          width: "70%",
          borderRadius: 5,
          border: "1px solid #ccc",
          marginRight: 10,
        }}
      />
      <button
        onClick={markAttendance}
        style={{
          padding: "10px 20px",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          borderRadius: 5,
          cursor: "pointer",
        }}
      >
        Mark Present
      </button>
    </div>
  );
}

// ------------------ ATTENDANCE LIST ------------------
function AttendanceList({ user }) {
  const [selectedClass, setSelectedClass] = useState(classes[0]);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");

  const fetchRecords = async () => {
    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/attendance_${selectedClass.replace(
      " ",
      ""
    )}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (!data.documents) {
        setRecords([]);
        return;
      }

      const cleaned = data.documents.map((doc) => ({
        id: doc.name,
        name: doc.fields.name.stringValue,
        status: doc.fields.status.stringValue,
        teacher: doc.fields.teacher?.stringValue || "",
        time: doc.fields.time.timestampValue,
      }));

      const filteredByTeacher = cleaned.filter((r) => r.teacher === user.email);
      filteredByTeacher.sort((a, b) => new Date(b.time) - new Date(a.time));
      setRecords(filteredByTeacher);
    } catch (error) {
      console.error(error);
      setRecords([]);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [selectedClass]);

  const filteredRecords = records.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: 20 }}>
      <h2
        style={{
          fontSize: 28,
          fontWeight: "bold",
          marginBottom: 20,
          color: "#2E86C1",
        }}
      >
        Attendance List
      </h2>

      <select
        value={selectedClass}
        onChange={(e) => setSelectedClass(e.target.value)}
        style={{
          padding: 10,
          marginBottom: 20,
          width: "100%",
          borderRadius: 5,
          border: "1px solid #ccc",
        }}
      >
        {classes.map((cls) => (
          <option key={cls} value={cls}>
            {cls}
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Search student..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          padding: 10,
          width: "100%",
          marginBottom: 20,
          borderRadius: 5,
          border: "1px solid #ccc",
        }}
      />

      <ul style={{ listStyle: "none", padding: 0 }}>
        {filteredRecords.map((r) => (
          <li
            key={r.id}
            style={{
              padding: 15,
              marginBottom: 10,
              borderRadius: 8,
              backgroundColor: "#f9f9f9",
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div style={{ fontSize: 18, fontWeight: "bold" }}>{r.name}</div>
            <div
              style={{
                color: r.status === "present" ? "green" : "red",
                fontWeight: "bold",
              }}
            >
              Status: {r.status}
            </div>
            <div>{new Date(r.time).toLocaleString()}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------ MAIN APP ------------------
export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("mark"); // "mark" or "list"

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div>
      {/* --- Tabs --- */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: 20,
          backgroundColor: "#2E86C1",
          color: "white",
          alignItems: "center",
        }}
      >
        <div>
          <button
            onClick={() => setTab("mark")}
            style={{
              marginRight: 10,
              padding: "10px 15px",
              borderRadius: 5,
              cursor: "pointer",
              backgroundColor: tab === "mark" ? "#1B4F72" : "transparent",
              color: "white",
              border: "none",
            }}
          >
            Mark Attendance
          </button>
          <button
            onClick={() => setTab("list")}
            style={{
              padding: "10px 15px",
              borderRadius: 5,
              cursor: "pointer",
              backgroundColor: tab === "list" ? "#1B4F72" : "transparent",
              color: "white",
              border: "none",
            }}
          >
            Attendance List
          </button>
        </div>
        <button
          onClick={() => setUser(null)}
          style={{
            padding: "10px 15px",
            borderRadius: 5,
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {/* --- Tab Content --- */}
      {tab === "mark" ? <MarkAttendance user={user} /> : <AttendanceList user={user} />}
    </div>
  );
}
