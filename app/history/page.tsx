"use client"

import { useState, useMemo } from 'react'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { useEmployees } from '@/hooks/use-employees'
import { useAttendance } from '@/hooks/use-attendance'
import { useSettings } from '@/hooks/use-settings'
import { format, parseISO, subDays } from 'date-fns'
import { History, Download, ChevronLeft, ChevronRight, Search } from 'lucide-react'

const ROWS_PER_PAGE = 20

export default function HistoryPage() {
  const { employees, isLoaded: employeesLoaded, getEmployeeById } = useEmployees()
  const { records, isLoaded: attendanceLoaded, calculateTotalHours, isLateArrival } = useAttendance()
  const { settings, isLoaded: settingsLoaded } = useSettings()

  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState<string>('all')
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [currentPage, setCurrentPage] = useState(1)

  const isLoaded = employeesLoaded && attendanceLoaded && settingsLoaded

  const departments = useMemo(() => {
    const depts = new Set(employees.map((e) => e.department))
    return Array.from(depts).sort()
  }, [employees])

  const filteredRecords = useMemo(() => {
    return records
      .filter((record) => {
        // Date filter
        if (record.date < startDate || record.date > endDate) return false

        // Get employee
        const employee = getEmployeeById(record.employeeId)
        if (!employee) return false

        // Search filter
        if (searchQuery) {
          const query = searchQuery.toLowerCase()
          if (!employee.name.toLowerCase().includes(query)) return false
        }

        // Department filter
        if (departmentFilter !== 'all' && employee.department !== departmentFilter) {
          return false
        }

        return true
      })
      .sort((a, b) => {
        // Sort by date descending, then by check-in time
        if (a.date !== b.date) return b.date.localeCompare(a.date)
        if (a.checkIn && b.checkIn) return b.checkIn.localeCompare(a.checkIn)
        return 0
      })
  }, [records, startDate, endDate, searchQuery, departmentFilter, getEmployeeById])

  const totalPages = Math.ceil(filteredRecords.length / ROWS_PER_PAGE)
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * ROWS_PER_PAGE,
    currentPage * ROWS_PER_PAGE
  )

  const handleExportCSV = () => {
    const headers = ['Employee', 'Department', 'Date', 'Check-in', 'Check-out', 'Total Hours']
    const rows = filteredRecords.map((record) => {
      const employee = getEmployeeById(record.employeeId)
      const totalHours = calculateTotalHours(record)
      return [
        employee?.name || 'Unknown',
        employee?.department || 'Unknown',
        record.date,
        record.checkIn ? format(parseISO(record.checkIn), 'HH:mm:ss') : '-',
        record.checkOut ? format(parseISO(record.checkOut), 'HH:mm:ss') : '-',
        totalHours !== null ? totalHours.toFixed(2) : '-',
      ]
    })

    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `attendance_${format(new Date(), 'yyyy-MM-dd')}.csv`
    link.click()
  }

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
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <History className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Attendance History</h1>
              <p className="text-sm text-muted-foreground">
                {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
          <Button onClick={handleExportCSV} disabled={filteredRecords.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Filters</CardTitle>
            <CardDescription>Narrow down attendance records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="pl-9"
                />
              </div>
              <Select
                value={departmentFilter}
                onValueChange={(value) => {
                  setDepartmentFilter(value)
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value)
                  setCurrentPage(1)
                }}
              />
              <Input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
          </CardContent>
        </Card>

        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Check-out</TableHead>
                <TableHead className="text-right">Total Hours</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRecords.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    No records found for the selected filters.
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRecords.map((record) => {
                  const employee = getEmployeeById(record.employeeId)
                  const totalHours = calculateTotalHours(record)
                  const isLate =
                    record.checkIn && isLateArrival(record.checkIn, settings.lateThreshold)

                  return (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">
                        {employee?.name || 'Unknown'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{employee?.department || 'N/A'}</Badge>
                      </TableCell>
                      <TableCell>{format(parseISO(record.date), 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="tabular-nums">
                            {record.checkIn
                              ? format(parseISO(record.checkIn), 'HH:mm')
                              : '-'}
                          </span>
                          {isLate && (
                            <Badge
                              variant="outline"
                              className="border-warning text-warning"
                            >
                              Late
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {record.checkOut
                          ? format(parseISO(record.checkOut), 'HH:mm')
                          : '-'}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {totalHours !== null ? `${totalHours.toFixed(2)} hrs` : '-'}
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
