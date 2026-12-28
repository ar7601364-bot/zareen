const YARDAGE_SPECS = [
  {
    garment: 'Women 3-Piece Unstitched',
    shirt: '3.0 yd',
    trouser: '2.25 yd',
    dupatta: '2.25 yd',
    notes: 'Ample cut for long kameez, flared trousers, or classic straight tailoring',
  },
  {
    garment: 'Bridal & Velvet Formal',
    shirt: '3.0 yd (embroidered)',
    trouser: '2.5 yd',
    dupatta: '2.5 yd organza',
    notes: 'Includes separate antique zari border trims and neckline panels',
  },
  {
    garment: 'Men Unstitched Suiting',
    shirt: '4.5 yd × 58 in',
    trouser: 'Included',
    dupatta: '—',
    notes: 'Single-length combed cotton-silk bolt tailored for standard to tall cuts',
  },
  {
    garment: 'Jamawar Heirloom Shawl',
    shirt: '—',
    trouser: '—',
    dupatta: '2.75 yd × 45 in',
    notes: 'Generous jacquard drape finished with hand-twisted silk fringes',
  },
];

export function CraftsmanshipSection() {
  return (
    <section
      id="craftsmanship"
      className="border-t border-[#F4F1EA]/10 bg-[#0D0D10]"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-20 md:px-8 md:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Editorial Story */}
          <div className="lg:col-span-5">
            <p className="text-xs tracking-[0.12em] text-[#C8A96B]">
              Atelier & Provenance
            </p>
            <h2 className="font-display headline-balance mt-3 text-[clamp(2rem,3.2vw,2.75rem)] font-normal leading-tight text-[#F4F1EA]">
              Woven to endure beyond a single season
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[#9E988E]">
              Every Zareen length begins at independent loom clusters using natural
              mulberry silk, combed long-staple cotton, and dense 9000 micro velvet.
              Unstitched editions allow you to shape collars, cuffs, and drape precisely
              to your own measurements—never forced into off-the-rack compromises.
            </p>

            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[#F4F1EA]/10 pt-6">
              <div>
                <p className="font-display text-2xl tabular-nums text-[#F4F1EA]">100%</p>
                <p className="mt-1 text-xs text-[#9E988E]">Natural fiber & pure silk weaves</p>
              </div>
              <div>
                <p className="font-display text-2xl tabular-nums text-[#F4F1EA]">7.5 yd</p>
                <p className="mt-1 text-xs text-[#9E988E]">Standard generous 3-piece cut</p>
              </div>
            </div>
          </div>

          {/* Clean Hairline Yardage Reference Table */}
          <div className="lg:col-span-7">
            <p className="mb-4 text-xs tracking-[0.08em] text-[#9E988E]">
              Unstitched Fabric Yardage Guide
            </p>
            <div className="overflow-x-auto border-t border-[#F4F1EA]/14">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#F4F1EA]/12 text-xs text-[#9E988E]">
                    <th className="py-3.5 pr-4 font-medium">Format</th>
                    <th className="py-3.5 pr-4 font-medium">Shirt</th>
                    <th className="py-3.5 pr-4 font-medium">Trouser</th>
                    <th className="py-3.5 font-medium">Dupatta / Shawl</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F1EA]/8">
                  {YARDAGE_SPECS.map((row) => (
                    <tr key={row.garment} className="align-top">
                      <td className="py-4 pr-4">
                        <p className="font-medium text-[#F4F1EA]">{row.garment}</p>
                        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#9E988E]">
                          {row.notes}
                        </p>
                      </td>
                      <td className="py-4 pr-4 tabular-nums text-[#F4F1EA]/85">
                        {row.shirt}
                      </td>
                      <td className="py-4 pr-4 tabular-nums text-[#F4F1EA]/85">
                        {row.trouser}
                      </td>
                      <td className="py-4 tabular-nums text-[#F4F1EA]/85">
                        {row.dupatta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
