import { NodeConnectionTypes } from 'n8n-workflow';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import { autoDmRequest } from './shared';

function splitTags(value: unknown): string[] {
  return String(value || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

/** Send a DM and find or update contacts in AutoDM */
export class AutoDm implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'AutoDM',
    name: 'autoDm',
    icon: 'file:autodm.svg',
    group: ['output'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Send DMs and update contacts in AutoDM',
    defaults: { name: 'AutoDM' },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: 'autoDmApi', required: true }],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Contact', value: 'contact' },
          { name: 'Message', value: 'message' },
        ],
        default: 'contact',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['contact'] } },
        options: [
          { name: 'Find', value: 'find', action: 'Find contacts' },
          { name: 'Get', value: 'get', action: 'Get a contact' },
          { name: 'Update', value: 'update', action: 'Update a contact' },
        ],
        default: 'find',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['message'] } },
        options: [{ name: 'Send', value: 'send', action: 'Send a DM', description: 'Sent through the AutoDM Inbox; Instagram and Facebook allow it within 24 hours of the person\'s last message' }],
        default: 'send',
      },
      {
        displayName: 'Contact ID',
        name: 'contactId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { resource: ['contact'], operation: ['get', 'update'] } },
      },
      {
        displayName: 'Contact ID',
        name: 'contactId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { resource: ['message'] } },
      },
      {
        displayName: 'Text',
        name: 'text',
        type: 'string',
        typeOptions: { rows: 4 },
        default: '',
        required: true,
        displayOptions: { show: { resource: ['message'] } },
      },
      {
        displayName: 'Search By',
        name: 'search',
        type: 'collection',
        placeholder: 'Add Filter',
        default: {},
        displayOptions: { show: { resource: ['contact'], operation: ['find'] } },
        options: [
          { displayName: 'Email', name: 'email', type: 'string',
																																																	placeholder: 'name@email.com', default: '' },
          { displayName: 'Username', name: 'username', type: 'string', default: '' },
          { displayName: 'Platform User ID', name: 'recipientId', type: 'string', default: '' },
          {
            displayName: 'Platform',
            name: 'platform',
            type: 'options',
            default: 'instagram',
            options: [
              { name: 'Discord', value: 'discord' },
              { name: 'Facebook', value: 'facebook' },
              { name: 'Instagram', value: 'instagram' },
              { name: 'Telegram', value: 'telegram' },
              { name: 'Threads', value: 'threads' },
              { name: 'TikTok', value: 'tiktok' },
              { name: 'WhatsApp', value: 'whatsapp' },
              { name: 'X', value: 'x' },
            ],
          },
        ],
      },
      {
        displayName: 'Changes',
        name: 'changes',
        type: 'collection',
        placeholder: 'Add Change',
        default: {},
        displayOptions: { show: { resource: ['contact'], operation: ['update'] } },
        options: [
          { displayName: 'Tags to Add', name: 'addTags', type: 'string', default: '', description: 'Comma-separated' },
          { displayName: 'Tags to Remove', name: 'removeTags', type: 'string', default: '', description: 'Comma-separated' },
          {
            displayName: 'Fields (JSON)',
            name: 'fields',
            type: 'json',
            default: '{}',
            description: 'Field name to text, for example {"email": "jane@example.com"}. An empty value removes the field.',
          },
        ],
      },
    ],
		usableAsTool: true,
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const output: INodeExecutionData[] = [];

    for (let index = 0; index < items.length; index++) {
      const resource = this.getNodeParameter('resource', index) as string;
      const operation = this.getNodeParameter('operation', index) as string;
      let result: IDataObject | IDataObject[];

      if (resource === 'message') {
        result = await autoDmRequest(this, 'POST', '/messages', {
          contactId: this.getNodeParameter('contactId', index) as string,
          text: this.getNodeParameter('text', index) as string,
        });
      } else if (operation === 'find') {
        result = await autoDmRequest(this, 'GET', '/contacts', undefined, this.getNodeParameter('search', index) as IDataObject);
      } else if (operation === 'get') {
        result = await autoDmRequest(this, 'GET', `/contacts/${encodeURIComponent(this.getNodeParameter('contactId', index) as string)}`);
      } else {
        const changes = this.getNodeParameter('changes', index) as IDataObject;
        const body: IDataObject = {};
        if (changes.addTags) body.addTags = splitTags(changes.addTags);
        if (changes.removeTags) body.removeTags = splitTags(changes.removeTags);
        if (changes.fields) body.fields = typeof changes.fields === 'string' ? JSON.parse(changes.fields) : changes.fields;
        result = await autoDmRequest(this, 'PATCH', `/contacts/${encodeURIComponent(this.getNodeParameter('contactId', index) as string)}`, body);
      }

      for (const row of Array.isArray(result) ? result : [result]) {
        output.push({ json: row, pairedItem: { item: index } });
      }
    }
    return [output];
  }
}
