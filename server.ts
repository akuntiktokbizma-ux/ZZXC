import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

// Simple JSON database for persistence in this environment
const DB_FILE = path.join(process.cwd(), "db.json");

interface User {
  email: string;
  password: string;
  role: "admin" | "siswa";
  nama: string;
  nik?: string;
  absen?: string;
  kelas?: string;
}

interface Attendance {
  id: string;
  nama: string;
  kelas: string;
  keterangan: "HADIR" | "SAKIT" | "IJIN" | "ALPA";
  waliKelas: string;
  timestamp: string;
}

interface ForgotPasswordRequest {
  email: string;
  alasan: string;
  timestamp: string;
}

let db: {
  users: User[];
  attendance: Attendance[];
  forgotRequests: ForgotPasswordRequest[];
} = {
  users: [
    { email: "r92563733@gmail.com", password: "GURU#321", role: "admin", nama: "Admin 1" },
    { email: "1SMPNLONGAPARI@gmail.com", password: "GURU#321", role: "admin", nama: "Admin 2" },
    { email: "Sampai-sampai@gmail.com", password: "GURU#321", role: "admin", nama: "Admin 3" },
  ],
  attendance: [],
  forgotRequests: [],
};

// Load DB if exists
if (fs.existsSync(DB_FILE)) {
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(data);
    // Merge with initial admins to ensure they always exist
    db = {
      ...parsed,
      users: [
        ...db.users,
        ...(parsed.users || []).filter((u: User) => !db.users.find(a => a.email === u.email))
      ]
    };
  } catch (e) {
    console.error("Failed to load db", e);
  }
}

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.users.find(u => u.email === email && u.password === password);
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      res.json({ success: true, user: userWithoutPassword });
    } else {
      res.status(401).json({ success: false, message: "Email atau password salah" });
    }
  });

  app.post("/api/register", (req, res) => {
    const { email, password, nama, nik, absen, kelas } = req.body;
    if (db.users.find(u => u.email === email)) {
      return res.status(400).json({ success: false, message: "Email sudah terdaftar" });
    }
    const newUser: User = { email, password, role: "siswa", nama, nik, absen, kelas };
    db.users.push(newUser);
    saveDb();
    res.json({ success: true });
  });

  app.post("/api/forgot-password", (req, res) => {
    const { email, alasan } = req.body;
    db.forgotRequests.push({ email, alasan, timestamp: new Date().toISOString() });
    saveDb();
    res.json({ success: true });
  });

  app.post("/api/attendance", (req, res) => {
    const { nama, kelas, keterangan, waliKelas } = req.body;
    const newAttendance: Attendance = {
      id: Math.random().toString(36).substr(2, 9),
      nama,
      kelas,
      keterangan,
      waliKelas,
      timestamp: new Date().toISOString(),
    };
    db.attendance.push(newAttendance);
    saveDb();
    res.json({ success: true });
  });

  app.get("/api/stats", (req, res) => {
    const today = new Date().toISOString().split("T")[0];
    const attendanceToday = db.attendance.filter(a => a.timestamp.startsWith(today));
    
    const stats = {
      totalSiswa: db.users.filter(u => u.role === "siswa").length,
      totalAdmin: db.users.filter(u => u.role === "admin").length,
      absenHariIni: attendanceToday.length,
      detailKelas: {
        "7": attendanceToday.filter(a => a.kelas === "7").length,
        "8": attendanceToday.filter(a => a.kelas === "8").length,
        "9": attendanceToday.filter(a => a.kelas === "9").length,
      },
      attendance: attendanceToday,
    };
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
