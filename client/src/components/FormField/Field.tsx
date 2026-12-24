import { ComponentProps } from "react";
import styles from "./Form.module.scss";

type Props = ComponentProps<"input"> & { label: string; error?: string };

export function Field({ label, error, ...input }: Props) {
  return (
    <label className={styles.field}>
      {label}
      <input {...input} aria-invalid={Boolean(error)} />
      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}
