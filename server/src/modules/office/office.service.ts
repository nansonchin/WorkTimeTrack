import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import { distanceMetres } from "./office.calc.js";
import { OfficeInput, Position } from "./office.schema.js";

const id = "default";
const MAX_ACCURACY = 150;

export const getOffice = () => prisma.office.findUnique({ where: { id } });

export const saveOffice = (input: OfficeInput) =>
  prisma.office.upsert({
    where: { id },
    create: { id, ...input },
    update: input,
  });

export const removeOffice = () => prisma.office.deleteMany({ where: { id } });

export async function assertInOffice(position: Position | undefined) {
  const office = await getOffice();
  if (!office) {
    return;
  }

  if (!position) throw new AppError(400, "Location is required to clock in");

  if (position.accuracy > MAX_ACCURACY) {
    throw new AppError(400, "Your location is not accurate enough. Try again");
  }

  const distance = distanceMetres(
    office.latitude,
    office.longitude,
    position.latitude,
    position.longitude,
  );
  if (distance > office.radius) {
    throw new AppError(403, "Cannot clock in: outside office area");
  }
}
