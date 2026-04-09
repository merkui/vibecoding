"use client"

import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { EmployeeList } from '@/components/employee-list'
import { EmployeeForm } from '@/components/employee-form'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useEmployees } from '@/hooks/use-employees'
import { Plus, Users } from 'lucide-react'
import type { Employee } from '@/lib/types'

export default function EmployeesPage() {
  const {
    employees,
    isLoaded,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    isPinUnique,
    unblockEmployee,
  } = useEmployees()
  const [formOpen, setFormOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee)
    setFormOpen(true)
  }

  const handleSubmit = (data: { name: string; department: string; pin: string }) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, data)
    } else {
      addEmployee(data)
    }
    setEditingEmployee(null)
  }

  const handleOpenChange = (open: boolean) => {
    setFormOpen(open)
    if (!open) {
      setEditingEmployee(null)
    }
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
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Employees</h1>
              <p className="text-sm text-muted-foreground">
                {employees.length} employee{employees.length !== 1 ? 's' : ''} registered
              </p>
            </div>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Employee
          </Button>
        </div>

        <EmployeeList
          employees={employees}
          onEdit={handleEdit}
          onDelete={deleteEmployee}
          onUnblock={unblockEmployee}
        />

        <EmployeeForm
          open={formOpen}
          onOpenChange={handleOpenChange}
          employee={editingEmployee}
          onSubmit={handleSubmit}
          isPinUnique={isPinUnique}
        />
      </main>
    </div>
  )
}
