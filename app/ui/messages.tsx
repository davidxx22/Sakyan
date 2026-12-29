import { useState, type FormEvent } from "react";
import { partners, type Message } from "./data";
import { Empty, IconButton, PartnerInitial, SecondaryPageHeader } from "./design";
import { Icon } from "./icons";
import { Panel } from "./panels";

type MessagePanel = { type: "compose" | "drafts"; partner: string };

const draftDate = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric" });

function formatDraftDate(created: string) {
  const date = new Date(created);
  return Number.isFinite(date.getTime()) ? draftDate.format(date) : "";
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const search = query.trim().toLocaleLowerCase();

  const threads = partners.map((partner) => {
    const drafts = messages.filter((draft) => draft.partner === partner);
    const nameMatches = partner.toLocaleLowerCase().includes(search);
    const preview = nameMatches ? drafts[0] : drafts.find((draft) => draft.text.toLocaleLowerCase().includes(search));
    return { partner, drafts, preview, nameMatches };
  }).filter(({ nameMatches, preview }) => nameMatches || preview);

  function compose(partner = partners[0]) {
    setPanel({ type: "compose", partner });
  }

  function closePanel() {
    setPanel(null);
  }

  return <>
    <SecondaryPageHeader title="Messages" action={
      <IconButton name={searchOpen ? "close" : "search"} label={searchOpen ? "Close search" : "Search drafts"}
        className="message-search-toggle" onClick={() => {
          setSearchOpen(!searchOpen);
          if (searchOpen) setQuery("");
        }} />
    } />
    <div className="message-contacts" aria-label="Rental partner shortcuts">
      {partners.map((partner) => <button type="button" key={partner} className="message-contact"
        aria-label={`New draft for ${partner}`} onClick={() => compose(partner)}>
        <PartnerInitial name={partner} />
        <span>{partner}</span>
      </button>)}
    </div>
    {searchOpen && <label className="message-search">
      <Icon name="search" />
      <span className="clip-label">Search partners or drafts</span>
      <input type="search" placeholder="Search partners or drafts" value={query} autoFocus
        onChange={(event) => setQuery(event.target.value)} />
    </label>}
    <section className="message-inbox" aria-labelledby="message-inbox-title">
      <h2 className="section-title" id="message-inbox-title">Draft inbox</h2>
      <p className="message-note" role={online ? undefined : "status"}>{online ? "Demo drafts stay on this device." :
        "You’re offline. You can still read and save drafts."}</p>
      {!ready ? <p className="state-copy" role="status">Loading drafts…</p> :
        threads.length ? <ul className="message-threads">{threads.map(({ partner, drafts, preview }) =>
          <li key={partner}>
            <button type="button" className="message-thread" onClick={() => {
              if (drafts.length) setPanel({ type: "drafts", partner });
              else compose(partner);
            }}>
              <PartnerInitial name={partner} />
              <span className="message-thread-copy">
                <strong>{partner}</strong>
                <span>{preview?.text ?? "No saved drafts"}</span>
              </span>
              {preview ? <span className="message-thread-meta">
                {formatDraftDate(preview.created)}
                <span className="message-draft-count">{drafts.length}<span className="clip-label"> saved {drafts.length === 1 ? "draft" : "drafts"}</span></span>
              </span> : <Icon name="right" />}
            </button>
          </li>)}</ul> :
          <Empty title="No matching drafts">Try a different partner name or message.</Empty>}
    </section>
    <div className="message-actions">
      <button className="primary-action" type="button" onClick={() => compose()}><Icon name="plus" />New draft</button>
    </div>
    {panel && <Panel title={panel.type === "compose" ? "New draft" : panel.partner} close={closePanel}>
      {panel.type === "compose" ?
        <DraftForm initialPartner={panel.partner} ready={ready} onSave={onSave} onClose={closePanel} /> :
        <div className="panel-stack">
          <ul className="message-list" aria-label="Saved drafts">
            {messages.filter((draft) => draft.partner === panel.partner).map((draft) =>
              <li key={draft.id} className="state-copy message-content">{draft.text}</li>)}
          </ul>
          <button className="primary-action" type="button" onClick={() => compose(panel.partner)}><Icon name="plus" />New draft</button>
        </div>}
    </Panel>}
  </>;
}
