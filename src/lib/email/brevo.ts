import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

export interface SendDeliveryEmailInput {
  toEmail: string;
  toName: string;
  dogName?: string;
  planTitle?: string;
  appBaseUrl?: string;
}

export interface BrevoSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Envia o e-mail transacional de entrega do Manual Completo de Adestramento Canino via Brevo.
 */
export async function sendProductDeliveryEmail(
  input: SendDeliveryEmailInput,
): Promise<BrevoSendResult> {
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    console.warn('[Brevo] BREVO_API_KEY não configurada. E-mail de entrega não enviado.');
    return { success: false, error: 'BREVO_API_KEY não configurada.' };
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL || 'contato@smartdog.com';
  const senderName = process.env.BREVO_SENDER_NAME || 'SmartDog';
  const baseUrl = input.appBaseUrl || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const downloadUrl = `${baseUrl.replace(/\/$/, '')}/downloads/Manual-Completo-Adestramento-Canino.pdf`;

  const dogGreeting = input.dogName ? ` e seu parceiro(a) ${input.dogName}` : '';
  const planInfo = input.planTitle ? ` (${input.planTitle})` : '';

  const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Seu Manual SmartDog</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAFAF7; color: #1E201F; margin: 0; padding: 24px; }
    .container { max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #EFEAE6; box-shadow: 0 4px 20px rgba(0,0,0,0.04); }
    .header { background-color: #FDF9F4; padding: 32px 24px; text-align: center; border-bottom: 1px solid #F5EAE0; }
    .logo-text { font-size: 26px; font-weight: 800; color: #1E201F; margin: 0; letter-spacing: -0.5px; }
    .logo-dog { color: #E87A38; }
    .tagline { font-size: 13px; color: #6D6864; margin-top: 4px; font-weight: 500; }
    .content { padding: 32px 28px; }
    h1 { font-size: 22px; font-weight: 800; color: #1E201F; margin-top: 0; margin-bottom: 16px; line-height: 1.3; }
    p { font-size: 15px; line-height: 1.6; color: #4A4543; margin-top: 0; margin-bottom: 16px; }
    .highlight-card { background-color: #F8FAF7; border: 1px solid #D6EAD8; border-radius: 12px; padding: 20px; margin: 24px 0; }
    .highlight-title { font-weight: 700; color: #137230; font-size: 15px; margin-bottom: 8px; }
    .features-list { list-style: none; padding: 0; margin: 0; font-size: 14px; color: #3A403A; }
    .features-list li { margin-bottom: 6px; padding-left: 20px; position: relative; }
    .features-list li::before { content: '✓'; position: absolute; left: 0; color: #137230; font-weight: bold; }
    .btn-container { text-align: center; margin: 32px 0 24px; }
    .btn { display: inline-block; background-color: #137230; color: #ffffff !important; text-decoration: none; font-size: 16px; font-weight: 700; padding: 16px 32px; border-radius: 12px; box-shadow: 0 4px 12px rgba(19,114,48,0.25); }
    .guarantee-box { font-size: 13px; color: #736E6A; background: #FFF9F5; border: 1px solid #FBE7D9; border-radius: 8px; padding: 12px 16px; margin-top: 24px; text-align: center; }
    .footer { background: #F8FAF7; padding: 24px; text-align: center; font-size: 12px; color: #8F8A85; border-top: 1px solid #EEEEEE; }
    .footer a { color: #E87A38; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo-text">smart<span class="logo-dog">dog</span></div>
      <div class="tagline">Adestramento de cães com o método certo</div>
    </div>
    
    <div class="content">
      <h1>Parabéns, ${input.toName}! 🐾</h1>
      <p>Seu acesso ao <strong>SmartDog${planInfo}</strong> foi aprovado com sucesso. Estamos prontos para iniciar a transformação da convivência com você${dogGreeting}!</p>
      
      <div class="highlight-card">
        <div class="highlight-title">O que você tem em mãos agora:</div>
        <ul class="features-list">
          <li><strong>Manual Completo (34 páginas em PDF)</strong> com método de reforço positivo</li>
          <li><strong>13 Capítulos práticos:</strong> da fase de filhote à maturidade</li>
          <li><strong>Sinais de calma:</strong> aprenda a ler e se comunicar com seu cão</li>
          <li><strong>8 Comandos fundamentais:</strong> Senta, Fica, Vem, Junto, Não, Deita, Solta e Casinha</li>
          <li><strong>Cronograma de 28 dias:</strong> passo a passo estruturado para resultados rápidos</li>
          <li><strong>Fichas de avaliação e rotina:</strong> para acompanhar a evolução diária</li>
        </ul>
      </div>

      <div class="btn-container">
        <a href="${downloadUrl}" class="btn" target="_blank" rel="noopener noreferrer">
          Baixar Manual Completo em PDF
        </a>
      </div>

      <p style="font-size: 13px; color: #736E6A; text-align: center;">
        Dica: Guarde este e-mail para acessar o material quando quiser em qualquer dispositivo.
      </p>

      <div class="guarantee-box">
        🛡️ <strong>Garantia Incondicional de 7 Dias:</strong> se aplicar o método e não notar evolução, basta nos enviar um e-mail para receber 100% de reembolso sem burocracia.
      </div>
    </div>

    <div class="footer">
      <p style="margin: 0 0 8px;">Dúvidas ou suporte? Escreva para <a href="mailto:suporte@smartdog.com">suporte@smartdog.com</a></p>
      <p style="margin: 0;">SmartDog Treinamentos &copy; ${new Date().getFullYear()} — Todos os direitos reservados.</p>
    </div>
  </div>
</body>
</html>
  `.trim();

  // Opcionalmente lê o arquivo local para anexar em base64 se existir e couber
  const attachments: Array<{ name: string; content: string }> = [];
  try {
    const pdfPath = path.join(
      process.cwd(),
      'meu-clone',
      'public',
      'downloads',
      'Manual-Completo-Adestramento-Canino.pdf',
    );
    const altPdfPath = path.join(
      process.cwd(),
      'public',
      'downloads',
      'Manual-Completo-Adestramento-Canino.pdf',
    );
    const resolvedPath = fs.existsSync(pdfPath)
      ? pdfPath
      : fs.existsSync(altPdfPath)
        ? altPdfPath
        : null;

    if (resolvedPath) {
      const fileBuffer = fs.readFileSync(resolvedPath);
      // Brevo suporta anexos em base64 até vários MB
      attachments.push({
        name: 'Manual-Completo-Adestramento-Canino.pdf',
        content: fileBuffer.toString('base64'),
      });
    }
  } catch (err) {
    console.warn('[Brevo] Não foi possível carregar PDF para anexo direto, o link foi mantido no corpo:', err);
  }

  const payload: Record<string, unknown> = {
    sender: { name: senderName, email: senderEmail },
    to: [{ email: input.toEmail, name: input.toName }],
    subject: `🐾 Seu Acesso ao SmartDog — Manual Completo de Adestramento Canino`,
    htmlContent,
  };

  if (attachments.length > 0) {
    payload.attachment = attachments;
  }

  try {
    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Brevo] Erro ao enviar e-mail transacional:', response.status, errorText);
      return { success: false, error: `Brevo HTTP ${response.status}: ${errorText}` };
    }

    const data = (await response.json().catch(() => ({}))) as { messageId?: string };
    console.log('[Brevo] E-mail de entrega enviado com sucesso! Message ID:', data.messageId);
    return { success: true, messageId: data.messageId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[Brevo] Exceção ao chamar API:', msg);
    return { success: false, error: msg };
  }
}
