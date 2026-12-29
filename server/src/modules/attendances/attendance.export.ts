import { env } from "../../lib/env.js";
import PDFDocument from "pdfkit";

interface Row {
  workDate: string;
  clockInAt: Date;
  clockOutAt: Date | null;
  workedMinutes: number | null;
  lateMinutes: number;
  overtimeMinutes: number | null;
}

const headers = ["Date", "Clock In", "Clock Out", "Working Hour", "Late", "OT"];

const time = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: env.COMPANY_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)

const duration = (minutes: number | null) =>
  minutes === null ? "" : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

export function toCells(row:Row){
    return[
        row.workDate,
        time(row.clockInAt),
        row.clockOutAt?time(row.clockOutAt):"",
        duration(row.workedMinutes),
        duration(row.lateMinutes),
        duration(row.overtimeMinutes)
    ]
}

export function toCsv(rows: Row[]) {
  return [headers, ...rows.map(toCells)].map((cells) => cells.join(",")).join("\r\n");
}

export function toPdf(rows: Row[], title: string) {
  const doc = new PDFDocument({ size: "A4", margin: 40 });
  const widths = [90, 75, 75, 105, 75, 75];
  let y = 90;

  const line = (cells: string[], font: string) => {
    let x = 40;
    doc.font(font).fontSize(10);
    cells.forEach((cell, i) => {
      doc.text(cell, x, y, { width: widths[i], lineBreak: false });
      x += widths[i]!;
    });
    y += 20;
  };

  doc.fontSize(16).text(title, 40, 45);
  line(headers, "Helvetica-Bold");

  for (const row of rows) {
    // Start a new page and repeat the header when the page is full
    if (y > 780) {
      doc.addPage();
      y = 40;
      line(headers, "Helvetica-Bold");
    }
    line(toCells(row), "Helvetica");
  }

  doc.end();
  return doc;
}