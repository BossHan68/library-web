"use client";

import { useEffect, useState } from "react";
import { Member } from "@/types";

export type MemberFormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
};

type Props = {
  isOpen: boolean;
  editingMember: Member | null;
  onClose: () => void;
  onSubmit: (data: MemberFormData) => void;
};

const emptyForm: MemberFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
};

export default function MemberModal({ isOpen, editingMember, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<MemberFormData>(emptyForm);

  // เติมข้อมูลเดิมลงฟอร์มเมื่อเปิด modal เพื่อแก้ไขสมาชิกที่มีอยู่แล้ว (เหมือนหลักการใน BookModal)
  useEffect(() => {
    if (editingMember) {
      setForm({
        firstName: editingMember.firstName,
        lastName: editingMember.lastName,
        email: editingMember.email,
        phone: editingMember.phone || "",
        address: editingMember.address || "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingMember, isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="modal" style={{ display: "block" }}>
      <div className="modal-content">
        <span className="close" onClick={onClose}>
          &times;
        </span>
        <h3 style={{ marginBottom: 20 }}>
          {editingMember ? "แก้ไขข้อมูลสมาชิก" : "เพิ่มสมาชิกใหม่"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>ชื่อ *</label>
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>นามสกุล *</label>
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>อีเมล *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>เบอร์โทร</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>ที่อยู่</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <button type="submit" className="btn">
            <i className="fas fa-save"></i> บันทึก
          </button>
        </form>
      </div>
    </div>
  );
}
