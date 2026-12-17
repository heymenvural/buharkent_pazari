import { Schema, model, models, type Model, type Types } from "mongoose";

/** "Stoğa gelince haber ver" kaydı: stok gelince e-posta gider ve kayıt silinir */
export interface IStockAlert {
  _id: Types.ObjectId;
  listing: Types.ObjectId;
  variantId: Types.ObjectId;
  email: string;
  createdAt: Date;
}

const StockAlertSchema = new Schema<IStockAlert>(
  {
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true, index: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 120 },
    // 90 gün içinde stok gelmezse kayıt kendiliğinden silinir
    createdAt: { type: Date, default: Date.now, index: { expires: 60 * 60 * 24 * 90 } },
  },
  { timestamps: false }
);
StockAlertSchema.index({ listing: 1, variantId: 1, email: 1 }, { unique: true });

export const StockAlert: Model<IStockAlert> =
  (models.StockAlert as Model<IStockAlert>) ?? model<IStockAlert>("StockAlert", StockAlertSchema);
