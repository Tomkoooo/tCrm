import mongoose, { Schema, type Types } from 'mongoose';
import type { SecretAccessAction } from '../constants';

/** Who did what with which secret. Rows outlive the project they refer to; values are never stored. */
export interface ISecretAccessLog {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  projectName: string;
  itemId?: Types.ObjectId;
  itemKey?: string;
  /** A user id, or the name of a machine caller. */
  actorId: string;
  actorName: string;
  action: SecretAccessAction;
  at: Date;
}

const SecretAccessLogSchema = new Schema<ISecretAccessLog>({
  projectId: { type: Schema.Types.ObjectId, required: true },
  projectName: { type: String, required: true },
  itemId: { type: Schema.Types.ObjectId },
  itemKey: { type: String },
  actorId: { type: String, required: true },
  actorName: { type: String, required: true },
  action: {
    type: String,
    required: true,
    enum: ['reveal', 'copy', 'create', 'update', 'delete', 'share', 'system'],
  },
  at: { type: Date, required: true, default: Date.now },
});

SecretAccessLogSchema.index({ projectId: 1, at: -1 });

export const SecretAccessLog =
  (mongoose.models.SecretAccessLog as mongoose.Model<ISecretAccessLog>) ||
  mongoose.model<ISecretAccessLog>('SecretAccessLog', SecretAccessLogSchema);
