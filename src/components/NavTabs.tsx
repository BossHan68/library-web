// Component นี้แสดงแถบปุ่มเมนูด้านบน (แดชบอร์ด / หนังสือ / สมาชิก / ยืม-คืน / รายงาน)
// รับค่า activeTab (แท็บที่กำลังเปิดอยู่) และฟังก์ชัน onChangeTab จาก page.tsx (parent) มาใช้งาน
// รูปแบบนี้เรียกว่า "controlled component" คือ component นี้ไม่เก็บ state เอง แต่ให้ parent เป็นคนคุม

export type TabId = "dashboard" | "books" | "members" | "borrowing" | "reports";

type Props = {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
};

// รายการแท็บทั้งหมด เก็บเป็น array เพื่อวนลูปสร้างปุ่มแทนการเขียนปุ่มซ้ำๆ 5 รอบ
const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "dashboard", label: "แดชบอร์ด", icon: "fa-tachometer-alt" },
  { id: "books", label: "จัดการหนังสือ", icon: "fa-book" },
  { id: "members", label: "จัดการสมาชิก", icon: "fa-users" },
  { id: "borrowing", label: "ยืม-คืนหนังสือ", icon: "fa-exchange-alt" },
  { id: "reports", label: "รายงาน", icon: "fa-chart-bar" },
];

export default function NavTabs({ activeTab, onChangeTab }: Props) {
  return (
    <div className="nav-tabs">
      {/* .map() วนสร้างปุ่มจากรายการ TABS ด้านบน ทีละอัน */}
      {TABS.map((tab) => (
        <button
          key={tab.id} // "key" จำเป็นเวลา React render list เพื่อให้ React ติดตามแต่ละอันได้ถูกต้อง
          // เติม class "active" เฉพาะปุ่มที่ตรงกับแท็บที่เปิดอยู่ตอนนี้ (เทียบกับ globals.css .nav-tab.active)
          className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => onChangeTab(tab.id)} // เมื่อคลิก ให้เรียกฟังก์ชันที่ parent ส่งมา พร้อมบอกว่าคลิกแท็บไหน
        >
          <i className={`fas ${tab.icon}`}></i> {tab.label}
        </button>
      ))}
    </div>
  );
}
