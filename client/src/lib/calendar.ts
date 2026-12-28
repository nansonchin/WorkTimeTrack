export function monthDates(month: string) {
  const [year, m] = month.split("-").map(Number);
  const count = new Date(Date.UTC(year!, m!, 0)).getUTCDate();
  return Array.from(
    { length: count },
    (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`,
  );
}

export function shiftMonth(month:string,step:number){
    const date =new Date(`${month}-01`)
    date.setUTCMonth(date.getUTCMonth()+step)
    return date.toISOString().slice(0,7)
}

export const leadingBlanks = (month: string) => (new Date(`${month}-01`).getUTCDay() + 6) % 7;

export const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${month}-01`),
  );