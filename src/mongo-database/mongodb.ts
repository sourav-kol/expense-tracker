import mongoose from 'mongoose';

// Single in-flight connection attempt shared by concurrent requests.
let connecting: Promise<typeof mongoose> | null = null;

export const mongoInitialize = async () => {
    if (mongoose.connection.readyState === 1) {
        return;
    }

    if (!connecting) {
        connecting = mongoose.connect(process.env.MONGO_URL as string)
            .then((m) => {
                console.log("connected to DB!!!");
                return m;
            })
            .catch((err) => {
                connecting = null; // allow the next request to retry
                // Log the real cause server-side; keep the client-facing message generic.
                console.error("MongoDB connection failed:", err);
                throw new Error("can't connect to database");
            });
    }

    await connecting;
}
