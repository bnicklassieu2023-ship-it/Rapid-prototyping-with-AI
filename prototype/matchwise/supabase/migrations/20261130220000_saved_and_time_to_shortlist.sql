-- Deck changes, 30 November 2026 (decision log).
-- marks.saved: the tester pressed "Save — I'd apply" on this card.
-- runs.seconds_to_shortlist: seconds from the first answer to the shortlist,
-- for the "shortlist in under 3 minutes" safety check. Neither identifies anyone.

alter table public.marks add column saved boolean not null default false;
alter table public.marks add constraint marks_saved_fits check (not saved or fits);

alter table public.runs add column seconds_to_shortlist numeric
  check (seconds_to_shortlist is null or (seconds_to_shortlist >= 0 and seconds_to_shortlist <= 7200));
