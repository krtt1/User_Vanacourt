export interface User {
  user_id: string;
  user_name: string;
  user_username: string;
  user_tel: string;
  user_address: string;
  user_age: number;
  role: string;
}

export interface UserFormData {
  user_name: string;
  user_username: string;
  user_tel: string;
  user_address: string;
  user_age: number;
  role: string;
  user_password: string; // สำหรับเวลาลงทะเบียนหรือแก้รหัสผ่าน
}
