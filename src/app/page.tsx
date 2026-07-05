"use client";
// หน้านี้ต้องเป็น client component เพราะมีการ fetch ข้อมูล, useState, และ event ต่างๆ ฝั่งเบราว์เซอร์

import { useEffect, useState } from "react";
import { Book, Member, Borrowing } from "@/types";

import Header from "@/components/Header";
import NavTabs, { TabId } from "@/components/NavTabs";
import AlertContainer, { AlertItem } from "@/components/AlertContainer";
import Dashboard from "@/components/Dashboard";
import BooksPage from "@/components/BooksPage";
import BookModal, { BookFormData } from "@/components/BookModal";
import MembersPage from "@/components/MembersPage";
import MemberModal, { MemberFormData } from "@/components/MemberModal";
import BorrowingPage from "@/components/BorrowingPage";
import BorrowModal, { BorrowFormData } from "@/components/BorrowModal";
import ReportsPage from "@/components/ReportsPage";

export default function HomePage() {
  // ---------- ข้อมูลหลักของระบบ (โหลดมาจากฐานข้อมูลผ่าน API) ----------
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);

  // ---------- สถานะของหน้า UI ----------
  const [activeTab, setActiveTab] = useState<TabId>("dashboard"); // แท็บที่เปิดอยู่ตอนนี้
  const [alerts, setAlerts] = useState<AlertItem[]>([]); // รายการแจ้งเตือนที่กำลังแสดงอยู่
  const [loading, setLoading] = useState(true); // true = กำลังโหลดข้อมูลครั้งแรก
  const [loadError, setLoadError] = useState<string | null>(null);

  // ---------- สถานะของ modal เพิ่ม/แก้ไขหนังสือ ----------
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  // ---------- สถานะของ modal เพิ่ม/แก้ไขสมาชิก ----------
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  // ---------- สถานะของ modal ยืมหนังสือ ----------
  const [borrowModalOpen, setBorrowModalOpen] = useState(false);

  // ============================================================
  // ฟังก์ชันโหลดข้อมูลทั้งหมดจาก API (เรียกครั้งแรกตอนเปิดเว็บ และเรียกซ้ำหลังบันทึก/ลบข้อมูล)
  // ============================================================
  async function loadAllData() {
    try {
      setLoadError(null);
      // ยิง 3 คำขอพร้อมกันด้วย Promise.all เพื่อความเร็ว (ไม่ต้องรอทีละอัน)
      const [booksRes, membersRes, borrowingsRes] = await Promise.all([
        fetch("/api/books"),
        fetch("/api/members"),
        fetch("/api/borrowings"),
      ]);

      if (!booksRes.ok || !membersRes.ok || !borrowingsRes.ok) {
        throw new Error("ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้");
      }

      setBooks(await booksRes.json());
      setMembers(await membersRes.json());
      setBorrowings(await borrowingsRes.json());
    } catch (error) {
      console.error("โหลดข้อมูลไม่สำเร็จ:", error);
      setLoadError("ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณาตรวจว่า MySQL ใน XAMPP ทำงานอยู่และฐานข้อมูลถูกต้อง");
      showAlert("ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้ (เช็คว่าเปิด XAMPP MySQL แล้วหรือยัง)", "error");
    } finally {
      setLoading(false);
    }
  }

  // useEffect ที่มี dependency array เป็น [] (ว่าง) จะทำงานแค่ "ครั้งเดียว" ตอน component ถูกสร้างขึ้นครั้งแรก
  useEffect(() => {
    loadAllData();
  }, []);

  // ============================================================
  // ฟังก์ชันแสดงข้อความแจ้งเตือน แล้วลบตัวเองอัตโนมัติหลัง 3 วินาที
  // ============================================================
  function showAlert(message: string, type: "success" | "error") {
    const id = Date.now(); // ใช้เวลาปัจจุบันเป็น id ที่ไม่ซ้ำกัน
    setAlerts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    }, 3000);
  }

  // ============================================================
  // ฟังก์ชันจัดการ "หนังสือ"
  // ============================================================

  // กดปุ่ม "เพิ่มหนังสือใหม่" -> เปิด modal โหมดเพิ่ม (editingBook = null)
  function openAddBookModal() {
    setEditingBook(null);
    setBookModalOpen(true);
  }

  // กดปุ่ม "แก้ไข" ที่แถวหนังสือ -> เปิด modal โหมดแก้ไข พร้อมข้อมูลเล่มนั้น
  function openEditBookModal(book: Book) {
    setEditingBook(book);
    setBookModalOpen(true);
  }

  // เมื่อกดบันทึกในฟอร์มหนังสือ (ทั้งเพิ่มและแก้ไข)
  async function handleSaveBook(data: BookFormData) {
    try {
      const isEdit = editingBook !== null;
      // ถ้าเป็นโหมดแก้ไข ให้ยิงไปที่ /api/books/{id} ด้วย method PUT
      // ถ้าเป็นโหมดเพิ่มใหม่ ให้ยิงไปที่ /api/books ด้วย method POST
      const url = isEdit ? `/api/books/${editingBook!.id}` : "/api/books";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        showAlert(err.message || "เกิดข้อผิดพลาด", "error");
        return;
      }

      setBookModalOpen(false);
      showAlert(isEdit ? "แก้ไขข้อมูลหนังสือสำเร็จ" : "เพิ่มหนังสือใหม่สำเร็จ", "success");
      await loadAllData(); // โหลดข้อมูลใหม่ทั้งหมด เพื่อให้ตารางและแดชบอร์ดอัปเดตตรงกัน
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถบันทึกข้อมูลได้", "error");
    }
  }

  // กดปุ่ม "ลบ" ที่แถวหนังสือ
  async function handleDeleteBook(id: number) {
    try {
      const res = await fetch(`/api/books/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showAlert(data.message || "เกิดข้อผิดพลาด", "error");
        return;
      }
      showAlert("ลบหนังสือสำเร็จ", "success");
      await loadAllData();
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถลบหนังสือได้", "error");
    }
  }

  // ============================================================
  // ฟังก์ชันจัดการ "สมาชิก" (โครงสร้างเหมือนหนังสือทุกอย่าง)
  // ============================================================

  function openAddMemberModal() {
    setEditingMember(null);
    setMemberModalOpen(true);
  }

  function openEditMemberModal(member: Member) {
    setEditingMember(member);
    setMemberModalOpen(true);
  }

  async function handleSaveMember(data: MemberFormData) {
    try {
      const isEdit = editingMember !== null;
      const url = isEdit ? `/api/members/${editingMember!.id}` : "/api/members";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const err = await res.json();
        showAlert(err.message || "เกิดข้อผิดพลาด", "error");
        return;
      }

      setMemberModalOpen(false);
      showAlert(isEdit ? "แก้ไขข้อมูลสมาชิกสำเร็จ" : "เพิ่มสมาชิกใหม่สำเร็จ", "success");
      await loadAllData();
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถบันทึกข้อมูลได้", "error");
    }
  }

  async function handleDeleteMember(id: number) {
    try {
      const res = await fetch(`/api/members/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showAlert(data.message || "เกิดข้อผิดพลาด", "error");
        return;
      }
      showAlert("ลบสมาชิกสำเร็จ", "success");
      await loadAllData();
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถลบสมาชิกได้", "error");
    }
  }

  // ============================================================
  // ฟังก์ชันจัดการ "การยืม-คืน"
  // ============================================================

  async function handleBorrow(data: BorrowFormData) {
    try {
      const res = await fetch("/api/borrowings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // แปลง memberId/bookId จาก string (ค่าจาก <select>) ให้เป็นตัวเลขก่อนส่ง
        body: JSON.stringify({
          memberId: Number(data.memberId),
          bookId: Number(data.bookId),
          borrowDate: data.borrowDate,
          returnDate: data.returnDate,
          notes: data.notes,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        showAlert(result.message || "เกิดข้อผิดพลาด", "error");
        return;
      }

      setBorrowModalOpen(false);
      showAlert("บันทึกการยืมหนังสือสำเร็จ", "success");
      await loadAllData();
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถบันทึกการยืมได้", "error");
    }
  }

  // กดปุ่ม "คืน"
  async function handleReturnBook(id: number) {
    try {
      const res = await fetch(`/api/borrowings/${id}/return`, { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) {
        showAlert(data.message || "เกิดข้อผิดพลาด", "error");
        return;
      }
      showAlert("คืนหนังสือสำเร็จ", "success");
      await loadAllData();
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถบันทึกการคืนหนังสือได้", "error");
    }
  }

  // กดปุ่ม "ลบ" ในตารางการยืม
  async function handleDeleteBorrowing(id: number) {
    try {
      const res = await fetch(`/api/borrowings/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showAlert(data.message || "เกิดข้อผิดพลาด", "error");
        return;
      }
      showAlert("ลบข้อมูลการยืมสำเร็จ", "success");
      await loadAllData();
    } catch (error) {
      console.error(error);
      showAlert("ไม่สามารถลบข้อมูลการยืมได้", "error");
    }
  }

  // ============================================================
  // ส่วนแสดงผล (JSX)
  // ============================================================

  // ระหว่างที่ยังโหลดข้อมูลครั้งแรกไม่เสร็จ ให้แสดงข้อความรอสั้นๆ ก่อน
  if (loading) {
    return (
      <div className="container">
        <div className="content-card" style={{ textAlign: "center", paddingTop: 100 }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: "2rem" }}></i>
          <p style={{ marginTop: 20 }}>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="container">
        <Header />
        <div className="content-card" style={{ textAlign: "center", paddingTop: 80 }}>
          <i className="fas fa-exclamation-triangle" style={{ fontSize: "2.5rem", color: "#dc3545" }}></i>
          <h2 style={{ marginTop: 20, marginBottom: 10 }}>ไม่สามารถโหลดข้อมูลได้</h2>
          <p style={{ color: "#666", marginBottom: 20 }}>{loadError}</p>
          <button className="btn" onClick={() => loadAllData()}>
            ลองใหม่อีกครั้ง
          </button>
        </div>
        <AlertContainer alerts={alerts} />
      </div>
    );
  }

  return (
    <div className="container">
      <Header />
      <NavTabs activeTab={activeTab} onChangeTab={setActiveTab} />

      <div className="content-card">
        {/* แสดงเฉพาะหน้าที่ activeTab ตรงกัน (แทนการซ่อน/แสดง div ด้วย CSS class แบบ HTML เดิม) */}
        {activeTab === "dashboard" && (
          <Dashboard books={books} members={members} borrowings={borrowings} />
        )}

        {activeTab === "books" && (
          <BooksPage
            books={books}
            onAddClick={openAddBookModal}
            onEditClick={openEditBookModal}
            onDelete={handleDeleteBook}
          />
        )}

        {activeTab === "members" && (
          <MembersPage
            members={members}
            onAddClick={openAddMemberModal}
            onEditClick={openEditMemberModal}
            onDelete={handleDeleteMember}
          />
        )}

        {activeTab === "borrowing" && (
          <BorrowingPage
            borrowings={borrowings}
            onBorrowClick={() => setBorrowModalOpen(true)}
            onReturn={handleReturnBook}
            onDelete={handleDeleteBorrowing}
          />
        )}

        {activeTab === "reports" && (
          <ReportsPage
            books={books}
            members={members}
            borrowings={borrowings}
            onReturn={handleReturnBook}
          />
        )}
      </div>

      {/* Modal ทั้งหมดวางไว้นอก content-card เพื่อให้ลอยทับทั้งหน้าจอได้ (เหมือน HTML เดิม) */}
      <BookModal
        isOpen={bookModalOpen}
        editingBook={editingBook}
        onClose={() => setBookModalOpen(false)}
        onSubmit={handleSaveBook}
      />

      <MemberModal
        isOpen={memberModalOpen}
        editingMember={editingMember}
        onClose={() => setMemberModalOpen(false)}
        onSubmit={handleSaveMember}
      />

      <BorrowModal
        isOpen={borrowModalOpen}
        books={books}
        members={members}
        onClose={() => setBorrowModalOpen(false)}
        onSubmit={handleBorrow}
      />

      <AlertContainer alerts={alerts} />
    </div>
  );
}
