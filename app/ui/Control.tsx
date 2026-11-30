import { ColorField, SegmentedControl, Select, Slider, Switch, TextField } from '@adivrskic/pillow';
import type { PropInfo } from '@adivrskic/pillow/ai';

const limits: Record<string, [number, number, number]> = { min: [-100, 100, 1], max: [1, 200, 1], step: [0.5, 10, 0.5], count: [1, 40, 1], value: [0, 100, 1], size: [24, 320, 4] };

/** The right control for a prop, whatever the prop is. */
export function Control({ prop, value, onChange }: { prop: PropInfo; value: unknown; onChange: (value: unknown) => void }) {
  if (prop.control === 'boolean') return <Switch size="sm" labelSide="start" label={prop.name} checked={Boolean(value)} onCheckedChange={onChange} />;
  if (prop.control === 'select') {
    const options = prop.options ?? [];
    const numeric = options.every((o) => /^-?\d+$/.test(o));
    const set = (v: string) => onChange(numeric ? Number(v) : v);
    const current = value === undefined ? '' : String(value);
    return options.join('').length <= 22 && options.length <= 4 ? (
      <div className="control">
        <span className="control-name" aria-hidden="true">{prop.name}</span>
        <SegmentedControl block size="sm" label={prop.name} options={options} value={current} onValueChange={set} />
      </div>
    ) : (
      <Select block size="sm" label={prop.name} options={options} value={current} placeholder={current ? undefined : 'Not set'} onValueChange={set} />
    );
  }
  if (prop.control === 'number') {
    const [lo, hi, st] = limits[prop.name] ?? [0, 100, 1];
    return <Slider block label={prop.name} showValue min={prop.min ?? lo} max={prop.max ?? hi} step={prop.step ?? st} value={typeof value === 'number' ? value : (prop.min ?? lo)} onValueChange={onChange} />;
  }
  if (prop.control === 'color') return <ColorField block size="sm" label={prop.name} value={String(value ?? '#e4ddf7')} onValueChange={onChange} />;
  return <TextField block size="sm" label={prop.name} value={String(value ?? '')} onValueChange={onChange} />;
}
