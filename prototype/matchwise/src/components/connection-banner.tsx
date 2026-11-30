"use client";

import { useEffect, useState } from "react";

type Status = {
  grok: boolean;
  saving: boolean;
};

export function ConnectionBanner() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: Status) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) setStatus(null);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!status || (status.grok && status.saving)) return null;

  const notes = [
    !status.grok
      ? "Grok no está conectado. Las ofertas salen de anuncios de LinkedIn que se hayan abierto."
      : null,
    !status.saving ? "Las búsquedas no se están guardando." : null,
  ].filter(Boolean);

  return (
    <p className="border-b border-[#ececec] bg-[#f1f1f1] px-4 py-2 text-center font-[family-name:var(--font-montserrat)] text-[13px] text-[#0f0f0f]">
      {notes.join(" ")}
    </p>
  );
}
