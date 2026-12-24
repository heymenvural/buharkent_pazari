import { Schema, model, models, type Model, type Types } from "mongoose";

/** Bir kullanıcının bildirime izin verdiği tarayıcı/telefon */
export interface IPushSub {
  user: Types.ObjectId;
  endpoint: string;
  keys: { p256dh: string; auth: string };
  createdAt: Date;
}

const PushSubSchema = new Schema<IPushSub>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    endpoint: { type: String, required: true, unique: true, maxlength: 1000 },
    keys: {
      p256dh: { type: String, required: true, maxlength: 200 },
      auth: { type: String, required: true, maxlength: 100 },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const PushSub: Model<IPushSub> = models.PushSub || model<IPushSub>("PushSub", PushSubSchema);
