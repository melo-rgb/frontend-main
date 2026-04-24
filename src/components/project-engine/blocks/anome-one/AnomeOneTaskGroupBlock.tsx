import { TaskGroupBlock } from '../TaskGroupBlock'

export const AnomeOneTaskGroupBlock: React.FC<
  React.ComponentProps<typeof TaskGroupBlock>
> = (props) => {
  return (
    <div className="ao-task-group">
      <style>{`
        /* Group title */
        .ao-task-group h3.uppercase,
        .ao-task-group h3.truncate {
          color: #a74bf9 !important;
          font-size: 15px !important;
          font-weight: 800 !important;
        }

        /* --- GroupRewardCard override (non-completed) --- */
        .ao-task-group .mb-3.relative.overflow-hidden {
          background: rgba(30, 20, 60, 0.85) !important;
          border: 1px solid rgba(167, 75, 249, 0.25) !important;
          border-style: solid !important;
          border-radius: 16px 16px 0 0 !important;
          overflow: visible !important;
          margin-bottom: 0 !important;
        }

        /* Lock icon base */
        .ao-task-group .mb-3.relative .w-10.h-10.rounded-xl {
          width: 40px !important;
          height: 40px !important;
          border-radius: 0 !important;
          background: transparent !important;
          border: none !important;
        }
        .ao-task-group .mb-3.relative .w-10.h-10.rounded-xl svg {
          display: none !important;
        }

        /* Active/upcoming state → unlocked icon (group is open) */
        .ao-task-group [data-group-status="active"] .w-10.h-10.rounded-xl::after,
        .ao-task-group [data-group-status="upcoming"] .w-10.h-10.rounded-xl::after {
          content: '';
          display: block;
          width: 40px;
          height: 40px;
          background: url('/projects-assets/anome/assets/taskgroup-icon-unlocked.png') center/contain no-repeat;
        }

        /* Locked state → locked icon */
        .ao-task-group [data-group-status="locked"] .w-10.h-10.rounded-xl::after {
          content: '';
          display: block;
          width: 40px;
          height: 40px;
          background: url('/projects-assets/anome/assets/taskgroup-icon-locked.png') center/contain no-repeat;
        }

        /* Completed state → unlocked icon */
        .ao-task-group .mb-3:not(.relative) .w-6.h-6.rounded-full {
          width: 40px !important;
          height: 40px !important;
          border-radius: 0 !important;
          background: transparent !important;
        }
        .ao-task-group .mb-3:not(.relative) .w-6.h-6.rounded-full svg {
          display: none;
        }
        .ao-task-group .mb-3:not(.relative) .w-6.h-6.rounded-full::after {
          content: '';
          display: block;
          width: 40px;
          height: 40px;
          background: url('/projects-assets/anome/assets/taskgroup-icon-unlocked.png') center/contain no-repeat;
        }
        .ao-task-group .mb-3:not(.relative) {
          margin-bottom: 0 !important;
        }

        /* "Complete all to unlock" text */
        .ao-task-group .mb-3.relative .text-xs {
          color: #9CA3AF !important;
          font-size: 14px !important;
        }

        /* Reward amount text */
        .ao-task-group .mb-3.relative .text-sm.font-bold {
          color: #ffffff !important;
          font-size: 18px !important;
          font-weight: 800 !important;
        }

        /* Progress count badge */
        .ao-task-group .mb-3.relative .text-xs.font-semibold.shrink-0 {
          background: rgba(167, 75, 249, 0.2) !important;
          color: #a74bf9 !important;
          font-size: 14px !important;
          font-weight: 700 !important;
          padding: 4px 12px !important;
          border-radius: 12px !important;
        }

        /* Progress bar track */
        .ao-task-group .mb-3.relative .mt-3.h-1 {
          height: 6px !important;
          background: rgba(167, 75, 249, 0.15) !important;
          border-radius: 100px !important;
        }

        /* Progress bar fill */
        .ao-task-group .mb-3.relative .mt-3.h-1 > div {
          background: linear-gradient(90deg, #a74bf9, #BE75FF) !important;
          border-radius: 100px !important;
        }

        /* Task card list: 2px gap */
        .ao-task-group .space-y-3 {
          gap: 0 !important;
        }
        .ao-task-group .space-y-3 > * + * {
          margin-top: 1px !important;
        }

        @keyframes border-rotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* Glass card (task cards) — all straight corners */
        /* Use a rotating pseudo-element for the border effect so the animation
           runs on the GPU compositor layer (transform only) instead of
           repainting conic-gradient every frame — fixes mobile scroll jank. */
        .ao-task-group .space-y-3 > * {
          position: relative;
          padding: 1px;
          background: rgba(167, 75, 249, 0.15);
          overflow: hidden;
          isolation: isolate;
        }
        .ao-task-group .space-y-3 > *::before {
          content: '';
          position: absolute;
          inset: -100%;
          background: conic-gradient(
            from 0deg,
            rgba(255,255,255,0.05),
            rgba(167,75,249,0.4),
            rgba(255,255,255,0.25),
            rgba(167,75,249,0.15),
            rgba(255,255,255,0.05)
          );
          animation: border-rotate 4s linear infinite;
          will-change: transform;
          z-index: -1;
        }
        .ao-task-group .space-y-3 > * > div {
          background: rgba(99, 84, 160, 0.2) !important;
          background-color: #0e0a1a !important;
          border: none !important;
          border-radius: 0 !important;
          position: relative;
          margin-bottom: 0 !important;
        }
        .ao-task-group .space-y-3 > * > div.p-3.pr-4 {
          padding-top: 28px !important;
          padding-bottom: 28px !important;
        }
        /* Task card (individual) inner padding */
        .ao-task-group .min-h-20 {
          padding-top: 28px !important;
          padding-bottom: 28px !important;
        }
        .ao-task-group .space-y-3 > * > div::before {
          border-radius: 0 !important;
        }

        /* TaskCard inner: force all rounded corners to 0 & no margin */
        .ao-task-group .space-y-3 > * > div > *,
        .ao-task-group .space-y-3 > * > div > *::before {
          border-radius: 0 !important;
        }
        .ao-task-group .space-y-3 > *,
        .ao-task-group .space-y-3 > * > div,
        .ao-task-group .space-y-3 > * > div > * {
          margin-bottom: 0 !important;
        }

        /* Last task card: bottom rounded corners */
        .ao-task-group .space-y-3 > *:last-child {
          border-radius: 0 0 16px 16px !important;
          overflow: hidden;
        }
        .ao-task-group .space-y-3 > *:last-child > div {
          border-radius: 0 0 16px 16px !important;
        }


        /* Task card icon container */
        .ao-task-group .w-12.h-12.rounded-xl,
        .ao-task-group .space-y-3 .w-10.h-10.rounded-lg {
          width: 48px !important;
          height: 48px !important;
          background: transparent !important;
          border: none !important;
        }
        .ao-task-group .w-12.h-12.rounded-xl img,
        .ao-task-group .space-y-3 .w-10.h-10.rounded-lg img,
        .ao-task-group .w-12.h-12.rounded-xl span,
        .ao-task-group .space-y-3 .w-10.h-10.rounded-lg span {
          width: 48px !important;
          height: 48px !important;
          display: block !important;
        }

        /* GO button */
        .ao-task-group button.rounded-full[class*="bg-[var(--pj-primary)"] {
          height: 32px;
          background: url('/projects-assets/anome/assets/btn-go.png') center/cover no-repeat !important;
          background-color: transparent !important;
          border: none;
          box-shadow: none;
        }
        /* DONE button */
        .ao-task-group button.rounded-full[class*="bg-emerald"] {
          height: 32px;
          background: url('/projects-assets/anome/assets/btn-done.png') center/cover no-repeat !important;
          background-color: transparent !important;
          border: none;
          box-shadow: none;
          color: white !important;
        }
      `}</style>
      <TaskGroupBlock {...props} />
    </div>
  )
}
