import { Navigate, Route, Routes } from "react-router";
import { useCurrentUser } from "./hooks/useAuth";
import { LoginPage } from "./pages/LoginPage";
import { HomePage } from "./pages/HomePage";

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

  return (
    <Routes>
      <Route
        path="/"
        element={
          user ? <HomePage user={user} /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
