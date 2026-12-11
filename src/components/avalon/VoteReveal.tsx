import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TEAM_SIZES, type PlayerView } from "@/lib/avalon/engine";
import { cn } from "@/lib/utils";

/** Pops up once per new vote result, like turning over the vote cards. */
export function VoteReveal({ view, code }: { view: PlayerView; code: string }) {
  const vote = view.lastVote;
  const key = vote ? JSON.stringify(vote) : null;
  const storageKey = `avalon-seen-vote-${code}`;
  const [open, setOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!key) return;
    if (sessionStorage.getItem(storageKey) === key) return;
    setFlipped(false);
    setOpen(true);
    const t = setTimeout(() => setFlipped(true), 600);
    return () => clearTimeout(t);
  }, [key, storageKey]);

  if (!open || !vote) return null;
  const entries = view.players.filter((p) => p.id in vote.votes).map((p) => ({ p, yes: vote.votes[p.id]! }));
  const yes = entries.filter((e) => e.yes).length;
  const close = () => {
    sessionStorage.setItem(storageKey, key!);
    setOpen(false);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Szavazás eredménye"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-primary/40 bg-card p-5 text-center shadow-2xl">
        <h2 className="font-display text-xl text-primary">Szavazás eredménye</h2>
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
          {entries.map(({ p, yes }, i) => (
            <div key={p.id} className="flex flex-col items-center gap-1 [perspective:600px]">
              <div className="relative h-24 w-16 transition-transform duration-700 [transform-style:preserve-3d]"
                style={{ transform: flipped ? "rotateY(180deg)" : "none", transitionDelay: `${i * 150}ms` }}>
                <div className="absolute inset-0 flex items-center justify-center rounded-md border-2 border-primary/60 bg-secondary text-2xl text-primary [backface-visibility:hidden]">
                  ⚜
                </div>
                <div className={cn(
                  "absolute inset-0 flex items-center justify-center rounded-md border-2 font-display text-sm font-bold text-white [backface-visibility:hidden] [transform:rotateY(180deg)]",
                  yes ? "border-good bg-good" : "border-evil bg-evil",
                )}>
                  {yes ? "IGEN" : "NEM"}
                </div>
              </div>
              <span className="max-w-full truncate text-sm">{p.name}</span>
            </div>
          ))}
        </div>
        <p className={cn("mt-5 font-display text-lg transition-opacity duration-500", flipped ? "opacity-100" : "opacity-0",
          vote.approved ? "text-good" : "text-evil")}
          style={{ transitionDelay: `${entries.length * 150 + 500}ms` }}>
          {yes} igen, {entries.length - yes} nem – {vote.approved ? "a csapat elindul" : "elutasítva"}
        </p>
        <Button className="mt-4 w-full" onClick={close}>Tovább</Button>
      </div>
    </div>
  );
}

/** Pops up once per finished quest with the shuffled, anonymous quest cards. */
export function QuestReveal({ view, code }: { view: PlayerView; code: string }) {
  const i = view.results.length - 1;
  const fails = i >= 0 ? (view.questFails[i] ?? 0) : 0;
  const size = i >= 0 ? (TEAM_SIZES[view.players.length]?.[i] ?? 0) : 0;
  const key = i >= 0 ? `${i}:${fails}` : null;
  const storageKey = `avalon-seen-quest-${code}`;
  const [open, setOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [cards, setCards] = useState<boolean[]>([]);

  useEffect(() => {
    if (!key) {
      sessionStorage.removeItem(storageKey); // new game in the same room
      return;
    }
    if (sessionStorage.getItem(storageKey) === key) return;
    const c = Array.from({ length: size }, (_, k) => k >= fails);
    for (let k = c.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [c[k], c[j]] = [c[j]!, c[k]!];
    }
    setCards(c);
    setFlipped(false);
    setOpen(true);
    const t = setTimeout(() => setFlipped(true), 600);
    return () => clearTimeout(t);
  }, [key, storageKey, size, fails]);

  if (!open) return null;
  const good = view.results[i] === "good";
  const close = () => {
    sessionStorage.setItem(storageKey, key!);
    setOpen(false);
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={`${i + 1}. küldetés eredménye`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-primary/40 bg-card p-5 text-center shadow-2xl">
        <h2 className="font-display text-xl text-primary">{i + 1}. küldetés eredménye</h2>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {cards.map((ok, k) => (
            <div key={k} className="[perspective:600px]">
              <div className="relative h-24 w-16 transition-transform duration-700 [transform-style:preserve-3d]"
                style={{ transform: flipped ? "rotateY(180deg)" : "none", transitionDelay: `${k * 400}ms` }}>
                <div className="absolute inset-0 flex items-center justify-center rounded-md border-2 border-primary/60 bg-secondary text-2xl text-primary [backface-visibility:hidden]">⚜</div>
                <div className={cn(
                  "absolute inset-0 flex items-center justify-center rounded-md border-2 font-display text-xs font-bold text-white [backface-visibility:hidden] [transform:rotateY(180deg)]",
                  ok ? "border-good bg-good" : "border-evil bg-evil",
                )}>{ok ? "SIKER" : "KUDARC"}</div>
              </div>
            </div>
          ))}
        </div>
        <p className={cn("mt-5 font-display text-lg transition-opacity duration-500", flipped ? "opacity-100" : "opacity-0", good ? "text-good" : "text-evil")}
          style={{ transitionDelay: `${cards.length * 400 + 500}ms` }}>
          {fails} kudarc – a küldetés {good ? "sikerült" : "elbukott"}
        </p>
        <Button className="mt-4 w-full" onClick={close}>Tovább</Button>
      </div>
    </div>
  );
}
