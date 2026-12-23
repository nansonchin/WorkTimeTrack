import { env } from "./env.js";

const formatter = new Intl.DateTimeFormat("en-CA",{
    timeZone:env.COMPANY_TIMEZONE,
    year:"numeric",
    month:"2-digit",
    day:"2-digit"
})

export function toWorkDate(date:Date){
    return formatter.format(date)
}