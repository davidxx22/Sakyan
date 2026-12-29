import { useState, type FormEvent } from "react";
import { partners, type Message } from "./data";
import { Empty, SecondaryPageHeader } from "./design";

export function Messages({ messages, online, ready, onSave }: {
  messages: Message[]; online: boolean; ready: boolean; onSave: (partner: string, text: string) => boolean;
}) {
  const [partner, setPartner] = useState(partners[0]);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState({ error: false, text: "" });
  const drafts = messages.filter((message) => message.partner === partner);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text) {
      setFeedback({ error: true, text: "Write a message before saving." });
      return;
    }
    if (!onSave(partner, text)) {
      setFeedback({ error: true, text: "This browser couldn’t save your draft. Try again." });
      return;
    }
    setInput("");
    setFeedback({ error: false, text: "Demo draft saved" });
  }

  return <>
    <SecondaryPageHeader title="Messages" />
    <div className="message-composer">
      <p className="panel-copy">{online ? "Demo drafts stay on this device. Live partner messaging isn’t connected." :
        "You’re offline. Live messaging needs a connection. You can still save a demo draft here."}</p>
      <form className="panel-form" onSubmit={save}>
        <label>Rental partner<select value={partner} onChange={(event) => { setPartner(event.target.value); setFeedback({ error: false, text: "" }); }}>
          {partners.map((name) => <option key={name}>{name}</option>)}
        </select></label>
        <label>Message<textarea value={input} onChange={(event) => setInput(event.target.value)} rows={4} maxLength={500} required /></label>
        <button className="primary-action" type="submit" disabled={!ready}>Save demo draft</button>
        {feedback.text && <p className={feedback.error ? "form-error" : "state-copy"} role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
      </form>
    </div>
    <section className="message-drafts" aria-labelledby="message-drafts-title">
      <h2 className="section-title" id="message-drafts-title">Saved drafts</h2>
      {!ready ? <p className="state-copy" role="status">Loading drafts…</p> :
        drafts.length ? <ul className="message-list">{drafts.map((draft) => <li key={draft.id} className="state-copy message-content">{draft.text}</li>)}</ul> :
          <Empty title="No saved drafts">Drafts for this partner will appear here.</Empty>}
    </section>
  </>;
}
