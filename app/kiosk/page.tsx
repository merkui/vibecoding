"use client"

import { useState, useCallback } from 'react'
import { AppHeader } from '@/components/app-header'
import { ManualCheck } from '@/components/manual-check'
import { PinPad } from '@/components/pin-pad'
import { QrScanner } from '@/components/qr-scanner'
import { CheckConfirmation } from '@/components/check-confirmation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { useEmployees } from '@/hooks/use-employees'
import { useAttendance } from '@/hooks/use-attendance'
import { useToast } from '@/hooks/use-toast'
import { useFailedAttempts } from '@/hooks/use-failed-attempts'
import { ScanLine, Keyboard, UserCheck } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Employee, AttendanceAction, CheckMethod } from '@/lib/types'

export default function KioskPage() {
  const { employees, isLoaded: employeesLoaded, getEmployeeByPin, getEmployeeByQr, blockEmployee } = useEmployees()
  const { isLoaded: attendanceLoaded, getNextAction, canPerformAction, performAction } = useAttendance()
  const { toast } = useToast()
  const { getEmployeeAttempts, addFailedAttempt, resetAttempts } = useFailedAttempts()

  const maxPinAttempts = 3

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('')

  const [confirmationData, setConfirmationData] = useState<{
    employee: Employee | null
    action: AttendanceAction | null
    timestamp: string | null
  }>({ employee: null, action: null, timestamp: null })

  const isLoaded = employeesLoaded && attendanceLoaded

  const handleCheck = useCallback((employee: Employee, method: CheckMethod) => {
    if (!canPerformAction(employee.id)) {
      toast({
        title: 'Action not allowed',
        description: `${employee.name} has already completed attendance for today.`,
        variant: 'destructive',
      })
      return
    }

    const result = performAction(employee.id)
    if (result) {
      setConfirmationData({
        employee,
        action: result.action,
        timestamp: result.timestamp,
      })
    }
  }, [canPerformAction, performAction, toast])

  const handleManualSubmit = useCallback((employeeId: string) => {
    const employee = employees.find((e) => e.id === employeeId)
    if (employee) {
      handleCheck(employee, 'manual')
    }
  }, [employees, handleCheck])

  const handlePinSubmit = useCallback((pin: string) => {
    if (!selectedEmployeeId) {
      toast({
        title: 'Selecciona un Usuario',
        description: 'Por favor selecciona un usuario antes de ingresar el PIN.',
        variant: 'destructive',
      })
      return
    }

    const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId)
    if (!selectedEmployee) return

    // Check if employee is blocked
    if (selectedEmployee.isBlocked) {
      toast({
        title: 'Usuario Bloqueado',
        description: `${selectedEmployee.name} ha sido bloqueado. Contacte con administración para desbloquearlo.`,
        variant: 'destructive',
      })
      return
    }

    // Check if employee has too many failed attempts
    const attempts = getEmployeeAttempts(selectedEmployeeId)
    if (attempts >= maxPinAttempts) {
      toast({
        title: 'Usuario Bloqueado Temporalmente',
        description: `Se han agotado los intentos para ${selectedEmployee.name}. Use otro método de ingreso.`,
        variant: 'destructive',
      })
      return
    }

    // Verify PIN
    if (selectedEmployee.pin === pin) {
      // Reset failed attempts on successful PIN
      resetAttempts(selectedEmployeeId)
      handleCheck(selectedEmployee, 'pin')
    } else {
      // Increment failed attempts for this employee
      const newAttempts = addFailedAttempt(selectedEmployeeId)
      
      if (newAttempts >= maxPinAttempts) {
        blockEmployee(selectedEmployeeId)
        toast({
          title: 'Usuario Bloqueado',
          description: `Se han agotado los intentos para ${selectedEmployee.name}. El usuario ha sido bloqueado.`,
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'PIN Inválido',
          description: `El PIN es incorrecto. ${maxPinAttempts - newAttempts} intento${maxPinAttempts - newAttempts !== 1 ? 's' : ''} restante${maxPinAttempts - newAttempts !== 1 ? 's' : ''}.`,
          variant: 'destructive',
        })
      }
    }
  }, [selectedEmployeeId, employees, handleCheck, toast, getEmployeeAttempts, addFailedAttempt, resetAttempts, blockEmployee, maxPinAttempts])

  const handleQrScan = useCallback((qrValue: string) => {
    const employee = getEmployeeByQr(qrValue)
    if (employee) {
      handleCheck(employee, 'qr')
    } else {
      toast({
        title: 'Invalid QR Code',
        description: 'No employee found with that QR code.',
        variant: 'destructive',
      })
    }
  }, [getEmployeeByQr, handleCheck, toast])

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
        <main className="mx-auto max-w-7xl px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <Spinner className="h-8 w-8" />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">Check In / Check Out</h1>
          <p className="mt-2 text-muted-foreground">
            Use any method below to register your attendance
          </p>
        </div>

        <Card>
          <Tabs defaultValue="pin" className="w-full">
            <CardHeader className="pb-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="pin" className="gap-2">
                  <Keyboard className="h-4 w-4" />
                  <span className="hidden sm:inline">PIN</span>
                </TabsTrigger>
                <TabsTrigger value="qr" className="gap-2">
                  <ScanLine className="h-4 w-4" />
                  <span className="hidden sm:inline">QR Code</span>
                </TabsTrigger>
                <TabsTrigger value="manual" className="gap-2">
                  <UserCheck className="h-4 w-4" />
                  <span className="hidden sm:inline">Manual</span>
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent className="pt-0">
              <TabsContent value="pin" className="mt-0">
                <div className="py-6 space-y-6">
                  <div>
                    <CardTitle className="mb-2 text-center text-lg">Selecciona tu Usuario</CardTitle>
                    <CardDescription className="mb-4 text-center">
                      Elige tu nombre de la lista
                    </CardDescription>
                    <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona un usuario..." />
                      </SelectTrigger>
                      <SelectContent>
                        {employees
                          .filter((e) => !e.isBlocked)
                          .map((emp) => (
                            <SelectItem key={emp.id} value={emp.id}>
                              {emp.name} ({emp.department})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <CardTitle className="mb-2 text-center text-lg">Ingresa tu PIN</CardTitle>
                    <CardDescription className="mb-6 text-center">
                      Usa el teclado para ingresar tu PIN de 4 dígitos
                    </CardDescription>
                    <PinPad 
                      onSubmit={handlePinSubmit}
                      userName={selectedEmployeeId ? employees.find((e) => e.id === selectedEmployeeId)?.name || '' : ''}
                      failedAttempts={selectedEmployeeId ? getEmployeeAttempts(selectedEmployeeId) : 0}
                      isBlocked={selectedEmployeeId ? getEmployeeAttempts(selectedEmployeeId) >= maxPinAttempts : false}
                      disabled={!selectedEmployeeId}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="qr" className="mt-0">
                <div className="py-6">
                  <CardTitle className="mb-2 text-center text-lg">Scan QR Code</CardTitle>
                  <CardDescription className="mb-6 text-center">
                    Position your QR code badge in front of the camera
                  </CardDescription>
                  <QrScanner onScan={handleQrScan} />
                </div>
              </TabsContent>

              <TabsContent value="manual" className="mt-0">
                <div className="py-6">
                  <CardTitle className="mb-2 text-center text-lg">Select Employee</CardTitle>
                  <CardDescription className="mb-6 text-center">
                    Choose your name from the list to check in or out
                  </CardDescription>
                  <ManualCheck
                    employees={employees}
                    getNextAction={getNextAction}
                    canPerformAction={canPerformAction}
                    onSubmit={handleManualSubmit}
                  />
                </div>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>

        <CheckConfirmation
          open={!!confirmationData.employee}
          onOpenChange={() =>
            setConfirmationData({ employee: null, action: null, timestamp: null })
          }
          employee={confirmationData.employee}
          action={confirmationData.action}
          timestamp={confirmationData.timestamp}
        />
      </main>
    </div>
  )
}
