import { Skeleton } from "@/components/ui/skeleton";

function SectionHeaderSkeleton() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Skeleton className="h-12 w-72 max-w-full" />
      <Skeleton className="h-5 w-full max-w-md" />
    </div>
  );
}

/** Mesmo espaço do cinema: título e programação de um lado, tela do outro. */
export function FeaturedProjectsSkeleton() {
  return (
    <div className="flex min-h-[100svh] flex-col-reverse justify-end gap-8 px-6 pt-28 lg:flex-row lg:items-center lg:gap-16 lg:px-20 lg:pt-0">
      <div className="flex w-full flex-col gap-5 lg:w-[34%]">
        <SectionHeaderSkeleton />
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}
      </div>
      <Skeleton className="aspect-video w-full rounded-none lg:w-[56%]" />
    </div>
  );
}

export function SkillsHighlightsSkeleton() {
  return (
    <>
      <SectionHeaderSkeleton />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-7" />)}
      </div>
    </>
  );
}

export function StatsStripSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
    </div>
  );
}

export function CtaSkeleton() {
  return (
    <div className="grid min-h-[100svh] place-content-center justify-items-center gap-6">
      <Skeleton className="h-10 w-80 max-w-full" />
      <Skeleton className="h-12 w-48 rounded-full" />
    </div>
  );
}
