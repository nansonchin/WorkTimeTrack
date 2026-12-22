import { Router } from "express";
import { prisma } from "../../lib/prisma.js";

export const healthRoute = Router()

healthRoute.get("/",(_req,res)=>{
    res.json({status:'ok',serverTime:new Date().toString()})
})

healthRoute.get("/db",async(_req,res)=>{
    const userCount = await prisma.user.count()
    res.json({status:"ok",userCount})
})