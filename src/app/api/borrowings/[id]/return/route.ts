// ไฟล์นี้จัดการ URL: /api/borrowings/ตัวเลขID/return เช่น /api/borrowings/7/return
// PATCH /api/borrowings/7/return -> ทำเครื่องหมายว่า "คืนหนังสือแล้ว"
// ใช้ method PATCH เพราะเป็นการ "อัปเดตข้อมูลบางส่วน" ไม่ใช่แก้ไขทั้งแถวเหมือน PUT

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

type Params = { params: { id: string } };

export async function PATCH(_request: NextRequest, { params }: Params) {
  const connection = await pool.getConnection();
  try {
    const id = Number(params.id);
    await connection.beginTransaction();

    const [rows]: any = await connection.query("SELECT * FROM borrowings WHERE id = ?", [id]);
    const borrowing = rows[0];

    if (!borrowing) {
      await connection.rollback();
      connection.release();
      return NextResponse.json({ message: "ไม่พบรายการยืมนี้" }, { status: 404 });
    }

    if (borrowing.status === "คืนแล้ว") {
      await connection.rollback();
      connection.release();
      return NextResponse.json({ message: "รายการนี้คืนไปแล้ว" }, { status: 400 });
    }

    // ขั้นตอนที่ 1: เปลี่ยนสถานะเป็น "คืนแล้ว" และบันทึกวันที่คืนจริงเป็นวันนี้ (CURRENT_DATE)
    await connection.query(
      `UPDATE borrowings
       SET status = 'คืนแล้ว', actual_return_date = CURRENT_DATE()
       WHERE id = ?`,
      [id]
    );

    // ขั้นตอนที่ 2: เพิ่มจำนวนหนังสือที่พร้อมให้ยืมกลับคืนมา 1 เล่ม
    await connection.query("UPDATE books SET available = available + 1 WHERE id = ?", [
      borrowing.book_id,
    ]);

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "คืนหนังสือสำเร็จ" }, { status: 200 });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("PATCH /api/borrowings/[id]/return error:", error);
    return NextResponse.json({ message: "ไม่สามารถบันทึกการคืนหนังสือได้" }, { status: 500 });
  }
}
