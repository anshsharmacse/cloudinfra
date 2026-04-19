'use client'

import { useState, type ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

export interface CrudDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  mode: 'create' | 'edit' | 'delete'
  loading?: boolean
  onSubmit?: () => Promise<void> | void
  onDelete?: () => Promise<void> | void
  children: ReactNode
  submitLabel?: string
  deleteLabel?: string
}

export function CrudDialog({
  open,
  onOpenChange,
  title,
  description,
  mode,
  loading = false,
  onSubmit,
  onDelete,
  children,
  submitLabel,
  deleteLabel,
}: CrudDialogProps) {
  const [internalLoading, setInternalLoading] = useState(false)

  const isDelete = mode === 'delete'
  const isLoading = loading || internalLoading

  const handleSubmit = async () => {
    if (isDelete) return
    if (onSubmit) {
      setInternalLoading(true)
      try {
        await onSubmit()
      } finally {
        setInternalLoading(false)
      }
    }
  }

  const handleDelete = async () => {
    if (!isDelete || !onDelete) return
    setInternalLoading(true)
    try {
      await onDelete()
    } finally {
      setInternalLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !isLoading && onOpenChange(v)}>
      <DialogContent className="sm:max-w-[480px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">
            {isDelete ? `Delete ${title}` : mode === 'edit' ? `Edit ${title}` : `Add ${title}`}
          </DialogTitle>
          {description && (
            <DialogDescription className="text-xs">{description}</DialogDescription>
          )}
        </DialogHeader>

        {isDelete ? (
          <>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete this {title.toLowerCase()}? This action cannot be undone.
            </p>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
                {deleteLabel || 'Delete'}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <div className="grid gap-4 py-1">{children}</div>
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
                {submitLabel || (mode === 'edit' ? 'Save Changes' : 'Create')}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export interface FormFieldProps {
  label: string
  required?: boolean
  children: ReactNode
  className?: string
}

export function FormField({ label, required, children, className = '' }: FormFieldProps) {
  return (
    <div className={`grid gap-1.5 ${className}`}>
      <label className="text-xs font-medium text-foreground">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
