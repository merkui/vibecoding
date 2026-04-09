"use client"

import { useCallback, useEffect } from 'react'
import { useLocalStorage } from './use-local-storage'
import type { Employee } from '@/lib/types'

function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

function generateQrValue(): string {
  return `EMP-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
}

export function useEmployees() {
  const [employees, setEmployees, isLoaded] = useLocalStorage<Employee[]>('employees', [])

  const testEmployees: Employee[] = [
    {
      id: 'emp-1',
      name: 'Juan Pérez',
      department: 'Engineering',
      pin: '1234',
      qrValue: 'EMP-TEST-1',
      createdAt: new Date().toISOString(),
      isBlocked: false,
    },
    {
      id: 'emp-2',
      name: 'María García',
      department: 'Marketing',
      pin: '5678',
      qrValue: 'EMP-TEST-2',
      createdAt: new Date().toISOString(),
      isBlocked: false,
    },
    {
      id: 'emp-3',
      name: 'Carlos López',
      department: 'Sales',
      pin: '9012',
      qrValue: 'EMP-TEST-3',
      createdAt: new Date().toISOString(),
      isBlocked: false,
    },
    {
      id: 'emp-4',
      name: 'Ana Rodríguez',
      department: 'HR',
      pin: '3456',
      qrValue: 'EMP-TEST-4',
      createdAt: new Date().toISOString(),
      isBlocked: false,
    },
  ]

  useEffect(() => {
    if (isLoaded && employees.length === 0) {
      setEmployees(testEmployees)
    }
  }, [isLoaded, employees.length, setEmployees])

  const addEmployee = useCallback((data: Omit<Employee, 'id' | 'qrValue' | 'createdAt'>) => {
    const newEmployee: Employee = {
      ...data,
      id: generateId(),
      qrValue: generateQrValue(),
      createdAt: new Date().toISOString(),
      isBlocked: false,
    }
    setEmployees((prev) => [...prev, newEmployee])
    return newEmployee
  }, [setEmployees])

  const updateEmployee = useCallback((id: string, data: Partial<Omit<Employee, 'id' | 'qrValue' | 'createdAt'>>) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, ...data } : emp))
    )
  }, [setEmployees])

  const deleteEmployee = useCallback((id: string) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id))
  }, [setEmployees])

  const getEmployeeById = useCallback((id: string) => {
    return employees.find((emp) => emp.id === id)
  }, [employees])

  const getEmployeeByPin = useCallback((pin: string) => {
    return employees.find((emp) => emp.pin === pin)
  }, [employees])

  const getEmployeeByQr = useCallback((qrValue: string) => {
    return employees.find((emp) => emp.qrValue === qrValue)
  }, [employees])

  const isPinUnique = useCallback((pin: string, excludeId?: string) => {
    return !employees.some((emp) => emp.pin === pin && emp.id !== excludeId)
  }, [employees])

  const blockEmployee = useCallback((id: string) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, isBlocked: true } : emp))
    )
  }, [setEmployees])

  const unblockEmployee = useCallback((id: string) => {
    setEmployees((prev) =>
      prev.map((emp) => (emp.id === id ? { ...emp, isBlocked: false } : emp))
    )
  }, [setEmployees])

  const getBlockedEmployees = useCallback(() => {
    return employees.filter((emp) => emp.isBlocked)
  }, [employees])

  return {
    employees,
    isLoaded,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployeeById,
    getEmployeeByPin,
    getEmployeeByQr,
    isPinUnique,
    blockEmployee,
    unblockEmployee,
    getBlockedEmployees,
  }
}
