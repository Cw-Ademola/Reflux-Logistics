const format = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" });

export const naira = (kobo: number) => format.format(kobo / 100);