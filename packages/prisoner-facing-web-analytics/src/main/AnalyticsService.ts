import { AuditEvent } from '@ministryofjustice/hmpps-audit-client'
import AnalyticsClient from './AnalyticsClient'

export default class AnalyticsService {
  constructor(private readonly analyticsClient: AnalyticsClient) {}

  async logAnalytics(message: AuditEvent) {
    return this.analyticsClient.publishMessage(message)
  }

  async logAnalyticsOnly(message: AuditEvent) {
    return this.analyticsClient.publishMessageAnalyticsOnly(message)
  }

  async logAuditOnly(message: AuditEvent) {
    return this.analyticsClient.publishMessageAuditOnly(message)
  }
}
