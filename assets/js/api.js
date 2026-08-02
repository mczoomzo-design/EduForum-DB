/**
 * ตั้งค่า URL ของ Apps Script Web App ที่นี่ (หลัง deploy แล้ว)
 * ตัวอย่าง: https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxxxxxxxxx/exec
 */
const API_URL = 'https://script.google.com/macros/s/AKfycbxxIR_bczGXrN85JPymo6R9dT4yrH4K_V98r7yp_FzD_D2U-S3ZhWO7S0z9xQPY_pA/exec';

const Api = {
  token() {
    return localStorage.getItem('eduforum_token') || '';
  },
  setSession(token, user) {
    localStorage.setItem('eduforum_token', token);
    localStorage.setItem('eduforum_user', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('eduforum_token');
    localStorage.removeItem('eduforum_user');
  },
  currentUser() {
    try { return JSON.parse(localStorage.getItem('eduforum_user') || 'null'); }
    catch (e) { return null; }
  },

  async get(action, params = {}) {
    const qs = new URLSearchParams({ action, ...params }).toString();
    const res = await fetch(`${API_URL}?${qs}`);
    return res.json();
  },

  // GAS Web App จะ trigger CORS preflight ถ้าใช้ Content-Type: application/json
  // จึงส่งเป็น text/plain แล้วให้ backend parse JSON เอง เพื่อเลี่ยงปัญหา CORS
  async post(action, payload = {}) {
    const body = JSON.stringify({ action, token: this.token(), ...payload });
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body
    });
    return res.json();
  }
};

function guestNameOrPrompt() {
  const user = Api.currentUser();
  if (user) return null; // ไม่ใช่แขก
  let name = localStorage.getItem('eduforum_guest_name');
  if (!name) {
    name = prompt('กรุณาระบุชื่อที่ใช้แสดง (โพสต์แบบไม่ล็อกอิน)') || 'ผู้เยี่ยมชม';
    localStorage.setItem('eduforum_guest_name', name);
  }
  return name;
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'เมื่อสักครู่';
  if (diff < 3600) return Math.floor(diff / 60) + ' นาทีที่แล้ว';
  if (diff < 86400) return Math.floor(diff / 3600) + ' ชั่วโมงที่แล้ว';
  if (diff < 2592000) return Math.floor(diff / 86400) + ' วันที่แล้ว';
  return new Date(iso).toLocaleDateString('th-TH');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}
