import mongoose from 'mongoose';

const Schema = mongoose.Schema

const BudgetSchema = new Schema(
    {
        _id: { type: String, required: true },
        kind: { type: String, required: true, enum: ["cycle", "week"] },
        periodKey: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        amount: {
            type: Number,
            required: true,
            validate: { validator: (value: number) => Number.isFinite(value) && value > 0, message: "amount must be greater than 0" }
        },
        createdDate: { type: Date, default: Date.now },
        updatedDate: { type: Date, default: Date.now }
    }
);

BudgetSchema.index({ kind: 1, periodKey: 1 }, { unique: true });

export const BudgetModel = mongoose.models.Budgets || mongoose.model("Budgets", BudgetSchema);
