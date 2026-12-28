"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { api } from "@/shared/lib/api";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/session", "POST", { password });
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="m-auto flex w-full max-w-sm flex-col gap-5">
      <h1 className="font-letreiro text-4xl">Cuidar do mural</h1>
      <Input label="Senha" type="password" autoComplete="current-password" value={password} onChange={setPassword} isInvalid={!!error} hint={error} />
      <Button type="submit" disabled={busy || !password} className="h-11 text-tinta">{busy ? "Entrando…" : "Entrar"}</Button>
    </form>
  );
}
