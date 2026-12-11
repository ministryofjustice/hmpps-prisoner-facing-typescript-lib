/**
 * Interface representing configuration options provided to the web analytics client
 */
export interface WebAnalyticsConfig {
  /**
   * Determines whether service is enabled or not
   */
  enabled: boolean
  /**
   * ARN of the common SNS queue, used to send events to Analytics and Audit
   */
  commonArn: string
  /**
   * ARN of the analytics SNS queue, used to send events to Analytics only
   */
  analyticsArn: string
  /**
   * ARN of the audit SNS queue, used to send events to Audit only
   */
  auditArn: string
  /**
   * Name of the service sending events.
   */
  serviceName: string
}
