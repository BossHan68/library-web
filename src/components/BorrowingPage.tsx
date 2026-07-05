"use client";

import { useState } from "react";
import { Borrowing } from "@/types";

type Props = {
  borrowings: Borrowing[];
  onBorrowClick: () => void; // เปิด modal ยืมหนังสือ
  onReturn: (id: number) => void; // กดปุ่ม "คืน"
  onDelete: (id: number) => void; // กดปุ่ม "ลบ"
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("th-TH");
}

export default function BorrowingPage({ borrowings, onBorrowClick, onReturn, onDelete }: Props) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBorrowings = borrowings.filter((b) => {
    const term = searchTerm.toLowerCase();
    return (
      (b.bookTitle || "").toLowerCase().includes(term) ||
      (b.memberName || "").toLowerCase().includes(term)
    );
  });

  function handleReturnClick(id: number) {
    if (confirm("คุณแน่ใจหรือไม่ที่จะทำการคืนหนังสือ?")) {
      onReturn(id);
    }
  }

  function handleDeleteClick(id: number) {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบข้อมูลการยืมนี้?")) {
      onDelete(id);
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 30, color: "#333" }}>
        <i className="fas fa-exchange-alt"></i> ยืม-คืนหนังสือ
      </h2>

      <button className="btn" onClick={onBorrowClick}>
        <i className="fas fa-hand-holding"></i> ยืมหนังสือ
      </button>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="ค้นหาการยืม..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>รหัสการยืม</th>
              <th>ชื่อหนังสือ</th>
              <th>ผู้ยืม</th>
              <th>วันที่ยืม</th>
              <th>กำหนดคืน</th>
              <th>สถานะ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredBorrowings.map((borrowing) => {
              // เกินกำหนดคืนหรือไม่ (เช็คเฉพาะรายการที่ยังไม่คืน)
              const isOverdue = borrowing.status === "ยืม" && new Date() > new Date(borrowing.returnDate);
              // เลือกสีตามสถานะ: เขียว = คืนแล้ว, แดง = เกินกำหนด, ฟ้า = ยืมปกติ
              const statusColor =
                borrowing.status === "คืนแล้ว" ? "#28a745" : isOverdue ? "#dc3545" : "#007bff";
              const statusLabel =
                borrowing.status === "คืนแล้ว" ? "คืนแล้ว" : isOverdue ? "เกินกำหนด" : "ยืม";

              return (
                <tr key={borrowing.id}>
                  <td>BR{String(borrowing.id).padStart(3, "0")}</td>
                  <td>{borrowing.bookTitle || "ไม่พบข้อมูล"}</td>
                  <td>{borrowing.memberName || "ไม่พบข้อมูล"}</td>
                  <td>{formatDate(borrowing.borrowDate)}</td>
                  <td>{formatDate(borrowing.returnDate)}</td>
                  <td>
                    <span style={{ color: statusColor }}>{statusLabel}</span>
                  </td>
                  <td className="action-buttons">
                    {/* ปุ่ม "คืน" แสดงเฉพาะรายการที่ยังไม่ได้คืน */}
                    {borrowing.status === "ยืม" && (
                      <button
                        className="btn btn-success btn-small"
                        onClick={() => handleReturnClick(borrowing.id)}
                      >
                        <i className="fas fa-undo"></i> คืน
                      </button>
                    )}
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleDeleteClick(borrowing.id)}
                    >
                      <i className="fas fa-trash"></i> ลบ
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
