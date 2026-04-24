// Anome One dedicated ReferralList block wrapper
import { ReferralListBlock } from '../ReferralListBlock';

export const AnomeOneReferralListBlock: React.FC<React.ComponentProps<typeof ReferralListBlock>> = (props) => {
    return (
        <div className="ao-referral-list">
            <style>{`
                /* Remove black bg behind tabs */
                .ao-referral-list .sticky {
                    background: transparent !important;
                    backdrop-filter: none !important;
                    -webkit-backdrop-filter: none !important;
                    border-bottom: none !important;
                }

                /* Tab text */
                .ao-referral-list .sticky button {
                    font-size: 15px !important;
                    font-weight: 800 !important;
                }

                /* Normal reward card (exclude empty state) */
                .ao-referral-list .space-y-3 > div.rounded-2xl {
                    background: rgba(99, 84, 160, 0.12) !important;
                    border: 1px solid rgba(255, 255, 255, 0.12) !important;
                    border-radius: 16px !important;
                }

                /* Bonus card - gold gradient */
                .ao-referral-list .space-y-3 > div.bg-gradient-to-r {
                    background: linear-gradient(135deg, rgba(30, 27, 46, 0.9) 0%, rgba(80, 70, 40, 0.6) 50%, rgba(120, 100, 40, 0.4) 100%) !important;
                    border: 1px solid rgba(245, 158, 11, 0.35) !important;
                    border-radius: 16px !important;
                }

                /* Bonus card name text - fix dark color */
                .ao-referral-list .space-y-3 > div.bg-gradient-to-r .font-bold.text-sm {
                    color: #fbbf24 !important;
                }

                /* Bonus card subtitle */
                .ao-referral-list .space-y-3 > div.bg-gradient-to-r .text-amber-200\\/60 {
                    color: rgba(255, 255, 255, 0.5) !important;
                }

                /* Reward text green */
                .ao-referral-list .text-green-500,
                .ao-referral-list .text-green-400 {
                    color: #4ade80 !important;
                    font-weight: 800 !important;
                }

                /* Avatar border */
                .ao-referral-list .space-y-3 > div:not(.bg-gradient-to-r) [class*="Avatar"] {
                    border-color: rgba(255, 255, 255, 0.15) !important;
                }

                /* Frens list card */
                .ao-referral-list .space-y-3 > div.rounded-xl {
                    background: rgba(99, 84, 160, 0.12) !important;
                    border: 1px solid rgba(255, 255, 255, 0.12) !important;
                }

                /* Empty state icon override */
                .ao-referral-list .w-20.h-20.rounded-full {
                    background: transparent !important;
                    border: none !important;
                    box-shadow: none !important;
                    width: 60px !important;
                    height: 60px !important;
                }
                .ao-referral-list .w-20.h-20.rounded-full svg {
                    display: none !important;
                }
                .ao-referral-list .w-20.h-20.rounded-full::after {
                    content: '';
                    display: block;
                    width: 60px;
                    height: 60px;
                    background: url('/projects-assets/anome/assets/frens-icon-emptylist.svg') center/contain no-repeat;
                }

                /* Empty state title */
                .ao-referral-list h3.font-unbounded {
                    font-size: 22px !important;
                    font-weight: 800 !important;
                    color: #ffffff !important;
                }

                /* Empty state description */
                .ao-referral-list p.text-xs {
                    color: #FBBF24 !important;
                    font-size: 14px !important;
                    max-width: 300px !important;
                }
            `}</style>
            <ReferralListBlock {...props} />
        </div>
    );
};
