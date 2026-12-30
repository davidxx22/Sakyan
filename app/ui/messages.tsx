import { useEffect, useState, type FormEvent } from "react";
import { partners, readSeenMessages, saveLocal, storageKeys, type Message } from "./data";
import { PartnerBadge, SecondaryPageHeader } from "./design";
import { Icon } from "./icons";
import { Panel } from "./panels";

type MessagePanel = { type: "compose" | "chat"; partner: string };
type ChatEntry = Message & { kind: "draft" | "sample"; unread?: boolean };

const sampleReplies: readonly ChatEntry[] = [
  { id: "sample-reply-z-pickup", partner: "Z Car Rental", text: "Hi David! What time would you like to pick up the Tucson?", created: "2026-05-21T14:15:00+08:00", kind: "sample", unread: true },
  { id: "sample-reply-david-innova", partner: "David’s Car", text: "The Innova Silver is available for pickup in Buhangin.", created: "2026-05-21T10:30:00+08:00", kind: "sample" },
];

const messageDate = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric" });
const messageTime = new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit" });

function formatMessageDate(created: string) {
  const date = new Date(created);
  if (!Number.isFinite(date.getTime())) return "";
  return (date.toDateString() === new Date().toDateString() ? messageTime : messageDate).format(date);
}

function searchableText(text: string) {
  return text.toLocaleLowerCase().replace(/[‘’]/g, "'");
}

function DraftForm({ initialPartner, ready, onSave, onClose }: {
  initialPartner: string; ready: boolean; onSave: (partner: string, text: string) => boolean; onClose: () => void;
}) {
  const [partner, setPartner] = useState(initialPartner);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text) {
      setError("Write a message before saving.");
      return;
    }
    if (!onSave(partner, text)) {
      setError("This browser couldn’t save your draft. Try again.");
      return;
    }
    onClose();
  }

  return <form className="panel-form" onSubmit={save}>
    <label>Rental partner<select value={partner} onChange={(event) => setPartner(event.target.value)}>
      {partners.map((name) => <option key={name}>{name}</option>)}
    </select></label>
    <label>Message<textarea value={input} onChange={(event) => { setInput(event.target.value); setError(""); }} rows={4} maxLength={500} required /></label>
    <button className="primary-action" type="submit" disabled={!ready}>Save demo draft</button>
    {error && <p className="form-error" role="alert">{error}</p>}
  </form>;
}

export function Messages({ messages, online, ready, onSave }: {
  messages: Message[]; online: boolean; ready: boolean; onSave: (partner: string, text: string) => boolean;
}) {
  const [panel, setPanel] = useState<MessagePanel | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function syncSeen() {
      setSeen(readSeenMessages());
    }
    syncSeen();
    window.addEventListener("storage", syncSeen);
    return () => window.removeEventListener("storage", syncSeen);
  }, []);

  const entries: ChatEntry[] = [...messages.map((draft): ChatEntry => ({ ...draft, kind: "draft" })), ...sampleReplies];
  const timestamp = (entry?: ChatEntry) => Date.parse(entry?.created ?? "") || 0;
  const threads = partners.map((partner) => {
    const chat = entries.filter((entry) => entry.partner === partner).sort((a, b) => timestamp(b) - timestamp(a));
    const unread = chat.filter((entry) => entry.unread && !seen.includes(entry.id));
    return { partner, chat, preview: chat[0], unread };
  }).sort((a, b) => timestamp(b.preview) - timestamp(a.preview));
  const search = searchableText(query.trim());
  const matchingThreads = threads.filter(({ partner, chat }) => searchableText(partner).includes(search) ||
    chat.some(({ text }) => searchableText(text).includes(search)));
  const openChat = panel?.type === "chat" ? threads.find(({ partner }) => partner === panel.partner) : undefined;

  function compose(partner: string) {
    setPanel({ type: "compose", partner });
  }

  function openThread({ partner, chat, unread }: (typeof threads)[number]) {
    if (chat.length === 0) {
      compose(partner);
      return;
    }
    if (unread.length) {
      const next = [...new Set([...readSeenMessages(seen), ...unread.map(({ id }) => id)])];
      saveLocal(storageKeys.seenMessages, JSON.stringify(next));
      setSeen(next);
    }
    setPanel({ type: "chat", partner });
  }

  function closePanel() {
    setPanel(null);
  }

  return <>
    <SecondaryPageHeader title="Messages" />
    <form className="search-form message-search" role="search" onSubmit={(event) => event.preventDefault()}>
      <Icon name="search" />
      <label className="clip-label" htmlFor="message-search">Search conversations</label>
      <input id="message-search" type="search" placeholder="Search conversations" value={query}
        onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
    </form>
    <div className="message-contacts" role="group" aria-label="Rental partner shortcuts">
      {partners.map((partner) => <button type="button" key={partner} className="message-contact"
        aria-label={`New draft for ${partner}`} onClick={() => compose(partner)}>
        <PartnerBadge name={partner} />
        <span className="message-contact-name" title={partner}>{partner}</span>
      </button>)}
    </div>
    <section className="message-inbox" aria-labelledby="message-inbox-title">
      <h2 className="section-title" id="message-inbox-title">Chats</h2>
      {!online && <p className="message-note" role="status">You’re offline. You can still read chats and save drafts.</p>}
      {!ready ? <p className="state-copy" role="status">Loading chats…</p> : matchingThreads.length === 0 ?
        <p className="state-copy" role="status">No matching conversations.</p> :
        <ul className="message-threads">{matchingThreads.map((thread) => {
          const { partner, preview, unread } = thread;
          return <li key={partner}>
            <button type="button" className="message-thread" data-unread={unread.length > 0 || undefined} onClick={() => openThread(thread)}>
              <PartnerBadge name={partner} />
              <span className="message-thread-copy">
                <strong>{partner}</strong>
                <span>{preview && (preview.kind === "draft" ? "Draft: " : "Sample · ")}{preview?.text ?? "No messages yet"}</span>
              </span>
              {preview && <span className="message-thread-meta">
                <span>{formatMessageDate(preview.created)}</span>
                {unread.length > 0 && <span className="message-unread-count">{unread.length}<span className="clip-label"> unread {unread.length === 1 ? "message" : "messages"}</span></span>}
              </span>}
            </button>
          </li>;
        })}</ul>}
    </section>
    {panel && <Panel title={panel.type === "compose" ? "New draft" : panel.partner} close={closePanel}>
      {panel.type === "compose" ?
        <DraftForm initialPartner={panel.partner} ready={ready} onSave={onSave} onClose={closePanel} /> :
        <div className="panel-stack">
          <ul className="message-list" aria-label="Chat history">
            {openChat?.chat.map((entry) => <li key={entry.id}>
              <small>{entry.kind === "sample" ? "Sample reply" : "Your draft"}</small>
              <p className="state-copy message-content">{entry.text}</p>
            </li>)}
          </ul>
          <button className="primary-action" type="button" onClick={() => compose(panel.partner)}><Icon name="plus" />New draft</button>
        </div>}
    </Panel>}
  </>;
}
