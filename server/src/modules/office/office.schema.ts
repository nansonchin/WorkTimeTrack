import z from "zod";

const latitude = z.number().min(-90).max(90)
const longitude = z.number().min(-180).max(180)

export const officeSchema = z.object({
    latitude,
    longitude,
    radius:z.number().int().min(30).max(5000).default(100)
})

export const positionSchema = z.object({
    latitude,
    longitude,
    accuracy: z.number().min(0),
})

export type OfficeInput = z.infer<typeof officeSchema>;
export type Position = z.infer<typeof positionSchema>;
