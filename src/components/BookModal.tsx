"use client";
// "use client" บอก Next.js ว่า component นี้ต้องรันฝั่งเบราว์เซอร์ (client)
// เพราะมีการใช้ useState และ event handler (onChange, onSubmit) ซึ่งทำงานฝั่ง server ไม่ได้

import { useEffect, useState } from "react";
import { Book } from "@/types";

// รูปแบบข้อมูลในฟอร์ม (ยังไม่มี id เพราะ id ฐานข้อมูลเป็นคนสร้างให้ตอนเพิ่มใหม่)
export type BookFormData = {
  title: string;
  author: string;
  category: string;
  isbn: string;
  quantity: number;
  description: string;
};

type Props = {
  isOpen: boolean; // เปิด/ปิด modal นี้อยู่หรือไม่
  editingBook: Book | null; // ถ้าไม่ใช่ null แปลว่ากำลังแก้ไขหนังสือเล่มนี้อยู่ (ไม่ใช่เพิ่มใหม่)
  onClose: () => void; // ฟังก์ชันปิด modal (เรียกจาก parent)
  onSubmit: (data: BookFormData) => void; // ฟังก์ชันที่ parent จะเรียกตอนกดบันทึก
};

// ค่าเริ่มต้นของฟอร์มตอนยังไม่ได้กรอกอะไร (ใช้ตอนเปิด modal สำหรับ "เพิ่มใหม่")
const emptyForm: BookFormData = {
  title: "",
  author: "",
  category: "นิยาย",
  isbn: "",
  quantity: 1,
  description: "",
};

export default function BookModal({ isOpen, editingBook, onClose, onSubmit }: Props) {
  // useState เก็บค่าที่ผู้ใช้พิมพ์ในฟอร์มไว้ในตัวแปร form
  const [form, setForm] = useState<BookFormData>(emptyForm);

  // useEffect นี้จะทำงานทุกครั้งที่ editingBook หรือ isOpen เปลี่ยนค่า
  // หน้าที่ของมันคือ "เติมข้อมูลเดิมลงฟอร์ม" เมื่อเปิด modal เพื่อแก้ไขหนังสือที่มีอยู่แล้ว
  useEffect(() => {
    if (editingBook) {
      // โหมดแก้ไข: เอาข้อมูลหนังสือเดิมมาใส่ในฟอร์ม
      setForm({
        title: editingBook.title,
        author: editingBook.author,
        category: editingBook.category,
        isbn: editingBook.isbn || "",
        quantity: editingBook.quantity,
        description: editingBook.description || "",
      });
    } else {
      // โหมดเพิ่มใหม่: เคลียร์ฟอร์มให้ว่าง
      setForm(emptyForm);
    }
  }, [editingBook, isOpen]);

  // ถ้า isOpen เป็น false ไม่ต้อง render อะไรเลย (return null = ไม่แสดงอะไรบนหน้าจอ)
  if (!isOpen) return null;

  // ฟังก์ชันนี้ทำงานเมื่อผู้ใช้กดปุ่ม "บันทึก"
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // ป้องกันไม่ให้หน้าเว็บ reload (พฤติกรรมปกติของฟอร์ม HTML)
    onSubmit(form); // ส่งข้อมูลฟอร์มกลับไปให้ parent (page.tsx) เป็นคนยิง API ต่อ
  }

  return (
    // เพราะเราคุม open/close ด้วย React (isOpen) แล้ว เลยไม่ต้อง toggle class 'active' แบบ CSS เดิม
    // แต่ใส่ display: block ตรงนี้เพื่อให้ modal มองเห็นได้ (ปกติ .modal จะซ่อนไว้ด้วย display: none ใน CSS)
    <div className="modal" style={{ display: "block" }}>
      <div className="modal-content">
        <span className="close" onClick={onClose}>
          &times;
        </span>
        <h3 style={{ marginBottom: 20 }}>{editingBook ? "แก้ไขข้อมูลหนังสือ" : "เพิ่มหนังสือใหม่"}</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>ชื่อหนังสือ *</label>
            <input
              type="text"
              required
              value={form.title}
              // ทุกครั้งที่พิมพ์ ให้ update state form เฉพาะ field "title" (ใช้ ...form กระจายค่าที่เหลือไว้เหมือนเดิม)
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>ผู้แต่ง *</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>ประเภท</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="นิยาย">นิยาย</option>
                <option value="วิทยาศาสตร์">วิทยาศาสตร์</option>
                <option value="ประวัติศาสตร์">ประวัติศาสตร์</option>
                <option value="เทคโนโลยี">เทคโนโลยี</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>ISBN</label>
              <input
                type="text"
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>จำนวน</label>
              <input
                type="number"
                min={1}
                value={form.quantity}
                // Number(...) แปลง string ที่ได้จาก input เป็นตัวเลข ก่อนเก็บลง state
                onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>คำอธิบาย</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <button type="submit" className="btn">
            <i className="fas fa-save"></i> บันทึก
          </button>
        </form>
      </div>
    </div>
  );
}
