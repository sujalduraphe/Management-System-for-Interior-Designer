import { useEffect, useState } from "react";
import { api, downloadFile, formatDate, GALLERY_TAGS, imageUrl, labelize, toast } from "../api";
import { readFileAsDataURL } from "../fileUtils";

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB, same limit as the backend

// "Gallery & files" tab: photos + documents.
// Files are uploaded to Cloudinary (cloud) when it is set up in backend/.env,
// otherwise they are saved in backend/uploads on the server.
export default function ProjectGallery({ project, onChange }) {
  const base = "/projects/" + project._id;
  const [tag, setTag] = useState("site_photo");
  const [caption, setCaption] = useState("");
  const [selected, setSelected] = useState([]); // [{ file, preview }]
  const [uploading, setUploading] = useState(false);
  const [storage, setStorage] = useState("");

  // ask the backend where files go (shown as a small hint)
  useEffect(() => {
    api("/health").then((res) => setStorage(res.storage)).catch(() => setStorage(""));
  }, []);

  /* ----- choose images: check them and show previews with FileReader ----- */
  async function handleChooseImages(e) {
    const files = Array.from(e.target.files);
    e.target.value = "";
    const good = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        toast(file.name + " is not an image", "error");
      } else if (file.size > MAX_SIZE) {
        toast(file.name + " is larger than 5 MB", "error");
      } else {
        good.push({ file, preview: await readFileAsDataURL(file) });
      }
    }
    setSelected([...selected, ...good].slice(0, 10));
  }

  async function handleUploadImages() {
    const data = new FormData();
    selected.forEach((item) => data.append("images", item.file));
    data.append("tag", tag);
    data.append("caption", caption);
    setUploading(true);
    try {
      const res = await api(base + "/gallery", "POST", data);
      toast(res.message);
      setSelected([]);
      setCaption("");
      onChange();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteImage(image) {
    if (!window.confirm("Delete this image?")) return;
    try {
      await api(base + "/gallery/" + image._id, "DELETE");
      toast("Image deleted");
      onChange();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  /* ----- documents ----- */
  async function handleUploadDocument(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_SIZE) {
      toast("The file is larger than 5 MB", "error");
      return;
    }
    const data = new FormData();
    data.append("document", file);
    try {
      await api(base + "/documents", "POST", data);
      toast("Document uploaded");
      onChange();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function handleDeleteDocument(doc) {
    if (!window.confirm("Delete " + doc.originalName + "?")) return;
    try {
      await api(base + "/documents/" + doc._id, "DELETE");
      toast("Document deleted");
      onChange();
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <section className="stack-xl">
      {storage && (
        <p className="small muted">
          Files are stored in: <b>{storage === "cloudinary" ? "Cloudinary (cloud)" : "the server's uploads folder (local)"}</b>
        </p>
      )}

      <div>
        <h2 className="mb-2">Photos &amp; designs</h2>
        <div className="card grid-3 mb-3">
          <div>
            <label className="label">Tag for new photos</label>
            <select className="input" value={tag} onChange={(e) => setTag(e.target.value)}>
              {GALLERY_TAGS.map((t) => <option key={t} value={t}>{labelize(t)}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Caption (optional)</label>
            <input className="input" value={caption} onChange={(e) => setCaption(e.target.value)} />
          </div>
          <label className="file-drop">
            <strong>Click to choose images (up to 10)</strong>
            <small>JPG, PNG, WEBP or GIF, max 5 MB each</small>
            <input type="file" accept="image/*" multiple hidden onChange={handleChooseImages} />
          </label>
        </div>

        {selected.length > 0 && (
          <div className="card mb-3">
            <p className="small">{selected.length} image(s) ready to upload:</p>
            <div className="preview-row">
              {selected.map((item, i) => <img key={i} src={item.preview} alt={item.file.name} title={item.file.name} />)}
            </div>
            <div className="row mt-2">
              <button type="button" className="btn btn-primary btn-sm" onClick={handleUploadImages} disabled={uploading}>
                {uploading ? "Uploading..." : "Upload " + selected.length + " image(s)"}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelected([])} disabled={uploading}>Clear</button>
            </div>
          </div>
        )}

        {project.gallery.length === 0 && <div className="empty"><p>No photos yet.</p></div>}
        {project.gallery.length > 0 && (
          <div className="grid-4">
            {project.gallery.map((image) => (
              <div className="card gallery-card" key={image._id}>
                <a href={imageUrl(image)} target="_blank" rel="noreferrer">
                  <img src={imageUrl(image)} alt={image.caption || image.originalName} loading="lazy" />
                </a>
                <p className="small mt-1">{image.caption || image.originalName}</p>
                <div className="row-between mt-1">
                  <span className="small muted">{labelize(image.tag)}</span>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteImage(image)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-2">Documents (contracts, drawings, BOQs)</h2>
        <label className="file-drop mb-3 max-w-md">
          <strong>Click to upload a PDF / Word / Excel file</strong>
          <small>Max 5 MB per file</small>
          <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" hidden onChange={handleUploadDocument} />
        </label>

        {project.documents.length === 0 && <div className="empty"><p>No documents yet.</p></div>}
        {project.documents.length > 0 && (
          <div className="card flush">
            <table className="table">
              <tbody>
                {project.documents.map((doc) => (
                  <tr key={doc._id}>
                    <td>{doc.originalName}</td>
                    <td>{Math.round(doc.size / 1024)} KB</td>
                    <td>{doc.url ? "Cloud" : "Local"}</td>
                    <td>{formatDate(doc.uploadedAt)}</td>
                    <td className="actions-cell">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadFile(base + "/documents/" + doc._id + "/download", doc.originalName)}>Download</button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteDocument(doc)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
