"use client";

import { useState, useEffect } from "react";

interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string; // 'YYYY-MM-DD' 형식
  onSelectDate: (date: string) => void;
}

export default function DatePickerModal({
  isOpen,
  onClose,
  selectedDate,
  onSelectDate,
}: DatePickerModalProps) {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(now.getDate()).padStart(2, "0")}`;

  // 모달이 열릴 때마다 현재 선택되어 있던 날짜로 임시 상태 초기화
  const [tempDate, setTempDate] = useState(selectedDate);
  const initialDate = selectedDate ? new Date(selectedDate) : now;
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0 ~ 11

  useEffect(() => {
    if (isOpen) {
      setTempDate(selectedDate);
      const d = selectedDate ? new Date(selectedDate) : now;
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
    }
  }, [isOpen, selectedDate]);

  if (!isOpen) return null;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((prev) => prev - 1);
      setViewMonth(11);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewYear === now.getFullYear() && viewMonth >= now.getMonth()) return;

    if (viewMonth === 11) {
      setViewYear((prev) => prev + 1);
      setViewMonth(0);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const isNextMonthDisabled =
    viewYear > now.getFullYear() ||
    (viewYear === now.getFullYear() && viewMonth >= now.getMonth());

  const handleDateClick = (day: number) => {
    const formatted = `${viewYear}-${String(viewMonth + 1).padStart(
      2,
      "0",
    )}-${String(day).padStart(2, "0")}`;

    if (formatted > todayStr) return; // 미래 날짜 방어
    setTempDate(formatted); // 클릭 시 임시 상태에만 저장
  };

  const handleConfirm = () => {
    if (tempDate) {
      onSelectDate(tempDate); // OK 누를 때 최종 반영
    }
    onClose();
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border  bg-zinc-950 p-10 shadow-2xl border-yellow-300/40"
      >
        {/* 상단 연/월 네비게이션 */}
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-300 transition hover:border-zinc-700 hover:text-white cursor-pointer"
          >
            &lt;
          </button>
          <span className="text-base font-extrabold text-white">
            {monthNames[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            disabled={isNextMonthDisabled}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-300 transition hover:border-zinc-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            &gt;
          </button>
        </div>

        {/* 요일 헤더 */}
        <div className="mb-2 grid grid-cols-7 text-center text-sm font-bold text-yellow-400">
          <span className="text-red-500">Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span className="text-blue-500">Sa</span>
        </div>

        {/* 날짜 그리드 */}
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(
              2,
              "0",
            )}-${String(day).padStart(2, "0")}`;

            const isFuture = dateStr > todayStr;
            const isSelected = dateStr === tempDate; // 임시 선택된 날짜 기준 스타일 적용
            const isToday = dateStr === todayStr;

            return (
              <button
                key={day}
                type="button"
                disabled={isFuture}
                onClick={() => handleDateClick(day)}
                className={`flex h-9 w-9 mx-auto items-center justify-center rounded-lg text-sm font-semibold transition ${
                  isFuture
                    ? "text-zinc-700 cursor-not-allowed"
                    : isSelected
                      ? "bg-yellow-300 font-extrabold text-black cursor-pointer"
                      : isToday
                        ? "border border-yellow-300/60 text-yellow-300 hover:bg-zinc-900 cursor-pointer"
                        : "text-zinc-300 hover:bg-zinc-900 hover:text-white cursor-pointer"
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {/* 하단 버튼 영역 (Cancel & OK) */}
        <div className="mt-5 flex items-center justify-end gap-2 border-t border-zinc-900 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-xs font-bold text-zinc-400 hover:text-red-500 border border-zinc-600 hover:border-red-500 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-lg bg-yellow-300 px-5 py-2 text-xs font-extrabold text-black transition hover:bg-yellow-400 cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
