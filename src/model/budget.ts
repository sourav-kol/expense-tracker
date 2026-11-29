import mongoose from 'mongoose';

const Schema = mongoose.Schema

const isPositiveAmount = (value: number) => Number.isFinite(value) && value > 0;

const BudgetItemSchema = new Schema(
    {
        category: { type: String, required: true },
        amount: {
            type: Number,
            required: true,
            validate: { validator: isPositiveAmount, message: "amount must be greater than 0" }
        },
    },
    { _id: false }
);

const BudgetSchema = new Schema(
    {
        _id: { type: String, required: true },
        kind: { type: String, required: true, enum: ["cycle", "week"] },
        periodKey: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        items: { type: [BudgetItemSchema], default: undefined },
        amount: { type: Number },
        createdDate: { type: Date, default: Date.now },
        updatedDate: { type: Date, default: Date.now }
    }
);

BudgetSchema.index({ kind: 1, periodKey: 1 }, { unique: true });

export const BudgetModel = mongoose.models.Budgets || mongoose.model("Budgets", BudgetSchema);
