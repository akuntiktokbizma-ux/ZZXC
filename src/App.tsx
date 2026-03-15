import { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  UserCheck, 
  ShieldCheck, 
  LogOut, 
  ClipboardList, 
  ChevronRight, 
  AlertCircle,
  CheckCircle2,
  School,
  Lock,
  Mail,
  User as UserIcon,
  Hash,
  BookOpen
} from "lucide-react";
import { User, Stats, Attendance } from "./types";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<"login" | "register" | "forgot" | "dashboard">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Auth States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [nik, setNik] = useState("");
  const [absen, setAbsen] = useState("");
  const [kelas, setKelas] = useState("7");
  const [alasan, setAlasan] = useState("");

  // Dashboard States
  const [stats, setStats] = useState<Stats | null>(null);
  const [attendanceForm, setAttendanceForm] = useState({
    nama: "",
    kelas: "7",
    keterangan: "HADIR" as Attendance["keterangan"],
    waliKelas: ""
  });

  useEffect(() => {
    if (user?.role === "admin") {
      fetchStats();
      const interval = setInterval(fetchStats, 5000); // Poll for updates
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        setView("dashboard");
        if (data.user.role === "siswa") {
          setAttendanceForm(prev => ({ ...prev, nama: data.user.nama, kelas: data.user.kelas || "7" }));
        }
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Terjadi kesalahan koneksi");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, nama, nik, absen, kelas })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Registrasi berhasil! Silakan login.");
        setView("login");
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Terjadi kesalahan koneksi");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, alasan })
      });
      setSuccess("Permintaan lupa sandi telah dikirim ke admin.");
      setView("login");
    } catch (err) {
      setError("Gagal mengirim permintaan");
    } finally {
      setLoading(false);
    }
  };

  const handleAttendance = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attendanceForm)
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Absensi berhasil dikirim!");
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      setError("Gagal mengirim absensi");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setView("login");
    setEmail("");
    setPassword("");
  };

  if (view === "login") {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-sm border border-black/5 w-full max-w-md"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center mb-4 shadow-lg">
              <School size={32} />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">Sistem Absensi SMPN</h1>
            <p className="text-gray-500 text-sm">Silakan masuk ke akun Anda</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                  placeholder="email@smpn.sch.id"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg text-sm">
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? "Memproses..." : "Masuk Sekarang"}
              <ChevronRight size={18} />
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3 text-center">
            <button onClick={() => setView("forgot")} className="text-sm text-gray-500 hover:text-black transition-colors">
              Lupa Sandi?
            </button>
            <div className="h-px bg-gray-100 w-full my-2" />
            <p className="text-sm text-gray-500">
              Belum punya akun?{" "}
              <button onClick={() => setView("register")} className="font-semibold text-black hover:underline">
                Daftar Siswa
              </button>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (view === "register") {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-2xl shadow-sm border border-black/5 w-full max-w-lg"
        >
          <h2 className="text-2xl font-semibold mb-6">Registrasi Siswa Baru</h2>
          <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nama Lengkap</label>
              <input 
                type="text" 
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                placeholder="Contoh: MUHAMMAD RIDHO"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">NIK Siswa</label>
              <input 
                type="text" 
                value={nik}
                onChange={(e) => setNik(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                placeholder="16 digit NIK"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Nomor Absen</label>
              <input 
                type="text" 
                value={absen}
                onChange={(e) => setAbsen(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                placeholder="01"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Kelas</label>
              <select 
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
              >
                <option value="7">Kelas 7</option>
                <option value="8">Kelas 8</option>
                <option value="9">Kelas 9</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                placeholder="email@example.com"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                placeholder="Min. 6 karakter"
                required
              />
            </div>
            <div className="md:col-span-2 pt-4">
              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
              >
                {loading ? "Mendaftarkan..." : "Konfirmasi Registrasi"}
              </button>
              <button 
                type="button"
                onClick={() => setView("login")}
                className="w-full mt-2 text-gray-500 py-2 hover:text-black transition-colors"
              >
                Kembali ke Login
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  if (view === "forgot") {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-sm border border-black/5 w-full max-w-md"
        >
          <h2 className="text-2xl font-semibold mb-2">Lupa Sandi</h2>
          <p className="text-gray-500 text-sm mb-6">Masukkan email Anda dan alasan untuk reset sandi.</p>
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Alasan</label>
              <textarea 
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none h-24 resize-none"
                placeholder="Contoh: SAYA LUPA BUK/PAK"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              Kirim Permintaan
            </button>
            <button 
              type="button"
              onClick={() => setView("login")}
              className="w-full text-gray-500 py-2 hover:text-black transition-colors"
            >
              Batal
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white shadow-sm">
              <School size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 leading-tight">SMPN Dashboard</h2>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                {user?.role === "admin" ? "Akses Guru/Admin" : "Akses Siswa"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900">{user?.nama}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <button 
              onClick={logout}
              className="p-2 hover:bg-red-50 text-gray-500 hover:text-red-600 rounded-lg transition-colors"
              title="Keluar"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {user?.role === "siswa" ? (
          <div className="max-w-2xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="bg-black p-6 text-white">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  <ClipboardList size={24} />
                  Form Absensi Harian
                </h3>
                <p className="text-gray-400 text-sm mt-1">Silakan isi kehadiran Anda hari ini.</p>
              </div>
              <form onSubmit={handleAttendance} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                      <UserIcon size={14} /> Nama Siswa
                    </label>
                    <input 
                      type="text" 
                      value={attendanceForm.nama}
                      readOnly
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                      <BookOpen size={14} /> Kelas
                    </label>
                    <select 
                      value={attendanceForm.kelas}
                      onChange={(e) => setAttendanceForm({...attendanceForm, kelas: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                    >
                      <option value="7">Kelas 7</option>
                      <option value="8">Kelas 8</option>
                      <option value="9">Kelas 9</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 size={14} /> Keterangan Kehadiran
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(["HADIR", "SAKIT", "IJIN", "ALPA"] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setAttendanceForm({...attendanceForm, keterangan: status})}
                        className={`py-3 rounded-xl text-sm font-semibold transition-all border ${
                          attendanceForm.keterangan === status 
                            ? "bg-black text-white border-black shadow-md" 
                            : "bg-white text-gray-600 border-gray-200 hover:border-black"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck size={14} /> Nama Wali Kelas
                  </label>
                  <input 
                    type="text" 
                    value={attendanceForm.waliKelas}
                    onChange={(e) => setAttendanceForm({...attendanceForm, waliKelas: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-black outline-none"
                    placeholder="Masukkan nama wali kelas Anda"
                    required
                  />
                </div>

                {success && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-emerald-50 text-emerald-700 p-4 rounded-xl flex items-center gap-3 border border-emerald-100"
                  >
                    <CheckCircle2 size={20} />
                    <span className="font-medium">{success}</span>
                  </motion.div>
                )}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-black text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition-all shadow-lg shadow-black/10 active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? "Mengirim..." : "Konfirmasi Absensi"}
                </button>
              </form>
            </motion.div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Admin Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Siswa</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.totalSiswa || 0}</p>
                  </div>
                </div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Admin</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.totalAdmin || 0}</p>
                  </div>
                </div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                    <UserCheck size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Absen Hari Ini</p>
                    <p className="text-3xl font-bold text-gray-900">{stats?.absenHariIni || 0}</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Class Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Daftar Kehadiran Hari Ini</h3>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500 font-mono">Live Update</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-gray-50/50">
                          <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Siswa</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Kelas</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</th>
                          <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Wali Kelas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        <AnimatePresence mode="popLayout">
                          {stats?.attendance.map((item) => (
                            <motion.tr 
                              key={item.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              className="hover:bg-gray-50/50 transition-colors"
                            >
                              <td className="px-6 py-4">
                                <p className="text-sm font-semibold text-gray-900">{item.nama}</p>
                                <p className="text-[10px] text-gray-400 font-mono">{new Date(item.timestamp).toLocaleTimeString()}</p>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">Kelas {item.kelas}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                                  item.keterangan === "HADIR" ? "bg-emerald-100 text-emerald-700" :
                                  item.keterangan === "SAKIT" ? "bg-amber-100 text-amber-700" :
                                  item.keterangan === "IJIN" ? "bg-blue-100 text-blue-700" :
                                  "bg-red-100 text-red-700"
                                }`}>
                                  {item.keterangan}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">{item.waliKelas}</td>
                            </motion.tr>
                          ))}
                        </AnimatePresence>
                        {(!stats?.attendance || stats.attendance.length === 0) && (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic text-sm">
                              Belum ada data absensi hari ini.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-6">Statistik Per Kelas</h3>
                  <div className="space-y-4">
                    {["7", "8", "9"].map((k) => (
                      <div key={k} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                          <span className="text-gray-400">Kelas {k}</span>
                          <span className="text-gray-900">{stats?.detailKelas[k] || 0} Hadir</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${((stats?.detailKelas[k] || 0) / (stats?.totalSiswa || 1)) * 100}%` }}
                            className="h-full bg-black rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checkbox Monitor (Bottom Right Style) */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm border-l-4 border-l-black">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 text-sm">Monitor Absensi Terakhir</h3>
                    <CheckCircle2 size={16} className="text-emerald-500" />
                  </div>
                  {stats?.attendance.length ? (
                    <div className="space-y-3">
                      {stats.attendance.slice(-1).map(last => (
                        <div key={last.id} className="text-xs space-y-2 bg-gray-50 p-3 rounded-xl">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Nama Siswa:</span>
                            <span className="font-bold text-gray-900">{last.nama}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Kelas:</span>
                            <span className="font-bold text-gray-900">{last.kelas}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Keterangan:</span>
                            <span className="font-bold text-emerald-600">{last.keterangan}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Wali Kelas:</span>
                            <span className="font-bold text-gray-900">{last.waliKelas}</span>
                          </div>
                        </div>
                      ))}
                      <p className="text-[10px] text-gray-400 italic text-center">Guru mengumpulkan hasil dari sini</p>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic text-center py-4">Menunggu absensi masuk...</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
