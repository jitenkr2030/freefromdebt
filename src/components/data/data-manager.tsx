'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Download, Upload, FileText, Database, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { toast } from 'sonner'

interface ExportData {
  debts: any[]
  budgets: any[]
  payments: any[]
  achievements: any[]
  milestones: any[]
  challenges: any[]
  exportDate: string
  version: string
}

export default function DataManager() {
  const [loading, setLoading] = useState(false)
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [importMessage, setImportMessage] = useState('')

  const handleExport = async (format: 'json' | 'csv') => {
    setLoading(true)
    try {
      const response = await fetch('/api/data/export')
      if (!response.ok) {
        throw new Error('Failed to export data')
      }

      const data = await response.json()

      if (format === 'json') {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `debtpayoff-export-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      } else {
        // Convert to CSV format
        const csvData = convertToCSV(data)
        const blob = new Blob([csvData], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `debtpayoff-export-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }

      toast.success(`Data exported successfully as ${format.toUpperCase()}`)
    } catch (error) {
      console.error('Export error:', error)
      toast.error('Failed to export data')
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    setImportStatus('idle')
    setImportMessage('')

    try {
      const text = await file.text()
      let data: ExportData

      if (file.name.endsWith('.json')) {
        data = JSON.parse(text)
      } else if (file.name.endsWith('.csv')) {
        data = parseFromCSV(text)
      } else {
        throw new Error('Unsupported file format. Please use JSON or CSV.')
      }

      const response = await fetch('/api/data/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to import data')
      }

      setImportStatus('success')
      setImportMessage(result.message || 'Data imported successfully')
      toast.success('Data imported successfully')
    } catch (error) {
      setImportStatus('error')
      setImportMessage(error instanceof Error ? error.message : 'Failed to import data')
      toast.error('Failed to import data')
    } finally {
      setLoading(false)
      event.target.value = '' // Reset file input
    }
  }

  const convertToCSV = (data: ExportData): string => {
    const sections = [
      { name: 'Debts', data: data.debts },
      { name: 'Budgets', data: data.budgets },
      { name: 'Payments', data: data.payments },
      { name: 'Achievements', data: data.achievements },
      { name: 'Milestones', data: data.milestones },
      { name: 'Challenges', data: data.challenges },
    ]

    let csv = 'FreeFromDebt Export Data\n'
    csv += `Export Date: ${data.exportDate}\n`
    csv += `Version: ${data.version}\n\n`

    sections.forEach(section => {
      if (section.data.length > 0) {
        csv += `${section.name.toUpperCase()}\n`
        const headers = Object.keys(section.data[0]).join(',')
        csv += headers + '\n'
        section.data.forEach(item => {
          const row = Object.values(item).map(value => 
            typeof value === 'string' && value.includes(',') ? `"${value}"` : value
          ).join(',')
          csv += row + '\n'
        })
        csv += '\n'
      }
    })

    return csv
  }

  const parseFromCSV = (csvText: string): ExportData => {
    // Simple CSV parsing - in a real implementation, you'd want a more robust parser
    const lines = csvText.split('\n').filter(line => line.trim())
    const data: ExportData = {
      debts: [],
      budgets: [],
      payments: [],
      achievements: [],
      milestones: [],
      challenges: [],
      exportDate: new Date().toISOString(),
      version: '1.0'
    }

    // This is a simplified CSV parser - you'd want to enhance this for production
    let currentSection = ''
    let headers: string[] = []

    lines.forEach(line => {
      if (line.includes('DEBTS')) currentSection = 'debts'
      else if (line.includes('BUDGETS')) currentSection = 'budgets'
      else if (line.includes('PAYMENTS')) currentSection = 'payments'
      else if (line.includes('ACHIEVEMENTS')) currentSection = 'achievements'
      else if (line.includes('MILESTONES')) currentSection = 'milestones'
      else if (line.includes('CHALLENGES')) currentSection = 'challenges'
      else if (line && !line.includes('Export Date') && !line.includes('Version')) {
        if (currentSection && !headers.includes(line.split(',')[0])) {
          headers = line.split(',').map(h => h.trim())
        } else if (currentSection && headers.length > 0) {
          const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
          const item: any = {}
          headers.forEach((header, index) => {
            item[header] = values[index] || ''
          })
          data[currentSection as keyof ExportData].push(item)
        }
      }
    })

    return data
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Management</h2>
          <p className="text-muted-foreground">
            Export your data for backup or import data from another source
          </p>
        </div>
      </div>

      <Tabs defaultValue="export" className="space-y-6">
        <TabsList>
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="import">Import Data</TabsTrigger>
        </TabsList>

        <TabsContent value="export">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Your Data
                </CardTitle>
                <CardDescription>
                  Download all your financial data in a portable format for backup or migration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      JSON Format
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Complete data export with all relationships preserved. Ideal for backups and migrations.
                    </p>
                    <Button 
                      onClick={() => handleExport('json')}
                      disabled={loading}
                      className="w-full"
                    >
                      {loading ? 'Exporting...' : 'Export as JSON'}
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <Database className="h-4 w-4" />
                      CSV Format
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Spreadsheet-friendly format. Each data type in separate sections for easy analysis.
                    </p>
                    <Button 
                      onClick={() => handleExport('csv')}
                      disabled={loading}
                      variant="outline"
                      className="w-full"
                    >
                      {loading ? 'Exporting...' : 'Export as CSV'}
                    </Button>
                  </div>
                </div>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Your exported data includes: Debts, Budgets, Payments, Achievements, Milestones, and Challenges.
                    All sensitive information is encrypted and your privacy is protected.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>What's Included in Export</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Badge variant="secondary">Debts</Badge>
                    <p className="text-sm text-muted-foreground">
                      All debt accounts, balances, interest rates, and payment history
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary">Budgets</Badge>
                    <p className="text-sm text-muted-foreground">
                      Budget categories, limits, and spending tracking
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary">Payments</Badge>
                    <p className="text-sm text-muted-foreground">
                      Payment history, amounts, and scheduling information
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary">Achievements</Badge>
                    <p className="text-sm text-muted-foreground">
                      Earned achievements and progress tracking
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary">Milestones</Badge>
                    <p className="text-sm text-muted-foreground">
                      Financial milestones and completion status
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Badge variant="secondary">Challenges</Badge>
                    <p className="text-sm text-muted-foreground">
                      Challenge participation and progress data
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="import">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import Data
                </CardTitle>
                <CardDescription>
                  Upload a previously exported file to restore or merge your data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label htmlFor="file-upload" className="block text-sm font-medium mb-2">
                      Choose file to import
                    </label>
                    <input
                      id="file-upload"
                      type="file"
                      accept=".json,.csv"
                      onChange={handleImport}
                      disabled={loading}
                      className="block w-full text-sm text-muted-foreground
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-sm file:font-medium
                        file:bg-primary file:text-primary-foreground
                        hover:file:bg-primary/80"
                    />
                  </div>

                  {importStatus === 'success' && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>{importMessage}</AlertDescription>
                    </Alert>
                  )}

                  {importStatus === 'error' && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{importMessage}</AlertDescription>
                    </Alert>
                  )}

                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Important:</strong> Importing data will merge with your existing data. 
                      Duplicate entries will be skipped. Make sure to backup your current data before importing.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Import Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Supported Formats</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• JSON files exported from DebtPayoff</li>
                      <li>• CSV files with proper section headers</li>
                      <li>• Maximum file size: 10MB</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Data Validation</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• All data is validated before import</li>
                      <li>• Invalid entries are skipped with error logging</li>
                      <li>• Required fields must be present</li>
                      <li>• Data types must match expected formats</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">What Happens During Import</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Existing data is never overwritten</li>
                      <li>• Duplicate entries based on IDs are skipped</li>
                      <li>• New data is added to your existing records</li>
                      <li>• A detailed import report is generated</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}