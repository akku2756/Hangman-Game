import { useCallback, useEffect, useMemo, useState } from "react";

const WORDS = ["JAVASCRIPT", "HANGMAN", "KEYBOARD", "PROGRAM", "MYSTERY"];
const MAX_WRONG = 6;
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

type Status = "playing" | "won" | "lost";

function pickWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

function maskWord(word: string, guessed: Set<string>) {
  return word
    .split("")
    .map((ch) => (guessed.has(ch) ? ch : "_"))
    .join("");
}

export default function App() {
  const [word, setWord] = useState<string>(() => pickWord());
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string[]>([]);

  const masked = useMemo(() => maskWord(word, guessed), [word, guessed]);
  const status: Status =
    wrong.length >= MAX_WRONG
      ? "lost"
      : masked === word
      ? "won"
      : "playing";

  const guess = useCallback(
    (letter: string) => {
      const up = letter.toUpperCase();
      if (!/^[A-Z]$/.test(up)) return;
      setGuessed((prev) => {
        if (prev.has(up) || wrong.includes(up)) return prev;
        if (!word.includes(up)) setWrong((w) => (w.includes(up) ? w : [...w, up]));
        return new Set(prev).add(up);
      });
    },
    [word, wrong]
  );

  const reset = useCallback(() => {
    setWord(pickWord());
    setGuessed(new Set());
    setWrong([]);
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      guess(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, guess]);

  const wrongCount = wrong.length;
  const livesLeft = MAX_WRONG - wrongCount;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-6 font-mono selection:bg-amber-400/30">
      <div className="w-full max-w-xl">
        {/* Header */}
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-amber-400">
            HANGMAN
          </h1>
          <p className="mt-2 text-sm text-neutral-400 tracking-wide">
            Guess the word, one letter at a time
          </p>
        </header>

        {/* Lives + status */}
        <div className="flex items-center justify-between mb-6 px-1">
          <span className="text-xs uppercase tracking-widest text-neutral-500">
            Wrong guesses
          </span>
          <div className="flex gap-1.5">
            {Array.from({ length: MAX_WRONG }).map((_, i) => (
              <span
                key={i}
                className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
                  i < wrongCount ? "bg-red-500" : "bg-neutral-700"
                }`}
              />
            ))}
          </div>
          <span className="text-xs uppercase tracking-widest text-neutral-500">
            {livesLeft} {livesLeft === 1 ? "life" : "lives"}
          </span>
        </div>

        {/* Word display */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 min-h-[5rem]">
          {word.split("").map((ch, i) => {
            const revealed = guessed.has(ch) || status === "lost";
            return (
              <span
                key={i}
                className={`flex h-14 w-10 sm:h-16 sm:w-12 items-center justify-center border-b-2 text-2xl sm:text-3xl font-bold transition-all duration-300 ${
                  revealed
                    ? ch === "_"
                      ? "border-neutral-700 text-neutral-600"
                      : "border-amber-400 text-neutral-100"
                    : "border-neutral-700 text-transparent"
                } ${status === "lost" && !guessed.has(ch) ? "text-red-500" : ""}`}
              >
                {revealed ? ch : ""}
              </span>
            );
          })}
        </div>

        {/* Wrong letters */}
        <div className="text-center mb-8 h-6">
          {wrongCount > 0 && (
            <p className="text-sm text-red-400/80">
              Missed:{" "}
              <span className="font-bold tracking-widest">{wrong.join(" ")}</span>
            </p>
          )}
        </div>

        {/* Keyboard */}
        {status === "playing" ? (
          <div className="grid grid-cols-7 sm:grid-cols-9 gap-2">
            {ALPHABET.map((letter) => {
              const isGuessed = guessed.has(letter);
              const isWrong = wrong.includes(letter);
              return (
                <button
                  key={letter}
                  onClick={() => guess(letter)}
                  disabled={isGuessed}
                  className={`h-11 rounded-md text-sm font-semibold transition-all duration-150 active:scale-95 ${
                    isWrong
                      ? "bg-red-500/20 text-red-400 line-through cursor-not-allowed"
                      : isGuessed
                      ? "bg-amber-400/20 text-amber-300 cursor-not-allowed"
                      : "bg-neutral-800 text-neutral-100 hover:bg-neutral-700 hover:scale-105"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-center">
            <p
              className={`text-2xl font-bold mb-2 ${
                status === "won" ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {status === "won" ? "You win!" : "Game over"}
            </p>
            <p className="text-sm text-neutral-400 mb-6">
              The word was{" "}
              <span className="font-bold text-neutral-100 tracking-widest">
                {word}
              </span>
            </p>
            <button
              onClick={reset}
              className="px-6 py-3 rounded-md bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300 transition-colors active:scale-95"
            >
              Play again
            </button>
          </div>
        )}

        <footer className="text-center mt-10 text-xs text-neutral-600">
          Type on your keyboard or tap a letter
        </footer>
      </div>
    </div>
  );
}
