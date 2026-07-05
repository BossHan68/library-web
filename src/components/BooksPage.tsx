"use client";

import { useState } from "react";
import { Book } from "@/types";

type Props = {
  books: Book[];
  onAddClick: () => void; // เรียกเมื่อกดปุ่ม "เพิ่มหนังสือใหม่" (ให้ parent เปิด modal โหมดเพิ่ม)
  onEditClick: (book: Book) => void; // เรียกเมื่อกดปุ่ม "แก้ไข" (ส่งข้อมูลเล่มนั้นกลับไปให้ parent เปิด modal โหมดแก้ไข)
  onDelete: (id: number) => void; // เรียกเมื่อกดปุ่ม "ลบ"
};

export default function BooksPage({ books, onAddClick, onEditClick, onDelete }: Props) {
  // เก็บคำค้นหาที่ผู้ใช้พิมพ์ไว้ใน state ของ component นี้เอง (ไม่ต้องยิง API ใหม่ทุกครั้งที่พิมพ์)
  const [searchTerm, setSearchTerm] = useState("");

  // กรองหนังสือจากคำค้นหา โดยเทียบกับ title, author, category (ไม่สนตัวพิมพ์เล็ก-ใหญ่ ด้วย toLowerCase)
  const filteredBooks = books.filter((book) => {
    const term = searchTerm.toLowerCase();
    return (
      book.title.toLowerCase().includes(term) ||
      book.author.toLowerCase().includes(term) ||
      book.category.toLowerCase().includes(term)
    );
  });

  function handleDeleteClick(id: number) {
    // confirm() คือกล่องข้อความยืนยันของเบราว์เซอร์ ถ้าผู้ใช้กด "ยกเลิก" จะไม่ทำอะไรต่อ
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบหนังสือนี้?")) {
      onDelete(id);
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 30, color: "#333" }}>
        <i className="fas fa-book"></i> จัดการหนังสือ
      </h2>

      <button className="btn" onClick={onAddClick}>
        <i className="fas fa-plus"></i> เพิ่มหนังสือใหม่
      </button>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="ค้นหาหนังสือ..."
          value={searchTerm}
          // ทุกครั้งที่พิมพ์ ให้ update searchTerm ทันที (การกรองจะเกิดขึ้นอัตโนมัติตอน render ใหม่)
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>รหัส</th>
              <th>ชื่อหนังสือ</th>
              <th>ผู้แต่ง</th>
              <th>หมวดหมู่</th>
              <th>สถานะ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredBooks.map((book) => (
              <tr key={book.id}>
                {/* padStart(3, '0') เติมเลข 0 ข้างหน้าให้ครบ 3 หลัก เช่น id=5 -> "005" */}
                <td>B{String(book.id).padStart(3, "0")}</td>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.category}</td>
                <td>
                  <span style={{ color: book.available > 0 ? "#28a745" : "#dc3545" }}>
                    {book.available > 0 ? "พร้อมให้ยืม" : "ไม่พร้อม"}
                  </span>
                </td>
                <td className="action-buttons">
                  <button className="btn btn-small" onClick={() => onEditClick(book)}>
                    <i className="fas fa-edit"></i> แก้ไข
                  </button>
                  <button className="btn btn-danger btn-small" onClick={() => handleDeleteClick(book.id)}>
                    <i className="fas fa-trash"></i> ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
