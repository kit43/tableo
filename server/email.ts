import { Resend } from 'resend';

interface AuthEmail {
  to: string;
  subject: string;
  url: string;
  intro: string;
  action: string;
}

const resendKey = process.env.RESEND_API_KEY;
const from = process.env.AUTH_EMAIL_FROM ?? 'TABLÉO <noreply@tableo.ca>';

export const sendAuthEmail = async ({
  to,
  subject,
  url,
  intro,
  action,
}: AuthEmail) => {
  if (!resendKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error("RESEND_API_KEY manquante pour envoyer l'email d'authentification.");
    }
    console.log(`[auth email demo] ${subject} → ${to}`);
    console.log(`[auth email demo] ${url}`);
    return;
  }

  const resend = new Resend(resendKey);
  const { error } = await resend.emails.send({
    from,
    to,
    subject,
    text: `${intro}\n\n${action}: ${url}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#222">
        <h1 style="font-size:22px;color:#2F5D50">TABLÉO</h1>
        <p>${intro}</p>
        <p style="margin:28px 0">
          <a href="${url}" style="background:#2F5D50;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700">
            ${action}
          </a>
        </p>
        <p style="font-size:12px;color:#666">Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Resend: ${error.message}`);
  }
};
