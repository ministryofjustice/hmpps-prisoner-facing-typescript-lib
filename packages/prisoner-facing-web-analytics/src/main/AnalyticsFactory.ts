// eslint-disable-next-line import/no-extraneous-dependencies
import Logger from 'bunyan'
import { WebAnalyticsConfig } from './types/WebAnalyticsConfig'
import AnalyticsClient from './AnalyticsClient'
import AnalyticsService from './AnalyticsService'

const get = (name: string, fallback: string, requiredInProd: boolean = false): string => {
  const envVarValue: string | undefined = process.env[name]

  if (envVarValue !== undefined) {
    return envVarValue
  }
  if (process.env.NODE_ENV !== 'production' || !requiredInProd) {
    return fallback
  }
  throw new Error(`Missing env var ${name}`)
}

const DEFAULT_CONFIG = {
  enabled: get('PFS_WEB_ANALYTICS_ENABLED', 'false') === 'true',
  commonArn: get('PFS_SNS_COMMON_ARN', '', true),
  analyticsArn: get('PFS_SNS_ANALYTICS_ARN', '', true),
  auditArn: get('PFS_SNS_AUDIT_ARN', '', true),
  serviceName: get('PFS_WEB_ANALYTICS_SERVICE_NAME', '', true),
}

/**
 * Factory method that creates the AnalyticsService.
 *
 * Defaults to using the following environment variables when no config is provided
 * - `PFS_WEB_ANALYTICS_ENABLED`: Controls whether the client is able to send analytics to SNS (default = false)
 * - `PFS_SNS_COMMON_ARN`: ARN of the common SNS queue, used to send events to Analytics and Audit
 * - `PFS_SNS_ANALYTICS_ARN`: ARN of the analytics SNS queue, used to send events to Analytics only
 * - `PFS_SNS_AUDIT_ARN`: ARN of the audit SNS queue, used to send events to Audit only
 * - `PFS_WEB_ANALYTICS_SERVICE_NAME`: Name of the service sending events
 *
 *
 * @example
 * // Configure from environment variables
 * const analyticsClient = createAnalyticsService(logger)
 *
 *
 * @example
 * // Configure with explicit config
 * const auditService = createAnalyticsService(logger, {
 *   enabled: true,
 *   commonArn: '<SNS ARN>',
 *   analyticsArn: '<SNS ARN>'.
 *   auditArn: '<SNS ARN>',
 *   serviceName: '<service name>'
 * })
 */
const createAnalyticsService = (
  logger: Logger | Console = console,
  config: WebAnalyticsConfig = DEFAULT_CONFIG,
): AnalyticsService => {
  const analyticsClient = new AnalyticsClient(config, logger)
  return new AnalyticsService(analyticsClient)
}

export default createAnalyticsService
