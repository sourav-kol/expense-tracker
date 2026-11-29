import { NextApiRequest, NextApiResponse, NextApiHandler } from "next";
import jwt, { JwtPayload } from "jsonwebtoken";
import { mongoInitialize } from "@/src/mongo-database/mongodb";
import { TOKEN_HEADER } from "@/src/constants/appConstants";

export const isTokenCodeValid = (token: string): boolean => {
    try {
        const { code } = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
        return process.env.CODE === code;
    } catch {
        return false;
    }
};

export const withAuth = (handler: NextApiHandler) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        const token = req.headers[TOKEN_HEADER] as string | undefined;

        if (!token) {
            return res.status(401).json({ message: "Unauthorized: token not passed" });
        }
        if (!isTokenCodeValid(token)) {
            return res.status(401).json({ message: "Unauthorized: token not matched" });
        }

        return handler(req, res);
    };
};

export const withDb = (handler: NextApiHandler) => {
    return async (req: NextApiRequest, res: NextApiResponse) => {
        try {
            await mongoInitialize();
            return await handler(req, res);
        } catch (err) {
            res.status(500).json("Something went wrong");
            throw err;
        }
    };
};
