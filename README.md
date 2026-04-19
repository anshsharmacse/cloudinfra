<div align="center">

<!-- Animated Logo & Title -->
<img src="public/logo.png" alt="Cloud Infrastructure Dashboard" width="120" height="120" />

# ☁️ Cloud Infrastructure Dashboard

**Enterprise-Grade Infrastructure Monitoring & Management Platform**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](https://opensource.org/licenses/MIT)

<p>
  <img src="https://img.shields.io/badge/ESLint-0_Errors-brightgreen?style=flat-square" alt="ESLint" />
  <img src="https://img.shields.io/badge/APIs-9_Routes-blue?style=flat-square" alt="APIs" />
  <img src="https://img.shields.io/badge/Components-26+-purple?style=flat-square" alt="Components" />
  <img src="https://img.shields.io/badge/Models-8_Prisma-orange?style=flat-square" alt="Models" />
  <img src="https://img.shields.io/badge/Pages-7_Full_Crteal?style=flat-square" alt="Pages" />
  <img src="https://img.shields.io/badge/CSS-1632_Lines-pink?style=flat-square" alt="CSS Lines" />
</p>

<p>
  <b>Made by Ansh</b> · Production-Ready · Fully Deployable
</p>

<img src="https://img.shields.io/badge/📦_Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
<img src="https://img.shields.io/badge/▲_Vercel-Ready-000000?style=for-the-badge&logo=vercel&logoColor=white" />
<img src="https://img.shields.io/badge/🚂_Railway-Ready-0B0D0E?style=for-the-badge&logo=railway&logoColor=white" />

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Dashboard Pages](#-dashboard-pages)
- [Interactive Overlays](#-interactive-overlays)
- [Data Models](#-data-models)
- [API Reference](#-api-reference)
- [Styling System](#-styling-system)
- [Installation & Setup](#-installation--setup)
- [Deployment](#-deployment)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [Project Structure](#-project-structure)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

<div align="center">

```mermaid
mindmap
  root((Cloud Infrastructure Dashboard))
    Monitoring
      Real-time KPIs
      Throughput Charts
      Error Rate Tracking
      Latency Distribution
      Uptime Monitor
    Management
      Full CRUD Operations
      Service Catalog
      AWS Resources
      Alert Management
      Deployment Pipeline
    Infrastructure as Code
      Terraform State Viewer
      Drift Detection
      Resource Type Analysis
      Region Distribution
    Observability
      Distributed Tracing
      Waterfall Visualization
      Service Performance
      Span Analysis
    Developer Experience
      Command Palette
      Keyboard Shortcuts
      Theme System
      Settings Panel
      Live Activity Feed
```

</div>

Cloud Infrastructure Dashboard is a **comprehensive, production-ready** monitoring and management platform for AWS cloud infrastructure. Built with Next.js 16, it features 7 fully functional pages, 6 interactive overlays, 9 RESTful API routes, 8 Prisma data models, and 1632+ lines of custom CSS styling with glassmorphism, animations, and micro-interactions.

### ✨ Key Highlights

| Category | Details |
|---|---|
| 🎨 **Design** | Dark/Light themes with emerald/teal accents, Grafana-inspired |
| 🗺️ **Map** | Interactive world map with 13 AWS regions at correct geo positions |
| 📊 **Charts** | 15+ Recharts visualizations (donut, bar, line, area, pie) |
| ✏️ **CRUD** | Full Create/Read/Update/Delete for all 6 entity types |
| 🎭 **Animations** | Framer Motion throughout - 30+ animated components |
| 🌙 **Themes** | Dark, Light, System with visual preview cards |
| ♿ **A11y** | ARIA attributes, keyboard navigation, semantic HTML |
| 📱 **Responsive** | Mobile-first design, works on all screen sizes |

---

## 🚀 Features

### Full Feature Matrix

```mermaid
quadrantChart
    title Feature Complexity vs Impact
    x-axis Low Complexity --> High Complexity
    y-axis Low Impact --> High Impact
    quadrant-1 High Impact, High Complexity
    quadrant-2 High Impact, Low Complexity
    quadrant-3 Low Impact, Low Complexity
    quadrant-4 Low Impact, High Complexity
    Interactive World Map: [0.75, 0.9]
    Full CRUD Backend: [0.7, 0.85]
    Distributed Traces: [0.85, 0.8]
    Service Dependency Graph: [0.8, 0.75]
    Terraform State Viewer: [0.8, 0.7]
    Command Palette: [0.3, 0.8]
    Theme System: [0.35, 0.75]
    Live Activity Feed: [0.4, 0.65]
    Quick Deploy Action: [0.25, 0.6]
    Uptime Monitor: [0.3, 0.55]
    Keyboard Shortcuts: [0.2, 0.5]
    Settings Panel: [0.35, 0.5]
```

### Feature Breakdown by Category

#### 📊 Dashboard & Monitoring

| Feature | Description | Technology |
|---|---|---|
| KPI Cards with Sparklines | 4 real-time metric cards with inline trend lines | Recharts + Framer Motion |
| Throughput Chart | Requests/sec over time with area fill | Recharts AreaChart |
| Error Rate Chart | Error percentage with threshold line | Recharts LineChart |
| Latency Distribution | P50/P90/P99 bucket visualization | Recharts BarChart |
| Cost Breakdown Donut | 6-category cloud cost breakdown | Recharts PieChart |
| System Health Ring | SVG circular progress (97% uptime) | SVG + Framer Motion |
| Top Services by Traffic | Ranked service list with gradient bars | CSS + React |
| API Response Code Dist. | 2xx/3xx/4xx/5xx distribution | Recharts PieChart |
| Uptime Monitor | 30-day visual timeline with color coding | Framer Motion |
| Interactive World Map | 13 AWS regions on SVG world map | SVG + Framer Motion |

#### 🔧 Infrastructure Management

| Feature | Description | Technology |
|---|---|---|
| Full CRUD Operations | Add/Edit/Delete all entities | Prisma + REST API |
| Service Catalog | 8 microservices with metrics | Prisma + React |
| AWS Resource Manager | EC2, RDS, S3, Lambda, CloudFront, etc. | Prisma + REST API |
| Cost Explorer | Resource cost breakdown & analysis | Recharts + Prisma |
| Utilization Heatmap | Color-coded resource utilization | CSS Grid + React |
| Service Dependency Graph | Interactive SVG node-link graph | SVG + Framer Motion |
| Terraform State Viewer | IaC resource tracking & drift detection | Prisma + React |
| Alert Management | Create/Acknowledge/Resolve alerts | Prisma + REST API |
| Deployment Pipeline | Visual pipeline with success rates | React + Recharts |
| Quick Deploy Action | One-click deployment dropdown | React + REST API |
| Team Member Management | Add/edit/remove team members | Prisma + Sidebar |

#### 🔍 Observability

| Feature | Description | Technology |
|---|---|---|
| Distributed Tracing | 8 traces with 34 spans visualization | Prisma + React |
| Waterfall View | Color-coded span duration bars | CSS + React |
| Service Performance Table | Sortable per-service metrics | React Table |
| Trace Filters | Status/service/search filtering | React State |

#### 💅 User Experience

| Feature | Description | Technology |
|---|---|---|
| Command Palette | Global search & action launcher (`⌘K`) | cmdk + Framer Motion |
| Keyboard Shortcuts | 10+ shortcuts with overlay (`?`) | React + Framer Motion |
| Theme Toggle | Dark/Light/System with smooth transition | next-themes |
| Theme Preview Cards | Visual mini-mockups for each theme | React + CSS |
| Settings Panel | 5-section preferences panel | Framer Motion + localStorage |
| Live Activity Feed | Real-time simulated event stream | React + Framer Motion |
| Notification Panel | Alert feed with severity icons | React + Framer Motion |
| Global Search | Search across all entities | cmdk |
| Status Bar | Connection status, clock, refresh indicator | React |
| Error Boundaries | Per-page error isolation | React |
| CSV Export | Export data tables to CSV | React |

---

## 🏗️ Architecture

### System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["🖥️ Client (Browser)"]
        direction TB
        UI["React 19 UI Layer"]
        State["Zustand State Management"]
        Query["TanStack Query"]
        Theme["next-themes"]
    end

    subgraph Server["⚡ Next.js 16 Server"]
        direction TB
        Pages["App Router Pages"]
        API["API Routes"]
        Prisma["Prisma ORM"]
    end

    subgraph Database["💾 Data Layer"]
        direction TB
        SQLite["SQLite (Dev)"]
        Postgres["PostgreSQL (Prod)"]
    end

    subgraph Components["🧩 Component Library"]
        direction TB
        Pages2["7 Dashboard Pages"]
        Overlays["6 Interactive Overlays"]
        Charts["15+ Visualizations"]
        Shared["18 Shared Components"]
    end

    subgraph Styling["🎨 Styling System"]
        direction TB
        Tailwind["Tailwind CSS 4"]
        Shadcn["shadcn/ui Components"]
        Custom["1632 Lines Custom CSS"]
        Framer["Framer Motion"]
    end

    UI --> State
    UI --> Query
    UI --> Theme
    Query --> API
    API --> Prisma
    Prisma --> SQLite
    Prisma --> Postgres
    Pages --> Components
    Components --> Styling
```

### Data Flow Diagram

```mermaid
sequenceDiagram
    actor User
    participant UI as React UI
    participant API as API Route
    participant DB as Prisma/SQLite

    Note over User,DB: Read Flow (GET)
    User->>UI: Navigate to Dashboard
    UI->>API: GET /api/dashboard
    API->>DB: prisma.service.findMany()
    DB-->>API: JSON Data
    API-->>UI: { services: [...], resources: [...] }
    UI-->>User: Render Charts & KPIs

    Note over User,DB: Create Flow (POST)
    User->>UI: Click "Add Service"
    UI->>User: Show Modal Form
    User->>UI: Submit Form
    UI->>API: POST /api/services { name, status, ... }
    API->>DB: prisma.service.create()
    DB-->>API: New Service Record
    API-->>UI: 201 Created
    UI->>UI: Refresh List + Toast Notification
    UI-->>User: Updated Service List
```

### Component Hierarchy

```mermaid
flowchart TD
    App["app/page.tsx (Root)"] --> Sidebar["AppSidebar"]
    App --> Header["Page Header"]
    App --> Content["Main Content Area"]
    App --> StatusBar["StatusBar"]
    
    Sidebar --> Nav["7 Navigation Items"]
    Sidebar --> Team["Team Members CRUD"]
    Sidebar --> Brand["'Made by Ansh' ♥"]
    
    Header --> Breadcrumb["Breadcrumb Pill"]
    Header --> Clock["UTC Clock"]
    Header --> Search["Global Search"]
    Header --> QuickDeploy["Quick Deploy 🚀"]
    Header --> Settings["Settings ⚙️"]
    Header --> ThemeToggle["Theme Toggle"]
    Header --> Notifications["Notification Bell"]
    
    Content --> Dashboard["Dashboard Page"]
    Content --> Services["Services Page"]
    Content --> Infrastructure["Infrastructure Page"]
    Content --> Alerts["Alerts Page"]
    Content --> Deployments["Deployments Page"]
    Content --> Terraform["Terraform Page"]
    Content --> Traces["Traces Page"]
    
    App --> Overlays["Global Overlays"]
    Overlays --> CmdPalette["Command Palette ⌘K"]
    Overlays --> Keyboard["Keyboard Shortcuts ?"]
    Overlays --> SettingsPanel["Settings Panel"]
    Overlays --> NotifPanel["Notification Panel"]
    Overlays --> ActivityFeed["Live Activity Feed"]
```

---

## 🔧 Tech Stack

### Core Technologies

```mermaid
graph LR
    subgraph Frontend
        A[React 19] --> B[Next.js 16]
        B --> C[TypeScript 5]
        C --> D[Tailwind CSS 4]
        D --> E[shadcn/ui]
    end

    subgraph Visualization
        F[Recharts] --> G[Framer Motion]
        G --> H[SVG Maps]
    end

    subgraph Backend
        I[App Router API] --> J[Prisma ORM]
        J --> K[SQLite]
        J --> L[PostgreSQL]
    end

    subgraph State & Utils
        M[Zustand] --> N[TanStack Query]
        N --> O[date-fns]
        O --> P[cmdk]
    end
```

### Complete Dependency Table

| Package | Version | Purpose |
|---|---|---|
| `next` | 16.x | React framework with App Router |
| `react` | 19.x | UI component library |
| `typescript` | 5.x | Type-safe JavaScript |
| `tailwindcss` | 4.x | Utility-first CSS framework |
| `@prisma/client` | 6.x | Type-safe database client |
| `prisma` | 6.x | Database ORM & migrations |
| `framer-motion` | 12.x | Animation library |
| `recharts` | 2.x | Charting library |
| `zustand` | 5.x | Client state management |
| `@tanstack/react-query` | 5.x | Server state management |
| `@tanstack/react-table` | 8.x | Headless table component |
| `shadcn/ui` | latest | UI component library (60+ components) |
| `lucide-react` | 0.525.x | Icon library |
| `next-themes` | 0.4.x | Theme management |
| `cmdk` | 1.x | Command palette |
| `sonner` | 2.x | Toast notifications |
| `date-fns` | 4.x | Date formatting |
| `react-hook-form` | 7.x | Form handling |
| `zod` | 4.x | Schema validation |
| `next-auth` | 4.x | Authentication (available) |
| `sharp` | 0.34.x | Image processing |
| `@dnd-kit` | 6.x | Drag and drop |
| `class-variance-authority` | 0.7.x | Variant styling |
| `tailwind-merge` | 3.x | Class merging utility |

---

## 📄 Dashboard Pages

### Page Overview

```mermaid
flowchart LR
    D[Dashboard] --> S[Services]
    S --> I[Infrastructure]
    I --> A[Alerts]
    A --> DP[Deployments]
    DP --> T[Terraform]
    T --> TR[Traces]
    
    style D fill:#0d9488,stroke:#0f766e,color:#fff
    style S fill:#0d9488,stroke:#0f766e,color:#fff
    style I fill:#0d9488,stroke:#0f766e,color:#fff
    style A fill:#e11d48,stroke:#be123c,color:#fff
    style DP fill:#7c3aed,stroke:#6d28d9,color:#fff
    style T fill:#8b5cf6,stroke:#7c3aed,color:#fff
    style TR fill:#f59e0b,stroke:#d97706,color:#fff
```

### 1. Dashboard (Overview)

The main dashboard provides a birds-eye view of your entire infrastructure.

| Widget | Type | Description |
|---|---|---|
| KPI Cards | 4x Cards | Services count, Error Rate, Avg Latency, Uptime with sparklines |
| Throughput Chart | Area Chart | Requests per second over 24 hours |
| Error Rate Chart | Line Chart | Error percentage with threshold line |
| Latency Distribution | Bar Chart | P50/P90/P99 latency buckets |
| Cost Breakdown | Donut Chart | 6-category cloud cost analysis |
| System Health | SVG Ring | 97% circular progress with sub-stats |
| Top Services | Ranked List | Top 5 services by traffic volume |
| Response Time Dist. | Bar Chart | 6 latency bucket distribution |
| API Response Codes | Donut Chart | 2xx/3xx/4xx/5xx breakdown |
| Uptime Monitor | Timeline | 30-day uptime with incident history |
| Region Map | World Map | 13 AWS regions with animated pulses |
| System Gauges | 3x Gauges | CPU, Memory, Network utilization |
| Recent Alerts | List | Latest 5 alerts with severity |
| Recent Deployments | List | Latest 5 deployments with status |

### 2. Services

Full service catalog management with dependency visualization.

| Feature | Details |
|---|---|
| Service Cards | Status indicator, metrics, sparkline per service |
| Dependency Graph | Interactive SVG node-link with hover highlighting |
| Filters | Search, status filter (healthy/degraded/down) |
| CRUD | Add/Edit/Delete with modal forms |
| Metrics | Request rate, error rate, latency per service |

### 3. Infrastructure

AWS resource management and cost analysis.

| Feature | Details |
|---|---|
| Resource Types | EC2, RDS, S3, Lambda, CloudFront, EKS, ELB, ElastiCache |
| Cost Explorer | Donut chart with per-resource costs |
| Utilization Heatmap | Color-coded grid (green → amber → red) |
| Region Distribution | Resource count per AWS region |
| CRUD | Full create/edit/delete for all resources |

### 4. Alerts

Alert management with severity-based organization.

| Feature | Details |
|---|---|
| Severity Levels | Critical, High, Medium, Low, Info |
| Actions | Create, Acknowledge, Resolve, Delete |
| Views | List view + Timeline view |
| Distribution Chart | Severity breakdown visualization |
| Filters | Severity, status, service, search |

### 5. Deployments

Deployment tracking with pipeline visualization.

| Feature | Details |
|---|---|
| Pipeline Visual | 4-stage deployment pipeline |
| Success Rate | Chart showing deployment success percentages |
| Service Selector | Dropdown to filter by service |
| Quick Deploy | One-click deployment creation |
| History | Full deployment history with details |

### 6. Terraform State

Infrastructure as Code state management.

| Feature | Details |
|---|---|
| KPI Cards | Total, Managed, Drift Detected, Workspaces |
| Drift Detection | Alert banner for drifted resources |
| Type Breakdown | Chart of AWS resource types |
| Region Grid | Resource distribution by region |
| CRUD | Full manage for terraform states |
| Resource Types | 12 types (instance, db, s3, lambda, eks, etc.) |

### 7. Distributed Traces

OpenTelemetry-style trace visualization.

| Feature | Details |
|---|---|
| KPI Cards | Total Traces, Error Rate, Avg Duration, Services |
| Waterfall View | Expandable trace spans with color-coded bars |
| Service Table | Sortable per-service performance metrics |
| Filters | Status, service, search |
| Color Coding | OK (emerald), Error (red), Timeout (amber) |

---

## 🎭 Interactive Overlays

### Overlay System Architecture

```mermaid
flowchart TB
    subgraph Global Overlays
        CP["Command Palette<br/>⌘K / Ctrl+K"]
        KS["Keyboard Shortcuts<br/>? / Shift+/"]
        SP["Settings Panel<br/>⚙️"]
        NP["Notification Panel<br/>🔔"]
        AF["Live Activity Feed<br/>📻"]
    end

    subgraph Page Overlays
        SD["Service Detail Modal"]
        CD["CRUD Dialogs"]
        QD["Quick Deploy Dropdown"]
        DM["Delete Confirmations"]
    end

    CP -->|Search| SP
    CP -->|Navigate| Pages["Any Page"]
    KS -->|Toggle| SP
    KS -->|Open| CP
    NP -->|Click| SD
    QD -->|Submit| API["POST /api/deployments"]
```

### Command Palette (`⌘K`)

> **Global search & action launcher** - Search across all entities, navigate pages, toggle themes.

| Action | Shortcut | Description |
|---|---|---|
| Open Palette | `⌘K` / `Ctrl+K` | Launch command palette |
| Search Services | Type service name | Find and navigate to services |
| Navigate Pages | Type page name | Jump to any dashboard page |
| Toggle Theme | Type "theme" | Switch dark/light mode |

### Keyboard Shortcuts (`?`)

| Key | Action |
|---|---|
| `1` | Go to Dashboard |
| `2` | Go to Services |
| `3` | Go to Infrastructure |
| `4` | Go to Alerts |
| `5` | Go to Deployments |
| `6` | Go to Terraform |
| `7` | Go to Traces |
| `⌘K` / `Ctrl+K` | Command Palette |
| `?` / `Shift+/` | Keyboard Shortcuts |
| `⌘B` / `Ctrl+B` | Toggle Sidebar |
| `Esc` | Close overlay/modal |

### Settings Panel

| Section | Options |
|---|---|
| **Display** | Theme (Light/Dark/System), Compact mode |
| **Data Refresh** | Auto-refresh interval (5s/10s/30s/60s/Off) |
| **Notifications** | Activity feed toggle, Toast notifications toggle |
| **Layout** | Default page, Card density (Compact/Normal/Comfortable) |
| **About** | Version 2.0.0, Tech stack, "Made by Ansh" |

---

## 🗄️ Data Models

### Entity Relationship Diagram

```mermaid
erDiagram
    Service {
        string id PK
        string name
        string status
        float requestRate
        float errorRate
        float latency
        string region
        string team
        DateTime lastDeployed
    }

    AwsResource {
        string id PK
        string name
        string type
        string region
        string status
        float cost
        float utilization
        string serviceId FK
    }

    Alert {
        string id PK
        string title
        string severity
        string status
        string service
        string message
        DateTime createdAt
        DateTime resolvedAt
    }

    Deployment {
        string id PK
        string service
        string version
        string status
        string environment
        DateTime startedAt
        DateTime completedAt
    }

    MetricSnapshot {
        string id PK
        DateTime timestamp
        float throughput
        float errorRate
        float latency
    }

    TerraformState {
        string id PK
        string resourceType
        string resourceName
        string status
        string workspace
        string region
        DateTime lastApplied
    }

    TraceSpan {
        string id PK
        string traceId
        string spanId
        string parentSpanId
        string operationName
        string serviceName
        string status
        float duration
        DateTime startTime
    }

    TeamMember {
        string id PK
        string name
        string role
        string status
        string avatar
    }

    Service ||--o{ AwsResource : "has many"
    Service ||--o{ Deployment : "deployed to"
    TraceSpan }o--o{ TraceSpan : "parent-child"
```

### Model Summary Table

| Model | Fields | Relations | CRUD | API Route |
|---|---|---|---|---|
| `Service` | 10 fields | → AwsResource | ✅ | `/api/services` |
| `AwsResource` | 8 fields | ← Service | ✅ | `/api/infrastructure` |
| `Alert` | 8 fields | None | ✅ | `/api/alerts` |
| `Deployment` | 7 fields | ← Service | ✅ | `/api/deployments` |
| `MetricSnapshot` | 5 fields | None | Read | `/api/metrics` |
| `TerraformState` | 7 fields | None | ✅ | `/api/terraform` |
| `TraceSpan` | 9 fields | Self-ref | ✅ | `/api/traces` |
| `TeamMember` | 5 fields | None | ✅ | `/api/team` |

---

## 📡 API Reference

### API Routes Overview

```mermaid
flowchart LR
    subgraph "Public APIs"
        D["GET /api/dashboard<br/>Aggregate Stats"]
        M["GET /api/metrics<br/>Time Series"]
    end

    subgraph "CRUD APIs"
        S["/api/services<br/>GET POST PUT DELETE"]
        I["/api/infrastructure<br/>GET POST PUT DELETE"]
        A["/api/alerts<br/>GET POST PUT DELETE"]
        DP["/api/deployments<br/>GET POST DELETE"]
        T["/api/terraform<br/>GET POST PUT DELETE"]
        TR["/api/traces<br/>GET POST DELETE"]
        TM["/api/team<br/>GET POST PUT DELETE"]
    end

    subgraph "Auth (Available)"
        AU["NextAuth.js<br/>Ready to Enable"]
    end
```

### Endpoint Details

#### `GET /api/dashboard`

Returns aggregate dashboard statistics.

```json
{
  "totalServices": 8,
  "healthyServices": 6,
  "degradedServices": 1,
  "downServices": 1,
  "totalResources": 15,
  "activeAlerts": 10,
  "recentDeployments": 10,
  "avgUptime": 99.97
}
```

#### `GET/POST/PUT/DELETE /api/services`

Full CRUD for microservices.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/services` | List all services (supports `?status=` filter) |
| `POST` | `/api/services` | Create new service |
| `PUT` | `/api/services?id=` | Update existing service |
| `DELETE` | `/api/services?id=` | Delete service |

#### `GET/POST/PUT/DELETE /api/infrastructure`

Full CRUD for AWS resources (EC2, RDS, S3, Lambda, etc.).

#### `GET/POST/PUT/DELETE /api/alerts`

Full CRUD for alerts with severity management.

#### `GET/POST/DELETE /api/deployments`

Create and manage deployments.

#### `GET/POST/PUT/DELETE /api/terraform`

Terraform state management with drift detection.

#### `GET/POST/DELETE /api/traces`

Distributed tracing with span management.

#### `GET/POST/PUT/DELETE /api/team`

Team member management.

---

## 🎨 Styling System

### CSS Architecture

```mermaid
flowchart TB
    subgraph Foundation["Foundation Layer"]
        TW["Tailwind CSS 4<br/>Utility Classes"]
        Shadcn["shadcn/ui<br/>Component Styles"]
        Theme["CSS Variables<br/>Light/Dark/System"]
    end

    subgraph Custom["Custom Layer (1632 lines)"]
        Anim["Keyframe Animations<br/>20+ custom animations"]
        Glass["Glassmorphism<br/>backdrop-blur effects"]
        Gradient["Gradient System<br/>mesh, text, border"]
        Micro["Micro-Interactions<br/>hover, click, focus"]
        Layout["Layout Utilities<br/>scrollbar, cards, tables"]
    end

    subgraph Components["Component Styles"]
        Pages["Page Accents<br/>Per-page gradients"]
        Cards["Card System<br/>hover, enter, group"]
        Tables["Table System<br/>alternating, sticky"]
        Badges["Badge System<br/>glow, bounce"]
        Overlays["Overlay System<br/>glass, slide, fade"]
    end

    Foundation --> Custom
    Custom --> Components
```

### Custom CSS Utility Classes

| Class | Effect | Lines |
|---|---|---|
| `.glass-card` | Glassmorphism with backdrop-blur | ~15 |
| `.mesh-gradient-teal` | Teal mesh gradient background | ~10 |
| `.mesh-gradient-violet` | Violet mesh gradient background | ~10 |
| `.text-animated-gradient` | 4-stop shifting gradient text | ~12 |
| `.badge-glow-success` | Green neon glow for success badges | ~8 |
| `.badge-glow-danger` | Red neon glow for danger badges | ~8 |
| `.neon-glow-green` | Multi-layer green neon shadow | ~6 |
| `.neon-glow-amber` | Multi-layer amber neon shadow | ~6 |
| `.neon-glow-red` | Multi-layer red neon shadow | ~6 |
| `.card-hover-transition` | Hover lift + inset shadow | ~10 |
| `.card-group-hover` | Dim non-hovered siblings | ~8 |
| `.card-enter` | Fade+slide+scale entry | ~12 |
| `.card-header-gradient` | 2px gradient accent at top | ~8 |
| `.border-glow-active` | Animated gradient border | ~15 |
| `.hover-lift` | translateY(-2px) on hover | ~6 |
| `.click-scale` | scale(0.97) on click | ~5 |
| `.depth-shadow` | 5-layer graduated shadow | ~10 |
| `.gradient-divider` | Horizontal gradient line | ~8 |
| `.shimmer-text` | Moving shine animation | ~12 |
| `.loading-dots` | Three-dot bouncing loader | ~15 |
| `.skeleton-shimmer` | Loading gradient shimmer | ~10 |
| `.custom-scrollbar` | Thin styled scrollbar | ~12 |
| `.scroll-reveal` | CSS scroll-driven fade-in | ~8 |
| `.input-glow` | Teal focus ring + spread | ~8 |
| `.status-pulse-warning` | Alert pulse animation | ~10 |
| `.float-animation` | Decorative bobbing | ~8 |
| `.page-accent-terraform` | Terraform page radial glow | ~8 |
| `.page-accent-traces` | Traces page radial glow | ~8 |
| `.waterfall-bar-ok` | Emerald trace bar gradient | ~6 |
| `.waterfall-bar-error` | Red trace bar gradient | ~6 |
| `.waterfall-bar-timeout` | Amber trace bar gradient | ~6 |

### Animation Keyframes

| Animation | Duration | Easing | Usage |
|---|---|---|---|
| `shimmer` | 2s | ease-in-out | Loading states |
| `pulse-glow` | 3s | ease-in-out | Active borders |
| `float` | 3s | ease-in-out | Decorative elements |
| `spin-slow` | 8s | linear | Ring borders |
| `slideInFromBottom` | 0.35s | ease-out | List items |
| `fadeInScale` | 0.3s | spring | Card entries |
| `ping` | 1s | cubic-bezier | Live indicators |
| `gradient-shift` | 3s | ease-in-out | Text gradients |

### Theme System

```mermaid
flowchart LR
    System["System Preference"] -->|auto| ThemeProvider["next-themes Provider"]
    User["User Selection"] -->|manual| ThemeProvider
    Settings["Settings Panel"] -->|persist| LocalStorage["localStorage<br/>infra-theme"]
    
    ThemeProvider --> Dark["🌙 Dark Theme<br/>oklch dark values"]
    ThemeProvider --> Light["☀️ Light Theme<br/>oklch light values"]
    
    Dark -->|CSS vars| Components["All Components"]
    Light -->|CSS vars| Components
    
    Components --> Glass["Glassmorphism adapts<br/>to both themes"]
    Components --> Gradients["Gradient colors adjust<br/>per theme"]
    Components --> Cards["Card backgrounds<br/>theme-aware"]
```

---

## 📦 Installation & Setup

### Prerequisites

| Requirement | Version | Check |
|---|---|---|
| Node.js | >= 18.0 | `node --version` |
| npm / bun | >= 9 / >= 1 | `npm --version` |
| Git | >= 2.0 | `git --version` |

### Quick Start

```bash
# 1. Clone the repository
git clone <repository-url>
cd cloud-infrastructure-dashboard

# 2. Install dependencies
npm install

# 3. Set up database (push schema + seed data)
npm run db:setup

# 4. Start development server
npm run dev
```

The dashboard will be available at **http://localhost:3000**

### Available Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start dev server with Turbopack |
| `build` | `npm run build` | Production build (includes `prisma generate`) |
| `start` | `npm run start` | Start production server |
| `lint` | `npm run lint` | Run ESLint checks |
| `db:push` | `npm run db:push` | Push schema to database |
| `db:generate` | `npm run db:generate` | Generate Prisma client |
| `db:migrate` | `npm run db:migrate` | Run database migrations |
| `db:reset` | `npm run db:reset` | Reset database (⚠️ destructive) |
| `db:seed` | `npm run db:seed` | Seed database with demo data |
| `db:setup` | `npm run db:setup` | Push schema + seed (recommended) |

### Environment Variables

```bash
# Copy the example env file
cp .env.example .env.local

# For development (SQLite - no config needed)
# For production, choose ONE database:
DATABASE_URL="postgresql://user:pass@host:5432/cloudinfra"  # PostgreSQL
DATABASE_URL="mysql://user:pass@host:3306/cloudinfra"       # MySQL
DATABASE_URL="file:./dev.db"                                  # SQLite (default)
```

---

## 🚢 Deployment

### Deployment Options Comparison

```mermaid
flowchart TB
    subgraph Easy["🟢 Easy Deploy"]
        Vercel["Vercel<br/>Zero-config"]
        Railway["Railway<br/>One-click"]
    end

    subgraph Medium["🟡 Medium Config"]
        Docker["Docker<br/>container-compose"]
        Fly["Fly.io<br/>Dockerfile"]
    end

    subgraph Advanced["🔴 Advanced"]
        AWS["AWS EC2/ECS<br/>Full control"]
        GCP["GCP Cloud Run<br/>Full control"]
    end

    Easy -->|Recommended for| Startup["Startups & Prototypes"]
    Medium -->|Recommended for| Team["Small Teams"]
    Advanced -->|Recommended for| Enterprise["Enterprise & Production"]
```

### Deployment Matrix

| Platform | Difficulty | Database | Auto-SSL | Custom Domain | Free Tier |
|---|---|---|---|---|---|
| **Vercel** | 🟢 Easy | Supabase/Neon | ✅ | ✅ | ✅ Hobby |
| **Railway** | 🟢 Easy | Built-in | ✅ | ✅ | $5 credit |
| **Docker** | 🟡 Medium | SQLite/Postgres | Manual | Manual | ✅ |
| **Fly.io** | 🟡 Medium | Built-in | ✅ | ✅ | ✅ 3 VMs |
| **AWS ECS** | 🔴 Advanced | RDS | ✅ | ✅ | ❌ |
| **GCP Run** | 🔴 Advanced | Cloud SQL | ✅ | ✅ | ✅ Free |

### Docker Deployment (Recommended)

```bash
# Build and start with Docker Compose
docker-compose up -d

# Or build manually
docker build -t cloudinfra-dashboard .
docker run -p 3000:3000 -v cloudinfra-data:/app/data cloudinfra-dashboard
```

### Vercel + Supabase (Production)

```bash
# 1. Deploy to Vercel
npx vercel

# 2. Set environment variables on Vercel
vercel env add DATABASE_URL

# 3. Push Prisma schema to Supabase PostgreSQL
npx prisma db push

# 4. Seed production database
npx prisma db seed
```

See `DEPLOYMENT.md` for comprehensive deployment guides for all 6 platforms.

---

## ⌨️ Keyboard Shortcuts

### Complete Shortcut Reference

```mermaid
flowchart TD
    subgraph Navigation["🧭 Navigation"]
        K1["1 → Dashboard"]
        K2["2 → Services"]
        K3["3 → Infrastructure"]
        K4["4 → Alerts"]
        K5["5 → Deployments"]
        K6["6 → Terraform"]
        K7["7 → Traces"]
    end

    subgraph Actions["⚡ Actions"]
        AK["⌘K → Command Palette"]
        AS["? → Shortcuts Help"]
        AB["⌘B → Toggle Sidebar"]
    end

    subgraph General["⌨️ General"]
        AE["Esc → Close Overlay"]
        AT["Tab → Next Field"]
        ASE["Shift+Tab → Prev Field"]
        AE2["Enter → Submit/Confirm"]
    end
```

| Category | Shortcut | Action |
|---|---|---|
| **Navigation** | `1` | Go to Dashboard |
| | `2` | Go to Services |
| | `3` | Go to Infrastructure |
| | `4` | Go to Alerts |
| | `5` | Go to Deployments |
| | `6` | Go to Terraform |
| | `7` | Go to Traces |
| **Actions** | `⌘K` / `Ctrl+K` | Open Command Palette |
| | `?` / `Shift+/` | Open Keyboard Shortcuts |
| | `⌘B` / `Ctrl+B` | Toggle Sidebar |
| **General** | `Esc` | Close active overlay |
| | `Enter` | Submit form / Confirm |
| | `Tab` | Next input field |
| | `Shift+Tab` | Previous input field |

> 💡 **Tip:** Press `?` anywhere in the app to see all available shortcuts!

---

## 📁 Project Structure

```
cloud-infrastructure-dashboard/
├── 📁 prisma/
│   ├── schema.prisma              # SQLite development schema (8 models)
│   ├── schema.postgresql.prisma   # PostgreSQL production schema
│   └── seed.ts                    # Idempotent seed script (60+ records)
├── 📁 public/
│   ├── logo.png                   # App logo (1024x1024)
│   └── favicon.ico                # Multi-size favicon
├── 📁 src/
│   ├── 📁 app/
│   │   ├── layout.tsx             # Root layout with providers
│   │   ├── page.tsx               # Main dashboard entry (SPA)
│   │   └── 📁 api/
│   │       ├── route.ts           # Dashboard aggregate API
│   │       ├── services/route.ts  # Services CRUD
│   │       ├── infrastructure/route.ts  # Infrastructure CRUD
│   │       ├── alerts/route.ts    # Alerts CRUD
│   │       ├── deployments/route.ts     # Deployments CRUD
│   │       ├── team/route.ts      # Team members CRUD
│   │       ├── terraform/route.ts # Terraform state CRUD
│   │       ├── traces/route.ts    # Traces CRUD
│   │       └── metrics/route.ts   # Metrics read API
│   ├── 📁 components/
│   │   ├── 📁 dashboard/
│   │   │   ├── dashboard-page.tsx    # Main dashboard (14 widgets)
│   │   │   ├── services-page.tsx     # Service catalog + dep graph
│   │   │   ├── infrastructure-page.tsx # AWS resources
│   │   │   ├── alerts-page.tsx       # Alert management
│   │   │   ├── deployments-page.tsx  # Deployment tracking
│   │   │   ├── terraform-page.tsx    # IaC state viewer
│   │   │   ├── traces-page.tsx       # Distributed tracing
│   │   │   ├── cost-explorer.tsx     # Cost analysis
│   │   │   └── realtime-metrics.tsx  # Real-time metrics
│   │   ├── 📁 ui/                     # 60+ shadcn/ui components
│   │   ├── app-sidebar.tsx           # Navigation sidebar
│   │   ├── status-bar.tsx            # Bottom status bar
│   │   ├── command-palette.tsx       # ⌘K command palette
│   │   ├── keyboard-shortcuts-overlay.tsx # ? shortcuts
│   │   ├── settings-panel.tsx        # ⚙️ settings overlay
│   │   ├── notification-panel.tsx    # 🔔 notifications
│   │   ├── activity-feed.tsx         # 📻 live activity feed
│   │   ├── quick-deploy.tsx          # 🚀 quick deploy dropdown
│   │   ├── interactive-earth-map.tsx # 🗺️ world map
│   │   ├── service-detail-modal.tsx  # Service detail view
│   │   ├── crud-dialog.tsx           # Reusable CRUD form
│   │   ├── error-boundary.tsx        # Error boundary
│   │   ├── data-export.tsx           # CSV export
│   │   ├── global-search.tsx         # Global search
│   │   ├── theme-toggle.tsx          # Theme switcher
│   │   ├── quick-actions-menu.tsx    # Quick actions
│   │   ├── deployment-pipeline.tsx   # Pipeline visual
│   │   └── topology-map.tsx          # Topology map
│   ├── 📁 lib/
│   │   ├── db.ts                 # Prisma client (SQLite + PostgreSQL)
│   │   ├── store.ts              # Zustand global state
│   │   └── utils.ts              # Utility functions
│   └── 📁 styles/
│       └── globals.css           # 1632 lines custom CSS
├── 📄 Dockerfile                  # Multi-stage production build
├── 📄 docker-compose.yml          # Docker Compose configuration
├── 📄 vercel.json                 # Vercel deployment config
├── 📄 railway.toml                # Railway deployment config
├── 📄 .env.example                # Environment variable templates
├── 📄 package.json                # Dependencies & scripts
├── 📄 tsconfig.json               # TypeScript configuration
├── 📄 DEPLOYMENT.md               # Comprehensive deployment guide
└── 📄 README.md                   # This file
```

### File Statistics

| Category | Count | Lines (approx) |
|---|---|---|
| Dashboard Pages | 10 | ~6,000 |
| Shared Components | 18 | ~3,500 |
| UI Components (shadcn) | 60+ | ~8,000 |
| API Routes | 9 | ~1,800 |
| CSS Styles | 1 file | 1,632 |
| Prisma Schema | 2 files | ~200 |
| Seed Script | 1 file | ~400 |
| Config Files | 8+ | ~300 |
| **Total** | **~110 files** | **~22,000+** |

---

## 🗺️ Roadmap

### Development Timeline

```mermaid
gantt
    title Cloud Infrastructure Dashboard - Development Progress
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    
    section Phase 1 - Foundation
    Architecture Planning     :done, p1a, 2024-01-01, 3d
    Database Schema & Seed    :done, p1b, after p1a, 2d
    Core UI (5 Pages)         :done, p1c, after p1b, 5d
    
    section Phase 2 - Overhaul
    Rebranding & CRUD         :done, p2a, after p1c, 4d
    World Map & Docker        :done, p2b, after p2a, 3d
    Logo & Deploy Configs     :done, p2c, after p2b, 2d
    
    section Phase 3 - Features
    Terraform & Traces Pages  :done, p3a, after p2c, 3d
    Settings & Shortcuts      :done, p3b, after p3a, 2d
    Activity Feed & Deploy    :done, p3c, after p3b, 2d
    
    section Phase 4 - Polish
    Styling & Animations      :done, p4a, after p3c, 3d
    Dashboard Widgets         :done, p4b, after p4a, 2d
    Dependency Graph          :done, p4c, after p4b, 1d
    
    section Phase 5 - Next
    WebSocket Real-time       :p5a, after p4c, 5d
    Authentication (NextAuth) :p5b, after p5a, 4d
    Multi-Cloud Support       :p5c, after p5b, 6d
    E2E Tests (Playwright)    :p5d, after p5c, 3d
```

### Current Status

| Milestone | Status | Progress |
|---|---|---|
| Phase 1: Foundation | ✅ Complete | ██████████████████████ 100% |
| Phase 2: Overhaul | ✅ Complete | ██████████████████████ 100% |
| Phase 3: Features | ✅ Complete | ██████████████████████ 100% |
| Phase 4: Polish | ✅ Complete | ██████████████████████ 100% |
| Phase 5: Production | 🔵 Planned | ░░░░░░░░░░░░░░░░░░░░░ 0% |

### Planned Features

| Priority | Feature | Status | Estimated Effort |
|---|---|---|---|
| 🔴 High | WebSocket real-time updates | Planned | 5 days |
| 🔴 High | Authentication (NextAuth.js) | Planned | 4 days |
| 🟡 Medium | Multi-cloud (Azure + GCP) | Planned | 6 days |
| 🟡 Medium | Performance optimization | Planned | 3 days |
| 🟡 Medium | CI/CD pipeline config | Planned | 2 days |
| 🟢 Low | E2E tests (Playwright) | Planned | 3 days |
| 🟢 Low | i18n (Internationalization) | Planned | 3 days |
| 🟢 Low | Custom dashboard layouts | Planned | 4 days |
| 🟢 Low | API documentation (Swagger) | Planned | 2 days |

---

## 🤝 Contributing

### Development Workflow

```mermaid
flowchart LR
    Fork["Fork Repo"] --> Branch["Create Branch"]
    Branch --> Code["Write Code"]
    Code --> Lint["npm run lint"]
    Lint --> Test["Test Changes"]
    Test --> PR["Pull Request"]
    PR --> Review["Code Review"]
    Review --> Merge["Merge & Deploy"]
```

### Guidelines

1. **Code Style**: Follow existing TypeScript patterns, use `npm run lint` before committing
2. **Components**: Prefer shadcn/ui components, use existing CSS utility classes
3. **API Routes**: Follow RESTful conventions, include proper error handling
4. **Styling**: Use Tailwind utilities + existing custom CSS classes before adding new ones
5. **State**: Use Zustand for client state, TanStack Query for server state
6. **Animations**: Use Framer Motion, maintain consistent spring physics
7. **Themes**: All components must support both dark and light themes

---

## 📊 Project Statistics

### Codebase Metrics

```mermaid
xychart-beta
    title "Lines of Code by Category"
    x-axis ["Pages", "Components", "API Routes", "CSS", "Schema", "Config"]
    y-axis "Lines" 0 --> 8000
    bar [6000, 3500, 1800, 1632, 200, 300]
```

### Summary Statistics

| Metric | Value |
|---|---|
| Total Components | 26+ custom + 60+ shadcn/ui |
| Dashboard Pages | 7 (all fully functional) |
| API Routes | 9 (8 CRUD + 1 aggregate) |
| Prisma Models | 8 with indexes |
| Custom CSS Lines | 1,632 |
| Total Lines of Code | ~22,000+ |
| Seed Data Records | 60+ (8 services, 15 resources, 10 alerts, etc.) |
| AWS Regions on Map | 13 |
| Keyboard Shortcuts | 10+ |
| Interactive Overlays | 6 |
| Chart Visualizations | 15+ |
| CSS Animations | 20+ |
| Supported Themes | 3 (Dark, Light, System) |
| Deployment Platforms | 6 (Docker, Vercel, Railway, Fly.io, AWS, GCP) |
| ESLint Errors | 0 ✅ |

---

## 📜 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<div align="center">

### Made with ❤️ by Ansh

<img src="public/logo.png" alt="Cloud Infrastructure" width="40" height="40" />

**Cloud Infrastructure Dashboard** - Enterprise-Grade Infrastructure Monitoring

[Report Bug](../../issues) · [Request Feature](../../issues) · [Deploy Now](#-deployment)

</div>
