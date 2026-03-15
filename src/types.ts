export type Role = "admin" | "siswa";

export interface User {
  email: string;
  role: Role;
  nama: string;
  nik?: string;
  absen?: string;
  kelas?: string;
}

export interface Attendance {
  id: string;
  nama: string;
  kelas: string;
  keterangan: "HADIR" | "SAKIT" | "IJIN" | "ALPA";
  waliKelas: string;
  timestamp: string;
}

export interface Stats {
  totalSiswa: number;
  totalAdmin: number;
  absenHariIni: number;
  detailKelas: {
    [key: string]: number;
  };
  attendance: Attendance[];
}
