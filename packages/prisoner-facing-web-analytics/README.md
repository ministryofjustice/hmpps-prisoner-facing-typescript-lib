# Prisoner Facing Web Analytics 

A client library for sending both PFS Web Analytics and HMPPS Audit events to their respective API's via SNS topics

## Overview

The responsibilities of the service are as follows:

- Publish messages to one of 3 SNS queues to send audit events to one or both of PFS Web Analytics and Audit API's
- The 3 SNS queues have the following naming pattern
  1. "Common" - sends events to both PFS Web Analytics and Audit
  2. "Analytics' - send events to PFS Web Analytics **only**
  3. "Audit" - send messages to HMPPS Audit **only**.  This is effectively the same as sending audits with the hmpps-audit-client library
 
## Installation

```bash
npm install @ministryofjustice/hmpps-prisoner-facing-web-analytics
```

## Usage

#### Recommended (Default)
This package exposes a function called `createAnalyticsService` which will create the service for you

The default configuration relies on the following environment variables being present at runtime:

- `PFS_WEB_ANALYTICS_ENABLED` - Set to 'true' to enable (default: 'false')
- `PFS_SNS_COMMON_ARN` - Common SNS ARN
- `PFS_SNS_ANALYTICS_ARN` - Analytics SNS ARN
- `PFS_SNS_AUDIT_ARN` - Audit SNS ARN
- `PFS_WEB_ANALYTICS_SERVICE_NAME` - name of the service that is sending events

```typescript
import { createAnalyticsService } from '@ministryofjustice/hmpps-prisoner-facing-web-analytics'

// Configure from environment variables
const auditService = createAnalyticsService(logger) // Where logger is a bunyan logger or console
```

### Custom

Alternatively, custom configuration can be provided

```typescript
import { createAnalyticsService } from '@ministryofjustice/hmpps-prisoner-facing-web-analytics'

// Custom configuration
const auditService = createAnalyticsService(logger, {
  enabled: true,
  commonArn: '<SNS ARN>',
  analyticsArn: '<SNS ARN>'.
  auditArn: '<SNS ARN>',
  serviceName: '<service name>'
})
```

### Using the service

The AuditService class exposes a small interface with 3 functions available: 

- `logAnalytics`: Accepts a message of type AuditEvent, sends the event to the **common** SNS topic
- `logAnalyticsOnly`: Accepts a message of type AuditEvent, sends the event to the **analytics only** SNS topic
- `logAuditOnly`: Accepts a message of type AuditEvent, sends the event to the **audit only** SNS topic

