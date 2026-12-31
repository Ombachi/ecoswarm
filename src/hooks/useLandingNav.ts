import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { rememberPostLoginPath } from "@/lib/postLoginPath";

/**
 * Routes landing-page CTAs into the app.
 * Unauthenticated visitors are sent to /login with the intended path stored,
 * so they land on the right screen after signing in.
 */
export function useLandingNav() {
  const navigate = useNavigate();
  const { authUserId } = useApp();

  return useCallback(
    (path: string) => {
      const publicPaths = ["/tools", "/courses", "/ecomarket"];
      if (authUserId || publicPaths.includes(path.split("?")[0])) {
        navigate(path);
        return;
      }
      rememberPostLoginPath(path);
      navigate("/login", { state: { from: path } });
    },
    [authUserId, navigate]
  );
}
