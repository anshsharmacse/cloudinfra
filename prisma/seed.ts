import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Cloud Infrastructure Dashboard...')

  // Create Services
  const services = [
    { name: 'api-gateway', displayName: 'API Gateway', description: 'Main API gateway for all services', status: 'healthy', framework: 'Quarkus', port: 8080, region: 'us-east-1', cpuUsage: 42, memoryUsage: 64, latency: 23, requestsPerSec: 1250, errorRate: 0.12, uptime: 99.97, version: '2.14.3', team: 'Platform' },
    { name: 'user-service', displayName: 'User Service', description: 'User management and authentication', status: 'healthy', framework: 'Quarkus', port: 8081, region: 'us-east-1', cpuUsage: 28, memoryUsage: 52, latency: 15, requestsPerSec: 890, errorRate: 0.05, uptime: 99.99, version: '4.1.2', team: 'Backend' },
    { name: 'payment-service', displayName: 'Payment Service', description: 'Payment processing and billing', status: 'degraded', framework: 'Quarkus', port: 8082, region: 'us-east-1', cpuUsage: 78, memoryUsage: 88, latency: 145, requestsPerSec: 420, errorRate: 0.89, uptime: 99.82, version: '3.2.1', team: 'Finance' },
    { name: 'notification-svc', displayName: 'Notification Service', description: 'Email and push notification delivery', status: 'healthy', framework: 'Quarkus', port: 8083, region: 'eu-west-1', cpuUsage: 15, memoryUsage: 34, latency: 8, requestsPerSec: 2100, errorRate: 0.02, uptime: 99.99, version: '1.8.0', team: 'Platform' },
    { name: 'analytics-engine', displayName: 'Analytics Engine', description: 'Real-time analytics and data processing', status: 'down', framework: 'Quarkus', port: 8084, region: 'ap-southeast-1', cpuUsage: 0, memoryUsage: 0, latency: 0, requestsPerSec: 0, errorRate: 100, uptime: 98.5, version: '2.0.0', team: 'Data' },
    { name: 'search-service', displayName: 'Search Service', description: 'Full-text search and indexing', status: 'healthy', framework: 'Quarkus', port: 8085, region: 'us-west-2', cpuUsage: 35, memoryUsage: 61, latency: 42, requestsPerSec: 680, errorRate: 0.08, uptime: 99.95, version: '1.5.2', team: 'Search' },
    { name: 'storage-service', displayName: 'Storage Service', description: 'File storage and CDN management', status: 'healthy', framework: 'Quarkus', port: 8086, region: 'us-east-1', cpuUsage: 22, memoryUsage: 45, latency: 12, requestsPerSec: 3400, errorRate: 0.01, uptime: 99.99, version: '3.1.0', team: 'Infrastructure' },
    { name: 'auth-service', displayName: 'Auth Service', description: 'Authentication and authorization service', status: 'healthy', framework: 'Quarkus', port: 8087, region: 'us-east-1', cpuUsage: 31, memoryUsage: 48, latency: 18, requestsPerSec: 1560, errorRate: 0.03, uptime: 99.98, version: '5.0.1', team: 'Security' },
  ]

  for (const service of services) {
    await prisma.service.upsert({
      where: { id: `svc-${service.name}` },
      update: service,
      create: { id: `svc-${service.name}`, ...service },
    })
  }
  console.log(`  ✅ ${services.length} services created`)

  // Create AWS Resources
  const resources = [
    { name: 'web-server-prod-01', type: 'EC2', instanceType: 'c5.2xlarge', region: 'us-east-1', status: 'running', cost: 153.2, cpu: 42, memory: 64, storage: 100 },
    { name: 'web-server-prod-02', type: 'EC2', instanceType: 'c5.2xlarge', region: 'us-east-1', status: 'running', cost: 153.2, cpu: 38, memory: 58, storage: 100 },
    { name: 'db-primary', type: 'RDS', instanceType: 'db.r5.2xlarge', region: 'us-east-1', status: 'running', cost: 412.8, cpu: 55, memory: 78, storage: 500 },
    { name: 'db-replica', type: 'RDS', instanceType: 'db.r5.xlarge', region: 'us-west-2', status: 'running', cost: 224.0, cpu: 32, memory: 45, storage: 500 },
    { name: 'infra-assets-bucket', type: 'S3', instanceType: 'Standard', region: 'us-east-1', status: 'running', cost: 34.2 },
    { name: 'image-processor', type: 'Lambda', instanceType: '256MB', region: 'us-east-1', status: 'running', cost: 2.3 },
    { name: 'cdn-dist', type: 'CloudFront', instanceType: 'Standard', region: 'Global', status: 'running', cost: 56.4 },
    { name: 'prod-cluster', type: 'EKS', instanceType: 'm5.2xlarge (3 nodes)', region: 'us-east-1', status: 'running', cost: 348.0, cpu: 65, memory: 72, storage: 200 },
    { name: 'api-load-balancer', type: 'ELB', instanceType: 'Application LB', region: 'us-east-1', status: 'running', cost: 22.5 },
    { name: 'redis-cache', type: 'ElastiCache', instanceType: 'cache.r5.large', region: 'us-east-1', status: 'running', cost: 89.6, cpu: 28, memory: 62 },
  ]

  for (const res of resources) {
    await prisma.awsResource.upsert({
      where: { id: `res-${res.name}` },
      update: res,
      create: { id: `res-${res.name}`, ...res },
    })
  }
  console.log(`  ✅ ${resources.length} AWS resources created`)

  // Create Alerts
  const alerts = [
    { title: 'API Gateway High Latency', description: 'P99 latency has exceeded 2000ms threshold', severity: 'critical', status: 'firing', source: 'Prometheus', service: 'api-gateway', region: 'us-east-1' },
    { title: 'Payment Service Memory Pressure', description: 'Memory usage at 88% on 2 of 4 instances', severity: 'warning', status: 'firing', source: 'CloudWatch', service: 'payment-service', region: 'us-east-1' },
    { title: 'Database Connection Pool', description: 'Connection pool at 88% capacity', severity: 'warning', status: 'acknowledged', source: 'DataDog', service: 'user-service', region: 'us-east-1' },
    { title: 'Analytics Engine Down', description: 'All health checks failing', severity: 'critical', status: 'firing', source: 'Kubernetes', service: 'analytics-engine', region: 'ap-southeast-1' },
    { title: 'SSL Certificate Renewed', description: 'SSL certificate renewed successfully', severity: 'info', status: 'resolved', source: 'ACM', service: 'cloudfront', region: 'us-east-1' },
    { title: 'Auto-scaling Triggered', description: 'Auth service scaled from 2 to 4 instances', severity: 'info', status: 'resolved', source: 'AutoScaling', service: 'auth-service', region: 'us-east-1' },
  ]

  for (const alert of alerts) {
    await prisma.alert.upsert({
      where: { id: `alert-${alert.title.toLowerCase().replace(/\s+/g, '-')}` },
      update: alert,
      create: { id: `alert-${alert.title.toLowerCase().replace(/\s+/g, '-')}`, ...alert },
    })
  }
  console.log(`  ✅ ${alerts.length} alerts created`)

  // Create Deployments
  const deployments = [
    { service: 'api-gateway', version: 'v2.14.3', environment: 'production', status: 'success', deployedBy: 'Ansh Sharma', commit: 'abc1234', description: 'Fix rate limiting bug', duration: 145 },
    { service: 'payment-service', version: 'v3.2.1', environment: 'production', status: 'success', deployedBy: 'CI/CD Pipeline', commit: 'def5678', description: 'Add Stripe webhook handler', duration: 198 },
    { service: 'notification-svc', version: 'v1.8.0', environment: 'production', status: 'in_progress', deployedBy: 'Ansh Sharma', commit: 'ghi9012', description: 'Add push notification support', duration: 0 },
    { service: 'user-service', version: 'v4.1.2', environment: 'production', status: 'failed', deployedBy: 'CI/CD Pipeline', commit: 'jkl3456', description: 'Migrate to new auth provider', duration: 312 },
    { service: 'auth-service', version: 'v5.0.1', environment: 'staging', status: 'success', deployedBy: 'Ansh Sharma', commit: 'mno7890', description: 'Implement OAuth 2.0', duration: 167 },
  ]

  for (const dep of deployments) {
    await prisma.deployment.upsert({
      where: { id: `dep-${dep.service}-${dep.version.replace(/\./g, '-')}` },
      update: dep,
      create: { id: `dep-${dep.service}-${dep.version.replace(/\./g, '-')}`, ...dep },
    })
  }
  console.log(`  ✅ ${deployments.length} deployments created`)

  // Create Team Members
  const team = [
    { name: 'Ansh Sharma', email: 'ansh@cloudinfra.io', role: 'admin', status: 'online', avatarColor: '#10b981' },
    { name: 'Sarah Chen', email: 'sarah@cloudinfra.io', role: 'engineer', status: 'online', avatarColor: '#0ea5e9' },
    { name: 'Alex Kumar', email: 'alex@cloudinfra.io', role: 'engineer', status: 'away', avatarColor: '#f59e0b' },
    { name: 'Maria Garcia', email: 'maria@cloudinfra.io', role: 'viewer', status: 'offline', avatarColor: '#ef4444' },
  ]

  for (const member of team) {
    await prisma.teamMember.upsert({
      where: { id: `team-${member.email}` },
      update: member,
      create: { id: `team-${member.email}`, ...member },
    })
  }
  console.log(`  ✅ ${team.length} team members created`)

  // Create Metric Snapshots (last 24 hours)
  const now = new Date()
  for (let i = 23; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 3600000)
    const hour = timestamp.getHours()
    const isPeak = hour >= 8 && hour <= 18
    await prisma.metricSnapshot.create({
      data: {
        timestamp,
        totalRequests: Math.floor((isPeak ? 25000 + Math.random() * 15000 : 5000 + Math.random() * 10000)),
        totalErrors: Math.floor(Math.random() * 50),
        avgLatency: Math.floor(10 + Math.random() * 40),
        p99Latency: Math.floor(80 + Math.random() * 200),
        cpuAvg: Math.floor(30 + Math.random() * 40),
        memoryAvg: Math.floor(50 + Math.random() * 25),
        activeConnections: Math.floor(2000 + Math.random() * 1500),
      },
    })
  }
  console.log(`  ✅ 24 metric snapshots created`)

  // Create Terraform States
  const terraformStates = [
    { resourceType: 'aws_instance', resourceName: 'web-server-prod-01', address: 'aws_instance.web_prod_01', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Ansh Sharma', workspace: 'production' },
    { resourceType: 'aws_instance', resourceName: 'web-server-prod-02', address: 'aws_instance.web_prod_02', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Ansh Sharma', workspace: 'production' },
    { resourceType: 'aws_db_instance', resourceName: 'db-primary', address: 'aws_db_instance.primary', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: true, appliedBy: 'CI/CD Pipeline', workspace: 'production' },
    { resourceType: 'aws_db_instance', resourceName: 'db-replica', address: 'aws_db_instance.replica', status: 'managed', provider: 'aws', region: 'us-west-2', driftDetected: false, appliedBy: 'CI/CD Pipeline', workspace: 'production' },
    { resourceType: 'aws_s3_bucket', resourceName: 'infra-assets-bucket', address: 'aws_s3_bucket.assets', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Ansh Sharma', workspace: 'production' },
    { resourceType: 'aws_lambda_function', resourceName: 'image-processor', address: 'aws_lambda_function.img_processor', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Ansh Sharma', workspace: 'production' },
    { resourceType: 'aws_cloudfront_distribution', resourceName: 'cdn-dist', address: 'aws_cloudfront_distribution.main', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Sarah Chen', workspace: 'production' },
    { resourceType: 'aws_eks_cluster', resourceName: 'prod-cluster', address: 'aws_eks_cluster.prod', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: true, appliedBy: 'Ansh Sharma', workspace: 'production' },
    { resourceType: 'aws_elb', resourceName: 'api-load-balancer', address: 'aws_elb.api_lb', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'CI/CD Pipeline', workspace: 'production' },
    { resourceType: 'aws_elasticache_cluster', resourceName: 'redis-cache', address: 'aws_elasticache_cluster.redis', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Alex Kumar', workspace: 'production' },
    { resourceType: 'aws_security_group', resourceName: 'prod-sg-web', address: 'aws_security_group.web', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: true, appliedBy: 'Ansh Sharma', workspace: 'production' },
    { resourceType: 'aws_iam_role', resourceName: 'eks-node-role', address: 'aws_iam_role.eks_nodes', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Sarah Chen', workspace: 'production' },
    { resourceType: 'aws_instance', resourceName: 'staging-server-01', address: 'aws_instance.staging_01', status: 'planned', provider: 'aws', region: 'us-east-2', driftDetected: false, appliedBy: 'Ansh Sharma', workspace: 'staging' },
    { resourceType: 'aws_rds_snapshot', resourceName: 'db-backup-dec', address: 'aws_db_snapshot.dec_backup', status: 'removed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'CI/CD Pipeline', workspace: 'production' },
    { resourceType: 'aws_sns_topic', resourceName: 'alerts-topic', address: 'aws_sns_topic.alerts', status: 'managed', provider: 'aws', region: 'us-east-1', driftDetected: false, appliedBy: 'Maria Garcia', workspace: 'production' },
  ]

  for (const state of terraformStates) {
    await prisma.terraformState.upsert({
      where: { id: `tf-${state.address.replace(/[.]/g, '-')}` },
      update: state,
      create: { id: `tf-${state.address.replace(/[.]/g, '-')}`, ...state },
    })
  }
  console.log(`  ✅ ${terraformStates.length} terraform states created`)

  // Create Trace Spans (5 complete traces with multiple spans each)
  const baseTime = new Date(now.getTime() - 1800000) // 30 min ago

  const traceGroups = [
    {
      traceId: 'trace-aa001',
      spans: [
        { spanId: 'span-001', parentSpanId: '', serviceName: 'api-gateway', operationName: 'GET /api/v1/users', status: 'ok', duration: 245, kind: 'SERVER' },
        { spanId: 'span-002', parentSpanId: 'span-001', serviceName: 'user-service', operationName: 'getUserList', status: 'ok', duration: 89, kind: 'CLIENT' },
        { spanId: 'span-003', parentSpanId: 'span-002', serviceName: 'user-service', operationName: 'DB.query users', status: 'ok', duration: 42, kind: 'CLIENT' },
        { spanId: 'span-004', parentSpanId: 'span-001', serviceName: 'auth-service', operationName: 'validateToken', status: 'ok', duration: 15, kind: 'CLIENT' },
      ],
    },
    {
      traceId: 'trace-aa002',
      spans: [
        { spanId: 'span-101', parentSpanId: '', serviceName: 'api-gateway', operationName: 'POST /api/v1/payments', status: 'error', duration: 1820, kind: 'SERVER' },
        { spanId: 'span-102', parentSpanId: 'span-101', serviceName: 'payment-service', operationName: 'processPayment', status: 'error', duration: 1650, kind: 'CLIENT' },
        { spanId: 'span-103', parentSpanId: 'span-102', serviceName: 'payment-service', operationName: 'Stripe.charge', status: 'error', duration: 1420, kind: 'CLIENT' },
        { spanId: 'span-104', parentSpanId: 'span-101', serviceName: 'auth-service', operationName: 'validateToken', status: 'ok', duration: 12, kind: 'CLIENT' },
        { spanId: 'span-105', parentSpanId: 'span-101', serviceName: 'notification-svc', operationName: 'sendAlert', status: 'ok', duration: 85, kind: 'PRODUCER' },
      ],
    },
    {
      traceId: 'trace-aa003',
      spans: [
        { spanId: 'span-201', parentSpanId: '', serviceName: 'api-gateway', operationName: 'GET /api/v1/analytics', status: 'timeout', duration: 5000, kind: 'SERVER' },
        { spanId: 'span-202', parentSpanId: 'span-201', serviceName: 'analytics-engine', operationName: 'aggregateMetrics', status: 'timeout', duration: 4900, kind: 'CLIENT' },
        { spanId: 'span-203', parentSpanId: 'span-202', serviceName: 'analytics-engine', operationName: 'Redis.get cache', status: 'ok', duration: 3, kind: 'CLIENT' },
      ],
    },
    {
      traceId: 'trace-aa004',
      spans: [
        { spanId: 'span-301', parentSpanId: '', serviceName: 'api-gateway', operationName: 'GET /api/v1/search', status: 'ok', duration: 156, kind: 'SERVER' },
        { spanId: 'span-302', parentSpanId: 'span-301', serviceName: 'search-service', operationName: 'fullTextSearch', status: 'ok', duration: 120, kind: 'CLIENT' },
        { spanId: 'span-303', parentSpanId: 'span-302', serviceName: 'search-service', operationName: 'Elasticsearch.query', status: 'ok', duration: 95, kind: 'CLIENT' },
        { spanId: 'span-304', parentSpanId: 'span-301', serviceName: 'auth-service', operationName: 'validateToken', status: 'ok', duration: 11, kind: 'CLIENT' },
      ],
    },
    {
      traceId: 'trace-aa005',
      spans: [
        { spanId: 'span-401', parentSpanId: '', serviceName: 'api-gateway', operationName: 'PUT /api/v1/users/profile', status: 'ok', duration: 310, kind: 'SERVER' },
        { spanId: 'span-402', parentSpanId: 'span-401', serviceName: 'user-service', operationName: 'updateProfile', status: 'ok', duration: 185, kind: 'CLIENT' },
        { spanId: 'span-403', parentSpanId: 'span-402', serviceName: 'user-service', operationName: 'DB.update users', status: 'ok', duration: 68, kind: 'CLIENT' },
        { spanId: 'span-404', parentSpanId: 'span-402', serviceName: 'storage-service', operationName: 'uploadAvatar', status: 'ok', duration: 92, kind: 'CLIENT' },
        { spanId: 'span-405', parentSpanId: 'span-401', serviceName: 'auth-service', operationName: 'validateToken', status: 'ok', duration: 14, kind: 'CLIENT' },
        { spanId: 'span-406', parentSpanId: 'span-401', serviceName: 'notification-svc', operationName: 'sendWelcome', status: 'ok', duration: 28, kind: 'PRODUCER' },
      ],
    },
    {
      traceId: 'trace-aa006',
      spans: [
        { spanId: 'span-501', parentSpanId: '', serviceName: 'api-gateway', operationName: 'POST /api/v1/auth/login', status: 'ok', duration: 178, kind: 'SERVER' },
        { spanId: 'span-502', parentSpanId: 'span-501', serviceName: 'auth-service', operationName: 'authenticate', status: 'ok', duration: 125, kind: 'CLIENT' },
        { spanId: 'span-503', parentSpanId: 'span-502', serviceName: 'auth-service', operationName: 'bcrypt.verify', status: 'ok', duration: 45, kind: 'INTERNAL' },
        { spanId: 'span-504', parentSpanId: 'span-502', serviceName: 'auth-service', operationName: 'JWT.sign', status: 'ok', duration: 2, kind: 'INTERNAL' },
      ],
    },
    {
      traceId: 'trace-aa007',
      spans: [
        { spanId: 'span-601', parentSpanId: '', serviceName: 'api-gateway', operationName: 'DELETE /api/v1/files/old', status: 'ok', duration: 520, kind: 'SERVER' },
        { spanId: 'span-602', parentSpanId: 'span-601', serviceName: 'storage-service', operationName: 'deleteFiles', status: 'ok', duration: 480, kind: 'CLIENT' },
        { spanId: 'span-603', parentSpanId: 'span-602', serviceName: 'storage-service', operationName: 'S3.deleteObjects', status: 'ok', duration: 420, kind: 'CLIENT' },
        { spanId: 'span-604', parentSpanId: 'span-602', serviceName: 'storage-service', operationName: 'CDN.invalidate', status: 'ok', duration: 35, kind: 'CLIENT' },
      ],
    },
    {
      traceId: 'trace-aa008',
      spans: [
        { spanId: 'span-701', parentSpanId: '', serviceName: 'api-gateway', operationName: 'GET /api/v1/notifications', status: 'ok', duration: 88, kind: 'SERVER' },
        { spanId: 'span-702', parentSpanId: 'span-701', serviceName: 'notification-svc', operationName: 'getNotifications', status: 'ok', duration: 52, kind: 'CLIENT' },
        { spanId: 'span-703', parentSpanId: 'span-702', serviceName: 'notification-svc', operationName: 'Redis.get user_notifs', status: 'ok', duration: 4, kind: 'CLIENT' },
        { spanId: 'span-704', parentSpanId: 'span-701', serviceName: 'auth-service', operationName: 'validateToken', status: 'ok', duration: 10, kind: 'CLIENT' },
      ],
    },
  ]

  let totalSpans = 0
  for (let t = 0; t < traceGroups.length; t++) {
    const group = traceGroups[t]
    const traceStart = new Date(baseTime.getTime() + t * 180000) // 3 min apart
    for (const span of group.spans) {
      await prisma.traceSpan.create({
        data: {
          traceId: group.traceId,
          spanId: span.spanId,
          parentSpanId: span.parentSpanId,
          serviceName: span.serviceName,
          operationName: span.operationName,
          status: span.status,
          duration: span.duration,
          kind: span.kind,
          startTime: new Date(traceStart.getTime() + Math.random() * 5000),
          attributes: '{}',
        },
      })
      totalSpans++
    }
  }
  console.log(`  ✅ ${traceGroups.length} traces (${totalSpans} spans) created`)

  console.log('\n🎉 Seeding complete!')
  console.log('   Run the app with: npm run dev')
  console.log('   Or in production: npm start')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
