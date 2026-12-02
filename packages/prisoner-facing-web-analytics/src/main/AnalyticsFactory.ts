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
}

const createAnalyticsService = (
  logger: Logger | Console = console,
  config: WebAnalyticsConfig = DEFAULT_CONFIG,
): AnalyticsService => {
  const analyticsClient = new AnalyticsClient(config, logger)
  return new AnalyticsService(analyticsClient)
}

export default createAnalyticsService
