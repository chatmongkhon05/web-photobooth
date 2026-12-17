"use client";

import React from "react";
import { Download, Images, Pencil, Trash2, X } from "lucide-react";
import type { SavedStripItem } from "@/lib/photobooth/storage";

interface HistoryDrawerProps {
  open: boolean;
  items: SavedStripItem[];
  onClose: () => void;
  onReEdit: (item: SavedStripItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryDrawer({
  open,
  items,
  onClose,
  onReEdit,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  if (!open) return null;

  const downloadItem = (item: SavedStripItem) => {
    const link = document.createElement("a");
    link.download = `atelierbooth-${item.id}.jpg`;
    link.href = item.dataUrl;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside className="w-full max-w-md bg-[#fcfdfd] h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Images className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                คลังภาพที่บันทึกไว้ (IndexedDB)
              </h2>
              <p className="text-[11px] text-slate-400">
                เก็บได้สูงสุด 24 รายการ พร้อมกลับมาแก้ไขต่อได้ ({items.length})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 px-6">
              <Images className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm font-semibold text-slate-600">
                ยังไม่มีรูปในคลัง
              </p>
              <p className="text-xs mt-1 leading-relaxed">
                เมื่อถ่ายและแต่งรูปเสร็จ กดปุ่ม &ldquo;เก็บเข้าคลังภาพ&rdquo;
                เพื่อเก็บรูปไว้ดาวน์โหลดหรือกลับมาแต่งเพิ่มภายหลังได้
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {items.map((item) => {
                const canEdit = Boolean(item.photos?.length && item.settings);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-2.5 shadow-sm flex flex-col gap-2"
                  >
                    <div className="rounded-xl overflow-hidden bg-slate-100 aspect-[3/4] flex items-center justify-center">
                      <img
                        src={item.dataUrl}
                        alt={item.layoutName}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-0.5">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-700 truncate">
                          {item.layoutName}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {item.createdAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onReEdit(item)}
                            className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition"
                            title="เปิดกลับมาแก้ไขต่อ"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => downloadItem(item)}
                          className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition"
                          title="ดาวน์โหลด"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          className="p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                          title="ลบ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-slate-200/80">
            <button
              type="button"
              onClick={onClearAll}
              className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
            >
              ล้างคลังภาพทั้งหมด
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
