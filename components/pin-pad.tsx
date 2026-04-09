"use client"

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Delete } from 'lucide-react'

interface PinPadProps {
  onSubmit: (pin: string) => void
  disabled?: boolean
  failedAttempts?: number
  isBlocked?: boolean
  userName?: string
}

export function PinPad({ onSubmit, disabled, failedAttempts = 0, isBlocked = false, userName }: PinPadProps) {
  const [pin, setPin] = useState('')

  const handleDigit = useCallback((digit: string) => {
    if (pin.length < 4 && !isBlocked) {
      const newPin = pin + digit
      setPin(newPin)
      if (newPin.length === 4) {
        onSubmit(newPin)
        // Clear after a short delay to allow feedback
        setTimeout(() => setPin(''), 500)
      }
    }
  }, [pin, onSubmit, isBlocked])

  const handleDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1))
  }, [])

  const handleClear = useCallback(() => {
    setPin('')
  }, [])

  return (
    <div className="flex flex-col items-center gap-6">
      {/* User Info */}
      {userName && (
        <div className="w-full rounded-lg bg-blue-50 p-3 text-center border border-blue-200">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Ingresando como:</span> {userName}
          </p>
        </div>
      )}

      {/* Blocked Message */}
      {isBlocked && (
        <div className="w-full rounded-lg bg-red-100 p-4 text-center">
          <p className="text-lg font-bold text-red-700">🔒 Usuario Bloqueado</p>
          <p className="text-sm text-red-600 mt-1">
            Su usuario ha sido bloqueado por múltiples intentos fallidos de contraseña. Contacte con administración para desbloquearlo.
          </p>
        </div>
      )}

      {/* Failed Attempts Warning */}
      {!isBlocked && failedAttempts > 0 && (
        <div className="w-full rounded-lg bg-yellow-100 p-3 text-center">
          <p className="text-sm font-semibold text-yellow-800">
            ⚠️ {failedAttempts} intento{failedAttempts > 1 ? 's' : ''} fallido{failedAttempts > 1 ? 's' : ''}
          </p>
          <p className="text-xs text-yellow-700 mt-1">
            3 intentos fallidos bloqueará su usuario
          </p>
        </div>
      )}

      {/* PIN Display */}
      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex h-14 w-14 items-center justify-center rounded-lg border-2 border-border bg-secondary text-2xl font-bold"
          >
            {pin[i] ? (
              <span className="h-3 w-3 rounded-full bg-primary" />
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        ))}
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
          <Button
            key={digit}
            variant="secondary"
            className="h-16 w-16 text-2xl font-semibold"
            onClick={() => handleDigit(String(digit))}
            disabled={disabled || pin.length >= 4}
          >
            {digit}
          </Button>
        ))}
        <Button
          variant="outline"
          className="h-16 w-16 text-sm"
          onClick={handleClear}
          disabled={disabled || pin.length === 0}
        >
          Clear
        </Button>
        <Button
          variant="secondary"
          className="h-16 w-16 text-2xl font-semibold"
          onClick={() => handleDigit('0')}
          disabled={disabled || pin.length >= 4}
        >
          0
        </Button>
        <Button
          variant="outline"
          className="h-16 w-16"
          onClick={handleDelete}
          disabled={disabled || pin.length === 0}
        >
          <Delete className="h-6 w-6" />
        </Button>
      </div>
    </div>
  )
}
