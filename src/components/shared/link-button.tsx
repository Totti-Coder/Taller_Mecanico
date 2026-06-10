import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import type { VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

type Props = VariantProps<typeof buttonVariants> & {
  href: string
  className?: string
  children: React.ReactNode
}

export function LinkButton({ href, variant, size, className, children }: Props) {
  return (
    <Link href={href} className={cn(buttonVariants({ variant, size }), className)}>
      {children}
    </Link>
  )
}
