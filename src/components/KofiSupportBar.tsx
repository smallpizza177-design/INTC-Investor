import React from 'react';

export const KOFI_URL = 'https://ko-fi.com/sjjs_tools';

export const KofiSupportBar: React.FC = () => {
  return (
    <div className="mt-8 border-t border-[#DBE3EC] pt-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-slate-500">
          Independent research log, kept free and uncluttered.
        </span>
        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center rounded-[4px] border border-[#DBE3EC] bg-[#F8FAFC] px-3 py-1.5 font-mono text-[11px] font-medium text-[#0B1F3A] transition-colors hover:border-[#0068B5]/60 hover:bg-[#F4F8FC] hover:text-[#0068B5]"
        >
          Found this insight useful? Buy me a coffee on Ko-fi &#9749;
        </a>
      </div>
    </div>
  );
};
