import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { fetchJson, getSkip, normalizeCategories } from "@/lib/api";
import type {
  Product,
  ProductCategory,
  ProductsResponse,
} from "@/types/dummyjson";

const CACHE_TTL_MS = 5 * 60 * 1000;

type ProductsCacheEntry = {
  products: Product[];
  total: number;
  timestamp: number;
};

type ProductDetailsCacheEntry = {
  product: Product;
  timestamp: number;
};

type FetchProductsParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  force?: boolean;
};

type ProductsState = {
  products: Product[];
  selectedProduct: Product | null;
  categories: ProductCategory[];
  total: number;
  page: number;
  limit: number;
  search: string;
  category: string;
  loading: boolean;
  detailLoading: boolean;
  categoriesLoading: boolean;
  error: string | null;
  cache: Record<string, ProductsCacheEntry>;
  detailsCache: Record<string, ProductDetailsCacheEntry>;
  categoriesCacheTimestamp: number | null;
  fetchProducts: (params?: FetchProductsParams) => Promise<void>;
  fetchProductById: (id: string, force?: boolean) => Promise<Product | null>;
  fetchCategories: (force?: boolean) => Promise<void>;
};

const getProductsCacheKey = (
  page: number,
  limit: number,
  search: string,
  category: string,
) =>
  JSON.stringify({
    page,
    limit,
    search: search.trim().toLowerCase(),
    category,
  });

const isFresh = (timestamp: number) => Date.now() - timestamp < CACHE_TTL_MS;

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => ({
      products: [],
      selectedProduct: null,
      categories: [],
      total: 0,
      page: 1,
      limit: 10,
      search: "",
      category: "",
      loading: false,
      detailLoading: false,
      categoriesLoading: false,
      error: null,
      cache: {},
      detailsCache: {},
      categoriesCacheTimestamp: null,
      async fetchProducts(params = {}) {
        const page = params.page ?? get().page;
        const limit = params.limit ?? get().limit;
        const search = params.search ?? get().search;
        const category = params.category ?? get().category;
        const cacheKey = getProductsCacheKey(page, limit, search, category);
        const cached = get().cache[cacheKey];

        // The list cache is keyed by query, category, limit, and page to preserve API-side pagination.
        if (!params.force && cached && isFresh(cached.timestamp)) {
          set({
            products: cached.products,
            total: cached.total,
            page,
            limit,
            search,
            category,
            loading: false,
            error: null,
          });
          return;
        }

        set({ loading: true, error: null, page, limit, search, category });

        try {
          const skip = getSkip(page, limit);
          const trimmedSearch = search.trim();
          let endpoint = `/products?limit=${limit}&skip=${skip}`;

          if (trimmedSearch) {
            endpoint = `/products/search?q=${encodeURIComponent(trimmedSearch)}&limit=${limit}&skip=${skip}`;
          } else if (category) {
            endpoint = `/products/category/${encodeURIComponent(category)}?limit=${limit}&skip=${skip}`;
          }

          const response = await fetchJson<ProductsResponse>(endpoint);

          set((state) => ({
            products: response.products,
            total: response.total,
            loading: false,
            cache: {
              ...state.cache,
              [cacheKey]: {
                products: response.products,
                total: response.total,
                timestamp: Date.now(),
              },
            },
          }));
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "Unable to load products.",
          });
        }
      },
      async fetchProductById(id, force = false) {
        const cached = get().detailsCache[id];

        if (!force && cached && isFresh(cached.timestamp)) {
          set({ selectedProduct: cached.product, detailLoading: false, error: null });
          return cached.product;
        }

        set({ detailLoading: true, error: null });

        try {
          const product = await fetchJson<Product>(`/products/${id}`);

          set((state) => ({
            selectedProduct: product,
            detailLoading: false,
            detailsCache: {
              ...state.detailsCache,
              [id]: {
                product,
                timestamp: Date.now(),
              },
            },
          }));

          return product;
        } catch (error) {
          set({
            detailLoading: false,
            error: error instanceof Error ? error.message : "Unable to load product.",
          });
          return null;
        }
      },
      async fetchCategories(force = false) {
        const cachedAt = get().categoriesCacheTimestamp;

        if (!force && get().categories.length > 0 && cachedAt && isFresh(cachedAt)) {
          return;
        }

        set({ categoriesLoading: true, error: null });

        try {
          const response = await fetchJson<Array<string | { slug?: string; name?: string }>>(
            "/products/categories",
          );

          set({
            categories: normalizeCategories(response),
            categoriesLoading: false,
            categoriesCacheTimestamp: Date.now(),
          });
        } catch (error) {
          set({
            categoriesLoading: false,
            error:
              error instanceof Error ? error.message : "Unable to load product categories.",
          });
        }
      },
    }),
    {
      name: "hsa-products-cache",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cache: state.cache,
        detailsCache: state.detailsCache,
        categories: state.categories,
        categoriesCacheTimestamp: state.categoriesCacheTimestamp,
      }),
    },
  ),
);
