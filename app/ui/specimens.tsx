import {
  Accordion, Alert, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Chip, ColorField, Contour, Dial, Dialog, Dock, IconButton, Kbd, List, Menu, Meter, NumberField,
  Pagination, Popover, Progress, RadioGroup, Ring, SegmentedControl, Select, Shape, Skeleton, Slider, Spinner, Surface, Switch, Tabs, TextField, Theme, toast, Tooltip,
} from '@adivrskic/pillow';
import { randomSeed } from '@adivrskic/pillow/contour';
import { THEME_PRESETS } from '@adivrskic/pillow/theme';
import { Bell, Copy, Dices, Ellipsis, Heart, House, Map, Pause, Pencil, Play, Search, Settings, Share2, SkipBack, SkipForward, Trash2, User } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { setLook, useShownLook } from './look.ts';
import { useSearch } from './Search.tsx';

/**
 * The components page as one board. Each entry is a small scene made from a component in use, with the room
 * it takes on a grid of twelve: how many columns, how many rows, and what its tile is made of.
 */
export interface Specimen {
  cols: number;
  rows?: number;
  /** raised rises off the page, well is pressed into it, bare sits on it, bleed is covered by its scene. */
  tile?: 'raised' | 'well' | 'bare' | 'bleed';
  scene: () => ReactNode;
}

function ContourScene() {
  const [seed, setSeed] = useState('long-cove-266');
  return (
    <>
      <Contour className="scene-fill" seed={seed} pattern="islands" levels={7} width={1100} height={800} />
      <span className="scene-corner">
        <IconButton label="Draw another contour" icon={<Dices />} onClick={() => setSeed(randomSeed())} />
      </span>
    </>
  );
}

function ThemeScene() {
  const look = useShownLook();
  return (
    <div className="scene-themes">
      {THEME_PRESETS.filter((p) => ['Lilac', 'Periwinkle', 'Orchid', 'Dusk', 'Plum'].includes(p.name)).map((p) => (
        <Theme key={p.name} base={p.base} accent={p.accent} className="scene-theme">
          <span>{p.name}</span>
          <Button size="sm" pressed={look.base === p.base} onClick={() => setLook({ base: p.base, accent: p.accent })}>
            Use it
          </Button>
        </Theme>
      ))}
    </div>
  );
}

function ButtonScene() {
  const [on, setOn] = useState(false);
  return (
    <div className="scene-row">
      <Button variant="solid" tone="accent">Publish</Button>
      <Button>Save draft</Button>
      <Button pressed={on} onClick={() => setOn(!on)}>{on ? 'Following' : 'Follow'}</Button>
    </div>
  );
}

function IconButtonScene() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="scene-row">
      <IconButton label="Previous" icon={<SkipBack />} />
      <IconButton size="lg" variant="solid" tone="accent" label={playing ? 'Pause' : 'Play'} icon={playing ? <Pause /> : <Play />} onClick={() => setPlaying(!playing)} />
      <IconButton label="Next" icon={<SkipForward />} />
    </div>
  );
}

function DialScene() {
  const [v, setV] = useState(21);
  return <Dial label="Temperature" hideLabel size={300} min={12} max={28} step={0.5} value={v} onValueChange={setV} format={(n) => `${n}°`} />;
}

function CheckboxScene() {
  const all = ['Photos', 'Videos', 'Notes'];
  const [picked, setPicked] = useState(['Photos', 'Notes']);
  return (
    <div className="scene-stack">
      <Checkbox label="Back up everything" checked={picked.length === all.length} indeterminate={picked.length > 0 && picked.length < all.length} onCheckedChange={(on) => setPicked(on ? all : [])} />
      {all.slice(0, 2).map((name) => (
        <Checkbox key={name} label={name} checked={picked.includes(name)} onCheckedChange={(on) => setPicked(on ? [...picked, name] : picked.filter((p) => p !== name))} />
      ))}
    </div>
  );
}

function ChipScene() {
  const [on, setOn] = useState(['Quiet']);
  return (
    <div className="scene-row">
      {['Quiet', 'Outdoors', 'Step-free'].map((n) => (
        <Chip key={n} selected={on.includes(n)} onClick={() => setOn(on.includes(n) ? on.filter((x) => x !== n) : [...on, n])}>
          {n}
        </Chip>
      ))}
    </div>
  );
}

function DockScene() {
  const [at, setAt] = useState('Map');
  return <Dock showLabels label="Field app" items={[['Home', <House key="h" />], ['Map', <Map key="m" />], ['Alerts', <Bell key="b" />], ['Profile', <User key="u" />]].map(([label, icon]) => ({ label: label as string, icon, current: at === label, onClick: () => setAt(label as string), badge: label === 'Alerts' ? 3 : undefined }))} />;
}

function DialogScene() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete album</Button>
      <Dialog size="sm" open={open} onClose={close} heading="Delete this album?" description="The 48 photos in it are kept in your library." actions={<><Button variant="quiet" onClick={close}>Keep album</Button><Button variant="solid" tone="danger" onClick={close}>Delete album</Button></>} />
    </>
  );
}

function SearchScene() {
  const search = useSearch();
  return (
    <button type="button" className="scene-search" onClick={search.open}>
      <Search size={20} aria-hidden="true" />
      <span>Search components, props and guides</span>
      <Kbd aria-hidden="true">Ctrl K</Kbd>
    </button>
  );
}

const places = ['Lisbon', 'London', 'Sarajevo', 'Athens', 'Nairobi', 'Tokyo', 'Auckland'];

export const specimens: Record<string, Specimen> = {
  // Surfaces
  contour: { cols: 6, rows: 2, tile: 'bleed', scene: ContourScene },
  card: {
    cols: 3, rows: 2, tile: 'bare',
    scene: () => <Card className="scene-card" headingLevel={4} media={<Contour seed="soft-dune-204" pattern="terrain" width={600} height={600} />} heading="North ridge" aside={<Badge variant="pressed">12 km</Badge>} text="Steep at first, then level along the crest." actions={<Button block variant="solid" tone="accent">Start route</Button>} />,
  },
  shape: { cols: 3, tile: 'bare', scene: () => <div className="scene-shapes"><Shape kind="flower" size={84} spin /><Shape kind="blob" variant="pressed" size={84} seed={7} /><Shape kind="hexagon" variant="convex" size={80} /></div> },
  surface: {
    cols: 3, tile: 'bare',
    scene: () => (
      <div className="scene-grid2">
        {(['raised', 'pressed', 'convex', 'concave'] as const).map((v) => (
          <Surface key={v} variant={v} elevation={1} padding="sm">{v[0]!.toUpperCase() + v.slice(1)}</Surface>
        ))}
      </div>
    ),
  },
  theme: { cols: 12, tile: 'bleed', scene: ThemeScene },
  // Actions
  button: { cols: 4, tile: 'raised', scene: ButtonScene },
  'icon-button': { cols: 3, tile: 'raised', scene: IconButtonScene },
  'segmented-control': { cols: 3, tile: 'raised', scene: () => <SegmentedControl label="Range" options={['Day', 'Week', 'Month']} defaultValue="Week" /> },
  menu: { cols: 2, tile: 'raised', scene: () => <div className="scene-row"><Menu trigger={<Button>Project actions</Button>} label="Project actions" items={[{ label: 'Rename', icon: <Pencil size={17} />, detail: 'F2' }, { label: 'Duplicate', icon: <Copy size={17} /> }, { label: 'Share', icon: <Share2 size={17} /> }, { label: 'Delete', icon: <Trash2 size={17} />, danger: true }]} /><Menu label="View" trigger={<IconButton label="View options" icon={<Ellipsis />} />} items={[{ label: 'Grid', checked: true }, { label: 'Rulers', checked: false }]} /></div> },
  // Inputs
  dial: { cols: 4, rows: 2, tile: 'raised', scene: DialScene },
  slider: { cols: 5, tile: 'raised', scene: () => <div className="scene-stack scene-wide"><Slider block label="Brightness" defaultValue={72} showValue format={(v) => `${v}%`} glow /><Slider block label="Warmth" defaultValue={38} showValue /></div> },
  'number-field': { cols: 3, tile: 'raised', scene: () => <div><NumberField label="Guests" size="lg" defaultValue={2} min={1} max={12} /></div> },
  'text-field': { cols: 4, tile: 'well', scene: () => <TextField block label="Email" type="email" autoComplete="off" placeholder="you@example.com" hint="Only used to send receipts." /> },
  switch: { cols: 4, tile: 'raised', scene: () => <div className="scene-stack scene-wide"><Switch labelSide="start" label="Night light" defaultChecked /><Switch labelSide="start" label="Reduce motion" /><Switch labelSide="start" label="Quiet hours" defaultChecked /></div> },
  'radio-group': { cols: 3, tile: 'raised', scene: () => <RadioGroup label="Delivery" defaultValue="Standard" options={['Standard', 'Express', 'Pick up']} /> },
  checkbox: { cols: 3, tile: 'raised', scene: CheckboxScene },
  select: { cols: 3, tile: 'raised', scene: () => <Select block label="City" options={places} /> },
  'color-field': { cols: 3, tile: 'well', scene: () => <ColorField block label="Accent" /> },
  // Display
  ring: { cols: 4, rows: 2, tile: 'raised', scene: () => <Ring label="Weekly goal" value={73} size={280} thickness={0.4} colors={['#b46bea', '#6a41d8']} glow /> },
  meter: { cols: 4, rows: 2, tile: 'raised', scene: () => <div className="scene-row scene-spread"><Meter label="Relax" value={82} size={250} colors={['#6f86f5', '#9fb0ff']} glow /><Meter label="Cardio" value={34} size={250} colors={['#7c5cf0', '#a58cff']} glow /><Meter label="Strength" value={54} size={250} colors={['#a155ee', '#c98fff']} glow /><Meter label="Stretch" value={91} size={250} colors={['#d557cf', '#f08fdd']} glow /></div> },
  list: { cols: 4, rows: 2, tile: 'well', scene: () => <List className="scene-wide" variant="separate" label="Team" items={[{ start: <Avatar name="Mara Ilves" status="online" />, title: 'Mara Ilves', text: 'Field survey', end: <Badge tone="accent">Owner</Badge> }, { start: <Avatar name="Theo Brandt" status="away" />, title: 'Theo Brandt', text: 'Cartography' }, { start: <Avatar name="Sana Qureshi" status="offline" />, title: 'Sana Qureshi', text: 'Pilot' }]} /> },
  progress: { cols: 5, tile: 'raised', scene: () => <div className="scene-stack scene-wide"><Progress label="Uploading 4 photos" value={62} showLabel glow /><Progress label="Looking for devices" /></div> },
  spinner: { cols: 4, tile: 'raised', scene: () => <div className="scene-row"><Spinner size={72} /><Spinner size={72} variant="arc" /><Spinner size={72} variant="pulse" /></div> },
  skeleton: { cols: 3, tile: 'raised', scene: () => <div className="scene-wide scene-person"><Skeleton shape="circle" width={56} /><Skeleton lines={3} /></div> },
  avatar: { cols: 3, tile: 'raised', scene: () => <div className="scene-row"><Avatar name="Mara Ilves" size={60} status="online" /><Avatar name="Theo Brandt" size={60} status="away" /><Avatar name="Ines" size={60} shape="square" /></div> },
  badge: { cols: 3, tile: 'raised', scene: () => <div className="scene-row"><Badge tone="success" dot>Live</Badge><Badge tone="accent" variant="solid">New</Badge><Badge count={128} /></div> },
  chip: { cols: 3, tile: 'raised', scene: ChipScene },
  kbd: { cols: 3, tile: 'raised', scene: () => <span className="scene-keys"><Kbd>Ctrl</Kbd><Kbd>Shift</Kbd><Kbd>P</Kbd></span> },
  // Navigation
  accordion: { cols: 6, rows: 2, tile: 'well', scene: () => <Accordion single variant="raised" items={[{ title: 'What does the light change?', content: 'Where every shadow falls and where every highlight sits, on all components at once.', open: true }, { title: 'Does it work on dark colors?', content: 'Yes. The text, the shadows and the scheme follow the base.' }, { title: 'Can I use it without React?', content: 'The stylesheet, the theme functions and the contour engine work on their own.' }]} /> },
  tabs: { cols: 6, tile: 'raised', scene: () => <Tabs label="Map layers" items={[{ value: 'relief', label: 'Relief', content: 'Contour lines every five meters.' }, { value: 'water', label: 'Water', content: 'Streams, wells and drainage.' }, { value: 'soil', label: 'Soil', content: 'Samples from the spring survey.' }]} /> },
  dock: { cols: 6, tile: 'raised', scene: DockScene },
  pagination: { cols: 7, tile: 'raised', scene: () => <Pagination count={24} defaultPage={5} /> },
  breadcrumbs: { cols: 5, tile: 'raised', scene: () => <Breadcrumbs items={[{ label: 'Surveys', href: '#navigation' }, { label: 'North field', href: '#navigation' }, { label: 'Contour map' }]} /> },
  // Overlays
  'command-menu': { cols: 6, tile: 'raised', scene: SearchScene },
  dialog: { cols: 2, tile: 'raised', scene: DialogScene },
  popover: { cols: 2, tile: 'raised', scene: () => <Popover label="Display" trigger={<Button>Display</Button>}><div className="scene-popover"><Slider block label="Brightness" defaultValue={70} showValue /><Switch labelSide="start" label="Night light" /></div></Popover> },
  tooltip: { cols: 2, tile: 'raised', scene: () => <div className="scene-row"><Tooltip content="Settings for this page"><IconButton label="Settings" icon={<Settings />} /></Tooltip><Tooltip content="Add to favorites"><IconButton label="Like" icon={<Heart />} /></Tooltip></div> },
  // Feedback
  alert: { cols: 7, tile: 'well', scene: () => <Alert tone="info" heading="A new version is ready">It installs the next time you close the app.</Alert> },
  toast: { cols: 5, tile: 'raised', scene: () => <div className="scene-row"><Button onClick={() => toast('Saved to your library', { tone: 'success' })}>Save photo</Button><Button onClick={() => toast('Photo moved to trash', { action: { label: 'Undo', onClick: () => toast('Photo restored', { tone: 'success' }) } })}>Delete photo</Button></div> },
};
