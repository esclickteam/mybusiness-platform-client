import API from "../api";
import type { PricingPackage } from "./pricingPackagesData";

export type LiveSalesPackage = {
  key: string;
  title: string;
  cadence: string;
  currency: string;
  amount: number;
  purchaseUrl: string;
};

export type LiveSalesCatalog = {
  packages: LiveSalesPackage[];
  yearlySavings: number;
};

export async function fetchLiveSalesCatalog(): Promise<LiveSalesCatalog | null> {
  try {
    const { data } = await API.get("/public/bizuply-sales-packages");
    const packages = Array.isArray(data?.packages) ? data.packages : [];
    if (!packages.length) return null;
    return {
      packages,
      yearlySavings: Number(data?.yearlySavings || 0),
    };
  } catch {
    return null;
  }
}

export function applyLiveSalesCatalog<T extends Pick<PricingPackage, "type" | "price" | "externalHref">>(
  packages: T[],
  catalog: LiveSalesCatalog | null
): T[] {
  if (!catalog) return packages;
  const byKey = new Map(catalog.packages.map((item) => [item.key, item]));
  return packages.map((pkg) => {
    const live = byKey.get(pkg.type);
    if (!live || !Number.isFinite(live.amount)) return pkg;
    return {
      ...pkg,
      price: live.amount,
      ...(live.purchaseUrl && pkg.type === "whatsapp_api" ? { externalHref: live.purchaseUrl } : {}),
    };
  });
}
