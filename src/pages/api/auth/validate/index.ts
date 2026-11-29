import type { NextApiRequest, NextApiResponse } from 'next'
import { isTokenCodeValid } from '@/src/helper/authMiddleware';
import { TOKEN_HEADER } from '@/src/constants/appConstants';

export default async function handler(req: NextApiRequest, res: NextApiResponse<string>) {
    if (req.method !== 'GET') {
        return res.status(405).json("Method not allowed");
    }
    const token = (req.query.token ?? req.headers[TOKEN_HEADER]) as string | undefined;
    if (!token) {
        return res.status(401).json("Token is required");
    }
    if (!isTokenCodeValid(token)) {
        return res.status(401).json("Invalid or expired token");
    }
    return res.status(200).json("Token is valid");
}
