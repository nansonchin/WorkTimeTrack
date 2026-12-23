import z from "zod";

export const createLeaveSchema = z
  .object({
    type: z.enum(["ANNUAL", "MEDICAL"]),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    reason: z.string().trim().min(5).max(500),
  })
  .refine(
    (v) =>
      v.startDate <= v.endDate &&
      v.startDate.slice(0, 4) === v.endDate.slice(0, 4),
  );

export const reviewSchema = z.object({
  note: z.string().trim().max(500).optional(),
});

export const listSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]).optional(),
});

export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;
export type LeaveStatusFilter = z.infer<typeof listSchema>["status"];
