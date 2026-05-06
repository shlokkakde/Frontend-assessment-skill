import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { fetchJson, getSkip } from "@/lib/api";
import type { User, UsersResponse } from "@/types/dummyjson";

const CACHE_TTL_MS = 5 * 60 * 1000;

type UsersCacheEntry = {
  users: User[];
  total: number;
  timestamp: number;
};

type UserDetailsCacheEntry = {
  user: User;
  timestamp: number;
};

type FetchUsersParams = {
  page?: number;
  limit?: number;
  search?: string;
  force?: boolean;
};

type UsersState = {
  users: User[];
  selectedUser: User | null;
  total: number;
  page: number;
  limit: number;
  search: string;
  loading: boolean;
  detailLoading: boolean;
  error: string | null;
  cache: Record<string, UsersCacheEntry>;
  detailsCache: Record<string, UserDetailsCacheEntry>;
  fetchUsers: (params?: FetchUsersParams) => Promise<void>;
  fetchUserById: (id: string, force?: boolean) => Promise<User | null>;
};

const getUsersCacheKey = (page: number, limit: number, search: string) =>
  JSON.stringify({ page, limit, search: search.trim().toLowerCase() });

const isFresh = (timestamp: number) => Date.now() - timestamp < CACHE_TTL_MS;

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => ({
      users: [],
      selectedUser: null,
      total: 0,
      page: 1,
      limit: 10,
      search: "",
      loading: false,
      detailLoading: false,
      error: null,
      cache: {},
      detailsCache: {},
      async fetchUsers(params = {}) {
        const page = params.page ?? get().page;
        const limit = params.limit ?? get().limit;
        const search = params.search ?? get().search;
        const cacheKey = getUsersCacheKey(page, limit, search);
        const cached = get().cache[cacheKey];

        // Cache paginated/search results briefly so returning to a page does not repeat the same API call.
        if (!params.force && cached && isFresh(cached.timestamp)) {
          set({
            users: cached.users,
            total: cached.total,
            page,
            limit,
            search,
            loading: false,
            error: null,
          });
          return;
        }

        set({ loading: true, error: null, page, limit, search });

        try {
          const skip = getSkip(page, limit);
          const trimmedSearch = search.trim();
          const endpoint = trimmedSearch
            ? `/users/search?q=${encodeURIComponent(trimmedSearch)}&limit=${limit}&skip=${skip}`
            : `/users?limit=${limit}&skip=${skip}`;
          const response = await fetchJson<UsersResponse>(endpoint);

          set((state) => ({
            users: response.users,
            total: response.total,
            loading: false,
            cache: {
              ...state.cache,
              [cacheKey]: {
                users: response.users,
                total: response.total,
                timestamp: Date.now(),
              },
            },
          }));
        } catch (error) {
          set({
            loading: false,
            error: error instanceof Error ? error.message : "Unable to load users.",
          });
        }
      },
      async fetchUserById(id, force = false) {
        const cached = get().detailsCache[id];

        if (!force && cached && isFresh(cached.timestamp)) {
          set({ selectedUser: cached.user, detailLoading: false, error: null });
          return cached.user;
        }

        set({ detailLoading: true, error: null });

        try {
          const user = await fetchJson<User>(`/users/${id}`);

          set((state) => ({
            selectedUser: user,
            detailLoading: false,
            detailsCache: {
              ...state.detailsCache,
              [id]: {
                user,
                timestamp: Date.now(),
              },
            },
          }));

          return user;
        } catch (error) {
          set({
            detailLoading: false,
            error: error instanceof Error ? error.message : "Unable to load user.",
          });
          return null;
        }
      },
    }),
    {
      name: "hsa-users-cache",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cache: state.cache,
        detailsCache: state.detailsCache,
      }),
    },
  ),
);
