"use client"

import { useEffect } from 'react'
import { format } from 'date-fns'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { CheckCircle, LogIn, LogOut } from 'lucide-react'
import type { Employee, AttendanceAction } from '@/lib/types'

interface CheckConfirmationProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employee: Employee | null
  action: AttendanceAction | null
  timestamp: string | null
}

export function CheckConfirmation({
  open,
  onOpenChange,
  employee,
  action,
  timestamp,
}: CheckConfirmationProps) {
  // Auto-close after 3 seconds
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        onOpenChange(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [open, onOpenChange])

  if (!employee || !action || !timestamp) return null

  const isCheckIn = action === 'check-in'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20">
            <CheckCircle className="h-8 w-8 text-success" />
          </div>
          <DialogTitle className="text-center text-2xl">
            {isCheckIn ? 'Checked In' : 'Checked Out'}
          </DialogTitle>
          <DialogDescription className="text-center text-base">
            Successfully registered
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2">
            {isCheckIn ? (
              <LogIn className="h-5 w-5 text-success" />
            ) : (
              <LogOut className="h-5 w-5 text-primary" />
            )}
            <span className="text-lg font-medium">{employee.name}</span>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold tabular-nums">
              {format(new Date(timestamp), 'HH:mm:ss')}
            </p>
            <p className="text-sm text-muted-foreground">
              {format(new Date(timestamp), 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
