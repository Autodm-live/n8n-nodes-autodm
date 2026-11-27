# n8n-nodes-autodm

[AutoDM](https://autodm.live) community nodes for [n8n](https://n8n.io). Send events from your Instagram, Facebook and Telegram automations into any workflow, and send DMs or update contacts from n8n.

## Nodes

**AutoDM Trigger** starts a workflow when something happens in AutoDM:

| Event | Fires when |
| --- | --- |
| Lead captured | Someone gives an email or phone through an automation |
| New contact | A new contact is created |
| Contact updated | A contact's name, tags or fields change |
| Tag added | A tag is added to a contact |
| New comment | A comment arrives on a connected account |
| New DM | A message arrives from a contact |
| Automation sent | An automation sends a DM or reply |
| Link clicked | Someone clicks a tracked link |

Activating the workflow subscribes its webhook URL in AutoDM, and deactivating removes it. The subscription also appears in AutoDM under Developer, then Webhooks, where you can see every delivery.

**AutoDM** has these actions:

- **Contact: Find** contacts by email, username or platform user ID.
- **Contact: Get** one contact by ID.
- **Contact: Update** adds or removes tags and sets custom fields.
- **Message: Send** a DM through the AutoDM Inbox. Instagram and Facebook only allow this within 24 hours of the person's last message.

## Credentials

1. In AutoDM open Developer, then API keys, and create a key with **Read and write** access.
2. In n8n create an **AutoDM API** credential, paste the key, and use the Public API base URL shown on the same page.

Integrations need a paid AutoDM plan (Creator Pro and up).

## Example workflows

**Add new leads to a Google Sheet**

1. AutoDM Trigger, event *Lead captured*.
2. Google Sheets, *Append row* with the lead details from the trigger.

**Tell your team when a hot lead replies**

1. AutoDM Trigger, event *New DM*.
2. IF, the message contains "price" or "buy".
3. Slack, *Send message* with the sender and text.

**Tag a contact after a purchase**

1. Webhook (from your store).
2. AutoDM, *Contact: Find* by email.
3. AutoDM, *Contact: Update* and add the tag `customer`.

## Requirements

AutoDM only sends events to public `https://` addresses, so your n8n instance must be reachable at one (n8n Cloud, or self-hosted behind a domain with TLS). A `localhost` test URL cannot receive events.

## Links

- [AutoDM webhooks and integrations docs](https://docs.autodm.live/webhooks)
- [Report an issue](https://github.com/Autodm-live/n8n-nodes-autodm/issues)

## License

[MIT](LICENSE)
