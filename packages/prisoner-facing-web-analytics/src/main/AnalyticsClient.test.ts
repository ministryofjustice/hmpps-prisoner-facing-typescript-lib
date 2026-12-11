import { AuditEvent } from '@ministryofjustice/hmpps-audit-client'
import { mockClient } from 'aws-sdk-client-mock'
import { PublishCommand, PublishCommandInput, SNSClient } from '@aws-sdk/client-sns'
import AnalyticsClient from './AnalyticsClient'
import { WebAnalyticsConfig } from './types/WebAnalyticsConfig'

describe('Analytics Client', () => {
  const snsMock = mockClient(SNSClient)
  const logger = { ...console, debug: jest.fn(), error: jest.fn() }
  let analyticsClient: AnalyticsClient

  const testAuditEvent: AuditEvent = {
    what: 'SOME_EVENT',
    who: 'a-user',
    subjectId: 'subject123',
    subjectType: 'CRN',
    correlationId: 'request-123',
    details: { extraDetails: 'example' },
  }

  const expectedSnsMessage = {
    what: 'SOME_EVENT',
    who: 'a-user',
    subjectId: 'subject123',
    subjectType: 'CRN',
    correlationId: 'request-123',
    service: 'test-service',
    // eslint-disable-next-line prettier/prettier
    details: "{\"extraDetails\":\"example\"}",
  }

  const defaultConfig: WebAnalyticsConfig = {
    enabled: true,
    commonArn: 'common_topic',
    analyticsArn: 'analytics_only_topic',
    auditArn: 'audit_only_topic',
    serviceName: 'test-service',
  }

  afterEach(() => {
    snsMock.reset()
    jest.resetAllMocks()
  })

  describe('Web analytics enabled', () => {
    beforeAll(() => {
      analyticsClient = new AnalyticsClient(defaultConfig, logger)
    })

    beforeEach(() => {
      snsMock.on(PublishCommand).resolves({ MessageId: 'message_id' })
    })

    it('can publish messages to the common sns topic', async () => {
      const snsPublishResponse = await analyticsClient.publishMessage(testAuditEvent)

      const publishCommandInput = snsMock.call(0).args[0].input as PublishCommandInput
      expect(publishCommandInput.TopicArn).toEqual('common_topic')
      expect(JSON.parse(publishCommandInput.Message!)).toEqual(expectedSnsMessage)

      expect(snsMock.calls().length).toEqual(1)
      expect(snsPublishResponse).toEqual({ MessageId: 'message_id' })

      expect(logger.debug).toHaveBeenCalledWith('PFS Web Analytics SNS published (message_id)')
    })

    it('can publish messages to the analytics only sns topic', async () => {
      const snsPublishResponse = await analyticsClient.publishMessageAnalyticsOnly(testAuditEvent)

      const publishCommandInput = snsMock.call(0).args[0].input as PublishCommandInput
      expect(publishCommandInput.TopicArn).toEqual('analytics_only_topic')

      expect(snsMock.calls().length).toEqual(1)
      expect(snsPublishResponse).toEqual({ MessageId: 'message_id' })
    })

    it('can publish messages to the audit only sns topic', async () => {
      const snsPublishResponse = await analyticsClient.publishMessage(testAuditEvent)

      const publishCommandInput = snsMock.call(0).args[0].input as PublishCommandInput
      expect(publishCommandInput.TopicArn).toEqual('common_topic')
      expect(JSON.parse(publishCommandInput.Message!)).toEqual(expectedSnsMessage)

      expect(snsMock.calls().length).toEqual(1)
      expect(snsPublishResponse).toEqual({ MessageId: 'message_id' })

      expect(logger.debug).toHaveBeenCalledWith('PFS Web Analytics SNS published (message_id)')
    })

    it('returns null and logs an error when failing to publish', async () => {
      snsMock.on(PublishCommand).rejects(new Error('Error publishing to SNS topic'))
      const snsPublishResponse = await analyticsClient.publishMessage(testAuditEvent)

      expect(snsMock.calls().length).toEqual(1)
      expect(snsPublishResponse).toBe(null)
      expect(logger.error).toHaveBeenCalledWith(
        new Error('Error publishing to SNS topic'),
        'Error publishing PFS Web Analytics SNS Message',
      )
    })
  })

  describe('Web analytics disabled', () => {
    beforeAll(() => {
      analyticsClient = new AnalyticsClient({ ...defaultConfig, enabled: false }, logger)
    })

    beforeEach(() => {
      snsMock.on(PublishCommand).resolves({ MessageId: 'message_id' })
    })

    it('will not publish messages when disabled', async () => {
      const snsPublishResponse = await analyticsClient.publishMessage(testAuditEvent)

      expect(snsMock.calls().length).toEqual(0)
      expect(snsPublishResponse).toEqual(null)

      expect(logger.debug).not.toHaveBeenCalled()
      expect(logger.error).not.toHaveBeenCalled()
    })
  })
})
