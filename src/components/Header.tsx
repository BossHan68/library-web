// Component นี้แสดงส่วนหัวของเว็บ (ชื่อระบบ + คำอธิบายสั้นๆ)
// เป็น component ง่ายๆ ไม่มี state ไม่มีการโต้ตอบใดๆ จึงไม่ต้องใส่ "use client"

export default function Header() {
  return (
    <div className="header">
      {/* <i className="fas fa-book-open"> คือไอคอนจาก Font Awesome ที่โหลดไว้ใน layout.tsx */}
      <h1>
        <i className="fas fa-book-open"></i> ระบบจัดการห้องสมุดออนไลน์
      </h1>
      <p>จัดการหนังสือ สมาชิก และการยืม-คืนอย่างมีประสิทธิภาพ</p>
    </div>
  );
}
