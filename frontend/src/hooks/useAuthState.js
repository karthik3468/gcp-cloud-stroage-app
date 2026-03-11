import { useAuth } from "../context/AuthContext";

export function useAuthState() {
  const { user, isLoading } = useAuth();
  return { user, loading: isLoading };
}
