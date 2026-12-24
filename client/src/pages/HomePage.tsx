import { Button } from "../components/Button/Button";
import { SystemWindow } from "../components/SystemWindow/SystemWindow";
import { useLogout, User } from "../hooks/useAuth";

export function HomePage({ user }: { user: User }) {
  const logout = useLogout();

  return (
    <main className="screen">
      <SystemWindow title={`Welcome, ${user.name}`}>
        <p>Employee ID: {user.employeeNo}</p>
      </SystemWindow>
      <Button onClick={() => logout.mutate()} disabled={logout.isPending}>
        Log out
      </Button>
    </main>
  );
}
