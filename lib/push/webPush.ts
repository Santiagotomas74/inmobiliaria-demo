import "server-only";

import * as webPush from "web-push";

/* ========================================= */
/* CONFIGURATION                             */
/* ========================================= */

let configured = false;

/* ========================================= */
/* GET WEB PUSH INSTANCE                     */
/* ========================================= */

export function getWebPush() {
  if (configured) {
    return webPush;
  }

  /* ======================================= */
  /* ENVIRONMENT VARIABLES                   */
  /* ======================================= */

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();

  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();

  const subject = process.env.VAPID_SUBJECT?.trim();

  /* ======================================= */
  /* VALIDATION                              */
  /* ======================================= */

  if (!publicKey || !privateKey || !subject) {
    throw new Error(
      "Las variables de entorno de Web Push no están configuradas.",
    );
  }

  if (!subject.startsWith("mailto:") && !subject.startsWith("https://")) {
    throw new Error(
      "VAPID_SUBJECT debe ser un correo mailto: o una URL HTTPS.",
    );
  }

  /* ======================================= */
  /* CONFIGURE VAPID                         */
  /* ======================================= */

  webPush.setVapidDetails(subject, publicKey, privateKey);

  configured = true;

  /* ======================================= */
  /* RETURN                                  */
  /* ======================================= */

  return webPush;
}
