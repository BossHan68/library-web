"use client";

import { useEffect, useState } from "react";
import { Book, Member } from "@/types";

export type BorrowFormData = {
  memberId: string;
  bookId: string;
  borrowDate: string;
  returnDate: string;
  notes: string;
};

type Props = {
  isOpen: boolean;
  books: Book[]; // ใช้แสดงเฉพาะหนังสือที่ available > 0 ในช่อง dropdown
  members: Member[];
  onClose: () => void;
  onSubmit: (data: BorrowFormData) => void;
};

// ฟังก์ชันคำนวณวันที่ยืมวันนี้ และวันครบกำหนดคืน (ค่าเริ่มต้น = ยืม 14 วัน)
function getDefaultDates() {
  const today = new Date();
  const returnDate = new Date();
  returnDate.setDate(today.getDate() + 14);
  // toISOString().split('T')[0] แปลง Date object ให้เป็น string รูปแบบ "YYYY-MM-DD" ที่ <input type="date"> ต้องการ
  return {
    borrowDate: today.toISOString().split("T")[0],
    returnDate: returnDate.toISOString().split("T")[0],
  };
}

export default function BorrowModal({ isOpen, books, members, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<BorrowFormData>({
    memberId: "",
    bookId: "",
    ...getDefaultDates(),
    notes: "",
  });

  // ทุกครั้งที่เปิด modal ใหม่ ให้รีเซ็ตฟอร์มพร้อมตั้งวันที่เริ่มต้นใหม่
  useEffect(() => {
    if (isOpen) {
      setForm({ memberId: "", bookId: "", ...getDefaultDates(), notes: "" });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // กรองเอาเฉพาะหนังสือที่ยัง "พร้อมให้ยืม" (available > 0) มาแสดงในตัวเลือก
  const availableBooks = books.filter((book) => book.available > 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="modal" style={{ display: "block" }}>
      <div className="modal-content">
        <span className="close" onClick={onClose}>
          &times;
        </span>
        <h3 style={{ marginBottom: 20 }}>ยืมหนังสือ</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>เลือกสมาชิก *</label>
            <select
              required
              value={form.memberId}
              onChange={(e) => setForm({ ...form, memberId: e.target.value })}
            >
              <option value="">-- เลือกสมาชิก --</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.firstName} {member.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>เลือกหนังสือ *</label>
            <select
              required
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              <option value="">-- เลือกหนังสือ --</option>
              {availableBooks.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.title} (เหลือ {book.available} เล่ม)
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>วันที่ยืม</label>
              <input
                type="date"
                required
                value={form.borrowDate}
                onChange={(e) => setForm({ ...form, borrowDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>กำหนดคืน</label>
              <input
                type="date"
                required
                value={form.returnDate}
                onChange={(e) => setForm({ ...form, returnDate: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>หมายเหตุ</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <button type="submit" className="btn">
            <i className="fas fa-hand-holding"></i> ยืมหนังสือ
          </button>
        </form>
      </div>
    </div>
  );
}
