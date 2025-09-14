// src/app/page.tsx
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/sign-in') // เปลี่ยนเส้นทางไปหน้า sign-in
}
