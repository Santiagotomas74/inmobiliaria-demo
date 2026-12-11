import mongoose, { Schema, type Model } from "mongoose";

import {
  NOTIFICATION_TYPES,
  NOTIFICATION_MODULES,
  NOTIFICATION_PRIORITIES,
  type NotificationDocument,
} from "@/types/notification";

/* ========================================= */
/* SCHEMA                                    */
/* ========================================= */

const NotificationSchema = new Schema<NotificationDocument>(
  {
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },

    module: {
      type: String,
      enum: NOTIFICATION_MODULES,
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    entityId: {
      type: String,
      default: null,
    },

    href: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    priority: {
      type: String,
      enum: NOTIFICATION_PRIORITIES,
      default: "normal",
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
      default: null,
    },

    deletedAt: {
      type: Date,
      default: null,
    },

    deduplicationKey: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,

    collection: "notifications",

    versionKey: false,
  },
);

/* ========================================= */
/* ÍNDICES                                   */
/* ========================================= */

NotificationSchema.index({
  deletedAt: 1,
  createdAt: -1,
  _id: -1,
});

NotificationSchema.index({
  deletedAt: 1,
  isRead: 1,
  createdAt: -1,
});

NotificationSchema.index({
  deletedAt: 1,
  module: 1,
  createdAt: -1,
});

NotificationSchema.index({
  deletedAt: 1,
  type: 1,
  createdAt: -1,
});

/* ========================================= */
/* MODELO                                    */
/* ========================================= */

const Notification: Model<NotificationDocument> =
  (mongoose.models.Notification as Model<NotificationDocument>) ||
  mongoose.model<NotificationDocument>("Notification", NotificationSchema);

export default Notification;
