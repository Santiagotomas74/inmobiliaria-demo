export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

export interface PushSubscriptionData {
  endpoint: string;
  expirationTime: number | null;
  keys: PushSubscriptionKeys;
}

export interface PushSubscriptionDocument extends PushSubscriptionData {
  active: boolean;
  lastUsedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/* ========================================= */
/* PAYLOAD DE NOTIFICACIÓN                    */
/* ========================================= */

export type PushNotificationType = "new_contact" | "new_valuation" | "test";

export interface PushNotificationPayload {
  title: string;
  body: string;
  url: string;
  type: PushNotificationType;
  tag?: string;
  icon?: string;
  badge?: string;
}

/* ========================================= */
/* RESPUESTAS DE LA API                       */
/* ========================================= */

export interface PushActionResponse {
  success: boolean;
  message?: string;
}

export interface PushSendResult {
  total: number;
  sent: number;
  failed: number;
  removed: number;
}
/* ========================================= */
/* WEB PUSH CLIENT STATUS                    */
/* ========================================= */

export type WebPushStatus =
  | "loading"
  | "unsupported"
  | "denied"
  | "inactive"
  | "active"
  | "error";

/* ========================================= */
/* WEB PUSH CLIENT STATE                     */
/* ========================================= */

export interface WebPushState {
  status: WebPushStatus;
  supported: boolean;
  permission: NotificationPermission;
  subscription: PushSubscriptionData | null;
  error: string | null;
}

/* ========================================= */
/* WEB PUSH TEST RESPONSE                    */
/* ========================================= */

export interface PushTestResponse extends PushActionResponse {
  data?: PushSendResult;
}
