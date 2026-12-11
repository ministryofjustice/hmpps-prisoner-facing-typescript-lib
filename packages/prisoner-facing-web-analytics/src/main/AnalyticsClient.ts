import { PublishCommand, SNSClient } from '@aws-sdk/client-sns'
import type Logger from 'bunyan'
import { AuditEvent } from '@ministryofjustice/hmpps-audit-client'
import { WebAnalyticsConfig } from './types/WebAnalyticsConfig'

export default class AnalyticsClient {
  private snsClient: SNSClient

  private commonArn: string

  private analyticsArn: string

  private auditArn: string

  private enabled: boolean

  private serviceName: string

  constructor(
    config: WebAnalyticsConfig,
    private readonly logger: Logger | Console,
  ) {
    this.enabled = config.enabled
    this.commonArn = config.commonArn
    this.analyticsArn = config.analyticsArn
    this.auditArn = config.auditArn
    this.serviceName = config.serviceName
    this.snsClient = new SNSClient()
  }

  async publishMessage(message: AuditEvent) {
    if (!this.commonArn) {
      throw new Error(`Missing configuration for common SNS ARN`)
    }
    return this.publish(this.commonArn, message)
  }

  async publishMessageAnalyticsOnly(message: AuditEvent) {
    if (!this.analyticsArn) {
      throw new Error(`Missing configuration for Analytics only SNS ARN`)
    }
    return this.publish(this.analyticsArn, message)
  }

  async publishMessageAuditOnly(message: AuditEvent) {
    if (!this.auditArn) {
      throw new Error(`Missing configuration for Audit only SNS ARN`)
    }
    return this.publish(this.auditArn, message)
  }

  private async publish(topicArn: string, message: AuditEvent) {
    if (!this.enabled) return null

    const command = new PublishCommand({
      TopicArn: topicArn,
      Message: JSON.stringify({ ...message, service: this.serviceName, details: JSON.stringify(message.details) }),
    })
    try {
      const publishResponse = await this.snsClient.send(command)

      this.logger.debug(`PFS Web Analytics SNS published (${publishResponse.MessageId})`)

      return publishResponse
    } catch (error) {
      this.logger.error(error, 'Error publishing PFS Web Analytics SNS Message')
    }

    return null
  }
}
