import { Link } from "react-router";
import { Button } from "../../components/Button/Button";
import { PasswordForm } from "../../components/PasswordForm/PasswordForm";
import { SystemWindow } from "../../components/SystemWindow/SystemWindow";
import { useLogout, type User } from "../../hooks/useAuth";
import styles from "./ProfilePage.module.scss";
import { ReminderToggle } from "../../components/ReminderToggle/ReminderToggle";

export function ProfilePage({ user }: { user: User }) {
  const logout = useLogout();
  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <SystemWindow title="Status">
        <div className={styles.avatar} aria-hidden="true">
          {initials}
        </div>
        <dl className={styles.details}>
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Employee ID</dt>
          <dd>{user.employeeNo}</dd>
          <dt>Department</dt>
          <dd>{user.department}</dd>
          <dt>Position</dt>
          <dd>{user.position}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
        </dl>
      </SystemWindow>
  
      {user.role === "ADMIN" && <Link to="/admin">Open admin approvals</Link>}

      <ReminderToggle/>
      
      <SystemWindow title="Change password">
        <PasswordForm />
      </SystemWindow>

      <Button onClick={() => logout.mutate()} disabled={logout.isPending}>Log out</Button>
    </>
  );
}
