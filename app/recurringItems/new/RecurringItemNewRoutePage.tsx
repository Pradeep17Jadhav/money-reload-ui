"use client";

import RecurringItemForm from "@/components/Recurring/RecurringItemForm/RecurringItemForm";
import RequireAuth from "@/components/RequireAuth/RequireAuth";

const RecurringItemNewRoutePage = () => (
  <RequireAuth>
    <RecurringItemForm />
  </RequireAuth>
);

export default RecurringItemNewRoutePage;
