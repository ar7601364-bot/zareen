import {
  LogOut,
  Mail,
  RefreshCw,
  Reply,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  getGmailMessage,
  GmailAuthError,
  listGmailMessages,
  sendGmailMessage,
  trashGmailMessage,
  type GmailDraft,
  type GmailMessageDetail,
  type GmailMessageSummary,
} from '../services/gmailApi';
import { clearAccessToken } from '../services/googleAuth';
import { GoogleSignInButton } from './GoogleSignInButton';

interface GmailPanelProps {
  isCheckingAuth: boolean;
  needsAuth: boolean;
  googleUser: User | null;
  accessToken: string | null;
  isSigningIn: boolean;
  authNotice: string | null;
  initialDraft: GmailDraft | null;
  onConsumeDraft: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onSessionExpired: (message: string) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

function formatMailDate(raw: string): string {
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatSenderName(from: string): string {
  const match = from.match(/^"?([^"<]+)"?\s*</);
  if (match?.[1]) return match[1].trim();
  return from.replace(/[<>]/g, '').trim();
}

export function GmailPanel({
  isCheckingAuth,
  needsAuth,
  googleUser,
  accessToken,
  isSigningIn,
  authNotice,
  initialDraft,
  onConsumeDraft,
  onSignIn,
  onSignOut,
  onSessionExpired,
  onNotify,
}: GmailPanelProps) {
  const [messages, setMessages] = useState<GmailMessageSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageDetail | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Compose & Explicit Confirmation states
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftTo, setDraftTo] = useState('');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [confirmSendOpen, setConfirmSendOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const [trashTarget, setTrashTarget] = useState<GmailMessageDetail | null>(null);
  const [isTrashing, setIsTrashing] = useState(false);

  const fetchList = useCallback(
    async (query = '') => {
      if (!accessToken) return;
      setLoadingList(true);
      setError(null);
      try {
        const list = await listGmailMessages(accessToken, query, 15);
        setMessages(list);
      } catch (err) {
        if (err instanceof GmailAuthError) {
          clearAccessToken();
          onSessionExpired(err.message);
        } else {
          setError(err instanceof Error ? err.message : 'Failed to load Gmail inbox.');
        }
      } finally {
        setLoadingList(false);
      }
    },
    [accessToken, onSessionExpired]
  );

  useEffect(() => {
    if (accessToken && !needsAuth) {
      void fetchList('');
    } else {
      setMessages([]);
      setSelectedId(null);
      setSelectedMessage(null);
    }
  }, [accessToken, needsAuth, fetchList]);

  useEffect(() => {
    if (initialDraft) {
      setDraftTo(initialDraft.to);
      setDraftSubject(initialDraft.subject);
      setDraftBody(initialDraft.body);
      setComposeOpen(true);
      onConsumeDraft();
    }
  }, [initialDraft, onConsumeDraft]);

  const handleSelectMessage = async (summary: GmailMessageSummary) => {
    if (!accessToken) return;
    setSelectedId(summary.id);
    setLoadingDetail(true);
    setError(null);
    try {
      const detail = await getGmailMessage(accessToken, summary.id);
      setSelectedMessage(detail);
    } catch (err) {
      if (err instanceof GmailAuthError) {
        clearAccessToken();
        onSessionExpired(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load message content.');
      }
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    void fetchList(searchQuery);
  };

  const handleOpenCompose = () => {
    setDraftTo('');
    setDraftSubject('');
    setDraftBody('');
    setComposeOpen(true);
  };

  const handleReply = () => {
    if (!selectedMessage) return;
    const emailMatch = selectedMessage.from.match(/<([^>]+)>/);
    const replyTo = emailMatch?.[1] ?? selectedMessage.from;
    const subject = selectedMessage.subject.startsWith('Re:')
      ? selectedMessage.subject
      : `Re: ${selectedMessage.subject}`;
    setDraftTo(replyTo);
    setDraftSubject(subject);
    setDraftBody('');
    setComposeOpen(true);
  };

  const handleRequestSend = (e: FormEvent) => {
    e.preventDefault();
    if (!draftTo.trim() || !draftSubject.trim()) return;
    setConfirmSendOpen(true);
  };

  const handleConfirmSend = async () => {
    if (!accessToken) return;
    setIsSending(true);
    try {
      await sendGmailMessage(accessToken, {
        to: draftTo.trim(),
        subject: draftSubject.trim(),
        body: draftBody,
      });
      setConfirmSendOpen(false);
      setComposeOpen(false);
      setDraftTo('');
      setDraftSubject('');
      setDraftBody('');
      onNotify('Email sent via Gmail.', 'success');
      void fetchList(searchQuery);
    } catch (err) {
      setConfirmSendOpen(false);
      if (err instanceof GmailAuthError) {
        clearAccessToken();
        onSessionExpired(err.message);
      } else {
        onNotify(
          err instanceof Error ? err.message : 'Unable to send email.',
          'error'
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirmTrash = async () => {
    if (!accessToken || !trashTarget) return;
    setIsTrashing(true);
    try {
      await trashGmailMessage(accessToken, trashTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== trashTarget.id));
      if (selectedId === trashTarget.id) {
        setSelectedId(null);
        setSelectedMessage(null);
      }
      setTrashTarget(null);
      onNotify('Message moved to Gmail Trash.', 'info');
    } catch (err) {
      setTrashTarget(null);
      if (err instanceof GmailAuthError) {
        clearAccessToken();
        onSessionExpired(err.message);
      } else {
        onNotify(
          err instanceof Error ? err.message : 'Could not move email to Trash.',
          'error'
        );
      }
    } finally {
      setIsTrashing(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="mt-8 border border-[#F4F1EA]/10 bg-[#111114] px-6 py-16 text-center">
        <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#C8A96B] border-t-transparent" />
        <p className="mt-4 text-sm text-[#9E988E]">Checking Gmail connection…</p>
      </div>
    );
  }

  if (needsAuth || !accessToken) {
    return (
      <div className="mt-8 border border-[#F4F1EA]/10 bg-[#111114] px-6 py-16 text-center">
        <Mail className="mx-auto h-8 w-8 text-[#C8A96B]" aria-hidden="true" />
        <h2 className="font-display mt-4 text-3xl font-normal text-[#F4F1EA]">
          Connect Gmail
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#9E988E]">
          Sign in with your Google account to view customer inquiries in your real Gmail
          inbox, send Cash on Delivery order confirmations, and manage email updates
          directly from Zareen.
        </p>

        <div className="mt-7 flex justify-center">
          <GoogleSignInButton
            onClick={onSignIn}
            disabled={isSigningIn}
            label={isSigningIn ? 'Connecting…' : 'Sign in with Google'}
          />
        </div>

        {authNotice ? (
          <p role="alert" className="mx-auto mt-4 max-w-md text-xs text-[#FCA5A5]">
            {authNotice}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#F4F1EA]/10 pb-5 lg:flex-row lg:items-center">
        <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2 lg:max-w-md">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E988E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Gmail (e.g. from:customer, order)"
              aria-label="Search Gmail messages"
              className="h-10 w-full border border-[#F4F1EA]/14 bg-[#111114] pl-9 pr-3 text-sm text-[#F4F1EA] placeholder:text-[#9E988E]/80 focus:border-[#C8A96B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-10 whitespace-nowrap border border-[#F4F1EA]/16 px-4 text-xs text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {googleUser?.email ? (
            <span className="text-xs text-[#9E988E]">{googleUser.email}</span>
          ) : null}
          <button
            type="button"
            onClick={() => void fetchList(searchQuery)}
            aria-label="Refresh inbox"
            className="inline-flex h-10 items-center gap-1.5 border border-[#F4F1EA]/16 px-3 text-xs text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleOpenCompose}
            className="inline-flex h-10 items-center gap-1.5 bg-[#C8A96B] px-4 text-xs font-medium tracking-wide text-[#09090B] transition-colors hover:bg-[#D9BE87]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Compose</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-10 items-center gap-1.5 border border-[#F4F1EA]/16 px-3 text-xs text-[#9E988E] transition-colors hover:border-[#F4F1EA]/35 hover:text-[#F4F1EA]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#FCA5A5]/35 bg-[#1A1113] px-4 py-3 text-xs text-[#FCA5A5]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchList(searchQuery)}
            className="underline underline-offset-4 hover:text-[#F4F1EA]"
          >
            Retry
          </button>
        </div>
      ) : null}

      {/* Split Inbox & Reader */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Message List */}
        <div className="border border-[#F4F1EA]/10 bg-[#111114] lg:col-span-5">
          {loadingList ? (
            <div className="divide-y divide-[#F4F1EA]/8 p-4">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="animate-pulse py-3">
                  <div className="h-3 w-1/2 bg-[#F4F1EA]/10" />
                  <div className="mt-2 h-3.5 w-4/5 bg-[#F4F1EA]/10" />
                  <div className="mt-2 h-2.5 w-full bg-[#F4F1EA]/6" />
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Mail className="mx-auto h-6 w-6 text-[#9E988E]" />
              <p className="font-display mt-3 text-2xl text-[#F4F1EA]">
                No messages found
              </p>
              <p className="mt-1.5 text-xs text-[#9E988E]">
                {searchQuery
                  ? 'No Gmail messages match your search query.'
                  : 'Your Gmail inbox currently has no messages to display.'}
              </p>
            </div>
          ) : (
            <ul className="max-h-[560px] divide-y divide-[#F4F1EA]/8 overflow-y-auto">
              {messages.map((msg) => {
                const active = selectedId === msg.id;
                return (
                  <li key={msg.id}>
                    <button
                      type="button"
                      onClick={() => void handleSelectMessage(msg)}
                      className={`w-full px-4 py-4 text-left transition-colors ${
                        active
                          ? 'bg-[#C8A96B]/10'
                          : 'hover:bg-[#F4F1EA]/[0.03]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p
                          className={`truncate text-xs ${
                            msg.unread ? 'font-semibold text-[#F4F1EA]' : 'text-[#9E988E]'
                          }`}
                        >
                          {formatSenderName(msg.from)}
                        </p>
                        <span className="shrink-0 text-[11px] tabular-nums text-[#9E988E]">
                          {formatMailDate(msg.date)}
                        </span>
                      </div>
                      <p
                        className={`mt-1 truncate text-sm ${
                          msg.unread ? 'font-medium text-[#F4F1EA]' : 'text-[#F4F1EA]/85'
                        }`}
                      >
                        {msg.subject}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#9E988E]">
                        {msg.snippet}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Message Reader */}
        <div className="flex min-h-[380px] flex-col border border-[#F4F1EA]/10 bg-[#111114] p-6 lg:col-span-7">
          {loadingDetail ? (
            <div className="animate-pulse space-y-4">
              <div className="h-6 w-2/3 bg-[#F4F1EA]/10" />
              <div className="h-3 w-1/2 bg-[#F4F1EA]/10" />
              <div className="mt-6 h-40 w-full bg-[#F4F1EA]/6" />
            </div>
          ) : !selectedMessage ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <Mail className="h-6 w-6 text-[#9E988E]" />
              <p className="mt-3 text-sm text-[#9E988E]">
                Select an email to read its full message, reply, or move it to Trash.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F4F1EA]/10 pb-4">
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-2xl font-normal text-[#F4F1EA]">
                    {selectedMessage.subject}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#9E988E]">
                    From: <span className="text-[#F4F1EA]/85">{selectedMessage.from}</span>
                  </p>
                  {selectedMessage.to ? (
                    <p className="mt-0.5 text-xs text-[#9E988E]">
                      To: {selectedMessage.to} · {formatMailDate(selectedMessage.date)}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReply}
                    className="inline-flex h-9 items-center gap-1.5 border border-[#F4F1EA]/16 px-3 text-xs text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:text-[#C8A96B]"
                  >
                    <Reply className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrashTarget(selectedMessage)}
                    className="inline-flex h-9 items-center gap-1.5 border border-[#F4F1EA]/16 px-3 text-xs text-[#FCA5A5] transition-colors hover:border-[#FCA5A5]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Trash</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 flex-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#F4F1EA]/85">
                {selectedMessage.bodyText}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Compose Email Modal */}
      {composeOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Compose email"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
            onClick={() => setComposeOpen(false)}
          />
          <form
            onSubmit={handleRequestSend}
            className="relative z-10 w-full max-w-xl border border-[#F4F1EA]/14 bg-[#101014] p-6"
          >
            <div className="flex items-center justify-between border-b border-[#F4F1EA]/10 pb-4">
              <h2 className="font-display text-2xl font-normal text-[#F4F1EA]">
                Compose Email
              </h2>
              <button
                type="button"
                aria-label="Close compose window"
                onClick={() => setComposeOpen(false)}
                className="text-[#9E988E] hover:text-[#F4F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="mail-to" className="block text-xs text-[#9E988E]">
                  Recipient Email
                </label>
                <input
                  id="mail-to"
                  type="email"
                  required
                  value={draftTo}
                  onChange={(e) => setDraftTo(e.target.value)}
                  placeholder="customer@example.com"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="mail-subject" className="block text-xs text-[#9E988E]">
                  Subject
                </label>
                <input
                  id="mail-subject"
                  type="text"
                  required
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  placeholder="Your Zareen order update"
                  className="mt-1.5 h-10 w-full border border-[#F4F1EA]/14 bg-[#09090B] px-3 text-sm text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="mail-body" className="block text-xs text-[#9E988E]">
                  Message
                </label>
                <textarea
                  id="mail-body"
                  rows={7}
                  required
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  className="mt-1.5 w-full border border-[#F4F1EA]/14 bg-[#09090B] p-3 text-sm leading-relaxed text-[#F4F1EA] focus:border-[#C8A96B] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#F4F1EA]/10 pt-4">
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="h-10 border border-[#F4F1EA]/16 px-5 text-xs text-[#F4F1EA] hover:border-[#F4F1EA]/40"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 bg-[#C8A96B] px-6 text-xs font-medium tracking-wide text-[#09090B] hover:bg-[#D9BE87]"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Review & Send</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Explicit Confirmation Modal: Send Email */}
      {confirmSendOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm sending email"
        >
          <div
            className="absolute inset-0 bg-black/80"
            onClick={() => !isSending && setConfirmSendOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md border border-[#C8A96B]/40 bg-[#121216] p-6">
            <h3 className="font-display text-2xl font-normal text-[#F4F1EA]">
              Send this email?
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#9E988E]">
              This will send an email from your Gmail account (
              <span className="text-[#F4F1EA]">{googleUser?.email}</span>) to{' '}
              <span className="text-[#F4F1EA]">{draftTo}</span> with subject{' '}
              <span className="text-[#F4F1EA]">&ldquo;{draftSubject}&rdquo;</span>.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isSending}
                onClick={() => setConfirmSendOpen(false)}
                className="h-10 border border-[#F4F1EA]/16 px-5 text-xs text-[#F4F1EA] hover:border-[#F4F1EA]/40 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSending}
                onClick={() => void handleConfirmSend()}
                className="h-10 bg-[#C8A96B] px-6 text-xs font-medium text-[#09090B] hover:bg-[#D9BE87] disabled:opacity-60"
              >
                {isSending ? 'Sending…' : 'Confirm & Send'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Explicit Confirmation Modal: Move Message to Trash */}
      {trashTarget ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm moving email to trash"
        >
          <div
            className="absolute inset-0 bg-black/80"
            onClick={() => !isTrashing && setTrashTarget(null)}
          />
          <div className="relative z-10 w-full max-w-md border border-[#FCA5A5]/40 bg-[#121216] p-6">
            <h3 className="font-display text-2xl font-normal text-[#F4F1EA]">
              Move message to Trash?
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#9E988E]">
              This will move{' '}
              <span className="text-[#F4F1EA]">&ldquo;{trashTarget.subject}&rdquo;</span> from{' '}
              <span className="text-[#F4F1EA]">{formatSenderName(trashTarget.from)}</span> into
              your Gmail Trash folder.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isTrashing}
                onClick={() => setTrashTarget(null)}
                className="h-10 border border-[#F4F1EA]/16 px-5 text-xs text-[#F4F1EA] hover:border-[#F4F1EA]/40 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isTrashing}
                onClick={() => void handleConfirmTrash()}
                className="h-10 bg-[#DC2626] px-6 text-xs font-medium text-white hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {isTrashing ? 'Moving…' : 'Confirm Trash'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
