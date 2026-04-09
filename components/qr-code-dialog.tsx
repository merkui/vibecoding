"use client"

import { QRCodeSVG } from 'qrcode.react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Employee } from '@/lib/types'

interface QRCodeDialogProps {
  employee: Employee | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function QRCodeDialog({ employee, open, onOpenChange }: QRCodeDialogProps) {
  if (!employee) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{employee.name}</DialogTitle>
          <DialogDescription>
            Scan this QR code to check in or out.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="rounded-lg bg-white p-4">
            <QRCodeSVG
              value={employee.qrValue}
              size={200}
              level="H"
              includeMargin={false}
            />
          </div>
          <p className="text-center text-sm text-muted-foreground">
            ID: <code className="rounded bg-muted px-2 py-0.5">{employee.qrValue}</code>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
