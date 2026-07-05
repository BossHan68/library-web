// ไฟล์นี้จัดการ URL: /api/books/ตัวเลขID เช่น /api/books/5
// ชื่อโฟลเดอร์ [id] แบบมีวงเล็บเหลี่ยม คือวิธีที่ Next.js ใช้กำหนด "dynamic route" (URL ที่มีตัวแปรได้)
// รองรับ 2 คำสั่ง:
//   PUT    /api/books/5  -> แก้ไขหนังสือ id=5
//   DELETE /api/books/5  -> ลบหนังสือ id=5

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { Book } from "@/types";

// พารามิเตอร์ params จะมีค่า id ที่ดึงมาจาก URL อัตโนมัติ
type Params = { params: { id: string } };

// ---------- PUT: แก้ไขข้อมูลหนังสือ ----------
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const id = Number(params.id);
    const body = await request.json();
    const { title, author, category, isbn, quantity, description } = body;

    // ดึงข้อมูลเดิมก่อน เพื่อคำนวณส่วนต่างของจำนวนหนังสือ (quantity) ที่เปลี่ยนไป
    const existing = await query<Book[]>("SELECT * FROM books WHERE id = ?", [id]);
    if (existing.length === 0) {
      return NextResponse.json({ message: "ไม่พบหนังสือนี้" }, { status: 404 });
    }
    const oldBook = existing[0];

    const newQuantity = Number(quantity) || oldBook.quantity;
    // ส่วนต่างจำนวนหนังสือ เช่น เดิมมี 3 เล่ม แก้เป็น 5 เล่ม -> diff = +2
    const diff = newQuantity - oldBook.quantity;
    // จำนวนที่พร้อมให้ยืมใหม่ = จำนวนเดิมที่พร้อมให้ยืม + ส่วนต่างที่เพิ่ม/ลด
    const newAvailable = oldBook.available + diff;

    await query(
      `UPDATE books
       SET title = ?, author = ?, category = ?, isbn = ?, quantity = ?, available = ?, description = ?
       WHERE id = ?`,
      [title, author, category, isbn || null, newQuantity, newAvailable, description || null, id]
    );

    const updated = await query<Book[]>("SELECT * FROM books WHERE id = ?", [id]);
    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error("PUT /api/books/[id] error:", error);
    return NextResponse.json({ message: "ไม่สามารถแก้ไขหนังสือได้" }, { status: 500 });
  }
}

// ---------- DELETE: ลบหนังสือ ----------
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const id = Number(params.id);

    // เช็คก่อนว่าหนังสือเล่มนี้ "กำลังถูกยืม" อยู่หรือไม่ (status = 'ยืม')
    // ถ้ายังถูกยืมอยู่ ห้ามลบ เพื่อไม่ให้ข้อมูลไม่สอดคล้องกัน
    const activeBorrowings = await query<any[]>(
      "SELECT id FROM borrowings WHERE book_id = ? AND status = 'ยืม'",
      [id]
    );
    if (activeBorrowings.length > 0) {
      return NextResponse.json(
        { message: "ไม่สามารถลบหนังสือที่กำลังถูกยืมได้" },
        { status: 400 }
      );
    }

    await query("DELETE FROM books WHERE id = ?", [id]);
    return NextResponse.json({ message: "ลบหนังสือสำเร็จ" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/books/[id] error:", error);
    return NextResponse.json({ message: "ไม่สามารถลบหนังสือได้" }, { status: 500 });
  }
}
