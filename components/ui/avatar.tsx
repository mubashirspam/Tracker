import { T } from "@/lib/constants/theme"

interface AvatarProps {
  name: string
  color?: string
  size?: number
}

export function Avatar({ name, color, size = 8 }: AvatarProps) {
  const initials = name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
      style={{
        background: color || T.accent,
        width: size * 4,
        height: size * 4,
        fontSize: size > 8 ? 14 : 11,
      }}
    >
      {initials}
    </div>
  )
}
