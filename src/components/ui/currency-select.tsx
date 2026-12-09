import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

export const CURRENCY_OPTIONS = [
  { code: "COP", name: "Peso colombiano" },
  { code: "USD", name: "Dólar estadounidense" },
  { code: "MXN", name: "Peso mexicano" },
  { code: "ARS", name: "Peso argentino" },
  { code: "CLP", name: "Peso chileno" },
  { code: "PEN", name: "Sol peruano" },
  { code: "BRL", name: "Real brasileño" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "Libra esterlina" },
  { code: "CAD", name: "Dólar canadiense" },
  { code: "BOB", name: "Boliviano" },
  { code: "CRC", name: "Colón costarricense" },
  { code: "DOP", name: "Peso dominicano" },
  { code: "GTQ", name: "Quetzal guatemalteco" },
  { code: "PYG", name: "Guaraní paraguayo" },
  { code: "UYU", name: "Peso uruguayo" },
  { code: "VES", name: "Bolívar venezolano" },
] as const;

type CurrencySelectProps = ComponentProps<"select">;

export function CurrencySelect({ className, defaultValue, value, ...props }: CurrencySelectProps) {
  const selectedCode = String(value ?? defaultValue ?? "COP");
  const hasSelectedCurrency = CURRENCY_OPTIONS.some(({ code }) => code === selectedCode);

  return (
    <div className="relative">
      <select
        {...props}
        value={value}
        defaultValue={defaultValue}
        style={{ colorScheme: "light" }}
        className={`h-11 w-full min-w-0 appearance-none rounded-xl border border-input bg-background px-3.5 pr-10 text-base text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm dark:bg-input/20 ${className ?? ""}`}
      >
        {!hasSelectedCurrency ? <option className="bg-white text-gray-900" value={selectedCode}>{selectedCode}</option> : null}
        {CURRENCY_OPTIONS.map(({ code, name }) => (
          <option key={code} className="bg-white text-gray-900" value={code}>{code} — {name}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    </div>
  );
}
