import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { listHolidays, removeHoliday, saveHoliday } from "./holiday.service.js";
import { requireAdmin } from "../../middlewares/require-admin.js";
import { holidaySchema } from "./holiday.schema.js";
import { parse } from "../../lib/validate.js";



export const holidayRouter = Router()
holidayRouter.use(requireAuth)
holidayRouter.get("/",async(_req,res)=>{
    res.json({
        holidays:await listHolidays()
    })
})

export const adminHolidayRouter = Router()
adminHolidayRouter.use(requireAuth,requireAdmin)

adminHolidayRouter.post("/", async(req,res)=>{
    const {date,name}=parse(holidaySchema,req.body,"Provide a date and a name");

    res.status(201).json({holiday:await saveHoliday(date,name)})
})

adminHolidayRouter.delete("/:date", async (req, res) => {
  await removeHoliday(String(req.params.date));
  res.status(204).end();
});