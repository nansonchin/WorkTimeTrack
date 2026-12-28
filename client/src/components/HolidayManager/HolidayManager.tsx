import { useState } from "react";
import { useHolidayActions, useHolidays } from "../../hooks/useAdmin";
import styles from "../../pages/AdminPage/AdminPage.module.scss";
import { Button } from "../Button/Button";
import { Field } from "../FormField/Field";

export function HolidayManager() {
  const holidays = useHolidays();
  const {add, remove} = useHolidayActions();
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const error = holidays.error ?? add.error ?? remove.error;

  const submit = () => {
    add.mutate(
      { date, name },
      {
        onSuccess: () => {
          setDate("");
          setName("");
        },
      },
    );
  };

  return(
    <>
      <article className={styles.card}>
        <Field label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Field label="Holiday name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={submit} disabled={!date || !name.trim() || add.isPending}>Add holiday</Button>
      </article>
      {error && <p className={styles.error} role="alert">{error.message}</p>}
      {holidays.data?.map((h) => (
        <article key={h.date} className={styles.card}>
          <p><strong>{h.date}</strong> {h.name}</p>
          <Button onClick={() => remove.mutate(h.date)} disabled={remove.isPending}>Remove</Button>
        </article>
      ))}
    </>
  )
}
