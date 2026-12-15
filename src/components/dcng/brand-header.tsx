export function BrandHeader({ subtitle }: { subtitle: string }) {
  return (
    <header className="flex items-center gap-3 border-b border-border bg-card px-4 py-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground">
        DC
      </div>
      <div className="min-w-0">
        <p className="text-heading">
          DC <span className="text-primary">NG</span>
        </p>
        <p className="text-meta text-muted-foreground">{subtitle}</p>
      </div>
    </header>
  );
}
