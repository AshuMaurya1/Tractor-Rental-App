import { useEffect, useState } from "react";
import { useAppContext } from "../../context/AppContext";
import Title from "../../Components/owner/Title";
import { Calendar, Plus, Trash2, Save } from "lucide-react";
import { toast } from "react-hot-toast";

const OwnerAvailability = () => {
  const { axios } = useAppContext();
  const [tractors, setTractors] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [blockedDates, setBlockedDates] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get("/api/owner/tractors").then(({ data }) => {
      if (data.success && Array.isArray(data.tractors)) {
        setTractors(data.tractors);
        if (data.tractors[0]) {
          setSelectedId(data.tractors[0]._id);
          setBlockedDates(data.tractors[0].unavailableDates || []);
        }
      }
    }).catch(() => {});
  }, [axios]);

  const handleSelectTractor = (id) => {
    setSelectedId(id);
    const found = tractors.find((t) => t._id === id);
    setBlockedDates(found?.unavailableDates || []);
  };

  const addBlockedDate = () => {
    if (!dateInput) return;
    if (!blockedDates.includes(dateInput)) {
      setBlockedDates((prev) => [...prev, dateInput].sort());
    }
    setDateInput("");
  };

  const removeDate = (d) => setBlockedDates((prev) => prev.filter((item) => item !== d));

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      const { data } = await axios.put(`/api/owner/tractors/${selectedId}/availability-dates`, {
        unavailableDates: blockedDates,
      });
      if (data.success) {
        toast.success("Unavailable dates saved.");
        setTractors((prev) => prev.map((t) => (t._id === selectedId ? data.tractor : t)));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save dates.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Title
        title="Availability Calendar"
        subtitle="Mark specific dates as unavailable so farmers cannot book your equipment during personal farm use or servicing."
      />

      <div className="rounded-lg border border-[#DCE2DC] bg-white p-6 space-y-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#26332B]/70 mb-1.5">
            Select Equipment
          </label>
          <select
            value={selectedId}
            onChange={(e) => handleSelectTractor(e.target.value)}
            className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2.5 text-sm font-medium outline-none focus:border-[#245B36]"
          >
            {tractors.map((t) => (
              <option key={t._id} value={t._id}>
                {t.brand} {t.model} ({t.category})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-[#26332B] mb-1">
              Block a Date
            </label>
            <input
              type="date"
              value={dateInput}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDateInput(e.target.value)}
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-sm outline-none focus:border-[#245B36]"
            />
          </div>
          <button
            type="button"
            onClick={addBlockedDate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#245B36] bg-[#E8F1E5] px-4 py-2 text-xs font-semibold text-[#245B36] cursor-pointer"
          >
            <Plus size={14} /> Add Date
          </button>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#26332B]/70 mb-2">
            Blocked / Unavailable Dates ({blockedDates.length})
          </h3>
          {blockedDates.length === 0 ? (
            <p className="text-xs text-[#26332B]/65">No dates blocked. Equipment is open for all future dates.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {blockedDates.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center gap-2 rounded-md border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-1.5 text-xs font-medium"
                >
                  <Calendar size={12} className="text-[#245B36]" />
                  <span>{d}</span>
                  <button type="button" onClick={() => removeDate(d)} className="text-rose-600 hover:text-rose-800">
                    <Trash2 size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={saving || !selectedId}
          onClick={handleSave}
          className="inline-flex items-center gap-2 rounded-lg bg-[#245B36] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
        >
          <Save size={14} /> {saving ? "Saving..." : "Save Availability"}
        </button>
      </div>
    </div>
  );
};

export default OwnerAvailability;
