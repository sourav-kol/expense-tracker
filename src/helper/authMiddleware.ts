import { NextApiRequest, NextApiResponse, NextApiHandler } from "next";
import jwt, { JwtPayload } from "jsonwebtoken";
import { mongoInitialize } from "@/src/mongo-database/mongodb";

// Verifies the token signature/expiry and that it was issued for the configured code.
// Throws if the token is malformed, tampered with, or expired.
export const isTokenCodeValid = (token: string): boolean => {
    const { code } = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
    return process.env.CODE == code;
};

// Middleware wrapper
export const withAuth = (handler: NextApiHandler) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        const token = req.headers["x-token"] as string | undefined;

        if (!token) {
            return res.status(403).json({ message: "Unauthorized: token not passed" });
        }

        let isValid = false;
        try {
            isValid = isTokenCodeValid(token);
        } catch {
            isValid = false;
        }

        if (!isValid) {
            return res.status(403).json({ message: "Unauthorized: token not matched" });
        }

        return handler(req, res);
    };
};

// Connects to the database before running the handler and converts thrown errors into a 500 response.
export const withDb = (handler: NextApiHandler) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        try {
            await mongoInitialize();
            return await handler(req, res);
        } catch (err) {
            res.status(500).json(JSON.stringify("error: " + err));
            throw err;
        }
    };
};
