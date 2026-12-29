import { Navigate, Route, Routes } from "react-router";
import { useCurrentUser } from "./hooks/useAuth";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage/HomePage";
import { AppLayout } from "./layouts/AppLayout/Applayout";
import { ProfilePage } from "./pages/ProfilePage/ProfilePage";
import { HistoryPage } from "./pages/HistoryPage/HistoryPage";
import { LeavePage } from "./pages/LeavePage/LeavePage";
import { CalendarPage } from "./pages/CalendarPage/CalendarPage";
import { AdminPage } from "./pages/AdminPage/AdminPage";
import { Suspense } from "react";
import { ReportPage } from "./pages/ReportPage/ReportPage";

export function App() {
  const { data: user, isPending, error } = useCurrentUser();

  if (isPending) {
    return <p className="screen">Loading ...</p>;
  }

  if (error)
    return (
      <p className="screen" role="alert">
        {error.message}
      </p>
    );

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage user={user} />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="report" element={<Suspense fallback={<p>Loading ...</p>}><ReportPage/></Suspense>}/>
        <Route path="calendar" element={<CalendarPage/>}/>
        <Route path="leave" element={<LeavePage />} />
        {user.role === "ADMIN" && <Route path="admin" element={<AdminPage />} />}
        <Route path="profile" element={<ProfilePage user={user} />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
