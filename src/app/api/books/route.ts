// ไฟล์นี้จัดการ URL: /api/books
// รองรับ 2 คำสั่ง (HTTP method):
//   GET  /api/books  -> ดึงรายการหนังสือทั้งหมด
//   POST /api/books  -> เพิ่มหนังสือใหม่ 1 เล่ม

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db"; // ฟังก์ชันคุยกับฐานข้อมูลที่เราสร้างไว้ก่อนหน้า
import { Book } from "@/types";

// ---------- GET: ดึงรายการหนังสือทั้งหมด ----------
export async function GET() {
  try {
    // ORDER BY id DESC = เรียงหนังสือที่เพิ่มล่าสุดไว้บนสุด
    const books = await query<Book[]>("SELECT * FROM books ORDER BY id DESC");
    // ส่งข้อมูลกลับเป็น JSON พร้อมสถานะ 200 (สำเร็จ)
    return NextResponse.json(books, { status: 200 });
  } catch (error) {
    console.error("GET /api/books error:", error);
    // ถ้าเกิด error (เช่น เชื่อมต่อฐานข้อมูลไม่ได้) ส่งสถานะ 500 กลับไปพร้อมข้อความ
    return NextResponse.json({ message: "ไม่สามารถดึงข้อมูลหนังสือได้" }, { status: 500 });
  }
}

// ---------- POST: เพิ่มหนังสือใหม่ ----------
export async function POST(request: NextRequest) {
  try {
    // request.json() อ่านข้อมูลที่ frontend ส่งมาในรูปแบบ JSON
    const body = await request.json();
    const { title, author, category, isbn, quantity, description } = body;

    // ตรวจสอบข้อมูลเบื้องต้นก่อนบันทึก (ชื่อหนังสือและผู้แต่งห้ามว่าง)
    if (!title || !author) {
      return NextResponse.json({ message: "กรุณากรอกชื่อหนังสือและผู้แต่ง" }, { status: 400 });
    }

    const qty = Number(quantity) || 1;

    // เพิ่มข้อมูลลงตาราง books
    // ตอนเพิ่มใหม่ ให้ available (จำนวนที่พร้อมให้ยืม) เท่ากับ quantity (จำนวนทั้งหมด) เสมอ
    const result: any = await query(
      `INSERT INTO books (title, author, category, isbn, quantity, available, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, author, category || "อื่นๆ", isbn || null, qty, qty, description || null]
    );

    // result.insertId คือ id ที่ MySQL สร้างให้อัตโนมัติ (AUTO_INCREMENT)
    const newBook = await query<Book[]>("SELECT * FROM books WHERE id = ?", [result.insertId]);

    // สถานะ 201 หมายถึง "สร้างข้อมูลใหม่สำเร็จ"
    return NextResponse.json(newBook[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/books error:", error);
    return NextResponse.json({ message: "ไม่สามารถเพิ่มหนังสือได้" }, { status: 500 });
  }
}
