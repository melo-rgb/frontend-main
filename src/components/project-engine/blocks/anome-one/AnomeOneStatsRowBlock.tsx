// Anome One dedicated StatsRow block wrapper
import { StatsRowBlock } from '../StatsRowBlock'

export const AnomeOneStatsRowBlock: React.FC<
  React.ComponentProps<typeof StatsRowBlock>
> = (props) => {
  return (
    <div className="relative">
      <img
        src="/projects-assets/anome/assets/frens-img-1.png"
        alt=""
        className="absolute right-10 bottom-full w-[200px] pointer-events-none z-10"
      />
      <StatsRowBlock {...props} />
    </div>
  )
}
