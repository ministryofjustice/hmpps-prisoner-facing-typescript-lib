import { AuditEvent } from '@ministryofjustice/hmpps-audit-client'
import AnalyticsClient from './AnalyticsClient'
import AnalyticsService from './AnalyticsService'
import { WebAnalyticsConfig } from './types/WebAnalyticsConfig'

jest.mock('./AnalyticsClient')

describe('Analytics service', () => {
  let analyticsClient: jest.Mocked<AnalyticsClient>
  let analyticsService: AnalyticsService

  const testAuditEvent: AuditEvent = {
    what: 'SOME_EVENT',
    who: 'a-user',
    subjectId: 'subject123',
    subjectType: 'CRN',
    correlationId: 'request-123',
    details: { extraDetails: 'example' },
  }

  beforeEach(() => {
    analyticsClient = new AnalyticsClient({} as WebAnalyticsConfig, console) as jest.Mocked<AnalyticsClient>
    analyticsService = new AnalyticsService(analyticsClient)
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  it('publishes message to the common sns topic', async () => {
    await analyticsService.logAnalytics(testAuditEvent)
    expect(analyticsClient.publishMessage).toHaveBeenCalledWith(testAuditEvent)
  })

  it('publishes message to the analytics only sns topic', async () => {
    await analyticsService.logAnalyticsOnly(testAuditEvent)
    expect(analyticsClient.publishMessageAnalyticsOnly).toHaveBeenCalledWith(testAuditEvent)
  })

  it('publishes message to the audit only sns topic', async () => {
    await analyticsService.logAuditOnly(testAuditEvent)
    expect(analyticsClient.publishMessageAuditOnly).toHaveBeenCalledWith(testAuditEvent)
  })
})
