const CLOCK_IN_WINDOW=[8*60+50,10*60] as const;
const CLOCK_OUT_WINDOW=[18*60+15,20*60] as const;

export type ReminderType = "CLOCK_IN" | "CLOCK_OUT";

export function dueReminder(
    minutes:number,
    record:{clockOutAt:Date|null} | undefined
):ReminderType | null {
    const within = ([from,to]:readonly [number,number])=> minutes >= from && minutes <to;

    if(!record && within(CLOCK_IN_WINDOW)){
        return "CLOCK_IN"
    }
    if(record && !record.clockOutAt && within(CLOCK_OUT_WINDOW)){
        return "CLOCK_OUT"
    }
    return null;
}

