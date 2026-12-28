import z from "zod";
import { useCreateLeave } from "../../hooks/useLeave";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "./Form.module.scss";
import { Field } from "../FormField/Field";
import { Button } from "../Button/Button";

const schema = z
  .object({
    type: z.enum(["ANNUAL", "MEDICAL"]),
    startDate: z.string().min(1, "Choose a date"),
    endDate: z.string().min(1, "Choose a date"),
    reason: z.string().trim().min(5, "At least 5 characters").max(500),
  })
  .refine((v) => v.startDate <= v.endDate, {
    path: ["endDate"],
    message: "Must not be before the start date",
  })
  .refine((v) => v.startDate.slice(0, 4) === v.endDate.slice(0, 4), {
    path: ["endDate"],
    message: "Send a separate request for each year",
  });

type Values = z.infer<typeof schema>;

export function LeaveForm({ onClose }: { onClose: () => void }) {
  const create = useCreateLeave();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { type: "ANNUAL", startDate: "", endDate: "", reason: "" },
  });

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit((v) => create.mutate(v, { onSuccess: onClose }))}
      noValidate
    >
      <label className={styles.field}>
        Leave Type
        <select {...register("type")}>
          <option value="ANNUAL">Annual leave</option>
          <option value="MEDICAL">Medical leave</option>
        </select>
      </label>
      <Field
        label="Start date"
        type="date"
        error={errors.startDate?.message}
        {...register("startDate")}
      />
      <Field
        label="End date"
        type="date"
        error={errors.endDate?.message}
        {...register("endDate")}
      />
      <Field
        label="Reason"
        error={errors.reason?.message}
        {...register("reason")}
      />
      {create.error && (
        <p className={styles.error} role="alert">
          {create.error.message}
        </p>
      )}
      <Button type="submit" disabled={create.isPending}>
        Send request
      </Button>
      <Button type="button" onClick={onClose}>
        Back
      </Button>
    </form>
  );
}
