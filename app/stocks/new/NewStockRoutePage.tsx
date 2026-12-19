"use client";

import { useRouter } from "next/navigation";
import RequireAuth from "@/components/RequireAuth/RequireAuth";
import { WorkspacePage } from "@/components/Workspace";
import PurchaseForm from "@/components/Stocks/PurchaseForm/PurchaseForm";
import { PATHS } from "@/constants/path";

import shared from "@/components/Stocks/Stocks.module.css";

/** `/stocks/new`: record a purchase. A share already held gets the purchase added to it. */
const NewStockRoutePage = () => {
  const router = useRouter();
  return (
    <RequireAuth>
      <WorkspacePage
        title="Add stock"
        subtitle="Record what you bought: the share, when, how many and at what price. Add several purchases at once if you bought it more than once."
      >
        <section className={shared.panel}>
          <PurchaseForm
            onCancel={() => router.push(PATHS.STOCKS)}
            onSaved={(holding) => router.push(`${PATHS.STOCKS}/${holding.id}`)}
          />
        </section>
      </WorkspacePage>
    </RequireAuth>
  );
};

export default NewStockRoutePage;
