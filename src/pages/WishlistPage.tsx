import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

export function WishlistPage() {
  const { wishlistIds } = useCart();
  const { products } = useStore();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#E7DCC9] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A57C24]">
          Saved Treasures
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#5B0E1D] sm:text-4xl">
          Your Wishlist
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[#E7DCC9] bg-[#FDFBF7] p-12 text-center">
          <Heart className="mx-auto h-12 w-12 text-[#C89B3C]" />
          <h2 className="font-display mt-4 text-2xl font-bold text-[#5B0E1D]">
            Your Wishlist Is Empty
          </h2>
          <p className="mt-2 text-sm text-[#6E5358]">
            Tap the heart icon on any saree to save it here for later.
          </p>
          <Link
            to="/collections"
            className="mt-6 inline-block rounded-full bg-[#5B0E1D] px-6 py-3 text-sm font-semibold text-[#FAF6EE] hover:bg-[#7A1428]"
          >
            Explore Sarees
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:gap-6 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
