import { BULLION_PRODUCTS, formatINR } from '../../data/catalog';
import { useBullion } from '../../hooks/useLiveGoldRate.js';

export function InventoryTab() {
  const { isInStock, setProductStock, calculatePrice, showToast } = useBullion();

  return (
    <div className="overflow-hidden rounded-[4px] border border-white/[0.08] bg-[#131E22]">
      <div className="border-b border-white/[0.08] px-5 py-4">
        <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#F1F5F6]">
          CertiCard Bullion SKU Inventory
        </h2>
        <p className="mt-1 text-[12px] text-[#7D9095]">
          Toggle availability below — changes immediately dim or restore SKUs on the customer
          catalog.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08] bg-[#0F181B] text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#8FA1A6]">
              <th className="px-5 py-3.5">SKU / Edition</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Weight &amp; Purity</th>
              <th className="px-5 py-3.5 text-right">Live Store Price</th>
              <th className="px-5 py-3.5 text-right">Availability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-[13px]">
            {BULLION_PRODUCTS.map((product) => {
              const inStock = isInStock(product.id);
              const price = calculatePrice(product.defaultWeight, product.defaultPurity);

              return (
                <tr key={product.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={product.image}
                        alt={product.title}
                        className={`h-10 w-16 shrink-0 rounded-[2px] object-cover ${
                          inStock ? '' : 'opacity-40 grayscale'
                        }`}
                      />
                      <div>
                        <p
                          className={`font-medium ${
                            inStock ? 'text-[#F1F5F6]' : 'text-[#7D9095]'
                          }`}
                        >
                          {product.title}
                        </p>
                        <p className="tabular-nums mt-0.5 text-[11px] text-[#6E8288]">
                          {product.sku}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-3.5 capitalize text-[#9FB0B5]">{product.category}</td>

                  <td className="tabular-nums px-5 py-3.5 text-[#CBD6D9]">
                    {product.defaultWeight}g · 24K {product.defaultPurity}
                  </td>

                  <td className="tabular-nums px-5 py-3.5 text-right font-medium text-[#F1F5F6]">
                    {formatINR(price.total)}
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-3">
                      <span
                        className={`text-[11.5px] font-medium ${
                          inStock ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {inStock ? 'In Stock' : 'Out of Stock'}
                      </span>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={inStock}
                        aria-label={`Toggle stock for ${product.title}`}
                        onClick={() => {
                          const next = !inStock;
                          setProductStock(product.id, next);
                          showToast(
                            `${product.title} marked ${next ? 'In Stock' : 'Out of Stock'} — synced live`,
                          );
                        }}
                        className={`relative h-6 w-11 cursor-pointer rounded-full border transition-colors ${
                          inStock
                            ? 'border-[#D4B675] bg-[#D4B675]/25'
                            : 'border-white/[0.14] bg-[#0C1417]'
                        }`}
                      >
                        <span
                          className={`absolute left-0 top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full transition-transform ${
                            inStock
                              ? 'translate-x-[22px] bg-[#D4B675]'
                              : 'translate-x-[2px] bg-[#6E8288]'
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
