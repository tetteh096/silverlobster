import {
  fetchAllInventoryWithStatus,
  fetchStoreRegistrations,
  getBinListFromStoreData,
  getDeliveryConfigFromProducts,
  getStoreDisplayName,
  isOrderingOpenForStore,
} from '@/services/smartsale-api';
import type { DeliveryConfig, SmartSaleProduct } from '@/types/smartsale';
import { parseGpsLocation } from '@/utils/gps';

/**
 * Explains, branch by branch, whether online delivery works and what to change in SmartSale
 * if it doesn't. Uses the same rules as checkout (getDeliveryConfigFromProducts), so what this
 * reports is what customers get.
 */

export type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';

export type DeliveryCheck = {
  id: string;
  status: CheckStatus;
  title: string;
  detail: string;
  /** What to do in SmartSale to fix it. */
  fix?: string;
};

export type DeliveryItemSummary = {
  id: string;
  bin: string;
  name: string;
  type: string;
  category: string;
  qty: number;
  price: number;
  costPerKm: number | null;
  usedBySite: boolean;
};

export type DeliveryVerdict = 'working' | 'at-risk' | 'not-working';

export type DeliveryStatusReport = {
  storeID: string;
  branchName: string;
  checkedAt: string;
  verdict: DeliveryVerdict;
  headline: string;
  /** 'map' = customer picks a spot, fee by distance. 'fixed' = typed address, flat fee. */
  mode: 'map' | 'fixed' | null;
  config: DeliveryConfig;
  checks: DeliveryCheck[];
  deliveryItems: DeliveryItemSummary[];
};

export type BranchOption = { id: string; name: string; visible: boolean };

/** Below this many, warn that delivery will switch itself off soon (each delivery order uses 1). */
export const LOW_DELIVERY_QTY = 20;

const normalize = (v?: unknown) => (v == null ? '' : String(v)).trim().toLowerCase();
const toInt = (v?: unknown) => {
  const n = parseInt(String(v ?? '0'), 10);
  return Number.isFinite(n) ? n : 0;
};
const toNum = (v?: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};
const money = (n: number) => `GHC ${n.toFixed(2)}`;
const cleanId = (id: string) => id.replace(/^"+|"+$/g, '');

const isVisible = (raw: unknown) =>
  typeof raw === 'boolean' ? raw : typeof raw === 'string' ? raw.toLowerCase() !== 'false' : true;

type Product = SmartSaleProduct & { _productId: string; _bin: string };

const costPerKmOf = (p: Product): number | null => {
  const loc = p.attributes?.find((a) => normalize(a.name) === 'location');
  const opt = loc?.options?.find((o) => normalize(o.value) === 'cost per km');
  return opt ? toNum(opt.priceChange) : null;
};

const isDeliveryItem = (p: Product) => normalize(p.name) === 'delivery' && normalize(p.type) === 'service';

/** Every registered branch, including ones hidden from the website. */
export async function listBranchesForDeliveryCheck(): Promise<BranchOption[] | null> {
  const regs = await fetchStoreRegistrations({ fresh: true });
  if (!regs) return null;
  return Object.entries(regs)
    .map(([id, sd]) => ({
      id,
      name: getStoreDisplayName(id, sd.contact_info),
      visible: isVisible(sd?.cloud_config?.visible),
    }))
    .sort((a, b) => Number(b.visible) - Number(a.visible) || a.name.localeCompare(b.name));
}

export async function checkDeliveryStatus(storeID: string): Promise<DeliveryStatusReport | null> {
  const regs = await fetchStoreRegistrations({ fresh: true });
  if (!regs) throw new Error('Could not reach SmartSale to read branch registrations');
  const sd = regs[storeID];
  if (!sd) return null;

  const checks: DeliveryCheck[] = [];
  const branchName = getStoreDisplayName(storeID, sd.contact_info);

  // --- Inventory -------------------------------------------------------------------------
  const binList = getBinListFromStoreData(sd);
  const { products, failedBins } = binList.length
    ? await fetchAllInventoryWithStatus(storeID, binList)
    : { products: [] as Product[], failedBins: 0 };
  const config = getDeliveryConfigFromProducts(products);

  if (binList.length === 0) {
    checks.push({
      id: 'inventory',
      status: 'fail',
      title: 'No inventory synced',
      detail: 'SmartSale lists no inventory bins for this branch, so the site sees no products at all.',
      fix: 'Sync this branch’s inventory to the online store from SmartSale.',
    });
  } else if (failedBins > 0) {
    checks.push({
      id: 'inventory',
      status: 'warn',
      title: 'Some inventory could not be read',
      detail: `${failedBins} of ${binList.length} bins failed to load, so these results may be incomplete.`,
      fix: 'Run the check again in a minute.',
    });
  }

  // --- Branch-level ----------------------------------------------------------------------
  if (!isVisible(sd?.cloud_config?.visible)) {
    checks.push({
      id: 'visible',
      status: 'warn',
      title: 'Branch is hidden from the website',
      detail: 'cloud_config.visible is false, so customers can’t pick this branch at all.',
      fix: 'Turn on “visible” for this branch in SmartSale if it should take online orders.',
    });
  }

  const { orderingOpen } = isOrderingOpenForStore(sd);
  checks.push(
    orderingOpen
      ? { id: 'ordering', status: 'pass', title: 'Online ordering is open', detail: 'At least one POS cashier is OPENED (or none are configured).' }
      : {
          id: 'ordering',
          status: 'warn',
          title: 'Online ordering is closed right now',
          detail: 'Every POS cashier is CLOSED, so customers can’t order anything, delivery included. This is normal outside opening hours.',
          fix: 'Open a POS cashier at this branch when it is trading.',
        }
  );

  // --- The DELIVERY item -----------------------------------------------------------------
  const candidates = (products as Product[]).filter(isDeliveryItem);
  const used = config.enabled
    ? candidates.find((p) => p._productId === config.deliveryItemId && p._bin === config.deliveryItemBin) ?? null
    : null;

  const deliveryItems: DeliveryItemSummary[] = candidates.map((p) => ({
    id: cleanId(p._productId),
    bin: p._bin,
    name: p.name,
    type: p.type || '',
    category: p.category || '',
    qty: toInt(p.qty),
    price: toNum(p.price),
    costPerKm: costPerKmOf(p),
    usedBySite: p === used,
  }));

  if (candidates.length === 0) {
    const nearMisses = (products as Product[])
      .filter((p) => normalize(p.name).includes('deliver'))
      .slice(0, 5)
      .map((p) => {
        const why: string[] = [];
        if (normalize(p.name) !== 'delivery') why.push(`name is “${p.name}”, must be exactly DELIVERY`);
        if (normalize(p.type) !== 'service') why.push(`type is ${p.type || 'blank'}, must be SERVICE`);
        return `“${p.name}” in ${p._bin}: ${why.join('; ')}`;
      });
    checks.push({
      id: 'item',
      status: 'fail',
      title: 'No DELIVERY service item',
      detail:
        'The site looks for an item named DELIVERY with type SERVICE and finds none.' +
        (nearMisses.length ? ` Close matches that don’t count: ${nearMisses.join(' · ')}.` : ''),
      fix: 'In SmartSale, create (or rename) an item called DELIVERY, set its type to SERVICE, give it a price and a large quantity.',
    });
  } else if (!used) {
    const qtys = candidates.map((p) => `${toInt(p.qty)} (${p._bin})`).join(', ');
    checks.push({
      id: 'qty',
      status: 'fail',
      title: 'DELIVERY quantity has run out',
      detail: `The DELIVERY item exists but its quantity is ${qtys}. Delivery only shows when it is above 0, and every delivery order uses up 1.`,
      fix: 'Set the DELIVERY item’s quantity to a large number (e.g. 1000) in SmartSale. Delivery comes back within a minute.',
    });
  } else {
    checks.push({
      id: 'item',
      status: 'pass',
      title: 'DELIVERY service item found',
      detail: `Item ${cleanId(used._productId)} in ${used._bin}.`,
    });
    const qty = toInt(used.qty);
    checks.push(
      qty < LOW_DELIVERY_QTY
        ? {
            id: 'qty',
            status: 'warn',
            title: qty === 1 ? 'Only 1 delivery left' : `Only ${qty} deliveries left`,
            detail: 'Every delivery order uses 1 from the DELIVERY quantity. When it reaches 0 the site stops offering delivery.',
            fix: 'Raise the DELIVERY quantity to a large number (e.g. 1000) so it doesn’t run out.',
          }
        : { id: 'qty', status: 'pass', title: `Quantity is ${qty}`, detail: 'Plenty left; each delivery order uses 1.' }
    );
  }

  if (candidates.length > 1) {
    checks.push({
      id: 'duplicates',
      status: 'warn',
      title: `${candidates.length} DELIVERY items found`,
      detail: used
        ? `The site uses the one in ${used._bin} (the first with quantity above 0). The others are ignored, which makes price and stock confusing.`
        : 'Having several makes it unclear which price and quantity apply.',
      fix: 'Keep one DELIVERY item and delete the extras (or set their quantity to 0).',
    });
  }

  // --- Pricing and location --------------------------------------------------------------
  let mode: DeliveryStatusReport['mode'] = null;
  let gpsBlocksOrders = false;

  if (used) {
    const base = toNum(used.price);
    const perKm = costPerKmOf(used);
    mode = perKm !== null ? 'map' : 'fixed';

    if (mode === 'map') {
      checks.push(
        perKm! > 0
          ? {
              id: 'pricing',
              status: 'pass',
              title: 'Charged by distance',
              detail: `Customers pick their spot on a map. Fee = ${money(base)} + ${money(perKm!)} per km.`,
            }
          : {
              id: 'pricing',
              status: 'warn',
              title: '“cost per km” is set to 0',
              detail: `Customers use the map, but distance adds nothing: every delivery costs ${money(base)}.`,
              fix: 'Set the price change on the “cost per km” location option to the rate per km.',
            }
      );

      const gps = parseGpsLocation(sd.contact_info?.gpsLocation);
      if (gps) {
        checks.push({
          id: 'gps',
          status: 'pass',
          title: 'Branch location is set',
          detail: `Distances are measured from ${gps.lat}, ${gps.lng}.`,
        });
      } else {
        gpsBlocksOrders = true;
        checks.push({
          id: 'gps',
          status: 'fail',
          title: 'Branch GPS location is missing',
          detail: `Customers see delivery but can’t finish the order: without the branch location the distance can’t be worked out. Current value: “${sd.contact_info?.gpsLocation || 'empty'}”.`,
          fix: 'In SmartSale, set this branch’s GPS location as “latitude, longitude” (e.g. 6.6909215, -1.5529511).',
        });
      }
    } else {
      checks.push({
        id: 'pricing',
        status: 'info',
        title: base > 0 ? `Flat fee of ${money(base)}` : 'Free delivery',
        detail: 'There is no “cost per km” option, so customers type their address (no map) and pay the same fee wherever they are.',
        fix: 'Optional: to charge by distance, add a “location” attribute to DELIVERY with an option “cost per km” whose price change is the rate per km.',
      });
    }

    if (base === 0 && mode === 'map') {
      checks.push({
        id: 'base',
        status: 'info',
        title: 'No base fee',
        detail: 'The DELIVERY price is 0, so the fee is distance only.',
      });
    }
  }

  // --- Verdict ---------------------------------------------------------------------------
  let verdict: DeliveryVerdict;
  let headline: string;
  if (!config.enabled) {
    verdict = 'not-working';
    headline = 'Delivery is switched off: customers only see pickup.';
  } else if (gpsBlocksOrders) {
    verdict = 'not-working';
    headline = 'Delivery shows at checkout, but orders can’t be completed.';
  } else if (checks.some((c) => c.status === 'fail' || c.status === 'warn')) {
    verdict = 'at-risk';
    headline = 'Delivery works, but something needs attention.';
  } else {
    verdict = 'working';
    headline = 'Delivery is working.';
  }

  return {
    storeID,
    branchName,
    checkedAt: new Date().toISOString(),
    verdict,
    headline,
    mode,
    config,
    checks,
    deliveryItems,
  };
}
