// Component นี้แสดงหน้าแดชบอร์ด: การ์ดสรุปตัวเลข + ตารางรายการยืมล่าสุด
// ข้อมูลทั้งหมด (books, members, borrowings) ถูกโหลดไว้แล้วที่ page.tsx แล้วส่งลงมาเป็น props
// component นี้แค่ "คำนวณและแสดงผล" ไม่ได้ยิง API เอง

import { Book, Member, Borrowing } from "@/types";

type Props = {
  books: Book[];
  members: Member[];
  borrowings: Borrowing[];
};

// ฟังก์ชันช่วยแปลงวันที่ "YYYY-MM-DD" ให้เป็นรูปแบบวันที่แบบไทย เช่น 15/6/2567
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("th-TH");
}

export default function Dashboard({ books, members, borrowings }: Props) {
  // นับจำนวนหนังสือทั้งหมด (จำนวนแถวในตาราง books)
  const totalBooks = books.length;
  // นับจำนวนสมาชิกทั้งหมด
  const totalMembers = members.length;
  // นับจำนวนรายการที่ "ยังไม่คืน" (status === 'ยืม')
  const borrowedCount = borrowings.filter((b) => b.status === "ยืม").length;
  // รวมจำนวนหนังสือที่ "พร้อมให้ยืม" จากทุกเล่ม (reduce = ทบยอดทีละเล่ม)
  const availableCount = books.reduce((sum, book) => sum + book.available, 0);

  // สร้างรายการ "ยืมล่าสุด 5 รายการ" ที่ยังไม่คืน โดยเรียงจากวันที่ยืมล่าสุดไปเก่าสุด
  const recentBorrowings = borrowings
    .filter((b) => b.status === "ยืม")
    .sort((a, b) => new Date(b.borrowDate).getTime() - new Date(a.borrowDate).getTime())
    .slice(0, 5);

  return (
    <div>
      <h2 style={{ marginBottom: 30, color: "#333" }}>
        <i className="fas fa-tachometer-alt"></i> แดชบอร์ด
      </h2>

      {/* การ์ดสถิติ 4 ใบ เรียงแบบ grid (ดูสไตล์ .stats-grid ใน globals.css) */}
      <div className="stats-grid">
        <div className="stat-card">
          <i className="fas fa-book"></i>
          <h3>{totalBooks}</h3>
          <p>จำนวนหนังสือทั้งหมด</p>
        </div>
        <div className="stat-card">
          <i className="fas fa-users"></i>
          <h3>{totalMembers}</h3>
          <p>จำนวนสมาชิก</p>
        </div>
        <div className="stat-card">
          <i className="fas fa-hand-holding"></i>
          <h3>{borrowedCount}</h3>
          <p>หนังสือที่ถูกยืม</p>
        </div>
        <div className="stat-card">
          <i className="fas fa-check-circle"></i>
          <h3>{availableCount}</h3>
          <p>หนังสือที่พร้อมให้ยืม</p>
        </div>
      </div>

      <h3 style={{ marginBottom: 20 }}>หนังสือที่ยืมล่าสุด</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ชื่อหนังสือ</th>
              <th>ผู้ยืม</th>
              <th>วันที่ยืม</th>
              <th>กำหนดคืน</th>
              <th>สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {/* ถ้าไม่มีรายการยืมเลย ให้แสดงข้อความแทน 1 แถว */}
            {recentBorrowings.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "#999" }}>
                  ไม่มีข้อมูลการยืม
                </td>
              </tr>
            ) : (
              recentBorrowings.map((borrowing) => {
                // ตรวจสอบว่าเลยกำหนดคืนหรือยัง (วันนี้ > วันกำหนดคืน)
                const isOverdue = new Date() > new Date(borrowing.returnDate);
                return (
                  <tr key={borrowing.id}>
                    <td>{borrowing.bookTitle || "ไม่พบข้อมูล"}</td>
                    <td>{borrowing.memberName || "ไม่พบข้อมูล"}</td>
                    <td>{formatDate(borrowing.borrowDate)}</td>
                    <td>{formatDate(borrowing.returnDate)}</td>
                    <td>
                      <span style={{ color: isOverdue ? "#dc3545" : "#28a745" }}>
                        {isOverdue ? "เกินกำหนด" : "ปกติ"}
                      </span>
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
