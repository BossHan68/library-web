"use client";

import { Book, Borrowing, Member } from "@/types";

type Props = {
  books: Book[];
  members: Member[];
  borrowings: Borrowing[];
  onReturn: (id: number) => void; // ใช้กับปุ่ม "คืน" ในตารางเกินกำหนด
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("th-TH");
}

export default function ReportsPage({ books, members, borrowings, onReturn }: Props) {
  // วันที่วันนี้ในรูปแบบ "YYYY-MM-DD" ใช้เทียบกับข้อมูลในฐานข้อมูล
  const todayStr = new Date().toISOString().split("T")[0];

  // จำนวนการยืมที่เกิดขึ้น "วันนี้"
  const todayBorrowings = borrowings.filter((b) => b.borrowDate === todayStr).length;
  // จำนวนการคืนที่เกิดขึ้น "วันนี้"
  const todayReturns = borrowings.filter((b) => b.actualReturnDate === todayStr).length;

  // หารายการที่ยังไม่คืนและเลยกำหนดคืนไปแล้ว
  const overdueBorrowings = borrowings.filter(
    (b) => b.status === "ยืม" && new Date() > new Date(b.returnDate)
  );

  // นับจำนวนหนังสือที่เคยถูกยืมอย่างน้อย 1 ครั้ง (ใช้แทนค่า "หนังสือยอดนิยม" อย่างง่าย)
  const borrowedBookIds = new Set(borrowings.map((b) => b.bookId));

  function handleReturnClick(id: number) {
    if (confirm("คุณแน่ใจหรือไม่ที่จะทำการคืนหนังสือ?")) {
      onReturn(id);
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 30, color: "#333" }}>
        <i className="fas fa-chart-bar"></i> รายงาน
      </h2>

      <div className="stats-grid">
        <div className="stat-card">
          <i className="fas fa-calendar-day"></i>
          <h3>{todayBorrowings}</h3>
          <p>การยืมวันนี้</p>
        </div>
        <div className="stat-card">
          <i className="fas fa-undo"></i>
          <h3>{todayReturns}</h3>
          <p>การคืนวันนี้</p>
        </div>
        <div className="stat-card">
          <i className="fas fa-exclamation-triangle"></i>
          <h3>{overdueBorrowings.length}</h3>
          <p>หนังสือเกินกำหนด</p>
        </div>
        <div className="stat-card">
          <i className="fas fa-star"></i>
          <h3>{borrowedBookIds.size}</h3>
          <p>หนังสือยอดนิยม</p>
        </div>
      </div>

      <h3 style={{ marginBottom: 20 }}>หนังสือเกินกำหนดคืน</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ชื่อหนังสือ</th>
              <th>ผู้ยืม</th>
              <th>วันที่ยืม</th>
              <th>กำหนดคืน</th>
              <th>เกินกำหนด (วัน)</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {overdueBorrowings.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "#999" }}>
                  ไม่มีหนังสือเกินกำหนด
                </td>
              </tr>
            ) : (
              overdueBorrowings.map((borrowing) => {
                // คำนวณจำนวนวันที่เกินกำหนด = (วันนี้ - วันกำหนดคืน) หน่วยเป็นวัน
                const diffMs = new Date().getTime() - new Date(borrowing.returnDate).getTime();
                const overdueDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                return (
                  <tr key={borrowing.id}>
                    <td>{borrowing.bookTitle || "ไม่พบข้อมูล"}</td>
                    <td>{borrowing.memberName || "ไม่พบข้อมูล"}</td>
                    <td>{formatDate(borrowing.borrowDate)}</td>
                    <td>{formatDate(borrowing.returnDate)}</td>
                    <td style={{ color: "#dc3545", fontWeight: "bold" }}>{overdueDays}</td>
                    <td className="action-buttons">
                      <button
                        className="btn btn-success btn-small"
                        onClick={() => handleReturnClick(borrowing.id)}
                      >
                        <i className="fas fa-undo"></i> คืน
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
