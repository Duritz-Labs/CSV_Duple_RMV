import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, FileSpreadsheet, Trash2, RefreshCw, Check, Layers } from 'lucide-react';
import Papa from 'papaparse';
import { CSVRow, DuplicateGroup } from './types';
import { FileUpload } from './components/FileUpload';
import { DuplicateList } from './components/DuplicateList';
import { cn } from './lib/utils';

export default function App() {
  const [data, setData] = useState<CSVRow[]>([]);
  const [view, setView] = useState<'upload' | 'duplicates' | 'all'>('upload');

  const duplicateGroups = useMemo(() => {
    const groups: Record<string, DuplicateGroup> = {};
    
    data.forEach((row, index) => {
      // Key based on: Index, Region Code, Comment, X, Y
      const key = `${row.Index}-${row['Region Code']}-${row.Comment}-${row.X}-${row.Y}`;
      
      if (!groups[key]) {
        groups[key] = { key, rows: [] };
      }
      groups[key].rows.push({ originalIndex: index, data: row });
    });

    // Only return groups with more than 1 entry
    return Object.values(groups).filter(g => g.rows.length > 1);
  }, [data]);

  const handleDataLoaded = (loadedData: CSVRow[]) => {
    setData(loadedData);
    setView('duplicates');
  };

  const removeRow = useCallback((originalIndex: number) => {
    setData(prev => prev.filter((_, idx) => idx !== originalIndex));
  }, []);

  const keepOnlyOne = useCallback((groupKey: string) => {
    const group = duplicateGroups.find(g => g.key === groupKey);
    if (!group) return;

    const indicesToRemove = group.rows.slice(1).map(r => r.originalIndex);
    setData(prev => prev.filter((_, idx) => !indicesToRemove.includes(idx)));
  }, [duplicateGroups]);

  const removeAllDuplicates = useCallback(() => {
    const allIndicesToRemove = duplicateGroups.flatMap(g => g.rows.slice(1).map(r => r.originalIndex));
    setData(prev => prev.filter((_, idx) => !allIndicesToRemove.includes(idx)));
  }, [duplicateGroups]);

  const downloadCSV = () => {
    const csv = Papa.unparse(data);
    // Add UTF-8 BOM for Excel compatibility with Korean characters
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'cleaned_data.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setData([]);
    setView('upload');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold tracking-tight text-lg">CSV Deduplicator</h1>
          </div>
          
          {data.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                onClick={reset}
                className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-colors"
                title="Reset"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={downloadCSV}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-xl font-medium text-sm hover:bg-zinc-800 transition-all shadow-sm active:scale-95"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {view === 'upload' ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto text-center"
            >
              <h2 className="text-4xl font-bold tracking-tight mb-4">Clean your data in seconds.</h2>
              <p className="text-zinc-500 mb-12 text-lg">
                Upload your CSV file to automatically detect and remove duplicate entries based on Index, Region, Comment, and Coordinates.
              </p>
              <FileUpload onDataLoaded={handleDataLoaded} />
              
              <div className="mt-12 grid grid-cols-3 gap-8 text-left">
                <div>
                  <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center mb-4">
                    <Check className="w-5 h-5 text-emerald-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Smart Detection</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">Groups duplicates by matching multiple key columns automatically.</p>
                </div>
                <div>
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                    <Trash2 className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Manual Control</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">Review each group and decide which specific entries to keep or remove.</p>
                </div>
                <div>
                  <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
                    <Download className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Instant Export</h3>
                  <p className="text-sm text-zinc-500 leading-relaxed">Download your cleaned dataset as a standard CSV file ready for use.</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-full text-xs font-bold uppercase tracking-wider">
                      {data.length} Total Rows
                    </span>
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                      duplicateGroups.length > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                    )}>
                      {duplicateGroups.length} Duplicate Groups
                    </span>
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight">Review Duplicates</h2>
                </div>

                {duplicateGroups.length > 0 && (
                  <button
                    onClick={removeAllDuplicates}
                    className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 rounded-2xl font-semibold text-sm hover:bg-red-100 transition-all border border-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove All Duplicates
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <DuplicateList 
                    groups={duplicateGroups} 
                    onRemove={removeRow} 
                    onKeepOnlyOne={keepOnlyOne}
                  />
                </div>
                
                <div className="space-y-6">
                  <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4" />
                      Data Summary
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-zinc-500">Original Rows</span>
                        <span className="font-mono font-medium">{data.length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-zinc-500">Duplicate Groups</span>
                        <span className="font-mono font-medium">{duplicateGroups.length}</span>
                      </div>
                      <div className="pt-4 border-t border-zinc-100 flex justify-between items-center">
                        <span className="text-sm font-semibold">Cleanliness</span>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                          {duplicateGroups.length === 0 ? '100%' : `${Math.round((1 - duplicateGroups.length / data.length) * 100)}%`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900 rounded-2xl p-6 text-white shadow-xl">
                    <h3 className="font-bold mb-2">Ready to go?</h3>
                    <p className="text-zinc-400 text-sm mb-6">Once you've cleaned your data, you can export it back to CSV format.</p>
                    <button
                      onClick={downloadCSV}
                      className="w-full py-3 bg-white text-zinc-900 rounded-xl font-bold text-sm hover:bg-zinc-100 transition-all flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download Cleaned CSV
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-zinc-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-400 text-sm">
          <p>© 2026 CSV Deduplicator. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-zinc-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
