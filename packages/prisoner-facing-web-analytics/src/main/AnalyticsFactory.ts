// eslint-disable-next-line import/no-extraneous-dependencies
import Logger from 'bunyan'
import { WebAnalyticsConfig } from './types/WebAnalyticsConfig'
import AnalyticsClient from './AnalyticsClient'
import AnalyticsService from './AnalyticsService'

const DEFAULT_CONFIG = {
  enabled: true,
  commonArn: process.env.PFS_SNS_COMMON_ARN,
  analyticsArn: process.env.PFS_SNS_COMMON_ARN,
  auditArn: process.env.PFS_SNS_COMMON_ARN,
}

const createAnalyticsService = (
  config: WebAnalyticsConfig = DEFAULT_CONFIG,
  logger: Logger | Console = console,
): AnalyticsService => {
  const analyticsClient = new AnalyticsClient(config, logger)
  return new AnalyticsService(analyticsClient)
}

export default createAnalyticsService
