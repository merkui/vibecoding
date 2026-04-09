"use client"

import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { Button } from '@/components/ui/button'
import { Camera, CameraOff } from 'lucide-react'

interface QrScannerProps {
  onScan: (value: string) => void
  disabled?: boolean
}

export function QrScanner({ onScan, disabled }: QrScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const lastScanRef = useRef<string>('')

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  const startScanning = async () => {
    setError(null)
    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          // Prevent duplicate scans
          if (decodedText !== lastScanRef.current) {
            lastScanRef.current = decodedText
            onScan(decodedText)
            // Reset after a delay
            setTimeout(() => {
              lastScanRef.current = ''
            }, 2000)
          }
        },
        () => {} // Ignore errors during scanning
      )
      setIsScanning(true)
    } catch (err) {
      setError('Unable to access camera. Please check permissions.')
      console.error('QR Scanner error:', err)
    }
  }

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
      scannerRef.current = null
    }
    setIsScanning(false)
  }

  const toggleScanning = () => {
    if (isScanning) {
      stopScanning()
    } else {
      startScanning()
    }
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        id="qr-reader"
        className="h-64 w-64 overflow-hidden rounded-lg bg-secondary"
        style={{ display: isScanning ? 'block' : 'none' }}
      />
      
      {!isScanning && (
        <div className="flex h-64 w-64 flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary">
          <Camera className="mb-2 h-12 w-12 text-muted-foreground" />
          <p className="text-center text-sm text-muted-foreground">
            Click Start to scan<br />employee QR code
          </p>
        </div>
      )}

      {error && (
        <p className="text-center text-sm text-destructive">{error}</p>
      )}

      <Button
        variant={isScanning ? 'destructive' : 'default'}
        onClick={toggleScanning}
        disabled={disabled}
        className="w-full max-w-[256px]"
      >
        {isScanning ? (
          <>
            <CameraOff className="mr-2 h-4 w-4" />
            Stop Scanner
          </>
        ) : (
          <>
            <Camera className="mr-2 h-4 w-4" />
            Start Scanner
          </>
        )}
      </Button>
    </div>
  )
}
