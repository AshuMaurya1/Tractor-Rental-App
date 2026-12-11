import { useEffect, useState } from "react";
import { useAppContext } from "../../context/AppContext";
import Title from "../../Components/owner/Title";
import { Wrench, Plus } from "lucide-react";
import { toast } from "react-hot-toast";

const OwnerMaintenance = () => {
  const { axios, currency = "₹" } = useAppContext();
  const [tractors, setTractors] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get("/api/owner/tractors").then(({ data }) => {
      if (data.success && Array.isArray(data.tractors)) {
        setTractors(data.tractors);
        if (data.tractors[0]) setSelectedId(data.tractors[0]._id);
      }
    }).catch(() => {});
  }, [axios]);

  const selectedTractor = tractors.find((t) => t._id === selectedId);
  const logs = selectedTractor?.maintenanceLogs || [];

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!selectedId || !title.trim()) return;
    setSaving(true);
    try {
      const { data } = await axios.post(`/api/owner/tractors/${selectedId}/maintenance`, {
        title: title.trim(),
        cost: Number(cost) || 0,
        nextDueDate: nextDueDate || null,
        notes: notes.trim(),
      });
      if (data.success && data.tractor) {
        toast.success("Maintenance record saved.");
        setTractors((prev) => prev.map((t) => (t._id === selectedId ? data.tractor : t)));
        setTitle("");
        setCost("");
        setNextDueDate("");
        setNotes("");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save log.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Title
        title="Equipment Maintenance"
        subtitle="Record servicing, oil changes, and upcoming maintenance reminders for your fleet."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAddLog} className="lg:col-span-5 rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#26332B]">Add Maintenance Record</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Equipment</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36]"
            >
              {tractors.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.brand} {t.model}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Service / Repair Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Engine Oil & Filter Change"
              required
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Cost ({currency})</label>
              <input
                type="number"
                min="0"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="1500"
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Next Due Date</label>
              <input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Workshop or parts replaced..."
              className="w-full rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] px-3 py-2 text-xs outline-none focus:border-[#245B36]"
            />
          </div>
          <button
            type="submit"
            disabled={saving || !selectedId}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#245B36] py-2.5 text-xs font-semibold text-white hover:bg-[#1B4629] disabled:opacity-50 cursor-pointer"
          >
            <Plus size={14} /> {saving ? "Saving..." : "Log Maintenance"}
          </button>
        </form>

        <div className="lg:col-span-7 rounded-lg border border-[#DCE2DC] bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#26332B]">Maintenance History ({logs.length})</h2>
          {logs.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#26332B]/65">
              <Wrench className="mx-auto h-8 w-8 text-[#26332B]/30 mb-2" />
              No maintenance records logged for this equipment yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {logs.map((log, idx) => (
                <div key={log._id || idx} className="rounded-lg border border-[#DCE2DC] bg-[#F8F7F2] p-3.5 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-[#26332B]">
                    <span>{log.title}</span>
                    <span className="text-[#245B36]">{currency}{Number(log.cost || 0).toLocaleString("en-IN")}</span>
                  </div>
                  {log.notes && <p className="text-[#26332B]/75">{log.notes}</p>}
                  <div className="flex justify-between text-[11px] text-[#26332B]/60 pt-1">
                    <span>Logged: {new Date(log.date).toLocaleDateString("en-IN")}</span>
                    {log.nextDueDate && (
                      <span className="font-semibold text-[#245B36]">
                        Next Due: {new Date(log.nextDueDate).toLocaleDateString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerMaintenance;
