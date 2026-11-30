const id = process.argv[2] || 'sserp_silverlobster2_specials';
const compare = process.argv[3] || 'sserp_silverlobster2_indece';
const base = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const org = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

const normalize = (v) => (v || '').trim().toLowerCase();

async function analyzeStore(storeID) {
  const regs = await fetch(`${base}/${org}/onlinestores/registrations.json`).then((r) => r.json());
  const sd = regs[storeID];
  if (!sd) return { storeID, error: 'not in registrations' };

  const binCount = parseInt(sd.inventory?.binCount || '0', 10);
  let binList = sd.inventory?.binList || Array.from({ length: binCount }, (_, i) => `bin${i}`);
  binList = binList.map((b) => (/^\d+$/.test(b) ? `bin${b}` : b));

  const products = [];
  for (const bin of binList) {
    const inv = await fetch(`${base}/${org}/onlinestores/${storeID}/inventory/${bin}.json`).then((r) => r.json());
    if (!inv) continue;
    for (const [pid, p] of Object.entries(inv)) {
      products.push({ ...p, _productId: pid, _bin: bin });
    }
  }

  const delivery = products.find(
    (i) => normalize(i.name) === 'delivery' && normalize(i.type) === 'service' && parseInt(i.qty || '0', 10) > 0
  );
  const locAttr = delivery?.attributes?.find((a) => normalize(a.name) === 'location');
  const cpk = locAttr?.options?.find((o) => normalize(o.value) === 'cost per km');

  const cashiers = Object.entries(sd)
    .filter(([k]) => /^pos_cashier\d+$/i.test(k))
    .map(([k, v]) => ({ key: k, status: v?.status }));

  return {
    storeID,
    hostName: sd.contact_info?.hostName,
    binList,
    productCount: products.length,
    delivery: delivery
      ? {
          id: delivery._productId,
          bin: delivery._bin,
          qty: delivery.qty,
          price: delivery.price,
          hasCostPerKm: Boolean(cpk),
          pricePerKm: cpk?.priceChange,
          locationOptionCount: locAttr?.options?.length ?? 0,
        }
      : null,
    deliveryEnabledByAppRules: Boolean(delivery),
    locationPickerEnabled: Boolean(cpk),
    cashiers,
    appConfig: sd.app_config,
    cloudConfig: sd.cloud_config,
  };
}

(async () => {
  const [primary, secondary] = await Promise.all([analyzeStore(id), analyzeStore(compare)]);
  console.log(JSON.stringify({ primary, compare: secondary }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});