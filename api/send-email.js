/**
 * Función serverless para Vercel (/api/send-email)
 * Envía la carta de respuesta directamente a tu correo electrónico
 * usando la API REST de Resend (sin dependencias extra en package.json).
 *
 * Variables de entorno requeridas en Vercel (Settings -> Environment Variables):
 *   RESEND_API_KEY  = Tu API key de Resend (https://resend.com/api-keys)
 *   EMAIL_TO        = Correo electrónico donde quieres recibir la carta
 *   EMAIL_FROM      = (Opcional) Remitente verificado en Resend.
 *                     Por defecto usa "Navidad Contigo <onboarding@resend.dev>".
 *
 * Nota: No pongas claves privadas ni el correo destino en script.js; solo aquí en el servidor.
 */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripLineBreaks(value) {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Solicitud inválida.' });
    }
  }

  const { name, mood, message } = body && typeof body === 'object' ? body : {};
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (!cleanMessage) {
    return res.status(400).json({ ok: false, error: 'La carta no puede estar vacía.' });
  }

  if (cleanMessage.length > 3500) {
    return res.status(400).json({ ok: false, error: 'El mensaje es demasiado largo.' });
  }

  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const emailTo = (process.env.EMAIL_TO || '').trim();
  const emailFrom =
    stripLineBreaks(process.env.EMAIL_FROM || '') ||
    'Navidad Contigo <onboarding@resend.dev>';

  // Si aún no has configurado las variables en Vercel, responde en modo maqueta
  if (!apiKey || !emailTo) {
    return res.status(200).json({
      ok: true,
      configured: false,
      message:
        'Esqueleto listo. Agrega RESEND_API_KEY y EMAIL_TO en Vercel para activar el envío real por correo.',
    });
  }

  if (!isValidEmail(emailTo)) {
    return res.status(500).json({
      ok: false,
      configured: true,
      error: 'El correo destino configurado en EMAIL_TO no es válido.',
    });
  }

  const cleanName =
    typeof name === 'string' && stripLineBreaks(name)
      ? stripLineBreaks(name).slice(0, 80)
      : 'Tu ingeniera';
  const cleanMood =
    typeof mood === 'string' && stripLineBreaks(mood)
      ? stripLineBreaks(mood).slice(0, 80)
      : '';

  const subject = `Nueva carta de respuesta — ${cleanName}`;

  const textLines = [
    'Nueva carta de respuesta — Navidad Contigo',
    `De: ${cleanName}`,
    cleanMood ? `Emoción: ${cleanMood}` : null,
    '',
    cleanMessage,
  ].filter((line) => line !== null);

  const safeName = escapeHtml(cleanName);
  const safeMood = escapeHtml(cleanMood);
  const safeMessage = escapeHtml(cleanMessage).replace(/\r?\n/g, '<br />');

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background-color:#31050f;font-family:Georgia,serif;color:#faf6f0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#faf6f0;color:#2b1115;border:1px solid #d4af37;">
      <tr>
        <td style="padding:28px 32px;border-bottom:1px solid rgba(212,175,55,0.45);text-align:center;background-color:#4b0816;color:#faf6f0;">
          <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#e6c86e;">Navidad Contigo</p>
          <h1 style="margin:0;font-size:24px;font-weight:normal;">Nueva carta de respuesta</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:28px 32px;">
          <p style="margin:0 0 8px;font-size:15px;"><strong>De:</strong> ${safeName}</p>
          ${safeMood ? `<p style="margin:0 0 18px;font-size:15px;"><strong>Emoción:</strong> ${safeMood}</p>` : ''}
          <div style="margin-top:18px;padding:18px 20px;border-left:3px solid #b88a1e;background-color:#fffdf9;font-size:16px;line-height:1.7;color:#2b1115;">
            ${safeMessage}
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;text-align:center;font-family:Arial,sans-serif;font-size:12px;color:#7a595f;border-top:1px solid rgba(212,175,55,0.35);">
          Enviado desde tu página navideña interactiva
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [emailTo],
        subject,
        text: textLines.join('\n'),
        html,
      }),
    });

    const data = await emailResponse.json().catch(() => ({}));
    if (!emailResponse.ok || data.error) {
      let friendlyError =
        'El servicio de correo rechazó el envío. Revisa RESEND_API_KEY, EMAIL_TO y EMAIL_FROM en Vercel.';
      if (emailResponse.status === 401) {
        friendlyError = 'La clave RESEND_API_KEY no es válida. Revísala en Vercel.';
      } else if (emailResponse.status === 403) {
        friendlyError =
          'Si usas el remitente por defecto (onboarding@resend.dev), EMAIL_TO debe ser el mismo correo con el que creaste tu cuenta en Resend.';
      }
      return res.status(502).json({
        ok: false,
        configured: true,
        error: friendlyError,
      });
    }

    return res.status(200).json({
      ok: true,
      configured: true,
      message: 'Tu carta fue enviada directo al correo electrónico.',
    });
  } catch {
    return res.status(500).json({
      ok: false,
      configured: true,
      error: 'No se pudo conectar con el servicio de correo en este momento.',
    });
  }
}
