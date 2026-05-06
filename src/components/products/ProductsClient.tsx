"use client";

import ClearIcon from "@mui/icons-material/Clear";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import InputLabel from "@mui/material/InputLabel";
import LinearProgress from "@mui/material/LinearProgress";
import Pagination from "@mui/material/Pagination";
import Paper from "@mui/material/Paper";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { ProductCard } from "@/components/products/ProductCard";
import { useProductsStore } from "@/store/productsStore";

export function ProductsClient() {
  const products = useProductsStore((state) => state.products);
  const categories = useProductsStore((state) => state.categories);
  const total = useProductsStore((state) => state.total);
  const page = useProductsStore((state) => state.page);
  const limit = useProductsStore((state) => state.limit);
  const search = useProductsStore((state) => state.search);
  const category = useProductsStore((state) => state.category);
  const loading = useProductsStore((state) => state.loading);
  const categoriesLoading = useProductsStore((state) => state.categoriesLoading);
  const error = useProductsStore((state) => state.error);
  const fetchProducts = useProductsStore((state) => state.fetchProducts);
  const fetchCategories = useProductsStore((state) => state.fetchCategories);
  const [query, setQuery] = useState(search);

  useEffect(() => {
    void fetchCategories();
    void fetchProducts({ page: 1, limit: 10, search: "", category: "" });
  }, [fetchCategories, fetchProducts]);

  useEffect(() => {
    setQuery(search);
  }, [search]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [limit, total]);

  const activeLabel = useMemo(() => {
    if (search) {
      return ` matching "${search}"`;
    }

    if (category) {
      const categoryName = categories.find((item) => item.slug === category)?.name ?? category;
      return ` in ${categoryName}`;
    }

    return "";
  }, [categories, category, search]);

  const runSearch = useCallback(() => {
    void fetchProducts({ page: 1, limit, search: query, category: "" });
  }, [fetchProducts, limit, query]);

  const handleSearchSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      runSearch();
    },
    [runSearch],
  );

  const handleClearSearch = useCallback(() => {
    setQuery("");
    void fetchProducts({ page: 1, limit, search: "", category });
  }, [category, fetchProducts, limit]);

  const handleCategoryChange = useCallback(
    (event: SelectChangeEvent<string>) => {
      const nextCategory = event.target.value;
      setQuery("");
      void fetchProducts({ page: 1, limit, search: "", category: nextCategory });
    },
    [fetchProducts, limit],
  );

  const handleLimitChange = useCallback(
    (event: SelectChangeEvent<number>) => {
      const nextLimit = Number(event.target.value);
      void fetchProducts({ page: 1, limit: nextLimit, search, category });
    },
    [category, fetchProducts, search],
  );

  const handlePageChange = useCallback(
    (_event: unknown, value: number) => {
      void fetchProducts({ page: value, limit, search, category });
    },
    [category, fetchProducts, limit, search],
  );

  const handleRefresh = useCallback(() => {
    void fetchProducts({ page, limit, search, category, force: true });
    void fetchCategories(true);
  }, [category, fetchCategories, fetchProducts, limit, page, search]);

  return (
    <>
      <PageHeader
        title="Products"
        subtitle={`${total} records${activeLabel}`}
        action={
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
            disabled={loading}
          >
            Refresh
          </Button>
        }
      />

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          border: 1,
          borderColor: "divider",
        }}
      >
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(260px, 1fr) minmax(180px, 260px) 132px auto",
            },
            gap: 1.5,
            alignItems: "center",
          }}
        >
          <TextField
            label="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: query ? (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="Clear search"
                      edge="end"
                      size="small"
                      onClick={handleClearSearch}
                    >
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
          <FormControl size="small" fullWidth>
            <InputLabel id="products-category-label">Category</InputLabel>
            <Select
              labelId="products-category-label"
              value={category}
              label="Category"
              onChange={handleCategoryChange}
              disabled={categoriesLoading}
              native
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" fullWidth>
            <InputLabel id="products-limit-label">Rows</InputLabel>
            <Select
              labelId="products-limit-label"
              value={limit}
              label="Rows"
              onChange={handleLimitChange}
              native
            >
              {[6, 10, 20].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FormControl>
          <Button
            type="button"
            variant="contained"
            startIcon={<SearchIcon />}
            disabled={loading}
            onClick={runSearch}
          >
            Search
          </Button>
        </Box>
        {loading ? <LinearProgress sx={{ mt: 2 }} /> : null}
      </Paper>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {!loading && products.length === 0 ? (
        <Alert severity="info">No products found.</Alert>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: "repeat(3, minmax(0, 1fr))",
              xl: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Box>
      )}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          mt: 3,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Page {page} of {totalPages}
        </Typography>
        <Pagination
          count={totalPages}
          page={Math.min(page, totalPages)}
          onChange={handlePageChange}
          color="primary"
          disabled={loading}
          siblingCount={0}
          boundaryCount={1}
        />
      </Stack>
    </>
  );
}
