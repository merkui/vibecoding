"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LogIn, LogOut } from 'lucide-react'
import type { Employee, AttendanceAction } from '@/lib/types'

interface ManualCheckProps {
  employees: Employee[]
  getNextAction: (employeeId: string) => AttendanceAction
  canPerformAction: (employeeId: string) => boolean
  onSubmit: (employeeId: string) => void
  disabled?: boolean
}

export function ManualCheck({
  employees,
  getNextAction,
  canPerformAction,
  onSubmit,
  disabled,
}: ManualCheckProps) {
  const [selectedId, setSelectedId] = useState('')

  const selectedEmployee = employees.find((e) => e.id === selectedId)
  const nextAction = selectedId ? getNextAction(selectedId) : null
  const canAct = selectedId ? canPerformAction(selectedId) : false

  const handleSubmit = () => {
    if (selectedId && canAct) {
      onSubmit(selectedId)
      setSelectedId('')
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-sm space-y-4">
        <Select value={selectedId} onValueChange={setSelectedId} disabled={disabled}>
          <SelectTrigger className="h-14 text-lg">
            <SelectValue placeholder="Select an employee" />
          </SelectTrigger>
          <SelectContent>
            {employees.map((employee) => {
              const action = getNextAction(employee.id)
              const can = canPerformAction(employee.id)
              return (
                <SelectItem
                  key={employee.id}
                  value={employee.id}
                  disabled={!can}
                >
                  <div className="flex items-center gap-2">
                    <span>{employee.name}</span>
                    {can && (
                      <span className="text-xs text-muted-foreground">
                        ({action === 'check-in' ? 'Check In' : 'Check Out'})
                      </span>
                    )}
                    {!can && (
                      <span className="text-xs text-muted-foreground">(Completed)</span>
                    )}
                  </div>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>

        {selectedEmployee && canAct && (
          <Button
            size="lg"
            className="h-14 w-full text-lg"
            onClick={handleSubmit}
            disabled={disabled}
          >
            {nextAction === 'check-in' ? (
              <>
                <LogIn className="mr-2 h-5 w-5" />
                Check In
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-5 w-5" />
                Check Out
              </>
            )}
          </Button>
        )}

        {selectedEmployee && !canAct && (
          <div className="rounded-lg bg-secondary p-4 text-center text-muted-foreground">
            {selectedEmployee.name} has already completed check-in and check-out for today.
          </div>
        )}
      </div>
    </div>
  )
}
