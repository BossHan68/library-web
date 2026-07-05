// ไฟล์นี้จัดการ URL: /api/members
// GET  /api/members -> ดึงรายการสมาชิกทั้งหมด
// POST /api/members -> เพิ่มสมาชิกใหม่

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// ฟังก์ชันเล็กๆ ช่วยแปลงข้อมูลจากฐานข้อมูล (snake_case) ให้เป็นรูปแบบที่ frontend ใช้ (camelCase)
// เช่น first_name -> firstName, join_date -> joinDate
function mapMember(row: any) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    // toISOString().split('T')[0] ตัดเวลาออก เหลือแค่วันที่ "YYYY-MM-DD"
    joinDate:
      row.join_date instanceof Date
        ? row.join_date.toISOString().split("T")[0]
        : row.join_date,
  };
}

// ---------- GET: ดึงรายการสมาชิกทั้งหมด ----------
export async function GET() {
  try {
    const rows = await query<any[]>("SELECT * FROM members ORDER BY id DESC");
    // .map() วนแปลงข้อมูลทุกแถวให้อยู่ในรูปแบบ camelCase ก่อนส่งกลับ
    return NextResponse.json(rows.map(mapMember), { status: 200 });
  } catch (error) {
    console.error("GET /api/members error:", error);
    return NextResponse.json({ message: "ไม่สามารถดึงข้อมูลสมาชิกได้" }, { status: 500 });
  }
}

// ---------- POST: เพิ่มสมาชิกใหม่ ----------
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phone, address } = body;

    if (!firstName || !lastName || !email) {
      return NextResponse.json({ message: "กรุณากรอกชื่อ นามสกุล และอีเมล" }, { status: 400 });
    }

    const result: any = await query(
      `INSERT INTO members (first_name, last_name, email, phone, address, join_date)
       VALUES (?, ?, ?, ?, ?, CURRENT_DATE())`,
      [firstName, lastName, email, phone || null, address || null]
    );

    const newMember = await query<any[]>("SELECT * FROM members WHERE id = ?", [result.insertId]);
    return NextResponse.json(mapMember(newMember[0]), { status: 201 });
  } catch (error: any) {
    console.error("POST /api/members error:", error);
    // ถ้า error code เป็น ER_DUP_ENTRY แปลว่าอีเมลนี้มีคนใช้แล้ว (เพราะเราตั้ง UNIQUE ไว้ในฐานข้อมูล)
    if (error.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ message: "อีเมลนี้ถูกใช้งานแล้ว" }, { status: 409 });
    }
    return NextResponse.json({ message: "ไม่สามารถเพิ่มสมาชิกได้" }, { status: 500 });
  }
}
