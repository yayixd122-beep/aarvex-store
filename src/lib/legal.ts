export const legalDraftsVisible = process.env.NODE_ENV === "development" ||
  (process.env.VERCEL_ENV === "preview" && process.env.AARACH_LEGAL_PREVIEW === "1");

export const legalDetails = {
  draftUpdatedOn: "2026-12-12",
  owner: {
    legalName: null,
    ruc: null,
    address: null,
    email: null,
  },
  sales: {
    paymentMethods: ["Plin"],
    serviceMonths: 1,
    renewalMonths: 1,
    warrantyAppliesToAllServices: true,
    checkoutConfirmation: null,
    activation: null,
    renewalMode: null,
    promotionRules: null,
    warrantyTerms: null,
    refundProcess: null,
  },
  privacy: {
    arcoChannel: null,
    dataBanks: null,
    dataInventory: null,
    recipients: null,
    internationalTransfers: null,
    retention: null,
    securityMeasures: null,
  },
  complaints: {
    establishmentCode: null,
    caseOwner: null,
    notificationEmail: null,
  },
};

export const legalDocuments = {
  notice: { title: "Aviso legal", path: "/aviso-legal", description: "Identificación de AARACH, condiciones de uso y propiedad intelectual." },
  privacy: { title: "Política de privacidad", path: "/privacidad", description: "Tratamiento de datos personales y ejercicio de los derechos ARCO." },
  cookies: { title: "Política de cookies", path: "/cookies", description: "Cookies, almacenamiento local y medición de visitas en AARACH." },
  terms: { title: "Términos y condiciones", path: "/terminos-y-condiciones", description: "Condiciones de compra de servicios y suscripciones digitales en AARACH." },
  refunds: { title: "Devoluciones y garantías", path: "/devoluciones-y-garantias", description: "Asistencia, soluciones ante incumplimientos y solicitudes de reembolso." },
  complaints: { title: "Libro de Reclamaciones", path: "/libro-de-reclamaciones", description: "Formato de la hoja y orientación para reclamos y quejas." },
};
