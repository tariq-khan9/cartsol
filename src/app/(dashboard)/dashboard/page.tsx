import { getShopContext } from "@/lib/server/shop-context";

export default async function DashboardPage() {
  const result = await getShopContext();

  if (result.status !== "ok") {
    throw new Error("Unable to load dashboard shop context.");
  }

  const { context } = result;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Page heading */}
      <section>
        <p className="text-sm font-medium text-primary">SELLER WORKSPACE</p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back, {context.userName}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage your shop and WhatsApp orders from one place.
        </p>
      </section>

      {/* Shop information */}
      <section className="rounded-xl border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">CURRENT SHOP</p>

            <h2 className="mt-1 text-xl font-semibold">{context.shopName}</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {context.userEmail}
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-amber-surface px-3 py-1.5 text-sm font-medium text-brand-amber">
            <span className="size-2 rounded-full bg-brand-amber" />
            COD workspace
          </div>
        </div>
      </section>

      {/* Empty state */}
      <section className="rounded-xl border border-dashed bg-card p-8 text-center sm:p-12">
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <span className="text-xl font-bold">C</span>
        </div>

        <h2 className="mt-4 text-lg font-semibold">Your workspace is ready</h2>

        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Your shop dashboard is set up. Product management, customer records,
          and order processing will become available as we build the next
          Cartsol modules.
        </p>
      </section>
    </div>
  );
}
