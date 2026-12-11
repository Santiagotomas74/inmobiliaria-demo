import { Suspense } from "react";

import ContactsView from "@/components/admin/contacts/ContactsView";

export default function ContactsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[400px] items-center justify-center text-sm text-slate-500">
          Cargando consultas...
        </div>
      }
    >
      <ContactsView />
    </Suspense>
  );
}
