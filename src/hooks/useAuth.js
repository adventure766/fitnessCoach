import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase/connection";

const useAuth = () => {
  const [user, setUser]                     = useState(null);
  const [fitnessData, setFitnessData]       = useState(null);
  const [loading, setLoading]               = useState(true);  // auth loading
  const [fitnessLoading, setFitnessLoading] = useState(false); // db loading
  const fetchedRef                          = useRef(false);

  const loadFitnessData = async (currentUser) => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    setFitnessLoading(true);
    try {
      const [{ data: fd }, { data: pd }] = await Promise.all([
        supabase.from("user_fitness_data").select("*").eq("user_id", currentUser.id).maybeSingle(),
        supabase.from("profiles").select("name").eq("id", currentUser.id).maybeSingle(),
      ]);
      setFitnessData(
        fd ? { ...fd, name: pd?.name || currentUser.user_metadata?.name || "" } : null
      );
    } catch {
      setFitnessData(null);
    } finally {
      setFitnessLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser) {
        loadFitnessData(currentUser); // runs in background, sets fitnessLoading
      }

      setLoading(false); // auth done — unblock immediately
    }).catch(() => setLoading(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        // Don't redirect during password recovery flow
        if (_event === "PASSWORD_RECOVERY") return;

        const currentUser = session?.user ?? null;
        setUser(currentUser);
        setLoading(false);

        if (currentUser) {
          fetchedRef.current = false;
          loadFitnessData(currentUser);
        } else {
          setFitnessData(null);
          setFitnessLoading(false);
          fetchedRef.current = false;
        }
      }
    );

    return () => subscription.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { user, fitnessData, loading, fitnessLoading, setFitnessData };
};

export default useAuth;
