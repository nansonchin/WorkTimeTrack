import { NavLink, Outlet } from "react-router";
import styles from "./Applayout.module.scss";

const links = [
  { to: "/", label: "Home" },
  { to: "/history", label: "History" },
  { to: "/calendar", label: "Calendar" },
  { to: "/leave", label: "Leave" },
  { to: "/profile", label: "Profile" },
];

export function AppLayout() {
  return (
    <>
      <main className={styles.content}>
        <Outlet />
      </main>
      <nav className={styles.nav}>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end>{link.label}</NavLink>
        ))}
      </nav>
    </>
  );
}
