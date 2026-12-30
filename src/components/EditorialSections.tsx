import { CoinsCatalogSection } from './CoinsCatalogSection';
import { ExploreCollectionSection } from './ExploreCollectionSection';
import { TrustPurityStrip } from './TrustPurityStrip';
import { StoreAndSupportSection } from './StoreAndSupportSection';

interface EditorialSectionsProps {
  onOpenCart: () => void;
}

export function EditorialSections({ onOpenCart }: EditorialSectionsProps) {
  return (
    <div className="relative z-10 pb-20 lg:pb-0">
      <CoinsCatalogSection onAddedToCart={onOpenCart} />
      <ExploreCollectionSection />
      <TrustPurityStrip />
      <StoreAndSupportSection />
    </div>
  );
}
