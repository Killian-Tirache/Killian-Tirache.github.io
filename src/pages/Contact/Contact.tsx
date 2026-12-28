import "./Contact.css";
import { useState } from "react";
import usePageMeta from "../../hooks/usePageMeta";
import { PAGE_META } from "../../data/pageMeta";
import { LINKEDIN, mondeDe } from "../../data/mondes";
import usePalette from "../../hooks/usePalette";
import Lien from "../../components/Lien";
import PiedDePage from "../../components/PiedDePage";

// L'adresse reste décodable côté client, mais n'apparaît pas en clair pour les
// robots qui se contentent de chercher des emails dans le HTML et le JavaScript.
const FORM_RECIPIENT = atob("a2lsbGlhbnRpcmFjaGUyQGdtYWlsLmNvbQ==");
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${FORM_RECIPIENT}`;

const CONTACT = mondeDe("contact");

interface FormSubmitResponse {
  success?: boolean | "true" | "false";
}

export default function Contact() {
  usePageMeta(PAGE_META.contact);
  usePalette(CONTACT);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<null | { ok: boolean; msg: string }>(null);
  const [honeypot, setHoneypot] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...formData,
          _subject: "Nouveau message depuis le portfolio",
          _template: "table",
          _honey: honeypot,
          _url: window.location.href,
        }),
      });

      const result = await response.json().catch(() => null) as FormSubmitResponse | null;
      const serviceRejected = result?.success === false || result?.success === "false";

      if (!response.ok || serviceRejected) {
        throw new Error("FormSubmit a refusé le message");
      }

      setStatus({ ok: true, msg: "Ton message a bien été envoyé. Merci !" });
      setFormData({ name: "", email: "", message: "" });
      setHoneypot("");
    } catch {
      setStatus({
        ok: false,
        msg: "Le message n'a pas pu être envoyé. Réessaie dans quelques instants.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <main id="main-content" className="page contact" tabIndex={-1}>
        <div className="texte">
          <h1>Contact</h1>
          <p className="chapeau">
            Une idée, un projet, une collaboration ? N’hésite pas à m’envoyer un message, je te répondrai avec plaisir.
          </p>
          <p>
            Tu peux aussi me trouver sur <Lien url={LINKEDIN}>LinkedIn</Lien>.
          </p>
        </div>

        <form className="verre" onSubmit={handleSubmit} aria-busy={submitting}>
          <input
            name="_honey"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            hidden
          />
          <div>
            <label htmlFor="name">Nom</label>
            <input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Ton nom" required autoComplete="name" />
          </div>
          <div>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Ton email" required autoComplete="email" />
          </div>
          <div>
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="Dis-moi tout !" rows={6} required />
          </div>
          <button type="submit" className="bouton" disabled={submitting}>
            {submitting ? "Envoi..." : "Envoyer"}
          </button>
          {status && (
            <p className={`contact__etat ${status.ok ? "ok" : "erreur"}`} role={status.ok ? "status" : "alert"}>
              {status.msg}
            </p>
          )}
        </form>
      </main>
      <PiedDePage />
    </>
  );
}
