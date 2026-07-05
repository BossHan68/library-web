-- ============================================================
-- ไฟล์นี้ใช้สร้างฐานข้อมูลและตารางทั้งหมดของระบบห้องสมุด
-- วิธีใช้ (ดูละเอียดใน README.md):
--   1. เปิด XAMPP Control Panel -> กด Start ที่ Apache และ MySQL
--   2. เปิดเบราว์เซอร์ไปที่ http://localhost/phpmyadmin
--   3. คลิกแท็บ "Import" ด้านบน
--   4. เลือกไฟล์นี้ (schema.sql) แล้วกด "Go"
-- ============================================================

-- สร้างฐานข้อมูลชื่อ library_db ถ้ายังไม่มี (IF NOT EXISTS ป้องกัน error ถ้ารันซ้ำ)
CREATE DATABASE IF NOT EXISTS library_db
  CHARACTER SET utf8mb4   -- utf8mb4 รองรับภาษาไทยและอิโมจิได้ครบถ้วน
  COLLATE utf8mb4_general_ci;

-- สั่งให้คำสั่งถัดจากนี้ทำงานภายใต้ฐานข้อมูล library_db
USE library_db;

-- ------------------------------------------------------------
-- ตาราง books เก็บข้อมูลหนังสือทั้งหมด
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,      -- รหัสหนังสือ เพิ่มเลขอัตโนมัติทีละ 1
  title VARCHAR(255) NOT NULL,            -- ชื่อหนังสือ (ห้ามว่าง)
  author VARCHAR(255) NOT NULL,           -- ชื่อผู้แต่ง (ห้ามว่าง)
  category VARCHAR(100) NOT NULL DEFAULT 'อื่นๆ', -- หมวดหมู่ ถ้าไม่ระบุใช้ค่า "อื่นๆ"
  isbn VARCHAR(50) DEFAULT NULL,          -- เลข ISBN ของหนังสือ (ไม่บังคับ)
  quantity INT NOT NULL DEFAULT 1,        -- จำนวนหนังสือทั้งหมดที่มีในห้องสมุด
  available INT NOT NULL DEFAULT 1,       -- จำนวนที่ยังพร้อมให้ยืมตอนนี้
  description TEXT,                       -- คำอธิบายหนังสือ (ไม่บังคับ)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP -- เวลาที่เพิ่มข้อมูลนี้เข้าระบบ
);

-- ------------------------------------------------------------
-- ตาราง members เก็บข้อมูลสมาชิกห้องสมุด
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS members (
  id INT AUTO_INCREMENT PRIMARY KEY,      -- รหัสสมาชิก เพิ่มเลขอัตโนมัติ
  first_name VARCHAR(100) NOT NULL,       -- ชื่อจริง
  last_name VARCHAR(100) NOT NULL,        -- นามสกุล
  email VARCHAR(255) NOT NULL UNIQUE,     -- อีเมล ต้องไม่ซ้ำกัน (UNIQUE)
  phone VARCHAR(30) DEFAULT NULL,         -- เบอร์โทร (ไม่บังคับ)
  address TEXT,                           -- ที่อยู่ (ไม่บังคับ)
  join_date DATE NOT NULL DEFAULT (CURRENT_DATE) -- วันที่สมัครสมาชิก
);

-- ------------------------------------------------------------
-- ตาราง borrowings เก็บประวัติการยืม-คืนหนังสือ
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS borrowings (
  id INT AUTO_INCREMENT PRIMARY KEY,       -- รหัสรายการยืม
  book_id INT NOT NULL,                    -- อ้างอิงไปที่ตาราง books
  member_id INT NOT NULL,                  -- อ้างอิงไปที่ตาราง members
  borrow_date DATE NOT NULL,               -- วันที่ยืม
  return_date DATE NOT NULL,               -- วันที่กำหนดคืน
  actual_return_date DATE DEFAULT NULL,    -- วันที่คืนจริง (ยังไม่คืน = NULL)
  status VARCHAR(20) NOT NULL DEFAULT 'ยืม', -- สถานะ: 'ยืม' หรือ 'คืนแล้ว'
  notes TEXT,                              -- หมายเหตุเพิ่มเติม (ไม่บังคับ)

  -- FOREIGN KEY ผูกความสัมพันธ์กับตาราง books และ members
  -- ON DELETE RESTRICT = ห้ามลบหนังสือ/สมาชิกถ้ายังมีประวัติการยืมอ้างอิงอยู่
  CONSTRAINT fk_borrowings_book
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE RESTRICT,
  CONSTRAINT fk_borrowings_member
    FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE RESTRICT
);

-- ------------------------------------------------------------
-- ข้อมูลตัวอย่าง (เหมือนของเดิมในไฟล์ HTML) ใส่ไว้ให้ทดสอบระบบได้ทันที
-- ------------------------------------------------------------
INSERT INTO books (title, author, category, isbn, quantity, available, description) VALUES
('หนึ่งร้อยปีแห่งความเหงา', 'กาเบรียล การ์เซีย มาร์เกซ', 'นิยาย', '978-974-14-1234-5', 3, 2, 'นิยายคลาสสิกที่ได้รับรางวัลโนเบล'),
('ฟิสิกส์ควอนตัม', 'สมชาย วิทยาศาสตร์', 'วิทยาศาสตร์', '978-974-14-5678-9', 2, 2, 'หนังสือเรียนฟิสิกส์ระดับสูง');

INSERT INTO members (first_name, last_name, email, phone, address, join_date) VALUES
('สมใส', 'ใจดี', 'somsai@email.com', '081-234-5678', '123 ถนนมิตรภาพ กรุงเทพฯ', '2024-01-15'),
('มานี', 'รักการอ่าน', 'manee@email.com', '082-345-6789', '456 ถนนวิทยา เชียงใหม่', '2024-02-20');

-- รายการยืมตัวอย่าง: สมาชิกคนที่ 1 (สมใส) ยืมหนังสือเล่มที่ 1 อยู่
INSERT INTO borrowings (book_id, member_id, borrow_date, return_date, actual_return_date, status, notes) VALUES
(1, 1, '2024-06-01', '2024-06-15', NULL, 'ยืม', '');
