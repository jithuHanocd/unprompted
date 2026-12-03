/** How many of a physical product. With only one to choose, there's nothing to ask. */
export function QuantityField({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  if (max <= 1) return <input type="hidden" name="quantity" value={1} />;
  return (
    <label className="flex items-center justify-between gap-4 text-sm font-semibold">
      Quantity
      <select name="quantity" className="field w-24 font-normal" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max }, (_, i) => (
          <option key={i} value={i + 1}>{i + 1}</option>
        ))}
      </select>
    </label>
  );
}
