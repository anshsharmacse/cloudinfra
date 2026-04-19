'use client'

import { useCallback } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

interface ExportButtonProps {
  data: Record<string, unknown>[]
  filename: string
  label?: string
}

function convertToCSV(data: Record<string, unknown>[]): string {
  if (data.length === 0) return ''
  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const cell = row[header]
          const cellStr = cell === null || cell === undefined ? '' : String(cell)
          if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`
          }
          return cellStr
        })
        .join(',')
    ),
  ]
  return csvRows.join('\n')
}

function downloadCSV(csvContent: string, filename: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}-${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function DataExportButton({ data, filename, label = 'Export CSV' }: ExportButtonProps) {
  const { toast } = useToast()

  const handleExport = useCallback(() => {
    try {
      const csvContent = convertToCSV(data)
      downloadCSV(csvContent, filename)
      toast({
        title: 'Export Complete',
        description: `${filename}.csv has been downloaded.`,
      })
    } catch {
      toast({
        title: 'Export Failed',
        description: 'An error occurred while exporting data.',
        variant: 'destructive',
      })
    }
  }, [data, filename, toast])

  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8 text-xs gap-1.5"
      onClick={handleExport}
    >
      <Download className="h-3.5 w-3.5" />
      {label}
    </Button>
  )
}

export function exportServicesCSV(services: Record<string, unknown>[]) {
  const csvContent = convertToCSV(services)
  downloadCSV(csvContent, 'cloudinfra-services')
}

export function exportInfrastructureCSV(resources: Record<string, unknown>[]) {
  const csvContent = convertToCSV(resources)
  downloadCSV(csvContent, 'cloudinfra-infrastructure')
}

export function exportAlertsCSV(alerts: Record<string, unknown>[]) {
  const csvContent = convertToCSV(alerts)
  downloadCSV(csvContent, 'cloudinfra-alerts')
}

export function exportDeploymentsCSV(deployments: Record<string, unknown>[]) {
  const csvContent = convertToCSV(deployments)
  downloadCSV(csvContent, 'cloudinfra-deployments')
}
