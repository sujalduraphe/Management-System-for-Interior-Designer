import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import api, { downloadFile, fileUrl, getErrorMessage } from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import { GALLERY_TAGS } from "../../utils/constants";
import { formatDate, labelize, toOptions } from "../../utils/format";
import { ConfirmButton, EmptyState, FileDrop, Input, Select } from "../../components/ui";

export default function ProjectGallery() {
  const { project, reload } = useOutletContext();
  const showToast = useToast();
  const [tag, setTag] = useState("site_photo");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const base = `/projects/${project._id}`;

  const uploadImages = async (files) => {
    const data = new FormData();
    files.forEach((file) => data.append("images", file));
    data.append("tag", tag);
    data.append("caption", caption);
    setUploading(true);
    try {
      await api.post(`${base}/gallery`, data);
      showToast(`${files.length} image(s) uploaded`);
      setCaption("");
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setUploading(false);
    }
  };

  const uploadDocument = async ([file]) => {
    const data = new FormData();
    data.append("document", file);
    try {
      await api.post(`${base}/documents`, data);
      showToast("Document uploaded");
      reload();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const images = project.gallery;

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-2">Photos & designs</h2>
        <div className="card mb-3 grid gap-3 md:grid-cols-3">
          <Select label="Tag for new photos" options={toOptions(GALLERY_TAGS)} value={tag} onChange={(e) => setTag(e.target.value)} />
          <Input label="Caption (optional)" value={caption} onChange={(e) => setCaption(e.target.value)} />
          <FileDrop multiple onFiles={uploadImages} label={uploading ? "Uploading..." : "Drop images here or click (up to 10)"} />
        </div>
        {images.length === 0 ? (
          <EmptyState message="No photos yet." />
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {images.map((img) => (
              <div key={img._id} className="card p-2">
                <a href={fileUrl("gallery", img.filename)} target="_blank" rel="noreferrer">
                  <img src={fileUrl("gallery", img.filename)} alt={img.caption || img.originalName} className="h-36 w-full rounded object-cover" />
                </a>
                <p className="mt-1 text-xs">{img.caption || img.originalName}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-xs text-gray-500">{labelize(img.tag)}</span>
                  <ConfirmButton
                    onConfirm={async () => {
                      await api.delete(`${base}/gallery/${img._id}`);
                      reload();
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2">Documents (contracts, drawings, BOQs)</h2>
        <div className="mb-3 max-w-md">
          <FileDrop accept=".pdf,.doc,.docx,.xls,.xlsx,image/*" onFiles={uploadDocument} label="Drop a PDF / Word / Excel file here" />
        </div>
        {project.documents.length === 0 ? (
          <EmptyState message="No documents yet." />
        ) : (
          <table className="table card p-0">
            <tbody>
              {project.documents.map((doc) => (
                <tr key={doc._id}>
                  <td>{doc.originalName}</td>
                  <td>{Math.round(doc.size / 1024)} KB</td>
                  <td>{formatDate(doc.uploadedAt)}</td>
                  <td className="space-x-1 text-right">
                    <button className="btn-secondary btn-sm" onClick={() => downloadFile(`${base}/documents/${doc._id}/download`, doc.originalName)}>
                      Download
                    </button>
                    <ConfirmButton
                      onConfirm={async () => {
                        await api.delete(`${base}/documents/${doc._id}`);
                        reload();
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
