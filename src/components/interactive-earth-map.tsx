'use client'

import { useState, useCallback, useMemo } from 'react'
import { useTheme } from 'next-themes'

// --- Types ---
export interface RegionData {
  name: string
  label: string
  status: 'active' | 'standby' | 'inactive'
  instances: number
  load: number
  cost: number
  lat: number
  lng: number
}

export interface InteractiveEarthMapProps {
  regions: RegionData[]
  className?: string
  onRegionClick?: (region: RegionData) => void
  selectedRegion?: string | null
  showLegend?: boolean
}

// --- Constants ---
const MAP_WIDTH = 1000
const MAP_HEIGHT = 500

// Convert lat/lng to SVG coordinates (equirectangular projection)
function geoToSVG(lat: number, lng: number): [number, number] {
  const x = ((lng + 180) / 360) * MAP_WIDTH
  const y = ((90 - lat) / 180) * MAP_HEIGHT
  return [x, y]
}

// Convert an array of [lng, lat] pairs to SVG path string
function coordsToPath(coords: [number, number][]): string {
  return coords.map(([lng, lat], i) => {
    const [x, y] = geoToSVG(lat, lng)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ') + ' Z'
}

// --- Simplified Continent Path Data [lng, lat] ---
const continents: { name: string; paths: [number, number][][] }[] = [
  {
    name: 'North America',
    paths: [
      // Mainland
      [
        [-130, 52], [-125, 55], [-123, 60], [-130, 62], [-140, 60],
        [-148, 61], [-152, 58], [-160, 60], [-165, 62], [-168, 65],
        [-165, 70], [-160, 72], [-140, 70], [-130, 70], [-120, 72],
        [-110, 72], [-100, 73], [-95, 72], [-88, 72], [-82, 70],
        [-78, 68], [-72, 65], [-65, 62], [-58, 52], [-55, 48],
        [-60, 46], [-65, 44], [-68, 42], [-70, 42], [-72, 40],
        [-75, 38], [-76, 36], [-78, 34], [-80, 32], [-81, 30],
        [-82, 28], [-83, 26], [-85, 28], [-88, 30], [-90, 29],
        [-92, 28], [-94, 28], [-96, 26], [-98, 25], [-100, 24],
        [-102, 23], [-105, 22], [-108, 22], [-110, 24], [-112, 24],
        [-114, 26], [-116, 28], [-118, 32], [-120, 34], [-122, 36],
        [-123, 38], [-124, 40], [-124, 42], [-124, 46], [-126, 48],
        [-128, 50], [-130, 52],
      ],
      // Central America
      [
        [-98, 22], [-96, 18], [-94, 16], [-92, 14], [-90, 14],
        [-88, 14], [-86, 13], [-84, 10], [-82, 9], [-80, 8],
        [-78, 8], [-78, 10], [-80, 10], [-82, 12], [-84, 14],
        [-86, 16], [-88, 18], [-90, 20], [-92, 20], [-94, 20],
        [-96, 20], [-98, 22],
      ],
      // Greenland
      [
        [-55, 60], [-50, 62], [-45, 65], [-40, 68], [-35, 72],
        [-30, 75], [-25, 78], [-20, 80], [-22, 82], [-30, 83],
        [-40, 83], [-45, 82], [-50, 80], [-53, 78], [-55, 75],
        [-58, 72], [-60, 68], [-58, 64], [-55, 60],
      ],
    ],
  },
  {
    name: 'South America',
    paths: [
      [
        [-80, 10], [-78, 8], [-76, 8], [-74, 8], [-72, 10],
        [-70, 12], [-68, 11], [-65, 10], [-62, 10], [-60, 8],
        [-56, 6], [-52, 4], [-50, 2], [-48, 0], [-46, -2],
        [-44, -4], [-40, -6], [-38, -8], [-36, -10], [-35, -12],
        [-36, -16], [-38, -18], [-40, -20], [-42, -22], [-44, -24],
        [-46, -24], [-48, -28], [-50, -30], [-52, -32], [-54, -34],
        [-56, -36], [-58, -38], [-62, -40], [-64, -42], [-66, -44],
        [-68, -46], [-68, -50], [-70, -52], [-72, -52], [-74, -50],
        [-72, -46], [-70, -42], [-72, -38], [-74, -34], [-72, -28],
        [-72, -24], [-70, -18], [-70, -14], [-72, -10], [-75, -8],
        [-76, -4], [-78, -2], [-80, 0], [-78, 2], [-76, 4],
        [-78, 6], [-80, 8], [-80, 10],
      ],
    ],
  },
  {
    name: 'Europe',
    paths: [
      // Mainland
      [
        [-10, 36], [-8, 38], [-10, 40], [-10, 42], [-8, 44],
        [-2, 44], [0, 46], [2, 48], [-2, 50], [-5, 52],
        [-3, 54], [0, 56], [5, 56], [6, 58], [10, 56],
        [12, 54], [14, 54], [16, 56], [18, 58], [20, 58],
        [22, 60], [24, 62], [26, 64], [28, 66], [30, 68],
        [32, 70], [30, 72], [25, 72], [20, 70], [15, 68],
        [10, 66], [5, 64], [0, 62], [-5, 62], [-5, 58],
        [-8, 56], [-10, 54], [-10, 50], [-8, 48], [-10, 46],
        [-10, 44], [-10, 42], [-10, 36],
      ],
      // Scandinavia
      [
        [5, 58], [8, 60], [10, 62], [12, 64], [14, 66],
        [16, 68], [18, 70], [20, 70], [22, 68], [24, 66],
        [26, 64], [24, 62], [22, 60], [20, 58], [18, 56],
        [16, 56], [14, 54], [12, 54], [10, 56], [8, 58],
        [5, 58],
      ],
      // UK/Ireland
      [
        [-10, 50], [-6, 50], [-5, 52], [-4, 54], [-5, 56],
        [-6, 58], [-8, 58], [-10, 56], [-8, 54], [-10, 52],
        [-10, 50],
      ],
      // Iceland
      [
        [-24, 64], [-22, 65], [-18, 66], [-14, 66], [-14, 64],
        [-16, 63], [-18, 63], [-20, 63], [-22, 63], [-24, 64],
      ],
    ],
  },
  {
    name: 'Africa',
    paths: [
      [
        [-16, 34], [-14, 32], [-12, 30], [-10, 30], [-8, 28],
        [-4, 28], [0, 26], [4, 24], [8, 22], [10, 20],
        [12, 18], [14, 16], [16, 14], [18, 12], [20, 10],
        [22, 8], [24, 6], [28, 4], [32, 2], [36, 0],
        [38, -2], [40, -4], [42, -6], [44, -8], [42, -12],
        [40, -16], [38, -18], [36, -20], [34, -24], [32, -28],
        [30, -32], [28, -34], [26, -34], [24, -32], [22, -30],
        [20, -28], [18, -28], [16, -26], [14, -24], [12, -22],
        [12, -18], [14, -14], [16, -10], [18, -6], [16, -2],
        [14, 0], [12, 2], [10, 4], [8, 4], [6, 2],
        [4, 4], [2, 6], [0, 6], [-2, 8], [-4, 8],
        [-8, 6], [-10, 6], [-14, 8], [-16, 10], [-18, 12],
        [-16, 16], [-16, 18], [-16, 20], [-18, 22], [-18, 24],
        [-16, 26], [-14, 28], [-16, 30], [-16, 34],
      ],
      // Madagascar
      [
        [44, -12], [46, -14], [48, -16], [50, -20], [50, -24],
        [48, -26], [46, -24], [44, -20], [44, -16], [44, -12],
      ],
    ],
  },
  {
    name: 'Asia',
    paths: [
      // Main continental mass
      [
        [30, 72], [40, 74], [50, 76], [60, 76], [70, 74],
        [80, 72], [90, 72], [100, 72], [110, 72], [120, 70],
        [130, 68], [140, 66], [150, 64], [160, 62], [170, 60],
        [175, 58], [180, 56], [180, 52], [175, 50], [170, 48],
        [165, 46], [160, 44], [155, 42], [150, 40], [145, 38],
        [140, 36], [135, 34], [130, 32], [125, 30], [122, 26],
        [120, 24], [118, 22], [116, 20], [114, 18], [112, 16],
        [110, 14], [108, 12], [106, 10], [104, 8], [102, 6],
        [100, 4], [100, 2], [98, 4], [96, 6], [94, 8],
        [92, 10], [90, 14], [88, 18], [86, 20], [84, 22],
        [82, 20], [80, 18], [78, 16], [76, 14], [74, 12],
        [72, 14], [70, 18], [68, 20], [66, 22], [64, 24],
        [62, 26], [60, 28], [58, 26], [56, 24], [54, 22],
        [52, 20], [50, 22], [48, 24], [46, 26], [44, 28],
        [42, 30], [40, 32], [38, 34], [36, 36], [34, 38],
        [32, 40], [30, 42], [28, 44], [28, 48], [30, 50],
        [28, 52], [26, 54], [24, 56], [22, 58], [20, 58],
        [22, 60], [24, 62], [26, 64], [28, 66], [30, 68],
        [30, 72],
      ],
      // Japan
      [
        [130, 30], [132, 32], [134, 34], [136, 36], [138, 38],
        [140, 40], [142, 42], [144, 44], [142, 44], [140, 42],
        [138, 38], [136, 36], [134, 34], [132, 32], [130, 30],
      ],
      // Sri Lanka
      [
        [80, 8], [82, 8], [82, 6], [80, 6], [80, 8],
      ],
      // Indonesia/SE Asian Islands (simplified)
      [
        [96, 4], [98, 2], [102, 0], [106, -2], [108, -4],
        [112, -6], [114, -8], [118, -8], [120, -6], [122, -8],
        [126, -6], [128, -4], [130, -2], [128, 0], [124, 2],
        [120, 2], [116, 2], [112, 4], [108, 4], [104, 4],
        [100, 4], [96, 4],
      ],
      // Borneo
      [
        [108, 4], [110, 6], [114, 6], [118, 4], [118, 0],
        [116, -2], [114, -4], [112, -2], [110, 0], [108, 2],
        [108, 4],
      ],
      // Philippines (simplified)
      [
        [118, 8], [120, 10], [122, 12], [124, 14], [126, 14],
        [126, 12], [124, 10], [122, 8], [120, 6], [118, 8],
      ],
    ],
  },
  {
    name: 'Australia',
    paths: [
      // Mainland
      [
        [114, -12], [116, -14], [120, -14], [124, -14], [128, -14],
        [130, -12], [132, -12], [136, -12], [138, -14], [140, -16],
        [142, -14], [144, -14], [146, -16], [148, -18], [150, -20],
        [152, -22], [154, -24], [154, -28], [152, -30], [150, -32],
        [148, -34], [146, -38], [144, -38], [142, -38], [140, -36],
        [138, -34], [136, -34], [134, -32], [132, -32], [130, -30],
        [128, -28], [126, -26], [124, -28], [122, -30], [120, -32],
        [118, -34], [116, -34], [114, -32], [114, -30], [114, -28],
        [114, -26], [114, -24], [114, -22], [114, -20], [114, -16],
        [114, -12],
      ],
      // Tasmania
      [
        [144, -40], [146, -40], [148, -42], [148, -44], [146, -44],
        [144, -42], [144, -40],
      ],
      // New Zealand (simplified)
      [
        [168, -36], [170, -38], [172, -40], [174, -42], [176, -44],
        [178, -46], [176, -46], [174, -44], [172, -42], [170, -40],
        [168, -38], [166, -36], [168, -36],
      ],
    ],
  },
]

// Default AWS regions
export const defaultRegions: RegionData[] = [
  { name: 'us-east-1', label: 'N. Virginia', status: 'active', instances: 18, load: 67, cost: 4280, lat: 37.5, lng: -79.4 },
  { name: 'us-east-2', label: 'Ohio', status: 'standby', instances: 2, load: 5, cost: 320, lat: 40, lng: -82.9 },
  { name: 'us-west-1', label: 'N. California', status: 'standby', instances: 1, load: 3, cost: 180, lat: 38.9, lng: -122.3 },
  { name: 'us-west-2', label: 'Oregon', status: 'active', instances: 8, load: 42, cost: 1890, lat: 45.5, lng: -122.7 },
  { name: 'eu-west-1', label: 'Ireland', status: 'active', instances: 6, load: 35, cost: 1240, lat: 53.3, lng: -6.3 },
  { name: 'eu-west-2', label: 'London', status: 'standby', instances: 2, load: 8, cost: 410, lat: 51.5, lng: -0.1 },
  { name: 'eu-central-1', label: 'Frankfurt', status: 'standby', instances: 0, load: 0, cost: 0, lat: 50.1, lng: 8.7 },
  { name: 'eu-north-1', label: 'Stockholm', status: 'inactive', instances: 0, load: 0, cost: 0, lat: 59.3, lng: 18.1 },
  { name: 'ap-southeast-1', label: 'Singapore', status: 'active', instances: 4, load: 28, cost: 860, lat: 1.3, lng: 103.8 },
  { name: 'ap-southeast-2', label: 'Sydney', status: 'active', instances: 3, load: 22, cost: 720, lat: -33.9, lng: 151.2 },
  { name: 'ap-northeast-1', label: 'Tokyo', status: 'active', instances: 5, load: 38, cost: 1100, lat: 35.7, lng: 139.7 },
  { name: 'ap-south-1', label: 'Mumbai', status: 'standby', instances: 1, load: 6, cost: 150, lat: 19.1, lng: 72.9 },
  { name: 'sa-east-1', label: 'São Paulo', status: 'inactive', instances: 0, load: 0, cost: 0, lat: -23.5, lng: -46.6 },
]

// --- Component ---
export function InteractiveEarthMap({
  regions = defaultRegions,
  className = '',
  onRegionClick,
  selectedRegion = null,
  showLegend = true,
}: InteractiveEarthMapProps) {
  const { resolvedTheme } = useTheme()
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(selectedRegion)

  const isDark = resolvedTheme === 'dark'

  // Connection lines between active regions
  const connectionLines = useMemo(() => {
    const active = regions.filter(r => r.status === 'active')
    const lines: { from: [number, number]; to: [number, number]; key: string }[] = []
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const from = geoToSVG(active[i].lat, active[i].lng)
        const to = geoToSVG(active[j].lat, active[j].lng)
        lines.push({
          from,
          to,
          key: `${active[i].name}-${active[j].name}`,
        })
      }
    }
    return lines
  }, [regions])

  const handleRegionClick = useCallback((region: RegionData) => {
    setSelected(prev => prev === region.name ? null : region.name)
    onRegionClick?.(region)
  }, [onRegionClick])

  const getStatusColor = (status: RegionData['status']) => {
    switch (status) {
      case 'active': return isDark ? '#10b981' : '#059669'
      case 'standby': return isDark ? '#94a3b8' : '#64748b'
      case 'inactive': return isDark ? '#475569' : '#94a3b8'
    }
  }

  const getDotSize = (region: RegionData) => {
    if (region.status === 'inactive') return 3
    if (region.status === 'standby') return 4
    return Math.max(5, Math.min(9, 4 + region.instances * 0.3))
  }

  const continentFill = isDark ? 'oklch(0.22 0.01 260)' : 'oklch(0.88 0.01 260)'
  const continentStroke = isDark ? 'oklch(0.30 0.01 260)' : 'oklch(0.80 0.01 260)'
  const oceanFill = isDark
    ? 'url(#oceanGradientDark)'
    : 'url(#oceanGradientLight)'
  const gridStroke = isDark ? 'oklch(0.28 0.005 260)' : 'oklch(0.88 0.005 260)'

  const activeColor = isDark ? '#10b981' : '#059669'
  const glowColor = isDark ? '#10b98180' : '#05966960'

  return (
    <div className={`w-full ${className}`}>
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-auto"
        style={{ borderRadius: '0.5rem' }}
      >
        <defs>
          {/* Ocean gradient - light */}
          <linearGradient id="oceanGradientLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(0.92 0.02 220)" />
            <stop offset="50%" stopColor="oklch(0.90 0.03 230)" />
            <stop offset="100%" stopColor="oklch(0.88 0.02 240)" />
          </linearGradient>
          {/* Ocean gradient - dark */}
          <linearGradient id="oceanGradientDark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(0.14 0.02 240)" />
            <stop offset="50%" stopColor="oklch(0.12 0.025 250)" />
            <stop offset="100%" stopColor="oklch(0.10 0.02 260)" />
          </linearGradient>
          {/* Glow filter for active dots */}
          <filter id="glowActive" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Selected glow */}
          <filter id="glowSelected" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Subtle glow for connection lines */}
          <filter id="lineGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ocean background */}
        <rect
          x={0} y={0}
          width={MAP_WIDTH} height={MAP_HEIGHT}
          fill={oceanFill}
          rx={8} ry={8}
        />

        {/* Grid lines (latitude) */}
        {[-60, -30, 0, 30, 60].map(lat => {
          const y = ((90 - lat) / 180) * MAP_HEIGHT
          return (
            <line
              key={`lat-${lat}`}
              x1={0} y1={y}
              x2={MAP_WIDTH} y2={y}
              stroke={gridStroke}
              strokeWidth={0.3}
              strokeDasharray={isDark ? '2,6' : '1,4'}
            />
          )
        })}

        {/* Grid lines (longitude) */}
        {[-120, -60, 0, 60, 120].map(lng => {
          const x = ((lng + 180) / 360) * MAP_WIDTH
          return (
            <line
              key={`lng-${lng}`}
              x1={x} y1={0}
              x2={x} y2={MAP_HEIGHT}
              stroke={gridStroke}
              strokeWidth={0.3}
              strokeDasharray={isDark ? '2,6' : '1,4'}
            />
          )
        })}

        {/* Equator */}
        <line
          x1={0} y1={MAP_HEIGHT / 2}
          x2={MAP_WIDTH} y2={MAP_HEIGHT / 2}
          stroke={isDark ? 'oklch(0.35 0.01 260)' : 'oklch(0.75 0.01 260)'}
          strokeWidth={0.4}
          strokeDasharray="4,4"
        />

        {/* Continents */}
        {continents.map(continent =>
          continent.paths.map((path, i) => (
            <path
              key={`${continent.name}-${i}`}
              d={coordsToPath(path)}
              fill={continentFill}
              stroke={continentStroke}
              strokeWidth={0.5}
              strokeLinejoin="round"
            />
          ))
        )}

        {/* Connection lines between active regions */}
        <g filter="url(#lineGlow)">
          {connectionLines.map(line => (
            <line
              key={line.key}
              x1={line.from[0]}
              y1={line.from[1]}
              x2={line.to[0]}
              y2={line.to[1]}
              stroke={isDark ? 'oklch(0.45 0.12 160 / 0.25)' : 'oklch(0.55 0.12 160 / 0.2)'}
              strokeWidth={0.8}
              strokeDasharray="4,8"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-24"
                dur="3s"
                repeatCount="indefinite"
              />
            </line>
          ))}
        </g>

        {/* Region dots */}
        {regions.map(region => {
          const [cx, cy] = geoToSVG(region.lat, region.lng)
          const dotSize = getDotSize(region)
          const isActive = region.status === 'active'
          const isHovered = hoveredRegion === region.name
          const isSelected = selected === region.name
          const color = getStatusColor(region.status)
          const showTooltip = isHovered || isSelected

          return (
            <g
              key={region.name}
              onMouseEnter={() => setHoveredRegion(region.name)}
              onMouseLeave={() => setHoveredRegion(null)}
              onClick={() => handleRegionClick(region)}
              style={{ cursor: 'pointer' }}
            >
              {/* Pulse ring for active regions */}
              {isActive && (
                <>
                  <circle
                    cx={cx} cy={cy}
                    r={dotSize + 4}
                    fill="none"
                    stroke={color}
                    strokeWidth={1}
                    opacity={0.4}
                  >
                    <animate
                      attributeName="r"
                      from={dotSize + 2}
                      to={dotSize + 12}
                      dur="2s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.5"
                      to="0"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle
                    cx={cx} cy={cy}
                    r={dotSize + 2}
                    fill="none"
                    stroke={color}
                    strokeWidth={0.8}
                    opacity={0.3}
                  >
                    <animate
                      attributeName="r"
                      from={dotSize + 4}
                      to={dotSize + 16}
                      dur="2.5s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.3"
                      to="0"
                      dur="2.5s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </>
              )}

              {/* Selection ring */}
              {isSelected && (
                <circle
                  cx={cx} cy={cy}
                  r={dotSize + 8}
                  fill="none"
                  stroke={activeColor}
                  strokeWidth={1.5}
                  opacity={0.6}
                  filter="url(#glowSelected)"
                />
              )}

              {/* Outer glow for active dots */}
              {isActive && (
                <circle
                  cx={cx} cy={cy}
                  r={dotSize + 1}
                  fill={glowColor}
                  filter="url(#glowActive)"
                />
              )}

              {/* Main dot */}
              <circle
                cx={cx} cy={cy}
                r={isHovered ? dotSize + 2 : isSelected ? dotSize + 1 : dotSize}
                fill={color}
                opacity={isActive ? 1 : region.status === 'standby' ? 0.7 : 0.4}
                style={{ transition: 'r 0.2s ease, opacity 0.2s ease' }}
              />

              {/* Inner bright center for active dots */}
              {isActive && (
                <circle
                  cx={cx} cy={cy}
                  r={dotSize * 0.4}
                  fill="white"
                  opacity={0.6}
                />
              )}

              {/* Tooltip */}
              {showTooltip && (
                <g>
                  {/* Tooltip background */}
                  <rect
                    x={cx - 72}
                    y={cy - dotSize - 78}
                    width={144}
                    height={68}
                    rx={6}
                    ry={6}
                    fill={isDark ? 'oklch(0.18 0.01 260)' : 'oklch(0.98 0 0)'}
                    stroke={isDark ? 'oklch(0.30 0.01 260)' : 'oklch(0.85 0 0)'}
                    strokeWidth={0.8}
                    opacity={0.95}
                  />
                  {/* Tooltip arrow */}
                  <polygon
                    points={`${cx - 4},${cy - dotSize - 12} ${cx + 4},${cy - dotSize - 12} ${cx},${cy - dotSize - 6}`}
                    fill={isDark ? 'oklch(0.18 0.01 260)' : 'oklch(0.98 0 0)'}
                    stroke={isDark ? 'oklch(0.30 0.01 260)' : 'oklch(0.85 0 0)'}
                    strokeWidth={0.8}
                  />
                  {/* Region name */}
                  <text
                    x={cx} y={cy - dotSize - 58}
                    textAnchor="middle"
                    fill={isDark ? '#f1f5f9' : '#0f172a'}
                    fontSize={9}
                    fontWeight={600}
                    fontFamily="system-ui, sans-serif"
                  >
                    {region.label}
                  </text>
                  {/* Region ID */}
                  <text
                    x={cx} y={cy - dotSize - 46}
                    textAnchor="middle"
                    fill={isDark ? '#94a3b8' : '#64748b'}
                    fontSize={7.5}
                    fontFamily="ui-monospace, monospace"
                  >
                    {region.name}
                  </text>
                  {/* Status line */}
                  <text
                    x={cx} y={cy - dotSize - 32}
                    textAnchor="middle"
                    fill={color}
                    fontSize={7.5}
                    fontFamily="system-ui, sans-serif"
                  >
                    {region.status === 'active' && `${region.instances} instances · ${region.load}% load`}
                    {region.status === 'standby' && 'Standby mode'}
                    {region.status === 'inactive' && 'Inactive'}
                  </text>
                  {/* Cost line */}
                  {region.cost > 0 && (
                    <text
                      x={cx} y={cy - dotSize - 20}
                      textAnchor="middle"
                      fill={isDark ? '#94a3b8' : '#64748b'}
                      fontSize={7.5}
                      fontFamily="ui-monospace, monospace"
                    >
                      ${region.cost.toLocaleString()}/mo
                    </text>
                  )}
                </g>
              )}
            </g>
          )
        })}
      </svg>

      {/* Legend */}
      {showLegend && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 px-1">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-[11px] text-muted-foreground font-medium">Active</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-slate-400" />
            <span className="text-[11px] text-muted-foreground font-medium">Standby</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-slate-500 opacity-40" />
            <span className="text-[11px] text-muted-foreground font-medium">Inactive</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground">
              {regions.filter(r => r.status === 'active').length} active · {regions.length} total
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
