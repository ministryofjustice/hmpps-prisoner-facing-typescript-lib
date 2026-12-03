import { AuditEvent } from '@ministryofjustice/hmpps-audit-client'
import AnalyticsClient from './AnalyticsClient'

/**
 * Simple interface exposed via the Analytics Factory createAnalyticsService method
 */
export default class AnalyticsService {
  constructor(private readonly analyticsClient: AnalyticsClient) {}

  /**
   * Sends an event message to the common SNS topic
   *
   * @param message - The event to send (of type AuditEvent)
   * @returns A promise resolving to the SNS PublishMessageCommandOutput or null
   */
  async logAnalytics(message: AuditEvent) {
    return this.analyticsClient.publishMessage(message)
  }

  /**
   * Sends an event message to the analytics-only SNS topic
   *
   * @param message - The event to send (of type AuditEvent)
   * @returns A promise resolving to the SNS PublishMessageCommandOutput or null
   */
  async logAnalyticsOnly(message: AuditEvent) {
    return this.analyticsClient.publishMessageAnalyticsOnly(message)
  }

  /**
   * Sends an event message to the audit-only SNS topic
   *
   * @param message - The event to send (of type AuditEvent)
   * @returns A promise resolving to the SNS PublishMessageCommandOutput or null
   */
  async logAuditOnly(message: AuditEvent) {
    return this.analyticsClient.publishMessageAuditOnly(message)
  }
}
