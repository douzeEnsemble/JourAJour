import { useEffect, useState, type ReactNode } from "react";

/** Délai pendant lequel un bouton armé attend la confirmation. */
export const ARM_DELAY_MS = 3000;

interface Props {
  /** Libellé au repos, puis libellé une fois armé (le second clic confirme). */
  label: ReactNode;
  armedLabel: ReactNode;
  onConfirm: () => void;
}

/**
 * Confirmation au même endroit, comme dans les autres projets : un premier
 * clic arme le bouton et change son libellé, un second clic dans les
 * {@link ARM_DELAY_MS} confirme ; sinon il se désarme.
 */
export function ArmedButton({ label, armedLabel, onConfirm }: Props) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), ARM_DELAY_MS);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={armed ? "danger armed" : "danger"}
      onClick={() => {
        if (armed) onConfirm();
        else setArmed(true);
      }}
    >
      {armed ? armedLabel : label}
    </button>
  );
}
