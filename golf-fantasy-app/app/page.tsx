"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";

export default function Home() {
  const [user, setUser] = useState<any>(undefined);

  useEffect(() => {
    let mounted = true;

    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (mounted) {
        setUser(data.session?.user ?? null);
      }
    };

    loadSession();

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // IMPORTANT: prevents false "not logged in" flash
  if (user === undefined) {
    return <p className="p-8">Loading...</p>;
  }

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">
        Fantasy Golf
      </h1>

      <p className="mt-4">
        {user
          ? `Logged in as ${user.email}`
          : "Not logged in"}
      </p>
    </main>
  );
}