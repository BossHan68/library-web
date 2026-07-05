// ไฟล์นี้คือ "จุดเชื่อมต่อฐานข้อมูล" ที่เดียวของทั้งโปรเจกต์
// ทุกไฟล์ API route จะ import ตัวแปร pool จากไฟล์นี้ไปใช้ query ข้อมูล
// ทำแบบนี้เพื่อไม่ให้ต้องเปิด-ปิดการเชื่อมต่อใหม่ทุกครั้งที่มี request เข้ามา (ประหยัดทรัพยากร)

import mysql from "mysql2/promise";
// "mysql2/promise" คือเวอร์ชันของไลบรารี mysql2 ที่ใช้ async/await ได้ (เขียนโค้ดอ่านง่ายกว่าแบบ callback)

// createPool สร้าง "สระ" ของการเชื่อมต่อฐานข้อมูลไว้ล่วงหน้าหลายอัน
// เวลามี request เข้ามาพร้อมกันหลายตัว ระบบจะหยิบ connection จาก pool ไปใช้ได้ทันที ไม่ต้องรอสร้างใหม่
export const pool = mysql.createPool({
  // อ่านค่าการตั้งค่าจากไฟล์ .env.local (ถ้าไม่มีค่าจะ fallback เป็นค่าเริ่มต้นของ XAMPP)
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "library_db",

  // waitForConnections: true = ถ้า connection ในสระเต็มหมด ให้ "รอคิว" แทนที่จะโยน error ทันที
  waitForConnections: true,
  // connectionLimit: จำนวน connection สูงสุดที่เปิดพร้อมกันได้ (10 พอเหมาะสำหรับโปรเจกต์ฝึกเรียน)
  connectionLimit: 10,
  // queueLimit: 0 หมายถึงไม่จำกัดจำนวนคิวที่รอ (ปล่อยให้รอได้เรื่อยๆ)
  queueLimit: 0,
});

// ฟังก์ชันช่วยเรียกใช้งานง่ายๆ: ส่ง SQL + parameters เข้าไป แล้วได้ผลลัพธ์กลับมา
// การใช้ "?" แทนค่าตัวแปรใน SQL (แทนการต่อ string ตรงๆ) ช่วยป้องกัน SQL Injection
export async function query<T = any>(sql: string, params: any[] = []): Promise<T> {
  const [rows] = await pool.query(sql, params);
  return rows as T;
}
