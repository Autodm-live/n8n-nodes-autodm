import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';
import type {
  JsonObject,
  IDataObject,
  IHookFunctions,
  INodeType,
  INodeTypeDescription,
  IWebhookFunctions,
  IWebhookResponseData,
} from 'n8n-workflow';
import { EVENT_OPTIONS, autoDmRequest } from './shared';

/**
 * Starts a workflow when something happens in AutoDM. Activating the workflow subscribes its webhook URL
 * (source n8n); deactivating removes the subscription. The subscription shows under Developer → Webhooks.
 */
export class AutoDmTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'AutoDM Trigger',
    name: 'autoDmTrigger',
    icon: 'file:autodm.svg',
    group: ['trigger'],
    version: 1,
    subtitle: '={{$parameter["event"]}}',
    description: 'Starts the workflow on an AutoDM event',
    defaults: { name: 'AutoDM Trigger' },
    inputs: [],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: 'autoDmApi', required: true }],
    webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
    properties: [
      {
        displayName: 'Event',
        name: 'event',
        type: 'options',
        options: EVENT_OPTIONS,
        default: 'lead.captured',
        required: true,
      },
    ],
  };

  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        return Boolean(this.getWorkflowStaticData('node').hookId);
      },
      async create(this: IHookFunctions): Promise<boolean> {
        const response = await autoDmRequest(this, 'POST', '/hooks', {
          targetUrl: this.getNodeWebhookUrl('default'),
          event: this.getNodeParameter('event') as string,
          source: 'n8n',
        });
        this.getWorkflowStaticData('node').hookId = response.id;
        return true;
      },
      async delete(this: IHookFunctions): Promise<boolean> {
        const data = this.getWorkflowStaticData('node');
        if (data.hookId) {
          try {
            await autoDmRequest(this, 'DELETE', `/hooks/${data.hookId}`);
          } catch (error) {
            // Removed in the AutoDM dashboard already: the workflow is off either way
            const failure = error as { httpCode?: string; response?: { status?: number } };
            if (failure.httpCode !== '404' && failure.response?.status !== 404) {
              throw new NodeApiError(this.getNode(), error as JsonObject);
            }
          }
          delete data.hookId;
        }
        return true;
      },
    },
  };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const event = this.getBodyData() as IDataObject;
    const data = (event.data as IDataObject) || {};
    return {
      workflowData: [this.helpers.returnJsonArray([{ id: event.id, event_type: event.type, created_at: event.createdAt, ...data }])],
    };
  }
}
