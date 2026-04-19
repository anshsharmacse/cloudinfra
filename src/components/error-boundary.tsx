'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { motion } from 'framer-motion'

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center justify-center min-h-[400px] p-8"
        >
          {/* Error illustration */}
          <div className="relative mb-8">
            <div className="h-24 w-24 rounded-full bg-red-500/10 flex items-center justify-center">
              <div className="h-16 w-16 rounded-full bg-red-500/15 flex items-center justify-center">
                <AlertTriangle className="h-8 w-8 text-red-500" />
              </div>
            </div>
            {/* Pulse rings */}
            <div className="absolute inset-0 h-24 w-24 rounded-full border-2 border-red-500/20 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-2 h-20 w-20 rounded-full border-2 border-red-500/10 animate-ping" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
          </div>

          {/* Error text */}
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Something went wrong
          </h3>
          <p className="text-sm text-muted-foreground text-center max-w-md mb-2">
            An unexpected error occurred while rendering this section. This could be a temporary issue.
          </p>
          {this.state.error && (
            <div className="mt-2 mb-6 px-4 py-2.5 rounded-lg bg-red-500/5 border border-red-500/10 max-w-lg w-full">
              <p className="text-xs font-mono text-red-400/80 break-all line-clamp-3">
                {this.state.error.message}
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={this.handleRetry}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.reload()}
              className="gap-2"
            >
              <Home className="h-4 w-4" />
              Reload Page
            </Button>
          </div>

          {/* Subtle footer */}
          <p className="text-[10px] text-muted-foreground/50 mt-8">
            Error ID: {this.state.error?.message?.slice(0, 8).replace(/\s/g, '') || 'unknown'}
          </p>
        </motion.div>
      )
    }

    return this.props.children
  }
}
