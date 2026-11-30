"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QUESTIONS, YEARS, type Year } from "@/lib/intake";
import type { Card } from "@/lib/match";

type Result = {
  runId: string | null;
  cards: Card[];
  considered: number;
  leftOut: { reason: string; label: string; count: number }[];
  failedBoards: string[];
  today: string;
  saved: boolean;
};

type Mark = { fits: boolean; reason: string; state: "draft" | "saving" | "saved" | "error"; message?: string };

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function DeadlineLine({ card }: { card: Card }) {
  if (card.deadline.state === "not_stated") return <span>Deadline not stated on the posting</span>;
  const days = card.deadline.daysLeft;
  return (
    <span>
      Closes {formatDate(card.deadline.date)} ({days === 0 ? "today" : `${days} ${days === 1 ? "day" : "days"} left`})
    </span>
  );
}

function WorkAuthLine({ card }: { card: Card }) {
  if (card.workAuth.state === "not_stated") return null;
  return (
    <blockquote className="border-l-4 border-[#000066] pl-3 text-sm leading-6">
      <span className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Work authorisation, in the posting’s words
      </span>
      “{card.workAuth.quote}”
    </blockquote>
  );
}

export function MatchWiseApp() {
  const [field, setField] = useState("");
  const [location, setLocation] = useState("");
  const [year, setYear] = useState<Year | null>(null);
  const [needs, setNeeds] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [marks, setMarks] = useState<Record<string, Mark>>({});

  const ready = field.trim().length >= 2 && location.trim().length >= 2 && year !== null && needs !== null;

  async function search(event: React.FormEvent) {
    event.preventDefault();
    if (!ready) {
      setError("Answer all four questions first.");
      return;
    }
    setError(null);
    setPending(true);
    setResult(null);
    setMarks({});
    try {
      const response = await fetch("/api/shortlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intake: { field, location, year, needsSponsorship: needs } }),
      });
      const data = (await response.json()) as Result & { message?: string };
      if (!response.ok) {
        setError(data.message ?? "The search failed. Nothing is shown.");
        return;
      }
      setResult(data);
    } catch {
      setError("The search did not reach the server. Nothing is shown.");
    } finally {
      setPending(false);
    }
  }

  function updateMark(url: string, next: Partial<Mark>) {
    setMarks((current) => {
      const base: Mark = current[url] ?? { fits: true, reason: "", state: "draft" };
      return { ...current, [url]: { ...base, ...next } };
    });
  }

  async function saveMark(url: string, fits: boolean, reason: string) {
    if (!result?.runId) {
      updateMark(url, { fits, reason, state: "error", message: "No database is connected, so marks are not saved." });
      return;
    }
    if (!fits && reason.trim().length < 3) {
      updateMark(url, { fits, reason, state: "draft", message: "Say in a few words why it does not fit." });
      return;
    }
    updateMark(url, { fits, reason, state: "saving", message: undefined });
    try {
      const response = await fetch("/api/marks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: result.runId, url, fits, reason }),
      });
      const data = (await response.json()) as { saved?: boolean; message?: string };
      updateMark(url, response.ok && data.saved ? { state: "saved" } : { state: "error", message: data.message ?? "Not saved." });
    } catch {
      updateMark(url, { state: "error", message: "Not saved. Check your connection." });
    }
  }

  return (
    <div className="flex flex-col gap-12">
      <form onSubmit={search} className="grid gap-6 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="field">{QUESTIONS[0].prompt}</Label>
          <Input id="field" value={field} maxLength={120} onChange={(e) => setField(e.target.value)} />
          <p className="text-xs text-muted-foreground">{QUESTIONS[0].hint}</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="location">{QUESTIONS[1].prompt}</Label>
          <Input id="location" value={location} maxLength={120} onChange={(e) => setLocation(e.target.value)} />
          <p className="text-xs text-muted-foreground">{QUESTIONS[1].hint}</p>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{QUESTIONS[2].prompt}</legend>
          <div className="flex flex-wrap gap-2">
            {YEARS.map((option) => (
              <Button
                key={option}
                type="button"
                variant={year === option ? "default" : "outline"}
                aria-pressed={year === option}
                onClick={() => setYear(option)}
              >
                {option[0]!.toUpperCase() + option.slice(1)}
              </Button>
            ))}
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">{QUESTIONS[3].prompt}</legend>
          <div className="flex gap-2">
            <Button type="button" variant={needs === true ? "default" : "outline"} aria-pressed={needs === true} onClick={() => setNeeds(true)}>
              Yes
            </Button>
            <Button type="button" variant={needs === false ? "default" : "outline"} aria-pressed={needs === false} onClick={() => setNeeds(false)}>
              No
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{QUESTIONS[3].hint}</p>
        </fieldset>
        <div className="flex flex-col gap-2 sm:col-span-2">
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" size="lg" className="h-10 w-fit px-4" disabled={pending}>
            {pending ? "Checking postings…" : "Show my shortlist"}
          </Button>
          <p className="text-xs text-muted-foreground">
            No account, no email, no CV. We keep your four answers and your marks, with no name attached.
          </p>
        </div>
      </form>

      {result ? (
        <section className="flex flex-col gap-6" aria-live="polite">
          <div className="flex flex-col gap-1">
            <h2 className="ie-display text-3xl">
              {result.cards.length === 0 ? "No posting passed every check" : `${result.cards.length} ${result.cards.length === 1 ? "opening" : "openings"} that passed every check`}
            </h2>
            <p className="text-sm text-muted-foreground">
              Checked {result.considered} postings on {formatDate(result.today)}. A card only appears if its link is live and the posting says
              something about work authorisation. No employer pays to be here.
            </p>
          </div>

          <ol className="flex flex-col gap-4">
            {result.cards.map((card, index) => {
              const mark = marks[card.url];
              return (
                <li key={card.url} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold">
                      {index + 1}. {card.title}
                    </h3>
                    <Badge variant="secondary">{card.source === "manual" ? "checked by hand" : `from ${card.employer}’s own job board`}</Badge>
                  </div>
                  <p className="text-sm">
                    {card.employer} · {card.location} · <DeadlineLine card={card} />
                  </p>
                  <WorkAuthLine card={card} />
                  <p className="text-sm leading-6">
                    <span className="font-semibold">Why it is here: </span>
                    {card.why}
                  </p>
                  <p className="text-sm leading-6 text-muted-foreground">{card.uncertain}</p>
                  <a className="w-fit text-sm text-[#000066] underline underline-offset-4" href={card.url} target="_blank" rel="noopener noreferrer">
                    Open the posting
                  </a>

                  <div className="flex flex-col gap-2 border-t border-border pt-3">
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant={mark?.fits === true ? "default" : "outline"} aria-pressed={mark?.fits === true} onClick={() => saveMark(card.url, true, "")}>
                        Fits me
                      </Button>
                      <Button
                        type="button"
                        variant={mark?.fits === false ? "default" : "outline"}
                        aria-pressed={mark?.fits === false}
                        onClick={() => updateMark(card.url, { fits: false, state: "draft", message: undefined })}
                      >
                        Does not fit me
                      </Button>
                    </div>
                    {mark?.fits === false && mark.state !== "saved" ? (
                      <div className="flex flex-col gap-2">
                        <Label htmlFor={`reason-${index}`}>Why not? One line is enough.</Label>
                        <Textarea
                          id={`reason-${index}`}
                          maxLength={300}
                          value={mark.reason}
                          onChange={(e) => updateMark(card.url, { reason: e.target.value })}
                        />
                        <Button type="button" className="w-fit" onClick={() => saveMark(card.url, false, mark.reason)}>
                          Save
                        </Button>
                      </div>
                    ) : null}
                    {mark?.state === "saving" ? <p className="text-xs text-muted-foreground">Saving…</p> : null}
                    {mark?.state === "saved" ? <p className="text-xs text-muted-foreground">Saved.</p> : null}
                    {mark?.message ? <p className="text-xs text-destructive">{mark.message}</p> : null}
                  </div>
                </li>
              );
            })}
          </ol>

          {result.leftOut.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h3 className="text-base font-semibold">Left out, and why</h3>
              <ul className="text-sm leading-6 text-muted-foreground">
                {result.leftOut.map((item) => (
                  <li key={item.reason}>
                    {item.count} · {item.label}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {result.failedBoards.length > 0 ? (
            <p className="text-xs text-muted-foreground">Could not read these job boards this time: {result.failedBoards.join(", ")}.</p>
          ) : null}
          {!result.saved ? (
            <p className="text-xs text-muted-foreground">No database is connected, so this shortlist and its marks are not saved.</p>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
