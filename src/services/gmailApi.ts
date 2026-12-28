export class GmailAuthError extends Error {
  constructor(message = 'Your Gmail session expired. Please sign in again.') {
    super(message);
    this.name = 'GmailAuthError';
  }
}

export interface GmailHeader {
  name: string;
  value: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
  unread: boolean;
}

export interface GmailMessageDetail extends GmailMessageSummary {
  bodyText: string;
  labelIds: string[];
}

export interface GmailDraft {
  to: string;
  subject: string;
  body: string;
}

interface RawGmailPayload {
  mimeType?: string;
  headers?: GmailHeader[];
  body?: { data?: string };
  parts?: RawGmailPayload[];
}

const GMAIL_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';

function headerValue(headers: GmailHeader[] | undefined, name: string): string {
  if (!headers) return '';
  const match = headers.find((h) => h.name.toLowerCase() === name.toLowerCase());
  return match?.value ?? '';
}

function decodeBase64Url(input: string): string {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return '';
  }
}

function encodeBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function stripHtmlToPlainText(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, noscript').forEach((el) => el.remove());
  return (doc.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim();
}

function extractBodyText(payload?: RawGmailPayload): string {
  if (!payload) return '';

  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data).trim();
  }

  if (payload.parts && payload.parts.length > 0) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64Url(part.body.data).trim();
      }
    }
    for (const part of payload.parts) {
      const nested = extractBodyText(part);
      if (nested) return nested;
    }
  }

  if (payload.mimeType === 'text/html' && payload.body?.data) {
    return stripHtmlToPlainText(decodeBase64Url(payload.body.data));
  }

  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data).trim();
  }

  return '';
}

async function gmailFetch<T>(
  path: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${GMAIL_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (response.status === 401) {
    throw new GmailAuthError();
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(
      errText
        ? `Gmail request failed (${response.status}): ${errText.slice(0, 140)}`
        : `Gmail request failed (${response.status}).`
    );
  }

  return (await response.json()) as T;
}

export async function listGmailMessages(
  token: string,
  query = '',
  maxResults = 15
): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query.trim()) {
    params.set('q', query.trim());
  }

  const list = await gmailFetch<{ messages?: { id: string; threadId: string }[] }>(
    `/messages?${params.toString()}`,
    token
  );

  const ids = list.messages ?? [];
  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map(async (item) => {
      const meta = await gmailFetch<{
        id: string;
        threadId: string;
        snippet?: string;
        labelIds?: string[];
        payload?: RawGmailPayload;
      }>(
        `/messages/${encodeURIComponent(item.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Date`,
        token
      );

      return {
        id: meta.id,
        threadId: meta.threadId,
        subject: headerValue(meta.payload?.headers, 'Subject') || '(No subject)',
        from: headerValue(meta.payload?.headers, 'From') || 'Unknown sender',
        to: headerValue(meta.payload?.headers, 'To'),
        date: headerValue(meta.payload?.headers, 'Date'),
        snippet: meta.snippet ?? '',
        unread: (meta.labelIds ?? []).includes('UNREAD'),
      } satisfies GmailMessageSummary;
    })
  );

  return details;
}

export async function getGmailMessage(
  token: string,
  messageId: string
): Promise<GmailMessageDetail> {
  const raw = await gmailFetch<{
    id: string;
    threadId: string;
    snippet?: string;
    labelIds?: string[];
    payload?: RawGmailPayload;
  }>(`/messages/${encodeURIComponent(messageId)}?format=full`, token);

  return {
    id: raw.id,
    threadId: raw.threadId,
    subject: headerValue(raw.payload?.headers, 'Subject') || '(No subject)',
    from: headerValue(raw.payload?.headers, 'From') || 'Unknown sender',
    to: headerValue(raw.payload?.headers, 'To'),
    date: headerValue(raw.payload?.headers, 'Date'),
    snippet: raw.snippet ?? '',
    unread: (raw.labelIds ?? []).includes('UNREAD'),
    labelIds: raw.labelIds ?? [],
    bodyText: extractBodyText(raw.payload) || raw.snippet || '(Empty message body)',
  };
}

function sanitizeHeaderField(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export async function sendGmailMessage(
  token: string,
  draft: GmailDraft
): Promise<{ id: string }> {
  const to = sanitizeHeaderField(draft.to);
  const subject = sanitizeHeaderField(draft.subject);
  const encodedSubject = `=?UTF-8?B?${btoa(
    Array.from(new TextEncoder().encode(subject), (b) => String.fromCharCode(b)).join('')
  )}?=`;

  const mime = [
    `To: ${to}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    draft.body,
  ].join('\r\n');

  return gmailFetch<{ id: string }>('/messages/send', token, {
    method: 'POST',
    body: JSON.stringify({ raw: encodeBase64Url(mime) }),
  });
}

export async function trashGmailMessage(
  token: string,
  messageId: string
): Promise<void> {
  await gmailFetch(`/messages/${encodeURIComponent(messageId)}/trash`, token, {
    method: 'POST',
  });
}
