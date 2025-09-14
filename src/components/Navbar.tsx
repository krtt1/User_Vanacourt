"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getUserById } from "@/lib/api";
import { User } from "@/types/user";

const Navbar = () => {
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const userId = localStorage.getItem("userId"); // หรือจาก auth context
    if (!userId) return;

    async function fetchUser() {
      try {
        const user: User = await getUserById(userId);
        if (user?.user_name) setUserName(user.user_name);
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    }

    fetchUser();
  }, []);

  return (
    <div className="flex items-center justify-between p-4">
      <div className="flex items-center gap-6 justify-end w-full">
        <div className="flex flex-col text-right">
          <span className="text-xs leading-3 font-medium">{userName}</span>
          <span className="text-[10px] text-gray-500">User</span>
        </div>
        <div>
          <Image
            src="/avatar.png"
            alt="User Avatar"
            width={36}
            height={36}
            className="rounded-full"
          />
        </div>
      </div>
    </div>
  );
};

export default Navbar;
