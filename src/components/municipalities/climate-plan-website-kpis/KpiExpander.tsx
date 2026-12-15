import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

const KPI_BASE = "municipalityDetailPage.climatePlanWebsiteKpis";

/** Collapsed-by-default block with a title row and a Show / Hide toggle. */
export function KpiExpander({
  title,
  children,
  defaultOpen = false,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="text-xs uppercase tracking-wide text-grey">
          {title}
        </span>
        <span className="shrink-0 text-sm text-blue-3">
          {open
            ? t(`${KPI_BASE}.transitionsHide`)
            : t(`${KPI_BASE}.transitionsShow`)}
        </span>
      </button>
      {open ? children : null}
    </div>
  );
}
