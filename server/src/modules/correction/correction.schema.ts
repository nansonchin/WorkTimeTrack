import z from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const createCorrectionSchema=z.object({
    workDate:z.iso.date(),
    clockIn:time,
    clockOut:time.optional(),
    reason:z.string().trim().min(5).max(500)
}).refine(({ clockIn, clockOut }) => !clockOut || clockIn < clockOut);

export const reviewSchema=z.object({
    note:z.string().trim().max(500).optional()
})

export const listSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});

export type CreateCorrectionInput = z.infer<typeof createCorrectionSchema>;
export type RequestStatusFilter = z.infer<typeof listSchema>["status"];

export const offlineSchema = z.object({
    workDate:z.iso.date(),clockIn:time.optional(),clockOut:time.optional()
}).refine((v)=>v.clockIn || v.clockOut)

export type OfflineInput = z.infer<typeof offlineSchema>;
