"use client"

import { useState } from 'react'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup, Field, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { useSettings } from '@/hooks/use-settings'
import { useEmployees } from '@/hooks/use-employees'
import { useLocalStorage } from '@/hooks/use-local-storage'
import { useToast } from '@/hooks/use-toast'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Settings, Clock, Trash2, AlertTriangle } from 'lucide-react'

export default function SettingsPage() {
  const { settings, isLoaded: settingsLoaded, updateSettings } = useSettings()
  const { isLoaded: employeesLoaded } = useEmployees()
  const [, setEmployees] = useLocalStorage<unknown[]>('employees', [])
  const [, setAttendance] = useLocalStorage<unknown[]>('attendance', [])
  const { toast } = useToast()

  const [lateThreshold, setLateThreshold] = useState(settings.lateThreshold)
  const [showResetDialog, setShowResetDialog] = useState(false)

  const isLoaded = settingsLoaded && employeesLoaded

  const handleSaveSettings = () => {
    updateSettings({ lateThreshold })
    toast({
      title: 'Settings saved',
      description: 'Your settings have been updated successfully.',
    })
  }

  const handleResetData = () => {
    setEmployees([])
    setAttendance([])
    setShowResetDialog(false)
    toast({
      title: 'Data reset',
      description: 'All employee and attendance data has been cleared.',
    })
    // Reload to reset state
    window.location.reload()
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
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Settings className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Settings</h1>
            <p className="text-sm text-muted-foreground">Configure your check-in system</p>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Attendance Settings
              </CardTitle>
              <CardDescription>
                Configure thresholds and rules for attendance tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="lateThreshold">Late Arrival Threshold</FieldLabel>
                  <Input
                    id="lateThreshold"
                    type="time"
                    value={lateThreshold}
                    onChange={(e) => setLateThreshold(e.target.value)}
                    className="max-w-xs"
                  />
                  <p className="text-sm text-muted-foreground">
                    Employees checking in after this time will be marked as late
                  </p>
                </Field>
              </FieldGroup>
              <Button onClick={handleSaveSettings} className="mt-4">
                Save Settings
              </Button>
            </CardContent>
          </Card>

          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Destructive actions that cannot be undone
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">Reset All Data</p>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete all employees and attendance records.
                      This action cannot be undone.
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => setShowResetDialog(true)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Reset Data
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <AlertDialog open={showResetDialog} onOpenChange={setShowResetDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete all employee data and attendance records.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleResetData}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Yes, Reset Everything
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  )
}
