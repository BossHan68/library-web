// Component นี้แสดงข้อความแจ้งเตือนลอยอยู่มุมขวาบนของจอ (เช่น "เพิ่มหนังสือสำเร็จ")
// รายการ alert ทั้งหมดถูกเก็บและจัดการอยู่ที่ page.tsx (parent) component นี้แค่รับมาแสดงผล

export type AlertItem = {
  id: number; // ใช้เป็น key ในการ render และใช้ตอนลบ alert ออก
  message: string;
  type: "success" | "error";
};

type Props = {
  alerts: AlertItem[];
};

export default function AlertContainer({ alerts }: Props) {
  return (
    // ใช้ inline style เพราะเป็น container พิเศษที่ fixed ตำแหน่งไว้ตายตัว เหมือนไฟล์ HTML เดิม
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 2000, width: 300 }}>
      {alerts.map((alert) => (
        <div key={alert.id} className={`alert alert-${alert.type}`}>
          <strong>{alert.type === "success" ? "สำเร็จ!" : "ข้อผิดพลาด!"}</strong> {alert.message}
        </div>
      ))}
    </div>
  );
}
