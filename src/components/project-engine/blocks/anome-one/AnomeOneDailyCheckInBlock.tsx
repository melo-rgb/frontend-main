import { DailyCheckInBlock } from '../DailyCheckInBlock'

interface Props extends React.ComponentProps<typeof DailyCheckInBlock> {
  titleIcon?: string
}

export const AnomeOneDailyCheckInBlock: React.FC<Props> = ({
  titleIcon,
  ...props
}) => {
  return (
    <div className="relative ao-daily-checkin">
      <style>{`
        ${
          titleIcon
            ? `
          #daily-tasks-panel h3 {
            display: inline-flex;
            align-items: center;
            gap: 8px;
          }
          #daily-tasks-panel h3::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background: url('${titleIcon}') center/contain no-repeat;
            flex-shrink: 0;
          }
        `
            : ''
        }

        /* Daily Tasks outer card */
        .ao-daily-checkin .bg-\[var\(--pj-card-bg\)\] {
          background: rgba(19, 15, 31, 0.2) !important;
        }

        /* Daily Tasks title */
        .ao-daily-checkin h3 {
          color: #a74bf9 !important;
          font-size: 15px !important;
          font-weight: 800 !important;
        }

        /* Daily checkin task icon */
        .ao-daily-checkin .min-h-20 .w-10.h-10.rounded-lg {
          background: transparent !important;
        }
        .ao-daily-checkin .min-h-20 .w-10.h-10.rounded-lg svg {
          display: none !important;
        }
        .ao-daily-checkin .min-h-20 .w-10.h-10.rounded-lg::after {
          content: '';
          display: block;
          width: 40px;
          height: 40px;
          background: url('/projects-assets/anome/assets/task-icon-dailycheckin.png') center/contain no-repeat;
        }

        /* Glass card */
        .ao-daily-checkin .min-h-20.rounded-xl {
          background: rgba(99, 84, 160, 0.2) !important;
          border: none !important;
          border-radius: 14px !important;
          position: relative;
        }
        /* Gradient border via mask-composite */
        .ao-daily-checkin .min-h-20.rounded-xl::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 14px;
          padding: 1px;
          background: conic-gradient(
            from 160deg at 30% 20%,
            rgba(255, 255, 255, 0.4),
            rgba(255, 255, 255, 0.15) 25%,
            rgba(100, 80, 160, 0.1) 40%,
            rgba(40, 30, 80, 0.05) 55%,
            rgba(100, 80, 160, 0.1) 70%,
            rgba(255, 255, 255, 0.18) 85%,
            rgba(255, 255, 255, 0.4)
          );
          -webkit-mask:
            linear-gradient(#fff 0 0) content-box,
            linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
          z-index: 1;
        }

        /* GO button */
        .ao-daily-checkin button.rounded-full[class*="bg-[var(--pj-primary)"] {
          height: 32px;
          background: url('/projects-assets/anome/assets/btn-go.png') center/cover no-repeat !important;
          background-color: transparent !important;
          border: none;
          box-shadow: none;
        }
        /* DONE button */
        .ao-daily-checkin button.rounded-full[class*="bg-emerald"] {
          height: 32px;
          background: url('/projects-assets/anome/assets/btn-done.png') center/cover no-repeat !important;
          background-color: transparent !important;
          border: none;
          box-shadow: none;
          color: white !important;
        }
      `}</style>
      <DailyCheckInBlock {...props} />
    </div>
  )
}
