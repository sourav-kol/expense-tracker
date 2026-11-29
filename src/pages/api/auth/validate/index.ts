import type { NextApiRequest, NextApiResponse } from 'next'
import { isTokenCodeValid } from '@/src/helper/authMiddleware';

export default async function handler(req: NextApiRequest, res: NextApiResponse<string>) {
    if (req.method !== 'GET') {
        return res.status(405).json("Method not allowed");
    }

    // The magic-link page sends the token as a query param; the api client also sends it as a header.
    const token = (req.query.token ?? req.headers["x-token"]) as string | undefined;
    if (!token) {
        return res.status(401).json("Token is required");
    }

    try {
        if (isTokenCodeValid(token)) {
            return res.status(200).json("Token is valid");
        }
        return res.status(401).json("Invalid token");
    } catch (err) {
        return res.status(401).json("Invalid or expired token");
    }
}
