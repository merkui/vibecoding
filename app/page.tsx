"use client"

import { useMemo } from 'react'
import { AppHeader } from '@/components/app-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useEmployees } from '@/hooks/use-employees'
import { useAttendance } from '@/hooks/use-attendance'
import { useSettings } from '@/hooks/use-settings'
import { format, parseISO } from 'date-fns'
import { Users, LogIn, LogOut, Clock, AlertTriangle } from 'lucide-react'

export default function DashboardPage() {
  const { employees, isLoaded: employeesLoaded, getEmployeeById, getBlockedEmployees } = useEmployees()
  const { todayRecords, presentEmployees, isLoaded: attendanceLoaded, isLateArrival } = useAttendance()
  const { settings, isLoaded: settingsLoaded } = useSettings()

  const isLoaded = employeesLoaded && attendanceLoaded && settingsLoaded

  const stats = useMemo(() => {
    const totalEmployees = employees.length
    const presentNow = presentEmployees.length
    const totalCheckIns = todayRecords.filter((r) => r.checkIn).length
    const totalCheckOuts = todayRecords.filter((r) => r.checkOut).length
    const lateArrivals = todayRecords.filter(
      (r) => r.checkIn && isLateArrival(r.checkIn, settings.lateThreshold)
    ).length

    return { totalEmployees, presentNow, totalCheckIns, totalCheckOuts, lateArrivals }
  }, [employees, presentEmployees, todayRecords, settings.lateThreshold, isLateArrival])

  const blockedEmployees = useMemo(() => {
    return getBlockedEmployees()
  }, [getBlockedEmployees])

  const presentEmployeeDetails = useMemo(() => {
    return presentEmployees.map((record) => {
      const employee = getEmployeeById(record.employeeId)
      return {
        ...record,
        employee,
        isLate: record.checkIn ? isLateArrival(record.checkIn, settings.lateThreshold) : false,
      }
    })
  }, [presentEmployees, getEmployeeById, settings.lateThreshold, isLateArrival])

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
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>

        {/* Blocked Employees Alert */}
        {blockedEmployees.length > 0 && (
          <Alert className="mb-8 border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertTitle className="text-red-800">Usuarios Bloqueados</AlertTitle>
            <AlertDescription className="text-red-700">
              {blockedEmployees.length} usuario{blockedEmployees.length > 1 ? 's' : ''} ha{blockedEmployees.length > 1 ? 'n' : ''} sido bloqueado{blockedEmployees.length > 1 ? 's' : ''} por múltiples intentos fallidos de contraseña. Ir a la sección de <strong>Empleados</strong> para desbloquearlos.
              <div className="mt-2 flex flex-wrap gap-2">
                {blockedEmployees.map((emp) => (
                  <Badge key={emp.id} variant="secondary">{emp.name}</Badge>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Present Now</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.presentNow}</div>
              <p className="text-xs text-muted-foreground">
                of {stats.totalEmployees} employees
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Check-ins Today</CardTitle>
              <LogIn className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCheckIns}</div>
              <p className="text-xs text-muted-foreground">total arrivals</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Check-outs Today</CardTitle>
              <LogOut className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCheckOuts}</div>
              <p className="text-xs text-muted-foreground">total departures</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Late Arrivals</CardTitle>
              <AlertTriangle className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.lateArrivals}</div>
              <p className="text-xs text-muted-foreground">
                after {settings.lateThreshold}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Present Employees */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Currently Present
            </CardTitle>
            <CardDescription>
              Employees who have checked in but not yet checked out
            </CardDescription>
          </CardHeader>
          <CardContent>
            {presentEmployeeDetails.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">
                No employees are currently present.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {presentEmployeeDetails.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
                  >
                    <div>
                      <p className="font-medium">{item.employee?.name || 'Unknown'}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.employee?.department}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium tabular-nums">
                        {item.checkIn && format(parseISO(item.checkIn), 'HH:mm')}
                      </p>
                      {item.isLate && (
                        <Badge variant="outline" className="mt-1 border-warning text-warning">
                          Late
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
