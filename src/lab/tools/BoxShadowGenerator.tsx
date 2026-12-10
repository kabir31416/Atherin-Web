import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import ToolOutput, { CodeOutput } from "../components/ToolOutput";
import CopyButton from "../components/CopyButton";
import { Range, Segmented, Toggle, ToolGuide } from "../components/controls";
import { buildShadow, type ShadowLayer } from "../lib/css-builders";
import { cn } from "@/lib/utils";

let nextId = 3;
const DEFAULT: ShadowLayer[] = [
  { id: "1", x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff", opacity: 6, inset: true },
  { id: "2", x: 0, y: 30, blur: 60, spread: -28, color: "#000000", opacity: 90, inset: false },
];

const BoxShadowGenerator = () => {
  const [layers, setLayers] = useState<ShadowLayer[]>(DEFAULT);
  const [active, setActive] = useState("2");
  const [surface, setSurface] = useState<"dark" | "light">("dark");
  const [radius, setRadius] = useState(24);
  const css = buildShadow(layers);
  const layer = layers.find((l) => l.id === active) ?? layers[0];
  const update = (patch: Partial<ShadowLayer>) => setLayers((ls) => ls.map((l) => (l.id === layer.id ? { ...l, ...patch } : l)));
  const code = `box-shadow: ${css};`;

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="lab-panel space-y-5 p-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="lab-label mb-0">Layers</p>
              <button
                type="button"
                className="lab-btn-ghost border-white/10"
                disabled={layers.length >= 6}
                onClick={() => {
                  const id = String(nextId++);
                  setLayers((ls) => [...ls, { id, x: 0, y: 10, blur: 20, spread: 0, color: "#000000", opacity: 40, inset: false }]);
                  setActive(id);
                }}
              >
                <Plus /> Add layer
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {layers.map((l, i) => (
                <button key={l.id} type="button" aria-pressed={l.id === layer?.id} onClick={() => setActive(l.id)} className={cn("rounded-lg border px-2.5 py-1 text-[12.5px]", l.id === layer?.id ? "border-flare-500/50 bg-flare-500/15 text-flare-200" : "border-white/10 text-mist-300")}>
                  Layer {i + 1}
                </button>
              ))}
            </div>
          </div>
          {layer && (
            <div className="space-y-4">
              <Range label="Offset X" value={layer.x} onChange={(v) => update({ x: v })} min={-100} max={100} unit="px" />
              <Range label="Offset Y" value={layer.y} onChange={(v) => update({ y: v })} min={-100} max={100} unit="px" />
              <Range label="Blur" value={layer.blur} onChange={(v) => update({ blur: v })} min={0} max={200} unit="px" />
              <Range label="Spread" value={layer.spread} onChange={(v) => update({ spread: v })} min={-100} max={100} unit="px" />
              <Range label="Opacity" value={layer.opacity} onChange={(v) => update({ opacity: v })} min={0} max={100} unit="%" />
              <div className="flex items-center gap-4">
                <input type="color" aria-label="Shadow colour" value={layer.color} onChange={(e) => update({ color: e.target.value })} className="h-9 w-10 cursor-pointer rounded-lg border border-white/10 bg-night-900 p-1" />
                <Toggle checked={layer.inset} onChange={(v) => update({ inset: v })} label="Inset" />
                <button type="button" className="lab-btn-ghost ml-auto" disabled={layers.length <= 1} onClick={() => { setLayers((ls) => ls.filter((l) => l.id !== layer.id)); setActive(layers.find((l) => l.id !== layer.id)!.id); }}>
                  <Trash2 /> Remove
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-5">
          <div className={cn("lab-panel grid h-80 place-items-center", surface === "light" && "bg-[#ecebe8]")}>
            <div className={cn("h-36 w-56 border border-transparent", surface === "dark" ? "bg-night-700" : "bg-white")} style={{ boxShadow: css, borderRadius: radius }} role="img" aria-label="Shadow preview" />
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Segmented label="Preview surface" size="sm" value={surface} onChange={setSurface} options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }]} />
            <div className="min-w-[200px] flex-1">
              <Range label="Preview radius" value={radius} onChange={setRadius} min={0} max={72} unit="px" />
            </div>
          </div>
          <ToolOutput label="CSS" actions={<CopyButton value={code} />}>
            <CodeOutput value={code} wrap />
          </ToolOutput>
        </div>
      </div>
      <ToolGuide steps={["Adjust offset, blur, spread, colour and opacity for each layer.", "Stack up to 6 layers — layered shadows look more natural.", "Copy the box-shadow declaration."]} />
    </>
  );
};

export default BoxShadowGenerator;
