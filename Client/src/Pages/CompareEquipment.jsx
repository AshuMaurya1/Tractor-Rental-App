import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import { ArrowLeft, Scale, ShieldCheck, Star, Trash2 } from "lucide-react";

const CompareEquipment = () => {
  const { tractors, compareIds, toggleCompare, clearCompare, currency = "₹", language = "en" } = useAppContext();

  const items = tractors.filter((t) => compareIds.includes(t._id || t.id));

  return (
    <div className="min-h-screen bg-[#F8F7F2] py-10 text-[#26332B]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE2DC] pb-4">
          <div>
            <Link to="/tractor" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B36] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{language === "hi" ? "उपकरण सूची पर लौटें" : "Back to Equipment"}</span>
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-[#26332B] flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#245B36]" />
              <span>{language === "hi" ? "उपकरण तुलना" : "Compare Equipment"}</span>
            </h1>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2DC] bg-white px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 self-start"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{language === "hi" ? "सभी हटाएं" : "Clear Comparison"}</span>
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-[#DCE2DC] bg-white p-10 text-center">
            <Scale className="mx-auto h-10 w-10 text-[#26332B]/30" />
            <h2 className="mt-3 text-base font-bold text-[#26332B]">
              {language === "hi" ? "तुलना के लिए कोई उपकरण नहीं चुना गया" : "No equipment selected for comparison"}
            </h2>
            <p className="mt-1 text-xs text-[#26332B]/70">
              {language === "hi"
                ? "उपकरण कार्ड पर तुलना बटन दबाकर अधिकतम 3 उपकरण चुनें।"
                : "Click the compare button on up to 3 equipment cards to compare specifications and pricing side by side."}
            </p>
            <Link
              to="/tractor"
              className="mt-4 inline-flex rounded-lg bg-[#245B36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B4629]"
            >
              {language === "hi" ? "उपकरण देखें" : "Browse Equipment"}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[#DCE2DC] bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#DCE2DC] bg-[#F8F7F2]">
                  <th className="p-4 font-bold uppercase tracking-wider text-[#26332B]/70 w-44">
                    {language === "hi" ? "विशेषता" : "Specification"}
                  </th>
                  {items.map((item) => {
                    const itemId = item._id || item.id;
                    return (
                      <th key={itemId} className="p-4 min-w-[220px] align-top">
                        <div className="space-y-2">
                          <img
                            src={item.images?.[0] || item.image || assets.Ace}
                            alt={`${item.brand} ${item.model}`}
                            className="h-32 w-full rounded-md object-cover border border-[#DCE2DC]"
                          />
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-[#26332B]">
                                {item.brand} {item.model}
                              </p>
                              <p className="text-[11px] font-medium text-[#26332B]/65">{item.category}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleCompare(itemId)}
                              className="text-rose-600 hover:underline text-[11px]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE2DC]">
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Daily Rate</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5 font-bold text-[#245B36] text-sm">
                      {currency}
                      {Number(item.rentalPrice ?? item.pricePerDay ?? 0).toLocaleString("en-IN")} / {item.priceUnit || "Day"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Hourly / Per-Acre</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5">
                      {item.ratePerHour ? `${currency}${item.ratePerHour}/hr` : "—"} ·{" "}
                      {item.ratePerAcre ? `${currency}${item.ratePerAcre}/acre` : "—"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Horsepower</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5 font-medium">
                      {item.horsepower ? `${item.horsepower} HP` : "N/A"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Year & Condition</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5">
                      {item.manufacturingYear || item.year || "—"} · {item.condition || "Good"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Location</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5">
                      {[item.districtName, item.stateName].filter(Boolean).join(", ") || item.location || "—"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Owner Verification</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5">
                      {item.owner?.kycStatus === "verified" ? (
                        <span className="inline-flex items-center gap-1 text-[#245B36] font-semibold">
                          <ShieldCheck className="h-3.5 w-3.5" /> Verified Owner
                        </span>
                      ) : (
                        <span className="text-[#26332B]/60">Standard</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Rating</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5">
                      {item.reviewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Star className="h-3.5 w-3.5 fill-[#D6A63C] text-[#D6A63C]" />
                          {Number(item.averageRating).toFixed(1)} ({item.reviewCount})
                        </span>
                      ) : (
                        <span className="text-[#26332B]/55">No reviews yet</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#26332B]/75">Action</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-3.5">
                      <Link
                        to={`/tractor-details/${item._id || item.id}`}
                        className="inline-flex rounded-lg bg-[#245B36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1B4629]"
                      >
                        View & Book
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompareEquipment;
