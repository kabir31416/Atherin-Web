import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Range, Segmented, Toggle, ToolGuide } from "../components/controls";
import { buildGradient, type GradientStop, type GradientType } from "../lib/css-builders";

let nextId = 4;
const PRESETS: { name: string; stops: GradientStop[]; angle: number }[] = [
  { name: "Atherin aura", angle: 100, stops: [{ id: "a", color: "#ff743d", position: 0 }, { id: "b", color: "#ff4f9a", position: 50 }, { id: "c", color: "#8f6bff", position: 100 }] },
  { name: "Charcoal", angle: 180, stops: [{ id: "a", color: "#20202a", position: 0 }, { id: "b", color: "#09090d", position: 100 }] },
  { name: "Cool", angle: 135, stops: [{ id: "a", color: "#8f6bff", position: 0 }, { id: "b", color: "#3d8bff", position: 100 }] },
];

const GradientGenerator = () => {
  const [type, setType] = useState<GradientType>("linear");
  const [angle, setAngle] = useState(100);
  const [shape, setShape] = useState<"circle" | "ellipse">("circle");
  const [repeating, setRepeating] = useState(false);
  const [stops, setStops] = useState<GradientStop[]>(PRESETS[0].stops);

  const css = buildGradient(type, angle, stops, shape, repeating);
  const update = (id: string, patch: Partial<GradientStop>) => setStops((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const code = `background: ${css};`;

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="lab-panel space-y-5 p-4">
          <Segmented label="Type" value={type} onChange={setType} options={[{ value: "linear", label: "Linear" }, { value: "radial", label: "Radial" }, { value: "conic", label: "Conic" }]} />
          {type !== "radial" ? <Range label={type === "linear" ? "Angle" : "Start angle"} value={angle} onChange={setAngle} min={0} max={360} unit="°" /> : <Segmented label="Shape" size="sm" value={shape} onChange={setShape} options={[{ value: "circle", label: "Circle" }, { value: "ellipse", label: "Ellipse" }]} />}
          <Toggle checked={repeating} onChange={setRepeating} label="Repeating" />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="lab-label mb-0">Colour stops</p>
              <button type="button" className="lab-btn-ghost border-white/10" disabled={stops.length >= 8} onClick={() => setStops((s) => [...s, { id: String(nextId++), color: "#ffffff", position: 100 }])}>
                <Plus /> Add stop
              </button>
            </div>
            {stops.map((s, i) => (
              <div key={s.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
                <input type="color" aria-label={`Stop ${i + 1} colour`} value={s.color} onChange={(e) => update(s.id, { color: e.target.value })} className="h-9 w-10 cursor-pointer rounded-lg border border-white/10 bg-night-900 p-1" />
                <Range label={`Stop ${i + 1}`} value={s.position} onChange={(v) => update(s.id, { position: v })} min={0} max={100} unit="%" />
                <button type="button" aria-label={`Remove stop ${i + 1}`} className="lab-btn-ghost" disabled={stops.length <= 2} onClick={() => setStops((st) => st.filter((x) => x.id !== s.id))}>
                  <Trash2 />
                </button>
              </div>
            ))}
          </div>
          <div>
            <p className="lab-label">Presets</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button key={p.name} type="button" onClick={() => { setStops(p.stops.map((x) => ({ ...x, id: String(nextId++) }))); setAngle(p.angle); }} className="flex items-center gap-2 rounded-lg border border-white/10 px-2.5 py-1.5 text-[12.5px] text-mist-200 hover:border-white/25">
                  <span className="h-4 w-4 rounded" style={{ background: buildGradient("linear", p.angle, p.stops) }} aria-hidden="true" />
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-5">
          <div className="lab-panel h-72 overflow-hidden p-0" aria-label="Gradient preview" role="img">
            <div className="h-full w-full rounded-2xl" style={{ background: css }} />
          </div>
          <ToolOutput label="CSS" actions={<CopyButton value={code} />}>
            <CodeOutput value={code} wrap />
          </ToolOutput>
        </div>
      </div>
      <ToolGuide steps={["Pick linear, radial or conic.", "Adjust the angle and colour stops (2–8).", "Copy the CSS — it's standard syntax supported by all modern browsers."]} />
    </>
  );
};

export default GradientGenerator;
