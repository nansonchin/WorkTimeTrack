import { Router } from "express";
import { requireAuth } from "../../middlewares/require-auth.js";
import { requireAdmin } from "../../middlewares/require-admin.js";
import { getOffice, removeOffice, saveOffice } from "./office.service.js";
import { parse } from "../../lib/validate.js";
import { officeSchema } from "./office.schema.js";

export const adminOfficeRouter = Router();
adminOfficeRouter.use(requireAuth,requireAdmin)

adminOfficeRouter.get("/",async(_req,res)=>{
    res.json({office:await getOffice()})
})

adminOfficeRouter.put("/", async (req, res) => {
  const input = parse(officeSchema, req.body, "Check the coordinates and radius (30 to 5000 m)");
  res.json({ office: await saveOffice(input) });
});
  
adminOfficeRouter.delete("/", async (_req, res) => {
  await removeOffice();
  res.status(204).end();
});