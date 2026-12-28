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

const OBJET = "Nouveau message depuis le portfolio";
/** FormSubmit répond d'habitude en moins d'une seconde, mais il lui arrive de ne jamais répondre. */
const PATIENCE = 8000;
const ESSAIS = 2;

interface FormSubmitResponse {
  success?: boolean | "true" | "false";
}

async function envoyer(champs: Record<string, string>) {
  const arret = new AbortController();
  const minuteur = setTimeout(() => arret.abort(), PATIENCE);
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(champs),
      signal: arret.signal,
    });
    const result = await response.json() as FormSubmitResponse | null;
    return response.ok && result?.success !== false && result?.success !== "false";
  } finally {
    clearTimeout(minuteur);
  }
}

export default function Contact() {
  usePageMeta(PAGE_META.contact);
  usePalette(CONTACT);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  /** Numéro de l'essai en cours, 0 quand rien ne part. */
  const [essai, setEssai] = useState(0);
  const [status, setStatus] = useState<null | { ok: boolean; msg: string }>(null);
  const [honeypot, setHoneypot] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const champs = { ...formData, _subject: OBJET, _template: "table", _honey: honeypot, _url: window.location.href };

    let ok = false;
    for (let n = 1; n <= ESSAIS && !ok; n++) {
      setEssai(n);
      ok = await envoyer(champs).catch(() => false);
    }

    setEssai(0);
    if (ok) {
      setStatus({ ok, msg: "Ton message a bien été envoyé. Merci !" });
      setFormData({ name: "", email: "", message: "" });
      setHoneypot("");
    } else {
      setStatus({ ok, msg: "Le service d’envoi ne marche pas pour le moment. Ton message n’est pas perdu :" });
    }
  };

  const parMail = `mailto:${FORM_RECIPIENT}?subject=${encodeURIComponent(OBJET)}&body=${encodeURIComponent(`${formData.message}\n\n${formData.name}`)}`;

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

        <form className="verre" onSubmit={handleSubmit} aria-busy={essai > 0}>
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
          <button type="submit" className="bouton" disabled={essai > 0}>
            {essai === 0 ? "Envoyer" : essai === 1 ? "Envoi..." : "Nouvel essai..."}
          </button>
          {status && (
            <p className={`contact__etat ${status.ok ? "ok" : "erreur"}`} role={status.ok ? "status" : "alert"}>
              {status.msg}
              {!status.ok && <> <a href={parMail}>envoie-le depuis ta boîte mail</a>, il y est déjà recopié.</>}
            </p>
          )}
        </form>
      </main>
      <PiedDePage />
    </>
  );
}
