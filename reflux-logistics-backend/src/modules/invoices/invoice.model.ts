import { model, Schema, type Types } from "mongoose";

const invoiceSchema = new Schema({
  number: { type: String, required: true, unique: true },
  partnerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  partnerName: { type: String, required: true },
  role: { type: String, required: true, enum: ["driver", "restaurant_owner"] },
  month: { type: String, required: true },
  jobs: { type: Number, required: true },
  salesKobo: { type: Number, required: true },
  commissionKobo: { type: Number, required: true },
  paidKobo: { type: Number, default: 0 },
  status: { type: String, enum: ["draft", "issued"], default: "draft" },
  dueDate: Date,
  payments: [{ _id: false, amountKobo: Number, reference: String, paidOn: Date, recordedBy: Schema.Types.ObjectId }],
}, { timestamps: true });

// One bank reference can't pay two invoices.
invoiceSchema.index({ "payments.reference": 1 },
  { unique: true, partialFilterExpression: { "payments.reference": { $type: "string" } } });

// Reflux's own account, where partners pay commission.
const accountSchema = new Schema({
  key: { type: String, unique: true, default: "company" },
  bankName: String, accountNumber: String, accountName: String,
});

export const Invoice = model("Invoice", invoiceSchema);
export const CompanyAccount = model("CompanyAccount", accountSchema);

export const overdueIds = (): Promise<Types.ObjectId[]> => Invoice.distinct("partnerId", {
  status: "issued", dueDate: { $lt: new Date() }, $expr: { $lt: ["$paidKobo", "$commissionKobo"] },
});