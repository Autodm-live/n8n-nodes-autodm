import type { IDataObject, IExecuteFunctions, IHookFunctions, IHttpRequestMethods, ILoadOptionsFunctions } from 'n8n-workflow';

type Context = IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions;

/** Same events, in the same order, as INTEGRATION_EVENT_TYPES in AutoDM's packages/shared/src/integrations.ts */
export const EVENT_OPTIONS = [
  { name: 'New Lead (Email or Phone)', value: 'lead.captured' },
  { name: 'New Contact', value: 'contact.created' },
  { name: 'Contact Updated', value: 'contact.updated' },
  { name: 'Tag Added', value: 'tag.added' },
  { name: 'New Comment', value: 'comment.received' },
  { name: 'New DM', value: 'message.received' },
  { name: 'Automation Sent', value: 'automation.sent' },
  { name: 'Link Clicked', value: 'link.clicked' },
];

export async function autoDmRequest(
  context: Context,
  method: IHttpRequestMethods,
  path: string,
  body?: IDataObject,
  qs?: IDataObject,
): Promise<IDataObject> {
  const credentials = await context.getCredentials('autoDmApi');
  const base = String(credentials.baseUrl || '').replace(/\/+$/, '').replace(/\/public\/v1$/, '');
  if (!base) throw new Error('Set the API URL in the AutoDM credential.');
  return context.helpers.httpRequestWithAuthentication.call(context, 'autoDmApi', {
    method,
    url: `${base}/public/v1${path}`,
    body,
    qs,
    json: true,
  });
}
