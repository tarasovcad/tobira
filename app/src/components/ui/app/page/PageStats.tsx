import {SlotTextWithFallback} from "@/components/ui/SlotTextWithFallback";

type PageStat = {
  title: string;
  number: number;
};

export function PageStats({stats}: {stats: PageStat[]}) {
  return (
    <div className="border-border mt-4 flex flex-wrap items-center gap-5.5 border-t pt-4">
      {stats.map((stat, index) => (
        <div key={stat.title} className="contents">
          {index > 0 && <div className="bg-border h-7 w-px" aria-hidden />}
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground text-[12px] font-medium tracking-wide uppercase">
              {stat.title}
            </span>
            <span className="text-foreground font-mono text-sm font-medium">
              <SlotTextWithFallback text={stat.number.toLocaleString()} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
