import React from 'react';
import { Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import { DuplicateGroup } from '../types';

interface DuplicateListProps {
  groups: DuplicateGroup[];
  onRemove: (originalIndex: number) => void;
  onKeepOnlyOne: (groupKey: string) => void;
}

export const DuplicateList: React.FC<DuplicateListProps> = ({ groups, onRemove, onKeepOnlyOne }) => {
  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
        <CheckCircle2 className="w-12 h-12 mb-4 text-emerald-500 opacity-20" />
        <p className="text-lg font-medium">No duplicates found!</p>
        <p className="text-sm">Your data is clean and unique.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-4 rounded-xl border border-amber-100">
        <AlertCircle className="w-5 h-5" />
        <p className="text-sm font-medium">
          Found {groups.length} groups of duplicates. You can choose to keep one or remove specific entries.
        </p>
      </div>

      {groups.map((group) => (
        <div key={group.key} className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 bg-zinc-50 border-bottom border-zinc-200 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-semibold text-zinc-900">Duplicate Group</h3>
              <p className="text-xs text-zinc-500 font-mono mt-1">
                {group.rows[0].data.Comment} | {group.rows[0].data.X}, {group.rows[0].data.Y}
              </p>
            </div>
            <button
              onClick={() => onKeepOnlyOne(group.key)}
              className="text-xs font-medium px-3 py-1.5 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Keep Only One
            </button>
          </div>
          <div className="divide-y divide-zinc-100">
            {group.rows.map((row) => (
              <div key={row.originalIndex} className="px-6 py-4 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                <div className="grid grid-cols-5 gap-4 flex-1">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Index</span>
                    <span className="text-sm font-mono">{row.data.Index}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Region</span>
                    <span className="text-sm">{row.data['Region Code']}</span>
                  </div>
                  <div className="flex flex-col col-span-2">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Comment</span>
                    <span className="text-sm truncate">{row.data.Comment}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Coords</span>
                    <span className="text-sm font-mono">{row.data.X}, {row.data.Y}</span>
                  </div>
                </div>
                <button
                  onClick={() => onRemove(row.originalIndex)}
                  className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all ml-4"
                  title="Remove this entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
