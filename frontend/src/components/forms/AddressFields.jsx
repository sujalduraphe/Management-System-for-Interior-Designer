import { useState } from "react";
import api from "../../api/axios";
import { Input } from "../ui";

export default function AddressFields({ value = {}, onChange }) {
  const [hint, setHint] = useState("");
  const set = (field, fieldValue) => onChange({ ...value, [field]: fieldValue });

  const handlePincode = async (pincode) => {
    set("pincode", pincode);
    setHint("");
    if (!/^\d{6}$/.test(pincode)) return;
    try {
      setHint("Looking up pincode...");
      const res = await api.get(`/external/pincode/${pincode}`);
      onChange({ ...value, pincode, city: res.data.city, state: res.data.state });
      setHint(`Found: ${res.data.areas.slice(0, 3).join(", ")}`);
    } catch {
      setHint("Pincode not found - please fill city and state manually");
    }
  };

  return (
    <div className="grid-form">
      <Input label="Street / building" value={value.street || ""} onChange={(e) => set("street", e.target.value)} className="md:col-span-2" />
      <div>
        <Input label="Pincode" inputMode="numeric" maxLength={6} value={value.pincode || ""} onChange={(e) => handlePincode(e.target.value)} />
        {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      </div>
      <Input label="City" value={value.city || ""} onChange={(e) => set("city", e.target.value)} />
      <Input label="State" value={value.state || ""} onChange={(e) => set("state", e.target.value)} />
    </div>
  );
}
