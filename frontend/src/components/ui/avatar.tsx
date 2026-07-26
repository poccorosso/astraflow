import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { API_CONFIG } from "@/config/api"

/**
 * Resolves an avatar URL, prepending the API base URL for relative paths.
 * Handles patterns like:
 *  - "/uploads/abc.jpg"  → "http://localhost:3000/uploads/abc.jpg"
 *  - "http://..."        → unchanged (already absolute)
 */
export function resolveAvatarSrc(src: string | undefined | null): string | undefined {
  if (!src) return undefined
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
    return src
  }
  if (src.startsWith("/")) {
    return `${API_CONFIG.ai_chat.baseUrl}${src}`
  }
  return src
}

const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden rounded-full",
  {
    variants: {
      size: {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-16 w-16",
        xl: "h-24 w-24",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
)

function Avatar({
  className,
  size,
  src,
  alt = "",
  fallback,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof avatarVariants> & {
    src?: string | null
    alt?: string
    fallback?: string
  }) {
  const [imgError, setImgError] = React.useState(false)
  const resolvedSrc = resolveAvatarSrc(src)

  const getFallbackText = () => {
    if (fallback) return fallback
    if (alt) return alt.charAt(0).toUpperCase()
    return "?"
  }

  return (
    <div
      data-slot="avatar"
      className={cn(avatarVariants({ size, className }))}
      {...props}
    >
      {resolvedSrc && !imgError ? (
        <img
          src={resolvedSrc}
          alt={alt}
          className="aspect-square h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground text-sm font-medium">
          {getFallbackText()}
        </span>
      )}
    </div>
  )
}

export { Avatar, avatarVariants }
