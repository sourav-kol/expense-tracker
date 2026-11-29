import mongoose, { PipelineStage } from 'mongoose';

const Schema = mongoose.Schema

const ExpenseSchema = new Schema<string>(
    {
        _id: { type: String, required: true },
        title: { type: String, required: true },
        category: { type: String, required: true },
        spentDate: { type: Date, required: false, default: Date.now },
        amount: { type: Number, required: true },
        createdDate: { type: Date, default: Date.now },
        description: { type: String, required: false }
    }
);

export const ExpenseModel = mongoose.models.Expenses || mongoose.model("Expenses", ExpenseSchema);

// Runs an aggregation over expenses whose createdDate falls within [startDate, endDate].
export const aggregateExpensesInRange = (startDate: Date | string, endDate: Date | string, stages: PipelineStage[]) => {
    return ExpenseModel.aggregate([
        {
            $match: {
                createdDate: {
                    $gte: new Date(startDate),
                    $lte: new Date(endDate)
                }
            }
        },
        ...stages
    ]);
}
