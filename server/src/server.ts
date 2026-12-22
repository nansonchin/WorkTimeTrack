import "dotenv/config";
import { app } from "./app.js"
import { env } from "./lib/env.js"

app.listen(env.PORT,(error)=>{
    if(error) throw error
    console.log(`API IS RUNNING on http://localhost:${env.PORT}`)
})