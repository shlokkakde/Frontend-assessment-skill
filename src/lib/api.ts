import type { ProductCategory } from "@/types/dummyjson";

export const API_BASE_URL = "https://dummyjson.com";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function fetchJson<T>(pathOrUrl: string, init?: RequestInit): Promise<T> {
  const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${API_BASE_URL}${pathOrUrl}`;
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const body = (await response.json()) as { message?: string };
      message = body.message ?? message;
    } catch {
      // DummyJSON normally returns JSON errors; fall back to the status message if it does not.
    }

    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export function getSkip(page: number, limit: number) {
  return Math.max(page - 1, 0) * limit;
}

export function toTitleCase(value: string) {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

export function normalizeCategories(
  categories: Array<string | { slug?: string; name?: string }>,
): ProductCategory[] {
  return categories
    .map((category) => {
      if (typeof category === "string") {
        return {
          slug: category,
          name: toTitleCase(category),
        };
      }

      const slug = category.slug ?? category.name ?? "";

      return {
        slug,
        name: category.name ?? toTitleCase(slug),
      };
    })
    .filter((category) => Boolean(category.slug));
}
