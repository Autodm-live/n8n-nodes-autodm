import type { Icon, IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

/** An AutoDM public API key (Developer → API keys). Write access is needed for triggers, Send DM and Update Contact. */
export class AutoDmApi implements ICredentialType {
  name = 'autoDmApi';

  displayName = 'AutoDM API';

  icon: Icon = 'file:../nodes/AutoDm/autodm.svg';

  documentationUrl = 'https://docs.autodm.live/webhooks';

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Starts with adpk_. Create one with Read and write access in AutoDM → Developer → API keys.',
    },
    {
      displayName: 'API URL',
      name: 'baseUrl',
      type: 'string',
      default: '',
      required: true,
      placeholder: 'https://api.example.com',
      description: 'The Public API base URL shown on the AutoDM Developer page (with or without /public/v1)',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: { Authorization: '=Bearer {{$credentials.apiKey}}' },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl.replace(/\\/+$/, "").replace(/\\/public\\/v1$/, "")}}',
      url: '/public/v1/me',
    },
  };
}
