import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export interface AttendanceRecord{
    clockInAt:string,
    clockOutAt:string |null;
}

interface Leave{
    status:string,
    startDate:string,
    endDate:string;
}

export function  useToday(){
    return useQuery({
        queryKey:["today"],
        queryFn:async()=>{
            const data = await api<{record:AttendanceRecord|null; serverTime:string}>("/attendance/today")
            return { ...data, offsetMs: Date.parse(data.serverTime) - Date.now() };
        }
    })
}
