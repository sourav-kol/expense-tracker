import type { NextApiRequest, NextApiResponse } from 'next';
import Jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export default async function handler(req: NextApiRequest, res: NextApiResponse<string>) {
    if (req.method !== 'POST') {
        return res.status(405).json('Method not allowed');
    }

    const { code } = req.body;
    if (!code) {
        return res.status(401).json('Code is required');
    }

    try {
        const decodedHash: string = atob(process.env.CODE as string);
        const isValidCode = await bcrypt.compare(code, decodedHash);

        if (!isValidCode) {
            return res.status(401).json('Invalid code');
        }

        const token = Jwt.sign({ code: process.env.CODE }, process.env.JWT_SECRET as string, { expiresIn: '30m' });
        return res.status(200).json(token);
    } catch (error: any) {
        return res.status(403).json(error);
    }
}
