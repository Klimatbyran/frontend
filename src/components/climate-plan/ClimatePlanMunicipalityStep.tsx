import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { controlClassName } from "./climatePlanStyles";
import type { useClimatePlanWizard } from "./useClimatePlanWizard";

export function MunicipalityStep({
  wizard,
}: {
  wizard: ReturnType<typeof useClimatePlanWizard>;
}) {
  const closeTimer = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const activeName = wizard.listOpen ? wizard.matches[activeIndex] : undefined;
  const activeId = activeName
    ? `municipality-option-${activeIndex}`
    : undefined;

  useEffect(
    () => () => {
      if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (activeId) {
      document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeId]);

  function moveActive(delta: number) {
    if (wizard.matches.length === 0) return;
    if (!wizard.listOpen) openList();
    setActiveIndex((current) =>
      Math.min(
        wizard.matches.length - 1,
        Math.max(0, current < 0 && delta < 0 ? 0 : current + delta),
      ),
    );
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Enter":
        if (activeName) {
          event.preventDefault();
          wizard.selectMunicipality(activeName);
          setActiveIndex(-1);
        }
        break;
      case "Escape":
        if (wizard.listOpen) {
          event.preventDefault();
          wizard.setListOpen(false);
          setActiveIndex(-1);
        }
        break;
    }
  }

  function openList() {
    if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    wizard.setListOpen(true);
  }

  function scheduleClose() {
    if (closeTimer.current != null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(
      () => wizard.setListOpen(false),
      150,
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <label htmlFor="municipality" className="mb-2 block text-base">
        Kommun
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50"
          aria-hidden
        />
        <input
          id="municipality"
          value={wizard.query}
          onChange={(event) => {
            wizard.changeQuery(event.target.value);
            setActiveIndex(event.target.value.trim() ? 0 : -1);
          }}
          onFocus={openList}
          onBlur={scheduleClose}
          onKeyDown={handleKeyDown}
          placeholder="Sök eller välj i listan"
          className={cn(controlClassName, "h-11 pl-9")}
          role="combobox"
          aria-expanded={wizard.listOpen}
          aria-controls="municipality-list"
          aria-autocomplete="list"
          aria-activedescendant={activeId}
          autoComplete="off"
        />
        <div
          hidden={!wizard.listOpen}
          className="absolute left-0 top-full z-30 mt-2 max-h-56 w-full overflow-y-auto rounded-md bg-black-2 shadow-lg"
        >
          {wizard.listOpen &&
            (wizard.municipalitiesLoading ? (
              <p className="px-3 py-2 text-base text-grey">Hämtar kommuner…</p>
            ) : wizard.matches.length === 0 ? (
              <p className="px-3 py-2 text-base text-grey">
                {wizard.municipalitiesMissing
                  ? "Kunde inte hämta kommuner."
                  : "Ingen kommun matchar."}
              </p>
            ) : null)}
          <ul id="municipality-list" role="listbox" aria-label="Kommuner">
            {wizard.listOpen &&
              wizard.matches.map((name, index) => (
                <li
                  key={name}
                  id={`municipality-option-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  className={cn(
                    "cursor-pointer px-3 py-2 text-base hover:bg-white/10",
                    index === activeIndex && "bg-white/10",
                  )}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    wizard.selectMunicipality(name);
                    setActiveIndex(-1);
                  }}
                >
                  {name}
                </li>
              ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-base text-grey">
        {wizard.selectedName
          ? `${wizard.selectedName} är vald. Siffrorna i nästa steg hämtas från Klimatkollen.`
          : "Välj en kommun för att hämta utsläppen och gå vidare."}
      </p>
    </div>
  );
}
