import { useEffect, useState } from "react";

export function useNow(offsetMs:number){
    const [now,setNow] = useState(()=>Date.now());

    useEffect(()=>{
        const id = setInterval(()=>setNow(Date.now()),1000)
        return()=>clearInterval(id)
    },[])

    return new Date(now+offsetMs)
}