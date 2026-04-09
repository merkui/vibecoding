"use client"

import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './use-local-storage'
import type { AttendanceRecord, AttendanceAction } from '@/lib/types'
import { format, parseISO, differenceInMinutes } from 'date-fns'

function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

export function useAttendance() {
  const [records, setRecords, isLoaded] = useLocalStorage<AttendanceRecord[]>('attendance', [])

  const getTodayDate = useCallback(() => {
    return format(new Date(), 'yyyy-MM-dd')
  }, [])

  const getTodayRecord = useCallback((employeeId: string) => {
    const today = getTodayDate()
    return records.find((r) => r.employeeId === employeeId && r.date === today)
  }, [records, getTodayDate])

  const getNextAction = useCallback((employeeId: string): AttendanceAction => {
    const todayRecord = getTodayRecord(employeeId)
    if (!todayRecord || !todayRecord.checkIn) {
      return 'check-in'
    }
    if (todayRecord.checkIn && !todayRecord.checkOut) {
      return 'check-out'
    }
    // Already completed for today
    return 'check-in' // This shouldn't happen if we prevent it
  }, [getTodayRecord])

  const canPerformAction = useCallback((employeeId: string): boolean => {
    const todayRecord = getTodayRecord(employeeId)
    // Can check-in if no record or no check-in
    if (!todayRecord || !todayRecord.checkIn) {
      return true
    }
    // Can check-out if checked-in but not checked-out
    if (todayRecord.checkIn && !todayRecord.checkOut) {
      return true
    }
    // Already completed for today
    return false
  }, [getTodayRecord])

  const performAction = useCallback((employeeId: string): { action: AttendanceAction; timestamp: string } | null => {
    if (!canPerformAction(employeeId)) {
      return null
    }

    const now = new Date().toISOString()
    const today = getTodayDate()
    const existingRecord = getTodayRecord(employeeId)

    if (!existingRecord) {
      // Create new record with check-in
      const newRecord: AttendanceRecord = {
        id: generateId(),
        employeeId,
        date: today,
        checkIn: now,
        checkOut: null,
      }
      setRecords((prev) => [...prev, newRecord])
      return { action: 'check-in', timestamp: now }
    } else if (existingRecord.checkIn && !existingRecord.checkOut) {
      // Update existing record with check-out
      setRecords((prev) =>
        prev.map((r) =>
          r.id === existingRecord.id ? { ...r, checkOut: now } : r
        )
      )
      return { action: 'check-out', timestamp: now }
    }

    return null
  }, [canPerformAction, getTodayDate, getTodayRecord, setRecords])

  const todayRecords = useMemo(() => {
    const today = getTodayDate()
    return records.filter((r) => r.date === today)
  }, [records, getTodayDate])

  const presentEmployees = useMemo(() => {
    return todayRecords.filter((r) => r.checkIn && !r.checkOut)
  }, [todayRecords])

  const getRecordsByDateRange = useCallback((startDate: string, endDate: string) => {
    return records.filter((r) => r.date >= startDate && r.date <= endDate)
  }, [records])

  const getRecordsByEmployee = useCallback((employeeId: string) => {
    return records.filter((r) => r.employeeId === employeeId)
  }, [records])

  const calculateTotalHours = useCallback((record: AttendanceRecord): number | null => {
    if (!record.checkIn || !record.checkOut) return null
    const checkIn = parseISO(record.checkIn)
    const checkOut = parseISO(record.checkOut)
    const minutes = differenceInMinutes(checkOut, checkIn)
    return Math.round((minutes / 60) * 100) / 100
  }, [])

  const isLateArrival = useCallback((checkInTime: string, threshold: string): boolean => {
    const checkIn = parseISO(checkInTime)
    const [hours, minutes] = threshold.split(':').map(Number)
    const thresholdTime = new Date(checkIn)
    thresholdTime.setHours(hours, minutes, 0, 0)
    return checkIn > thresholdTime
  }, [])

  return {
    records,
    isLoaded,
    todayRecords,
    presentEmployees,
    getTodayRecord,
    getNextAction,
    canPerformAction,
    performAction,
    getRecordsByDateRange,
    getRecordsByEmployee,
    calculateTotalHours,
    isLateArrival,
  }
}
