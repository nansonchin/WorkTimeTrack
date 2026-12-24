import z from "zod";
import { toDateKey } from "../../lib/time";
import styles from "../FormField/Form.module.scss";
import { useCreateCorrection } from "../../hooks/useHistory";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../Button/Button";
import { Field } from "../FormField/Field";

const schema = z
  .object({
    workDate: z.string().min(1, "Choose a date"),
    clockIn: z.string().min(1, "Enter a time"),
    clockOut: z.string(),
    reason: z.string().trim().min(5, "At least 5 characters").max(500),
  })
  .refine((v) => !v.clockOut || v.clockIn < v.clockOut, {
    path: ["clockOut"],
    message: "Must be later than clock in",
  })
  // Only today may be sent without a clock out time
  .refine((v) => v.clockOut || v.workDate === toDateKey(new Date()), {
    path: ["clockOut"],
    message: "Required for past days",
  });

type Values = z.infer<typeof schema>;

export function CorrectionForm({
  initial,
  onClose,
}: {
  initial: Partial<Values>;
  onClose: () => void;
}) {
  const create = useCreateCorrection();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      workDate: "",
      clockIn: "",
      clockOut: "",
      reason: "",
      ...initial,
    },
  });

  const submit = (values: Values) =>
    create.mutate(
      {
        ...values,
        clockOut: values.clockOut || undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <form className={styles.form} onSubmit={handleSubmit(submit)} noValidate>
      <Field
        label="Date"
        type="date"
        max={toDateKey(new Date())}
        error={errors.workDate?.message}
        {...register("workDate")}
      />
      <Field
        label="Clock in"
        type="time"
        error={errors.clockIn?.message}
        {...register("clockIn")}
      />
      <Field
        label="Clock out"
        type="time"
        error={errors.clockOut?.message}
        {...register("clockOut")}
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
        Cancel
      </Button>
    </form>
  );
}
