// ไฟล์นี้จัดการ URL: /api/borrowings/ตัวเลขID เช่น /api/borrowings/7
// DELETE /api/borrowings/7 -> ลบรายการยืมนี้ทิ้ง

import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

type Params = { params: { id: string } };

// ---------- DELETE: ลบรายการยืม-คืน ----------
export async function DELETE(_request: NextRequest, { params }: Params) {
  const connection = await pool.getConnection();
  try {
    const id = Number(params.id);
    await connection.beginTransaction();

    // ดึงรายการยืมนี้มาดูก่อนว่าสถานะเป็นอะไร
    const [rows]: any = await connection.query("SELECT * FROM borrowings WHERE id = ?", [id]);
    const borrowing = rows[0];

    if (!borrowing) {
      await connection.rollback();
      connection.release();
      return NextResponse.json({ message: "ไม่พบรายการยืมนี้" }, { status: 404 });
    }

    // ถ้ารายการนี้ "ยังไม่ได้คืน" (status = 'ยืม') การลบทิ้งต้องคืนจำนวนหนังสือกลับเข้าคลังด้วย
    // เพื่อไม่ให้ยอด available ผิดเพี้ยนไป
    if (borrowing.status === "ยืม") {
      await connection.query("UPDATE books SET available = available + 1 WHERE id = ?", [
        borrowing.book_id,
      ]);
    }

    await connection.query("DELETE FROM borrowings WHERE id = ?", [id]);

    await connection.commit();
    connection.release();
    return NextResponse.json({ message: "ลบข้อมูลการยืมสำเร็จ" }, { status: 200 });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("DELETE /api/borrowings/[id] error:", error);
    return NextResponse.json({ message: "ไม่สามารถลบข้อมูลการยืมได้" }, { status: 500 });
  }
}
