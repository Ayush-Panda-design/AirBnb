import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { useReturnFocus } from "../../lib/useReturnFocus"
import { cn } from "../../lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogClose = DialogPrimitive.Close

const shapes = {
  // In the middle, and all of the screen on a phone
  center:
    "dialog-center inset-0 sm:inset-x-4 sm:top-[max(1rem,8vh)] sm:bottom-auto sm:mx-auto sm:max-h-[84vh] sm:max-w-3xl sm:rounded-panel",
  // From the right, and from the bottom on a phone
  sheet:
    "dialog-sheet inset-x-0 bottom-0 max-h-[92dvh] rounded-t-panel sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[27rem] sm:rounded-none",
}

// "footer" stays in view while the rest scrolls
export function DialogContent({ shape = "center", title, description, footer, className, bodyClassName, children, ...props }) {
  const returnFocus = useReturnFocus()
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dialog-backdrop fixed inset-0 z-50 bg-[#041a1a]/65" />
      <DialogPrimitive.Content
        className={cn("fixed z-50 flex flex-col overflow-hidden bg-raised text-ink shadow-panel outline-none", shapes[shape], className)}
        {...(description ? {} : { "aria-describedby": undefined })}
        {...returnFocus}
        {...props}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div className="pt-1.5">
            <DialogPrimitive.Title className="type-title">{title}</DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="mt-1 text-sm text-muted">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-tint">
            <X className="size-5" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7", bodyClassName)}>
          {children}
        </div>
        {footer && (
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7">
            {footer}
          </div>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}
