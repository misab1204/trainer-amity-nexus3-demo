import React, { useState } from 'react';
import { Info } from 'lucide-react';

export function InfoTip({ title, body, techNote, align = 'right', side = 'bottom' }) {
  const [open, setOpen] = useState(false);

  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : 'right-0';

  const sideClass = side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';

  return (
    <span
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`Info: ${title}`}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-indigo-300/40 bg-indigo-500/20 text-indigo-200 hover:border-sky-300 hover:bg-sky-400/25 hover:text-white focus:outline-none focus:ring-1 focus:ring-sky-400 transition"
      >
        <Info className="h-2.5 w-2.5" />
      </button>

      {open && (
        <span
          role="tooltip"
          className={`absolute z-50 w-64 rounded-xl border border-indigo-300/40 bg-[#0E1634] p-3 text-left shadow-[0_12px_32px_rgba(2,6,23,0.85)] backdrop-blur-md pointer-events-none ${sideClass} ${alignClass}`}
        >
          <span className="block text-[11.5px] font-bold text-white leading-snug">
            {title}
          </span>
          <span className="mt-1 block text-[11px] font-normal leading-relaxed text-slate-200">
            {body}
          </span>
          {techNote && (
            <span className="mt-2 block border-t border-indigo-400/20 pt-1.5 font-mono text-[10px] text-indigo-300">
              Research term: {techNote}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
