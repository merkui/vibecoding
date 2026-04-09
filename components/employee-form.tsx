"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import type { Employee } from '@/lib/types'

const departments = [
  'Engineering',
  'Marketing',
  'Sales',
  'Human Resources',
  'Finance',
  'Operations',
  'Customer Support',
]

interface EmployeeFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee?: Employee | null
  onSubmit: (data: { name: string; department: string; pin: string }) => void
  isPinUnique: (pin: string, excludeId?: string) => boolean
}

export function EmployeeForm({
  open,
  onOpenChange,
  employee,
  onSubmit,
  isPinUnique,
}: EmployeeFormProps) {
  const [name, setName] = useState('')
  const [department, setDepartment] = useState('')
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')

  useEffect(() => {
    if (employee) {
      setName(employee.name)
      setDepartment(employee.department)
      setPin(employee.pin)
    } else {
      setName('')
      setDepartment('')
      setPin('')
    }
    setPinError('')
  }, [employee, open])

  const validatePin = (value: string) => {
    if (value.length !== 4) {
      setPinError('PIN must be 4 digits')
      return false
    }
    if (!/^\d{4}$/.test(value)) {
      setPinError('PIN must contain only numbers')
      return false
    }
    if (!isPinUnique(value, employee?.id)) {
      setPinError('PIN already in use')
      return false
    }
    setPinError('')
    return true
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validatePin(pin)) return
    if (!name.trim() || !department) return
    onSubmit({ name: name.trim(), department, pin })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{employee ? 'Edit Employee' : 'Add Employee'}</DialogTitle>
          <DialogDescription>
            {employee
              ? 'Update the employee information below.'
              : 'Enter the details for the new employee.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="name">Full Name</FieldLabel>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="department">Department</FieldLabel>
              <Select value={department} onValueChange={setDepartment} required>
                <SelectTrigger id="department">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="pin">PIN (4 digits)</FieldLabel>
              <Input
                id="pin"
                value={pin}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 4)
                  setPin(value)
                  if (value.length === 4) validatePin(value)
                }}
                placeholder="1234"
                maxLength={4}
                required
              />
              {pinError && (
                <p className="text-sm text-destructive">{pinError}</p>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!name.trim() || !department || !pin}>
              {employee ? 'Save Changes' : 'Add Employee'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
