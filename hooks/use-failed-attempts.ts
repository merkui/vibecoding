"use client"

import { useCallback } from 'react'
import { useLocalStorage } from './use-local-storage'
import type { FailedPinAttempt } from '@/lib/types'
import { format } from 'date-fns'

export function useFailedAttempts() {
  const [attempts, setAttempts, isLoaded] = useLocalStorage<FailedPinAttempt[]>('failedPinAttempts', [])

  const getTodayDate = useCallback(() => {
    return format(new Date(), 'yyyy-MM-dd')
  }, [])

  const getEmployeeAttempts = useCallback((employeeId: string): number => {
    const today = getTodayDate()
    const record = attempts.find((a) => a.employeeId === employeeId && a.date === today)
    return record?.attempts || 0
  }, [attempts, getTodayDate])

  const addFailedAttempt = useCallback((employeeId: string): number => {
    const today = getTodayDate()
    const currentAttempts = getEmployeeAttempts(employeeId)
    const newAttempts = currentAttempts + 1

    setAttempts((prev) => {
      const filtered = prev.filter((a) => !(a.employeeId === employeeId && a.date === today))
      return [...filtered, { employeeId, date: today, attempts: newAttempts }]
    })

    return newAttempts
  }, [getTodayDate, getEmployeeAttempts, setAttempts])

  const resetAttempts = useCallback((employeeId: string) => {
    const today = getTodayDate()
    setAttempts((prev) => prev.filter((a) => !(a.employeeId === employeeId && a.date === today)))
  }, [getTodayDate, setAttempts])

  const isEmployeeBlocked = useCallback((employeeId: string): boolean => {
    return getEmployeeAttempts(employeeId) >= 3
  }, [getEmployeeAttempts])

  return {
    attempts,
    isLoaded,
    getEmployeeAttempts,
    addFailedAttempt,
    resetAttempts,
    isEmployeeBlocked,
  }
}
