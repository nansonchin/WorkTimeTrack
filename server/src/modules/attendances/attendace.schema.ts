import z from "zod";

export const historySchema =z.object({
    from:z.iso.date().optional(),
    to:z.iso.date().optional()
}).refine(({ from, to }) => !from || !to || from <= to);

export type HistoryQuery = z.infer<typeof historySchema>;
