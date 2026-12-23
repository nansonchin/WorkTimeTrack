const at = (hour: number) => hour * 60;

export const workRules = {
  start: at(9),
  end: at(18),
  lunchStart: at(12),
  lunchEnd: at(13),
  restDays: [0, 6], // Sunday, Saturday
   leaveEntitlement: { ANNUAL: 18, MEDICAL: 16 },
};
