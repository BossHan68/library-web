// ไฟล์นี้จัดการ URL: /api/members/ตัวเลขID เช่น /api/members/3
// PUT    /api/members/3 -> แก้ไขสมาชิก id=3
// DELETE /api/members/3 -> ลบสมาชิก id=3

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

type Params = { params: { id: string } };

function mapMember(row: any) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    joinDate:
      row.join_date instanceof Date
        ? row.join_date.toISOString().split("T")[0]
        : row.join_date,
  };
}

// ---------- PUT: แก้ไขข้อมูลสมาชิก ----------
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const id = Number(params.id);
    const body = await request.json();
    const { firstName, lastName, email, phone, address } = body;

    await query(
      `UPDATE members
       SET first_name = ?, last_name = ?, email = ?, phone = ?, address = ?
       WHERE id = ?`,
      [firstName, lastName, email, phone || null, address || null, id]
    );

    const updated = await query<any[]>("SELECT * FROM members WHERE id = ?", [id]);
    if (updated.length === 0) {
      return NextResponse.json({ message: "ไม่พบสมาชิกนี้" }, { status: 404 });
    }
    return NextResponse.json(mapMember(updated[0]), { status: 200 });
  } catch (error: any) {
    console.error("PUT /api/members/[id] error:", error);
    if (error.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ message: "อีเมลนี้ถูกใช้งานแล้ว" }, { status: 409 });
    }
    return NextResponse.json({ message: "ไม่สามารถแก้ไขสมาชิกได้" }, { status: 500 });
  }
}

// ---------- DELETE: ลบสมาชิก ----------
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const id = Number(params.id);

    // เช็คก่อนว่าสมาชิกคนนี้มีการยืมหนังสือค้างอยู่หรือไม่ (status = 'ยืม')
    const activeBorrowings = await query<any[]>(
      "SELECT id FROM borrowings WHERE member_id = ? AND status = 'ยืม'",
      [id]
    );
    if (activeBorrowings.length > 0) {
      return NextResponse.json(
        { message: "ไม่สามารถลบสมาชิกที่มีการยืมหนังสืออยู่ได้" },
        { status: 400 }
      );
    }

    await query("DELETE FROM members WHERE id = ?", [id]);
    return NextResponse.json({ message: "ลบสมาชิกสำเร็จ" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/members/[id] error:", error);
    return NextResponse.json({ message: "ไม่สามารถลบสมาชิกได้" }, { status: 500 });
  }
}
