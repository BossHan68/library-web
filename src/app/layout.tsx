// ไฟล์นี้คือ "โครงหลัก" ของทุกหน้าในเว็บ (Next.js เรียกว่า Root Layout)
// โค้ดใน <head> และโครงสร้างที่ห่อ {children} จะถูกใช้ซ้ำในทุกหน้าโดยอัตโนมัติ

import type { Metadata } from "next";
import "./globals.css"; // import ไฟล์ CSS ที่รวมสไตล์ทั้งหมดของเว็บ

// Metadata ใช้กำหนดค่าที่แสดงบนแท็บเบราว์เซอร์ (title) และ SEO เบื้องต้น
export const metadata: Metadata = {
  title: "ระบบจัดการห้องสมุดออนไลน์",
  description: "จัดการหนังสือ สมาชิก และการยืม-คืนอย่างมีประสิทธิภาพ",
};

// RootLayout รับ children (เนื้อหาของแต่ละหน้า) มาแสดงผลข้างใน <body>
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        {/* โหลดไอคอน Font Awesome จาก CDN เหมือนไฟล์ HTML เดิม เพื่อใช้ไอคอนต่างๆ เช่น หนังสือ, ผู้ใช้ */}
        <link
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
