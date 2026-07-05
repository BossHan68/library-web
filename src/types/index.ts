// ไฟล์นี้รวม "รูปแบบข้อมูล" (Type) ทั้งหมดที่ใช้ในโปรเจกต์
// การประกาศ type ไว้ที่เดียวช่วยให้ทุกไฟล์ (frontend และ API) เข้าใจโครงสร้างข้อมูลตรงกัน
// และ TypeScript จะช่วยเตือนทันทีถ้าเราใช้ field ผิด เช่น พิมพ์ book.titel แทน book.title

// รูปแบบข้อมูลของ "หนังสือ" 1 เล่ม ตรงกับคอลัมน์ในตาราง books
export interface Book {
  id: number;
  title: string;
  author: string;
  category: string;
  isbn: string | null;
  quantity: number;
  available: number;
  description: string | null;
}

// รูปแบบข้อมูลของ "สมาชิก" 1 คน ตรงกับคอลัมน์ในตาราง members
// หมายเหตุ: ในฐานข้อมูลใช้ snake_case (first_name) แต่ฝั่ง frontend เราจะแปลงเป็น camelCase (firstName)
// เพื่อให้เขียนโค้ด React ได้ในสไตล์ JavaScript ทั่วไป
export interface Member {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  joinDate: string; // เก็บเป็น string รูปแบบ "YYYY-MM-DD"
}

// รูปแบบข้อมูลของ "รายการยืม-คืน" 1 รายการ ตรงกับคอลัมน์ในตาราง borrowings
// เพิ่ม bookTitle และ memberName เข้ามาเพื่อความสะดวก (ได้มาจากการ JOIN ตาราง ไม่ได้เก็บซ้ำในฐานข้อมูล)
export interface Borrowing {
  id: number;
  bookId: number;
  memberId: number;
  borrowDate: string;
  returnDate: string;
  actualReturnDate: string | null;
  status: "ยืม" | "คืนแล้ว";
  notes: string | null;
  bookTitle?: string;
  memberName?: string;
}
