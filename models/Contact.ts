import mongoose, { Schema, type Model } from "mongoose";

import {
  CONTACT_STATUSES,
  CONTACT_TYPES,
  CONTACT_SOURCES,
  CONTACT_PRIORITIES,
  type ContactData,
} from "@/types/contact";

const ContactSchema = new Schema<ContactData>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      maxlength: 200,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 40,
    },

    type: {
      type: String,
      enum: CONTACT_TYPES,
      default: "general",
      required: true,
    },

    source: {
      type: String,
      enum: CONTACT_SOURCES,
      default: "web",
    },

    propertyId: {
      type: String,
      default: null,
      ref: "Property",
    },

    propertyTitle: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    status: {
      type: String,
      enum: CONTACT_STATUSES,
      default: "pendiente",
    },

    priority: {
      type: String,
      enum: CONTACT_PRIORITIES,
      default: "normal",
    },

    internalNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 10000,
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    contactedAt: {
      type: String,
      default: null,
    },

    followUpAt: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,

    collection: "contacts",

    versionKey: false,
  },
);

/* ========================================= */
/* ÍNDICES                                   */
/* ========================================= */

ContactSchema.index({
  createdAt: -1,
});

ContactSchema.index({
  status: 1,
  createdAt: -1,
});

ContactSchema.index({
  isRead: 1,
  createdAt: -1,
});

ContactSchema.index({
  propertyId: 1,
});

ContactSchema.index({
  followUpAt: 1,
});
ContactSchema.index({
  source: 1,
  createdAt: -1,
});

ContactSchema.index({
  propertyId: 1,
  source: 1,
  createdAt: -1,
});

const Contact =
  (mongoose.models.Contact as Model<ContactData>) ||
  mongoose.model<ContactData>("Contact", ContactSchema);

export default Contact;
