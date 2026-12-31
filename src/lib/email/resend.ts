import "server-only";

import { Resend } from "resend";

let resend: Resend | null = null;

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  resend ??= new Resend(apiKey);

  return resend;
}

type SendEmailInput = {
  to: string;
  subject: string;
  url: string;
  action: "verify" | "reset";
};

export async function sendAuthEmail({
  to,
  subject,
  url,
  action,
}: SendEmailInput) {
  const from = process.env.RESEND_FROM_EMAIL;

  if (!from) {
    throw new Error("RESEND_FROM_EMAIL is not configured");
  }

  const message =
    action === "verify"
      ? `Welcome to Cartsol!

Please verify your email address by opening this link:

${url}

This link will expire after one hour.`
      : `We received a request to reset your Cartsol password.

Reset your password using this link:

${url}

If you did not request this, you can ignore this email.`;

  const { error } = await getResendClient().emails.send({
    from,
    to,
    subject,
    text: message,
  });

  if (error) {
    throw new Error(`Failed to send authentication email: ${error.message}`);
  }
}
