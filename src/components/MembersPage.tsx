"use client";

import { useState } from "react";
import { Member } from "@/types";

type Props = {
  members: Member[];
  onAddClick: () => void;
  onEditClick: (member: Member) => void;
  onDelete: (id: number) => void;
};

// ฟังก์ชันช่วยแปลงวันที่ให้เป็นรูปแบบไทย (ใช้ซ้ำในตารางนี้)
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("th-TH");
}

export default function MembersPage({ members, onAddClick, onEditClick, onDelete }: Props) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMembers = members.filter((member) => {
    const term = searchTerm.toLowerCase();
    return (
      member.firstName.toLowerCase().includes(term) ||
      member.lastName.toLowerCase().includes(term) ||
      member.email.toLowerCase().includes(term)
    );
  });

  function handleDeleteClick(id: number) {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบสมาชิกนี้?")) {
      onDelete(id);
    }
  }

  return (
    <div>
      <h2 style={{ marginBottom: 30, color: "#333" }}>
        <i className="fas fa-users"></i> จัดการสมาชิก
      </h2>

      <button className="btn" onClick={onAddClick}>
        <i className="fas fa-plus"></i> เพิ่มสมาชิกใหม่
      </button>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="ค้นหาสมาชิก..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>รหัส</th>
              <th>ชื่อ-นามสกุล</th>
              <th>อีเมล</th>
              <th>เบอร์โทร</th>
              <th>วันที่สมัคร</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((member) => (
              <tr key={member.id}>
                <td>M{String(member.id).padStart(3, "0")}</td>
                <td>
                  {member.firstName} {member.lastName}
                </td>
                <td>{member.email}</td>
                <td>{member.phone || "-"}</td>
                <td>{formatDate(member.joinDate)}</td>
                <td className="action-buttons">
                  <button className="btn btn-small" onClick={() => onEditClick(member)}>
                    <i className="fas fa-edit"></i> แก้ไข
                  </button>
                  <button
                    className="btn btn-danger btn-small"
                    onClick={() => handleDeleteClick(member.id)}
                  >
                    <i className="fas fa-trash"></i> ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
