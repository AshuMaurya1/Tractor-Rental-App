import { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { useAppContext } from "../context/AppContext";

const AvailabilityCalendar = ({ pickupDate, returnDate, onSelectDates, bookedDates = [] }) => {
  const { language = "en" } = useAppContext();
  const [currentDate, setCurrentDate] = useState(() => {
    return pickupDate ? new Date(pickupDate) : new Date();
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNamesEn = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const monthNamesHi = [
    "जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून",
    "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर",
  ];

  const monthNames = language === "hi" ? monthNamesHi : monthNamesEn;
  const weekDays =
    language === "hi"
      ? ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"]
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const prevMonth = () => {
    const today = new Date();
    if (year === today.getFullYear() && month <= today.getMonth()) return;
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const formatDateString = (d) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayStr = formatDateString(new Date());

  const handleDayClick = (dayNumber, isPast, isBooked) => {
    if (isPast || isBooked) return;

    const clickedDate = new Date(year, month, dayNumber);
    const dateStr = formatDateString(clickedDate);

    if (!pickupDate || (pickupDate && returnDate)) {
      onSelectDates(dateStr, "");
    } else if (pickupDate && !returnDate) {
      const start = new Date(pickupDate);
      if (clickedDate <= start) {
        onSelectDates(dateStr, "");
      } else {
        // Ensure no booked date sits in the middle of selected range
        const hasConflict = bookedDates.some((b) => b > pickupDate && b < dateStr);
        if (hasConflict) {
          onSelectDates(dateStr, "");
        } else {
          onSelectDates(pickupDate, dateStr);
        }
      }
    }
  };

  return (
    <div className="bg-[#F8F7F2] rounded-lg p-4 sm:p-5 border border-[#DCE2DC] antialiased">
      <div className="flex items-center justify-between pb-3 border-b border-[#DCE2DC]">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-[#245B36]" />
          <h3 className="font-bold text-sm sm:text-base text-[#26332B] tracking-tight">
            {monthNames[month]} {year}
          </h3>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="p-1.5 rounded-md border border-[#DCE2DC] bg-white hover:bg-[#E8F1E5] text-[#26332B] cursor-pointer"
            title="Previous month"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="p-1.5 rounded-md border border-[#DCE2DC] bg-white hover:bg-[#E8F1E5] text-[#26332B] cursor-pointer"
            title="Next month"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mt-3 text-center">
        {weekDays.map((wd) => (
          <span key={wd} className="text-[10px] font-bold uppercase text-[#26332B]/60 py-1">
            {wd}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 mt-1 text-center">
        {Array.from({ length: firstDayIndex }).map((_, i) => (
          <div key={`empty-${i}`} className="h-8 sm:h-9" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const dayNumber = i + 1;
          const dayDate = new Date(year, month, dayNumber);
          const dateStr = formatDateString(dayDate);

          const isPast = dateStr < todayStr;
          const isToday = dateStr === todayStr;
          const isBooked = bookedDates.includes(dateStr);

          const isStart = pickupDate === dateStr;
          const isEnd = returnDate === dateStr;
          const isInRange = pickupDate && returnDate && dateStr > pickupDate && dateStr < returnDate;

          let dayClasses =
            "text-[#26332B] bg-white border border-[#DCE2DC] hover:bg-[#E8F1E5] hover:border-[#245B36] cursor-pointer font-medium";

          if (isPast) {
            dayClasses = "text-stone-300 bg-stone-100/60 border-transparent cursor-not-allowed line-through";
          } else if (isBooked) {
            dayClasses = "bg-rose-50 text-rose-700 font-bold border border-rose-200 cursor-not-allowed";
          } else if (isStart || isEnd) {
            dayClasses = "bg-[#245B36] text-white font-bold border border-[#245B36] z-10";
          } else if (isInRange) {
            dayClasses = "bg-[#E8F1E5] text-[#245B36] font-semibold border border-[#245B36]/30";
          } else if (isToday) {
            dayClasses = "border border-[#245B36] text-[#245B36] font-bold bg-[#E8F1E5]/40";
          }

          return (
            <button
              type="button"
              key={dayNumber}
              disabled={isPast || isBooked}
              onClick={() => handleDayClick(dayNumber, isPast, isBooked)}
              className={`h-8 sm:h-9 rounded-md text-xs flex items-center justify-center transition ${dayClasses}`}
              title={isBooked ? "Unavailable / Booked" : dateStr}
            >
              {dayNumber}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-[#DCE2DC] text-[11px] font-semibold text-[#26332B]/70">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#245B36]" />
          <span>{language === "hi" ? "चयनित दिन" : "Selected"}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-white border border-[#DCE2DC]" />
          <span>{language === "hi" ? "उपलब्ध" : "Available"}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-rose-100 border border-rose-300" />
          <span>{language === "hi" ? "बुक / अनुपलब्ध" : "Booked / Blocked"}</span>
        </span>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;
