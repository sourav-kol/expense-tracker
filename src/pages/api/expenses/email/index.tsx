import type { NextApiRequest, NextApiResponse } from 'next'

// todo: monthly summary email is not implemented yet; see service/email.service.ts and emailTemplates/index.json.
export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse<string>
) {
    if (req.method !== 'GET') {
        return res.status(405).json("Method not allowed");
    }

    res.status(200).json("Email sent successfully");
}
