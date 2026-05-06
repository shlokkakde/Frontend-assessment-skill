"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import RefreshIcon from "@mui/icons-material/Refresh";
import ShieldIcon from "@mui/icons-material/Shield";
import StarIcon from "@mui/icons-material/Star";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { useProductsStore } from "@/store/productsStore";

type ProductDetailClientProps = {
  id: string;
};

function SpecItem({
  label,
  value,
  icon,
}: {
  label: string;
  value?: string | number | null;
  icon?: React.ReactNode;
}) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ minWidth: 0, alignItems: "flex-start" }}>
      {icon ? <Box sx={{ color: "text.secondary", mt: 0.25 }}>{icon}</Box> : null}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1" sx={{ overflowWrap: "anywhere" }}>
          {value ?? "N/A"}
        </Typography>
      </Box>
    </Stack>
  );
}

export function ProductDetailClient({ id }: ProductDetailClientProps) {
  const product = useProductsStore((state) => state.selectedProduct);
  const loading = useProductsStore((state) => state.detailLoading);
  const error = useProductsStore((state) => state.error);
  const fetchProductById = useProductsStore((state) => state.fetchProductById);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    void fetchProductById(id);
  }, [fetchProductById, id]);

  const images = useMemo(() => {
    if (!product) {
      return [];
    }

    return product.images?.length ? product.images : [product.thumbnail];
  }, [product]);

  useEffect(() => {
    setImageIndex(0);
  }, [id]);

  const currentImage = images[imageIndex] ?? product?.thumbnail;

  const handlePrevious = useCallback(() => {
    setImageIndex((current) => (current === 0 ? images.length - 1 : current - 1));
  }, [images.length]);

  const handleNext = useCallback(() => {
    setImageIndex((current) => (current + 1) % images.length);
  }, [images.length]);

  const handleRefresh = useCallback(() => {
    void fetchProductById(id, true);
  }, [fetchProductById, id]);

  if (loading && !product) {
    return (
      <Stack sx={{ minHeight: 360, alignItems: "center", justifyContent: "center" }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <>
      <PageHeader
        title={product?.title ?? "Product details"}
        subtitle={product?.category}
        action={
          <Stack direction="row" spacing={1}>
            <Button component={Link} href="/dashboard/products" startIcon={<ArrowBackIcon />}>
              Back to Products
            </Button>
            <IconButton aria-label="Refresh product" onClick={handleRefresh} disabled={loading}>
              <RefreshIcon />
            </IconButton>
          </Stack>
        }
      />

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {product ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.05fr) minmax(360px, 0.95fr)" },
            gap: 2,
          }}
        >
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider" }}>
            <Box
              sx={{
                position: "relative",
                aspectRatio: { xs: "1 / 1", sm: "4 / 3" },
                bgcolor: "#EEF3F5",
                border: 1,
                borderColor: "divider",
                borderRadius: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              <Box
                component="img"
                src={currentImage}
                alt={product.title}
                sx={{ width: "100%", height: "100%", objectFit: "contain", p: { xs: 1, sm: 2 } }}
              />
              {images.length > 1 ? (
                <>
                  <IconButton
                    aria-label="Previous image"
                    onClick={handlePrevious}
                    sx={{
                      position: "absolute",
                      left: 12,
                      bgcolor: "background.paper",
                      "&:hover": { bgcolor: "background.paper" },
                    }}
                  >
                    <ChevronLeftIcon />
                  </IconButton>
                  <IconButton
                    aria-label="Next image"
                    onClick={handleNext}
                    sx={{
                      position: "absolute",
                      right: 12,
                      bgcolor: "background.paper",
                      "&:hover": { bgcolor: "background.paper" },
                    }}
                  >
                    <ChevronRightIcon />
                  </IconButton>
                </>
              ) : null}
            </Box>

            {images.length > 1 ? (
              <Stack direction="row" spacing={1} sx={{ mt: 2, overflowX: "auto", pb: 0.5 }}>
                {images.map((image, index) => (
                  <Box
                    component="button"
                    type="button"
                    key={image}
                    onClick={() => setImageIndex(index)}
                    aria-label={`Show product image ${index + 1}`}
                    sx={{
                      width: 76,
                      height: 64,
                      flex: "0 0 auto",
                      p: 0.5,
                      border: 2,
                      borderColor: imageIndex === index ? "primary.main" : "divider",
                      borderRadius: 1,
                      bgcolor: "background.paper",
                      cursor: "pointer",
                    }}
                  >
                    <Box
                      component="img"
                      src={image}
                      alt=""
                      sx={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </Box>
                ))}
              </Stack>
            ) : null}
          </Paper>

          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, border: 1, borderColor: "divider" }}>
            <Stack spacing={2.5}>
              <Stack
                direction="row"
                spacing={2}
                sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="overline" color="text.secondary">
                    {product.brand ?? product.category}
                  </Typography>
                  <Typography variant="h4" sx={{ fontSize: { xs: 28, md: 34 } }}>
                    ${product.price.toFixed(2)}
                  </Typography>
                </Box>
                <Chip label={product.availabilityStatus ?? `${product.stock} in stock`} color="success" />
              </Stack>

              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Rating value={product.rating} precision={0.1} readOnly />
                <Typography color="text.secondary">{product.rating.toFixed(1)}</Typography>
              </Stack>

              <Typography color="text.secondary">{product.description}</Typography>

              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                <Chip label={product.category} />
                {product.tags?.map((tag) => <Chip key={tag} label={tag} variant="outlined" />)}
              </Stack>

              <Divider />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                  gap: 2.25,
                }}
              >
                <SpecItem label="SKU" value={product.sku} />
                <SpecItem label="Stock" value={product.stock} />
                <SpecItem label="Discount" value={`${product.discountPercentage}%`} />
                <SpecItem label="Minimum order" value={product.minimumOrderQuantity} />
                <SpecItem
                  label="Warranty"
                  value={product.warrantyInformation}
                  icon={<ShieldIcon fontSize="small" />}
                />
                <SpecItem
                  label="Shipping"
                  value={product.shippingInformation}
                  icon={<LocalShippingIcon fontSize="small" />}
                />
                <SpecItem label="Return policy" value={product.returnPolicy} />
                <SpecItem label="Weight" value={product.weight ? `${product.weight} kg` : null} />
                <SpecItem
                  label="Dimensions"
                  value={
                    product.dimensions
                      ? `${product.dimensions.width} x ${product.dimensions.height} x ${product.dimensions.depth}`
                      : null
                  }
                />
              </Box>

              {product.reviews?.length ? (
                <>
                  <Divider />
                  <Box>
                    <Typography variant="h6" sx={{ mb: 1.5 }}>
                      Reviews
                    </Typography>
                    <Stack spacing={1.5}>
                      {product.reviews.slice(0, 3).map((review) => (
                        <Box
                          key={`${review.reviewerEmail}-${review.date}`}
                          sx={{
                            p: 1.5,
                            border: 1,
                            borderColor: "divider",
                            borderRadius: 1,
                          }}
                        >
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ mb: 0.5, alignItems: "center" }}
                          >
                            <StarIcon color="warning" fontSize="small" />
                            <Typography variant="subtitle2">{review.rating.toFixed(1)}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {review.reviewerName}
                            </Typography>
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {review.comment}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                </>
              ) : null}
            </Stack>
          </Paper>
        </Box>
      ) : null}
    </>
  );
}
