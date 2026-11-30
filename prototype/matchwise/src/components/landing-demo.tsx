"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { DEMO_SEEN_KEY, ONBOARDING_KEY, readLocal, subscribeLocal, writeLocal } from "@/lib/onboarding";

export function LandingDemo({ src = "/demo.mp4" }: { src?: string }) {
  const showPopup = useSyncExternalStore(
    subscribeLocal,
    () => Boolean(readLocal(ONBOARDING_KEY)) && readLocal(DEMO_SEEN_KEY) !== "1",
    () => false,
  );
  const [dismissed, setDismissed] = useState(false);
  const [reopened, setReopened] = useState(false);
  const open = reopened || (showPopup && !dismissed);
  const popupVideo = useRef<HTMLVideoElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    popupVideo.current?.pause();
    writeLocal(DEMO_SEEN_KEY, "1");
    setDismissed(true);
    setReopened(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close]);

  return (
    <>
      <section
        id="demo"
        aria-labelledby="demo-title"
        className="bg-[#000066] px-4 pt-6 pb-8 text-white sm:px-12"
      >
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-[family-name:var(--font-montserrat)] text-[11px] font-extrabold tracking-normal text-[#46beff] uppercase">
                Vídeo de la demo
              </p>
              <h2 id="demo-title" className="ie-display text-2xl text-white sm:text-3xl">
                Así funciona IE Trabajo
              </h2>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-9 self-start border-white bg-transparent px-3 text-white hover:bg-white hover:text-[#000066] sm:self-auto"
              onClick={() => setReopened(true)}
            >
              Ver en grande
            </Button>
          </div>
          <video
            data-testid="demo-top"
            src={src}
            controls
            playsInline
            muted
            preload="metadata"
            className="aspect-[1920/1156] w-full bg-black"
          >
            El vídeo de la demostración no se ha podido mostrar.
          </video>
          <p className="text-sm leading-6 text-white/80">
            Grabación real de la app: entrar con el correo, responder las 10
            preguntas y ver anuncios de LinkedIn que se han abierto. 46 segundos.
          </p>
        </div>
      </section>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-popup-title"
          data-testid="demo-popup"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000066]/80 p-3 sm:p-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="flex w-full max-w-[1100px] flex-col gap-3 bg-white p-3 text-[#0f0f0f] sm:p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-[family-name:var(--font-montserrat)] text-[11px] font-extrabold tracking-normal text-[#000066] uppercase">
                  Ver la demo
                </p>
                <h2 id="demo-popup-title" className="ie-display text-2xl sm:text-3xl">
                  Así funciona IE Trabajo
                </h2>
              </div>
              <Button
                ref={closeButton}
                type="button"
                size="lg"
                className="h-10 shrink-0 px-4"
                onClick={close}
              >
                Cerrar
              </Button>
            </div>
            <video
              ref={popupVideo}
              data-testid="demo-popup-video"
              src={src}
              controls
              playsInline
              muted
              autoPlay
              preload="auto"
              className="aspect-[1920/1156] max-h-[70vh] w-full bg-black"
            >
              El vídeo de la demostración no se ha podido mostrar.
            </video>
            <p className="text-sm leading-6 text-muted-foreground">
              Sin sonido. Al cerrar, el vídeo se queda arriba en la página.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
