import { Badge, Contour, Dial, Dock, IconButton, Meter, Ring, SegmentedControl, Slider, Surface, Switch } from '@adivrskic/pillow';
import { ChartNoAxesColumn, Droplet, Dumbbell, Heart, House, Lightbulb, Moon, Pause, Play, SkipBack, SkipForward, Snowflake, Sun, User, Volume2, Wind } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

/** Three small screens that work, for the home page. They share one height, whatever is in them. */

const weeks: Record<string, { total: number; parts: [string, number, [string, string]][] }> = {
  'This week': { total: 73, parts: [['Relax', 82, ['#6f86f5', '#9fb0ff']], ['Cardio', 34, ['#7c5cf0', '#a58cff']], ['Strength', 54, ['#a155ee', '#c98fff']], ['Stretch', 91, ['#d557cf', '#f08fdd']]] },
  'Last week': { total: 58, parts: [['Relax', 46, ['#6f86f5', '#9fb0ff']], ['Cardio', 71, ['#7c5cf0', '#a58cff']], ['Strength', 38, ['#a155ee', '#c98fff']], ['Stretch', 64, ['#d557cf', '#f08fdd']]] },
};

export function FitnessStatistics() {
  const [week, setWeek] = useState('This week');
  const [at, setAt] = useState('Statistics');
  const data = weeks[week]!;
  const places = { Home: <House />, Training: <Dumbbell />, Statistics: <ChartNoAxesColumn /> };
  return (
    <Surface className="screen" elevation={3} padding="lg">
      <div className="screen-head">
        <h3>Statistics</h3>
        <IconButton label="Profile" icon={<User />} size="sm" />
      </div>
      <SegmentedControl block label="Period" size="sm" options={Object.keys(weeks)} value={week} onValueChange={setWeek} />
      <Ring label="Weekly goal" value={data.total} size={190} thickness={0.42} colors={['#b46bea', '#6a41d8']} glow />
      <div className="screen-row">
        {data.parts.map(([name, value, colors]) => (
          <Meter key={name} label={name} value={value} colors={colors} size={108} glow />
        ))}
      </div>
      <Dock variant="flat" label="Fitness" items={Object.entries(places).map(([label, icon]) => ({ label, icon, current: at === label, onClick: () => setAt(label) }))} />
    </Surface>
  );
}

export function Thermostat() {
  const [target, setTarget] = useState(21.5);
  const [mode, setMode] = useState('Heat');
  return (
    <Surface className="screen" elevation={3} padding="lg">
      <div className="screen-head">
        <h3>Living room</h3>
        <Badge variant="pressed">19.4° now</Badge>
      </div>
      <Dial label="Target temperature" hideLabel size={250} min={12} max={28} step={0.5} value={target} onValueChange={setTarget} format={(v) => `${v.toFixed(1)}°`} />
      <SegmentedControl
        block
        label="Mode"
        value={mode}
        onValueChange={setMode}
        options={[
          { value: 'Heat', label: 'Heat', icon: <Sun /> },
          { value: 'Cool', label: 'Cool', icon: <Snowflake /> },
          { value: 'Fan', label: 'Fan', icon: <Wind /> },
        ]}
      />
      <div className="screen-list">
        <Switch labelSide="start" label={<Labelled icon={<Moon />}>Lower at night</Labelled>} defaultChecked />
        <Switch labelSide="start" label={<Labelled icon={<Droplet />}>Humidifier</Labelled>} />
        <Switch labelSide="start" label={<Labelled icon={<Lightbulb />}>Window lights</Labelled>} defaultChecked />
      </div>
    </Surface>
  );
}

function Labelled({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="labelled">
      {icon}
      {children}
    </span>
  );
}

const tracks = [
  { title: 'Harbor at low tide', length: 214, seed: 'low-delta-402', pattern: 'ripples' },
  { title: 'Northbound', length: 187, seed: 'wide-crest-118', pattern: 'islands' },
  { title: 'Salt flats', length: 243, seed: 'pale-dune-733', pattern: 'terrain' },
] as const;

export function MusicPlayer() {
  const [at, setAt] = useState(0);
  const [time, setTime] = useState(48);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState(true);
  const track = tracks[at]!;
  const go = (by: number) => {
    setAt((at + by + tracks.length) % tracks.length);
    setTime(0);
  };
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTime((t) => Math.min(t + 1, track.length)), 1000);
    return () => clearInterval(timer);
  }, [playing, track]);
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <Surface className="screen" elevation={3} padding="lg">
      <Contour className="screen-cover" seed={track.seed} pattern={track.pattern} levels={6} mode="raised" width={600} height={540} />
      <div className="screen-head">
        <div>
          <h3>{track.title}</h3>
          <span className="soft">Ostrava Trio</span>
        </div>
        <IconButton label="Like" icon={<Heart />} pressed={liked} onClick={() => setLiked(!liked)} />
      </div>
      <div className="screen-list">
        <Slider block aria-label="Position" min={0} max={track.length} value={time} onValueChange={setTime} format={clock} />
        <div className="screen-row screen-times">
          <span>{clock(time)}</span>
          <span>{clock(track.length)}</span>
        </div>
      </div>
      <div className="screen-keys">
        <IconButton label="Previous track" icon={<SkipBack />} onClick={() => go(-1)} />
        <IconButton size="lg" variant="solid" tone="accent" label={playing ? 'Pause' : 'Play'} icon={playing ? <Pause /> : <Play />} onClick={() => setPlaying(!playing)} />
        <IconButton label="Next track" icon={<SkipForward />} onClick={() => go(1)} />
      </div>
      <div className="screen-volume">
        <Volume2 size={20} aria-hidden="true" />
        <Slider block aria-label="Volume" defaultValue={64} />
      </div>
    </Surface>
  );
}
