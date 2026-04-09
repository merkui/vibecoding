export interface Employee {
  id: string
  name: string
  department: string
  pin: string // 4 digits
  qrValue: string // unique QR identifier
  createdAt: string
  isBlocked?: boolean // true if blocked after 3 failed PIN attempts
}

export interface AttendanceRecord {
  id: string
  employeeId: string
  date: string // YYYY-MM-DD
  checkIn: string | null // ISO timestamp
  checkOut: string | null // ISO timestamp
}

export interface AppSettings {
  lateThreshold: string // HH:mm format, default "09:00"
}

export type CheckMethod = 'manual' | 'pin' | 'qr'

export type AttendanceAction = 'check-in' | 'check-out'

export interface FailedPinAttempt {
  employeeId: string
  date: string // YYYY-MM-DD
  attempts: number
}
