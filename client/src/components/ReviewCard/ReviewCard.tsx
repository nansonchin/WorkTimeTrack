import { ReactNode, useState } from "react";
import styles from "../../pages/AdminPage/AdminPage.module.scss";
import { Kind, useReview } from "../../hooks/useAdmin";
import { Field } from "../FormField/Field";
import { Button } from "../Button/Button";

export function ReviewCard({
  kind,
  id,
  children,
}: {
  kind: Kind;
  id: string;
  children: ReactNode;
}) {
  const review = useReview(kind);
  const [note, setNote] = useState("");

  const send = (action: "approve" | "reject") =>
    review.mutate({
      id,
      action,
      note: note.trim() || undefined,
    });

  return (
    <article className={styles.card}>
      {children}
      <Field
        label="Note (optional)"
        maxLength={500}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      {review.error && (
        <p className={styles.error} role="alert">
          {review.error.message}
        </p>
      )}
      <div className={styles.row}>
        <Button onClick={() => send("reject")} disabled={review.isPending}>
          Reject
        </Button>
        <Button onClick={() => send("approve")} disabled={review.isPending}>
          Approve
        </Button>
      </div>
    </article>
  );
}
