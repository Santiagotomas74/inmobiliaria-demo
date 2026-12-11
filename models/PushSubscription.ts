import mongoose, { Schema, type Model } from "mongoose";

import type { PushSubscriptionDocument } from "@/types/push";

/* ========================================= */
/* SUBSCRIPTION KEYS                         */
/* ========================================= */

const PushSubscriptionKeysSchema = new Schema(
  {
    p256dh: {
      type: String,
      required: true,
      maxlength: 200,
    },

    auth: {
      type: String,
      required: true,
      maxlength: 100,
    },
  },
  {
    _id: false,
  },
);

/* ========================================= */
/* PUSH SUBSCRIPTION SCHEMA                  */
/* ========================================= */

const PushSubscriptionSchema = new Schema<PushSubscriptionDocument>(
  {
    endpoint: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 2048,
    },

    expirationTime: {
      type: Number,
      default: null,
    },

    keys: {
      type: PushSubscriptionKeysSchema,
      required: true,
    },

    active: {
      type: Boolean,
      default: true,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "push_subscriptions",
  },
);

/* ========================================= */
/* INDEXES                                   */
/* ========================================= */

PushSubscriptionSchema.index({
  active: 1,
});

/* ========================================= */
/* MODEL                                     */
/* ========================================= */

const PushSubscription: Model<PushSubscriptionDocument> =
  (mongoose.models.PushSubscription as Model<PushSubscriptionDocument>) ||
  mongoose.model<PushSubscriptionDocument>(
    "PushSubscription",
    PushSubscriptionSchema,
  );

export default PushSubscription;
