'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Network } from 'lucide-react'

interface TopologyNode {
  id: string
  label: string
  type: 'gateway' | 'service' | 'database' | 'cache' | 'queue'
  x: number
  y: number
  status: 'healthy' | 'degraded' | 'down'
}

interface TopologyEdge {
  from: string
  to: string
  label: string
  protocol: string
}

const nodes: TopologyNode[] = [
  // Client layer
  { id: 'clients', label: 'Clients', type: 'gateway', x: 400, y: 30, status: 'healthy' },
  // Edge layer
  { id: 'cloudfront', label: 'CloudFront CDN', type: 'gateway', x: 400, y: 90, status: 'healthy' },
  { id: 'alb', label: 'Application LB', type: 'gateway', x: 400, y: 160, status: 'healthy' },
  { id: 'api-gateway', label: 'API Gateway', type: 'service', x: 400, y: 230, status: 'healthy' },
  // Service layer
  { id: 'auth-service', label: 'Auth Service', type: 'service', x: 150, y: 320, status: 'healthy' },
  { id: 'user-service', label: 'User Service', type: 'service', x: 400, y: 320, status: 'degraded' },
  { id: 'payment-service', label: 'Payment Service', type: 'service', x: 650, y: 320, status: 'healthy' },
  { id: 'notification-svc', label: 'Notification Svc', type: 'service', x: 150, y: 410, status: 'healthy' },
  { id: 'search-service', label: 'Search Service', type: 'service', x: 650, y: 410, status: 'healthy' },
  // Data layer
  { id: 'postgres', label: 'PostgreSQL', type: 'database', x: 250, y: 510, status: 'healthy' },
  { id: 'redis', label: 'Redis Cache', type: 'cache', x: 400, y: 510, status: 'healthy' },
  { id: 'elasticsearch', label: 'Elasticsearch', type: 'database', x: 550, y: 510, status: 'healthy' },
  { id: 's3', label: 'S3 Storage', type: 'database', x: 680, y: 510, status: 'healthy' },
  { id: 'sqs', label: 'SQS Queue', type: 'queue', x: 150, y: 510, status: 'healthy' },
]

const edges: TopologyEdge[] = [
  { from: 'clients', to: 'cloudfront', label: 'HTTPS', protocol: 'https' },
  { from: 'cloudfront', to: 'alb', label: 'HTTPS', protocol: 'https' },
  { from: 'alb', to: 'api-gateway', label: 'HTTP/2', protocol: 'http2' },
  { from: 'api-gateway', to: 'auth-service', label: 'gRPC', protocol: 'grpc' },
  { from: 'api-gateway', to: 'user-service', label: 'gRPC', protocol: 'grpc' },
  { from: 'api-gateway', to: 'payment-service', label: 'gRPC', protocol: 'grpc' },
  { from: 'auth-service', to: 'redis', label: 'TCP', protocol: 'tcp' },
  { from: 'auth-service', to: 'postgres', label: 'SQL', protocol: 'sql' },
  { from: 'user-service', to: 'postgres', label: 'SQL', protocol: 'sql' },
  { from: 'user-service', to: 'redis', label: 'TCP', protocol: 'tcp' },
  { from: 'payment-service', to: 'postgres', label: 'SQL', protocol: 'sql' },
  { from: 'notification-svc', to: 'sqs', label: 'SQS', protocol: 'sqs' },
  { from: 'notification-svc', to: 'redis', label: 'TCP', protocol: 'tcp' },
  { from: 'search-service', to: 'elasticsearch', label: 'HTTP', protocol: 'http' },
  { from: 'search-service', to: 'redis', label: 'TCP', protocol: 'tcp' },
]

function getNodeColor(type: TopologyNode['type'], status: TopologyNode['status']) {
  if (status === 'down') return { fill: '#ef4444', stroke: '#dc2626', text: '#fef2f2' }
  if (status === 'degraded') return { fill: '#f59e0b', stroke: '#d97706', text: '#fffbeb' }
  switch (type) {
    case 'gateway': return { fill: 'oklch(0.7 0.15 200)', stroke: 'oklch(0.6 0.15 200)', text: '#f0f9ff' }
    case 'service': return { fill: 'oklch(0.65 0.19 160)', stroke: 'oklch(0.55 0.19 160)', text: '#ecfdf5' }
    case 'database': return { fill: 'oklch(0.7 0.15 85)', stroke: 'oklch(0.6 0.15 85)', text: '#fffbeb' }
    case 'cache': return { fill: 'oklch(0.65 0.2 350)', stroke: 'oklch(0.55 0.2 350)', text: '#fff1f2' }
    case 'queue': return { fill: 'oklch(0.65 0.15 270)', stroke: 'oklch(0.55 0.15 270)', text: '#faf5ff' }
    default: return { fill: '#64748b', stroke: '#475569', text: '#f8fafc' }
  }
}

function getEdgeColor(protocol: string) {
  switch (protocol) {
    case 'grpc': return '#10b981'
    case 'sql': return '#f59e0b'
    case 'https': return '#38bdf8'
    case 'http2': return '#38bdf8'
    case 'http': return '#94a3b8'
    case 'tcp': return '#a78bfa'
    case 'sqs': return '#f472b6'
    default: return '#64748b'
  }
}

export function TopologyMap() {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Network className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Network Topology</CardTitle>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <div className="h-2 w-2 rounded-full bg-emerald-500 status-dot-healthy" />
                Healthy
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <div className="h-2 w-2 rounded-full bg-amber-500 status-dot-degraded" />
                Degraded
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <div className="h-2 w-2 rounded-full bg-red-500 status-dot-down" />
                Down
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <svg viewBox="0 0 800 580" className="w-full min-w-[600px] h-auto" style={{ maxHeight: '500px' }}>
              <defs>
                <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="#475569" opacity="0.5" />
                </marker>
                {edges.map((e, i) => {
                  const color = getEdgeColor(e.protocol)
                  return (
                    <marker key={`marker-${i}`} id={`arrow-${i}`} markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
                      <polygon points="0 0, 8 3, 0 6" fill={color} opacity="0.7" />
                    </marker>
                  )
                })}
                <filter id="glow">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Edges */}
              {edges.map((edge, idx) => {
                const from = nodeMap.get(edge.from)
                const to = nodeMap.get(edge.to)
                if (!from || !to) return null

                const color = getEdgeColor(edge.protocol)
                const midX = (from.x + to.x) / 2
                const midY = (from.y + to.y) / 2

                return (
                  <g key={`edge-${idx}`}>
                    <line
                      x1={from.x}
                      y1={from.y + 16}
                      x2={to.x}
                      y2={to.y - 16}
                      stroke={color}
                      strokeWidth={1.5}
                      strokeOpacity={0.4}
                      strokeDasharray={edge.protocol === 'grpc' ? '6 3' : 'none'}
                      markerEnd={`url(#arrow-${idx})`}
                    />
                    <text
                      x={midX + (from.x < to.x ? -30 : 30)}
                      y={midY - 5}
                      fill="#94a3b8"
                      fontSize="8"
                      fontFamily="monospace"
                      textAnchor="middle"
                      opacity={0.6}
                    >
                      {edge.label}
                    </text>
                  </g>
                )
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const colors = getNodeColor(node.type, node.status)
                const nodeWidth = Math.max(node.label.length * 7 + 20, 100)

                return (
                  <motion.g
                    key={node.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: node.y * 0.0005 }}
                  >
                    <rect
                      x={node.x - nodeWidth / 2}
                      y={node.y - 14}
                      width={nodeWidth}
                      height={28}
                      rx={6}
                      fill={colors.fill}
                      stroke={colors.stroke}
                      strokeWidth={1.5}
                      filter={node.status === 'down' ? 'url(#glow)' : undefined}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      fill={colors.text}
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="system-ui, sans-serif"
                      textAnchor="middle"
                    >
                      {node.label}
                    </text>
                    {node.status === 'degraded' && (
                      <circle cx={node.x + nodeWidth / 2 - 2} cy={node.y - 10} r={4} fill="#f59e0b">
                        <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </motion.g>
                )
              })}

              {/* Layer labels */}
              <text x="20" y="35" fill="#475569" fontSize="9" fontWeight="500" opacity="0.5">CLIENT</text>
              <text x="20" y="95" fill="#475569" fontSize="9" fontWeight="500" opacity="0.5">EDGE</text>
              <text x="20" y="165" fill="#475569" fontSize="9" fontWeight="500" opacity="0.5">LOAD BALANCING</text>
              <text x="20" y="235" fill="#475569" fontSize="9" fontWeight="500" opacity="0.5">GATEWAY</text>
              <text x="20" y="325" fill="#475569" fontSize="9" fontWeight="500" opacity="0.5">SERVICES</text>
              <text x="20" y="515" fill="#475569" fontSize="9" fontWeight="500" opacity="0.5">DATA</text>
            </svg>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
