// ไฟล์นี้จัดการ URL: /api/borrowings
// GET  /api/borrowings -> ดึงรายการยืม-คืนทั้งหมด (พร้อมชื่อหนังสือ+ชื่อสมาชิก)
// POST /api/borrowings -> บันทึกการยืมหนังสือใหม่ 1 รายการ

import { NextRequest, NextResponse } from "next/server";
import { pool, query } from "@/lib/db";

// แปลงผลลัพธ์จาก SQL (snake_case + ข้อมูลที่ JOIN มา) ให้เป็นรูปแบบที่ frontend ใช้งานง่าย
function mapBorrowing(row: any) {
  const toDateStr = (d: any) => (d instanceof Date ? d.toISOString().split("T")[0] : d);
  return {
    id: row.id,
    bookId: row.book_id,
    memberId: row.member_id,
    borrowDate: toDateStr(row.borrow_date),
    returnDate: toDateStr(row.return_date),
    actualReturnDate: row.actual_return_date ? toDateStr(row.actual_return_date) : null,
    status: row.status,
    notes: row.notes,
    bookTitle: row.book_title,
    memberName: row.member_name,
  };
}

// ---------- GET: ดึงรายการยืม-คืนทั้งหมด ----------
export async function GET() {
  try {
    // ใช้ JOIN เพื่อดึง "ชื่อหนังสือ" และ "ชื่อสมาชิก" มาแสดงพร้อมกันในคำสั่ง SQL เดียว
    // แทนที่จะต้อง query แยกทีละตารางแล้วมาจับคู่เองฝั่ง frontend
    const rows = await query<any[]>(
      `SELECT
         br.*,
         b.title AS book_title,
         CONCAT(m.first_name, ' ', m.last_name) AS member_name
       FROM borrowings br
       LEFT JOIN books b   ON b.id = br.book_id
       LEFT JOIN members m ON m.id = br.member_id
       ORDER BY br.id DESC`
    );
    return NextResponse.json(rows.map(mapBorrowing), { status: 200 });
  } catch (error) {
    console.error("GET /api/borrowings error:", error);
    return NextResponse.json({ message: "ไม่สามารถดึงข้อมูลการยืมได้" }, { status: 500 });
  }
}

// ---------- POST: บันทึกการยืมหนังสือใหม่ ----------
export async function POST(request: NextRequest) {
  // ขั้นตอนนี้ต้องทำ 2 อย่างให้สำเร็จไปด้วยกันเสมอ:
  //   1) เพิ่มแถวใหม่ในตาราง borrowings
  //   2) ลดจำนวน available ของหนังสือเล่มนั้นลง 1
  // ถ้าทำสำเร็จแค่ข้อใดข้อหนึ่ง ข้อมูลจะไม่ตรงกัน (bug) จึงต้องใช้ "transaction"
  // transaction คือการรวมหลายคำสั่ง SQL ให้ทำงานเป็นชุดเดียว ถ้าขั้นตอนไหนพัง จะ "ยกเลิกทั้งหมด" (rollback)

  const connection = await pool.getConnection(); // ขอ connection 1 อันจาก pool มาใช้เฉพาะ request นี้
  try {
    const body = await request.json();
    const { bookId, memberId, borrowDate, returnDate, notes } = body;

    if (!bookId || !memberId || !borrowDate || !returnDate) {
      connection.release(); // อย่าลืมคืน connection กลับ pool ทุกครั้งก่อน return
      return NextResponse.json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน" }, { status: 400 });
    }

    await connection.beginTransaction(); // เริ่ม transaction

    // ล็อคแถวหนังสือนี้ไว้ก่อน (FOR UPDATE) เพื่อป้องกันกรณีมี 2 คนยืมพร้อมกันแล้วจำนวนหนังสือผิดพลาด
    const [bookRows]: any = await connection.query(
      "SELECT * FROM books WHERE id = ? FOR UPDATE",
      [bookId]
    );
    const book = bookRows[0];

    if (!book || book.available <= 0) {
      await connection.rollback(); // ยกเลิก transaction เพราะหนังสือไม่พร้อมให้ยืม
      connection.release();
      return NextResponse.json({ message: "หนังสือไม่พร้อมให้ยืม" }, { status: 400 });
    }

    // ขั้นตอนที่ 1: เพิ่มแถวการยืมใหม่
    const [insertResult]: any = await connection.query(
      `INSERT INTO borrowings (book_id, member_id, borrow_date, return_date, status, notes)
       VALUES (?, ?, ?, ?, 'ยืม', ?)`,
      [bookId, memberId, borrowDate, returnDate, notes || null]
    );

    // ขั้นตอนที่ 2: ลดจำนวนหนังสือที่พร้อมให้ยืมลง 1
    await connection.query("UPDATE books SET available = available - 1 WHERE id = ?", [bookId]);

    await connection.commit(); // ยืนยันว่าทั้ง 2 ขั้นตอนสำเร็จ บันทึกจริงลงฐานข้อมูล
    connection.release();

    // ดึงข้อมูลรายการที่เพิ่งสร้างกลับไปแสดงผล (join ชื่อหนังสือ/สมาชิกด้วย)
    const newBorrowing = await query<any[]>(
      `SELECT br.*, b.title AS book_title, CONCAT(m.first_name, ' ', m.last_name) AS member_name
       FROM borrowings br
       LEFT JOIN books b ON b.id = br.book_id
       LEFT JOIN members m ON m.id = br.member_id
       WHERE br.id = ?`,
      [insertResult.insertId]
    );

    return NextResponse.json(mapBorrowing(newBorrowing[0]), { status: 201 });
  } catch (error) {
    // ถ้ามี error เกิดขึ้นระหว่างทาง ให้ rollback ทันทีเพื่อไม่ให้ข้อมูลครึ่งๆ กลางๆ ถูกบันทึก
    await connection.rollback();
    connection.release();
    console.error("POST /api/borrowings error:", error);
    return NextResponse.json({ message: "ไม่สามารถบันทึกการยืมได้" }, { status: 500 });
  }
}
