import { useState } from "react";
import { api, labelize, query, toast } from "../api";

const MODES = ["analogic", "monochrome", "complement", "analogic-complement", "triad", "quad"];

export default function ColorPalette({ project, onSaved }) {
  const [base, setBase] = useState(project.palette?.[0]?.hex || "#b08968");
  const [mode, setMode] = useState("analogic");
  const [colors, setColors] = useState(project.palette || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const res = await api("/external/palette" + query({ hex: base.replace("#", ""), mode }));
      setColors(res.colors);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    try {
      await api("/projects/" + project._id, "PUT", { palette: colors });
      toast("Palette saved to project");
      onSaved();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <div className="card">
      <h2>Colour palette</h2>
      <div className="row-end mb-3">
        <div>
          <label className="label">Base colour</label>
          <input type="color" className="color-input" value={base} onChange={(e) => setBase(e.target.value)} />
        </div>
        <div>
          <label className="label">Scheme</label>
          <select className="input" value={mode} onChange={(e) => setMode(e.target.value)}>
            {MODES.map((m) => <option key={m} value={m}>{labelize(m.replace("-", " "))}</option>)}
          </select>
        </div>
        <button type="button" className="btn btn-secondary" onClick={generate} disabled={loading}>
          {loading ? "Generating..." : "Generate"}
        </button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={colors.length === 0}>Save to project</button>
      </div>
      {error && <p className="alert-error">{error}</p>}
      {colors.length === 0 && !error && <p className="muted">Pick a base colour and generate a palette for this project.</p>}
      {colors.length > 0 && (
        <div className="palette">
          {colors.map((c, i) => (
            <div key={i} className="swatch">
              <div className="swatch-color" style={{ background: c.hex }}></div>
              <p className="small bold">{c.name}</p>
              <p className="small muted">{c.hex}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
