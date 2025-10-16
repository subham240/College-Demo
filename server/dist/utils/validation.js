import { z } from 'zod';
export const createContactSchema = z.object({
    name: z.string().min(1),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    language: z.string().optional(),
    timezone: z.string().optional(),
    kind: z.enum(['LEAD', 'CUSTOMER', 'PARTNER', 'STUDENT', 'PARENT']).optional(),
    consentCall: z.boolean().optional(),
    consentSms: z.boolean().optional(),
    consentEmail: z.boolean().optional(),
    tags: z.any().optional(),
    notes: z.string().optional(),
});
