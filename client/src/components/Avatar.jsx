import { useState } from "react";

export function Avatar({ user }) {
  const [broken, setBroken] = useState(false);
  if (user.image && !broken) {
    return (
      <img
        src={user.image}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="size-9 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="grid size-9 place-items-center rounded-full bg-ink font-bold text-ground">
      {user.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
