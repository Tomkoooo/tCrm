import mongoose, { Schema, type Types } from 'mongoose';

/** One row per accepted inbound call: the unique index is what makes a resend harmless. */
export interface IWebhookDelivery {
  _id: Types.ObjectId;
  source: string;
  externalId: string;
  receivedAt: Date;
}

const WebhookDeliverySchema = new Schema<IWebhookDelivery>({
  source: { type: String, required: true },
  externalId: { type: String, required: true },
  receivedAt: { type: Date, required: true, default: Date.now },
});

WebhookDeliverySchema.index({ source: 1, externalId: 1 }, { unique: true });

export const WebhookDelivery =
  (mongoose.models.WebhookDelivery as mongoose.Model<IWebhookDelivery>) ||
  mongoose.model<IWebhookDelivery>('WebhookDelivery', WebhookDeliverySchema);
